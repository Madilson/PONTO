
import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTime } from '../context/TimeContext';
import Layout from '../components/Layout';
import { formatMinutesToHHMM } from '../services/timeService';
import { Users, Search, Download, Trash2, ChevronRight, Calendar, Info, RefreshCcw } from 'lucide-react';
import { User, PunchType } from '../types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const AdminPage: React.FC = () => {
  const { users, resetApp } = useAuth();
  const { getTimeBankBalance, getUserDailySummaries, removePunch } = useTime();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const filteredUsers = useMemo(() => {
    return users.filter(u => 
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [users, searchTerm]);

  const selectedUser = users.find(u => u.id === selectedUserId);
  const userSummaries = useMemo(() => {
    if (!selectedUser) return [];
    return getUserDailySummaries(selectedUser.id, selectedUser.standardHoursPerDay);
  }, [selectedUser, getUserDailySummaries]);

  const handleExport = () => {
    if (!selectedUser) {
      alert("Selecione um colaborador para exportar o relatório.");
      return;
    }
    window.print();
  };

  const handleRemovePunch = (recordId: string) => {
    if (window.confirm("Deseja realmente remover esta batida? Esta ação será persistida localmente.")) {
      removePunch(recordId);
    }
  };

  const handleReset = () => {
    if (window.confirm("ISSO APAGARÁ TODOS OS REGISTROS E USUÁRIOS PERSONALIZADOS. Deseja continuar?")) {
      resetApp();
    }
  };

  return (
    <Layout>
      <div className="space-y-8 print:p-0">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Gestão de Equipe</h1>
            <p className="text-slate-500">Administração de ponto e banco de horas</p>
          </div>
          <div className="flex items-center space-x-3">
            <button 
              onClick={handleReset}
              className="flex items-center space-x-2 bg-white text-red-600 border border-red-100 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-red-50 transition-colors shadow-sm"
              title="Resetar banco de dados local"
            >
              <RefreshCcw size={18} />
              <span>Resetar Sistema</span>
            </button>
            <button 
              onClick={handleExport}
              className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <Download size={18} />
              <span>Gerar Relatório</span>
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative print:hidden">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text"
            placeholder="Buscar colaborador..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all shadow-sm"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* User List */}
          <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden h-fit print:hidden">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users size={20} className="text-indigo-500" />
                <h2 className="font-bold text-slate-900">Colaboradores</h2>
              </div>
            </div>
            <div className="divide-y divide-slate-50 max-h-[500px] overflow-y-auto">
              {filteredUsers.map(user => {
                const balance = getTimeBankBalance(user.id, user.standardHoursPerDay);
                const isSelected = selectedUserId === user.id;
                return (
                  <button 
                    key={user.id}
                    onClick={() => setSelectedUserId(user.id)}
                    className={`w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors text-left ${isSelected ? 'bg-indigo-50 border-l-4 border-indigo-600' : ''}`}
                  >
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-900 text-sm">{user.name}</span>
                      <span className="text-xs text-slate-400">{user.email}</span>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${balance >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {formatMinutesToHHMM(balance)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* User Detail Mirror */}
          <div className="lg:col-span-2">
            {!selectedUser ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center flex flex-col items-center">
                <Info size={48} className="text-slate-200 mb-4" />
                <p className="text-slate-400">Selecione um colaborador para ver os detalhes.</p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">
                      {selectedUser.name.charAt(0)}
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-900">{selectedUser.name}</h2>
                      <p className="text-xs text-slate-500 font-semibold">{selectedUser.workSchedule}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-xl font-bold ${getTimeBankBalance(selectedUser.id, selectedUser.standardHoursPerDay) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatMinutesToHHMM(getTimeBankBalance(selectedUser.id, selectedUser.standardHoursPerDay))}
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                        <th className="px-6 py-4">Data</th>
                        <th className="px-6 py-4">Batidas</th>
                        <th className="px-6 py-4">Trabalhado</th>
                        <th className="px-6 py-4">Saldo</th>
                        <th className="px-6 py-4 text-center print:hidden">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {userSummaries.map((day) => (
                        <tr key={day.date} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4">
                            <span className="text-sm font-semibold text-slate-900 capitalize block">
                              {format(new Date(day.date + 'T00:00:00'), 'EEE', { locale: ptBR })}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {format(new Date(day.date + 'T00:00:00'), 'dd/MM')}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-1">
                              {day.punches.map((p) => (
                                <div key={p.id} className="group/item relative">
                                  <span className="bg-white border border-slate-200 text-slate-700 px-2 py-1 rounded text-[11px] font-mono">
                                    {format(new Date(p.timestamp), 'HH:mm')}
                                  </span>
                                  <button 
                                    onClick={() => handleRemovePunch(p.id)}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white p-0.5 rounded-full opacity-0 group-hover/item:opacity-100 transition-opacity print:hidden"
                                  >
                                    <Trash2 size={10} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-xs font-medium text-slate-600">
                            {formatMinutesToHHMM(day.workedMinutes)}
                          </td>
                          <td className="px-6 py-4 text-xs">
                            <span className={`font-bold ${day.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {formatMinutesToHHMM(day.balance)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center print:hidden">
                            <button className="text-slate-300 hover:text-indigo-600">
                              <Calendar size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminPage;
