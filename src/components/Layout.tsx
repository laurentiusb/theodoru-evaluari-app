import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, LayoutDashboard, FileText } from 'lucide-react';
import { motion } from 'motion/react';

export const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="text-xl font-semibold text-slate-800 tracking-tight flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
                TE
              </div>
              Theodoru Evaluări
            </Link>
          </div>
          
          <nav className="flex items-center gap-6">
            {!isAdminRoute && (
              <Link to="/admin" className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">
                Acces Evaluator
              </Link>
            )}
            
            {user && isAdminRoute && (
              <div className="flex items-center gap-4">
                <Link to="/admin" className="text-sm font-medium text-slate-600 hover:text-blue-600 flex items-center gap-1">
                  <LayoutDashboard size={16} />
                  Dashboard
                </Link>
                <button 
                  onClick={logout}
                  className="text-sm font-medium text-red-600 hover:text-red-700 flex items-center gap-1"
                >
                  <LogOut size={16} />
                  Deconectare
                </button>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          <Outlet />
        </motion.div>
      </main>
      
      <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-slate-500">
          &copy; {new Date().getFullYear()} Theodoru Evaluări. Toate drepturile rezervate.
        </div>
      </footer>
    </div>
  );
};
