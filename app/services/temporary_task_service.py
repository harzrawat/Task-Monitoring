from datetime import datetime as dt, date, timezone
from bson import ObjectId
from app.models.temporary_task_model import TemporaryTaskModel
from app.models.task_model import TaskModel
from app.models.user_model import UserModel
from app.services.email_service import send_notification_emails
from app.services.notification_service import NotificationService




class TemporaryTaskService:
    @staticmethod
    def assign_task_temporarily(assigner_email, assignment_data, send_note=True):
        try:
            print(f"DEBUG: assign_task_temporarily called with assigner_email={assigner_email}, assignment_data={assignment_data}")
            
            if not assigner_email:
                return {"success": False, "error": "Missing assigner_email"}
            
            required_fields = ['task_id', 'assigned_to', 'assignment_start_date', 'assignment_end_date']
            for field in required_fields:
                if field not in assignment_data:
                    print(f"DEBUG: Missing field: {field}")
                    return {"success": False, "error": f"Missing required field: {field}"}
            
            task_id = assignment_data['task_id']

            if isinstance(assignment_data['assignment_start_date'], str):
                start_date = dt.strptime(assignment_data['assignment_start_date'], '%Y-%m-%d')
            else:
                start_date = assignment_data['assignment_start_date']
            
            if isinstance(assignment_data['assignment_end_date'], str):
                end_date = dt.strptime(assignment_data['assignment_end_date'], '%Y-%m-%d')
            else:
                end_date = assignment_data['assignment_end_date']

            if start_date > end_date:
                return {"success": False, "error": "Start date cannot be after end date"}
            
            assignment_data['assignment_start_date'] = start_date.strftime('%Y-%m-%d')
            assignment_data['assignment_end_date'] = end_date.strftime('%Y-%m-%d')

            
            original_task = TaskModel.get_task_by_task_id(task_id)
            if not original_task:
                return {"success": False, "error": f"Task with ID {task_id} not found"}
            
            current_assigned = original_task.get("assigned_to", [])

            if assignment_data['assigned_to'] in set(current_assigned):
                return {"success": True, "error": "User is already assigned to this task"}
            
            updated_assigned = current_assigned + [assignment_data['assigned_to']]
            try:
                TaskModel.update_task(task_id, {"assigned_to": updated_assigned})
            except Exception:
                return {"success": False, "error": "Failed to update task assignment"}

            temp_task_data = {
                "task_id": task_id,
                "task_title": original_task.get("title", f"Task #{task_id}"),
                "assigned_by": assigner_email,
                "assigned_to": assignment_data['assigned_to'],
                "assignment_start_date": start_date,
                "assignment_end_date": end_date,
                "reason": assignment_data.get("reason", ""),
                "department": assignment_data.get("department", "")
            }

            TemporaryTaskModel.create_temporary_task(temp_task_data)

            task = TaskModel.get_task_by_task_id(task_id)

            # Send real-time notification for temporary assignment
            assigned_by_user = UserModel.get_user_by_email(assigner_email)
            assigned_by_name = assigned_by_user.get('name', assigner_email) if assigned_by_user else assigner_email

            assigned_to_user = UserModel.get_user_by_email(assignment_data['assigned_to'])
            assigned_to_name = assigned_to_user.get('name', assignment_data['assigned_to']) if assigned_to_user else assignment_data['assigned_to']

            date_str = f"{temp_task_data['assignment_start_date']} to {temp_task_data['assignment_end_date']}"
            
            # Notify the assigned user
            if send_note:
                user_data = {
                    "task_id": task_id,
                    "task_title": task.get('title', 'Unknown Task'),
                    "assigned_by": assigner_email,
                    "assigned_by_name": assigned_by_name,
                    "date": date_str,
                    "temporary": True
                }

                NotificationService.send_notifications(
                    user_emails=[assignment_data['assigned_to']],
                    notification_type="temporary_assignment",
                    title="Temporary Task Assignment",
                    message_template="Task '{task_title}' has been temporarily assigned to you for {date_str} by {assigned_by_name}",
                    data=user_data,
                    exclude_users=[assigner_email],  # not notifying if self-assignment
                    message_params={
                        "task_title": task.get('title', 'Unknown Task'),
                        "assigned_by_name": assigned_by_name,
                        "date_str": date_str
                    }
                )

                # Notify admins
                admin_data = {
                    "task_id": task_id,
                    "task_title": task.get('title', 'Unknown Task'),
                    "assigned_to": assignment_data['assigned_to'],
                    "assigned_to_name": assigned_to_name,
                    "assigned_by": assigner_email,
                    "assigned_by_name": assigned_by_name,
                    "date": date_str,
                    "temporary": True
                }

                admin_emails = [admin['email'] for admin in UserModel.get_all_users_with_role_admin()]
                NotificationService.send_notifications(
                    user_emails=admin_emails,
                    notification_type="admin_temporary_assignment",
                    title="Temporary Assignment (Admin)",
                    message_template="Task '{task_title}' temporarily assigned to {assigned_to_name} by {assigned_by_name} for {date_str}",
                    data=admin_data,
                    message_params={
                        "task_title": task.get('title', 'Unknown Task'),
                        "assigned_to_name": assigned_to_name,
                        "assigned_by_name": assigned_by_name,
                        "date_str": date_str
                    }
                )

            #================= sending notification emails ================== #
            # now using in app notifications instead of email

            # if send_email:
            #     recipient_emails = []
            #     recipient_emails.append(assignment_data['assigned_to'])

            #     message = f""" Dear {assignment_data['assigned_to']},
            #     {task['title']} with task_id: '{task_id}' has been temporarily assigned to you by {assigner_email} from {temp_task_data['assignment_start_date']} to {temp_task_data['assignment_end_date']} and he states the reason as:
            #     '{assignment_data.get("reason", "")}'"""
            #     send_notification_emails(recipient_emails, message)

            #================= sending notification emails ================== #

            return {
                "success": True,
            }

        except Exception as e:
            print(f"DEBUG: Exception in assign_task_temporarily: {str(e)}")
            return {"success": False, "error": f"Failed to create temporary assignment: {str(e)}"}

    @staticmethod
    def get_user_temporary_tasks(user_email, department=None):
        """Get all temporary tasks for current user (both assigned by and assigned to)"""
        try:
            assigned_by_tasks = TemporaryTaskModel.get_temporary_tasks_assigned_by_user(user_email, department=department)

            current_date = dt.now(timezone.utc)
            assigned_to_tasks = TemporaryTaskModel.get_temporary_tasks_assigned_to_user(user_email, department=department)

            all_temp_tasks = assigned_by_tasks + assigned_to_tasks

            active_tasks = []
            for task in all_temp_tasks:

                if task["assignment_end_date"] < current_date:
                    try:
                        TemporaryTaskService.delete_temporary_assignment(task["_id"])
                        continue
                    except Exception as e:
                        continue

                task["_id"] = str(task["_id"])
                # Use stored task_title instead of querying main tasks collection
                task["title"] = task.get("task_title", f"Task #{task['task_id']}")

                assigner_user = UserModel.get_user_by_email(task["assigned_by"])
                if assigner_user:
                    task["assigner_name"] = assigner_user.get("name", task["assigned_by"])
                else:
                    task["assigner_name"] = task["assigned_by"]

                assignee_user = UserModel.get_user_by_email(task["assigned_to"])
                if assignee_user:
                    task["assignee_name"] = assignee_user.get("name", task["assigned_to"])
                else:
                    task["assignee_name"] = task["assigned_to"]

                # Converting datetime objects to ISO strings for frontend
                if task.get("assignment_start_date"):
                    task["assignment_start_date"] = task["assignment_start_date"].date().isoformat()
                if task.get("assignment_end_date"):
                    task["assignment_end_date"] = task["assignment_end_date"].date().isoformat()

                # Add department information if available
                if not task.get("department"):
                    task["department"] = "N/A"

                active_tasks.append(task)

            return {"success": True, "tasks": active_tasks}
        except Exception as e:
            return {"success": False, "error": f"Failed to get temporary tasks: {str(e)}"}

    @staticmethod
    def update_temporary_assignment(obj_id_str, update_data):
        try:
            obj_id = ObjectId(obj_id_str)

            temp_task = TemporaryTaskModel.get_temporary_task_by_obj_id(obj_id)
            if not temp_task:
                return {"success": False, "error": "Temporary task not found"}

            if 'assignment_start_date' in update_data:
                try:
                    if isinstance(update_data['assignment_start_date'], str):
                        update_data['assignment_start_date'] = dt.strptime(update_data['assignment_start_date'], '%Y-%m-%d')
                except ValueError:
                    return {"success": False, "error": "Invalid start date format. Use YYYY-MM-DD"}
            
            if 'assignment_end_date' in update_data:
                try:
                    if isinstance(update_data['assignment_end_date'], str):
                        update_data['assignment_end_date'] = dt.strptime(update_data['assignment_end_date'], '%Y-%m-%d')
                except ValueError:
                    return {"success": False, "error": "Invalid end date format. Use YYYY-MM-DD"}
            
            if 'assignment_start_date' in update_data and 'assignment_end_date' in update_data:
                if update_data['assignment_start_date'] > update_data['assignment_end_date']:
                    return {"success": False, "error": "Start date cannot be after end date"}

            result = TemporaryTaskModel.update_temporary_assignment(obj_id, update_data)

            if result.modified_count == 0:
                return {"success": False, "error": "Failed to update assignment"}

            return {"success": True, "message": "Assignment updated successfully"}

        except Exception as e:
            return {"success": False, "error": f"Failed to update assignment: {str(e)}"}

    @staticmethod
    def delete_temporary_assignment( obj_id_str):
        try:
            try:
                obj_id = ObjectId(obj_id_str)
            except:
                return {"success": False, "error": "Invalid task ID format"}

            temp_task = TemporaryTaskModel.get_temporary_task_by_obj_id(obj_id)
            if not temp_task:
                return {"success": False, "error": "Temporary task not found"}

            task_id = temp_task["task_id"]
            assigned_to_user = temp_task["assigned_to"]

            try:
                TaskModel.remove_user_from_assignment(task_id, assigned_to_user)

            except Exception as e:
                return {"success": False, "error": f"Failed to update main task assignment: {str(e)}"}

            result = TemporaryTaskModel.delete_temporary_task(obj_id)

            if result.deleted_count == 0:
                return {"success": False, "error": "Failed to delete assignment"}

            return {"success": True, "message": "Assignment deleted successfully"}

        except Exception as e:
            return {"success": False, "error": f"Failed to delete assignment: {str(e)}"}

    @staticmethod
    def get_all_temporary_tasks(department=None):
        try:
            temp_tasks = TemporaryTaskModel.get_all_temporary_tasks(department=department)
            current_date = dt.now(timezone.utc)

            active_tasks = []
            for task in temp_tasks:
                
                if task["assignment_end_date"] < current_date:
                    try:
                        TemporaryTaskService.delete_temporary_assignment(task["_id"])
                        continue
                    except Exception as e:
                        continue

                task["_id"] = str(task["_id"])
                # Use stored task_title instead of querying main tasks collection
                task["title"] = task.get("task_title", f"Task #{task['task_id']}")
                
                assigner_user = UserModel.get_user_by_email(task["assigned_by"])
                if assigner_user:
                    task["assigner_name"] = assigner_user.get("name", task["assigned_by"])
                else:
                    task["assigner_name"] = task["assigned_by"]

                assignee_user = UserModel.get_user_by_email(task["assigned_to"])
                if assignee_user:
                    task["assignee_name"] = assignee_user.get("name", task["assigned_to"])
                else:
                    task["assignee_name"] = task["assigned_to"]
                
                # Converting datetime objects to ISO strings for frontend
                if task.get("assignment_start_date"):
                    task["assignment_start_date"] = task["assignment_start_date"].date().isoformat()
                if task.get("assignment_end_date"):
                    task["assignment_end_date"] = task["assignment_end_date"].date().isoformat()
                
                # Add department information if available
                if not task.get("department"):
                    task["department"] = "N/A"

                active_tasks.append(task)


            return {"success": True, "tasks": active_tasks}
        except Exception as e:
            return {"success": False, "error": f"Failed to get temporary tasks: {str(e)}"}
