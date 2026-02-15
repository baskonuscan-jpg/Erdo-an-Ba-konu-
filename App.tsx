
import React, { useState, useEffect } from 'react';
import { AppState, Employee, Transaction, Project, InventoryItem } from './types';
import Dashboard from './components/Dashboard';
import EmployeeList from './components/EmployeeList';
import AttendanceTracker from './components/AttendanceTracker';
import ProjectManagement from './components/ProjectManagement';
import InventoryManagement from './components/InventoryManagement';
import Reports from './components/Reports';
import EmployeePortal from './components/EmployeePortal';
import { parseSmartCommand } from './services/geminiService';
import { 
  LayoutDashboard, Users, Clock, Sparkles, Send, 
  Menu, Search, Mic, CheckSquare, FileBarChart,
  HardHat, Package, Landmark, Wallet, Shield, Zap, Anchor,
  Eye, LogOut
} from 'lucide-react';

const STORAGE_KEY = 'erdogan_insaat_final_v2';

const INITIAL_DATA: AppState = {
  employees: [
    { id: '1', name: 'Ahmet Yılmaz', role: 'Kalıp Ustası', dailyRate: 1800, startDate: '2023-01-01', active: true, advanceLimit: 5000 },
    { id: '2', name: 'Mehmet Demir', role: 'Demirci', dailyRate: 1400, startDate: '2023-02-15', active: true, advanceLimit: 3000 },
    { id: '3', name: 'Süleyman Öz', role: 'Elektrik Ustası', dailyRate: 2200, startDate: '2023-05-10', active: true, advanceLimit: 7500 },
  ],
  transactions: [
    { id: 't1', date: '2024-03-25', type: 'EXPENSE', amount: 4500, note: 'Mazot Alımı', location: 'Vadi Konakları', category: 'Yakıt' }
  ],
  projects: [
    { 
      id: 'p1', name: 'Vadi Konakları', location: 'Kadıköy', progress: 45, status: 'Devam Ediyor', 
      description: 'Kaba inşaat aşaması devam ediyor.', budget: 1500000, startDate: '2024-01-10',
      requiredMaterials: [
        { itemId: 'i1', totalRequired: 1000 },
        { itemId: 'i2', totalRequired: 50 }
      ]
    },
    { 
      id: 'p2', name: 'Eser İş Merkezi', location: 'Beşiktaş', progress: 85, status: 'Devam Ediyor', 
      description: 'İnce işler ve elektrik tesisatı.', budget: 850000, startDate: '2023-11-15',
      requiredMaterials: [
        { itemId: 'i1', totalRequired: 500 }
      ]
    }
  ],
  inventory: [
    { id: 'i1', name: 'Çimento (Torba)', unit: 'Adet', stock: 150, used: 450 },
    { id: 'i2', name: 'İnşaat Demiri', unit: 'Ton', stock: 5, used: 25 }
  ],
  needs: [
    { id: 'n1', name: 'Hilti Kırıcı', quantity: '2 Adet', priority: 'Acil', isPurchased: false, project: 'Vadi Konakları' }
  ]
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : INITIAL_DATA;
  });
  
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [smartInput, setSmartInput] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [viewMode, setViewMode] = useState<'BOSS' | 'EMPLOYEE'>('BOSS');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const addTransaction = (empId?: string, type: any = 'WAGE', amount: number = 0, note: string = '', location?: string, category?: any) => {
    const newTx: Transaction = {
      id: crypto.randomUUID(),
      employeeId: empId,
      date: new Date().toISOString().split('T')[0],
      type,
      amount,
      note,
      location,
      category
    };
    setState(prev => ({ ...prev, transactions: [newTx, ...prev.transactions] }));
  };

  const updateEmployee = (emp: Employee) => {
    setState(prev => ({
      ...prev,
      employees: prev.employees.map(e => e.id === emp.id ? emp : e)
    }));
  };

  const handleSmartCommand = async () => {
    if (!smartInput.trim()) return;
    setLoadingAi(true);
    const result = await parseSmartCommand(smartInput, state.employees);
    if (result.found && result.actionType === 'TRANSACTION') {
      const d = result.data;
      const emp = state.employees.find(e => e.name.toLowerCase().includes(d.employeeName?.toLowerCase() || ''));
      const empId = emp?.id;
      
      // Smart command logic also needs to check limits for advances
      if (emp && d.type === 'ADVANCE') {
        const totalAdvances = state.transactions
          .filter(t => t.employeeId === emp.id && t.type === 'ADVANCE')
          .reduce((s, t) => s + t.amount, 0);
        
        const limit = emp.advanceLimit || 0;
        if (totalAdvances + d.amount > limit) {
          alert(`Hata: ${emp.name} için avans limiti (${limit.toLocaleString()} ₺) aşılıyor! Mevcut toplam: ${totalAdvances.toLocaleString()} ₺`);
          setLoadingAi(false);
          return;
        }
      }

      addTransaction(empId, d.type, d.amount, d.note, d.location, d.category);
      setSmartInput('');
      alert("Başkan, komut sisteme işlendi.");
    }
    setLoadingAi(false);
  };

  if (viewMode === 'EMPLOYEE') {
    return <EmployeePortal employees={state.employees} transactions={state.transactions} onBack={() => setViewMode('BOSS')} />;
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#f8fafc] text-slate-900 pb-20 lg:pb-0">
      
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-80 bg-[#0f172a] text-white transform transition-transform duration-500 lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} shadow-2xl`}>
        <div className="h-full flex flex-col">
          <div className="p-8 pb-10 border-b border-slate-800/50">
            <div className="relative w-28 h-28 mx-auto mb-6">
                <div className="absolute inset-0 bg-[#f59e0b] rounded-full blur-2xl opacity-10"></div>
                <div className="relative h-full w-full bg-[#1e293b] rounded-full border-4 border-[#f59e0b] flex flex-col items-center justify-center p-4 shadow-xl">
                    <Anchor className="text-[#f59e0b] w-10 h-10 mb-1" />
                    <Zap className="absolute -right-1 top-6 text-yellow-400 w-5 h-5 animate-pulse" />
                </div>
            </div>
            <div className="text-center">
                <h1 className="text-sm font-black text-white tracking-[0.2em] uppercase">ERDOĞAN İNŞAAT</h1>
                <p className="text-[10px] font-bold text-[#f59e0b] mt-1 tracking-widest uppercase italic">Erdoğan Başkonuş</p>
            </div>
          </div>

          <nav className="flex-1 px-6 py-8 space-y-1 overflow-y-auto custom-scrollbar">
            <NavItem active={activeTab === 'dashboard'} onClick={() => {setActiveTab('dashboard'); setIsSidebarOpen(false);}} icon={<LayoutDashboard size={20} />} label="Yönetim Paneli" />
            <NavItem active={activeTab === 'projects'} onClick={() => {setActiveTab('projects'); setIsSidebarOpen(false);}} icon={<Landmark size={20} />} label="Şantiye Analizi" />
            <NavItem active={activeTab === 'inventory'} onClick={() => {setActiveTab('inventory'); setIsSidebarOpen(false);}} icon={<Package size={20} />} label="Depo & Sevkiyat" />
            <div className="pt-8 pb-2 text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] px-4">EKİP & YOKLAMA</div>
            <NavItem active={activeTab === 'staff'} onClick={() => {setActiveTab('staff'); setIsSidebarOpen(false);}} icon={<Users size={20} />} label="Usta Kadrosu" />
            <NavItem active={activeTab === 'attendance'} onClick={() => {setActiveTab('attendance'); setIsSidebarOpen(false);}} icon={<CheckSquare size={20} />} label="Günlük Yoklama" />
            <div className="pt-8 pb-2 text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] px-4">MUHASEBE</div>
            <NavItem active={activeTab === 'history'} onClick={() => {setActiveTab('history'); setIsSidebarOpen(false);}} icon={<Wallet size={20} />} label="Kasa Hareketleri" />
            <NavItem active={activeTab === 'reports'} onClick={() => {setActiveTab('reports'); setIsSidebarOpen(false);}} icon={<FileBarChart size={20} />} label="PDF Çıktılar" />
          </nav>
          
          <div className="p-6 border-t border-slate-800/50">
             <button 
                onClick={() => setViewMode('EMPLOYEE')}
                className="w-full bg-[#f59e0b] text-[#0f172a] p-4 rounded-2xl flex items-center justify-center gap-3 hover:scale-105 transition-all font-black text-xs shadow-lg shadow-amber-500/20"
             >
                <Eye size={16} /> PERSONEL SİSTEMİNE GEÇ
             </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 lg:ml-80">
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100 px-8 py-6 flex items-center justify-between">
           <div className="flex items-center gap-4">
              <button onClick={() => setIsSidebarOpen(true)} className="p-2 lg:hidden bg-slate-100 rounded-xl"><Menu size={20} /></button>
              <div>
                <h2 className="text-xl font-black text-[#0f172a] tracking-tight">{activeTab.toUpperCase()}</h2>
                <p className="text-[10px] font-black text-slate-400 mt-0.5 uppercase tracking-widest">
                    {new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })}
                </p>
              </div>
           </div>
           <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-full text-[10px] font-black">
                 <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div> SİSTEM AKTİF
              </div>
           </div>
        </header>

        <div className="p-6 md:p-10 space-y-10 max-w-7xl mx-auto">
          {/* AI Input */}
          <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 items-center">
              <div className="flex-1 w-full relative group">
                  <Sparkles className="absolute left-6 top-1/2 -translate-y-1/2 text-[#f59e0b]" size={20} />
                  <input 
                    value={smartInput}
                    onChange={(e) => setSmartInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSmartCommand()}
                    placeholder="Başkan komutunu yaz: 'Mehmet ustaya 1000 TL avans'..."
                    className="w-full pl-16 pr-14 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-[#f59e0b]/30 outline-none"
                  />
              </div>
              <button 
                  onClick={handleSmartCommand} 
                  disabled={loadingAi} 
                  className="w-full md:w-auto bg-[#0f172a] text-[#f59e0b] px-10 py-4 rounded-2xl font-black text-xs flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
              >
                  {loadingAi ? '...' : <><Send size={18} /> GÖNDER</>}
              </button>
          </div>

          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {activeTab === 'dashboard' && <Dashboard employees={state.employees} transactions={state.transactions} />}
            {activeTab === 'projects' && <ProjectManagement projects={state.projects} inventory={state.inventory} onUpdate={(p) => setState(prev => ({...prev, projects: prev.projects.map(x => x.id === p.id ? p : x)}))} />}
            {activeTab === 'inventory' && <InventoryManagement inventory={state.inventory} needs={state.needs} onUpdateStock={(i) => setState(prev => ({...prev, inventory: prev.inventory.map(x => x.id === i.id ? i : x)}))} onToggleNeed={(id) => setState(prev => ({...prev, needs: prev.needs.map(x => x.id === id ? {...x, isPurchased: !x.isPurchased} : x)}))} />}
            {activeTab === 'staff' && <EmployeeList employees={state.employees} transactions={state.transactions} onAddTransaction={addTransaction} onUpdateEmployee={updateEmployee} onToggleStatus={()=>{}} />}
            {activeTab === 'attendance' && <AttendanceTracker employees={state.employees} onSaveAttendance={(ids) => {
              ids.forEach(id => {
                const emp = state.employees.find(e => e.id === id);
                if (emp) addTransaction(id, 'WAGE', emp.dailyRate, 'Günlük Yevmiye');
              });
              alert("Başkan, yoklama işlendi.");
              setActiveTab('dashboard');
            }} />}
            {activeTab === 'history' && <KasaDefteri transactions={state.transactions} employees={state.employees} />}
            {activeTab === 'reports' && <Reports employees={state.employees} transactions={state.transactions} />}
          </div>
        </div>
      </main>

      {/* Mobile Nav */}
      <nav className="fixed bottom-0 inset-x-0 bg-white border-t p-4 flex justify-around lg:hidden z-50">
        <MobileNavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard size={22} />} />
        <MobileNavItem active={activeTab === 'projects'} onClick={() => setActiveTab('projects')} icon={<Landmark size={22} />} />
        <MobileNavItem active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} icon={<Package size={22} />} />
        <MobileNavItem active={activeTab === 'history'} onClick={() => setActiveTab('history')} icon={<Wallet size={22} />} />
      </nav>
    </div>
  );
};

