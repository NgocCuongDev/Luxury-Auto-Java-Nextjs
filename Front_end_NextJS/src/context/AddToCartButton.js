// src/context/AddToCartButton.js - FIXED
import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { FaShoppingCart, FaCheck, FaSpinner, FaCartPlus, FaExclamationTriangle } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

const AddToCartButton = ({ 
    product, 
    quantity = 1, 
    className = '', 
    size = 'md',
    showIcon = true,
    showText = true,
    showQuantity = true,
    showStockInfo = true,
    onSuccess = null,
    onError = null,
    variant = 'primary',
    style = {}
}) => {
    const { addToCart, isInCart, getItemQuantity, updateQuantity, loading: cartLoading } = useCart();
    const { isAuthenticated } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [currentQuantity, setCurrentQuantity] = useState(0);
    const [localError, setLocalError] = useState('');
    const [showQuantityControls, setShowQuantityControls] = useState(false);
    
    // Kiểm tra sản phẩm đã có trong giỏ chưa
    const alreadyInCart = product?.productId ? isInCart(product.productId) : false;
    
    // Cập nhật số lượng hiện tại khi cart thay đổi
    useEffect(() => {
        if (product?.productId) {
            const qty = getItemQuantity(product.productId);
            setCurrentQuantity(qty || 0);
        }
    }, [product, getItemQuantity, cartLoading]);

    // Tự động ẩn thông báo thành công sau 2 giây
    useEffect(() => {
        if (isSuccess) {
            const timer = setTimeout(() => {
                setIsSuccess(false);
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [isSuccess]);

    // Xử lý cập nhật số lượng
    const handleUpdateQuantity = async (newQuantity) => {
        if (!product?.productId) return;
        
        setIsLoading(true);
        setLocalError('');
        
        try {
            const result = await updateQuantity(product.productId, newQuantity);
            
            if (result.success) {
                setCurrentQuantity(newQuantity);
                setIsSuccess(true);
                if (onSuccess) onSuccess(result);
            } else {
                setLocalError(result.message);
                if (onError) onError(result.message);
            }
        } catch (error) {
            console.error('Error updating quantity:', error);
            setLocalError('Có lỗi xảy ra khi cập nhật số lượng');
            if (onError) onError('Có lỗi xảy ra khi cập nhật số lượng');
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddToCart = async () => {
        // Nếu chưa đăng nhập
        if (!isAuthenticated) {
            const errorMsg = 'Vui lòng đăng nhập để thêm vào giỏ hàng';
            setLocalError(errorMsg);
            if (onError) onError(errorMsg);
            
            // Lưu sản phẩm tạm thời để thêm sau khi login
            const tempCart = JSON.parse(localStorage.getItem('tempCart') || '[]');
            const existingTempItem = tempCart.find(item => item.productId === product.productId);
            
            if (existingTempItem) {
                existingTempItem.quantity += quantity;
            } else {
                tempCart.push({
                    productId: product.productId,
                    productName: product.productName,
                    price: product.price,
                    discount: product.discount,
                    specialPrice: product.specialPrice,
                    image: product.image,
                    quantity: quantity,
                    timestamp: Date.now()
                });
            }
            
            localStorage.setItem('tempCart', JSON.stringify(tempCart));
            localStorage.setItem('redirectAfterLogin', window.location.pathname);
            
            // Redirect đến login page
            setTimeout(() => {
                window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname);
            }, 1500);
            return;
        }
        
        // Kiểm tra sản phẩm hợp lệ
        if (!product || !product.productId || !product.productName) {
            const errorMsg = 'Thông tin sản phẩm không hợp lệ';
            setLocalError(errorMsg);
            if (onError) onError(errorMsg);
            return;
        }
        
        // Kiểm tra tồn kho
        if (product.quantity !== undefined && product.quantity <= 0) {
            const errorMsg = 'Sản phẩm đã hết hàng';
            setLocalError(errorMsg);
            if (onError) onError(errorMsg);
            return;
        }
        
        setIsLoading(true);
        setLocalError('');
        
        try {
            console.log('🛒 Adding to cart:', { 
                productId: product.productId, 
                productName: product.productName,
                quantity,
                alreadyInCart,
                currentQuantity,
                stock: product.quantity
            });
            
            // Gọi hàm addToCart từ context
            const result = await addToCart(product, quantity);
            
            console.log('Add to cart result:', result);
            
            if (result && result.success) {
                setIsSuccess(true);
                setCurrentQuantity(result.newQuantity || (currentQuantity + quantity));
                
                // Callback thành công
                if (onSuccess) onSuccess(result);
                
                // Hiển thị thông báo thành công
                if (result.action === 'update') {
                    setLocalError(''); // Clear any previous errors
                }
                
            } else {
                // Hiển thị thông báo lỗi
                const errorMsg = result?.message || 'Có lỗi xảy ra khi thêm vào giỏ hàng';
                setLocalError(errorMsg);
                if (onError) onError(errorMsg);
                
                // Nếu cần đăng nhập, redirect
                if (result?.action === 'login') {
                    setTimeout(() => {
                        window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname);
                    }, 1500);
                }
            }
        } catch (error) {
            console.error('❌ Error adding to cart:', error);
            
            const errorMessage = error.response?.data?.message || 
                                error.message || 
                                'Có lỗi xảy ra khi thêm vào giỏ hàng';
            
            setLocalError(errorMessage);
            if (onError) onError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    // Xác định trạng thái button
    const getButtonState = () => {
        if (!isAuthenticated) {
            return {
                text: 'ĐĂNG NHẬP ĐỂ MUA',
                icon: showIcon && <FaShoppingCart className="mr-2" />,
                variant: 'warning',
                disabled: false,
                showQuantity: false
            };
        }
        
        if (isLoading) {
            return {
                text: 'ĐANG XỬ LÝ...',
                icon: <FaSpinner className="mr-2 fa-spin" />,
                variant: 'warning',
                disabled: true,
                showQuantity: false
            };
        }
        
        if (isSuccess) {
            return {
                text: alreadyInCart ? `ĐÃ CẬP NHẬT!` : `ĐÃ THÊM!`,
                icon: <FaCheck className="mr-2" />,
                variant: 'success',
                disabled: false,
                showQuantity: true
            };
        }
        
        if (alreadyInCart) {
            return {
                text: showQuantityControls ? `CẬP NHẬT (${currentQuantity})` : 'THÊM VÀO GIỎ',
                icon: showIcon && <FaCartPlus className="mr-2" />,
                variant: 'success',
                disabled: false,
                showQuantity: true
            };
        }
        
        return {
            text: 'THÊM VÀO GIỎ',
            icon: showIcon && <FaShoppingCart className="mr-2" />,
            variant: variant,
            disabled: false,
            showQuantity: false
        };
    };

    const buttonState = getButtonState();
    const isDisabled = buttonState.disabled || isLoading;
    
    // Style cho các size
    const sizeClasses = {
        sm: 'btn-sm px-3 py-1',
        md: 'px-3 py-2',
        lg: 'btn-lg px-4 py-3'
    };

    const variantClasses = {
        primary: 'btn-primary',
        success: 'btn-success',
        warning: 'btn-warning',
        danger: 'btn-danger',
        info: 'btn-info'
    };

    return (
        <div className="add-to-cart-wrapper" style={style}>
            {/* Stock information */}
            {showStockInfo && product?.quantity !== undefined && (
                <div className="stock-info mb-2">
                    {product.quantity > 0 ? (
                        <small className="text-success">
                            <FaCheck className="mr-1" />
                            Còn {product.quantity} sản phẩm
                        </small>
                    ) : (
                        <small className="text-danger">
                            <FaExclamationTriangle className="mr-1" />
                            Hết hàng
                        </small>
                    )}
                </div>
            )}
            
            {/* Quantity controls - chỉ hiển thị khi đã có trong giỏ và muốn điều chỉnh */}
            {showQuantityControls && alreadyInCart && currentQuantity > 0 && (
                <div className="quantity-controls mb-3">
                    <div className="d-flex align-items-center">
                        <span className="mr-3 font-weight-bold">Số lượng hiện tại:</span>
                        <div className="btn-group" role="group">
                            <button
                                type="button"
                                className="btn btn-outline-secondary btn-sm"
                                onClick={() => handleUpdateQuantity(currentQuantity - 1)}
                                disabled={isLoading || currentQuantity <= 1}
                            >
                                -
                            </button>
                            <span className="btn btn-light btn-sm disabled" style={{ minWidth: '50px' }}>
                                {currentQuantity}
                            </span>
                            <button
                                type="button"
                                className="btn btn-outline-secondary btn-sm"
                                onClick={() => handleUpdateQuantity(currentQuantity + 1)}
                                disabled={isLoading || (product.quantity && currentQuantity >= product.quantity)}
                            >
                                +
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Main button */}
            <button
                className={`btn ${sizeClasses[size]} ${variantClasses[buttonState.variant]} ${className} ${isDisabled ? 'disabled' : ''}`}
                onClick={handleAddToCart}
                disabled={isDisabled}
                style={{ 
                    minWidth: showText ? '160px' : '50px',
                    transition: 'all 0.3s ease',
                    position: 'relative',
                    ...(isSuccess ? {
                        backgroundColor: '#28a745',
                        borderColor: '#28a745'
                    } : {})
                }}
                title={
                    !isAuthenticated ? 'Vui lòng đăng nhập' :
                    alreadyInCart ? `Đã có ${currentQuantity} sản phẩm trong giỏ` :
                    'Thêm vào giỏ hàng'
                }
            >
                {buttonState.icon}
                {showText && <span>{buttonState.text}</span>}
                {buttonState.showQuantity && currentQuantity > 0 && (
                    <span className="ml-2 badge badge-light">
                        {currentQuantity}
                    </span>
                )}
            </button>
            
            {/* Feedback messages */}
            <div className="feedback-messages mt-2">
                {/* Error message */}
                {localError && (
                    <div className="alert alert-danger alert-dismissible fade show py-2" role="alert">
                        <FaExclamationTriangle className="mr-2" />
                        <small>{localError}</small>
                        <button type="button" className="close p-1" onClick={() => setLocalError('')}>
                            <span aria-hidden="true">&times;</span>
                        </button>
                    </div>
                )}
                
                {/* Success message */}
                {isSuccess && !localError && (
                    <div className="alert alert-success alert-dismissible fade show py-2" role="alert">
                        <FaCheck className="mr-2" />
                        <small>
                            {alreadyInCart ? 
                                `Đã cập nhật số lượng thành ${currentQuantity}` : 
                                'Đã thêm vào giỏ hàng thành công!'}
                        </small>
                        <button type="button" className="close p-1" onClick={() => setIsSuccess(false)}>
                            <span aria-hidden="true">&times;</span>
                        </button>
                    </div>
                )}
                
                {/* Already in cart info */}
                {!isLoading && !isSuccess && !localError && alreadyInCart && currentQuantity > 0 && (
                    <div className="alert alert-info py-2">
                        <small>
                            <FaCartPlus className="mr-2" />
                            Đã có {currentQuantity} sản phẩm trong giỏ.
                            <button 
                                className="btn btn-link btn-sm p-0 ml-2" 
                                onClick={() => setShowQuantityControls(!showQuantityControls)}
                            >
                                {showQuantityControls ? 'Ẩn điều chỉnh' : 'Điều chỉnh số lượng'}
                            </button>
                        </small>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AddToCartButton;