import React from 'react';
import { Link } from 'react-router-dom';
import { FaShoppingCart, FaHeart, FaEye } from 'react-icons/fa';
import AddToCartButton from '../../context/AddToCartButton';

const RelatedProducts = ({ 
  products = [], 
  formatPrice, 
  getImageUrl,
  currentProductId,
  navigate
}) => {
  if (products.length === 0) return null;

  return (
    <section className="section-name padding-y bg-white">
      <div className="container">
        <h3 className="font-weight-bold mb-4">Sản phẩm liên quan</h3>
        
        <div className="row">
          {products.map(product => {
            const discountPercentage = product.discount || 0;
            const finalPrice = product.specialPrice || product.price;
            
            return (
              <div key={product.productId} className="col-md-3 col-sm-6 mb-4">
                <div className="card product-card border-0 shadow-sm h-100">
                  <div className="position-relative">
                    <Link to={`/product/${product.productId}`}>
                      <img 
                        src={getImageUrl(product.image)} 
                        className="card-img-top" 
                        alt={product.productName}
                        style={{height: '200px', objectFit: 'cover'}}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = require("../../assets/images/items/1.jpg");
                        }}
                      />
                    </Link>
                    
                    {/* Product Actions */}
                    <div className="product-actions position-absolute" style={{top: '10px', right: '10px'}}>
                      <button 
                        className="btn btn-sm btn-light rounded-circle mb-2"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          navigate(`/product/${product.productId}`);
                          window.scrollTo(0, 0);
                        }}
                        title="Xem nhanh"
                      >
                        <FaEye size={14} />
                      </button>
                      <AddToCartButton
                        product={product}
                        quantity={1}
                        className="btn-light rounded-circle"
                        size="sm"
                        showIcon={true}
                        showText={false}
                        style={{ padding: '6px' }}
                      />
                    </div>
                    
                    {/* Discount Badge */}
                    {discountPercentage > 0 && (
                      <div className="position-absolute" style={{top: '10px', left: '10px'}}>
                        <span className="badge badge-danger py-1 px-2">
                          -{discountPercentage}%
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <div className="card-body d-flex flex-column">
                    <h6 className="card-title">
                      <Link 
                        to={`/product/${product.productId}`} 
                        className="text-dark text-decoration-none"
                      >
                        {product.productName}
                      </Link>
                    </h6>
                    
                    <div className="price-wrap mb-2">
                      {discountPercentage > 0 ? (
                        <>
                          <strong className="price h5 text-danger">
                            {formatPrice(finalPrice)}
                          </strong>
                          <small className="text-muted ml-2">
                            <del>{formatPrice(product.price)}</del>
                          </small>
                        </>
                      ) : (
                        <strong className="price h5 text-primary">
                          {formatPrice(product.price)}
                        </strong>
                      )}
                    </div>
                    
                    <p className="card-text small text-muted flex-grow-1">
                      {product.description && product.description.length > 60
                        ? `${product.description.substring(0, 60)}...`
                        : product.description || 'Sản phẩm chất lượng cao'}
                    </p>
                    
                    <div className="mt-auto pt-2">
                      <div className="d-flex justify-content-between">
                        <Link 
                          to={`/product/${product.productId}`} 
                          className="btn btn-outline-primary btn-sm flex-fill mr-2"
                        >
                          Xem chi tiết
                        </Link>
                        <AddToCartButton
                          product={product}
                          quantity={1}
                          className="btn-outline-secondary btn-sm"
                          size="sm"
                          showIcon={true}
                          showText={false}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        {products.length >= 4 && (
          <div className="text-center mt-4">
            <Link to="/products" className="btn btn-primary">
              Xem tất cả sản phẩm
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default RelatedProducts;