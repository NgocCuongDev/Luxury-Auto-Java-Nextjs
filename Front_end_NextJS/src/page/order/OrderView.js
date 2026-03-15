import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
    FaShoppingBag, 
    FaHistory, 
    FaTruck, 
    FaCheckCircle, 
    FaTimesCircle,
    FaSpinner,
    FaEye,
    FaFileInvoiceDollar,
    FaCalendarAlt,
    FaCreditCard,
    FaBox,
    FaFilter,
    FaSort,
    FaRedo
} from 'react-icons/fa';

const OrderView = ({
    orders = [],
    loading = false,
    error = null,
    pagination = {},
    authLoading = false,
    formatPrice = (price) => price,
    formatDate = (date) => date,
    getStatusBadge = () => ({ text: '', className: '' }),
    handlePageChange = () => {},
    handleSizeChange = () => {},
    refreshOrders = () => {},
    isAuthenticated = false
}) => {
    const [filterStatus, setFilterStatus] = useState('all');
    const [sortBy, setSortBy] = useState('date');
    const [sortOrder, setSortOrder] = useState('desc');

    // Lọc và sắp xếp orders
    const filteredAndSortedOrders = React.useMemo(() => {
        let result = [...orders];

        // Lọc theo status
        if (filterStatus !== 'all') {
            result = result.filter(order => {
                const status = order.orderStatus?.toLowerCase();
                switch (filterStatus) {
                    case 'confirmed':
                        return status === 'order accepted !' || status === 'accepted' || status === 'confirmed';
                    case 'processing':
                        return status === 'processing' || status === 'packaging';
                    case 'shipped':
                        return status === 'shipped' || status === 'delivering';
                    case 'delivered':
                        return status === 'delivered' || status === 'completed';
                    case 'cancelled':
                        return status === 'cancelled' || status === 'canceled';
                    default:
                        return true;
                }
            });
        }

        // Sắp xếp
        result.sort((a, b) => {
            let aValue, bValue;
            
            switch (sortBy) {
                case 'date':
                    aValue = new Date(a.orderDate || a.createdAt);
                    bValue = new Date(b.orderDate || b.createdAt);
                    break;
                case 'price':
                    aValue = a.totalAmount || 0;
                    bValue = b.totalAmount || 0;
                    break;
                case 'status':
                    aValue = a.orderStatus || '';
                    bValue = b.orderStatus || '';
                    break;
                default:
                    aValue = a.orderId || 0;
                    bValue = b.orderId || 0;
            }

            if (sortOrder === 'desc') {
                return bValue - aValue || new Date(b.orderDate) - new Date(a.orderDate);
            } else {
                return aValue - bValue || new Date(a.orderDate) - new Date(b.orderDate);
            }
        });

        return result;
    }, [orders, filterStatus, sortBy, sortOrder]);

    // Tính tổng số lượng items trong đơn hàng
    const getTotalItems = (order) => {
        if (!order.orderItems || !Array.isArray(order.orderItems)) return 0;
        return order.orderItems.reduce((total, item) => total + (item.quantity || 1), 0);
    };

    // Render loading
    if (authLoading || loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }} role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3">Đang tải danh sách đơn hàng...</p>
            </div>
        );
    }

    // Render error
    if (error) {
        return (
            <section className="section-content padding-y">
                <div className="container">
                    <div className="alert alert-danger">
                        <h4>Lỗi tải đơn hàng</h4>
                        <p>{error}</p>
                        <button 
                            onClick={refreshOrders}
                            className="btn btn-primary"
                        >
                            <FaRedo className="mr-2" />
                            Thử lại
                        </button>
                    </div>
                </div>
            </section>
        );
    }

    // Render not authenticated
    if (!isAuthenticated) {
        return (
            <section className="section-content padding-y">
                <div className="container">
                    <div className="text-center py-5">
                        <div className="mb-4">
                            <FaHistory size={80} className="text-muted" />
                        </div>
                        <h3 className="text-muted mb-3">Vui lòng đăng nhập</h3>
                        <p className="text-muted mb-4">
                            Bạn cần đăng nhập để xem lịch sử đơn hàng của mình.
                        </p>
                        <Link to="/login" className="btn btn-primary btn-lg">
                            Đăng nhập ngay
                        </Link>
                    </div>
                </div>
            </section>
        );
    }

    // Render no orders
    if (!loading && filteredAndSortedOrders.length === 0) {
        return (
            <>
                {/* Header Section */}
                <section className="section-pagetop bg-gray">
                    <div className="container">
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <h2 className="title-page mb-2">
                                    <FaHistory className="mr-2" />
                                    Lịch sử đơn hàng
                                </h2>
                                <nav aria-label="breadcrumb" className="mt-3">
                                    <ol className="breadcrumb bg-transparent p-0">
                                        <li className="breadcrumb-item">
                                            <Link to="/" className="text-decoration-none">Trang chủ</Link>
                                        </li>
                                        <li className="breadcrumb-item">
                                            <Link to="/profile" className="text-decoration-none">Tài khoản</Link>
                                        </li>
                                        <li className="breadcrumb-item active" aria-current="page">Đơn hàng</li>
                                    </ol>
                                </nav>
                            </div>
                            <div className="text-right">
                                <span className="badge badge-primary badge-pill p-2" style={{ fontSize: '1.2rem' }}>
                                    <FaShoppingBag className="mr-2" />
                                    0 đơn hàng
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Content Section */}
                <section className="section-content padding-y">
                    <div className="container">
                        <div className="text-center py-5 my-5">
                            <div className="mb-4">
                                <FaShoppingBag size={80} className="text-muted" />
                            </div>
                            <h3 className="text-muted mb-3">Chưa có đơn hàng nào</h3>
                            <p className="text-muted mb-4">
                                Bạn chưa có đơn hàng nào. Hãy bắt đầu mua sắm để trải nghiệm!
                            </p>
                            <div className="d-flex justify-content-center gap-3">
                                <Link to="/product" className="btn btn-primary btn-lg">
                                    <FaShoppingBag className="mr-2" />
                                    Mua sắm ngay
                                </Link>
                                <Link to="/daily-deals" className="btn btn-outline-primary btn-lg">
                                    <FaTruck className="mr-2" />
                                    Deal hot
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            </>
        );
    }

    return (
        <>
            {/* ========================= SECTION PAGETOP ========================= */}
            <section className="section-pagetop bg-gray">
                <div className="container">
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <h2 className="title-page mb-2">
                                <FaHistory className="mr-2" />
                                Lịch sử đơn hàng
                            </h2>
                            <nav aria-label="breadcrumb" className="mt-3">
                                <ol className="breadcrumb bg-transparent p-0">
                                    <li className="breadcrumb-item">
                                        <Link to="/" className="text-decoration-none">Trang chủ</Link>
                                    </li>
                                    <li className="breadcrumb-item">
                                        <Link to="/profile" className="text-decoration-none">Tài khoản</Link>
                                    </li>
                                    <li className="breadcrumb-item active" aria-current="page">Đơn hàng</li>
                                </ol>
                            </nav>
                        </div>
                        <div className="text-right">
                            <span className="badge badge-primary badge-pill p-2" style={{ fontSize: '1.2rem' }}>
                                <FaShoppingBag className="mr-2" />
                                {pagination.totalElements || filteredAndSortedOrders.length} đơn hàng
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
                        {/* Sidebar Filters */}
                        <aside className="col-lg-3 mb-4 mb-lg-0">
                            <div className="card border-0 shadow-sm">
                                <div className="card-body">
                                    <h5 className="card-title mb-3">
                                        <FaFilter className="mr-2" />
                                        Bộ lọc
                                    </h5>
                                    
                                    {/* Status Filter */}
                                    <div className="mb-4">
                                        <h6 className="mb-3">Trạng thái</h6>
                                        <div className="list-group list-group-flush">
                                            {[
                                                { value: 'all', label: 'Tất cả', icon: FaHistory, count: orders.length },
                                                { value: 'confirmed', label: 'Đã xác nhận', icon: FaCheckCircle, 
                                                  count: orders.filter(o => o.orderStatus?.toLowerCase().includes('accepted') || o.orderStatus?.toLowerCase().includes('confirmed')).length },
                                                { value: 'processing', label: 'Đang xử lý', icon: FaSpinner,
                                                  count: orders.filter(o => o.orderStatus?.toLowerCase().includes('processing') || o.orderStatus?.toLowerCase().includes('packaging')).length },
                                                { value: 'shipped', label: 'Đang giao', icon: FaTruck,
                                                  count: orders.filter(o => o.orderStatus?.toLowerCase().includes('shipped') || o.orderStatus?.toLowerCase().includes('delivering')).length },
                                                { value: 'delivered', label: 'Đã giao', icon: FaBox,
                                                  count: orders.filter(o => o.orderStatus?.toLowerCase().includes('delivered') || o.orderStatus?.toLowerCase().includes('completed')).length },
                                                { value: 'cancelled', label: 'Đã hủy', icon: FaTimesCircle,
                                                  count: orders.filter(o => o.orderStatus?.toLowerCase().includes('cancelled') || o.orderStatus?.toLowerCase().includes('canceled')).length }
                                            ].map(filter => (
                                                <button
                                                    key={filter.value}
                                                    className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center ${filterStatus === filter.value ? 'active' : ''}`}
                                                    onClick={() => setFilterStatus(filter.value)}
                                                >
                                                    <div>
                                                        <filter.icon className={`mr-2 ${filterStatus === filter.value ? 'text-white' : 'text-primary'}`} />
                                                        {filter.label}
                                                    </div>
                                                    <span className={`badge ${filterStatus === filter.value ? 'badge-light' : 'badge-primary'}`}>
                                                        {filter.count}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Sort Options */}
                                    <div className="mb-3">
                                        <h6 className="mb-3">Sắp xếp theo</h6>
                                        <div className="btn-group w-100" role="group">
                                            <button
                                                type="button"
                                                className={`btn btn-outline-primary ${sortBy === 'date' ? 'active' : ''}`}
                                                onClick={() => setSortBy('date')}
                                            >
                                                <FaCalendarAlt className="mr-1" />
                                                Ngày
                                            </button>
                                            <button
                                                type="button"
                                                className={`btn btn-outline-primary ${sortBy === 'price' ? 'active' : ''}`}
                                                onClick={() => setSortBy('price')}
                                            >
                                                <FaFileInvoiceDollar className="mr-1" />
                                                Giá
                                            </button>
                                        </div>
                                        <div className="mt-2">
                                            <button
                                                type="button"
                                                className={`btn btn-sm ${sortOrder === 'desc' ? 'btn-primary' : 'btn-outline-primary'}`}
                                                onClick={() => setSortOrder('desc')}
                                            >
                                                <FaSort className="mr-1" />
                                                Mới nhất
                                            </button>
                                            <button
                                                type="button"
                                                className={`btn btn-sm ml-2 ${sortOrder === 'asc' ? 'btn-primary' : 'btn-outline-primary'}`}
                                                onClick={() => setSortOrder('asc')}
                                            >
                                                <FaSort className="mr-1" />
                                                Cũ nhất
                                            </button>
                                        </div>
                                    </div>

                                    {/* Refresh Button */}
                                    <button
                                        className="btn btn-outline-secondary btn-block mt-4"
                                        onClick={refreshOrders}
                                    >
                                        <FaRedo className="mr-2" />
                                        Làm mới
                                    </button>
                                </div>
                            </div>
                        </aside>

                        {/* Main Content */}
                        <main className="col-lg-9">
                            {/* Orders List */}
                            {filteredAndSortedOrders.map((order) => {
                                const statusBadge = getStatusBadge(order.orderStatus);
                                const totalItems = getTotalItems(order);

                                return (
                                    <article key={order.orderId || order.id} className="card border-0 shadow-sm mb-4">
                                        {/* Order Header */}
                                        <header className="card-header bg-white border-0">
                                            <div className="d-flex justify-content-between align-items-center">
                                                <div>
                                                    <strong className="d-inline-block mr-3">Mã đơn: #{order.orderId || order.id}</strong>
                                                    <span className="text-muted">
                                                        <FaCalendarAlt className="mr-1" />
                                                        {formatDate(order.orderDate)}
                                                    </span>
                                                </div>
                                                <div className="text-right">
                                                    <span className={`badge ${statusBadge.className} p-2`}>
                                                        {statusBadge.text}
                                                    </span>
                                                </div>
                                            </div>
                                        </header>
                                        
                                        <div className="card-body">
                                            {/* Order Summary */}
                                            <div className="row mb-3">
                                                <div className="col-md-6">
                                                    <div className="d-flex align-items-center mb-2">
                                                        <FaFileInvoiceDollar className="text-primary mr-2" />
                                                        <div>
                                                            <small className="text-muted d-block">Tổng tiền</small>
                                                            <h5 className="mb-0 text-primary font-weight-bold">
                                                                {formatPrice(order.totalAmount)}
                                                            </h5>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    <div className="d-flex align-items-center mb-2">
                                                        <FaBox className="text-primary mr-2" />
                                                        <div>
                                                            <small className="text-muted d-block">Số sản phẩm</small>
                                                            <h5 className="mb-0">{totalItems} sản phẩm</h5>
                                                        </div>
                                                    </div>
                                                </div>
                                                {order.payment && (
                                                    <div className="col-md-6">
                                                        <div className="d-flex align-items-center mb-2">
                                                            <FaCreditCard className="text-primary mr-2" />
                                                            <div>
                                                                <small className="text-muted d-block">Thanh toán</small>
                                                                <h6 className="mb-0">{order.payment.paymentMethod || 'COD'}</h6>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                                {order.orderItems && order.orderItems.length > 0 && (
                                                    <div className="col-md-6">
                                                        <div className="d-flex align-items-center mb-2">
                                                            <FaShoppingBag className="text-primary mr-2" />
                                                            <div>
                                                                <small className="text-muted d-block">Đơn hàng gồm</small>
                                                                <h6 className="mb-0">{order.orderItems.length} loại sản phẩm</h6>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Order Items Preview */}
                                            {order.orderItems && order.orderItems.length > 0 && (
                                                <div className="mb-3">
                                                    <h6 className="mb-2">Sản phẩm trong đơn:</h6>
                                                    <div className="d-flex flex-wrap">
                                                        {order.orderItems.slice(0, 3).map((item, idx) => (
                                                            <div key={idx} className="mr-3 mb-2">
                                                                <div className="d-flex align-items-center">
                                                                    {item.product?.image ? (
                                                                        <img
                                                                            src={`http://localhost:8080/api/public/products/image/${item.product.image}`}
                                                                            alt={item.product.productName}
                                                                            className="rounded"
                                                                            style={{ 
                                                                                width: '40px', 
                                                                                height: '40px', 
                                                                                objectFit: 'cover',
                                                                                marginRight: '8px'
                                                                            }}
                                                                        />
                                                                    ) : (
                                                                        <div className="rounded bg-light d-flex align-items-center justify-content-center"
                                                                            style={{ 
                                                                                width: '40px', 
                                                                                height: '40px',
                                                                                marginRight: '8px'
                                                                            }}>
                                                                            <FaBox className="text-muted" />
                                                                        </div>
                                                                    )}
                                                                    <div>
                                                                        <small className="d-block" style={{ maxWidth: '200px' }}>
                                                                            {item.product?.productName || `Sản phẩm ${idx + 1}`}
                                                                        </small>
                                                                        <small className="text-muted">
                                                                            {item.quantity} × {formatPrice(item.orderedProductPrice || item.product?.price)}
                                                                        </small>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                        {order.orderItems.length > 3 && (
                                                            <div className="mb-2">
                                                                <span className="badge badge-light">
                                                                    +{order.orderItems.length - 3} sản phẩm khác
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Action Buttons */}
                                            <div className="d-flex justify-content-between align-items-center border-top pt-3">
                                                <div>
                                                    <button className="btn btn-outline-primary btn-sm">
                                                        <FaTruck className="mr-1" />
                                                        Theo dõi đơn hàng
                                                    </button>
                                                    <button className="btn btn-outline-secondary btn-sm ml-2">
                                                        <FaFileInvoiceDollar className="mr-1" />
                                                        Xuất hóa đơn
                                                    </button>
                                                </div>
                                                <div>
                                                    <Link 
                                                        to={`/orders/${order.orderId || order.id}`}
                                                        className="btn btn-primary"
                                                    >
                                                        <FaEye className="mr-2" />
                                                        Xem chi tiết
                                                    </Link>
                                                    {order.orderStatus?.toLowerCase() === 'order accepted !' && (
                                                        <button className="btn btn-outline-danger btn-sm ml-2">
                                                            <FaTimesCircle className="mr-1" />
                                                            Hủy đơn
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}

                            {/* Pagination */}
                            {pagination.totalPages > 1 && (
                                <nav aria-label="Page navigation" className="mt-4">
                                    <ul className="pagination justify-content-center">
                                        <li className={`page-item ${pagination.page === 0 ? 'disabled' : ''}`}>
                                            <button 
                                                className="page-link" 
                                                onClick={() => handlePageChange(pagination.page - 1)}
                                            >
                                                Trước
                                            </button>
                                        </li>
                                        
                                        {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                                            let pageNum;
                                            if (pagination.totalPages <= 5) {
                                                pageNum = i;
                                            } else if (pagination.page <= 2) {
                                                pageNum = i;
                                            } else if (pagination.page >= pagination.totalPages - 3) {
                                                pageNum = pagination.totalPages - 5 + i;
                                            } else {
                                                pageNum = pagination.page - 2 + i;
                                            }
                                            
                                            return (
                                                <li key={pageNum} className={`page-item ${pagination.page === pageNum ? 'active' : ''}`}>
                                                    <button 
                                                        className="page-link" 
                                                        onClick={() => handlePageChange(pageNum)}
                                                    >
                                                        {pageNum + 1}
                                                    </button>
                                                </li>
                                            );
                                        })}
                                        
                                        <li className={`page-item ${pagination.page === pagination.totalPages - 1 ? 'disabled' : ''}`}>
                                            <button 
                                                className="page-link" 
                                                onClick={() => handlePageChange(pagination.page + 1)}
                                            >
                                                Sau
                                            </button>
                                        </li>
                                    </ul>
                                    
                                    {/* Page Size Selector */}
                                    <div className="text-center mt-2">
                                        <small className="text-muted mr-2">Hiển thị:</small>
                                        <select 
                                            className="form-select form-select-sm d-inline-block w-auto"
                                            value={pagination.size}
                                            onChange={(e) => handleSizeChange(parseInt(e.target.value))}
                                        >
                                            <option value="5">5 đơn/trang</option>
                                            <option value="10">10 đơn/trang</option>
                                            <option value="20">20 đơn/trang</option>
                                            <option value="50">50 đơn/trang</option>
                                        </select>
                                    </div>
                                </nav>
                            )}

                            {/* Order Stats */}
                            <div className="card border-0 shadow-sm mt-4">
                                <div className="card-body">
                                    <h5 className="card-title mb-3">
                                        <FaHistory className="mr-2" />
                                        Thống kê đơn hàng
                                    </h5>
                                    <div className="row text-center">
                                        <div className="col-md-3 mb-3">
                                            <div className="p-3 bg-light rounded">
                                                <h3 className="text-primary mb-1">
                                                    {pagination.totalElements || orders.length}
                                                </h3>
                                                <small className="text-muted">Tổng đơn hàng</small>
                                            </div>
                                        </div>
                                        <div className="col-md-3 mb-3">
                                            <div className="p-3 bg-light rounded">
                                                <h3 className="text-success mb-1">
                                                    {orders.filter(o => o.orderStatus?.toLowerCase().includes('delivered') || 
                                                                      o.orderStatus?.toLowerCase().includes('completed')).length}
                                                </h3>
                                                <small className="text-muted">Đã giao</small>
                                            </div>
                                        </div>
                                        <div className="col-md-3 mb-3">
                                            <div className="p-3 bg-light rounded">
                                                <h3 className="text-warning mb-1">
                                                    {orders.filter(o => o.orderStatus?.toLowerCase().includes('processing') || 
                                                                      o.orderStatus?.toLowerCase().includes('packaging')).length}
                                                </h3>
                                                <small className="text-muted">Đang xử lý</small>
                                            </div>
                                        </div>
                                        <div className="col-md-3 mb-3">
                                            <div className="p-3 bg-light rounded">
                                                <h3 className="text-danger mb-1">
                                                    {orders.filter(o => o.orderStatus?.toLowerCase().includes('cancelled') || 
                                                                      o.orderStatus?.toLowerCase().includes('canceled')).length}
                                                </h3>
                                                <small className="text-muted">Đã hủy</small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </main>
                    </div>
                </div>
            </section>
            {/* ========================= SECTION CONTENT END// ========================= */}
        </>
    );
};

export default OrderView;