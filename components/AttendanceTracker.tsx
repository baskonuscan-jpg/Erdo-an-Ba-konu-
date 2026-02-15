
import React, { useState } from 'react';
import { Employee } from '../types';
import { CheckCircle2, Circle, Save, Calendar } from 'lucide-react';

interface Props {
  employees: Employee[];
  onSaveAttendance: (selectedIds: string[]) => void;
}

const AttendanceTracker: React.FC<Props> = ({ employees, onSaveAttendance }) => {
  const activeEmployees = employees.filter(e => e.active);
  const [selected, setSelected] = useState<Set<string>>(new Set(activeEmployees.map(e => e.id)));

  const toggleEmployee = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  const today = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Calendar className="text-blue-600" size={20} />
            Günlük Yoklama & Yevmiye
          </h3>
          <p className="text-sm text-slate-500">{today}</p>
        </div>
        <button 
          onClick={() => onSaveAttendance(Array.from(selected))}
          className="flex items-center justify-center space-x-2 bg-green-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-green-700 transition shadow-lg shadow-green-100"
        >
          <Save size={18} />
          <span>Yevmiyeleri İşle ({selected.size})</span>
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 p-6">
        {activeEmployees.map(emp => (
          <div 
            key={emp.id}
            onClick={() => toggleEmployee(emp.id)}
            className={`cursor-pointer p-4 rounded-xl border-2 transition-all flex items-center justify-between ${
              selected.has(emp.id) 
                ? 'border-blue-600 bg-blue-50/50' 
                : 'border-slate-100 bg-white hover:border-slate-200'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-600">
                {emp.name.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-slate-900">{emp.name}</p>
                <p className="text-xs text-slate-500">{emp.dailyRate} ₺ / Gün</p>
              </div>
            </div>
            {selected.has(emp.id) ? (
              <CheckCircle2 className="text-blue-600" size={24} />
            ) : (
              <Circle className="text-slate-300" size={24} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AttendanceTracker;
