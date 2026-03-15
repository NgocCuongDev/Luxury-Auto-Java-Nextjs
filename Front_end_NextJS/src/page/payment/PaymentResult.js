// src/pages/payment/VNPayResult.js
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { 
    restoreAuthAfterVNPayRedirect,
    getVNPayOrderInfo,
    markVNPayProcessed 
} from '../../utils/authStorage';

const VNPayResult = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [paymentStatus, setPaymentStatus] = useState('processing');
    const [message, setMessage] = useState('Đang xử lý kết quả thanh toán...');
    const [orderInfo, setOrderInfo] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const processPaymentResult = async () => {
            try {
                console.log('=== VNPAY RESULT PAGE STARTED ===');
                console.log('URL:', window.location.href);
                
                // 1. KHÔI PHỤC AUTH TOKEN ĐẦU TIÊN
                console.log('🔄 Step 1: Restoring auth token...');
                const token = restoreAuthAfterVNPayRedirect();
                
                if (!token) {
                    console.warn('⚠️ No auth token restored');
                    // Vẫn tiếp tục, có thể payment đã thành công
                } else {
                    console.log('✅ Auth token restored successfully');
                }
                
                // 2. LẤY THÔNG TIN ORDER ĐÃ LƯU
                console.log('📦 Step 2: Getting saved order info...');
                let savedInfo = getVNPayOrderInfo();
                
                if (savedInfo) {
                    console.log('✅ Found saved order info:', savedInfo.orderId);
                    setOrderInfo(savedInfo);
                } else {
                    console.log('ℹ️ No saved order info found');
                    
                    // Thử lấy từ URL params
                    const params = new URLSearchParams(location.search);
                    const orderIdFromUrl = params.get('vnp_TxnRef') || params.get('orderId');
                    
                    if (orderIdFromUrl) {
                        savedInfo = { orderId: orderIdFromUrl };
                        setOrderInfo(savedInfo);
                    }
                }
                
                // 3. PHÂN TÍCH KẾT QUẢ TỪ URL
                console.log('🔍 Step 3: Analyzing URL parameters...');
                const queryParams = new URLSearchParams(location.search);
                
                const vnp_ResponseCode = queryParams.get('vnp_ResponseCode');
                const status = queryParams.get('status');
                const vnp_TxnRef = queryParams.get('vnp_TxnRef') || (savedInfo ? savedInfo.orderId : null);
                const vnp_TransactionNo = queryParams.get('vnp_TransactionNo');
                const vnp_Amount = queryParams.get('vnp_Amount');
                
                console.log('Extracted params:', {
                    vnp_ResponseCode,
                    status,
                    vnp_TxnRef,
                    vnp_TransactionNo,
                    vnp_Amount
                });
                
                // 4. XÁC ĐỊNH TRẠNG THÁI
                if (status === 'success' || vnp_ResponseCode === '00') {
                    console.log('🎉 Payment SUCCESS detected');
                    await handleSuccess(vnp_TxnRef, vnp_TransactionNo, vnp_Amount);
                } else if (status === 'failed' || (vnp_ResponseCode && vnp_ResponseCode !== '00')) {
                    console.log('❌ Payment FAILED detected');
                    handleFailed(vnp_ResponseCode);
                } else {
                    console.log('🤔 Unknown status, calling backend...');
                    await confirmWithBackend(queryParams);
                }
                
            } catch (error) {
                console.error('❌ Error processing payment:', error);
                setPaymentStatus('error');
                setMessage('Có lỗi xảy ra: ' + error.message);
            } finally {
                setIsLoading(false);
                markVNPayProcessed();
                
                // Xóa backup
                localStorage.removeItem('pending_vnpay_backup');
            }
        };
        
        processPaymentResult();
    }, [location, navigate]);
    
    const handleSuccess = async (orderId, transactionNo, amount) => {
        try {
            setPaymentStatus('success');
            setMessage('Thanh toán thành công!');
            
            // Gọi backend để xác nhận (nếu có token)
            const token = localStorage.getItem('authToken');
            if (token && orderId) {
                try {
                    await axios.post(
                        'http://localhost:8080/api/payments/vnpay/callback',
                        {
                            vnp_ResponseCode: '00',
                            vnp_TxnRef: orderId,
                            vnp_Amount: amount,
                            vnp_TransactionNo: transactionNo
                        },
                        {
                            headers: {
                                'Authorization': `Bearer ${token}`
                            }
                        }
                    );
                    console.log('✅ Backend notified of success');
                } catch (backendError) {
                    console.warn('⚠️ Could not notify backend:', backendError.message);
                    // Không sao, vẫn hiển thị thành công
                }
            }
            
            // Xóa giỏ hàng
            setTimeout(() => {
                window.dispatchEvent(new CustomEvent('orderPlaced'));
            }, 1000);
            
        } catch (error) {
            console.error('Error in success handler:', error);
        }
    };
    
    const handleFailed = (responseCode) => {
        setPaymentStatus('failed');
        
        const errorMessages = {
            '07': 'Giao dịch bị nghi ngờ (liên quan tới lừa đảo)',
            '09': 'Thẻ/Tài khoản chưa đăng ký dịch vụ Internet Banking',
            '10': 'Xác thực thông tin thẻ không đúng quá 3 lần',
            '11': 'Đã hết hạn chờ thanh toán',
            '12': 'Thẻ/Tài khoản bị khóa',
            '13': 'Nhập sai mật khẩu OTP',
            '24': 'Khách hàng hủy giao dịch',
            '51': 'Tài khoản không đủ số dư',
            '65': 'Vượt quá hạn mức giao dịch trong ngày',
            '75': 'Ngân hàng đang bảo trì',
            '79': 'Nhập sai mật khẩu quá số lần quy định',
            '99': 'Lỗi không xác định'
        };
        
        const errorMsg = errorMessages[responseCode] || 
                        `Thanh toán thất bại. Mã lỗi: ${responseCode}`;
        setMessage(errorMsg);
    };
    
    const confirmWithBackend = async (queryParams) => {
        try {
            const token = localStorage.getItem('authToken');
            if (!token) {
                setPaymentStatus('error');
                setMessage('Không thể xác thực. Vui lòng đăng nhập lại.');
                return;
            }
            
            const response = await axios.post(
                'http://localhost:8080/api/payments/vnpay/callback',
                Object.fromEntries(queryParams.entries()),
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );
            
            if (response.data.success) {
                const isSuccess = queryParams.get('vnp_ResponseCode') === '00';
                setPaymentStatus(isSuccess ? 'success' : 'failed');
                setMessage(response.data.message);
            } else {
                setPaymentStatus('error');
                setMessage(response.data.message);
            }
            
        } catch (error) {
            console.error('Backend confirmation error:', error);
            setPaymentStatus('error');
            setMessage('Không thể xác nhận với hệ thống');
        }
    };
    
    const formatPrice = (price) => {
        if (!price) return '0 VND';
        const amount = parseInt(price) / 100;
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(amount);
    };
    
    if (isLoading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-primary" style={{width: '3rem', height: '3rem'}} role="status">
                    <span className="visually-hidden">Đang xử lý...</span>
                </div>
                <h4 className="mt-3 text-primary">Đang xử lý kết quả thanh toán...</h4>
                <p className="text-muted">Vui lòng đợi trong giây lát</p>
            </div>
        );
    }
    
    return (
        <div className="container py-5">
            <div className="row justify-content-center">
                <div className="col-lg-6">
                    {/* Kiểm tra auth status */}
                    {!localStorage.getItem('authToken') && paymentStatus !== 'success' && (
                        <div className="alert alert-warning mb-4">
                            <i className="fas fa-exclamation-triangle me-2"></i>
                            <strong>Lưu ý:</strong> Bạn đã bị đăng xuất. 
                            {paymentStatus === 'success' ? ' Đơn hàng của bạn đã được xử lý thành công.' : ''}
                        </div>
                    )}
                    
                    <div className="card border-0 shadow-lg">
                        <div className={`card-header text-white text-center py-4 ${
                            paymentStatus === 'success' ? 'bg-success' :
                            paymentStatus === 'failed' ? 'bg-danger' :
                            paymentStatus === 'error' ? 'bg-warning' : 'bg-info'
                        }`}>
                            <h2 className="mb-0">
                                <i className={`fas ${
                                    paymentStatus === 'success' ? 'fa-check-circle' :
                                    paymentStatus === 'failed' ? 'fa-times-circle' :
                                    paymentStatus === 'error' ? 'fa-exclamation-triangle' : 'fa-spinner'
                                } me-3`}></i>
                                {paymentStatus === 'success' ? 'THANH TOÁN THÀNH CÔNG' :
                                 paymentStatus === 'failed' ? 'THANH TOÁN THẤT BẠI' :
                                 paymentStatus === 'error' ? 'LỖI HỆ THỐNG' : 'ĐANG XỬ LÝ'}
                            </h2>
                        </div>
                        
                        <div className="card-body p-5">
                            <div className="text-center mb-5">
                                <div className={`display-1 mb-4 ${
                                    paymentStatus === 'success' ? 'text-success' :
                                    paymentStatus === 'failed' ? 'text-danger' :
                                    paymentStatus === 'error' ? 'text-warning' : 'text-info'
                                }`}>
                                    <i className={
                                        paymentStatus === 'success' ? 'fas fa-check-circle' :
                                        paymentStatus === 'failed' ? 'fas fa-times-circle' :
                                        paymentStatus === 'error' ? 'fas fa-exclamation-triangle' : 'fas fa-spinner fa-spin'
                                    }></i>
                                </div>
                                <h3 className="mb-3">{message}</h3>
                                <p className="text-muted">
                                    {paymentStatus === 'success' ? 'Cảm ơn bạn đã mua sắp!' :
                                     paymentStatus === 'failed' ? 'Vui lòng thử lại hoặc chọn phương thức thanh toán khác.' :
                                     'Vui lòng liên hệ hỗ trợ nếu cần giúp đỡ.'}
                                </p>
                            </div>

                            {orderInfo && (
                                <div className="alert alert-success">
                                    <h5 className="alert-heading d-flex align-items-center">
                                        <i className="fas fa-receipt me-3"></i>
                                        Thông tin đơn hàng
                                    </h5>
                                    <hr />
                                    <div className="row">
                                        <div className="col-md-6">
                                            <p className="mb-2">
                                                <strong>Mã đơn hàng:</strong>
                                            </p>
                                            <p className="mb-2">
                                                <strong>Số tiền:</strong>
                                            </p>
                                            {orderInfo.shippingInfo?.fullName && (
                                                <p className="mb-0">
                                                    <strong>Người nhận:</strong>
                                                </p>
                                            )}
                                        </div>
                                        <div className="col-md-6 text-end">
                                            <p className="mb-2 font-weight-bold text-primary">
                                                #{orderInfo.orderId}
                                            </p>
                                            <p className="mb-2 font-weight-bold">
                                                {formatPrice((orderInfo.orderData?.totalAmount || 
                                                            orderInfo.orderSummary?.total || 0) * 100)}
                                            </p>
                                            {orderInfo.shippingInfo?.fullName && (
                                                <p className="mb-0">
                                                    {orderInfo.shippingInfo.fullName}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="d-flex justify-content-center mt-5 gap-3 flex-wrap">
                                {paymentStatus === 'success' && (
                                    <>
                                        <button
                                            className="btn btn-primary btn-lg px-4"
                                            onClick={() => navigate('/orders')}
                                        >
                                            <i className="fas fa-history me-2"></i>
                                            Xem đơn hàng
                                        </button>
                                        <button
                                            className="btn btn-success btn-lg px-4"
                                            onClick={() => navigate('/')}
                                        >
                                            <i className="fas fa-home me-2"></i>
                                            Về trang chủ
                                        </button>
                                    </>
                                )}
                                
                                {paymentStatus === 'failed' && (
                                    <>
                                        <button
                                            className="btn btn-warning btn-lg px-4"
                                            onClick={() => navigate('/checkout')}
                                        >
                                            <i className="fas fa-redo me-2"></i>
                                            Thử lại
                                        </button>
                                        <button
                                            className="btn btn-outline-primary btn-lg px-4"
                                            onClick={() => navigate('/cart')}
                                        >
                                            <i className="fas fa-shopping-cart me-2"></i>
                                            Về giỏ hàng
                                        </button>
                                    </>
                                )}
                                
                                {paymentStatus === 'error' && (
                                    <button
                                        className="btn btn-primary btn-lg px-4"
                                        onClick={() => navigate('/')}
                                    >
                                        <i className="fas fa-home me-2"></i>
                                        Về trang chủ
                                    </button>
                                )}
                            </div>

                            {/* Hỗ trợ */}
                            <div className="mt-5 pt-4 border-top">
                                <div className="text-center">
                                    <h5 className="mb-3">
                                        <i className="fas fa-headset text-info me-2"></i>
                                        Cần hỗ trợ?
                                    </h5>
                                    <p className="mb-1">
                                        <strong>Hotline:</strong> 1900 1234
                                    </p>
                                    <p className="mb-0 text-muted small">
                                        (8:00 - 22:00 hàng ngày)
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VNPayResult;