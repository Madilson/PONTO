
import { 
  format, 
  startOfDay, 
  isSameDay, 
  differenceInMinutes,
  parseISO
} from 'date-fns';
import { PunchRecord, PunchType, DailySummary } from '../types';

export const formatMinutesToHHMM = (totalMinutes: number): string => {
  const isNegative = totalMinutes < 0;
  const absoluteMinutes = Math.abs(totalMinutes);
  const hours = Math.floor(absoluteMinutes / 60);
  const minutes = absoluteMinutes % 60;
  const sign = isNegative ? '-' : '+';
  return `${sign}${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
};

export const calculateWorkedMinutes = (punches: PunchRecord[]): number => {
  if (punches.length === 0) return 0;
  
  // Sort by timestamp
  const sorted = [...punches].sort((a, b) => a.timestamp - b.timestamp);
  
  let totalMinutes = 0;
  let entryTime: number | null = null;
  let pauseStartTime: number | null = null;
  let totalPauseMinutes = 0;

  sorted.forEach((p) => {
    if (p.type === PunchType.ENTRADA) entryTime = p.timestamp;
    if (p.type === PunchType.PAUSA_INICIO) pauseStartTime = p.timestamp;
    if (p.type === PunchType.PAUSA_FIM && pauseStartTime) {
      totalPauseMinutes += Math.floor((p.timestamp - pauseStartTime) / 60000);
      pauseStartTime = null;
    }
    if (p.type === PunchType.SAIDA && entryTime) {
      const diff = Math.floor((p.timestamp - entryTime) / 60000);
      totalMinutes += (diff - totalPauseMinutes);
      entryTime = null;
      totalPauseMinutes = 0;
    }
  });

  // If there's an open entry but no exit, calculate until now (for dashboard purposes)
  if (entryTime && isSameDay(new Date(entryTime), new Date())) {
    const end = Date.now();
    const diff = Math.floor((end - entryTime) / 60000);
    const activePauseMinutes = pauseStartTime ? Math.floor((end - pauseStartTime) / 60000) : 0;
    totalMinutes += (diff - totalPauseMinutes - activePauseMinutes);
  }

  return totalMinutes;
};

export const groupPunchesByDate = (punches: PunchRecord[], standardHours: number): DailySummary[] => {
  const groups: Record<string, PunchRecord[]> = {};
  
  punches.forEach(p => {
    const day = format(new Date(p.timestamp), 'yyyy-MM-dd');
    if (!groups[day]) groups[day] = [];
    groups[day].push(p);
  });

  return Object.entries(groups).map(([date, dayPunches]) => {
    const workedMinutes = calculateWorkedMinutes(dayPunches);
    // Only count expected minutes if there is at least one punch and it's not today or it's a full day
    const isToday = isSameDay(parseISO(date), new Date());
    const expectedMinutes = standardHours;
    
    return {
      date,
      workedMinutes,
      expectedMinutes,
      balance: workedMinutes - expectedMinutes,
      punches: dayPunches.sort((a, b) => a.timestamp - b.timestamp)
    };
  }).sort((a, b) => b.date.localeCompare(a.date));
};
