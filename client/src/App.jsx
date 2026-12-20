import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import MarketplaceLayout from './layouts/MarketplaceLayout';
import HomePage from './pages/customer/HomePage';
import ExplorePage from './pages/customer/ExplorePage';
import ProductDetailPage from './pages/customer/ProductDetailPage';
import BrandsPage from './pages/customer/BrandsPage';
import BrandStorefrontPage from './pages/customer/BrandStorefrontPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import AccountPage from './pages/customer/AccountPage';
import { DropsPage, DemandConnectPage, GroupBuyingPage } from './pages/customer/CommunityPages';
import { LoginPage, RegisterPage } from './pages/auth/AuthPages';
import VendorDashboard from './pages/vendor/VendorDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MarketplaceLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/product/:slug" element={<ProductDetailPage />} />
            <Route path="/brands" element={<BrandsPage />} />
            <Route path="/brands/:slug" element={<BrandStorefrontPage />} />
            <Route path="/drops" element={<DropsPage />} />
            <Route path="/demand-connect" element={<DemandConnectPage />} />
            <Route path="/group-buying" element={<GroupBuyingPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route path="/vendor/*" element={<VendorDashboard />} />
          <Route path="/admin/*" element={<AdminDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
