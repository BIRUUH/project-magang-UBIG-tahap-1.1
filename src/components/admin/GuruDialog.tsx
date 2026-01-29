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

interface GuruDialogProps {
  open: boolean
  onClose: () => void
  guru?: any
  onSuccess: () => void
}

export default function GuruDialog({ open, onClose, guru, onSuccess }: GuruDialogProps) {
  const [formData, setFormData] = useState({
    nip: '',
    nama_lengkap: '',
    mata_pelajaran: '',
    kontak: '',
    status: 'aktif',
    // Auto create user fields
    create_user_account: true, // Default checked
    email: '',
    password: '',
  })
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (guru) {
      // Edit mode - tidak perlu email/password
      setFormData({
        nip: guru.nip || '',
        nama_lengkap: guru.nama_lengkap || '',
        mata_pelajaran: guru.mata_pelajaran || '',
        kontak: guru.kontak || '',
        status: guru.status || 'aktif',
        create_user_account: false,
        email: '',
        password: '',
      })
    } else {
      // Add mode - reset form
      setFormData({
        nip: '',
        nama_lengkap: '',
        mata_pelajaran: '',
        kontak: '',
        status: 'aktif',
        create_user_account: true,
        email: '',
        password: '',
      })
    }
  }, [guru, open])

  // Auto-generate email dari nama_lengkap
  useEffect(() => {
    if (!guru && formData.nama_lengkap) {
      setFormData(prev => ({
        ...prev,
        email: `${formData.nama_lengkap.replace(/\s+/g, '.')}@guru.sch.id`
      }))
    }
  }, [formData.nama_lengkap, guru])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation untuk tambah guru baru
    if (!guru && formData.create_user_account) {
      if (!formData.email) {
        toast.error('Email wajib diisi!')
        return
      }

      if (!formData.password) {
        toast.error('Password wajib diisi!')
        return
      }

      if (formData.password.length < 6) {
        toast.error('Password minimal 6 karakter!')
        return
      }
    }

    setLoading(true)

    try {
      let userId = null

      if (!guru && formData.create_user_account) {
        // 1. Create auth user
        console.log('Creating auth user...', formData.email)
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              full_name: formData.nama_lengkap
            }
          }
        })

        if (authError) {
          console.error('Auth error:', authError)
          throw authError
        }

        if (!authData.user) {
          throw new Error('Failed to create user')
        }

        userId = authData.user.id
        console.log('User created with ID:', userId)

        // 2. Update profile
        console.log('Updating profile...')
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
            id: userId,
            email: formData.email,
            full_name: formData.nama_lengkap,
            role: 'guru',
          })

        if (profileError) {
          console.error('Profile error:', profileError)
          throw profileError
        }

        console.log('Profile created successfully')
      }

      if (guru) {
        // UPDATE existing guru
        console.log('Updating guru...', guru.id)
        const { error } = await supabase
          .from('guru')
          .update({
            nip: formData.nip,
            nama_lengkap: formData.nama_lengkap,
            mata_pelajaran: formData.mata_pelajaran,
            kontak: formData.kontak,
            status: formData.status,
          })
          .eq('id', guru.id)

        if (error) {
          console.error('Update error:', error)
          throw error
        }

        toast.success('Guru berhasil diupdate')
      } else {
        // INSERT new guru
        console.log('Inserting guru data...')
        const { error: guruError } = await supabase
          .from('guru')
          .insert({
            user_id: userId,
            nip: formData.nip,
            nama_lengkap: formData.nama_lengkap,
            mata_pelajaran: formData.mata_pelajaran || null,
            kontak: formData.kontak || null,
            status: formData.status,
          })

        if (guruError) {
          console.error('Guru insert error:', guruError)
          throw guruError
        }

        console.log('Guru created successfully')

        if (formData.create_user_account) {
          toast.success('Guru dan akun login berhasil dibuat!', {
            description: `Email: ${formData.email}, Password: ${formData.password}`,
            duration: 5000,
          })
        } else {
          toast.success('Guru berhasil ditambahkan (tanpa akun login)')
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
          <DialogTitle>{guru ? 'Edit Guru' : 'Tambah Guru Baru'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Data Guru */}
          <div className="space-y-2">
            <Label htmlFor="nip">NIP *</Label>
            <Input
              id="nip"
              value={formData.nip}
              onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
              placeholder="1234567890"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="nama_lengkap">Nama Lengkap *</Label>
            <Input
              id="nama_lengkap"
              value={formData.nama_lengkap}
              onChange={(e) => setFormData({ ...formData, nama_lengkap: e.target.value })}
              placeholder="Nama lengkap guru"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="mata_pelajaran">Mata Pelajaran</Label>
            <Input
              id="mata_pelajaran"
              value={formData.mata_pelajaran}
              onChange={(e) => setFormData({ ...formData, mata_pelajaran: e.target.value })}
              placeholder="Contoh: Pemrograman Web"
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
                <SelectItem value="tidak_aktif">Tidak Aktif</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Akun Login - Hanya untuk guru baru */}
          {!guru && (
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
                    Buat Akun Login untuk Guru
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
                        placeholder="guru@sekolah.sch.id"
                        required={formData.create_user_account}
                      />
                      <p className="text-xs text-gray-500">
                        💡 Format: {formData.nip || '(NIP)'}@sekolah.sch.id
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
                          onClick={() => setFormData({ ...formData, password: formData.nip })}
                        >
                          Gunakan NIP
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setFormData({ ...formData, password: 'guru123' })}
                        >
                          Gunakan "guru123"
                        </Button>
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded p-3 text-sm text-blue-800">
                      💡 Guru dapat login ke sistem dengan email dan password ini
                    </div>
                  </div>
                )}

                {!formData.create_user_account && (
                  <p className="text-sm text-gray-600 pl-6">
                    Guru akan ditambahkan tanpa akun login. Akun dapat dibuat nanti jika diperlukan.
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
              {loading ? 'Menyimpan...' : guru ? 'Update' : 'Tambah Guru'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}