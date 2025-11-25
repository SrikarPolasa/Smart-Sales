from flask_mail import Mail, Message
from flask import current_app

mail = Mail()

def send_email(to, subject, template, **kwargs):
    msg = Message(
        subject,
        recipients=[to],
        sender=current_app.config['MAIL_DEFAULT_SENDER']
    )
    msg.body = template
    try:
        print(f"📧 Attempting to send email to {to}...")
        print(f"📧 Subject: {subject}")
        print(f"📧 Sender: {current_app.config['MAIL_DEFAULT_SENDER']}")
        mail.send(msg)
        print("✅ Email sent successfully!")
        return True
    except Exception as e:
        print(f"❌ Error sending email: {e}")
        return False

def send_verification_email(to, otp):
    subject = "Verify your email address"
    template = f"""
    Hello,
    
    Your verification code is: {otp}
    
    Please enter this code to verify your account.
    
    If you did not request this, please ignore this email.
    """
    return send_email(to, subject, template)

def send_password_reset_email(to, otp):
    subject = "Password Reset Request"
    template = f"""
    Hello,
    
    Your password reset code is: {otp}
    
    Please enter this code to reset your password.
    
    If you did not request this, please ignore this email.
    """
    return send_email(to, subject, template)