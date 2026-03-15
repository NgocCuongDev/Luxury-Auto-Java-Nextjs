import React, { useState, useEffect, useCallback } from 'react';
import {
    FaShoppingCart, FaEnvelope, FaHeart, FaShareAlt,
    FaStar, FaChevronLeft, FaChevronRight, FaCheckCircle,
    FaTruck, FaShieldAlt, FaUndo, FaPlus, FaMinus
} from 'react-icons/fa';
import AddToCartButton from '../../context/AddToCartButton';
import { useCart } from '../../context/CartContext';

const SectionContent = ({
    product,
    quantity: initialQuantity = 1,
    selectedImage = null,
    formatPrice = (price) => price,
    getImageUrl = (fileName) => fileName,
    calculateRating = () => 4.5,
    onIncreaseQuantity = () => {},
    onDecreaseQuantity = () => {},
    onQuantityChange = () => {},
    onContactSupplier = () => { },
    onShareProduct = () => { },
    onToggleFavorite = () => { }
}) => {
    const { cartCount, findCartItem, updateQuantity } = useCart();
    const [mainImage, setMainImage] = useState(selectedImage);
    const [thumbnails, setThumbnails] = useState([]);
    const [isFavorite, setIsFavorite] = useState(false);
    const [quantity, setQuantity] = useState(initialQuantity);
    const [currentCartItem, setCurrentCartItem] = useState(null);

    // Hàm xử lý thêm vào giỏ thành công
    const handleAddToCartSuccess = useCallback((result) => {
        console.log('Add to cart success:', result);
        if (result.action === 'update') {
            setCurrentCartItem(prev => prev ? {
                ...prev,
                quantity: result.newQuantity || quantity
            } : null);
        }
    }, [quantity]);

    // Hàm tính số tiền được giảm từ discount phần trăm
    const calculateDiscountAmount = (price, discountPercent) => {
        if (!price || price <= 0 || !discountPercent || discountPercent <= 0) return 0;
        return (price * discountPercent) / 100;
    };

    // Tính các giá trị cần hiển thị
    const discountAmount = product?.discount ? calculateDiscountAmount(product.price, product.discount) : 0;
    const discountPercentage = product?.discount || 0;
    const savedAmount = discountAmount;
    const finalPrice = product?.specialPrice || (product?.price - discountAmount);

    // Khởi tạo hình ảnh
    useEffect(() => {
        if (product && product.image) {
            const mainImg = getImageUrl(product.image);
            setMainImage(mainImg);

            // Tạo thumbnails
            const thumbs = [
                mainImg,
                require("../../assets/images/items/15-1.jpg"),
                require("../../assets/images/items/15-2.jpg"),
                mainImg
            ];
            setThumbnails(thumbs);
        }
    }, [product, getImageUrl]);

    // Kiểm tra yêu thích
    useEffect(() => {
        if (product) {
            const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
            setIsFavorite(favorites.some(fav => fav.productId === product.productId));
        }
    }, [product]);

    // Kiểm tra sản phẩm đã có trong giỏ hàng
    useEffect(() => {
        if (product?.productId) {
            const cartItem = findCartItem(product.productId);
            setCurrentCartItem(cartItem);
            if (cartItem) {
                setQuantity(cartItem.quantity);
            } else {
                setQuantity(initialQuantity);
            }
        }
    }, [product, findCartItem, initialQuantity]);

    // Early return - phải đặt SAU tất cả hooks
    if (!product) return null;

    const rating = calculateRating();
    const isInCart = !!currentCartItem;

    return (
        <section className="section-content bg-white padding-y">
            <div className="container">
                {/* Breadcrumb */}
                <nav aria-label="breadcrumb" className="mb-4">
                    <ol className="breadcrumb">
                        <li className="breadcrumb-item"><a href="/" className="text-decoration-none">Trang chủ</a></li>
                        <li className="breadcrumb-item"><a href="/products" className="text-decoration-none">Sản phẩm</a></li>
                        <li className="breadcrumb-item active" aria-current="page">{product.productName}</li>
                    </ol>
                </nav>

                {/* ============================ PRODUCT DETAIL ======================== */}
                <div className="row">
                    {/* Product Images */}
                    <aside className="col-md-6">
                        <div className="card border-0 shadow-sm">
                            <article className="gallery-wrap">
                                {/* Main Image */}
                                <div className="img-big-wrap position-relative">
                                    <div className="position-relative" style={{ minHeight: '400px' }}>
                                        <img
                                            src={mainImage}
                                            alt={product.productName}
                                            className="img-fluid rounded"
                                            style={{
                                                width: '100%',
                                                height: '400px',
                                                objectFit: 'cover'
                                            }}
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = require("../../assets/images/items/15.jpg");
                                            }}
                                        />

                                        {/* Badges */}
                                        {discountPercentage > 0 && (
                                            <div className="position-absolute top-0 start-0 m-3">
                                                <span className="badge badge-danger py-2 px-3">
                                                    -{discountPercentage}% OFF
                                                </span>
                                            </div>
                                        )}

                                        {product.quantity === 0 && (
                                            <div className="position-absolute top-0 end-0 m-3">
                                                <span className="badge badge-warning py-2 px-3">
                                                    HẾT HÀNG
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Thumbnails */}
                                <div className="thumbs-wrap mt-3 d-flex justify-content-center">
                                    {thumbnails.map((thumb, index) => (
                                        <button
                                            key={index}
                                            type="button"
                                            className={`btn btn-sm m-1 p-0 ${mainImage === thumb ? 'border-primary' : 'border-light'}`}
                                            onClick={() => setMainImage(thumb)}
                                            style={{
                                                width: '70px',
                                                height: '70px',
                                                border: '2px solid'
                                            }}
                                        >
                                            <img
                                                src={thumb}
                                                alt={`Thumbnail ${index + 1}`}
                                                className="img-fluid h-100 w-100"
                                                style={{ objectFit: 'cover' }}
                                            />
                                        </button>
                                    ))}
                                </div>
                            </article>
                        </div>
                    </aside>

                    {/* Product Info */}
                    <main className="col-md-6">
                        <article className="product-info-aside p-3">
                            {/* Product Name and Actions */}
                            <div className="d-flex justify-content-between align-items-start mb-3">
                                <h1 className="title h3 font-weight-bold mb-0">{product.productName}</h1>
                                <div className="d-flex">
                                    <button
                                        className={`btn btn-sm ${isFavorite ? 'btn-danger' : 'btn-outline-danger'} mr-2`}
                                        onClick={() => {
                                            const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
                                            const isCurrentlyFavorite = favorites.some(fav => fav.productId === product.productId);
                                            
                                            if (isCurrentlyFavorite) {
                                                const newFavorites = favorites.filter(fav => fav.productId !== product.productId);
                                                localStorage.setItem('favorites', JSON.stringify(newFavorites));
                                                setIsFavorite(false);
                                                alert('Đã xóa khỏi danh sách yêu thích!');
                                            } else {
                                                favorites.push({
                                                    productId: product.productId,
                                                    productName: product.productName,
                                                    price: product.price,
                                                    image: product.image
                                                });
                                                localStorage.setItem('favorites', JSON.stringify(favorites));
                                                setIsFavorite(true);
                                                alert('Đã thêm vào danh sách yêu thích!');
                                            }
                                        }}
                                        title={isFavorite ? 'Bỏ yêu thích' : 'Yêu thích'}
                                    >
                                        <FaHeart />
                                    </button>
                                    <button
                                        className="btn btn-sm btn-outline-secondary"
                                        onClick={() => {
                                            const url = window.location.href;
                                            if (navigator.share) {
                                                navigator.share({
                                                    title: product.productName,
                                                    text: `Xem sản phẩm: ${product.productName}`,
                                                    url: url,
                                                });
                                            } else {
                                                navigator.clipboard.writeText(url);
                                                alert('Đã sao chép link sản phẩm vào clipboard!');
                                            }
                                        }}
                                        title="Chia sẻ"
                                    >
                                        <FaShareAlt />
                                    </button>
                                </div>
                            </div>

                            {/* Rating */}
                            <div className="rating-wrap mb-3">
                                <div className="d-flex align-items-center">
                                    <div className="text-warning mr-2">
                                        {[...Array(5)].map((_, i) => (
                                            <FaStar
                                                key={i}
                                                className={i < Math.floor(rating) ? 'fas' : 'far'}
                                                style={{ color: i < rating ? '#ffc107' : '#e4e5e9' }}
                                            />
                                        ))}
                                    </div>
                                    <span className="ml-2 font-weight-bold">{rating.toFixed(1)}</span>
                                    <span className="text-muted ml-2">(132 đánh giá)</span>
                                    <span className="text-success ml-3">
                                        <FaCheckCircle className="mr-1" /> 154 đã bán
                                    </span>
                                </div>
                            </div>

                            {/* Price */}
                            <div className="price-section mb-4">
                                {discountPercentage > 0 ? (
                                    <>
                                        <h2 className="text-danger font-weight-bold mb-2">
                                            {formatPrice(finalPrice)}
                                        </h2>
                                        <div className="d-flex align-items-center">
                                            <span className="text-muted mr-3">
                                                <del>{formatPrice(product.price)}</del>
                                            </span>
                                            <span className="badge badge-danger py-1 px-2">
                                                Giảm {discountPercentage}%
                                            </span>
                                        </div>
                                        <div className="text-success small mt-1">
                                            <i className="fas fa-money-bill-wave mr-1"></i>
                                            Tiết kiệm {formatPrice(savedAmount)}
                                        </div>
                                    </>
                                ) : (
                                    <h2 className="text-primary font-weight-bold">
                                        {formatPrice(product.price)}
                                    </h2>
                                )}

                                <small className="text-muted d-block mt-1">
                                    Giá đã bao gồm VAT
                                </small>
                            </div>

                            {/* Description */}
                            <div className="product-description mb-4">
                                <h5 className="font-weight-bold mb-3">Mô tả sản phẩm</h5>
                                <p className="mb-0 text-justify">
                                    {product.description || 'Sản phẩm chất lượng cao với thiết kế hiện đại và tính năng vượt trội.'}
                                </p>
                            </div>

                            {/* Product Info Table */}
                            <div className="product-info-table mb-4">
                                <h5 className="font-weight-bold mb-3">Thông tin chi tiết</h5>
                                <div className="table-responsive">
                                    <table className="table table-sm table-borderless">
                                        <tbody>
                                            <tr>
                                                <td className="text-muted" style={{ width: '140px' }}>Mã sản phẩm</td>
                                                <td className="font-weight-bold">SP-{product.productId.toString().padStart(6, '0')}</td>
                                            </tr>
                                            <tr>
                                                <td className="text-muted">Tình trạng</td>
                                                <td>
                                                    {product.quantity > 0 ? (
                                                        <span className="text-success">
                                                            <FaCheckCircle className="mr-1" /> Còn {product.quantity} sản phẩm
                                                        </span>
                                                    ) : (
                                                        <span className="text-danger">
                                                            <FaCheckCircle className="mr-1" /> Hết hàng
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td className="text-muted">Giảm giá</td>
                                                <td className="font-weight-bold text-danger">
                                                    {discountPercentage > 0 ? `${discountPercentage}% (${formatPrice(savedAmount)})` : 'Không có'}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td className="text-muted">Giá sau giảm</td>
                                                <td className="font-weight-bold text-primary">
                                                    {formatPrice(finalPrice)}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td className="text-muted">Bảo hành</td>
                                                <td>12 tháng</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Quantity and Actions */}
                            <div className="product-actions mt-4 pt-3 border-top">
                                <div className="row align-items-center">
                                    <div className="col-lg-4 mb-3 mb-lg-0">
                                        <div className="quantity-selector">
                                            <label className="form-label font-weight-bold">Số lượng:</label>
                                            <div className="input-group input-group-lg">
                                                <div className="input-group-prepend">
                                                    <button
                                                        className="btn btn-outline-secondary"
                                                        type="button"
                                                        onClick={onDecreaseQuantity}
                                                        disabled={quantity <= 1}
                                                        style={{ minWidth: '45px' }}
                                                    >
                                                        <FaMinus />
                                                    </button>
                                                </div>
                                                <input
                                                    type="number"
                                                    className="form-control text-center font-weight-bold"
                                                    value={quantity}
                                                    min="1"
                                                    max={product?.quantity || 99}
                                                    onChange={(e) => onQuantityChange(e.target.value)}
                                                    style={{ 
                                                        fontSize: '1.2rem',
                                                        height: '45px'
                                                    }}
                                                />
                                                <div className="input-group-append">
                                                    <button
                                                        className="btn btn-outline-secondary"
                                                        type="button"
                                                        onClick={onIncreaseQuantity}
                                                        disabled={product?.quantity && quantity >= product.quantity}
                                                        style={{ minWidth: '45px' }}
                                                    >
                                                        <FaPlus />
                                                    </button>
                                                </div>
                                            </div>
                                            {product?.quantity && (
                                                <small className="form-text text-muted mt-1">
                                                    Tối đa: {product.quantity} sản phẩm
                                                </small>
                                            )}
                                        </div>
                                    </div>

                                    <div className="col-lg-8">
                                        <div className="d-flex flex-column flex-sm-row gap-2">
                                            {/* Add to Cart Button */}
                                            <AddToCartButton
                                                product={product}
                                                quantity={quantity}
                                                className="btn-primary flex-fill"
                                                size="lg"
                                                showIcon={true}
                                                showText={true}
                                                showQuantity={true}
                                                showStockInfo={true}
                                                onSuccess={handleAddToCartSuccess}
                                                style={{ minHeight: '45px' }}
                                            />

                                            <button
                                                className="btn btn-outline-primary btn-lg ml-2"
                                                onClick={onContactSupplier}
                                                style={{ minHeight: '45px' }}
                                            >
                                                <FaEnvelope className="mr-2" />
                                                LIÊN HỆ
                                            </button>
                                        </div>
                                        
                                        {/* Cart status */}
                                        {isInCart && (
                                            <div className="mt-2">
                                                <small className="text-success">
                                                    <FaCheckCircle className="mr-1" />
                                                    Sản phẩm đã có trong giỏ hàng ({currentCartItem?.quantity || 0} cái)
                                                </small>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Cart quick view */}
                                <div className="cart-quick-view mt-3 d-flex align-items-center">
                                    <FaShoppingCart className="mr-2 text-primary" />
                                    <small className="text-muted mr-2">Giỏ hàng hiện có:</small>
                                    <span className="badge badge-primary badge-pill px-3 py-2">
                                        {cartCount} sản phẩm
                                    </span>
                                    <a href="/cart" className="ml-3 text-primary font-weight-bold">
                                        Xem giỏ hàng →
                                    </a>
                                </div>

                                {/* Quick Features */}
                                <div className="row mt-4">
                                    <div className="col-6 col-md-3 text-center mb-3">
                                        <div className="text-primary mb-2">
                                            <FaTruck size={24} />
                                        </div>
                                        <small className="d-block">Giao hàng toàn quốc</small>
                                    </div>
                                    <div className="col-6 col-md-3 text-center mb-3">
                                        <div className="text-primary mb-2">
                                            <FaShieldAlt size={24} />
                                        </div>
                                        <small className="d-block">Bảo hành chính hãng</small>
                                    </div>
                                    <div className="col-6 col-md-3 text-center mb-3">
                                        <div className="text-primary mb-2">
                                            <FaUndo size={24} />
                                        </div>
                                        <small className="d-block">Đổi trả 7 ngày</small>
                                    </div>
                                    <div className="col-6 col-md-3 text-center mb-3">
                                        <div className="text-primary mb-2">
                                            <FaCheckCircle size={24} />
                                        </div>
                                        <small className="d-block">Chính hãng 100%</small>
                                    </div>
                                </div>
                            </div>
                        </article>
                    </main>
                </div>
            </div>
        </section>
    );
};

export default SectionContent;