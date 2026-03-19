import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function AddUserModal({ onClose, onAdd }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({ name: "", email: "", role: "Viewer" });

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd(formData);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-200">
        <div className="bg-blue-600 p-6 flex justify-between items-center">
          <h2 className="text-white font-black uppercase text-xs tracking-widest">
            {t('btn_add_user')}
          </h2>
          <button onClick={onClose} className="text-white/60 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div>
            <label className="text-[9px] font-black uppercase text-slate-400 mb-1 block tracking-widest">Full Name</label>
            <input required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500 transition-all" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
          </div>
          <div>
            <label className="text-[9px] font-black uppercase text-slate-400 mb-1 block tracking-widest">Email Address</label>
            <input required type="email" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500 transition-all" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
          </div>
          <div>
            <label className="text-[9px] font-black uppercase text-slate-400 mb-1 block tracking-widest">Access Role</label>
            <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500 transition-all" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
              <option value="Admin">{t('role_admin')}</option>
              <option value="Editor">{t('role_editor')}</option>
              <option value="Viewer">{t('role_viewer')}</option>
              <option value="Auditor">{t('role_auditor')}</option>
            </select>
          </div>
          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-3 rounded-xl text-[10px] font-black uppercase text-slate-400 hover:bg-slate-50 transition-all">Cancel</button>
            <button type="submit" className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-xl text-[10px] font-black uppercase shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95">Create Identity</button>
          </div>
        </form>
      </div>
    </div>
  );
}