// context/AppContext.tsx
import React, { createContext, useContext, useState } from 'react';
import type { Store, Notification as AppNotification } from '@/types';

interface AppContextType {
  language: 'en' | 'ta';
  setLanguage: (lang: 'en' | 'ta') => void;
  toggleLanguage: () => void;
  selectedStore: Store | null;
  setSelectedStore: (store: Store | null) => void;
  notifications: AppNotification[];
  setNotifications: React.Dispatch<React.SetStateAction<AppNotification[]>>;
  addNotification: (notif: Omit<AppNotification, 'id' | 'read'>) => void;
  markAllRead: () => void;
  unreadCount: number;
}

const AppContext = createContext<AppContextType>({
  language: 'en',
  setLanguage: () => {},
  toggleLanguage: () => {},
  selectedStore: null,
  setSelectedStore: () => {},
  notifications: [],
  setNotifications: () => {},
  addNotification: () => {},
  markAllRead: () => {},
  unreadCount: 0,
});

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguage] = useState<'en' | 'ta'>('en');
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const toggleLanguage = () => setLanguage(l => l === 'en' ? 'ta' : 'en');

  const addNotification = (notif: Omit<AppNotification, 'id' | 'read'>) => {
    setNotifications(prev => [{
      ...notif,
      id: Date.now().toString(),
      read: false,
    }, ...prev]);
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <AppContext.Provider value={{
      language,
      setLanguage,
      toggleLanguage,
      selectedStore,
      setSelectedStore,
      notifications,
      setNotifications,
      addNotification,
      markAllRead,
      unreadCount,
    }}>
      {children}
    </AppContext.Provider>
  );
};
