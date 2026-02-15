
import React from 'react';
import { Project, InventoryItem } from '../types';
import { MapPin, Info, Edit3, Package, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface Props {
  projects: Project[];
  inventory: InventoryItem[];
  onUpdate: (project: Project) => void;
}

const ProjectManagement: React.FC<Props> = ({ projects, inventory, onUpdate }) => {
  const handleProgressChange = (p: Project) => {
    const val = prompt(`${p.name} için manuel ilerleme yüzdesi (0-100):`, p.progress.toString());
    if (val && !isNaN(parseInt(val))) {
      onUpdate({ ...p, progress: Math.min(100, Math.max(0, parseInt(val))) });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Devam Ediyor': return 'text-green-600 bg-green-50';
      case 'Duraklatıldı': return 'text-orange-600 bg-orange-50';
      case 'Tamamlandı': return 'text-blue-600 bg-blue-50';
      default: return 'text-slate-600 bg-slate-50';
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {projects.map(project => (
        <div key={project.id} className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
          
          <div className="flex justify-between items-start mb-10">
            <div>
              <div className={`inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-4 ${getStatusColor(project.status)}`}>
                <div className="w-2 h-2 rounded-full bg-current mr-2 animate-pulse" />
                {project.status}
              </div>
              <h3 className="text-2xl font-black text-[#0f172a] tracking-tighter">{project.name}</h3>
              <p className="flex items-center text-slate-400 text-xs font-bold mt-2 uppercase tracking-widest">
                <MapPin size={14} className="mr-1 text-[#f59e0b]" /> {project.location}
              </p>
            </div>
            <button onClick={() => handleProgressChange(project)} className="p-4 bg-slate-50 text-slate-400 hover:bg-[#f59e0b] hover:text-[#0f172a] rounded-[1.2rem] transition-all">
              <Edit3 size={20} />
            </button>
          </div>

          <div className="space-y-4 mb-10">
            <div className="flex justify-between items-end">
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest">İş İlerleme Durumu</span>
              <span className="text-3xl font-black text-[#0f172a]">%{project.progress}</span>
            </div>
            <div className="h-4 bg-slate-100 rounded-full overflow-hidden p-1 border border-slate-50">
              <div 
                className="h-full bg-gradient-to-r from-[#f59e0b] to-amber-300 rounded-full transition-all duration-1000" 
                style={{ width: `${project.progress}%` }}
              ></div>
            </div>
          </div>

          {/* Dinamik Malzeme Analiz Bölümü */}
          <div className="bg-slate-50/80 rounded-3xl p-6 border border-slate-100">
             <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Package size={14} className="text-blue-600" /> ŞANTİYE MALZEME ANALİZİ (YAPILAN / KALAN)
             </h4>
             <div className="space-y-6">
                {project.requiredMaterials.map(req => {
                   const item = inventory.find(i => i.id === req.itemId);
                   if (!item) return null;
                   
                   const used = item.used; // Bu şantiyeye sevk edilen
                   const total = req.totalRequired; // Proje için gereken toplam
                   const perc = Math.min(100, Math.round((used / total) * 100));
                   const missing = Math.max(0, total - used);

                   return (
                      <div key={req.itemId}>
                         <div className="flex justify-between text-[11px] font-black text-slate-700 mb-2">
                            <span>{item.name.toUpperCase()}</span>
                            <span className="text-blue-600">{used} / {total} {item.unit}</span>
                         </div>
                         <div className="h-2 bg-slate-200 rounded-full overflow-hidden mb-2">
                            <div 
                                className={`h-full rounded-full transition-all duration-1000 ${perc < 50 ? 'bg-orange-500' : 'bg-blue-500'}`} 
                                style={{ width: `${perc}%` }}
                            ></div>
                         </div>
                         {missing > 0 && (
                            <p className="text-[9px] font-bold text-red-500 flex items-center gap-1">
                               <AlertTriangle size={10} /> Eksik: {missing} {item.unit} daha gerekli.
                            </p>
                         )}
                      </div>
                   );
                })}
             </div>
             
             <div className="mt-6 flex gap-3">
                <div className="flex-1 bg-white p-3 rounded-2xl border border-slate-100 flex items-center gap-3">
                   <div className="w-8 h-8 bg-green-100 text-green-600 rounded-lg flex items-center justify-center"><CheckCircle2 size={16}/></div>
                   <div>
                      <p className="text-[9px] font-black text-slate-400">MALZEME VERİMLİLİK</p>
                      <p className="text-xs font-black text-green-600">Aktif Sevk</p>
                   </div>
                </div>
             </div>
          </div>

          <div className="mt-8 pt-8 border-t border-slate-100 flex items-start gap-4">
            <Info size={18} className="text-[#f59e0b] mt-1 shrink-0" />
            <p className="text-sm text-slate-500 italic font-medium leading-relaxed">
              "{project.description}"
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProjectManagement;
