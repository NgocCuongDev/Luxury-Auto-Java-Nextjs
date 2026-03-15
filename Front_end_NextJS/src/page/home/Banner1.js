import React from 'react';

const Banner1 = () => {
    return (
        <section className="padding-bottom">
            <div className="row">
                <aside className="col-md-6">
                    <div className="card card-banner-lg bg-dark">
                        <img src={require("../../assets/images/banners/banner4.jpg")} className="card-img opacity" alt="Big Deal on Clothes" />
                        <div className="card-img-overlay text-white">
                            <h2 className="card-title">Big Deal on Clothes</h2>
                            <p className="card-text" style={{ maxWidth: "80%" }}>
                                This is a wider card with text below and Lorem ipsum dolor sit amet, consectetur adipisicing elit. Illo ab quae nihil praesentium impedit libero possimus id vero
                            </p>
                            <a href="#" className="btn btn-light">Discover</a>
                        </div>
                    </div>
                </aside>
                <div className="col-md-6">
                    <div className="card card-banner-lg bg-dark">
                        <img src={require("../../assets/images/banners/banner5.jpg")} className="card-img opacity" alt="Great Bundle for You" />
                        <div className="card-img-overlay text-white">
                            <h2 className="card-title">Great Bundle for You</h2>
                            <p className="card-text" style={{ maxWidth: "80%" }}>
                                Card with text below and Lorem ipsum dolor sit amet, consectetur adipisicing elit. Illo ab quae nihil praesentium impedit libero possimus id vero
                            </p>
                            <a href="#" className="btn btn-light">Discover</a>
                        </div>
                    </div>
                </div>
                {/* col.// */}
            </div>
            {/* row.// */}
        </section>
    );
};

export default Banner1;