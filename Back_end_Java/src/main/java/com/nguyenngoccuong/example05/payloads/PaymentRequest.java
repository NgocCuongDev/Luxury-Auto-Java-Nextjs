package com.nguyenngoccuong.example05.payloads;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentRequest {
    private String orderId;
    private String paymentMethod; // VNPAY, COD, etc.
    private String customerEmail;
    private String customerName;
    private String customerPhone;
     private String returnUrl;
}