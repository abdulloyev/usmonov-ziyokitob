import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { ToastContainer } from '../common/ToastContainer';

export const PublicLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-ivory-100 dark:bg-ink-950 text-ink-900 dark:text-ivory-100 selection:bg-copper-500 selection:text-white transition-colors duration-200">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
};
