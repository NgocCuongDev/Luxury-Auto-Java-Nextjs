import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { GET_ALL_WITH_ERROR_HANDLING } from '../../_service/apiService';
import { 
  FaMobile, FaLaptop, FaTabletAlt, FaHeadphones, 
  FaTv, FaCamera, FaChevronRight, FaStar, FaMagic, FaBolt 
} from 'react-icons/fa';
import { motion } from 'framer-motion';

const Category = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [hoveredId, setHoveredId] = useState(null);

    const fetchCategories = async () => {
        try {
            const response = await GET_ALL_WITH_ERROR_HANDLING('/public/categories', {
                pageNumber: 1,
                pageSize: 6,
                sortBy: 'categoryId',
                sortOrder: 'asc'
            }, { content: [] });

            if (response && response.content) {
                setCategories(response.content);
            }
        } catch (err) {
            console.error('Error fetching categories:', err);
            setCategories([]);
        } finally {
            setLoading(false);
        }
    };

    const getCategoryIcon = (categoryId) => {
        const iconMap = {
            1: <FaMobile className="category-icon" />,
            2: <FaLaptop className="category-icon" />,
            3: <FaTabletAlt className="category-icon" />,
            4: <FaHeadphones className="category-icon" />,
            5: <FaTv className="category-icon" />,
            6: <FaCamera className="category-icon" />,
        };
        return iconMap[categoryId] || <FaMobile className="category-icon" />;
    };

    const getCategoryColor = (categoryId) => {
        const colors = [
            'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
            'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
            'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
        ];
        return colors[(categoryId - 1) % colors.length];
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                type: "spring",
                stiffness: 100
            }
        }
    };

    return (
        <section className="category-section padding-bottom">
            <header className="section-heading mb-5">
                <div className="d-flex align-items-center justify-content-between mb-3">
                    <div>
                        <span className="badge bg-primary-gradient mb-2">
                            <FaStar className="me-2" />
                            Danh mục nổi bật
                        </span>
                        <h2 className="title-section fw-bold mb-1">Khám phá theo danh mục</h2>
                        <p className="text-muted mb-0">Lựa chọn từ các sản phẩm công nghệ hàng đầu</p>
                    </div>
                    <Link 
                        to="/products" 
                        className="btn btn-link text-decoration-none d-flex align-items-center see-all-link"
                    >
                        Xem tất cả
                        <FaChevronRight className="ms-2" size={14} />
                    </Link>
                </div>
            </header>
            
            <motion.div 
                className="row g-4"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {loading ? (
                    [...Array(6)].map((_, index) => (
                        <div key={index} className="col-xl-2 col-lg-3 col-md-4 col-6">
                            <motion.div 
                                className="card category-card border-0 h-100"
                                variants={itemVariants}
                            >
                                <div className="card-body p-4 text-center">
                                    <div className="placeholder-glow">
                                        <div 
                                            className="placeholder rounded-circle mb-3 mx-auto"
                                            style={{ 
                                                height: '90px', 
                                                width: '90px',
                                                background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
                                                backgroundSize: '200% 100%',
                                                animation: 'shimmer 1.5s infinite'
                                            }}
                                        ></div>
                                        <div 
                                            className="placeholder col-8 mx-auto mb-2"
                                            style={{ height: '20px', borderRadius: '10px' }}
                                        ></div>
                                        <div 
                                            className="placeholder col-6 mx-auto"
                                            style={{ height: '15px', borderRadius: '8px' }}
                                        ></div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    ))
                ) : categories.length === 0 ? (
                    <div className="col-12 text-center py-5">
                        <div className="empty-state">
                            <div className="empty-state-icon mb-3">
                                <FaStar size={48} className="text-muted" />
                            </div>
                            <h4 className="text-muted mb-2">Chưa có danh mục nào</h4>
                            <p className="text-muted mb-4">Danh sách danh mục sẽ sớm được cập nhật</p>
                            <button 
                                onClick={fetchCategories}
                                className="btn btn-outline-primary"
                            >
                                Thử lại
                            </button>
                        </div>
                    </div>
                ) : (
                    categories.map((category) => (
                        <motion.div 
                            key={category.categoryId} 
                            className="col-xl-2 col-lg-3 col-md-4 col-6"
                            variants={itemVariants}
                            onMouseEnter={() => setHoveredId(category.categoryId)}
                            onMouseLeave={() => setHoveredId(null)}
                        >
                            <Link 
                                to={`/products?category=${category.categoryId}`} 
                                className="text-decoration-none"
                            >
                                <motion.div 
                                    className={`category-card card border-0 h-100 position-relative overflow-hidden ${hoveredId === category.categoryId ? 'hovered' : ''}`}
                                    whileHover={{ y: -8 }}
                                    transition={{ type: "spring", stiffness: 300 }}
                                >
                                    {/* Background gradient */}
                                    <div 
                                        className="category-gradient"
                                        style={{ 
                                            background: getCategoryColor(category.categoryId),
                                            opacity: hoveredId === category.categoryId ? 0.1 : 0
                                        }}
                                    />
                                    
                                    <div className="card-body p-4 text-center d-flex flex-column justify-content-center">
                                        {/* Icon container with gradient background */}
                                        <div 
                                            className="icon-container mx-auto mb-4 position-relative"
                                            style={{ 
                                                background: getCategoryColor(category.categoryId),
                                                width: '100px',
                                                height: '100px',
                                                borderRadius: '50%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}
                                        >
                                            <div className="icon-wrapper text-white">
                                                {getCategoryIcon(category.categoryId)}
                                            </div>
                                            {hoveredId === category.categoryId && (
                                                <motion.div 
                                                    className="pulse-ring"
                                                    initial={{ scale: 0.8, opacity: 0 }}
                                                    animate={{ scale: 1.2, opacity: 0 }}
                                                    transition={{ duration: 1, repeat: Infinity }}
                                                />
                                            )}
                                        </div>
                                        
                                        <h5 className="card-title fw-bold mb-2 text-dark">
                                            {category.categoryName}
                                        </h5>
                                        
                                        <div className="d-flex align-items-center justify-content-center text-primary mt-auto">
                                            <span className="small fw-semibold">Xem sản phẩm</span>
                                            <motion.div
                                                animate={{ x: hoveredId === category.categoryId ? 5 : 0 }}
                                                transition={{ type: "spring", stiffness: 400 }}
                                            >
                                                <FaChevronRight className="ms-2" size={12} />
                                            </motion.div>
                                        </div>
                                        
                                        {hoveredId === category.categoryId && (
                                            <motion.div 
                                                className="hover-line"
                                                initial={{ width: 0 }}
                                                animate={{ width: '40px' }}
                                                transition={{ duration: 0.3 }}
                                            />
                                        )}
                                    </div>
                                </motion.div>
                            </Link>
                        </motion.div>
                    ))
                )}
            </motion.div>

            {/* View all button */}
            <div className="text-center mt-5 pt-3">
                <Link 
                    to="/products" 
                    className="btn btn-primary btn-lg px-5 py-3 shadow-sm view-all-btn"
                >
                    <span className="d-flex align-items-center justify-content-center">
                        <FaBolt className="me-3" />
                        Khám phá tất cả sản phẩm
                        <FaChevronRight className="ms-3" />
                    </span>
                </Link>
            </div>

            {/* CSS Styles */}
            <style jsx>{`
                .category-section {
                    background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
                    padding: 4rem 0;
                    border-radius: 24px;
                }
                
                .category-card {
                    background: white;
                    border-radius: 20px;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
                    position: relative;
                    z-index: 1;
                    overflow: hidden;
                }
                
                .category-card.hovered {
                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
                    transform: translateY(-5px);
                }
                
                .category-card::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    height: 4px;
                    border-radius: 20px 20px 0 0;
                    background: linear-gradient(90deg, var(--bs-primary), var(--bs-info));
                    opacity: 0;
                    transition: opacity 0.3s ease;
                }
                
                .category-card.hovered::before {
                    opacity: 1;
                }
                
                .category-gradient {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: -1;
                    transition: opacity 0.3s ease;
                }
                
                .icon-container {
                    position: relative;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
                    transition: transform 0.3s ease;
                }
                
                .category-card.hovered .icon-container {
                    transform: scale(1.1) rotate(5deg);
                }
                
                .category-icon {
                    width: 48px;
                    height: 48px;
                }
                
                .pulse-ring {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    border: 2px solid;
                    border-radius: 50%;
                    border-color: inherit;
                }
                
                .hover-line {
                    height: 3px;
                    background: linear-gradient(90deg, var(--bs-primary), var(--bs-info));
                    border-radius: 3px;
                    margin: 8px auto 0;
                }
                
                .see-all-link {
                    color: var(--bs-primary);
                    font-weight: 600;
                    transition: all 0.3s ease;
                }
                
                .see-all-link:hover {
                    transform: translateX(5px);
                    color: var(--bs-info);
                }
                
                .view-all-btn {
                    background: linear-gradient(135deg, var(--bs-primary), var(--bs-info));
                    border: none;
                    border-radius: 12px;
                    transition: all 0.3s ease;
                    position: relative;
                    overflow: hidden;
                }
                
                .view-all-btn::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: -100%;
                    width: 100%;
                    height: 100%;
                    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
                    transition: left 0.7s ease;
                }
                
                .view-all-btn:hover::before {
                    left: 100%;
                }
                
                .view-all-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 10px 25px rgba(var(--bs-primary-rgb), 0.3);
                }
                
                .empty-state {
                    padding: 3rem;
                    background: white;
                    border-radius: 20px;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
                }
                
                .empty-state-icon {
                    opacity: 0.5;
                }
                
                .badge.bg-primary-gradient {
                    background: linear-gradient(135deg, var(--bs-primary), var(--bs-info));
                    padding: 8px 16px;
                    border-radius: 50px;
                    font-size: 0.875rem;
                }
                
                @keyframes shimmer {
                    0% { background-position: -200% 0; }
                    100% { background-position: 200% 0; }
                }
                
                /* Responsive adjustments */
                @media (max-width: 768px) {
                    .category-section {
                        padding: 2rem 0;
                    }
                    
                    .icon-container {
                        width: 80px;
                        height: 80px;
                    }
                    
                    .category-icon {
                        width: 36px;
                        height: 36px;
                    }
                }
            `}</style>
        </section>
    );
};

export default Category;