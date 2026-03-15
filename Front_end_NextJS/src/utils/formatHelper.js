// src/utils/formatHelper.js
export const formatAddress = (shippingInfo) => {
    console.log('formatAddress input:', shippingInfo);
    
    const parts = [];
    
    // Xử lý address
    if (shippingInfo.address) {
        if (typeof shippingInfo.address === 'object') {
            const addr = shippingInfo.address;
            if (addr.street) parts.push(addr.street);
            if (addr.buildingName) parts.push(addr.buildingName);
            if (addr.city && typeof addr.city === 'string') {
                parts.push(addr.city);
            }
        } else {
            parts.push(shippingInfo.address);
        }
    }
    
    // Thêm các phần tử khác nếu có
    if (shippingInfo.ward && typeof shippingInfo.ward === 'string') {
        parts.push(shippingInfo.ward);
    }
    
    if (shippingInfo.district && typeof shippingInfo.district === 'string') {
        parts.push(shippingInfo.district);
    }
    
    // Xử lý city (city có thể ở ngoài object address)
    if (shippingInfo.city && typeof shippingInfo.city !== 'object') {
        // Kiểm tra xem city đã có trong parts chưa (từ object address)
        const cityInParts = parts.some(part => part === shippingInfo.city);
        if (!cityInParts) {
            parts.push(shippingInfo.city);
        }
    }
    
    console.log('formatAddress output:', parts);
    return parts.filter(part => part && part.trim() !== '').join(', ');
};

// Hàm format địa chỉ dạng ngắn gọn hơn
export const formatAddressShort = (shippingInfo) => {
    const mainAddress = shippingInfo.address;
    if (typeof mainAddress === 'object') {
        const addr = mainAddress;
        return `${addr.street || ''}, ${addr.city || ''}`;
    }
    return mainAddress || '';
};

// Hàm lấy giá trị address an toàn
export const getSafeAddress = (shippingInfo) => {
    if (typeof shippingInfo.address === 'object') {
        return shippingInfo.address.street || '';
    }
    return shippingInfo.address || '';
};

// Hàm lấy giá trị city an toàn
export const getSafeCity = (shippingInfo) => {
    if (typeof shippingInfo.address === 'object') {
        return shippingInfo.address.city || '';
    }
    return shippingInfo.city || '';
};