import { supabase } from './supabase';

// This centralized service allows us to easily switch between mock and real data.
// In a real app, these would be calls to supabase.from('table').select('*')

export const dataService = {
  getSantri: async () => {
    // Simulated Supabase call
    return [
      { name: "Abdullah Malik", nis: "2024001", class: "VII-A", type: "Mukim", status: "Aktif" },
      { name: "M. Yusuf Al-Fatih", nis: "2024002", class: "VII-B", type: "Mukim", status: "Aktif" },
      { name: "Aisyah Humaira", nis: "2024003", class: "VII-A", type: "Non-Mukim", status: "Aktif" },
      { name: "Fatima Az-Zahra", nis: "2024004", class: "VIII-A", type: "Mukim", status: "Aktif" },
      { name: "Zaid Bin Harithah", nis: "2024005", class: "IX-C", type: "Mukim", status: "Cuti" },
    ];
  },

  getStats: async () => {
    return {
      totalSantri: "1,248",
      kehadiran: "94.8%",
      pemasukan: "Rp 1.2M",
      khatam: "18"
    };
  },

  getHafalanLogs: async (nis: string) => {
    return [
      { surah: "Ibrahim", ayat: "1-52", date: "4 Mei 2024", status: "Sangat Lancar", score: "A+", note: "Makhraj diperbaiki" },
      { surah: "Ar-Ra'd", ayat: "1-43", date: "2 Mei 2024", status: "Sedang", score: "B", note: "Perlu murojaah ulang" },
      { surah: "Yusuf", ayat: "1-111", date: "28 April 2024", status: "Sangat Lancar", score: "A", note: "Tartil sangat baik" },
    ];
  },

  getTransactions: async (nis: string) => {
    return [
      { label: "Uang Saku Mingguan", date: "01 Mei 2024", amount: "- Rp 150.000", type: "Tarik" },
      { label: "SPP Syahriah Mei", date: "28 April 2024", amount: "- Rp 850.000", type: "Bayar" },
      { label: "Top-up dari Wali", date: "25 April 2024", amount: "+ Rp 2.000.000", type: "Topup" },
      { label: "Belanja Koperasi", date: "20 April 2024", amount: "- Rp 45.000", type: "Tarik" },
    ];
  }
};
