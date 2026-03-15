import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { GET_USER_ORDERS } from '../_service/apiService';
import OrderView from '../page/order/OrderView';

const OrderLayout = () => {
    const { user, isAuthenticated, loading: authLoading } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [pagination, setPagination] = useState({
        page: 0,
        size: 10,
        totalElements: 0,
        totalPages: 0
    });

    // Hàm fetch orders
    const fetchOrders = async (page = 0, size = 10) => {
        if (!isAuthenticated || !user?.email) {
            setError('Vui lòng đăng nhập để xem đơn hàng');
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);
            
            const response = await GET_USER_ORDERS(user.email, page, size);
            
            // Xử lý response từ API
            if (Array.isArray(response)) {
                // Nếu API trả về array trực tiếp
                setOrders(response);
                setPagination({
                    page,
                    size,
                    totalElements: response.length,
                    totalPages: 1
                });
            } else if (response.content && Array.isArray(response.content)) {
                // Nếu API trả về pagination object
                setOrders(response.content);
                setPagination({
                    page: response.pageNumber || page,
                    size: response.pageSize || size,
                    totalElements: response.totalElements || 0,
                    totalPages: response.totalPages || 1
                });
            } else {
                setOrders([]);
            }
        } catch (err) {
            console.error('Error fetching orders:', err);
            setError(err.message || 'Không thể tải danh sách đơn hàng');
            setOrders([]);
        } finally {
            setLoading(false);
        }
    };

    // Hàm xử lý phân trang
    const handlePageChange = (newPage) => {
        if (newPage >= 0 && newPage < pagination.totalPages) {
            fetchOrders(newPage, pagination.size);
        }
    };

    // Hàm xử lý thay đổi số lượng items mỗi trang
    const handleSizeChange = (newSize) => {
        fetchOrders(0, newSize);
    };

    // Hàm refresh orders
    const refreshOrders = () => {
        fetchOrders(pagination.page, pagination.size);
    };

    // Load orders khi component mount hoặc user thay đổi
    useEffect(() => {
        if (isAuthenticated && user?.email && !authLoading) {
            fetchOrders();
        } else if (!authLoading) {
            setLoading(false);
            setError('Vui lòng đăng nhập để xem đơn hàng');
        }
    }, [isAuthenticated, user, authLoading]);

    // Format price helper
    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(price || 0);
    };

    // Format date helper
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Get order status badge style
    const getStatusBadge = (status) => {
        switch (status?.toLowerCase()) {
            case 'order accepted !':
            case 'accepted':
            case 'confirmed':
                return { text: 'Đã xác nhận', className: 'badge-success' };
            case 'processing':
            case 'packaging':
                return { text: 'Đang xử lý', className: 'badge-info' };
            case 'shipped':
            case 'delivering':
                return { text: 'Đang giao hàng', className: 'badge-primary' };
            case 'delivered':
            case 'completed':
                return { text: 'Đã giao hàng', className: 'badge-success' };
            case 'cancelled':
            case 'canceled':
                return { text: 'Đã hủy', className: 'badge-danger' };
            default:
                return { text: status || 'Chờ xác nhận', className: 'badge-secondary' };
        }
    };

    // Props truyền xuống OrderView
    const orderViewProps = {
        orders,
        loading,
        error,
        pagination,
        authLoading,
        formatPrice,
        formatDate,
        getStatusBadge,
        handlePageChange,
        handleSizeChange,
        refreshOrders,
        isAuthenticated
    };

    return <OrderView {...orderViewProps} />;
};

export default OrderLayout;