
const transactions = [
  {
    id: 1,
    name: "อาหารกลางวัน",
    category: "อาหาร",
    icon: "🍜",
    date: "03 ธ.ค. 2569",
    amount: 120,
  },
  {
    id: 2,
    name: "ค่าเดินทาง BTS",
    category: "เดินทาง",
    icon: "🚆",
    date: "03 ธ.ค. 2569",
    amount: 80,
  },
  {
    id: 3,
    name: "ซื้อของใช้",
    category: "ช้อปปิ้ง",
    icon: "🛍️",
    date: "02 ธ.ค. 2569",
    amount: 450,
  },
  {
    id: 4,
    name: "ค่าอินเทอร์เน็ต",
    category: "บิล",
    icon: "📱",
    date: "01 ธ.ค. 2569",
    amount: 399,
  },
];

const summaries = [
  {
    title: "รายจ่ายทั้งหมด",
    value: "฿12,450",
    icon: "💰",
    detail: "เดือนธันวาคม",
  },
  {
    title: "ค่าเฉลี่ยต่อวัน",
    value: "฿415",
    icon: "📊",
    detail: "เฉลี่ยต่อวันในเดือนนี้",
  },
  {
    title: "หมวดที่ใช้มากที่สุด",
    value: "อาหาร",
    icon: "🍜",
    detail: "35% ของรายจ่าย",
  },
  {
    title: "จำนวนรายการ",
    value: "28",
    icon: "🧾",
    detail: "รายการในเดือนนี้",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

        {/* Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl text-white">
                ฿
              </div>
              <h1 className="text-xl font-bold">
                Expense Tracker
              </h1>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              ระบบจัดการรายจ่ายส่วนบุคคล
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700">
              ธันวาคม 2569
            </span>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
              U
            </div>
          </div>
        </header>

        {/* Welcome */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">
            ภาพรวมรายจ่าย
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            ยินดีต้อนรับสู่ระบบจัดการรายจ่ายของคุณ
          </p>
        </section>

        {/* Summary Cards */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {summaries.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  {item.title}
                </span>

                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-xl">
                  {item.icon}
                </span>
              </div>

              <h3 className="text-2xl font-bold text-gray-900">
                {item.value}
              </h3>

              <p className="mt-2 text-xs text-gray-400">
                {item.detail}
              </p>
            </div>
          ))}
        </section>

        {/* Chart Placeholders */}
        <section className="mb-8 grid grid-cols-1 gap-4 lg:grid-cols-2">

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h3 className="font-bold text-gray-900">
              รายจ่ายตามหมวดหมู่
            </h3>

            <p className="mt-1 text-sm text-gray-400">
              Expense by Category
            </p>

            <div className="flex h-52 items-center justify-center">
              <div className="text-center">
                <div className="mb-3 text-5xl">🥧</div>
                <p className="text-sm font-medium text-gray-500">
                  เตรียมเชื่อมต่อ Pie Chart
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h3 className="font-bold text-gray-900">
              แนวโน้มรายจ่าย
            </h3>

            <p className="mt-1 text-sm text-gray-400">
              Expense Overview
            </p>

            <div className="flex h-52 items-center justify-center">
              <div className="text-center">
                <div className="mb-3 text-5xl">📈</div>
                <p className="text-sm font-medium text-gray-500">
                  เตรียมเชื่อมต่อ Bar Chart
                </p>
              </div>
            </div>
          </div>

        </section>

        {/* Transactions */}
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-gray-900">
                รายการรายจ่ายล่าสุด
              </h3>

              <p className="mt-1 text-sm text-gray-400">
                Recent Transactions
              </p>
            </div>

            <button
              className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
              type="button"
            >
              + เพิ่มรายจ่าย
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="border-b border-gray-100 text-sm text-gray-400">
                  <th className="px-3 py-4 font-medium">รายการ</th>
                  <th className="px-3 py-4 font-medium">หมวดหมู่</th>
                  <th className="px-3 py-4 font-medium">วันที่</th>
                  <th className="px-3 py-4 text-right font-medium">
                    จำนวนเงิน
                  </th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-gray-50 last:border-0 hover:bg-gray-50"
                  >
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-50 text-xl">
                          {item.icon}
                        </span>

                        <span className="font-medium text-gray-800">
                          {item.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-4 text-sm text-gray-500">
                      {item.category}
                    </td>

                    <td className="px-3 py-4 text-sm text-gray-500">
                      {item.date}
                    </td>

                    <td className="px-3 py-4 text-right font-semibold text-gray-800">
                      -฿{item.amount.toLocaleString("th-TH")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 text-center text-xs text-gray-400">
          Simple Expense Tracker © 2026
        </footer>

      </div>
    </main>
  );
}
