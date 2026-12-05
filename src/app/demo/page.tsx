'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'

type Category = {
  id: string
  name: string
}

type Expense = {
  id: string
  amount: number
  expense_date: string
  description: string
  category_id: string
  categories: { name: string } | null
}

const STORAGE_KEY = 'expense-tracker-demo-v1'

const CATEGORIES: Category[] = [
  { id: 'accommodation', name: 'ที่พัก' },
  { id: 'entertainment', name: 'บันเทิง' },
  { id: 'food', name: 'อาหาร' },
  { id: 'education', name: 'การศึกษา' },
  { id: 'shopping', name: 'ช้อปปิ้ง' },
  { id: 'health', name: 'สุขภาพ' },
  { id: 'travel', name: 'เดินทาง' },
  { id: 'other', name: 'อื่นๆ' },
]

const CHART_COLORS = [
  '#3B82F6',
  '#22C55E',
  '#F59E0B',
  '#EF4444',
  '#A855F7',
  '#06B6D4',
  '#EC4899',
  '#64748B',
]

function getToday() {
  const today = new Date()
  return new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
  ).toISOString().slice(0, 10)
}

function makeSampleExpenses(): Expense[] {
  const today = new Date()
  const date = (daysAgo: number) => {
    const value = new Date(today)
    value.setDate(value.getDate() - daysAgo)
    return new Date(
      value.getTime() - value.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10)
  }

  return [
    {
      id: 'sample-1',
      amount: 65,
      expense_date: date(0),
      description: 'อาหารกลางวัน',
      category_id: 'food',
      categories: { name: 'อาหาร' },
    },
    {
      id: 'sample-2',
      amount: 40,
      expense_date: date(0),
      description: 'ค่าเดินทาง',
      category_id: 'travel',
      categories: { name: 'เดินทาง' },
    },
    {
      id: 'sample-3',
      amount: 250,
      expense_date: date(1),
      description: 'ซื้ออุปกรณ์การเรียน',
      category_id: 'education',
      categories: { name: 'การศึกษา' },
    },
    {
      id: 'sample-4',
      amount: 180,
      expense_date: date(2),
      description: 'ดูหนัง',
      category_id: 'entertainment',
      categories: { name: 'บันเทิง' },
    },
    {
      id: 'sample-5',
      amount: 120,
      expense_date: date(3),
      description: 'ซื้อของใช้',
      category_id: 'shopping',
      categories: { name: 'ช้อปปิ้ง' },
    },
  ]
}

