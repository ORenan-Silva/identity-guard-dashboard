import { useState } from 'react';
import { auth, db } from '../firebase';
import { sendPasswordResetEmail, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useTranslation } from 'react-i18next';

export default function AddUserModal({ onClose, onAdd }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Viewer'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Criar a identidade no Firebase Auth com uma senha temporária aleatória
      const tempPassword = Math.random().toString(36).slice(-12) + "Auth@1";
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, tempPassword);
      const newUser = userCredential.user;

      // 2. Criar o perfil de Governança no Firestore usando o UID do Auth
      const userProfile = {
        name: formData.name,
        email: formData.email.toLowerCase(),
        role: formData.role,
        status: 'Active',
        createdAt: serverTimestamp()
      };

      await setDoc(doc(db, "users", newUser.uid), userProfile);

      // 3. Enviar e-mail para o usuário definir a própria senha (Primeiro Login)
      await sendPasswordResetEmail(auth, formData.email);

      // 4. Notificar o App.jsx para gerar o Log de Auditoria
      onAdd(userProfile); 
      onClose();
    } catch (err) {
      console.error(err);
      setError(err.code === 'auth/email-already-in-use' 
        ? 'Este e-mail já está cadastrado no sistema.' 
        : 'Erro ao provisionar usuário. Verifique sua conexão.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#020617]/80 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="bg-blue-600 p-6 text-white">
          <h3 className="font-black uppercase text-xs tracking-[0.2em]">{t('btn_add_user')}</h3>
          <p className="text-blue-100 text-[10px] uppercase font-bold mt-1 tracking-widest">Novo Provisionamento de Identidade</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-4">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-3 text-red-700 text-[10px] font-black uppercase">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Nome Completo</label>
            <input
              type="text"
              required
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500 transition-all"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">E-mail Corporativo</label>
            <input
              type="email"
              required
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500 transition-all"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Atribuição de Função (Role)</label>
            <select
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500 transition-all appearance-none"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            >
              <option value="Admin">Admin</option>
              <option value="Editor">Editor</option>
              <option value="Viewer">Viewer</option>
              <option value="Auditor">Auditor</option>
            </select>
          </div>

          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-[2] bg-blue-600 text-white px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-50"
            >
              {loading ? 'Processando...' : 'Confirmar e Enviar Convite'}
            </button>
          </div>
        </form>
        
        <div className="bg-slate-50 p-4 border-t border-slate-100">
          <p className="text-[8px] text-slate-400 text-center uppercase font-bold tracking-tighter">
            Nota: Um e-mail de definição de senha será enviado automaticamente para o endereço informado.
          </p>
        </div>
      </div>
    </div>
  );
}