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
  const [tempUser, setTempUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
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
      const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
      
      if (!userDoc.exists()) {
        await signOut(auth);
        return { success: false, reason: 'user_not_found' };
      }

      const userData = userDoc.data();
      if (userData.status !== 'Active') {
        await signOut(auth);
        return { success: false, reason: 'account_inactive' };
      }

      setTempUser({ uid: firebaseUser.uid, ...userData });
      setIsMfaRequired(true);
      return { success: true };
    } catch (error) {
      return { success: false, reason: error.code };
    }
  };

  const resetPassword = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email);
      return { success: true };
    } catch (error) {
      return { success: false, reason: error.code };
    }
  };

  const verifyMfa = async (code) => {
    if (code === "123456") {
      setUser(tempUser);
      setIsMfaRequired(false);
      setTempUser(null);
      return true;
    }
    return false;
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setIsMfaRequired(false);
    setTempUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isMfaRequired, login, verifyMfa, logout, resetPassword }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);