// Navigation.jsx - với debug
import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faUser,
    faShoppingCart,
    faSignOutAlt,
    faCog,
    faBox,
    faHeart,
    faBell,
    faChevronDown
} from '@fortawesome/free-solid-svg-icons';

const Navigation = () => {
    const { isAuthenticated, user, logout, loading } = useAuth();
    const navigate = useNavigate();
    const [showDropdown, setShowDropdown] = React.useState(false);

    // Debug logging
    useEffect(() => {
        console.log("Navigation debug:", {
            isAuthenticated,
            user,
            loading,
            pathname: window.location.pathname
        });
    }, [isAuthenticated, user, loading]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleDropdownToggle = () => {
        setShowDropdown(!showDropdown);
    };

    if (loading) {
        return (
            <nav className="navbar navbar-expand-lg navbar-light bg-light">
                <div className="container">
                    <div className="spinner-border spinner-border-sm text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            </nav>
        );
    }

    return (
        <nav className="navbar navbar-expand-lg navbar-light bg-light shadow-sm" style={{ padding: '15px 0' }}>
            <div className="container">
                {/* Logo */}
                <Link className="navbar-brand" to="/" style={{ 
                    fontWeight: '700', 
                    fontSize: '24px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                }}>
                    YourStore
                </Link>

                {/* Navigation Links */}
                <div className="collapse navbar-collapse" id="navbarNav">
                    <ul className="navbar-nav me-auto">
                        <li className="nav-item">
                            <Link className="nav-link" to="/">Trang chủ</Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" to="/products">Sản phẩm</Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" to="/categories">Danh mục</Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" to="/about">Về chúng tôi</Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" to="/contact">Liên hệ</Link>
                        </li>
                    </ul>

                    {/* Right Side Items */}
                    <div className="d-flex align-items-center">
                        {/* Search Bar */}
                        <div className="input-group me-3" style={{ width: '300px' }}>
                            <input 
                                type="text" 
                                className="form-control" 
                                placeholder="Tìm kiếm sản phẩm..."
                            />
                            <button className="btn btn-outline-primary" type="button">
                                <i className="fas fa-search"></i>
                            </button>
                        </div>

                        {/* Cart */}
                        <Link to="/cart" className="position-relative me-3" style={{ color: '#495057' }}>
                            <FontAwesomeIcon icon={faShoppingCart} size="lg" />
                            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                                3
                            </span>
                        </Link>

                        {/* User Profile */}
                        {isAuthenticated && user ? (
                            <div className="dropdown">
                                <button 
                                    className="btn d-flex align-items-center" 
                                    type="button"
                                    onClick={handleDropdownToggle}
                                    style={{ 
                                        background: 'none', 
                                        border: 'none',
                                        color: '#495057'
                                    }}
                                >
                                    <div className="rounded-circle bg-primary d-flex align-items-center justify-content-center me-2" 
                                         style={{ width: '40px', height: '40px', color: 'white' }}>
                                        <FontAwesomeIcon icon={faUser} />
                                    </div>
                                    <div className="text-start">
                                        <div style={{ fontWeight: '600', fontSize: '14px' }}>
                                            {user?.firstName ? `${user.firstName} ${user.lastName}` : user?.email}
                                        </div>
                                        <small className="text-muted" style={{ fontSize: '12px' }}>
                                            {user?.roles?.[0]?.roleName || 'Người dùng'}
                                        </small>
                                    </div>
                                    <FontAwesomeIcon icon={faChevronDown} className="ms-2" />
                                </button>
                                
                                {showDropdown && (
                                    <div className="dropdown-menu show" style={{ 
                                        display: 'block', 
                                        marginTop: '10px',
                                        border: 'none',
                                        boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                                    }}>
                                        <Link className="dropdown-item" to="/profile">
                                            <FontAwesomeIcon icon={faUser} className="me-2" />
                                            Hồ sơ cá nhân
                                        </Link>
                                        <Link className="dropdown-item" to="/orders">
                                            <FontAwesomeIcon icon={faBox} className="me-2" />
                                            Đơn hàng của tôi
                                        </Link>
                                        <Link className="dropdown-item" to="/wishlist">
                                            <FontAwesomeIcon icon={faHeart} className="me-2" />
                                            Yêu thích
                                        </Link>
                                        <Link className="dropdown-item" to="/settings">
                                            <FontAwesomeIcon icon={faCog} className="me-2" />
                                            Cài đặt
                                        </Link>
                                        <div className="dropdown-divider"></div>
                                        <button className="dropdown-item text-danger" onClick={handleLogout}>
                                            <FontAwesomeIcon icon={faSignOutAlt} className="me-2" />
                                            Đăng xuất
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="d-flex">
                                <Link to="/login" className="btn btn-outline-primary me-2">
                                    Đăng nhập
                                </Link>
                                <Link to="/register" className="btn btn-primary">
                                    Đăng ký
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navigation;