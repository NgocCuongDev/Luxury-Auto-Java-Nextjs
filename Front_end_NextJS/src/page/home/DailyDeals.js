import React from 'react';
import { Link } from 'react-router-dom';
import { FaShoppingCart, FaClock } from 'react-icons/fa';

const DailyDeals = ({
    featuredProducts = [],
    formatPrice = (price) => price,
    getImageUrl = (fileName) => fileName,
    calculateDiscountedPrice = (price, discount) => price,
    calculateDiscountPercentage = (price, discount) => 0
}) => {
    if (featuredProducts.length === 0) return null;

    return (
        <section className="padding-bottom">
            <div className="card-deal">
                <div className="row">
                    <div className="col-md-3">
                        <div className="card card-deal bg-primary text-white h-100">
                            <div className="card-body text-center d-flex flex-column justify-content-center">
                                <h3 className="card-title">DEAL CỦA NGÀY</h3>
                                <div className="display-3 font-weight-bold">50%</div>
                                <p className="card-text">Giảm giá đến 50% cho tất cả sản phẩm</p>
                                <div className="deal-countdown mt-3">
                                    <div className="d-flex justify-content-center">
                                        <div className="mx-2 text-center">
                                            <div className="display-4 font-weight-bold">12</div>
                                            <small>Giờ</small>
                                        </div>
                                        <div className="mx-2 text-center">
                                            <div className="display-4 font-weight-bold">45</div>
                                            <small>Phút</small>
                                        </div>
                                        <div className="mx-2 text-center">
                                            <div className="display-4 font-weight-bold">30</div>
                                            <small>Giây</small>
                                        </div>
                                    </div>
                                </div>
                                <button className="btn btn-light btn-lg mt-4">
                                    <FaShoppingCart className="mr-2" /> MUA NGAY
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    <div className="col-md-9">
                        <div className="row">
                            {featuredProducts.map((product) => {
                                const discountedPrice = calculateDiscountedPrice(product.price, product.discount);
                                const discountPercentage = calculateDiscountPercentage(product.price, product.discount);
                                
                                return (
                                    <div key={product.productId} className="col-md-3 col-6 mb-3">
                                        <div className="card card-product border-0 shadow-sm h-100">
                                            <div className="position-relative">
                                                <Link to={`/product/${product.productId}`}>
                                                    <img 
                                                        src={getImageUrl(product.image)} 
                                                        className="card-img-top" 
                                                        alt={product.productName}
                                                        style={{ height: '150px', objectFit: 'cover' }}
                                                        onError={(e) => {
                                                            e.target.onerror = null;
                                                            e.target.src = require("../../assets/images/items/1.jpg");
                                                        }}
                                                    />
                                                </Link>
                                                {discountPercentage > 0 && (
                                                    <span className="badge badge-danger position-absolute" 
                                                          style={{ top: '5px', left: '5px' }}>
                                                        -{discountPercentage}%
                                                    </span>
                                                )}
                                            </div>
                                            <div className="card-body p-2">
                                                <h6 className="card-title mb-1">
                                                    <Link to={`/product/${product.productId}`} className="text-dark">
                                                        {product.productName?.length > 20 
                                                            ? `${product.productName.substring(0, 20)}...` 
                                                            : product.productName}
                                                    </Link>
                                                </h6>
                                                <div className="price-wrap">
                                                    <strong className="price text-danger">
                                                        {formatPrice(discountedPrice)}
                                                    </strong>
                                                    <br />
                                                    <small className="text-muted">
                                                        <del>{formatPrice(product.price)}</del>
                                                    </small>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default DailyDeals;