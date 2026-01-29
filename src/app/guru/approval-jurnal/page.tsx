import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardLayout from '@/components/layout/DashboardLayout'
import StatsCard from '@/components/dashboard/StatsCard'
import { BookOpen, Clock, CheckCircle, XCircle } from 'lucide-react'
import ApprovalJurnalTable from '@/components/guru/ApprovalJurnalTable'

export default async function ApprovalJurnalPage() {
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
          <p className="text-gray-600">Data guru tidak ditemukan.</p>
        </div>
      </DashboardLayout>
    )
  }

  // Get statistics
  const [
    { count: totalLogbook },
    { count: belumDiverifikasi },
    { count: disetujui },
    { count: ditolak }
  ] = await Promise.all([
    supabase
      .from('logbook')
      .select('*, siswa!inner(pembimbing_id)', { count: 'exact', head: true })
      .eq('siswa.pembimbing_id', guruData.id),
    supabase
      .from('logbook')
      .select('*, siswa!inner(pembimbing_id)', { count: 'exact', head: true })
      .eq('siswa.pembimbing_id', guruData.id)
      .eq('status', 'pending'),
    supabase
      .from('logbook')
      .select('*, siswa!inner(pembimbing_id)', { count: 'exact', head: true })
      .eq('siswa.pembimbing_id', guruData.id)
      .eq('status', 'disetujui'),
    supabase
      .from('logbook')
      .select('*, siswa!inner(pembimbing_id)', { count: 'exact', head: true })
      .eq('siswa.pembimbing_id', guruData.id)
      .eq('status', 'ditolak')
  ])

  // Get logbook data
  const { data: logbookData } = await supabase
    .from('logbook')
    .select(`
      *,
      siswa!inner(
        id,
        nis,
        nama_lengkap,
        kelas_jurusan,
        pembimbing_id
      )
    `)
    .eq('siswa.pembimbing_id', guruData.id)
    .order('created_at', { ascending: false })

  return (
    <DashboardLayout profile={profile}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Approval Jurnal Harian</h1>
          <p className="text-gray-600 mt-1">Verifikasi dan beri catatan untuk jurnal siswa</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatsCard
            title="Total Logbook"
            value={totalLogbook || 0}
            icon={BookOpen}
          />
          <StatsCard
            title="Belum Diverifikasi"
            value={belumDiverifikasi || 0}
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

        <ApprovalJurnalTable initialData={logbookData || []} />
      </div>
    </DashboardLayout>
  )
}