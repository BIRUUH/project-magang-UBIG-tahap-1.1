'use client'

import { useState, useEffect } from 'react'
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
import { Search, Plus, Pencil, Trash2, Building2, MapPin, Phone, User } from 'lucide-react'
import DudiDialog from './DudiDialog'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface DudiTableProps {
  initialData: any[]
}

export default function DudiTable({ initialData }: DudiTableProps) {
  const [dudiData, setDudiData] = useState(initialData)
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingDudi, setEditingDudi] = useState<any | null>(null)
  const supabase = createClient()

  // Debug: log initial data
  useEffect(() => {
    console.log('DudiTable - initialData:', initialData)
    console.log('DudiTable - dudiData:', dudiData)
  }, [initialData, dudiData])

  const filteredData = dudiData.filter(dudi =>
    dudi.nama_perusahaan?.toLowerCase().includes(search.toLowerCase()) ||
    (dudi.penanggung_jawab && dudi.penanggung_jawab.toLowerCase().includes(search.toLowerCase())) ||
    (dudi.alamat && dudi.alamat.toLowerCase().includes(search.toLowerCase()))
  )

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus DUDI ini?')) return

    const { error } = await supabase
      .from('dudi')
      .delete()
      .eq('id', id)

    if (error) {
      toast.error('Gagal menghapus DUDI')
      return
    }

    setDudiData(dudiData.filter(d => d.id !== id))
    toast.success('DUDI berhasil dihapus')
  }

  const handleEdit = (dudi: any) => {
    setEditingDudi(dudi)
    setDialogOpen(true)
  }

  const handleDialogClose = () => {
    setDialogOpen(false)
    setEditingDudi(null)
  }

  const refreshData = async () => {
    const { data } = await supabase
      .from('dudi')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (data) {
      // Get siswa magang count for each DUDI
      const dataWithCounts = await Promise.all(
        data.map(async (dudi) => {
          const { count } = await supabase
            .from('penempatan_magang')
            .select('*', { count: 'exact', head: true })
            .eq('dudi_id', dudi.id)
            .eq('status', 'aktif')
          
          return {
            ...dudi,
            penempatan_magang: [{ count: count || 0 }]
          }
        })
      )
      
      setDudiData(dataWithCounts)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Daftar DUDI
          </CardTitle>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Tambah DUDI
          </Button>
        </div>
        <div className="flex items-center gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Cari perusahaan, alamat, penanggung jawab..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="text-sm text-gray-600">
            Tampilkan: <span className="font-semibold">{filteredData.length}</span> entri
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Perusahaan</TableHead>
                <TableHead>Kontak</TableHead>
                <TableHead>Penanggung Jawab</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Siswa Magang</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    {dudiData.length === 0 
                      ? 'Tidak ada data DUDI. Klik "Tambah DUDI" untuk menambahkan data.'
                      : 'Tidak ada hasil pencarian'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredData.map((dudi) => (
                  <TableRow key={dudi.id}>
                    {/* Perusahaan */}
                    <TableCell>
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-cyan-500 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Building2 className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{dudi.nama_perusahaan}</p>
                          {dudi.alamat && (
                            <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                              <MapPin className="h-3 w-3" />
                              {dudi.alamat}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>

                    {/* Kontak */}
                    <TableCell>
                      {dudi.kontak ? (
                        <div className="space-y-1">
                          <p className="text-sm flex items-center gap-1">
                            <Phone className="h-3 w-3 text-gray-400" />
                            {dudi.kontak}
                          </p>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>

                    {/* Penanggung Jawab */}
                    <TableCell>
                      {dudi.penanggung_jawab ? (
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                            <User className="h-4 w-4 text-gray-600" />
                          </div>
                          <span className="text-sm">{dudi.penanggung_jawab}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>

                    {/* Status */}
                    <TableCell>
                      <Badge 
                        variant={dudi.status === 'aktif' ? 'default' : 'secondary'}
                        className={dudi.status === 'aktif' ? 'bg-green-500' : ''}
                      >
                        {dudi.status === 'aktif' ? 'Aktif' : 'Tidak Aktif'}
                      </Badge>
                    </TableCell>

                    {/* Siswa Magang */}
                    <TableCell>
                      <div className="flex items-center justify-center">
                        <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                          {dudi.penempatan_magang?.[0]?.count || 0}
                        </div>
                      </div>
                    </TableCell>

                    {/* Aksi */}
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(dudi)}
                          className="h-8 w-8 p-0"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(dudi.id)}
                          className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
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

        {/* Pagination Info */}
        {filteredData.length > 0 && (
          <div className="mt-4 text-sm text-gray-600 text-center">
            Menampilkan 1 sampai {filteredData.length} dari {dudiData.length} entri
          </div>
        )}
      </CardContent>

      <DudiDialog
        open={dialogOpen}
        onClose={handleDialogClose}
        dudi={editingDudi}
        onSuccess={refreshData}
      />
    </Card>
  )
}