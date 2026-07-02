
import { useState, useMemo } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Download,
  TrendingUp,
} from "lucide-react"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { StudioHeader } from "@/components/studio/studio-header"
import {
  MOCK_KPIS,
  MOCK_VISITORS,
  MOCK_TOP_CONTENT,
  MOCK_FUNNEL,
  MOCK_CONTENT_METRICS,
} from "@/lib/studio/studio-analytics-data"
import type { ContentMetric } from "@/lib/studio/studio-analytics-data"

type SortField = keyof ContentMetric
type SortDir = "asc" | "desc"

export default function AnalyticsPage() {
  const params = useParams()
  const id = params.id as string

  const [period, setPeriod] = useState("30d")
  const [search, setSearch] = useState("")
  const [sortField, setSortField] = useState<SortField>("views")
  const [sortDir, setSortDir] = useState<SortDir>("desc")
  const [toast, setToast] = useState(false)

  const filteredMetrics = useMemo(() => {
    let data = [...MOCK_CONTENT_METRICS]
    if (search) {
      const q = search.toLowerCase()
      data = data.filter((d) => d.name.toLowerCase().includes(q))
    }
    data.sort((a, b) => {
      const aVal = a[sortField]
      const bVal = b[sortField]
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortDir === "asc" ? aVal - bVal : bVal - aVal
      }
      return sortDir === "asc"
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal))
    })
    return data
  }, [search, sortField, sortDir])

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortField(field)
      setSortDir("desc")
    }
  }

  function handleExport() {
    setToast(true)
    setTimeout(() => setToast(false), 2500)
  }

  const funnelMax = MOCK_FUNNEL[0].value

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <StudioHeader />

      <div className="pt-14">
        <div className="max-w-[1400px] mx-auto px-6 py-8">
          {/* Page header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <Link
                href={`/studio/academy/${id}`}
                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <div>
                <h1 className="text-xl font-bold text-white">Analytics da Academia</h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  Acompanhe metricas de desempenho
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 bg-white/5 rounded-lg p-0.5">
              {["7d", "30d", "90d"].map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    period === p
                      ? "bg-violet-600 text-white"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-5 gap-4 mb-8">
            {MOCK_KPIS.map((kpi) => (
              <div
                key={kpi.label}
                className="bg-[#12121a] rounded-2xl p-5 border border-white/5"
              >
                <p className="text-2xl font-bold text-white mb-1">{kpi.value}</p>
                <p className="text-xs text-gray-400 mb-2">{kpi.label}</p>
                <div className="flex items-center gap-1">
                  {kpi.change >= 0 ? (
                    <ArrowUpRight className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <ArrowDownRight className="h-3.5 w-3.5 text-red-400" />
                  )}
                  <span
                    className={`text-xs font-semibold ${
                      kpi.change >= 0 ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {Math.abs(kpi.change)}%
                  </span>
                  <span className="text-[10px] text-gray-600 ml-1">{kpi.period}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Visitors Chart */}
          <div className="bg-[#12121a] rounded-2xl p-6 border border-white/5 mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-violet-400" />
                <h2 className="text-sm font-semibold text-white">
                  Visitantes ao longo do tempo
                </h2>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={MOCK_VISITORS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  axisLine={{ stroke: "#1e1e2e" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1a1a2e",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "#fff",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="visitors"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: "#8b5cf6" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Two-column: Top Content + Funnel */}
          <div className="grid grid-cols-2 gap-6 mb-8">
            {/* Top 10 Content */}
            <div className="bg-[#12121a] rounded-2xl p-6 border border-white/5">
              <h2 className="text-sm font-semibold text-white mb-5">
                Top 10 Conteudos
              </h2>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart
                  data={MOCK_TOP_CONTENT}
                  layout="vertical"
                  margin={{ left: 10 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#1e1e2e"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: "#9ca3af" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fontSize: 11, fill: "#9ca3af" }}
                    axisLine={false}
                    tickLine={false}
                    width={130}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1a1a2e",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                      fontSize: "12px",
                      color: "#fff",
                    }}
                  />
                  <Bar
                    dataKey="clicks"
                    fill="#8b5cf6"
                    radius={[0, 6, 6, 0]}
                    barSize={16}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Funnel */}
            <div className="bg-[#12121a] rounded-2xl p-6 border border-white/5">
              <h2 className="text-sm font-semibold text-white mb-5">
                Funil de Conversao
              </h2>
              <div className="flex flex-col justify-center h-[320px] space-y-4">
                {MOCK_FUNNEL.map((step, idx) => {
                  const widthPct = (step.value / funnelMax) * 100
                  return (
                    <div key={step.label} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-400">{step.label}</span>
                        <span className="text-xs text-gray-500">{step.rate}%</span>
                      </div>
                      <div className="relative h-10 rounded-lg bg-white/5 overflow-hidden">
                        <div
                          className="absolute inset-y-0 left-0 rounded-lg bg-gradient-to-r from-violet-600/80 to-violet-500/50 flex items-center px-3 transition-all duration-500"
                          style={{ width: `${widthPct}%` }}
                        >
                          <span className="text-xs font-bold text-white whitespace-nowrap">
                            {step.value.toLocaleString("pt-BR")}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Engagement Table */}
          <div className="bg-[#12121a] rounded-2xl border border-white/5 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
              <h2 className="text-sm font-semibold text-white">
                Engajamento por Conteudo
              </h2>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-500" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar conteudo..."
                    className="pl-9 pr-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-violet-500/50 w-56 transition-colors"
                  />
                </div>
                <button
                  onClick={handleExport}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  Exportar CSV
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    {[
                      { key: "name" as SortField, label: "Conteudo" },
                      { key: "type" as SortField, label: "Tipo" },
                      { key: "views" as SortField, label: "Visualizacoes" },
                      { key: "clicks" as SortField, label: "Cliques" },
                      { key: "ctr" as SortField, label: "CTR" },
                      { key: "started" as SortField, label: "Iniciados" },
                      { key: "completed" as SortField, label: "Concluidos" },
                      { key: "completionRate" as SortField, label: "Taxa Conclusao" },
                      { key: "avgTime" as SortField, label: "Tempo Medio" },
                    ].map((col) => (
                      <th
                        key={col.key}
                        onClick={() => handleSort(col.key)}
                        className="px-4 py-3 text-[11px] font-semibold text-gray-400 text-left cursor-pointer hover:text-white transition-colors select-none"
                      >
                        <span className="flex items-center gap-1">
                          {col.label}
                          {sortField === col.key && (
                            <span className="text-violet-400">
                              {sortDir === "asc" ? "↑" : "↓"}
                            </span>
                          )}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredMetrics.map((metric) => (
                    <tr
                      key={metric.id}
                      className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-7 rounded bg-white/5 overflow-hidden shrink-0">
                            <img
                              src={metric.thumbnail}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <span className="text-xs text-white font-medium truncate max-w-[180px]">
                            {metric.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                            metric.type === "curso"
                              ? "bg-violet-500/15 text-violet-300"
                              : "bg-emerald-500/15 text-emerald-300"
                          }`}
                        >
                          {metric.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-300">
                        {metric.views.toLocaleString("pt-BR")}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-300">
                        {metric.clicks.toLocaleString("pt-BR")}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-300">{metric.ctr}%</td>
                      <td className="px-4 py-3 text-xs text-gray-300">
                        {metric.started.toLocaleString("pt-BR")}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-300">
                        {metric.completed.toLocaleString("pt-BR")}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-300">
                        {metric.completionRate}%
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-300">{metric.avgTime}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Export toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white text-sm font-medium shadow-2xl shadow-emerald-600/30 animate-in slide-in-from-bottom-4">
          <Download className="h-4 w-4" />
          Exportado!
        </div>
      )}
    </div>
  )
}
