// components/ProductCard.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ADD_OR_UPDATE_CART } from '../../_service/apiService';
import { useCart } from '../../context/CartContext';
import { FiShoppingCart, FiEye, FiHeart } from 'react-icons/fi';

const ProductCard = ({ product, viewMode = 'grid' }) => {
    const [loading, setLoading] = useState(false);
    const [wishlisted, setWishlisted] = useState(false);
    const { refreshCart } = useCart();

    const handleAddToCart = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        setLoading(true);
        try {
            const cartId = localStorage.getItem('cartId');
            const userEmail = localStorage.getItem('userEmail');
            
            if (!cartId || !userEmail) {
                window.location.href = '/login';
                return;
            }
            
            await ADD_OR_UPDATE_CART(cartId, product.productId, 1);
            
            // Refresh cart count
            if (refreshCart) {
                refreshCart();
            }
            
            // Show success message
            const event = new CustomEvent('showToast', {
                detail: {
                    type: 'success',
                    message: `Đã thêm ${product.productName} vào giỏ hàng`
                }
            });
            window.dispatchEvent(event);
            
        } catch (error) {
            console.error('Error adding to cart:', error);
            
            const event = new CustomEvent('showToast', {
                detail: {
                    type: 'error',
                    message: error.response?.data?.message || 'Không thể thêm vào giỏ hàng'
                }
            });
            window.dispatchEvent(event);
        } finally {
            setLoading(false);
        }
    };

    const handleWishlist = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setWishlisted(!wishlisted);
        
        // Implement wishlist logic here
    };

    const imageUrl = product.image 
        ? `http://localhost:8080/api/public/products/image/${product.image}`
        : 'https://via.placeholder.com/300x300?text=No+Image';

    const discountPercent = product.discount > 0 
        ? Math.round(product.discount)
        : 0;

    const finalPrice = product.specialPrice > 0 
        ? product.specialPrice 
        : product.price;

    // Grid View (default)
    if (viewMode === 'grid') {
        return (
            <Link to={`/product/${product.productId}`} className="product-card grid-view">
                <div className="product-image-container">
                    <img 
                        src={imageUrl}
                        alt={product.productName}
                        className="product-image"
                        onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/300x300?text=No+Image';
                        }}
                    />
                    
                    {/* Discount badge */}
                    {discountPercent > 0 && (
                        <div className="discount-badge">
                            -{discountPercent}%
                        </div>
                    )}
                    
                    {/* Out of stock badge */}
                    {product.quantity <= 0 && (
                        <div className="out-of-stock-badge">
                            Hết hàng
                        </div>
                    )}
                    
                    {/* Quick actions */}
                    <div className="quick-actions">
                        <button 
                            className="action-btn wishlist-btn"
                            onClick={handleWishlist}
                            title={wishlisted ? "Xóa khỏi yêu thích" : "Thêm vào yêu thích"}
                        >
                            <FiHeart className={wishlisted ? 'filled' : ''} />
                        </button>
                        <button 
                            className="action-btn view-btn"
                            title="Xem nhanh"
                        >
                            <FiEye />
                        </button>
                    </div>
                </div>
                
                <div className="product-info">
                    <h6 className="product-title">{product.productName}</h6>
                    <p className="product-description">{product.description.substring(0, 60)}...</p>
                    
                    <div className="price-section">
                        <div className="current-price">
                            {new Intl.NumberFormat('vi-VN', {
                                style: 'currency',
                                currency: 'VND'
                            }).format(finalPrice)}
                        </div>
                        
                        {product.price > finalPrice && (
                            <div className="original-price">
                                {new Intl.NumberFormat('vi-VN', {
                                    style: 'currency',
                                    currency: 'VND'
                                }).format(product.price)}
                            </div>
                        )}
                    </div>
                    
                    <div className="product-meta">
                        <span className="category">
                            {product.category?.title || 'Không có danh mục'}
                        </span>
                        <span className="stock-status">
                            {product.quantity > 0 
                                ? `${product.quantity} sản phẩm có sẵn`
                                : 'Hết hàng'
                            }
                        </span>
                    </div>
                    
                    <button 
                        className="btn btn-primary btn-add-to-cart"
                        onClick={handleAddToCart}
                        disabled={loading || product.quantity <= 0}
                    >
                        {loading ? (
                            <span className="spinner-border spinner-border-sm" role="status">
                                <span className="sr-only">Loading...</span>
                            </span>
                        ) : (
                            <>
                                <FiShoppingCart className="mr-1" />
                                {product.quantity > 0 ? 'Thêm vào giỏ' : 'Hết hàng'}
                            </>
                        )}
                    </button>
                </div>
                
                <style jsx>{`
                    .product-card.grid-view {
                        background: white;
                        border-radius: 8px;
                        overflow: hidden;
                        box-shadow: 0 2px 10px rgba(0,0,0,0.08);
                        transition: all 0.3s ease;
                        display: block;
                        text-decoration: none;
                        color: inherit;
                        height: 100%;
                    }
                    
                    .product-card.grid-view:hover {
                        transform: translateY(-5px);
                        box-shadow: 0 5px 20px rgba(0,0,0,0.15);
                    }
                    
                    .product-image-container {
                        position: relative;
                        height: 200px;
                        overflow: hidden;
                        background: #f8f9fa;
                    }
                    
                    .product-image {
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                        transition: transform 0.5s ease;
                    }
                    
                    .product-card.grid-view:hover .product-image {
                        transform: scale(1.05);
                    }
                    
                    .discount-badge {
                        position: absolute;
                        top: 10px;
                        left: 10px;
                        background: #dc3545;
                        color: white;
                        padding: 4px 8px;
                        border-radius: 4px;
                        font-size: 12px;
                        font-weight: bold;
                    }
                    
                    .out-of-stock-badge {
                        position: absolute;
                        top: 10px;
                        right: 10px;
                        background: rgba(0,0,0,0.7);
                        color: white;
                        padding: 4px 8px;
                        border-radius: 4px;
                        font-size: 12px;
                    }
                    
                    .quick-actions {
                        position: absolute;
                        bottom: 10px;
                        right: 10px;
                        display: flex;
                        gap: 5px;
                        opacity: 0;
                        transform: translateY(10px);
                        transition: all 0.3s ease;
                    }
                    
                    .product-card.grid-view:hover .quick-actions {
                        opacity: 1;
                        transform: translateY(0);
                    }
                    
                    .action-btn {
                        background: white;
                        border: none;
                        width: 35px;
                        height: 35px;
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        box-shadow: 0 2px 5px rgba(0,0,0,0.1);
                        transition: all 0.2s;
                    }
                    
                    .action-btn:hover {
                        background: #007bff;
                        color: white;
                        transform: scale(1.1);
                    }
                    
                    .wishlist-btn .filled {
                        color: #dc3545;
                        fill: #dc3545;
                    }
                    
                    .product-info {
                        padding: 15px;
                    }
                    
                    .product-title {
                        font-size: 16px;
                        font-weight: 600;
                        margin-bottom: 8px;
                        color: #333;
                        height: 40px;
                        overflow: hidden;
                        display: -webkit-box;
                        -webkit-line-clamp: 2;
                        -webkit-box-orient: vertical;
                    }
                    
                    .product-description {
                        font-size: 13px;
                        color: #666;
                        margin-bottom: 10px;
                        height: 40px;
                        overflow: hidden;
                    }
                    
                    .price-section {
                        margin-bottom: 10px;
                    }
                    
                    .current-price {
                        font-size: 18px;
                        font-weight: bold;
                        color: #dc3545;
                    }
                    
                    .original-price {
                        font-size: 14px;
                        color: #999;
                        text-decoration: line-through;
                    }
                    
                    .product-meta {
                        display: flex;
                        justify-content: space-between;
                        font-size: 12px;
                        color: #888;
                        margin-bottom: 15px;
                    }
                    
                    .btn-add-to-cart {
                        width: 100%;
                        border-radius: 6px;
                        font-weight: 500;
                    }
                    
                    @media (max-width: 768px) {
                        .product-image-container {
                            height: 160px;
                        }
                        
                        .product-title {
                            font-size: 14px;
                            height: 36px;
                        }
                        
                        .current-price {
                            font-size: 16px;
                        }
                    }
                `}</style>
            </Link>
        );
    }

    // List View
    return (
        <Link to={`/product/${product.productId}`} className="product-card list-view">
            <div className="row no-gutters">
                <div className="col-md-3">
                    <div className="product-image-container">
                        <img 
                            src={imageUrl}
                            alt={product.productName}
                            className="product-image"
                        />
                        {discountPercent > 0 && (
                            <div className="discount-badge">
                                -{discountPercent}%
                            </div>
                        )}
                    </div>
                </div>
                
                <div className="col-md-6">
                    <div className="product-info">
                        <h5 className="product-title">{product.productName}</h5>
                        <p className="product-description">{product.description}</p>
                        
                        <div className="product-meta">
                            <span className="category">
                                Danh mục: {product.category?.title || 'Không có'}
                            </span>
                            <span className="stock-status">
                                Tình trạng: {product.quantity > 0 ? 'Còn hàng' : 'Hết hàng'}
                            </span>
                        </div>
                    </div>
                </div>
                
                <div className="col-md-3">
                    <div className="product-actions">
                        <div className="price-section">
                            <div className="current-price">
                                {new Intl.NumberFormat('vi-VN', {
                                    style: 'currency',
                                    currency: 'VND'
                                }).format(finalPrice)}
                            </div>
                            
                            {product.price > finalPrice && (
                                <div className="original-price">
                                    {new Intl.NumberFormat('vi-VN', {
                                        style: 'currency',
                                        currency: 'VND'
                                    }).format(product.price)}
                                </div>
                            )}
                        </div>
                        
                        <div className="action-buttons">
                            <button 
                                className="btn btn-primary btn-add-to-cart"
                                onClick={handleAddToCart}
                                disabled={loading || product.quantity <= 0}
                            >
                                <FiShoppingCart className="mr-1" />
                                {product.quantity > 0 ? 'Thêm vào giỏ' : 'Hết hàng'}
                            </button>
                            
                            <button 
                                className="btn btn-outline-secondary btn-wishlist"
                                onClick={handleWishlist}
                            >
                                <FiHeart className={wishlisted ? 'filled' : ''} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <style jsx>{`
                .product-card.list-view {
                    background: white;
                    border-radius: 8px;
                    padding: 15px;
                    margin-bottom: 15px;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
                    display: block;
                    text-decoration: none;
                    color: inherit;
                    transition: all 0.3s ease;
                }
                
                .product-card.list-view:hover {
                    box-shadow: 0 5px 15px rgba(0,0,0,0.1);
                    transform: translateX(5px);
                }
                
                .product-image-container {
                    height: 150px;
                    overflow: hidden;
                    border-radius: 6px;
                    position: relative;
                }
                
                .product-image {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }
                
                .product-info {
                    padding: 0 15px;
                }
                
                .product-title {
                    font-size: 18px;
                    font-weight: 600;
                    margin-bottom: 10px;
                    color: #333;
                }
                
                .product-description {
                    font-size: 14px;
                    color: #666;
                    margin-bottom: 15px;
                    line-height: 1.5;
                }
                
                .product-meta {
                    display: flex;
                    flex-direction: column;
                    gap: 5px;
                    font-size: 13px;
                    color: #888;
                }
                
                .product-actions {
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    align-items: flex-end;
                }
                
                .price-section {
                    text-align: right;
                }
                
                .current-price {
                    font-size: 20px;
                    font-weight: bold;
                    color: #dc3545;
                }
                
                .original-price {
                    font-size: 16px;
                    color: #999;
                    text-decoration: line-through;
                }
                
                .action-buttons {
                    display: flex;
                    gap: 10px;
                    align-items: center;
                }
                
                .btn-add-to-cart {
                    min-width: 140px;
                }
                
                .btn-wishlist {
                    width: 40px;
                    height: 40px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                @media (max-width: 768px) {
                    .product-card.list-view {
                        padding: 10px;
                    }
                    
                    .product-info {
                        padding: 10px 0;
                    }
                    
                    .product-title {
                        font-size: 16px;
                    }
                    
                    .action-buttons {
                        flex-direction: column;
                        width: 100%;
                    }
                    
                    .btn-add-to-cart {
                        width: 100%;
                    }
                }
            `}</style>
        </Link>
    );
};

export default ProductCard;