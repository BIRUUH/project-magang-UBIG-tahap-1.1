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
import { Checkbox } from '@/components/ui/checkbox'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface SiswaDialogProps {
  open: boolean
  onClose: () => void
  siswa?: any
  onSuccess: () => void
}

export default function SiswaDialog({ open, onClose, siswa, onSuccess }: SiswaDialogProps) {
  const [formData, setFormData] = useState({
    nis: '',
    nama_lengkap: '',
    kelas_jurusan: '',
    kontak: '',
    status: 'aktif',
    pembimbing_id: 'none',
    // Auto create user fields
    create_user_account: true, // Default checked
    email: '',
    password: '',
  })
  const [guruList, setGuruList] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    // Fetch guru list
    async function fetchGuru() {
      const { data } = await supabase
        .from('guru')
        .select('id, nama_lengkap')
        .eq('status', 'aktif')
      
      if (data) setGuruList(data)
    }
    fetchGuru()
  }, [])

  useEffect(() => {
    if (siswa) {
      // Edit mode
      setFormData({
        nis: siswa.nis || '',
        nama_lengkap: siswa.nama_lengkap || '',
        kelas_jurusan: siswa.kelas_jurusan || '',
        kontak: siswa.kontak || '',
        status: siswa.status || 'aktif',
        pembimbing_id: siswa.pembimbing_id || 'none',
        create_user_account: false,
        email: '',
        password: '',
      })
    } else {
      // Add mode
      setFormData({
        nis: '',
        nama_lengkap: '',
        kelas_jurusan: '',
        kontak: '',
        status: 'aktif',
        pembimbing_id: 'none',
        create_user_account: true,
        email: '',
        password: '',
      })
    }
  }, [siswa, open])

  // Auto-generate email dari NIS
  useEffect(() => {
    if (!siswa && formData.nama_lengkap) {
      setFormData(prev => ({
        ...prev,
        email: `${formData.nama_lengkap}@siswa.sch.id`
      }))
    }
  }, [formData.nama_lengkap, siswa])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!siswa && formData.create_user_account) {
      if (!formData.email) {
        toast.error('Email wajib diisi!')
        return
      }
      if (!formData.password || formData.password.length < 6) {
        toast.error('Password minimal 6 karakter!')
        return
      }
    }

    setLoading(true)

    try {
      let userId = null

      if (!siswa && formData.create_user_account) {
        // Create auth user
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: { full_name: formData.nama_lengkap }
          }
        })

        if (authError) throw authError
        if (!authData.user) throw new Error('Failed to create user')

        userId = authData.user.id

        // Create profile
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: userId,
            email: formData.email,
            full_name: formData.nama_lengkap,
            role: 'siswa',
          })

        if (profileError) throw profileError
      }

      if (siswa) {
        // UPDATE
        const { error } = await supabase
          .from('siswa')
          .update({
            nis: formData.nis,
            nama_lengkap: formData.nama_lengkap,
            kelas_jurusan: formData.kelas_jurusan,
            kontak: formData.kontak,
            status: formData.status,
            pembimbing_id: formData.pembimbing_id === 'none' ? null : formData.pembimbing_id,
          })
          .eq('id', siswa.id)

        if (error) throw error
        toast.success('Siswa berhasil diupdate')
      } else {
        // INSERT
        const { error } = await supabase
          .from('siswa')
          .insert({
            user_id: userId,
            nis: formData.nis,
            nama_lengkap: formData.nama_lengkap,
            kelas_jurusan: formData.kelas_jurusan,
            kontak: formData.kontak,
            status: formData.status,
            pembimbing_id: formData.pembimbing_id === 'none' ? null : formData.pembimbing_id,
          })

        if (error) throw error
        
        if (formData.create_user_account) {
          toast.success('Siswa dan akun login berhasil dibuat!', {
            description: `Email: ${formData.email}, Password: ${formData.password}`
          })
        } else {
          toast.success('Siswa berhasil ditambahkan (tanpa akun login)')
        }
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
          <DialogTitle>{siswa ? 'Edit Siswa' : 'Tambah Siswa Baru'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Data Siswa */}
          <div className="space-y-2">
            <Label htmlFor="nis">NIS *</Label>
            <Input
              id="nis"
              value={formData.nis}
              onChange={(e) => setFormData({ ...formData, nis: e.target.value })}
              placeholder="1001"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="nama_lengkap">Nama Lengkap *</Label>
            <Input
              id="nama_lengkap"
              value={formData.nama_lengkap}
              onChange={(e) => setFormData({ ...formData, nama_lengkap: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="kelas_jurusan">Kelas/Jurusan *</Label>
            <Input
              id="kelas_jurusan"
              value={formData.kelas_jurusan}
              onChange={(e) => setFormData({ ...formData, kelas_jurusan: e.target.value })}
              placeholder="XII RPL 1"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="kontak">Kontak</Label>
            <Input
              id="kontak"
              value={formData.kontak}
              onChange={(e) => setFormData({ ...formData, kontak: e.target.value })}
              placeholder="08xxxxxxxxxx"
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
                <SelectItem value="magang">Magang</SelectItem>
                <SelectItem value="selesai">Selesai</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pembimbing_id">Guru Pembimbing</Label>
            <Select value={formData.pembimbing_id} onValueChange={(value) => setFormData({ ...formData, pembimbing_id: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih pembimbing" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Belum ada pembimbing</SelectItem>
                {guruList.map((guru) => (
                  <SelectItem key={guru.id} value={guru.id}>
                    {guru.nama_lengkap}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Akun Login - Hanya untuk siswa baru */}
          {!siswa && (
            <>
              <div className="border-t pt-4 mt-4">
                <div className="flex items-center space-x-2 mb-4">
                  <Checkbox
                    id="create_user_account"
                    checked={formData.create_user_account}
                    onCheckedChange={(checked) => 
                      setFormData({ ...formData, create_user_account: checked as boolean })
                    }
                  />
                  <Label htmlFor="create_user_account" className="font-semibold cursor-pointer">
                    Buat Akun Login untuk Siswa
                  </Label>
                </div>

                {formData.create_user_account && (
                  <div className="space-y-4 pl-6 border-l-2 border-blue-200">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Login *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="siswa@sekolah.sch.id"
                        required={formData.create_user_account}
                      />
                      <p className="text-xs text-gray-500">
                        💡 Format: {formData.nis || '(NIS)'}@siswa.sekolah.sch.id
                      </p>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="password">Password *</Label>
                      <Input
                        id="password"
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder="Minimal 6 karakter"
                        minLength={6}
                        required={formData.create_user_account}
                      />
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setFormData({ ...formData, password: formData.nis })}
                        >
                          Gunakan NIS
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setFormData({ ...formData, password: 'siswa123' })}
                        >
                          Gunakan "siswa123"
                        </Button>
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded p-3 text-sm text-blue-800">
                      💡 Siswa dapat login ke sistem dengan email dan password ini
                    </div>
                  </div>
                )}

                {!formData.create_user_account && (
                  <p className="text-sm text-gray-600 pl-6">
                    Siswa akan ditambahkan tanpa akun login. Akun dapat dibuat nanti jika diperlukan.
                  </p>
                )}
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Menyimpan...' : siswa ? 'Update' : 'Tambah Siswa'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}