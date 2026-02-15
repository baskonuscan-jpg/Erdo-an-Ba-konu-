
import React, { useState } from 'react';
import { Employee, Transaction } from '../types';
import { FileText, Download, User, MapPin, Calendar, Table } from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

// jspdf-autotable types might be missing, but we cast the instance to any where needed.

interface Props {
  employees: Employee[];
  transactions: Transaction[];
}

const Reports: React.FC<Props> = ({ employees, transactions }) => {
  const [reportType, setReportType] = useState<'staff' | 'location'>('staff');
  const [selectedId, setSelectedId] = useState<string>('');

  const generateStaffPDF = (emp: Employee) => {
    // Cast to any to access autoTable method added by jspdf-autotable plugin
    const doc = new jsPDF() as any;
    const empTransactions = transactions.filter(t => t.employeeId === emp.id).sort((a, b) => b.date.localeCompare(a.date));
    
    // Header
    doc.setFontSize(20);
    doc.text("ERDOĞAN İNŞAAT VE ELEKTRİK", 105, 15, { align: "center" });
    doc.setFontSize(14);
    doc.text(`Personel Ekstresi: ${emp.name}`, 105, 25, { align: "center" });
    doc.setFontSize(10);
    doc.text(`Rapor Tarihi: ${new Date().toLocaleDateString('tr-TR')}`, 105, 32, { align: "center" });

    const rows = empTransactions.map(t => [
      t.date,
      t.type === 'WAGE' ? 'Yevmiye' : 'Avans',
      t.location || '-',
      t.note,
      t.type === 'WAGE' ? `${t.amount.toLocaleString()} TL` : '',
      t.type === 'ADVANCE' ? `${t.amount.toLocaleString()} TL` : ''
    ]);

    const totalWage = empTransactions.filter(t => t.type === 'WAGE').reduce((s, t) => s + t.amount, 0);
    const totalAdvance = empTransactions.filter(t => t.type === 'ADVANCE').reduce((s, t) => s + t.amount, 0);

    doc.autoTable({
      startY: 40,
      head: [['Tarih', 'İşlem', 'Şantiye', 'Açıklama', 'Hak Ediş', 'Ödeme']],
      body: rows,
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235] },
      margin: { top: 40 },
    });

    const finalY = doc.lastAutoTable.finalY || 150;
    doc.setFontSize(12);
    doc.text(`Toplam Hak Ediş: ${totalWage.toLocaleString()} TL`, 140, finalY + 10);
    doc.text(`Toplam Ödenen: ${totalAdvance.toLocaleString()} TL`, 140, finalY + 18);
    doc.setFontSize(14);
    doc.text(`KALAN BAKİYE: ${(totalWage - totalAdvance).toLocaleString()} TL`, 140, finalY + 28);

    doc.save(`${emp.name}_Ekstre.pdf`);
  };

  const generateLocationPDF = (locationName: string) => {
    // Cast to any to access autoTable method added by jspdf-autotable plugin
    const doc = new jsPDF() as any;
    const locationTxs = transactions.filter(t => t.location === locationName);
    
    doc.setFontSize(20);
    doc.text("ERDOĞAN İNŞAAT VE ELEKTRİK", 105, 15, { align: "center" });
    doc.text(`Şantiye Raporu: ${locationName}`, 105, 25, { align: "center" });

    // Grouping by date and counting unique employees
    const dates = Array.from(new Set(locationTxs.map(t => t.date))).sort();
    const rows = dates.map(date => {
      const dayTxs = locationTxs.filter(t => t.date === date && t.type === 'WAGE');
      const staffCount = dayTxs.length;
      const staffNames = dayTxs.map(t => employees.find(e => e.id === t.employeeId)?.name).join(", ");
      const dailyTotal = dayTxs.reduce((s, t) => s + t.amount, 0);
      return [date, staffCount, staffNames, `${dailyTotal.toLocaleString()} TL`];
    });

    doc.autoTable({
      startY: 40,
      head: [['Tarih', 'Kişi Sayısı', 'Çalışanlar', 'Günlük Maliyet']],
      body: rows,
      theme: 'striped',
      headStyles: { fillColor: [5, 150, 105] },
    });

    doc.save(`${locationName}_Santiye_Raporu.pdf`);
  };

  // Unique locations from transactions
  const locations = Array.from(new Set(transactions.map(t => t.location).filter(Boolean))) as string[];

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-4 mb-6">
          <button 
            onClick={() => setReportType('staff')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition ${reportType === 'staff' ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
          >
            <User size={18} /> Personel Bazlı
          </button>
          <button 
            onClick={() => setReportType('location')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition ${reportType === 'location' ? 'bg-green-600 text-white' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
          >
            <MapPin size={18} /> Şantiye Bazlı
          </button>
        </div>

        {reportType === 'staff' ? (
          <div className="space-y-4">
            <label className="block text-sm font-bold text-slate-700">Personel Seçin</label>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {employees.map(emp => (
                <div key={emp.id} className="p-4 rounded-xl border border-slate-200 flex items-center justify-between hover:border-blue-300 transition group">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">{emp.name.charAt(0)}</div>
                    <span className="font-bold text-slate-800">{emp.name}</span>
                  </div>
                  <button 
                    onClick={() => generateStaffPDF(emp)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                    title="PDF İndir"
                  >
                    <Download size={20} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <label className="block text-sm font-bold text-slate-700">Şantiye Seçin</label>
            {locations.length === 0 ? (
              <p className="text-slate-400 italic py-4">Henüz lokasyon bilgisi girilmiş işlem bulunmuyor.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {locations.map(loc => (
                  <div key={loc} className="p-4 rounded-xl border border-slate-200 flex items-center justify-between hover:border-green-300 transition">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-bold"><MapPin size={18} /></div>
                      <div>
                        <span className="font-bold text-slate-800 block">{loc}</span>
                        <span className="text-xs text-slate-500">{transactions.filter(t => t.location === loc).length} İşlem</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => generateLocationPDF(loc)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                    >
                      <Download size={20} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex items-start gap-4">
        <div className="bg-blue-600 p-2 rounded-lg text-white"><Table size={20} /></div>
        <div>
          <h4 className="font-bold text-blue-900">Raporlama İpucu</h4>
          <p className="text-blue-800 text-sm mt-1">
            "Şantiye Bazlı" raporlarda, seçilen lokasyonda hangi gün kaç kişinin çalıştığını ve toplam adam/gün sayısını görebilirsiniz. 
            Bu raporları PDF olarak indirip hak ediş dosyalarınıza ekleyebilirsiniz.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Reports;
