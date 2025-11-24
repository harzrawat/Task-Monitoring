from datetime import datetime as dt, timezone, timedelta
from app.extensions import db
from app.models.task_model import TaskModel
from app.services.push_service import PushService
from app.services.task_service import TaskService
from app.services.email_service import send_notification_emails
from app.models.push_subscription_model import PushSubscriptionModel

class SchedulerService:

    @staticmethod
    def convert_gmt_time_to_user_timezone(gmt_time_str, timezone_info):
        """
        Convert GMT time string to user's timezone
        Args:
            gmt_time_str: Time in "HH:MM" format (GMT)
            timezone_info: Dict with timezone info from subscription
        Returns:
            Time string in user's timezone in "HH:MM" format
        """
        try:
            if not gmt_time_str or not isinstance(gmt_time_str, str) or ':' not in gmt_time_str:
                return gmt_time_str
            
            hours, minutes = map(int, gmt_time_str.split(':'))
            
            gmt_datetime = dt.now(timezone.utc).replace(hour=hours, minute=minutes, second=0, microsecond=0)
            
            offset_minutes = timezone_info.get('offset', -330)  # Default to IST offset
            
            user_timezone_offset = timedelta(minutes=-offset_minutes)  # Negative because offset is stored as negative
            user_datetime = gmt_datetime + user_timezone_offset
            
            # Return formatted time
            return user_datetime.strftime("%H:%M")
            
        except (ValueError, TypeError) as e:
            print(f"Error converting time {gmt_time_str}: {e}")
            # Fallback to IST conversion (GMT+5:30)
            try:
                hours, minutes = map(int, gmt_time_str.split(':'))
                total_minutes = hours * 60 + minutes + 330  # Add 5:30 for IST
                new_hours = (total_minutes // 60) % 24
                new_minutes = total_minutes % 60
                return f"{new_hours:02d}:{new_minutes:02d}"
            except:
                return gmt_time_str

    @staticmethod
    def check_and_notify_active_tasks():
        print("Checking for active tasks to notify...")

        try:
            now = dt.now(timezone.utc)
            current_date = now
            current_time_str = now.strftime("%H:%M")

            tasks_to_check = db.tasks.find({
                "task_active_notification_sent": False
            })
            tasks_to_check = list(tasks_to_check)
            print(f"Found {len(tasks_to_check)} tasks to evaluate for notification.")

            notified_count = 0
            for task in tasks_to_check:
                print(f"\nEvaluating task: {task.get('title')} ({task.get('task_id')})")
                
                if not TaskService.is_task_active_for_day(task, current_date):
                    print(f" - Skipping: Not active on {current_date}")
                    continue

                window = task.get("success_failure_window", {})
                start_time = window.get("start")
                end_time = window.get("end")

                print(f" - Active time window: {start_time} to {end_time}")
                is_active_in_window = False

                if start_time and end_time:
                    if start_time <= end_time:
                        if start_time <= current_time_str <= end_time:
                            is_active_in_window = True
                    else:
                        if current_time_str >= start_time or current_time_str <= end_time:
                            is_active_in_window = True


                if is_active_in_window:
                    user_emails = task.get("assigned_to", [])
                    print(f" - Sending notification to users: {user_emails}")
                    
                    # Create a timezone-aware message callback
                    def create_timezone_message(timezone_info):
                        start_time_user_tz = SchedulerService.convert_gmt_time_to_user_timezone(start_time, timezone_info)
                        end_time_user_tz = SchedulerService.convert_gmt_time_to_user_timezone(end_time, timezone_info)
                                                
                        return f"Hey!, Did you update the status of the task '{task['title']}' active from {start_time_user_tz} to {end_time_user_tz}"
                    
                    notification_sent = 0
                    for user_email in user_emails:
                        notification_data = {
                            "title": f"{task['title']}",
                            "timezone_message_callback": create_timezone_message
                        }
                        notification_sent += PushService.send_push_notification(user_email, notification_data)
                    
                    if user_emails:
                        ist_start_time = SchedulerService.convert_gmt_time_to_user_timezone(start_time, {'offset': -330})
                        ist_end_time = SchedulerService.convert_gmt_time_to_user_timezone(end_time, {'offset': -330})
                        
                        email_subject = f"Task Active: {task['title']}"
                        email_message = f"""
Hey!,

Your task "{task['title']}" is now active.

Task Details:
- Title: {task['title']}
- Description: {task.get('description', 'No description provided')}
- Active Time Window: {ist_start_time} to {ist_end_time} (IST)
- Task ID: {task.get('task_id', 'N/A')}

Please update the status of this task as soon as possible.

Best regards,
                        """
                        
                        try:
                            send_notification_emails(user_emails, email_message, email_subject)
                            print(f" - Email notifications sent to {len(user_emails)} users")
                        except Exception as e:
                            print(f" - Error sending email notifications: {str(e)}")
                        
                    if notification_sent > 0:
                        TaskModel.update_task(task['task_id'], {'task_active_notification_sent': True})
                        notified_count += 1

            

            if notified_count > 0:
                print(f"Finished notifying {notified_count} tasks.")
            else:
                print("No tasks matched the criteria for notification.")

        except Exception as e:
            print(f"ERROR: {str(e)}")

    @staticmethod
    def reset_daily_notification_flags():
        print("Resetting daily notification flags...")

        try:
            query = {
                "repeat": True,
                "task_active_notification_sent": True
            }
            update = {
                "$set": {"task_active_notification_sent": False}
            }

            result = db.tasks.update_many(query, update)
            print(f"Reset {result.modified_count} tasks' notification flags.")

        except Exception as e:
            print(f"ERROR: {str(e)}")
