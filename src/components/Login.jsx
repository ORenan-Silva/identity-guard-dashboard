import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

export default function Login() {
  const { t, i18n } = useTranslation();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorKey, setErrorKey] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorKey("");
    
    const result = await login(email, password);
    
    if (!result.success) {
      if (result.reason === 'account_inactive') {
        setErrorKey('login_error_inactive');
      } else {
        setErrorKey('login_error');
      }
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

          {errorKey && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-[10px] font-black uppercase tracking-wider rounded flex items-center gap-3 animate-in fade-in slide-in-from-top-1">
              <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {t(errorKey)}
            </div>
          )}

          <div className="space-y-4">
            <input
              type="email"
              placeholder={t('search_placeholder')}
              className="w-full px-4 py-4 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-blue-500 focus:bg-white transition-all shadow-inner"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="••••••••"
              className="w-full px-4 py-4 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-blue-500 focus:bg-white transition-all shadow-inner"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button className="w-full bg-slate-900 text-white py-4 rounded-xl font-black text-xs uppercase tracking-[0.2em] hover:bg-blue-600 transition-all shadow-xl active:scale-95 mt-4">
              {t('login_title')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}