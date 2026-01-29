import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardLayout from '@/components/layout/DashboardLayout'
import StatsCard from '@/components/dashboard/StatsCard'
import { Building2, CheckCircle, XCircle, Users } from 'lucide-react'
import DudiTable from '@/components/admin/DudiTable'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function ManajemenDudiPage() {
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
      { count: totalDudi },
      { count: dudiAktif },
      { count: dudiNonAktif }
    ] = await Promise.all([
      supabase.from('dudi').select('*', { count: 'exact', head: true }),
      supabase.from('dudi').select('*', { count: 'exact', head: true }).eq('status', 'aktif'),
      supabase.from('dudi').select('*', { count: 'exact', head: true }).eq('status', 'tidak_aktif')
    ])

    // Get DUDI data
    const { data: dudiData, error: dudiError } = await supabase
      .from('dudi')
      .select('*')
      .order('created_at', { ascending: false })

    if (dudiError) {
      console.error('Error fetching DUDI:', dudiError)
    }

    // Get siswa magang count for each DUDI
    const dudiWithCounts = await Promise.all(
      (dudiData || []).map(async (dudi) => {
        const { count } = await supabase
          .from('penempatan_magang')
          .select('*', { count: 'exact', head: true })
          .eq('dudi_id', dudi.id)
          .eq('status', 'aktif')
        
        return {
          ...dudi,
          penempatan_magang: [{ count: count || 0 }]
        }
      })
    )

    const totalSiswaMagang = dudiWithCounts.reduce((sum, dudi: any) => 
      sum + (dudi.penempatan_magang?.[0]?.count || 0), 0)

    return (
      <DashboardLayout profile={profile}>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manajemen DUDI</h1>
            <p className="text-gray-600 mt-1">Kelola data Dunia Usaha Dunia Industri (Mitra Perusahaan)</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatsCard
              title="Total DUDI"
              value={totalDudi || 0}
              icon={Building2}
            />
            <StatsCard
              title="DUDI Aktif"
              value={dudiAktif || 0}
              icon={CheckCircle}
            />
            <StatsCard
              title="DUDI Tidak Aktif"
              value={dudiNonAktif || 0}
              icon={XCircle}
            />
            <StatsCard
              title="Siswa Magang"
              value={totalSiswaMagang}
              icon={Users}
              description="Total penempatan"
            />
          </div>

          {/* DUDI Table */}
          <DudiTable initialData={dudiWithCounts} />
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
            <p className="text-red-600 text-sm mt-2">Silakan refresh halaman atau hubungi administrator</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }
}