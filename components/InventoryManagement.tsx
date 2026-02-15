
import React from 'react';
import { InventoryItem, NeedItem } from '../types';
import { Package, PlusCircle, MinusCircle, ListTodo, CheckCircle2, Truck } from 'lucide-react';

interface Props {
  inventory: InventoryItem[];
  needs: NeedItem[];
  onUpdateStock: (item: InventoryItem) => void;
  onToggleNeed: (id: string) => void;
}

const InventoryManagement: React.FC<Props> = ({ inventory, needs, onUpdateStock, onToggleNeed }) => {
  const handleStockUpdate = (item: InventoryItem, action: 'add' | 'remove') => {
    const val = prompt(`${action === 'add' ? 'Stok Girişi' : 'Şantiyeye Sevk'} Miktarı (${item.unit}):`);
    if (val && !isNaN(parseFloat(val))) {
      const amount = parseFloat(val);
      if (action === 'add') {
        onUpdateStock({ ...item, stock: item.stock + amount });
      } else {
        const project = prompt("Hangi Şantiyeye Sevk Ediliyor?") || "Genel";
        onUpdateStock({ ...item, stock: Math.max(0, item.stock - amount), used: item.used + amount });
        alert(`${amount} ${item.unit} ${item.name} -> ${project} şantiyesine sevk edildi.`);
      }
    }
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-right duration-500">
      <section>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-2xl font-black text-slate-800 flex items-center gap-3">
              <Package className="text-blue-600" size={28} /> Depo & Envanter
            </h3>
            <p className="text-sm text-slate-500 font-medium">Anlık stok durumu ve sevk takibi</p>
          </div>
          <button className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-slate-800 transition shadow-lg shadow-slate-200">
            Yeni Kalem Tanımla
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {inventory.map(item => (
            <div key={item.id} className="bg-white p-7 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center font-black">
                    {item.name.charAt(0)}
                </div>
                <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-black uppercase">{item.unit}</span>
              </div>
              <h4 className="font-bold text-lg text-slate-800 mb-2">{item.name}</h4>
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-slate-50 p-4 rounded-2xl">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Stok</p>
                  <p className="text-2xl font-black text-slate-900">{item.stock}</p>
                </div>
                <div className="bg-blue-50 p-4 rounded-2xl">
                  <p className="text-[10px] font-bold text-blue-400 uppercase mb-1">Giden</p>
                  <p className="text-2xl font-black text-blue-700">{item.used}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={() => handleStockUpdate(item, 'add')}
                  className="flex-1 flex items-center justify-center gap-2 bg-slate-900 text-white py-3.5 rounded-2xl font-bold text-sm hover:bg-slate-800 transition"
                >
                  <PlusCircle size={18} /> Giriş
                </button>
                <button 
                  onClick={() => handleStockUpdate(item, 'remove')}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white py-3.5 rounded-2xl font-bold text-sm hover:bg-blue-700 transition shadow-lg shadow-blue-100"
                >
                  <Truck size={18} /> Sevk
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                <ListTodo className="text-orange-600" size={24} /> Satın Alma Listesi
            </h3>
            <span className="text-xs font-bold text-slate-400">{needs.filter(n => !n.isPurchased).length} Bekleyen İhtiyaç</span>
        </div>
        <div className="divide-y divide-slate-50">
          {needs.map(need => (
            <div key={need.id} className={`p-6 flex items-center justify-between transition group ${need.isPurchased ? 'bg-slate-50/50' : 'hover:bg-slate-50/50'}`}>
              <div className="flex items-center gap-5">
                <button onClick={() => onToggleNeed(need.id)} className={`w-12 h-12 rounded-2xl transition flex items-center justify-center ${need.isPurchased ? 'text-green-600 bg-green-100' : 'text-slate-300 bg-slate-100 group-hover:bg-blue-100 group-hover:text-blue-600'}`}>
                  {need.isPurchased ? <CheckCircle2 size={24} /> : <div className="w-5 h-5 border-2 border-current rounded-lg" />}
                </button>
                <div>
                  <h5 className={`font-bold text-lg ${need.isPurchased ? 'line-through text-slate-400' : 'text-slate-800'}`}>{need.name}</h5>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm font-bold text-slate-500">{need.quantity}</span>
                    <span className="text-slate-300">•</span>
                    <span className="text-xs font-bold text-blue-600 uppercase">{need.project || 'Genel Saha'}</span>
                  </div>
                </div>
              </div>
              <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                need.priority === 'Acil' ? 'bg-red-500 text-white' : 
                need.priority === 'Orta' ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-500'
              }`}>
                {need.priority}
              </span>
            </div>
          ))}
        </div>
        <div className="p-8 bg-slate-50/50">
          <button className="w-full py-4 bg-white text-slate-700 font-black rounded-2xl border-2 border-dashed border-slate-200 hover:border-blue-400 hover:text-blue-600 transition-all flex items-center justify-center gap-3">
            <PlusCircle size={20} /> Yeni Talep Oluştur
          </button>
        </div>
      </section>
    </div>
  );
};

export default InventoryManagement;
