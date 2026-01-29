'use client'

import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

interface LogbookDetailDialogProps {
  open: boolean
  onClose: () => void
  logbook: any
  onSuccess: () => void
}

export default function LogbookDetailDialog({ 
  open, 
  onClose, 
  logbook, 
  onSuccess 
}: LogbookDetailDialogProps) {
  const [catatan, setCatatan] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (logbook?.catatan_guru) {
      setCatatan(logbook.catatan_guru)
    } else {
      setCatatan('')
    }
  }, [logbook])

  const handleAction = async (status: 'disetujui' | 'ditolak') => {
    setLoading(true)

    try {
      const { error } = await supabase
        .from('logbook')
        .update({
          status,
          catatan_guru: catatan || null
        })
        .eq('id', logbook.id)

      if (error) throw error

      toast.success(`Jurnal ${status === 'disetujui' ? 'disetujui' : 'ditolak'}`)
      onSuccess()
      onClose()
    } catch (error: any) {
      toast.error(error.message || 'Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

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
              <Label className="text-base font-semibold">Status Saat Ini</Label>
              <div className="mt-2">
                <Badge variant={
                  logbook.status === 'disetujui' ? 'default' :
                  logbook.status === 'ditolak' ? 'destructive' : 'secondary'
                }>
                  {logbook.status}
                </Badge>
              </div>
            </div>
          </div>

          <Separator />

          {/* Catatan Guru */}
          <div className="space-y-2">
            <Label htmlFor="catatan">Catatan Guru</Label>
            <Textarea
              id="catatan"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Berikan catatan atau saran untuk siswa (opsional)..."
              rows={4}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Tutup
            </Button>
            {logbook.status === 'pending' && (
              <>
                <Button
                  variant="destructive"
                  onClick={() => handleAction('ditolak')}
                  disabled={loading}
                >
                  Tolak
                </Button>
                <Button
                  onClick={() => handleAction('disetujui')}
                  disabled={loading}
                >
                  {loading ? 'Memproses...' : 'Setujui'}
                </Button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}