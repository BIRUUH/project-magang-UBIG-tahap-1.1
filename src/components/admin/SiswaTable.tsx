'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import { Search, Plus, Pencil, Trash2 } from 'lucide-react'
import { Siswa } from '@/lib/types'
import SiswaDialog from './SiswaDialog'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface SiswaTableProps {
  initialData: any[]
}

export default function SiswaTable({ initialData }: SiswaTableProps) {
  const [siswaData, setSiswaData] = useState(initialData)
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingSiswa, setEditingSiswa] = useState<any | null>(null)
  const supabase = createClient()
  const [guruData, setGuruData] = useState(initialData)

  const filteredData = siswaData.filter(siswa =>
    siswa.nama_lengkap.toLowerCase().includes(search.toLowerCase()) ||
    siswa.nis.toLowerCase().includes(search.toLowerCase()) ||
    siswa.kelas_jurusan.toLowerCase().includes(search.toLowerCase())
  )

  useEffect(() => {
    console.log('=== SISWA TABLE DEBUG ===')
    console.log('Initial data:', initialData)
    console.log('Data length:', initialData.length)
    console.log('First item:', initialData[0])
  }, [initialData])

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus siswa ini?')) return

    const { error } = await supabase
      .from('siswa')
      .delete()
      .eq('id', id)

    if (error) {
      toast.error('Gagal menghapus siswa')
      return
    }

    setSiswaData(siswaData.filter(s => s.id !== id))
    toast.success('Siswa berhasil dihapus')
  }

  const handleEdit = (siswa: any) => {
    setEditingSiswa(siswa)
    setDialogOpen(true)
  }

  const handleDialogClose = () => {
    setDialogOpen(false)
    setEditingSiswa(null)
  }

  const refreshData = async () => {
    const { data } = await supabase
      .from('siswa')
      .select(`
        *,
        pembimbing:guru(nama_lengkap)
      `)
      .order('created_at', { ascending: false })

    if (data) setSiswaData(data)
  }

  const getStatusBadge = (status: string) => {
    const variants: any = {
      aktif: 'secondary',
      magang: 'default',
      selesai: 'outline'
    }
    return <Badge variant={variants[status] || 'secondary'}>{status}</Badge>
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Data Siswa</CardTitle>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Tambah Siswa
          </Button>
        </div>
        <div className="flex items-center gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Cari siswa (nama, NIS, kelas)..."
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
                <TableHead>NIS</TableHead>
                <TableHead>Nama Siswa</TableHead>
                <TableHead>Kelas/Jurusan</TableHead>
                <TableHead>Kontak</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Pembimbing</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    Tidak ada data siswa
                  </TableCell>
                </TableRow>
              ) : (
                filteredData.map((siswa) => (
                  <TableRow key={siswa.id}>
                    <TableCell className="font-medium">{siswa.nis}</TableCell>
                    <TableCell>{siswa.nama_lengkap}</TableCell>
                    <TableCell>{siswa.kelas_jurusan}</TableCell>
                    <TableCell>{siswa.kontak || '-'}</TableCell>
                    <TableCell>{getStatusBadge(siswa.status)}</TableCell>
                    <TableCell>{siswa.pembimbing?.nama_lengkap || '-'}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(siswa)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(siswa.id)}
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

      <SiswaDialog
        open={dialogOpen}
        onClose={handleDialogClose}
        siswa={editingSiswa}
        onSuccess={refreshData}
      />
    </Card>
  )
}