// src/context/AuthContext.js - Fixed
import React, { createContext, useState, useContext, useEffect, useCallback, useRef } from 'react';
import { jwtDecode } from 'jwt-decode';
import { GET_USER_BY_EMAIL } from '../_service/apiService';

const AuthContext = createContext();

export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(null);

    // Sử dụng ref để lưu hàm logout mà không tạo circular dependency
    const logoutRef = useRef();

    // Hàm fetch user data từ API
    const fetchUserData = useCallback(async (email, token) => {
        try {
            console.log("Fetching FRESH user data for email:", email);

            // LUÔN thử lấy từ API trước
            const userData = await GET_USER_BY_EMAIL(email);

            if (userData) {
                console.log("Fresh user data fetched from API:", userData);

                // Format dữ liệu user
                const formattedUser = {
                    ...userData,
                    fullName: userData.fullName || `${userData.firstName || ''} ${userData.lastName || ''}`.trim(),
                    email: userData.email,
                    phone: userData.phone || userData.phoneNumber || '',
                    address: userData.address || '',
                    city: userData.city || '',
                    district: userData.district || '',
                    ward: userData.ward || '',
                    cartId: userData.cartId || null
                };

                // Lưu vào localStorage (đây là cache mới nhất)
                localStorage.setItem('userData', JSON.stringify(formattedUser));
                setUser(formattedUser);

                // Lưu cartId riêng nếu có
                if (userData.cartId) {
                    localStorage.setItem('cartId', userData.cartId);
                    console.log('✅ CartId saved from fresh API:', userData.cartId);
                } else if (userData.cart?.cartId) {
                    localStorage.setItem('cartId', userData.cart.cartId);
                    console.log('✅ CartId from nested cart object:', userData.cart.cartId);
                } else {
                    console.warn('⚠️ No cartId found in fresh user data from API');
                }

                return formattedUser;
            }
        } catch (error) {
            console.error("Error fetching fresh user data:", error);

            // CHỈ sử dụng localStorage khi API hoàn toàn thất bại
            const storedUser = localStorage.getItem('userData');
            if (storedUser) {
                try {
                    const parsedUser = JSON.parse(storedUser);
                    console.log("⚠️ Using CACHED user data from localStorage:", parsedUser);
                    setUser(parsedUser);
                    return parsedUser;
                } catch (parseError) {
                    console.error("Error parsing stored user data:", parseError);
                }
            }
        }
        return null;
    }, []);

    // Hàm logout - ĐƯA LÊN TRƯỚC checkAuth
    const logout = useCallback(() => {
        console.log("Logging out...");

        // Clear tất cả items trong localStorage liên quan đến auth
        const itemsToRemove = [
            "authToken",
            "userEmail",
            "userData",
            "cartId",
            "rememberMe",
            "hasRedirected",
            "tempCartData",
            "sessionData",
            "userPreferences"
        ];

        itemsToRemove.forEach(item => localStorage.removeItem(item));

        // Clear sessionStorage nếu có
        sessionStorage.clear();

        // Clear state
        setToken(null);
        setIsAuthenticated(false);
        setUser(null);

        // Dispatch event để các component khác biết
        window.dispatchEvent(new CustomEvent('userLoggedOut'));

        // Redirect to login page
        window.location.href = "/login";
    }, []);

    // Cập nhật ref khi logout thay đổi
    useEffect(() => {
        logoutRef.current = logout;
    }, [logout]);
    

    // Hàm check authentication
    const checkAuth = useCallback(async () => {
        try {
            const storedToken = localStorage.getItem('authToken');
            const storedEmail = localStorage.getItem('userEmail');

            console.log("checkAuth - storedToken:", !!storedToken, "storedEmail:", storedEmail);

            if (storedToken && storedEmail) {
                try {
                    // Verify token is still valid
                    const decoded = jwtDecode(storedToken);
                    const currentTime = Date.now() / 1000;

                    if (decoded.exp < currentTime) {
                        // Token expired
                        console.log("Token expired, logging out");
                        // Sử dụng logout từ ref
                        logoutRef.current?.();
                        return;
                    }

                    // Token hợp lệ
                    setToken(storedToken);
                    setIsAuthenticated(true);

                    // LUÔN fetch user data mới từ API khi check auth
                    // để đảm bảo dữ liệu luôn mới nhất
                    console.log("Fetching fresh user data from API...");
                    await fetchUserData(storedEmail, storedToken);

                } catch (decodeError) {
                    console.error("Token decode error:", decodeError);
                    // Sử dụng logout từ ref
                    logoutRef.current?.();
                }
            } else {
                // Không có token hoặc email
                console.log("No token or email found, user is not authenticated");
                setIsAuthenticated(false);
                setUser(null);
            }
        } catch (error) {
            console.error('Auth check error:', error);
            setIsAuthenticated(false);
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, [fetchUserData]); // Chỉ cần fetchUserData trong dependencies

    // Check auth khi component mount
    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    // Hàm login
    const login = useCallback(async (newToken, email, initialUserData = null) => {
        try {
            console.log("Login called with:", {
                newToken: !!newToken,
                email,
                initialUserData
            });

            // XÓA cache cũ trước khi login mới
            localStorage.removeItem('userData');
            localStorage.removeItem('cartId');

            // Lưu token và email
            localStorage.setItem('authToken', newToken);
            localStorage.setItem('userEmail', email);

            let userData = initialUserData;

            // LUÔN fetch user data từ API khi login
            console.log("Fetching fresh user data from API after login...");
            userData = await fetchUserData(email, newToken);

            // Nếu API không trả về dữ liệu và có initialUserData, sử dụng nó
            if (!userData && initialUserData) {
                const formattedUser = {
                    ...initialUserData,
                    fullName: initialUserData.fullName || `${initialUserData.firstName || ''} ${initialUserData.lastName || ''}`.trim(),
                    email: initialUserData.email || email,
                    phone: initialUserData.phone || initialUserData.phoneNumber || '',
                    address: initialUserData.address || '',
                    city: initialUserData.city || '',
                    district: initialUserData.district || '',
                    ward: initialUserData.ward || '',
                    cartId: initialUserData.cartId || null
                };

                localStorage.setItem('userData', JSON.stringify(formattedUser));
                setUser(formattedUser);
                userData = formattedUser;
            }

            // Cập nhật state
            setToken(newToken);
            setIsAuthenticated(true);

            // Gọi hàm merge cart sau khi login thành công
            setTimeout(() => {
                window.dispatchEvent(new CustomEvent('userLoggedIn'));
            }, 100);

            return userData;

        } catch (error) {
            console.error("Login error in context:", error);
            throw error;
        }
    }, [fetchUserData]);

    // Hàm update user
    const updateUser = useCallback((userData) => {
        setUser(prev => {
            const updatedUser = { ...prev, ...userData };
            localStorage.setItem('userData', JSON.stringify(updatedUser));
            return updatedUser;
        });
    }, []);

    // Hàm refresh user data từ API
    const refreshUserData = useCallback(async () => {
        const email = localStorage.getItem('userEmail');
        const token = localStorage.getItem('authToken');

        if (email && token) {
            try {
                console.log("Refreshing user data...");
                const userData = await fetchUserData(email, token);
                return userData;
            } catch (error) {
                console.error("Error refreshing user data:", error);
            }
        }
        return null;
    }, [fetchUserData]);

    const forceRefreshUser = useCallback(async () => {
        const email = localStorage.getItem('userEmail');
        const token = localStorage.getItem('authToken');

        if (!email || !token) {
            console.log("No email or token found for refresh");
            return null;
        }

        console.log("Force refreshing user data...");

        // Xóa cache cũ
        localStorage.removeItem('userData');
        localStorage.removeItem('cartId');

        // Fetch dữ liệu mới
        try {
            const userData = await fetchUserData(email, token);
            return userData;
        } catch (error) {
            console.error("Force refresh error:", error);
            return null;
        }
    }, [fetchUserData]);

    const value = {
        isAuthenticated,
        user,
        token,
        loading,
        login,
        logout,
        updateUser,
        refreshUserData,
        checkAuth,
        forceRefreshUser
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};