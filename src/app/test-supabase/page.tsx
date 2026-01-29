'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'

export default function TestSupabase() {
  const [status, setStatus] = useState('Testing...')
  const supabase = createClient()

  useEffect(() => {
    async function test() {
      try {
        // Test connection
        const { data, error } = await supabase.from('profiles').select('count')
        
        if (error) {
          setStatus(`❌ Error: ${error.message}`)
        } else {
          setStatus('✅ Supabase connected successfully!')
        }
      } catch (err: any) {
        setStatus(`❌ Connection failed: ${err.message}`)
      }
    }
    test()
  }, [])

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Supabase Connection Test</h1>
      <p className="text-lg">{status}</p>
      <div className="mt-4 space-y-2">
        <p>URL: {process.env.NEXT_PUBLIC_SUPABASE_URL || '❌ Not set'}</p>
        <p>Key: {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅ Set' : '❌ Not set'}</p>
      </div>
    </div>
  )
}