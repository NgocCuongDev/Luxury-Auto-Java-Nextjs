// Register.jsx - Complete with province-district hierarchy
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { POST_ADD } from "../../_service/apiService";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Register = () => {
    const navigate = useNavigate();

    // Dữ liệu phân cấp tỉnh/thành phố - quận/huyện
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

    const PROVINCES = Object.keys(PROVINCE_DISTRICT_DATA);

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        mobileNumber: '',
        email: '',
        password: '',
        confirmPassword: '',
        address: {
            street: '',
            buildingName: '',
            city: '',
            state: '',
            country: 'Việt Nam',
            pincode: ''
        }
    });

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [districts, setDistricts] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    // Cập nhật danh sách quận/huyện khi tỉnh/thành thay đổi
    useEffect(() => {
        if (formData.address.state && PROVINCE_DISTRICT_DATA[formData.address.state]) {
            const newDistricts = PROVINCE_DISTRICT_DATA[formData.address.state];
            setDistricts(newDistricts);
            
            // Reset quận/huyện nếu không tồn tại trong danh sách mới
            if (formData.address.city && !newDistricts.includes(formData.address.city)) {
                setFormData(prev => ({
                    ...prev,
                    address: {
                        ...prev.address,
                        city: ''
                    }
                }));
            }
        } else {
            setDistricts([]);
            if (formData.address.city) {
                setFormData(prev => ({
                    ...prev,
                    address: {
                        ...prev.address,
                        city: ''
                    }
                }));
            }
        }
    }, [formData.address.state]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        if (name.includes('address.')) {
            const addressField = name.split('.')[1];
            
            // Xử lý đặc biệt cho trường state
            if (addressField === 'state') {
                setFormData(prevState => ({
                    ...prevState,
                    address: {
                        ...prevState.address,
                        state: value,
                        city: '' // Reset quận/huyện khi đổi tỉnh/thành
                    }
                }));
            } else {
                setFormData(prevState => ({
                    ...prevState,
                    address: {
                        ...prevState.address,
                        [addressField]: value
                    }
                }));
            }
        } else {
            setFormData(prevState => ({
                ...prevState,
                [name]: value
            }));
        }
        
        // Xóa lỗi khi người dùng bắt đầu nhập
        if (errors[name] || errors[`address.${name.split('.')[1]}`]) {
            const errorKey = name.includes('address.') ? `address.${name.split('.')[1]}` : name;
            setErrors(prev => ({ ...prev, [errorKey]: '' }));
        }
    };

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
    };

    const validateForm = () => {
        const newErrors = {};

        // First name validation
        if (!formData.firstName.trim()) {
            newErrors.firstName = 'Họ không được để trống';
        } else if (formData.firstName.length < 2) {
            newErrors.firstName = 'Họ phải có ít nhất 2 ký tự';
        } else if (formData.firstName.length > 50) {
            newErrors.firstName = 'Họ không được quá 50 ký tự';
        }

        // Last name validation
        if (!formData.lastName.trim()) {
            newErrors.lastName = 'Tên không được để trống';
        } else if (formData.lastName.length < 2) {
            newErrors.lastName = 'Tên phải có ít nhất 2 ký tự';
        } else if (formData.lastName.length > 50) {
            newErrors.lastName = 'Tên không được quá 50 ký tự';
        }

        // Email validation
        if (!formData.email.trim()) {
            newErrors.email = 'Email không được để trống';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email không hợp lệ';
        }

        // Mobile number validation
        if (!formData.mobileNumber.trim()) {
            newErrors.mobileNumber = 'Số điện thoại không được để trống';
        } else if (!/^\d{10,15}$/.test(formData.mobileNumber)) {
            newErrors.mobileNumber = 'Số điện thoại phải từ 10-15 chữ số';
        }

        // Password validation
        if (!formData.password) {
            newErrors.password = 'Mật khẩu không được để trống';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự';
        }

        // Confirm password
        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
        }

        // Address validation
        if (!formData.address.street.trim()) {
            newErrors['address.street'] = 'Đường không được để trống';
        } else if (formData.address.street.length < 2) {
            newErrors['address.street'] = 'Đường phải có ít nhất 2 ký tự';
        } else if (formData.address.street.length > 100) {
            newErrors['address.street'] = 'Đường không được quá 100 ký tự';
        }

        if (!formData.address.buildingName.trim()) {
            newErrors['address.buildingName'] = 'Tên tòa nhà không được để trống';
        } else if (formData.address.buildingName.length < 2) {
            newErrors['address.buildingName'] = 'Tên tòa nhà phải có ít nhất 2 ký tự';
        } else if (formData.address.buildingName.length > 100) {
            newErrors['address.buildingName'] = 'Tên tòa nhà không được quá 100 ký tự';
        }

        if (!formData.address.city.trim()) {
            newErrors['address.city'] = 'Quận/Huyện không được để trống';
        }

        if (!formData.address.state.trim()) {
            newErrors['address.state'] = 'Tỉnh/Thành phố không được để trống';
        }

        if (!formData.address.country.trim()) {
            newErrors['address.country'] = 'Quốc gia không được để trống';
        } else if (formData.address.country.length < 2) {
            newErrors['address.country'] = 'Quốc gia phải có ít nhất 2 ký tự';
        } else if (formData.address.country.length > 50) {
            newErrors['address.country'] = 'Quốc gia không được quá 50 ký tự';
        }

        if (!formData.address.pincode.trim()) {
            newErrors['address.pincode'] = 'Mã bưu điện không được để trống';
        } else if (formData.address.pincode.length < 3) {
            newErrors['address.pincode'] = 'Mã bưu điện phải có ít nhất 3 ký tự';
        } else if (formData.address.pincode.length > 20) {
            newErrors['address.pincode'] = 'Mã bưu điện không được quá 20 ký tự';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error('Vui lòng kiểm tra lại thông tin đăng ký');
            return;
        }

        setLoading(true);

        try {
            // Chuẩn bị dữ liệu
            const userData = {
                firstName: formData.firstName,
                lastName: formData.lastName,
                mobileNumber: formData.mobileNumber,
                email: formData.email,
                password: formData.password,
                address: {
                    street: formData.address.street,
                    buildingName: formData.address.buildingName,
                    city: formData.address.city,
                    state: formData.address.state,
                    country: formData.address.country,
                    pincode: formData.address.pincode
                }
            };

            console.log("Sending registration data:", userData);

            // Gọi API đăng ký
            const response = await POST_ADD('/register', userData);

            console.log("Registration successful:", response);

            // Lưu token và chuyển hướng
            if (response['jwt-token']) {
                localStorage.setItem('authToken', response['jwt-token']);
                localStorage.setItem('userEmail', formData.email);

                toast.success('Đăng ký thành công! Đang chuyển hướng...');

                setTimeout(() => {
                    navigate('/login');
                }, 2000);
            }

        } catch (error) {
            console.error('Registration error:', error);

            // Xử lý lỗi từ backend
            if (error.response?.status === 400) {
                const errorData = error.response.data;

                // Xử lý validation errors từ Spring
                if (errorData.errors) {
                    const backendErrors = {};
                    errorData.errors.forEach(err => {
                        // Map field names từ Java sang React
                        const fieldMap = {
                            'firstName': 'firstName',
                            'lastName': 'lastName',
                            'mobileNumber': 'mobileNumber',
                            'email': 'email',
                            'password': 'password',
                            'address.street': 'address.street',
                            'address.buildingName': 'address.buildingName',
                            'address.city': 'address.city',
                            'address.state': 'address.state',
                            'address.country': 'address.country',
                            'address.pincode': 'address.pincode'
                        };

                        if (fieldMap[err.field]) {
                            backendErrors[fieldMap[err.field]] = err.defaultMessage;
                        }
                    });

                    setErrors(backendErrors);
                    toast.error('Vui lòng kiểm tra lại thông tin');
                } else if (errorData.message) {
                    toast.error(errorData.message);
                }
            } else if (error.response?.status === 409) {
                toast.error('Email đã tồn tại trong hệ thống');
            } else {
                toast.error('Đăng ký thất bại. Vui lòng thử lại');
            }
        } finally {
            setLoading(false);
        }
    };

    // Lọc tỉnh/thành theo từ khóa tìm kiếm
    const filteredProvinces = searchTerm 
        ? PROVINCES.filter(province => 
            province.toLowerCase().includes(searchTerm.toLowerCase()))
        : PROVINCES;

    return (
        <section className="section-content padding-y">
            <ToastContainer position="top-right" autoClose={3000} />

            <div className="card mx-auto" style={{ maxWidth: "600px", marginTop: "40px" }}>
                <article className="card-body">
                    <header className="mb-4">
                        <h4 className="card-title">Đăng ký tài khoản</h4>
                    </header>

                    <form onSubmit={handleSubmit}>
                        {/* Tên và Họ */}
                        <div className="row mb-3">
                            <div className="col-md-6">
                                <div className="form-group">
                                    <label>Họ *</label>
                                    <input
                                        type="text"
                                        className={`form-control ${errors.firstName ? 'is-invalid' : ''}`}
                                        placeholder="Nhập họ của bạn"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                    />
                                    {errors.firstName && (
                                        <div className="invalid-feedback">{errors.firstName}</div>
                                    )}
                                    <small className="form-text text-muted">Có thể nhập tiếng Việt</small>
                                </div>
                            </div>

                            <div className="col-md-6">
                                <div className="form-group">
                                    <label>Tên *</label>
                                    <input
                                        type="text"
                                        className={`form-control ${errors.lastName ? 'is-invalid' : ''}`}
                                        placeholder="Nhập tên của bạn"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                    />
                                    {errors.lastName && (
                                        <div className="invalid-feedback">{errors.lastName}</div>
                                    )}
                                    <small className="form-text text-muted">Có thể nhập tiếng Việt</small>
                                </div>
                            </div>
                        </div>

                        {/* Email và Số điện thoại */}
                        <div className="row mb-3">
                            <div className="col-md-6">
                                <div className="form-group">
                                    <label>Email *</label>
                                    <input
                                        type="email"
                                        className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                        placeholder="example@email.com"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                    />
                                    {errors.email && (
                                        <div className="invalid-feedback">{errors.email}</div>
                                    )}
                                </div>
                            </div>

                            <div className="col-md-6">
                                <div className="form-group">
                                    <label>Số điện thoại *</label>
                                    <input
                                        type="tel"
                                        className={`form-control ${errors.mobileNumber ? 'is-invalid' : ''}`}
                                        placeholder="0123456789"
                                        name="mobileNumber"
                                        value={formData.mobileNumber}
                                        onChange={handleChange}
                                    />
                                    {errors.mobileNumber && (
                                        <div className="invalid-feedback">{errors.mobileNumber}</div>
                                    )}
                                    <small className="form-text text-muted">10-15 chữ số</small>
                                </div>
                            </div>
                        </div>

                        {/* Thông tin địa chỉ */}
                        <div className="card mb-3">
                            <div className="card-header bg-light">
                                <h6 className="mb-0">Thông tin địa chỉ</h6>
                            </div>
                            <div className="card-body">
                                {/* Đường và Tòa nhà */}
                                <div className="row mb-3">
                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label>Đường/Số nhà *</label>
                                            <input
                                                type="text"
                                                className={`form-control ${errors['address.street'] ? 'is-invalid' : ''}`}
                                                placeholder="Ví dụ: 123 Nguyễn Văn Linh"
                                                name="address.street"
                                                value={formData.address.street}
                                                onChange={handleChange}
                                            />
                                            {errors['address.street'] && (
                                                <div className="invalid-feedback">{errors['address.street']}</div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label>Tòa nhà/Căn hộ *</label>
                                            <input
                                                type="text"
                                                className={`form-control ${errors['address.buildingName'] ? 'is-invalid' : ''}`}
                                                placeholder="Ví dụ: Chung cư A, Block B"
                                                name="address.buildingName"
                                                value={formData.address.buildingName}
                                                onChange={handleChange}
                                            />
                                            {errors['address.buildingName'] && (
                                                <div className="invalid-feedback">{errors['address.buildingName']}</div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Quận/Huyện và Tỉnh/Thành phố */}
                                <div className="row mb-3">
                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label>Quận/Huyện *</label>
                                            <select
                                                className={`form-control ${errors['address.city'] ? 'is-invalid' : ''}`}
                                                name="address.city"
                                                value={formData.address.city}
                                                onChange={handleChange}
                                                disabled={!formData.address.state}
                                            >
                                                <option value="">
                                                    {formData.address.state 
                                                        ? 'Chọn quận/huyện...' 
                                                        : 'Vui lòng chọn tỉnh/thành trước'}
                                                </option>
                                                {districts.map((district, index) => (
                                                    <option key={index} value={district}>
                                                        {district}
                                                    </option>
                                                ))}
                                            </select>
                                            {errors['address.city'] && (
                                                <div className="invalid-feedback">{errors['address.city']}</div>
                                            )}
                                            {!formData.address.state && (
                                                <small className="form-text text-muted">
                                                    Vui lòng chọn tỉnh/thành trước
                                                </small>
                                            )}
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label>Tỉnh/Thành phố *</label>
                                            
                                            {/* Nút chọn nhanh thành phố lớn */}
                                            <div className="mb-2">
                                                <small className="text-muted me-2">Chọn nhanh:</small>
                                                <div className="btn-group btn-group-sm" role="group">
                                                    {["Hà Nội", "TP. Hồ Chí Minh", "Đà Nẵng", "Hải Phòng", "Cần Thơ"].map(city => (
                                                        <button
                                                            key={city}
                                                            type="button"
                                                            className={`btn ${formData.address.state === city ? 'btn-primary' : 'btn-outline-primary'}`}
                                                            onClick={() => {
                                                                setFormData(prev => ({
                                                                    ...prev,
                                                                    address: {
                                                                        ...prev.address,
                                                                        state: city,
                                                                        city: ''
                                                                    }
                                                                }));
                                                            }}
                                                        >
                                                            {city}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                            
                                            {/* Tìm kiếm tỉnh/thành */}
                                            <input
                                                type="text"
                                                className="form-control mb-2"
                                                placeholder="Tìm tỉnh/thành..."
                                                value={searchTerm}
                                                onChange={handleSearchChange}
                                            />
                                            
                                            <select
                                                className={`form-control ${errors['address.state'] ? 'is-invalid' : ''}`}
                                                name="address.state"
                                                value={formData.address.state}
                                                onChange={handleChange}
                                            >
                                                <option value="">Chọn tỉnh/thành phố...</option>
                                                {filteredProvinces.map((province, index) => (
                                                    <option key={index} value={province}>
                                                        {province}
                                                    </option>
                                                ))}
                                            </select>
                                            {errors['address.state'] && (
                                                <div className="invalid-feedback">{errors['address.state']}</div>
                                            )}
                                            <small className="form-text text-muted">
                                                {searchTerm 
                                                    ? `Tìm thấy ${filteredProvinces.length} kết quả` 
                                                    : `${PROVINCES.length} tỉnh/thành phố`}
                                            </small>
                                        </div>
                                    </div>
                                </div>

                                {/* Quốc gia và Mã bưu điện */}
                                <div className="row">
                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label>Quốc gia *</label>
                                            <select
                                                className={`form-control ${errors['address.country'] ? 'is-invalid' : ''}`}
                                                name="address.country"
                                                value={formData.address.country}
                                                onChange={handleChange}
                                            >
                                                <option value="">Chọn quốc gia...</option>
                                                <option value="Việt Nam">Việt Nam</option>
                                                <option value="United States">Hoa Kỳ</option>
                                                <option value="India">Ấn Độ</option>
                                                <option value="Russia">Nga</option>
                                                <option value="Japan">Nhật Bản</option>
                                                <option value="Korea">Hàn Quốc</option>
                                                <option value="China">Trung Quốc</option>
                                                <option value="Thailand">Thái Lan</option>
                                                <option value="Singapore">Singapore</option>
                                                <option value="Malaysia">Malaysia</option>
                                            </select>
                                            {errors['address.country'] && (
                                                <div className="invalid-feedback">{errors['address.country']}</div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label>Mã bưu điện *</label>
                                            <input
                                                type="text"
                                                className={`form-control ${errors['address.pincode'] ? 'is-invalid' : ''}`}
                                                placeholder="Ví dụ: 700000"
                                                name="address.pincode"
                                                value={formData.address.pincode}
                                                onChange={handleChange}
                                            />
                                            {errors['address.pincode'] && (
                                                <div className="invalid-feedback">{errors['address.pincode']}</div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Mật khẩu */}
                        <div className="row mb-4">
                            <div className="col-md-6">
                                <div className="form-group">
                                    <label>Mật khẩu *</label>
                                    <input
                                        className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                                        type="password"
                                        placeholder="Ít nhất 6 ký tự"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                    />
                                    {errors.password && (
                                        <div className="invalid-feedback">{errors.password}</div>
                                    )}
                                </div>
                            </div>

                            <div className="col-md-6">
                                <div className="form-group">
                                    <label>Xác nhận mật khẩu *</label>
                                    <input
                                        className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                                        type="password"
                                        placeholder="Nhập lại mật khẩu"
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                    />
                                    {errors.confirmPassword && (
                                        <div className="invalid-feedback">{errors.confirmPassword}</div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Điều khoản */}
                        <div className="form-group mb-4">
                            <div className="form-check">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id="agreeTerms"
                                    required
                                />
                                <label className="form-check-label" htmlFor="agreeTerms">
                                    Tôi đồng ý với <a href="#">Điều khoản và Điều kiện</a>
                                </label>
                            </div>
                        </div>

                        {/* Nút đăng ký */}
                        <div className="form-group">
                            <button
                                type="submit"
                                className="btn btn-primary btn-block w-100 py-2"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Đang xử lý...
                                    </>
                                ) : (
                                    'Đăng ký tài khoản'
                                )}
                            </button>
                        </div>
                    </form>
                </article>

                <div className="card-footer text-center">
                    <p className="mb-0">
                        Đã có tài khoản? <a href="/login" className="text-primary">Đăng nhập</a>
                    </p>
                </div>
            </div>
        </section>
    );
};

export default Register;