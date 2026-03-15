// src/page/cart/CartView.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    FaShoppingCart, FaTrash, FaPlus, FaMinus,
    FaArrowLeft, FaCreditCard, FaTruck,
    FaTag, FaShieldAlt, FaGift,
    FaExclamationTriangle, FaSpinner, FaCheck, FaTimes
} from 'react-icons/fa';

const CartView = ({
    // Data
    cartItems = [],
    cartCount = 0,
    loading = false,

    // State
    couponCode = '',
    couponApplied = false,
    couponDiscount = 0,
    wheelPrize = null,
    freeShipping = false, // THÊM DÒNG NÀY

    // Functions
    formatPrice = (price) => price,
    calculateItemPrice = (item) => item.price,
    calculateItemDiscountPercentage = (item) => 0,
    updateQuantity = () => Promise.resolve({ success: true }),
    removeFromCart = () => Promise.resolve(),
    clearCart = () => Promise.resolve(),
    calculateTotal = () => 0,
    calculateDiscountTotal = () => 0,
    calculateFinalTotal = () => 0,

    // Event handlers
    setCouponCode = () => { },
    handleApplyCoupon = () => { },
    handleRemoveCoupon = () => { },

    // Calculated values
    originalTotal = 0,
    discountTotal = 0,
    finalTotal = 0
}) => {
    const [updatingItems, setUpdatingItems] = useState({});
    const [removingItems, setRemovingItems] = useState({});
    const [errorMessages, setErrorMessages] = useState({});
    const [showWheelNotification, setShowWheelNotification] = useState(false);

    // Hiển thị thông báo prize từ wheel
    useEffect(() => {
        if (wheelPrize && !couponApplied) {
            setShowWheelNotification(true);
            // Tự động ẩn sau 5 giây
            const timer = setTimeout(() => {
                setShowWheelNotification(false);
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [wheelPrize, couponApplied]);

    // Hàm xử lý tăng số lượng
    const handleIncreaseQuantity = async (item) => {
        const productId = item.productId;
        setUpdatingItems(prev => ({ ...prev, [productId]: true }));
        setErrorMessages(prev => ({ ...prev, [productId]: '' }));

        try {
            const newQuantity = item.quantity + 1;
            const result = await updateQuantity(productId, newQuantity);

            if (!result.success) {
                setErrorMessages(prev => ({ ...prev, [productId]: result.message }));
            }
        } catch (error) {
            console.error('Error increasing quantity:', error);
            setErrorMessages(prev => ({ ...prev, [productId]: 'Có lỗi xảy ra' }));
        } finally {
            setUpdatingItems(prev => ({ ...prev, [productId]: false }));
        }
    };

    // Hàm xử lý giảm số lượng
    const handleDecreaseQuantity = async (item) => {
        const productId = item.productId;

        if (item.quantity <= 1) {
            // Nếu số lượng = 1, hỏi xác nhận xóa
            if (window.confirm(`Bạn có muốn xóa "${item.productName}" khỏi giỏ hàng?`)) {
                setRemovingItems(prev => ({ ...prev, [productId]: true }));
                try {
                    await removeFromCart(productId);
                } catch (error) {
                    console.error('Error removing item:', error);
                } finally {
                    setRemovingItems(prev => ({ ...prev, [productId]: false }));
                }
            }
            return;
        }

        setUpdatingItems(prev => ({ ...prev, [productId]: true }));
        setErrorMessages(prev => ({ ...prev, [productId]: '' }));

        try {
            const newQuantity = item.quantity - 1;
            const result = await updateQuantity(productId, newQuantity);

            if (!result.success) {
                setErrorMessages(prev => ({ ...prev, [productId]: result.message }));
            }
        } catch (error) {
            console.error('Error decreasing quantity:', error);
            setErrorMessages(prev => ({ ...prev, [productId]: 'Có lỗi xảy ra' }));
        } finally {
            setUpdatingItems(prev => ({ ...prev, [productId]: false }));
        }
    };

    // Hàm xử lý thay đổi số lượng từ input
    const handleQuantityChange = async (item, value) => {
        const productId = item.productId;
        const newQuantity = parseInt(value);

        if (isNaN(newQuantity) || newQuantity < 1) {
            return;
        }

        setUpdatingItems(prev => ({ ...prev, [productId]: true }));
        setErrorMessages(prev => ({ ...prev, [productId]: '' }));

        try {
            const result = await updateQuantity(productId, newQuantity);

            if (!result.success) {
                setErrorMessages(prev => ({ ...prev, [productId]: result.message }));
            }
        } catch (error) {
            console.error('Error updating quantity:', error);
            setErrorMessages(prev => ({ ...prev, [productId]: 'Có lỗi xảy ra' }));
        } finally {
            setUpdatingItems(prev => ({ ...prev, [productId]: false }));
        }
    };

    // Hàm xóa sản phẩm
    const handleRemoveItem = async (item) => {
        const productId = item.productId;

        if (window.confirm(`Bạn có chắc muốn xóa "${item.productName}" khỏi giỏ hàng?`)) {
            setRemovingItems(prev => ({ ...prev, [productId]: true }));
            try {
                await removeFromCart(productId);
            } catch (error) {
                console.error('Error removing item:', error);
            } finally {
                setRemovingItems(prev => ({ ...prev, [productId]: false }));
            }
        }
    };

    // Hàm xóa tất cả
    const handleClearAll = async () => {
        if (window.confirm('Bạn có chắc muốn xóa tất cả sản phẩm trong giỏ hàng?')) {
            try {
                await clearCart();
            } catch (error) {
                console.error('Error clearing cart:', error);
                alert('Có lỗi xảy ra khi xóa giỏ hàng');
            }
        }
    };

    // Xử lý áp dụng coupon từ wheel
    const handleApplyWheelCoupon = () => {
        if (wheelPrize && wheelPrize.type === 'coupon') {
            setCouponCode(wheelPrize.value);
            handleApplyCoupon();
            setShowWheelNotification(false);
        }
    };

    // Render loading
    if (loading && cartItems.length === 0) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }} role="status">
                    <span className="sr-only">Loading...</span>
                </div>
                <p className="mt-3">Đang tải giỏ hàng...</p>
            </div>
        );
    }

    return (
        <>
            {/* ========================= SECTION PAGETOP ========================= */}
            <section className="section-pagetop bg-gray">
                <div className="container">
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <h2 className="title-page mb-2">Giỏ hàng của bạn</h2>
                            <nav aria-label="breadcrumb" className="mt-3">
                                <ol className="breadcrumb bg-transparent p-0">
                                    <li className="breadcrumb-item">
                                        <Link to="/" className="text-decoration-none">Trang chủ</Link>
                                    </li>
                                    <li className="breadcrumb-item">
                                        <Link to="/product" className="text-decoration-none">Sản phẩm</Link>
                                    </li>
                                    <li className="breadcrumb-item active" aria-current="page">Giỏ hàng</li>
                                </ol>
                            </nav>
                        </div>
                        <div className="text-right">
                            <span className="badge badge-primary badge-pill p-2" style={{ fontSize: '1.2rem' }}>
                                <FaShoppingCart className="mr-2" />
                                {cartCount} sản phẩm
                            </span>
                        </div>
                    </div>
                </div>
            </section>
            {/* ========================= SECTION PAGETOP END// ========================= */}

            {/* ========================= SECTION CONTENT ========================= */}
            <section className="section-content padding-y">
                <div className="container">
                    <div className="row">
                        <main className="col-md-12">
                            {cartItems.length === 0 ? (
                                <div className="text-center py-5 my-5">
                                    <div className="mb-4">
                                        <FaShoppingCart size={80} className="text-muted" />
                                    </div>
                                    <h3 className="text-muted mb-3">Giỏ hàng trống</h3>
                                    <p className="text-muted mb-4">
                                        Bạn chưa có sản phẩm nào trong giỏ hàng. Hãy thêm sản phẩm để tiếp tục mua sắm!
                                    </p>
                                    <div className="d-flex justify-content-center gap-3">
                                        <Link to="/product" className="btn btn-primary btn-lg">
                                            <FaArrowLeft className="mr-2" />
                                            Tiếp tục mua sắm
                                        </Link>
                                        <Link to="/daily-deals" className="btn btn-outline-primary btn-lg ml-2">
                                            <i className="fas fa-bolt mr-2"></i>
                                            Deal hot
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    {/* Cart Items Table */}
                                    <div className="card border-0 shadow-sm mb-4">
                                        <div className="card-header bg-white border-0">
                                            <h5 className="mb-0">
                                                <i className="fas fa-shopping-cart mr-2"></i>
                                                Chi tiết giỏ hàng
                                            </h5>
                                        </div>
                                        <div className="card-body">
                                            <div className="table-responsive">
                                                <table className="table table-borderless">
                                                    <thead className="bg-light">
                                                        <tr>
                                                            <th scope="col" width="100">Hình ảnh</th>
                                                            <th scope="col">Sản phẩm</th>
                                                            <th scope="col" width="150">Đơn giá</th>
                                                            <th scope="col" width="180">Số lượng</th>
                                                            <th scope="col" width="150">Thành tiền</th>
                                                            <th scope="col" width="80"></th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {cartItems.map((item) => {
                                                            const itemPrice = calculateItemPrice(item);
                                                            const itemTotal = itemPrice * item.quantity;
                                                            const discountAmount = (item.discount || 0) * item.quantity;
                                                            const discountPercentage = calculateItemDiscountPercentage(item);
                                                            const isUpdating = updatingItems[item.productId];
                                                            const isRemoving = removingItems[item.productId];
                                                            const errorMessage = errorMessages[item.productId];

                                                            return (
                                                                <tr key={item.productId} className="border-bottom">
                                                                    <td>
                                                                        <Link to={`/product/${item.productId}`}>
                                                                            <img
                                                                                src={item.image ?
                                                                                    `http://localhost:8080/api/public/products/image/${item.image}` :
                                                                                    require("../../assets/images/items/1.jpg")
                                                                                }
                                                                                className="img-fluid rounded shadow-sm"
                                                                                alt={item.productName}
                                                                                style={{
                                                                                    width: '80px',
                                                                                    height: '80px',
                                                                                    objectFit: 'cover'
                                                                                }}
                                                                            />
                                                                        </Link>
                                                                    </td>
                                                                    <td>
                                                                        <h6 className="mb-1">
                                                                            <Link to={`/product/${item.productId}`} className="text-dark text-decoration-none">
                                                                                {item.productName}
                                                                            </Link>
                                                                        </h6>
                                                                        <div className="text-muted small">
                                                                            <span className="mr-3">
                                                                                <i className="fas fa-hashtag mr-1"></i>
                                                                                Mã: {item.productId}
                                                                            </span>
                                                                            {item.product?.quantity > 0 ? (
                                                                                <span className="text-success">
                                                                                    <FaCheck className="mr-1" size={12} />
                                                                                    Còn {item.product.quantity} sản phẩm
                                                                                </span>
                                                                            ) : (
                                                                                <span className="text-danger">
                                                                                    <FaTimes className="mr-1" size={12} />
                                                                                    Hết hàng
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                        {discountAmount > 0 && (
                                                                            <div className="text-success small mt-1">
                                                                                <FaTag className="mr-1" size={12} />
                                                                                Tiết kiệm: {formatPrice(discountAmount)}
                                                                            </div>
                                                                        )}

                                                                        {/* Error message */}
                                                                        {errorMessage && (
                                                                            <div className="alert alert-danger alert-dismissible fade show py-1 px-2 mt-2" role="alert">
                                                                                <FaExclamationTriangle className="mr-1" size={12} />
                                                                                <small>{errorMessage}</small>
                                                                                <button
                                                                                    type="button"
                                                                                    className="close p-0 ml-2"
                                                                                    onClick={() => setErrorMessages(prev => ({ ...prev, [item.productId]: '' }))}
                                                                                >
                                                                                    <span aria-hidden="true">&times;</span>
                                                                                </button>
                                                                            </div>
                                                                        )}
                                                                    </td>
                                                                    <td>
                                                                        {item.discount > 0 ? (
                                                                            <>
                                                                                <div className="text-danger font-weight-bold">
                                                                                    {formatPrice(itemPrice)}
                                                                                </div>
                                                                                <div className="text-muted small">
                                                                                    <del>{formatPrice(item.price)}</del>
                                                                                </div>
                                                                                <small className="badge badge-danger">
                                                                                    -{discountPercentage}%
                                                                                </small>
                                                                            </>
                                                                        ) : (
                                                                            <div className="text-primary font-weight-bold">
                                                                                {formatPrice(item.price)}
                                                                            </div>
                                                                        )}
                                                                    </td>
                                                                    <td>
                                                                        <div className="quantity-controls">
                                                                            <div className="input-group input-group-sm" style={{ width: '140px' }}>
                                                                                <div className="input-group-prepend">
                                                                                    <button
                                                                                        className="btn btn-outline-secondary"
                                                                                        type="button"
                                                                                        onClick={() => handleDecreaseQuantity(item)}
                                                                                        disabled={isUpdating || isRemoving || item.quantity <= 1}
                                                                                        title="Giảm số lượng"
                                                                                    >
                                                                                        {isUpdating ? (
                                                                                            <FaSpinner className="fa-spin" />
                                                                                        ) : (
                                                                                            <FaMinus />
                                                                                        )}
                                                                                    </button>
                                                                                </div>

                                                                                <input
                                                                                    type="number"
                                                                                    className="form-control text-center"
                                                                                    value={item.quantity}
                                                                                    min="1"
                                                                                    max={item.product?.quantity || 999}
                                                                                    onChange={(e) => handleQuantityChange(item, e.target.value)}
                                                                                    disabled={isUpdating || isRemoving}
                                                                                    style={{
                                                                                        fontWeight: 'bold',
                                                                                        fontSize: '0.9rem'
                                                                                    }}
                                                                                />

                                                                                <div className="input-group-append">
                                                                                    <button
                                                                                        className="btn btn-outline-secondary"
                                                                                        type="button"
                                                                                        onClick={() => handleIncreaseQuantity(item)}
                                                                                        disabled={
                                                                                            isUpdating ||
                                                                                            isRemoving ||
                                                                                            (item.product?.quantity && item.quantity >= item.product.quantity)
                                                                                        }
                                                                                        title="Tăng số lượng"
                                                                                    >
                                                                                        {isUpdating ? (
                                                                                            <FaSpinner className="fa-spin" />
                                                                                        ) : (
                                                                                            <FaPlus />
                                                                                        )}
                                                                                    </button>
                                                                                </div>
                                                                            </div>

                                                                            {/* Stock info */}
                                                                            {item.product?.quantity !== undefined && (
                                                                                <small className="d-block mt-1 text-center">
                                                                                    {item.quantity >= item.product.quantity ? (
                                                                                        <span className="text-danger">
                                                                                            <FaExclamationTriangle className="mr-1" size={12} />
                                                                                            Đã đạt giới hạn ({item.product.quantity} còn lại)
                                                                                        </span>
                                                                                    ) : (
                                                                                        <span className="text-success">
                                                                                            Còn {item.product.quantity - item.quantity} sản phẩm
                                                                                        </span>
                                                                                    )}
                                                                                </small>
                                                                            )}
                                                                        </div>
                                                                    </td>
                                                                    <td>
                                                                        <div className="font-weight-bold text-primary" style={{ fontSize: '1.1rem' }}>
                                                                            {formatPrice(itemTotal)}
                                                                        </div>
                                                                        <small className="text-muted d-block">
                                                                            {item.quantity} × {formatPrice(itemPrice)}
                                                                        </small>
                                                                    </td>
                                                                    <td className="text-center">
                                                                        <button
                                                                            className="btn btn-outline-danger btn-sm rounded-circle"
                                                                            onClick={() => handleRemoveItem(item)}
                                                                            disabled={isRemoving || isUpdating}
                                                                            title="Xóa sản phẩm"
                                                                            style={{ width: '36px', height: '36px' }}
                                                                        >
                                                                            {isRemoving ? (
                                                                                <FaSpinner className="fa-spin" />
                                                                            ) : (
                                                                                <FaTrash />
                                                                            )}
                                                                        </button>
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                        <div className="card-footer bg-white border-top">
                                            <div className="d-flex justify-content-between align-items-center">
                                                <span className="text-muted">
                                                    Tổng cộng <strong>{cartItems.length}</strong> sản phẩm
                                                </span>
                                                <span className="text-primary font-weight-bold" style={{ fontSize: '1.2rem' }}>
                                                    Tạm tính: {formatPrice(calculateTotal())}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="d-flex justify-content-between mb-4">
                                        <Link to="/product" className="btn btn-outline-primary btn-lg">
                                            <FaArrowLeft className="mr-2" />
                                            Tiếp tục mua sắm
                                        </Link>
                                        <button
                                            className="btn btn-outline-danger btn-lg"
                                            onClick={handleClearAll}
                                            disabled={cartItems.length === 0}
                                        >
                                            <FaTrash className="mr-2" />
                                            Xóa tất cả
                                        </button>
                                    </div>

                                    {/* Order Summary and Shipping Info */}
                                    <div className="row">
                                        {/* Shipping Info */}
                                        <div className="col-md-8">
                                            <div className="card border-0 shadow-sm">
                                                <div className="card-header bg-white border-0">
                                                    <h5 className="mb-0">
                                                        <FaTruck className="mr-2 text-primary" />
                                                        Mã giảm giá & Ghi chú
                                                    </h5>
                                                </div>
                                                <div className="card-body">
                                                    <div className="mb-4">
                                                        <label className="form-label font-weight-bold">Mã giảm giá</label>

                                                        {/* Thông báo prize từ wheel */}
                                                        {showWheelNotification && wheelPrize && !couponApplied && (
                                                            <div className="alert alert-info d-flex align-items-center justify-content-between mb-3">
                                                                <div>
                                                                    <i className="fas fa-gift mr-2"></i>
                                                                    <strong>Bạn nhận được từ vòng quay:</strong>
                                                                    {wheelPrize.type === 'coupon' ? wheelPrize.value : wheelPrize.label}
                                                                </div>
                                                                <div>
                                                                    {wheelPrize.type === 'coupon' && (
                                                                        <button
                                                                            className="btn btn-sm btn-success mr-2"
                                                                            onClick={handleApplyWheelCoupon}
                                                                        >
                                                                            Áp dụng ngay
                                                                        </button>
                                                                    )}
                                                                    <button
                                                                        className="btn btn-sm btn-outline-secondary"
                                                                        onClick={() => setShowWheelNotification(false)}
                                                                    >
                                                                        <i className="fas fa-times"></i>
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        )}

                                                        <div className="input-group">
                                                            <input
                                                                type="text"
                                                                className="form-control"
                                                                placeholder="Nhập mã giảm giá"
                                                                value={couponCode}
                                                                onChange={(e) => setCouponCode(e.target.value)}
                                                                disabled={couponApplied}
                                                            />
                                                            <div className="input-group-append">
                                                                {couponApplied ? (
                                                                    <button
                                                                        className="btn btn-danger"
                                                                        onClick={handleRemoveCoupon}
                                                                    >
                                                                        Xóa mã
                                                                    </button>
                                                                ) : (
                                                                    <button
                                                                        className="btn btn-primary"
                                                                        onClick={handleApplyCoupon}
                                                                    >
                                                                        Áp dụng
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                        {couponApplied && (
                                                            <div className="alert alert-success mt-2 mb-0">
                                                                <FaCheck className="mr-2" />
                                                                Mã giảm giá đã được áp dụng thành công!
                                                            </div>
                                                        )}
                                                        <small className="text-muted d-block mt-2">
                                                            <i className="fas fa-info-circle mr-1"></i>
                                                            Bấm nút "Quay may mắn" ở góc phải để nhận mã giảm giá miễn phí!
                                                        </small>
                                                    </div>

                                                    <div>
                                                        <label className="form-label font-weight-bold">Ghi chú đơn hàng</label>
                                                        <textarea
                                                            className="form-control"
                                                            rows="3"
                                                            placeholder="Ghi chú cho người bán (tùy chọn)"
                                                        ></textarea>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Order Summary */}
                                        <div className="col-md-4">
                                            <div className="card border-0 shadow-sm sticky-top" style={{ top: '20px' }}>
                                                <div className="card-header bg-primary text-white">
                                                    <h5 className="mb-0">
                                                        <FaCreditCard className="mr-2" />
                                                        Tóm tắt đơn hàng
                                                    </h5>
                                                </div>
                                                <div className="card-body">
                                                    <ul className="list-group list-group-flush">
                                                        <li className="list-group-item d-flex justify-content-between align-items-center px-0 py-3">
                                                            <div>
                                                                <span className="font-weight-bold">Tổng tiền hàng</span>
                                                                <small className="d-block text-muted">({cartCount} sản phẩm)</small>
                                                            </div>
                                                            <span className="font-weight-bold">{formatPrice(originalTotal)}</span>
                                                        </li>

                                                        <li className="list-group-item d-flex justify-content-between align-items-center px-0 py-3">
                                                            <div>
                                                                <span className="text-success font-weight-bold">
                                                                    <FaGift className="mr-1" />
                                                                    Giảm giá sản phẩm
                                                                </span>
                                                            </div>
                                                            <span className="font-weight-bold text-success">-{formatPrice(discountTotal)}</span>
                                                        </li>

                                                        {couponApplied && couponDiscount > 0 && (
                                                            <li className="list-group-item d-flex justify-content-between align-items-center px-0 py-3">
                                                                <div>
                                                                    <span className="text-warning font-weight-bold">
                                                                        <FaTag className="mr-1" />
                                                                        Mã giảm giá {couponCode}
                                                                        {wheelPrize && wheelPrize.applied && (
                                                                            <small className="d-block text-info">
                                                                                <i className="fas fa-gift mr-1"></i>
                                                                                Từ vòng quay
                                                                            </small>
                                                                        )}
                                                                    </span>
                                                                </div>
                                                                <span className="font-weight-bold text-warning">-{formatPrice(couponDiscount)}</span>
                                                            </li>
                                                        )}

                                                        {freeShipping && (
                                                            <li className="list-group-item d-flex justify-content-between align-items-center px-0 py-3">
                                                                <div>
                                                                    <span className="text-info font-weight-bold">
                                                                        <i className="fas fa-shipping-fast mr-1"></i>
                                                                        Miễn phí vận chuyển
                                                                    </span>
                                                                    <small className="d-block text-muted">Áp dụng mã: FREESHIP</small>
                                                                </div>
                                                                <span className="text-success font-weight-bold">MIỄN PHÍ</span>
                                                            </li>
                                                        )}

                                                        {!freeShipping && (
                                                            <li className="list-group-item d-flex justify-content-between align-items-center px-0 py-3">
                                                                <div>
                                                                    <span className="font-weight-bold">Phí vận chuyển</span>
                                                                    <small className="d-block text-muted">
                                                                        {originalTotal >= 1000000 ?
                                                                            'Miễn phí (đơn trên 1 triệu)' :
                                                                            '30,000 VNĐ (toàn quốc)'}
                                                                    </small>
                                                                </div>
                                                                <span className={originalTotal >= 1000000 ? "text-success font-weight-bold" : "font-weight-bold"}>
                                                                    {originalTotal >= 1000000 ? 'MIỄN PHÍ' : '30,000 ₫'}
                                                                </span>
                                                            </li>
                                                        )}

                                                        <li className="list-group-item d-flex justify-content-between align-items-center px-0 py-3 border-top">
                                                            <h5 className="mb-0 font-weight-bold">Tổng thanh toán</h5>
                                                            <h4 className="mb-0 font-weight-bold text-primary">
                                                                {formatPrice(finalTotal)}
                                                            </h4>
                                                        </li>
                                                    </ul>

                                                    <div className="alert alert-success small mt-4 mb-3">
                                                        <FaShieldAlt className="mr-2" />
                                                        Thanh toán an toàn với SSL Encryption
                                                    </div>

                                                    <button
                                                        className="btn btn-success btn-lg btn-block mt-3"
                                                        onClick={() => window.location.href = '/checkout'}
                                                        disabled={cartItems.length === 0}
                                                        style={{
                                                            padding: '15px',
                                                            fontSize: '1.1rem',
                                                            fontWeight: 'bold'
                                                        }}
                                                    >
                                                        <FaCreditCard className="mr-2" />
                                                        TIẾN HÀNH THANH TOÁN
                                                    </button>

                                                    <div className="mt-4">
                                                        <p className="text-center text-muted small mb-2">Chấp nhận thanh toán</p>
                                                        <div className="d-flex justify-content-center">
                                                            <img src={require("../../assets/images/icons/pay-visa.png")} alt="Visa" className="mx-2" style={{ height: '30px' }} />
                                                            <img src={require("../../assets/images/icons/pay-mastercard.png")} alt="Mastercard" className="mx-2" style={{ height: '30px' }} />
                                                            <img src={require("../../assets/images/icons/pay-bank.png")} alt="PayBank" className="mx-2" style={{ height: '30px' }} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </main>
                    </div>
                </div>
            </section>
            {/* ========================= SECTION CONTENT END// ========================= */}
        </>
    );
};

export default CartView;