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
import { Plus, Eye, Pencil } from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import JurnalDialog from './JurnalDialog'

interface JurnalTableProps {
  initialData: any[]
  siswaId: string
}

export default function JurnalTable({ initialData, siswaId }: JurnalTableProps) {
  const [data, setData] = useState(initialData)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingJurnal, setEditingJurnal] = useState<any | null>(null)
  const [viewMode, setViewMode] = useState(false)

  const handleAdd = () => {
    setEditingJurnal(null)
    setViewMode(false)
    setDialogOpen(true)
  }

  const handleView = (jurnal: any) => {
    setEditingJurnal(jurnal)
    setViewMode(true)
    setDialogOpen(true)
  }

  const handleEdit = (jurnal: any) => {
    setEditingJurnal(jurnal)
    setViewMode(false)
    setDialogOpen(true)
  }

  const refreshData = () => {
    window.location.reload()
  }

  const getStatusBadge = (status: string) => {
    const variants: any = {
      pending: 'secondary',
      disetujui: 'default',
      ditolak: 'destructive'
    }
    const labels: any = {
      pending: 'Pending',
      disetujui: 'Disetujui',
      ditolak: 'Ditolak'
    }
    return <Badge variant={variants[status] || 'secondary'}>{labels[status] || status}</Badge>
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Daftar Jurnal</CardTitle>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            Tambah Jurnal
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal</TableHead>
                <TableHead>Kegiatan</TableHead>
                <TableHead>Kendala</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Saran Guru</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    Belum ada jurnal. Klik tombol "Tambah Jurnal" untuk membuat jurnal baru.
                  </TableCell>
                </TableRow>
              ) : (
                data.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      {format(new Date(item.tanggal), 'dd MMM yyyy', { locale: id })}
                    </TableCell>
                    <TableCell>
                      <p className="line-clamp-2 max-w-xs">{item.kegiatan}</p>
                    </TableCell>
                    <TableCell>
                      <p className="line-clamp-1 max-w-xs text-sm text-gray-600">
                        {item.kendala || '-'}
                      </p>
                    </TableCell>
                    <TableCell>{getStatusBadge(item.status)}</TableCell>
                    <TableCell>
                      <p className="line-clamp-1 max-w-xs text-sm">
                        {item.catatan_guru || '-'}
                      </p>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleView(item)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {item.status === 'pending' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(item)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <JurnalDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false)
          setEditingJurnal(null)
          setViewMode(false)
        }}
        jurnal={editingJurnal}
        siswaId={siswaId}
        onSuccess={refreshData}
        viewMode={viewMode}
      />
    </Card>
  )
}