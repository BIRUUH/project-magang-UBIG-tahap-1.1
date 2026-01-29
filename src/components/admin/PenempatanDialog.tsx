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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { format } from 'date-fns'

interface PenempatanDialogProps {
  open: boolean
  onClose: () => void
  penempatan?: any
  onSuccess: () => void
}

export default function PenempatanDialog({ 
  open, 
  onClose, 
  penempatan, 
  onSuccess 
}: PenempatanDialogProps) {
  const [formData, setFormData] = useState({
    siswa_id: '',
    dudi_id: '',
    pembimbing_id: 'none', // CHANGED: use 'none' instead of empty string
    tanggal_mulai: format(new Date(), 'yyyy-MM-dd'),
    tanggal_selesai: format(new Date(), 'yyyy-MM-dd'),
    status: 'aktif',
  })
  const [siswaList, setSiswaList] = useState<any[]>([])
  const [dudiList, setDudiList] = useState<any[]>([])
  const [guruList, setGuruList] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    async function fetchData() {
      const [siswa, dudi, guru] = await Promise.all([
        supabase.from('siswa').select('id, nis, nama_lengkap').eq('status', 'aktif'),
        supabase.from('dudi').select('id, nama_perusahaan').eq('status', 'aktif'),
        supabase.from('guru').select('id, nama_lengkap').eq('status', 'aktif')
      ])

      if (siswa.data) setSiswaList(siswa.data)
      if (dudi.data) setDudiList(dudi.data)
      if (guru.data) setGuruList(guru.data)
    }
    fetchData()
  }, [])

  useEffect(() => {
    if (penempatan) {
      setFormData({
        siswa_id: penempatan.siswa_id || '',
        dudi_id: penempatan.dudi_id || '',
        pembimbing_id: penempatan.pembimbing_id || 'none', // CHANGED
        tanggal_mulai: penempatan.tanggal_mulai || '',
        tanggal_selesai: penempatan.tanggal_selesai || '',
        status: penempatan.status || 'aktif',
      })
    } else {
      setFormData({
        siswa_id: '',
        dudi_id: '',
        pembimbing_id: 'none', // CHANGED
        tanggal_mulai: format(new Date(), 'yyyy-MM-dd'),
        tanggal_selesai: format(new Date(), 'yyyy-MM-dd'),
        status: 'aktif',
      })
    }
  }, [penempatan, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!formData.siswa_id) {
      toast.error('Pilih siswa terlebih dahulu!')
      return
    }

    if (!formData.dudi_id) {
      toast.error('Pilih DUDI terlebih dahulu!')
      return
    }

    setLoading(true)

    try {
      const dataToSave = {
        siswa_id: formData.siswa_id,
        dudi_id: formData.dudi_id,
        pembimbing_id: formData.pembimbing_id === 'none' ? null : formData.pembimbing_id, // CHANGED
        tanggal_mulai: formData.tanggal_mulai,
        tanggal_selesai: formData.tanggal_selesai,
        status: formData.status,
      }

      if (penempatan) {
        // Update
        const { error } = await supabase
          .from('penempatan_magang')
          .update(dataToSave)
          .eq('id', penempatan.id)

        if (error) throw error
        toast.success('Penempatan berhasil diupdate')
      } else {
        // Insert
        const { error } = await supabase
          .from('penempatan_magang')
          .insert(dataToSave)

        if (error) throw error
        
        // Update siswa status to 'magang'
        await supabase
          .from('siswa')
          .update({ status: 'magang' })
          .eq('id', formData.siswa_id)

        toast.success('Penempatan berhasil ditambahkan')
      }

      onSuccess()
      onClose()
    } catch (error: any) {
      console.error('Error:', error)
      toast.error(error.message || 'Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {penempatan ? 'Edit Penempatan Magang' : 'Tambah Penempatan Magang Baru'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="siswa_id">Siswa *</Label>
            <Select 
              value={formData.siswa_id} 
              onValueChange={(value) => setFormData({ ...formData, siswa_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih siswa" />
              </SelectTrigger>
              <SelectContent>
                {siswaList.length === 0 ? (
                  <div className="p-2 text-sm text-gray-500">Tidak ada siswa aktif</div>
                ) : (
                  siswaList.map((siswa) => (
                    <SelectItem key={siswa.id} value={siswa.id}>
                      {siswa.nis} - {siswa.nama_lengkap}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dudi_id">DUDI *</Label>
            <Select 
              value={formData.dudi_id} 
              onValueChange={(value) => setFormData({ ...formData, dudi_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih DUDI" />
              </SelectTrigger>
              <SelectContent>
                {dudiList.length === 0 ? (
                  <div className="p-2 text-sm text-gray-500">Tidak ada DUDI aktif</div>
                ) : (
                  dudiList.map((dudi) => (
                    <SelectItem key={dudi.id} value={dudi.id}>
                      {dudi.nama_perusahaan}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pembimbing_id">Guru Pembimbing</Label>
            <Select 
              value={formData.pembimbing_id} 
              onValueChange={(value) => setFormData({ ...formData, pembimbing_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih pembimbing (opsional)" />
              </SelectTrigger>
              <SelectContent>
                {/* CHANGED: use 'none' instead of empty string */}
                <SelectItem value="none">Belum ada pembimbing</SelectItem>
                {guruList.map((guru) => (
                  <SelectItem key={guru.id} value={guru.id}>
                    {guru.nama_lengkap}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tanggal_mulai">Tanggal Mulai *</Label>
              <Input
                id="tanggal_mulai"
                type="date"
                value={formData.tanggal_mulai}
                onChange={(e) => setFormData({ ...formData, tanggal_mulai: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tanggal_selesai">Tanggal Selesai *</Label>
              <Input
                id="tanggal_selesai"
                type="date"
                value={formData.tanggal_selesai}
                onChange={(e) => setFormData({ ...formData, tanggal_selesai: e.target.value })}
                min={formData.tanggal_mulai}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select 
              value={formData.status} 
              onValueChange={(value) => setFormData({ ...formData, status: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="aktif">Aktif</SelectItem>
                <SelectItem value="selesai">Selesai</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {!penempatan && (
            <div className="bg-blue-50 border border-blue-200 rounded p-3 text-sm text-blue-800">
              💡 <strong>Info:</strong> Setelah penempatan dibuat, status siswa akan otomatis berubah menjadi "Magang"
            </div>
          )}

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