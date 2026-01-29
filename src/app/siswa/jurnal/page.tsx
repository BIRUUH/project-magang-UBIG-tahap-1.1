import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardLayout from '@/components/layout/DashboardLayout'
import JurnalTable from '@/components/siswa/JurnalTable'

export default async function JurnalMagangPage() {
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
          <p className="text-gray-600">Data siswa tidak ditemukan.</p>
        </div>
      </DashboardLayout>
    )
  }

  // Get logbook data
  const { data: logbookData } = await supabase
    .from('logbook')
    .select('*')
    .eq('siswa_id', siswaData.id)
    .order('tanggal', { ascending: false })

  return (
    <DashboardLayout profile={profile}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Jurnal Magang</h1>
          <p className="text-gray-600 mt-1">Catat kegiatan magang harian Anda</p>
        </div>

        <JurnalTable initialData={logbookData || []} siswaId={siswaData.id} />
      </div>
    </DashboardLayout>
  )
}