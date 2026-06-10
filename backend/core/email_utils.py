import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from core.config import settings

def send_email(subject: str, email_to: str, body: str):
    sender_email = settings.EMAIL_HOST_USER
    sender_password = settings.EMAIL_HOST_PASSWORD

    # 1. "alternative" tag
    msg = MIMEMultipart("alternative")
    msg["From"] = f"VMate <{sender_email}>"
    msg["To"] = email_to
    msg["Subject"] = subject

    # 2. PLAIN TEXT FALLBACK (Ye add karna bahut zaroori hai!)
    # Hum HTML message me se sirf text nikal kar yahan daal rahe hain
    text_body = "Please verify your VMate account using the link sent in this email."
    
    part1 = MIMEText(text_body, "plain")
    part2 = MIMEText(body, "html")

    # 3. Order matters! Hamesha pehle plain text attach karo, fir HTML
    msg.attach(part1)
    msg.attach(part2)

    try:
        server = smtplib.SMTP("smtp.gmail.com", 587)
        server.starttls() 
        server.login(sender_email, sender_password)
        
        server.send_message(msg)
        server.quit()
        
        print(f"✅ EMAIL SENT SUCCESSFULLY TO: {email_to}")
        return True
    except Exception as e:
        print(f"❌ SMTP FAILED for {email_to}: {e}")
        return False