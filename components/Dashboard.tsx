
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area
} from 'recharts';
import { Employee, Transaction } from '../types';
import { Users, TrendingUp, CreditCard, Wallet, HardHat, Fuel, Landmark, Zap } from 'lucide-react';

interface Props {
  employees: Employee[];
  transactions: Transaction[];
}

const Dashboard: React.FC<Props> = ({ employees, transactions }) => {
  const totalWages = transactions.filter(t => t.type === 'WAGE').reduce((sum, t) => sum + t.amount, 0);
  const totalAdvances = transactions.filter(t => t.type === 'ADVANCE').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'EXPENSE').reduce((sum, t) => sum + t.amount, 0);
  const balance = totalWages - totalAdvances;

  const chartData = transactions.slice(-10).map(t => ({
    name: t.date.split('-')[2],
    amount: t.amount,
  }));

  return (
    <div className="space-y-10">
      {/* Üst Özet Kartları - Premium Design */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Aktif Ekip" value={employees.filter(e => e.active).length} sub="Saha Personeli" icon={<Users />} color="navy" />
        <StatCard title="Saha Gideri" value={`${totalExpenses.toLocaleString()} ₺`} sub="Genel Harcamalar" icon={<Fuel />} color="amber" />
        <StatCard title="Verilen Avans" value={`${totalAdvances.toLocaleString()} ₺`} sub="Personel Cari" icon={<Wallet />} color="white" />
        <StatCard title="Net Hakediş" value={`${balance.toLocaleString()} ₺`} sub="Kalan Borç" icon={<Zap />} color="dark" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Nakit Akışı - Branded Chart */}
        <div className="lg:col-span-2 bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-10">
            <div>
                <h3 className="text-2xl font-black text-[#0f172a] tracking-tight">Finansal Radar</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Son İşlemlerin Dağılımı</p>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 'bold'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 'bold'}} />
                <Tooltip 
                    contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.2)', padding: '15px'}} 
                    itemStyle={{fontWeight: '900', color: '#0f172a'}}
                />
                <Area type="monotone" dataKey="amount" stroke="#f59e0b" strokeWidth={4} fillOpacity={1} fill="url(#colorAmt)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Proje Durumları - Industrial Style */}
        <div className="bg-[#0f172a] text-white p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
          <div className="absolute -top-10 -right-10 opacity-5 group-hover:scale-110 transition-transform duration-1000">
            <Landmark size={240} />
          </div>
          <h3 className="text-xl font-black mb-10 flex items-center gap-3">
            <HardHat size={26} className="text-[#f59e0b]" /> Aktif Şantiyeler
          </h3>
          <div className="space-y-10 relative z-10">
            <ProjectMini name="Vadi Konakları" progress={45} status="Kaba İnşaat" />
            <ProjectMini name="Eser İş Merkezi" progress={85} status="İnce İşler" />
            <ProjectMini name="Villa Revizyon" progress={12} status="Yıkım" />
          </div>
          <div className="mt-12 p-6 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-sm">
            <p className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em] mb-2 underline decoration-amber-500/30">BAŞKANIN NOTU</p>
            <p className="text-sm text-slate-300 italic font-medium leading-relaxed">"Güvenlik her zaman önce gelir. Malzeme sevklerini yarın sabah erkenden tamamlayalım."</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, sub, icon, color }: any) => {
  const themes: any = {
    amber: 'bg-[#f59e0b] text-[#0f172a] shadow-amber-200',
    navy: 'bg-[#0f172a] text-white shadow-slate-200',
    white: 'bg-white text-[#0f172a] border-slate-100',
    dark: 'bg-slate-800 text-white shadow-slate-900',
  };
  return (
    <div className={`p-8 rounded-[2.5rem] border shadow-sm transition-all hover:scale-[1.03] ${themes[color]}`}>
      <div className="flex justify-between items-start mb-6">
        <div className={`p-4 rounded-2xl ${color === 'white' ? 'bg-slate-50' : 'bg-white/10'}`}>
          {icon}
        </div>
      </div>
      <p className={`text-[10px] font-black uppercase tracking-[0.2em] mb-2 ${color === 'amber' ? 'text-[#0f172a]/60' : 'text-slate-400'}`}>{title}</p>
      <p className="text-3xl font-black mb-1 tracking-tighter">{value}</p>
      <p className={`text-[10px] font-bold ${color === 'amber' ? 'text-[#0f172a]/40' : 'text-slate-500'}`}>{sub}</p>
    </div>
  );
};

const ProjectMini = ({ name, progress, status }: any) => (
  <div>
    <div className="flex justify-between text-sm font-black mb-3">
      <span className="text-slate-200">{name}</span>
      <span className="text-[#f59e0b]">%{progress}</span>
    </div>
    <div className="h-3 bg-white/5 rounded-full overflow-hidden mb-2 p-0.5 border border-white/10">
      <div className="h-full bg-gradient-to-r from-[#f59e0b] to-amber-300 rounded-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
    </div>
    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{status}</p>
  </div>
);

export default Dashboard;
