import React, { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { format } from 'date-fns';
import { ro } from 'date-fns/locale';
import { FileText, Clock, CheckCircle2, XCircle, ChevronRight } from 'lucide-react';

interface EvaluationRequest {
  id: string;
  clientName: string;
  clientType: string;
  propertyType: string;
  propertyAddress: string;
  evaluationPurpose: string;
  status: string;
  createdAt: any;
}

const statusConfig: Record<string, { label: string, color: string, icon: React.ReactNode }> = {
  nou: { label: 'Nou', color: 'bg-blue-100 text-blue-700', icon: <FileText size={14} /> },
  in_lucru: { label: 'În Lucru', color: 'bg-amber-100 text-amber-700', icon: <Clock size={14} /> },
  finalizat: { label: 'Finalizat', color: 'bg-green-100 text-green-700', icon: <CheckCircle2 size={14} /> },
  anulat: { label: 'Anulat', color: 'bg-red-100 text-red-700', icon: <XCircle size={14} /> },
};

export const AdminDashboard: React.FC = () => {
  const { user, isAuthReady } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState<EvaluationRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthReady && !user) {
      navigate('/admin');
      return;
    }

    if (!user) return;

    const q = query(collection(db, 'requests'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reqs: EvaluationRequest[] = [];
      snapshot.forEach((doc) => {
        reqs.push({ id: doc.id, ...doc.data() } as EvaluationRequest);
      });
      setRequests(reqs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'requests');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, isAuthReady, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Cereri</h1>
        <div className="text-sm text-slate-500">
          Total cereri: <span className="font-semibold text-slate-900">{requests.length}</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-sm text-slate-600">
                <th className="px-6 py-4 font-medium">Dată</th>
                <th className="px-6 py-4 font-medium">Client</th>
                <th className="px-6 py-4 font-medium">Proprietate</th>
                <th className="px-6 py-4 font-medium">Scop</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Acțiuni</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    Nu există nicio cerere momentan.
                  </td>
                </tr>
              ) : (
                requests.map((req) => {
                  const status = statusConfig[req.status] || statusConfig['nou'];
                  const date = req.createdAt?.toDate ? req.createdAt.toDate() : new Date();
                  
                  return (
                    <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">
                        {format(date, 'dd MMM yyyy', { locale: ro })}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-900">{req.clientName}</div>
                        <div className="text-xs text-slate-500 capitalize">{req.clientType}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-900">{req.propertyType}</div>
                        <div className="text-xs text-slate-500 truncate max-w-xs" title={req.propertyAddress}>
                          {req.propertyAddress}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {req.evaluationPurpose}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                          {status.icon}
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link 
                          to={`/admin/requests/${req.id}`}
                          className="inline-flex items-center justify-center p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <ChevronRight size={20} />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
