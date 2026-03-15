// src/page/chatAI/ChatAIView.jsx - HOÀN CHỈNH
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../css/ChatAIView.css';
import {
  GET_ALL_WITH_ERROR_HANDLING,
  GET_USER_ORDERS,
  SEARCH_PRODUCTS,
  SMART_SEARCH,
  SEARCH_DISCOUNTED_PRODUCTS,
  SEARCH_BY_PRICE_RANGE,
  GET_PRODUCTS_BY_CATEGORY
} from '../../_service/apiService';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const ChatAIView = ({ isOpen }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "👋 Chào bạn! Tôi là AI Shopping Assistant. Tôi có thể giúp bạn:\n\n🔍 **Tìm kiếm sản phẩm** - Theo tên, danh mục, giá cả\n🛒 **Quản lý giỏ hàng** - Xem, thêm, xóa sản phẩm\n📦 **Theo dõi đơn hàng** - Kiểm tra trạng thái đơn hàng\n🎁 **Tìm khuyến mãi** - Sản phẩm giảm giá\n\nHãy cho tôi biết bạn cần gì!",
      sender: 'bot',
      timestamp: new Date(),
      type: 'welcome'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(true);
  const [productsData, setProductsData] = useState([]);
  const [categoriesData, setCategoriesData] = useState([]);
  const [userOrders, setUserOrders] = useState([]);
  const [pendingNavigation, setPendingNavigation] = useState(null);
  const [pendingConfirmation, setPendingConfirmation] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  
  // Thêm state để kiểm soát debounce và duplicate
  const [isSending, setIsSending] = useState(false);
  const [lastProcessedMessage, setLastProcessedMessage] = useState('');
  const [lastProcessedTime, setLastProcessedTime] = useState(0);
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const { user, isAuthenticated } = useAuth();
  const { cartItems, cartCount } = useCart();
  const navigate = useNavigate();

  const API_BASE_URL = 'http://localhost:8080';

  // Hàm lấy URL hình ảnh
  const getImageUrl = (fileName) => {
    if (!fileName || fileName === 'default.png') {
      return require('../../assets/images/items/1.jpg');
    }
    if (fileName.startsWith('http')) return fileName;
    return `${API_BASE_URL}/api/public/products/image/${fileName}`;
  };

  // Cuộn xuống tin nhắn mới
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load dữ liệu khi mở chat
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 300);

      // Reset states
      setIsSending(false);
      setPendingConfirmation(false);
      setPendingNavigation(null);

      if (productsData.length === 0) {
        loadInitialData();
      }

      if (isAuthenticated && user?.email && userOrders.length === 0) {
        loadUserOrders(user.email);
      }

      // Load search history
      const savedHistory = localStorage.getItem('aiSearchHistory');
      if (savedHistory) {
        try {
          setSearchHistory(JSON.parse(savedHistory).slice(0, 10));
        } catch (e) {
          console.error('Error loading search history:', e);
        }
      }
    }
  }, [isOpen, isAuthenticated, user]);

  // Load dữ liệu ban đầu
  const loadInitialData = async () => {
    try {
      setIsLoadingData(true);

      // Load categories
      const categoriesResponse = await GET_ALL_WITH_ERROR_HANDLING('/public/categories', {
        pageNumber: 0,
        pageSize: 50
      });

      if (categoriesResponse.content) {
        setCategoriesData(categoriesResponse.content);
      }

      // Load some initial products
      const productsResponse = await GET_ALL_WITH_ERROR_HANDLING('/public/products', {
        pageNumber: 0,
        pageSize: 30,
        sortBy: 'productId',
        sortOrder: 'desc'
      });

      if (productsResponse.content) {
        const formattedProducts = productsResponse.content.map(product => ({
          ...product,
          productId: product.productId,
          productName: product.productName || 'Chưa có tên',
          price: product.price || 0,
          discount: product.discount || 0,
          specialPrice: product.specialPrice || 0,
          image: product.image || 'default.png',
          quantity: product.quantity || 0,
          description: product.description || '',
          categoryName: product.categoryName || 'Chưa phân loại'
        }));

        setProductsData(formattedProducts);
      }

    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setIsLoadingData(false);
    }
  };

  // Load user orders
  const loadUserOrders = async (email) => {
    try {
      const orders = await GET_USER_ORDERS(email, 0, 5);
      if (Array.isArray(orders)) {
        setUserOrders(orders);
      }
    } catch (error) {
      console.error('Error loading user orders:', error);
    }
  };

  // Format giá tiền
  const formatPrice = (price) => {
    if (!price) return '0đ';
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0
    }).format(price).replace('₫', 'đ');
  };

  // Tính giá sau giảm
  const calculateDiscountedPrice = (price, discount) => {
    if (!price) return 0;
    if (!discount || discount <= 0) return price;
    return Math.round(price - (price * discount / 100));
  };

  // =============== HỆ THỐNG TÌM KIẾM ===============

  // Hàm kiểm tra duplicate message (debounce)
  const isDuplicateMessage = (message) => {
    const now = Date.now();
    const timeDiff = now - lastProcessedTime;
    const isSameMessage = message.trim().toLowerCase() === lastProcessedMessage.toLowerCase();
    
    // Nếu cùng message trong vòng 2 giây -> duplicate
    return isSameMessage && timeDiff < 2000;
  };

  // Hàm tìm kiếm chính
  const performSearch = async (keyword) => {
    console.log('🔍 Performing search:', keyword);

    try {
      setIsTyping(true);

      // Save to search history
      const trimmedKeyword = keyword.trim();
      if (trimmedKeyword && !searchHistory.includes(trimmedKeyword.toLowerCase())) {
        const newHistory = [trimmedKeyword.toLowerCase(), ...searchHistory.slice(0, 9)];
        setSearchHistory(newHistory);
        localStorage.setItem('aiSearchHistory', JSON.stringify(newHistory));
      }

      // Gọi API search
      const searchResults = await SMART_SEARCH(keyword, { pageSize: 8 });

      // Kiểm tra nếu API trả về rỗng
      if (!searchResults.content || !Array.isArray(searchResults.content) || searchResults.content.length === 0) {
        console.log('📭 API returned empty results');
        return {
          products: [],
          total: 0,
          message: `Không tìm thấy sản phẩm nào với từ khóa "${keyword}". Bạn có thể thử từ khóa khác.`
        };
      }

      // Process results
      const products = searchResults.content.map(product => ({
        id: product.productId,
        name: product.productName,
        price: product.price,
        discount: product.discount || 0,
        specialPrice: product.specialPrice || 0,
        image: product.image,
        quantity: product.quantity || 0,
        description: product.description,
        categoryName: product.categoryName,
        hasDiscount: (product.discount && product.discount > 0) || (product.specialPrice && product.specialPrice > 0),
        discountedPrice: calculateDiscountedPrice(product.price, product.discount)
      }));

      return {
        products,
        total: searchResults.totalElements || products.length,
        message: products.length === 1 
          ? `Tìm thấy 1 sản phẩm phù hợp`
          : `Tìm thấy ${products.length} sản phẩm phù hợp`
      };

    } catch (error) {
      console.error('Search error:', error);
      return {
        products: [],
        total: 0,
        message: 'Có lỗi xảy ra khi tìm kiếm. Vui lòng thử lại.'
      };
    } finally {
      setIsTyping(false);
    }
  };

  // =============== XỬ LÝ TIN NHẮN ===============

  // Hàm chính xử lý gửi tin nhắn - ĐÃ FIX DUPLICATE
  const handleSendMessage = async () => {
    const trimmedMessage = inputMessage.trim();
    
    if (!trimmedMessage || isSending || isTyping) {
      return;
    }

    // Kiểm tra duplicate message
    if (isDuplicateMessage(trimmedMessage)) {
      console.log('⚠️ Duplicate message detected, skipping...');
      return;
    }

    // Cập nhật state ngăn duplicate
    setIsSending(true);
    setLastProcessedMessage(trimmedMessage);
    setLastProcessedTime(Date.now());

    // Thêm tin nhắn người dùng
    const userMessage = {
      id: Date.now(),
      text: trimmedMessage,
      sender: 'user',
      timestamp: new Date(),
      products: []
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    
    // Focus lại input
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);

    // Xử lý tin nhắn
    await processAndRespond(trimmedMessage);
    
    // Reset sending state sau delay
    setTimeout(() => {
      setIsSending(false);
    }, 1000);
  };

  // Hàm xử lý và trả lời
  const processAndRespond = async (message) => {
    setIsTyping(true);

    try {
      // Phân tích intent
      const intent = analyzeUserIntent(message.toLowerCase());
      let response;

      // Xử lý xác nhận nếu đang chờ
      if (pendingConfirmation && pendingNavigation) {
        response = await handleConfirmationResponse(message.toLowerCase());
      } else {
        switch (intent.type) {
          case 'greeting':
            response = handleGreeting();
            break;
          case 'search':
            response = await handleSearchResponse(message);
            break;
          case 'cart':
            response = handleCartQuery();
            break;
          case 'orders':
            response = handleOrdersQuery();
            break;
          case 'profile':
            response = handleProfileQuery();
            break;
          case 'help':
            response = handleHelpQuery();
            break;
          case 'suggestion':
            response = handleSuggestionQuery(intent.data);
            break;
          default:
            response = await handleSearchResponse(message);
        }
      }

      // Thêm delay tự nhiên
      await new Promise(resolve => setTimeout(resolve, 800));

      // Thêm tin nhắn bot
      const botMessage = {
        id: Date.now() + 1,
        text: response.text,
        sender: 'bot',
        timestamp: new Date(),
        ...response
      };

      setMessages(prev => [...prev, botMessage]);

      // Xử lý xác nhận nếu có
      if (response.requireConfirmation) {
        setPendingConfirmation(true);
        setPendingNavigation({
          type: response.confirmationType,
          data: response
        });
      }

    } catch (error) {
      console.error('Error processing message:', error);
      
      const errorMessage = {
        id: Date.now() + 1,
        text: "Xin lỗi, tôi gặp sự cố khi xử lý yêu cầu của bạn. Vui lòng thử lại sau!",
        sender: 'bot',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  // Xử lý tìm kiếm
  const handleSearchResponse = async (message) => {
    const searchResults = await performSearch(message);

    if (searchResults.products.length === 0) {
      const suggestions = generateSearchSuggestions(message);
      
      return {
        text: `${searchResults.message}\n\n💡 **Gợi ý tìm kiếm:**\n${suggestions.map(s => `• ${s}`).join('\n')}`,
        products: [],
        showSearchSuggestions: true,
        suggestions: suggestions,
        requireConfirmation: false
      };
    }

    const productCount = searchResults.products.length;
    const isSingleProduct = productCount === 1;

    return {
      text: isSingleProduct
        ? `✅ **Tìm thấy 1 sản phẩm phù hợp:**\n\n**${searchResults.products[0].name}**\n• Giá: ${formatPrice(searchResults.products[0].price)}\n• Giảm giá: ${searchResults.products[0].discount}%\n• Số lượng còn: ${searchResults.products[0].quantity || 'Nhiều'}\n\nBạn có muốn xem chi tiết sản phẩm này không? (Gõ "có" hoặc "không")`
        : `✅ **${searchResults.message}**\n\nBạn có muốn xem danh sách chi tiết không? (Gõ "có" hoặc "không")`,
      products: searchResults.products.slice(0, isSingleProduct ? 1 : 3),
      requireConfirmation: true,
      confirmationType: 'search_results',
      searchKeyword: message,
      productId: isSingleProduct ? searchResults.products[0].id : null,
      totalResults: searchResults.total
    };
  };

  // Tạo gợi ý tìm kiếm
  const generateSearchSuggestions = (failedKeyword) => {
    const suggestions = [];

    categoriesData.slice(0, 3).forEach(category => {
      suggestions.push(`Tìm sản phẩm ${category.categoryName}`);
    });

    suggestions.push('Xem sản phẩm khuyến mãi');
    suggestions.push('Xem sản phẩm mới nhất');
    suggestions.push('Tìm theo danh mục phổ biến');

    searchHistory
      .filter(hist => hist !== failedKeyword.toLowerCase())
      .slice(0, 2)
      .forEach(hist => {
        suggestions.push(`Tìm "${hist}"`);
      });

    return suggestions;
  };

  // =============== XỬ LÝ SỰ KIỆN ===============

  // Xử lý Enter key - ĐÃ FIX
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isSending && !isTyping && inputMessage.trim()) {
        handleSendMessage();
      }
    }
  };

  // Xử lý điều hướng
  const handleNavigation = (path) => {
    setPendingConfirmation(false);
    setPendingNavigation(null);
    
    window.dispatchEvent(new CustomEvent('closeChatAI'));
    setTimeout(() => navigate(path), 300);
  };

  // Xử lý quick action - ĐÃ FIX
  const handleQuickAction = async (action) => {
    if (isSending || isTyping) return;

    let message = '';

    switch (action.type) {
      case 'search':
        message = action.keyword || action.text;
        break;
      case 'category':
        message = `tìm ${action.category}`;
        break;
      case 'discount':
        message = 'sản phẩm khuyến mãi';
        break;
      case 'new':
        message = 'sản phẩm mới nhất';
        break;
      default:
        message = action.text;
    }

    setInputMessage(message);
    
    // Small delay để đảm bảo state được update
    setTimeout(() => {
      if (!isSending && !isTyping) {
        handleSendMessage();
      }
    }, 150);
  };

  // =============== XỬ LÝ CÁC LOẠI QUERY ===============

  // Phân tích ý định người dùng
  const analyzeUserIntent = (message) => {
    if (message.match(/^(chào|hello|hi|xin chào)/i)) {
      return { type: 'greeting' };
    }
    
    if (message.match(/(tìm|search|kiếm|mua|mua hàng|sản phẩm)/i)) {
      return { type: 'search' };
    }
    
    if (message.match(/(giỏ hàng|cart|giỏ)/i)) {
      return { type: 'cart' };
    }
    
    if (message.match(/(đơn hàng|order|lịch sử mua)/i)) {
      return { type: 'orders' };
    }
    
    if (message.match(/(tài khoản|profile|thông tin)/i)) {
      return { type: 'profile' };
    }
    
    if (message.match(/(giúp|help|hỗ trợ|hướng dẫn)/i)) {
      return { type: 'help' };
    }
    
    for (const category of categoriesData) {
      if (message.includes(category.categoryName.toLowerCase())) {
        return { type: 'suggestion', data: { category: category.categoryName } };
      }
    }
    
    return { type: 'search' };
  };

  // Xử lý các loại query
  const handleGreeting = () => ({
    text: isAuthenticated 
      ? `Xin chào ${user?.fullName || 'bạn'}! 👋\n\nTôi là AI Shopping Assistant. Bạn muốn:\n• Tìm sản phẩm cụ thể\n• Xem danh mục\n• Kiểm tra giỏ hàng\n• Hay điều gì khác?`
      : "Xin chào! 👋 Tôi là AI Shopping Assistant.\n\nBạn có thể tìm kiếm sản phẩm ngay bây giờ. Đăng nhập để sử dụng đầy đủ tính năng!",
    products: productsData.slice(0, 2).map(formatProductForDisplay)
  });

  const handleCartQuery = () => ({
    text: isAuthenticated 
      ? `🛒 **Giỏ hàng của bạn:**\n• ${cartCount} sản phẩm\n• ${cartItems.length} loại sản phẩm\n\nBạn có muốn xem chi tiết không? (Gõ "có" hoặc "không")`
      : "🔒 Bạn cần đăng nhập để xem giỏ hàng.",
    requireConfirmation: isAuthenticated,
    confirmationType: 'cart',
    showLoginButton: !isAuthenticated
  });

  const handleOrdersQuery = () => ({
    text: isAuthenticated 
      ? `📦 **Đơn hàng của bạn:**\n• Tổng: ${userOrders.length} đơn\n• Gần nhất: ${userOrders[0]?.orderDate ? new Date(userOrders[0].orderDate).toLocaleDateString('vi-VN') : 'Chưa có'}\n\nBạn có muốn xem chi tiết không? (Gõ "có" hoặc "không")`
      : "🔒 Bạn cần đăng nhập để xem đơn hàng.",
    requireConfirmation: isAuthenticated,
    confirmationType: 'orders',
    showLoginButton: !isAuthenticated
  });

  const handleProfileQuery = () => ({
    text: isAuthenticated 
      ? `👤 **Thông tin tài khoản:**\n• Họ tên: ${user?.fullName || 'Chưa cập nhật'}\n• Email: ${user?.email}\n• SĐT: ${user?.phone || 'Chưa cập nhật'}\n\nBạn có muốn chỉnh sửa không? (Gõ "có" hoặc "không")`
      : "🔒 Bạn cần đăng nhập để xem thông tin tài khoản.",
    requireConfirmation: isAuthenticated,
    confirmationType: 'profile',
    showLoginButton: !isAuthenticated
  });

  const handleHelpQuery = () => ({
    text: `🤖 **TÔI CÓ THỂ GIÚP BẠN:**\n\n🔸 **TÌM KIẾM:**\n• "tìm điện thoại Samsung"\n• "laptop giá 15-20 triệu"\n• "sản phẩm khuyến mãi"\n• "tivi mới nhất"\n\n🔸 **ĐIỀU HƯỚNG:**\n• "giỏ hàng"\n• "đơn hàng"\n• "tài khoản"\n• "trang chủ"\n\n🔸 **THÔNG TIN:**\n• "giúp đỡ"\n• "liên hệ"\n• "vận chuyển"\n• "thanh toán"`,
    products: []
  });

  const handleSuggestionQuery = (data) => ({
    text: `Bạn đang quan tâm đến ${data.category}. Tôi có thể giúp bạn tìm sản phẩm trong danh mục này.\n\nHãy gõ "tìm ${data.category}" để xem sản phẩm.`,
    products: []
  });

  // Xử lý xác nhận
  const handleConfirmationResponse = async (response) => {
    const isYes = ['có', 'co', 'yes', 'y', 'ok', 'oke', 'đồng ý'].includes(response);
    const isNo = ['không', 'khong', 'no', 'n', 'thôi'].includes(response);
    
    if (!isYes && !isNo) {
      return {
        text: "🤔 Tôi không hiểu ý bạn. Vui lòng trả lời 'có' hoặc 'không'.",
        requireConfirmation: true,
        confirmationType: pendingNavigation.type,
        ...pendingNavigation.data
      };
    }
    
    if (isNo) {
      setPendingConfirmation(false);
      setPendingNavigation(null);
      return {
        text: "👌 Không sao! Bạn muốn làm gì khác?",
        products: []
      };
    }
    
    // Handle YES response
    setPendingConfirmation(false);
    const navData = pendingNavigation.data;
    
    let navigationPath = '';
    switch (pendingNavigation.type) {
      case 'cart':
        navigationPath = '/cart';
        break;
      case 'orders':
        navigationPath = '/orders';
        break;
      case 'profile':
        navigationPath = '/profile';
        break;
      case 'search_results':
        navigationPath = navData.productId 
          ? `/product/${navData.productId}`
          : `/products?search=${encodeURIComponent(navData.searchKeyword)}`;
        break;
      default:
        navigationPath = '/';
    }
    
    // Navigate after a short delay
    setTimeout(() => handleNavigation(navigationPath), 800);
    
    return {
      text: `✅ Đang điều hướng...`,
      products: []
    };
  };

  // Format product for display
  const formatProductForDisplay = (product) => ({
    id: product.productId,
    name: product.productName,
    price: product.price,
    discount: product.discount,
    specialPrice: product.specialPrice,
    image: product.image,
    quantity: product.quantity,
    hasDiscount: product.discount > 0 || product.specialPrice > 0,
    discountedPrice: calculateDiscountedPrice(product.price, product.discount)
  });

  // =============== RENDER ===============
  
  const quickActions = [
    {
      text: '🔍 Tìm sản phẩm',
      type: 'search',
      keyword: 'tìm sản phẩm',
      description: 'Tìm kiếm sản phẩm theo tên'
    },
    {
      text: '🎁 Khuyến mãi',
      type: 'discount',
      description: 'Sản phẩm giảm giá'
    },
    {
      text: '🛒 Giỏ hàng',
      type: 'cart',
      description: `Xem giỏ hàng (${cartCount})`
    },
    {
      text: '📦 Đơn hàng',
      type: 'orders',
      description: 'Lịch sử đơn hàng'
    },
    ...categoriesData.slice(0, 2).map(cat => ({
      text: `🏷️ ${cat.categoryName}`,
      type: 'category',
      category: cat.categoryName,
      description: `Sản phẩm ${cat.categoryName}`
    }))
  ];

  return (
    <div className="chat-ai-view">
      {/* Loading Indicator */}
      {isLoadingData && (
        <div className="data-loading">
          <span className="loading-spinner"></span>
          Đang tải dữ liệu sản phẩm...
        </div>
      )}

      {/* Messages Container */}
      <div className="messages-container">
        {messages.map((msg) => (
          <div key={msg.id} className={`message-bubble ${msg.sender}`}>
            <div className="message-content">
              <span className="message-sender">
                {msg.sender === 'bot' ? '🤖 AI Assistant:' : '👤 Bạn:'}
              </span>

              <div className="message-text" style={{ whiteSpace: 'pre-line' }}>
                {msg.text}
              </div>

              {/* Search Suggestions */}
              {msg.showSearchSuggestions && msg.suggestions && (
                <div className="search-suggestions">
                  <div className="suggestions-title">💡 Gợi ý tìm kiếm:</div>
                  <div className="suggestion-buttons">
                    {msg.suggestions.map((suggestion, idx) => (
                      <button
                        key={idx}
                        className="suggestion-btn"
                        onClick={() => {
                          setInputMessage(suggestion.replace('Tìm ', '').replace('tìm ', ''));
                        }}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Product Display */}
              {msg.products && msg.products.length > 0 && (
                <div className="product-suggestions">
                  {msg.products.map(product => (
                    <div
                      key={product.id}
                      className="product-card"
                      onClick={() => handleNavigation(`/product/${product.id}`)}
                    >
                      <div className="product-image">
                        <img
                          src={getImageUrl(product.image)}
                          alt={product.name}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = require('../../assets/images/items/1.jpg');
                          }}
                        />
                      </div>

                      <div className="product-info">
                        <h4>{product.name}</h4>

                        <div className="price-info">
                          {product.hasDiscount ? (
                            <>
                              <span className="current-price">
                                {formatPrice(product.discountedPrice || product.specialPrice)}
                              </span>
                              <span className="original-price">
                                {formatPrice(product.price)}
                              </span>
                              {product.discount > 0 && (
                                <span className="discount-badge">-{product.discount}%</span>
                              )}
                            </>
                          ) : (
                            <span className="current-price">
                              {formatPrice(product.price)}
                            </span>
                          )}
                        </div>

                        {product.quantity > 0 && (
                          <div className="quantity-info">
                            📦 Còn {product.quantity} sản phẩm
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Confirmation Buttons */}
              {msg.requireConfirmation && (
                <div className="quick-reply-buttons">
                  <button
                    className="quick-reply-btn yes-btn"
                    onClick={() => {
                      setInputMessage('có');
                      handleSendMessage();
                    }}
                  >
                    ✅ Có, tiếp tục
                  </button>
                  <button
                    className="quick-reply-btn no-btn"
                    onClick={() => {
                      setInputMessage('không');
                      handleSendMessage();
                    }}
                  >
                    ❌ Không, cảm ơn
                  </button>
                </div>
              )}

              {/* Login Button */}
              {msg.showLoginButton && (
                <div className="action-buttons">
                  <button
                    className="action-btn login-btn"
                    onClick={() => handleNavigation('/login')}
                  >
                    🔐 Đăng nhập ngay
                  </button>
                </div>
              )}
            </div>

            <span className="message-time">
              {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="typing-bubble">
            <div className="typing-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
            <span className="typing-text">AI đang tìm kiếm và phân tích...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Search History */}
      {searchHistory.length > 0 && showQuickActions && (
        <div className="search-history">
          <div className="history-title">🔍 Lịch sử tìm kiếm:</div>
          <div className="history-items">
            {searchHistory.map((item, idx) => (
              <button
                key={idx}
                className="history-item"
                onClick={() => {
                  setInputMessage(item);
                }}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="quick-actions-toggle">
        <button
          className="quick-actions-toggle-btn"
          onClick={() => setShowQuickActions(!showQuickActions)}
        >
          <span className="toggle-icon">
            {showQuickActions ? '⌄' : '⌃'}
          </span>
          <span className="toggle-text">
            {showQuickActions ? 'Thu gọn' : 'Mở rộng'} gợi ý
          </span>
        </button>
      </div>

      {showQuickActions && (
        <div className="quick-actions">
          {quickActions.map((action, idx) => (
            <button
              key={idx}
              className="quick-action-btn"
              onClick={() => handleQuickAction(action)}
              title={action.description}
              disabled={(!isAuthenticated && (action.type === 'cart' || action.type === 'orders')) || isSending || isTyping}
            >
              <div className="action-content">
                <span className="action-icon">{action.text.charAt(0)}</span>
                <div className="action-texts">
                  <span className="action-title">{action.text.slice(2)}</span>
                  <span className="action-desc">{action.description}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="input-area">
        <input
          ref={inputRef}
          type="text"
          className="chat-input"
          placeholder={
            pendingConfirmation
              ? "Gõ 'có' hoặc 'không'..."
              : isSending || isTyping
                ? "Đang xử lý..."
                : isAuthenticated
                  ? "Nhập từ khóa tìm kiếm hoặc câu hỏi..."
                  : "Tìm kiếm sản phẩm (đăng nhập để dùng đầy đủ tính năng)..."
          }
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={handleKeyPress}
          disabled={isSending || isTyping}
        />
        <button
          className="send-btn"
          onClick={handleSendMessage}
          disabled={!inputMessage.trim() || isSending || isTyping}
        >
          <span className="send-icon">{isSending || isTyping ? '⋯' : '➤'}</span>
        </button>
      </div>

      {/* Auth Notice */}
      {!isAuthenticated && (
        <div className="auth-notice">
          <span className="lock-icon">🔒</span>
          <button
            className="auth-link"
            onClick={() => handleNavigation('/login')}
          >
            Đăng nhập
          </button>
          <span className="auth-text"> để sử dụng đầy đủ tính năng</span>
        </div>
      )}
    </div>
  );
};

export default ChatAIView;