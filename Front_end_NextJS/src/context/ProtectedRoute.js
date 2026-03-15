// ProtectedRoute.jsx - với debug logging
import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

const ProtectedRoute = ({ children, requiredRoles = [] }) => {
    const { isAuthenticated, user, loading } = useAuth();

    // Debug logging
    useEffect(() => {
        console.log("ProtectedRoute debug:", {
            isAuthenticated,
            user,
            loading,
            hasToken: !!localStorage.getItem('authToken'),
            hasUserData: !!localStorage.getItem('userData'),
            pathname: window.location.pathname
        });
    }, [isAuthenticated, user, loading]);

    if (loading) {
        console.log("ProtectedRoute: Loading...");
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        console.log("ProtectedRoute: Not authenticated, redirecting to login");
        return <Navigate to="/login" replace />;
    }

    // Check if user has required role
    if (requiredRoles.length > 0) {
        const userRoles = user?.roles?.map(role => role.roleName) || [];
        const hasRequiredRole = requiredRoles.some(role => userRoles.includes(role));
        
        if (!hasRequiredRole) {
            console.log("ProtectedRoute: User doesn't have required role", {
                userRoles,
                requiredRoles
            });
            return <Navigate to="/unauthorized" replace />;
        }
    }

    console.log("ProtectedRoute: Access granted");
    return children;
};

export default ProtectedRoute;