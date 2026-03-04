import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import type { Subscription } from '@/types';
import { loadSubscriptions, saveSubscriptions } from '@/src/utils/localJsonStorage';

interface SubscriptionContextType {
  subscriptions: Subscription[];
  addSubscription: (sub: Omit<Subscription, 'id'>) => void;
  updateSubscription: (id: string, updates: Partial<Subscription>) => void;
  removeSubscription: (id: string) => void;
  toggleActive: (id: string) => void;
  getActiveCount: () => number;
  getSubscriptionById: (id: string) => Subscription | undefined;
}

const SubscriptionContext = createContext<SubscriptionContextType>({
  subscriptions: [],
  addSubscription: () => {},
  updateSubscription: () => {},
  removeSubscription: () => {},
  toggleActive: () => {},
  getActiveCount: () => 0,
  getSubscriptionById: () => undefined,
});

export const useSubscriptions = () => useContext(SubscriptionContext);

export const SubscriptionProvider = ({ children }: { children: React.ReactNode }) => {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const hydratedRef = useRef(false);

  useEffect(() => {
    const hydrate = async () => {
      const stored = await loadSubscriptions();
      // Deduplicate any old entries with the same ID
      const seen = new Set<string>();
      const unique = stored.filter(s => {
        if (seen.has(s.id)) return false;
        seen.add(s.id);
        return true;
      });
      setSubscriptions(unique);
      hydratedRef.current = true;
    };
    hydrate();
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    saveSubscriptions(subscriptions);
  }, [subscriptions]);

  const addSubscription = useCallback((sub: Omit<Subscription, 'id'>) => {
    const id = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    setSubscriptions(prev => [{ ...sub, id }, ...prev]);
  }, []);

  const updateSubscription = useCallback((id: string, updates: Partial<Subscription>) => {
    setSubscriptions(prev =>
      prev.map(s => (s.id === id ? { ...s, ...updates } : s))
    );
  }, []);

  const removeSubscription = useCallback((id: string) => {
    setSubscriptions(prev => prev.filter(s => s.id !== id));
  }, []);

  const toggleActive = useCallback((id: string) => {
    setSubscriptions(prev =>
      prev.map(s => (s.id === id ? { ...s, isActive: !s.isActive } : s))
    );
  }, []);

  const getActiveCount = () => subscriptions.filter(s => s.isActive).length;

  const getSubscriptionById = useCallback(
    (id: string) => subscriptions.find(s => s.id === id),
    [subscriptions]
  );

  return (
    <SubscriptionContext.Provider value={{
      subscriptions,
      addSubscription,
      updateSubscription,
      removeSubscription,
      toggleActive,
      getActiveCount,
      getSubscriptionById,
    }}>
      {children}
    </SubscriptionContext.Provider>
  );
};
