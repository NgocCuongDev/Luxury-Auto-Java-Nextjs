import { Component } from "react";
import React from "react";
import { Link } from "react-router-dom";
import {
    FiUser,
    FiMessageSquare,
    FiShoppingBag,
    FiShoppingCart
} from 'react-icons/fi';
import { GET_USER_ORDERS } from "../_service/apiService";
import { useCart } from "../context/CartContext"; // Import useCart từ CartContext
import SearchBar from "../page/search/SearchBar";

// Higher Order Component để sử dụng CartContext trong Class Component
const withCart = (WrappedComponent) => {
    return function WithCartWrapper(props) {
        const cart = useCart();
        return <WrappedComponent {...props} cart={cart} />;
    };
};

class Header extends Component {
    constructor(props) {
        super(props);
        this.state = {
            messageCount: 0,
            profileCount: 0,
            orderCount: 0,
            isLoading: false,
            userName: ''
        };
        this.refreshInterval = null;
    }

    componentDidMount() {
        console.log("🎯 Header mounted");
        this.loadHeaderData();

        // Tự động refresh order count mỗi 60 giây
        this.refreshInterval = setInterval(() => {
            this.loadOrderCount();
        }, 60000);

        // Lắng nghe sự kiện từ CartContext
        window.addEventListener('cartUpdated', this.handleCartUpdate);
        window.addEventListener('userLoggedIn', this.handleUserLogin);
        window.addEventListener('orderPlaced', this.handleOrderPlaced);
    }

