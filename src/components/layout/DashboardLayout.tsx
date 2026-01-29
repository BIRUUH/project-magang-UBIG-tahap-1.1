'use client'

import { Profile } from '@/lib/types'
import Topbar from './Topbar'
import Sidebar from './Sidebar'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface DashboardLayoutProps {
  children: React.ReactNode
  profile: Profile
}

export default function DashboardLayout({ children, profile }: DashboardLayoutProps) {
  const [schoolName, setSchoolName] = useState('')
  const [logoUrl, setLogoUrl] = useState('')
  const supabase = createClient()

  useEffect(() => {
    async function getSchoolSettings() {
      const { data } = await supabase
        .from('pengaturan_sekolah')
        .select('nama_sekolah, logo_url')
        .single()
      
      if (data) {
        setSchoolName(data.nama_sekolah)
        setLogoUrl(data.logo_url || '')
      }
    }
    getSchoolSettings()
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      <Topbar profile={profile} schoolName={schoolName} logoUrl={logoUrl} />
      <div className="flex">
        <Sidebar role={profile.role} />
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  )
}