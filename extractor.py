import pymupdf
import pytesseract
from PIL import Image
import io
import os
import platform
import shutil

if platform.system() == "Windows":
    windows_path = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
    if os.path.exists(windows_path):
        pytesseract.pytesseract.tesseract_cmd = windows_path
else:
    pytesseract.pytesseract.tesseract_cmd = shutil.which("tesseract") or "tesseract"


def extract_from_pdf(file_path):
    text = ""

    try:
        doc = pymupdf.open(file_path)

        for page in doc:
            text += page.get_text() + "\n"

        doc.close()

        if not text.strip():
            doc = pymupdf.open(file_path)

            for page in doc:
                pix = page.get_pixmap(dpi=200)
                image = Image.open(io.BytesIO(pix.tobytes("png")))
                text += pytesseract.image_to_string(image) + "\n"

            doc.close()

        return text

    except Exception as e:
        return f"PDF extraction error: {e}"


def extract_from_image(file_path):
    try:
        image = Image.open(file_path)
        return pytesseract.image_to_string(image)

    except Exception as e:
        return f"Image extraction error: {e}"


def extract_text(file_path):
    extension = os.path.splitext(file_path)[1].lower()

    if extension == ".pdf":
        return extract_from_pdf(file_path)

    elif extension in [".jpg", ".jpeg", ".png"]:
        return extract_from_image(file_path)

    else:
        return "Unsupported file format"