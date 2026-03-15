package com.nguyenngoccuong.example05.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.nguyenngoccuong.example05.entity.Order;
import com.nguyenngoccuong.example05.entity.Payment;
import org.springframework.transaction.annotation.Transactional;
import com.nguyenngoccuong.example05.payloads.*;
import com.nguyenngoccuong.example05.repository.OrderRepo;
import com.nguyenngoccuong.example05.repository.PaymentRepo;
import com.nguyenngoccuong.example05.service.PaymentService;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class PaymentServiceImpl implements PaymentService {

    @Autowired
    private PaymentRepo paymentRepo;

    @Autowired
    private OrderRepo orderRepository;

    @Autowired
    private OrderRepo orderRepo;

    @Value("${vnpay.gateway.url:http://localhost:3001}")
    private String vnpayGatewayUrl;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    @Override
    @Transactional // THÊM ANNOTATION NÀY
    public PaymentResponse createVNPayPayment(VNPayPaymentRequest paymentRequest) {
        try {
            System.out.println("=== START CREATE VNPAY PAYMENT ===");
            System.out.println("Payment Request: " + paymentRequest);

            // 1. Kiểm tra và lấy order
            Long orderIdLong;
            try {
                orderIdLong = Long.parseLong(paymentRequest.getOrderId());
                System.out.println("Parsed order ID: " + orderIdLong);
            } catch (NumberFormatException e) {
                System.out.println("Invalid order ID format: " + paymentRequest.getOrderId());
                return new PaymentResponse(false, "Order ID không hợp lệ. Phải là số.", null);
            }

            Optional<Order> orderOpt = orderRepo.findById(orderIdLong);
            if (!orderOpt.isPresent()) {
                System.out.println("Order not found: " + orderIdLong);
                return new PaymentResponse(false, "Order không tồn tại", null);
            }

            Order order = orderOpt.get();
            System.out.println("Found order: ID=" + order.getOrderId() + ", Email=" + order.getEmail() + ", Amount="
                    + order.getTotalAmount());

            // 2. ĐẢM BẢO ORDER ĐÃ ĐƯỢC PERSIST
            // Kiểm tra xem order đã được managed chưa
            if (!orderRepo.existsById(order.getOrderId())) {
                System.out.println("Order is not persisted, saving...");
                order = orderRepo.save(order);
                System.out.println("Order saved: ID=" + order.getOrderId());
            }

            // 3. KIỂM TRA XEM ORDER ĐÃ CÓ PAYMENT CHƯA
            Optional<Payment> existingPaymentOpt = paymentRepo.findByOrder(order);
            if (existingPaymentOpt.isPresent()) {
                Payment existingPayment = existingPaymentOpt.get();
                System.out.println("Existing payment found: ID=" + existingPayment.getPaymentId() + ", Status="
                        + existingPayment.getStatus());

                // Nếu payment đã tồn tại, kiểm tra trạng thái
                if ("SUCCESS".equals(existingPayment.getStatus())) {
                    System.out.println("Payment already successful");
                    return new PaymentResponse(false, "Order này đã được thanh toán thành công", null);
                }

                // Nếu payment đang pending, có thể tạo lại VNPay URL
                if ("PENDING".equals(existingPayment.getStatus())
                        && "VNPAY".equals(existingPayment.getPaymentMethod())) {
                    System.out.println("Recreating VNPay payment for existing payment");
                    // Tạo lại payment URL
                    return recreateVNPayPayment(existingPayment, paymentRequest);
                }

                // Nếu payment tồn tại với trạng thái khác, xóa và tạo mới
                System.out.println("Deleting existing payment with different status");
                paymentRepo.delete(existingPayment);
            }

            // 4. Chuyển Double sang BigDecimal
            BigDecimal orderAmount = BigDecimal.valueOf(order.getTotalAmount());
            System.out.println("Order amount: " + orderAmount);

            // 5. Tạo payment record mới - QUAN TRỌNG: SET ORDER ĐÃ ĐƯỢC PERSIST
            Payment payment = new Payment();
            payment.setPaymentMethod("VNPAY");
            payment.setOrder(order); // Order đã được managed
            payment.setStatus("PENDING");
            payment.setAmount(orderAmount);
            payment.setCreatedAt(LocalDateTime.now());

            System.out.println("Saving payment...");

            // Lưu payment - Order đã được managed nên không bị TransientObjectException
            payment = paymentRepo.save(payment);
            System.out.println("Payment saved: ID=" + payment.getPaymentId());

            // 6. Gọi VNPay Gateway
            RestTemplate restTemplate = new RestTemplate();

            Map<String, Object> vnpayRequest = new HashMap<>();

            // QUAN TRỌNG: Gửi amount là số tiền VND (không nhân 100)
            // VNPay server sẽ tự nhân 100
            vnpayRequest.put("amount", order.getTotalAmount()); // Đây là 32,300,000

            vnpayRequest.put("orderId", paymentRequest.getOrderId());
            vnpayRequest.put("orderInfo", "Thanh toán đơn hàng " + paymentRequest.getOrderId() +
                    " - Số tiền: " + order.getTotalAmount() + " VND");
            vnpayRequest.put("customerEmail", order.getEmail());
            vnpayRequest.put("customerName", paymentRequest.getCustomerName());
            vnpayRequest.put("customerPhone", paymentRequest.getCustomerPhone());
            vnpayRequest.put("returnUrl", vnpayGatewayUrl + "/vnpay/return");

            System.out.println("💰 Sending to VNPay Gateway - Amount: " + order.getTotalAmount() + " VND");
            System.out.println("VNPay Gateway Request: " + vnpayRequest);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(vnpayRequest, headers);

            String gatewayEndpoint = vnpayGatewayUrl + "/vnpay/create-payment";
            ResponseEntity<Map> response = restTemplate.postForEntity(gatewayEndpoint, requestEntity, Map.class);

            System.out.println("VNPay Gateway Response: " + response.getStatusCode());

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Map<String, Object> vnpayResponse = response.getBody();
                System.out.println("VNPay Gateway Response Body: " + vnpayResponse);

                // 7. Cập nhật payment với transaction info
                if (vnpayResponse.get("success") != null && (Boolean) vnpayResponse.get("success")) {
                    payment.setGatewayTransactionId((String) vnpayResponse.get("transactionId"));
                    payment.setGatewayResponse(vnpayResponse.toString());
                    paymentRepo.save(payment);
                    System.out.println("Payment updated with transaction ID");

                    // 8. Trả về response cho frontend
                    Map<String, Object> data = new HashMap<>();
                    data.put("paymentId", payment.getPaymentId());
                    data.put("orderId", paymentRequest.getOrderId());
                    data.put("paymentUrl", vnpayResponse.get("paymentUrl"));
                    data.put("amount", order.getTotalAmount());
                    data.put("orderInfo", vnpayResponse.get("orderInfo"));

                    System.out.println("Returning success response");
                    return new PaymentResponse(true, "Tạo thanh toán thành công", data);
                } else {
                    String errorMsg = (String) vnpayResponse.getOrDefault("message", "Lỗi từ VNPay Gateway");
                    System.out.println("VNPay Gateway error: " + errorMsg);
                    return new PaymentResponse(false, errorMsg, null);
                }
            } else {
                System.out.println("Failed to connect to VNPay Gateway");
                return new PaymentResponse(false, "Không thể kết nối đến VNPay Gateway", null);
            }

        } catch (Exception e) {
            System.err.println("=== ERROR IN CREATE VNPAY PAYMENT ===");
            e.printStackTrace();
            return new PaymentResponse(false, "Lỗi hệ thống: " + e.getMessage(), null);
        }
    }

    // Thêm phương thức tạo lại payment
    private PaymentResponse recreateVNPayPayment(Payment existingPayment, VNPayPaymentRequest paymentRequest) {
        try {
            Order order = existingPayment.getOrder();

            // Gọi VNPay Gateway
            RestTemplate restTemplate = new RestTemplate();

            Map<String, Object> vnpayRequest = new HashMap<>();
            vnpayRequest.put("amount", order.getTotalAmount());
            vnpayRequest.put("orderId", paymentRequest.getOrderId());
            vnpayRequest.put("orderInfo", "Thanh toán đơn hàng " + paymentRequest.getOrderId());
            vnpayRequest.put("customerEmail", order.getEmail());
            vnpayRequest.put("customerName", paymentRequest.getCustomerName());
            vnpayRequest.put("customerPhone", paymentRequest.getCustomerPhone());
            vnpayRequest.put("returnUrl", vnpayGatewayUrl + "/vnpay/return");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(vnpayRequest, headers);

            String gatewayEndpoint = vnpayGatewayUrl + "/vnpay/create-payment";
            ResponseEntity<Map> response = restTemplate.postForEntity(gatewayEndpoint, requestEntity, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Map<String, Object> vnpayResponse = response.getBody();

                // Cập nhật payment hiện tại
                if (vnpayResponse.get("success") != null && (Boolean) vnpayResponse.get("success")) {
                    existingPayment.setGatewayTransactionId((String) vnpayResponse.get("transactionId"));
                    existingPayment.setGatewayResponse(vnpayResponse.toString());
                    existingPayment.setUpdatedAt(LocalDateTime.now());
                    paymentRepo.save(existingPayment);

                    // Trả về response cho frontend
                    Map<String, Object> data = new HashMap<>();
                    data.put("paymentId", existingPayment.getPaymentId());
                    data.put("orderId", paymentRequest.getOrderId());
                    data.put("paymentUrl", vnpayResponse.get("paymentUrl"));
                    data.put("amount", order.getTotalAmount());
                    data.put("isExistingPayment", true);

                    return new PaymentResponse(true, "Tạo lại thanh toán thành công", data);
                } else {
                    return new PaymentResponse(false,
                            (String) vnpayResponse.getOrDefault("message", "Lỗi từ VNPay Gateway"),
                            null);
                }
            } else {
                return new PaymentResponse(false, "Không thể kết nối đến VNPay Gateway", null);
            }
        } catch (Exception e) {
            e.printStackTrace();
            return new PaymentResponse(false, "Lỗi tạo lại thanh toán: " + e.getMessage(), null);
        }
    }

    @Override
    public PaymentResponse handleVNPayCallback(VNPayCallbackRequest callbackRequest) {
        try {
            // 1. Tìm order theo orderId từ VNPay (String)
            String orderIdStr = callbackRequest.getVnp_TxnRef();
            if (orderIdStr == null || orderIdStr.isEmpty()) {
                return new PaymentResponse(false, "Không có orderId từ VNPay", null);
            }

            // Chuyển String sang Long
            Long orderIdLong;
            try {
                orderIdLong = Long.parseLong(orderIdStr);
            } catch (NumberFormatException e) {
                return new PaymentResponse(false, "Order ID từ VNPay không hợp lệ: " + orderIdStr, null);
            }

            Optional<Order> orderOpt = orderRepository.findById(orderIdLong);
            if (!orderOpt.isPresent()) {
                return new PaymentResponse(false, "Order không tồn tại: " + orderIdStr, null);
            }

            Order order = orderOpt.get();

            // 2. Tìm payment của order
            Optional<Payment> paymentOpt = paymentRepo.findByOrder(order);
            if (!paymentOpt.isPresent()) {
                return new PaymentResponse(false, "Payment không tồn tại cho order này", null);
            }

            Payment payment = paymentOpt.get();

            // 3. Xác thực response code từ VNPay
            String responseCode = callbackRequest.getVnp_ResponseCode();
            boolean isSuccess = "00".equals(responseCode);

            // 4. Cập nhật payment
            if (isSuccess) {
                payment.setStatus("SUCCESS");
                payment.setGatewayTransactionId(callbackRequest.getVnp_TransactionNo());
                payment.setGatewayResponse(callbackRequest.toString());
                payment.setPaidAt(LocalDateTime.now());
            } else {
                payment.setStatus("FAILED");
                payment.setGatewayResponse(callbackRequest.toString());
                payment.setFailureReason("VNPay response code: " + responseCode);
            }

            // 5. Lưu payment
            paymentRepo.save(payment);

            // 6. Chuẩn bị response
            Map<String, Object> data = new HashMap<>();
            data.put("orderId", order.getOrderId().toString());
            data.put("paymentId", payment.getPaymentId());
            data.put("status", payment.getStatus());
            data.put("transactionNo", callbackRequest.getVnp_TransactionNo());

            // Tính amount từ VNPay (đã chia 100)
            double amount = 0;
            if (callbackRequest.getVnp_Amount() != null) {
                try {
                    amount = Double.parseDouble(callbackRequest.getVnp_Amount()) / 100;
                } catch (NumberFormatException e) {
                    amount = 0;
                }
            }
            data.put("amount", amount);
            data.put("paymentTime", payment.getPaidAt());

            return new PaymentResponse(true,
                    isSuccess ? "Thanh toán thành công" : "Thanh toán thất bại",
                    data);

        } catch (Exception e) {
            e.printStackTrace();
            return new PaymentResponse(false, "Lỗi xử lý callback: " + e.getMessage(), null);
        }
    }

    @Override
    public PaymentResponse createPayment(PaymentRequest paymentRequest) {
        try {
            // Tạo thanh toán cho các phương thức khác (COD, etc.)
            Long orderIdLong;
            try {
                orderIdLong = Long.parseLong(paymentRequest.getOrderId());
            } catch (NumberFormatException e) {
                return new PaymentResponse(false, "Order ID không hợp lệ. Phải là số.", null);
            }

            Optional<Order> orderOpt = orderRepository.findById(orderIdLong);
            if (!orderOpt.isPresent()) {
                return new PaymentResponse(false, "Order không tồn tại", null);
            }

            Order order = orderOpt.get();

            // Tạo payment record
            Payment payment = new Payment();
            payment.setOrder(order);
            payment.setPaymentMethod(paymentRequest.getPaymentMethod());
            payment.setAmount(BigDecimal.valueOf(order.getTotalAmount()));
            payment.setCreatedAt(LocalDateTime.now());

            // Set status based on payment method
            if ("COD".equalsIgnoreCase(paymentRequest.getPaymentMethod())) {
                payment.setStatus("PENDING");
            } else {
                payment.setStatus("CREATED");
            }

            payment = paymentRepo.save(payment);

            // Prepare response
            Map<String, Object> data = new HashMap<>();
            data.put("paymentId", payment.getPaymentId());
            data.put("orderId", order.getOrderId());
            data.put("paymentMethod", payment.getPaymentMethod());
            data.put("status", payment.getStatus());
            data.put("amount", payment.getAmount());

            return new PaymentResponse(true, "Tạo thanh toán thành công", data);

        } catch (Exception e) {
            e.printStackTrace();
            return new PaymentResponse(false, "Lỗi tạo thanh toán: " + e.getMessage(), null);
        }
    }

    @Override
    public PaymentDTO getPaymentById(Long paymentId) {
        Optional<Payment> paymentOpt = paymentRepo.findById(paymentId);
        if (paymentOpt.isPresent()) {
            Payment payment = paymentOpt.get();
            PaymentDTO paymentDTO = new PaymentDTO();
            paymentDTO.setPaymentId(payment.getPaymentId());
            paymentDTO.setPaymentMethod(payment.getPaymentMethod());
            paymentDTO.setPaymentStatus(payment.getStatus());
            paymentDTO.setAmount(payment.getAmount());
            paymentDTO.setGatewayTransactionId(payment.getGatewayTransactionId());
            paymentDTO.setCreatedAt(payment.getCreatedAt());
            paymentDTO.setPaidAt(payment.getPaidAt());

            if (payment.getOrder() != null) {
                paymentDTO.setOrderId(payment.getOrder().getOrderId());
            }

            return paymentDTO;
        }
        return null;
    }

    @Override
    public PaymentResponse updatePaymentStatus(Long paymentId, String status) {
        Optional<Payment> paymentOpt = paymentRepo.findById(paymentId);
        if (!paymentOpt.isPresent()) {
            return new PaymentResponse(false, "Payment không tồn tại", null);
        }

        Payment payment = paymentOpt.get();
        payment.setStatus(status);
        payment.setUpdatedAt(LocalDateTime.now());
        paymentRepo.save(payment);

        Map<String, Object> data = new HashMap<>();
        data.put("paymentId", payment.getPaymentId());
        data.put("status", payment.getStatus());

        return new PaymentResponse(true, "Cập nhật trạng thái thành công", data);
    }

    @Override
    public PaymentResponse checkPaymentStatus(String orderId) {
        try {
            Long orderIdLong = Long.parseLong(orderId);
            Optional<Order> orderOpt = orderRepository.findById(orderIdLong);
            if (!orderOpt.isPresent()) {
                return new PaymentResponse(false, "Order không tồn tại", null);
            }

            Order order = orderOpt.get();
            Optional<Payment> paymentOpt = paymentRepo.findByOrder(order);

            if (!paymentOpt.isPresent()) {
                return new PaymentResponse(false, "Không tìm thấy thanh toán cho order này", null);
            }

            Payment payment = paymentOpt.get();

            Map<String, Object> data = new HashMap<>();
            data.put("orderId", orderId);
            data.put("paymentId", payment.getPaymentId());
            data.put("paymentMethod", payment.getPaymentMethod());
            data.put("status", payment.getStatus());
            data.put("amount", payment.getAmount());
            data.put("transactionNo", payment.getGatewayTransactionId());
            data.put("paymentTime", payment.getPaidAt());

            return new PaymentResponse(true, "Lấy trạng thái thành công", data);
        } catch (NumberFormatException e) {
            return new PaymentResponse(false, "Order ID không hợp lệ: " + orderId, null);
        }
    }
}