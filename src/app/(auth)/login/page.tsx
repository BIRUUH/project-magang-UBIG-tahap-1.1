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

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      console.log('=== LOGIN ATTEMPT ===')
      console.log('Email:', email)

      // 1. Sign in with Supabase
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (authError) {
        console.error('Auth error:', authError)
        throw authError
      }

      if (!authData.user) {
        throw new Error('No user data returned')
      }

      console.log('✅ Auth successful, user ID:', authData.user.id)

      // 2. Get user profile to determine role
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role, full_name')
        .eq('id', authData.user.id)
        .single()

      if (profileError) {
        console.error('Profile error:', profileError)
        throw new Error('Failed to get user profile')
      }

      if (!profile) {
        throw new Error('User profile not found')
      }

      console.log('✅ Profile found:', profile)
      console.log('User role:', profile.role)

      // 3. Show success toast
      toast.success('Login berhasil!', {
        description: `Selamat datang, ${profile.full_name || email}`
      })

      // 4. Redirect based on role
      console.log('Redirecting to dashboard...')
      
      let redirectPath = '/dashboard'
      
      if (profile.role === 'admin') {
        redirectPath = '/admin/dashboard'
      } else if (profile.role === 'guru') {
        redirectPath = '/guru/dashboard'
      } else if (profile.role === 'siswa') {
        redirectPath = '/siswa/dashboard'
      }

      console.log('Redirect path:', redirectPath)

      // Force hard navigation with router.push and window.location
      await router.push(redirectPath)
      
      // Give router.push a moment, then force reload
      setTimeout(() => {
        window.location.href = redirectPath
      }, 100)

    } catch (error: any) {
      console.error('Login error:', error)
      
      let errorMessage = 'Login gagal'
      
      if (error.message === 'Invalid login credentials') {
        errorMessage = 'Email atau password salah'
      } else if (error.message) {
        errorMessage = error.message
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
          <CardTitle className="text-2xl font-bold">Manajemen Magang Siswa</CardTitle>
          <CardDescription>
            Masuk ke akun Anda untuk melanjutkan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Memproses...' : 'Masuk'}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            <span className="text-gray-600">Belum punya akun? </span>
            <Link href="/register" className="text-blue-600 hover:underline font-medium">
              Daftar sebagai Siswa
            </Link>
          </div>
          <p className="mt-4 text-xs text-center text-gray-500">
            Guru dan Admin silakan hubungi administrator untuk mendapatkan akun
          </p>
        </CardContent>
      </Card>
    </div>
  )
}