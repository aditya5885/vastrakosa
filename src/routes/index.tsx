import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { BuyerLayout } from '../layouts/BuyerLayout';
import { HomePage } from '../pages/HomePage';
import {
  RequireApprovedVendor,
  RequireVendorOnboarding,
  RequireVendorStatusGate,
} from './RequireApprovedVendor';
import { RequireAdmin } from './RequireAdmin';
import { RequirePermission } from './RequirePermission';
import { RequireBuyerAuth } from './RequireBuyerAuth';

// Lazy-loaded Buyer Secondary Pages
const ShopPage = lazy(() => import('../pages/ShopPage'));
const ProductDetailsPage = lazy(() => import('../pages/ProductDetailsPage'));
const CheckoutPage = lazy(() => import('../pages/CheckoutPage'));
const OrderSuccessPage = lazy(() => import('../pages/OrderSuccessPage'));
const BuyerAccountPage = lazy(() => import('../pages/BuyerAccountPage'));
const WishlistPage = lazy(() => import('../pages/WishlistPage'));
const ServicesPage = lazy(() => import('../pages/ServicesPage'));
const AboutUsPage = lazy(() => import('../pages/AboutUsPage'));
const ContactUsPage = lazy(() => import('../pages/ContactUsPage'));
const TermsPage = lazy(() => import('../pages/TermsPage'));
const PrivacyPage = lazy(() => import('../pages/PrivacyPage'));

// Lazy-loaded Auth Layouts & Pages
const AuthLayout = lazy(() => import('../layouts/AuthLayout'));
const BuyerLoginPage = lazy(() => import('../features/buyerAuth/pages/BuyerLoginPage'));
const BuyerRegisterPage = lazy(() => import('../features/buyerAuth/pages/BuyerRegisterPage'));
const BuyerForgotPasswordPage = lazy(() => import('../features/buyerAuth/pages/BuyerForgotPasswordPage'));
const BuyerVerifyEmailPage = lazy(() => import('../features/buyerAuth/pages/BuyerVerifyEmailPage'));

// Lazy-loaded Vendor Portal
const VendorLayout = lazy(() => import('../layouts/VendorLayout'));
const VendorRegisterPage = lazy(() => import('../features/auth/pages/VendorRegisterPage'));
const VendorLoginPage = lazy(() => import('../features/auth/pages/VendorLoginPage'));
const VendorVerifyOtpPage = lazy(() => import('../features/auth/pages/VendorVerifyOtpPage'));
const VendorForgotPasswordPage = lazy(() => import('../features/auth/pages/VendorForgotPasswordPage'));
const VendorOnboardingPage = lazy(() => import('../features/onboarding/pages/VendorOnboardingPage'));
const VendorStatusPage = lazy(() => import('../features/onboarding/pages/VendorStatusPage'));
const VendorDashboardPage = lazy(() => import('../features/dashboard/pages/VendorDashboardPage'));
const VendorProductsPage = lazy(() => import('../features/products/pages/VendorProductsPage'));
const VendorProductFormPage = lazy(() => import('../features/products/pages/VendorProductFormPage'));
const VendorOrdersPage = lazy(() => import('../features/vendor/pages/VendorOrdersPage'));
const VendorRentalsPage = lazy(() => import('../features/vendor/pages/VendorRentalsPage'));
const VendorEarningsPage = lazy(() => import('../features/vendor/pages/VendorEarningsPage'));
const VendorServicesPage = lazy(() => import('../features/vendor/pages/VendorServicesPage'));
const VendorReviewsPage = lazy(() => import('../features/vendor/pages/VendorReviewsPage'));
const VendorProfilePage = lazy(() => import('../features/vendor/pages/VendorProfilePage'));
const VendorSupportPage = lazy(() => import('../features/vendor/pages/VendorSupportPage'));

