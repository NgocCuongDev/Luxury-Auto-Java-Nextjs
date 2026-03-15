import React, { useState, useEffect } from 'react';
import { GET_ALL, GET_ID, GET_ALL_WITH_ERROR_HANDLING } from '../_service/apiService';
import ProductGrid from '../page/product/ProductGrid';

const ProductLayout = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [error, setError] = useState(null);
    const [pagination, setPagination] = useState({
        pageNumber: 1,
        pageSize: 12,
        totalPages: 0,
        totalElements: 0,
        isFirst: true,
        isLast: false
    });
    const [filters, setFilters] = useState({
        categoryId: 0,
        categoryName: 'Tất cả',
        keyword: '',
        sortBy: 'productId',
        sortOrder: 'desc'
    });

    // Fetch categories
    const fetchCategories = async () => {
        try {
            setLoadingCategories(true);
            const response = await GET_ALL('/public/categories', {
                pageNumber: 1,
                pageSize: 100,
                sortBy: 'categoryId',
                sortOrder: 'asc'
            });

            if (response && response.content) {
                setCategories(response.content);
            } else {
                setCategories([]);
            }
        } catch (err) {
            console.error('Error fetching categories:', err);
            setCategories([]);
        } finally {
            setLoadingCategories(false);
        }
    };

    // Fetch products
    const fetchProducts = async (page = 1, customFilters = {}) => {
        setLoading(true);
        setError(null);

        try {
            const currentFilters = { ...filters, ...customFilters };

            const params = {
                pageNumber: page,
                pageSize: pagination.pageSize,
                sortBy: currentFilters.sortBy === 'id' ? 'productId' : currentFilters.sortBy,
                sortOrder: currentFilters.sortOrder
            };

            let response;

            if (currentFilters.keyword) {
                const keywordParams = {
                    ...params,
                    categoryId: currentFilters.categoryId
                };

                response = await GET_ALL_WITH_ERROR_HANDLING(
                    `/public/products/keyword/${encodeURIComponent(currentFilters.keyword)}`,
                    keywordParams,
                    { content: [] }
                );
            } else if (currentFilters.categoryId > 0) {
                response = await GET_ALL_WITH_ERROR_HANDLING(
                    `/public/categories/${currentFilters.categoryId}/products`,
                    params,
                    { content: [] }
                );
            } else {
                response = await GET_ALL_WITH_ERROR_HANDLING(
                    '/public/products',
                    params,
                    { content: [] }
                );
            }

            // FIX: Đảm bảo dữ liệu sản phẩm có cấu trúc đúng
            if (response && response.content) {
                const formattedProducts = response.content.map(product => ({
                    ...product,
                    // Sửa specialPrice nếu backend trả về speciaPrice (sai chính tả)
                    specialPrice: product.specialPrice || product.speciaPrice,
                    // Tính toán discount amount từ discount percentage
                    discountAmount: calculateDiscountAmount(product.price, product.discount),
                    // Đảm bảo inCartQuantity có giá trị mặc định
                    inCartQuantity: product.inCartQuantity || 0
                }));

                setProducts(formattedProducts);
                
                setPagination({
                    pageNumber: (response.pageNumber || 0) + 1,
                    pageSize: response.pageSize || 12,
                    totalPages: response.totalPages || 1,
                    totalElements: response.totalElements || 0,
                    isFirst: response.first || (response.pageNumber === 0),
                    isLast: response.last || ((response.pageNumber + 1) >= (response.totalPages || 1))
                });
            } else {
                setProducts([]);
                setPagination({
                    pageNumber: 1,
                    pageSize: 12,
                    totalPages: 0,
                    totalElements: 0,
                    isFirst: true,
                    isLast: true
                });
            }
        } catch (err) {
            console.error('Error fetching products:', err);
            if (err.response?.status === 404) {
                setProducts([]);
                setPagination({
                    pageNumber: 1,
                    pageSize: 12,
                    totalPages: 0,
                    totalElements: 0,
                    isFirst: true,
                    isLast: true
                });
                setError(null);
            } else if (err.response?.status === 400 || err.response?.status === 500) {
                setError('Không có sản phẩm nào phù hợp với bộ lọc hiện tại.');
                setProducts([]);
            } else {
                setError('Không thể tải danh sách sản phẩm. Vui lòng kiểm tra kết nối mạng.');
                setProducts([]);
            }
        } finally {
            setLoading(false);
        }
    };

    // CÁC HÀM HỖ TRỢ MỚI - QUAN TRỌNG
    // Hàm tính số tiền được giảm từ phần trăm
    const calculateDiscountAmount = (price, discountPercent) => {
        if (!price || price <= 0 || !discountPercent || discountPercent <= 0) return 0;
        return (price * discountPercent) / 100;
    };

    // Hàm format giá chuẩn - FIXED
    const formatPrice = (price) => {
        if (price === null || price === undefined) return 'Liên hệ';
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(price);
    };

    // Hàm tính giá sau discount - FIXED
    const calculateDiscountedPrice = (price, discountPercent) => {
        if (!price || price <= 0) return price;
        if (!discountPercent || discountPercent <= 0) return price;
        
        // Đảm bảo discount không vượt quá 100%
        const safeDiscount = Math.min(discountPercent, 100);
        return price - (price * safeDiscount / 100);
    };

    // Hàm tính phần trăm giảm giá - FIXED
    const calculateDiscountPercentage = (price, discountAmount) => {
        if (!price || price <= 0 || !discountAmount || discountAmount <= 0) return 0;
        const percentage = (discountAmount / price) * 100;
        return Math.round(percentage * 10) / 10; // Làm tròn 1 chữ số thập phân
    };

    // Lấy URL hình ảnh
    const getImageUrl = (fileName) => {
        if (!fileName || fileName === 'default.png') {
            return require('../assets/images/items/1.jpg');
        }
        return `http://localhost:8080/api/public/products/image/${fileName}`;
    };

    // Kiểm tra sản phẩm mới (dựa trên productId nhỏ)
    const isNewProduct = (product) => {
        // Logic: sản phẩm có ID < 50 là mới
        return product.productId < 50;
    };

    // Xử lý tìm kiếm
    const handleSearch = (keyword) => {
        const newFilters = {
            ...filters,
            keyword: keyword.trim(),
            categoryId: 0
        };
        setFilters(newFilters);
        fetchProducts(1, newFilters);
    };

    // Xử lý filter theo category
    const handleCategoryFilter = (categoryId, categoryName = 'Tất cả') => {
        const newFilters = {
            ...filters,
            categoryId,
            categoryName,
            keyword: ''
        };
        setFilters(newFilters);
        setPagination(prev => ({ ...prev, pageNumber: 1 }));
        fetchProducts(1, newFilters);
    };

    // Xử lý sắp xếp
    const handleSort = (sortBy, sortOrder) => {
        const newFilters = { ...filters, sortBy, sortOrder };
        setFilters(newFilters);
        setPagination(prev => ({ ...prev, pageNumber: 1 }));
        fetchProducts(1, newFilters);
    };

    // Xử lý phân trang
    const handlePageChange = (page) => {
        if (page < 1 || page > pagination.totalPages) return;
        fetchProducts(page);
    };

    // Reset filters
    const handleResetFilters = () => {
        const defaultFilters = {
            categoryId: 0,
            categoryName: 'Tất cả',
            keyword: '',
            sortBy: 'productId',
            sortOrder: 'desc'
        };
        setFilters(defaultFilters);
        setPagination(prev => ({ ...prev, pageNumber: 1 }));
        fetchProducts(1, defaultFilters);
    };

    // Lấy tên category
    const getCategoryName = (categoryId) => {
        if (categoryId === 0) return 'Tất cả';
        const category = categories.find(c => c.categoryId === categoryId);
        return category ? category.categoryName : `Danh mục ${categoryId}`;
    };

    // Load initial data
    useEffect(() => {
        const loadData = async () => {
            try {
                await Promise.all([
                    fetchCategories(),
                    fetchProducts()
                ]);
            } catch (err) {
                console.error('Error loading data:', err);
            }
        };

        loadData();
    }, []);

    // Props cho ProductGrid
    const productGridProps = {
        products,
        loading: loading || loadingCategories,
        error,
        pagination,
        filters,
        categories: [
            ...categories
        ],

        // Functions
        onSearch: handleSearch,
        onCategoryFilter: handleCategoryFilter,
        onSort: handleSort,
        onPageChange: handlePageChange,
        onResetFilters: handleResetFilters,
        getProductDetail: async (productId) => {
            try {
                const product = await GET_ID('/public/products', productId);
                return {
                    ...product,
                    specialPrice: product.specialPrice || product.speciaPrice,
                    discountAmount: calculateDiscountAmount(product.price, product.discount),
                    inCartQuantity: product.inCartQuantity || 0
                };
            } catch (err) {
                console.error('Error fetching product detail:', err);
                throw err;
            }
        },
        
        // FIXED: Các hàm xử lý giá và hình ảnh
        formatPrice,
        getImageUrl,
        calculateDiscountedPrice,
        calculateDiscountPercentage,
        calculateDiscountAmount, // Thêm hàm mới này
        isNewProduct,
        getCategoryName,
        
        // Thêm hàm tính giá gốc khi có discount
        getOriginalPrice: (price, discountPercent) => {
            if (!discountPercent || discountPercent <= 0) return price;
            return price / (1 - (discountPercent / 100));
        }
    };

    return <ProductGrid {...productGridProps} />;
};

export default ProductLayout;