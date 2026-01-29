'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    nis: '',
    kelasJurusan: '',
    kontak: '',
  })
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (formData.password !== formData.confirmPassword) {
      toast.error('Password tidak cocok!')
      return
    }

    if (formData.password.length < 6) {
      toast.error('Password minimal 6 karakter!')
      return
    }

    if (!formData.email || !formData.fullName || !formData.nis || !formData.kelasJurusan) {
      toast.error('Mohon lengkapi semua field yang wajib!')
      return
    }

    setLoading(true)

    try {
      console.log('Starting registration...') // Debug log

      // 1. Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName,
          }
        }
      })

      console.log('Auth response:', { authData, authError }) // Debug log

      if (authError) {
        console.error('Auth error:', authError)
        throw authError
      }

      if (!authData.user) {
        throw new Error('User creation failed - no user returned')
      }

      console.log('User created:', authData.user.id) // Debug log

      // 2. Create profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: formData.fullName,
          updated_at: new Date().toISOString(),
        })
        .eq('id', authData.user.id)

      console.log('Profile creation result:', { profileError }) // Debug log

      if (profileError) {
        console.error('Profile error:', profileError)
        throw profileError
      }

      // 3. Create siswa record
      const { error: siswaError } = await supabase
        .from('siswa')
        .insert({
          user_id: authData.user.id,
          nis: formData.nis,
          nama_lengkap: formData.fullName,
          kelas_jurusan: formData.kelasJurusan,
          kontak: formData.kontak,
          status: 'aktif',
        })

      console.log('Siswa creation result:', { siswaError }) // Debug log

      if (siswaError) {
        console.error('Siswa error:', siswaError)
        throw siswaError
      }

      toast.success('Registrasi berhasil! Silakan login.')
      router.push('/login')

    } catch (error: any) {
      console.error('Registration error:', error)

      // Better error messages
      let errorMessage = 'Registrasi gagal'

      if (error.message) {
        errorMessage = error.message
      }

      if (error.message?.includes('already registered')) {
        errorMessage = 'Email sudah terdaftar'
      }

      if (error.message?.includes('Invalid email')) {
        errorMessage = 'Format email tidak valid'
      }

      if (error.code === '23505') {
        errorMessage = 'NIS atau email sudah terdaftar'
      }

      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
              MS
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Daftar Akun Siswa</CardTitle>
          <CardDescription>
            Buat akun baru untuk mengakses sistem magang
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Nama Lengkap *</Label>
              <Input
                id="fullName"
                name="fullName"
                placeholder="Nama lengkap Anda"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nis">NIS *</Label>
              <Input
                id="nis"
                name="nis"
                placeholder="Nomor Induk Siswa"
                value={formData.nis}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="kelasJurusan">Kelas/Jurusan *</Label>
              <Input
                id="kelasJurusan"
                name="kelasJurusan"
                placeholder="Contoh: XII RPL 1"
                value={formData.kelasJurusan}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="kontak">Nomor Kontak</Label>
              <Input
                id="kontak"
                name="kontak"
                placeholder="08xxxxxxxxxx"
                value={formData.kontak}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="nama@email.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Minimal 6 karakter"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={6}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Konfirmasi Password *</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Ulangi password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                minLength={6}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Memproses...' : 'Daftar'}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            <span className="text-gray-600">Sudah punya akun? </span>
            <Link href="/login" className="text-blue-600 hover:underline font-medium">
              Masuk
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}