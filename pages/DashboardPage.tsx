
import React, { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTime } from '../context/TimeContext';
import Layout from '../components/Layout';
import Clock from '../components/Clock';
import { PunchType } from '../types';
import { formatMinutesToHHMM, calculateWorkedMinutes } from '../services/timeService';
import { format, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AlertCircle, CheckCircle2, History, TrendingUp, TrendingDown, Hourglass } from 'lucide-react';

const DashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { addPunch, records, getUserDailySummaries, getTimeBankBalance } = useTime();
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  if (!currentUser) return null;

  const todayRecords = useMemo(() => {
    return records
      .filter(r => r.userId === currentUser.id && isSameDay(new Date(r.timestamp), new Date()))
      .sort((a, b) => a.timestamp - b.timestamp);
  }, [records, currentUser.id]);

  const lastPunchType = todayRecords.length > 0 ? todayRecords[todayRecords.length - 1].type : null;

  const getNextPunchType = (): PunchType => {
    switch (lastPunchType) {
      case null: return PunchType.ENTRADA;
      case PunchType.ENTRADA: return PunchType.PAUSA_INICIO;
      case PunchType.PAUSA_INICIO: return PunchType.PAUSA_FIM;
      case PunchType.PAUSA_FIM: return PunchType.SAIDA;
      case PunchType.SAIDA: return PunchType.ENTRADA; // Re-entry case
      default: return PunchType.ENTRADA;
    }
  };

  const getNextPunchLabel = () => {
    switch (getNextPunchType()) {
      case PunchType.ENTRADA: return 'Registrar Entrada';
      case PunchType.PAUSA_INICIO: return 'Início do Intervalo';
      case PunchType.PAUSA_FIM: return 'Fim do Intervalo';
      case PunchType.SAIDA: return 'Registrar Saída';
    }
  };

  const handlePunch = () => {
    const type = getNextPunchType();
    addPunch(currentUser.id, type);
    setFeedback({ type: 'success', message: `${getNextPunchLabel()} registrado com sucesso!` });
    setTimeout(() => setFeedback(null), 3000);
  };

  const summaries = useMemo(() => 
    getUserDailySummaries(currentUser.id, currentUser.standardHoursPerDay), 
    [getUserDailySummaries, currentUser]
  );

  const balance = useMemo(() => 
    getTimeBankBalance(currentUser.id, currentUser.standardHoursPerDay), 
    [getTimeBankBalance, currentUser]
  );

  const workedToday = calculateWorkedMinutes(todayRecords);

  return (
    <Layout>
      <div className="space-y-8">
        {/* Top Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-8 flex flex-col items-center justify-center">
            <Clock />
            <button 
              onClick={handlePunch}
              className="mt-8 px-12 py-5 bg-indigo-600 text-white text-xl font-bold rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all w-full md:w-auto"
            >
              {getNextPunchLabel()}
            </button>
            
            {feedback && (
              <div className={`mt-6 flex items-center space-x-2 px-4 py-2 rounded-full text-sm animate-bounce ${feedback.type === 'success' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                <CheckCircle2 size={16} />
                <span>{feedback.message}</span>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-slate-500 text-sm font-semibold uppercase tracking-wider">Banco de Horas</h3>
                <TrendingUp size={20} className={balance >= 0 ? "text-green-500" : "text-red-500"} />
              </div>
              <div className={`text-3xl font-bold ${balance >= 0 ? "text-green-600" : "text-red-600"}`}>
                {formatMinutesToHHMM(balance)}
              </div>
              <p className="text-xs text-slate-400 mt-1">Saldo acumulado total</p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-slate-500 text-sm font-semibold uppercase tracking-wider">Trabalhado Hoje</h3>
                <Hourglass size={20} className="text-indigo-500" />
              </div>
              <div className="text-3xl font-bold text-slate-900">
                {formatMinutesToHHMM(workedToday)}
              </div>
              <p className="text-xs text-slate-400 mt-1">Carga horária: {formatMinutesToHHMM(currentUser.standardHoursPerDay)}</p>
            </div>
          </div>
        </div>

        {/* History Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <History size={20} className="text-slate-400" />
              <h2 className="text-lg font-bold text-slate-900">Espelho de Ponto</h2>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Data</th>
                  <th className="px-6 py-4">Batidas</th>
                  <th className="px-6 py-4">Trabalhado</th>
                  <th className="px-6 py-4">Saldo Diário</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {summaries.map((day) => (
                  <tr key={day.date} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-slate-900 capitalize">
                        {format(new Date(day.date + 'T00:00:00'), 'EEEE, d MMM', { locale: ptBR })}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-2">
                        {day.punches.map((p, idx) => (
                          <span key={idx} className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded text-xs font-medium border border-indigo-100">
                            {format(new Date(p.timestamp), 'HH:mm')}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {formatMinutesToHHMM(day.workedMinutes)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-sm font-bold ${day.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatMinutesToHHMM(day.balance)}
                      </span>
                    </td>
                  </tr>
                ))}
                {summaries.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">
                      Nenhum registro encontrado para este período.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default DashboardPage;
