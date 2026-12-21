import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';

export const RootLayout: React.FC = () => {
  return (
    <div className="site-shell">
      <Navbar />
      <div className="site-main">
        <Outlet />
      </div>
      <Footer />
    </div>
  );
};
