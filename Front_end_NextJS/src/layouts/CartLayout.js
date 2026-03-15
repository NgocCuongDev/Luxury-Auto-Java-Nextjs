// src/page/cart/CartLayout.js
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useCart } from '../context/CartContext';
import CartView from '../page/cart/CartView';
import FloatingWheel from '../page/spin/FloatingWheel';

const CartLayout = () => {
    const {
        cartItems,
        cartCount,
        loading,
        error,
        updateQuantity,
        removeFromCart,
        clearCart,
        calculateTotal,
        calculateDiscountTotal,
        refreshCart
    } = useCart();

    const [couponCode, setCouponCode] = useState('');
    const [couponApplied, setCouponApplied] = useState(false);
    const [couponDiscount, setCouponDiscount] = useState(0);
    const [couponType, setCouponType] = useState(null); // Thêm couponType
    const [initialized, setInitialized] = useState(false);
    const [wheelPrize, setWheelPrize] = useState(null);
    const [freeShipping, setFreeShipping] = useState(false); // Thêm freeShipping

    // Format giá tiền
    const formatPrice = useCallback((price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(price || 0);
    }, []);

    // Tính giá sau discount
    const calculateItemPrice = useCallback((item) => {
        if (!item) return 0;

        if (item.specialPrice && item.specialPrice > 0) {
            return item.specialPrice;
        }

        const originalPrice = item.price || 0;
        const discount = item.discount || 0;
        return Math.max(originalPrice - discount, 0);
    }, []);

    // Tính phần trăm giảm giá
    const calculateItemDiscountPercentage = useCallback((item) => {
        if (!item || !item.price || item.price <= 0) return 0;

        const itemPrice = calculateItemPrice(item);
        if (itemPrice >= item.price) return 0;

        const percentage = ((item.price - itemPrice) / item.price) * 100;
        return Math.min(Math.round(percentage), 99);
    }, [calculateItemPrice]);

    // Xử lý khi nhận prize từ wheel
    const handleWheelPrize = useCallback((prize) => {
        console.log('🎯 Prize from wheel:', prize);
        setWheelPrize(prize);

        // Nếu là coupon hoặc voucher
        if (prize.type === 'coupon' || prize.type === 'voucher') {
            // Tự động điền mã vào ô nhập
            setCouponCode(prize.value);

            // Thêm thông tin chi tiết vào prize
            const detailedPrize = {
                ...prize,
                applied: false,
                discountType: prize.discountType || (prize.value === 'FREESHIP' ? 'free_shipping' :
                    prize.value === 'SALE10' || prize.value === 'SALE20' ? 'percentage' : 'fixed'),
                discountValue: prize.discountValue ||
                    (prize.value === 'SALE10' ? 10 :
                        prize.value === 'SALE20' ? 20 :
                            prize.value === 'WELCOME' ? 50000 :
                                prize.value === 'FREESHIP' ? 0 :
                                    parseInt(prize.value) || 0)
            };

            setWheelPrize(detailedPrize);

            // Hiển thị thông báo
            setTimeout(() => {
                alert(`🎉 Bạn nhận được: ${prize.label}`);

                // Nếu là FREESHIP, tự động áp dụng
                if (prize.value === 'FREESHIP') {
                    setFreeShipping(true);
                    alert('🚚 Miễn phí vận chuyển đã được áp dụng!');
                }
            }, 500);
        }

        // Nếu là điểm
        else if (prize.type === 'point') {
            alert(`⭐ Bạn nhận được ${prize.label} điểm tích lũy!`);
        }

        // Nếu là thử lại
        else if (prize.type === 'lucky') {
            alert('😅 Thử lại lần sau nhé!');
        }
    }, []);

    // Load cart khi component mount
    useEffect(() => {
        console.log('🔄 CartLayout mounted, checking cart...');

        if (!initialized && !loading && cartItems.length === 0) {
            console.log('🔄 Initializing cart...');
            setInitialized(true);
            refreshCart();
        } else if (cartItems.length > 0) {
            console.log('✅ Cart already has items:', cartItems.length);
            setInitialized(true);
        }

        return () => {
            console.log('👋 CartLayout unmounted');
        };
    }, [refreshCart, cartItems.length, loading, initialized]);

    // Áp dụng coupon - CẬP NHẬT với đầy đủ các loại mã
    const applyCoupon = useCallback((code) => {
        const coupon = code.toUpperCase().trim();

        if (!coupon) {
            return { success: false, message: 'Vui lòng nhập mã giảm giá' };
        }

        const couponMap = {
            'SALE10': {
                discount: 0.1,
                discountValue: 10,
                message: 'Giảm 10% tổng đơn hàng',
                type: 'percentage',
                minOrder: 0
            },
            'SALE20': {
                discount: 0.2,
                discountValue: 20,
                message: 'Giảm 20% tổng đơn hàng',
                type: 'percentage',
                minOrder: 100000
            },
            'FREESHIP': {
                discount: 0,
                message: 'Miễn phí vận chuyển',
                freeShipping: true,
                type: 'free_shipping',
                minOrder: 0
            },
            'WELCOME': {
                discount: 50000,
                discountValue: 50000,
                message: 'Giảm 50,000 VND',
                fixedAmount: true,
                type: 'fixed',
                minOrder: 100000
            },
            '50000': {
                discount: 50000,
                discountValue: 50000,
                message: 'Giảm 50,000 VND',
                fixedAmount: true,
                type: 'fixed',
                minOrder: 200000
            },
            '30000': {
                discount: 30000,
                discountValue: 30000,
                message: 'Giảm 30,000 VND',
                fixedAmount: true,
                type: 'fixed',
                minOrder: 100000
            }
        };

        const couponData = couponMap[coupon];

        if (!couponData) {
            return { success: false, message: 'Mã giảm giá không hợp lệ' };
        }

        // Kiểm tra điều kiện đơn hàng tối thiểu
        const subtotal = calculateTotal();
        if (couponData.minOrder > 0 && subtotal < couponData.minOrder) {
            return {
                success: false,
                message: `Đơn hàng tối thiểu ${formatPrice(couponData.minOrder)} để sử dụng mã này`
            };
        }

        let discountAmount = 0;

        if (couponData.fixedAmount) {
            discountAmount = couponData.discount;
        } else if (couponData.type === 'percentage') {
            discountAmount = subtotal * couponData.discount;
        }

        // Không giảm quá 50% giá trị đơn hàng
        const maxDiscount = subtotal * 0.5;
        if (discountAmount > maxDiscount && couponData.type !== 'free_shipping') {
            discountAmount = maxDiscount;
        }

        // Cập nhật state
        setCouponApplied(true);
        setCouponDiscount(discountAmount);
        setCouponType(couponData.type);

        // Nếu là free shipping
        if (couponData.freeShipping) {
            setFreeShipping(true);
        }

        // Nếu prize từ wheel, đánh dấu đã áp dụng
        if (wheelPrize && wheelPrize.value === coupon) {
            setWheelPrize(prev => ({
                ...prev,
                applied: true
            }));
        }

        return {
            success: true,
            message: couponData.message,
            discount: discountAmount,
            couponType: couponData.type,
            couponCode: coupon
        };
    }, [calculateTotal, wheelPrize, formatPrice]);

    const handleApplyCoupon = () => {
        const result = applyCoupon(couponCode);
        if (result.success) {
            // Xóa wheel prize nếu đã sử dụng
            if (wheelPrize && wheelPrize.value === couponCode.toUpperCase()) {
                localStorage.removeItem('wheel_prize');
                setWheelPrize(null);
            }
            alert(result.message);
        } else {
            alert(result.message);
        }
    };

    const handleRemoveCoupon = useCallback(() => {
        setCouponApplied(false);
        setCouponDiscount(0);
        setCouponCode('');
        setCouponType(null);
        setFreeShipping(false);

        // Reset wheel prize nếu đang áp dụng
        if (wheelPrize && wheelPrize.applied) {
            setWheelPrize(prev => ({
                ...prev,
                applied: false
            }));
        }

        alert('Đã xóa mã giảm giá');
    }, [wheelPrize]);

    // Hàm tính tổng discount từ sản phẩm - FIXED
    const calculateTotalDiscount = useCallback(() => {
        return cartItems.reduce((total, item) => {
            // item.discount là phần trăm (ví dụ: 15)
            if (!item.discount || item.discount <= 0) return total;

            const originalPrice = item.price || 0;
            const discountPercent = item.discount;
            const discountAmountPerItem = (originalPrice * discountPercent) / 100;

            return total + (discountAmountPerItem * (item.quantity || 1));
        }, 0);
    }, [cartItems]);

    // Hàm tính tổng tiền sau khi áp dụng cả coupon và product discount - FIXED
    const calculateFinalTotal = useCallback(() => {
        const subtotal = calculateTotal(); // Đây là giá sau khi đã trừ product discount
        const shippingFee = freeShipping ? 0 : (subtotal > 1000000 ? 0 : 30000);

        // couponDiscount đã được tính ở applyCoupon function
        const total = Math.max(subtotal + shippingFee - couponDiscount, 0);
        return total;
    }, [calculateTotal, freeShipping, couponDiscount]);

    // Hàm tính original total (trước khi giảm giá sản phẩm)
    const calculateOriginalTotal = useCallback(() => {
        return cartItems.reduce((total, item) => {
            return total + ((item.price || 0) * (item.quantity || 1));
        }, 0);
    }, [cartItems]);

    // Hàm tính tổng tiền sau product discount nhưng trước coupon
    const calculateDiscountedTotal = useCallback(() => {
        return cartItems.reduce((total, item) => {
            const itemPrice = calculateItemPrice(item); // Đã tính discount
            return total + (itemPrice * (item.quantity || 1));
        }, 0);
    }, [cartItems, calculateItemPrice]);

    // Tính các giá trị với useMemo
    const memoizedValues = useMemo(() => {
        const originalTotal = calculateOriginalTotal();
        const discountedTotal = calculateDiscountedTotal();
        const productDiscount = calculateTotalDiscount();
        const finalTotal = calculateFinalTotal();

        return {
            originalTotal,
            discountedTotal,
            productDiscount,
            finalTotal,
            cartTotal: calculateTotal ? calculateTotal() : discountedTotal
        };
    }, [calculateOriginalTotal, calculateDiscountedTotal, calculateTotalDiscount, calculateFinalTotal, calculateTotal]);

    // Xử lý lỗi
    if (error) {
        return (
            <section className="section-content padding-y">
                <div className="container">
                    <div className="alert alert-danger">
                        <h4>Lỗi tải giỏ hàng</h4>
                        <p>{error}</p>
                        <button
                            onClick={refreshCart}
                            className="btn btn-primary"
                        >
                            Thử lại
                        </button>
                    </div>
                </div>
            </section>
        );
    }

    // Props truyền xuống CartView
    const cartViewProps = {
        cartItems,
        cartCount: cartItems.reduce((sum, item) => sum + item.quantity, 0),
        loading,
        couponCode,
        couponApplied,
        couponDiscount,
        wheelPrize,
        freeShipping,
        formatPrice,
        calculateItemPrice,
        calculateItemDiscountPercentage,
        updateQuantity,
        removeFromCart,
        clearCart,
        calculateTotal: () => memoizedValues.cartTotal,
        calculateDiscountTotal: () => memoizedValues.productDiscount,
        calculateFinalTotal: () => memoizedValues.finalTotal,
        setCouponCode,
        handleApplyCoupon,
        handleRemoveCoupon,
        originalTotal: memoizedValues.originalTotal,
        discountTotal: memoizedValues.productDiscount,
        finalTotal: memoizedValues.finalTotal,
        freeShipping // Thêm freeShipping vào props
    };

    return (
        <>
            <CartView {...cartViewProps} />
            <FloatingWheel onCouponWon={handleWheelPrize} />
        </>
    );
};

export default CartLayout;