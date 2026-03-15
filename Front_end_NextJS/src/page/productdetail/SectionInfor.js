import React, { useState, useEffect } from 'react';
import { FaCheck, FaDownload, FaFilePdf, FaFileWord, FaFileExcel } from 'react-icons/fa';

const SectionInfor = ({ product, getImageUrl }) => {
  const [activeTab, setActiveTab] = useState('description');
  const [specifications, setSpecifications] = useState([]);
  const [features, setFeatures] = useState([]);

  useEffect(() => {
    if (product) {
      // Generate specifications based on product
      const specs = [
        {
          category: "Thông số cơ bản",
          items: [
            { key: "Mã sản phẩm", value: `SP-${product.productId.toString().padStart(6, '0')}` },
            { key: "Thương hiệu", value: product.productName.includes('Iphone') ? 'Apple' : 
                                        product.productName.includes('Samsung') ? 'Samsung' : 
                                        product.productName.includes('Xiaomi') ? 'Xiaomi' : 'Unknown' },
            { key: "Xuất xứ", value: product.productName.includes('Iphone') ? 'USA' : 
                                      product.productName.includes('Samsung') ? 'Hàn Quốc' : 
                                      product.productName.includes('Xiaomi') ? 'Trung Quốc' : 'N/A' }
          ]
        },
        {
          category: "Thông tin giá",
          items: [
            { key: "Giá gốc", value: product.price.toLocaleString('vi-VN') + ' VND' },
            { key: "Giảm giá", value: `${product.discount}%` },
            { key: "Giá khuyến mãi", value: (product.price - (product.price * product.discount / 100)).toLocaleString('vi-VN') + ' VND' }
          ]
        }
      ];

      // Generate features
      const feat = [
        "Thiết kế sang trọng, hiện đại",
        "Chất liệu cao cấp, bền bỉ",
        "Hiệu suất mạnh mẽ, ổn định",
        "Tiết kiệm năng lượng",
        "Bảo hành chính hãng 12 tháng",
        "Hỗ trợ kỹ thuật 24/7"
      ];

      setSpecifications(specs);
      setFeatures(feat);
    }
  }, [product]);

  if (!product) return null;

  const videos = [
    {
      id: 1,
      image: require("../../assets/images/posts/3.jpg"),
      title: "Hướng dẫn sử dụng sản phẩm",
      description: "Video hướng dẫn chi tiết cách sử dụng sản phẩm hiệu quả nhất"
    },
    {
      id: 2,
      image: require("../../assets/images/posts/2.jpg"),
      title: "Đánh giá chi tiết sản phẩm",
      description: "Đánh giá chuyên sâu về tính năng và hiệu suất"
    },
    {
      id: 3,
      image: require("../../assets/images/posts/1.jpg"),
      title: "Mẹo và thủ thuật sử dụng",
      description: "Các mẹo nhỏ giúp tối ưu hóa trải nghiệm sản phẩm"
    }
  ];

  const files = [
    { name: "Hướng dẫn sử dụng.pdf", icon: <FaFilePdf className="text-danger" />, size: "2.5 MB" },
    { name: "Thông số kỹ thuật.docx", icon: <FaFileWord className="text-primary" />, size: "1.8 MB" },
    { name: "Bảng giá.xlsx", icon: <FaFileExcel className="text-success" />, size: "1.2 MB" }
  ];

  return (
    <section className="section-name padding-y bg-light">
      <div className="container">
        {/* Tab Navigation */}
        <ul className="nav nav-tabs mb-4" id="productTab" role="tablist">
          <li className="nav-item">
            <button 
              className={`nav-link ${activeTab === 'description' ? 'active' : ''}`}
              onClick={() => setActiveTab('description')}
            >
              Mô tả chi tiết
            </button>
          </li>
          <li className="nav-item">
            <button 
              className={`nav-link ${activeTab === 'specs' ? 'active' : ''}`}
              onClick={() => setActiveTab('specs')}
            >
              Thông số kỹ thuật
            </button>
          </li>
          <li className="nav-item">
            <button 
              className={`nav-link ${activeTab === 'files' ? 'active' : ''}`}
              onClick={() => setActiveTab('files')}
            >
              Tài liệu
            </button>
          </li>
          <li className="nav-item">
            <button 
              className={`nav-link ${activeTab === 'reviews' ? 'active' : ''}`}
              onClick={() => setActiveTab('reviews')}
            >
              Đánh giá
            </button>
          </li>
        </ul>

        {/* Tab Content */}
        <div className="tab-content" id="productTabContent">
          {/* Description Tab */}
          {activeTab === 'description' && (
            <div className="row">
              <div className="col-md-8">
                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-body">
                    <h5 className="card-title font-weight-bold mb-4">Mô tả sản phẩm</h5>
                    <div className="product-description-content">
                      <p className="mb-4">
                        {product.description || 'Sản phẩm chất lượng cao với đầy đủ tính năng hiện đại. Được thiết kế để mang lại trải nghiệm tốt nhất cho người dùng.'}
                      </p>
                      
                      <h6 className="font-weight-bold mb-3">Tính năng nổi bật:</h6>
                      <ul className="list-check list-unstyled mb-4">
                        {features.map((feature, index) => (
                          <li key={index} className="mb-2 d-flex align-items-center">
                            <FaCheck className="text-success mr-2" />
                            {feature}
                          </li>
                        ))}
                      </ul>

                      <div className="row mb-4">
                        <div className="col-md-6 mb-3">
                          <img 
                            src={getImageUrl(product.image)} 
                            alt={`${product.productName} - 1`}
                            className="img-fluid rounded shadow-sm"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = require("../../assets/images/items/15.jpg");
                            }}
                          />
                        </div>
                        <div className="col-md-6 mb-3">
                          <img 
                            src={require("../../assets/images/items/15-2.jpg")}
                            alt={`${product.productName} - 2`}
                            className="img-fluid rounded shadow-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-md-4">
                {/* Files Section */}
                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-body">
                    <h5 className="card-title font-weight-bold mb-3">
                      <FaDownload className="mr-2" /> Tài liệu
                    </h5>
                    <p className="text-muted small mb-3">
                      Tải về các tài liệu liên quan đến sản phẩm
                    </p>
                    
                    <div className="files-list">
                      {files.map((file, index) => (
                        <div key={index} className="d-flex align-items-center justify-content-between p-3 border rounded mb-2">
                          <div className="d-flex align-items-center">
                            <div className="mr-3">
                              {file.icon}
                            </div>
                            <div>
                              <div className="font-weight-bold">{file.name}</div>
                              <small className="text-muted">{file.size}</small>
                            </div>
                          </div>
                          <button className="btn btn-sm btn-outline-primary">
                            <FaDownload />
                          </button>
                        </div>
                      ))}
                    </div>

                    <button className="btn btn-primary btn-block mt-3">
                      <FaDownload className="mr-2" />
                      Tải tất cả tài liệu
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Specifications Tab */}
          {activeTab === 'specs' && (
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h5 className="card-title font-weight-bold mb-4">Thông số kỹ thuật chi tiết</h5>
                
                <div className="table-responsive">
                  <table className="table table-bordered table-hover">
                    <tbody>
                      {specifications.map((section, sectionIndex) => (
                        <React.Fragment key={sectionIndex}>
                          <tr className="table-primary">
                            <th colSpan="2" className="text-center py-3">
                              {section.category}
                            </th>
                          </tr>
                          {section.items.map((item, itemIndex) => (
                            <tr key={itemIndex}>
                              <td className="text-muted" style={{width: '40%'}}>{item.key}</td>
                              <td className="font-weight-bold">{item.value}</td>
                            </tr>
                          ))}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Files Tab */}
          {activeTab === 'files' && (
            <div className="row">
              <div className="col-md-8">
                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-body">
                    <h5 className="card-title font-weight-bold mb-4">Video hướng dẫn</h5>
                    
                    <div className="row">
                      {videos.map(video => (
                        <div key={video.id} className="col-md-6 mb-4">
                          <div className="card border-0 shadow-sm h-100">
                            <img 
                              src={video.image} 
                              className="card-img-top" 
                              alt={video.title}
                              style={{height: '180px', objectFit: 'cover'}}
                            />
                            <div className="card-body">
                              <h6 className="card-title font-weight-bold">{video.title}</h6>
                              <p className="card-text text-muted small">{video.description}</p>
                              <button className="btn btn-primary btn-sm">
                                Xem video
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-md-4">
                <div className="card border-0 shadow-sm">
                  <div className="card-body">
                    <h5 className="card-title font-weight-bold mb-3">Tải xuống</h5>
                    
                    <div className="list-group">
                      {files.map((file, index) => (
                        <a 
                          key={index}
                          href="#" 
                          className="list-group-item list-group-item-action d-flex align-items-center"
                        >
                          <div className="mr-3">
                            {file.icon}
                          </div>
                          <div className="flex-fill">
                            <div className="font-weight-bold">{file.name}</div>
                            <small className="text-muted">{file.size}</small>
                          </div>
                          <FaDownload className="text-muted" />
                        </a>
                      ))}
                    </div>

                    <button className="btn btn-primary btn-block mt-3">
                      <FaDownload className="mr-2" />
                      Tải tất cả file
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Reviews Tab */}
          {activeTab === 'reviews' && (
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h5 className="card-title font-weight-bold mb-4">Đánh giá sản phẩm</h5>
                
                <div className="text-center py-5">
                  <div className="display-4 text-muted mb-3">4.5/5.0</div>
                  <div className="text-warning mb-3">
                    {[...Array(5)].map((_, i) => (
                      <i key={i} className={`fa ${i < 4 ? 'fa-star' : 'fa-star-half-alt'}`}></i>
                    ))}
                  </div>
                  <p className="text-muted">Dựa trên 132 đánh giá</p>
                  <button className="btn btn-primary">Viết đánh giá</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default SectionInfor;