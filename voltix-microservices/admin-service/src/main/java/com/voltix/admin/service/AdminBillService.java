

package com.voltix.admin.service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.voltix.admin.dto.admin.AddBillRequest;
import com.voltix.admin.dto.admin.AddBillResponse;
import com.voltix.admin.dto.admin.BillDetailResponse;
import com.voltix.admin.dto.admin.BillHistoryItemResponse;
import com.voltix.admin.dto.admin.BillHistoryResponse;
import com.voltix.admin.dto.admin.BulkBillUploadResponse;
import com.voltix.admin.dto.admin.BulkBillUploadResult;
import com.voltix.admin.dto.admin.PreviousBillRecordResponse;
import com.voltix.admin.entity.Bill;
import com.voltix.admin.entity.Consumer;
import com.voltix.admin.entity.Customer;
import com.voltix.admin.entity.PaymentStatus;
import com.voltix.admin.exception.BadRequestException;
import com.voltix.admin.exception.DuplicateResourceException;
import com.voltix.admin.exception.ResourceNotFoundException;
import com.voltix.admin.repository.BillRepository;
import com.voltix.admin.repository.ConsumerRepository;
import com.voltix.admin.repository.CustomerRepository;
import com.voltix.admin.util.ValidationUtil;


import com.voltix.admin.dto.admin.PreviousBillRecordResponse;

@Service
public class AdminBillService {

    private static final BigDecimal RATE_PER_UNIT = new BigDecimal("8.50");

    private final BillRepository billRepository;
    private final ConsumerRepository consumerRepository;
    private final CustomerRepository customerRepository;

    public AdminBillService(BillRepository billRepository,
                            ConsumerRepository consumerRepository,
                            CustomerRepository customerRepository) {
        this.billRepository = billRepository;
        this.consumerRepository = consumerRepository;
        this.customerRepository = customerRepository;
    }