export default function DemoPage() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState(CATEGORIES[0].id)
  const [expenseDate, setExpenseDate] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)

  const [searchText, setSearchText] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('date-desc')

  useEffect(() => {
    setExpenseDate(getToday())

    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Expense[]
        setExpenses(parsed)
      } else {
        const samples = makeSampleExpenses()
        setExpenses(samples)
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(samples))
      }
    } catch {
      setExpenses(makeSampleExpenses())
      setMessage('ไม่สามารถอ่านข้อมูลทดลองเดิมได้ เริ่มต้นด้วยข้อมูลตัวอย่าง')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!loading) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
    }
  }, [expenses, loading])

  const filteredExpenses = useMemo(() => {
    const result = expenses.filter((expense) => {
      const matchSearch = expense.description
        .toLowerCase()
        .includes(searchText.toLowerCase())
      const matchCategory =
        filterCategory === 'all' || expense.category_id === filterCategory
      const matchDateFrom = !dateFrom || expense.expense_date >= dateFrom
      const matchDateTo = !dateTo || expense.expense_date <= dateTo

      return matchSearch && matchCategory && matchDateFrom && matchDateTo
    })

    result.sort((a, b) => {
      if (sortBy === 'date-desc') return b.expense_date.localeCompare(a.expense_date)
      if (sortBy === 'date-asc') return a.expense_date.localeCompare(b.expense_date)
      if (sortBy === 'amount-desc') return b.amount - a.amount
      if (sortBy === 'amount-asc') return a.amount - b.amount
      return 0
    })

    return result
  }, [expenses, searchText, filterCategory, dateFrom, dateTo, sortBy])

  const summary = useMemo(() => {
    const total = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0)
    const activeDays = new Set(expenses.map((expense) => expense.expense_date))
    const averagePerDay = activeDays.size > 0 ? total / activeDays.size : 0

    const categoryTotals: Record<string, number> = {}
    expenses.forEach((expense) => {
      const name = expense.categories?.name || 'ไม่ระบุหมวดหมู่'
      categoryTotals[name] = (categoryTotals[name] || 0) + Number(expense.amount)
    })

    const categoryChartData = Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, amount: value }))
      .sort((a, b) => b.amount - a.amount)

    const dailyTotals: Record<string, number> = {}
    expenses.forEach((expense) => {
      dailyTotals[expense.expense_date] =
        (dailyTotals[expense.expense_date] || 0) + Number(expense.amount)
    })

    const dailyChartData = Object.entries(dailyTotals)
      .map(([date, value]) => ({ date, amount: value }))
      .sort((a, b) => a.date.localeCompare(b.date))

    return {
      total,
      count: expenses.length,
      averagePerDay,
      topCategory: categoryChartData[0] || null,
      categoryChartData,
      dailyChartData,
    }
  }, [expenses])

  function resetForm() {
    setAmount('')
    setDescription('')
    setCategoryId(CATEGORIES[0].id)
    setExpenseDate(getToday())
    setEditingId(null)
  }

  function handleEdit(expense: Expense) {
    setEditingId(expense.id)
    setAmount(String(expense.amount))
    setCategoryId(expense.category_id)
    setExpenseDate(expense.expense_date)
    setDescription(expense.description)
    setMessage('กำลังแก้ไขรายการรายจ่าย')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')

    if (!amount || Number(amount) <= 0 || !Number.isFinite(Number(amount))) {
      setMessage('กรุณากรอกจำนวนเงินให้ถูกต้อง')
      return
    }
    if (!categoryId) {
      setMessage('กรุณาเลือกหมวดหมู่')
      return
    }
    if (!description.trim()) {
      setMessage('กรุณากรอกรายละเอียดรายจ่าย')
      return
    }
    if (!expenseDate) {
      setMessage('กรุณาเลือกวันที่')
      return
    }

    setSaving(true)
    const selectedCategory = CATEGORIES.find((item) => item.id === categoryId)
    const updatedExpense: Expense = {
      id: editingId || `demo-${Date.now()}`,
      amount: Number(amount),
      expense_date: expenseDate,
      description: description.trim(),
      category_id: categoryId,
      categories: { name: selectedCategory?.name || 'อื่นๆ' },
    }

    if (editingId) {
      setExpenses((current) =>
        current.map((item) => item.id === editingId ? updatedExpense : item)
      )
      setMessage('แก้ไขรายจ่ายตัวอย่างสำเร็จ')
    } else {
      setExpenses((current) => [updatedExpense, ...current])
      setMessage('เพิ่มรายจ่ายตัวอย่างสำเร็จ')
    }

    resetForm()
    setSaving(false)
  }

  function handleDelete(id: string) {
    if (!window.confirm('ต้องการลบรายการรายจ่ายตัวอย่างนี้ใช่หรือไม่?')) return
    setExpenses((current) => current.filter((item) => item.id !== id))
    if (editingId === id) resetForm()
    setMessage('ลบรายจ่ายตัวอย่างสำเร็จ')
  }

  function clearFilters() {
    setSearchText('')
    setFilterCategory('all')
    setDateFrom('')
    setDateTo('')
    setSortBy('date-desc')
  }

  function resetDemoData() {
    if (!window.confirm('ต้องการคืนค่าข้อมูลตัวอย่างเริ่มต้นใช่หรือไม่?')) return
    const samples = makeSampleExpenses()
    setExpenses(samples)
    resetForm()
    clearFilters()
    setMessage('คืนค่าข้อมูลตัวอย่างเริ่มต้นแล้ว')
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        กำลังเตรียมข้อมูลทดลอง...
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-950 p-4 text-white sm:p-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-2xl font-bold">Expense Tracker</h1>
            <p className="mt-1 text-sm text-slate-400">โหมดทดลองใช้งาน · Demo Mode</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={resetDemoData}
              className="rounded-lg bg-slate-700 px-4 py-2 text-sm hover:bg-slate-600"
            >
              คืนค่าข้อมูลตัวอย่าง
            </button>
            <Link
              href="/login"
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
            >
              เข้าสู่ระบบ
            </Link>
          </div>
        </header>

        <div className="mb-6 rounded-xl border border-blue-900 bg-blue-950/40 p-4 text-sm text-blue-200">
          ข้อมูลในหน้านี้เป็นข้อมูลทดลอง แยกจากบัญชีผู้ใช้จริง การเพิ่ม แก้ไข และลบจะบันทึกไว้ในเบราว์เซอร์นี้เท่านั้น
        </div>

        <section className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-5 text-xl font-semibold">
            {editingId ? 'แก้ไขรายจ่ายตัวอย่าง' : 'เพิ่มรายจ่ายใหม่'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm text-slate-300">จำนวนเงิน (บาท)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="เช่น 150"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-300">หมวดหมู่</label>
              <select
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
                required
              >
                {CATEGORIES.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-300">วันที่</label>
              <input
                type="date"
                value={expenseDate}
                onChange={(event) => setExpenseDate(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-300">รายละเอียด</label>
              <input
                type="text"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="เช่น ซื้อข้าวกลางวัน"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
                required
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-lg bg-blue-600 py-3 font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'กำลังบันทึก...' : editingId ? 'บันทึกการแก้ไข' : 'บันทึกรายจ่าย'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg bg-slate-700 px-5 py-3 font-semibold hover:bg-slate-600"
                >
                  ยกเลิก
                </button>
              )}
            </div>
          </form>
          {message && <p className="mt-4 text-sm text-amber-300" role="status">{message}</p>}
        </section>

        <section className="mb-8">
          <h2 className="mb-5 text-xl font-semibold">ภาพรวมรายจ่าย</h2>
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">ยอดรายจ่ายรวม</p>
              <h3 className="mt-3 text-2xl font-bold text-blue-400">
                {summary.total.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ฿
              </h3>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">ค่าใช้จ่ายเฉลี่ยต่อวันที่มีรายการ</p>
              <h3 className="mt-3 text-2xl font-bold text-green-400">
                {summary.averagePerDay.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ฿
              </h3>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">หมวดหมู่ที่ใช้จ่ายมากที่สุด</p>
              <h3 className="mt-3 text-xl font-bold text-yellow-400">{summary.topCategory?.name || '-'}</h3>
              {summary.topCategory && (
                <p className="mt-1 text-sm text-slate-400">
                  {summary.topCategory.amount.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ฿
                </p>
              )}
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">จำนวนรายการรายจ่าย</p>
              <h3 className="mt-3 text-2xl font-bold text-purple-400">{summary.count} รายการ</h3>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="mb-5 text-lg font-semibold">สัดส่วนรายจ่ายตามหมวดหมู่</h3>
              {summary.categoryChartData.length === 0 ? (
                <p className="py-16 text-center text-slate-400">ยังไม่มีข้อมูลสำหรับแสดงกราฟ</p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={summary.categoryChartData} dataKey="amount" nameKey="name" cx="50%" cy="45%" outerRadius={90} label>
                      {summary.categoryChartData.map((entry, index) => (
                        <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `${Number(value).toLocaleString('th-TH')} ฿`} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="mb-5 text-lg font-semibold">รายจ่ายรายวัน</h3>
              {summary.dailyChartData.length === 0 ? (
                <p className="py-16 text-center text-slate-400">ยังไม่มีข้อมูลสำหรับแสดงกราฟ</p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={summary.dailyChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="date" stroke="#94A3B8" tickFormatter={(value) => String(value).slice(5)} />
                    <YAxis stroke="#94A3B8" />
                    <Tooltip formatter={(value) => `${Number(value).toLocaleString('th-TH')} ฿`} />
                    <Bar dataKey="amount" name="รายจ่าย" fill="#3B82F6" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-5 text-xl font-semibold">รายการรายจ่าย</h2>
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-slate-300">ค้นหารายละเอียด</label>
              <input
                type="text"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="ค้นหา เช่น ซื้อข้าว"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-300">หมวดหมู่</label>
              <select
                value={filterCategory}
                onChange={(event) => setFilterCategory(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
              >
                <option value="all">ทุกหมวดหมู่</option>
                {CATEGORIES.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-300">ตั้งแต่วันที่</label>
              <input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-300">ถึงวันที่</label>
              <input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500" />
            </div>
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm text-slate-300">เรียงลำดับ</label>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500">
                <option value="date-desc">วันที่: ใหม่ไปเก่า</option>
                <option value="date-asc">วันที่: เก่าไปใหม่</option>
                <option value="amount-desc">จำนวนเงิน: มากไปน้อย</option>
                <option value="amount-asc">จำนวนเงิน: น้อยไปมาก</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <button type="button" onClick={clearFilters} className="rounded-lg bg-slate-700 px-4 py-2 text-sm hover:bg-slate-600">
                ล้างตัวกรอง
              </button>
            </div>
          </div>

          <p className="mb-4 text-sm text-slate-400">
            พบ {filteredExpenses.length} รายการ จากทั้งหมด {expenses.length} รายการ
          </p>
          {filteredExpenses.length === 0 ? (
            <p className="py-8 text-center text-slate-400">
              {expenses.length === 0 ? 'ยังไม่มีรายการรายจ่าย' : 'ไม่พบรายการที่ตรงกับเงื่อนไข'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-400">
                    <th className="p-3">วันที่</th>
                    <th className="p-3">รายละเอียด</th>
                    <th className="p-3">หมวดหมู่</th>
                    <th className="p-3 text-right">จำนวนเงิน</th>
                    <th className="p-3 text-center">จัดการ</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExpenses.map((expense) => (
                    <tr key={expense.id} className="border-b border-slate-800">
                      <td className="whitespace-nowrap p-3">{expense.expense_date}</td>
                      <td className="p-3">{expense.description}</td>
                      <td className="p-3">{expense.categories?.name || '-'}</td>
                      <td className="whitespace-nowrap p-3 text-right font-medium text-red-400">
                        {Number(expense.amount).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ฿
                      </td>
                      <td className="p-3">
                        <div className="flex justify-center gap-2">
                          <button type="button" onClick={() => handleEdit(expense)} className="rounded-md bg-blue-600 px-3 py-2 text-xs hover:bg-blue-700">
                            แก้ไข
                          </button>
                          <button type="button" onClick={() => handleDelete(expense.id)} className="rounded-md bg-red-600 px-3 py-2 text-xs hover:bg-red-700">
                            ลบ
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <footer className="py-8 text-center text-xs text-slate-500">
          Demo data is stored locally in this browser and is not connected to real user accounts.
        </footer>
      </div>
    </main>
  )
}
