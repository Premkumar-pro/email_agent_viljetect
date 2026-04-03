import os
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List, Optional
from sqlalchemy.orm import Session

from agent_framework.azure import AzureOpenAIChatClient

from mail.sender import send_bulk_emails

from authentication.database import get_db
from authentication.security import get_current_admin
from authentication.models import EmailCampaign, Admin

router = APIRouter(prefix="/generate", tags=["Email Generator"])

# ---------- Request Schemas ----------
class LinkItem(BaseModel):
    label: Optional[str] = None
    url: str

class EmailRequest(BaseModel):
    intent: str
    tone: str
    links: List[LinkItem] = []

class SendEmailRequest(BaseModel):
    subject: str
    body: str
    users: List[dict]  # {name, email, is_valid}

# ---------- Agent 1: Input Agent ----------
def input_agent(data: EmailRequest) -> dict:
    if not data.intent or not data.tone:
        raise ValueError("Intent and tone are required")

    formatted_links = [
        f"{item.label}: {item.url}" if item.label else item.url
        for item in data.links
    ]

    return {
        "intent": data.intent.strip(),
        "tone": data.tone.strip(),
        "links": formatted_links
    }

# ---------- Agent 2: Subject Agent ----------
azure_endpoint = os.getenv("AZURE_OPENAI_ENDPOINT")
azure_deployment = os.getenv("AZURE_OPENAI_CHAT_DEPLOYMENT_NAME")
azure_api_key = os.getenv("AZURE_OPENAI_API_KEY")
azure_api_version = os.getenv("AZURE_OPENAI_API_VERSION")

subject_agent = AzureOpenAIChatClient(
    endpoint=azure_endpoint,
    deployment_name=azure_deployment,
    api_key=azure_api_key,
    api_version=azure_api_version,
).as_agent(
    instructions="""
Generate ONE professional email subject.
Match tone. Output only subject.
"""
)

# ---------- Agent 3: Body Agent ----------
body_agent = AzureOpenAIChatClient(
    endpoint=azure_endpoint,
    deployment_name=azure_deployment,
    api_key=azure_api_key,
    api_version=azure_api_version,
).as_agent(
    instructions="""
Use {{name}} placeholder.
No markdown. Output body only.

Format:

Dear {{name}},

<body>

Include links if provided:
- If links exist, append a short "Useful Links:" section.
- List each link on its own line using plain text (Label: URL or URL).

Best regards,
ViljeTech Team
"""
)

# ---------- Generate Email ----------
@router.post("/email")
async def generate_email(data: EmailRequest):
    clean_input = input_agent(data)

    subject_response = await subject_agent.run(
        f"Intent: {clean_input['intent']}\nTone: {clean_input['tone']}"
    )
    subject = subject_response.text.strip()

    body_response = await body_agent.run(
        f"""
Intent: {clean_input['intent']}
Tone: {clean_input['tone']}
Links: {', '.join(clean_input['links']) if clean_input['links'] else 'None'}
"""
    )
    body = body_response.text.strip()

    return {
        "company": "ViljeTech",
        "subject": subject,
        "email_body": body,
        "links": clean_input["links"]
    }

# ---------- Send Emails + Store Campaign ----------
@router.post("/send-emails")
async def send_emails(
    data: SendEmailRequest,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    if not data.users:
        return {"message": "No users to send"}

    total_recipients = len(data.users)

    # 🔹 Create campaign record (PENDING)
    campaign = EmailCampaign(
        subject=data.subject,
        total_recipients=total_recipients,
        sent_count=0,       # initialize
        failed_count=0,     # initialize
        status="pending",
        admin_id=current_admin.id
    )

    db.add(campaign)
    db.commit()
    db.refresh(campaign)

    result = send_bulk_emails(
        subject=data.subject,
        body=data.body,
        users=data.users
    )
    sent_count = result.get("sent_count", 0)
    failed_count = result.get("failed_count", 0)

    # 🔹 Update final status and store counts
    campaign.sent_count = sent_count
    campaign.failed_count = failed_count
    campaign.status = (
        "success" if failed_count == 0
        else "partial" if sent_count > 0
        else "failed"
    )
    db.commit()

    return {
        "campaign_id": campaign.id,
        "subject": campaign.subject,
        "total": total_recipients,
        "sent": sent_count,
        "failed": failed_count,
        "sent_count": sent_count,
        "failed_count": failed_count,
        "status": campaign.status
    }

# ---------- Fetch all campaigns for current admin ----------
@router.get("/campaigns")
def get_campaigns(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    campaigns = db.query(EmailCampaign).filter(EmailCampaign.admin_id == current_admin.id).all()
    return [
        {
            "id": c.id,
            "subject": c.subject,
            "status": c.status,
            "total_recipients": c.total_recipients,
            "sent_count": c.sent_count,
            "failed_count": c.failed_count,
            "last_sent": c.created_at
        } for c in campaigns
    ]
