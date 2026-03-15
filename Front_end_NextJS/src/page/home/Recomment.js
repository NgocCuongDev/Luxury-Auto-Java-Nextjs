import React from 'react';
import { Link } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';

const Recommend = ({
    newProducts = [],
    formatPrice = (price) => price,
    getImageUrl = (fileName) => fileName,
    calculateDiscountedPrice = (price, discount) => price,
    calculateDiscountPercentage = (price, discount) => 0
}) => {
    if (newProducts.length === 0) return null;

    return (
        <section className="padding-bottom">
            <header className="section-heading heading-line">
                <h4 className="title-section text-uppercase">Sản phẩm đề xuất</h4>
            </header>
            
            <div className="row">
                {newProducts.map((product) => {
                    const discountedPrice = calculateDiscountedPrice(product.price, product.discount);
                    const discountPercentage = calculateDiscountPercentage(product.price, product.discount);
                    
                    return (
                        <div key={product.productId} className="col-md-3 col-6 mb-4">
                            <div className="card card-sm card-product-grid border-0 shadow-sm">
                                <Link to={`/product/${product.productId}`} className="img-wrap">
                                    <img 
                                        src={getImageUrl(product.image)} 
                                        alt={product.productName}
                                        style={{ height: '120px', objectFit: 'cover' }}
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = require("../../assets/images/items/1.jpg");
                                        }}
                                    />
                                </Link>
                                <figcaption className="info-wrap">
                                    <Link to={`/product/${product.productId}`} className="title">
                                        {product.productName?.length > 25 
                                            ? `${product.productName.substring(0, 25)}...` 
                                            : product.productName}
                                    </Link>
                                    <div className="price mt-1">
                                        {discountPercentage > 0 ? (
                                            <>
                                                <span className="text-danger font-weight-bold">
                                                    {formatPrice(discountedPrice)}
                                                </span>
                                                <small className="text-muted ml-1">
                                                    <del>{formatPrice(product.price)}</del>
                                                </small>
                                            </>
                                        ) : (
                                            <span className="text-primary font-weight-bold">
                                                {formatPrice(product.price)}
                                            </span>
                                        )}
                                    </div>
                                    <div className="rating-wrap mb-1">
                                        <div className="d-flex align-items-center">
                                            <FaStar size={10} className="text-warning mr-1" />
                                            <FaStar size={10} className="text-warning mr-1" />
                                            <FaStar size={10} className="text-warning mr-1" />
                                            <FaStar size={10} className="text-warning mr-1" />
                                            <FaStar size={10} className="text-warning mr-1" />
                                            <small className="text-muted ml-2">(5.0)</small>
                                        </div>
                                    </div>
                                </figcaption>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
};

export default Recommend;