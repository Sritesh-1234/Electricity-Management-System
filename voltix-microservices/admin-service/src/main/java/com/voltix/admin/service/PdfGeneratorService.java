

package com.voltix.admin.service;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.List;

import org.springframework.stereotype.Service;

import com.lowagie.text.Document;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.voltix.admin.entity.Bill;
import com.voltix.admin.entity.Consumer;
import com.voltix.admin.entity.Customer;
import com.voltix.admin.entity.Payment;
import com.voltix.admin.entity.PaymentBill;

@Service
public class PdfGeneratorService {

    private static final DateTimeFormatter DATE_FORMATTER =
            DateTimeFormatter.ofPattern("dd-MM-yyyy");

    private static final DateTimeFormatter DATE_TIME_FORMATTER =
            DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm:ss");

    public byte[] generateBillPdf(Bill bill) {

        try {
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();

            Document document = new Document(PageSize.A4);
            PdfWriter.getInstance(document, outputStream);

            document.open();

            addTitle(document, "VOLTIX ELECTRICITY BILL");

            Consumer consumer = bill.getConsumer();
            Customer customer = consumer.getCustomer();

            addSectionTitle(document, "Customer Details");

            PdfPTable customerTable = createTwoColumnTable();
            addRow(customerTable, "Customer ID", String.valueOf(customer.getCustomerId()));
            addRow(customerTable, "Customer Name", customer.getFullName());
            addRow(customerTable, "Email", customer.getEmail());
            addRow(customerTable, "Mobile Number", customer.getMobileNumber());
            addRow(customerTable, "Consumer Number", consumer.getConsumerNumber());
            addRow(customerTable, "Billing Address", consumer.getAddress());
            addRow(customerTable, "Customer Type", consumer.getCustomerType().name());
            addRow(customerTable, "Connection Type", consumer.getConnectionType().name());
            addRow(customerTable, "Connection Status", consumer.getConnectionStatus().name());
            document.add(customerTable);

            addSectionTitle(document, "Bill Details");

            PdfPTable billTable = createTwoColumnTable();
            addRow(billTable, "Bill Number", String.valueOf(bill.getBillId()));
            addRow(billTable, "Billing Period", bill.getBillingPeriod());
            addRow(billTable, "Bill Date", formatDate(bill.getBillDate()));
            addRow(billTable, "Due Date", formatDate(bill.getDueDate()));
            addRow(billTable, "Disconnection Date", formatDate(bill.getDisconnectionDate()));
            addRow(billTable, "Bill Amount", "Rs. " + bill.getBillAmount());
            addRow(billTable, "Late Fee", "Rs. " + bill.getLateFee());
            addRow(billTable, "Due Amount", "Rs. " + bill.getDueAmount());
            addRow(billTable, "Payment Status", bill.getPaymentStatus().name());
            addRow(billTable, "Payment Date", formatDate(bill.getPaymentDate()));
            addRow(billTable, "Mode of Payment", safeText(bill.getModeOfPayment()));
            document.add(billTable);

            addFooter(document);

            document.close();

            return outputStream.toByteArray();

        } catch (Exception e) {
            throw new RuntimeException("Failed to generate bill PDF.");
        }
    }

    public byte[] generateInvoicePdf(Payment payment, List<PaymentBill> paymentBills) {

        try {
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();

            Document document = new Document(PageSize.A4);
            PdfWriter.getInstance(document, outputStream);

            document.open();

            addTitle(document, "VOLTIX PAYMENT INVOICE");

            Customer customer = payment.getCustomer();

            addSectionTitle(document, "Invoice Details");

            PdfPTable invoiceTable = createTwoColumnTable();
            addRow(invoiceTable, "Invoice Number", "INV-" + payment.getPaymentId() + "-" + payment.getReceiptNumber());
            addRow(invoiceTable, "Payment ID", String.valueOf(payment.getPaymentId()));
            addRow(invoiceTable, "Transaction ID", payment.getTransactionId());
            addRow(invoiceTable, "Receipt Number", payment.getReceiptNumber());
            addRow(invoiceTable, "Transaction Date", formatDateTime(payment.getTransactionDate()));
            addRow(invoiceTable, "Transaction Type", payment.getTransactionType());
            addRow(invoiceTable, "Payment Method", payment.getPaymentMethod().name());
            addRow(invoiceTable, "Transaction Amount", "Rs. " + payment.getTransactionAmount());
            addRow(invoiceTable, "Transaction Status", payment.getTransactionStatus().name());
            document.add(invoiceTable);

            addSectionTitle(document, "Customer Details");

            PdfPTable customerTable = createTwoColumnTable();
            addRow(customerTable, "Customer ID", String.valueOf(customer.getCustomerId()));
            addRow(customerTable, "Customer Name", customer.getFullName());
            addRow(customerTable, "Email", customer.getEmail());
            addRow(customerTable, "Mobile Number", customer.getMobileNumber());
            addRow(customerTable, "Address", customer.getAddress());
            document.add(customerTable);

            addSectionTitle(document, "Paid Bills");

            PdfPTable billsTable = new PdfPTable(6);
            billsTable.setWidthPercentage(100);
            billsTable.setSpacingBefore(10);
            billsTable.setWidths(new float[] {2, 3, 3, 3, 3, 3});

            addHeaderCell(billsTable, "Bill No");
            addHeaderCell(billsTable, "Consumer No");
            addHeaderCell(billsTable, "Billing Period");
            addHeaderCell(billsTable, "Bill Date");
            addHeaderCell(billsTable, "Due Date");
            addHeaderCell(billsTable, "Paid Amount");

            for (PaymentBill paymentBill : paymentBills) {
                Bill bill = paymentBill.getBill();

                addNormalCell(billsTable, String.valueOf(bill.getBillId()));
                addNormalCell(billsTable, bill.getConsumer().getConsumerNumber());
                addNormalCell(billsTable, bill.getBillingPeriod());
                addNormalCell(billsTable, formatDate(bill.getBillDate()));
                addNormalCell(billsTable, formatDate(bill.getDueDate()));
                addNormalCell(billsTable, "Rs. " + bill.getDueAmount());
            }

            document.add(billsTable);

            addFooter(document);

            document.close();

            return outputStream.toByteArray();

        } catch (Exception e) {
            throw new RuntimeException("Failed to generate invoice PDF.");
        }
    }

