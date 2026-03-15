// apiService.js - Thêm hàm GET_USER_BY_EMAIL
import axiosInstance from "./axiosConfig";

// Thêm hàm debug chi tiết
function logRequestDetails(config) {
    console.log('📤 REQUEST DETAILS:');
    console.log('URL:', config.url);
    console.log('Method:', config.method);
    console.log('Headers:', config.headers);
    console.log('Data:', config.data);
    console.log('Full Config:', config);
}

// Cập nhật hàm callApi
function callApi(endpoint, method = "GET", body, params) {
    const token = localStorage.getItem("authToken");

    let url = endpoint;

    if (params && Object.keys(params).length > 0) {
        const queryString = new URLSearchParams(params).toString();
        url = `${endpoint}?${queryString}`;
    }

    const config = {
        method,
        url,
        headers: {
            "Content-Type": "application/json",
            "Authorization": token ? `Bearer ${token}` : undefined,
        },
        data: body ? JSON.stringify(body) : null,
        maxRedirects: 0,
        validateStatus: function (status) {
            return (status >= 200 && status < 300) || status === 302;
        }
    };

    // Log request details
    logRequestDetails(config);

    return axiosInstance(config)
        .then((response) => {
            console.log('📥 RESPONSE DETAILS:', {
                status: response.status,
                statusText: response.statusText,
                headers: response.headers,
                data: response.data
            });
            
            return response.data;
        })
        .catch((error) => {
            console.error('❌ API ERROR DETAILS:', {
                message: error.message,
                config: error.config,
                response: {
                    status: error.response?.status,
                    data: error.response?.data,
                    headers: error.response?.headers
                }
            });
            
            throw error;
        });
}

export function UPDATE_USER_PROFILE(userData) {
    console.log('🔄 UPDATE_USER_PROFILE - Input data:', {
        firstName: userData.firstName,
        lastName: userData.lastName,
        mobileNumber: userData.mobileNumber,
        email: userData.email, // Không nên gửi email
        address: userData.address,
        // Loại bỏ các trường không cần thiết
        userId: userData.userId,
        password: userData.password,
        roles: userData.roles,
        cartId: userData.cartId
    });
    
    // Chuẩn bị dữ liệu gửi lên server
    const payload = {
        firstName: userData.firstName,
        lastName: userData.lastName,
        mobileNumber: userData.mobileNumber,
        address: userData.address
        // KHÔNG gửi email, password, roles, cartId, userId
    };
    
    console.log('📤 UPDATE_USER_PROFILE - Payload to send:', payload);
    
    return callApi('/users/me', 'PUT', payload)
        .then(data => {
            console.log('✅ UPDATE_USER_PROFILE success:', data);
            
            // Cập nhật localStorage
            if (data.email) {
                const currentUser = {
                    ...JSON.parse(localStorage.getItem('userData') || '{}'),
                    ...data,
                    fullName: `${data.firstName} ${data.lastName}`.trim()
                };
                localStorage.setItem('userData', JSON.stringify(currentUser));
            }
            
            return data;
        })
        .catch(error => {
            console.error('❌ UPDATE_USER_PROFILE error details:', {
                status: error.response?.status,
                data: error.response?.data,
                message: error.response?.data?.message || error.message,
                validationErrors: error.response?.data?.errors
            });
            
            // Trả về thông tin lỗi chi tiết
            throw {
                message: error.response?.data?.message || 'Cập nhật thất bại',
                errors: error.response?.data?.errors,
                status: error.response?.status
            };
        });
}
// Admin update user
export function ADMIN_UPDATE_USER(userId, userData) {
    return callApi(`/admin/users/${userId}`, 'PUT', userData);
}

