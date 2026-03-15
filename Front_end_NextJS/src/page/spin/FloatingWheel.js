// src/components/spin/FloatingWheel.js
import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import '../../css/FloatingWheel.css';

const FloatingWheel = ({ onCouponWon }) => {
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [canSpin, setCanSpin] = useState(true);
    const [spinHistory, setSpinHistory] = useState([]);
    const [notification, setNotification] = useState(null);
    const [showResetButton, setShowResetButton] = useState(false);

    // State cho wheel animation - FIXED
    const [isSpinning, setIsSpinning] = useState(false);
    const [rotationAngle, setRotationAngle] = useState(0);
    const [winningPrize, setWinningPrize] = useState(null);
    const [showPrizeResult, setShowPrizeResult] = useState(false);

    const wheelRef = useRef(null);
    const animationIdRef = useRef(null);
    const notificationTimeoutRef = useRef(null);
    const spinTimeoutRef = useRef(null);

    // State cho admin activation
    const [adminClickCount, setAdminClickCount] = useState(0);
    const [lastClickTime, setLastClickTime] = useState(0);

    const prizes = [
        { id: 1, type: 'coupon', value: 'SALE10', label: 'Giảm 10%', color: '#FF6B6B', probability: 20, discountType: 'percentage', discountValue: 10 },
        { id: 2, type: 'coupon', value: 'SALE20', label: 'Giảm 20%', color: '#4ECDC4', probability: 15, discountType: 'percentage', discountValue: 20 },
        { id: 3, type: 'voucher', value: '50000', label: '50,000 VND', color: '#FFD166', probability: 10, discountType: 'fixed', discountValue: 50000 },
        { id: 4, type: 'voucher', value: '30000', label: '30,000 VND', color: '#06D6A0', probability: 15, discountType: 'fixed', discountValue: 30000 },
        { id: 5, type: 'coupon', value: 'FREESHIP', label: 'Free Ship', color: '#118AB2', probability: 15, discountType: 'free_shipping' },
        { id: 6, type: 'point', value: '100', label: '100 điểm', color: '#073B4C', probability: 10, discountType: 'points' },
        { id: 7, type: 'voucher', value: 'WELCOME', label: '50,000 VND (Welcome)', color: '#EF476F', probability: 10, discountType: 'fixed', discountValue: 50000 },
        { id: 8, type: 'lucky', value: 'TRYAGAIN', label: 'Thử lại', color: '#FF9E6D', probability: 5, discountType: 'none' },
    ];

    // Chỉ hiển thị khi ở trang /cart
    const [isVisible, setIsVisible] = useState(false);

    // Cleanup khi unmount
    useEffect(() => {
        return () => {
            if (animationIdRef.current) {
                cancelAnimationFrame(animationIdRef.current);
            }
            if (notificationTimeoutRef.current) {
                clearTimeout(notificationTimeoutRef.current);
            }
            if (spinTimeoutRef.current) {
                clearTimeout(spinTimeoutRef.current);
            }
        };
    }, []);

    useEffect(() => {
        const isCartPage = location.pathname === '/cart';
        setIsVisible(isCartPage);

        if (isCartPage) {
            checkSpinEligibility();
            loadSpinHistory();
            checkAdminMode();

            // Hiện thông báo sau 2 giây
            const timer = setTimeout(() => {
                if (canSpin) {
                    showNotification('🎁 Bạn có 1 lượt quay may mắn!', 'info');
                }
            }, 2000);

            return () => clearTimeout(timer);
        }
    }, [location.pathname, canSpin]);

    const loadSpinHistory = () => {
        const saved = localStorage.getItem('wheel_spin_history');
        if (saved) {
            try {
                const history = JSON.parse(saved);
                setSpinHistory(history);

                const today = new Date().toDateString();
                const lastSpin = history[history.length - 1];

                if (lastSpin && lastSpin.date === today) {
                    setCanSpin(false);
                    showNotification('⏳ Bạn đã dùng lượt quay hôm nay. Quay lại ngày mai!', 'warning');
                }
            } catch (error) {
                console.error('Error loading spin history:', error);
                localStorage.removeItem('wheel_spin_history');
            }
        }
    };

    const checkSpinEligibility = () => {
        const today = new Date().toDateString();
        const history = spinHistory.filter(spin => spin.date === today);
        const canSpinToday = history.length === 0;
        setCanSpin(canSpinToday);
        return canSpinToday;
    };

    // Kiểm tra chế độ admin/testing
    const checkAdminMode = () => {
        const isAdminMode = localStorage.getItem('wheel_admin_mode') === 'true';
        setShowResetButton(isAdminMode);
    };

    // Kích hoạt chế độ admin
    const handleAdminActivation = (e) => {
        if (!e) return false;

        const currentTime = Date.now();

        // Reset count nếu quá 3 giây
        if (currentTime - lastClickTime > 3000) {
            setAdminClickCount(1);
        } else {
            setAdminClickCount(prev => prev + 1);
        }

        setLastClickTime(currentTime);

        // Nếu click 3 lần trong vòng 3 giây và giữ Shift
        if (adminClickCount + 1 >= 3 && e.shiftKey) {
            const newAdminMode = !showResetButton;
            setShowResetButton(newAdminMode);
            localStorage.setItem('wheel_admin_mode', newAdminMode.toString());

            showNotification(
                newAdminMode
                    ? '🔓 Chế độ admin đã được kích hoạt!'
                    : '🔒 Chế độ admin đã tắt',
                'info'
            );

            setAdminClickCount(0);
            return true;
        }

        return false;
    };

    const showNotification = (message, type = 'info') => {
        setNotification({ message, type });

        if (notificationTimeoutRef.current) {
            clearTimeout(notificationTimeoutRef.current);
        }

        notificationTimeoutRef.current = setTimeout(() => {
            setNotification(null);
        }, 5000);
    };

    const handleSpinClick = (e) => {
        // Kiểm tra admin activation trước
        const isAdminActivation = handleAdminActivation(e);
        if (isAdminActivation) {
            return;
        }

        if (!canSpin) {
            showNotification('Bạn đã hết lượt quay hôm nay!', 'warning');
            return;
        }

        setIsOpen(true);
        setIsMinimized(false);
        setShowPrizeResult(false);
        setWinningPrize(null);
        setRotationAngle(0);
    };

    const handleClose = () => {
        // Clean up animation
        if (animationIdRef.current) {
            cancelAnimationFrame(animationIdRef.current);
            animationIdRef.current = null;
        }

        setIsOpen(false);
        setIsSpinning(false);
        setRotationAngle(0);
        setWinningPrize(null);
        setShowPrizeResult(false);
    };

    const handleMinimize = () => {
        setIsMinimized(!isMinimized);
    };

    // Hàm quay vòng quay - FIXED VERSION
    const spinWheel = () => {
        if (isSpinning || !canSpin) return;

        // Reset state
        setIsSpinning(true);
        setShowPrizeResult(false);
        setWinningPrize(null);

        // Chọn phần thưởng ngẫu nhiên
        const selectedPrize = getRandomPrize();
        setWinningPrize(selectedPrize);

        // Tính toán góc quay
        const totalSpins = 5; // Số vòng quay
        const segmentAngle = 360 / prizes.length; // 45 độ
        const prizeIndex = prizes.findIndex(p => p.id === selectedPrize.id);
        const targetPosition = prizeIndex * segmentAngle;

        // Thêm độ lệch nhỏ để không dừng ngay tại đường biên
        const randomOffset = Math.random() * (segmentAngle / 2 - 10) + 5;
        const finalAngle = totalSpins * 360 + targetPosition + randomOffset;

        // Thời gian quay (ms)
        const spinDuration = 4000;

        // Bắt đầu animation
        animateWheel(0, finalAngle, spinDuration);

        // Set timeout để xử lý kết quả sau khi quay xong
        spinTimeoutRef.current = setTimeout(() => {
            handleWheelWin(selectedPrize);
        }, spinDuration + 500); // +500ms để wheel dừng hẳn
    };

    // Hàm animate wheel với requestAnimationFrame - FIXED
    const animateWheel = (startTime, targetAngle, duration) => {
        const startAngle = rotationAngle;
        let lastTimestamp = null;

        const animate = (timestamp) => {
            if (!lastTimestamp) lastTimestamp = timestamp;

            const elapsed = timestamp - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Easing function: easeOutCubic
            const easedProgress = 1 - Math.pow(1 - progress, 3);

            // Tính góc hiện tại
            const currentAngle = startAngle + (targetAngle * easedProgress);
            setRotationAngle(currentAngle);

            // Tiếp tục animation nếu chưa xong
            if (progress < 1) {
                animationIdRef.current = requestAnimationFrame((ts) => animate(ts));
            } else {
                // Animation hoàn thành
                setIsSpinning(false);
                animationIdRef.current = null;

                // Hiển thị kết quả sau 0.5 giây
                setTimeout(() => {
                    setShowPrizeResult(true);
                }, 500);
            }
        };

        // Bắt đầu animation
        animationIdRef.current = requestAnimationFrame((timestamp) => {
            animate(timestamp);
        });
    };

    // Lấy phần thưởng ngẫu nhiên với xác suất
    const getRandomPrize = () => {
        // Tạo mảng weighted dựa trên probability
        const weightedArray = [];
        prizes.forEach(prize => {
            // Thêm prize vào mảng số lần = probability
            const count = prize.probability;
            for (let i = 0; i < count; i++) {
                weightedArray.push(prize);
            }
        });

        // Chọn ngẫu nhiên từ mảng weighted
        const randomIndex = Math.floor(Math.random() * weightedArray.length);
        return weightedArray[randomIndex];
    };

    const handleWheelWin = (prize) => {
        // Cập nhật state lượt quay
        setCanSpin(false);

        // Lưu lịch sử quay
        const today = new Date().toDateString();
        const newSpin = {
            id: Date.now(),
            date: today,
            prize: prize.label,
            code: prize.value,
            type: prize.type
        };

        const updatedHistory = [...spinHistory, newSpin];
        setSpinHistory(updatedHistory);
        localStorage.setItem('wheel_spin_history', JSON.stringify(updatedHistory));
        localStorage.setItem('wheel_prize', JSON.stringify(prize));

        // Gửi thông tin phần thưởng về CartLayout
        if (onCouponWon) {
            onCouponWon(prize);
        }

        // Hiện thông báo
        let message = '';
        switch (prize.type) {
            case 'coupon':
                message = `🎉 Chúc mừng! Bạn nhận được mã: ${prize.value}`;
                break;
            case 'voucher':
                message = `🎊 Bạn nhận được voucher trị giá ${prize.label}`;
                break;
            case 'point':
                message = `⭐ Bạn nhận được ${prize.label} tích điểm`;
                break;
            case 'lucky':
                message = '😅 Thử lại lần sau nhé!';
                break;
            default:
                message = `🎁 Bạn nhận được: ${prize.label}`;
        }

        showNotification(message, 'success');

        // Tự động đóng modal sau 3 giây
        setTimeout(() => {
            if (isOpen) {
                handleClose();
            }
        }, 3000);
    };

    

    // RESET LƯỢT QUAY
    const handleResetSpins = () => {
        if (window.confirm('Bạn có chắc muốn reset lượt quay? Lịch sử quay sẽ bị xóa và bạn có thể quay lại ngay!')) {
            // Clean up
            if (animationIdRef.current) {
                cancelAnimationFrame(animationIdRef.current);
                animationIdRef.current = null;
            }

            // Xóa lịch sử
            localStorage.removeItem('wheel_spin_history');

            // Reset state
            setSpinHistory([]);
            setCanSpin(true);
            setIsSpinning(false);
            setRotationAngle(0);
            setWinningPrize(null);
            setShowPrizeResult(false);

            // Show notification
            showNotification('🔄 Đã reset lượt quay! Bạn có thể quay lại ngay.', 'success');

            // Đóng modal nếu đang mở
            setIsOpen(false);
        }
    };

    // Render wheel segments
    const renderWheelSegments = () => {
        return prizes.map((prize, index) => {
            const segmentAngle = 360 / prizes.length;
            const rotation = index * segmentAngle;

            return (
                <div
                    key={index}
                    className="simple-wheel-segment"
                    style={{
                        transform: `rotate(${rotation}deg)`,
                        backgroundColor: prize.color,
                    }}
                >
                    <div
                        className="simple-segment-content"
                        style={{
                            transform: `rotate(${segmentAngle / 2}deg)`,
                        }}
                    >
                        <span className="simple-segment-label">{prize.label}</span>
                    </div>
                </div>
            );
        });
    };

    if (!isVisible) {
        return null;
    }

    return (
        <>
            {/* Floating Button */}
            <div className={`floating-wheel-btn ${isMinimized ? 'minimized' : ''}`}>
                <div className="floating-wheel-container">
                    <button
                        className="floating-wheel-main-btn"
                        onClick={handleSpinClick}
                        title="Quay may mắn nhận quà (Giữ Shift + click 3 lần để mở chế độ Admin)"
                        disabled={!canSpin && !showResetButton}
                    >
                        <div className="wheel-icon">
                            <i className="fas fa-gift"></i>
                        </div>
                        <span className="floating-wheel-text">Quay ngay!</span>
                        <div className={`floating-wheel-badge ${canSpin ? 'available' : 'used'}`}>
                            {canSpin ? '1 lượt' : 'Hết lượt'}
                        </div>
                    </button>

                    <button
                        className="floating-wheel-minimize"
                        onClick={handleMinimize}
                        title={isMinimized ? "Mở rộng" : "Thu nhỏ"}
                    >
                        <i className={`fas fa-chevron-${isMinimized ? 'up' : 'down'}`}></i>
                    </button>
                </div>

                {/* Mini Info */}
                {!isMinimized && (
                    <div className="floating-wheel-info">
                        <p className="info-text">
                            <i className="fas fa-bolt mr-1"></i>
                            <strong>QUAY NHẬN QUÀ</strong>
                        </p>
                        <p className="info-subtext">
                            Giảm đến 20% đơn hàng
                        </p>
                        <div className="info-timer">
                            <i className="fas fa-clock mr-1"></i>
                            {canSpin ? 'Còn 1 lượt/ngày' : 'Đã dùng lượt hôm nay'}
                        </div>

                        {/* Hướng dẫn kích hoạt admin */}
                        <div className="admin-hint">
                            <small className="text-muted">
                                <i className="fas fa-key mr-1"></i>
                                <strong>Tip:</strong> Giữ Shift + click 3 lần để reset lượt quay
                            </small>
                        </div>

                        {/* Nút reset (chỉ hiện khi admin mode) */}
                        {true && (
                            <button
                                className="btn-reset-spins"
                                onClick={handleResetSpins}
                                title="Reset lượt quay (Admin)"
                            >
                                <i className="fas fa-redo mr-1"></i>
                                Reset lượt quay
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Notification */}
            {notification && (
                <div className={`floating-notification ${notification.type}`}>
                    <div className="notification-content">
                        <i className={`fas fa-${notification.type === 'success' ? 'check-circle' :
                            notification.type === 'warning' ? 'exclamation-triangle' : 'info-circle'
                            } mr-2`}></i>
                        {notification.message}
                    </div>
                    <button
                        className="notification-close"
                        onClick={() => setNotification(null)}
                    >
                        <i className="fas fa-times"></i>
                    </button>
                </div>
            )}

            {/* Wheel Modal */}
            {isOpen && (
                <div className="floating-wheel-modal-overlay">
                    <div className="floating-wheel-modal">
                        <div className="modal-header">
                            <h4 className="modal-title">
                                <i className="fas fa-gift mr-2"></i>
                                VÒNG QUAY MAY MẮN
                            </h4>
                            <button className="modal-close" onClick={handleClose}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="simple-wheel-container">
                                <div className="simple-wheel-wrapper">
                                    <div className="simple-wheel-pointer">
                                        <div className="simple-pointer-arrow"></div>
                                    </div>

                                    <div
                                        className="simple-wheel"
                                        style={{
                                            transform: `rotate(${rotationAngle}deg)`,
                                            transition: isSpinning ? 'none' : 'transform 0.5s ease-out'
                                        }}
                                        ref={wheelRef}
                                    >
                                        {renderWheelSegments()}
                                    </div>
                                </div>

                                {showPrizeResult && winningPrize && (
                                    <div className="won-prize-result" style={{
                                        background: winningPrize.color,
                                        color: 'white',
                                        padding: '15px 30px',
                                        borderRadius: '15px',
                                        textAlign: 'center',
                                        animation: 'pulse 1.5s infinite',
                                        marginBottom: '20px',
                                        boxShadow: '0 5px 15px rgba(0,0,0,0.2)'
                                    }}>
                                        <h5 style={{ margin: '0 0 10px 0' }}>🎉 Chúc mừng!</h5>
                                        <p style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>
                                            Bạn nhận được: <strong>{winningPrize.label}</strong>
                                        </p>
                                        {winningPrize.type === 'coupon' && (
                                            <p style={{ margin: '5px 0 0 0', fontSize: '14px' }}>
                                                Mã: <code>{winningPrize.value}</code>
                                            </p>
                                        )}
                                    </div>
                                )}

                                <button
                                    className="simple-spin-btn"
                                    onClick={spinWheel}
                                    disabled={isSpinning || !canSpin}
                                >
                                    {isSpinning ? (
                                        <>
                                            <i className="fas fa-spinner fa-spin mr-2"></i>
                                            Đang quay...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-redo mr-2"></i>
                                            {canSpin ? 'QUAY NGAY' : 'ĐÃ HẾT LƯỢT'}
                                        </>
                                    )}
                                </button>
                            </div>

                            <div className="prize-list mt-4">
                                <h6 className="text-center mb-3">
                                    <i className="fas fa-gifts mr-2"></i>
                                    Phần thưởng có thể nhận
                                </h6>
                                <div className="row">
                                    {prizes.map((prize, index) => (
                                        <div key={index} className="col-6 mb-2">
                                            <div className="prize-item d-flex align-items-center">
                                                <div
                                                    className="prize-color-dot mr-2"
                                                    style={{ backgroundColor: prize.color }}
                                                ></div>
                                                <small>
                                                    <strong>{prize.label}</strong>
                                                    {prize.type === 'coupon' && ` (${prize.value})`}
                                                    <br />
                                                    <span className="text-muted" style={{ fontSize: '10px' }}>
                                                        XS: {prize.probability}%
                                                    </span>
                                                </small>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Nút reset trong modal (chỉ hiện khi admin mode) */}
                            {showResetButton && (
                                <div className="text-center mt-4">
                                    <button
                                        className="btn-admin-reset"
                                        onClick={handleResetSpins}
                                        disabled={isSpinning}
                                    >
                                        <i className="fas fa-redo mr-2"></i>
                                        Reset Lượt Quay (Admin)
                                    </button>
                                    <small className="d-block text-muted mt-2">
                                        <i className="fas fa-info-circle mr-1"></i>
                                        Chức năng dành cho testing
                                    </small>
                                </div>
                            )}
                        </div>

                        <div className="modal-footer">
                            <small className="text-muted">
                                <i className="fas fa-info-circle mr-1"></i>
                                Mỗi tài khoản được quay 1 lần/ngày
                                {showResetButton && (
                                    <span className="ml-2 text-warning">
                                        <i className="fas fa-user-shield mr-1"></i>
                                        Admin Mode
                                    </span>
                                )}
                            </small>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default FloatingWheel;