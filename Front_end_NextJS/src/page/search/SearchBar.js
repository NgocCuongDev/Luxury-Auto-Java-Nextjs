// components/SearchBar.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { SEARCH_PRODUCTS, GET_PRODUCTS_BY_CATEGORY, GET_ALL } from '../../_service/apiService';
import { FiSearch, FiX, FiFilter, FiChevronDown } from 'react-icons/fi';

const SearchBar = ({ onSearch, showAdvanced = true, placeholder = "Tìm kiếm sản phẩm..." }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [suggestions, setSuggestions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
    const [priceRange, setPriceRange] = useState({ min: 0, max: 10000000 });
    const [sortBy, setSortBy] = useState('productId');
    const [sortOrder, setSortOrder] = useState('desc');
    const [isLoading, setIsLoading] = useState(false);
    
    const navigate = useNavigate();
    const location = useLocation();
    const searchRef = useRef(null);
    const suggestionsRef = useRef(null);

    // Load categories on mount
    useEffect(() => {
        loadCategories();
        
        // Extract search term from URL if present
        const searchParams = new URLSearchParams(location.search);
        const keyword = searchParams.get('q');
        const category = searchParams.get('category');
        const minPrice = searchParams.get('minPrice');
        const maxPrice = searchParams.get('maxPrice');
        
        if (keyword) setSearchTerm(keyword);
        if (category) setSelectedCategory(category);
        if (minPrice) setPriceRange(prev => ({ ...prev, min: parseInt(minPrice) }));
        if (maxPrice) setPriceRange(prev => ({ ...prev, max: parseInt(maxPrice) }));
    }, [location]);

    // Close suggestions when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target) &&
                suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const loadCategories = async () => {
        try {
            const response = await GET_ALL('/public/categories', {
                pageNumber: 0,
                pageSize: 50
            });
            if (response.content) {
                setCategories(response.content);
            }
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    };

    const handleInputChange = async (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        
        if (value.length >= 2) {
            setIsLoading(true);
            try {
                const response = await SEARCH_PRODUCTS(value, 0, 5);
                if (response.content && response.content.length > 0) {
                    setSuggestions(response.content.slice(0, 5));
                    setShowSuggestions(true);
                } else {
                    setSuggestions([]);
                }
            } catch (error) {
                console.error('Error fetching suggestions:', error);
                setSuggestions([]);
            } finally {
                setIsLoading(false);
            }
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        performSearch();
    };

    const performSearch = () => {
        if (!searchTerm.trim() && selectedCategory === 'all') return;
        
        const searchParams = new URLSearchParams();
        if (searchTerm.trim()) searchParams.append('q', searchTerm.trim());
        if (selectedCategory !== 'all') searchParams.append('category', selectedCategory);
        if (priceRange.min > 0) searchParams.append('minPrice', priceRange.min);
        if (priceRange.max < 10000000) searchParams.append('maxPrice', priceRange.max);
        searchParams.append('sortBy', sortBy);
        searchParams.append('sortOrder', sortOrder);
        
        navigate(`/search?${searchParams.toString()}`);
        
        if (onSearch) {
            onSearch({
                keyword: searchTerm.trim(),
                categoryId: selectedCategory !== 'all' ? parseInt(selectedCategory) : null,
                minPrice: priceRange.min,
                maxPrice: priceRange.max,
                sortBy,
                sortOrder
            });
        }
        
        setShowSuggestions(false);
    };

    const handleSuggestionClick = (product) => {
        navigate(`/product/${product.productId}`);
        setSearchTerm(product.productName);
        setShowSuggestions(false);
    };

    const handleClearSearch = () => {
        setSearchTerm('');
        setSelectedCategory('all');
        setPriceRange({ min: 0, max: 10000000 });
        setSuggestions([]);
        setShowSuggestions(false);
        navigate('/search');
    };

    const handleQuickSearch = (quickTerm) => {
        setSearchTerm(quickTerm);
        setTimeout(() => performSearch(), 100);
    };

    return (
        <div className="search-container" ref={searchRef}>
            <form onSubmit={handleSearch} className="search-form">
                <div className="input-group search-input-group">
                    {/* Category Selector */}
                    <div className="input-group-prepend category-selector">
                        <select 
                            className="form-select" 
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                        >
                            <option value="all">Tất cả danh mục</option>
                            {categories.map(category => (
                                <option key={category.categoryId} value={category.categoryId}>
                                    {category.title}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Search Input */}
                    <input
                        type="text"
                        className="form-control search-input"
                        placeholder={placeholder}
                        value={searchTerm}
                        onChange={handleInputChange}
                        onFocus={() => searchTerm.length >= 2 && setShowSuggestions(true)}
                    />

                    {/* Clear Button */}
                    {searchTerm && (
                        <button 
                            type="button"
                            className="btn btn-clear"
                            onClick={handleClearSearch}
                        >
                            <FiX />
                        </button>
                    )}

                    {/* Search Button */}
                    <div className="input-group-append">
                        <button 
                            className="btn btn-primary btn-search" 
                            type="submit"
                            disabled={!searchTerm.trim() && selectedCategory === 'all'}
                        >
                            {isLoading ? (
                                <span className="spinner-border spinner-border-sm" role="status">
                                    <span className="sr-only">Loading...</span>
                                </span>
                            ) : (
                                <FiSearch />
                            )}
                        </button>
                    </div>

                    {/* Advanced Filter Toggle */}
                    {showAdvanced && (
                        <button 
                            type="button"
                            className="btn btn-outline-secondary btn-advanced"
                            onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
                        >
                            <FiFilter />
                            <FiChevronDown className={`ml-1 ${showAdvancedOptions ? 'rotate-180' : ''}`} />
                        </button>
                    )}
                </div>

                {/* Quick Search Tags */}
                <div className="quick-search-tags mt-2">
                    <small className="text-muted mr-2">Tìm nhanh:</small>
                    {['Kim cương', 'Toyota', 'Vinfast', 'Giảm giá', 'Mới nhất'].map(tag => (
                        <button
                            key={tag}
                            type="button"
                            className="btn btn-sm btn-outline-secondary mr-1 mb-1"
                            onClick={() => handleQuickSearch(tag)}
                        >
                            {tag}
                        </button>
                    ))}
                </div>

                {/* Advanced Search Options */}
                {showAdvanced && showAdvancedOptions && (
                    <div className="advanced-search-options mt-3 p-3 border rounded bg-light">
                        <div className="row">
                            <div className="col-md-4">
                                <label className="form-label">Khoảng giá</label>
                                <div className="d-flex align-items-center">
                                    <input
                                        type="number"
                                        className="form-control form-control-sm"
                                        placeholder="Từ"
                                        value={priceRange.min}
                                        onChange={(e) => setPriceRange({...priceRange, min: parseInt(e.target.value) || 0})}
                                    />
                                    <span className="mx-2">-</span>
                                    <input
                                        type="number"
                                        className="form-control form-control-sm"
                                        placeholder="Đến"
                                        value={priceRange.max}
                                        onChange={(e) => setPriceRange({...priceRange, max: parseInt(e.target.value) || 10000000})}
                                    />
                                </div>
                            </div>
                            
                            <div className="col-md-4">
                                <label className="form-label">Sắp xếp theo</label>
                                <select 
                                    className="form-select form-select-sm"
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                >
                                    <option value="productId">Mới nhất</option>
                                    <option value="price">Giá thấp đến cao</option>
                                    <option value="price_desc">Giá cao đến thấp</option>
                                    <option value="discount">Khuyến mãi tốt nhất</option>
                                    <option value="productName">Tên A-Z</option>
                                </select>
                            </div>
                            
                            <div className="col-md-4">
                                <label className="form-label">Thứ tự</label>
                                <div className="btn-group btn-group-sm w-100">
                                    <button
                                        type="button"
                                        className={`btn ${sortOrder === 'desc' ? 'btn-primary' : 'btn-outline-primary'}`}
                                        onClick={() => setSortOrder('desc')}
                                    >
                                        Giảm dần
                                    </button>
                                    <button
                                        type="button"
                                        className={`btn ${sortOrder === 'asc' ? 'btn-primary' : 'btn-outline-primary'}`}
                                        onClick={() => setSortOrder('asc')}
                                    >
                                        Tăng dần
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </form>

            {/* Search Suggestions */}
            {showSuggestions && suggestions.length > 0 && (
                <div className="search-suggestions dropdown-menu show" ref={suggestionsRef}>
                    <div className="suggestions-header">
                        <small className="text-muted">Gợi ý tìm kiếm</small>
                    </div>
                    {suggestions.map(product => (
                        <div 
                            key={product.productId}
                            className="suggestion-item dropdown-item"
                            onClick={() => handleSuggestionClick(product)}
                        >
                            <div className="d-flex align-items-center">
                                <img 
                                    src={`http://localhost:8080/api/public/products/image/${product.image}`}
                                    alt={product.productName}
                                    className="suggestion-img"
                                    onError={(e) => {
                                        e.target.src = 'https://via.placeholder.com/40x40?text=No+Image';
                                    }}
                                />
                                <div className="ml-2">
                                    <div className="suggestion-title">{product.productName}</div>
                                    <div className="suggestion-price text-success">
                                        {new Intl.NumberFormat('vi-VN', {
                                            style: 'currency',
                                            currency: 'VND'
                                        }).format(product.specialPrice || product.price)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    <div className="suggestions-footer">
                        <button 
                            className="btn btn-link btn-sm"
                            onClick={performSearch}
                        >
                            Xem tất cả kết quả cho "{searchTerm}"
                        </button>
                    </div>
                </div>
            )}

            <style jsx>{`
                .search-container {
                    position: relative;
                    max-width: 800px;
                    margin: 0 auto;
                }
                
                .search-input-group {
                    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                    border-radius: 8px;
                    overflow: hidden;
                }
                
                .category-selector {
                    width: 180px;
                }
                
                .category-selector select {
                    border: none;
                    border-right: 1px solid #dee2e6;
                    border-radius: 0;
                    height: 100%;
                }
                
                .search-input {
                    border: none;
                    padding: 12px 15px;
                    font-size: 16px;
                }
                
                .search-input:focus {
                    box-shadow: none;
                    border-color: #80bdff;
                }
                
                .btn-clear {
                    background: transparent;
                    border: none;
                    color: #6c757d;
                    padding: 0 10px;
                    position: absolute;
                    right: 120px;
                    top: 50%;
                    transform: translateY(-50%);
                    z-index: 10;
                }
                
                .btn-clear:hover {
                    color: #dc3545;
                }
                
                .btn-search {
                    padding: 12px 25px;
                    border-radius: 0 8px 8px 0;
                    font-size: 18px;
                }
                
                .btn-advanced {
                    border-left: 1px solid #dee2e6;
                    border-radius: 0;
                }
                
                .rotate-180 {
                    transform: rotate(180deg);
                    transition: transform 0.3s ease;
                }
                
                .search-suggestions {
                    position: absolute;
                    top: 100%;
                    left: 0;
                    right: 0;
                    max-height: 400px;
                    overflow-y: auto;
                    z-index: 1000;
                    margin-top: 5px;
                    border-radius: 8px;
                    box-shadow: 0 5px 20px rgba(0,0,0,0.15);
                }
                
                .suggestions-header {
                    padding: 10px 15px;
                    border-bottom: 1px solid #dee2e6;
                    background: #f8f9fa;
                }
                
                .suggestion-item {
                    padding: 10px 15px;
                    cursor: pointer;
                    transition: background 0.2s;
                }
                
                .suggestion-item:hover {
                    background: #f8f9fa;
                }
                
                .suggestion-img {
                    width: 40px;
                    height: 40px;
                    object-fit: cover;
                    border-radius: 4px;
                }
                
                .suggestion-title {
                    font-size: 14px;
                    font-weight: 500;
                    margin-bottom: 2px;
                }
                
                .suggestion-price {
                    font-size: 12px;
                    font-weight: bold;
                }
                
                .suggestions-footer {
                    padding: 10px 15px;
                    border-top: 1px solid #dee2e6;
                    text-align: center;
                }
                
                .advanced-search-options {
                    animation: slideDown 0.3s ease;
                }
                
                @keyframes slideDown {
                    from {
                        opacity: 0;
                        transform: translateY(-10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                
                .quick-search-tags {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                }
                
                @media (max-width: 768px) {
                    .category-selector {
                        width: 130px;
                    }
                    
                    .search-input {
                        font-size: 14px;
                    }
                    
                    .btn-search {
                        padding: 12px 15px;
                    }
                }
            `}</style>
        </div>
    );
};

export default SearchBar;