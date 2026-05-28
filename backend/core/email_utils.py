import resend
from core.config import settings

# Initialize Resend API Key
resend.api_key = settings.RESEND_API_KEY

def send_email(subject: str, email_to: str, body: str):
    params = {
        "from": settings.EMAIL_FROM,
        "to": [email_to],
        "subject": subject,
        "html": body,
    }

    try:
        email_response = resend.Emails.send(params)
        print("✅ EMAIL RESPONSE:", email_response)
        return email_response
    except Exception as e:
        print(f"❌ Failed to send email: {e}")
        return None