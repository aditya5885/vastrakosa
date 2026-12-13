import React from 'react';
import { Outlet } from 'react-router-dom';
import { StoreProvider } from '../context/StoreContext';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { CartDrawer } from '../components/CartDrawer';
import { QuickViewModal } from '../components/QuickViewModal';
import { LoginModal } from '../components/LoginModal';
import { ToastContainer } from '../components/ToastContainer';
import { ScrollToTop } from '../components/ScrollToTop';
import { FloatingContactButtons } from '../components/FloatingContactButtons';

export const BuyerLayout: React.FC = () => {
  return (
    <StoreProvider>
      <ScrollToTop />
      <div className="min-h-screen bg-[#FAF6EE] text-[#241216] flex flex-col font-sans selection:bg-[#6B1226] selection:text-[#FAF6EE]">
        {/* Floating Glassmorphism Pill Navigation */}
        <Navbar />

        {/* Main Content Area */}
        <main className="flex-grow">
          <Outlet />
        </main>

        {/* Footer */}
        <Footer />

        {/* Floating Phone & WhatsApp Action Buttons */}
        <FloatingContactButtons />

        {/* Shared Interactive Overlays & Drawers */}
        <CartDrawer />
        <QuickViewModal />
        <LoginModal />
        <ToastContainer />
      </div>
    </StoreProvider>
  );
};

export default BuyerLayout;
