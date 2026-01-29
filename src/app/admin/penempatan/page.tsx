import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardLayout from '@/components/layout/DashboardLayout'
import StatsCard from '@/components/dashboard/StatsCard'
import { Briefcase, UserCheck, CheckCircle, Clock } from 'lucide-react'
import PenempatanTable from '@/components/admin/PenempatanTable'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function ManajemenPenempatanPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin') {
    redirect('/login')
  }

  try {
    // Get statistics
    const [
      { count: totalPenempatan },
      { count: aktif },
      { count: selesai },
      { count: belumDinilai }
    ] = await Promise.all([
      supabase.from('penempatan_magang').select('*', { count: 'exact', head: true }),
      supabase.from('penempatan_magang').select('*', { count: 'exact', head: true }).eq('status', 'aktif'),
      supabase.from('penempatan_magang').select('*', { count: 'exact', head: true }).eq('status', 'selesai'),
      supabase.from('penempatan_magang').select('*', { count: 'exact', head: true }).is('nilai', null)
    ])

    // Get penempatan data
    const { data: penempatanData, error: penempatanError } = await supabase
      .from('penempatan_magang')
      .select('*')
      .order('created_at', { ascending: false })

    if (penempatanError) {
      console.error('Error fetching penempatan:', penempatanError)
    }

    // Get related data
    const [
      { data: siswaData },
      { data: dudiData },
      { data: guruData }
    ] = await Promise.all([
      supabase.from('siswa').select('id, nis, nama_lengkap, kelas_jurusan'),
      supabase.from('dudi').select('id, nama_perusahaan'),
      supabase.from('guru').select('id, nama_lengkap')
    ])

    // Manual join
    const penempatanWithDetails = (penempatanData || []).map(penempatan => ({
      ...penempatan,
      siswa: siswaData?.find(s => s.id === penempatan.siswa_id),
      dudi: dudiData?.find(d => d.id === penempatan.dudi_id),
      pembimbing: guruData?.find(g => g.id === penempatan.pembimbing_id)
    }))

    return (
      <DashboardLayout profile={profile}>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manajemen Penempatan Magang</h1>
            <p className="text-gray-600 mt-1">Kelola penempatan siswa di DUDI</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatsCard
              title="Total Penempatan"
              value={totalPenempatan || 0}
              icon={Briefcase}
            />
            <StatsCard
              title="Magang Aktif"
              value={aktif || 0}
              icon={UserCheck}
            />
            <StatsCard
              title="Selesai"
              value={selesai || 0}
              icon={CheckCircle}
            />
            <StatsCard
              title="Belum Dinilai"
              value={belumDinilai || 0}
              icon={Clock}
            />
          </div>

          {/* Penempatan Table */}
          <PenempatanTable initialData={penempatanWithDetails} />
        </div>
      </DashboardLayout>
    )
  } catch (error) {
    console.error('Page error:', error)
    return (
      <DashboardLayout profile={profile}>
        <div className="p-8">
          <div className="bg-red-50 border border-red-200 rounded p-4">
            <p className="text-red-800 font-semibold">Terjadi kesalahan saat memuat data</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }
}