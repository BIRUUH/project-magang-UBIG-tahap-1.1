'use client'

import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface DudiDialogProps {
  open: boolean
  onClose: () => void
  dudi?: any
  onSuccess: () => void
}

export default function DudiDialog({ open, onClose, dudi, onSuccess }: DudiDialogProps) {
  const [formData, setFormData] = useState({
    nama_perusahaan: '',
    kontak: '',
    penanggung_jawab: '',
    alamat: '',
    status: 'aktif',
  })
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (dudi) {
      setFormData({
        nama_perusahaan: dudi.nama_perusahaan || '',
        kontak: dudi.kontak || '',
        penanggung_jawab: dudi.penanggung_jawab || '',
        alamat: dudi.alamat || '',
        status: dudi.status || 'aktif',
      })
    } else {
      setFormData({
        nama_perusahaan: '',
        kontak: '',
        penanggung_jawab: '',
        alamat: '',
        status: 'aktif',
      })
    }
  }, [dudi])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (dudi) {
        // Update
        const { error } = await supabase
          .from('dudi')
          .update(formData)
          .eq('id', dudi.id)

        if (error) throw error
        toast.success('DUDI berhasil diupdate')
      } else {
        // Insert
        const { error } = await supabase
          .from('dudi')
          .insert(formData)

        if (error) throw error
        toast.success('DUDI berhasil ditambahkan')
      }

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
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{dudi ? 'Edit DUDI' : 'Tambah DUDI Baru'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nama_perusahaan">Nama Perusahaan</Label>
            <Input
              id="nama_perusahaan"
              value={formData.nama_perusahaan}
              onChange={(e) => setFormData({ ...formData, nama_perusahaan: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="kontak">Kontak</Label>
            <Input
              id="kontak"
              value={formData.kontak}
              onChange={(e) => setFormData({ ...formData, kontak: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="penanggung_jawab">Penanggung Jawab</Label>
            <Input
              id="penanggung_jawab"
              value={formData.penanggung_jawab}
              onChange={(e) => setFormData({ ...formData, penanggung_jawab: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="alamat">Alamat</Label>
            <Textarea
              id="alamat"
              value={formData.alamat}
              onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="aktif">Aktif</SelectItem>
                <SelectItem value="tidak_aktif">Tidak Aktif</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-4">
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