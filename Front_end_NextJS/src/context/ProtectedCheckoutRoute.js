// src/context/ProtectedCheckoutRoute.js
import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useCart } from './CartContext';

const ProtectedCheckoutRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();
    const { cartItems } = useCart();
    const location = useLocation();

    // Debug logging
    useEffect(() => {
        console.log("ProtectedCheckoutRoute debug:", {
            isAuthenticated,
            loading,
            cartItemsCount: cartItems?.length || 0,
            hasToken: !!localStorage.getItem('authToken'),
            pathname: location.pathname
        });
    }, [isAuthenticated, loading, cartItems, location]);

    if (loading) {
        console.log("ProtectedCheckoutRoute: Loading...");
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        console.log("ProtectedCheckoutRoute: Not authenticated, redirecting to login");
        // Lưu trang checkout để redirect lại sau khi login
        localStorage.setItem('redirectAfterLogin', '/checkout');
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    if (!cartItems || cartItems.length === 0) {
        console.log("ProtectedCheckoutRoute: Cart is empty, redirecting to cart");
        return <Navigate to="/cart" replace />;
    }

    console.log("ProtectedCheckoutRoute: Access granted");
    return children;
};

export default ProtectedCheckoutRoute;