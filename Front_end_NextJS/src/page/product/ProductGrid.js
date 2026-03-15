// src/page/product/ProductGrid.js - FINAL VERSION
import React, { useState, useEffect } from 'react';
import {
    FaBars, FaTh, FaSearch, FaFilter, FaSort,
    FaChevronLeft, FaChevronRight, FaStar,
    FaHeart, FaCheck, FaTag, FaShoppingCart
} from 'react-icons/fa';
import AddToCartButton from '../../context/AddToCartButton';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

// CategorySidebar component
const CategorySidebar = ({ categories, activeCategory, onCategorySelect }) => (
    <div className="card mb-4 shadow-sm sticky-top" style={{ top: '20px' }}>
        <div className="card-header bg-primary text-white">
            <h5 className="mb-0">
                <FaTag className="mr-2" /> Danh mục
            </h5>
        </div>
        <div className="card-body p-0">
            <ul className="list-group list-group-flush">
                <li
                    className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center ${activeCategory === 0 ? 'active bg-primary text-white' : ''}`}
                    onClick={() => onCategorySelect(0, 'Tất cả')}
                    style={{ cursor: 'pointer', transition: 'all 0.3s' }}
                >
                    <span>
                        <FaTag className="mr-2" /> Tất cả sản phẩm
                    </span>
                    {activeCategory === 0 && <span className="badge badge-light badge-pill">✓</span>}
                </li>

                {categories && Array.isArray(categories) && categories.length > 0 ? (
                    categories.map(category => (
                        <li
                            key={category.categoryId}
                            className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center ${activeCategory === category.categoryId ? 'active bg-primary text-white' : ''}`}
                            onClick={() => onCategorySelect(category.categoryId, category.categoryName)}
                            style={{ cursor: 'pointer', transition: 'all 0.3s' }}
                        >
                            <span>
                                <FaTag className="mr-2" /> {category.categoryName}
                            </span>
                            {activeCategory === category.categoryId && <span className="badge badge-light badge-pill">✓</span>}
                        </li>
                    ))
                ) : (
                    <li className="list-group-item text-muted text-center py-3">
                        <small>Chưa có danh mục nào</small>
                    </li>
                )}
            </ul>
        </div>
        <div className="card-footer bg-light">
            <button
                className="btn btn-outline-primary btn-sm w-100"
                onClick={() => onCategorySelect(0, 'Tất cả')}
            >
                <i className="fas fa-redo mr-1"></i> Xem tất cả
            </button>
        </div>
    </div>
);

// ProductFilterBar component
const ProductFilterBar = ({ viewMode, setViewMode, filters, handleSortChange }) => (
    <div className="card mb-4 shadow-sm border-0">
        <div className="card-body py-3">
            <div className="row align-items-center">
                <div className="col-md-6">
                    <div className="d-flex align-items-center">
                        <FaFilter className="mr-2 text-primary" />
                        <strong className="text-dark">Bộ lọc:</strong>
                    </div>
                </div>

                <div className="col-md-6">
                    <div className="d-flex align-items-center justify-content-end">
                        <div className="mr-3">
                            <select
                                className="form-control form-control-sm border-primary"
                                onChange={handleSortChange}
                                value={`${filters.sortBy}-${filters.sortOrder}`}
                                style={{ minWidth: '200px' }}
                            >
                                <option value="productId-desc">Mới nhất</option>
                                <option value="productId-asc">Cũ nhất</option>
                                <option value="price-asc">Giá thấp đến cao</option>
                                <option value="price-desc">Giá cao đến thấp</option>
                                <option value="productName-asc">Tên A-Z</option>
                                <option value="productName-desc">Tên Z-A</option>
                            </select>
                        </div>

                        <div className="btn-group btn-group-sm" role="group">
                            <button
                                className={`btn ${viewMode === 'grid' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setViewMode('grid')}
                                title="Chế độ lưới"
                                style={{ width: '40px' }}
                            >
                                <FaTh />
                            </button>
                            <button
                                className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setViewMode('list')}
                                title="Chế độ danh sách"
                                style={{ width: '40px' }}
                            >
                                <FaBars />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

// WishlistButton component
const WishlistButton = ({ productId }) => {
    const [isWishlisted, setIsWishlisted] = useState(false);

    const handleWishlist = () => {
        setIsWishlisted(!isWishlisted);
        console.log('❤️ Wishlist:', productId, isWishlisted ? 'removed' : 'added');
        // Thực hiện API call ở đây
    };

    return (
        <button
            className={`btn ${isWishlisted ? 'btn-danger' : 'btn-outline-danger'} btn-sm`}
            onClick={handleWishlist}
            title={isWishlisted ? 'Xóa khỏi yêu thích' : 'Thêm vào yêu thích'}
            style={{ width: '40px' }}
        >
            <FaHeart className={isWishlisted ? 'text-white' : ''} />
        </button>
    );
};

// QuickViewButton component
const QuickViewButton = ({ productId }) => {
    return (
        <button
            className="btn btn-outline-info btn-sm"
            onClick={() => console.log('👁️ Quick view:', productId)}
            title="Xem nhanh"
            style={{ width: '40px' }}
        >
            <i className="fas fa-eye"></i>
        </button>
    );
};

const ProductGrid = ({
    // Data
    products = [],
    loading = false,
    error = null,
    pagination = {},
    filters = {},
    categories = [],

    // Functions
    onSearch = () => { },
    onCategoryFilter = () => { },
    onSort = () => { },
    onPageChange = () => { },
    onResetFilters = () => { },
    formatPrice = (price) => price,
    getImageUrl = (fileName) => fileName,
    calculateDiscountedPrice = (price, discount) => price,
    calculateDiscountPercentage = (price, discount) => 0,
    isNewProduct = () => false,
    getCategoryName = () => '',

    // Additional props
    showCategorySidebar = true
}) => {
    const [searchKeyword, setSearchKeyword] = useState(filters.keyword || '');
    const [viewMode, setViewMode] = useState('grid'); // 'grid' hoặc 'list'
    const [activeCategory, setActiveCategory] = useState(filters.categoryId || 0);
    const [showQuickView, setShowQuickView] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);

    const { cartCount } = useCart();
    const { isAuthenticated } = useAuth();

    // Xử lý tìm kiếm
    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchKeyword.trim()) {
            onSearch(searchKeyword.trim());
        } else {
            onSearch('');
        }
    };

    // Xử lý chọn category
    const handleCategorySelect = (categoryId, categoryName) => {
        setActiveCategory(categoryId);
        onCategoryFilter(categoryId, categoryName);
    };

    // Xử lý sắp xếp
    const handleSortChange = (e) => {
        const [sortBy, sortOrder] = e.target.value.split('-');
        onSort(sortBy, sortOrder);
    };

    // Clear search
    const handleClearSearch = () => {
        setSearchKeyword('');
        onSearch('');
    };

    // Xử lý quick view
    const handleQuickView = (product) => {
        setSelectedProduct(product);
        setShowQuickView(true);
    };

    // Tính rating stars
    const renderRating = (rating = 5) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;

        for (let i = 1; i <= 5; i++) {
            if (i <= fullStars) {
                stars.push(<FaStar key={i} size={12} className="text-warning" />);
            } else if (i === fullStars + 1 && hasHalfStar) {
                stars.push(
                    <div key={i} style={{ position: 'relative', width: '12px', height: '12px' }}>
                        <FaStar size={12} className="text-muted" />
                        <FaStar
                            size={12}
                            className="text-warning"
                            style={{
                                position: 'absolute',
                                left: 0,
                                width: '50%',
                                overflow: 'hidden'
                            }}
                        />
                    </div>
                );
            } else {
                stars.push(<FaStar key={i} size={12} className="text-muted" />);
            }
        }

        return (
            <div className="rating-stars d-flex align-items-center">
                {stars}
                <span className="ml-1 small text-muted">({rating.toFixed(1)})</span>
            </div>
        );
    };

    // Hàm tính phần trăm giảm giá an toàn
    const getSafeDiscountPercent = (price, discount) => {
        if (!price || price <= 0) return 0;
        if (!discount || discount <= 0) return 0;

        const validDiscount = Math.min(discount, price);
        const percent = (validDiscount / price) * 100;
        return Math.min(Math.round(percent), 99);
    };

    // Format stock status
    const formatStockStatus = (quantity) => {
        if (quantity > 10) return { text: 'Còn hàng', class: 'badge-success' };
        if (quantity > 0) return { text: 'Sắp hết hàng', class: 'badge-warning' };
        return { text: 'Hết hàng', class: 'badge-danger' };
    };

    // Render loading
    if (loading) {
        return (
            <section className="section-content padding-y bg-light min-vh-100">
                <div className="container">
                    <div className="row">
                        {showCategorySidebar && (
                            <div className="col-md-3">
                                <div className="card mb-4 shadow-sm">
                                    <div className="card-body">
                                        <div className="placeholder-glow">
                                            <div className="placeholder col-8 mb-3" style={{ height: '20px' }}></div>
                                            {[1, 2, 3, 4, 5].map(i => (
                                                <div key={i} className="placeholder col-12 mb-2" style={{ height: '30px' }}></div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className={showCategorySidebar ? "col-md-9" : "col-12"}>
                            <div className="text-center py-5 my-5">
                                <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }} role="status">
                                    <span className="sr-only">Loading...</span>
                                </div>
                                <p className="mt-3 text-muted">Đang tải sản phẩm...</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    // Render error
    if (error) {
        return (
            <section className="section-content padding-y">
                <div className="container">
                    <div className="row">
                        {showCategorySidebar && (
                            <div className="col-md-3">
                                <CategorySidebar
                                    categories={categories}
                                    activeCategory={activeCategory}
                                    onCategorySelect={handleCategorySelect}
                                />
                            </div>
                        )}

                        <div className={showCategorySidebar ? "col-md-9" : "col-12"}>
                            <div className="alert alert-danger alert-dismissible fade show shadow-sm" role="alert">
                                <h4 className="alert-heading">
                                    <i className="fas fa-exclamation-triangle mr-2"></i>Lỗi!
                                </h4>
                                <p className="mb-2">{error}</p>
                                <hr />
                                <div className="d-flex mt-3">
                                    <button className="btn btn-primary mr-2" onClick={onResetFilters}>
                                        <i className="fas fa-redo mr-1"></i>Thử lại
                                    </button>
                                    <button className="btn btn-outline-secondary" onClick={() => window.location.reload()}>
                                        <i className="fas fa-sync-alt mr-1"></i>Tải lại trang
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="section-content padding-y bg-light min-vh-100">
            <div className="container">
                {/* ============================ SEARCH BAR ================================= */}
                <div className="card mb-4 shadow-sm border-0">
                    <div className="card-body p-3">
                        <form onSubmit={handleSearchSubmit}>
                            <div className="input-group input-group-lg">
                                <div className="input-group-prepend">
                                    <span className="input-group-text bg-white border-primary">
                                        <FaSearch className="text-primary" />
                                    </span>
                                </div>
                                <input
                                    type="text"
                                    className="form-control form-control-lg border-primary border-left-0"
                                    placeholder="Tìm kiếm sản phẩm theo tên, mô tả..."
                                    value={searchKeyword}
                                    onChange={(e) => setSearchKeyword(e.target.value)}
                                />
                                <div className="input-group-append">
                                    {searchKeyword && (
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary border-primary"
                                            onClick={handleClearSearch}
                                            title="Xóa tìm kiếm"
                                        >
                                            <i className="fas fa-times"></i>
                                        </button>
                                    )}
                                    <button className="btn btn-primary btn-lg" type="submit">
                                        <FaSearch className="mr-2" /> Tìm kiếm
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>

                <div className="row">
                    {/* ============================ CATEGORY SIDEBAR ================================= */}
                    {showCategorySidebar && (
                        <div className="col-md-3 d-none d-md-block">
                            <CategorySidebar
                                categories={categories}
                                activeCategory={activeCategory}
                                onCategorySelect={handleCategorySelect}
                            />

                            {/* Mobile Category Dropdown */}
                            <div className="d-block d-md-none mb-4">
                                <div className="card shadow-sm">
                                    <div className="card-body">
                                        <label className="form-label font-weight-bold">Danh mục:</label>
                                        <select
                                            className="form-control form-control-lg"
                                            value={activeCategory}
                                            onChange={(e) => {
                                                const categoryId = parseInt(e.target.value);
                                                const category = categories.find(c => c.categoryId === categoryId);
                                                handleCategorySelect(categoryId, category?.categoryName);
                                            }}
                                        >
                                            <option value="0">Tất cả sản phẩm</option>
                                            {Array.isArray(categories) && categories.map(category => (
                                                <option key={category.categoryId} value={category.categoryId}>
                                                    {category.categoryName}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Cart Summary */}
                            <div className="card shadow-sm border-0 mb-4">
                                <div className="card-body">
                                    <h6 className="card-title text-dark">
                                        <FaShoppingCart className="mr-2 text-primary" />
                                        Giỏ hàng của bạn
                                    </h6>
                                    <p className="card-text small text-muted mb-2">
                                        Hiện có <span className="text-primary font-weight-bold">{cartCount}</span> sản phẩm trong giỏ
                                    </p>
                                    {isAuthenticated ? (
                                        <a href="/cart" className="btn btn-primary btn-sm btn-block">
                                            <FaShoppingCart className="mr-1" /> Xem giỏ hàng
                                        </a>
                                    ) : (
                                        <a href="/login" className="btn btn-outline-primary btn-sm btn-block">
                                            <i className="fas fa-sign-in-alt mr-1"></i> Đăng nhập để xem giỏ
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ============================ PRODUCT CONTENT ================================= */}
                    <div className={showCategorySidebar ? "col-md-9" : "col-12"}>
                        {/* Filter Bar */}
                        <ProductFilterBar
                            viewMode={viewMode}
                            setViewMode={setViewMode}
                            filters={filters}
                            handleSortChange={handleSortChange}
                        />

                        {/* Category Breadcrumb */}
                        <nav aria-label="breadcrumb" className="mb-4">
                            <ol className="breadcrumb bg-white p-3 rounded shadow-sm">
                                <li className="breadcrumb-item">
                                    <a href="/" className="text-decoration-none text-dark">
                                        <i className="fas fa-home mr-1"></i>Trang chủ
                                    </a>
                                </li>
                                <li className="breadcrumb-item">
                                    <a
                                        href="#"
                                        className="text-decoration-none text-dark"
                                        onClick={(e) => { e.preventDefault(); handleCategorySelect(0, 'Tất cả'); }}
                                    >
                                        Sản phẩm
                                    </a>
                                </li>
                                {activeCategory > 0 && (
                                    <li className="breadcrumb-item active" aria-current="page">
                                        {getCategoryName(activeCategory)}
                                    </li>
                                )}
                                {filters.keyword && (
                                    <li className="breadcrumb-item active" aria-current="page">
                                        Kết quả tìm kiếm: "{filters.keyword}"
                                    </li>
                                )}
                            </ol>
                        </nav>

                        {/* Product Count Header */}
                        <div className="d-flex justify-content-between align-items-center mb-4 bg-white p-3 rounded shadow-sm">
                            <div>
                                <h5 className="mb-0 text-dark">
                                    <strong className="text-primary">{pagination.totalElements || 0}</strong> sản phẩm
                                    {activeCategory > 0 && (
                                        <span className="text-primary"> trong {getCategoryName(activeCategory)}</span>
                                    )}
                                </h5>
                            </div>

                            <div className="text-muted small">
                                Trang {pagination.pageNumber} / {pagination.totalPages}
                            </div>
                        </div>

                        {/* ============================ PRODUCT LIST/GRID ================================= */}
                        {products.length === 0 ? (
                            <div className="text-center py-5 my-5 bg-white rounded shadow-sm">
                                <div className="mb-4">
                                    <i className="fas fa-box-open fa-4x text-muted opacity-50"></i>
                                </div>
                                <h3 className="text-muted mb-3">Không tìm thấy sản phẩm nào</h3>
                                <p className="text-muted mb-4">
                                    {filters.keyword ? `Không có kết quả cho "${filters.keyword}"` : 'Danh mục này hiện chưa có sản phẩm'}
                                </p>
                                <button className="btn btn-primary btn-lg" onClick={onResetFilters}>
                                    <i className="fas fa-redo mr-2"></i>Hiển thị tất cả sản phẩm
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className={`row ${viewMode === 'list' ? 'product-list-view' : ''}`}>
                                    {products.map((product) => {
                                        const discountedPrice = calculateDiscountedPrice(product.price, product.discount);
                                        const discountPercent = calculateDiscountPercentage(product.price, product.discount) ||
                                            getSafeDiscountPercent(product.price, product.discount);
                                        const stockStatus = formatStockStatus(product.quantity);
                                        const isNew = isNewProduct(product);

                                        return (
                                            <div
                                                key={product.productId}
                                                className={viewMode === 'grid' ? 'col-6 col-md-4 col-lg-3 mb-4' : 'col-12 mb-4'}
                                            >
                                                <div className="card h-100 product-card border-0 shadow-sm hover-shadow-lg transition-all"
                                                    onMouseEnter={(e) => {
                                                        e.currentTarget.style.transform = 'translateY(-5px)';
                                                        e.currentTarget.style.boxShadow = '0 10px 20px rgba(0,0,0,0.1)';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.currentTarget.style.transform = 'translateY(0)';
                                                        e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
                                                    }}
                                                    style={{
                                                        transition: 'all 0.3s ease',
                                                        borderRadius: '10px',
                                                        overflow: 'hidden'
                                                    }}
                                                >
                                                    {/* Product Image & Badges */}
                                                    <div className="position-relative overflow-hidden"
                                                        style={{
                                                            height: viewMode === 'grid' ? '200px' : '150px',
                                                            backgroundColor: '#f8f9fa'
                                                        }}>
                                                        {/* Badges */}
                                                        <div className="position-absolute top-0 left-0 right-0 p-2 d-flex justify-content-between">
                                                            {isNew && (
                                                                <span className="badge badge-danger px-2 py-1" style={{ fontSize: '11px' }}>
                                                                    MỚI
                                                                </span>
                                                            )}
                                                            {product.discount && product.discount > 0 && (
                                                                <span className="badge badge-warning px-2 py-1" style={{ fontSize: '11px' }}>
                                                                    -{product.discount}%
                                                                </span>
                                                            )}
                                                        </div>

                                                        {/* Product Image */}
                                                        <img
                                                            src={getImageUrl(product.image)}
                                                            className="card-img-top h-100 w-100"
                                                            alt={product.productName}
                                                            style={{
                                                                objectFit: 'cover',
                                                                transition: 'transform 0.5s ease',
                                                                cursor: 'pointer'
                                                            }}
                                                            onError={(e) => {
                                                                e.target.onerror = null;
                                                                e.target.src = require('../../assets/images/items/1.jpg');
                                                            }}
                                                            onClick={() => handleQuickView(product)}
                                                        />

                                                        {/* Quick Actions */}
                                                        <div className="position-absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/50 to-transparent">
                                                            <div className="d-flex justify-content-center gap-2">
                                                                <QuickViewButton productId={product.productId} />
                                                                <WishlistButton productId={product.productId} />
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Product Info */}
                                                    <div className="card-body d-flex flex-column p-3">
                                                        {/* Category Tag */}
                                                        <div className="mb-2">
                                                            <span className="badge badge-light text-muted small">
                                                                {product.categoryName || 'Uncategorized'}
                                                            </span>
                                                        </div>

                                                        {/* Product Name */}
                                                        <h6 className="card-title mb-2">
                                                            <a
                                                                href={`/product/${product.productId}`}
                                                                className="text-dark text-decoration-none hover-text-primary"
                                                                style={{
                                                                    fontSize: viewMode === 'grid' ? '14px' : '16px',
                                                                    fontWeight: '600'
                                                                }}
                                                            >
                                                                {product.productName || 'Chưa có tên sản phẩm'}
                                                            </a>
                                                        </h6>

                                                        {/* Rating */}
                                                        {viewMode === 'grid' ? (
                                                            <div className="mb-2">
                                                                {renderRating(product.rating || 5)}
                                                            </div>
                                                        ) : null}

                                                        {/* Price */}
                                                        <div className="price-wrap my-2">
                                                            {product.discount && product.discount > 0 ? (
                                                                <>
                                                                    <div className="d-flex align-items-center">
                                                                        <strong className="price h5 text-danger mr-2 mb-0">
                                                                            {formatPrice(product.specialPrice)}
                                                                        </strong>
                                                                        <small className="text-muted">
                                                                            <del>{formatPrice(product.price)}</del>
                                                                        </small>
                                                                    </div>
                                                                    <div className="text-success small mt-1">
                                                                        <i className="fas fa-money-bill-wave mr-1"></i>
                                                                        Giảm {product.discount}% ({formatPrice(product.discountAmount)})
                                                                    </div>
                                                                </>
                                                            ) : (
                                                                <strong className="price h4 text-primary">
                                                                    {formatPrice(product.price)}
                                                                </strong>
                                                            )}
                                                        </div>
                                                        {/* Description (only in list view) */}
                                                        {viewMode === 'list' && (
                                                            <p className="card-text small text-muted mb-3 flex-grow-1">
                                                                {product.description ?
                                                                    (product.description.length > 120 ?
                                                                        `${product.description.substring(0, 120)}...` :
                                                                        product.description) :
                                                                    'Chưa có mô tả sản phẩm'}
                                                            </p>
                                                        )}

                                                        {/* Stock & ID */}
                                                        <div className="mt-auto pt-2 border-top">
                                                            <div className="d-flex justify-content-between align-items-center">
                                                                <span className={`badge ${stockStatus.class} px-2 py-1`}>
                                                                    <FaCheck size={10} className="mr-1" />
                                                                    {stockStatus.text}
                                                                </span>

                                                                {/* Hiển thị số lượng trong giỏ nếu có */}
                                                                {product.inCartQuantity > 0 && (
                                                                    <small className="text-info">
                                                                        <FaShoppingCart size={12} className="mr-1" />
                                                                        Đã có: {product.inCartQuantity}
                                                                    </small>
                                                                )}

                                                                <small className="text-muted">
                                                                    ID: {product.productId}
                                                                </small>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Add to Cart Button */}
                                                    <div className="card-footer bg-white border-top-0 p-3">
                                                        <div className="d-flex gap-2">
                                                            <div className="flex-grow-1">
                                                                <AddToCartButton
                                                                    product={product}
                                                                    className="w-100"
                                                                    size="sm"
                                                                    showIcon={true}
                                                                    showText={true}
                                                                    variant="primary"
                                                                    onSuccess={(result) => {
                                                                        console.log('✅ Thêm vào giỏ thành công:', result);
                                                                        // Thêm toast notification ở đây
                                                                    }}
                                                                    onError={(errorMsg) => {
                                                                        console.error('❌ Lỗi thêm vào giỏ:', errorMsg);
                                                                        // Thêm error toast ở đây
                                                                    }}
                                                                />
                                                            </div>
                                                            {viewMode === 'list' && (
                                                                <WishlistButton productId={product.productId} />
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* ============================ PAGINATION ================================= */}
                                {pagination.totalPages > 1 && (
                                    <nav className="mb-5 mt-4" aria-label="Page navigation">
                                        <ul className="pagination justify-content-center">
                                            <li className={`page-item ${pagination.pageNumber <= 1 ? 'disabled' : ''}`}>
                                                <button
                                                    className="page-link"
                                                    onClick={() => onPageChange(pagination.pageNumber - 1)}
                                                    disabled={pagination.pageNumber <= 1}
                                                    style={{ minWidth: '80px' }}
                                                >
                                                    <FaChevronLeft /> Trước
                                                </button>
                                            </li>

                                            {/* Page Numbers */}
                                            {(() => {
                                                const pages = [];
                                                const totalPages = pagination.totalPages;
                                                const currentPage = pagination.pageNumber;
                                                const maxVisible = 5;

                                                let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
                                                let endPage = Math.min(totalPages, startPage + maxVisible - 1);

                                                if (endPage - startPage + 1 < maxVisible) {
                                                    startPage = Math.max(1, endPage - maxVisible + 1);
                                                }

                                                if (startPage > 1) {
                                                    pages.push(
                                                        <li key={1} className="page-item">
                                                            <button className="page-link" onClick={() => onPageChange(1)}>1</button>
                                                        </li>
                                                    );
                                                    if (startPage > 2) {
                                                        pages.push(
                                                            <li key="dots1" className="page-item disabled">
                                                                <span className="page-link">...</span>
                                                            </li>
                                                        );
                                                    }
                                                }

                                                for (let i = startPage; i <= endPage; i++) {
                                                    pages.push(
                                                        <li key={i} className={`page-item ${currentPage === i ? 'active' : ''}`}>
                                                            <button
                                                                className="page-link"
                                                                onClick={() => onPageChange(i)}
                                                                style={{ minWidth: '40px' }}
                                                            >
                                                                {i}
                                                            </button>
                                                        </li>
                                                    );
                                                }

                                                if (endPage < totalPages) {
                                                    if (endPage < totalPages - 1) {
                                                        pages.push(
                                                            <li key="dots2" className="page-item disabled">
                                                                <span className="page-link">...</span>
                                                            </li>
                                                        );
                                                    }
                                                    pages.push(
                                                        <li key={totalPages} className="page-item">
                                                            <button className="page-link" onClick={() => onPageChange(totalPages)}>
                                                                {totalPages}
                                                            </button>
                                                        </li>
                                                    );
                                                }

                                                return pages;
                                            })()}

                                            <li className={`page-item ${pagination.pageNumber >= pagination.totalPages ? 'disabled' : ''}`}>
                                                <button
                                                    className="page-link"
                                                    onClick={() => onPageChange(pagination.pageNumber + 1)}
                                                    disabled={pagination.pageNumber >= pagination.totalPages}
                                                    style={{ minWidth: '80px' }}
                                                >
                                                    Sau <FaChevronRight />
                                                </button>
                                            </li>
                                        </ul>

                                        <div className="text-center text-muted small mt-3">
                                            <span className="bg-light px-3 py-1 rounded">
                                                Trang {pagination.pageNumber} / {pagination.totalPages}
                                                <span className="mx-2">|</span>
                                                Tổng cộng {pagination.totalElements} sản phẩm
                                            </span>
                                        </div>
                                    </nav>
                                )}
                            </>
                        )}

                        {/* ============================ FEEDBACK SECTION ================================= */}
                        {products.length > 0 && (
                            <div className="card text-center bg-white border-0 shadow-sm mt-5">
                                <div className="card-body py-5">
                                    <h4 className="card-title mb-3 text-dark">
                                        <i className="fas fa-comment-dots text-primary mr-2"></i>
                                        Bạn đã tìm thấy sản phẩm mong muốn?
                                    </h4>
                                    <p className="card-text mb-4 text-muted">
                                        Phản hồi của bạn giúp chúng tôi cải thiện tốt hơn
                                    </p>
                                    <div className="d-flex justify-content-center gap-3">
                                        <button className="btn btn-success btn-lg px-4">
                                            <i className="fas fa-thumbs-up mr-2"></i>Có, tôi đã tìm thấy
                                        </button>
                                        <button className="btn btn-outline-primary btn-lg px-4">
                                            <i className="fas fa-comment-dots mr-2"></i>Cần hỗ trợ thêm
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Back to Top Button */}
                        <div className="text-center mt-4">
                            <button
                                className="btn btn-outline-primary btn-sm"
                                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                            >
                                <i className="fas fa-arrow-up mr-1"></i> Lên đầu trang
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick View Modal */}
            {showQuickView && selectedProduct && (
                <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">{selectedProduct.productName}</h5>
                                <button type="button" className="close" onClick={() => setShowQuickView(false)}>
                                    <span>&times;</span>
                                </button>
                            </div>
                            <div className="modal-body">
                                {/* Quick view content */}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
};

export default ProductGrid;