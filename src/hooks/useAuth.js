import { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '../firebase/config';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false); // Тепер стосується тільки процесу логіну
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Цей слухач перевіряє стан користувача при запуску
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // `onAuthStateChanged` автоматично оновить стан `user`
    } catch (err) {
      setError("Неправильний email або пароль. Спробуйте ще раз.");
      console.error("Firebase login error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      // `onAuthStateChanged` автоматично встановить `user` в null
    } catch (err) {
      console.error("Firebase logout error:", err);
    }
  }, []);

  return { user, authLoading: loading, authError: error, isAuthReady, login, logout };
};
