import { createContext, useContext, useState } from 'react';
import { db } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isMfaRequired, setIsMfaRequired] = useState(false);
  const [tempUser, setTempUser] = useState(null);

  const login = async (email, password) => {
    try {
      const q = query(
        collection(db, "users"), 
        where("email", "==", email.toLowerCase()), 
        where("password", "==", password) // Futuramente usaremos Firebase Auth para Hashing
      );
      
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const userData = { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };

        if (userData.status !== 'Active') {
          return { success: false, reason: 'account_inactive' };
        }

        // IAM Policy: Todo login exige MFA neste sistema
        setTempUser(userData);
        setIsMfaRequired(true); 
        return { success: true };
      }
      return { success: false, reason: 'invalid_credentials' };
    } catch (error) {
      return { success: false, reason: 'server_error' };
    }
  };

  const verifyMfa = async (code) => {
    // Simulação de verificação. No próximo passo usaremos TOTP real.
    if (code === "123456") {
      setUser(tempUser);
      setIsMfaRequired(false);
      setTempUser(null);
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