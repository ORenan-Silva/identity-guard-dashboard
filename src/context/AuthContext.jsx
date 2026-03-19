import { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  sendPasswordResetEmail 
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isMfaRequired, setIsMfaRequired] = useState(false);
  const [loading, setLoading] = useState(true);

  // Monitoriza o estado da sessão (Persistência Nativa)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Se autenticado no Auth, vamos buscar o Perfil (Role/Status) no Firestore
        const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
        if (userDoc.exists()) {
          setUser({ uid: firebaseUser.uid, ...userDoc.data() });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      // Busca dados adicionais de governança (IAM)
      const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
      const userData = userDoc.data();

      if (userData?.status !== 'Active') {
        await signOut(auth);
        return { success: false, reason: 'account_inactive' };
      }

      // Ativa MFA para contas críticas (Ex: Admin)
      setIsMfaRequired(true); 
      return { success: true };
    } catch (error) {
      return { success: false, reason: 'invalid_credentials' };
    }
  };

  const logout = () => signOut(auth);

  const value = { user, isMfaRequired, login, logout, setIsMfaRequired };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);