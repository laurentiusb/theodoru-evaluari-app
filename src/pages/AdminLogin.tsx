import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogIn, ShieldAlert } from 'lucide-react';

export const AdminLogin: React.FC = () => {
  const { user, isAuthReady, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthReady && user) {
      navigate('/admin/dashboard');
    }
  }, [user, isAuthReady, navigate]);

  if (!isAuthReady) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-12 bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-center">
      <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
        <ShieldAlert size={32} />
      </div>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Acces Securizat</h1>
      <p className="text-slate-600 mb-8">
        Această secțiune este rezervată exclusiv evaluatorilor autorizați.
      </p>
      
      <button
        onClick={loginWithGoogle}
        className="w-full bg-slate-900 text-white py-3 rounded-xl font-medium hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
      >
        <LogIn size={20} />
        Autentificare cu Google
      </button>
    </div>
  );
};
