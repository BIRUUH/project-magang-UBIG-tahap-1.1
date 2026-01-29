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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Search, Eye, Filter } from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import LogbookDetailDialog from './LogbookDetailDialog'

interface LogbookTableProps {
  initialData: any[]
}

export default function LogbookTable({ initialData }: LogbookTableProps) {
  const [data, setData] = useState(initialData)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedLogbook, setSelectedLogbook] = useState<any | null>(null)

  const filteredData = data.filter(item => {
    const matchSearch = 
      item.siswa?.nama_lengkap?.toLowerCase().includes(search.toLowerCase()) ||
      item.siswa?.nis?.toLowerCase().includes(search.toLowerCase()) ||
      item.kegiatan?.toLowerCase().includes(search.toLowerCase())
    
    const matchStatus = statusFilter === 'all' || item.status === statusFilter

    return matchSearch && matchStatus
  })

  const handleDetail = (logbook: any) => {
    setSelectedLogbook(logbook)
    setDialogOpen(true)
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
    return (
      <Badge variant={variants[status] || 'secondary'}>
        {labels[status] || status}
      </Badge>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Daftar Logbook</CardTitle>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <span className="text-sm text-gray-600">
              {filteredData.length} dari {data.length} logbook
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Cari siswa, NIS, atau kegiatan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="disetujui">Disetujui</SelectItem>
              <SelectItem value="ditolak">Ditolak</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal</TableHead>
                <TableHead>Siswa</TableHead>
                <TableHead>NIS</TableHead>
                <TableHead>Kelas</TableHead>
                <TableHead>Kegiatan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Catatan Guru</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                    {data.length === 0 
                      ? 'Belum ada logbook' 
                      : 'Tidak ada hasil yang sesuai filter'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredData.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      {format(new Date(item.tanggal), 'dd MMM yyyy', { locale: id })}
                    </TableCell>
                    <TableCell className="font-medium">
                      {item.siswa?.nama_lengkap || '-'}
                    </TableCell>
                    <TableCell>{item.siswa?.nis || '-'}</TableCell>
                    <TableCell>{item.siswa?.kelas_jurusan || '-'}</TableCell>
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
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDetail(item)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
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
          readOnly={true}
        />
      )}
    </Card>
  )
}