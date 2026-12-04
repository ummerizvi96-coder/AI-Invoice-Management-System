
import os
from extractor import extract_text
from processor import process_invoice
from database import create_table, save_invoice
create_table()

folder_path = "invoices"

supported_formats = (".pdf", ".jpg", ".jpeg", ".png")

files = [
    file for file in os.listdir(folder_path)
    if file.lower().endswith(supported_formats)
]

if not files:
    print("No invoice documents found!")

else:
    print("\nAvailable Invoice Documents:")

    for i, file in enumerate(files, start=1):
        print(f"{i}. {file}")

   
    try:
        choice = int(input("\nEnter document number to process: "))

        if 1 <= choice <= len(files):

            selected_file = files[choice - 1]
            file_path = os.path.join(folder_path, selected_file)

            print("\nProcessing:", selected_file)

            
            result = extract_text(file_path)

            print("\n========== RAW EXTRACTED TEXT ==========")
            print(result)

           
            invoice_data = process_invoice(result)

            print("\n========== PROCESSED INVOICE DETAILS ==========")

            for key, value in invoice_data.items():
                print(f"{key}: {value}")
            
            save_invoice(selected_file, invoice_data, result)

        else:
            print("Invalid selection!")

    except ValueError:
        print("Please enter a valid document number!")