// Lấy thông tin user hiện tại
export function GET_CURRENT_USER_DETAILS() {
    return callApi('/users/me', 'GET')
        .then(data => {
            console.log('✅ GET_CURRENT_USER_DETAILS:', {
                email: data.email,
                cartId: data.cartId,
                hasAddress: !!data.address
            });

            // Format dữ liệu
            const formattedUser = {
                ...data,
                fullName: `${data.firstName || ''} ${data.lastName || ''}`.trim(),
                phone: data.phone || data.mobileNumber || '',
                address: data.address || {}
            };

            localStorage.setItem('userData', JSON.stringify(formattedUser));

            // Lưu cartId nếu có
            if (data.cartId) {
                localStorage.setItem('cartId', data.cartId);
            }

            return formattedUser;
        })
        .catch(error => {
            console.error('❌ GET_CURRENT_USER_DETAILS error:', error);
            throw error;
        });
}

// Thêm hàm đổi mật khẩu
export function CHANGE_PASSWORD(passwordData) {
    return callApi('/users/change-password', 'POST', passwordData);
}

// Thêm hàm này để fetch user by email
export function GET_USER_BY_EMAIL(email) {
    return callApi(`/public/users/email/${email}`, "GET");
}

// Thêm hàm này để fetch current user
export function GET_CURRENT_USER() {
    return callApi('/users/me', 'GET');
}

export function GET_ALL(endpoint, params) {
    return callApi(endpoint, "GET", null, params);
}

export function GET_ID(endpoint, id) {
    return callApi(endpoint + "/" + id, "GET");
}

export function POST_ADD(endpoint, data) {
    return callApi(endpoint, "POST", data);
}

export function PUT_EDIT(endpoint, data) {
    return callApi(endpoint, "PUT", data);
}

export function DELETE_ID(endpoint) {
    return callApi(endpoint, "DELETE");
}

export function GET_ALL_WITH_ERROR_HANDLING(endpoint, params, defaultOnError = { content: [] }) {
    return GET_ALL(endpoint, params)
        .catch(error => {
            if (error.response?.status === 404) {
                console.log(`No data found for ${endpoint}, returning empty array`);
                return defaultOnError;
            }
            throw error;
        });
}

export function LOGIN(body) {
    const API_URL_LOGIN = "http://localhost:8080/api/login";
    return axiosInstance.post(API_URL_LOGIN, body, {
        headers: {
            accept: "*/*",
            "Content-Type": "application/json",
        },
    })
        .then((response) => response)
        .catch((error) => {
            console.log(error);
            throw error;
        });
}

export function ADD_OR_UPDATE_CART(cartId, productId, quantity) {
    console.log(`🔄 ADD_OR_UPDATE_CART: cartId=${cartId}, productId=${productId}, quantity=${quantity}`);

    // Sử dụng endpoint mới hỗ trợ cả thêm mới và cập nhật
    return callApi(`/public/carts/${cartId}/products/${productId}/add/${quantity}`, 'POST')
        .then(data => {
            console.log('✅ ADD_OR_UPDATE_CART success:', {
                success: true,
                cartId: data.cartId,
                totalPrice: data.totalPrice,
                totalItems: data.products?.length || 0
            });
            return data;
        })
        .catch(error => {
            console.error('❌ ADD_OR_UPDATE_CART error:', {
                status: error.response?.status,
                data: error.response?.data,
                message: error.message
            });
            throw error;
        });
}

export function ADD_TO_CART(cartId, productId, quantity) {
    console.log(`🛒 ADD_TO_CART: cartId=${cartId}, productId=${productId}, quantity=${quantity}`);

    // Endpoint chỉ thêm mới (nếu đã có sẽ báo lỗi)
    return callApi(`/public/carts/${cartId}/products/${productId}/quantity/${quantity}`, 'POST')
        .then(data => {
            console.log('✅ ADD_TO_CART success:', data);
            return data;
        })
        .catch(error => {
            console.error('❌ ADD_TO_CART error:', error);
            throw error;
        });
}

