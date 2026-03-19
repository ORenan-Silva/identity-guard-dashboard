import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

export default function MfaChallenge() {
  const { t, i18n } = useTranslation();
  const { verifyMfa, logout } = useAuth();
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [errorKey, setErrorKey] = useState("");
  const inputRefs = [useRef(), useRef(), useRef(), useRef(), useRef(), useRef()];

  useEffect(() => {
    inputRefs[0].current?.focus();
  }, []);

  const handleInputChange = (e, index) => {
    const value = e.target.value;
    if (!/^\d*$/.test(value)) return;

    const newDigit = value.slice(-1);
    const newCode = [...code];
    newCode[index] = newDigit;
    setCode(newCode);
    setErrorKey("");

    if (newDigit && index < 5) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasteData = e.clipboardData.getData('text');
    if (/^\d{6}$/.test(pasteData)) {
      const newCode = pasteData.split('');
      setCode(newCode);
      inputRefs[5].current?.focus();
    }
  };

  const attemptVerify = async () => {
    setErrorKey("");
    const finalCode = code.join("");
    const success = await verifyMfa(finalCode);
    if (!success) {
      setErrorKey('mfa_error');
      inputRefs[0].current?.focus();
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

        <div className="bg-white p-10 rounded-3xl shadow-2xl border border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-600"></div>
          
          <div className="mx-auto w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-8 border-4 border-white ring-4 ring-blue-100 shadow-inner">
            <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
            </svg>
          </div>

          <h2 className="text-3xl font-black text-slate-900 text-center mb-2 tracking-tighter italic">
            {t('two_step_title')}
          </h2>
          <p className="text-slate-400 text-center text-[10px] mb-10 font-black uppercase tracking-[0.2em]">
            {t('two_step_subtitle')}
          </p>

          {errorKey && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-[10px] font-black uppercase tracking-wider rounded flex items-center gap-3 animate-in fade-in slide-in-from-top-1">
              <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {t(errorKey)}
            </div>
          )}

          <div className="grid grid-cols-6 gap-3 mb-10" onPaste={handlePaste}>
            {code.map((digit, index) => (
              <input
                key={index}
                ref={inputRefs[index]}
                type="text"
                maxLength="1"
                value={digit}
                onChange={(e) => handleInputChange(e, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className="w-full text-center text-4xl font-bold font-mono h-20 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-600 focus:bg-white focus:ring-0 outline-none transition-all text-slate-800 shadow-inner"
                placeholder="•"
              />
            ))}
          </div>

          <button 
            onClick={attemptVerify}
            className="w-full bg-slate-900 text-white py-4 rounded-xl font-black text-xs uppercase tracking-[0.2em] hover:bg-blue-600 transition-all shadow-xl active:scale-95"
          >
            {t('verify_btn')}
          </button>
          
          <button 
            onClick={logout}
            className="w-full text-center text-xs text-slate-400 mt-6 hover:text-red-600 transition-colors uppercase font-black tracking-widest"
          >
            {t('sign_out_btn')}
          </button>
        </div>
      </div>
    </div>
  );
}