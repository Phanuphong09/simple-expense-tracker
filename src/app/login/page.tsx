
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function LoginPage() {
  const router = useRouter()

  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setMessage('')

    if (isRegister && name.trim() === '') {
      setMessage('กรุณากรอกชื่อ')
      return
    }

    if (!email.trim() || !password) {
      setMessage('กรุณากรอกอีเมลและรหัสผ่าน')
      return
    }

    if (password.length < 6) {
      setMessage('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร')
      return
    }

    setLoading(true)

    if (isRegister) {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: {
                full_name: name.trim(),
            },
            },
      })

      setLoading(false)

      if (error) {
        setMessage(error.message)
        return
      }

      if (data.session) {
        router.push('/dashboard')
        router.refresh()
      } else {
        setMessage('สมัครสมาชิกสำเร็จ กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชี')
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      })

      setLoading(false)

      if (error) {
        setMessage(error.message)
        return
      }

      router.push('/dashboard')
      router.refresh()
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-10 text-white">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight">
            Expense Tracker
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            จัดการรายจ่ายของคุณได้อย่างง่ายดาย
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-lg bg-slate-800 p-1">
          <button
            type="button"
            onClick={() => {
              setIsRegister(false)
              setMessage('')
            }}
            className={`rounded-md py-2 text-sm font-medium ${
              !isRegister
                ? 'bg-blue-600 text-white'
                : 'text-slate-400'
            }`}
          >
            เข้าสู่ระบบ
          </button>

          <button
            type="button"
            onClick={() => {
              setIsRegister(true)
              setMessage('')
            }}
            className={`rounded-md py-2 text-sm font-medium ${
              isRegister
                ? 'bg-blue-600 text-white'
                : 'text-slate-400'
            }`}
          >
            สมัครสมาชิก
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {isRegister && (
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                ชื่อผู้ใช้งาน
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="กรอกชื่อของคุณ"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
                required
              />
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              อีเมล
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@email.com"
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              รหัสผ่าน
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="อย่างน้อย 6 ตัวอักษร"
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
              minLength={6}
              required
            />
          </div>

          {message && (
            <div
              role="status"
              className="rounded-lg border border-slate-700 bg-slate-800 p-3 text-sm text-amber-300"
            >
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? 'กำลังดำเนินการ...'
              : isRegister
                ? 'สร้างบัญชี'
                : 'เข้าสู่ระบบ'}
          </button>

        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          Simple Expense Tracker
        </p>

      </div>
    </main>
  )
}
