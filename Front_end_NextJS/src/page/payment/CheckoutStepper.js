// src/components/checkout/CheckoutStepper.js
import React from 'react';

const CheckoutStepper = ({ currentStep }) => {
    const steps = [
        { number: 1, title: 'Thông tin giao hàng', icon: 'fa-user' },
        { number: 2, title: 'Phương thức thanh toán', icon: 'fa-credit-card' },
        { number: 3, title: 'Xác nhận đơn hàng', icon: 'fa-check-circle' },
        { number: 4, title: 'Hoàn tất', icon: 'fa-gift' }
    ];

    return (
        <div className="stepper-wrapper mb-5">
            <div className="stepper d-flex justify-content-between">
                {steps.map((step, index) => (
                    <div key={step.number} className="step d-flex flex-column align-items-center">
                        <div className={`step-icon ${currentStep >= step.number ? 'active' : ''} 
                            ${currentStep > step.number ? 'completed' : ''}`}>
                            {currentStep > step.number ? (
                                <i className="fas fa-check"></i>
                            ) : (
                                <i className={`fas ${step.icon}`}></i>
                            )}
                            <span className="step-number">{step.number}</span>
                        </div>
                        <div className="step-title mt-2">
                            <span className={currentStep >= step.number ? 'text-primary font-weight-bold' : 'text-muted'}>
                                {step.title}
                            </span>
                        </div>
                        {index < steps.length - 1 && (
                            <div className={`step-line ${currentStep > step.number ? 'active' : ''}`}></div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CheckoutStepper;