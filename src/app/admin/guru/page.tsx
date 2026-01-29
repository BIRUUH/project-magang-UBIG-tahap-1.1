import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardLayout from '@/components/layout/DashboardLayout'
import StatsCard from '@/components/dashboard/StatsCard'
import { Users, UserCheck, GraduationCap, TrendingUp } from 'lucide-react'
import GuruTable from '@/components/admin/GuruTable'

export default async function ManajemenGuruPage() {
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

  // Get statistics
  const [
    { count: totalGuru },
    { count: guruAktif },
  ] = await Promise.all([
    supabase.from('guru').select('*', { count: 'exact', head: true }),
    supabase.from('guru').select('*', { count: 'exact', head: true }).eq('status', 'aktif'),
  ])

  // Get guru data dengan siswa bimbingan
  const { data: guruData, error: guruError } = await supabase
    .from('guru')
    .select('*')
    .order('created_at', { ascending: false })

  // Debug: log error jika ada
  if (guruError) {
    console.error('Error fetching guru:', guruError)
  }

  // Debug: log data
  console.log('Guru data:', guruData)

  // Hitung siswa bimbingan untuk setiap guru
  let guruWithCounts = guruData || []
  
  if (guruData && guruData.length > 0) {
    const countsPromises = guruData.map(async (guru) => {
      const { count } = await supabase
        .from('siswa')
        .select('*', { count: 'exact', head: true })
        .eq('pembimbing_id', guru.id)
      
      return {
        ...guru,
        siswa_bimbingan: [{ count: count || 0 }]
      }
    })

    guruWithCounts = await Promise.all(countsPromises)
  }

  // Calculate total siswa dalam bimbingan and rata-rata
  const totalSiswaBimbingan = guruWithCounts.reduce((sum, guru: any) => 
    sum + (guru.siswa_bimbingan?.[0]?.count || 0), 0)
  
  const rataRataSiswa = guruAktif && guruAktif > 0 ? Math.round(totalSiswaBimbingan / guruAktif) : 0

  return (
    <DashboardLayout profile={profile}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manajemen Guru</h1>
          <p className="text-gray-600 mt-1">Kelola data guru pembimbing</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Guru"
            value={totalGuru || 0}
            icon={Users}
          />
          <StatsCard
            title="Guru Aktif"
            value={guruAktif || 0}
            icon={UserCheck}
          />
          <StatsCard
            title="Siswa dalam Bimbingan"
            value={totalSiswaBimbingan}
            icon={GraduationCap}
          />
          <StatsCard
            title="Rata-rata Siswa"
            value={rataRataSiswa}
            icon={TrendingUp}
            description="Per guru"
          />
        </div>

        {/* Debug info */}
        {guruError && (
          <div className="bg-red-50 border border-red-200 rounded p-4 text-red-800">
            <p className="font-semibold">Error fetching data:</p>
            <p className="text-sm">{guruError.message}</p>
          </div>
        )}

        {/* Guru Table */}
        <GuruTable initialData={guruWithCounts} />
      </div>
    </DashboardLayout>
  )
}