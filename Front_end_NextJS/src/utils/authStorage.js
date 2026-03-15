// src/utils/authStorage.js
const VNPAY_TOKEN_KEY = 'vnpay_auth_token';
const VNPAY_ORDER_KEY = 'vnpay_pending_order';
const VNPAY_REDIRECT_FLAG = 'vnpay_redirected';

// 1. Lưu token trước khi redirect sang VNPay
export const saveAuthBeforeVNPayRedirect = () => {
    try {
        const token = localStorage.getItem('authToken');
        const userEmail = localStorage.getItem('userEmail');
        const cartId = localStorage.getItem('cartId');
        
        if (token) {
            // Lưu vào sessionStorage (tồn tại trong tab)
            sessionStorage.setItem(VNPAY_TOKEN_KEY, token);
            if (userEmail) sessionStorage.setItem('vnpay_user_email', userEmail);
            if (cartId) sessionStorage.setItem('vnpay_cart_id', cartId);
            sessionStorage.setItem(VNPAY_REDIRECT_FLAG, 'true');
            
            console.log('✅ Auth token saved for VNPay redirect');
            console.log('Token saved:', token ? 'Yes' : 'No');
        } else {
            console.warn('⚠️ No auth token found to save');
        }
    } catch (error) {
        console.error('❌ Error saving auth token:', error);
    }
};

// 2. Khôi phục token sau khi quay lại
export const restoreAuthAfterVNPayRedirect = () => {
    try {
        console.log('🔄 Restoring auth after VNPay redirect...');
        
        const token = sessionStorage.getItem(VNPAY_TOKEN_KEY);
        const userEmail = sessionStorage.getItem('vnpay_user_email');
        const cartId = sessionStorage.getItem('vnpay_cart_id');
        
        console.log('Found in sessionStorage:', {
            token: token ? 'Yes' : 'No',
            userEmail: userEmail || 'None',
            cartId: cartId || 'None'
        });
        
        if (token) {
            // Khôi phục vào localStorage
            localStorage.setItem('authToken', token);
            if (userEmail) localStorage.setItem('userEmail', userEmail);
            if (cartId) localStorage.setItem('cartId', cartId);
            
            console.log('✅ Auth token restored successfully');
            return token;
        } else {
            console.warn('⚠️ No token found in sessionStorage');
            
            // Thử lấy từ cookie như fallback
            const cookieToken = getCookie('authToken');
            if (cookieToken) {
                localStorage.setItem('authToken', cookieToken);
                console.log('✅ Auth token restored from cookie');
                return cookieToken;
            }
        }
        
        return null;
    } catch (error) {
        console.error('❌ Error restoring auth token:', error);
        return null;
    } finally {
        // Luôn dọn dẹp sessionStorage
        cleanupSessionStorage();
    }
};

// 3. Helper function: get cookie
const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
};

// 4. Dọn dẹp sessionStorage
const cleanupSessionStorage = () => {
    try {
        sessionStorage.removeItem(VNPAY_TOKEN_KEY);
        sessionStorage.removeItem('vnpay_user_email');
        sessionStorage.removeItem('vnpay_cart_id');
        sessionStorage.removeItem(VNPAY_REDIRECT_FLAG);
        console.log('🧹 Cleaned up sessionStorage');
    } catch (error) {
        console.error('Error cleaning up sessionStorage:', error);
    }
};

// 5. Lưu thông tin order
export const saveVNPayOrderInfo = (orderInfo) => {
    try {
        sessionStorage.setItem(VNPAY_ORDER_KEY, JSON.stringify(orderInfo));
        console.log('✅ Order info saved:', orderInfo.orderId);
    } catch (error) {
        console.error('❌ Error saving order info:', error);
    }
};

// 6. Lấy thông tin order
export const getVNPayOrderInfo = () => {
    try {
        const info = sessionStorage.getItem(VNPAY_ORDER_KEY);
        return info ? JSON.parse(info) : null;
    } catch (error) {
        console.error('Error getting order info:', error);
        return null;
    }
};

// 7. Kiểm tra có phải redirect từ VNPay không
export const isVNPayRedirect = () => {
    return sessionStorage.getItem(VNPAY_REDIRECT_FLAG) === 'true';
};

// 8. Đánh dấu đã xử lý xong
export const markVNPayProcessed = () => {
    cleanupSessionStorage();
};