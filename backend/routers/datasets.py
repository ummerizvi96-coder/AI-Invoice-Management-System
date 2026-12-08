
from fastapi import APIRouter, UploadFile, File, HTTPException
from pathlib import Path
import pandas as pd
import json
import uuid

router = APIRouter(prefix="/datasets", tags=["Datasets"])

UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_EXTENSIONS = {
    ".csv", ".xlsx", ".xls", ".json",
    ".pdf", ".jpg", ".jpeg", ".png"
}

@router.post("/upload")
async def upload_dataset(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file selected")

    original_name = Path(file.filename).name
    extension = Path(original_name).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Unsupported file format")

    content = await file.read()

    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    if len(content) > 20 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File size must be under 20 MB")

    saved_name = f"{uuid.uuid4().hex}_{original_name}"
    file_path = UPLOAD_DIR / saved_name
    file_path.write_bytes(content)

    result = {
        "filename": original_name,
        "file_type": extension.lstrip(".").upper(),
        "message": "File uploaded successfully",
        "preview": [],
        "columns": [],
        "total_records": 0
    }

    try:
        if extension == ".csv":
            df = pd.read_csv(file_path)

        elif extension in [".xlsx", ".xls"]:
            df = pd.read_excel(file_path)

        elif extension == ".json":
            with open(file_path, "r", encoding="utf-8") as json_file:
                json_data = json.load(json_file)

            if isinstance(json_data, list):
                df = pd.json_normalize(json_data)
            elif isinstance(json_data, dict):
                df = pd.json_normalize([json_data])
            else:
                raise ValueError("JSON must contain an object or array")

        else:
            result["message"] = (
                "File uploaded successfully. Document extraction "
                "will be implemented in the Document AI module."
            )
            result["file_path"] = str(file_path)
            return result

        df = df.astype(object).where(pd.notna(df), None)

        result["columns"] = df.columns.tolist()
        result["total_records"] = len(df)
        result["preview"] = df.head(10).to_dict(orient="records")

        return result

    except Exception as error:
        file_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=400,
            detail=f"Could not process file: {str(error)}"
        )
