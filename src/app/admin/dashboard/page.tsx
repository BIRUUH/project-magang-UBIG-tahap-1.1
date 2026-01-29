import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardLayout from '@/components/layout/DashboardLayout'
import StatsCard from '@/components/dashboard/StatsCard'
import { Users, Building2, Briefcase, BookOpen, Calendar, CheckCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

export default async function AdminDashboardPage() {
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
    { count: totalSiswa },
    { count: totalDudi },
    { count: totalSiswaMagang },
    { count: totalLogbook },
    { data: recentMagang },
    { data: recentLogbook },
    { data: dudiAktif }
  ] = await Promise.all([
    supabase.from('siswa').select('*', { count: 'exact', head: true }),
    supabase.from('dudi').select('*', { count: 'exact', head: true }).eq('status', 'aktif'),
    supabase.from('penempatan_magang').select('*', { count: 'exact', head: true }).eq('status', 'aktif'),
    supabase.from('logbook').select('*', { count: 'exact', head: true }),
    supabase
      .from('penempatan_magang')
      .select(`
        *,
        siswa:siswa(nama_lengkap, kelas_jurusan),
        dudi:dudi(nama_perusahaan)
      `)
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('logbook')
      .select(`
        *,
        siswa:siswa(nama_lengkap, kelas_jurusan)
      `)
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('dudi')
      .select('*')
      .eq('status', 'aktif')
      .limit(5)
  ])

  return (
    <DashboardLayout profile={profile}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Admin</h1>
          <p className="text-gray-600 mt-1">Selamat datang kembali, {profile.full_name}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Siswa"
            value={totalSiswa || 0}
            icon={Users}
            description="Siswa terdaftar"
          />
          <StatsCard
            title="DUDI Partner"
            value={totalDudi || 0}
            icon={Building2}
            description="Mitra aktif"
          />
          <StatsCard
            title="Siswa Magang"
            value={totalSiswaMagang || 0}
            icon={Briefcase}
            description="Sedang magang"
          />
          <StatsCard
            title="Total Logbook"
            value={totalLogbook || 0}
            icon={BookOpen}
            description="Jurnal tercatat"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Magang */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Magang Terbaru
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentMagang && recentMagang.length > 0 ? (
                  recentMagang.map((magang: any) => (
                    <div key={magang.id} className="flex items-start justify-between border-b pb-3 last:border-0">
                      <div>
                        <p className="font-medium text-gray-900">{magang.siswa?.nama_lengkap}</p>
                        <p className="text-sm text-gray-600">{magang.siswa?.kelas_jurusan}</p>
                        <p className="text-sm text-blue-600 mt-1">{magang.dudi?.nama_perusahaan}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant={magang.status === 'aktif' ? 'default' : 'secondary'}>
                          {magang.status}
                        </Badge>
                        <p className="text-xs text-gray-500 mt-1">
                          {format(new Date(magang.tanggal_mulai), 'dd MMM yyyy', { locale: id })}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">Belum ada data magang</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Logbook */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Logbook Terbaru
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentLogbook && recentLogbook.length > 0 ? (
                  recentLogbook.map((log: any) => (
                    <div key={log.id} className="flex items-start justify-between border-b pb-3 last:border-0">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{log.siswa?.nama_lengkap}</p>
                        <p className="text-sm text-gray-600 line-clamp-2 mt-1">{log.kegiatan}</p>
                      </div>
                      <div className="text-right ml-4">
                        <Badge 
                          variant={
                            log.status === 'disetujui' ? 'default' :
                            log.status === 'ditolak' ? 'destructive' :
                            'secondary'
                          }
                        >
                          {log.status}
                        </Badge>
                        <p className="text-xs text-gray-500 mt-1">
                          {format(new Date(log.tanggal), 'dd MMM', { locale: id })}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">Belum ada logbook</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Active DUDI */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              DUDI Aktif
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dudiAktif && dudiAktif.length > 0 ? (
                dudiAktif.map((dudi: any) => (
                  <div key={dudi.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <h4 className="font-semibold text-gray-900">{dudi.nama_perusahaan}</h4>
                    <p className="text-sm text-gray-600 mt-1">{dudi.penanggung_jawab}</p>
                    <p className="text-sm text-gray-500 mt-1">{dudi.kontak}</p>
                    <Badge className="mt-2" variant="outline">Aktif</Badge>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 col-span-full text-center py-4">Belum ada DUDI aktif</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}