'use client'

import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { format } from 'date-fns'

interface JurnalDialogProps {
  open: boolean
  onClose: () => void
  jurnal?: any
  siswaId: string
  onSuccess: () => void
  viewMode?: boolean
}

export default function JurnalDialog({ 
  open, 
  onClose, 
  jurnal, 
  siswaId, 
  onSuccess,
  viewMode = false
}: JurnalDialogProps) {
  const [formData, setFormData] = useState({
    tanggal: format(new Date(), 'yyyy-MM-dd'),
    kegiatan: '',
    kendala: '',
  })
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (jurnal) {
      setFormData({
        tanggal: format(new Date(jurnal.tanggal), 'yyyy-MM-dd'),
        kegiatan: jurnal.kegiatan || '',
        kendala: jurnal.kendala || '',
      })
    } else {
      setFormData({
        tanggal: format(new Date(), 'yyyy-MM-dd'),
        kegiatan: '',
        kendala: '',
      })
    }
  }, [jurnal])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Get penempatan_id (untuk siswa yang sedang magang)
      const { data: penempatanData } = await supabase
        .from('penempatan_magang')
        .select('id')
        .eq('siswa_id', siswaId)
        .eq('status', 'aktif')
        .single()

      if (!penempatanData) {
        toast.error('Anda belum memiliki penempatan magang aktif')
        setLoading(false)
        return
      }

      const dataToSave = {
        ...formData,
        siswa_id: siswaId,
        penempatan_id: penempatanData.id,
        status: 'pending'
      }

      if (jurnal) {
        // Update
        const { error } = await supabase
          .from('logbook')
          .update(dataToSave)
          .eq('id', jurnal.id)

        if (error) throw error
        toast.success('Jurnal berhasil diupdate')
      } else {
        // Insert
        const { error } = await supabase
          .from('logbook')
          .insert(dataToSave)

        if (error) throw error
        toast.success('Jurnal berhasil ditambahkan')
      }

      onSuccess()
      onClose()
    } catch (error: any) {
      toast.error(error.message || 'Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  if (viewMode && jurnal) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detail Jurnal</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg space-y-2">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-600">Tanggal</p>
                  <p className="font-semibold">
                    {format(new Date(jurnal.tanggal), 'dd MMMM yyyy')}
                  </p>
                </div>
                <Badge variant={
                  jurnal.status === 'disetujui' ? 'default' :
                  jurnal.status === 'ditolak' ? 'destructive' : 'secondary'
                }>
                  {jurnal.status}
                </Badge>
              </div>
            </div>

            <Separator />

            <div>
              <Label className="text-base font-semibold">Kegiatan</Label>
              <div className="mt-2 p-4 bg-gray-50 rounded-lg">
                <p className="whitespace-pre-wrap">{jurnal.kegiatan}</p>
              </div>
            </div>

            {jurnal.kendala && (
              <div>
                <Label className="text-base font-semibold">Kendala</Label>
                <div className="mt-2 p-4 bg-gray-50 rounded-lg">
                  <p className="whitespace-pre-wrap">{jurnal.kendala}</p>
                </div>
              </div>
            )}

            {jurnal.catatan_guru && (
              <div>
                <Label className="text-base font-semibold">Catatan Guru</Label>
                <div className="mt-2 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="whitespace-pre-wrap text-blue-900">{jurnal.catatan_guru}</p>
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <Button onClick={onClose}>Tutup</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{jurnal ? 'Edit Jurnal' : 'Tambah Jurnal Baru'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tanggal">Tanggal</Label>
            <Input
              id="tanggal"
              type="date"
              value={formData.tanggal}
              onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
              max={format(new Date(), 'yyyy-MM-dd')}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="kegiatan">Kegiatan</Label>
            <Textarea
              id="kegiatan"
              value={formData.kegiatan}
              onChange={(e) => setFormData({ ...formData, kegiatan: e.target.value })}
              placeholder="Jelaskan kegiatan yang dilakukan hari ini..."
              rows={6}
              required
            />
            <p className="text-xs text-gray-500">
              Tulis kegiatan dengan detail. Contoh: Mempelajari framework Laravel, membuat CRUD user management, dll.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="kendala">Kendala (Opsional)</Label>
            <Textarea
              id="kendala"
              value={formData.kendala}
              onChange={(e) => setFormData({ ...formData, kendala: e.target.value })}
              placeholder="Jelaskan kendala yang dihadapi (jika ada)..."
              rows={4}
            />
          </div>

          {jurnal && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-sm text-yellow-800">
                💡 Jurnal hanya bisa diedit selama statusnya masih <strong>pending</strong>. 
                Setelah disetujui atau ditolak, Anda tidak bisa mengedit lagi.
              </p>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}