export function UPDATE_CART_ITEM(cartId, productId, quantity) {
    console.log(`🔄 UPDATE_CART_ITEM: cartId=${cartId}, productId=${productId}, quantity=${quantity}`);

    return callApi(`/public/carts/${cartId}/products/${productId}/quantity/${quantity}`, 'PUT')
        .then(data => {
            console.log('✅ UPDATE_CART_ITEM success:', data);
            return data;
        })
        .catch(error => {
            console.error('❌ UPDATE_CART_ITEM error:', error);
            throw error;
        });
}

export function GET_CART(email, cartId) {
    console.log(`🔍 GET_CART called: email=${email}, cartId=${cartId}`);
    return callApi(`/public/users/${email}/carts/${cartId}`, 'GET')
        .then(data => {
            console.log('📦 GET_CART response:', {
                success: true,
                cartId: data.cartId,
                totalPrice: data.totalPrice,
                hasCartItems: !!data.cartItems && data.cartItems.length > 0,
                hasProducts: !!data.products && data.products.length > 0,
                cartItemsCount: data.cartItems?.length || 0,
                productsCount: data.products?.length || 0,
                // Log 2 sản phẩm đầu tiên để kiểm tra
                firstProducts: data.products?.slice(0, 2)
            });
            return data;
        })
        .catch(error => {
            console.error('❌ GET_CART error:', {
                status: error.response?.status,
                message: error.response?.data?.message || error.message,
                url: error.config?.url
            });
            throw error;
        });
}

// export function UPDATE_CART_ITEM(cartId, productId, quantity) {
//     console.log(`🔄 UPDATE_CART_ITEM: cartId=${cartId}, productId=${productId}, quantity=${quantity}`);
//     return callApi(`/public/carts/${cartId}/products/${productId}/quantity/${quantity}`, 'PUT')
//         .then(data => {
//             console.log('✅ UPDATE_CART_ITEM success:', data);
//             return data;
//         })
//         .catch(error => {
//             console.error('❌ UPDATE_CART_ITEM error:', {
//                 status: error.response?.status,
//                 data: error.response?.data,
//                 message: error.message
//             });
//             throw error;
//         });
// }

export function REMOVE_FROM_CART(cartId, productId) {
    return callApi(`/public/carts/${cartId}/products/${productId}`, 'DELETE');
}

export async function GET_USER_CART() {
    const userEmail = localStorage.getItem('userEmail');
    const cartId = localStorage.getItem('cartId');

    if (userEmail && cartId) {
        try {
            return await GET_CART(userEmail, cartId);
        } catch (error) {
            console.error('Error fetching cart:', error);
            return null;
        }
    }
    return null;
}

// Cập nhật hàm PLACE_ORDER để gửi dữ liệu đầy đủ
export function PLACE_ORDER(email, cartId, paymentMethod, orderData = null) {
    console.log(`🛒 PLACE_ORDER: email=${email}, cartId=${cartId}, paymentMethod=${paymentMethod}`);

    let endpoint = `/public/users/${email}/carts/${cartId}/payments/${paymentMethod}/order`;

    // Nếu paymentMethod là 'vnpay', orderData phải bao gồm orderStatus = 'PENDING'
    if (paymentMethod === 'vnpay') {
        const vnpayOrderData = orderData || {};
        vnpayOrderData.orderStatus = 'PENDING'; // Đánh dấu là chờ thanh toán
        vnpayOrderData.paymentMethod = 'vnpay';

        return callApi(endpoint, 'POST', vnpayOrderData)
            .then(response => {
                console.log('✅ Order created for VNPay:', response);
                return response;
            })
            .catch(error => {
                console.error('❌ VNPay order creation error:', error);
                throw error;
            });
    }

    // Các phương thức thanh toán khác (COD, etc.)
    if (orderData) {
        return callApi(endpoint, 'POST', orderData)
            .then(response => {
                console.log('✅ PLACE_ORDER success:', response);
                return response;
            })
            .catch(error => {
                console.error('❌ PLACE_ORDER error:', error);
                throw error;
            });
    } else {
        // Fallback: gọi POST không có body
        return callApi(endpoint, 'POST')
            .then(response => {
                console.log('✅ PLACE_ORDER success:', response);
                return response;
            })
            .catch(error => {
                console.error('❌ PLACE_ORDER error:', error);
                throw error;
            });
    }
}

