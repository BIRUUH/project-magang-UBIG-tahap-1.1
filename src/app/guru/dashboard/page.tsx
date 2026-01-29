import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardLayout from '@/components/layout/DashboardLayout'
import StatsCard from '@/components/dashboard/StatsCard'
import { Users, UserCheck, BookOpen } from 'lucide-react'

export default async function GuruDashboardPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'guru') {
    redirect('/login')
  }

  // Get guru data
  const { data: guruData } = await supabase
    .from('guru')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!guruData) {
    return (
      <DashboardLayout profile={profile}>
        <div className="text-center py-12">
          <p className="text-gray-600">Data guru tidak ditemukan. Silakan hubungi administrator.</p>
        </div>
      </DashboardLayout>
    )
  }

  // Get statistics
  const [
    { count: totalSiswa },
    { count: siswaAktifMagang },
    { count: totalLogbook }
  ] = await Promise.all([
    supabase
      .from('siswa')
      .select('*', { count: 'exact', head: true })
      .eq('pembimbing_id', guruData.id),
    supabase
      .from('siswa')
      .select('*', { count: 'exact', head: true })
      .eq('pembimbing_id', guruData.id)
      .eq('status', 'magang'),
    supabase
      .from('logbook')
      .select('*, siswa!inner(pembimbing_id)', { count: 'exact', head: true })
      .eq('siswa.pembimbing_id', guruData.id)
  ])

  return (
    <DashboardLayout profile={profile}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Guru</h1>
          <p className="text-gray-600 mt-1">Selamat datang kembali, {profile.full_name}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatsCard
            title="Total Siswa Bimbingan"
            value={totalSiswa || 0}
            icon={Users}
            description="Siswa yang Anda bimbing"
          />
          <StatsCard
            title="Siswa Aktif Magang"
            value={siswaAktifMagang || 0}
            icon={UserCheck}
            description="Sedang magang"
          />
          <StatsCard
            title="Total Logbook"
            value={totalLogbook || 0}
            icon={BookOpen}
            description="Jurnal tercatat"
          />
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-semibold text-blue-900 mb-2">Panduan Penggunaan</h3>
          <ul className="space-y-2 text-blue-800">
            <li>• Kelola siswa magang Anda di menu <strong>Siswa Magang</strong></li>
            <li>• Verifikasi jurnal harian siswa di menu <strong>Approval Jurnal</strong></li>
            <li>• Berikan nilai untuk siswa yang telah menyelesaikan magang</li>
          </ul>
        </div>
      </div>
    </DashboardLayout>
  )
}