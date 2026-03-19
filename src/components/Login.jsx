import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

export default function Login() {
  const { t, i18n } = useTranslation();
  const { login, resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // Alterado: agora guardamos a KEY (chave) da tradução, não o texto estático
  const [message, setMessage] = useState({ type: '', key: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', key: '' });
    
    const result = await login(email, password);
    if (!result.success) {
      // Guardamos apenas a chave correspondente no seu JSON de tradução
      const errorKey = result.reason === 'account_inactive' ? 'login_error_inactive' : 'login_error';
      setMessage({ type: 'error', key: errorKey });
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setMessage({ type: 'error', key: 'msg_enter_email' });
      return;
    }
    const result = await resetPassword(email);
    if (result.success) {
      setMessage({ type: 'success', key: 'msg_reset_sent' });
    } else {
      setMessage({ type: 'error', key: 'msg_reset_error' });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans">
      <div className="w-full max-w-md relative">
        <div className="flex justify-center mb-6">
          <div className="flex bg-white rounded-xl p-1 shadow-sm border border-slate-200">
            {['en', 'pt', 'fr', 'de'].map(lang => (
              <button 
                key={lang}
                onClick={() => i18n.changeLanguage(lang)}
                className={`w-8 h-7 rounded-lg text-[10px] font-black uppercase transition-all ${i18n.language === lang ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-10 rounded-3xl shadow-2xl border border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-600"></div>

          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg transform -rotate-6">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
          </div>

          <h2 className="text-3xl font-black text-slate-900 text-center mb-2 tracking-tighter italic">
            {t('login_title')}
          </h2>
          <p className="text-slate-400 text-center text-[10px] mb-8 uppercase font-black tracking-[0.2em]">
            {t('login_subtitle')}
          </p>

          {/* O segredo da atualização dinâmica está aqui: t(message.key) */}
          {message.key && (
            <div className={`mb-6 p-4 border-l-4 text-[10px] font-black uppercase rounded flex items-center gap-3 animate-pulse ${
              message.type === 'success' ? 'bg-green-50 border-green-500 text-green-700' : 'bg-red-50 border-red-500 text-red-700'
            }`}>
              {t(message.key)}
            </div>
          )}

          <div className="space-y-4">
            <input
              type="email"
              placeholder={t('search_placeholder')}
              className="w-full px-4 py-4 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-blue-500 transition-all shadow-inner"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            
            <div className="relative">
              <input
                type="password"
                placeholder="••••••••"
                className="w-full px-4 py-4 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-blue-500 transition-all shadow-inner"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <div className="flex justify-end mt-2">
                <button 
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-[9px] font-black uppercase text-blue-600 hover:text-blue-800 tracking-widest transition-colors"
                >
                  {t('forgot_password')}
                </button>
              </div>
            </div>

            <button className="w-full bg-slate-900 text-white py-4 rounded-xl font-black text-xs uppercase tracking-[0.2em] hover:bg-blue-600 transition-all shadow-xl active:scale-95 mt-4">
              {t('login_title')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}