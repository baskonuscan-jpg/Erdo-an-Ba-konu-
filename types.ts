
export type TransactionType = 'WAGE' | 'ADVANCE' | 'EXPENSE';

export interface Employee {
  id: string;
  name: string;
  role: string;
  dailyRate: number;
  startDate: string;
  active: boolean;
  imageUrl?: string;
  advanceLimit?: number;
}

export interface Transaction {
  id: string;
  employeeId?: string;
  date: string;
  type: TransactionType;
  amount: number;
  note: string;
  location?: string;
  category?: 'Yakıt' | 'Kira' | 'Malzeme' | 'Yemek' | 'Diğer';
}

export interface ProjectMaterial {
  itemId: string;
  totalRequired: number; // Proje için toplam gereken
}

export interface Project {
  id: string;
  name: string;
  location: string;
  progress: number;
  status: 'Planlama' | 'Devam Ediyor' | 'Duraklatıldı' | 'Tamamlandı';
  description: string;
  budget: number;
  startDate: string;
  requiredMaterials: ProjectMaterial[];
}

export interface InventoryItem {
  id: string;
  name: string;
  unit: string;
  stock: number; // Depodaki mevcut (Hemen kullanılabilir)
  used: number;  // Projelerde harcanan (Yapılan kısım)
}

export interface NeedItem {
  id: string;
  name: string;
  quantity: string;
  priority: 'Düşük' | 'Orta' | 'Acil';
  isPurchased: boolean;
  project?: string;
}

export interface AppState {
  employees: Employee[];
  transactions: Transaction[];
  projects: Project[];
  inventory: InventoryItem[];
  needs: NeedItem[];
}