// Thêm hàm để check đơn hàng
export function GET_ORDER_STATUS(email, orderId) {
    return callApi(`/public/users/${email}/orders/${orderId}`, 'GET');
}

// Thêm hàm để lấy tất cả đơn hàng
export function GET_USER_ORDERS(email, page = 0, size = 10) {
    return callApi(`/public/users/${email}/orders?page=${page}&size=${size}`, 'GET');
}

export function GET_ORDER_DETAIL(email, orderId) {
    return callApi(`/public/users/${email}/orders/${orderId}`, 'GET');
}

export function GET_USER_WITH_CART(email) {
    return callApi(`/public/users/email/${email}`, "GET")
        .then(userData => {
            // Lưu cartId nếu có
            if (userData.cartId) {
                localStorage.setItem('cartId', userData.cartId);
                console.log('CartId from GET_USER_WITH_CART:', userData.cartId);
            } else if (userData.cart?.cartId) {
                localStorage.setItem('cartId', userData.cart.cartId);
                console.log('CartId from nested cart:', userData.cart.cartId);
            }
            return userData;
        });
}
export function SEARCH_PRODUCTS(keyword, pageNumber = 0, pageSize = 20) {
    console.log(`🔍 SEARCH_PRODUCTS: keyword=${keyword}, page=${pageNumber}, size=${pageSize}`);

    return callApi(`/public/products/keyword/${keyword}`, "GET", null, {
        pageNumber: pageNumber,
        pageSize: pageSize,
        sortBy: 'productId',
        sortOrder: 'desc'
    })
        .then(response => {
            console.log('✅ Search results:', {
                keyword: keyword,
                totalResults: response.totalElements || 0,
                productsFound: response.content?.length || 0
            });
            return response;
        })
        .catch(error => {
            console.error('❌ Search error:', {
                keyword: keyword,
                error: error.response?.data || error.message
            });
            // Return empty response structure if no results
            return {
                content: [],
                totalElements: 0,
                totalPages: 0,
                lastPage: true
            };
        });
}

// Tìm kiếm nâng cao với nhiều tham số
export function ADVANCED_SEARCH(params) {
    const searchParams = {
        keyword: params.keyword || '',
        categoryId: params.categoryId || 0,
        pageNumber: params.pageNumber || 0,
        pageSize: params.pageSize || 20,
        sortBy: params.sortBy || 'productId',
        sortOrder: params.sortOrder || 'desc',
        minPrice: params.minPrice || 0,
        maxPrice: params.maxPrice || 1000000000
    };

    console.log('🔍 ADVANCED_SEARCH params:', searchParams);

    return callApi(`/public/products/keyword/${searchParams.keyword}`, "GET", null, {
        categoryId: searchParams.categoryId,
        pageNumber: searchParams.pageNumber,
        pageSize: searchParams.pageSize,
        sortBy: searchParams.sortBy,
        sortOrder: searchParams.sortOrder
    });
}

// Lấy sản phẩm theo danh mục
export function GET_PRODUCTS_BY_CATEGORY(categoryId, pageNumber = 0, pageSize = 20) {
    return callApi(`/public/categories/${categoryId}/products`, "GET", null, {
        pageNumber: pageNumber,
        pageSize: pageSize,
        sortBy: 'productId',
        sortOrder: 'desc'
    });
}

