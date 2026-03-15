import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaBars, FaTh } from "react-icons/fa";

const ProductList = () => {
    // State for filters
    const [filters, setFilters] = useState({
        productTypes: [],
        brands: {
            Adidas: true,
            Nike: true,
            "The Noth Face": true,
            "The cat": true,
            Honda: false
        },
        priceRange: { min: 0, max: 10000 },
        sizes: [],
        condition: 'any'
    });

    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
    const [sortBy, setSortBy] = useState('latest');
    const [currentPage, setCurrentPage] = useState(1);
    const navigate = useNavigate();

    // Product data
    const products = [
        {
            id: 1,
            name: "Hot sale unisex New Design Shirt",
            image: require("../../assets/images/items/1.jpg"),
            badge: "NEW",
            rating: 100,
            ratingScore: "9/10",
            verified: true,
            years: 5,
            reviews: 80,
            country: "Russia",
            description: "Take it as demo specs, ipsum dolor sit amet, consectetuer adipiscing elit, Lorem ipsum dolor sit amet, consectetuer adipiscing elit...",
            price: "$25.00-$40.00",
            priceUnit: "per item",
            shipping: "Paid shipping",
            company: "Grand textile Co"
        },
        {
            id: 2,
            name: "High Quality Winter PU Rain Jacket",
            image: require("../../assets/images/items/2.jpg"),
            badge: null,
            rating: 80,
            ratingScore: "7/10",
            verified: true,
            years: 2,
            reviews: 30,
            country: "Japan",
            description: "Take it as demo specs, ipsum dolor sit amet, consectetuer adipiscing elit, Lorem ipsum dolor sit amet, consectetuer adipiscing elit...",
            price: "$65.00-$70.00",
            priceUnit: "per item",
            shipping: "Free shipping",
            company: "Guangzhou textile Ltd"
        },
        {
            id: 3,
            name: "Great product name goes here",
            image: require("../../assets/images/items/3.jpg"),
            badge: null,
            rating: 20,
            ratingScore: "2/10",
            verified: true,
            years: 4,
            reviews: 60,
            country: "China",
            description: "Take it as demo specs, ipsum dolor sit amet, consectetuer adipiscing elit, Lorem ipsum dolor sit amet, consectetuer adipiscing elit...",
            price: "$325.00-$390.00",
            priceUnit: "per bag",
            shipping: "Free shipping",
            company: "Guangzhou Electronic Co"
        },
        {
            id: 4,
            name: "Best demo clothe with latest Fashion",
            image: require("../../assets/images/items/4.jpg"),
            badge: null,
            rating: 50,
            ratingScore: "5/10",
            verified: true,
            years: 4,
            reviews: 60,
            country: "China",
            description: "Take it as demo specs, ipsum dolor sit amet, consectetuer adipiscing elit, Lorem ipsum dolor sit amet, consectetuer adipiscing elit...",
            price: "$325.00-$390.00",
            priceUnit: "per bag",
            shipping: "Free shipping",
            company: "Guangzhou Electronic Co"
        },
        {
            id: 5,
            name: "Great product name goes here",
            image: require("../../assets/images/items/3.jpg"),
            badge: null,
            rating: 80,
            ratingScore: "7/10",
            verified: true,
            years: 4,
            reviews: 60,
            country: "China",
            description: "Take it as demo specs, ipsum dolor sit amet, consectetuer adipiscing elit, Lorem ipsum dolor sit amet, consectetuer adipiscing elit...",
            price: "$325.00-$390.00",
            priceUnit: "per bag",
            shipping: "Free shipping",
            company: "Guangzhou Electronic Co"
        }
    ];

    // Filter options
    const productTypes = ["Shorts", "Trousers", "Sweaters", "Clothes", "Home items", "Jackets", "Somethings"];
    const sizes = ["XS", "SM", "LG", "XXL"];
    const conditions = [
        { value: "any", label: "Any condition" },
        { value: "new", label: "Brand new" },
        { value: "used", label: "Used items" },
        { value: "old", label: "Very old" }
    ];

    // Handle filter changes
    const handleBrandChange = (brand) => {
        setFilters(prev => ({
            ...prev,
            brands: {
                ...prev.brands,
                [brand]: !prev.brands[brand]
            }
        }));
    };

    const handleSizeChange = (size) => {
        setFilters(prev => ({
            ...prev,
            sizes: prev.sizes.includes(size)
                ? prev.sizes.filter(s => s !== size)
                : [...prev.sizes, size]
        }));
    };

    const handleConditionChange = (condition) => {
        setFilters(prev => ({ ...prev, condition }));
    };

    const handlePriceRangeChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            priceRange: {
                ...prev.priceRange,
                [name]: parseInt(value) || 0
            }
        }));
    };

    const handleApplyPriceFilter = () => {
        console.log("Applied price filter:", filters.priceRange);
    };

    // Filter Group Component
    const FilterGroup = ({ title, children, collapseId }) => {
        const [isOpen, setIsOpen] = useState(true);

        return (
            <article className="filter-group mb-3">
                <h6 className="title">
                    <button
                        className="btn btn-link dropdown-toggle p-0 text-dark font-weight-bold"
                        onClick={() => setIsOpen(!isOpen)}
                        type="button"
                        style={{ textDecoration: 'none' }}
                    >
                        {title}
                    </button>
                </h6>
                <div className={`filter-content ${isOpen ? 'show' : 'collapse'}`} id={collapseId}>
                    <div className="inner pt-2">
                        {children}
                    </div>
                </div>
            </article>
        );
    };

    // Product Card Component for List View
    const ProductCardList = ({ product }) => (
        <article className="card card-product-list mb-4">
            <div className="row no-gutters">
                <aside className="col-md-3">
                    <div className="img-wrap position-relative">
                        {product.badge && (
                            <span className="badge badge-danger position-absolute" style={{ top: '10px', left: '10px' }}>
                                {product.badge}
                            </span>
                        )}
                        <img src={product.image} alt={product.name} className="img-fluid rounded" />
                    </div>
                </aside>
                <div className="col-md-6">
                    <div className="info-main p-3">
                        <a href="#" className="h5 title mb-2 d-block">{product.name}</a>

                        <div className="rating-wrap mb-2">
                            <div className="stars-rating d-inline-block">
                                <div className="stars-active" style={{ width: `${product.rating}%` }}>
                                    {[...Array(5)].map((_, i) => (
                                        <i key={i} className="fa fa-star text-warning"></i>
                                    ))}
                                </div>
                                <div className="stars-inactive">
                                    {[...Array(5)].map((_, i) => (
                                        <i key={i} className="fa fa-star text-light"></i>
                                    ))}
                                </div>
                            </div>
                            <span className="label-rating ml-2">{product.ratingScore}</span>
                        </div>

                        <div className="tags mb-3">
                            {product.verified && (
                                <span className="tag mr-2">
                                    <i className="fa fa-check text-success"></i> Verified
                                </span>
                            )}
                            <span className="tag mr-2">{product.years} Years</span>
                            <span className="tag mr-2">{product.reviews} reviews</span>
                            <span className="tag">{product.country}</span>
                        </div>

                        <p className="text-muted mb-3">{product.description}</p>
                    </div>
                </div>
                <aside className="col-md-3">
                    <div className="info-aside p-3">
                        <div className="price-wrap mb-3">
                            <span className="h5 price d-block">{product.price}</span>
                            <small className="text-muted">/{product.priceUnit}</small>
                        </div>

                        <div className={`mb-3 ${product.shipping === 'Free shipping' ? 'text-success' : 'text-warning'}`}>
                            <i className="fa fa-shipping-fast mr-1"></i>
                            {product.shipping}
                        </div>

                        <p className="text-muted mb-3">{product.company}</p>

                        <div className="mb-3">
                            <a href="#" className="btn btn-outline-primary btn-sm mr-2">
                                <i className="fa fa-envelope mr-1"></i> Contact
                            </a>
                            <a href="#" className="btn btn-light btn-sm">
                                <i className="fa fa-heart mr-1"></i> Save
                            </a>
                        </div>

                        <div className="form-check">
                            <input type="checkbox" className="form-check-input" id={`compare-${product.id}`} />
                            <label className="form-check-label" htmlFor={`compare-${product.id}`}>
                                Add to compare
                            </label>
                        </div>
                    </div>
                </aside>
            </div>
        </article>
    );

    return (
        <section className="section-content padding-y">
            <div className="container">
                {/* Breadcrumb */}
                <div className="card mb-3">
                    <div className="card-body">
                        <nav aria-label="breadcrumb">
                            <ol className="breadcrumb mb-0">
                                <li className="breadcrumb-item"><a href="#">Home</a></li>
                                <li className="breadcrumb-item"><a href="#">Category name</a></li>
                                <li className="breadcrumb-item active" aria-current="page">Item details</li>
                            </ol>
                        </nav>
                    </div>
                </div>

                <div className="row">
                    {/* Filters Sidebar */}
                    <aside className="col-md-2">
                        <FilterGroup title="Product type" collapseId="collapse_1">
                            <ul className="list-unstyled mb-0">
                                {productTypes.map((type, index) => (
                                    <li key={index} className="mb-1">
                                        <a href="#" className="text-dark">
                                            {type}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </FilterGroup>

                        <FilterGroup title="Brands" collapseId="collapse_2">
                            {Object.entries(filters.brands).map(([brand, checked]) => (
                                <div key={brand} className="custom-control custom-checkbox mb-2">
                                    <input
                                        type="checkbox"
                                        className="custom-control-input"
                                        id={`brand-${brand}`}
                                        checked={checked}
                                        onChange={() => handleBrandChange(brand)}
                                    />
                                    <label className="custom-control-label d-flex justify-content-between" htmlFor={`brand-${brand}`}>
                                        {brand}
                                        <span className="badge badge-light badge-pill">120</span>
                                    </label>
                                </div>
                            ))}
                        </FilterGroup>

                        <FilterGroup title="Price range" collapseId="collapse_3">
                            <input
                                type="range"
                                className="custom-range mb-3"
                                min="0"
                                max="10000"
                                value={filters.priceRange.max}
                                onChange={(e) => handlePriceRangeChange({ target: { name: 'max', value: e.target.value } })}
                            />
                            <div className="form-row">
                                <div className="form-group col-6">
                                    <label className="small">Min</label>
                                    <input
                                        type="number"
                                        className="form-control form-control-sm"
                                        value={filters.priceRange.min}
                                        name="min"
                                        onChange={handlePriceRangeChange}
                                    />
                                </div>
                                <div className="form-group col-6">
                                    <label className="small">Max</label>
                                    <input
                                        type="number"
                                        className="form-control form-control-sm"
                                        value={filters.priceRange.max}
                                        name="max"
                                        onChange={handlePriceRangeChange}
                                    />
                                </div>
                            </div>
                            <button className="btn btn-primary btn-sm btn-block" onClick={handleApplyPriceFilter}>
                                Apply
                            </button>
                        </FilterGroup>

                        <FilterGroup title="Sizes" collapseId="collapse_4">
                            <div className="d-flex flex-wrap">
                                {sizes.map((size) => (
                                    <div key={size} className="mb-2 mr-2">
                                        <input
                                            type="checkbox"
                                            className="d-none"
                                            id={`size-${size}`}
                                            checked={filters.sizes.includes(size)}
                                            onChange={() => handleSizeChange(size)}
                                        />
                                        <label
                                            htmlFor={`size-${size}`}
                                            className={`btn btn-sm ${filters.sizes.includes(size) ? 'btn-primary' : 'btn-outline-secondary'}`}
                                            style={{ minWidth: '40px' }}
                                        >
                                            {size}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </FilterGroup>

                        <FilterGroup title="Condition" collapseId="collapse_5">
                            {conditions.map((cond) => (
                                <div key={cond.value} className="custom-control custom-radio mb-2">
                                    <input
                                        type="radio"
                                        className="custom-control-input"
                                        id={`condition-${cond.value}`}
                                        name="condition"
                                        checked={filters.condition === cond.value}
                                        onChange={() => handleConditionChange(cond.value)}
                                    />
                                    <label className="custom-control-label" htmlFor={`condition-${cond.value}`}>
                                        {cond.label}
                                    </label>
                                </div>
                            ))}
                        </FilterGroup>
                    </aside>

                    {/* Main Content */}
                    <main className="col-md-10">
                        {/* Header with sort and view options */}
                        <header className="mb-4">
                            <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center">
                                <strong className="mb-2 mb-md-0">{products.length} Items found</strong>

                                <div className="d-flex align-items-center">
                                    <select
                                        className="form-control form-control-sm mr-3"
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value)}
                                        style={{ width: 'auto' }}
                                    >
                                        <option value="latest">Latest items</option>
                                        <option value="trending">Trending</option>
                                        <option value="popular">Most Popular</option>
                                        <option value="cheapest">Cheapest</option>
                                    </select>

                                    <div className="btn-group" role="group">
                                        <button
                                            type="button"
                                            className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-light'}`}
                                            onClick={() => {
                                                setViewMode('grid');
                                                navigate('/product-grid'); // Điều hướng đến route khác
                                            }}
                                            title="Grid view"
                                        >
                                             <FaTh />
                                        </button>
                                        <button
                                            type="button"
                                            className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-light'}`}
                                            onClick={() => {
                                                setViewMode('list');
                                                navigate('/product-list'); // Điều hướng đến route khác
                                            }}
                                            title="List view"
                                        >
                                             <FaBars />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </header>

                        {/* Products List */}
                        <div className="products-container">
                            {products.map(product => (
                                <ProductCardList key={product.id} product={product} />
                            ))}
                        </div>

                        {/* Pagination */}
                        <nav className="mt-4" aria-label="Page navigation">
                            <ul className="pagination justify-content-center">
                                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                    <button
                                        className="page-link"
                                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                    >
                                        Previous
                                    </button>
                                </li>
                                {[1, 2, 3, 4, 5].map(page => (
                                    <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                                        <button
                                            className="page-link"
                                            onClick={() => setCurrentPage(page)}
                                        >
                                            {page}
                                        </button>
                                    </li>
                                ))}
                                <li className={`page-item ${currentPage === 5 ? 'disabled' : ''}`}>
                                    <button
                                        className="page-link"
                                        onClick={() => setCurrentPage(prev => Math.min(5, prev + 1))}
                                    >
                                        Next
                                    </button>
                                </li>
                            </ul>
                        </nav>

                        {/* Feedback */}
                        <div className="box text-center p-4 bg-light rounded mt-4">
                            <p className="mb-3">Did you find what you were looking for？</p>
                            <div className="btn-group" role="group">
                                <button type="button" className="btn btn-light mr-2">Yes</button>
                                <button type="button" className="btn btn-light">No</button>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </section>
    );
};

export default ProductList;