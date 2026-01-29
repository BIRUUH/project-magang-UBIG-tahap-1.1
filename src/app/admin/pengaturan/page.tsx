import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardLayout from '@/components/layout/DashboardLayout'
import PengaturanForm from '@/components/admin/PengaturanForm'

export default async function PengaturanSekolahPage() {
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

  const { data: settings } = await supabase
    .from('pengaturan_sekolah')
    .select('*')
    .single()

  return (
    <DashboardLayout profile={profile}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Pengaturan Sekolah</h1>
          <p className="text-gray-600 mt-1">Kelola informasi dan pengaturan sekolah</p>
        </div>

        <PengaturanForm settings={settings} />
      </div>
    </DashboardLayout>
  )
}