// src/components/checkout/CheckoutSuccess.js - Updated Layout
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

// Hàm tính giá sản phẩm
const calculateItemPrice = (item) => {
    if (!item) return 0;
    
    if (item.specialPrice && item.specialPrice > 0) {
        return item.specialPrice;
    }
    
    const originalPrice = item.price || 0;
    const discountPercent = item.discount || 0;
    
    if (discountPercent > 0) {
        const discountAmount = (originalPrice * discountPercent) / 100;
        return Math.max(originalPrice - discountAmount, 0);
    }
    
    return originalPrice;
};

const CheckoutSuccess = ({ orderId, orderSummary, shippingInfo, couponDiscount = 0 }) => {
    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(price || 0);
    };

    // Tính toán thông tin đơn hàng
    const calculateOrderInfo = () => {
        if (!orderSummary || !orderSummary.items) {
            return {
                subtotal: 0,
                productDiscount: 0,
                shippingFee: 0,
                total: 0,
                itemCount: 0
            };
        }
        
        const items = orderSummary.items;
        
        // Tính subtotal từ giá thực tế
        const subtotal = items.reduce((total, item) => {
            const itemPrice = calculateItemPrice(item);
            return total + (itemPrice * item.quantity);
        }, 0);
        
        // Tính tổng discount từ sản phẩm
        const productDiscount = items.reduce((total, item) => {
            const originalPrice = item.price || 0;
            const discountPercent = item.discount || 0;
            if (discountPercent > 0) {
                const discountAmount = (originalPrice * discountPercent) / 100;
                return total + (discountAmount * item.quantity);
            }
            return total;
        }, 0);
        
        // Shipping fee
        const shippingFee = orderSummary.shippingFee || 0;
        
        // Tổng thanh toán
        const total = Math.max(subtotal + shippingFee - couponDiscount, 0);
        
        // Tổng số lượng sản phẩm
        const itemCount = items.reduce((count, item) => count + item.quantity, 0);
        
        return {
            subtotal,
            productDiscount,
            couponDiscount,
            shippingFee,
            total,
            itemCount,
            productCount: items.length
        };
    };

    const orderInfo = calculateOrderInfo();

    // Clear cart khi order thành công
    useEffect(() => {
        window.dispatchEvent(new CustomEvent('orderPlaced'));
        localStorage.removeItem('localCart');
    }, []);

    return (
        <div className="checkout-success">
            <div className="container py-5">
                {/* Header */}
                <div className="text-center mb-5">
                    <div className="success-icon mb-4">
                        <div className="icon-circle bg-success text-white mx-auto">
                            <i className="fas fa-check fa-3x"></i>
                        </div>
                    </div>
                    <h1 className="display-4 font-weight-bold text-success mb-3">
                        Đặt hàng thành công!
                    </h1>
                    <p className="lead text-muted">
                        Cảm ơn bạn đã mua sắm tại cửa hàng của chúng tôi.
                        <br />
                        Đơn hàng <span className="text-primary font-weight-bold">#{orderId}</span> đã được xác nhận.
                    </p>
                </div>

                {/* Main Order Card */}
                <div className="row justify-content-center">
                    <div className="col-lg-10 col-xl-8">
                        <div className="card border-0 shadow-lg overflow-hidden">
                            {/* Order Header */}
                            <div className="card-header bg-primary text-white py-4">
                                <div className="d-flex justify-content-between align-items-center">
                                    <div>
                                        <h4 className="mb-1">
                                            <i className="fas fa-receipt mr-2"></i>
                                            Thông tin đơn hàng
                                        </h4>
                                        <p className="mb-0 opacity-75">Mã đơn hàng: <strong>#{orderId}</strong></p>
                                    </div>
                                    <div className="text-right">
                                        <div className="badge bg-light text-primary px-3 py-2">
                                            <i className="fas fa-calendar-alt mr-1"></i>
                                            {new Date().toLocaleDateString('vi-VN')}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="card-body p-4 p-md-5">
                                {/* Shipping Information */}
                                <div className="row mb-5">
                                    <div className="col-md-6 mb-4 mb-md-0">
                                        <div className="info-section">
                                            <h5 className="section-title mb-3">
                                                <i className="fas fa-user-circle mr-2 text-primary"></i>
                                                Thông tin người nhận
                                            </h5>
                                            <div className="info-content pl-4">
                                                <div className="info-item mb-2">
                                                    <span className="text-muted d-block small">Họ tên:</span>
                                                    <strong>{shippingInfo?.fullName || 'Chưa có thông tin'}</strong>
                                                </div>
                                                <div className="info-item mb-2">
                                                    <span className="text-muted d-block small">Số điện thoại:</span>
                                                    <strong>{shippingInfo?.phone || 'Chưa có thông tin'}</strong>
                                                </div>
                                                <div className="info-item">
                                                    <span className="text-muted d-block small">Email:</span>
                                                    <strong>{shippingInfo?.email || 'Chưa có thông tin'}</strong>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-md-6">
                                        <div className="info-section">
                                            <h5 className="section-title mb-3">
                                                <i className="fas fa-map-marker-alt mr-2 text-primary"></i>
                                                Địa chỉ giao hàng
                                            </h5>
                                            <div className="info-content pl-4">
                                                <div className="info-item mb-3">
                                                    <strong className="d-block mb-1">
                                                        {shippingInfo?.address || 'Chưa có địa chỉ'}
                                                        {shippingInfo?.ward && `, ${shippingInfo.ward}`}
                                                        {shippingInfo?.district && `, ${shippingInfo.district}`}
                                                        {shippingInfo?.city && `, ${shippingInfo.city}`}
                                                    </strong>
                                                </div>
                                                <div className="info-item">
                                                    <span className="text-muted d-block small">Phương thức giao hàng:</span>
                                                    <strong className="d-flex align-items-center">
                                                        <i className="fas fa-shipping-fast mr-2"></i>
                                                        {shippingInfo?.shippingMethod === 'express' 
                                                            ? 'Giao hàng nhanh (1-2 ngày)' 
                                                            : 'Giao hàng tiêu chuẩn (3-5 ngày)'}
                                                    </strong>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Order Items - HIỂN THỊ DẠNG DANH SÁCH */}
                                <div className="order-items-section mb-5">
                                    <h5 className="section-title mb-4">
                                        <i className="fas fa-boxes mr-2 text-primary"></i>
                                        Chi tiết sản phẩm ({orderInfo.itemCount} sản phẩm)
                                    </h5>
                                    
                                    <div className="order-items-list">
                                        {orderSummary?.items && orderSummary.items.map((item, index) => {
                                            const itemPrice = calculateItemPrice(item);
                                            const itemTotal = itemPrice * item.quantity;
                                            const originalPrice = item.price || 0;
                                            const hasDiscount = item.discount > 0;
                                            const hasSpecialPrice = item.specialPrice > 0;
                                            
                                            return (
                                                <div key={index} className="order-item-card mb-3">
                                                    <div className="row align-items-center">
                                                        <div className="col-2">
                                                            <div className="product-image">
                                                                <img 
                                                                    src={item.image ? 
                                                                        `http://localhost:8080/api/public/products/image/${item.image}` : 
                                                                        require('../../assets/images/items/1.jpg')
                                                                    }
                                                                    alt={item.productName}
                                                                    className="img-fluid rounded"
                                                                />
                                                            </div>
                                                        </div>
                                                        <div className="col-6">
                                                            <div className="product-info">
                                                                <h6 className="product-name mb-1">
                                                                    {item.productName}
                                                                </h6>
                                                                <div className="product-meta">
                                                                    <span className="text-muted mr-3">
                                                                        Số lượng: <strong>{item.quantity}</strong>
                                                                    </span>
                                                                    {hasDiscount && (
                                                                        <span className="badge badge-success mr-2">
                                                                            -{item.discount}%
                                                                        </span>
                                                                    )}
                                                                    {hasSpecialPrice && (
                                                                        <span className="badge badge-danger">
                                                                            <i className="fas fa-bolt mr-1"></i>
                                                                            Khuyến mãi
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-4">
                                                            <div className="product-pricing text-right">
                                                                <div className="d-flex justify-content-end align-items-center mb-1">
                                                                    {hasDiscount || hasSpecialPrice ? (
                                                                        <>
                                                                            <del className="text-muted small mr-2">
                                                                                {formatPrice(originalPrice * item.quantity)}
                                                                            </del>
                                                                            <span className="text-danger font-weight-bold h5 mb-0">
                                                                                {formatPrice(itemTotal)}
                                                                            </span>
                                                                        </>
                                                                    ) : (
                                                                        <span className="font-weight-bold h5 mb-0">
                                                                            {formatPrice(itemTotal)}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="text-muted small">
                                                                    {item.quantity} × {formatPrice(itemPrice)}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Order Summary - HIỂN THỊ THẲNG DÒNG */}
                                <div className="order-summary-section">
                                    <h5 className="section-title mb-4">
                                        <i className="fas fa-file-invoice-dollar mr-2 text-primary"></i>
                                        Tóm tắt thanh toán
                                    </h5>
                                    
                                    <div className="summary-details bg-light rounded-lg p-4">
                                        {/* Các mục tính toán */}
                                        <div className="summary-item d-flex justify-content-between mb-2">
                                            <span className="text-muted">Tổng tiền hàng:</span>
                                            <span className="font-weight-bold">{formatPrice(orderInfo.subtotal)}</span>
                                        </div>
                                        
                                        {orderInfo.productDiscount > 0 && (
                                            <div className="summary-item d-flex justify-content-between mb-2 text-success">
                                                <span>
                                                    <i className="fas fa-tag mr-1"></i>
                                                    Giảm giá sản phẩm:
                                                </span>
                                                <span>-{formatPrice(orderInfo.productDiscount)}</span>
                                            </div>
                                        )}
                                        
                                        {orderInfo.couponDiscount > 0 && (
                                            <div className="summary-item d-flex justify-content-between mb-2 text-warning">
                                                <span>
                                                    <i className="fas fa-gift mr-1"></i>
                                                    Mã giảm giá:
                                                </span>
                                                <span>-{formatPrice(orderInfo.couponDiscount)}</span>
                                            </div>
                                        )}
                                        
                                        <div className="summary-item d-flex justify-content-between mb-3">
                                            <span>
                                                <i className="fas fa-truck mr-1"></i>
                                                Phí vận chuyển:
                                            </span>
                                            <span className={orderInfo.shippingFee === 0 ? 'text-success font-weight-bold' : ''}>
                                                {orderInfo.shippingFee === 0 ? 'MIỄN PHÍ' : formatPrice(orderInfo.shippingFee)}
                                            </span>
                                        </div>
                                        
                                        <hr className="my-3" />
                                        
                                        {/* Tổng thanh toán */}
                                        <div className="summary-total d-flex justify-content-between align-items-center">
                                            <div>
                                                <h5 className="mb-0">Tổng thanh toán</h5>
                                                <small className="text-muted">
                                                    {orderInfo.itemCount} sản phẩm • 
                                                    {shippingInfo?.shippingMethod === 'express' 
                                                        ? ' Giao hàng nhanh' 
                                                        : ' Giao hàng tiêu chuẩn'}
                                                </small>
                                            </div>
                                            <div className="text-right">
                                                <div className="total-amount display-4 font-weight-bold text-primary">
                                                    {formatPrice(orderInfo.total)}
                                                </div>
                                                <small className="text-muted">Đã bao gồm VAT (nếu có)</small>
                                            </div>
                                        </div>
                                        
                                        {/* Tiết kiệm thông tin */}
                                        {(orderInfo.productDiscount > 0 || orderInfo.couponDiscount > 0) && (
                                            <div className="savings-info mt-3 p-3 bg-success-light rounded">
                                                <div className="d-flex align-items-center">
                                                    <i className="fas fa-piggy-bank fa-2x text-success mr-3"></i>
                                                    <div>
                                                        <h6 className="mb-1 text-success">
                                                            <i className="fas fa-check-circle mr-1"></i>
                                                            Bạn đã tiết kiệm được
                                                        </h6>
                                                        <p className="mb-0">
                                                            <strong className="h4 text-success">
                                                                {formatPrice(orderInfo.productDiscount + orderInfo.couponDiscount)}
                                                            </strong>
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Next Steps */}
                                <div className="next-steps mt-5 text-center">
                                    <h5 className="mb-4">Bước tiếp theo</h5>
                                    <div className="d-flex justify-content-center flex-wrap gap-3">
                                        <Link to="/orders" className="btn btn-primary btn-lg px-4">
                                            <i className="fas fa-history mr-2"></i>
                                            Xem đơn hàng
                                        </Link>
                                        <Link to="/track-order" className="btn btn-info btn-lg px-4 mr-2 ml-2">
                                            <i className="fas fa-map-marked-alt mr-2"></i>
                                            Theo dõi vận chuyển
                                        </Link>
                                        <Link to="/products" className="btn btn-success btn-lg px-4">
                                            <i className="fas fa-shopping-bag mr-2"></i>
                                            Mua thêm sản phẩm
                                        </Link>
                                    </div>
                                </div>

                                {/* Support Info */}
                                <div className="support-info mt-5 pt-4 border-top">
                                    <div className="row">
                                        <div className="col-md-4 text-center mb-3">
                                            <div className="support-card">
                                                <div className="icon-circle bg-light text-info mb-3 mx-auto">
                                                    <i className="fas fa-headset fa-lg"></i>
                                                </div>
                                                <h6>Hỗ trợ khách hàng</h6>
                                                <p className="mb-1"><strong>1900 1234</strong></p>
                                                <small className="text-muted">8:00 - 22:00 hàng ngày</small>
                                            </div>
                                        </div>
                                        <div className="col-md-4 text-center mb-3">
                                            <div className="support-card">
                                                <div className="icon-circle bg-light text-info mb-3 mx-auto">
                                                    <i className="fas fa-shield-alt fa-lg"></i>
                                                </div>
                                                <h6>Bảo mật đơn hàng</h6>
                                                <p className="mb-1"><strong>100% An toàn</strong></p>
                                                <small className="text-muted">Mã hóa SSL 256-bit</small>
                                            </div>
                                        </div>
                                        <div className="col-md-4 text-center mb-3">
                                            <div className="support-card">
                                                <div className="icon-circle bg-light text-info mb-3 mx-auto">
                                                    <i className="fas fa-clock fa-lg"></i>
                                                </div>
                                                <h6>Thời gian giao hàng</h6>
                                                <p className="mb-1">
                                                    <strong>
                                                        {shippingInfo?.shippingMethod === 'express' 
                                                            ? '1-2 ngày' 
                                                            : '3-5 ngày'}
                                                    </strong>
                                                </p>
                                                <small className="text-muted">Từ khi xác nhận</small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* CSS Styles */}
            <style jsx>{`
                .checkout-success {
                    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
                    min-height: 100vh;
                }
                .icon-circle {
                    width: 100px;
                    height: 100px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .section-title {
                    position: relative;
                    padding-bottom: 10px;
                    color: #2c3e50;
                }
                .section-title:after {
                    content: '';
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    width: 60px;
                    height: 3px;
                    background: linear-gradient(90deg, #3498db, #2ecc71);
                    border-radius: 2px;
                }
                .info-section {
                    background: white;
                    border-radius: 10px;
                    padding: 20px;
                    height: 100%;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.05);
                }
                .info-content {
                    position: relative;
                }
                .info-content:before {
                    content: '';
                    position: absolute;
                    left: 0;
                    top: 0;
                    bottom: 0;
                    width: 3px;
                    background: linear-gradient(to bottom, #3498db, #2ecc71);
                    border-radius: 2px;
                }
                .order-item-card {
                    background: white;
                    border-radius: 8px;
                    padding: 15px;
                    border-left: 4px solid #3498db;
                    transition: all 0.3s ease;
                }
                .order-item-card:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 5px 15px rgba(0,0,0,0.1);
                }
                .product-image img {
                    width: 70px;
                    height: 70px;
                    object-fit: cover;
                    border-radius: 6px;
                }
                .product-name {
                    color: #2c3e50;
                    font-weight: 600;
                }
                .summary-details {
                    border: 2px solid #e3f2fd;
                    background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
                }
                .total-amount {
                    font-size: 2.5rem;
                    text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
                }
                .savings-info {
                    background: linear-gradient(135deg, rgba(46, 204, 113, 0.1) 0%, rgba(52, 152, 219, 0.1) 100%);
                    border: 1px solid rgba(46, 204, 113, 0.3);
                }
                .support-card {
                    padding: 20px;
                    transition: all 0.3s ease;
                }
                .support-card:hover {
                    transform: translateY(-5px);
                }
                .support-card .icon-circle {
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.5rem;
                }
                .badge.bg-light.text-primary {
                    font-size: 0.9rem;
                    font-weight: 500;
                }
                .bg-success-light {
                    background-color: rgba(46, 204, 113, 0.1) !important;
                }
                @media (max-width: 768px) {
                    .display-4 {
                        font-size: 2.5rem;
                    }
                    .total-amount {
                        font-size: 2rem;
                    }
                    .order-item-card .row > div {
                        margin-bottom: 10px;
                    }
                    .order-item-card .col-2 {
                        width: 80px;
                        flex: 0 0 80px;
                    }
                    .order-item-card .col-6 {
                        flex: 1;
                        max-width: calc(100% - 80px);
                    }
                    .order-item-card .col-4 {
                        flex: 0 0 100%;
                        max-width: 100%;
                        text-align: left !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default CheckoutSuccess;