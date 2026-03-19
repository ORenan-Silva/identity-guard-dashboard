import { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { useTranslation } from 'react-i18next';
import UserTable from './components/UserTable';
import Management from './components/Management';
import Login from './components/Login';
import MfaChallenge from './components/MfaChallenge';
import AddUserModal from './components/AddUserModal';

function App() {
  const { user, isMfaRequired, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState("inventory");
  const [toast, setToast] = useState({ show: false, message: "" });
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('iam_users');
    return saved ? JSON.parse(saved) : [
      { id: 1, name: "Renan", role: "Admin", status: "Active", email: "renan@test.com" },
      { id: 2, name: "Ana Maria", role: "Editor", status: "Active", email: "ana@test.com" },
      { id: 3, name: "Carlos I.", role: "Viewer", status: "Inactive", email: "carlos@test.com" },
      { id: 4, name: "Denise Auditor", role: "Auditor", status: "Active", email: "auditoria@test.com" },
    ];
  });

  const [auditLogs, setAuditLogs] = useState(() => {
    const saved = localStorage.getItem('iam_logs');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('iam_users', JSON.stringify(users));
    localStorage.setItem('iam_logs', JSON.stringify(auditLogs));
  }, [users, auditLogs]);

  const showToast = (msg) => {
    setToast({ show: true, message: msg });
    setTimeout(() => setToast({ show: false, message: "" }), 3000);
  };

  const addUser = (newUser) => {
    const userExists = users.some(u => u.email.toLowerCase() === newUser.email.toLowerCase());
    if (userExists) {
      showToast("Error: Email already exists");
      return;
    }
    const identity = { ...newUser, id: Date.now(), status: "Active" };
    setUsers([...users, identity]);
    setAuditLogs([{ id: Date.now(), time: new Date().toLocaleTimeString(), actor: user.name, actionKey: 'action_created', target: identity.name }, ...auditLogs]);
    showToast(`${t('toast_success')} ${identity.name}`);
    setIsModalOpen(false);
  };

  const toggleStatus = (id) => {
    if (id === user.id) {
      showToast("Error: You cannot disable your own account");
      return;
    }
    const target = users.find(u => u.id === id);
    const newStatus = target.status === 'Active' ? 'Inactive' : 'Active';
    setUsers(users.map(u => u.id === id ? { ...u, status: newStatus } : u));
    setAuditLogs([{ id: Date.now(), time: new Date().toLocaleTimeString(), actor: user.name, actionKey: newStatus === 'Active' ? 'action_provisioned' : 'action_deprovisioned', target: target.name }, ...auditLogs]);
    showToast(`${t('toast_success')} ${target.name}`);
  };

  const deleteUser = (id) => {
    if (id === user.id) {
      showToast("Error: You cannot delete your own account");
      return;
    }
    const target = users.find(u => u.id === id);
    setUsers(users.filter(u => u.id !== id));
    setAuditLogs([{ id: Date.now(), time: new Date().toLocaleTimeString(), actor: user.name, actionKey: 'action_deleted', target: target.name }, ...auditLogs]);
    showToast(`${t('toast_deleted')} ${target.name}`);
  };

  const updateUserRole = (id, newRole) => {
    if (id === user.id) {
      showToast("Error: You cannot change your own role");
      return;
    }
    const target = users.find(u => u.id === id);
    setUsers(users.map(u => u.id === id ? { ...u, role: newRole } : u));
    setAuditLogs([{ id: Date.now(), time: new Date().toLocaleTimeString(), actor: user.name, actionKey: 'action_role_changed', target: `${target.name} (${newRole})` }, ...auditLogs]);
    showToast(`${t('toast_success')} ${target.name}`);
  };

  const hasAuditAccess = ["admin", "auditor"].includes(user?.role?.toLowerCase());

  if (!user && !isMfaRequired) return <Login />;
  if (isMfaRequired) return <MfaChallenge />;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans relative">
      {toast.show && (
        <div className="fixed top-6 right-6 z-[60] bg-slate-900 text-white px-5 py-3 rounded-lg shadow-2xl border-l-4 border-blue-500 flex items-center gap-3 animate-bounce">
          <span className="text-[10px] font-black uppercase tracking-widest font-mono">{toast.message}</span>
        </div>
      )}

      {isModalOpen && <AddUserModal onClose={() => setIsModalOpen(false)} onAdd={addUser} />}

      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-sm sticky top-0 z-40">
        <div className="flex items-center gap-8">
          <h1 className="text-lg font-black text-blue-600 tracking-tighter uppercase italic">{t('app_name')}</h1>
          <nav className="flex bg-slate-100 p-1 rounded-xl">
            <button onClick={() => setActiveTab("inventory")} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${activeTab === 'inventory' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>{t('inventory')}</button>
            {["admin", "editor"].includes(user.role?.toLowerCase()) && (
              <button onClick={() => setActiveTab("management")} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${activeTab === 'management' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>{t('control')}</button>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {["admin", "editor"].includes(user.role?.toLowerCase()) && (
            <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase hover:bg-blue-700 transition-all shadow-md flex items-center gap-2">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"/></svg>
              {t('btn_add_user')}
            </button>
          )}
          <div className="flex bg-slate-50 rounded-lg p-1 border border-slate-200">
            {['en', 'pt', 'fr', 'de'].map(lang => (
              <button key={lang} onClick={() => i18n.changeLanguage(lang)} className={`w-7 h-6 rounded text-[9px] font-black uppercase transition-all ${i18n.language === lang ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>{lang}</button>
            ))}
          </div>
          <button onClick={logout} className="p-2 hover:bg-red-50 text-red-400 rounded-lg transition-colors ml-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
          </button>
        </div>
      </header>

      <main className="flex-grow p-8 flex flex-col items-center gap-8">
        <div className="w-full max-w-5xl">
          {activeTab === "inventory" 
            ? <UserTable users={users} /> 
            : <Management users={users} onToggleStatus={toggleStatus} onDeleteUser={deleteUser} onUpdateRole={updateUserRole} />}
        </div>

        {hasAuditAccess && (
          <div className="w-full max-w-5xl bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-800">
            <h3 className="text-blue-400 text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 mb-6">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>{t('audit_title')}
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto font-mono scrollbar-hide">
              {auditLogs.map((log) => (
                <div key={log.id} className="flex items-center gap-4 text-[10px] text-slate-500 border-l border-slate-800 pl-4 py-1 hover:border-blue-500 transition-all">
                  <span className="text-slate-700">[{log.time}]</span>
                  <span className="text-blue-600 font-bold">{log.actor}</span>
                  <span className={`font-black ${log.actionKey.includes('provisioned') || log.actionKey.includes('created') ? 'text-green-600' : 'text-red-600'}`}>
                    {t(log.actionKey)}
                  </span>
                  <span className="text-slate-400">target: <span className="text-slate-200">{log.target}</span></span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;