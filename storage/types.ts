// taskhero/storage/types.ts

export type Task = {
  id: string;
  name: string;
  deadline: string; // Kita akan simpan dalam format ISO String agar mudah diolah
  notificationId?: string; // ID untuk cancel notifikasi nanti
};

export type UserStats = {
  xp: number;
  level: number;
  streak: number;
  lastCompletionDate: string | null; // Tanggal terakhir menyelesaikan tugas
};