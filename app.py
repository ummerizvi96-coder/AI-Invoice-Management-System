
import os
import tempfile
import streamlit as st
import pandas as pd
import plotly.express as px

from extractor import extract_text
from processor import process_invoice
from database import create_table, save_invoice, get_all_invoices


st.set_page_config(
    page_title="AI Invoice Management System",
    page_icon="📄",
    layout="wide"
)

create_table()

st.title("📄 AI Invoice Management System")
st.write("Upload, extract, process and manage your invoices.")

st.divider()

st.header("Upload Invoice")

uploaded_file = st.file_uploader(
    "Choose an invoice PDF or image",
    type=["pdf", "jpg", "jpeg", "png"]
)

if uploaded_file is not None:

    if st.button("Process Invoice"):

        temp_path = None

        try:
            suffix = os.path.splitext(uploaded_file.name)[1]

            with tempfile.NamedTemporaryFile(
                delete=False,
                suffix=suffix
            ) as temp_file:

                temp_file.write(uploaded_file.getvalue())
                temp_path = temp_file.name

            with st.spinner("Extracting invoice text..."):
                raw_text = extract_text(temp_path)

            if raw_text.startswith(
                ("PDF extraction error:", "Image extraction error:")
            ):

                st.error(raw_text)

            elif not raw_text.strip():

                st.warning("No text could be extracted from this invoice.")

            else:

                invoice_data = process_invoice(raw_text)

                st.success("Invoice processed successfully!")

                st.subheader("Extracted Invoice Details")

                details_df = pd.DataFrame(
                    list(invoice_data.items()),
                    columns=["Field", "Value"]
                )

                st.dataframe(
                    details_df,
                    use_container_width=True
                )

                saved = save_invoice(
                    uploaded_file.name,
                    invoice_data,
                    raw_text
                )

                if saved:
                    st.success("Invoice successfully saved to database!")
                else:
                    st.warning("Duplicate invoice detected! This invoice is already saved.")

                with st.expander("View Raw Extracted Text"):
                    st.text(raw_text)

        except Exception as e:
            st.error(f"Something went wrong: {e}")

        finally:
            if temp_path and os.path.exists(temp_path):
                os.remove(temp_path)


st.divider()

st.header("Saved Invoices")

invoices = get_all_invoices()

if invoices:

    columns = [
        "ID",
        "Filename",
        "Vendor Name",
        "Invoice Number",
        "Invoice Date",
        "Subtotal",
        "GST / Tax",
        "Total Amount",
        "Payment Status",
        "Raw Text"
    ]

    df = pd.DataFrame(invoices, columns=columns)

    total_invoices = len(df)

    amounts = (
        df["Total Amount"]
        .astype(str)
        .str.replace(",", "", regex=False)
        .str.replace("₹", "", regex=False)
    )

    numeric_amounts = pd.to_numeric(
        amounts,
        errors="coerce"
    )

    total_amount = numeric_amounts.sum()

    col1, col2 = st.columns(2)

    col1.metric(
        "Total Invoices",
        total_invoices
    )

    col2.metric(
        "Total Invoice Amount",
        f"₹ {total_amount:,.2f}"
    )

    st.divider()

    st.subheader("Search and Filters")

    col1, col2 = st.columns(2)

    with col1:
        search_vendor = st.text_input("Search by Vendor Name")

    with col2:
        payment_options = ["All"] + sorted(
            df["Payment Status"]
            .dropna()
            .astype(str)
            .unique()
            .tolist()
        )

        selected_status = st.selectbox(
            "Filter by Payment Status",
            payment_options
        )

    filtered_df = df.copy()

    if search_vendor:
        filtered_df = filtered_df[
            filtered_df["Vendor Name"].astype(str).str.contains(
                search_vendor,
                case=False,
                na=False
            )
        ]

    if selected_status != "All":
        filtered_df = filtered_df[
            filtered_df["Payment Status"] == selected_status
        ]

    st.write("Matching Invoices:", len(filtered_df))

    st.subheader("Invoice Records")

    display_columns = columns[:-1]

    st.dataframe(
        filtered_df[display_columns],
        use_container_width=True,
        hide_index=True
    )

    st.subheader("Export Invoice Data")

    csv_data = filtered_df[display_columns].to_csv(
        index=False
    ).encode("utf-8-sig")

    st.download_button(
        label="Download Invoices as CSV",
        data=csv_data,
        file_name="invoice_records.csv",
        mime="text/csv"
    )

    st.divider()

    st.header("Invoice Analytics")

    chart_df = filtered_df.copy()

    chart_df["Numeric Amount"] = pd.to_numeric(
        chart_df["Total Amount"]
        .astype(str)
        .str.replace(",", "", regex=False)
        .str.replace("₹", "", regex=False),
        errors="coerce"
    )

    col1, col2 = st.columns(2)

    with col1:

        st.subheader("Invoices by Payment Status")

        status_data = (
            chart_df["Payment Status"]
            .fillna("Not Found")
            .value_counts()
            .reset_index()
        )

        status_data.columns = ["Payment Status", "Count"]

        if not status_data.empty:

            fig_status = px.pie(
                status_data,
                names="Payment Status",
                values="Count",
                title="Payment Status Distribution",
                hole=0.4
            )

            st.plotly_chart(
                fig_status,
                use_container_width=True
            )

    with col2:

        st.subheader("Vendor-wise Invoice Amount")

        vendor_data = (
            chart_df.dropna(subset=["Numeric Amount"])
            .groupby("Vendor Name", as_index=False)["Numeric Amount"]
            .sum()
        )

        if not vendor_data.empty:

            fig_vendor = px.bar(
                vendor_data,
                x="Vendor Name",
                y="Numeric Amount",
                title="Total Amount by Vendor",
                labels={
                    "Numeric Amount": "Invoice Amount",
                    "Vendor Name": "Vendor"
                },
                text_auto=True
            )

            st.plotly_chart(
                fig_vendor,
                use_container_width=True
            )

        else:
            st.info("No numeric invoice amounts available for chart.")

else:

    st.info("No invoices saved yet. Upload an invoice to get started.")
