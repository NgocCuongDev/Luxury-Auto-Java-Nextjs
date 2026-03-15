// Utility functions for accurate price calculations

/**
 * Tính giá sản phẩm sau khi áp dụng discount phần trăm
 */
export const calculateDiscountedPrice = (price, discountPercent = 0, specialPrice = 0) => {
    if (!price || price <= 0) return 0;
    
    // Ưu tiên specialPrice nếu có
    if (specialPrice && specialPrice > 0) {
        return specialPrice;
    }
    
    // Nếu không có specialPrice, tính discount phần trăm
    if (!discountPercent || discountPercent <= 0) return price;
    
    const discountAmount = (price * discountPercent) / 100;
    return Math.max(price - discountAmount, 0);
};

/**
 * Tính số tiền được giảm từ discount phần trăm
 */
export const calculateDiscountAmount = (price, discountPercent = 0) => {
    if (!price || price <= 0 || !discountPercent || discountPercent <= 0) return 0;
    return (price * discountPercent) / 100;
};

/**
 * Tính tổng order với đầy đủ discount và coupon
 */
export const calculateOrderTotal = (items, couponDiscount = 0, shippingFee = 0, freeShipping = false) => {
    if (!items || items.length === 0) {
        return {
            subtotal: 0,
            total: 0,
            productDiscount: 0
        };
    }
    
    const subtotal = items.reduce((total, item) => {
        const itemPrice = calculateDiscountedPrice(item.price, item.discount, item.specialPrice);
        return total + (itemPrice * item.quantity);
    }, 0);
    
    const productDiscount = items.reduce((total, item) => {
        const discountAmount = calculateDiscountAmount(item.price, item.discount);
        return total + (discountAmount * item.quantity);
    }, 0);
    
    // Áp dụng free shipping nếu có
    const finalShippingFee = freeShipping ? 0 : shippingFee;
    
    const total = Math.max(subtotal + finalShippingFee - couponDiscount, 0);
    
    return {
        subtotal,
        total,
        productDiscount,
        shippingFee: finalShippingFee
    };
};

/**
 * Format giá tiền
 */
export const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        minimumFractionDigits: 0
    }).format(price || 0);
};

/**
 * Kiểm tra coupon hợp lệ và tính discount
 */
export const validateAndCalculateCoupon = (couponCode, subtotal) => {
    const coupon = couponCode.toUpperCase().trim();
    
    const couponMap = {
        'SALE10': {
            discount: 0.1,
            message: 'Giảm 10% tổng đơn hàng',
            type: 'percentage',
            minOrder: 0
        },
        'SALE20': {
            discount: 0.2,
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
            message: 'Giảm 50,000 VND',
            fixedAmount: true,
            type: 'fixed',
            minOrder: 100000
        },
        '50000': {
            discount: 50000,
            message: 'Giảm 50,000 VND',
            fixedAmount: true,
            type: 'fixed',
            minOrder: 200000
        },
        '30000': {
            discount: 30000,
            message: 'Giảm 30,000 VND',
            fixedAmount: true,
            type: 'fixed',
            minOrder: 100000
        }
    };
    
    const couponInfo = couponMap[coupon];
    
    if (!couponInfo) {
        return { 
            success: false, 
            message: 'Mã giảm giá không hợp lệ' 
        };
    }
    
    // Kiểm tra điều kiện đơn hàng tối thiểu
    if (couponInfo.minOrder > 0 && subtotal < couponInfo.minOrder) {
        return {
            success: false,
            message: `Đơn hàng tối thiểu ${formatPrice(couponInfo.minOrder)} để sử dụng mã này`
        };
    }
    
    let discountAmount = 0;
    
    if (couponInfo.fixedAmount) {
        discountAmount = couponInfo.discount;
    } else if (couponInfo.type === 'percentage') {
        discountAmount = subtotal * couponInfo.discount;
    }
    
    // Không giảm quá 50% giá trị đơn hàng (trừ free shipping)
    const maxDiscount = subtotal * 0.5;
    if (discountAmount > maxDiscount && couponInfo.type !== 'free_shipping') {
        discountAmount = maxDiscount;
    }
    
    return {
        success: true,
        message: couponInfo.message,
        discount: discountAmount,
        couponType: couponInfo.type,
        freeShipping: couponInfo.freeShipping || false,
        couponData: couponInfo
    };
};