import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardLayout from '@/components/layout/DashboardLayout'
import StatsCard from '@/components/dashboard/StatsCard'
import { Users, UserCheck, CheckCircle, UserX } from 'lucide-react'
import SiswaTable from '@/components/admin/SiswaTable'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function ManajemenSiswaPage() {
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
      { count: totalSiswa },
      { count: siswaMagang },
      { count: siswaSelesai },
      { count: siswaTanpaPembimbing }
    ] = await Promise.all([
      supabase.from('siswa').select('*', { count: 'exact', head: true }),
      supabase.from('siswa').select('*', { count: 'exact', head: true }).eq('status', 'magang'),
      supabase.from('siswa').select('*', { count: 'exact', head: true }).eq('status', 'selesai'),
      supabase.from('siswa').select('*', { count: 'exact', head: true }).is('pembimbing_id', null)
    ])

    // Get siswa data
    const { data: siswaData, error: siswaError } = await supabase
      .from('siswa')
      .select('*')
      .order('created_at', { ascending: false })

    if (siswaError) {
      console.error('Error fetching siswa:', siswaError)
    }

    // Get guru data
    const { data: guruData, error: guruError } = await supabase
      .from('guru')
      .select('id, nama_lengkap')

    if (guruError) {
      console.error('Error fetching guru:', guruError)
    }

    // Manual join siswa dengan guru
    const siswaWithGuru = (siswaData || []).map(siswa => ({
      ...siswa,
      pembimbing: (guruData || []).find(guru => guru.id === siswa.pembimbing_id) || null
    }))

    return (
      <DashboardLayout profile={profile}>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manajemen Siswa</h1>
            <p className="text-gray-600 mt-1">Kelola data siswa dan penugasan magang</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatsCard
              title="Total Siswa"
              value={totalSiswa || 0}
              icon={Users}
            />
            <StatsCard
              title="Sedang Magang"
              value={siswaMagang || 0}
              icon={UserCheck}
            />
            <StatsCard
              title="Selesai Magang"
              value={siswaSelesai || 0}
              icon={CheckCircle}
            />
            <StatsCard
              title="Tanpa Pembimbing"
              value={siswaTanpaPembimbing || 0}
              icon={UserX}
            />
          </div>

          {/* Siswa Table */}
          <SiswaTable initialData={siswaWithGuru} />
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