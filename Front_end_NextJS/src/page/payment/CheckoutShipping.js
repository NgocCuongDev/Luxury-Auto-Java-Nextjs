// src/components/checkout/CheckoutShipping.js - Updated
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const PROVINCE_DISTRICT_DATA = {
    "Hà Nội": [
        "Ba Đình", "Hoàn Kiếm", "Đống Đa", "Hai Bà Trưng", "Tây Hồ", "Cầu Giấy",
        "Thanh Xuân", "Hoàng Mai", "Long Biên", "Nam Từ Liêm", "Bắc Từ Liêm",
        "Hà Đông", "Sơn Tây", "Đông Anh", "Gia Lâm", "Thanh Trì", "Sóc Sơn",
        "Ba Vì", "Phúc Thọ", "Thạch Thất", "Quốc Oai", "Chương Mỹ", "Đan Phượng",
        "Hoài Đức", "Thanh Oai", "Mỹ Đức", "Ứng Hòa", "Thường Tín", "Phú Xuyên",
        "Mê Linh"
    ],
    "TP. Hồ Chí Minh": [
        "Quận 1", "Quận 2", "Quận 3", "Quận 4", "Quận 5", "Quận 6", "Quận 7",
        "Quận 8", "Quận 9", "Quận 10", "Quận 11", "Quận 12", "Thủ Đức",
        "Bình Thạnh", "Gò Vấp", "Phú Nhuận", "Tân Bình", "Tân Phú", "Bình Tân",
        "Củ Chi", "Hóc Môn", "Bình Chánh", "Nhà Bè", "Cần Giờ"
    ],
    "Hải Phòng": [
        "Hồng Bàng", "Lê Chân", "Ngô Quyền", "Hải An", "Đồ Sơn", "Kiến An",
        "Dương Kinh", "Thủy Nguyên", "An Dương", "Tiên Lãng", "Vĩnh Bảo",
        "Cát Hải", "Bạch Long Vĩ"
    ],
    "Đà Nẵng": [
        "Hải Châu", "Thanh Khê", "Sơn Trà", "Ngũ Hành Sơn", "Liên Chiểu",
        "Cẩm Lệ", "Hòa Vang", "Hoàng Sa"
    ],
    "Cần Thơ": [
        "Ninh Kiều", "Bình Thủy", "Cái Răng", "Thốt Nốt", "Ô Môn",
        "Phong Điền", "Thới Lai", "Cờ Đỏ", "Vĩnh Thạnh"
    ],
    "Thừa Thiên Huế": [
        "Phú Xuân", "Thuận Hóa", "Hương Thủy", "Hương Trà", "Phong Điền",
        "Phú Vang", "Quảng Điền", "A Lưới", "Nam Đông"
    ],
    "Lào Cai": [
        "TP. Lào Cai", "TP. Yên Bái", "Thị xã Sa Pa", "Thị xã Nghĩa Lộ",
        "Bảo Thắng", "Mường Khương", "Văn Yên", "Lục Yên"
    ],
    "Tuyên Quang": [
        "TP. Tuyên Quang", "TP. Hà Giang", "Sơn Dương", "Chiêm Hóa",
        "Vị Xuyên", "Đồng Văn", "Mèo Vạc"
    ],
    "Cao Bằng": [
        "TP. Cao Bằng", "TP. Lạng Sơn", "Hữu Lũng", "Chi Lăng", "Hòa An",
        "Quảng Hòa", "Cao Lộc"
    ],
    "Thái Nguyên": [
        "TP. Thái Nguyên", "TP. Sông Công", "TP. Phổ Yên", "TP. Bắc Kạn",
        "Phú Bình", "Định Hóa", "Chợ Mới", "Ba Bể"
    ],
    "Sơn La": [
        "TP. Sơn La", "TP. Điện Biên Phủ", "Mường La", "Mai Sơn",
        "Điện Biên Đông", "Mường Nhé"
    ],
    "Lai Châu": [
        "TP. Lai Châu", "Phong Thổ", "Tam Đường", "Sìn Hồ"
    ],
    "Phú Thọ": [
        "TP. Việt Trì", "TP. Hòa Bình", "Thị xã Phú Thọ", "Lâm Thao",
        "Thanh Sơn", "Kim Bôi", "Lương Sơn"
    ],
    "Quảng Ninh": [
        "TP. Hạ Long", "TP. Cẩm Phả", "TP. Móng Cái", "TP. Uông Bí",
        "TP. Đông Triều", "Vân Đồn", "Tiên Yên"
    ],
    "Bắc Ninh": [
        "TP. Bắc Ninh", "TP. Bắc Giang", "Từ Sơn", "Quế Võ", "Việt Yên",
        "Lục Ngạn"
    ],
    "Hưng Yên": [
        "TP. Hưng Yên", "TP. Thái Bình", "Văn Giang", "Mỹ Hào", "Tiền Hải",
        "Kiến Xương"
    ],
    "Ninh Bình": [
        "TP. Ninh Bình", "TP. Nam Định", "TP. Phủ Lý", "Hoa Lư",
        "Xuân Trường", "Kim Bảng"
    ],
    "Thanh Hóa": [
        "TP. Thanh Hóa", "TP. Sầm Sơn", "Thị xã Bỉm Sơn", "Thị xã Nghi Sơn",
        "Thọ Xuân", "Hoằng Hóa"
    ],
    "Nghệ An": [
        "TP. Vinh", "Thị xã Cửa Lò", "Thị xã Thái Hòa", "Thị xã Hoàng Mai",
        "Diễn Châu", "Quỳnh Lưu"
    ],
    "Hà Tĩnh": [
        "TP. Hà Tĩnh", "Thị xã Hồng Lĩnh", "Thị xã Kỳ Anh", "Nghi Xuân",
        "Hương Sơn"
    ],
    "Quảng Trị": [
        "TP. Đông Hà", "TP. Đồng Hới", "Thị xã Quảng Trị", "Thị xã Ba Đồn",
        "Vĩnh Linh", "Lệ Thủy"
    ],
    "Quảng Ngãi": [
        "TP. Quảng Ngãi", "TP. Kon Tum", "Bình Sơn", "Đức Phổ", "Đắk Hà",
        "Ngọc Hồi"
    ],
    "Gia Lai": [
        "TP. Pleiku", "TP. Quy Nhơn", "Thị xã An Khê", "Thị xã Ayun Pa",
        "Thị xã Hoài Nhơn"
    ],
    "Đắk Lắk": [
        "TP. Buôn Ma Thuột", "TP. Tuy Hòa", "Thị xã Buôn Hồ", "Thị xã Đông Hòa",
        "Ea H'leo", "Krông Pắc"
    ],
    "Khánh Hòa": [
        "TP. Nha Trang", "TP. Cam Ranh", "TP. Phan Rang", "Thị xã Ninh Hòa",
        "Vạn Ninh", "Diên Khánh"
    ],
    "Lâm Đồng": [
        "TP. Đà Lạt", "TP. Bảo Lộc", "TP. Gia Nghĩa", "TP. Phan Thiết",
        "Đức Trọng", "Di Linh"
    ],
    "Đồng Nai": [
        "TP. Biên Hòa", "TP. Long Khánh", "TP. Đồng Xoài", "Nhơn Trạch",
        "Long Thành", "Chơn Thành"
    ],
    "Tây Ninh": [
        "TP. Tây Ninh", "TP. Tân An", "Thị xã Trảng Bàng", "Thị xã Hòa Thành",
        "Thị xã Kiến Tường"
    ],
    "Bình Dương": [
        "TP. Thủ Dầu Một", "TP. Thuận An", "TP. Dĩ An", "TP. Tân Uyên",
        "TP. Bến Cát", "Bàu Bàng", "Dầu Tiếng"
    ],
    "Bà Rịa - Vũng Tàu": [
        "TP. Vũng Tàu", "TP. Bà Rịa", "Thị xã Phú Mỹ", "Long Điền",
        "Đất Đỏ", "Xuyên Mộc", "Côn Đảo"
    ],
    "Đồng Tháp": [
        "TP. Cao Lãnh", "TP. Sa Đéc", "TP. Hồng Ngự", "Lấp Vò", "Lai Vung"
    ],
    "Vĩnh Long": [
        "TP. Vĩnh Long", "Thị xã Bình Minh", "Long Hồ", "Mang Thít"
    ],
    "An Giang": [
        "TP. Long Xuyên", "TP. Châu Đốc", "Thị xã Tân Châu", "Thị xã Tịnh Biên",
        "Thoại Sơn", "Chợ Mới"
    ],
    "Cà Mau": [
        "TP. Cà Mau", "TP. Rạch Giá", "TP. Hà Tiên", "TP. Bạc Liêu",
        "TP. Sóc Trăng"
    ]
};

