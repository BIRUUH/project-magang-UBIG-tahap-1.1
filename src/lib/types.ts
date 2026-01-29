export type UserRole = 'admin' | 'guru' | 'siswa'

export interface Profile {
  id: string
  email: string
  full_name: string
  role: UserRole
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface Siswa {
  id: string
  user_id?: string
  nis: string
  nama_lengkap: string
  kelas_jurusan: string
  kontak?: string
  status: 'aktif' | 'magang' | 'selesai'
  pembimbing_id?: string
  created_at: string
  updated_at: string
  pembimbing?: Guru
  penempatan?: PenempatanMagang[]
}

export interface Guru {
  id: string
  user_id?: string
  nip: string
  nama_lengkap: string
  mata_pelajaran?: string
  kontak?: string
  status: 'aktif' | 'tidak_aktif'
  created_at: string
  updated_at: string
}

export interface Dudi {
  id: string
  nama_perusahaan: string
  kontak?: string
  penanggung_jawab?: string
  alamat?: string
  status: 'aktif' | 'tidak_aktif'
  created_at: string
  updated_at: string
}

export interface PenempatanMagang {
  id: string
  siswa_id: string
  dudi_id: string
  pembimbing_id?: string
  tanggal_mulai: string
  tanggal_selesai: string
  nilai?: number
  status: 'aktif' | 'selesai'
  created_at: string
  updated_at: string
  siswa?: Siswa
  dudi?: Dudi
  pembimbing?: Guru
}

export interface Logbook {
  id: string
  siswa_id: string
  penempatan_id: string
  tanggal: string
  kegiatan: string
  kendala?: string
  status: 'pending' | 'disetujui' | 'ditolak'
  catatan_guru?: string
  created_at: string
  updated_at: string
  siswa?: Siswa
}

export interface PengaturanSekolah {
  id: string
  logo_url?: string
  nama_sekolah: string
  alamat?: string
  telepon?: string
  email?: string
  website?: string
  kepala_sekolah?: string
  npsn?: string
  updated_at: string
}