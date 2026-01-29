'use client'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

interface LogbookDetailDialogProps {
  open: boolean
  onClose: () => void
  logbook: any
  readOnly?: boolean
}

export default function LogbookDetailDialog({ 
  open, 
  onClose, 
  logbook,
  readOnly = false
}: LogbookDetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Detail Jurnal Harian</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Student Info */}
          <div className="bg-gray-50 p-4 rounded-lg space-y-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Nama Siswa</p>
                <p className="font-semibold">{logbook.siswa?.nama_lengkap}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">NIS</p>
                <p className="font-semibold">{logbook.siswa?.nis}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Kelas</p>
                <p className="font-semibold">{logbook.siswa?.kelas_jurusan}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Tanggal</p>
                <p className="font-semibold">
                  {format(new Date(logbook.tanggal), 'dd MMMM yyyy', { locale: id })}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Kegiatan & Kendala */}
          <div className="space-y-4">
            <div>
              <Label className="text-base font-semibold">Kegiatan</Label>
              <div className="mt-2 p-4 bg-gray-50 rounded-lg">
                <p className="whitespace-pre-wrap">{logbook.kegiatan}</p>
              </div>
            </div>

            {logbook.kendala && (
              <div>
                <Label className="text-base font-semibold">Kendala</Label>
                <div className="mt-2 p-4 bg-gray-50 rounded-lg">
                  <p className="whitespace-pre-wrap">{logbook.kendala}</p>
                </div>
              </div>
            )}

            <div>
              <Label className="text-base font-semibold">Status</Label>
              <div className="mt-2">
                <Badge variant={
                  logbook.status === 'disetujui' ? 'default' :
                  logbook.status === 'ditolak' ? 'destructive' : 'secondary'
                }>
                  {logbook.status}
                </Badge>
              </div>
            </div>

            {logbook.catatan_guru && (
              <div>
                <Label className="text-base font-semibold">Catatan Guru</Label>
                <div className="mt-2 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="whitespace-pre-wrap text-blue-900">{logbook.catatan_guru}</p>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end">
            <Button onClick={onClose}>Tutup</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}