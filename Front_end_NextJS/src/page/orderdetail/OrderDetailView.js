import React from 'react';
import { Link } from 'react-router-dom';
import {
    FaArrowLeft,
    FaPrint,
    FaTimesCircle,
    FaRedo,
    FaShoppingBag,
    FaCalendarAlt,
    FaCreditCard,
    FaTruck,
    FaBox,
    FaMapMarkerAlt,
    FaPhone,
    FaEnvelope,
    FaUser,
    FaFileInvoiceDollar,
    FaTag,
    FaShieldAlt,
    FaHeadset,
    FaCheckCircle,
    FaExclamationTriangle,
    FaSpinner,
    FaHome,
    FaIdCard
} from 'react-icons/fa';

const OrderDetailView = ({
    order,
    customerInfo = {},
    loading = false,
    error = null,
    formatPrice = (price) => price,
    formatDate = (date) => date,
    getStatusInfo = () => ({}),
    onCancelOrder = () => { },
    onReorder = () => { },
    onPrintInvoice = () => { },
    onBack = () => { },
    isAuthenticated = false,
    canCancel = false
}) => {
    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }} role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3">Đang tải chi tiết đơn hàng...</p>
            </div>
        );
    }

    if (error) {
        return (
            <section className="section-content padding-y">
                <div className="container">
                    <div className="alert alert-danger">
                        <h4>Lỗi tải đơn hàng</h4>
                        <p>{error}</p>
                        <button
                            onClick={onBack}
                            className="btn btn-primary"
                        >
                            <FaArrowLeft className="mr-2" />
                            Quay lại danh sách
                        </button>
                    </div>
                </div>
            </section>
        );
    }

    if (!order && !loading) {
        return (
            <section className="section-content padding-y">
                <div className="container">
                    <div className="text-center py-5">
                        <div className="mb-4">
                            <FaExclamationTriangle size={80} className="text-warning" />
                        </div>
                        <h3 className="text-muted mb-3">Không tìm thấy đơn hàng</h3>
                        <p className="text-muted mb-4">
                            Đơn hàng bạn tìm kiếm không tồn tại hoặc đã bị xóa.
                        </p>
                        <button
                            onClick={onBack}
                            className="btn btn-primary btn-lg"
                        >
                            <FaArrowLeft className="mr-2" />
                            Quay lại danh sách
                        </button>
                    </div>
                </div>
            </section>
        );
    }

    const statusInfo = getStatusInfo(order.orderStatus);

    // Lấy thông tin khách hàng từ order hoặc customerInfo
    const customerName = order.name || customerInfo.name || customerInfo.fullName || 'Không có thông tin';
    const customerPhone = order.phone || customerInfo.phone || 'Không có thông tin';
    const customerEmail = order.email || customerInfo.email || 'Không có thông tin';
    const customerAddress = order.shippingAddress || customerInfo.address || 'Không có thông tin';
    const customerId = customerInfo.userId || 'N/A';

    return (
        <>
            {/* ========================= SECTION PAGETOP ========================= */}
            <section className="section-pagetop bg-gray">
                <div className="container">
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <h2 className="title-page mb-2">
                                <FaFileInvoiceDollar className="mr-2" />
                                Chi tiết đơn hàng
                            </h2>
                            <nav aria-label="breadcrumb" className="mt-3">
                                <ol className="breadcrumb bg-transparent p-0">
                                    <li className="breadcrumb-item">
                                        <Link to="/" className="text-decoration-none">Trang chủ</Link>
                                    </li>
                                    <li className="breadcrumb-item">
                                        <Link to="/orders" className="text-decoration-none">Đơn hàng</Link>
                                    </li>
                                    <li className="breadcrumb-item active" aria-current="page">
                                        Đơn hàng #{order.orderId}
                                    </li>
                                </ol>
                            </nav>
                        </div>
                        <div className="text-right">
                            <button
                                onClick={onBack}
                                className="btn btn-outline-primary"
                            >
                                <FaArrowLeft className="mr-2" />
                                Quay lại
                            </button>
                        </div>
                    </div>
                </div>
            </section>
            {/* ========================= SECTION PAGETOP END// ========================= */}

            {/* ========================= SECTION CONTENT ========================= */}
            <section className="section-content padding-y">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-8">
                            {/* Order Status Card */}
                            <div className="card border-0 shadow-sm mb-4">
                                <div className="card-body">
                                    <div className="d-flex align-items-center mb-4">
                                        <div className={`icon-circle bg-${statusInfo.className} text-white mr-3`}>
                                            <i className={`fas ${statusInfo.icon} fa-2x`}></i>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h4 className="mb-1">Trạng thái: {statusInfo.text}</h4>
                                            <p className="text-muted mb-0">{statusInfo.description}</p>
                                        </div>
                                        <span className={`badge badge-${statusInfo.className} badge-pill p-3`}>
                                            {statusInfo.text}
                                        </span>
                                    </div>

                                    {/* Order Progress Steps - GIAO DIỆN ĐẸP */}
                                    {statusInfo.steps && statusInfo.steps.length > 0 && (
                                        <div className="order-progress mt-4">
                                            <div className="progress-steps d-flex justify-content-between position-relative">
                                                {statusInfo.steps.map((step, index) => (
                                                    <div key={index} className="step text-center">
                                                        <div className={`step-icon ${step.completed ? 'completed' : ''} ${step.current ? 'current' : ''}`}>
                                                            {step.completed ? (
                                                                <FaCheckCircle className="text-success" />
                                                            ) : step.current ? (
                                                                <FaSpinner className="text-primary fa-spin" />
                                                            ) : (
                                                                <div className="empty-circle"></div>
                                                            )}
                                                        </div>
                                                        <div className="step-label mt-2">
                                                            <small className={`${step.completed || step.current ? 'font-weight-bold' : 'text-muted'}`}>
                                                                {step.label}
                                                            </small>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Order Items Card */}
                            <div className="card border-0 shadow-sm mb-4">
                                <div className="card-header bg-white border-0">
                                    <h5 className="mb-0">
                                        <FaShoppingBag className="mr-2" />
                                        Chi tiết sản phẩm ({order.orderItems?.length || 0} sản phẩm)
                                    </h5>
                                </div>
                                <div className="card-body">
                                    <div className="table-responsive">
                                        <table className="table">
                                            <thead className="bg-light">
                                                <tr>
                                                    <th scope="col" width="80">Hình ảnh</th>
                                                    <th scope="col">Sản phẩm</th>
                                                    <th scope="col" width="100">Đơn giá</th>
                                                    <th scope="col" width="100">Số lượng</th>
                                                    <th scope="col" width="120">Thành tiền</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {order.orderItems?.map((item, index) => {
                                                    const product = item.product || {};
                                                    const itemPrice = item.orderedProductPrice || product.price || 0;
                                                    const itemTotal = itemPrice * (item.quantity || 1);
                                                    const discount = item.discount || product.discount || 0;

                                                    return (
                                                        <tr key={index}>
                                                            <td>
                                                                <Link to={`/product/${product.productId}`}>
                                                                    <img
                                                                        src={product.image ?
                                                                            `http://localhost:8080/api/public/products/image/${product.image}` :
                                                                            require("../../assets/images/items/1.jpg")
                                                                        }
                                                                        className="img-fluid rounded"
                                                                        alt={product.productName}
                                                                        style={{
                                                                            width: '60px',
                                                                            height: '60px',
                                                                            objectFit: 'cover'
                                                                        }}
                                                                        onError={(e) => {
                                                                            e.target.src = require("../../assets/images/items/1.jpg");
                                                                        }}
                                                                    />
                                                                </Link>
                                                            </td>
                                                            <td>
                                                                <h6 className="mb-1">
                                                                    <Link to={`/product/${product.productId}`} className="text-dark">
                                                                        {product.productName}
                                                                    </Link>
                                                                </h6>
                                                                <small className="text-muted d-block">
                                                                    Mã: {product.productId}
                                                                </small>
                                                                {discount > 0 && (
                                                                    <small className="text-success">
                                                                        <FaTag className="mr-1" size={12} />
                                                                        Giảm {discount}%
                                                                    </small>
                                                                )}
                                                            </td>
                                                            <td>
                                                                <div className="font-weight-bold">
                                                                    {formatPrice(itemPrice)}
                                                                </div>
                                                                {discount > 0 && product.price && (
                                                                    <small className="text-muted">
                                                                        <del>{formatPrice(product.price)}</del>
                                                                    </small>
                                                                )}
                                                            </td>
                                                            <td>
                                                                <div className="font-weight-bold">
                                                                    {item.quantity || 1}
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <div className="font-weight-bold text-primary">
                                                                    {formatPrice(itemTotal)}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>

                            {/* Customer Info Card */}
                            <div className="card border-0 shadow-sm">
                                <div className="card-header bg-white border-0">
                                    <h5 className="mb-0">
                                        <FaUser className="mr-2" />
                                        Thông tin khách hàng
                                    </h5>
                                </div>
                                <div className="card-body">
                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <div className="d-flex align-items-center mb-2">
                                                <FaUser className="text-primary mr-2" />
                                                <div>
                                                    <small className="text-muted d-block">Họ tên</small>
                                                    <strong>{customerName}</strong>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <div className="d-flex align-items-center mb-2">
                                                <FaIdCard className="text-primary mr-2" />
                                                <div>
                                                    <small className="text-muted d-block">Mã khách hàng</small>
                                                    <strong>{customerId}</strong>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <div className="d-flex align-items-center mb-2">
                                                <FaPhone className="text-primary mr-2" />
                                                <div>
                                                    <small className="text-muted d-block">Số điện thoại</small>
                                                    <strong>{customerPhone}</strong>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <div className="d-flex align-items-center mb-2">
                                                <FaEnvelope className="text-primary mr-2" />
                                                <div>
                                                    <small className="text-muted d-block">Email</small>
                                                    <strong>{customerEmail}</strong>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-12 mb-3">
                                            <div className="d-flex align-items-start mb-2">
                                                <FaHome className="text-primary mr-2 mt-1" />
                                                <div>
                                                    <small className="text-muted d-block">Địa chỉ giao hàng</small>
                                                    <strong>{customerAddress}</strong>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <div className="d-flex align-items-center mb-2">
                                                <FaCalendarAlt className="text-primary mr-2" />
                                                <div>
                                                    <small className="text-muted d-block">Ngày đặt hàng</small>
                                                    <strong>{formatDate(order.orderDate)}</strong>
                                                </div>
                                            </div>
                                        </div>
                                        {order.deliveryDate && (
                                            <div className="col-md-6 mb-3">
                                                <div className="d-flex align-items-center mb-2">
                                                    <FaTruck className="text-primary mr-2" />
                                                    <div>
                                                        <small className="text-muted d-block">Ngày giao hàng</small>
                                                        <strong>{formatDate(order.deliveryDate)}</strong>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Sidebar - Order Summary */}
                        <div className="col-lg-4">
                            {/* Order Summary Card */}
                            <div className="card border-primary shadow-sm mb-4">
                                <div className="card-header bg-primary text-white">
                                    <h5 className="mb-0">
                                        <FaFileInvoiceDollar className="mr-2" />
                                        Tóm tắt đơn hàng
                                    </h5>
                                </div>
                                <div className="card-body">
                                    <div className="order-summary">
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">Tổng tiền hàng:</span>
                                            <span className="font-weight-bold">
                                                {formatPrice(order.totalAmount)}
                                            </span>
                                        </div>

                                        {/* Discount if any */}
                                        {order.orderItems?.some(item => item.discount > 0) && (
                                            <div className="d-flex justify-content-between mb-2 text-success">
                                                <span>Giảm giá:</span>
                                                <span>-{formatPrice(
                                                    order.orderItems.reduce((total, item) => {
                                                        const originalPrice = item.product?.price || 0;
                                                        const discount = item.discount || 0;
                                                        return total + (originalPrice * discount / 100 * (item.quantity || 1));
                                                    }, 0)
                                                )}</span>
                                            </div>
                                        )}

                                        <div className="d-flex justify-content-between mb-2">
                                            <span>Phí vận chuyển:</span>
                                            <span className="text-success font-weight-bold">MIỄN PHÍ</span>
                                        </div>

                                        {order.tax && order.tax > 0 && (
                                            <div className="d-flex justify-content-between mb-2">
                                                <span>Thuế (VAT):</span>
                                                <span>{formatPrice(order.tax)}</span>
                                            </div>
                                        )}

                                        <hr />

                                        <div className="d-flex justify-content-between mb-3">
                                            <h5 className="mb-0">Tổng thanh toán:</h5>
                                            <h4 className="mb-0 text-primary font-weight-bold">
                                                {formatPrice(order.totalAmount)}
                                            </h4>
                                        </div>

                                        {/* Payment Method */}
                                        {order.payment && (
                                            <div className="mt-4">
                                                <h6 className="mb-2">
                                                    <FaCreditCard className="mr-2" />
                                                    Phương thức thanh toán
                                                </h6>
                                                <div className="d-flex align-items-center">
                                                    <div className={`payment-method-badge ${order.payment.paymentMethod?.toLowerCase()}`}>
                                                        {order.payment.paymentMethod === 'cod' ? 'COD' :
                                                            order.payment.paymentMethod === 'credit_card' ? 'Thẻ' :
                                                                order.payment.paymentMethod === 'bank_transfer' ? 'Chuyển khoản' :
                                                                    order.payment.paymentMethod}
                                                    </div>
                                                    <span className="ml-2">
                                                        {order.payment.paymentMethod === 'cod' ? 'Thanh toán khi nhận hàng' :
                                                            order.payment.paymentMethod === 'credit_card' ? 'Thẻ tín dụng/ghi nợ' :
                                                                order.payment.paymentMethod === 'bank_transfer' ? 'Chuyển khoản ngân hàng' :
                                                                    order.payment.paymentMethod}
                                                    </span>
                                                </div>
                                                {order.payment.status && (
                                                    <div className="mt-2">
                                                        <small className="text-muted">Trạng thái thanh toán:</small>
                                                        <div className={`badge badge-${order.payment.status === 'completed' ? 'success' : 'warning'} ml-2`}>
                                                            {order.payment.status === 'completed' ? 'Đã thanh toán' : 'Chờ thanh toán'}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons Card */}
                            <div className="card border-0 shadow-sm mb-4">
                                <div className="card-body">
                                    <h6 className="mb-3">Thao tác đơn hàng</h6>
                                    <div className="d-grid gap-2">
                                        <button
                                            className="btn btn-primary"
                                            style={{ margin: '10px 10px' }}
                                            onClick={onPrintInvoice}
                                        >
                                            <FaPrint className="mr-2" />
                                            In hóa đơn
                                        </button>

                                        {canCancel && (
                                            <button
                                                className="btn btn-outline-danger ml-5"
                                                onClick={onCancelOrder}
                                            >
                                                <FaTimesCircle className="mr-2" />
                                                Hủy đơn hàng
                                            </button>
                                        )}

                                        <button
                                            className="btn btn-outline-primary"
                                            style={{ margin: '10px 10px' }}
                                            onClick={onReorder}
                                        >
                                            <FaRedo className="mr-2" />
                                            Đặt lại đơn hàng
                                        </button>

                                        <Link
                                            to="/contact"
                                            className="btn btn-outline-secondary"
                                        >
                                            <FaHeadset className="mr-2" />
                                            Liên hệ hỗ trợ
                                        </Link>
                                    </div>
                                </div>
                            </div>

                            {/* Order Info Card - GIAO DIỆN ĐẸP */}
                            <div className="card border-0 shadow-sm mb-4">
                                <div className="card-body">
                                    <h6 className="mb-3">
                                        <FaIdCard className="mr-2" />
                                        Thông tin đơn hàng
                                    </h6>
                                    <div className="order-info">
                                        <div className="mb-2">
                                            <small className="text-muted d-block">Mã đơn hàng:</small>
                                            <strong>#{order.orderId}</strong>
                                        </div>
                                        <div className="mb-2">
                                            <small className="text-muted d-block">Mã giao dịch:</small>
                                            <strong>{order.transactionId || 'N/A'}</strong>
                                        </div>
                                        <div className="mb-2">
                                            <small className="text-muted d-block">Mã vận đơn:</small>
                                            <strong>{order.trackingNumber || 'Chưa có'}</strong>
                                        </div>
                                        <div>
                                            <small className="text-muted d-block">Ghi chú:</small>
                                            <strong>{order.note || 'Không có ghi chú'}</strong>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Support Info Card - GIAO DIỆN ĐẸP */}
                            <div className="card border-0 shadow-sm">
                                <div className="card-body">
                                    <h6 className="mb-3">
                                        <FaHeadset className="mr-2" />
                                        Hỗ trợ khách hàng
                                    </h6>
                                    <div className="support-info">
                                        <div className="mb-2">
                                            <small className="text-muted d-block">Hotline:</small>
                                            <strong className="text-primary">1900 1234</strong>
                                        </div>
                                        <div className="mb-2">
                                            <small className="text-muted d-block">Email:</small>
                                            <strong>support@example.com</strong>
                                        </div>
                                        <div>
                                            <small className="text-muted d-block">Thời gian:</small>
                                            <strong>8:00 - 22:00 (T2 - CN)</strong>
                                        </div>
                                    </div>
                                    <div className="alert alert-success small mt-3">
                                        <FaShieldAlt className="mr-2" />
                                        Đảm bảo hoàn tiền 100% nếu không hài lòng
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            {/* ========================= SECTION CONTENT END// ========================= */}

            {/* Thêm CSS cho progress steps và các style khác - GIAO DIỆN ĐẸP */}
            <style jsx>{`
                .icon-circle {
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .order-progress {
                    position: relative;
                    padding: 20px 0;
                }
                
                .progress-steps::before {
                    content: '';
                    position: absolute;
                    top: 15px;
                    left: 0;
                    right: 0;
                    height: 2px;
                    background-color: #e9ecef;
                    z-index: 1;
                }
                
                .step {
                    position: relative;
                    z-index: 2;
                    flex: 1;
                }
                
                .step-icon {
                    width: 30px;
                    height: 30px;
                    margin: 0 auto;
                    border-radius: 50%;
                    background-color: #fff;
                    border: 2px solid #e9ecef;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .step-icon.completed {
                    border-color: #28a745;
                    background-color: #28a745;
                    color: white;
                }
                
                .step-icon.current {
                    border-color: #007bff;
                    background-color: #007bff;
                    color: white;
                }
                
                .empty-circle {
                    width: 10px;
                    height: 10px;
                    border-radius: 50%;
                    background-color: #6c757d;
                }
                
                .payment-method-badge {
                    padding: 4px 8px;
                    border-radius: 4px;
                    font-size: 12px;
                    font-weight: bold;
                }
                
                .payment-method-badge.cod {
                    background-color: #ffc107;
                    color: #856404;
                }
                
                .payment-method-badge.credit_card,
                .payment-method-badge.card {
                    background-color: #17a2b8;
                    color: white;
                }
                
                .payment-method-badge.bank_transfer {
                    background-color: #28a745;
                    color: white;
                }
                
                .bg-primary { background-color: #007bff !important; }
                .bg-success { background-color: #28a745 !important; }
                .bg-danger { background-color: #dc3545 !important; }
                .bg-warning { background-color: #ffc107 !important; }
                .bg-info { background-color: #17a2b8 !important; }
                .bg-secondary { background-color: #6c757d !important; }
                
                .badge-primary { background-color: #007bff !important; }
                .badge-success { background-color: #28a745 !important; }
                .badge-danger { background-color: #dc3545 !important; }
                .badge-warning { background-color: #ffc107 !important; }
                .badge-info { background-color: #17a2b8 !important; }
                
                /* Cải thiện giao diện */
                .card {
                    border-radius: 10px;
                    transition: all 0.3s ease;
                }
                
                .card:hover {
                    box-shadow: 0 5px 15px rgba(0,0,0,0.1);
                }
                
                .card-header {
                    border-radius: 10px 10px 0 0 !important;
                    padding: 1rem 1.25rem;
                }
                
                .table th {
                    font-weight: 600;
                    color: #495057;
                }
                
                .btn {
                    border-radius: 5px;
                    padding: 0.5rem 1rem;
                    transition: all 0.3s ease;
                }
                
                .btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 8px rgba(0,0,0,0.1);
                }
            `}</style>
        </>
    );
};

export default OrderDetailView;