
import pymupdf
import pytesseract
from PIL import Image
import io
import os

# Configure Tesseract OCR
pytesseract.pytesseract.tesseract_cmd = (
    r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)


def extract_from_pdf(file_path):
    """Extract text from PDF invoices."""
    text = ""

    try:
        doc = pymupdf.open(file_path)

        for page in doc:
            page_text = page.get_text()
            text += page_text + "\n"

        doc.close()

        # Scanned PDF fallback
        if not text.strip():
            doc = pymupdf.open(file_path)

            for page in doc:
                pix = page.get_pixmap(dpi=200)
                image = Image.open(
                    io.BytesIO(pix.tobytes("png"))
                )
                text += pytesseract.image_to_string(image) + "\n"

            doc.close()

        return text

    except Exception as e:
        return f"PDF extraction error: {e}"


def extract_from_image(file_path):
    """Extract text from JPG and PNG invoices."""

    try:
        image = Image.open(file_path)
        text = pytesseract.image_to_string(image)
        return text

    except Exception as e:
        return f"Image extraction error: {e}"


def extract_text(file_path):
    """Automatically detect document format."""

    extension = os.path.splitext(file_path)[1].lower()

    if extension == ".pdf":
        return extract_from_pdf(file_path)

    elif extension in [".jpg", ".jpeg", ".png"]:
        return extract_from_image(file_path)

    else:
        return "Unsupported file format"