    @Transactional
    public AddBillResponse addBill(AddBillRequest request) {

        validateAddBillRequest(request);

        Consumer consumer = consumerRepository.findById(request.getConsumerNumber().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Consumer No does not exist in the system."));

        String billingPeriod = request.getBillingPeriod().trim().toUpperCase();

        if (billRepository.existsByConsumerAndBillingPeriod(consumer, billingPeriod)) {
            throw new DuplicateResourceException("Bill already exists for this Consumer No and Billing Period.");
        }

        PaymentStatus paymentStatus = parsePaymentStatus(request.getPaymentStatus());

        Bill bill = buildBillEntity(request, consumer, billingPeriod, paymentStatus);

        Bill savedBill = billRepository.save(bill);

        return mapToAddBillResponse(savedBill);
    }

    public PreviousBillRecordResponse getPreviousBillRecord(String consumerNumber) {

        if (!ValidationUtil.isValidConsumerNumber(consumerNumber)) {
            throw new BadRequestException("Please enter a valid Consumer Number.");
        }

        Consumer consumer = consumerRepository.findById(consumerNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Consumer No does not exist in the system."));

        return billRepository.findTopByConsumerOrderByBillDateDesc(consumer)
                .map(previousBill -> new PreviousBillRecordResponse(
                        consumer.getConsumerNumber(),
                        previousBill.getBillingPeriod(),
                        previousBill.getCurrentReading() == null ? BigDecimal.ZERO : previousBill.getCurrentReading(),
                        previousBill.getBillAmount(),
                        previousBill.getDueAmount(),
                        previousBill.getPaymentStatus().name(),
                        "Previous bill record fetched successfully."
                ))
                .orElseGet(() -> new PreviousBillRecordResponse(
                        consumer.getConsumerNumber(),
                        null,
                        BigDecimal.ZERO,
                        BigDecimal.ZERO,
                        BigDecimal.ZERO,
                        null,
                        "No previous bill record found."
                ));
    }

    @Transactional
    public BulkBillUploadResponse bulkUploadBills(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new BadRequestException("CSV file is required.");
        }

        String fileName = file.getOriginalFilename();

        if (fileName == null || !fileName.toLowerCase().endsWith(".csv")) {
            throw new BadRequestException("Only CSV file upload is allowed.");
        }

        List<BulkBillUploadResult> results = new ArrayList<>();

        int totalRows = 0;
        int successCount = 0;
        int failedCount = 0;

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream()))) {

            String line;
            int rowNumber = 0;

            while ((line = reader.readLine()) != null) {

                rowNumber++;

                if (rowNumber == 1 && line.toLowerCase().contains("consumernumber")) {
                    continue;
                }

                if (line.trim().isEmpty()) {
                    continue;
                }

                totalRows++;

                try {
                    AddBillRequest request = parseCsvLineToAddBillRequest(line);

                    validateAddBillRequest(request);

                    Consumer consumer = consumerRepository.findById(request.getConsumerNumber().trim())
                            .orElseThrow(() -> new ResourceNotFoundException("Consumer No does not exist in the system."));

                    String billingPeriod = request.getBillingPeriod().trim().toUpperCase();

                    if (billRepository.existsByConsumerAndBillingPeriod(consumer, billingPeriod)) {
                        throw new DuplicateResourceException("Bill already exists for this Consumer No and Billing Period.");
                    }

                    PaymentStatus paymentStatus = parsePaymentStatus(request.getPaymentStatus());

                    Bill bill = buildBillEntity(request, consumer, billingPeriod, paymentStatus);

                    Bill savedBill = billRepository.save(bill);

                    successCount++;

                    results.add(new BulkBillUploadResult(
                            rowNumber,
                            savedBill.getConsumer().getConsumerNumber(),
                            savedBill.getBillingPeriod(),
                            "SUCCESS",
                            "Bill added successfully with Bill ID: " + savedBill.getBillId()
                    ));

                } catch (Exception e) {

                    failedCount++;

                    String[] columns = line.split(",", -1);

                    String consumerNumber = columns.length > 0 ? columns[0].trim() : "";
                    String billingPeriod = columns.length > 1 ? columns[1].trim() : "";

                    results.add(new BulkBillUploadResult(
                            rowNumber,
                            consumerNumber,
                            billingPeriod,
                            "FAILED",
                            e.getMessage()
                    ));
                }
            }

        } catch (Exception e) {
            throw new BadRequestException("Failed to process CSV file. Please check file format.");
        }

        return new BulkBillUploadResponse(
                totalRows,
                successCount,
                failedCount,
                results,
                "Bulk bill upload completed."
        );
    }

    public BillHistoryResponse getBillHistory(Long customerId,
                                              String consumerNumber,
                                              String billingPeriod,
                                              String paymentStatus,
                                              int page,
                                              int size) {

        if (customerId == null && (consumerNumber == null || consumerNumber.trim().isEmpty())) {
            throw new BadRequestException("Customer ID or Consumer Number is required.");
        }

        if (page < 0) {
            throw new BadRequestException("Page number cannot be negative.");
        }

        if (size <= 0) {
            throw new BadRequestException("Page size must be greater than zero.");
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by("billDate").descending()
        );

        boolean hasBillingPeriod = billingPeriod != null && !billingPeriod.trim().isEmpty();
        boolean hasPaymentStatus = paymentStatus != null && !paymentStatus.trim().isEmpty();

        PaymentStatus parsedPaymentStatus = null;

        if (hasPaymentStatus) {
            parsedPaymentStatus = parsePaymentStatus(paymentStatus);
        }

        Page<Bill> billPage;

        if (consumerNumber != null && !consumerNumber.trim().isEmpty()) {

            if (!ValidationUtil.isValidConsumerNumber(consumerNumber)) {
                throw new BadRequestException("Please enter a valid Consumer Number.");
            }

            Consumer consumer = consumerRepository.findById(consumerNumber.trim())
                    .orElseThrow(() -> new ResourceNotFoundException("Consumer No does not exist in the system."));

            billPage = fetchBillsForConsumer(
                    consumer,
                    billingPeriod,
                    parsedPaymentStatus,
                    hasBillingPeriod,
                    hasPaymentStatus,
                    pageable
            );

        } else {

            Customer customer = customerRepository.findById(customerId)
                    .orElseThrow(() -> new ResourceNotFoundException("Customer not found."));

            List<Consumer> consumers = consumerRepository.findByCustomer(customer);

            if (consumers.isEmpty()) {
                throw new ResourceNotFoundException("No Consumer Nos linked to this customer.");
            }

            billPage = fetchBillsForConsumers(
                    consumers,
                    billingPeriod,
                    parsedPaymentStatus,
                    hasBillingPeriod,
                    hasPaymentStatus,
                    pageable
            );
        }

        List<BillHistoryItemResponse> bills = billPage
                .getContent()
                .stream()
                .map(this::mapToBillHistoryItem)
                .collect(Collectors.toList());

        String message = bills.isEmpty()
                ? "No billing data found for the selected criteria."
                : "Bill history fetched successfully.";

        return new BillHistoryResponse(
                bills,
                billPage.getNumber(),
                billPage.getSize(),
                billPage.getTotalElements(),
                billPage.getTotalPages(),
                billPage.isLast(),
                message
        );
    }

    public BillDetailResponse getBillDetail(Long billId) {

        if (billId == null) {
            throw new BadRequestException("Bill ID is required.");
        }

        Bill bill = billRepository.findById(billId)
                .orElseThrow(() -> new ResourceNotFoundException("Bill not found."));

        return mapToBillDetail(bill);
    }

    public String exportBillHistoryCsv(Long customerId,
                                       String consumerNumber,
                                       String billingPeriod,
                                       String paymentStatus) {

        BillHistoryResponse historyResponse = getBillHistory(
                customerId,
                consumerNumber,
                billingPeriod,
                paymentStatus,
                0,
                10000
        );

        StringBuilder csv = new StringBuilder();

        csv.append("Bill ID,Consumer Number,Customer ID,Customer Name,Billing Period,")
                .append("Bill Date,Due Date,Bill Amount,Late Fee,Due Amount,")
                .append("Payment Status,Payment Date,Mode Of Payment\n");

        for (BillHistoryItemResponse bill : historyResponse.getBills()) {
            csv.append(safeCsv(bill.getBillId()))
                    .append(",")
                    .append(safeCsv(bill.getConsumerNumber()))
                    .append(",")
                    .append(safeCsv(bill.getCustomerId()))
                    .append(",")
                    .append(safeCsv(bill.getCustomerName()))
                    .append(",")
                    .append(safeCsv(bill.getBillingPeriod()))
                    .append(",")
                    .append(safeCsv(bill.getBillDate()))
                    .append(",")
                    .append(safeCsv(bill.getDueDate()))
                    .append(",")
                    .append(safeCsv(bill.getBillAmount()))
                    .append(",")
                    .append(safeCsv(bill.getLateFee()))
                    .append(",")
                    .append(safeCsv(bill.getDueAmount()))
                    .append(",")
                    .append(safeCsv(bill.getPaymentStatus()))
                    .append(",")
                    .append(safeCsv(bill.getPaymentDate()))
                    .append(",")
                    .append(safeCsv(bill.getModeOfPayment()))
                    .append("\n");
        }

        return csv.toString();
    }

    private Bill buildBillEntity(AddBillRequest request,
                                 Consumer consumer,
                                 String billingPeriod,
                                 PaymentStatus paymentStatus) {

        BigDecimal previousReading = request.getPreviousReading();

        if (previousReading == null) {
            previousReading = billRepository.findTopByConsumerOrderByBillDateDesc(consumer)
                    .map(Bill::getCurrentReading)
                    .orElse(BigDecimal.ZERO);
        }

        BigDecimal currentReading = request.getCurrentReading();

        if (currentReading.compareTo(previousReading) < 0) {
            throw new BadRequestException("Current Reading cannot be less than Previous Reading.");
        }

        BigDecimal unitsConsumed = currentReading.subtract(previousReading);
        BigDecimal energyCharges = unitsConsumed.multiply(RATE_PER_UNIT);

        BigDecimal serviceCharges = zeroIfNull(request.getServiceCharges());
        BigDecimal fixedCharges = zeroIfNull(request.getFixedCharges());
        BigDecimal otherCharges = zeroIfNull(request.getOtherCharges());
        BigDecimal lateFee = zeroIfNull(request.getLateFee());

        BigDecimal billAmount = energyCharges
                .add(serviceCharges)
                .add(fixedCharges)
                .add(otherCharges);

        BigDecimal dueAmount = billAmount.add(lateFee);

        Bill bill = new Bill();
        bill.setConsumer(consumer);
        bill.setBillingPeriod(billingPeriod);
        bill.setBillDate(request.getBillDate());
        bill.setDueDate(request.getDueDate());
        bill.setDisconnectionDate(request.getDisconnectionDate());

        bill.setPreviousReading(previousReading);
        bill.setCurrentReading(currentReading);
        bill.setUnitsConsumed(unitsConsumed);
        bill.setRatePerUnit(RATE_PER_UNIT);
        bill.setEnergyCharges(energyCharges);

        bill.setServiceCharges(serviceCharges);
        bill.setFixedCharges(fixedCharges);
        bill.setOtherCharges(otherCharges);
        bill.setLateFee(lateFee);

        bill.setBillAmount(billAmount);
        bill.setDueAmount(dueAmount);
        bill.setPaymentStatus(paymentStatus);

        return bill;
    }

    private AddBillResponse mapToAddBillResponse(Bill bill) {

        Consumer consumer = bill.getConsumer();
        Customer customer = consumer.getCustomer();

        return new AddBillResponse(
                bill.getBillId(),
                consumer.getConsumerNumber(),
                customer.getCustomerId(),
                formatCustomerDisplayId(customer.getCustomerId()),
                customer.getFullName(),
                formatCustomerType(consumer.getCustomerType().name()),
                consumer.getAddress(),
                bill.getBillingPeriod(),
                bill.getPaymentStatus().name(),
                bill.getBillDate(),
                bill.getDueDate(),
                bill.getDisconnectionDate(),
                bill.getPreviousReading(),
                bill.getCurrentReading(),
                bill.getUnitsConsumed(),
                bill.getRatePerUnit(),
                bill.getEnergyCharges(),
                bill.getServiceCharges(),
                bill.getFixedCharges(),
                bill.getOtherCharges(),
                bill.getLateFee(),
                bill.getBillAmount(),
                bill.getDueAmount(),
                "Bill has been successfully added."
        );
    }

    private Page<Bill> fetchBillsForConsumer(Consumer consumer,
                                             String billingPeriod,
                                             PaymentStatus paymentStatus,
                                             boolean hasBillingPeriod,
                                             boolean hasPaymentStatus,
                                             Pageable pageable) {

        if (hasBillingPeriod && hasPaymentStatus) {
            return billRepository.findByConsumerAndBillingPeriodIgnoreCaseAndPaymentStatus(
                    consumer,
                    billingPeriod,
                    paymentStatus,
                    pageable
            );
        }

        if (hasBillingPeriod) {
            return billRepository.findByConsumerAndBillingPeriodIgnoreCase(
                    consumer,
                    billingPeriod,
                    pageable
            );
        }

        if (hasPaymentStatus) {
            return billRepository.findByConsumerAndPaymentStatus(
                    consumer,
                    paymentStatus,
                    pageable
            );
        }

        return billRepository.findByConsumer(consumer, pageable);
    }

    private Page<Bill> fetchBillsForConsumers(List<Consumer> consumers,
                                              String billingPeriod,
                                              PaymentStatus paymentStatus,
                                              boolean hasBillingPeriod,
                                              boolean hasPaymentStatus,
                                              Pageable pageable) {

        if (hasBillingPeriod && hasPaymentStatus) {
            return billRepository.findByConsumerInAndBillingPeriodIgnoreCaseAndPaymentStatus(
                    consumers,
                    billingPeriod,
                    paymentStatus,
                    pageable
            );
        }

        if (hasBillingPeriod) {
            return billRepository.findByConsumerInAndBillingPeriodIgnoreCase(
                    consumers,
                    billingPeriod,
                    pageable
            );
        }

        if (hasPaymentStatus) {
            return billRepository.findByConsumerInAndPaymentStatus(
                    consumers,
                    paymentStatus,
                    pageable
            );
        }

        return billRepository.findByConsumerIn(consumers, pageable);
    }

    private BillHistoryItemResponse mapToBillHistoryItem(Bill bill) {

        Consumer consumer = bill.getConsumer();
        Customer customer = consumer.getCustomer();

        return new BillHistoryItemResponse(
                bill.getBillId(),
                consumer.getConsumerNumber(),
                customer.getCustomerId(),
                customer.getFullName(),
                bill.getBillingPeriod(),
                bill.getBillDate(),
                bill.getDueDate(),
                bill.getBillAmount(),
                bill.getLateFee(),
                bill.getDueAmount(),
                bill.getPaymentStatus().name(),
                bill.getPaymentDate(),
                bill.getModeOfPayment()
        );
    }

    private BillDetailResponse mapToBillDetail(Bill bill) {

        Consumer consumer = bill.getConsumer();
        Customer customer = consumer.getCustomer();

        return new BillDetailResponse(
                bill.getBillId(),
                consumer.getConsumerNumber(),
                customer.getCustomerId(),
                customer.getFullName(),
                consumer.getContactEmail(),
                consumer.getContactMobile(),
                consumer.getCustomerType().name(),
                consumer.getConnectionType().name(),
                consumer.getConnectionStatus().name(),
                bill.getBillingPeriod(),
                bill.getBillDate(),
                bill.getDueDate(),
                bill.getDisconnectionDate(),
                bill.getBillAmount(),
                bill.getLateFee(),
                bill.getDueAmount(),
                bill.getPaymentStatus().name(),
                bill.getPaymentDate(),
                bill.getModeOfPayment()
        );
    }

    private AddBillRequest parseCsvLineToAddBillRequest(String line) {

        String[] columns = line.split(",", -1);

        if (columns.length != 12) {
            throw new BadRequestException("Invalid CSV row. Expected 12 columns.");
        }

        AddBillRequest request = new AddBillRequest();

        request.setConsumerNumber(columns[0].trim());
        request.setBillingPeriod(columns[1].trim());
        request.setBillDate(LocalDate.parse(columns[2].trim()));
        request.setDueDate(LocalDate.parse(columns[3].trim()));
        request.setDisconnectionDate(LocalDate.parse(columns[4].trim()));

        String previousReadingValue = columns[5].trim();
        request.setPreviousReading(previousReadingValue.isEmpty() ? null : new BigDecimal(previousReadingValue));

        request.setCurrentReading(new BigDecimal(columns[6].trim()));

        String serviceChargesValue = columns[7].trim();
        request.setServiceCharges(serviceChargesValue.isEmpty() ? BigDecimal.ZERO : new BigDecimal(serviceChargesValue));

        String fixedChargesValue = columns[8].trim();
        request.setFixedCharges(fixedChargesValue.isEmpty() ? BigDecimal.ZERO : new BigDecimal(fixedChargesValue));

        String otherChargesValue = columns[9].trim();
        request.setOtherCharges(otherChargesValue.isEmpty() ? BigDecimal.ZERO : new BigDecimal(otherChargesValue));

        String lateFeeValue = columns[10].trim();
        request.setLateFee(lateFeeValue.isEmpty() ? BigDecimal.ZERO : new BigDecimal(lateFeeValue));

        request.setPaymentStatus(columns[11].trim());

        return request;
    }

    private void validateAddBillRequest(AddBillRequest request) {

        if (request == null) {
            throw new BadRequestException("Bill request cannot be empty.");
        }

        if (!ValidationUtil.isValidConsumerNumber(request.getConsumerNumber())) {
            throw new BadRequestException("Please enter a valid Consumer Number.");
        }

        if (request.getBillingPeriod() == null || request.getBillingPeriod().trim().isEmpty()) {
            throw new BadRequestException("Billing Period is required.");
        }

        if (request.getPaymentStatus() == null || request.getPaymentStatus().trim().isEmpty()) {
            throw new BadRequestException("Payment Status is required.");
        }

        if (request.getBillDate() == null) {
            throw new BadRequestException("Bill Date is required.");
        }

        if (request.getDueDate() == null) {
            throw new BadRequestException("Due Date is required.");
        }

        if (request.getDisconnectionDate() == null) {
            throw new BadRequestException("Disconnection Date is required.");
        }

        if (!request.getBillDate().isBefore(request.getDueDate())) {
            throw new BadRequestException("Bill Date must be before Due Date.");
        }

        if (request.getDisconnectionDate().isBefore(request.getDueDate())) {
            throw new BadRequestException("Disconnection Date cannot be before Due Date.");
        }

        if (request.getPreviousReading() != null && request.getPreviousReading().compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Previous Reading cannot be negative.");
        }

        if (request.getCurrentReading() == null || request.getCurrentReading().compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Current Reading is required and cannot be negative.");
        }

        if (request.getPreviousReading() != null
                && request.getCurrentReading().compareTo(request.getPreviousReading()) < 0) {
            throw new BadRequestException("Current Reading cannot be less than Previous Reading.");
        }

        if (request.getServiceCharges() != null && request.getServiceCharges().compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Service Charges cannot be negative.");
        }

        if (request.getFixedCharges() != null && request.getFixedCharges().compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Fixed Charges cannot be negative.");
        }

        if (request.getOtherCharges() != null && request.getOtherCharges().compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Other Charges cannot be negative.");
        }

        if (request.getLateFee() != null && request.getLateFee().compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Late Fee cannot be negative.");
        }
    }

    private PaymentStatus parsePaymentStatus(String paymentStatus) {
        try {
            return PaymentStatus.valueOf(paymentStatus.trim().toUpperCase());
        } catch (Exception e) {
            throw new BadRequestException("Invalid payment status. Allowed values are PAID or UNPAID.");
        }
    }

    private BigDecimal zeroIfNull(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private String formatCustomerDisplayId(Long customerId) {
        return "CUS" + String.format("%05d", customerId);
    }

    private String formatCustomerType(String customerType) {
        if (customerType == null || customerType.isEmpty()) {
            return customerType;
        }

        return customerType.substring(0, 1).toUpperCase()
                + customerType.substring(1).toLowerCase();
    }

    private String safeCsv(Object value) {

        if (value == null) {
            return "";
        }

        String text = value.toString();

        if (text.contains(",") || text.contains("\"") || text.contains("\n")) {
            text = text.replace("\"", "\"\"");
            return "\"" + text + "\"";
        }

        return text;
    }
}