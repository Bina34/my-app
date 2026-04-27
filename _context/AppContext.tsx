// app/_context/AppContext.tsx

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Application, UserData } from '../_utils/api';

const [user, setUserState] = useState<UserData | null>(null);
const [applications, setApplications] = useState<Application[]>([]);

type AppContextType = {
  user: UserData | null;
  setUser: (user: UserData | null) => void;
  applications: Application[];
  setApplications: (apps: Application[]) => void;
  logout: () => void;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUserState] = useState<UserData | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const storedUser = await AsyncStorage.getItem('current_user');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUserState(parsedUser);
          console.log('✅ Пользователь загружен:', parsedUser.name);
        }
      } catch (e) {
        console.error('Ошибка загрузки пользователя:', e);
        await AsyncStorage.removeItem('current_user');
      }
    };

    loadData();
  }, []);

  // ✅ Обновлённый setUser (с сохранением)
  const setUser = async (user: UserData | null) => {
    setUserState(user);

    if (user) {
      await AsyncStorage.setItem('current_user', JSON.stringify(user));
    } else {
      await AsyncStorage.removeItem('current_user');
    }
  };

  // ✅ Функция logout
  const logout = async () => {
    await AsyncStorage.removeItem('current_user');
    setUserState(null);
    console.log('🚪 Пользователь вышел');
  };

  return (
    <AppContext.Provider value={{ user, setUser, applications, setApplications, logout }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};