import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/auth.api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login'); // 'login' | 'signup'
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(t);
  }, [toast]);

  const loadMe = useCallback(async () => {
    try {
      const { data } = await authApi.me();
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  const openAuthModal = useCallback((mode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const login = useCallback(
    async (email, password) => {
      const { data } = await authApi.login({ email, password });
      setUser(data.user);
      setAuthModalOpen(false);
      showToast(`Welcome back, ${data.user.name.split(' ')[0]}!`);
      return data.user;
    },
    [showToast]
  );

  const register = useCallback(
    async (payload) => {
      const { data } = await authApi.register(payload);
      setUser(data.user);
      setAuthModalOpen(false);
      showToast(`Welcome to PrimeStay, ${data.user.name.split(' ')[0]}!`);
      return data.user;
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local user state even if request fails
    } finally {
      setUser(null);
      showToast('You have been logged out.', 'info');
    }
  }, [showToast]);

  const logoutAll = useCallback(async () => {
    try {
      await authApi.logoutAll();
      setUser(null);
      showToast('Signed out from all devices.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [showToast]);

  const changePassword = useCallback(
    async (currentPassword, newPassword) => {
      const { data } = await authApi.changePassword({ currentPassword, newPassword });
      setUser(data.user);
      showToast(data.message || 'Password updated successfully.');
      return data;
    },
    [showToast]
  );

  const toggleWishlist = useCallback(
    async (listingId) => {
      if (!user) {
        openAuthModal('login');
        showToast('Sign in to save stays to your wishlist.', 'info');
        return false;
      }
      try {
        const { data } = await authApi.toggleWishlist(listingId);
        setUser((prev) => (prev ? { ...prev, wishlist: data.wishlist } : prev));
        showToast(data.saved ? 'Saved to your wishlist' : 'Removed from wishlist', 'info');
        return data.saved;
      } catch (err) {
        showToast(err.message, 'error');
        return false;
      }
    },
    [user, openAuthModal, showToast]
  );

  const isWishlisted = useCallback(
    (listingId) => Boolean(user?.wishlist?.includes(listingId)),
    [user]
  );

  const becomeHost = useCallback(async () => {
    if (!user) {
      openAuthModal('signup');
      return;
    }
    try {
      const { data } = await authApi.becomeHost();
      setUser(data.user);
      showToast('Host mode enabled! Create your first stay.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [user, openAuthModal, showToast]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        logoutAll,
        changePassword,
        becomeHost,
        toggleWishlist,
        isWishlisted,
        authModalOpen,
        authModalMode,
        setAuthModalMode,
        openAuthModal,
        closeAuthModal,
        toast,
        showToast,
        refreshUser: loadMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
