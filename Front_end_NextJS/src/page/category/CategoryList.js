import React from 'react';

const CategoryCard = ({ category }) => {
    return (
        <div className="col-md-3 mb-4">
            <div className="card card-category h-100 border-0 shadow-sm hover-shadow transition-all">
                <div className="img-wrap position-relative overflow-hidden" style={{ background: category.bgColor }}>
                    <img 
                        src={category.image} 
                        alt={category.name} 
                        className="img-fluid"
                        style={{ 
                            width: '100%', 
                            height: '170px', 
                            objectFit: 'contain',
                            transition: 'transform 0.3s ease'
                        }}
                    />
                    <div className="category-overlay position-absolute top-0 start-0 w-100 h-100 bg-dark opacity-0 transition-opacity"></div>
                </div>
                <div className="card-body">
                    <h4 className="card-title mb-3">
                        <a 
                            href={category.link || '#'} 
                            className="text-dark text-decoration-none hover-primary"
                        >
                            {category.name}
                        </a>
                    </h4>
                    <ul className="list-menu list-unstyled mb-0">
                        {category.subcategories.map((subcat, index) => (
                            <li key={index} className="mb-2">
                                <a 
                                    href={subcat.link || '#'} 
                                    className="text-muted text-decoration-none d-flex align-items-center hover-text-primary"
                                >
                                    <i className="fa fa-angle-right me-2 small"></i>
                                    {subcat.name}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

const CategoryList = () => {
    const categories = [
        {
            id: 1,
            name: "Summer Shirts",
            image: require("../../assets/images/items/1.jpg"),
            bgColor: "#ffd7d7",
            link: "/category/summer-shirts",
            subcategories: [
                { name: "Unisex T-Shirts", link: "/category/t-shirts" },
                { name: "Casual Shirts", link: "/category/casual-shirts" },
                { name: "Scherf Ice Cream", link: "/category/scherf" },
                { name: "Another Category", link: "/category/other" },
                { name: "Great Items Name", link: "/category/great-items" }
            ]
        },
        {
            id: 2,
            name: "Winter Jackets",
            image: require("../../assets/images/items/2.jpg"),
            bgColor: "#FFF68D",
            link: "/category/winter-jackets",
            subcategories: [
                { name: "Leather Jackets", link: "/category/leather-jackets" },
                { name: "Men's Jackets", link: "/category/mens-jackets" },
                { name: "Heating Battery Clothes", link: "/category/heating-clothes" },
                { name: "Jeans Jackets", link: "/category/jeans-jackets" },
                { name: "Great Items Name", link: "/category/great-items" }
            ]
        },
        {
            id: 3,
            name: "Shorts",
            image: require("../../assets/images/items/3.jpg"),
            bgColor: "#bcffb8",
            link: "/category/shorts",
            subcategories: [
                { name: "Jeans Shorts", link: "/category/jeans-shorts" },
                { name: "Swimming Shorts", link: "/category/swimming-shorts" },
                { name: "Another Some Shorts", link: "/category/other-shorts" },
                { name: "Another Category", link: "/category/other" }
            ]
        },
        {
            id: 4,
            name: "Travel Bags",
            image: require("../../assets/images/items/4.jpg"),
            bgColor: "#c9fff3",
            link: "/category/travel-bags",
            subcategories: [
                { name: "Leather Bags", link: "/category/leather-bags" },
                { name: "Cook & Hold Ovens", link: "/category/cook-ovens" },
                { name: "Scherf Ice Cream", link: "/category/scherf" },
                { name: "Another Category", link: "/category/other" },
                { name: "Great Items Name", link: "/category/great-items" }
            ]
        },
        {
            id: 5,
            name: "Great Items",
            image: require("../../assets/images/items/5.jpg"),
            bgColor: "#ddffeb",
            link: "/category/great-items",
            subcategories: [
                { name: "Combi Steamers", link: "/category/combi-steamers" },
                { name: "Cook & Hold Ovens", link: "/category/cook-ovens" },
                { name: "Scherf Ice Cream", link: "/category/scherf" },
                { name: "Another Category", link: "/category/other" },
                { name: "Great Items Name", link: "/category/great-items" }
            ]
        },
        {
            id: 6,
            name: "Kitchen Furniture",
            image: require("../../assets/images/items/6.jpg"),
            bgColor: "#dee4ff",
            link: "/category/kitchen-furniture",
            subcategories: [
                { name: "Combi Steamers", link: "/category/combi-steamers" },
                { name: "Cook & Hold Ovens", link: "/category/cook-ovens" },
                { name: "Scherf Ice Cream", link: "/category/scherf" },
                { name: "Another Category", link: "/category/other" },
                { name: "Great Items Name", link: "/category/great-items" }
            ]
        },
        {
            id: 7,
            name: "Other Great Items",
            image: require("../../assets/images/items/2.jpg"),
            bgColor: "#ddffeb",
            link: "/category/other-great-items",
            subcategories: [
                { name: "Combi Steamers", link: "/category/combi-steamers" },
                { name: "Cook & Hold Ovens", link: "/category/cook-ovens" },
                { name: "Scherf Ice Cream", link: "/category/scherf" },
                { name: "Another Category", link: "/category/other" },
                { name: "Great Items Name", link: "/category/great-items" }
            ]
        },
        {
            id: 8,
            name: "Other Clothes",
            image: require("../../assets/images/items/1.jpg"),
            bgColor: "#dee4ff",
            link: "/category/other-clothes",
            subcategories: [
                { name: "Jeans Shorts", link: "/category/jeans-shorts" },
                { name: "Cook & Hold Ovens", link: "/category/cook-ovens" },
                { name: "Scherf Ice Cream", link: "/category/scherf" },
                { name: "Another Category", link: "/category/other" },
                { name: "Great Items Name", link: "/category/great-items" }
            ]
        }
    ];

    return (
        <section className="section-content padding-y">
            <div className="container">
                <div className="text-center mb-5">
                    <h2 className="section-title mb-3">Shop By Category</h2>
                    <p className="text-muted">Browse our extensive collection of products organized by category</p>
                </div>
                
                <div className="row">
                    {categories.map(category => (
                        <CategoryCard key={category.id} category={category} />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default CategoryList;