// Tìm kiếm sản phẩm khuyến mãi
export function SEARCH_DISCOUNTED_PRODUCTS(pageNumber = 0, pageSize = 10) {
    // Since we don't have a direct API, we'll load all and filter client-side
    return GET_ALL_WITH_ERROR_HANDLING('/public/products', {
        pageNumber: pageNumber,
        pageSize: pageSize
    })
        .then(response => {
            if (response.content && Array.isArray(response.content)) {
                // Filter products with discount
                const discountedProducts = response.content.filter(product =>
                    product.discount > 0 || product.specialPrice > 0
                );

                return {
                    ...response,
                    content: discountedProducts,
                    totalElements: discountedProducts.length
                };
            }
            return response;
        });
}

// Tìm kiếm sản phẩm mới nhất
export function SEARCH_NEWEST_PRODUCTS(pageNumber = 0, pageSize = 10) {
    return GET_ALL_WITH_ERROR_HANDLING('/public/products', {
        pageNumber: pageNumber,
        pageSize: pageSize,
        sortBy: 'productId',
        sortOrder: 'desc'
    });
}

// Tìm kiếm sản phẩm theo khoảng giá
export function SEARCH_BY_PRICE_RANGE(minPrice, maxPrice, pageNumber = 0, pageSize = 20) {
    return GET_ALL_WITH_ERROR_HANDLING('/public/products', {
        pageNumber: pageNumber,
        pageSize: pageSize,
        sortBy: 'productId',
        sortOrder: 'desc'
    })
        .then(response => {
            if (response.content && Array.isArray(response.content)) {
                const filteredProducts = response.content.filter(product => {
                    const price = product.specialPrice > 0 ? product.specialPrice : product.price;
                    return price >= minPrice && price <= maxPrice;
                });

                return {
                    ...response,
                    content: filteredProducts,
                    totalElements: filteredProducts.length
                };
            }
            return response;
        });
}

// Tìm kiếm đa ngôn ngữ (hỗ trợ tiếng Việt có dấu/không dấu)
export function SMART_SEARCH(keyword, options = {}) {
    const searchOptions = {
        fuzzySearch: true,
        includeDescription: true,
        includeCategory: true,
        pageNumber: 0,
        pageSize: 10,
        ...options
    };

    console.log(`🧠 SMART_SEARCH: "${keyword}"`, searchOptions);

    return SEARCH_PRODUCTS(keyword, searchOptions.pageNumber, searchOptions.pageSize)
        .then(response => {
            // If no results with exact search, try fuzzy search
            if (response.content.length === 0 && searchOptions.fuzzySearch) {
                const fuzzyKeywords = generateFuzzyKeywords(keyword);
                console.log('🔄 Trying fuzzy keywords:', fuzzyKeywords);

                // Try each fuzzy keyword
                return tryMultipleSearches(fuzzyKeywords, searchOptions);
            }
            return response;
        });
}

// Hàm hỗ trợ tìm kiếm mờ
function generateFuzzyKeywords(keyword) {
    const keywords = [keyword.toLowerCase()];

    // Remove diacritics for Vietnamese
    const withoutDiacritics = keyword
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

    if (withoutDiacritics !== keyword.toLowerCase()) {
        keywords.push(withoutDiacritics);
    }

    // Split into words and search partial matches
    const words = keyword.split(' ').filter(w => w.length > 2);
    keywords.push(...words);

    // Add common variations
    if (keyword.includes('điện thoại')) {
        keywords.push('smartphone', 'phone', 'mobile');
    }
    if (keyword.includes('laptop')) {
        keywords.push('máy tính', 'notebook', 'computer');
    }
    if (keyword.includes('tivi')) {
        keywords.push('tv', 'television', 'màn hình');
    }

    return [...new Set(keywords)]; // Remove duplicates
}

