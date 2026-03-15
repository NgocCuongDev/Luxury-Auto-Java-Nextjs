import React, { useState } from 'react';

const Subscribe = () => {
    const [email, setEmail] = useState('');
    const [subscribed, setSubscribed] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (email) {
            console.log('Subscribing email:', email);
            // Here you would typically make an API call to subscribe the email
            setSubscribed(true);
            setEmail('');
            
            // Reset subscription status after 5 seconds
            setTimeout(() => {
                setSubscribed(false);
            }, 5000);
        }
    };

    return (
        <section className="padding-y-lg bg-light border-top">
            <div className="container">
                <p className="pb-2 text-center">
                    Delivering the latest product trends and industry news straight to your inbox
                </p>

                {subscribed ? (
                    <div className="row justify-content-md-center">
                        <div className="col-lg-4 col-sm-6">
                            <div className="alert alert-success text-center" role="alert">
                                <i className="fa fa-check-circle fa-2x mb-2"></i>
                                <h5 className="alert-heading">Thank You!</h5>
                                <p>You have successfully subscribed to our newsletter.</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="row justify-content-md-center">
                        <div className="col-lg-4 col-sm-6">
                            <form className="form-row" onSubmit={handleSubmit}>
                                <div className="col-8">
                                    <input 
                                        className="form-control" 
                                        placeholder="Your Email" 
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                                {/* col.// */}
                                <div className="col-4">
                                    <button type="submit" className="btn btn-block btn-warning">
                                        <i className="fa fa-envelope"></i> Subscribe
                                    </button>
                                </div>
                                {/* col.// */}
                            </form>
                            <small className="form-text text-muted">
                                We'll never share your email address with a third-party.
                            </small>
                        </div>
                        {/* col-md-6.// */}
                    </div>
                )}
            </div>
        </section>
    );
};

export default Subscribe;