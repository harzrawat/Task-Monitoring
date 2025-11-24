import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os

def send_notification_emails(recipient_emails, message, subject="Task Status Notification", html_message=None):
    try:
        smtp_server = os.getenv('SMTP_SERVER')
        smtp_port = int(os.getenv('SMTP_PORT', 587))
        sender_email = os.getenv('SENDER_EMAIL')
        sender_password = os.getenv('SENDER_PASSWORD')
        
        # Create message
        msg = MIMEMultipart('alternative')
        msg['From'] = sender_email
        msg['Subject'] = subject
        
        # Add plain text version
        msg.attach(MIMEText(message, 'plain'))
        
        # Add HTML version if provided
        if html_message:
            msg.attach(MIMEText(html_message, 'html'))
        
        # Connect to server and send emails
        server = smtplib.SMTP(smtp_server, smtp_port)
        server.starttls()
        server.login(sender_email, sender_password)
        
        for email in recipient_emails:
            msg['To'] = email
            server.send_message(msg)
            del msg['To']
        
        server.quit()
                
    except Exception as e:
        print(f"Error sending emails: {str(e)}")
