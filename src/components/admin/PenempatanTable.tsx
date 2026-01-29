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
import { Search, Plus, Pencil, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import PenempatanDialog from './PenempatanDialog'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface PenempatanTableProps {
  initialData: any[]
}

export default function PenempatanTable({ initialData }: PenempatanTableProps) {
  const [data, setData] = useState(initialData)
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingPenempatan, setEditingPenempatan] = useState<any | null>(null)
  const supabase = createClient()

  const filteredData = data.filter(item =>
    item.siswa?.nama_lengkap?.toLowerCase().includes(search.toLowerCase()) ||
    item.siswa?.nis?.toLowerCase().includes(search.toLowerCase()) ||
    item.dudi?.nama_perusahaan?.toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus penempatan ini?')) return

    const { error } = await supabase
      .from('penempatan_magang')
      .delete()
      .eq('id', id)

    if (error) {
      toast.error('Gagal menghapus penempatan')
      return
    }

    setData(data.filter(p => p.id !== id))
    toast.success('Penempatan berhasil dihapus')
  }

  const handleEdit = (penempatan: any) => {
    setEditingPenempatan(penempatan)
    setDialogOpen(true)
  }

  const refreshData = () => {
    window.location.reload()
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Data Penempatan Magang</CardTitle>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Tambah Penempatan
          </Button>
        </div>
        <div className="flex items-center gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Cari siswa, NIS, atau DUDI..."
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
                <TableHead>Siswa</TableHead>
                <TableHead>NIS</TableHead>
                <TableHead>DUDI</TableHead>
                <TableHead>Pembimbing</TableHead>
                <TableHead>Periode</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Nilai</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                    Tidak ada data penempatan
                  </TableCell>
                </TableRow>
              ) : (
                filteredData.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">
                      {item.siswa?.nama_lengkap || '-'}
                    </TableCell>
                    <TableCell>{item.siswa?.nis || '-'}</TableCell>
                    <TableCell>{item.dudi?.nama_perusahaan || '-'}</TableCell>
                    <TableCell>{item.pembimbing?.nama_lengkap || '-'}</TableCell>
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
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(item)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <PenempatanDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false)
          setEditingPenempatan(null)
        }}
        penempatan={editingPenempatan}
        onSuccess={refreshData}
      />
    </Card>
  )
}