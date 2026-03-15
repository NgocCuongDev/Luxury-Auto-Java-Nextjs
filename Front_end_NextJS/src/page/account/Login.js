// Login.jsx - Complete version with real API calls
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LOGIN, GET_ID, GET_USER_BY_EMAIL } from '../../_service/apiService';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faEnvelope,
    faLock,
    faEye,
    faEyeSlash,
    faUser,
    faSignInAlt
} from '@fortawesome/free-solid-svg-icons';
import { faGoogle, faFacebookF, faGithub } from '@fortawesome/free-brands-svg-icons';

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        email: '',
        password: '',
        rememberMe: false
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    // Hàm fetch user data từ API sau khi login
    const fetchUserFromAPI = async (email, token) => {
        try {
            console.log("Fetching REAL user data for:", email);

            // Gọi API thực tế để lấy user data
            // Đảm bảo bạn có endpoint GET_USER_BY_EMAIL hoặc tương tự
            const response = await GET_USER_BY_EMAIL(email);

            if (response.data) {
                console.log("Real user data fetched:", response.data);
                return response.data;
            }

            throw new Error("No user data returned");

        } catch (error) {
            console.error("Error fetching real user data:", error);

            // Nếu API thất bại, có thể thử endpoint khác
            try {
                // Thử endpoint hiện tại của bạn
                const fallbackResponse = await GET_ID('/users/email', email);
                if (fallbackResponse.data) {
                    return fallbackResponse.data;
                }
            } catch (fallbackError) {
                console.error("Fallback API also failed:", fallbackError);
            }

            return null;
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: type === 'checkbox' ? checked : value
        }));

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.email.trim()) {
            newErrors.email = 'Email không được để trống';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email không hợp lệ';
        }

        if (!formData.password) {
            newErrors.password = 'Mật khẩu không được để trống';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error('Vui lòng kiểm tra lại thông tin đăng nhập');
            return;
        }

        setLoading(true);

        try {
            // Prepare login data
            const loginData = {
                email: formData.email,
                password: formData.password
            };

            console.log("Attempting login with:", loginData);

            // Call login API
            const response = await LOGIN(loginData);

            console.log("Login response:", response);

            // Save token and user info
            if (response.data && response.data['jwt-token']) {
                const token = response.data['jwt-token'];

                // Save remember me preference
                if (formData.rememberMe) {
                    localStorage.setItem('rememberMe', 'true');
                } else {
                    localStorage.removeItem('rememberMe');
                }

                // Clear any previous redirect flag
                localStorage.removeItem('hasRedirected');

                try {
                    // Fetch user data từ API
                    const userData = await fetchUserFromAPI(formData.email, token);

                    // Login với user data thực tế
                    await login(token, formData.email, userData);

                    toast.success('Đăng nhập thành công!');

                    // Redirect to home page
                    setTimeout(() => {
                        navigate('/');
                    }, 1000);

                } catch (userDataError) {
                    console.error("Error fetching user data:", userDataError);

                    // Nếu không fetch được user data, vẫn login với email
                    await login(token, formData.email);
                    toast.success('Đăng nhập thành công!');

                    setTimeout(() => {
                        navigate('/');
                    }, 1000);
                }
            }

        } catch (error) {
            console.error('Login error:', error);

            // Handle specific errors
            if (error.response?.status === 401) {
                toast.error('Email hoặc mật khẩu không chính xác');
            } else if (error.response?.status === 400) {
                const errorData = error.response.data;
                if (errorData.errors) {
                    const backendErrors = {};
                    errorData.errors.forEach(err => {
                        if (err.field === 'email') {
                            backendErrors.email = err.defaultMessage;
                        } else if (err.field === 'password') {
                            backendErrors.password = err.defaultMessage;
                        }
                    });
                    setErrors(backendErrors);
                    toast.error('Vui lòng kiểm tra lại thông tin');
                } else {
                    toast.error(errorData.message || 'Đăng nhập thất bại');
                }
            } else if (error.response?.status === 403) {
                toast.error('Tài khoản của bạn đã bị khóa');
            } else if (error.response?.status === 404) {
                toast.error('Tài khoản không tồn tại');
            } else if (error.message === 'Network Error') {
                toast.error('Không thể kết nối đến máy chủ');
            } else {
                toast.error('Đăng nhập thất bại. Vui lòng thử lại');
            }
        } finally {
            setLoading(false);
        }
    };

    // Demo accounts for testing (remove in production)
    const demoAccounts = [
        { email: 'cuongnguyenphuquy27082006@gmail.com', password: '123456', role: 'USER' },
        { email: 'admin@example.com', password: 'admin123', role: 'ADMIN' },
        { email: 'user@example.com', password: 'user123', role: 'USER' }
    ];

    const fillDemoAccount = (account) => {
        setFormData({
            email: account.email,
            password: account.password,
            rememberMe: false
        });
        setErrors({});
    };

    return (
        <div className="login-container" style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
        }}>
            <ToastContainer position="top-right" autoClose={3000} />

            <div className="login-card" style={{
                width: '100%',
                maxWidth: '450px',
                background: 'white',
                borderRadius: '15px',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                overflow: 'hidden'
            }}>
                {/* Header */}
                <div className="login-header" style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    padding: '40px 30px 30px',
                    textAlign: 'center'
                }}>
                    <div style={{
                        width: '80px',
                        height: '80px',
                        background: 'rgba(255,255,255,0.2)',
                        borderRadius: '50%',
                        margin: '0 auto 20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <FontAwesomeIcon icon={faUser} style={{ fontSize: '36px' }} />
                    </div>
                    <h2 style={{ margin: '0 0 10px', fontSize: '28px', fontWeight: '600' }}>
                        Đăng Nhập
                    </h2>
                    <p style={{ margin: '0', opacity: '0.8', fontSize: '14px' }}>
                        Chào mừng trở lại! Vui lòng đăng nhập để tiếp tục
                    </p>
                </div>

                {/* Demo Accounts (for testing only) */}
                {process.env.NODE_ENV === 'development' && (
                    <div style={{ padding: '15px 30px', background: '#f8f9fa', borderBottom: '1px solid #dee2e6' }}>
                        <small className="text-muted d-block mb-2">Tài khoản demo (chỉ dùng cho testing):</small>
                        <div className="btn-group btn-group-sm w-100" role="group">
                            {demoAccounts.map((account, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    className="btn btn-outline-primary"
                                    onClick={() => fillDemoAccount(account)}
                                >
                                    {account.role}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Form */}
                <div className="login-body" style={{ padding: '40px 30px' }}>
                    <form onSubmit={handleSubmit}>
                        {/* Email Field */}
                        <div className="form-group mb-4">
                            <label style={{
                                display: 'block',
                                marginBottom: '8px',
                                fontWeight: '500',
                                color: '#495057'
                            }}>
                                <FontAwesomeIcon icon={faEnvelope} className="me-2" />
                                Email *
                            </label>
                            <div className="input-group">
                                <input
                                    type="email"
                                    name="email"
                                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                    style={{
                                        padding: '12px 15px',
                                        borderRadius: '8px',
                                        border: errors.email ? '1px solid #dc3545' : '1px solid #e0e0e0',
                                        fontSize: '16px',
                                        transition: 'all 0.3s'
                                    }}
                                    placeholder="Nhập email của bạn"
                                    value={formData.email}
                                    onChange={handleChange}
                                    disabled={loading}
                                />
                            </div>
                            {errors.email && (
                                <div className="invalid-feedback d-block mt-2">
                                    {errors.email}
                                </div>
                            )}
                        </div>

                        {/* Password Field */}
                        <div className="form-group mb-4">
                            <label style={{
                                display: 'block',
                                marginBottom: '8px',
                                fontWeight: '500',
                                color: '#495057'
                            }}>
                                <FontAwesomeIcon icon={faLock} className="me-2" />
                                Mật khẩu *
                            </label>
                            <div className="input-group">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                                    style={{
                                        padding: '12px 15px',
                                        borderRight: 'none',
                                        borderRadius: '8px 0 0 8px',
                                        border: errors.password ? '1px solid #dc3545' : '1px solid #e0e0e0',
                                        fontSize: '16px',
                                        transition: 'all 0.3s'
                                    }}
                                    placeholder="Nhập mật khẩu của bạn"
                                    value={formData.password}
                                    onChange={handleChange}
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    style={{
                                        border: errors.password ? '1px solid #dc3545' : '1px solid #e0e0e0',
                                        borderLeft: 'none',
                                        borderRadius: '0 8px 8px 0',
                                        background: 'white'
                                    }}
                                    onClick={togglePasswordVisibility}
                                    disabled={loading}
                                >
                                    <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                                </button>
                            </div>
                            {errors.password && (
                                <div className="invalid-feedback d-block mt-2">
                                    {errors.password}
                                </div>
                            )}
                        </div>

                        {/* Remember Me & Forgot Password */}
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <div className="form-check">
                                <input
                                    type="checkbox"
                                    name="rememberMe"
                                    className="form-check-input"
                                    id="rememberMe"
                                    checked={formData.rememberMe}
                                    onChange={handleChange}
                                    disabled={loading}
                                />
                                <label className="form-check-label" htmlFor="rememberMe" style={{ cursor: 'pointer' }}>
                                    Ghi nhớ đăng nhập
                                </label>
                            </div>
                            <Link
                                to="/forgot-password"
                                style={{
                                    color: '#667eea',
                                    textDecoration: 'none',
                                    fontSize: '14px'
                                }}
                            >
                                Quên mật khẩu?
                            </Link>
                        </div>

                        {/* Submit Button */}
                        <div className="form-group mb-4">
                            <button
                                type="submit"
                                className="btn w-100"
                                style={{
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    color: 'white',
                                    padding: '14px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    fontSize: '16px',
                                    fontWeight: '600',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    opacity: loading ? 0.7 : 1,
                                    transition: 'all 0.3s'
                                }}
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Đang đăng nhập...
                                    </>
                                ) : (
                                    <>
                                        <FontAwesomeIcon icon={faSignInAlt} className="me-2" />
                                        Đăng Nhập
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Divider */}
                        <div className="divider mb-4" style={{ position: 'relative', textAlign: 'center' }}>
                            <span style={{
                                display: 'inline-block',
                                padding: '0 15px',
                                background: 'white',
                                color: '#6c757d',
                                fontSize: '14px'
                            }}>
                                Hoặc đăng nhập với
                            </span>
                            <hr style={{
                                position: 'absolute',
                                top: '50%',
                                left: '0',
                                right: '0',
                                margin: '0',
                                zIndex: '-1'
                            }} />
                        </div>

                        {/* Social Login Buttons */}
                        <div className="row g-2 mb-4">
                            <div className="col-4">
                                <button
                                    type="button"
                                    className="btn btn-outline-danger w-100"
                                    style={{ padding: '10px' }}
                                    disabled={loading}
                                >
                                    <FontAwesomeIcon icon={faGoogle} /> Google
                                </button>
                            </div>
                            <div className="col-4">
                                <button
                                    type="button"
                                    className="btn btn-outline-primary w-100"
                                    style={{ padding: '10px' }}
                                    disabled={loading}
                                >
                                    <FontAwesomeIcon icon={faFacebookF} /> Facebook
                                </button>
                            </div>
                            <div className="col-4">
                                <button
                                    type="button"
                                    className="btn btn-outline-dark w-100"
                                    style={{ padding: '10px' }}
                                    disabled={loading}
                                >
                                    <FontAwesomeIcon icon={faGithub} /> GitHub
                                </button>
                            </div>
                        </div>
                    </form>

                    {/* Register Link */}
                    <div className="text-center" style={{ paddingTop: '20px', borderTop: '1px solid #e0e0e0' }}>
                        <p style={{ margin: '0', color: '#6c757d' }}>
                            Chưa có tài khoản?{' '}
                            <Link
                                to="/register"
                                style={{
                                    color: '#667eea',
                                    textDecoration: 'none',
                                    fontWeight: '600'
                                }}
                            >
                                Đăng ký ngay
                            </Link>
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="login-footer" style={{
                    padding: '20px 30px',
                    background: '#f8f9fa',
                    textAlign: 'center',
                    borderTop: '1px solid #e0e0e0'
                }}>
                    <small className="text-muted">
                        © 2024 Your Company. Tất cả các quyền được bảo lưu.
                    </small>
                    <div className="mt-2">
                        <Link to="/privacy" className="text-muted me-3" style={{ fontSize: '12px' }}>
                            Chính sách bảo mật
                        </Link>
                        <Link to="/terms" className="text-muted" style={{ fontSize: '12px' }}>
                            Điều khoản sử dụng
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;