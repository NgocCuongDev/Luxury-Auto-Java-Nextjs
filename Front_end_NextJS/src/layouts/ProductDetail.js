import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { GET_ID, GET_ALL_WITH_ERROR_HANDLING } from '../_service/apiService';
import SectionContent from '../page/productdetail/SectionContent';
import SectionInfor from '../page/productdetail/SectionInfor';
import RelatedProducts from '../page/productdetail/RelatedProducts';

const ProductDetailLayout = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  
  // State management
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(null);

  // Hàm lấy chi tiết sản phẩm
  const fetchProductDetail = async () => {
    if (!productId) {
      setError('Không tìm thấy ID sản phẩm');
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      // Lấy thông tin sản phẩm
      const productData = await GET_ID('/public/products', productId);
      console.log('Product detail:', productData);
      
      if (!productData) {
        throw new Error('Không tìm thấy sản phẩm');
      }

      // SỬA: Đảm bảo dữ liệu đúng format
      const formattedProduct = {
        ...productData,
        // Đảm bảo specialPrice không bị null (sửa lỗi chính tả speciaPrice)
        specialPrice: productData.specialPrice || productData.speciaPrice || productData.price,
        // Tính số tiền được giảm từ discount %
        discountAmount: calculateDiscountAmount(productData.price, productData.discount)
      };

      setProduct(formattedProduct);
      
      // Set ảnh chính
      if (formattedProduct.image) {
        setSelectedImage(getImageUrl(formattedProduct.image));
      }
      
      // Lấy sản phẩm liên quan (cùng category nếu có)
      await fetchRelatedProducts(formattedProduct);
      
      setError(null);
    } catch (err) {
      console.error('Error fetching product detail:', err);
      setError(err.response?.data?.message || 'Không thể tải thông tin sản phẩm. Vui lòng thử lại sau.');
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  // Hàm tính số tiền được giảm từ discount phần trăm
  const calculateDiscountAmount = (price, discountPercent) => {
    if (!price || price <= 0 || !discountPercent || discountPercent <= 0) return 0;
    return (price * discountPercent) / 100;
  };

  // Hàm lấy sản phẩm liên quan
  const fetchRelatedProducts = async (currentProduct) => {
    try {
      // Lấy tất cả sản phẩm, sau đó filter sản phẩm liên quan
      const response = await GET_ALL_WITH_ERROR_HANDLING('/public/products', {
        pageNumber: 1,
        pageSize: 8,
        sortBy: 'productId',
        sortOrder: 'desc'
      }, { content: [] });

      if (response && response.content) {
        // Format lại dữ liệu sản phẩm liên quan
        const formattedRelatedProducts = response.content
          .filter(p => p.productId !== currentProduct.productId)
          .slice(0, 4) // Lấy tối đa 4 sản phẩm
          .map(p => ({
            ...p,
            specialPrice: p.specialPrice || p.speciaPrice || p.price,
            discountAmount: calculateDiscountAmount(p.price, p.discount)
          }));
        
        setRelatedProducts(formattedRelatedProducts);
      }
    } catch (err) {
      console.error('Error fetching related products:', err);
      setRelatedProducts([]);
    }
  };

  // Load dữ liệu khi component mount hoặc productId thay đổi
  useEffect(() => {
    fetchProductDetail();
  }, [productId]);

  // Hàm xử lý tăng số lượng
  const handleIncreaseQuantity = () => {
    setQuantity(prev => prev + 1);
  };

  // Hàm xử lý giảm số lượng
  const handleDecreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  // Hàm xử lý thay đổi số lượng từ input
  const handleQuantityChange = (value) => {
    const numValue = parseInt(value);
    if (numValue > 0) {
      setQuantity(numValue);
    }
  };

  // Format giá tiền - SỬA LẠI ĐỂ HIỂN THỊ ĐÚNG
  const formatPrice = (price) => {
    if (!price && price !== 0) return 'Liên hệ';
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  // Lấy URL hình ảnh
  const getImageUrl = (fileName) => {
    if (!fileName || fileName === 'default.png') {
      return require('../assets/images/items/1.jpg');
    }
    return `http://localhost:8080/api/public/products/image/${fileName}`;
  };

  // Tính rating dựa trên productId (tạm thời)
  const calculateRating = () => {
    if (!product) return 4.5;
    return (product.productId % 5) + 3.5;
  };

  // Render loading
  if (loading) {
    return (
      <div className="section-content padding-y">
        <div className="container">
          <div className="text-center py-5">
            <div className="spinner-border text-primary" style={{width: '3rem', height: '3rem'}} role="status">
              <span className="sr-only">Loading...</span>
            </div>
            <p className="mt-3">Đang tải thông tin sản phẩm...</p>
          </div>
        </div>
      </div>
    );
  }

  // Render error
  if (error || !product) {
    return (
      <div className="section-content padding-y">
        <div className="container">
          <div className="alert alert-danger alert-dismissible fade show" role="alert">
            <h4 className="alert-heading">Không tìm thấy sản phẩm!</h4>
            <p>{error || 'Sản phẩm bạn tìm kiếm không tồn tại hoặc đã bị xóa.'}</p>
            <button type="button" className="close" data-dismiss="alert" aria-label="Close">
              <span aria-hidden="true">&times;</span>
            </button>
            <hr />
            <div className="mb-0">
              <button 
                className="btn btn-primary mr-2" 
                onClick={() => navigate(-1)}
              >
                Quay lại
              </button>
              <button 
                className="btn btn-outline-secondary" 
                onClick={() => navigate('/products')}
              >
                Xem tất cả sản phẩm
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Props cho SectionContent
  const sectionContentProps = {
    product,
    quantity,
    selectedImage,
    formatPrice,
    getImageUrl,
    calculateRating,
    onIncreaseQuantity: handleIncreaseQuantity,
    onDecreaseQuantity: handleDecreaseQuantity,
    onQuantityChange: handleQuantityChange
  };

  // Props cho SectionInfor
  const sectionInforProps = {
    product,
    getImageUrl,
    formatPrice
  };

  // Props cho RelatedProducts
  const relatedProductsProps = {
    products: relatedProducts,
    formatPrice,
    getImageUrl,
    currentProductId: product.productId,
    navigate
  };

  return (
    <>
      <SectionContent {...sectionContentProps} />
      <SectionInfor {...sectionInforProps} />
      <RelatedProducts {...relatedProductsProps} />
    </>
  );
};

export default ProductDetailLayout;