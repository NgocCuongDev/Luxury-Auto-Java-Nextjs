import React, { useState, useEffect } from 'react';
import Banner1 from "../page/home/Banner1";
import Banner2 from "../page/home/Banner2";
import Category from "../page/home/Category";
import DailyDeals from "../page/home/DailyDeals";
import Product from "../page/home/Product";
import Recommend from "../page/home/Recomment";
import Slider from "../page/home/Slider";
import { GET_ALL_WITH_ERROR_HANDLING } from '../_service/apiService';

function Home() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [newProducts, setNewProducts] = useState([]);

    // Hàm lấy danh sách sản phẩm
    const fetchProducts = async () => {
        setLoading(true);
        setError(null);

        try {
            // Lấy tất cả sản phẩm (8 sản phẩm đầu tiên)
            const response = await GET_ALL_WITH_ERROR_HANDLING('/public/products', {
                pageNumber: 1,
                pageSize: 8,
                sortBy: 'productId',
                sortOrder: 'desc'
            }, { content: [] });

            if (response && response.content) {
                setProducts(response.content);
                
                // Lấy sản phẩm nổi bật (4 sản phẩm đầu)
                setFeaturedProducts(response.content.slice(0, 4));
                
                // Lấy sản phẩm mới (sản phẩm có ID cao nhất)
                setNewProducts(response.content.sort((a, b) => b.productId - a.productId).slice(0, 4));
            } else {
                setProducts([]);
                setFeaturedProducts([]);
                setNewProducts([]);
            }
        } catch (err) {
            console.error('Error fetching products for home:', err);
            setError('Không thể tải danh sách sản phẩm');
            setProducts([]);
            setFeaturedProducts([]);
            setNewProducts([]);
        } finally {
            setLoading(false);
        }
    };

    // Load dữ liệu khi component mount
    useEffect(() => {
        fetchProducts();
    }, []);

    // Format giá tiền
    const formatPrice = (price) => {
        if (price === null || price === undefined) return 'Liên hệ';
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(price);
    };

    // Lấy URL hình ảnh
    const getImageUrl = (fileName) => {
        if (!fileName) {
            try {
                return require('../assets/images/items/1.jpg');
            } catch (err) {
                return 'https://via.placeholder.com/300x200?text=No+Image';
            }
        }
        return `http://localhost:8080/api/public/products/image/${fileName}`;
    };

    // Tính giá sau discount
    const calculateDiscountedPrice = (price, discount) => {
        if (!price || price <= 0) return price;
        if (!discount || discount <= 0) return price;
        
        const validDiscount = Math.min(discount, price);
        const finalPrice = price - validDiscount;
        
        return Math.max(finalPrice, 0);
    };

    // Tính phần trăm giảm giá
    const calculateDiscountPercentage = (price, discount) => {
        if (!price || price <= 0) return 0;
        if (!discount || discount <= 0) return 0;
        
        const validDiscount = Math.min(discount, price);
        const percentage = (validDiscount / price) * 100;
        
        return Math.min(Math.round(percentage), 99);
    };

    return (
        <div>
            <Slider />
            <Product 
                products={products}
                loading={loading}
                error={error}
                formatPrice={formatPrice}
                getImageUrl={getImageUrl}
                calculateDiscountedPrice={calculateDiscountedPrice}
                calculateDiscountPercentage={calculateDiscountPercentage}
            />
            <Banner1 />
            <DailyDeals 
                featuredProducts={featuredProducts}
                formatPrice={formatPrice}
                getImageUrl={getImageUrl}
                calculateDiscountedPrice={calculateDiscountedPrice}
                calculateDiscountPercentage={calculateDiscountPercentage}
            />
            <Banner2 />
            <Category />
            <Recommend 
                newProducts={newProducts}
                formatPrice={formatPrice}
                getImageUrl={getImageUrl}
                calculateDiscountedPrice={calculateDiscountedPrice}
                calculateDiscountPercentage={calculateDiscountPercentage}
            />
            
        </div>
    );
}

export default Home;