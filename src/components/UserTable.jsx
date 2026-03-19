import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function UserTable({ users = [] }) {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const filteredUsers = users.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "all" || u.role.toLowerCase() === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="w-full bg-white shadow-xl rounded-xl overflow-hidden border border-gray-200">
      <div className="bg-slate-900 p-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <h2 className="text-white font-bold text-lg tracking-tight uppercase">
          {t('inventory')}
        </h2>
        
        <div className="flex gap-4 w-full md:w-auto">
          <input
            type="text"
            placeholder={t('search_placeholder')}
            className="bg-slate-800 text-white text-xs rounded-lg px-4 py-2 outline-none border border-slate-700 w-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select 
            className="bg-slate-800 text-white text-[10px] font-black uppercase rounded-lg px-3 py-2 border border-slate-700 outline-none"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="all">{t('role_all')}</option>
            <option value="admin">{t('role_admin')}</option>
            <option value="editor">{t('role_editor')}</option>
            <option value="viewer">{t('role_viewer')}</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase text-slate-400 font-black tracking-widest">
              <th className="p-5">Identity</th>
              <th className="p-5">Role</th>
              <th className="p-5 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredUsers.map((u) => (
              <tr key={u.id} className="hover:bg-blue-50/30 transition-colors">
                <td className="p-5">
                  <p className="font-bold text-slate-800">{u.name}</p>
                  <p className="text-[10px] text-slate-400">{u.email}</p>
                </td>
                <td className="p-5">
                  <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-[10px] font-black uppercase">
                    {t(`role_${u.role.toLowerCase()}`)}
                  </span>
                </td>
                <td className="p-5 text-right">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                    u.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {t(`status_${u.status.toLowerCase()}`)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}