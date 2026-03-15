import React, { createContext, useState, useContext, useEffect, useCallback, useRef } from 'react';
import { ADD_OR_UPDATE_CART, UPDATE_CART_ITEM, REMOVE_FROM_CART, GET_CART } from '../_service/apiService';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState(null);
    const [cartItems, setCartItems] = useState([]);
    const [cartCount, setCartCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isInitialized, setIsInitialized] = useState(false);

    const isMounted = useRef(true);

    // ========== HÀM TÍNH TOÁN GIÁ ==========
    const calculateItemPrice = useCallback((item) => {
        if (!item) return 0;
        
        // Ưu tiên specialPrice
        if (item.specialPrice && item.specialPrice > 0) {
            return item.specialPrice;
        }
        
        // Nếu không có specialPrice, tính từ price và discount phần trăm
        const originalPrice = item.price || 0;
        const discountPercent = item.discount || 0;
        
        if (discountPercent > 0) {
            const discountAmount = (originalPrice * discountPercent) / 100;
            return Math.max(originalPrice - discountAmount, 0);
        }
        
        return originalPrice;
    }, []);

    const calculateItemDiscountPercentage = useCallback((item) => {
        if (!item || !item.price || item.price <= 0) return 0;

        const itemPrice = calculateItemPrice(item);
        if (itemPrice >= item.price) return 0;

        const percentage = ((item.price - itemPrice) / item.price) * 100;
        return Math.min(Math.round(percentage), 99);
    }, [calculateItemPrice]);

    const calculateTotal = useCallback(() => {
        return cartItems.reduce((total, item) => {
            const itemPrice = calculateItemPrice(item);
            return total + (itemPrice * (item.quantity || 1));
        }, 0);
    }, [cartItems, calculateItemPrice]);

    const calculateDiscountTotal = useCallback(() => {
        return cartItems.reduce((total, item) => {
            const originalPrice = item.price || 0;
            const discountPercent = item.discount || 0;
            if (discountPercent > 0) {
                const discountAmount = (originalPrice * discountPercent) / 100;
                return total + (discountAmount * (item.quantity || 1));
            }
            return total;
        }, 0);
    }, [cartItems]);

    const calculateOriginalTotal = useCallback(() => {
        return cartItems.reduce((total, item) => {
            return total + ((item.price || 0) * (item.quantity || 1));
        }, 0);
    }, [cartItems]);

    // ========== HÀM LOAD CART ==========
    const loadCart = useCallback(async () => {
        if (!isMounted.current) return;

        try {
            setLoading(true);
            const userEmail = localStorage.getItem('userEmail');
            const cartId = localStorage.getItem('cartId');

            console.log('🔄 Loading cart...', { userEmail, cartId });

            if (!userEmail) {
                console.log('⚠️ No user email found');
                setCartItems([]);
                setCartCount(0);
                return;
            }

            // Nếu không có cartId, không gọi API - server sẽ tạo cart mới khi addToCart
            if (!cartId) {
                console.log('⚠️ No cartId found, cart is empty');
                setCartItems([]);
                setCartCount(0);
                setCart(null);
                return;
            }

            // Gọi API để lấy cart
            console.log('📡 Calling GET_CART API...');
            const cartData = await GET_CART(userEmail, cartId);
            console.log('📦 API Response:', cartData);

            if (!cartData) {
                console.log('⚠️ No cart data returned');
                setCartItems([]);
                setCartCount(0);
                return;
            }

            // Xử lý dữ liệu từ API
            let items = [];
            let totalQuantity = 0;

            if (cartData.products && Array.isArray(cartData.products) && cartData.products.length > 0) {
                console.log(`🎯 Found ${cartData.products.length} products`);

                items = cartData.products.map(product => {
                    const quantity = product.inCartQuantity || 1;
                    return {
                        productId: product.productId,
                        productName: product.productName,
                        price: product.price || 0,
                        discount: product.discount || 0,
                        specialPrice: product.specialPrice || product.speciaPrice || product.price,
                        image: product.image,
                        quantity: quantity,
                        product: product
                    };
                });

                totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
            }

            // Cập nhật state
            setCart(cartData);
            setCartItems(items);
            setCartCount(totalQuantity);

            console.log('🎉 Cart loaded successfully!', {
                itemCount: items.length,
                totalItems: totalQuantity
            });

        } catch (err) {
            console.error('❌ Error loading cart:', err);
            
            // Nếu lỗi 404 (cart không tồn tại), xóa cartId cũ
            if (err.response?.status === 404) {
                console.log('🗑️ Cart not found, removing cartId from localStorage');
                localStorage.removeItem('cartId');
                setCartItems([]);
                setCartCount(0);
                setCart(null);
            } else {
                setError(err.message || 'Không thể tải giỏ hàng');
                setCartItems([]);
                setCartCount(0);
            }
        } finally {
            if (isMounted.current) {
                setLoading(false);
            }
        }
    }, []);

    // ========== HÀM QUẢN LÝ CART ==========
    const findCartItem = useCallback((productId) => {
        return cartItems.find(item => item.productId === productId);
    }, [cartItems]);

    const addToCart = useCallback(async (product, quantity = 1) => {
        if (!isMounted.current) return { success: false, message: 'Component unmounted' };

        try {
            setLoading(true);
            const userEmail = localStorage.getItem('userEmail');
            let cartId = localStorage.getItem('cartId');

            if (!userEmail) {
                return {
                    success: false,
                    message: 'Vui lòng đăng nhập',
                    action: 'login'
                };
            }

            console.log('➕ Adding to cart:', {
                productId: product.productId,
                productName: product.productName,
                quantity,
                cartId,
                userEmail
            });

            // Nếu không có cartId, server sẽ tạo cart mới khi gọi API
            if (!cartId) {
                console.log('🆕 No cartId found, server will create new cart');
            }

            // Kiểm tra xem sản phẩm đã có trong giỏ chưa
            const existingItem = cartId ? findCartItem(product.productId) : null;

            if (existingItem) {
                // Nếu đã có, TĂNG SỐ LƯỢNG
                console.log('🔄 Product already in cart, updating quantity...');
                const newQuantity = existingItem.quantity + quantity;

                // Kiểm tra số lượng tồn kho
                if (product.quantity !== undefined && product.quantity < newQuantity) {
                    return {
                        success: false,
                        message: `Chỉ còn ${product.quantity} sản phẩm trong kho`,
                        maxQuantity: product.quantity
                    };
                }

                // Gọi API cập nhật số lượng
                const result = await UPDATE_CART_ITEM(cartId, product.productId, newQuantity);
                const newCartId = result.cartId || cartId;
                
                // Cập nhật cartId nếu server trả về mới
                if (newCartId && newCartId !== cartId) {
                    localStorage.setItem('cartId', newCartId);
                    console.log('✅ Updated cartId from API:', newCartId);
                }

                return {
                    success: true,
                    message: `Đã cập nhật ${product.productName} thành ${newQuantity} sản phẩm`,
                    data: result,
                    action: 'update',
                    newQuantity
                };
            } else {
                // Nếu chưa có, THÊM MỚI
                console.log('🆕 Product not in cart, adding new...');

                // Kiểm tra số lượng tồn kho
                if (product.quantity !== undefined && product.quantity < quantity) {
                    return {
                        success: false,
                        message: `Chỉ còn ${product.quantity} sản phẩm trong kho`,
                        maxQuantity: product.quantity
                    };
                }

                // Gọi API thêm mới
                const result = await ADD_OR_UPDATE_CART(cartId, product.productId, quantity);
                const newCartId = result.cartId || cartId;
                
                // QUAN TRỌNG: Lưu cartId mới từ server nếu có
                if (newCartId) {
                    localStorage.setItem('cartId', newCartId);
                    console.log('✅ Saved new cartId from API:', newCartId);
                }

                return {
                    success: true,
                    message: `Đã thêm ${quantity} ${product.productName} vào giỏ hàng`,
                    data: result,
                    action: 'add'
                };
            }

        } catch (err) {
            console.error('❌ Error adding to cart:', err);

            let errorMsg = 'Không thể thêm vào giỏ hàng';
            let errorAction = 'retry';

            if (err.response) {
                const status = err.response.status;
                const data = err.response.data;

                if (status === 401) {
                    errorMsg = 'Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại';
                    errorAction = 'login';
                } else if (status === 400) {
                    errorMsg = data?.message || 'Sản phẩm không hợp lệ';
                } else if (status === 404) {
                    // QUAN TRỌNG: Nếu cart không tồn tại, xóa cartId cũ
                    localStorage.removeItem('cartId');
                    errorMsg = 'Giỏ hàng không tồn tại. Đang tạo giỏ hàng mới...';
                    errorAction = 'retry';
                    
                    // Tự động thử lại với cartId null
                    setTimeout(() => {
                        addToCart(product, quantity);
                    }, 500);
                }
            }

            setError(errorMsg);
            return {
                success: false,
                message: errorMsg,
                action: errorAction
            };

        } finally {
            if (isMounted.current) {
                // LUÔN load lại cart sau mọi thao tác
                await loadCart();
                setLoading(false);
            }
        }
    }, [loadCart, findCartItem]);

    const removeFromCart = useCallback(async (productId) => {
        if (!isMounted.current) return { success: false, message: 'Component unmounted' };

        try {
            setLoading(true);
            const userEmail = localStorage.getItem('userEmail');
            const cartId = localStorage.getItem('cartId');

            if (!userEmail || !cartId) {
                return { success: false, message: 'Vui lòng đăng nhập' };
            }

            console.log('🗑️ Removing from cart:', productId);

            await REMOVE_FROM_CART(cartId, productId);

            return { success: true, message: 'Đã xóa sản phẩm khỏi giỏ hàng' };

        } catch (err) {
            console.error('❌ Error removing from cart:', err);
            const errorMsg = err.message || 'Không thể xóa sản phẩm';
            setError(errorMsg);
            return { success: false, message: errorMsg };
        } finally {
            if (isMounted.current) {
                await loadCart();
                setLoading(false);
            }
        }
    }, [loadCart]);

    const updateQuantity = useCallback(async (productId, newQuantity) => {
        if (newQuantity < 1) {
            return removeFromCart(productId);
        }

        if (!isMounted.current) return { success: false, message: 'Component unmounted' };

        try {
            setLoading(true);
            const userEmail = localStorage.getItem('userEmail');
            const cartId = localStorage.getItem('cartId');

            if (!userEmail || !cartId) {
                return { success: false, message: 'Vui lòng đăng nhập' };
            }

            // Tìm sản phẩm hiện tại để kiểm tra stock
            const currentItem = cartItems.find(item => item.productId === productId);
            const product = currentItem?.product;

            // Kiểm tra tồn kho nếu có thông tin
            if (product && product.quantity !== undefined && product.quantity < newQuantity) {
                return {
                    success: false,
                    message: `Chỉ còn ${product.quantity} sản phẩm trong kho`,
                    maxQuantity: product.quantity
                };
            }

            console.log('🔄 Updating quantity:', { productId, newQuantity });

            await UPDATE_CART_ITEM(cartId, productId, newQuantity);

            return {
                success: true,
                message: `Đã cập nhật số lượng thành ${newQuantity}`,
                quantity: newQuantity
            };

        } catch (err) {
            console.error('❌ Error updating quantity:', err);

            let errorMsg = err.message;
            if (err.response?.status === 400) {
                errorMsg = err.response.data?.message || 'Số lượng không hợp lệ';
            } else if (err.response?.status === 404) {
                // Cart không tồn tại, xóa cartId
                localStorage.removeItem('cartId');
                errorMsg = 'Giỏ hàng không tồn tại';
            }

            setError(errorMsg);
            return { success: false, message: errorMsg };

        } finally {
            if (isMounted.current) {
                await loadCart();
                setLoading(false);
            }
        }
    }, [loadCart, removeFromCart, cartItems]);

    const clearCart = useCallback(async (fromOrder = false) => {
        if (!isMounted.current) return { success: false, message: 'Component unmounted' };

        try {
            setLoading(true);
            const userEmail = localStorage.getItem('userEmail');
            const cartId = localStorage.getItem('cartId');

            if (!userEmail || !cartId) {
                console.log('⚠️ No cart to clear');
                // Chỉ xóa state local
                setCartItems([]);
                setCartCount(0);
                setCart(null);
                return { success: true, message: 'Giỏ hàng đã trống' };
            }

            console.log('🧹 Clearing cart items from API...');

            // Xóa từng item một từ API
            const itemsToRemove = [...cartItems];
            for (const item of itemsToRemove) {
                try {
                    await REMOVE_FROM_CART(cartId, item.productId);
                    console.log(`✅ Removed item ${item.productId}`);
                } catch (err) {
                    console.warn(`⚠️ Could not remove item ${item.productId}:`, err.message);
                }
            }

            console.log('✅ All items removed from API');
            
            // CHỈ xóa cartId nếu KHÔNG phải từ order
            // (Sau khi order, server sẽ tạo cart mới khi user thêm sản phẩm)
            if (!fromOrder) {
                localStorage.removeItem('cartId');
            }

            // Reset state
            setCart(null);
            setCartItems([]);
            setCartCount(0);

            return { success: true, message: 'Đã xóa toàn bộ giỏ hàng' };

        } catch (err) {
            console.error('❌ Error clearing cart:', err);
            const errorMsg = err.message || 'Không thể xóa giỏ hàng';
            
            // Vẫn clear local state dù API có lỗi
            setCartItems([]);
            setCartCount(0);
            setCart(null);
            
            setError(errorMsg);
            return { success: false, message: errorMsg };
        } finally {
            if (isMounted.current) {
                setLoading(false);
            }
        }
    }, [cartItems]);

    // ========== HÀM TIỆN ÍCH ==========
    const isInCart = useCallback((productId) => {
        return cartItems.some(item => item.productId === productId);
    }, [cartItems]);

    const getItemQuantity = useCallback((productId) => {
        const item = cartItems.find(item => item.productId === productId);
        return item ? item.quantity : 0;
    }, [cartItems]);

    const refreshCart = useCallback(() => {
        console.log('🔁 Manual refresh requested');
        loadCart();
    }, [loadCart]);

    // ========== EFFECTS ==========
    useEffect(() => {
        console.log('🚀 CartProvider mounted');
        isMounted.current = true;

        if (!isInitialized) {
            console.log('🔄 Initial cart load');
            setIsInitialized(true);
            loadCart();
        }

        // Lắng nghe sự kiện orderPlaced - SỬA LẠI
        const handleOrderPlaced = async () => {
            console.log('🛒 Order placed, clearing cart items BUT KEEPING cartId...');
            // Clear cart nhưng giữ cartId
            await clearCart(true);
            
            // Load lại cart sau 1 giây để có cart mới
            setTimeout(() => {
                console.log('🔄 Reloading cart after order...');
                loadCart();
            }, 1000);
        };

        window.addEventListener('orderPlaced', handleOrderPlaced);

        return () => {
            console.log('👋 CartProvider unmounted');
            isMounted.current = false;
            window.removeEventListener('orderPlaced', handleOrderPlaced);
        };
    }, [isInitialized, loadCart, clearCart]);

    const value = {
        cart,
        cartItems,
        cartCount,
        loading,
        error,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        // Các hàm tính toán
        calculateItemPrice,
        calculateItemDiscountPercentage,
        calculateTotal,
        calculateDiscountTotal,
        calculateOriginalTotal,
        // Các hàm tiện ích
        isInCart,
        getItemQuantity,
        refreshCart,
        findCartItem
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};