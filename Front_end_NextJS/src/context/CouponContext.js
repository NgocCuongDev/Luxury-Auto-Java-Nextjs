import React, { createContext, useState, useContext, useEffect } from 'react';

const CouponContext = createContext();

export const useCoupon = () => {
    const context = useContext(CouponContext);
    if (!context) {
        throw new Error('useCoupon must be used within a CouponProvider');
    }
    return context;
};

export const CouponProvider = ({ children }) => {
    const [couponCode, setCouponCode] = useState('');
    const [couponApplied, setCouponApplied] = useState(false);
    const [couponDiscount, setCouponDiscount] = useState(0);
    const [couponData, setCouponData] = useState(null);
    const [freeShipping, setFreeShipping] = useState(false);
    const [wheelPrize, setWheelPrize] = useState(null);

    // Load từ localStorage khi component mount
    useEffect(() => {
        // Load applied coupon
        const savedCoupon = localStorage.getItem('applied_coupon');
        if (savedCoupon) {
            try {
                const coupon = JSON.parse(savedCoupon);
                setCouponCode(coupon.code);
                setCouponApplied(true);
                setCouponDiscount(coupon.discount);
                setCouponData(coupon);
            } catch (error) {
                console.error('Error loading coupon:', error);
                localStorage.removeItem('applied_coupon');
            }
        }

        // Load free shipping
        const savedFreeShipping = localStorage.getItem('free_shipping');
        if (savedFreeShipping === 'true') {
            setFreeShipping(true);
        }

        // Load wheel prize
        const savedWheelPrize = localStorage.getItem('wheel_prize');
        if (savedWheelPrize) {
            try {
                const prize = JSON.parse(savedWheelPrize);
                setWheelPrize(prize);
            } catch (error) {
                console.error('Error loading wheel prize:', error);
                localStorage.removeItem('wheel_prize');
            }
        }
    }, []);

    // Áp dụng coupon
    const applyCoupon = (code, subtotal) => {
        const coupon = code.toUpperCase().trim();

        const couponMap = {
            'SALE10': {
                code: 'SALE10',
                discount: 0.1,
                discountValue: 10,
                message: 'Giảm 10% tổng đơn hàng',
                type: 'percentage',
                minOrder: 0,
                label: 'Giảm 10%'
            },
            'SALE20': {
                code: 'SALE20',
                discount: 0.2,
                discountValue: 20,
                message: 'Giảm 20% tổng đơn hàng',
                type: 'percentage',
                minOrder: 100000,
                label: 'Giảm 20%'
            },
            'FREESHIP': {
                code: 'FREESHIP',
                discount: 0,
                message: 'Miễn phí vận chuyển',
                freeShipping: true,
                type: 'free_shipping',
                minOrder: 0,
                label: 'Miễn phí vận chuyển'
            },
            'WELCOME': {
                code: 'WELCOME',
                discount: 50000,
                discountValue: 50000,
                message: 'Giảm 50,000 VND',
                fixedAmount: true,
                type: 'fixed',
                minOrder: 100000,
                label: 'Giảm 50,000 VND'
            },
            '50000': {
                code: '50000',
                discount: 50000,
                discountValue: 50000,
                message: 'Giảm 50,000 VND',
                fixedAmount: true,
                type: 'fixed',
                minOrder: 200000,
                label: 'Voucher 50K'
            },
            '30000': {
                code: '30000',
                discount: 30000,
                discountValue: 30000,
                message: 'Giảm 30,000 VND',
                fixedAmount: true,
                type: 'fixed',
                minOrder: 100000,
                label: 'Voucher 30K'
            }
        };

        const couponInfo = couponMap[coupon];

        if (!couponInfo) {
            return { success: false, message: 'Mã giảm giá không hợp lệ' };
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

        // Không giảm quá 50% giá trị đơn hàng
        const maxDiscount = subtotal * 0.5;
        if (discountAmount > maxDiscount && couponInfo.type !== 'free_shipping') {
            discountAmount = maxDiscount;
        }

        // Cập nhật state
        setCouponCode(coupon);
        setCouponApplied(true);
        setCouponDiscount(discountAmount);
        setCouponData(couponInfo);

        if (couponInfo.freeShipping) {
            setFreeShipping(true);
            localStorage.setItem('free_shipping', 'true');
        }

        // Lưu vào localStorage
        localStorage.setItem('applied_coupon', JSON.stringify({
            code: coupon,
            discount: discountAmount,
            type: couponInfo.type,
            freeShipping: couponInfo.freeShipping || false,
            label: couponInfo.label
        }));

        return {
            success: true,
            message: couponInfo.message,
            discount: discountAmount,
            couponData: couponInfo
        };
    };

    const removeCoupon = () => {
        setCouponCode('');
        setCouponApplied(false);
        setCouponDiscount(0);
        setCouponData(null);
        setFreeShipping(false);
        
        // Xóa khỏi localStorage
        localStorage.removeItem('applied_coupon');
        localStorage.removeItem('free_shipping');
        
        // Reset wheel prize
        if (wheelPrize) {
            const updatedPrize = {
                ...wheelPrize,
                applied: false
            };
            setWheelPrize(updatedPrize);
            localStorage.setItem('wheel_prize', JSON.stringify(updatedPrize));
        }
    };

    const setWheelPrizeData = (prize) => {
        setWheelPrize(prize);
        localStorage.setItem('wheel_prize', JSON.stringify(prize));
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(price || 0);
    };

    const value = {
        couponCode,
        couponApplied,
        couponDiscount,
        couponData,
        freeShipping,
        wheelPrize,
        setCouponCode,
        applyCoupon,
        removeCoupon,
        setWheelPrize: setWheelPrizeData,
        formatPrice
    };

    return (
        <CouponContext.Provider value={value}>
            {children}
        </CouponContext.Provider>
    );
};