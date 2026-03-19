import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

export default function Management({ users, onToggleStatus, onDeleteUser, onUpdateRole }) {
  const { t } = useTranslation();
  const { user: currentUser } = useAuth();

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden animate-in fade-in duration-500">
      <div className="bg-red-600 p-6 flex justify-between items-center">
        <h2 className="text-white font-black uppercase text-xs tracking-[0.2em]">{t('control')}</h2>
        <span className="text-red-200 text-[9px] font-black uppercase tracking-widest italic tracking-widest">Access Policy Enforcement</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">{t('inventory')}</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">{t('governance')}</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right italic">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {users.map((u) => {
              const isSelf = u.id === currentUser.id;
              // REGRA DE OURO: Editor não mexe em Admin
              const isSuperior = currentUser.role?.toLowerCase() === 'editor' && u.role?.toLowerCase() === 'admin';
              const isDisabled = isSelf || isSuperior;
              
              return (
                <tr key={u.id} className={`hover:bg-slate-50/50 transition-colors ${isSelf ? 'bg-blue-50/30' : ''}`}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${u.status === 'Active' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]' : 'bg-slate-300'}`}></div>
                      <div>
                        <p className="text-sm font-bold text-slate-800 flex items-center gap-2">
                          {u.name} 
                          {isSelf && <span className="text-[8px] bg-blue-600 text-white px-1.5 py-0.5 rounded-full uppercase tracking-tighter">YOU</span>}
                          {isSuperior && <span className="text-[8px] bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded-full uppercase tracking-tighter">Read Only</span>}
                        </p>
                        <p className="text-[10px] text-slate-400 font-medium">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <select 
                      disabled={isDisabled}
                      value={u.role}
                      onChange={(e) => onUpdateRole(u.id, e.target.value)}
                      className={`bg-slate-100 border-none rounded-lg text-[10px] font-black uppercase px-3 py-1.5 outline-none transition-all ${isDisabled ? 'opacity-40 cursor-not-allowed grayscale' : 'cursor-pointer hover:bg-slate-200 focus:ring-2 focus:ring-blue-500'}`}
                    >
                      <option value="Viewer">{t('role_viewer')}</option>
                      <option value="Auditor">{t('role_auditor')}</option>
                      <option value="Editor">{t('role_editor')}</option>
                      <option value="Admin">{t('role_admin')}</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button 
                      disabled={isDisabled}
                      onClick={() => onToggleStatus(u.id)}
                      className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all shadow-sm ${isDisabled ? 'opacity-30 cursor-not-allowed grayscale' : u.status === 'Active' ? 'bg-amber-50 text-amber-600 hover:bg-amber-600 hover:text-white' : 'bg-green-50 text-green-600 hover:bg-green-600 hover:text-white'}`}
                    >
                      {u.status === 'Active' ? t('btn_revoke') : t('btn_grant')}
                    </button>
                    {(currentUser.role?.toLowerCase() === 'admin' || (currentUser.role?.toLowerCase() === 'editor' && !isSuperior)) && (
                      <button 
                        disabled={isDisabled}
                        onClick={() => onDeleteUser(u.id)}
                        className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all border border-slate-100 shadow-sm ${isDisabled ? 'opacity-30 cursor-not-allowed grayscale' : 'bg-white text-slate-400 hover:bg-red-600 hover:text-white'}`}
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}