//index.js
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { CheckoutProvider } from './context/CheckoutContext';
import { CouponProvider } from './context/CouponContext';


const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <BrowserRouter>
    <AuthProvider >
      <CartProvider >
        <CouponProvider >
        <CheckoutProvider >
          <App />
        </CheckoutProvider>
        </CouponProvider>
      </CartProvider>
    </AuthProvider>
  </BrowserRouter>
);
