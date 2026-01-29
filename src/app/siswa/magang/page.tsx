import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardLayout from '@/components/layout/DashboardLayout'
import MagangInfo from '@/components/siswa/MagangInfo'
import DudiList from '@/components/siswa/DudiList'

export default async function MagangSiswaPage() {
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
    .select(`
      *,
      pembimbing:guru(nama_lengkap, kontak, mata_pelajaran)
    `)
    .eq('user_id', user.id)
    .single()

  if (!siswaData) {
    return (
      <DashboardLayout profile={profile}>
        <div className="text-center py-12">
          <p className="text-gray-600">Data siswa tidak ditemukan.</p>
        </div>
      </DashboardLayout>
    )
  }

  // Check if siswa has active magang
  const { data: penempatanData } = await supabase
    .from('penempatan_magang')
    .select(`
      *,
      dudi(*)
    `)
    .eq('siswa_id', siswaData.id)
    .eq('status', 'aktif')
    .single()

  // Get available DUDI
  const { data: dudiList } = await supabase
    .from('dudi')
    .select('*')
    .eq('status', 'aktif')
    .order('nama_perusahaan')

  return (
    <DashboardLayout profile={profile}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Magang Saya</h1>
          <p className="text-gray-600 mt-1">
            {penempatanData ? 'Informasi tempat magang Anda' : 'Cari dan pilih tempat magang'}
          </p>
        </div>

        {penempatanData ? (
          <MagangInfo 
            siswaData={siswaData} 
            penempatanData={penempatanData} 
          />
        ) : (
          <DudiList dudiList={dudiList || []} siswaId={siswaData.id} />
        )}
      </div>
    </DashboardLayout>
  )
}