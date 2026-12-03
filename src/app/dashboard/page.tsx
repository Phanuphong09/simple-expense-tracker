
'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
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

// Chart colors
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

// Types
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
  categories: {
    name: string
  } | null
}

export default function DashboardPage() {
  const router = useRouter()

  // User and data states
  const [email, setEmail] = useState('')
  const [categories, setCategories] = useState<Category[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  // Expense form states
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [expenseDate, setExpenseDate] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)

  // Filter states
  const [searchText, setSearchText] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('date-desc')

  // Filter and sort expenses
  const filteredExpenses = useMemo(() => {
    const result = expenses.filter((expense) => {
      const matchSearch = expense.description
        .toLowerCase()
        .includes(searchText.toLowerCase())

      const matchCategory =
        filterCategory === 'all' ||
        expense.category_id === filterCategory

      const matchDateFrom =
        !dateFrom || expense.expense_date >= dateFrom

      const matchDateTo =
        !dateTo || expense.expense_date <= dateTo

      return (
        matchSearch &&
        matchCategory &&
        matchDateFrom &&
        matchDateTo
      )
    })

    result.sort((a, b) => {
      if (sortBy === 'date-desc') {
        return b.expense_date.localeCompare(a.expense_date)
      }

      if (sortBy === 'date-asc') {
        return a.expense_date.localeCompare(b.expense_date)
      }

      if (sortBy === 'amount-desc') {
        return Number(b.amount) - Number(a.amount)
      }

      if (sortBy === 'amount-asc') {
        return Number(a.amount) - Number(b.amount)
      }

      return 0
    })

    return result
  }, [
    expenses,
    searchText,
    filterCategory,
    dateFrom,
    dateTo,
    sortBy,
  ])

  // Dashboard summary
  const summary = useMemo(() => {
    const total = expenses.reduce(
      (sum, expense) => sum + Number(expense.amount),
      0
    )

    const activeDays = new Set(
      expenses.map((expense) => expense.expense_date)
    )

    const averagePerDay =
      activeDays.size > 0 ? total / activeDays.size : 0

    // Group expenses by category
    const categoryTotals: Record<string, number> = {}

    expenses.forEach((expense) => {
      const name =
        expense.categories?.name || 'ไม่ระบุหมวดหมู่'

      categoryTotals[name] =
        (categoryTotals[name] || 0) + Number(expense.amount)
    })

    const categoryChartData = Object.entries(categoryTotals)
      .map(([name, amount]) => ({
        name,
        amount,
      }))
      .sort((a, b) => b.amount - a.amount)

    const topCategory = categoryChartData[0] || null

    // Group expenses by date
    const dailyTotals: Record<string, number> = {}

    expenses.forEach((expense) => {
      const date = expense.expense_date

      dailyTotals[date] =
        (dailyTotals[date] || 0) + Number(expense.amount)
    })

    const dailyChartData = Object.entries(dailyTotals)
      .map(([date, amount]) => ({
        date,
        amount,
      }))
      .sort((a, b) => a.date.localeCompare(b.date))

    return {
      total,
      count: expenses.length,
      averagePerDay,
      topCategory,
      categoryChartData,
      dailyChartData,
    }
  }, [expenses])

  // Load expenses from Supabase
  async function loadExpenses() {
    const { data, error } = await supabase
      .from('expenses')
      .select(`
        id,
        amount,
        expense_date,
        description,
        category_id,
        categories!expenses_category_user_fk(name)
      `)
      .order('expense_date', { ascending: false })

    if (error) {
      setMessage(error.message)
      return
    }

    setExpenses((data || []) as unknown as Expense[])
  }

  // Load categories from Supabase
  async function loadCategories() {
    const { data, error } = await supabase
      .from('categories')
      .select('id, name')
      .order('name')

    if (error) {
      setMessage(error.message)
      return
    }

    const categoryList = data || []

    setCategories(categoryList)

    if (categoryList.length > 0) {
      setCategoryId((current) => current || categoryList[0].id)
    }
  }

  // Check authentication
  useEffect(() => {
    // Set today's date after component mounts
    const today = new Date()

    setExpenseDate(
      new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
      ).toISOString().slice(0, 10)
    )

    let active = true

    async function checkLogin() {
      const { data, error } = await supabase.auth.getSession()

      if (!active) return

      if (error || !data.session) {
        router.replace('/login')
        return
      }

      setEmail(data.session.user.email || '')

      await Promise.all([
        loadCategories(),
        loadExpenses(),
      ])

      if (active) {
        setLoading(false)
      }
    }

    checkLogin()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        router.replace('/login')
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [router])

  // Reset expense form
  function resetForm() {
    setAmount('')
    setDescription('')
    setEditingId(null)

    if (categories.length > 0) {
      setCategoryId(categories[0].id)
    }

    const today = new Date()

    setExpenseDate(
      new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
      ).toISOString().slice(0, 10)
    )
  }

  // Edit expense
  function handleEdit(expense: Expense) {
    setEditingId(expense.id)
    setAmount(String(expense.amount))
    setCategoryId(expense.category_id)
    setExpenseDate(expense.expense_date)
    setDescription(expense.description)
    setMessage('กำลังแก้ไขรายการรายจ่าย')

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  // Add or update expense
  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault()
    setMessage('')

    if (!amount || Number(amount) <= 0) {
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

    let error

    if (editingId) {
      const result = await supabase
        .from('expenses')
        .update({
          amount: Number(amount),
          category_id: categoryId,
          expense_date: expenseDate,
          description: description.trim(),
        })
        .eq('id', editingId)

      error = result.error
    } else {
      const { data: userData, error: userError } =
        await supabase.auth.getUser()

      if (userError || !userData.user) {
        setSaving(false)
        setMessage('กรุณาเข้าสู่ระบบใหม่อีกครั้ง')
        return
      }

      const result = await supabase
        .from('expenses')
        .insert({
          user_id: userData.user.id,
          amount: Number(amount),
          category_id: categoryId,
          expense_date: expenseDate,
          description: description.trim(),
        })

      error = result.error
    }

    setSaving(false)

    if (error) {
      setMessage(error.message)
      return
    }

    setMessage(
      editingId
        ? 'แก้ไขรายจ่ายสำเร็จ'
        : 'บันทึกรายจ่ายสำเร็จ'
    )

    resetForm()
    await loadExpenses()
  }

  // Delete expense
  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      'คุณต้องการลบรายการรายจ่ายนี้ใช่หรือไม่?'
    )

    if (!confirmed) return

    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', id)

    if (error) {
      setMessage(error.message)
      return
    }

    if (editingId === id) {
      resetForm()
    }

    setMessage('ลบรายการรายจ่ายสำเร็จ')
    await loadExpenses()
  }

  // Logout
  async function handleLogout() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      setMessage(error.message)
      return
    }

    router.replace('/login')
  }

  // Clear filters
  function clearFilters() {
    setSearchText('')
    setFilterCategory('all')
    setDateFrom('')
    setDateTo('')
    setSortBy('date-desc')
  }

  // Loading screen
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        กำลังโหลดข้อมูล...
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-2xl font-bold">
              Expense Tracker
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              บัญชี: {email}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm hover:bg-red-700"
          >
            ออกจากระบบ
          </button>
        </header>

        {/* Add / Edit Expense */}
        <section className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-5 text-xl font-semibold">
            {editingId ? 'แก้ไขรายจ่าย' : 'เพิ่มรายจ่ายใหม่'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                จำนวนเงิน (บาท)
              </label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="เช่น 150"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                หมวดหมู่
              </label>

              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
                required
              >
                <option value="">เลือกหมวดหมู่</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                วันที่
              </label>

              <input
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                รายละเอียด
              </label>

              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="เช่น ซื้อข้าวกลางวัน"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
                required
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving || categories.length === 0}
                className="flex-1 rounded-lg bg-blue-600 py-3 font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                {saving
                  ? 'กำลังบันทึก...'
                  : editingId
                    ? 'บันทึกการแก้ไข'
                    : 'บันทึกรายจ่าย'}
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

          {message && (
            <p className="mt-4 text-sm text-amber-300" role="status">
              {message}
            </p>
          )}
        </section>

        {/* Dashboard Summary */}
        <section className="mb-8">
          <h2 className="mb-5 text-xl font-semibold">
            ภาพรวมรายจ่าย
          </h2>

          {/* Summary Cards */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">
                ยอดรายจ่ายรวม
              </p>

              <h3 className="mt-3 text-2xl font-bold text-blue-400">
                {summary.total.toLocaleString('th-TH', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })} ฿
              </h3>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">
                ค่าใช้จ่ายเฉลี่ยต่อวันที่มีรายการ
              </p>

              <h3 className="mt-3 text-2xl font-bold text-green-400">
                {summary.averagePerDay.toLocaleString('th-TH', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })} ฿
              </h3>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">
                หมวดหมู่ที่ใช้จ่ายมากที่สุด
              </p>

              <h3 className="mt-3 text-xl font-bold text-yellow-400">
                {summary.topCategory?.name || '-'}
              </h3>

              {summary.topCategory && (
                <p className="mt-1 text-sm text-slate-400">
                  {summary.topCategory.amount.toLocaleString('th-TH', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })} ฿
                </p>
              )}
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">
                จำนวนรายการรายจ่าย
              </p>

              <h3 className="mt-3 text-2xl font-bold text-purple-400">
                {summary.count} รายการ
              </h3>
            </div>

          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

            {/* Pie Chart */}
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="mb-5 text-lg font-semibold">
                สัดส่วนรายจ่ายตามหมวดหมู่
              </h3>

              {summary.categoryChartData.length === 0 ? (
                <p className="py-16 text-center text-slate-400">
                  ยังไม่มีข้อมูลสำหรับแสดงกราฟ
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={summary.categoryChartData}
                      dataKey="amount"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      outerRadius={90}
                      label
                    >
                      {summary.categoryChartData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={CHART_COLORS[index % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value) =>
                        `${Number(value).toLocaleString('th-TH')} ฿`
                      }
                    />

                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Bar Chart */}
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="mb-5 text-lg font-semibold">
                รายจ่ายรายวัน
              </h3>

              {summary.dailyChartData.length === 0 ? (
                <p className="py-16 text-center text-slate-400">
                  ยังไม่มีข้อมูลสำหรับแสดงกราฟ
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={summary.dailyChartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#334155"
                    />

                    <XAxis
                      dataKey="date"
                      stroke="#94A3B8"
                      tickFormatter={(value) => String(value).slice(5)}
                    />

                    <YAxis stroke="#94A3B8" />

                    <Tooltip
                      formatter={(value) =>
                        `${Number(value).toLocaleString('th-TH')} ฿`
                      }
                    />

                    <Bar
                      dataKey="amount"
                      name="รายจ่าย"
                      fill="#3B82F6"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

          </div>
        </section>

        {/* Expense List */}
        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-5 text-xl font-semibold">
            รายการรายจ่าย
          </h2>

          {/* Filters */}
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                ค้นหารายละเอียด
              </label>

              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="ค้นหา เช่น ซื้อข้าว"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                หมวดหมู่
              </label>

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
              >
                <option value="all">ทุกหมวดหมู่</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                ตั้งแต่วันที่
              </label>

              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                ถึงวันที่
              </label>

              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm text-slate-300">
                เรียงลำดับ
              </label>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
              >
                <option value="date-desc">วันที่: ใหม่ไปเก่า</option>
                <option value="date-asc">วันที่: เก่าไปใหม่</option>
                <option value="amount-desc">จำนวนเงิน: มากไปน้อย</option>
                <option value="amount-asc">จำนวนเงิน: น้อยไปมาก</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg bg-slate-700 px-4 py-2 text-sm hover:bg-slate-600"
              >
                ล้างตัวกรอง
              </button>
            </div>
          </div>

          <p className="mb-4 text-sm text-slate-400">
            พบ {filteredExpenses.length} รายการ จากทั้งหมด {expenses.length} รายการ
          </p>

          {/* Expense Table */}
          {filteredExpenses.length === 0 ? (
            <p className="py-8 text-center text-slate-400">
              {expenses.length === 0
                ? 'ยังไม่มีรายการรายจ่าย'
                : 'ไม่พบรายการที่ตรงกับเงื่อนไข'}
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
                    <tr
                      key={expense.id}
                      className="border-b border-slate-800"
                    >
                      <td className="p-3 whitespace-nowrap">
                        {expense.expense_date}
                      </td>

                      <td className="p-3">
                        {expense.description}
                      </td>

                      <td className="p-3">
                        {expense.categories?.name || '-'}
                      </td>

                      <td className="p-3 text-right font-medium text-red-400 whitespace-nowrap">
                        {Number(expense.amount).toLocaleString('th-TH', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })} ฿
                      </td>

                      <td className="p-3">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleEdit(expense)}
                            className="rounded-md bg-blue-600 px-3 py-2 text-xs hover:bg-blue-700"
                          >
                            แก้ไข
                          </button>

                          <button
                            onClick={() => handleDelete(expense.id)}
                            className="rounded-md bg-red-600 px-3 py-2 text-xs hover:bg-red-700"
                          >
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

      </div>
    </main>
  )
}
