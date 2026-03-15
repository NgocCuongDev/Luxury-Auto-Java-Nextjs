import React from 'react';
import { Link } from 'react-router-dom';
import { FaStar, FaShoppingCart, FaHeart } from 'react-icons/fa';

const Product = ({
    products = [],
    loading = false,
    error = null,
    formatPrice = (price) => price,
    getImageUrl = (fileName) => fileName,
    calculateDiscountedPrice = (price, discount) => price,
    calculateDiscountPercentage = (price, discount) => 0
}) => {
    // Render loading
    if (loading) {
        return (
            <section className="padding-bottom">
                <header className="section-heading mb-4">
                    <h3 className="title-section">Sản phẩm mới nhất</h3>
                </header>
                <div className="row">
                    {[...Array(8)].map((_, index) => (
                        <div key={index} className="col-xl-3 col-lg-3 col-md-4 col-6 mb-4">
                            <div className="card card-product-grid">
                                <div className="img-wrap placeholder-glow">
                                    <div className="placeholder" style={{ height: '200px', width: '100%' }}></div>
                                </div>
                                <figcaption className="info-wrap">
                                    <div className="placeholder-glow">
                                        <div className="placeholder col-8 mb-1"></div>
                                        <div className="placeholder col-10"></div>
                                        <div className="placeholder col-6 mt-2"></div>
                                    </div>
                                </figcaption>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        );
    }

    // Render error
    if (error) {
        return (
            <section className="padding-bottom">
                <header className="section-heading mb-4">
                    <h3 className="title-section">Sản phẩm mới nhất</h3>
                </header>
                <div className="alert alert-warning">
                    <i className="fas fa-exclamation-triangle mr-2"></i>
                    {error}
                </div>
            </section>
        );
    }

    // Render khi không có sản phẩm
    if (products.length === 0) {
        return (
            <section className="padding-bottom">
                <header className="section-heading mb-4">
                    <h3 className="title-section">Sản phẩm mới nhất</h3>
                </header>
                <div className="text-center py-5">
                    <i className="fas fa-box-open fa-3x text-muted mb-3"></i>
                    <p className="text-muted">Chưa có sản phẩm nào</p>
                </div>
            </section>
        );
    }

    return (
        <section className="padding-bottom">
            <header className="section-heading mb-4">
                <h3 className="title-section">Sản phẩm mới nhất</h3>
                <Link to="/product" className="btn btn-outline-primary float-right">
                    Xem tất cả
                </Link>
            </header>

            <div className="row">
                {products.map((product) => {
                    const discountedPrice = calculateDiscountedPrice(product.price, product.discount);
                    const discountPercentage = calculateDiscountPercentage(product.price, product.discount);
                    
                    return (
                        <div key={product.productId} className="col-xl-3 col-lg-3 col-md-4 col-6 mb-4">
                            <div className="card card-product-grid h-100 border-0 shadow-sm hover-shadow">
                                <div className="position-relative">
                                    <Link to={`/product/${product.productId}`} className="img-wrap">
                                        <img 
                                            src={getImageUrl(product.image)} 
                                            alt={product.productName} 
                                            className="img-fluid"
                                            style={{ height: '200px', width: '100%', objectFit: 'cover' }}
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = require("../../assets/images/items/1.jpg");
                                            }}
                                        />
                                    </Link>
                                    
                                    {/* Discount badge */}
                                    {discountPercentage > 0 && (
                                        <span className="badge badge-danger position-absolute" 
                                              style={{ top: '10px', left: '10px' }}>
                                            -{discountPercentage}%
                                        </span>
                                    )}
                                    
                                    {/* Product actions */}
                                    <div className="product-actions position-absolute" style={{ top: '10px', right: '10px' }}>
                                        <button className="btn btn-sm btn-light rounded-circle mb-2" title="Yêu thích">
                                            <FaHeart size={12} />
                                        </button>
                                        <button className="btn btn-sm btn-light rounded-circle" title="Thêm giỏ hàng">
                                            <FaShoppingCart size={12} />
                                        </button>
                                    </div>
                                </div>
                                
                                <figcaption className="info-wrap p-3">
                                    {/* Rating */}
                                    <div className="rating-stars mb-2">
                                        <div className="d-flex align-items-center">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <FaStar 
                                                    key={star} 
                                                    size={12} 
                                                    className="text-warning mr-1" 
                                                />
                                            ))}
                                            <span className="small text-muted ml-2">(5.0)</span>
                                        </div>
                                    </div>
                                    
                                    {/* Product info */}
                                    <div className="mb-1">
                                        <small className="text-muted">Điện thoại</small>
                                    </div>
                                    <Link to={`/product/${product.productId}`} className="title text-dark font-weight-bold">
                                        {product.productName || 'Chưa có tên sản phẩm'}
                                    </Link>
                                    
                                    {/* Price */}
                                    <div className="price h5 mt-2">
                                        {discountPercentage > 0 ? (
                                            <>
                                                <span className="text-danger font-weight-bold">
                                                    {formatPrice(discountedPrice)}
                                                </span>
                                                <small className="text-muted ml-2">
                                                    <del>{formatPrice(product.price)}</del>
                                                </small>
                                            </>
                                        ) : (
                                            <span className="text-primary font-weight-bold">
                                                {formatPrice(product.price)}
                                            </span>
                                        )}
                                    </div>
                                    
                                    {/* Stock status */}
                                    <div className="mt-2">
                                        <small className={product.quantity > 0 ? 'text-success' : 'text-danger'}>
                                            <i className={`fas fa-${product.quantity > 0 ? 'check' : 'times'} mr-1`}></i>
                                            {product.quantity > 0 ? 'Còn hàng' : 'Hết hàng'}
                                        </small>
                                    </div>
                                </figcaption>
                            </div>
                        </div>
                    );
                })}
            </div>
            
            {/* View all button */}
            {products.length > 0 && (
                <div className="text-center mt-4">
                    <Link to="/product" className="btn btn-primary btn-lg">
                        <i className="fas fa-list mr-2"></i>
                        Xem tất cả sản phẩm
                    </Link>
                </div>
            )}
        </section>
    );
};

export default Product;