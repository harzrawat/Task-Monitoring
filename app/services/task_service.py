from datetime import datetime, timezone
from app.models.task_model import TaskModel
from app.models.user_model import UserModel
from app.services.email_service import send_notification_emails
from app.services.notification_service import NotificationService
from app.models.user_model import UserModel
from app.extensions import socketio
from app.models.department_member_model import DepartmentMemberModel



class TaskService:
    @staticmethod
    def create_task(task_data, created_by_email):
        required_fields = ["title", "description", "assigned_to", "success_failure_window", "days"]
        
        for field in required_fields:
            if field not in task_data:
                raise ValueError(f"Missing required field: {field}")
        
        if not task_data.get("days") or len(task_data.get("days", [])) == 0:
            raise ValueError("At least one day must be selected")
        
        valid_days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
        for day in task_data.get("days", []):
            if day not in valid_days:
                raise ValueError(f"Invalid day: {day}")
            
        time_window = task_data.get("success_failure_window", {})
        if not time_window.get("start") or not time_window.get("end"):
            raise ValueError("Start and end times are required")

        validation_result = TaskService.validate_time_format(
            time_window.get("start"),
            time_window.get("end")
        )
        if not validation_result["valid"]:
            raise ValueError(validation_result["error"])

        task_data["created_by"] = created_by_email

        result = TaskModel.create_task(task_data)

        from app.models.user_model import UserModel
        created_by_user = UserModel.get_user_by_email(created_by_email)
        created_by_name = created_by_user.get('name', created_by_email) if created_by_user else created_by_email

        NotificationService.send_notifications(
            user_emails=task_data["assigned_to"],
            notification_type="task_assignment",
            title="New Task Assigned",
            message_template="You have been assigned to task '{task_title}' by {created_by_name}",
            data={
                "task_id": result["task_id"],
                "task_title": task_data["title"],
                "assigned_by": created_by_email,
                "assigned_by_name": created_by_name
            },
            message_params={
                "task_title": task_data["title"],
                "created_by_name": created_by_name
            }
        )

        return {
            "message": "Task created successfully",
            "task_id": result["task_id"]
        }

    @staticmethod
    def get_all_tasks(department=None):

        all_tasks = TaskModel.get_all_tasks_simple(department=department)
        current_date = datetime.now(timezone.utc)
        current_time = datetime.now(timezone.utc).time()
        current_time_str = current_time.strftime("%H:%M")

        processed_tasks = []
        for task in all_tasks:
            if not TaskService.is_task_active_for_day(task, current_date):
                continue
            processed_task = TaskService.process_task_with_actions(task, current_date)

            activity_status = TaskService.calculate_task_activity_status(processed_task, current_time_str)
            print("------------", activity_status, "-----------------")
            processed_task["is_active"] = activity_status["is_active"]

            print(processed_task.get("status"))
            if activity_status["expired"] and processed_task.get("status") in ["pending", "debugging"]:
                # Change debugging, pending to missed
                TaskModel.update_status(processed_task["task_id"], "SYSTEM", "missed", current_date)
                processed_task["status"] = "missed"

            processed_task["_id"] = str(processed_task["_id"])
            processed_task["assigned_by"] = "admin"
            processed_task["task_type"] = "regular"

            processed_tasks.append(processed_task)

        return processed_tasks

    @staticmethod
    def get_tasks_by_date(date_str, department=None):
        try:
            date_obj = datetime.strptime(date_str, '%Y-%m-%d')
        except ValueError as v:
            raise ValueError("Invalid date format. Use YYYY-MM-DD")
        actions = TaskModel.get_actions_by_date(date_obj)

        tasks = []
        for action in actions:
            task_id = action.get("task_id")
            task = TaskModel.get_task_by_task_id(task_id)
            if task and task.get('department') == department:
                task["status"] = action.get("status", "pending")
                task["comments"] = action.get("comments", [])
                task["status_trail"] = action.get("status_trail", [])
                task["date"] = date_obj
                tasks.append(task)

        for task in tasks:
            task["_id"] = str(task["_id"])
            task["assigned_by"] = "admin"
            task["task_type"] = "regular"
        return tasks

    @staticmethod
    def get_users_for_assignment(department=None):
        user_emails = []
        if department:
            # Get users from specific department
            department_members = DepartmentMemberModel.get_department_members(department)
            user_emails = [member['email'] for member in department_members]

            super_admins = DepartmentMemberModel.get_super_admins()
            user_emails.extend([superadmin['email'] for superadmin in super_admins])
        else:
            # Get all active users when no department specified
            all_users = UserModel.get_all_users()
            user_emails = [user['email'] for user in all_users if user.get("flag") == "active"]

        # Get user details for active users only
        formatted_users = []
        for email in user_emails:
            user = UserModel.get_user_by_email(email)
            if user and user.get("flag") == "active":
                # Get user's department roles for context
                department_roles = DepartmentMemberModel.get_user_roles(email)
                user_departments = [role['department_name'] for role in department_roles if role.get('department_name')]
                
                formatted_users.append({
                    "name": user.get("name", ""),
                    "email": email,
                    "departments": user_departments,
                })
        
        return formatted_users

    @staticmethod
    def update_task_status(user_email, task_id, status):
        current_date = datetime.now(timezone.utc)
        task = TaskModel.get_task_by_task_id(task_id)
        if not task:
            raise ValueError("Task not found")

        action = TaskModel.get_action_for_date(task_id, current_date)
        old_status = action.get('status', 'pending') if action else 'pending'

        result = TaskModel.update_status(task_id, user_email, status, current_date)

        if result.modified_count == 0:
            raise ValueError("Failed to update task status")

        changed_by_user = UserModel.get_user_by_email(user_email)
        changed_by_name = changed_by_user.get('name', user_email) if changed_by_user else user_email

        # Notify assigned users
        user_data = {
            "task_id": task_id,
            "task_title": task.get('title', 'Unknown Task'),
            "old_status": old_status,
            "new_status": status,
            "changed_by": user_email,
            "changed_by_name": changed_by_name,
            "date": current_date.isoformat(),
        }

        message_template = "Task '{task_title}' status changed from '{old_status}' to '{new_status}' by {changed_by_name}"

        message_params = {
            "task_title": task.get('title', 'Unknown Task'),
            "old_status": old_status,
            "new_status": status,
            "changed_by_name": changed_by_name,
            "date_str": current_date or ""
        }

        NotificationService.send_notifications(
            user_emails=task.get('assigned_to', []),
            notification_type="task_status_change",
            title="Task Status Updated",
            message_template=message_template,
            data=user_data,
            exclude_users=[user_email],
            message_params=message_params
        )

        # Emit real-time task status update to connected users
        TaskService._emit_task_status_update(task, old_status, status, changed_by_name, user_email)

        # Notify admins - only those in the task's department
        admin_data = {
            "task_id": task_id,
            "task_title": task.get('title', 'Unknown Task'),
            "old_status": old_status,
            "new_status": status,
            "changed_by": user_email,
            "changed_by_name": changed_by_name,
            "date": current_date.isoformat(),
            "assigned_to": task.get('assigned_to', [])
        }

        task_department = task.get('department')
        
        # Always include super admins
        super_admins = DepartmentMemberModel.get_super_admins()
        admin_emails = [admin['email'] for admin in super_admins]
        
        # Add department admins if task has a department
        if task_department:
            department_admins = DepartmentMemberModel.get_admins_by_department(task_department)
            department_admin_emails = [admin['email'] for admin in department_admins]
            # Add department admins without duplicates
            for email in department_admin_emails:
                if email not in admin_emails:
                    admin_emails.append(email)

        if admin_emails:  # Only send notifications if there are admins to notify
            NotificationService.send_notifications(
                user_emails=admin_emails,
                notification_type="admin_task_update",
                title="Task Status Updated (Admin)",
                message_template="Task '{task_title}' status changed from '{old_status}' to '{new_status}' by {changed_by_name}",
                data=admin_data,
                exclude_users=task.get('assigned_to', []),
                message_params={
                    "task_title": task.get('title', 'Unknown Task'),
                    "old_status": old_status,
                    "new_status": status,
                    "changed_by_name": changed_by_name
                }
            )

        #================= sending notification emails ================== #
        if status=="failed":
            recipient_emails = []
            
            # Always include super admins
            super_admins = DepartmentMemberModel.get_super_admins()
            admin_emails = [admin['email'] for admin in super_admins]
            
            # Add department admins if task has a department
            if task_department:
                department_admins = DepartmentMemberModel.get_admins_by_department(task_department)
                department_admin_emails = [admin['email'] for admin in department_admins]
                # Add department admins without duplicates
                for email in department_admin_emails:
                    if email not in admin_emails:
                        admin_emails.append(email)
            
            recipient_emails.extend(admin_emails)
            recipient_emails.append(user_email)

            message = f"{task['title']} with id: {task_id} status has changed to {status} by {user_email}"

            send_notification_emails(recipient_emails, message)

        #================= sending notification emails ================== #

        return "Task status updated successfully"

    @staticmethod
    def add_comment_to_task(user_email, task_id, comment_text):
 
        comment = {
            "text": comment_text,
            "email": user_email
        }
        current_datetime = datetime.now(timezone.utc)
        # Pass the date object directly
        result = TaskModel.add_comment(task_id, comment, current_datetime.date())

        # Check if the operation was successful (either modified existing or created new)
        # modified_count will be 0 if a new document was created (upsert), but upserted_id will be set
        if result.modified_count == 0 and not result.upserted_id:
            print("Failed to add comment")
            raise ValueError("Failed to add comment")

        # Emit real-time comment update to connected users
        TaskService._emit_task_comment_update(task_id, comment, user_email)
        
        return "Comment added successfully"

    @staticmethod
    def update_task(task_id, update_data):
        required_fields = ['title', 'description', 'assigned_to', 'success_failure_window', 'days']
        for field in required_fields:
            if field not in update_data:
                raise ValueError(f"Missing required field: {field}")

        time_window = update_data.get('success_failure_window', {})
        if not time_window.get('start') or not time_window.get('end'):
            raise ValueError("Start and end times are required")
        
        if 'days' in update_data:
            if not update_data['days'] or len(update_data['days']) == 0:
                raise ValueError("At least one day must be selected")

        task = TaskModel.get_task_by_task_id(task_id)
        if not task:
            raise ValueError("Task not found")

        clean_update_data = {
            'title': update_data['title'],
            'description': update_data['description'],
            'related_info': update_data.get('related_info', ''),
            'assigned_to': update_data['assigned_to'],
            'success_failure_window': time_window,
            'exchange': update_data.get('exchange', ''),
            'days': update_data['days'],
            'repeat':update_data['repeat']
        }

        filtered_update_data = {k: v for k, v in clean_update_data.items()
                              if k not in ['status', 'comments', 'status_trail', 'date']}

        result = TaskModel.update_task(task_id, filtered_update_data)

        if result.modified_count == 0:
            raise ValueError("No changes made to task")

        return "Task updated successfully"

    @staticmethod
    def delete_task(task_id):
        task = TaskModel.get_task_by_task_id(task_id)
        if not task:
            raise ValueError("Task not found")

        result = TaskModel.delete_task(task_id)

        if not result["task_deleted"]:
            raise ValueError("Failed to delete task")

        return f"Task deleted successfully. {result['actions_deleted']} related actions also deleted."

    @staticmethod
    def get_user_tasks(user_email, department=None):
        all_tasks = TaskModel.get_all_tasks_by_user(user_email, department)
        current_date = datetime.now(timezone.utc)
        current_time = datetime.now(timezone.utc).time()
        current_time_str = current_time.strftime("%H:%M")

        processed_tasks = []
        for task in all_tasks:
            if not TaskService.is_task_active_for_day(task, current_date):
                continue 
            processed_task = TaskService.process_task_with_actions(task, current_date)

            activity_status = TaskService.calculate_task_activity_status(processed_task, current_time_str)
            processed_task["is_active"] = activity_status["is_active"]

            if activity_status["expired"] and processed_task.get("status") in ["pending", "debugging"]:
                # Change debugging, pending to missed when expired
                TaskModel.update_status(processed_task["task_id"], "SYSTEM", "missed", current_date)
                processed_task["status"] = "missed"

            processed_task["_id"] = str(processed_task["_id"])
            processed_task["task_type"] = "regular"
            processed_task["assigned_by"] = "admin"

            processed_tasks.append(processed_task)

        return processed_tasks



    @staticmethod
    def validate_time_format(start_time_str, end_time_str):
        try:
            datetime.strptime(start_time_str, "%H:%M")
            datetime.strptime(end_time_str, "%H:%M")
            return {"valid": True}
        except ValueError:
            return {"valid": False, "error": "Time must be in HH:MM format"}

    @staticmethod
    def calculate_task_activity_status(task, current_gmt_time_str):
        """Calculate if task is active based on GMT time comparison"""
        window = task.get("success_failure_window", {})
        start_time = window.get("start")
        end_time = window.get("end")

        if start_time and end_time:
            # Direct GMT to GMT comparison 
            if start_time <= current_gmt_time_str <= end_time:
                return {"is_active": True, "expired": False}
            elif start_time > end_time and (current_gmt_time_str >= start_time or current_gmt_time_str <= end_time):
                return {"is_active": True, "expired": False}
            else:
                task_expired = False
                if start_time <= end_time:
                    task_expired = current_gmt_time_str > end_time
                else:
                    task_expired = end_time < current_gmt_time_str < start_time

                return {"is_active": False, "expired": task_expired}
        else:
            return {"is_active": True, "expired": False}

    @staticmethod
    def process_task_with_actions(task, current_date):
        """Process task with action data """
        task_id = task.get("task_id")

        action = TaskModel.get_action_for_date(task_id, current_date)

        if action:
            task["status"] = action.get("status", "pending")
            task["comments"] = action.get("comments", [])
            task["status_trail"] = action.get("status_trail", [])
        else:
            TaskModel.create_action_for_date(task_id, current_date)

            task["status"] = "pending"
            task["comments"] = []
            task["status_trail"] = []

        task["date"] = current_date

        return task
    
    @staticmethod
    def is_task_active_for_day(task, current_date=datetime.now(timezone.utc)):
        """Check if task should be active on the given date"""
        
        current_day = current_date.strftime('%A').lower()        
        if current_day not in task.get("days", []):
            return False
        # If task repeats, it's always active on selected days
        if task.get("repeat", True):
            return True
        # For non-repeating tasks, checking 7-day window from creation
        creation_date_obj = task["created_at"]

        if creation_date_obj.tzinfo is None:
            creation_date_obj = creation_date_obj.replace(tzinfo=timezone.utc)

        days_since_creation = (current_date - creation_date_obj).days
        return 0 <= days_since_creation < 7

    @staticmethod
    def get_scheduled_tasks(department=None):
        """Get all tasks that are NOT active today"""
        all_tasks = TaskModel.get_all_tasks_simple(department=department)
        current_date = datetime.now(timezone.utc)
        
        scheduled_tasks = []
        for task in all_tasks:
            TaskService.is_task_active_for_day(task, current_date)
            if not TaskService.is_task_active_for_day(task, current_date):
                task_copy = dict(task)
                task_copy["_id"] = str(task_copy["_id"])  # Convert ObjectId to string

                # Convert datetime objects to ISO strings for frontend
                if task_copy.get("created_at"):
                    task_copy["created_at"] = task_copy["created_at"].date().isoformat()

                scheduled_tasks.append(task_copy)
        
        # Sort tasks by creation date (newest first)

        scheduled_tasks.sort(key=lambda x: x.get("created_at", ""))
        
        return scheduled_tasks

    @staticmethod
    def _emit_task_status_update(task, old_status, new_status, changed_by_name, changed_by_email):
        """Emit real-time task status update to connected users"""
        try:
            task_update_data = {
                'task_id': task.get('task_id'),
                'title': task.get('title', 'Unknown Task'),
                'old_status': old_status,
                'new_status': new_status,
                'changed_by': changed_by_email,
                'changed_by_name': changed_by_name,
                'timestamp': datetime.now(timezone.utc).isoformat(),
                'assigned_to': task.get('assigned_to', []),
                'department': task.get('department')
            }

            # Emit to assigned users (their personal rooms)
            for user_email in task.get('assigned_to', []):
                socketio.emit('task_status_updated', task_update_data, to=f"user_{user_email}")

            # Emit to department room if task has department
            if task.get('department'):
                socketio.emit('task_status_updated', task_update_data, to=f"department_{task['department']}")

            # Emit to admin room for all task updates
            socketio.emit('task_status_updated', task_update_data, to="admin_tasks")
            print(f"Emitted task status update to admin_tasks room: {task_update_data['task_id']} -> {task_update_data['new_status']}")

        except Exception as e:
            print(f"Error emitting task status update: {str(e)}")

    @staticmethod
    def _emit_task_comment_update(task_id, comment, user_email):
        """Emit real-time task comment update to connected users"""
        try:
            # Get task details for the comment update
            task = TaskModel.get_task_by_task_id(task_id)
            if not task:
                print(f"Task not found for comment emission: {task_id}")
                return

            # Get user details for the comment
            from app.models.user_model import UserModel
            user_details = UserModel.get_user_by_email(user_email)
            user_name = user_details.get('name', user_email) if user_details else user_email

            comment_update_data = {
                'task_id': task_id,
                'title': task.get('title', 'Unknown Task'),
                'comment': comment,
                'added_by': user_email,
                'added_by_name': user_name,
                'timestamp': datetime.now(timezone.utc).isoformat(),
                'assigned_to': task.get('assigned_to', []),
                'department': task.get('department')
            }

            # Emit to assigned users (their personal rooms)
            for assigned_user_email in task.get('assigned_to', []):
                socketio.emit('task_comment_added', comment_update_data, to=f"user_{assigned_user_email}")

            # Emit to department room if task has department
            if task.get('department'):
                socketio.emit('task_comment_added', comment_update_data, to=f"department_{task['department']}")

            # Emit to admin room for all task updates
            socketio.emit('task_comment_added', comment_update_data, to="admin_tasks")
            print(f"Emitted task comment update to admin_tasks room: {task_id} -> comment by {user_email}")

        except Exception as e:
            print(f"Error emitting task comment update: {str(e)}")
