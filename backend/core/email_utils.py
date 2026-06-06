import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from core.config import settings

def send_email(subject: str, email_to: str, body: str):
    sender_email = settings.EMAIL_HOST_USER
    sender_password = settings.EMAIL_HOST_PASSWORD

    msg = MIMEMultipart("alternative")
    # Sender name 'Roommate Finder' dikhega jisse spam filter thoda relax ho
    msg["From"] = f"VIT BHOPAL-VMate <{sender_email}>"
    msg["To"] = email_to
    msg["Subject"] = subject

    # HTML content attach kar rahe hain
    msg.attach(MIMEText(body, "html"))

    try:
        # Gmail ka SMTP server aur TLS port 587
        server = smtplib.SMTP("smtp.gmail.com", 587)
        server.starttls()  # Connection secure karne ke liye
        server.login(sender_email, sender_password)
        
        server.send_message(msg)
        server.quit()
        
        print(f"✅ EMAIL SENT SUCCESSFULLY TO: {email_to}")
        return True
    except Exception as e:
        print(f"❌ SMTP FAILED for {email_to}: {e}")
        return False