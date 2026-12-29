import json
import urllib.request
import urllib.error
from email.utils import parseaddr

from django.conf import settings
from django.core.mail.backends.base import BaseEmailBackend

class BrevoEmailBackend(BaseEmailBackend):
    def send_messages(self, email_messages):
        sent = 0
        for message in email_messages:
            try:
                self._send(message)
                sent += 1
            except Exception:
                if not self.fail_silently:
                    raise
        return sent

    def _send(self, message):
        sender_name, sender_email = parseaddr(message.from_email or settings.DEFAULT_FROM_EMAIL)

        payload = {
            "sender": {"name": sender_name or "Invoices App", "email": sender_email},
            "to": [{"email": parseaddr(addr)[1]} for addr in message.to],
            "subject": message.subject,
            "textContent": message.body,
        }

        if message.cc:
            payload["cc"] = [{"email": parseaddr(addr)[1]} for addr in message.cc]
        if message.bcc:
            payload["bcc"] = [{"email": parseaddr(addr)[1]} for addr in message.bcc]
        if message.reply_to:
            payload["replyTo"] = {"email": parseaddr(message.reply_to[0])[1]}

        for content, mimetype in getattr(message, "alternatives", []):
            if mimetype == "text/html":
                payload["htmlContent"] = content

        request = urllib.request.Request(
            "https://api.brevo.com/v3/smtp/email",
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "api-key": settings.BREVO_API_KEY,
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
            method="POST",
        )

        try:
            with urllib.request.urlopen(request, timeout=15) as response:
                response.read()
        except urllib.error.HTTPError as error:
            detail = error.read().decode("utf-8", "ignore")
            raise RuntimeError(f"Brevo email failed ({error.code}): {detail}") from error