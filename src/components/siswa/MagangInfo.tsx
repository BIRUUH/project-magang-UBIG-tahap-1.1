import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  User, 
  IdCard, 
  Building2, 
  MapPin, 
  Phone, 
  GraduationCap,
  Calendar,
  CheckCircle
} from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

interface MagangInfoProps {
  siswaData: any
  penempatanData: any
}

export default function MagangInfo({ siswaData, penempatanData }: MagangInfoProps) {
  return (
    <div className="space-y-6">
      {/* Success Alert */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
        <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
        <div>
          <p className="font-semibold text-green-900">Anda sudah terdaftar di tempat magang!</p>
          <p className="text-sm text-green-700 mt-1">
            Pastikan untuk mengisi jurnal harian Anda setiap hari.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Data Siswa */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Data Siswa
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <IdCard className="h-5 w-5 text-gray-500 mt-1" />
              <div>
                <p className="text-sm text-gray-600">NIS</p>
                <p className="font-semibold">{siswaData.nis}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <User className="h-5 w-5 text-gray-500 mt-1" />
              <div>
                <p className="text-sm text-gray-600">Nama Lengkap</p>
                <p className="font-semibold">{siswaData.nama_lengkap}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <GraduationCap className="h-5 w-5 text-gray-500 mt-1" />
              <div>
                <p className="text-sm text-gray-600">Kelas/Jurusan</p>
                <p className="font-semibold">{siswaData.kelas_jurusan}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-gray-500 mt-1" />
              <div>
                <p className="text-sm text-gray-600">Kontak</p>
                <p className="font-semibold">{siswaData.kontak || '-'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detail Tempat Magang */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Detail Tempat Magang
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <Building2 className="h-5 w-5 text-gray-500 mt-1" />
              <div>
                <p className="text-sm text-gray-600">Nama Perusahaan</p>
                <p className="font-semibold">{penempatanData.dudi?.nama_perusahaan}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-gray-500 mt-1" />
              <div>
                <p className="text-sm text-gray-600">Kontak</p>
                <p className="font-semibold">{penempatanData.dudi?.kontak || '-'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <User className="h-5 w-5 text-gray-500 mt-1" />
              <div>
                <p className="text-sm text-gray-600">Penanggung Jawab</p>
                <p className="font-semibold">{penempatanData.dudi?.penanggung_jawab || '-'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-gray-500 mt-1" />
              <div>
                <p className="text-sm text-gray-600">Alamat</p>
                <p className="font-semibold">{penempatanData.dudi?.alamat || '-'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Guru Pembimbing & Periode */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              Guru Pembimbing
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {siswaData.pembimbing ? (
              <>
                <div className="flex items-start gap-3">
                  <User className="h-5 w-5 text-gray-500 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600">Nama Guru</p>
                    <p className="font-semibold">{siswaData.pembimbing.nama_lengkap}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <GraduationCap className="h-5 w-5 text-gray-500 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600">Mata Pelajaran</p>
                    <p className="font-semibold">{siswaData.pembimbing.mata_pelajaran || '-'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-gray-500 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600">Kontak</p>
                    <p className="font-semibold">{siswaData.pembimbing.kontak || '-'}</p>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-gray-500">Belum ada pembimbing yang ditugaskan</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Periode Magang
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-gray-500 mt-1" />
              <div>
                <p className="text-sm text-gray-600">Tanggal Mulai</p>
                <p className="font-semibold">
                  {format(new Date(penempatanData.tanggal_mulai), 'dd MMMM yyyy', { locale: id })}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-gray-500 mt-1" />
              <div>
                <p className="text-sm text-gray-600">Tanggal Selesai</p>
                <p className="font-semibold">
                  {format(new Date(penempatanData.tanggal_selesai), 'dd MMMM yyyy', { locale: id })}
                </p>
              </div>
            </div>
            <Separator />
            <div>
              <p className="text-sm text-gray-600 mb-2">Status</p>
              <Badge variant="default" className="text-base px-3 py-1">
                {penempatanData.status === 'aktif' ? 'Sedang Magang' : 'Selesai'}
              </Badge>
            </div>
            {penempatanData.nilai && (
              <div>
                <p className="text-sm text-gray-600 mb-2">Nilai Akhir</p>
                <p className="text-3xl font-bold text-green-600">{penempatanData.nilai}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}