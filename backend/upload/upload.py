from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
import pandas as pd
import re

from authentication.security import get_current_admin
from authentication.models import Admin
from constants.errors import (
    ONLY_EXCEL_ALLOWED,
    INVALID_EXCEL_FILE,
    EMAIL_COLUMN_NOT_FOUND,
)

router = APIRouter(prefix="/upload", tags=["Upload"])


# ---------- helpers ----------
def is_valid_email(email: str) -> bool:
    pattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
    return bool(re.match(pattern, str(email)))


def normalize_column(col: str) -> str:
    return (
        col.lower()
        .replace(" ", "")
        .replace("-", "")
        .replace("_", "")
    )


# ---------- API ----------
@router.post("/excel")
async def upload_excel(
    file: UploadFile = File(...),
    current_admin: Admin = Depends(get_current_admin)
):
    if not file.filename.endswith((".xlsx", ".xls")):
        raise HTTPException(status_code=400, detail=ONLY_EXCEL_ALLOWED)

    try:
        df = pd.read_excel(file.file)
    except Exception:
        raise HTTPException(status_code=400, detail=INVALID_EXCEL_FILE)

    # Normalize column names
    normalized_columns = {normalize_column(col): col for col in df.columns}

    name_aliases = ["name", "username", "fullname"]
    email_aliases = ["email", "mail", "emailid", "useremail"]

    name_col = None
    email_col = None

    for key, original in normalized_columns.items():
        if key in name_aliases:
            name_col = original
        if key in email_aliases:
            email_col = original

    if not email_col:
        raise HTTPException(status_code=400, detail=EMAIL_COLUMN_NOT_FOUND)

    users = []
    valid_emails = []
    invalid_emails = []

    for _, row in df.iterrows():
        name = row.get(name_col, "N/A") if name_col else "N/A"
        email = str(row.get(email_col)).strip()

        is_valid = is_valid_email(email)

        user_data = {
            "name": name,
            "email": email,
            "is_valid": is_valid
        }

        users.append(user_data)

        if is_valid:
            valid_emails.append(email)
        else:
            invalid_emails.append(email)

    return {
        "total_members": len(users),
        "valid_email_count": len(valid_emails),
        "invalid_email_count": len(invalid_emails),
        "users": users
    }