    componentWillUnmount() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }
        window.removeEventListener('cartUpdated', this.handleCartUpdate);
        window.removeEventListener('userLoggedIn', this.handleUserLogin);
        window.removeEventListener('orderPlaced', this.handleOrderPlaced);
    }

    handleCartUpdate = () => {
        console.log("📦 Cart updated event received");
        // Không cần làm gì vì cartCount đã được lấy từ CartContext
    };

    handleUserLogin = () => {
        console.log("👤 User logged in event");
        setTimeout(() => {
            this.loadHeaderData();
            this.loadUserName();
        }, 1000);
    };

    handleOrderPlaced = (e) => {
        console.log("✅ Order placed event:", e.detail);
        const orderId = e.detail?.orderId;
        // Tăng order count khi đặt hàng thành công
        this.setState(prevState => ({
            orderCount: prevState.orderCount + 1
        }));
    };

    loadHeaderData = async () => {
        this.setState({ isLoading: true });
        try {
            await Promise.all([
                this.loadOrderCount(),
                this.loadUserName(),
                this.loadMessageCount(),
                this.loadProfileCount()
            ]);
        } catch (error) {
            console.error("Error loading header data:", error);
        } finally {
            this.setState({ isLoading: false });
        }
    };

    loadOrderCount = async () => {
        try {
            const userEmail = localStorage.getItem('userEmail');
            const token = localStorage.getItem('authToken');

            if (!userEmail || !token) {
                this.setState({ orderCount: 0 });
                return;
            }

            console.log("📡 Fetching order count from API...");
            const orders = await GET_USER_ORDERS(userEmail, 0, 1);

            if (orders) {
                let count = 0;
                if (orders.totalElements !== undefined) {
                    count = orders.totalElements;
                } else if (Array.isArray(orders)) {
                    count = orders.length;
                } else if (orders.content && Array.isArray(orders.content)) {
                    count = orders.content.length;
                }

                this.setState({ orderCount: count });
                console.log("✅ Order count loaded:", count);
            } else {
                this.setState({ orderCount: 0 });
            }
        } catch (error) {
            console.error("❌ Error loading order count:", error);
            if (error.response?.status === 404) {
                this.setState({ orderCount: 0 });
            }
        }
    };

    loadUserName = () => {
        try {
            const userData = localStorage.getItem('userData');
            if (userData) {
                const user = JSON.parse(userData);
                const userName = user.fullName || user.firstName || user.email?.split('@')[0] || 'User';
                this.setState({ userName });
            } else {
                this.setState({ userName: '' });
            }
        } catch (error) {
            console.error("Error loading user name:", error);
        }
    };

    loadMessageCount = async () => {
        this.setState({ messageCount: 0 });
    };

    loadProfileCount = async () => {
        this.setState({ profileCount: 0 });
    };

    handleSearch = (e) => {
        e.preventDefault();
        const searchInput = e.target.querySelector('input[type="text"]');
        if (searchInput && searchInput.value.trim()) {
            console.log("🔍 Search submitted:", searchInput.value);
            // Implement search functionality
        }
    };

    handleManualRefresh = () => {
        console.log("🔄 Manual refresh triggered");
        this.setState({ isLoading: true }, () => {
            setTimeout(() => {
                this.loadHeaderData();
                // Nếu có cart context, refresh cart
                if (this.props.cart?.refreshCart) {
                    this.props.cart.refreshCart();
                }
            }, 300);
        });
    };

    handleLogout = () => {
        console.log("🚪 Logging out...");
        localStorage.removeItem('authToken');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userData');
        localStorage.removeItem('cartId');
        localStorage.removeItem('tempCart');

        this.setState({
            orderCount: 0,
            messageCount: 0,
            profileCount: 0,
            userName: ''
        });

        window.location.href = "/login";
    };

    render() {
        const { messageCount, profileCount, orderCount, isLoading, userName } = this.state;
        const { cart } = this.props;
        const isLoggedIn = localStorage.getItem('authToken');

        // Lấy cartCount từ CartContext nếu có, nếu không thì từ state cũ
        const cartCount = cart?.cartCount || 0;

        return (
            <header className="section-header">
                {/* Top Navigation Bar */}
                <nav className="navbar d-none d-md-flex p-md-0 navbar-expand-sm navbar-light border-bottom">
                    <div className="container">
                        <div className="collapse navbar-collapse" id="navbarTop4">
                            <ul className="navbar-nav mr-auto">
                                <li>
                                    <span className="nav-link">
                                        {isLoggedIn && userName ? (
                                            <>
                                                <span className="text-muted">Hi,</span>{' '}
                                                <Link to="/profile" className="text-primary font-weight-bold ml-1">
                                                    {userName}
                                                </Link>
                                                <span className="mx-2 text-muted">|</span>
                                                <button
                                                    onClick={this.handleLogout}
                                                    className="btn btn-sm btn-outline-danger py-0 px-2"
                                                    style={{ fontSize: '12px' }}
                                                >
                                                    Logout
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <span className="text-muted">Hi,</span>{' '}
                                                <Link to="/login" className="text-primary">Sign in</Link>{' '}
                                                <span className="text-muted">or</span>{' '}
                                                <Link to="/register" className="text-primary">Register</Link>
                                            </>
                                        )}
                                    </span>
                                </li>
                                <li><Link to="/deals" className="nav-link">Deals</Link></li>
                                <li><Link to="/sell" className="nav-link">Sell</Link></li>
                                <li><Link to="/help" className="nav-link">Help</Link></li>
                            </ul>
                            <ul className="navbar-nav">
                                <li>
                                    <Link to="/shipping" className="nav-link">
                                        <img src={require("../assets/images/icons/flags/US.png")} height="16" alt="US Flag" /> Ship to
                                    </Link>
                                </li>
                                <li className="nav-item dropdown">
                                    <Link to="#" className="nav-link dropdown-toggle" data-toggle="dropdown">Watchlist</Link>
                                    <ul className="dropdown-menu small">
                                        <li><Link className="dropdown-item" to="#">First item</Link></li>
                                        <li><Link className="dropdown-item" to="#">Second item</Link></li>
                                        <li><Link className="dropdown-item" to="#">Third item</Link></li>
                                    </ul>
                                </li>
                                <li><Link to="/shop" className="nav-link">My shop</Link></li>
                                <li>
                                    <Link to="/notifications" className="nav-link position-relative">
                                        <i className="fa fa-bell"></i>
                                        {isLoading && (
                                            <span className="position-absolute" style={{ top: '-5px', right: '-5px' }}>
                                                <div className="spinner-border spinner-border-sm text-primary" role="status">
                                                    <span className="sr-only">Loading...</span>
                                                </div>
                                            </span>
                                        )}
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>
                </nav>

                {/* Main Header with Search */}
                <section className="header-main border-bottom">
                    <div className="container">
                        <div className="row align-items-center">
                            {/* Logo */}
                            <div className="col-xl-2 col-lg-3 col-md-12">
                                <Link to="/" className="brand-wrap">
                                    <img src={require("../assets/images/logo.png")} className="logo" alt="Logo" />
                                </Link>
                            </div>

                            {/* Search Form */}
                            <div className="col-xl-6 col-lg-5 col-md-6">
                                <SearchBar
                                    onSearch={(searchData) => {
                                        // Navigate to search page
                                        window.location.href = `/search?q=${encodeURIComponent(searchData.keyword)}`;
                                    }}
                                    showAdvanced={false}
                                    placeholder="Tìm kiếm sản phẩm..."
                                />
                            </div>

                            {/* Widgets/User Actions */}
                            <div className="col-xl-4 col-lg-4 col-md-6">
                                <div className="widgets-wrap float-md-right d-flex align-items-center">
                                    {/* Profile Widget */}
                                    <div className="widget-header mr-3 position-relative">
                                        <Link to="/profile" className="widget-view d-flex flex-column align-items-center">
                                            <div className="icon-area position-relative">
                                                <FiUser />
                                                {profileCount > 0 && (
                                                    <span className="notify badge badge-danger position-absolute"
                                                        style={{ top: '-5px', right: '-5px', fontSize: '10px', minWidth: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        {profileCount}
                                                    </span>
                                                )}
                                                {isLoading && profileCount === 0 && (
                                                    <div className="position-absolute" style={{ top: '-5px', right: '-5px' }}>
                                                        <div className="spinner-border spinner-border-sm text-primary" role="status">
                                                            <span className="sr-only">Loading...</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            <small className="text mt-1">My profile</small>
                                        </Link>
                                    </div>

                                    {/* Messages Widget */}
                                    <div className="widget-header mr-3 position-relative">
                                        <Link to="/messages" className="widget-view d-flex flex-column align-items-center">
                                            <div className="icon-area position-relative">
                                                <FiMessageSquare />
                                                {messageCount > 0 && (
                                                    <span className="notify badge badge-danger position-absolute"
                                                        style={{ top: '-5px', right: '-5px', fontSize: '10px', minWidth: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        {messageCount}
                                                    </span>
                                                )}
                                            </div>
                                            <small className="text mt-1">Message</small>
                                        </Link>
                                    </div>

                                    {/* Orders Widget */}
                                    <div className="widget-header mr-3 position-relative">
                                        <Link to="/orders" className="widget-view d-flex flex-column align-items-center">
                                            <div className="icon-area position-relative">
                                                <FiShoppingBag />
                                                {orderCount > 0 && (
                                                    <span className="notify badge badge-danger position-absolute"
                                                        style={{ top: '-5px', right: '-5px', fontSize: '10px', minWidth: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        {orderCount}
                                                    </span>
                                                )}
                                                {isLoading && orderCount === 0 && (
                                                    <div className="position-absolute" style={{ top: '-5px', right: '-5px' }}>
                                                        <div className="spinner-border spinner-border-sm text-primary" role="status">
                                                            <span className="sr-only">Loading...</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            <small className="text mt-1">Orders</small>
                                        </Link>
                                    </div>

                                    {/* Cart Widget - Lấy cartCount từ CartContext */}
                                    <div className="widget-header position-relative">
                                        <Link to="/cart" className="widget-view d-flex flex-column align-items-center">
                                            <div className="icon-area position-relative">
                                                <FiShoppingCart />
                                                {cartCount > 0 && (
                                                    <span className="badge badge-danger position-absolute"
                                                        style={{
                                                            top: '-5px',
                                                            right: '-5px',
                                                            fontSize: '10px',
                                                            minWidth: '18px',
                                                            height: '18px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            animation: cartCount > 0 ? 'pulse 2s infinite' : 'none'
                                                        }}>
                                                        {cartCount > 99 ? '99+' : cartCount}
                                                    </span>
                                                )}
                                                {(cart?.loading || isLoading) && cartCount === 0 && (
                                                    <div className="position-absolute" style={{ top: '-5px', right: '-5px' }}>
                                                        <div className="spinner-border spinner-border-sm text-primary" role="status">
                                                            <span className="sr-only">Loading...</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            <small className="text mt-1">Cart</small>
                                        </Link>
                                    </div>

                                    {/* Refresh Button */}
                                    <div className="ml-3">
                                        <button
                                            className="refresh-btn btn btn-outline-primary btn-sm d-flex align-items-center justify-content-center"
                                            onClick={this.handleManualRefresh}
                                            disabled={isLoading || cart?.loading}
                                            title="Refresh counts"
                                            style={{
                                                padding: '8px 12px',
                                                fontSize: '13px',
                                                height: '40px',
                                                borderRadius: '5px',
                                                transition: 'all 0.3s',
                                                borderWidth: '1.5px',
                                                fontWeight: '500',
                                                minWidth: '85px'
                                            }}
                                        >
                                            <i className={`fa ${(isLoading || cart?.loading) ? 'fa-spin fa-sync-alt' : 'fa-sync-alt'} mr-1`}></i>
                                            Refresh
                                        </button>
                                    </div>

                                    {/* Mobile Menu Toggle */}
                                    <div className="d-md-none ml-3">
                                        <button className="navbar-toggler" type="button" data-toggle="collapse" data-target="#main_nav">
                                            <span className="navbar-toggler-icon"></span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Secondary Navigation */}
                <nav className="navbar navbar-main navbar-expand pl-0 d-none d-lg-flex">
                    <div className="container">
                        <ul className="navbar-nav flex-wrap">
                            <li className="nav-item">
                                <Link className="nav-link" to="/">Home</Link>
                            </li>
                            <li className="nav-item dropdown">
                                <Link to="#" className="nav-link dropdown-toggle" data-toggle="dropdown">
                                    Demo pages
                                </Link>
                                <div className="dropdown-menu dropdown-large">
                                    <nav className="row">
                                        <div className="col-6">
                                            <Link className="dropdown-item" to="/page-index-1">Home page 1</Link>
                                            <Link className="dropdown-item" to="/page-index-2">Home page 2</Link>
                                            <Link className="dropdown-item" to="/page-category">All category</Link>
                                            <Link className="dropdown-item" to="/page-listing-large">Listing list</Link>
                                            <Link className="dropdown-item" to="/page-listing-grid">Listing grid</Link>
                                            <Link className="dropdown-item" to="/page-shopping-cart">Shopping cart</Link>
                                            <Link className="dropdown-item" to="/page-detail-product">Product detail</Link>
                                            <Link className="dropdown-item" to="/page-content">Page content</Link>
                                            <Link className="dropdown-item" to="/page-user-login">Page login</Link>
                                            <Link className="dropdown-item" to="/page-user-register">Page register</Link>
                                        </div>
                                        <div className="col-6">
                                            <Link className="dropdown-item" to="/page-profile-main">Profile main</Link>
                                            <Link className="dropdown-item" to="/page-profile-orders">Profile orders</Link>
                                            <Link className="dropdown-item" to="/page-profile-seller">Profile seller</Link>
                                            <Link className="dropdown-item" to="/page-profile-wishlist">Profile wishlist</Link>
                                            <Link className="dropdown-item" to="/page-profile-setting">Profile setting</Link>
                                            <Link className="dropdown-item" to="/page-profile-address">Profile address</Link>
                                            <Link className="dropdown-item" to="/page-components" target="_blank">More components</Link>
                                        </div>
                                    </nav>
                                </div>
                            </li>
                            <li className="nav-item"><Link className="nav-link" to="/product">Product</Link></li>
                            <li className="nav-item"><Link className="nav-link" to="/categories">Category</Link></li>
                            <li className="nav-item"><Link className="nav-link" to="/beauty">Beauty</Link></li>
                            <li className="nav-item"><Link className="nav-link" to="/motors">Motors</Link></li>
                            <li className="nav-item"><Link className="nav-link" to="/sports">Sports</Link></li>
                            <li className="nav-item"><Link className="nav-link" to="/gardening">Gardening</Link></li>
                            <li className="nav-item"><Link className="nav-link" to="/deals">Deals</Link></li>
                            <li className="nav-item"><Link className="nav-link" to="/under-10">Under $10</Link></li>
                        </ul>
                    </div>
                </nav>

                {/* CSS animation inline */}
                <style>
                    {`
                    @keyframes pulse {
                        0% { transform: scale(1); }
                        50% { transform: scale(1.1); }
                        100% { transform: scale(1); }
                    }
                    
                    .refresh-btn.refreshing {
                        background-color: #007bff !important;
                        color: white !important;
                        transform: rotate(360deg);
                        transition: all 0.5s;
                    }
                    
                    .notify {
                        animation: pulse 2s infinite;
                    }
                    
                    .widget-view:hover .icon-area {
                        transform: translateY(-2px);
                        transition: transform 0.2s ease;
                    }
                    `}
                </style>
            </header>
        );
    }
}

// Export component đã được wrap với CartContext
export default withCart(Header);