const CheckoutShipping = ({ shippingInfo, onUpdate, onNext }) => {
    const { user, isAuthenticated } = useAuth();
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        district: '',
        ward: '',
        note: '',
        shippingMethod: 'standard',
        ...shippingInfo
    });
    const [errors, setErrors] = useState({});
    const [isLoadingUser, setIsLoadingUser] = useState(true);
    const [availableDistricts, setAvailableDistricts] = useState([]);
    const [availableWards, setAvailableWards] = useState([]);

    // Danh sách tỉnh/thành phố
    const cities = Object.keys(PROVINCE_DISTRICT_DATA);

    // Load user data nếu có
    useEffect(() => {
        console.log("CheckoutShipping - User data:", user);
        console.log("CheckoutShipping - Is authenticated:", isAuthenticated);

        if (isAuthenticated && user) {
            setIsLoadingUser(true);

            // Xử lý address object
            let userAddress = '';
            if (user.address) {
                if (typeof user.address === 'object') {
                    // Trích xuất các trường từ object address
                    const addr = user.address;
                    const addressParts = [];
                    if (addr.street) addressParts.push(addr.street);
                    if (addr.buildingName) addressParts.push(addr.buildingName);
                    if (addr.city) addressParts.push(addr.city);
                    userAddress = addressParts.join(', ');
                } else {
                    userAddress = user.address;
                }
            }

            // Xử lý city - ƯU TIÊN city từ object address trước
            let userCity = '';
            if (user.address && typeof user.address === 'object' && user.address.city) {
                userCity = user.address.city;
            } else if (user.city) {
                userCity = user.city;
            }

            // Xử lý phone - QUAN TRỌNG: kiểm tra cả mobileNumber
            let userPhone = '';
            if (user.phone && user.phone !== "") {
                userPhone = user.phone;
            } else if (user.mobileNumber && user.mobileNumber !== "") {
                userPhone = user.mobileNumber;
            } else if (user.phoneNumber && user.phoneNumber !== "") {
                userPhone = user.phoneNumber;
            }

            console.log("Extracted phone data:", {
                phone: user.phone,
                mobileNumber: user.mobileNumber,
                phoneNumber: user.phoneNumber,
                selectedPhone: userPhone
            });

            // Format user data
            const userData = {
                fullName: user.fullName ||
                    user.name ||
                    `${user.firstName || ''} ${user.lastName || ''}`.trim() ||
                    'Nguyễn Văn A',
                email: user.email || '',
                phone: userPhone, // Sử dụng phone đã được xử lý
                address: userAddress,
                city: userCity,
                district: user.district || '',
                ward: user.ward || '',
                note: ''
            };

            console.log("Formatted user data for checkout:", userData);

            // Cập nhật form với user data
            setFormData(prev => ({ ...prev, ...userData }));

            // Cập nhật context
            onUpdate(userData);

            // Cập nhật danh sách quận/huyện
            if (userCity && PROVINCE_DISTRICT_DATA[userCity]) {
                setAvailableDistricts(PROVINCE_DISTRICT_DATA[userCity]);
            }

            setIsLoadingUser(false);
        } else if (!isAuthenticated) {
            console.log("User not authenticated in checkout");
            // Set default data cho khách vãng lai
            const defaultData = {
                fullName: '',
                email: '',
                phone: '',
                address: '',
                city: '',
                district: '',
                ward: '',
                note: '',
                shippingMethod: 'standard'
            };
            setFormData(defaultData);
            setAvailableDistricts(PROVINCE_DISTRICT_DATA['Hà Nội'] || []);
            setIsLoadingUser(false);
        }
    }, [user, isAuthenticated, onUpdate]);

    // Xử lý khi thay đổi thành phố
    useEffect(() => {
        if (formData.city) {
            const districts = PROVINCE_DISTRICT_DATA[formData.city] || [];
            setAvailableDistricts(districts);

            // Reset district và ward nếu district không có trong danh sách mới
            if (formData.district && !districts.includes(formData.district)) {
                setFormData(prev => ({ ...prev, district: '', ward: '' }));
                onUpdate({ district: '', ward: '' });
            }
        } else {
            setAvailableDistricts([]);
        }
    }, [formData.city, onUpdate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        const updatedData = { ...formData, [name]: value };
        setFormData(updatedData);

        // Reset error khi user nhập
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }

        // Cập nhật context
        onUpdate({ [name]: value });

        // Nếu đổi thành phố, reset district và ward
        if (name === 'city') {
            const districts = PROVINCE_DISTRICT_DATA[value] || [];
            setAvailableDistricts(districts);
            setAvailableWards([]);

            const updatedDataWithReset = {
                ...updatedData,
                district: '',
                ward: ''
            };
            setFormData(updatedDataWithReset);
            onUpdate({ district: '', ward: '' });
        }

        // Nếu đổi district, reset ward
        if (name === 'district') {
            const updatedDataWithWardReset = {
                ...updatedData,
                ward: ''
            };
            setFormData(updatedDataWithWardReset);
            onUpdate({ ward: '' });
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.fullName.trim()) {
            newErrors.fullName = 'Vui lòng nhập họ tên';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Vui lòng nhập email';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email không hợp lệ';
        }

        if (!formData.phone.trim()) {
            newErrors.phone = 'Vui lòng nhập số điện thoại';
        } else if (!/(03|05|07|08|09|01[2|6|8|9])+([0-9]{8})\b/.test(formData.phone.replace(/\s/g, ''))) {
            newErrors.phone = 'Số điện thoại không hợp lệ';
        }

        if (!formData.address.trim()) {
            newErrors.address = 'Vui lòng nhập địa chỉ';
        } else if (formData.address === '[object Object]' || formData.address.includes('[object')) {
            newErrors.address = 'Địa chỉ không hợp lệ. Vui lòng nhập lại';
        }

        if (!formData.city) {
            newErrors.city = 'Vui lòng chọn thành phố';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validateForm()) {
            onNext();
        }
    };

    if (isLoadingUser) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Đang tải thông tin...</span>
                </div>
                <p className="mt-3">Đang tải thông tin người dùng...</p>
            </div>
        );
    }

    return (
        <div className="checkout-shipping">
            <div className="d-flex align-items-center mb-4">
                <div className="icon-circle bg-primary text-white mr-3">
                    <i className="fas fa-shipping-fast fa-2x"></i>
                </div>
                <div>
                    <h2 className="h3 mb-1">Thông tin giao hàng</h2>
                    <p className="text-muted mb-0">
                        {isAuthenticated ?
                            "Thông tin của bạn đã được tự động điền. Vui lòng kiểm tra và chỉnh sửa nếu cần." :
                            "Nhập thông tin nhận hàng của bạn"}
                    </p>
                </div>
            </div>

            {!isAuthenticated && (
                <div className="alert alert-warning mb-4">
                    <i className="fas fa-exclamation-triangle mr-2"></i>
                    Bạn đang thanh toán mà chưa đăng nhập.
                    <a href="/login" className="alert-link ml-1">Đăng nhập ngay</a> để lưu thông tin và xem lịch sử đơn hàng.
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="row">
                    <div className="col-md-6 mb-3">
                        <label className="form-label">
                            <i className="fas fa-user text-primary mr-2"></i>
                            Họ và tên *
                        </label>
                        <input
                            type="text"
                            className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            placeholder="Nhập họ và tên đầy đủ"
                        />
                        {errors.fullName && (
                            <div className="invalid-feedback d-block">{errors.fullName}</div>
                        )}
                    </div>

                    <div className="col-md-6 mb-3">
                        <label className="form-label">
                            <i className="fas fa-envelope text-primary mr-2"></i>
                            Email *
                        </label>
                        <input
                            type="email"
                            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="example@email.com"
                        />
                        {errors.email && (
                            <div className="invalid-feedback d-block">{errors.email}</div>
                        )}
                    </div>

                    <div className="col-md-6 mb-3">
                        <label className="form-label">
                            <i className="fas fa-phone text-primary mr-2"></i>
                            Số điện thoại *
                        </label>
                        <input
                            type="tel"
                            className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="0912 345 678"
                            required
                        />
                        {errors.phone && (
                            <div className="invalid-feedback d-block">{errors.phone}</div>
                        )}
                        {/* Thêm hint nếu phone rỗng */}
                        {!formData.phone && (
                            <div className="text-muted small mt-1">
                                <i className="fas fa-info-circle mr-1"></i>
                                Vui lòng nhập số điện thoại để nhận hàng
                            </div>
                        )}
                    </div>

                    <div className="col-md-6 mb-3">
                        <label className="form-label">
                            <i className="fas fa-city text-primary mr-2"></i>
                            Tỉnh/Thành phố *
                        </label>
                        <select
                            className={`form-control ${errors.city ? 'is-invalid' : ''}`}
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                        >
                            <option value="">Chọn tỉnh/thành phố</option>
                            {cities.map(city => (
                                <option key={city} value={city}>{city}</option>
                            ))}
                        </select>
                        {errors.city && (
                            <div className="invalid-feedback d-block">{errors.city}</div>
                        )}
                    </div>

                    <div className="col-md-6 mb-3">
                        <label className="form-label">
                            <i className="fas fa-map-marker-alt text-primary mr-2"></i>
                            Quận/Huyện
                        </label>
                        <select
                            className="form-control"
                            name="district"
                            value={formData.district}
                            onChange={handleChange}
                            disabled={!formData.city}
                        >
                            <option value="">Chọn quận/huyện</option>
                            {availableDistricts.map(district => (
                                <option key={district} value={district}>{district}</option>
                            ))}
                        </select>
                    </div>

                    <div className="col-md-6 mb-3">
                        <label className="form-label">
                            <i className="fas fa-map-pin text-primary mr-2"></i>
                            Phường/Xã
                        </label>
                        <input
                            type="text"
                            className="form-control"
                            name="ward"
                            value={formData.ward}
                            onChange={handleChange}
                            placeholder="Nhập phường/xã"
                            disabled={!formData.district}
                        />
                    </div>

                    <div className="col-12 mb-3">
                        <label className="form-label">
                            <i className="fas fa-home text-primary mr-2"></i>
                            Địa chỉ cụ thể *
                        </label>
                        <textarea
                            className={`form-control ${errors.address ? 'is-invalid' : ''}`}
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            rows="2"
                            placeholder="Số nhà, tên đường, tổ/khu phố"
                        />
                        {errors.address && (
                            <div className="invalid-feedback d-block">{errors.address}</div>
                        )}
                        {formData.address === '[object Object]' && (
                            <div className="text-danger small mt-1">
                                <i className="fas fa-exclamation-triangle mr-1"></i>
                                Địa chỉ hiện tại không hợp lệ. Vui lòng nhập lại địa chỉ cụ thể.
                            </div>
                        )}
                    </div>

                    <div className="col-12 mb-4">
                        <label className="form-label">
                            <i className="fas fa-sticky-note text-primary mr-2"></i>
                            Ghi chú đơn hàng (tùy chọn)
                        </label>
                        <textarea
                            className="form-control"
                            name="note"
                            value={formData.note}
                            onChange={handleChange}
                            rows="2"
                            placeholder="Ghi chú cho người bán về đơn hàng của bạn..."
                        />
                    </div>

                    <div className="col-12 mb-4">
                        <div className="card border-primary">
                            <div className="card-body">
                                <h5 className="card-title mb-3">
                                    <i className="fas fa-truck text-primary mr-2"></i>
                                    Phương thức giao hàng
                                </h5>
                                <div className="row">
                                    <div className="col-md-6">
                                        <div className="form-check mb-3">
                                            <input
                                                className="form-check-input"
                                                type="radio"
                                                name="shippingMethod"
                                                id="standard"
                                                value="standard"
                                                checked={formData.shippingMethod === 'standard'}
                                                onChange={handleChange}
                                            />
                                            <label className="form-check-label d-flex justify-content-between w-100" htmlFor="standard">
                                                <div>
                                                    <h6 className="mb-1">Giao hàng tiêu chuẩn</h6>
                                                    <small className="text-muted">3-5 ngày làm việc</small>
                                                </div>
                                                <span className="text-success font-weight-bold">MIỄN PHÍ</span>
                                            </label>
                                        </div>
                                    </div>
                                    <div className="col-md-6">
                                        <div className="form-check mb-3">
                                            <input
                                                className="form-check-input"
                                                type="radio"
                                                name="shippingMethod"
                                                id="express"
                                                value="express"
                                                checked={formData.shippingMethod === 'express'}
                                                onChange={handleChange}
                                            />
                                            <label className="form-check-label d-flex justify-content-between w-100" htmlFor="express">
                                                <div>
                                                    <h6 className="mb-1">Giao hàng nhanh</h6>
                                                    <small className="text-muted">1-2 ngày làm việc</small>
                                                </div>
                                                <span className="text-primary font-weight-bold">35,000₫</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-12">
                        <div className="d-flex justify-content-between">
                            <button
                                type="button"
                                className="btn btn-outline-primary btn-lg px-5"
                                onClick={() => window.history.back()}
                            >
                                <i className="fas fa-arrow-left mr-2"></i>
                                Quay lại giỏ hàng
                            </button>
                            <button
                                type="submit"
                                className="btn btn-primary btn-lg px-5"
                            >
                                Tiếp tục thanh toán
                                <i className="fas fa-arrow-right ml-2"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default CheckoutShipping;