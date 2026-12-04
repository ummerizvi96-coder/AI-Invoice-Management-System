
import sqlite3

DB_NAME = "invoices.db"


def create_table():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS invoices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            filename TEXT,
            vendor_name TEXT,
            invoice_number TEXT,
            invoice_date TEXT,
            subtotal TEXT,
            tax TEXT,
            total_amount TEXT,
            payment_status TEXT,
            raw_text TEXT
        )
    """)

    conn.commit()
    conn.close()


def remove_existing_duplicates():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()

    cursor.execute("""
        DELETE FROM invoices
        WHERE
            vendor_name IS NOT NULL
            AND invoice_number IS NOT NULL
            AND LOWER(TRIM(vendor_name)) NOT IN ('', 'not found')
            AND LOWER(TRIM(invoice_number)) NOT IN ('', 'not found')
            AND EXISTS (
                SELECT 1
                FROM invoices AS other
                WHERE
                    LOWER(TRIM(other.vendor_name)) =
                    LOWER(TRIM(invoices.vendor_name))
                    AND
                    LOWER(TRIM(other.invoice_number)) =
                    LOWER(TRIM(invoices.invoice_number))
                    AND other.id < invoices.id
            )
    """)

    deleted_count = cursor.rowcount

    conn.commit()
    conn.close()

    return deleted_count


def save_invoice(filename, invoice_data, raw_text):

    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()

    vendor_name = invoice_data.get("Vendor Name", "Not Found")
    invoice_number = invoice_data.get("Invoice Number", "Not Found")

    if (
        vendor_name
        and invoice_number
        and str(vendor_name).strip().lower() != "not found"
        and str(invoice_number).strip().lower() != "not found"
    ):

        cursor.execute("""
            SELECT id FROM invoices
            WHERE LOWER(TRIM(vendor_name)) = LOWER(TRIM(?))
            AND LOWER(TRIM(invoice_number)) = LOWER(TRIM(?))
        """, (vendor_name, invoice_number))

        existing_invoice = cursor.fetchone()

        if existing_invoice:
            conn.close()
            return False

    cursor.execute("""
        INSERT INTO invoices (
            filename,
            vendor_name,
            invoice_number,
            invoice_date,
            subtotal,
            tax,
            total_amount,
            payment_status,
            raw_text
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        filename,
        vendor_name,
        invoice_number,
        invoice_data.get("Invoice Date", "Not Found"),
        invoice_data.get("Subtotal", "Not Found"),
        invoice_data.get("GST / Tax", "Not Found"),
        invoice_data.get("Total Amount", "Not Found"),
        invoice_data.get("Payment Status", "Not Found"),
        raw_text
    ))

    conn.commit()
    conn.close()

    return True


def get_all_invoices():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM invoices ORDER BY id DESC")

    invoices = cursor.fetchall()

    conn.close()

    return invoices