// Hàm thử nhiều từ khóa
async function tryMultipleSearches(keywords, options) {
    for (const kw of keywords) {
        try {
            const response = await SEARCH_PRODUCTS(kw, options.pageNumber, options.pageSize);
            if (response.content && response.content.length > 0) {
                console.log(`✅ Found ${response.content.length} results with keyword: "${kw}"`);
                return {
                    ...response,
                    searchKeyword: kw,
                    originalKeyword: keywords[0]
                };
            }
        } catch (error) {
            continue;
        }
    }

    // No results found
    return {
        content: [],
        totalElements: 0,
        totalPages: 0,
        lastPage: true,
        searchKeyword: keywords[0],
        originalKeyword: keywords[0]
    };
}

// export function CREATE_VNPAY_PAYMENT(paymentData) {
//     return callApi('/payments/vnpay/create', 'POST', paymentData);
// }

export function CHECK_PAYMENT_STATUS(orderId) {
    console.log(`🔍 CHECK_PAYMENT_STATUS: orderId=${orderId}`);
    return callApi(`/payments/status/${orderId}`, 'GET')
        .then(response => {
            console.log('✅ CHECK_PAYMENT_STATUS success:', {
                success: response.success,
                orderId: orderId,
                status: response.data?.status,
                message: response.message
            });
            return response;
        })
        .catch(error => {
            console.error('❌ CHECK_PAYMENT_STATUS error:', {
                orderId: orderId,
                status: error.response?.status,
                message: error.response?.data?.message || error.message
            });
            throw error;
        });
}

// Thêm hàm kiểm tra trạng thái VNPay cụ thể
export function CHECK_VNPAY_STATUS(orderId) {
    console.log(`🔍 CHECK_VNPAY_STATUS: orderId=${orderId}`);
    return callApi(`/payments/status/${orderId}`, 'GET')
        .then(response => {
            console.log('✅ CHECK_VNPAY_STATUS success:', response);
            return response;
        })
        .catch(error => {
            console.error('❌ CHECK_VNPAY_STATUS error:', error);
            throw error;
        });
}


export function GET_PAYMENT_BY_ORDER_ID(orderId) {
    return callApi(`/payments/by-order/${orderId}`, 'GET');
}

export function DELETE_PENDING_PAYMENT(orderId) {
    return callApi(`/payments/pending/${orderId}`, 'DELETE');
}

export function CHECK_EXISTING_VNPAY_PAYMENT(requestData) {
    return callApi('/payments/vnpay/check-existing', 'POST', requestData);
}

export function CREATE_ORDER_FOR_VNPAY(orderData) {
    return callApi('/orders/vnpay/create-order', 'POST', orderData);
}

// apiService.js - Thêm retry logic
async function callApiWithRetry(endpoint, method = "GET", body, params, retryCount = 3) {
    let lastError;

    for (let i = 0; i < retryCount; i++) {
        try {
            const result = await callApi(endpoint, method, body, params);
            return result;
        } catch (error) {
            lastError = error;

            // Kiểm tra nếu lỗi cần retry
            if (shouldRetry(error)) {
                console.log(`Retry ${i + 1}/${retryCount} for ${endpoint}`);

                // Delay trước khi retry
                await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
                continue;
            }

            // Không retry cho lỗi này
            throw error;
        }
    }

    throw lastError;
}

function shouldRetry(error) {
    // Retry cho các lỗi liên quan đến database/transient
    const errorMessage = error.message || '';
    const status = error.response?.status;

    return (
        status === 500 ||
        status === 502 ||
        status === 503 ||
        status === 504 ||
        errorMessage.includes('TransientObjectException') ||
        errorMessage.includes('could not execute statement') ||
        errorMessage.includes('database connection')
    );
}

// Export hàm mới
export function CALL_API_WITH_RETRY(endpoint, method = "GET", body, params) {
    return callApiWithRetry(endpoint, method, body, params);
}

// Sửa CREATE_VNPAY_PAYMENT để dùng retry
export function CREATE_VNPAY_PAYMENT(paymentData) {
    return callApiWithRetry('/payments/vnpay/create', 'POST', paymentData);
}