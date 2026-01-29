import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardLayout from '@/components/layout/DashboardLayout'
import SiswaMagangTable from '@/components/guru/SiswaMagangTable'

export default async function SiswaMagangPage() {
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

  // Get penempatan magang data
  const { data: penempatanData } = await supabase
    .from('penempatan_magang')
    .select(`
      *,
      siswa!inner(
        id,
        nama_lengkap,
        kelas_jurusan,
        pembimbing_id
      ),
      dudi(nama_perusahaan)
    `)
    .eq('siswa.pembimbing_id', guruData.id)
    .order('created_at', { ascending: false })

  return (
    <DashboardLayout profile={profile}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manajemen Siswa Magang</h1>
          <p className="text-gray-600 mt-1">Kelola dan beri nilai siswa yang Anda bimbing</p>
        </div>

        <SiswaMagangTable initialData={penempatanData || []} />
      </div>
    </DashboardLayout>
  )
}