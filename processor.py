

import re


def extract_field(text, patterns):
    for pattern in patterns:
        match = re.search(
            pattern,
            text,
            re.IGNORECASE | re.MULTILINE
        )

        if match:
            return match.group(1).strip()

    return "Not Found"


def process_invoice(text):

    invoice_data = {

        "Vendor Name": extract_field(text, [
            r"Vendor\s*:\s*(.+)",
            r"Supplier\s*:\s*(.+)",
            r"Seller\s*:\s*(.+)"
        ]),

        "Invoice Number": extract_field(text, [
            r"Invoice\s*(?:Number|No\.?|#)\s*[:\-]?\s*([A-Z0-9\-/]+)"
        ]),

        "Invoice Date": extract_field(text, [
            r"Invoice\s*Date\s*[:\-]?\s*(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})",
            r"Date\s*[:\-]?\s*(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})"
        ]),

        "Subtotal": extract_field(text, [
            r"Subtotal\s*[:\-]?\s*₹?\s*([\d,]+\.?\d*)"
        ]),

        "GST / Tax": extract_field(text, [
            r"GST\s*[:\-]?\s*₹?\s*([\d,]+\.?\d*)",
            r"Tax\s*[:\-]?\s*₹?\s*([\d,]+\.?\d*)"
        ]),

        "Total Amount": extract_field(text, [
            r"Total\s*Amount\s*[:\-]?\s*₹?\s*([\d,]+\.?\d*)",
            r"Grand\s*Total\s*[:\-]?\s*₹?\s*([\d,]+\.?\d*)",
            r"Total\s*[:\-]?\s*₹?\s*([\d,]+\.?\d*)"
        ]),

        "Payment Status": extract_field(text, [
            r"Payment\s*Status\s*[:\-]?\s*(Paid|Pending|Unpaid)"
        ])
    }

    return invoice_data
