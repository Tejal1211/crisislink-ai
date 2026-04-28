import { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';
import { loginUser, registerUser } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          const res = await loginUser();
          setUserProfile(res.data.user);
        } catch {
          setUserProfile({ id: firebaseUser.uid, name: firebaseUser.displayName, email: firebaseUser.email, role: 'user' });
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const register = async ({ name, email, password, role }) => {
    // Register in backend first (creates Firestore user)
    await registerUser({ name, email, password, role });
    // Then sign in
    const cred = await signInWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    return cred;
  };

  const login = async ({ email, password }) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const loginWithGoogle = async () => {
    return signInWithPopup(auth, googleProvider);
  };

  const logout = async () => {
    await signOut(auth);
    toast.success('Signed out successfully');
  };

  const isAdmin = userProfile?.role === 'admin';
  const isResponder = userProfile?.role === 'responder';

  return (
    <AuthContext.Provider value={{
      user, userProfile, loading,
      register, login, loginWithGoogle, logout,
      isAdmin, isResponder,
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
