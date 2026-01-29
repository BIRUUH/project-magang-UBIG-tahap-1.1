import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardLayout from '@/components/layout/DashboardLayout'
import StatsCard from '@/components/dashboard/StatsCard'
import { BookOpen, CheckCircle, Clock, XCircle } from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

export default async function SiswaDashboardPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'siswa') {
    redirect('/login')
  }

  // Get siswa data
  const { data: siswaData } = await supabase
    .from('siswa')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!siswaData) {
    return (
      <DashboardLayout profile={profile}>
        <div className="text-center py-12">
          <p className="text-gray-600">Data siswa tidak ditemukan. Silakan hubungi administrator.</p>
        </div>
      </DashboardLayout>
    )
  }

  // Get statistics
  const [
    { count: totalJurnal },
    { count: jurnalDisetujui },
    { count: jurnalPending },
    { count: jurnalDitolak }
  ] = await Promise.all([
    supabase
      .from('logbook')
      .select('*', { count: 'exact', head: true })
      .eq('siswa_id', siswaData.id),
    supabase
      .from('logbook')
      .select('*', { count: 'exact', head: true })
      .eq('siswa_id', siswaData.id)
      .eq('status', 'disetujui'),
    supabase
      .from('logbook')
      .select('*', { count: 'exact', head: true })
      .eq('siswa_id', siswaData.id)
      .eq('status', 'pending'),
    supabase
      .from('logbook')
      .select('*', { count: 'exact', head: true })
      .eq('siswa_id', siswaData.id)
      .eq('status', 'ditolak')
  ])

  const currentDate = format(new Date(), 'EEEE, dd MMMM yyyy', { locale: id })

  return (
    <DashboardLayout profile={profile}>
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-lg p-8">
          <h1 className="text-3xl font-bold">Selamat datang, {profile.full_name}!</h1>
          <p className="mt-2 text-blue-100">{currentDate}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Jurnal"
            value={totalJurnal || 0}
            icon={BookOpen}
            description="Jurnal yang telah dibuat"
          />
          <StatsCard
            title="Jurnal Disetujui"
            value={jurnalDisetujui || 0}
            icon={CheckCircle}
            description="Telah diverifikasi"
          />
          <StatsCard
            title="Jurnal Pending"
            value={jurnalPending || 0}
            icon={Clock}
            description="Menunggu verifikasi"
          />
          <StatsCard
            title="Jurnal Ditolak"
            value={jurnalDitolak || 0}
            icon={XCircle}
            description="Perlu diperbaiki"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border rounded-lg p-6">
            <h3 className="font-semibold text-lg mb-4">Panduan Penggunaan</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  1
                </div>
                <div>
                  <p className="font-medium">Cari Tempat Magang</p>
                  <p className="text-sm text-gray-600">Lihat daftar DUDI yang tersedia di menu Magang Saya</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  2
                </div>
                <div>
                  <p className="font-medium">Tulis Jurnal Harian</p>
                  <p className="text-sm text-gray-600">Catat kegiatan magang Anda setiap hari di menu Jurnal Magang</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  3
                </div>
                <div>
                  <p className="font-medium">Tunggu Verifikasi Guru</p>
                  <p className="text-sm text-gray-600">Guru pembimbing akan memverifikasi jurnal Anda</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-blue-50 border border-green-200 rounded-lg p-6">
            <h3 className="font-semibold text-lg mb-4 text-green-900">Tips Menulis Jurnal</h3>
            <ul className="space-y-2 text-green-800">
              <li className="flex items-start gap-2">
                <span className="text-green-600">✓</span>
                <span className="text-sm">Tulis jurnal setiap hari setelah selesai magang</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600">✓</span>
                <span className="text-sm">Jelaskan kegiatan dengan detail dan jelas</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600">✓</span>
                <span className="text-sm">Catat kendala yang dihadapi jika ada</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600">✓</span>
                <span className="text-sm">Anda bisa edit jurnal selama belum disetujui guru</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}