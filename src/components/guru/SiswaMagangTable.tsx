'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, Edit } from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import NilaiDialog from './NilaiDialog'

interface SiswaMagangTableProps {
  initialData: any[]
}

export default function SiswaMagangTable({ initialData }: SiswaMagangTableProps) {
  const [data, setData] = useState(initialData)
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedPenempatan, setSelectedPenempatan] = useState<any | null>(null)

  const filteredData = data.filter(item =>
    item.siswa?.nama_lengkap.toLowerCase().includes(search.toLowerCase()) ||
    item.dudi?.nama_perusahaan.toLowerCase().includes(search.toLowerCase())
  )

  const handleNilai = (penempatan: any) => {
    setSelectedPenempatan(penempatan)
    setDialogOpen(true)
  }

  const refreshData = () => {
    window.location.reload()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Siswa Magang</CardTitle>
        <div className="flex items-center gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Cari siswa atau DUDI..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Siswa</TableHead>
                <TableHead>DUDI</TableHead>
                <TableHead>Periode</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Nilai</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    Tidak ada data siswa magang
                  </TableCell>
                </TableRow>
              ) : (
                filteredData.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{item.siswa?.nama_lengkap}</p>
                        <p className="text-sm text-gray-500">{item.siswa?.kelas_jurusan}</p>
                      </div>
                    </TableCell>
                    <TableCell>{item.dudi?.nama_perusahaan}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <p>{format(new Date(item.tanggal_mulai), 'dd MMM yyyy', { locale: id })}</p>
                        <p className="text-gray-500">s/d</p>
                        <p>{format(new Date(item.tanggal_selesai), 'dd MMM yyyy', { locale: id })}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={item.status === 'aktif' ? 'default' : 'secondary'}>
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {item.nilai ? (
                        <span className="font-semibold text-green-600">{item.nilai}</span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleNilai(item)}
                        disabled={item.status === 'aktif'}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        {item.nilai ? 'Edit Nilai' : 'Beri Nilai'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      {selectedPenempatan && (
        <NilaiDialog
          open={dialogOpen}
          onClose={() => {
            setDialogOpen(false)
            setSelectedPenempatan(null)
          }}
          penempatan={selectedPenempatan}
          onSuccess={refreshData}
        />
      )}
    </Card>
  )
}