    public byte[] generateReceiptPdf(Payment payment, List<PaymentBill> paymentBills) {

        try {
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();

            Document document = new Document(PageSize.A4);
            PdfWriter.getInstance(document, outputStream);

            document.open();

            addTitle(document, "VOLTIX PAYMENT RECEIPT");

            Customer customer = payment.getCustomer();

            PdfPTable receiptTable = createTwoColumnTable();
            addRow(receiptTable, "Receipt Number", payment.getReceiptNumber());
            addRow(receiptTable, "Payment ID", String.valueOf(payment.getPaymentId()));
            addRow(receiptTable, "Transaction ID", payment.getTransactionId());
            addRow(receiptTable, "Customer Name", customer.getFullName());
            addRow(receiptTable, "Customer Email", customer.getEmail());
            addRow(receiptTable, "Transaction Date", formatDateTime(payment.getTransactionDate()));
            addRow(receiptTable, "Transaction Type", payment.getTransactionType());
            addRow(receiptTable, "Payment Method", payment.getPaymentMethod().name());
            addRow(receiptTable, "Transaction Amount", "Rs. " + payment.getTransactionAmount());
            addRow(receiptTable, "Transaction Status", payment.getTransactionStatus().name());
            document.add(receiptTable);

            addSectionTitle(document, "Bill Numbers");

            StringBuilder billNumbers = new StringBuilder();

            for (int i = 0; i < paymentBills.size(); i++) {
                billNumbers.append(paymentBills.get(i).getBill().getBillId());

                if (i < paymentBills.size() - 1) {
                    billNumbers.append(", ");
                }
            }

            Paragraph billParagraph = new Paragraph(
                    billNumbers.toString(),
                    FontFactory.getFont(FontFactory.HELVETICA, 11)
            );
            billParagraph.setSpacingBefore(10);
            document.add(billParagraph);

            addFooter(document);

            document.close();

            return outputStream.toByteArray();

        } catch (Exception e) {
            throw new RuntimeException("Failed to generate receipt PDF.");
        }
    }

    private void addTitle(Document document, String title) throws Exception {

        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18);

        Paragraph paragraph = new Paragraph(title, titleFont);
        paragraph.setAlignment(Paragraph.ALIGN_CENTER);
        paragraph.setSpacingAfter(20);

        document.add(paragraph);
    }

    private void addSectionTitle(Document document, String title) throws Exception {

        Font sectionFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 13);

        Paragraph paragraph = new Paragraph(title, sectionFont);
        paragraph.setSpacingBefore(15);
        paragraph.setSpacingAfter(8);

        document.add(paragraph);
    }

    private PdfPTable createTwoColumnTable() throws Exception {

        PdfPTable table = new PdfPTable(2);
        table.setWidthPercentage(100);
        table.setWidths(new float[] {3, 7});
        table.setSpacingBefore(8);

        return table;
    }

    private void addRow(PdfPTable table, String label, String value) {

        addHeaderCell(table, label);
        addNormalCell(table, value);
    }

    private void addHeaderCell(PdfPTable table, String text) {

        Font font = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10);

        PdfPCell cell = new PdfPCell(new Phrase(safeText(text), font));
        cell.setPadding(7);
        cell.setBorder(Rectangle.BOX);

        table.addCell(cell);
    }

    private void addNormalCell(PdfPTable table, String text) {

        Font font = FontFactory.getFont(FontFactory.HELVETICA, 10);

        PdfPCell cell = new PdfPCell(new Phrase(safeText(text), font));
        cell.setPadding(7);
        cell.setBorder(Rectangle.BOX);

        table.addCell(cell);
    }

    private void addFooter(Document document) throws Exception {

        Font footerFont = FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 9);

        Paragraph footer = new Paragraph(
                "\nThis is a system generated document from Voltix Electricity Management System.",
                footerFont
        );

        footer.setAlignment(Paragraph.ALIGN_CENTER);
        footer.setSpacingBefore(25);

        document.add(footer);
    }

    private String safeText(String value) {

        if (value == null || value.trim().isEmpty()) {
            return "-";
        }

        return value;
    }

    private String formatDate(java.time.LocalDate date) {

        if (date == null) {
            return "-";
        }

        return date.format(DATE_FORMATTER);
    }

    private String formatDateTime(java.time.LocalDateTime dateTime) {

        if (dateTime == null) {
            return "-";
        }

        return dateTime.format(DATE_TIME_FORMATTER);
    }
}