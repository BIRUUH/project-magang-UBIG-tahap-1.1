'use client'

import { useState } from 'react'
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
import GuruDialog from './GuruDialog'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface GuruTableProps {
  initialData: any[]
}

export default function GuruTable({ initialData }: GuruTableProps) {
  const [guruData, setGuruData] = useState(initialData)
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingGuru, setEditingGuru] = useState<any | null>(null)
  const supabase = createClient()

  const filteredData = guruData.filter(guru =>
    guru.nama_lengkap.toLowerCase().includes(search.toLowerCase()) ||
    guru.nip.toLowerCase().includes(search.toLowerCase()) ||
    (guru.mata_pelajaran && guru.mata_pelajaran.toLowerCase().includes(search.toLowerCase()))
  )

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus guru ini?')) return

    const { error } = await supabase
      .from('guru')
      .delete()
      .eq('id', id)

    if (error) {
      toast.error('Gagal menghapus guru')
      return
    }

    setGuruData(guruData.filter(g => g.id !== id))
    toast.success('Guru berhasil dihapus')
  }

  const handleEdit = (guru: any) => {
    setEditingGuru(guru)
    setDialogOpen(true)
  }

  const handleDialogClose = () => {
    setDialogOpen(false)
    setEditingGuru(null)
  }

  const refreshData = async () => {
    const { data } = await supabase
      .from('guru')
      .select(`
        *,
        siswa_bimbingan:siswa(count)
      `)
      .order('created_at', { ascending: false })
    
    if (data) setGuruData(data)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Data Guru</CardTitle>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Tambah Guru
          </Button>
        </div>
        <div className="flex items-center gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Cari guru (nama, NIP, mata pelajaran)..."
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
                <TableHead>NIP</TableHead>
                <TableHead>Nama Guru</TableHead>
                <TableHead>Mata Pelajaran</TableHead>
                <TableHead>Kontak</TableHead>
                <TableHead>Siswa Bimbingan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    Tidak ada data guru
                  </TableCell>
                </TableRow>
              ) : (
                filteredData.map((guru) => (
                  <TableRow key={guru.id}>
                    <TableCell className="font-medium">{guru.nip}</TableCell>
                    <TableCell>{guru.nama_lengkap}</TableCell>
                    <TableCell>{guru.mata_pelajaran || '-'}</TableCell>
                    <TableCell>{guru.kontak || '-'}</TableCell>
                    <TableCell>{guru.siswa_bimbingan?.[0]?.count || 0} siswa</TableCell>
                    <TableCell>
                      <Badge variant={guru.status === 'aktif' ? 'default' : 'secondary'}>
                        {guru.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(guru)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(guru.id)}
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

      <GuruDialog
        open={dialogOpen}
        onClose={handleDialogClose}
        guru={editingGuru}
        onSuccess={refreshData}
      />
    </Card>
  )
}