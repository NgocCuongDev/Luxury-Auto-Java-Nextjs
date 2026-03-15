// components/FilterSidebar.jsx
import React, { useState, useEffect } from 'react';
import { FiFilter, FiDollarSign, FiTag, FiCheckCircle } from 'react-icons/fi';
import { GET_ALL } from '../../_service/apiService';

const FilterSidebar = ({ filters, setFilters, onClear, priceRange }) => {
    const [categories, setCategories] = useState([]);
    const [priceInput, setPriceInput] = useState({
        min: priceRange[0],
        max: priceRange[1]
    });

    useEffect(() => {
        loadCategories();
    }, []);

    useEffect(() => {
        setPriceInput({
            min: priceRange[0],
            max: priceRange[1]
        });
    }, [priceRange]);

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

    const handlePriceChange = (type, value) => {
        const numValue = parseInt(value) || 0;
        setPriceInput(prev => ({
            ...prev,
            [type]: numValue
        }));
    };

    const applyPriceFilter = () => {
        setFilters({
            ...filters,
            priceRange: [priceInput.min, priceInput.max]
        });
    };

    const handleCheckboxChange = (filterName) => {
        setFilters(prev => ({
            ...prev,
            [filterName]: !prev[filterName]
        }));
    };

    return (
        <div className="filter-sidebar">
            <div className="filter-header">
                <FiFilter className="mr-2" />
                <h5 className="mb-0">Bộ lọc tìm kiếm</h5>
            </div>

            <div className="filter-section">
                <h6 className="filter-title">Danh mục</h6>
                <div className="category-list">
                    {categories.slice(0, 10).map(category => (
                        <div 
                            key={category.categoryId}
                            className="category-item"
                            onClick={() => {
                                // Navigate or filter by category
                                window.location.href = `/search?category=${category.categoryId}`;
                            }}
                        >
                            <span className="category-name">{category.title}</span>
                            <span className="category-count">({category.productCount || 0})</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="filter-section">
                <h6 className="filter-title">Khoảng giá</h6>
                <div className="price-filter">
                    <div className="price-inputs">
                        <input
                            type="number"
                            className="form-control form-control-sm mb-2"
                            placeholder="Từ"
                            value={priceInput.min}
                            onChange={(e) => handlePriceChange('min', e.target.value)}
                        />
                        <input
                            type="number"
                            className="form-control form-control-sm"
                            placeholder="Đến"
                            value={priceInput.max}
                            onChange={(e) => handlePriceChange('max', e.target.value)}
                        />
                    </div>
                    <button 
                        className="btn btn-primary btn-sm btn-block mt-2"
                        onClick={applyPriceFilter}
                    >
                        Áp dụng
                    </button>
                </div>
            </div>

            <div className="filter-section">
                <h6 className="filter-title">Tình trạng</h6>
                <div className="checkbox-filter">
                    <div className="form-check">
                        <input
                            className="form-check-input"
                            type="checkbox"
                            id="inStockOnly"
                            checked={filters.inStockOnly}
                            onChange={() => handleCheckboxChange('inStockOnly')}
                        />
                        <label className="form-check-label" htmlFor="inStockOnly">
                            <FiCheckCircle className="mr-1" />
                            Chỉ hiện sản phẩm còn hàng
                        </label>
                    </div>
                    <div className="form-check mt-2">
                        <input
                            className="form-check-input"
                            type="checkbox"
                            id="discountOnly"
                            checked={filters.discountOnly}
                            onChange={() => handleCheckboxChange('discountOnly')}
                        />
                        <label className="form-check-label" htmlFor="discountOnly">
                            <FiTag className="mr-1" />
                            Chỉ sản phẩm khuyến mãi
                        </label>
                    </div>
                </div>
            </div>

            <div className="filter-section">
                <h6 className="filter-title">Đánh giá</h6>
                <div className="rating-filter">
                    {[5, 4, 3, 2, 1].map(rating => (
                        <div 
                            key={rating}
                            className={`rating-item ${filters.rating === rating ? 'active' : ''}`}
                            onClick={() => setFilters({
                                ...filters,
                                rating: filters.rating === rating ? null : rating
                            })}
                        >
                            <div className="stars">
                                {[...Array(5)].map((_, i) => (
                                    <span key={i} className={`star ${i < rating ? 'filled' : ''}`}>
                                        ★
                                    </span>
                                ))}
                            </div>
                            <span className="rating-text ml-2">từ {rating} sao</span>
                        </div>
                    ))}
                </div>
            </div>

            <button 
                className="btn btn-outline-danger btn-block mt-3"
                onClick={onClear}
            >
                Xóa tất cả bộ lọc
            </button>

            <style jsx>{`
                .filter-sidebar {
                    background: white;
                    border-radius: 8px;
                    padding: 20px;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.05);
                    position: sticky;
                    top: 20px;
                }
                
                .filter-header {
                    display: flex;
                    align-items: center;
                    margin-bottom: 25px;
                    padding-bottom: 15px;
                    border-bottom: 2px solid #f0f0f0;
                }
                
                .filter-section {
                    margin-bottom: 25px;
                }
                
                .filter-title {
                    font-size: 14px;
                    font-weight: 600;
                    margin-bottom: 15px;
                    color: #333;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }
                
                .category-list {
                    max-height: 200px;
                    overflow-y: auto;
                }
                
                .category-item {
                    padding: 8px 0;
                    cursor: pointer;
                    transition: all 0.2s;
                    border-radius: 4px;
                    padding-left: 10px;
                }
                
                .category-item:hover {
                    background: #f8f9fa;
                    padding-left: 15px;
                }
                
                .category-name {
                    font-size: 14px;
                    color: #555;
                }
                
                .category-count {
                    font-size: 12px;
                    color: #888;
                    float: right;
                }
                
                .price-filter {
                    padding: 10px 0;
                }
                
                .price-inputs input {
                    text-align: center;
                }
                
                .checkbox-filter .form-check-label {
                    font-size: 14px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                }
                
                .rating-filter {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }
                
                .rating-item {
                    padding: 8px 10px;
                    border-radius: 6px;
                    cursor: pointer;
                    transition: all 0.2s;
                    display: flex;
                    align-items: center;
                }
                
                .rating-item:hover {
                    background: #f8f9fa;
                }
                
                .rating-item.active {
                    background: #e3f2fd;
                    border: 1px solid #2196f3;
                }
                
                .stars {
                    color: #ddd;
                }
                
                .star.filled {
                    color: #ffc107;
                }
                
                .rating-text {
                    font-size: 13px;
                    color: #666;
                }
                
                ::-webkit-scrollbar {
                    width: 4px;
                }
                
                ::-webkit-scrollbar-track {
                    background: #f1f1f1;
                }
                
                ::-webkit-scrollbar-thumb {
                    background: #c1c1c1;
                    border-radius: 2px;
                }
                
                ::-webkit-scrollbar-thumb:hover {
                    background: #a8a8a8;
                }
            `}</style>
        </div>
    );
};

export default FilterSidebar;