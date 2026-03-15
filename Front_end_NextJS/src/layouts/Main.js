// Main.jsx
import React from "react";
import { Route, Routes } from "react-router-dom";
import Home from "./Home";
import Login from "../page/account/Login";
import Register from "../page/account/Register";
import ProductLayout from "./ProductLayout";
import ProductDetail from "./ProductDetail";
import ProductList from "../page/product/ProductList";
import ProductGrid from "../page/product/ProductGrid";
import CategoryLayout from "./CategoryLayout";
import CardLayout from "./CartLayout";
import OrderLayout from "./OrderLayout";
import PaymentLayout from "./PaymentLayout";
import Profile from "../profile/Profile";
import ProtectedRoute from "../context/ProtectedRoute";
import ProtectedCheckoutRoute from "../context/ProtectedCheckoutRoute";
import OrderDetailLayout from "./OrderDetailLayout";
import ChatAILayout from "./ChatAILayout";
import PaymentResult from "../page/payment/PaymentResult";
import ProfileEdit from "../profile/ProfileEdit";
import SearchResultsPage from "../page/search/SearchResultsPage";

const Main = () => (
    <main>

        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/product" element={<ProductLayout />} />
            <Route path="/product/:productId" element={<ProductDetail />} />
            <Route path="/product-list" element={<ProductList />} />
            <Route path="/product-grid" element={<ProductGrid />} />

            <Route path="/categories" element={<CategoryLayout />} />

            <Route path="/cart" element={<CardLayout />} />

            <Route path="/payment/result" element={<PaymentResult />} />

            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="/category/:categoryId" element={<SearchResultsPage />} />

            <Route
                path="/orders"
                element={
                    <ProtectedRoute>
                        <OrderLayout />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/orders/:orderId"
                element={
                    <ProtectedRoute>
                        <OrderDetailLayout />
                    </ProtectedRoute>
                }
            />


            <Route
                path="/checkout"
                element={

                    <PaymentLayout />

                }
            />

            {/* Protected Routes */}
            <Route
                path="/profile"
                element={
                    <ProtectedRoute>
                        <Profile />
                    </ProtectedRoute>
                }
            />
            <Route path="/profile/edit" element={<ProfileEdit />} />

            {/* Add more protected routes as needed */}
            {/* 
                <Route 
                    path="/orders" 
                    element={
                        <ProtectedRoute>
                            <OrderLayout />
                        </ProtectedRoute>
                    } 
                />
                */}
        </Routes>
    </main>
);

export default Main;