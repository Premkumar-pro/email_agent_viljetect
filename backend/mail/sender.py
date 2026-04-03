from typing import List
from .smtp_service import send_email

def send_bulk_emails(subject: str, body: str, users: List[dict]) -> dict:
    """
    Send emails to multiple users.
    Each user dict must have: { "name": "Prem", "email": "prem@gmail.com" }
    Returns dict with sent and failed counts.
    """
    sent_count = 0
    failed_count = 0

    for user in users:
        # Skip invalid emails
        if not user.get("is_valid", False):
            failed_count += 1
            continue

        # Replace {{name}} placeholder
        personalized_body = body.replace("{{name}}", user.get("name", "User"))

        success = send_email(
            to_email=user["email"],
            subject=subject,
            body=personalized_body
        )

        if success:
            sent_count += 1
        else:
            failed_count += 1

    return {
        "sent_count": sent_count,
        "failed_count": failed_count
    }
