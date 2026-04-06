import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { CheckCircle2, Loader2, Building2, User, FileText } from 'lucide-react';

interface FormData {
  clientType: 'fizica' | 'juridica';
  clientName: string;
  clientId: string;
  clientEmail: string;
  clientPhone: string;
  propertyType: string;
  propertyAddress: string;
  propertyArea: number;
  evaluationPurpose: string;
  notes: string;
}

export const ClientForm: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { register, handleSubmit, watch, formState: { errors }, reset } = useForm<FormData>({
    defaultValues: {
      clientType: 'fizica',
      propertyType: 'Apartament',
      evaluationPurpose: 'Garantare împrumut'
    }
  });

  const clientType = watch('clientType');

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      const requestData = {
        ...data,
        propertyArea: Number(data.propertyArea),
        status: 'nou',
        createdAt: serverTimestamp(),
      };
      
      await addDoc(collection(db, 'requests'), requestData);
      
      // Send confirmation email
      try {
        const response = await fetch('/api/send-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            clientEmail: data.clientEmail,
            clientName: data.clientName,
            propertyType: data.propertyType,
            purpose: data.evaluationPurpose,
          }),
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => null);
          console.error('Server returned error for email:', errorData || response.statusText);
          // We still show success for the form submission, but log the email error
        }
      } catch (emailError) {
        console.error('Failed to send confirmation email:', emailError);
      }

      setIsSuccess(true);
      reset();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'requests');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-center">
        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={32} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Cerere trimisă cu succes!</h2>
        <p className="text-slate-600 mb-8">
          Vă mulțumim pentru solicitare. Echipa noastră va analiza datele și vă va contacta în cel mai scurt timp pentru a stabili detaliile evaluării.
        </p>
        <button
          onClick={() => setIsSuccess(false)}
          className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          Trimiteți o nouă cerere
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-900 mb-3">Solicitare Evaluare Imobiliară</h1>
        <p className="text-slate-600">
          Completați formularul de mai jos pentru a iniția o cerere de evaluare. Toate evaluările sunt realizate în conformitate cu Standardele de Evaluare ANEVAR.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 space-y-8">
        
        {/* Client Details Section */}
        <section>
          <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
            <User size={20} className="text-blue-600" />
            Date Client
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Tip Client</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" value="fizica" {...register('clientType')} className="text-blue-600 focus:ring-blue-500" />
                  <span className="text-sm text-slate-700">Persoană Fizică</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" value="juridica" {...register('clientType')} className="text-blue-600 focus:ring-blue-500" />
                  <span className="text-sm text-slate-700">Persoană Juridică</span>
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">
                {clientType === 'fizica' ? 'Nume și Prenume' : 'Denumire Companie'} *
              </label>
              <input
                type="text"
                {...register('clientName', { required: 'Acest câmp este obligatoriu', maxLength: 150 })}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder={clientType === 'fizica' ? 'Ion Popescu' : 'SC Compania SRL'}
              />
              {errors.clientName && <p className="text-red-500 text-xs mt-1">{errors.clientName.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">
                {clientType === 'fizica' ? 'CNP (opțional)' : 'CUI'} {clientType === 'juridica' && '*'}
              </label>
              <input
                type="text"
                {...register('clientId', { 
                  required: clientType === 'juridica' ? 'CUI este obligatoriu' : false,
                  maxLength: 20
                })}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
              {errors.clientId && <p className="text-red-500 text-xs mt-1">{errors.clientId.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Email *</label>
              <input
                type="email"
                {...register('clientEmail', { 
                  required: 'Email-ul este obligatoriu',
                  pattern: { value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, message: 'Email invalid' }
                })}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="email@exemplu.ro"
              />
              {errors.clientEmail && <p className="text-red-500 text-xs mt-1">{errors.clientEmail.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Telefon *</label>
              <input
                type="tel"
                {...register('clientPhone', { required: 'Telefonul este obligatoriu', minLength: 5, maxLength: 20 })}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="07XX XXX XXX"
              />
              {errors.clientPhone && <p className="text-red-500 text-xs mt-1">{errors.clientPhone.message}</p>}
            </div>
          </div>
        </section>

        {/* Property Details Section */}
        <section>
          <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
            <Building2 size={20} className="text-blue-600" />
            Date Proprietate
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Tip Proprietate *</label>
              <select
                {...register('propertyType', { required: true })}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
              >
                <option value="Apartament">Apartament</option>
                <option value="Casă/Vilă">Casă / Vilă</option>
                <option value="Teren liber">Teren liber</option>
                <option value="Spațiu comercial">Spațiu comercial</option>
                <option value="Spațiu industrial/Hala">Spațiu industrial / Hală</option>
                <option value="Clădire birouri">Clădire birouri</option>
                <option value="Proprietate agricolă">Proprietate agricolă</option>
                <option value="Altul">Altul</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Suprafață aproximativă (mp) *</label>
              <input
                type="number"
                step="0.01"
                {...register('propertyArea', { required: 'Suprafața este obligatorie', min: 0 })}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="Ex: 65.5"
              />
              {errors.propertyArea && <p className="text-red-500 text-xs mt-1">{errors.propertyArea.message}</p>}
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="block text-sm font-medium text-slate-700">Adresă completă proprietate *</label>
              <input
                type="text"
                {...register('propertyAddress', { required: 'Adresa este obligatorie', maxLength: 300 })}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="Strada, Număr, Bloc, Scara, Etaj, Ap, Localitate, Județ"
              />
              {errors.propertyAddress && <p className="text-red-500 text-xs mt-1">{errors.propertyAddress.message}</p>}
            </div>
          </div>
        </section>

        {/* Evaluation Details Section */}
        <section>
          <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
            <FileText size={20} className="text-blue-600" />
            Detalii Evaluare
          </h2>
          
          <div className="grid grid-cols-1 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Scopul evaluării (Utilizarea desemnată) *</label>
              <select
                {...register('evaluationPurpose', { required: true })}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
              >
                <option value="Garantare împrumut">Garantare împrumut bancar (GEV 520)</option>
                <option value="Impozitare">Impozitare (GEV 500)</option>
                <option value="Raportare financiară">Raportare financiară (SEV 430)</option>
                <option value="Vânzare/Cumpărare">Vânzare / Cumpărare</option>
                <option value="Informare internă">Informare internă</option>
                <option value="Altul">Altul</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Mesaj / Detalii adiționale (opțional)</label>
              <textarea
                {...register('notes', { maxLength: 2000 })}
                rows={4}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                placeholder="Alte detalii relevante despre proprietate sau cerințe specifice..."
              />
            </div>
          </div>
        </section>

        <div className="pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold text-lg hover:bg-blue-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Se trimite...
              </>
            ) : (
              'Trimite Solicitarea'
            )}
          </button>
          <p className="text-xs text-slate-500 text-center mt-4">
            Prin trimiterea acestui formular sunteți de acord cu prelucrarea datelor cu caracter personal în scopul realizării ofertei și a raportului de evaluare.
          </p>
        </div>
      </form>
    </div>
  );
};
