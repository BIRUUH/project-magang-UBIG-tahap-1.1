'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Building2, MapPin, Phone, User } from 'lucide-react'

interface DudiListProps {
  dudiList: any[]
  siswaId: string
}

export default function DudiList({ dudiList }: DudiListProps) {
  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-blue-900">
          <strong>Informasi:</strong> Untuk mendaftar magang, silakan hubungi guru pembimbing atau admin sekolah. 
          Berikut adalah daftar perusahaan mitra yang tersedia.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar DUDI Mitra</CardTitle>
          <p className="text-sm text-gray-600 mt-1">
            {dudiList.length} perusahaan mitra tersedia
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dudiList.length === 0 ? (
              <p className="text-gray-500 col-span-full text-center py-8">
                Belum ada DUDI yang tersedia
              </p>
            ) : (
              dudiList.map((dudi) => (
                <div
                  key={dudi.id}
                  className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Building2 className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">{dudi.nama_perusahaan}</h4>
                        <Badge variant="outline" className="mt-1">Aktif</Badge>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    {dudi.penanggung_jawab && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <User className="h-4 w-4" />
                        <span>{dudi.penanggung_jawab}</span>
                      </div>
                    )}
                    {dudi.kontak && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <Phone className="h-4 w-4" />
                        <span>{dudi.kontak}</span>
                      </div>
                    )}
                    {dudi.alamat && (
                      <div className="flex items-start gap-2 text-gray-600">
                        <MapPin className="h-4 w-4 mt-0.5" />
                        <span className="line-clamp-2">{dudi.alamat}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}