import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { doc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import { ro } from 'date-fns/locale';
import { ArrowLeft, Trash2, Save, User, Building2, FileText, Phone, Mail, Hash } from 'lucide-react';

export const RequestDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthReady } = useAuth();
  const navigate = useNavigate();
  const [request, setRequest] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isAuthReady && !user) {
      navigate('/admin');
      return;
    }

    const fetchRequest = async () => {
      if (!id || !user) return;
      try {
        const docRef = doc(db, 'requests', id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          setRequest({ id: docSnap.id, ...data });
          setStatus(data.status);
          setNotes(data.notes || '');
        } else {
          navigate('/admin/dashboard');
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `requests/${id}`);
      } finally {
        setLoading(false);
      }
    };

    fetchRequest();
  }, [id, user, isAuthReady, navigate]);

  const handleSave = async () => {
    if (!id) return;
    setIsSaving(true);
    try {
      const docRef = doc(db, 'requests', id);
      await updateDoc(docRef, {
        status,
        notes
      });
      setRequest({ ...request, status, notes });
      alert('Modificările au fost salvate cu succes!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `requests/${id}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id || !window.confirm('Sunteți sigur că doriți să ștergeți această cerere? Acțiunea este ireversibilă.')) return;
    
    try {
      await deleteDoc(doc(db, 'requests', id));
      navigate('/admin/dashboard');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `requests/${id}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!request) return null;

  const date = request.createdAt?.toDate ? request.createdAt.toDate() : new Date();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/admin/dashboard" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">
          <ArrowLeft size={16} />
          Înapoi la Dashboard
        </Link>
        <div className="flex items-center gap-3">
          <button
            onClick={handleDelete}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
          >
            <Trash2 size={16} />
            Șterge
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-70"
          >
            <Save size={16} />
            {isSaving ? 'Se salvează...' : 'Salvează'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Column: Details */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Client Info */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
              <User size={20} className="text-blue-600" />
              Informații Client
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-slate-500 mb-1">Nume / Denumire</div>
                <div className="font-medium text-slate-900">{request.clientName}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Tip Client</div>
                <div className="font-medium text-slate-900 capitalize">{request.clientType}</div>
              </div>
              {request.clientId && (
                <div>
                  <div className="text-xs text-slate-500 mb-1 flex items-center gap-1"><Hash size={12}/> CNP / CUI</div>
                  <div className="font-medium text-slate-900">{request.clientId}</div>
                </div>
              )}
              <div>
                <div className="text-xs text-slate-500 mb-1 flex items-center gap-1"><Phone size={12}/> Telefon</div>
                <a href={`tel:${request.clientPhone}`} className="font-medium text-blue-600 hover:underline">{request.clientPhone}</a>
              </div>
              <div className="sm:col-span-2">
                <div className="text-xs text-slate-500 mb-1 flex items-center gap-1"><Mail size={12}/> Email</div>
                <a href={`mailto:${request.clientEmail}`} className="font-medium text-blue-600 hover:underline">{request.clientEmail}</a>
              </div>
            </div>
          </div>

          {/* Property Info */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
              <Building2 size={20} className="text-blue-600" />
              Detalii Proprietate
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-slate-500 mb-1">Tip Proprietate</div>
                <div className="font-medium text-slate-900">{request.propertyType}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Suprafață</div>
                <div className="font-medium text-slate-900">{request.propertyArea} mp</div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-xs text-slate-500 mb-1">Adresă completă</div>
                <div className="font-medium text-slate-900">{request.propertyAddress}</div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Status & Notes */}
        <div className="space-y-6">
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
              <FileText size={20} className="text-blue-600" />
              Gestiune Cerere
            </h2>
            
            <div className="space-y-4">
              <div>
                <div className="text-xs text-slate-500 mb-1">Data Solicitării</div>
                <div className="font-medium text-slate-900">{format(date, 'dd MMMM yyyy, HH:mm', { locale: ro })}</div>
              </div>

              <div>
                <div className="text-xs text-slate-500 mb-1">Scopul Evaluării</div>
                <div className="font-medium text-slate-900">{request.evaluationPurpose}</div>
              </div>

              <div>
                <label className="block text-xs text-slate-500 mb-1">Status Curent</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white text-sm font-medium"
                >
                  <option value="nou">Nou</option>
                  <option value="in_lucru">În Lucru</option>
                  <option value="finalizat">Finalizat</option>
                  <option value="anulat">Anulat</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-500 mb-1">Notițe Interne / Mesaj Client</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={6}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none text-sm"
                  placeholder="Adăugați notițe despre stadiul evaluării..."
                />
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
