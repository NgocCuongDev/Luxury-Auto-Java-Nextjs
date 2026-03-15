// Profile.jsx - Added logout button
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Link } from 'react-router-dom';
import {
  faUser,
  faEnvelope,
  faPhone,
  faMapMarkerAlt,
  faEdit,
  faSave,
  faTimes,
  faCalendarAlt,
  faIdCard,
  faSignOutAlt, // Thêm icon logout
  faPowerOff,   // Icon alternative
  faLock,       // Icon for security
  faShieldAlt   // Icon for account security
} from '@fortawesome/free-solid-svg-icons';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Profile = () => {
  const { user, isAuthenticated, logout } = useAuth(); // Thêm logout từ AuthContext
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    mobileNumber: '',
    address: {
      street: '',
      buildingName: '',
      city: '',
      state: '',
      country: '',
      pincode: ''
    }
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        mobileNumber: user.mobileNumber || '',
        address: user.address || {
          street: '',
          buildingName: '',
          city: '',
          state: '',
          country: '',
          pincode: ''
        }
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.includes('address.')) {
      const addressField = name.split('.')[1];
      setFormData(prevState => ({
        ...prevState,
        address: {
          ...prevState.address,
          [addressField]: value
        }
      }));
    } else {
      setFormData(prevState => ({
        ...prevState,
        [name]: value
      }));
    }

    // Clear error when user starts typing
    if (errors[name] || errors[`address.${name.split('.')[1]}`]) {
      const errorKey = name.includes('address.') ? `address.${name.split('.')[1]}` : name;
      setErrors(prev => ({ ...prev, [errorKey]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'Họ không được để trống';
    } else if (formData.firstName.length < 2) {
      newErrors.firstName = 'Họ phải có ít nhất 2 ký tự';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Tên không được để trống';
    } else if (formData.lastName.length < 2) {
      newErrors.lastName = 'Tên phải có ít nhất 2 ký tự';
    }

    if (!formData.mobileNumber.trim()) {
      newErrors.mobileNumber = 'Số điện thoại không được để trống';
    } else if (!/^\d{10,15}$/.test(formData.mobileNumber)) {
      newErrors.mobileNumber = 'Số điện thoại phải từ 10-15 chữ số';
    }

    // Address validation
    if (!formData.address.street.trim()) {
      newErrors['address.street'] = 'Đường không được để trống';
    }

    if (!formData.address.city.trim()) {
      newErrors['address.city'] = 'Thành phố không được để trống';
    }

    if (!formData.address.country.trim()) {
      newErrors['address.country'] = 'Quốc gia không được để trống';
    }

    if (!formData.address.pincode.trim()) {
      newErrors['address.pincode'] = 'Mã bưu điện không được để trống';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error('Vui lòng kiểm tra lại thông tin');
      return;
    }

    setLoading(true);

    try {
      // TODO: Call API to update user profile
      // const response = await updateProfile(formData);

      toast.success('Cập nhật thông tin thành công!');
      setIsEditing(false);
    } catch (error) {
      console.error('Update profile error:', error);
      toast.error('Cập nhật thông tin thất bại');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    toast.info('Đang đăng xuất...');

    // Clear form data
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      mobileNumber: '',
      address: {
        street: '',
        buildingName: '',
        city: '',
        state: '',
        country: '',
        pincode: ''
      }
    });

    // Clear errors
    setErrors({});

    // Exit edit mode
    setIsEditing(false);

    // Show logout modal
    setShowLogoutConfirm(false);

    // Call logout
    setTimeout(() => {
      logout();
    }, 500);
  };

  const cancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!user) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Xác nhận đăng xuất</h5>
                <button type="button" className="btn-close" onClick={cancelLogout}></button>
              </div>
              <div className="modal-body">
                <div className="text-center mb-3">
                  <FontAwesomeIcon icon={faPowerOff} size="3x" className="text-warning mb-3" />
                  <p>Bạn có chắc chắn muốn đăng xuất khỏi tài khoản?</p>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={cancelLogout}>
                  Hủy
                </button>
                <button type="button" className="btn btn-danger" onClick={confirmLogout}>
                  <FontAwesomeIcon icon={faSignOutAlt} className="me-2" />
                  Đăng xuất
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="row">
        {/* Sidebar - User Info Card */}
        <div className="col-lg-4">
          <div className="card shadow-sm mb-4">
            <div className="card-body text-center">
              <div className="rounded-circle bg-gradient-primary d-flex align-items-center justify-content-center mx-auto mb-3"
                style={{
                  width: '120px',
                  height: '120px',
                  color: 'white',
                  fontSize: '48px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                }}>
                <FontAwesomeIcon icon={faUser} />
              </div>
              <h4 className="mb-1">{`${formData.firstName} ${formData.lastName}`}</h4>
              <p className="text-muted mb-2">
                <FontAwesomeIcon icon={faEnvelope} className="me-2" />
                {user.email}
              </p>
              <p className="text-muted mb-3">
                <FontAwesomeIcon icon={faPhone} className="me-2" />
                {formData.mobileNumber || 'Chưa cập nhật'}
              </p>

              {/* User Roles */}
              <div className="d-flex justify-content-center mb-3">
                {user.roles?.map(role => (
                  <span key={role.roleId} className="badge bg-primary me-2">
                    {role.roleName}
                  </span>
                ))}
              </div>

              {/* User Stats */}
              <div className="row text-center mt-4">
                <div className="col-4">
                  <div className="h5 mb-1">12</div>
                  <small className="text-muted">Đơn hàng</small>
                </div>
                <div className="col-4">
                  <div className="h5 mb-1">8</div>
                  <small className="text-muted">Yêu thích</small>
                </div>
                <div className="col-4">
                  <div className="h5 mb-1">2</div>
                  <small className="text-muted">Đánh giá</small>
                </div>
              </div>

              {/* Logout Button */}
              <div className="mt-4">
                <button
                  className="btn btn-outline-danger w-100"
                  onClick={handleLogout}
                >
                  <FontAwesomeIcon icon={faSignOutAlt} className="me-2" />
                  Đăng xuất
                </button>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card shadow-sm">
            <div className="card-header">
              <h6 className="mb-0">Hành động nhanh</h6>
            </div>
            <div className="card-body">
              <div className="list-group list-group-flush">
                <a href="/orders" className="list-group-item list-group-item-action">
                  <FontAwesomeIcon icon={faIdCard} className="me-2" />
                  Đơn hàng của tôi
                </a>
                <a href="/addresses" className="list-group-item list-group-item-action">
                  <FontAwesomeIcon icon={faMapMarkerAlt} className="me-2" />
                  Địa chỉ giao hàng
                </a>
                <a href="/wishlist" className="list-group-item list-group-item-action">
                  <FontAwesomeIcon icon={faCalendarAlt} className="me-2" />
                  Sản phẩm yêu thích
                </a>
                <a href="/settings" className="list-group-item list-group-item-action">
                  <FontAwesomeIcon icon={faSave} className="me-2" />
                  Cài đặt tài khoản
                </a>

                {/* Security Section */}
                <div className="list-group-item">
                  <h6 className="mb-2">
                    <FontAwesomeIcon icon={faShieldAlt} className="me-2 text-primary" />
                    Bảo mật
                  </h6>
                  <div className="d-grid gap-2">
                    <button className="btn btn-outline-warning btn-sm">
                      <FontAwesomeIcon icon={faLock} className="me-2" />
                      Đổi mật khẩu
                    </button>
                    <button className="btn btn-outline-info btn-sm ml-2">
                      Xem lịch sử đăng nhập
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Account Status Card */}
          <div className="card shadow-sm mt-4 border-success">
            <div className="card-body">
              <h6 className="card-title mb-3">
                <FontAwesomeIcon icon={faShieldAlt} className="me-2 text-success" />
                Trạng thái tài khoản
              </h6>
              <div className="mb-2">
                <small className="text-muted">Trạng thái:</small>
                <span className="badge bg-success ms-2">Đang hoạt động</span>
              </div>
              <div className="mb-2">
                <small className="text-muted">Email xác thực:</small>
                <span className="badge bg-success ms-2">Đã xác thực</span>
              </div>
              <div className="mb-2">
                <small className="text-muted">Tham gia từ:</small>
                <div>15/10/2023</div>
              </div>
              <div className="mt-3">
                <small className="text-muted d-block mb-1">Lần đăng nhập cuối:</small>
                <small>Hôm nay, 14:30</small>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content - Profile Form */}
        <div className="col-lg-8">
          <div className="card shadow-sm">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Thông tin cá nhân</h5>
              <div className="d-flex">
                {!isEditing ? (
                  <>
                    <Link
                      to="/profile/edit"
                      className="btn btn-primary me-2"
                      style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        border: 'none'
                      }}
                    >
                      <FontAwesomeIcon icon={faEdit} className="me-2" />
                      Chỉnh sửa thông tin
                    </Link>
                    <button
                      className="btn btn-outline-danger ml-2"
                      onClick={handleLogout}
                    >
                      <FontAwesomeIcon icon={faSignOutAlt} className="me-2" />
                      Đăng xuất
                    </button>
                  </>
                ) : (
                  <div>
                    <button
                      className="btn btn-success me-2"
                      onClick={handleSubmit}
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
                    <button
                      className="btn btn-secondary me-2"
                      onClick={() => setIsEditing(false)}
                      disabled={loading}
                    >
                      <FontAwesomeIcon icon={faTimes} className="me-2" />
                      Hủy
                    </button>
                    <button
                      className="btn btn-outline-danger"
                      onClick={handleLogout}
                      disabled={loading}
                    >
                      <FontAwesomeIcon icon={faSignOutAlt} className="me-2" />
                      Đăng xuất
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="card-body">
              <form onSubmit={handleSubmit}>
                {/* Personal Information */}
                <div className="mb-4">
                  <h6 className="mb-3 border-bottom pb-2">Thông tin cá nhân</h6>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Họ *</label>
                      <input
                        type="text"
                        name="firstName"
                        className={`form-control ${errors.firstName ? 'is-invalid' : ''}`}
                        value={formData.firstName}
                        onChange={handleChange}
                        disabled={!isEditing}
                      />
                      {errors.firstName && (
                        <div className="invalid-feedback">{errors.firstName}</div>
                      )}
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Tên *</label>
                      <input
                        type="text"
                        name="lastName"
                        className={`form-control ${errors.lastName ? 'is-invalid' : ''}`}
                        value={formData.lastName}
                        onChange={handleChange}
                        disabled={!isEditing}
                      />
                      {errors.lastName && (
                        <div className="invalid-feedback">{errors.lastName}</div>
                      )}
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Email</label>
                      <input
                        type="email"
                        className="form-control"
                        value={formData.email}
                        disabled
                      />
                      <small className="text-muted">Email không thể thay đổi</small>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Số điện thoại *</label>
                      <input
                        type="tel"
                        name="mobileNumber"
                        className={`form-control ${errors.mobileNumber ? 'is-invalid' : ''}`}
                        value={formData.mobileNumber}
                        onChange={handleChange}
                        disabled={!isEditing}
                      />
                      {errors.mobileNumber && (
                        <div className="invalid-feedback">{errors.mobileNumber}</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Address Information */}
                <div className="mb-4">
                  <h6 className="mb-3 border-bottom pb-2">Địa chỉ</h6>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Đường/Số nhà *</label>
                      <input
                        type="text"
                        name="address.street"
                        className={`form-control ${errors['address.street'] ? 'is-invalid' : ''}`}
                        value={formData.address.street}
                        onChange={handleChange}
                        disabled={!isEditing}
                      />
                      {errors['address.street'] && (
                        <div className="invalid-feedback">{errors['address.street']}</div>
                      )}
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Tòa nhà/Căn hộ</label>
                      <input
                        type="text"
                        name="address.buildingName"
                        className="form-control"
                        value={formData.address.buildingName}
                        onChange={handleChange}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Phường/Thành Phố *</label>
                      <input
                        type="text"
                        name="address.city"
                        className={`form-control ${errors['address.city'] ? 'is-invalid' : ''}`}
                        value={formData.address.city}
                        onChange={handleChange}
                        disabled={!isEditing}
                      />
                      {errors['address.city'] && (
                        <div className="invalid-feedback">{errors['address.city']}</div>
                      )}
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Tỉnh/Thành phố</label>
                      <input
                        type="text"
                        name="address.state"
                        className="form-control"
                        value={formData.address.state}
                        onChange={handleChange}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Quốc gia *</label>
                      <select
                        name="address.country"
                        className={`form-control ${errors['address.country'] ? 'is-invalid' : ''}`}
                        value={formData.address.country}
                        onChange={handleChange}
                        disabled={!isEditing}
                      >
                        <option value="">Chọn quốc gia</option>
                        <option value="Việt Nam">Việt Nam</option>
                        <option value="United States">Hoa Kỳ</option>
                        <option value="China">Trung Quốc</option>
                        <option value="Japan">Nhật Bản</option>
                        <option value="Korea">Hàn Quốc</option>
                      </select>
                      {errors['address.country'] && (
                        <div className="invalid-feedback">{errors['address.country']}</div>
                      )}
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Mã bưu điện *</label>
                      <input
                        type="text"
                        name="address.pincode"
                        className={`form-control ${errors['address.pincode'] ? 'is-invalid' : ''}`}
                        value={formData.address.pincode}
                        onChange={handleChange}
                        disabled={!isEditing}
                      />
                      {errors['address.pincode'] && (
                        <div className="invalid-feedback">{errors['address.pincode']}</div>
                      )}
                    </div>
                  </div>
                </div>
              </form>

              {/* Account Information (Read-only) */}
              {!isEditing && (
                <div className="mt-4">
                  <h6 className="mb-3 border-bottom pb-2">Thông tin tài khoản</h6>
                  <div className="row">
                    <div className="col-md-6 mb-2">
                      <small className="text-muted">ID người dùng</small>
                      <div>{user.userId || 'N/A'}</div>
                    </div>
                    <div className="col-md-6 mb-2">
                      <small className="text-muted">Loại tài khoản</small>
                      <div>
                        {user.roles?.map(role => (
                          <span key={role.roleId} className="badge bg-info me-1">
                            {role.roleName}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="row mt-3">
                    <div className="col-12">
                      <div className="alert alert-info">
                        <FontAwesomeIcon icon={faShieldAlt} className="me-2" />
                        <strong>Mẹo bảo mật:</strong> Luôn đăng xuất khi sử dụng thiết bị công cộng.
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Card Footer with Security Info */}
            <div className="card-footer bg-light">
              <div className="d-flex justify-content-between align-items-center">
                <small className="text-muted">
                  <FontAwesomeIcon icon={faShieldAlt} className="me-1" />
                  Phiên đăng nhập an toàn
                </small>
                <button
                  className="btn btn-sm btn-outline-danger"
                  onClick={handleLogout}
                >
                  <FontAwesomeIcon icon={faSignOutAlt} className="me-1" />
                  Đăng xuất tất cả thiết bị
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;