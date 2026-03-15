// pages/SearchResultsPage.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { SEARCH_PRODUCTS, GET_PRODUCTS_BY_CATEGORY, GET_ALL } from '../../_service/apiService';
import SearchBar from './SearchBar';
import ProductCard from './ProductCard';
import FilterSidebar from './FilterSidebar';
import { FiGrid, FiList, FiFilter, FiX } from 'react-icons/fi';
import { debounce } from 'lodash';

const SearchResultsPage = () => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
    const [showFilters, setShowFilters] = useState(false);
    const [pagination, setPagination] = useState({
        pageNumber: 0,
        pageSize: 20,
        totalElements: 0,
        totalPages: 0,
        lastPage: false
    });
    const [searchParams, setSearchParams] = useState({
        keyword: '',
        categoryId: null,
        minPrice: 0,
        maxPrice: 10000000,
        sortBy: 'productId',
        sortOrder: 'desc'
    });
    const [filters, setFilters] = useState({
        priceRange: [0, 10000000],
        discountOnly: false,
        inStockOnly: true,
        rating: null
    });

    const location = useLocation();
    const navigate = useNavigate();

    // Parse URL parameters
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const newSearchParams = {
            keyword: params.get('q') || '',
            categoryId: params.get('category') ? parseInt(params.get('category')) : null,
            minPrice: params.get('minPrice') ? parseInt(params.get('minPrice')) : 0,
            maxPrice: params.get('maxPrice') ? parseInt(params.get('maxPrice')) : 10000000,
            sortBy: params.get('sortBy') || 'productId',
            sortOrder: params.get('sortOrder') || 'desc'
        };
        
        setSearchParams(newSearchParams);
        loadProducts(newSearchParams);
    }, [location]);

    const loadProducts = async (params) => {
        setLoading(true);
        setError(null);
        
        try {
            let response;
            
            if (params.keyword) {
                // Search by keyword
                response = await SEARCH_PRODUCTS(
                    params.keyword,
                    params.pageNumber || 0,
                    params.pageSize || 20
                );
            } else if (params.categoryId) {
                // Search by category
                response = await GET_PRODUCTS_BY_CATEGORY(
                    params.categoryId,
                    params.pageNumber || 0,
                    params.pageSize || 20
                );
            } else {
                // Default: get all products
                response = await GET_ALL('/public/products', {
                    pageNumber: params.pageNumber || 0,
                    pageSize: params.pageSize || 20,
                    sortBy: params.sortBy,
                    sortOrder: params.sortOrder
                });
            }
            
            setProducts(response.content || []);
            setFilteredProducts(response.content || []);
            setPagination({
                pageNumber: response.pageNumber || 0,
                pageSize: response.pageSize || 20,
                totalElements: response.totalElements || 0,
                totalPages: response.totalPages || 0,
                lastPage: response.lastPage || false
            });
            
            // Update filters with actual price range
            if (response.content && response.content.length > 0) {
                const prices = response.content.map(p => p.specialPrice || p.price);
                const minPrice = Math.min(...prices);
                const maxPrice = Math.max(...prices);
                setFilters(prev => ({
                    ...prev,
                    priceRange: [minPrice, maxPrice]
                }));
            }
            
        } catch (err) {
            console.error('Error loading products:', err);
            setError(err.message || 'Không thể tải sản phẩm');
            setProducts([]);
            setFilteredProducts([]);
        } finally {
            setLoading(false);
        }
    };

    // Apply filters
    const applyFilters = useCallback(
        debounce(() => {
            let result = [...products];
            
            // Price filter
            result = result.filter(product => {
                const price = product.specialPrice || product.price;
                return price >= filters.priceRange[0] && price <= filters.priceRange[1];
            });
            
            // Discount filter
            if (filters.discountOnly) {
                result = result.filter(product => product.discount > 0);
            }
            
            // Stock filter
            if (filters.inStockOnly) {
                result = result.filter(product => product.quantity > 0);
            }
            
            // Rating filter
            if (filters.rating) {
                // Assuming product has rating field
                result = result.filter(product => 
                    product.rating >= filters.rating
                );
            }
            
            setFilteredProducts(result);
        }, 300),
        [products, filters]
    );

    useEffect(() => {
        applyFilters();
    }, [filters, applyFilters]);

    const handleSearch = (params) => {
        const queryParams = new URLSearchParams();
        if (params.keyword) queryParams.append('q', params.keyword);
        if (params.categoryId) queryParams.append('category', params.categoryId);
        if (params.minPrice > 0) queryParams.append('minPrice', params.minPrice);
        if (params.maxPrice < 10000000) queryParams.append('maxPrice', params.maxPrice);
        queryParams.append('sortBy', params.sortBy);
        queryParams.append('sortOrder', params.sortOrder);
        
        navigate(`/search?${queryParams.toString()}`);
    };

    const handlePageChange = (newPage) => {
        const newParams = {
            ...searchParams,
            pageNumber: newPage
        };
        loadProducts(newParams);
        window.scrollTo(0, 0);
    };

    const handleSortChange = (sortBy, sortOrder) => {
        const newParams = {
            ...searchParams,
            sortBy,
            sortOrder,
            pageNumber: 0
        };
        setSearchParams(newParams);
        loadProducts(newParams);
    };

    const clearFilters = () => {
        setFilters({
            priceRange: [0, 10000000],
            discountOnly: false,
            inStockOnly: true,
            rating: null
        });
        setFilteredProducts(products);
    };

    const getActiveFilterCount = () => {
        let count = 0;
        if (filters.discountOnly) count++;
        if (filters.inStockOnly) count++;
        if (filters.rating) count++;
        if (filters.priceRange[0] > 0 || filters.priceRange[1] < 10000000) count++;
        return count;
    };

    if (error) {
        return (
            <div className="container py-5">
                <div className="alert alert-danger">
                    <h4>Lỗi tải dữ liệu</h4>
                    <p>{error}</p>
                    <button 
                        className="btn btn-primary"
                        onClick={() => window.location.reload()}
                    >
                        Thử lại
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="search-results-page">
            {/* Search Header */}
            <div className="search-header bg-light py-4">
                <div className="container">
                    <SearchBar 
                        onSearch={handleSearch}
                        showAdvanced={true}
                        placeholder="Tìm kiếm sản phẩm..."
                    />
                </div>
            </div>

            <div className="container py-4">
                <div className="row">
                    {/* Filters Sidebar (Desktop) */}
                    <div className="col-lg-3 d-none d-lg-block">
                        <FilterSidebar
                            filters={filters}
                            setFilters={setFilters}
                            onClear={clearFilters}
                            priceRange={filters.priceRange}
                        />
                    </div>

                    {/* Main Content */}
                    <div className="col-lg-9">
                        {/* Results Header */}
                        <div className="results-header mb-4">
                            <div className="d-flex justify-content-between align-items-center">
                                <div>
                                    <h4 className="mb-1">
                                        {searchParams.keyword ? (
                                            <>Kết quả tìm kiếm cho "<strong>{searchParams.keyword}</strong>"</>
                                        ) : (
                                            <>Tất cả sản phẩm</>
                                        )}
                                    </h4>
                                    <p className="text-muted mb-0">
                                        Hiển thị {filteredProducts.length} sản phẩm 
                                        {pagination.totalElements > 0 && ` trên tổng số ${pagination.totalElements}`}
                                    </p>
                                </div>
                                
                                <div className="d-flex align-items-center">
                                    {/* Mobile Filter Toggle */}
                                    <button 
                                        className="btn btn-outline-primary d-lg-none mr-2"
                                        onClick={() => setShowFilters(!showFilters)}
                                    >
                                        <FiFilter />
                                        {getActiveFilterCount() > 0 && (
                                            <span className="badge badge-danger ml-1">
                                                {getActiveFilterCount()}
                                            </span>
                                        )}
                                    </button>
                                    
                                    {/* View Toggle */}
                                    <div className="btn-group mr-3">
                                        <button
                                            className={`btn ${viewMode === 'grid' ? 'btn-primary' : 'btn-outline-primary'}`}
                                            onClick={() => setViewMode('grid')}
                                        >
                                            <FiGrid />
                                        </button>
                                        <button
                                            className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-outline-primary'}`}
                                            onClick={() => setViewMode('list')}
                                        >
                                            <FiList />
                                        </button>
                                    </div>
                                    
                                    {/* Sort Options */}
                                    <select 
                                        className="form-select form-select-sm"
                                        value={`${searchParams.sortBy}_${searchParams.sortOrder}`}
                                        onChange={(e) => {
                                            const [sortBy, sortOrder] = e.target.value.split('_');
                                            handleSortChange(sortBy, sortOrder);
                                        }}
                                    >
                                        <option value="productId_desc">Mới nhất</option>
                                        <option value="price_asc">Giá thấp đến cao</option>
                                        <option value="price_desc">Giá cao đến thấp</option>
                                        <option value="discount_desc">Khuyến mãi tốt nhất</option>
                                        <option value="productName_asc">Tên A-Z</option>
                                        <option value="productName_desc">Tên Z-A</option>
                                    </select>
                                </div>
                            </div>
                            
                            {/* Active Filters */}
                            <div className="active-filters mt-3">
                                {getActiveFilterCount() > 0 && (
                                    <div className="d-flex flex-wrap">
                                        <span className="mr-2">Bộ lọc đang áp dụng:</span>
                                        {filters.discountOnly && (
                                            <span className="badge badge-info mr-1 mb-1 d-flex align-items-center">
                                                Chỉ sản phẩm khuyến mãi
                                                <button 
                                                    className="btn btn-sm btn-link text-white p-0 ml-1"
                                                    onClick={() => setFilters({...filters, discountOnly: false})}
                                                >
                                                    <FiX size={14} />
                                                </button>
                                            </span>
                                        )}
                                        {filters.priceRange[0] > 0 && (
                                            <span className="badge badge-info mr-1 mb-1 d-flex align-items-center">
                                                Giá từ {filters.priceRange[0].toLocaleString('vi-VN')}₫
                                                <button 
                                                    className="btn btn-sm btn-link text-white p-0 ml-1"
                                                    onClick={() => setFilters({...filters, priceRange: [0, filters.priceRange[1]]})}
                                                >
                                                    <FiX size={14} />
                                                </button>
                                            </span>
                                        )}
                                        {filters.priceRange[1] < 10000000 && (
                                            <span className="badge badge-info mr-1 mb-1 d-flex align-items-center">
                                                Giá đến {filters.priceRange[1].toLocaleString('vi-VN')}₫
                                                <button 
                                                    className="btn btn-sm btn-link text-white p-0 ml-1"
                                                    onClick={() => setFilters({...filters, priceRange: [filters.priceRange[0], 10000000]})}
                                                >
                                                    <FiX size={14} />
                                                </button>
                                            </span>
                                        )}
                                        <button 
                                            className="btn btn-sm btn-outline-danger ml-auto"
                                            onClick={clearFilters}
                                        >
                                            Xóa tất cả bộ lọc
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Mobile Filters Modal */}
                        {showFilters && (
                            <div className="mobile-filters-modal d-lg-none">
                                <div className="modal-backdrop" onClick={() => setShowFilters(false)} />
                                <div className="modal-content">
                                    <div className="modal-header">
                                        <h5 className="modal-title">Bộ lọc tìm kiếm</h5>
                                        <button 
                                            type="button" 
                                            className="close"
                                            onClick={() => setShowFilters(false)}
                                        >
                                            <span>&times;</span>
                                        </button>
                                    </div>
                                    <div className="modal-body">
                                        <FilterSidebar
                                            filters={filters}
                                            setFilters={setFilters}
                                            onClear={clearFilters}
                                            priceRange={filters.priceRange}
                                        />
                                    </div>
                                    <div className="modal-footer">
                                        <button 
                                            className="btn btn-primary"
                                            onClick={() => setShowFilters(false)}
                                        >
                                            Áp dụng bộ lọc
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Loading State */}
                        {loading ? (
                            <div className="text-center py-5">
                                <div className="spinner-border text-primary" role="status">
                                    <span className="sr-only">Đang tải...</span>
                                </div>
                                <p className="mt-2">Đang tải sản phẩm...</p>
                            </div>
                        ) : filteredProducts.length === 0 ? (
                            <div className="text-center py-5">
                                <div className="empty-state">
                                    <img 
                                        src="/empty-search.svg" 
                                        alt="No results"
                                        className="mb-3"
                                        style={{ height: '150px' }}
                                    />
                                    <h4>Không tìm thấy sản phẩm nào</h4>
                                    <p className="text-muted">
                                        {searchParams.keyword 
                                            ? `Không có kết quả nào phù hợp với "${searchParams.keyword}"`
                                            : 'Không có sản phẩm nào trong danh mục này'}
                                    </p>
                                    <button 
                                        className="btn btn-primary"
                                        onClick={clearFilters}
                                    >
                                        Xóa bộ lọc
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                {/* Products Grid/List */}
                                <div className={`products-container ${viewMode === 'grid' ? 'grid-view' : 'list-view'}`}>
                                    {filteredProducts.map(product => (
                                        <ProductCard 
                                            key={product.productId}
                                            product={product}
                                            viewMode={viewMode}
                                        />
                                    ))}
                                </div>

                                {/* Pagination */}
                                {pagination.totalPages > 1 && (
                                    <nav className="mt-4">
                                        <ul className="pagination justify-content-center">
                                            <li className={`page-item ${pagination.pageNumber === 0 ? 'disabled' : ''}`}>
                                                <button 
                                                    className="page-link"
                                                    onClick={() => handlePageChange(pagination.pageNumber - 1)}
                                                    disabled={pagination.pageNumber === 0}
                                                >
                                                    Trước
                                                </button>
                                            </li>
                                            
                                            {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
                                                let pageNum;
                                                if (pagination.totalPages <= 5) {
                                                    pageNum = i;
                                                } else if (pagination.pageNumber < 3) {
                                                    pageNum = i;
                                                } else if (pagination.pageNumber > pagination.totalPages - 3) {
                                                    pageNum = pagination.totalPages - 5 + i;
                                                } else {
                                                    pageNum = pagination.pageNumber - 2 + i;
                                                }
                                                
                                                return (
                                                    <li 
                                                        key={pageNum}
                                                        className={`page-item ${pagination.pageNumber === pageNum ? 'active' : ''}`}
                                                    >
                                                        <button 
                                                            className="page-link"
                                                            onClick={() => handlePageChange(pageNum)}
                                                        >
                                                            {pageNum + 1}
                                                        </button>
                                                    </li>
                                                );
                                            })}
                                            
                                            <li className={`page-item ${pagination.lastPage ? 'disabled' : ''}`}>
                                                <button 
                                                    className="page-link"
                                                    onClick={() => handlePageChange(pagination.pageNumber + 1)}
                                                    disabled={pagination.lastPage}
                                                >
                                                    Sau
                                                </button>
                                            </li>
                                        </ul>
                                    </nav>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>

            <style jsx>{`
                .search-results-page {
                    min-height: 70vh;
                }
                
                .search-header {
                    border-bottom: 1px solid #dee2e6;
                }
                
                .results-header {
                    background: white;
                    padding: 20px;
                    border-radius: 8px;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.05);
                }
                
                .active-filters {
                    background: #f8f9fa;
                    padding: 10px 15px;
                    border-radius: 6px;
                    border: 1px solid #e9ecef;
                }
                
                .products-container.grid-view {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
                    gap: 20px;
                }
                
                .products-container.list-view {
                    display: flex;
                    flex-direction: column;
                    gap: 15px;
                }
                
                .mobile-filters-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: 1050;
                }
                
                .modal-backdrop {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.5);
                }
                
                .modal-content {
                    position: absolute;
                    top: 0;
                    left: 0;
                    bottom: 0;
                    width: 85%;
                    max-width: 350px;
                    background: white;
                    overflow-y: auto;
                    animation: slideIn 0.3s ease;
                }
                
                @keyframes slideIn {
                    from {
                        transform: translateX(-100%);
                    }
                    to {
                        transform: translateX(0);
                    }
                }
                
                .empty-state {
                    max-width: 400px;
                    margin: 0 auto;
                }
                
                @media (max-width: 768px) {
                    .products-container.grid-view {
                        grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
                        gap: 15px;
                    }
                }
            `}</style>
        </div>
    );
};

export default SearchResultsPage;