
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';

interface AuthContextType {
  currentUser: User | null;
  users: User[];
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (userId: string, updates: Partial<User>) => void;
  resetApp: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEFAULT_USERS: User[] = [
  {
    id: '1',
    name: 'João Silva',
    email: 'colaborador@test.com',
    password: '123',
    role: UserRole.EMPLOYEE,
    standardHoursPerDay: 480,
    workSchedule: '09:00 - 18:00'
  },
  {
    id: '2',
    name: 'Admin Master',
    email: 'admin@test.com',
    password: 'admin',
    role: UserRole.ADMIN,
    standardHoursPerDay: 480,
    workSchedule: '09:00 - 18:00'
  },
  {
    id: '3',
    name: 'Maria Oliveira',
    email: 'maria@test.com',
    password: '123',
    role: UserRole.EMPLOYEE,
    standardHoursPerDay: 480,
    workSchedule: '08:00 - 17:00'
  }
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('cronos_users');
    return saved ? JSON.parse(saved) : DEFAULT_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('cronos_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    localStorage.setItem('cronos_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('cronos_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('cronos_current_user');
    }
  }, [currentUser]);

  const login = async (email: string, password: string) => {
    const user = users.find(u => 
      u.email.toLowerCase() === email.toLowerCase() && 
      u.password === password
    );
    
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const logout = () => setCurrentUser(null);

  const updateUser = (userId: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, ...updates } : u));
    if (currentUser?.id === userId) {
      setCurrentUser(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  const resetApp = () => {
    localStorage.clear();
    window.location.reload();
  };

  return (
    <AuthContext.Provider value={{ currentUser, users, login, logout, updateUser, resetApp }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
