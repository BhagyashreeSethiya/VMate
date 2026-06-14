import resend
from core.config import settings

# Aapki API Key setup karna (ensure kijiye ki settings file mein RESEND_API_KEY add ho)
resend.api_key = settings.RESEND_API_KEY

def send_email(subject: str, email_to: str, body: str):
    # Ab hum Gmail ki jagah apna naya verified domain use karenge!
    sender_email = "VMate <noreply@vmate.space>" 
    
    text_fallback = "Please verify your VMate account using the link sent in this email."

    params = {
        "from": sender_email,
        "to": [email_to],
        "subject": subject,
        "html": body,
        "text": text_fallback, # Resend automatically isko plain-text part mein attach kar dega
    }

    try:
        # SMTP server connect karne ki jagah bas ek API call
        email_response = resend.Emails.send(params)
        
        print(f"✅ EMAIL SENT SUCCESSFULLY TO: {email_to} | ID: {email_response.get('id')}")
        return True
    except Exception as e:
        print(f"❌ RESEND FAILED for {email_to}: {e}")
        return False