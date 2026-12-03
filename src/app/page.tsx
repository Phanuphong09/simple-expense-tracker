
'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    async function checkUser() {
      const { data, error } = await supabase.auth.getUser()

      if (error || !data.user) {
        router.replace('/login')
      } else {
        router.replace('/dashboard')
      }
    }

    checkUser()
  }, [router])

  return (
    <main className="flex min-h-screen items-center justify-center">
      <p className="text-gray-500">
        กำลังตรวจสอบบัญชีผู้ใช้งาน...
      </p>
    </main>
  )
}
