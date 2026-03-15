package com.nguyenngoccuong.example05.service;

import com.nguyenngoccuong.example05.payloads.PaymentDTO;
import com.nguyenngoccuong.example05.payloads.PaymentRequest;
import com.nguyenngoccuong.example05.payloads.PaymentResponse;
import com.nguyenngoccuong.example05.payloads.VNPayCallbackRequest;
import com.nguyenngoccuong.example05.payloads.VNPayPaymentRequest;

public interface PaymentService {
    
    // Tạo thanh toán VNPay
    PaymentResponse createVNPayPayment(VNPayPaymentRequest paymentRequest);
    
    // Xử lý callback từ VNPay
    PaymentResponse handleVNPayCallback(VNPayCallbackRequest callbackRequest);
    
    // Tạo thanh toán thông thường
    PaymentResponse createPayment(PaymentRequest paymentRequest);
    
    // Lấy thông tin thanh toán
    PaymentDTO getPaymentById(Long paymentId);
    
    // Cập nhật trạng thái thanh toán
    PaymentResponse updatePaymentStatus(Long paymentId, String status);
    
    // Kiểm tra trạng thái thanh toán
    PaymentResponse checkPaymentStatus(String orderId);

    static PaymentDTO createPayment(Double totalAmount, Long orderId, String orderId2, String returnUrl) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'createPayment'");
    }
}