// Lazy-loaded Super Admin Console (keeps heavy charts/recharts/d3 off the storefront!)
const AdminLayout = lazy(() => import('../layouts/AdminLayout'));
const AdminLoginPage = lazy(() => import('../features/admin/pages/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('../features/admin/pages/AdminDashboardPage'));
const AdminRentalsPage = lazy(() => import('../features/admin/pages/AdminRentalsPage'));
const AdminProductReviewsPage = lazy(() => import('../features/admin/pages/AdminProductReviewsPage'));
const AdminProductReviewDetailPage = lazy(() => import('../features/admin/pages/AdminProductReviewDetailPage'));
const AdminCategoriesPage = lazy(() => import('../features/admin/pages/AdminCategoriesPage'));
const AdminCustomersPage = lazy(() => import('../features/admin/pages/AdminCustomersPage'));
const AdminSellersPage = lazy(() => import('../features/admin/pages/AdminSellersPage'));
const AdminStaffPage = lazy(() => import('../features/admin/pages/AdminStaffPage'));
const AdminAuditLogPage = lazy(() => import('../features/admin/pages/AdminAuditLogPage'));
const AdminOrdersPage = lazy(() => import('../features/admin/pages/AdminOrdersPage'));
const AdminFinancePage = lazy(() => import('../features/admin/pages/AdminFinancePage'));
const AdminSettingsPage = lazy(() => import('../features/admin/pages/AdminSettingsPage'));
const AdminSubscriptionsPage = lazy(() => import('../features/admin/pages/AdminSubscriptionsPage'));
const AdminProductsPage = lazy(() => import('../features/admin/pages/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage })));
const AdminCouponsPage = lazy(() => import('../features/admin/pages/AdminCouponsPage').then((m) => ({ default: m.AdminCouponsPage })));
const AdminServicesPage = lazy(() => import('../features/admin/pages/AdminServicesPage'));
const AdminSupportPage = lazy(() => import('../features/admin/pages/AdminSupportPage').then((m) => ({ default: m.AdminSupportPage })));

const PageLoader: React.FC = () => (
  <div className="min-h-[60vh] bg-[#FAF6EE] flex items-center justify-center">
    <div className="w-8 h-8 rounded-full border-2 border-[#C5A15B]/30 border-t-[#541B27] animate-spin" />
  </div>
);

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Buyer Storefront Routes */}
        <Route element={<BuyerLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/products/:id" element={<ProductDetailsPage />} />
          <Route path="/product/:id" element={<ProductDetailsPage />} />
          <Route path="/checkout" element={<RequireBuyerAuth><CheckoutPage /></RequireBuyerAuth>} />
          <Route path="/order-success/:orderId" element={<RequireBuyerAuth><OrderSuccessPage /></RequireBuyerAuth>} />
          <Route path="/account" element={<RequireBuyerAuth><BuyerAccountPage /></RequireBuyerAuth>} />
          <Route path="/account/*" element={<RequireBuyerAuth><BuyerAccountPage /></RequireBuyerAuth>} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/about" element={<AboutUsPage />} />
          <Route path="/contact" element={<ContactUsPage />} />
          <Route path="/cart" element={<Navigate to="/checkout" replace />} />
        </Route>

        {/* Buyer Authentication Routes */}
        <Route path="/login" element={<BuyerLoginPage />} />
        <Route path="/register" element={<BuyerRegisterPage />} />
        <Route path="/forgot-password" element={<BuyerForgotPasswordPage />} />
        <Route path="/verify-email" element={<BuyerVerifyEmailPage />} />

        {/* Vendor Portal Auth Routes */}
        <Route path="/vendor/register" element={<AuthLayout><VendorRegisterPage /></AuthLayout>} />
        <Route path="/vendor/login" element={<AuthLayout><VendorLoginPage /></AuthLayout>} />
        <Route path="/vendor/verify-otp" element={<AuthLayout><VendorVerifyOtpPage /></AuthLayout>} />
        <Route path="/vendor/forgot-password" element={<AuthLayout><VendorForgotPasswordPage /></AuthLayout>} />

        {/* Approved Vendor Portal Protected Routes */}
        <Route
          element={
            <RequireApprovedVendor>
              <VendorLayout />
            </RequireApprovedVendor>
          }
        >
          <Route path="/vendor/dashboard" element={<VendorDashboardPage />} />
          <Route path="/vendor/products" element={<VendorProductsPage />} />
          <Route path="/vendor/products/new" element={<VendorProductFormPage />} />
          <Route path="/vendor/products/:id/edit" element={<VendorProductFormPage />} />
          <Route path="/vendor/services" element={<VendorServicesPage />} />
          <Route path="/vendor/orders" element={<VendorOrdersPage />} />
          <Route path="/vendor/rentals" element={<VendorRentalsPage />} />
          <Route path="/vendor/earnings" element={<VendorEarningsPage />} />
          <Route path="/vendor/reviews" element={<VendorReviewsPage />} />
          <Route path="/vendor/profile" element={<VendorProfilePage />} />
          <Route path="/vendor/settings" element={<Navigate to="/vendor/dashboard" replace />} />
          <Route path="/vendor/support" element={<VendorSupportPage />} />
        </Route>

        <Route
          path="/vendor/onboarding"
          element={
            <RequireVendorOnboarding>
              <AuthLayout>
                <VendorOnboardingPage />
              </AuthLayout>
            </RequireVendorOnboarding>
          }
        />
        <Route
          path="/vendor/status"
          element={
            <RequireVendorStatusGate>
              <AuthLayout>
                <VendorStatusPage />
              </AuthLayout>
            </RequireVendorStatusGate>
          }
        />

        {/* Super Admin Console Routes */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route path="/admin" element={<RequirePermission module="overview"><AdminDashboardPage /></RequirePermission>} />
          <Route path="/admin/rentals" element={<RequirePermission module="orders"><AdminRentalsPage /></RequirePermission>} />
          <Route path="/admin/dashboard" element={<Navigate to="/admin" replace />} />
          <Route path="/admin/people/customers" element={<RequirePermission module="customers"><AdminCustomersPage /></RequirePermission>} />
          <Route path="/admin/people/sellers" element={<RequirePermission module="sellers"><AdminSellersPage /></RequirePermission>} />
          <Route path="/admin/people/sellers/:id" element={<RequirePermission module="sellers"><AdminSellersPage /></RequirePermission>} />
          <Route path="/admin/people/staff" element={<RequirePermission module="staff_roles"><AdminStaffPage /></RequirePermission>} />
          <Route path="/admin/support" element={<RequirePermission module="sellers"><AdminSupportPage /></RequirePermission>} />
          <Route path="/admin/products" element={<RequirePermission module="products"><AdminProductsPage /></RequirePermission>} />
          <Route path="/admin/product-reviews" element={<RequirePermission module="products"><AdminProductReviewsPage /></RequirePermission>} />
          <Route path="/admin/product-reviews/:id" element={<RequirePermission module="products"><AdminProductReviewDetailPage /></RequirePermission>} />
          <Route path="/admin/categories" element={<RequirePermission module="categories"><AdminCategoriesPage /></RequirePermission>} />
          <Route path="/admin/services" element={<RequirePermission module="products"><AdminServicesPage /></RequirePermission>} />
          <Route path="/admin/audit-log" element={<RequirePermission module="audit_log"><AdminAuditLogPage /></RequirePermission>} />
          <Route path="/admin/orders" element={<RequirePermission module="orders"><AdminOrdersPage /></RequirePermission>} />
          <Route path="/admin/finance" element={<RequirePermission module="payouts"><AdminFinancePage /></RequirePermission>} />
          <Route path="/admin/coupons" element={<RequirePermission module="settings"><AdminCouponsPage /></RequirePermission>} />
          <Route path="/admin/subscriptions" element={<RequirePermission module="settings"><AdminSubscriptionsPage /></RequirePermission>} />
          <Route path="/admin/settings" element={<RequirePermission module="settings"><AdminSettingsPage /></RequirePermission>} />
          <Route path="/admin/seller-approvals" element={<Navigate to="/admin/people/sellers" replace />} />
        </Route>

        {/* Legal & Policy Pages */}
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />

        {/* Catch-all redirect to Home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
