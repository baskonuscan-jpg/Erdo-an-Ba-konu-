
import React, { useState } from 'react';
import { Employee, Transaction } from '../types';
import { UserPlus, PlusCircle, MinusCircle, Search, MoreVertical, Camera, ShieldAlert, Settings } from 'lucide-react';

interface Props {
  employees: Employee[];
  transactions: Transaction[];
  onAddTransaction: (empId: string, type: 'WAGE' | 'ADVANCE', amount: number, note: string, location?: string) => void;
  onUpdateEmployee: (emp: Employee) => void;
  onToggleStatus: (id: string) => void;
}

const EmployeeList: React.FC<Props> = ({ employees, transactions, onAddTransaction, onUpdateEmployee, onToggleStatus }) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const getEmployeeStats = (id: string) => {
    const empTransactions = transactions.filter(t => t.employeeId === id);
    const wages = empTransactions.filter(t => t.type === 'WAGE').reduce((s, t) => s + t.amount, 0);
    const advances = empTransactions.filter(t => t.type === 'ADVANCE').reduce((s, t) => s + t.amount, 0);
    return { balance: wages - advances, totalAdvances: advances };
  };

  const filteredEmployees = employees.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSetLimit = (emp: Employee) => {
    const current = emp.advanceLimit || 0;
    const val = prompt(`${emp.name} için yeni avans limiti:`, current.toString());
    if (val !== null && !isNaN(parseFloat(val))) {
      onUpdateEmployee({ ...emp, advanceLimit: parseFloat(val) });
    }
  };

  const handleAddAdvance = (emp: Employee) => {
    const amtStr = prompt(`${emp.name} avans miktarı:`);
    if (amtStr === null || isNaN(parseFloat(amtStr))) return;
    
    const amount = parseFloat(amtStr);
    const stats = getEmployeeStats(emp.id);
    const limit = emp.advanceLimit || 0;

    if (stats.totalAdvances + amount > limit) {
      alert(`⚠️ Dur yolcu! ${emp.name} için toplam avans limiti (${limit.toLocaleString()} ₺) aşılıyor.\n\nMevcut Toplam Avans: ${stats.totalAdvances.toLocaleString()} ₺\nİstenen: ${amount.toLocaleString()} ₺\nKalan Limit: ${(limit - stats.totalAdvances).toLocaleString()} ₺`);
      return;
    }

    onAddTransaction(emp.id, 'ADVANCE', amount, 'Avans');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder="Personel ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>
        <button className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 shadow-lg shadow-blue-100">
          <UserPlus size={18} />
          <span>Yeni Personel</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredEmployees.map(emp => {
          const { balance, totalAdvances } = getEmployeeStats(emp.id);
          const limit = emp.advanceLimit || 0;
          const advanceUsagePerc = limit > 0 ? Math.min(100, Math.round((totalAdvances / limit) * 100)) : 0;

          return (
            <div key={emp.id} className={`bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl transition relative overflow-hidden group ${!emp.active ? 'opacity-60 grayscale' : ''}`}>
              {/* Profile Background & Photo */}
              <div className="h-24 bg-gradient-to-r from-blue-500 to-indigo-600 relative overflow-hidden">
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors"></div>
              </div>
              <div className="px-6 pb-6 -mt-12 relative z-10">
                <div className="flex items-end justify-between mb-4">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-3xl border-4 border-white bg-slate-100 overflow-hidden flex items-center justify-center shadow-lg">
                      {emp.imageUrl ? (
                        <img src={emp.imageUrl} alt={emp.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-3xl font-black text-slate-400">{emp.name.charAt(0)}</span>
                      )}
                    </div>
                    <button className="absolute bottom-0 right-0 p-1.5 bg-white rounded-xl shadow-md text-blue-600 border border-slate-100">
                      <Camera size={14} />
                    </button>
                  </div>
                  <button 
                    onClick={() => handleSetLimit(emp)}
                    className="p-2 text-slate-400 hover:bg-slate-50 hover:text-blue-600 rounded-xl mb-4 transition-colors"
                    title="Limit Ayarla"
                  >
                    <Settings size={20} />
                  </button>
                </div>

                <div>
                  <h4 className="text-lg font-black text-slate-900 leading-none">{emp.name}</h4>
                  <p className="text-sm font-bold text-blue-600 uppercase tracking-wide mt-1">{emp.role}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-6">
                  <div className="p-3 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase">Yevmiye</p>
                    <p className="text-sm font-bold text-slate-800">{emp.dailyRate.toLocaleString()} ₺</p>
                  </div>
                  <div className={`p-3 rounded-2xl ${balance > 0 ? 'bg-green-50' : 'bg-slate-50'}`}>
                    <p className="text-[10px] font-black text-slate-400 uppercase">Bakiye</p>
                    <p className={`text-sm font-black ${balance > 0 ? 'text-green-600' : 'text-slate-800'}`}>{balance.toLocaleString()} ₺</p>
                  </div>
                </div>

                {/* Advance Limit Visualizer */}
                <div className="mt-6 p-4 bg-orange-50/50 rounded-2xl border border-orange-100">
                    <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-1.5 text-[10px] font-black text-orange-700 uppercase tracking-wider">
                            <ShieldAlert size={12} /> Avans Limiti
                        </div>
                        <span className="text-[10px] font-bold text-slate-500">{totalAdvances.toLocaleString()} / {limit.toLocaleString()} ₺</span>
                    </div>
                    <div className="h-2 bg-orange-100 rounded-full overflow-hidden">
                        <div 
                            className={`h-full transition-all duration-700 ${advanceUsagePerc > 90 ? 'bg-red-500' : 'bg-orange-500'}`}
                            style={{ width: `${advanceUsagePerc}%` }}
                        ></div>
                    </div>
                    {advanceUsagePerc > 80 && (
                        <p className="text-[9px] font-bold text-red-600 mt-1.5 flex items-center gap-1 uppercase">
                           ⚠️ Limit dolmak üzere!
                        </p>
                    )}
                </div>

                <div className="flex gap-2 mt-6">
                  <button 
                    onClick={() => onAddTransaction(emp.id, 'WAGE', emp.dailyRate, 'Manuel Yevmiye')}
                    className="flex-1 bg-blue-50 text-blue-700 py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-blue-600 hover:text-white transition"
                  >
                    <PlusCircle size={18} /> Yevmiye
                  </button>
                  <button 
                    onClick={() => handleAddAdvance(emp)}
                    className="flex-1 bg-orange-50 text-orange-700 py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-orange-600 hover:text-white transition"
                  >
                    <MinusCircle size={18} /> Avans
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EmployeeList;