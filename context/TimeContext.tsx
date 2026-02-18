
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { PunchRecord, PunchType, User, DailySummary } from '../types';
import { groupPunchesByDate } from '../services/timeService';

interface TimeContextType {
  records: PunchRecord[];
  addPunch: (userId: string, type: PunchType, timestamp?: number) => void;
  removePunch: (recordId: string) => void;
  updatePunch: (recordId: string, updates: Partial<PunchRecord>, adminId: string) => void;
  getUserDailySummaries: (userId: string, standardHours: number) => DailySummary[];
  getTimeBankBalance: (userId: string, standardHours: number) => number;
}

const TimeContext = createContext<TimeContextType | undefined>(undefined);

export const TimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [records, setRecords] = useState<PunchRecord[]>(() => {
    const saved = localStorage.getItem('cronos_records');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('cronos_records', JSON.stringify(records));
  }, [records]);

  const addPunch = useCallback((userId: string, type: PunchType, timestamp: number = Date.now()) => {
    const newRecord: PunchRecord = {
      id: Math.random().toString(36).substr(2, 9),
      userId,
      timestamp,
      type
    };
    setRecords(prev => [...prev, newRecord]);
  }, []);

  const removePunch = useCallback((recordId: string) => {
    setRecords(prev => prev.filter(r => r.id !== recordId));
  }, []);

  const updatePunch = useCallback((recordId: string, updates: Partial<PunchRecord>, adminId: string) => {
    setRecords(prev => prev.map(r => r.id === recordId ? {
      ...r,
      ...updates,
      editedBy: adminId,
      editedAt: Date.now()
    } : r));
  }, []);

  const getUserDailySummaries = useCallback((userId: string, standardHours: number) => {
    const userRecords = records.filter(r => r.userId === userId);
    return groupPunchesByDate(userRecords, standardHours);
  }, [records]);

  const getTimeBankBalance = useCallback((userId: string, standardHours: number) => {
    const summaries = getUserDailySummaries(userId, standardHours);
    return summaries.reduce((acc, curr) => acc + curr.balance, 0);
  }, [getUserDailySummaries]);

  return (
    <TimeContext.Provider value={{ records, addPunch, removePunch, updatePunch, getUserDailySummaries, getTimeBankBalance }}>
      {children}
    </TimeContext.Provider>
  );
};

export const useTime = () => {
  const context = useContext(TimeContext);
  if (!context) throw new Error('useTime must be used within a TimeProvider');
  return context;
};