const NavItem = ({ active, onClick, icon, label }: any) => (
  <button onClick={onClick} className={`w-full flex items-center space-x-4 px-6 py-4 rounded-2xl transition-all duration-300 ${active ? 'bg-[#f59e0b] text-[#0f172a] font-black shadow-lg shadow-amber-500/20 translate-x-2' : 'text-slate-500 hover:bg-slate-800/50 hover:text-white'}`}>
    {icon}
    <span className="text-xs tracking-widest font-bold uppercase">{label}</span>
  </button>
);

const MobileNavItem = ({ active, onClick, icon }: any) => (
  <button onClick={onClick} className={`p-3 rounded-2xl transition-all ${active ? 'text-[#f59e0b] bg-amber-50 shadow-lg' : 'text-slate-400'}`}>{icon}</button>
);

const KasaDefteri = ({ transactions, employees }: any) => (
  <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
    <div className="p-8 font-black text-lg text-[#0f172a] border-b border-slate-50 flex items-center justify-between">
        KASA DEFTERİ
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Canlı Akış</span>
    </div>
    <div className="divide-y divide-slate-50 max-h-[60vh] overflow-auto">
      {transactions.map((tx: any) => (
        <div key={tx.id} className="p-6 flex justify-between items-center hover:bg-slate-50 transition-all">
          <div className="flex items-center gap-5">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${tx.type === 'WAGE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {tx.type === 'WAGE' ? <Zap size={20}/> : <Wallet size={20}/>}
            </div>
            <div>
                <p className="font-black text-[#0f172a]">{tx.employeeId ? employees.find((e: any) => e.id === tx.employeeId)?.name : tx.note}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">{tx.date} • {tx.location || 'Genel'}</p>
            </div>
          </div>
          <p className={`text-xl font-black ${tx.type === 'WAGE' ? 'text-green-600' : 'text-red-600'}`}>
            {tx.type === 'WAGE' ? '+' : '-'}{tx.amount.toLocaleString()} ₺
          </p>
        </div>
      ))}
    </div>
  </div>
);

export default App;