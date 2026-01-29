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
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface NilaiDialogProps {
  open: boolean
  onClose: () => void
  penempatan: any
  onSuccess: () => void
}

export default function NilaiDialog({ open, onClose, penempatan, onSuccess }: NilaiDialogProps) {
  const [nilai, setNilai] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (penempatan?.nilai) {
      setNilai(penempatan.nilai.toString())
    } else {
      setNilai('')
    }
  }, [penempatan])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const nilaiNum = parseFloat(nilai)
    if (isNaN(nilaiNum) || nilaiNum < 0 || nilaiNum > 100) {
      toast.error('Nilai harus antara 0-100')
      return
    }

    setLoading(true)

    try {
      const { error } = await supabase
        .from('penempatan_magang')
        .update({ nilai: nilaiNum })
        .eq('id', penempatan.id)

      if (error) throw error

      toast.success('Nilai berhasil disimpan')
      onSuccess()
      onClose()
    } catch (error: any) {
      toast.error(error.message || 'Gagal menyimpan nilai')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Beri Nilai Siswa</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg space-y-2">
            <div>
              <p className="text-sm text-gray-600">Nama Siswa</p>
              <p className="font-semibold">{penempatan.siswa?.nama_lengkap}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">DUDI</p>
              <p className="font-semibold">{penempatan.dudi?.nama_perusahaan}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nilai">Nilai (0-100)</Label>
              <Input
                id="nilai"
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={nilai}
                onChange={(e) => setNilai(e.target.value)}
                placeholder="Masukkan nilai"
                required
              />
              <p className="text-xs text-gray-500">Masukkan nilai dalam skala 0-100</p>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Batal
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Menyimpan...' : 'Simpan Nilai'}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}