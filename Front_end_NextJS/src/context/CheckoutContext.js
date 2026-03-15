import React, { createContext, useState, useContext, useCallback } from 'react';
import { PLACE_ORDER } from '../_service/apiService';

const CheckoutContext = createContext();

export const useCheckout = () => {
    const context = useContext(CheckoutContext);
    if (!context) {
        throw new Error('useCheckout must be used within a CheckoutProvider');
    }
    return context;
};

export const CheckoutProvider = ({ children }) => {
    const [checkoutData, setCheckoutData] = useState({
        shippingInfo: {
            fullName: '',
            email: '',
            phone: '',
            address: '',
            city: '',
            district: '',
            ward: '',
            note: '',
            shippingMethod: 'standard'
        },
        paymentInfo: {
            paymentMethod: 'cod',
            cardNumber: '',
            cardName: '',
            cardExpiry: '',
            cardCVV: ''
        },
        orderSummary: {
            subtotal: 0,
            shippingFee: 0,
            discount: 0,
            couponDiscount: 0,
            total: 0,
            items: []
        }
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [orderSuccess, setOrderSuccess] = useState(false);
    const [orderId, setOrderId] = useState(null);
    const [orderDetails, setOrderDetails] = useState(null);

    const updateShippingInfo = useCallback((data) => {
        setCheckoutData(prev => ({
            ...prev,
            shippingInfo: { ...prev.shippingInfo, ...data }
        }));
    }, []);

    const updatePaymentInfo = useCallback((data) => {
        setCheckoutData(prev => ({
            ...prev,
            paymentInfo: { ...prev.paymentInfo, ...data }
        }));
    }, []);

    const updateOrderSummary = useCallback((cartItems, couponDiscount = 0, calculateItemPrice) => {
        if (!cartItems || cartItems.length === 0) return;

        const subtotal = cartItems.reduce((total, item) => {
            const itemPrice = calculateItemPrice ? calculateItemPrice(item) : 
                (item.specialPrice > 0 ? item.specialPrice : item.price);
            return total + (itemPrice * item.quantity);
        }, 0);

        const shippingFee = checkoutData.shippingInfo.shippingMethod === 'express' ? 35000 : 0;

        const productDiscount = cartItems.reduce((total, item) => {
            const discountAmount = (item.price * (item.discount || 0)) / 100;
            return total + (discountAmount * item.quantity);
        }, 0);

        const total = Math.max(subtotal + shippingFee - productDiscount - couponDiscount, 0);

        setCheckoutData(prev => ({
            ...prev,
            orderSummary: {
                subtotal,
                shippingFee,
                discount: productDiscount,
                couponDiscount: couponDiscount,
                total,
                items: cartItems.map(item => ({
                    productId: item.productId,
                    productName: item.productName,
                    price: item.price,
                    discount: item.discount || 0,
                    quantity: item.quantity,
                    image: item.image,
                    specialPrice: item.specialPrice
                }))
            }
        }));
    }, [checkoutData.shippingInfo.shippingMethod]);

    const loadUserInfo = useCallback((userData) => {
        if (userData) {
            let addressString = '';
            let cityString = '';
            let districtString = '';
            let wardString = '';

            if (userData.address) {
                if (typeof userData.address === 'object') {
                    const addr = userData.address;
                    addressString = addr.street || '';
                    cityString = addr.city || '';
                    districtString = addr.state || addr.district || '';
                    wardString = addr.ward || '';
                } else {
                    addressString = userData.address;
                }
            }

            if (!cityString && userData.city && typeof userData.city === 'string') {
                cityString = userData.city;
            }

            if (userData.district && typeof userData.district === 'string') {
                districtString = userData.district;
            }

            if (userData.ward && typeof userData.ward === 'string') {
                wardString = userData.ward;
            }

            let fullName = '';
            if (userData.fullName && typeof userData.fullName === 'string') {
                fullName = userData.fullName;
            } else if (userData.firstName || userData.lastName) {
                fullName = `${userData.firstName || ''} ${userData.lastName || ''}`.trim();
            } else if (userData.name && typeof userData.name === 'string') {
                fullName = userData.name;
            }

            let phone = '';
            if (userData.phone && typeof userData.phone === 'string' && userData.phone.trim() !== '') {
                phone = userData.phone.trim();
            } else if (userData.mobileNumber && typeof userData.mobileNumber === 'string' && userData.mobileNumber.trim() !== '') {
                phone = userData.mobileNumber.trim();
            } else if (userData.phoneNumber && typeof userData.phoneNumber === 'string' && userData.phoneNumber.trim() !== '') {
                phone = userData.phoneNumber.trim();
            }

            const shippingInfo = {
                fullName: fullName,
                email: userData.email || '',
                phone: phone,
                address: addressString,
                city: cityString,
                district: districtString,
                ward: wardString,
                note: '',
                shippingMethod: 'standard'
            };

            updateShippingInfo(shippingInfo);
        }
    }, [updateShippingInfo]);

    const validateShippingInfo = useCallback(() => {
        const { shippingInfo } = checkoutData;
        const errors = [];

        if (!shippingInfo.fullName?.trim()) {
            errors.push('Họ tên không được để trống');
        }

        if (!shippingInfo.email?.trim()) {
            errors.push('Email không được để trống');
        } else if (!/\S+@\S+\.\S+/.test(shippingInfo.email)) {
            errors.push('Email không hợp lệ');
        }

        if (!shippingInfo.phone?.trim()) {
            errors.push('Số điện thoại không được để trống');
        } else if (!/(03|05|07|08|09|01[2|6|8|9])+([0-9]{8})\b/.test(shippingInfo.phone.replace(/\s/g, ''))) {
            errors.push('Số điện thoại không hợp lệ (phải là 10 số, bắt đầu bằng 03, 05, 07, 08, 09, 012, 016, 018, 019)');
        }

        if (!shippingInfo.address?.trim()) {
            errors.push('Địa chỉ không được để trống');
        }

        if (!shippingInfo.city?.trim()) {
            errors.push('Thành phố không được để trống');
        }

        return errors;
    }, [checkoutData]);

    const formatOrderData = useCallback(() => {
        const { shippingInfo, paymentInfo, orderSummary } = checkoutData;

        const formattedAddress = {
            fullName: shippingInfo.fullName,
            email: shippingInfo.email,
            phone: shippingInfo.phone,
            street: shippingInfo.address,
            ward: shippingInfo.ward,
            district: shippingInfo.district,
            city: shippingInfo.city,
            note: shippingInfo.note
        };

        let paymentMethod = paymentInfo.paymentMethod;
        if (paymentMethod === 'credit_card') {
            paymentMethod = 'card';
        }

        return {
            shippingAddress: formattedAddress,
            paymentMethod: paymentMethod,
            shippingMethod: shippingInfo.shippingMethod,
            items: orderSummary.items.map(item => ({
                productId: item.productId,
                quantity: item.quantity,
                price: item.price,
                discount: item.discount
            })),
            orderSummary: {
                subtotal: orderSummary.subtotal,
                shippingFee: orderSummary.shippingFee,
                discount: orderSummary.discount,
                couponDiscount: orderSummary.couponDiscount,
                total: orderSummary.total
            }
        };
    }, [checkoutData]);

    const placeOrder = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const shippingErrors = validateShippingInfo();
            if (shippingErrors.length > 0) {
                throw new Error(shippingErrors.join('. '));
            }

            const userEmail = localStorage.getItem('userEmail');
            const cartId = localStorage.getItem('cartId');

            console.log('🔄 Placing order with:', { userEmail, cartId });

            if (!userEmail) {
                throw new Error('Vui lòng đăng nhập để đặt hàng');
            }

            if (!cartId) {
                throw new Error('Không tìm thấy giỏ hàng. Vui lòng thêm sản phẩm trước khi đặt hàng');
            }

            const orderData = formatOrderData();
            console.log('📦 Order data:', orderData);

            const response = await PLACE_ORDER(
                userEmail,
                cartId,
                checkoutData.paymentInfo.paymentMethod,
                orderData
            );

            console.log('✅ Order placed successfully:', response);

            if (response && (response.orderId || response.id)) {
                const orderId = response.orderId || response.id;
                setOrderId(orderId);
                setOrderSuccess(true);
                setOrderDetails(response);

                // QUAN TRỌNG: Không xóa cartId ngay, chỉ dispatch event
                setTimeout(() => {
                    console.log('🛒 Dispatching orderPlaced event...');
                    window.dispatchEvent(new CustomEvent('orderPlaced'));
                }, 1000);

                return response;
            } else {
                throw new Error('Đặt hàng thành công nhưng không nhận được thông tin đơn hàng');
            }

        } catch (err) {
            console.error('❌ Order placement error:', err);

            let errorMessage = 'Đặt hàng thất bại. Vui lòng thử lại sau.';

            if (err.response) {
                const status = err.response.status;
                const data = err.response.data;

                if (status === 400) {
                    errorMessage = data.message || 'Thông tin đơn hàng không hợp lệ';
                } else if (status === 401) {
                    errorMessage = 'Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại';
                } else if (status === 404) {
                    errorMessage = 'Giỏ hàng không tồn tại';
                } else if (status === 409) {
                    errorMessage = 'Sản phẩm trong giỏ hàng không còn đủ số lượng';
                } else if (status === 500) {
                    errorMessage = 'Lỗi hệ thống. Vui lòng thử lại sau';
                }
            } else if (err.message) {
                errorMessage = err.message;
            }

            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    }, [checkoutData, validateShippingInfo, formatOrderData]);

    const resetCheckout = useCallback(() => {
        setCheckoutData({
            shippingInfo: {
                fullName: '',
                email: '',
                phone: '',
                address: '',
                city: '',
                district: '',
                ward: '',
                note: '',
                shippingMethod: 'standard'
            },
            paymentInfo: {
                paymentMethod: 'cod',
                cardNumber: '',
                cardName: '',
                cardExpiry: '',
                cardCVV: ''
            },
            orderSummary: {
                subtotal: 0,
                shippingFee: 0,
                discount: 0,
                couponDiscount: 0,
                total: 0,
                items: []
            }
        });
        setOrderSuccess(false);
        setOrderId(null);
        setOrderDetails(null);
        setError(null);
    }, []);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    const value = {
        checkoutData,
        loading,
        error,
        orderSuccess,
        orderId,
        orderDetails,
        updateShippingInfo,
        updatePaymentInfo,
        updateOrderSummary,
        loadUserInfo,
        placeOrder,
        resetCheckout,
        clearError,
        formatOrderData,
        validateShippingInfo
    };

    return (
        <CheckoutContext.Provider value={value}>
            {children}
        </CheckoutContext.Provider>
    );
};