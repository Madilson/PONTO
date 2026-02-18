
export enum UserRole {
  ADMIN = 'ADMIN',
  EMPLOYEE = 'EMPLOYEE'
}

export enum PunchType {
  ENTRADA = 'ENTRADA',
  PAUSA_INICIO = 'PAUSA_INICIO',
  PAUSA_FIM = 'PAUSA_FIM',
  SAIDA = 'SAIDA'
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // Adicionado para autenticação
  role: UserRole;
  standardHoursPerDay: number; // in minutes, e.g., 480 for 8h
  workSchedule: string; // e.g., "09:00 - 18:00"
}

export interface PunchRecord {
  id: string;
  userId: string;
  timestamp: number;
  type: PunchType;
  justification?: string;
  editedBy?: string;
  editedAt?: number;
}

export interface DailySummary {
  date: string;
  workedMinutes: number;
  expectedMinutes: number;
  balance: number;
  punches: PunchRecord[];
}

export interface AppState {
  users: User[];
  records: PunchRecord[];
}
