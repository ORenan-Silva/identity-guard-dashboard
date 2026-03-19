import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isMfaRequired, setIsMfaRequired] = useState(false);

  const login = async (email, password) => {
    const defaultUsers = [
      { id: 1, name: "Renan", role: "Admin", status: "Active", email: "renan@test.com", password: "123" },
      { id: 2, name: "Ana Maria", role: "Editor", status: "Active", email: "ana@test.com", password: "123" },
      { id: 3, name: "Carlos I.", role: "Viewer", status: "Inactive", email: "carlos@test.com", password: "123" }
    ];

    const savedData = localStorage.getItem('iam_users');
    let usersToSearch = savedData ? JSON.parse(savedData) : defaultUsers;
    
    usersToSearch = usersToSearch.map(u => ({ ...u, password: u.password || "123" }));

    const foundUser = usersToSearch.find(u => 
      u.email.toLowerCase() === email.toLowerCase() && 
      u.password === password
    );

    if (!foundUser) {
      return { success: false, reason: 'invalid_credentials' };
    }

    if (foundUser.status !== 'Active') {
      return { success: false, reason: 'account_inactive' };
    }

    setUser(foundUser);
    setIsMfaRequired(true);
    return { success: true };
  };

  const verifyMfa = async (code) => {
    if (code === "123456") {
      setIsMfaRequired(false);
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    setIsMfaRequired(false);
  };

  return (
    <AuthContext.Provider value={{ user, isMfaRequired, login, verifyMfa, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);