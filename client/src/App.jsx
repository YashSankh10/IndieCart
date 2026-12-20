import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import MarketplaceLayout from './layouts/MarketplaceLayout';

const HomePage = lazy(() => import('./pages/customer/HomePage'));
const ExplorePage = lazy(() => import('./pages/customer/ExplorePage'));
const ProductDetailPage = lazy(() => import('./pages/customer/ProductDetailPage'));
const BrandsPage = lazy(() => import('./pages/customer/BrandsPage'));
const BrandStorefrontPage = lazy(() => import('./pages/customer/BrandStorefrontPage'));
const CheckoutPage = lazy(() => import('./pages/customer/CheckoutPage'));
const AccountPage = lazy(() => import('./pages/customer/AccountPage'));
const DropsPage = lazy(() =>
  import('./pages/customer/CommunityPages').then((module) => ({ default: module.DropsPage }))
);
const DemandConnectPage = lazy(() =>
  import('./pages/customer/CommunityPages').then((module) => ({ default: module.DemandConnectPage }))
);
const GroupBuyingPage = lazy(() =>
  import('./pages/customer/CommunityPages').then((module) => ({ default: module.GroupBuyingPage }))
);
const LoginPage = lazy(() =>
  import('./pages/auth/AuthPages').then((module) => ({ default: module.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/auth/AuthPages').then((module) => ({ default: module.RegisterPage }))
);
const VendorDashboard = lazy(() => import('./pages/vendor/VendorDashboard'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Suspense
          fallback={(
            <div
              className="container"
              role="status"
              aria-label="Loading page"
              style={{ padding: '36px 24px' }}
            >
              <div className="skeleton" style={{ height: 320, borderRadius: 24 }} />
            </div>
          )}
        >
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
        </Suspense>
      </BrowserRouter>
    </AppProvider>
  );
}
