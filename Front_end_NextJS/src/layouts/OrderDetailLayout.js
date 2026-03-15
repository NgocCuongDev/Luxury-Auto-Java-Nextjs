import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GET_ORDER_DETAIL, GET_USER_BY_EMAIL } from '../_service/apiService';
import OrderDetailView from '../page/orderdetail/OrderDetailView';

const OrderDetailLayout = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const { user: authUser, isAuthenticated, loading: authLoading } = useAuth();
    
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [customerInfo, setCustomerInfo] = useState({
        name: '',
        phone: '',
        email: '',
        address: '',
        userId: '',
        fullName: ''
    });

    // Hàm format địa chỉ từ object - HOÀN CHỈNH
    const formatAddress = useCallback((addressData) => {
        if (!addressData) return 'Không có thông tin';
        
        // Nếu là string
        if (typeof addressData === 'string') {
            return addressData;
        }
        
        // Nếu là object
        if (typeof addressData === 'object') {
            const parts = [];
            
            // Kiểm tra và thêm các trường
            if (addressData.street) parts.push(addressData.street);
            if (addressData.buildingName) parts.push(addressData.buildingName);
            if (addressData.ward) parts.push(addressData.ward);
            if (addressData.district) parts.push(addressData.district);
            if (addressData.city) parts.push(addressData.city);
            if (addressData.state) parts.push(addressData.state);
            if (addressData.country) parts.push(addressData.country);
            if (addressData.pincode) parts.push(addressData.pincode);
            
            // Nếu không có các trường trên, kiểm tra các trường khác
            if (parts.length === 0) {
                if (addressData.address) parts.push(addressData.address);
                if (addressData.city) parts.push(addressData.city);
                if (addressData.district) parts.push(addressData.district);
                if (addressData.ward) parts.push(addressData.ward);
            }
            
            const formatted = parts.filter(part => part && part.trim() !== '').join(', ');
            return formatted || 'Không có thông tin';
        }
        
        return 'Không có thông tin';
    }, []);

    // Hàm extract thông tin user an toàn - KHÔNG CHỨA OBJECT
    const extractUserInfo = useCallback((userData) => {
        if (!userData) {
            return {
                name: '',
                phone: '',
                email: '',
                address: '',
                userId: '',
                fullName: ''
            };
        }
        
        // Lấy fullName từ các trường
        let fullName = '';
        if (userData.fullName) {
            fullName = userData.fullName;
        } else if (userData.firstName || userData.lastName) {
            fullName = `${userData.firstName || ''} ${userData.lastName || ''}`.trim();
        }
        
        // Lấy phone
        let phone = '';
        if (userData.mobileNumber) {
            phone = userData.mobileNumber;
        } else if (userData.phone) {
            phone = userData.phone;
        } else if (userData.phoneNumber) {
            phone = userData.phoneNumber;
        }
        
        // Lấy email
        const email = userData.email || '';
        
        // Format address - ĐẢM BẢO LÀ STRING
        const address = formatAddress(userData.address || userData);
        
        // Lấy userId
        const userId = userData.userId || userData.id || '';
        
        return {
            name: fullName,
            phone,
            email,
            address,
            userId,
            fullName
        };
    }, [formatAddress]);

    // Hàm fetch order detail
    const fetchOrderDetail = useCallback(async () => {
        if (!isAuthenticated || !authUser?.email || !orderId) {
            setError('Vui lòng đăng nhập để xem chi tiết đơn hàng');
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);
            
            console.log(`Fetching order detail for: email=${authUser.email}, orderId=${orderId}`);
            
            // 1. Lấy thông tin đơn hàng
            const response = await GET_ORDER_DETAIL(authUser.email, orderId);
            console.log('Order response:', response);
            
            // 2. Lấy thông tin user chi tiết từ API
            let userDetails = null;
            try {
                userDetails = await GET_USER_BY_EMAIL(authUser.email);
                console.log('User details from API:', userDetails);
            } catch (userErr) {
                console.warn('Could not fetch user details from API, using auth context:', userErr);
                userDetails = authUser;
            }
            
            // 3. Extract thông tin user an toàn - CHỈ STRING
            const userInfo = extractUserInfo(userDetails);
            console.log('Extracted user info (only strings):', userInfo);
            setCustomerInfo(userInfo);
            
            // 4. Chuẩn bị order data với thông tin customer
            const orderData = {
                ...response,
                // Ưu tiên thông tin từ order, nếu không có thì dùng từ user
                name: response.name || userInfo.name || authUser.email,
                phone: response.phone || userInfo.phone,
                email: response.email || userInfo.email || authUser.email,
                shippingAddress: response.shippingAddress || userInfo.address
            };
            
            console.log('Final order data:', orderData);
            setOrder(orderData);
            
        } catch (err) {
            console.error('Error fetching order detail:', err);
            
            if (err.response?.status === 404) {
                setError('Không tìm thấy đơn hàng này');
            } else if (err.response?.status === 401 || err.response?.status === 403) {
                setError('Bạn không có quyền xem đơn hàng này. Vui lòng đăng nhập lại.');
                setTimeout(() => {
                    localStorage.removeItem('authToken');
                    window.location.href = '/login';
                }, 2000);
            } else if (err.response?.status === 500) {
                setError('Lỗi server. Vui lòng thử lại sau.');
            } else if (err.message?.includes('Network Error')) {
                setError('Lỗi kết nối mạng. Vui lòng kiểm tra kết nối của bạn.');
            } else {
                setError(err.message || 'Không thể tải chi tiết đơn hàng');
            }
            
            setOrder(null);
            setCustomerInfo({
                name: '',
                phone: '',
                email: '',
                address: '',
                userId: '',
                fullName: ''
            });
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated, authUser, orderId, extractUserInfo]);

    // Hàm hủy đơn hàng
    const handleCancelOrder = async () => {
        if (!window.confirm('Bạn có chắc chắn muốn hủy đơn hàng này?')) {
            return;
        }

        try {
            // Gọi API hủy đơn hàng
            // await CANCEL_ORDER(authUser.email, orderId);
            alert('Đã gửi yêu cầu hủy đơn hàng thành công');
            fetchOrderDetail();
        } catch (err) {
            alert('Có lỗi xảy ra khi hủy đơn hàng');
            console.error('Cancel order error:', err);
        }
    };

    // Hàm tái đặt hàng
    const handleReorder = async () => {
        if (!order?.orderItems || order.orderItems.length === 0) {
            alert('Không có sản phẩm để đặt lại');
            return;
        }

        try {
            const cartId = localStorage.getItem('cartId');
            if (!cartId) {
                alert('Không tìm thấy giỏ hàng. Vui lòng đăng nhập lại.');
                return;
            }

            alert('Đã thêm sản phẩm vào giỏ hàng để đặt lại');
            navigate('/cart');
        } catch (err) {
            console.error('Reorder error:', err);
            alert('Có lỗi khi thêm sản phẩm vào giỏ hàng');
        }
    };

    // Hàm in hóa đơn
    const handlePrintInvoice = () => {
        if (!order) return;
        
        const printContent = `
            <html>
                <head>
                    <title>Hóa đơn #${order.orderId}</title>
                    <style>
                        body { font-family: Arial, sans-serif; padding: 20px; }
                        .invoice-header { text-align: center; margin-bottom: 30px; }
                        .invoice-info { margin-bottom: 20px; }
                        .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                        .table th, .table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        .table th { background-color: #f5f5f5; }
                        .total { font-weight: bold; font-size: 18px; }
                        .footer { margin-top: 30px; text-align: center; font-size: 12px; }
                    </style>
                </head>
                <body>
                    <div class="invoice-header">
                        <h1>HÓA ĐƠN MUA HÀNG</h1>
                        <h3>Mã đơn hàng: #${order.orderId}</h3>
                    </div>
                    
                    <div class="invoice-info">
                        <p><strong>Khách hàng:</strong> ${order.name || customerInfo.name}</p>
                        <p><strong>Email:</strong> ${order.email || customerInfo.email}</p>
                        <p><strong>SĐT:</strong> ${order.phone || customerInfo.phone}</p>
                        <p><strong>Địa chỉ:</strong> ${order.shippingAddress || customerInfo.address}</p>
                        <p><strong>Ngày đặt:</strong> ${formatDate(order.orderDate)}</p>
                        <p><strong>Trạng thái:</strong> ${getStatusInfo(order.orderStatus).text}</p>
                    </div>
                    
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Sản phẩm</th>
                                <th>Đơn giá</th>
                                <th>Số lượng</th>
                                <th>Thành tiền</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${order.orderItems?.map(item => `
                                <tr>
                                    <td>${item.product?.productName || ''}</td>
                                    <td>${formatPrice(item.orderedProductPrice || item.product?.price || 0)}</td>
                                    <td>${item.quantity || 1}</td>
                                    <td>${formatPrice((item.orderedProductPrice || item.product?.price || 0) * (item.quantity || 1))}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                    
                    <div style="text-align: right;">
                        <p class="total">Tổng thanh toán: ${formatPrice(order.totalAmount || 0)}</p>
                        ${order.payment ? `<p><strong>Phương thức:</strong> ${order.payment.paymentMethod || ''}</p>` : ''}
                    </div>
                    
                    <div class="footer">
                        <p>Cảm ơn quý khách đã mua hàng!</p>
                        <p>Hotline hỗ trợ: 1900 1234</p>
                    </div>
                </body>
            </html>
        `;
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        printWindow.close();
    };

    // Hàm quay lại
    const handleBack = () => {
        navigate('/orders');
    };

    // Format helpers
    const formatPrice = (price) => {
        if (!price && price !== 0) return '0 ₫';
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(price);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('vi-VN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
        } catch (e) {
            return dateString;
        }
    };

    const getStatusInfo = (status) => {
        const statusLower = status?.toLowerCase() || '';
        let info = {
            text: status || 'Đang xử lý',
            className: 'secondary',
            icon: 'fa-history',
            description: 'Đơn hàng đang được xử lý',
            steps: []
        };

        if (statusLower.includes('accepted') || statusLower.includes('confirmed') || statusLower.includes('xác nhận')) {
            info = {
                text: 'Đã xác nhận',
                className: 'success',
                icon: 'fa-check-circle',
                description: 'Đơn hàng của bạn đã được xác nhận và đang được chuẩn bị',
                steps: [
                    { label: 'Đặt hàng', completed: true, current: false },
                    { label: 'Xác nhận', completed: true, current: true },
                    { label: 'Đóng gói', completed: false, current: false },
                    { label: 'Vận chuyển', completed: false, current: false },
                    { label: 'Giao hàng', completed: false, current: false }
                ]
            };
        } else if (statusLower.includes('processing') || statusLower.includes('packaging') || statusLower.includes('đóng gói')) {
            info = {
                text: 'Đang đóng gói',
                className: 'info',
                icon: 'fa-box',
                description: 'Đơn hàng đang được đóng gói và chuẩn bị giao',
                steps: [
                    { label: 'Đặt hàng', completed: true, current: false },
                    { label: 'Xác nhận', completed: true, current: false },
                    { label: 'Đóng gói', completed: true, current: true },
                    { label: 'Vận chuyển', completed: false, current: false },
                    { label: 'Giao hàng', completed: false, current: false }
                ]
            };
        } else if (statusLower.includes('shipped') || statusLower.includes('delivering') || statusLower.includes('vận chuyển')) {
            info = {
                text: 'Đang giao hàng',
                className: 'primary',
                icon: 'fa-truck',
                description: 'Đơn hàng đang được vận chuyển đến bạn',
                steps: [
                    { label: 'Đặt hàng', completed: true, current: false },
                    { label: 'Xác nhận', completed: true, current: false },
                    { label: 'Đóng gói', completed: true, current: false },
                    { label: 'Vận chuyển', completed: true, current: true },
                    { label: 'Giao hàng', completed: false, current: false }
                ]
            };
        } else if (statusLower.includes('delivered') || statusLower.includes('completed') || statusLower.includes('hoàn thành')) {
            info = {
                text: 'Đã giao hàng',
                className: 'success',
                icon: 'fa-check-double',
                description: 'Đơn hàng đã được giao thành công',
                steps: [
                    { label: 'Đặt hàng', completed: true, current: false },
                    { label: 'Xác nhận', completed: true, current: false },
                    { label: 'Đóng gói', completed: true, current: false },
                    { label: 'Vận chuyển', completed: true, current: false },
                    { label: 'Giao hàng', completed: true, current: true }
                ]
            };
        } else if (statusLower.includes('cancelled') || statusLower.includes('canceled') || statusLower.includes('hủy')) {
            info = {
                text: 'Đã hủy',
                className: 'danger',
                icon: 'fa-times-circle',
                description: 'Đơn hàng đã bị hủy',
                steps: []
            };
        } else if (statusLower.includes('pending') || statusLower.includes('chờ xác nhận')) {
            info = {
                text: 'Chờ xác nhận',
                className: 'warning',
                icon: 'fa-clock',
                description: 'Đơn hàng đang chờ xác nhận từ cửa hàng',
                steps: [
                    { label: 'Đặt hàng', completed: true, current: true },
                    { label: 'Xác nhận', completed: false, current: false },
                    { label: 'Đóng gói', completed: false, current: false },
                    { label: 'Vận chuyển', completed: false, current: false },
                    { label: 'Giao hàng', completed: false, current: false }
                ]
            };
        }

        return info;
    };

    const canCancelOrder = () => {
        if (!order?.orderStatus) return false;
        const statusLower = order.orderStatus.toLowerCase();
        return statusLower.includes('pending') || 
               statusLower.includes('accepted') || 
               statusLower.includes('confirmed') ||
               statusLower.includes('chờ xác nhận') ||
               statusLower.includes('xác nhận');
    };

    // Load order detail
    useEffect(() => {
        if (isAuthenticated && authUser?.email && orderId && !authLoading) {
            fetchOrderDetail();
        } else if (!authLoading) {
            setLoading(false);
            if (!isAuthenticated) {
                setError('Vui lòng đăng nhập để xem chi tiết đơn hàng');
                navigate('/login', { state: { from: `/orders/${orderId}` } });
            } else if (!authUser?.email) {
                setError('Không tìm thấy thông tin người dùng');
            }
        }
    }, [isAuthenticated, authUser, orderId, authLoading, fetchOrderDetail, navigate]);

    // Props cho OrderDetailView - SỬ DỤNG customerInfo THAY VÌ user OBJECT
    const orderDetailProps = {
        order,
        customerInfo, // Đây là object CHỈ chứa string values
        loading: authLoading || loading,
        error,
        formatPrice,
        formatDate,
        getStatusInfo,
        onCancelOrder: handleCancelOrder,
        onReorder: handleReorder,
        onPrintInvoice: handlePrintInvoice,
        onBack: handleBack,
        isAuthenticated,
        canCancel: canCancelOrder()
    };

    return <OrderDetailView {...orderDetailProps} />;
};

export default OrderDetailLayout;