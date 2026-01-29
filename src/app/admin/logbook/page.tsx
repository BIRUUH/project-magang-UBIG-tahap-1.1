import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardLayout from '@/components/layout/DashboardLayout'
import StatsCard from '@/components/dashboard/StatsCard'
import { BookOpen, Clock, CheckCircle, XCircle } from 'lucide-react'
import LogbookTable from '@/components/admin/LogbookTable'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function ManajemenLogbookPage() {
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
      { count: totalLogbook },
      { count: pending },
      { count: disetujui },
      { count: ditolak }
    ] = await Promise.all([
      supabase.from('logbook').select('*', { count: 'exact', head: true }),
      supabase.from('logbook').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('logbook').select('*', { count: 'exact', head: true }).eq('status', 'disetujui'),
      supabase.from('logbook').select('*', { count: 'exact', head: true }).eq('status', 'ditolak')
    ])

    // Get logbook data
    const { data: logbookData, error: logbookError } = await supabase
      .from('logbook')
      .select('*')
      .order('tanggal', { ascending: false })

    if (logbookError) {
      console.error('Error fetching logbook:', logbookError)
    }

    // Get siswa data WITH pembimbing_id
    const { data: siswaData } = await supabase
      .from('siswa')
      .select('id, nis, nama_lengkap, kelas_jurusan, pembimbing_id')

    // Get guru data
    const { data: guruData } = await supabase
      .from('guru')
      .select('id, nama_lengkap')

    // Manual join siswa with guru
    const siswaWithGuru = (siswaData || []).map((siswa: any) => {
      const guru = guruData?.find((g: any) => g.id === siswa.pembimbing_id)
      return { ...siswa, guru }
    })

    // Manual join logbook with siswa
    const logbookWithSiswa = (logbookData || []).map((log: any) => {
      const siswa = siswaWithGuru.find((s: any) => s.id === log.siswa_id)
      return { ...log, siswa }
    })

    return (
      <DashboardLayout profile={profile}>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manajemen Logbook</h1>
            <p className="text-gray-600 mt-1">Monitor dan kelola jurnal harian siswa magang</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatsCard
              title="Total Logbook"
              value={totalLogbook || 0}
              icon={BookOpen}
            />
            <StatsCard
              title="Menunggu Verifikasi"
              value={pending || 0}
              icon={Clock}
            />
            <StatsCard
              title="Disetujui"
              value={disetujui || 0}
              icon={CheckCircle}
            />
            <StatsCard
              title="Ditolak"
              value={ditolak || 0}
              icon={XCircle}
            />
          </div>

          {/* Logbook Table */}
          <LogbookTable initialData={logbookWithSiswa} />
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