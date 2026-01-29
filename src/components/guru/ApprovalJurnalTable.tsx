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
import { Search, Eye, Check, X } from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import LogbookDetailDialog from './LogbookDetailDialog'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface ApprovalJurnalTableProps {
  initialData: any[]
}

export default function ApprovalJurnalTable({ initialData }: ApprovalJurnalTableProps) {
  const [data, setData] = useState(initialData)
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedLogbook, setSelectedLogbook] = useState<any | null>(null)
  const supabase = createClient()

  const filteredData = data.filter(item =>
    item.siswa?.nama_lengkap.toLowerCase().includes(search.toLowerCase()) ||
    item.siswa?.nis.toLowerCase().includes(search.toLowerCase())
  )

  const handleDetail = (logbook: any) => {
    setSelectedLogbook(logbook)
    setDialogOpen(true)
  }

  const handleQuickApprove = async (id: string) => {
    if (!confirm('Setujui jurnal ini?')) return

    const { error } = await supabase
      .from('logbook')
      .update({ status: 'disetujui' })
      .eq('id', id)

    if (error) {
      toast.error('Gagal menyetujui jurnal')
      return
    }

    setData(data.map(item => 
      item.id === id ? { ...item, status: 'disetujui' } : item
    ))
    toast.success('Jurnal disetujui')
  }

  const handleQuickReject = async (id: string) => {
    if (!confirm('Tolak jurnal ini?')) return

    const { error } = await supabase
      .from('logbook')
      .update({ status: 'ditolak' })
      .eq('id', id)

    if (error) {
      toast.error('Gagal menolak jurnal')
      return
    }

    setData(data.map(item => 
      item.id === id ? { ...item, status: 'ditolak' } : item
    ))
    toast.success('Jurnal ditolak')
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
    return <Badge variant={variants[status] || 'secondary'}>{status}</Badge>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daftar Jurnal Siswa</CardTitle>
        <div className="flex items-center gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Cari siswa (nama atau NIS)..."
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
                <TableHead>Tanggal</TableHead>
                <TableHead>Kegiatan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Catatan Guru</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    Tidak ada data jurnal
                  </TableCell>
                </TableRow>
              ) : (
                filteredData.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{item.siswa?.nama_lengkap}</p>
                        <p className="text-sm text-gray-500">{item.siswa?.nis}</p>
                        <p className="text-sm text-gray-500">{item.siswa?.kelas_jurusan}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      {format(new Date(item.tanggal), 'dd MMM yyyy', { locale: id })}
                    </TableCell>
                    <TableCell>
                      <p className="line-clamp-2 max-w-xs">{item.kegiatan}</p>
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
                          onClick={() => handleDetail(item)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {item.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => handleQuickApprove(item.id)}
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleQuickReject(item.id)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </>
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

      {selectedLogbook && (
        <LogbookDetailDialog
          open={dialogOpen}
          onClose={() => {
            setDialogOpen(false)
            setSelectedLogbook(null)
          }}
          logbook={selectedLogbook}
          onSuccess={refreshData}
        />
      )}
    </Card>
  )
}