
import React, { useState } from 'react';
import { Employee, Transaction } from '../types';
import { UserCheck, Wallet, Calendar, ArrowLeft, Zap, Star } from 'lucide-react';

interface Props {
  employees: Employee[];
  transactions: Transaction[];
  onBack: () => void;
}

const EmployeePortal: React.FC<Props> = ({ employees, transactions, onBack }) => {
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);

  const getPersonalStats = (id: string) => {
    const personal = transactions.filter(t => t.employeeId === id);
    return {
      totalWages: personal.filter(t => t.type === 'WAGE').reduce((a, b) => a + b.amount, 0),
      totalAdvances: personal.filter(t => t.type === 'ADVANCE').reduce((a, b) => a + b.amount, 0),
      workingDays: personal.filter(t => t.type === 'WAGE').length,
      lastAction: personal[0]?.date || 'İşlem yok'
    };
  };

  if (!selectedEmp) {
    return (
      <div className="min-h-screen bg-[#0f172a] p-8 flex flex-col items-center justify-center">
        <div className="text-center mb-12">
           <div className="w-20 h-20 bg-[#f59e0b] rounded-full mx-auto mb-6 flex items-center justify-center text-[#0f172a]">
              <UserCheck size={40} />
           </div>
           <h2 className="text-white text-3xl font-black mb-2 tracking-tight">Personel Takip Sistemi</h2>
           <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Lütfen adınızı seçiniz</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-5xl">
          {employees.filter(e => e.active).map(emp => (
            <button 
              key={emp.id}
              onClick={() => setSelectedEmp(emp)}
              className="bg-slate-800/50 hover:bg-[#f59e0b] hover:text-[#0f172a] text-white p-6 rounded-3xl border border-slate-700 transition-all text-left flex justify-between items-center group"
            >
              <div>
                <p className="font-black text-lg">{emp.name}</p>
                <p className="text-xs font-bold text-slate-500 group-hover:text-[#0f172a]/70 uppercase tracking-widest mt-1">{emp.role}</p>
              </div>
              <ArrowLeft className="rotate-180 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          ))}
        </div>

        <button onClick={onBack} className="mt-12 text-slate-500 font-black text-xs uppercase tracking-widest hover:text-white transition">
           YÖNETİCİ GİRİŞİNE DÖN
        </button>
      </div>
    );
  }

  const stats = getPersonalStats(selectedEmp.id);
  const balance = stats.totalWages - stats.totalAdvances;

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => setSelectedEmp(null)} className="flex items-center gap-2 text-slate-500 font-black text-xs uppercase tracking-widest mb-10 hover:text-[#0f172a] transition">
          <ArrowLeft size={16} /> GERİ DÖN
        </button>

        <div className="bg-[#0f172a] rounded-[3rem] p-10 text-white relative overflow-hidden shadow-2xl mb-10">
           <div className="absolute top-0 right-0 p-12 opacity-10">
              <Star size={180} />
           </div>
           <div className="relative z-10">
              <div className="flex flex-col md:flex-row md:items-center gap-8">
                 <div className="w-24 h-24 bg-gradient-to-tr from-[#f59e0b] to-amber-300 rounded-[2rem] flex items-center justify-center text-[#0f172a] text-4xl font-black">
                    {selectedEmp.name.charAt(0)}
                 </div>
                 <div>
                    <h3 className="text-4xl font-black tracking-tighter mb-2">{selectedEmp.name}</h3>
                    <p className="text-sm font-bold text-[#f59e0b] uppercase tracking-[0.3em]">{selectedEmp.role}</p>
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
                 <div className="bg-white/5 p-6 rounded-3xl border border-white/10 backdrop-blur-md">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Çalışılan Gün</p>
                    <p className="text-3xl font-black text-white">{stats.workingDays} <span className="text-sm text-slate-500">GÜN</span></p>
                 </div>
                 <div className="bg-white/5 p-6 rounded-3xl border border-white/10 backdrop-blur-md">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Toplam Hakediş</p>
                    <p className="text-3xl font-black text-green-400">{stats.totalWages.toLocaleString()} ₺</p>
                 </div>
                 <div className="bg-[#f59e0b] p-6 rounded-3xl shadow-xl shadow-amber-500/20">
                    <p className="text-[10px] font-black text-[#0f172a]/60 uppercase tracking-widest mb-2">Kalan Bakiyeniz</p>
                    <p className="text-3xl font-black text-[#0f172a]">{balance.toLocaleString()} ₺</p>
                 </div>
              </div>
           </div>
        </div>

        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
           <div className="p-8 border-b border-slate-50">
              <h4 className="font-black text-slate-800 flex items-center gap-3">
                 <Calendar className="text-blue-600" /> KAYIT GEÇMİŞİNİZ
              </h4>
           </div>
           <div className="divide-y divide-slate-50">
              {transactions.filter(t => t.employeeId === selectedEmp.id).map(tx => (
                <div key={tx.id} className="p-6 flex justify-between items-center hover:bg-slate-50/50 transition-all">
                   <div>
                      <p className="font-black text-slate-800">{tx.type === 'WAGE' ? 'Yevmiye Girişi' : 'Avans Ödemesi'}</p>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">{tx.date} • {tx.location || 'Saha Kaydı'}</p>
                   </div>
                   <p className={`text-xl font-black ${tx.type === 'WAGE' ? 'text-green-600' : 'text-red-600'}`}>
                      {tx.type === 'WAGE' ? '+' : '-'}{tx.amount.toLocaleString()} ₺
                   </p>
                </div>
              ))}
              {transactions.filter(t => t.employeeId === selectedEmp.id).length === 0 && (
                <div className="p-12 text-center text-slate-400 font-bold italic">Henüz bir kayıt bulunmamaktadır.</div>
              )}
           </div>
        </div>

        <div className="mt-10 p-8 bg-[#0f172a] text-white rounded-[2.5rem] flex items-center justify-between">
           <div className="flex items-center gap-4">
              <Zap className="text-[#f59e0b]" size={30} />
              <div>
                 <p className="text-sm font-black">Başkanın Notu:</p>
                 <p className="text-xs text-slate-400">"Hayırlı işler usta, emniyet kemerini takmayı unutma!"</p>
              </div>
           </div>
           <div className="text-right">
              <p className="text-[10px] font-black text-slate-500 uppercase">Sistem İmzası</p>
              <p className="text-xs font-black text-[#f59e0b]">ERDOĞAN BAŞKONUŞ</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeePortal;
