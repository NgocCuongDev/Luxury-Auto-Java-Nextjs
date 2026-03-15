import React, { useState, useEffect, useRef } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    UPDATE_USER_PROFILE,
    GET_CURRENT_USER_DETAILS,
    CHANGE_PASSWORD
} from '../_service/apiService';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faUser,
    faEnvelope,
    faPhone,
    faMapMarkerAlt,
    faSave,
    faTimes,
    faLock,
    faEye,
    faEyeSlash,
    faCheckCircle,
    faExclamationCircle,
    faArrowLeft
} from '@fortawesome/free-solid-svg-icons';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../css/ProfileEdit.css'; // Tạo file CSS riêng

const ProfileEdit = () => {
    const { user, isAuthenticated, refreshUserData, logout } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('profile');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0);
    const [touchedFields, setTouchedFields] = useState({});

    // Refs
    const fileInputRef = useRef(null);

    // Form states
    const [profileForm, setProfileForm] = useState({
        firstName: '',
        lastName: '',
        email: '',
        mobileNumber: '',
        address: {
            street: '',
            buildingName: '',
            city: '',
            state: '',
            country: 'Việt Nam',
            pincode: ''
        }
    });

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [errors, setErrors] = useState({});
    const [passwordErrors, setPasswordErrors] = useState({});
    const [uploadedImage, setUploadedImage] = useState(null);

    // Load user data
    useEffect(() => {
        if (user) {
            setProfileForm({
                firstName: user.firstName || '',
                lastName: user.lastName || '',
                email: user.email || '',
                mobileNumber: user.mobileNumber || '',
                address: user.address || {
                    street: '',
                    buildingName: '',
                    city: '',
                    state: '',
                    country: 'Việt Nam',
                    pincode: ''
                }
            });
        }
    }, [user]);

    // Validate profile form
    const validateProfile = () => {
        const newErrors = {};

        if (!profileForm.firstName.trim()) {
            newErrors.firstName = 'Họ không được để trống';
        } else if (profileForm.firstName.length < 2) {
            newErrors.firstName = 'Họ phải có ít nhất 2 ký tự';
        }

        if (!profileForm.lastName.trim()) {
            newErrors.lastName = 'Tên không được để trống';
        } else if (profileForm.lastName.length < 2) {
            newErrors.lastName = 'Tên phải có ít nhất 2 ký tự';
        }

        if (!profileForm.mobileNumber.trim()) {
            newErrors.mobileNumber = 'Số điện thoại không được để trống';
        } else if (!/^\d{10,15}$/.test(profileForm.mobileNumber)) {
            newErrors.mobileNumber = 'Số điện thoại phải từ 10-15 chữ số';
        }

        if (!profileForm.address.street.trim()) {
            newErrors['address.street'] = 'Đường không được để trống';
        }

        if (!profileForm.address.city.trim()) {
            newErrors['address.city'] = 'Thành phố không được để trống';
        }

        if (!profileForm.address.country.trim()) {
            newErrors['address.country'] = 'Quốc gia không được để trống';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Validate password
    const validatePassword = () => {
        const newErrors = {};

        if (!passwordForm.currentPassword.trim()) {
            newErrors.currentPassword = 'Mật khẩu hiện tại không được để trống';
        }

        if (!passwordForm.newPassword.trim()) {
            newErrors.newPassword = 'Mật khẩu mới không được để trống';
        } else if (passwordForm.newPassword.length < 6) {
            newErrors.newPassword = 'Mật khẩu phải có ít nhất 6 ký tự';
        }

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            newErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
        }

        setPasswordErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Check password strength
    const checkPasswordStrength = (password) => {
        let strength = 0;
        if (password.length >= 8) strength += 1;
        if (/[A-Z]/.test(password)) strength += 1;
        if (/[0-9]/.test(password)) strength += 1;
        if (/[^A-Za-z0-9]/.test(password)) strength += 1;
        setPasswordStrength(strength);
    };

    // Handle profile form change
    const handleProfileChange = (e) => {
        const { name, value } = e.target;

        if (name.includes('address.')) {
            const field = name.split('.')[1];
            setProfileForm(prev => ({
                ...prev,
                address: {
                    ...prev.address,
                    [field]: value
                }
            }));
        } else {
            setProfileForm(prev => ({
                ...prev,
                [name]: value
            }));
        }

        // Mark field as touched
        setTouchedFields(prev => ({ ...prev, [name]: true }));

        // Clear error
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    // Handle password form change
    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordForm(prev => ({ ...prev, [name]: value }));

        if (name === 'newPassword') {
            checkPasswordStrength(value);
        }

        if (passwordErrors[name]) {
            setPasswordErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    // Handle profile image upload
    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                toast.error('Kích thước file không được vượt quá 5MB');
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                setUploadedImage(reader.result);
                // TODO: Upload to server
            };
            reader.readAsDataURL(file);
        }
    };

    // Submit profile update
    const handleProfileSubmit = async (e) => {
        e.preventDefault();

        if (!validateProfile()) {
            toast.error('Vui lòng kiểm tra lại thông tin');
            return;
        }

        setLoading(true);

        try {
            // Chuẩn bị dữ liệu gửi lên - CHỈ gửi các trường cần thiết
            const updateData = {
                firstName: profileForm.firstName,
                lastName: profileForm.lastName,
                mobileNumber: profileForm.mobileNumber,
                address: profileForm.address
                // KHÔNG gửi email, password, roles, cartId
            };

            console.log('🔄 Sending update data:', updateData);

            const result = await UPDATE_USER_PROFILE(updateData);
            console.log('✅ Update result:', result);

            // Refresh user data
            await refreshUserData();

            toast.success('Cập nhật thông tin thành công!');

            // Quay lại trang profile sau 1.5 giây
            setTimeout(() => {
                navigate('/profile');
            }, 1500);

        } catch (error) {
            console.error('❌ Update profile error details:', error);

            // Hiển thị lỗi validation nếu có
            if (error.errors) {
                // Hiển thị từng lỗi validation
                Object.keys(error.errors).forEach(key => {
                    toast.error(`${key}: ${error.errors[key]}`);
                });
            } else {
                toast.error(error.message || 'Cập nhật thất bại');
            }
        } finally {
            setLoading(false);
        }
    };

    // Submit password change
    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        if (!validatePassword()) {
            toast.error('Vui lòng kiểm tra lại thông tin mật khẩu');
            return;
        }

        setLoading(true);

        try {
            const passwordData = {
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword
            };

            await CHANGE_PASSWORD(passwordData);

            toast.success('Đổi mật khẩu thành công! Vui lòng đăng nhập lại.');

            // Logout và redirect sau 2 giây
            setTimeout(() => {
                logout();
            }, 2000);

        } catch (error) {
            console.error('Change password error:', error);
            toast.error(error.response?.data?.message || 'Đổi mật khẩu thất bại');
        } finally {
            setLoading(false);
        }
    };

    // Handle cancel
    const handleCancel = () => {
        if (window.confirm('Bạn có muốn hủy thay đổi?')) {
            navigate('/profile');
        }
    };

    // Render password strength indicator
    const renderPasswordStrength = () => {
        const strengthText = ['Rất yếu', 'Yếu', 'Trung bình', 'Mạnh', 'Rất mạnh'];
        const strengthColors = ['#ff4d4f', '#ff7a45', '#faad14', '#52c41a', '#1890ff'];

        return (
            <div className="password-strength">
                <div className="strength-bars">
                    {[1, 2, 3, 4].map(i => (
                        <div
                            key={i}
                            className={`strength-bar ${i <= passwordStrength ? 'active' : ''}`}
                            style={{ backgroundColor: i <= passwordStrength ? strengthColors[passwordStrength] : '#e8e8e8' }}
                        />
                    ))}
                </div>
                <small className={`strength-text text-${passwordStrength > 2 ? 'success' : 'danger'}`}>
                    {strengthText[passwordStrength]}
                </small>
            </div>
        );
    };

    // Redirect if not authenticated
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="container py-5 profile-edit-container">
            <ToastContainer position="top-right" autoClose={3000} />

            {/* Header */}
            <div className="mb-4">
                <button
                    className="btn btn-outline-secondary mb-3"
                    onClick={() => navigate('/profile')}
                >
                    <FontAwesomeIcon icon={faArrowLeft} className="me-2" />
                    Quay lại trang cá nhân
                </button>
                <h2 className="page-title">
                    <FontAwesomeIcon icon={faUser} className="me-3" />
                    Chỉnh sửa thông tin cá nhân
                </h2>
                <p className="text-muted">Cập nhật thông tin tài khoản của bạn</p>
            </div>

            <div className="row">
                {/* Sidebar - Navigation */}
                <div className="col-lg-3">
                    <div className="card shadow-sm mb-4">
                        <div className="card-body">
                            <div className="nav flex-column nav-pills">
                                <button
                                    className={`nav-link ${activeTab === 'profile' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('profile')}
                                >
                                    <FontAwesomeIcon icon={faUser} className="me-2" />
                                    Thông tin cá nhân
                                </button>
                                <button
                                    className={`nav-link ${activeTab === 'password' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('password')}
                                >
                                    <FontAwesomeIcon icon={faLock} className="me-2" />
                                    Đổi mật khẩu
                                </button>
                                <button
                                    className={`nav-link ${activeTab === 'address' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('profile')}
                                >
                                    <FontAwesomeIcon icon={faMapMarkerAlt} className="me-2" />
                                    Địa chỉ
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Quick Tips */}
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <h6 className="card-title mb-3">
                                <FontAwesomeIcon icon={faCheckCircle} className="me-2 text-success" />
                                Mẹo bảo mật
                            </h6>
                            <ul className="list-unstyled tips-list">
                                <li>
                                    <small>• Sử dụng mật khẩu mạnh</small>
                                </li>
                                <li>
                                    <small>• Không chia sẻ thông tin đăng nhập</small>
                                </li>
                                <li>
                                    <small>• Đăng xuất khi dùng máy công cộng</small>
                                </li>
                                <li>
                                    <small>• Cập nhật số điện thoại chính xác</small>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="col-lg-9">
                    {/* Profile Tab */}
                    {activeTab === 'profile' && (
                        <div className="card shadow-sm">
                            <div className="card-header bg-gradient-primary text-white">
                                <h5 className="mb-0">
                                    <FontAwesomeIcon icon={faUser} className="me-2" />
                                    Thông tin cá nhân
                                </h5>
                            </div>
                            <div className="card-body">
                                <form onSubmit={handleProfileSubmit}>
                                    {/* Profile Image */}
                                    <div className="text-center mb-4">
                                        <div className="profile-image-container">
                                            <div
                                                className="profile-image"
                                                onClick={() => fileInputRef.current.click()}
                                                style={{
                                                    backgroundImage: uploadedImage ? `url(${uploadedImage})` :
                                                        'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                                                }}
                                            >
                                                {!uploadedImage && (
                                                    <FontAwesomeIcon icon={faUser} size="3x" color="white" />
                                                )}
                                            </div>
                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                accept="image/*"
                                                onChange={handleImageUpload}
                                                style={{ display: 'none' }}
                                            />
                                            <div className="mt-2">
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() => fileInputRef.current.click()}
                                                >
                                                    Đổi ảnh đại diện
                                                </button>
                                            </div>
                                            <small className="text-muted d-block mt-1">
                                                JPG, PNG tối đa 5MB
                                            </small>
                                        </div>
                                    </div>

                                    {/* Personal Info */}
                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">
                                                Họ <span className="text-danger">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="firstName"
                                                className={`form-control ${errors.firstName ? 'is-invalid' : ''}`}
                                                value={profileForm.firstName}
                                                onChange={handleProfileChange}
                                                disabled={loading}
                                            />
                                            {errors.firstName && (
                                                <div className="invalid-feedback d-flex align-items-center">
                                                    <FontAwesomeIcon icon={faExclamationCircle} className="me-2" />
                                                    {errors.firstName}
                                                </div>
                                            )}
                                        </div>

                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">
                                                Tên <span className="text-danger">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="lastName"
                                                className={`form-control ${errors.lastName ? 'is-invalid' : ''}`}
                                                value={profileForm.lastName}
                                                onChange={handleProfileChange}
                                                disabled={loading}
                                            />
                                            {errors.lastName && (
                                                <div className="invalid-feedback d-flex align-items-center">
                                                    <FontAwesomeIcon icon={faExclamationCircle} className="me-2" />
                                                    {errors.lastName}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">
                                                Email
                                            </label>
                                            <div className="input-group">
                                                <span className="input-group-text">
                                                    <FontAwesomeIcon icon={faEnvelope} />
                                                </span>
                                                <input
                                                    type="email"
                                                    className="form-control"
                                                    value={profileForm.email}
                                                    disabled
                                                />
                                            </div>
                                            <small className="text-muted">
                                                Email không thể thay đổi
                                            </small>
                                        </div>

                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">
                                                Số điện thoại <span className="text-danger">*</span>
                                            </label>
                                            <div className="input-group">
                                                <span className="input-group-text">
                                                    <FontAwesomeIcon icon={faPhone} />
                                                </span>
                                                <input
                                                    type="tel"
                                                    name="mobileNumber"
                                                    className={`form-control ${errors.mobileNumber ? 'is-invalid' : ''}`}
                                                    value={profileForm.mobileNumber}
                                                    onChange={handleProfileChange}
                                                    disabled={loading}
                                                />
                                            </div>
                                            {errors.mobileNumber && (
                                                <div className="invalid-feedback d-flex align-items-center">
                                                    <FontAwesomeIcon icon={faExclamationCircle} className="me-2" />
                                                    {errors.mobileNumber}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Address Information */}
                                    <div className="mt-4 pt-3 border-top">
                                        <h6 className="mb-3">
                                            <FontAwesomeIcon icon={faMapMarkerAlt} className="me-2" />
                                            Địa chỉ giao hàng
                                        </h6>

                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">
                                                    Đường/Số nhà <span className="text-danger">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    name="address.street"
                                                    className={`form-control ${errors['address.street'] ? 'is-invalid' : ''}`}
                                                    value={profileForm.address.street}
                                                    onChange={handleProfileChange}
                                                    disabled={loading}
                                                />
                                                {errors['address.street'] && (
                                                    <div className="invalid-feedback d-flex align-items-center">
                                                        <FontAwesomeIcon icon={faExclamationCircle} className="me-2" />
                                                        {errors['address.street']}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">
                                                    Tòa nhà/Căn hộ
                                                </label>
                                                <input
                                                    type="text"
                                                    name="address.buildingName"
                                                    className="form-control"
                                                    value={profileForm.address.buildingName}
                                                    onChange={handleProfileChange}
                                                    disabled={loading}
                                                />
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">
                                                    Thành phố <span className="text-danger">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    name="address.city"
                                                    className={`form-control ${errors['address.city'] ? 'is-invalid' : ''}`}
                                                    value={profileForm.address.city}
                                                    onChange={handleProfileChange}
                                                    disabled={loading}
                                                />
                                                {errors['address.city'] && (
                                                    <div className="invalid-feedback d-flex align-items-center">
                                                        <FontAwesomeIcon icon={faExclamationCircle} className="me-2" />
                                                        {errors['address.city']}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">
                                                    Tỉnh/Thành phố
                                                </label>
                                                <input
                                                    type="text"
                                                    name="address.state"
                                                    className="form-control"
                                                    value={profileForm.address.state}
                                                    onChange={handleProfileChange}
                                                    disabled={loading}
                                                />
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">
                                                    Quốc gia <span className="text-danger">*</span>
                                                </label>
                                                <select
                                                    name="address.country"
                                                    className={`form-control ${errors['address.country'] ? 'is-invalid' : ''}`}
                                                    value={profileForm.address.country}
                                                    onChange={handleProfileChange}
                                                    disabled={loading}
                                                >
                                                    <option value="Việt Nam">Việt Nam</option>
                                                    <option value="United States">Hoa Kỳ</option>
                                                    <option value="China">Trung Quốc</option>
                                                    <option value="Japan">Nhật Bản</option>
                                                    <option value="Korea">Hàn Quốc</option>
                                                </select>
                                                {errors['address.country'] && (
                                                    <div className="invalid-feedback d-flex align-items-center">
                                                        <FontAwesomeIcon icon={faExclamationCircle} className="me-2" />
                                                        {errors['address.country']}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">
                                                    Mã bưu điện
                                                </label>
                                                <input
                                                    type="text"
                                                    name="address.pincode"
                                                    className="form-control"
                                                    value={profileForm.address.pincode}
                                                    onChange={handleProfileChange}
                                                    disabled={loading}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="mt-4 pt-3 border-top">
                                        <div className="d-flex justify-content-between">
                                            <button
                                                type="button"
                                                className="btn btn-secondary"
                                                onClick={handleCancel}
                                                disabled={loading}
                                            >
                                                <FontAwesomeIcon icon={faTimes} className="me-2" />
                                                Hủy
                                            </button>
                                            <button
                                                type="submit"
                                                className="btn btn-primary"
                                                disabled={loading}
                                            >
                                                {loading ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                                        Đang lưu...
                                                    </>
                                                ) : (
                                                    <>
                                                        <FontAwesomeIcon icon={faSave} className="me-2" />
                                                        Lưu thay đổi
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* Password Tab */}
                    {activeTab === 'password' && (
                        <div className="card shadow-sm">
                            <div className="card-header bg-gradient-danger text-white">
                                <h5 className="mb-0">
                                    <FontAwesomeIcon icon={faLock} className="me-2" />
                                    Đổi mật khẩu
                                </h5>
                            </div>
                            <div className="card-body">
                                <form onSubmit={handlePasswordSubmit}>
                                    <div className="row">
                                        <div className="col-md-8 mx-auto">
                                            {/* Current Password */}
                                            <div className="mb-4">
                                                <label className="form-label">
                                                    Mật khẩu hiện tại <span className="text-danger">*</span>
                                                </label>
                                                <div className="input-group">
                                                    <input
                                                        type={showPassword ? "text" : "password"}
                                                        name="currentPassword"
                                                        className={`form-control ${passwordErrors.currentPassword ? 'is-invalid' : ''}`}
                                                        value={passwordForm.currentPassword}
                                                        onChange={handlePasswordChange}
                                                        disabled={loading}
                                                    />
                                                    <button
                                                        type="button"
                                                        className="btn btn-outline-secondary"
                                                        onClick={() => setShowPassword(!showPassword)}
                                                    >
                                                        <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                                                    </button>
                                                </div>
                                                {passwordErrors.currentPassword && (
                                                    <div className="invalid-feedback d-block d-flex align-items-center">
                                                        <FontAwesomeIcon icon={faExclamationCircle} className="me-2" />
                                                        {passwordErrors.currentPassword}
                                                    </div>
                                                )}
                                            </div>

                                            {/* New Password */}
                                            <div className="mb-4">
                                                <label className="form-label">
                                                    Mật khẩu mới <span className="text-danger">*</span>
                                                </label>
                                                <div className="input-group">
                                                    <input
                                                        type={showConfirmPassword ? "text" : "password"}
                                                        name="newPassword"
                                                        className={`form-control ${passwordErrors.newPassword ? 'is-invalid' : ''}`}
                                                        value={passwordForm.newPassword}
                                                        onChange={handlePasswordChange}
                                                        disabled={loading}
                                                    />
                                                    <button
                                                        type="button"
                                                        className="btn btn-outline-secondary"
                                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    >
                                                        <FontAwesomeIcon icon={showConfirmPassword ? faEyeSlash : faEye} />
                                                    </button>
                                                </div>
                                                {renderPasswordStrength()}
                                                {passwordErrors.newPassword && (
                                                    <div className="invalid-feedback d-block d-flex align-items-center">
                                                        <FontAwesomeIcon icon={faExclamationCircle} className="me-2" />
                                                        {passwordErrors.newPassword}
                                                    </div>
                                                )}
                                                <small className="text-muted">
                                                    Mật khẩu phải có ít nhất 6 ký tự
                                                </small>
                                            </div>

                                            {/* Confirm Password */}
                                            <div className="mb-4">
                                                <label className="form-label">
                                                    Xác nhận mật khẩu <span className="text-danger">*</span>
                                                </label>
                                                <div className="input-group">
                                                    <input
                                                        type={showConfirmPassword ? "text" : "password"}
                                                        name="confirmPassword"
                                                        className={`form-control ${passwordErrors.confirmPassword ? 'is-invalid' : ''}`}
                                                        value={passwordForm.confirmPassword}
                                                        onChange={handlePasswordChange}
                                                        disabled={loading}
                                                    />
                                                    <button
                                                        type="button"
                                                        className="btn btn-outline-secondary"
                                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    >
                                                        <FontAwesomeIcon icon={showConfirmPassword ? faEyeSlash : faEye} />
                                                    </button>
                                                </div>
                                                {passwordErrors.confirmPassword && (
                                                    <div className="invalid-feedback d-block d-flex align-items-center">
                                                        <FontAwesomeIcon icon={faExclamationCircle} className="me-2" />
                                                        {passwordErrors.confirmPassword}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Password Requirements */}
                                            <div className="alert alert-info mb-4">
                                                <h6 className="alert-heading mb-2">
                                                    Yêu cầu mật khẩu mạnh:
                                                </h6>
                                                <ul className="mb-0 ps-3">
                                                    <li>Ít nhất 8 ký tự</li>
                                                    <li>Chứa chữ hoa và chữ thường</li>
                                                    <li>Chứa ít nhất một số</li>
                                                    <li>Chứa ký tự đặc biệt (tùy chọn)</li>
                                                </ul>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="d-flex justify-content-between">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary"
                                                    onClick={() => setActiveTab('profile')}
                                                    disabled={loading}
                                                >
                                                    <FontAwesomeIcon icon={faArrowLeft} className="me-2" />
                                                    Quay lại
                                                </button>
                                                <button
                                                    type="submit"
                                                    className="btn btn-danger"
                                                    disabled={loading}
                                                >
                                                    {loading ? (
                                                        <>
                                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                                            Đang xử lý...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <FontAwesomeIcon icon={faLock} className="me-2" />
                                                            Đổi mật khẩu
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProfileEdit;