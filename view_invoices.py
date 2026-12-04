
from database import create_table, get_all_invoices

create_table()

invoices = get_all_invoices()

if not invoices:
    print("No invoices found in database!")

else:
    print("\n========== SAVED INVOICES ==========")

    for invoice in invoices:
        print("\n--------------------------------")

        print("ID:", invoice[0])
        print("Filename:", invoice[1])
        print("Vendor Name:", invoice[2])
        print("Invoice Number:", invoice[3])
        print("Invoice Date:", invoice[4])
        print("Subtotal:", invoice[5])
        print("GST / Tax:", invoice[6])
        print("Total Amount:", invoice[7])
        print("Payment Status:", invoice[8])
