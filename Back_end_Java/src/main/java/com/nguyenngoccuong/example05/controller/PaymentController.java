package com.nguyenngoccuong.example05.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import com.nguyenngoccuong.example05.entity.Payment;
import com.nguyenngoccuong.example05.payloads.*;
import com.nguyenngoccuong.example05.service.PaymentService;
import com.nguyenngoccuong.example05.repository.PaymentRepo; // THÊM IMPORT NÀY

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/payments")
@SecurityRequirement(name = "E-Commerce Application")
@Tag(name = "Payment Controller", description = "APIs for payment processing")
@CrossOrigin(origins = "*")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;
    
    @Autowired  // THÊM ANNOTATION NÀY
    private PaymentRepo paymentRepo;  // THÊM DÒNG NÀY

    @Value("${vnpay.gateway.url:http://localhost:3001}")
    private String vnpayGatewayUrl;

    @Operation(summary = "Create VNPay payment")
    @PostMapping("/vnpay/create")
    public ResponseEntity<PaymentResponse> createVNPayPayment(
            @RequestBody VNPayPaymentRequest paymentRequest) {

        PaymentResponse response = paymentService.createVNPayPayment(paymentRequest);

        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    // THÊM: API đơn giản gọi trực tiếp VNPay Gateway
    @Operation(summary = "Create direct VNPay payment (simple)")
    @PostMapping("/vnpay/create-direct")
    public ResponseEntity<?> createDirectVNPayPayment(
            @RequestBody Map<String, Object> paymentRequest) {

        try {
            RestTemplate restTemplate = new RestTemplate();

            Map<String, Object> vnpayRequest = new HashMap<>(paymentRequest);
            vnpayRequest.put("returnUrl", vnpayGatewayUrl + "/vnpay/return");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(vnpayRequest, headers);

            String gatewayEndpoint = vnpayGatewayUrl + "/vnpay/create-payment";
            ResponseEntity<Map> response = restTemplate.postForEntity(gatewayEndpoint, requestEntity, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return ResponseEntity.ok(response.getBody());
            } else {
                return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                        .body(Map.of("success", false, "message", "Không thể kết nối VNPay Gateway"));
            }

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "message", "Lỗi hệ thống: " + e.getMessage()));
        }
    }

    @Operation(summary = "VNPay callback endpoint")
    @PostMapping("/vnpay/callback")
    public ResponseEntity<PaymentResponse> vnpayCallback(
            @RequestBody VNPayCallbackRequest callbackRequest) {

        PaymentResponse response = paymentService.handleVNPayCallback(callbackRequest);

        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @Operation(summary = "Create payment (for COD, etc.)")
    @PostMapping("/create")
    public ResponseEntity<PaymentResponse> createPayment(
            @RequestBody PaymentRequest paymentRequest) {

        PaymentResponse response = paymentService.createPayment(paymentRequest);

        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @Operation(summary = "Get payment by ID")
    @GetMapping("/{paymentId}")
    public ResponseEntity<?> getPaymentById(@PathVariable Long paymentId) {
        PaymentDTO paymentDTO = paymentService.getPaymentById(paymentId);

        if (paymentDTO != null) {
            return ResponseEntity.ok(paymentDTO);
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new PaymentResponse(false, "Payment không tồn tại", null));
        }
    }

    @Operation(summary = "Update payment status")
    @PutMapping("/{paymentId}/status")
    public ResponseEntity<PaymentResponse> updatePaymentStatus(
            @PathVariable Long paymentId,
            @RequestParam String status) {

        PaymentResponse response = paymentService.updatePaymentStatus(paymentId, status);

        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @Operation(summary = "Check payment status by order ID")
    @GetMapping("/status/{orderId}")
    public ResponseEntity<PaymentResponse> checkPaymentStatus(
            @PathVariable String orderId) {

        PaymentResponse response = paymentService.checkPaymentStatus(orderId);

        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @Operation(summary = "VNPay return URL (for frontend redirect)")
    @GetMapping("/vnpay/return")
    public ResponseEntity<?> vnpayReturn(
            @RequestParam(required = false) String vnp_ResponseCode,
            @RequestParam(required = false) String vnp_TransactionNo,
            @RequestParam(required = false) String vnp_Amount,
            @RequestParam(required = false) String vnp_TxnRef,
            @RequestParam(required = false) String vnp_OrderInfo,
            @RequestParam(required = false) String vnp_BankCode,
            @RequestParam(required = false) String vnp_PayDate) {

        try {
            // Tạo callback request từ query parameters
            VNPayCallbackRequest callbackRequest = new VNPayCallbackRequest();
            callbackRequest.setVnp_ResponseCode(vnp_ResponseCode);
            callbackRequest.setVnp_TransactionNo(vnp_TransactionNo);
            callbackRequest.setVnp_Amount(vnp_Amount);
            callbackRequest.setVnp_TxnRef(vnp_TxnRef);
            callbackRequest.setVnp_OrderInfo(vnp_OrderInfo);
            callbackRequest.setVnp_BankCode(vnp_BankCode);
            callbackRequest.setVnp_PayDate(vnp_PayDate);

            // Xử lý callback
            PaymentResponse response = paymentService.handleVNPayCallback(callbackRequest);

            // Redirect về frontend với kết quả
            String redirectUrl;
            if (response.isSuccess() && "00".equals(vnp_ResponseCode)) {
                redirectUrl = "http://localhost:5173/payment/result?status=success&orderId="
                        + vnp_TxnRef;
            } else {
                redirectUrl = "http://localhost:5173/payment/result?status=failed&orderId="
                        + vnp_TxnRef + "&code=" + vnp_ResponseCode;
            }

            return ResponseEntity.status(HttpStatus.FOUND)
                    .header("Location", redirectUrl)
                    .build();

        } catch (Exception e) {
            e.printStackTrace();
            // Redirect về trang lỗi
            return ResponseEntity.status(HttpStatus.FOUND)
                    .header("Location", "http://localhost:5173/payment/result?status=error")
                    .build();
        }
    }

    @Operation(summary = "Check and handle existing payment")
    @PostMapping("/vnpay/check-existing")
    public ResponseEntity<PaymentResponse> checkExistingPayment(
            @RequestBody Map<String, Object> request) {

        try {
            String orderIdStr = (String) request.get("orderId");
            Long orderId = Long.parseLong(orderIdStr);

            // SỬA: Sử dụng paymentRepo đã được inject
            Optional<Payment> paymentOpt = paymentRepo.findByOrderId(orderId);

            if (paymentOpt.isPresent()) {
                Payment payment = paymentOpt.get();

                // Kiểm tra trạng thái payment
                if ("SUCCESS".equals(payment.getStatus())) {
                    return ResponseEntity.ok(new PaymentResponse(
                            false,
                            "Order này đã được thanh toán thành công",
                            Map.of("status", "SUCCESS", "orderId", orderId)));
                }

                if ("PENDING".equals(payment.getStatus()) && "VNPAY".equals(payment.getPaymentMethod())) {
                    // Tạo lại VNPay URL - GỌI SERVICE THAY VÌ TỰ XỬ LÝ
                    VNPayPaymentRequest vnpayRequest = new VNPayPaymentRequest();
                    vnpayRequest.setOrderId(orderIdStr);
                    vnpayRequest.setCustomerEmail(payment.getOrder().getEmail());
                    vnpayRequest.setCustomerName((String) request.get("customerName"));
                    vnpayRequest.setCustomerPhone((String) request.get("customerPhone"));
                    vnpayRequest.setReturnUrl(vnpayGatewayUrl + "/vnpay/return");

                    // Gọi service để tạo lại payment
                    PaymentResponse newResponse = paymentService.createVNPayPayment(vnpayRequest);

                    if (newResponse.isSuccess()) {
                        return ResponseEntity.ok(new PaymentResponse(
                                true,
                                "Tạo lại thanh toán thành công",
                                newResponse.getData()));
                    }
                }
            }

            return ResponseEntity.ok(new PaymentResponse(
                    false,
                    "Không tìm thấy payment hợp lệ",
                    Map.of("status", "NOT_FOUND")));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new PaymentResponse(false, "Lỗi hệ thống: " + e.getMessage(), null));
        }
    }
    
    // THÊM: API để lấy payment info by orderId
    @Operation(summary = "Get payment info by order ID")
    @GetMapping("/by-order/{orderId}")
    public ResponseEntity<?> getPaymentByOrderId(@PathVariable Long orderId) {
        try {
            Optional<Payment> paymentOpt = paymentRepo.findByOrderId(orderId);
            
            if (paymentOpt.isPresent()) {
                Payment payment = paymentOpt.get();
                
                Map<String, Object> data = new HashMap<>();
                data.put("paymentId", payment.getPaymentId());
                data.put("orderId", orderId);
                data.put("paymentMethod", payment.getPaymentMethod());
                data.put("status", payment.getStatus());
                data.put("amount", payment.getAmount());
                data.put("gatewayTransactionId", payment.getGatewayTransactionId());
                data.put("createdAt", payment.getCreatedAt());
                data.put("paidAt", payment.getPaidAt());
                
                return ResponseEntity.ok(new PaymentResponse(
                    true, 
                    "Lấy thông tin payment thành công", 
                    data));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new PaymentResponse(false, "Không tìm thấy payment cho order này", null));
            }
            
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new PaymentResponse(false, "Lỗi hệ thống: " + e.getMessage(), null));
        }
    }
    
    // THÊM: API để xóa payment pending (nếu cần)
    @Operation(summary = "Delete pending payment by order ID")
    @DeleteMapping("/pending/{orderId}")
    public ResponseEntity<PaymentResponse> deletePendingPayment(@PathVariable Long orderId) {
        try {
            Optional<Payment> paymentOpt = paymentRepo.findByOrderId(orderId);
            
            if (paymentOpt.isPresent()) {
                Payment payment = paymentOpt.get();
                
                // Chỉ xóa nếu payment đang pending
                if ("PENDING".equals(payment.getStatus())) {
                    paymentRepo.delete(payment);
                    
                    return ResponseEntity.ok(new PaymentResponse(
                        true, 
                        "Đã xóa payment pending", 
                        Map.of("orderId", orderId)));
                } else {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body(new PaymentResponse(false, "Chỉ có thể xóa payment với trạng thái PENDING", null));
                }
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new PaymentResponse(false, "Không tìm thấy payment", null));
            }
            
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new PaymentResponse(false, "Lỗi hệ thống: " + e.getMessage(), null));
        }
    }
}