import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { getDashboard } from '../../features/dashboard/dashboardSlice'

function SummaryIcon({ type }) {
  const paths = {
    faculty: (
      <>
        <path d="m3 9 9-5 9 5-9 5-9-5Z" />
        <path d="M7 11v5c3 2 7 2 10 0v-5M21 9v6" />
      </>
    ),
    programs: <rect x="5" y="5" width="14" height="14" rx="2" />,
    departments: (
      <>
        <path d="M4 20h16M6 20V8l6-4 6 4v12M10 20v-6h4v6" />
      </>
    ),
  }

  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#e5efeb] text-[#105440]">
      <svg
        aria-hidden="true"
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {paths[type]}
      </svg>
    </span>
  )
}

function SummaryCard({ label, value, icon }) {
  return (
    <article className="flex min-w-0 items-center gap-3 rounded-xl border border-[#dbe5e1] bg-white p-4">
      <SummaryIcon type={icon} />
      <div>
        <p className="m-0 text-sm leading-5 text-[#596a64]">{label}</p>
        <p className="m-0 text-[28px] font-semibold leading-8 text-[#172a23]">{value}</p>
      </div>
    </article>
  )
}

function EmptyChart({ message }) {
  return (
    <div className="flex min-h-[232px] items-center justify-center text-sm text-[#71817b]">
      {message}
    </div>
  )
}

function BarChart({ data, loading }) {
  if (loading) return <EmptyChart message="Loading chart..." />
  if (data.length === 0) return <EmptyChart message="No data available" />

  const chartLeft = 48
  const chartRight = 384
  const chartTop = 18
  const chartBottom = 174
  const chartHeight = chartBottom - chartTop
  const chartWidth = chartRight - chartLeft
  const step = chartWidth / data.length
  const maxValue = Math.max(1, ...data.map(({ count }) => count))
  const tickCount = maxValue === 1 ? 1 : 5

  return (
    <svg
      role="img"
      aria-label="Bar chart"
      viewBox="0 0 400 240"
      className="h-[232px] w-full overflow-visible"
      preserveAspectRatio="xMidYMid meet"
    >
      {Array.from({ length: tickCount + 1 }, (_, index) => {
        const value = (maxValue / tickCount) * index
        const y = chartBottom - (chartHeight / tickCount) * index

        return (
          <g key={index}>
            <line x1={chartLeft} x2={chartRight} y1={y} y2={y} stroke="#dce6e2" />
            <text
              x={chartLeft - 8}
              y={y + 4}
              textAnchor="end"
              fontSize="11"
              fill="#71817b"
            >
              {Number.isInteger(value) ? value : value.toFixed(1)}
            </text>
          </g>
        )
      })}
      {data.map(({ label, count }, index) => {
        const x = chartLeft + step * (index + 0.5)
        const barHeight = (count / maxValue) * chartHeight

        return (
          <g key={`${label}-${index}`}>
            <line
              x1={chartLeft + step * (index + 1)}
              x2={chartLeft + step * (index + 1)}
              y1={chartTop}
              y2={chartBottom}
              stroke="#e3ebe8"
            />
            {count > 0 && (
              <rect
                x={x - Math.min(18, step * 0.32)}
                y={chartBottom - barHeight}
                width={Math.min(36, step * 0.64)}
                height={barHeight}
                rx="5"
                fill="#105440"
              />
            )}
            <text
              x={x - 2}
              y={chartBottom + 18}
              transform={`rotate(-25 ${x - 2} ${chartBottom + 18})`}
              textAnchor="end"
              fontSize="11"
              fill="#596a64"
            >
              {label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function ChartCard({ title, children }) {
  return (
    <article className="min-w-0 rounded-xl border border-[#dbe5e1] bg-white p-4">
      <h3 className="mb-2 mt-0 text-base font-semibold leading-6 text-[#1d3029]">{title}</h3>
      {children}
    </article>
  )
}

function ProgramsDurationChart({ data, loading }) {
  if (loading) return <EmptyChart message="Loading chart..." />
  const nonZeroData = data.filter(({ count }) => count > 0)
  const total = nonZeroData.reduce((sum, item) => sum + item.count, 0)

  if (total === 0) return <EmptyChart message="No data available" />

  const colors = ['#105440', '#2c9284', '#78b7a8', '#b6d8cf', '#567e71']
  const gradient = nonZeroData
    .map(({ count }, index, entries) => {
      const start = (entries.slice(0, index).reduce((sum, item) => sum + item.count, 0) / total) * 100
      const end = start + (count / total) * 100
      return `${colors[index % colors.length]} ${start}% ${end}%`
    })
    .join(', ')

  return (
    <div
      role="img"
      aria-label={`Programs by duration: ${nonZeroData.map(({ label, count }) => `${label} years, ${count}`).join('; ')}`}
      className="flex min-h-[232px] flex-col items-center justify-center gap-4"
    >
      <div
        className="relative h-40 w-40 rounded-full"
        style={{ background: `conic-gradient(${gradient})` }}
      >
        <div className="absolute inset-[28px] rounded-full bg-white" />
      </div>
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm text-[#596a64]">
        {nonZeroData.map(({ label, count }, index) => (
          <span key={label} className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: colors[index % colors.length] }}
            />
            {label} years ({count})
          </span>
        ))}
      </div>
    </div>
  )
}

function Dashboard() {
  const dispatch = useDispatch()
  const { data, loading, error } = useSelector((state) => state.dashboard)

  console.log("data", data);
  console.log("error", error);
  // console.log("data", data);
  const errorMessage =
    error?.type === 'network'
      ? 'Network Error: Check your internet connection and try again.'
      : 'Server Error: The server could not load dashboard data. Please try again.'

  useEffect(() => {
    dispatch(getDashboard())
  }, [dispatch])

  return (
    <main className="min-h-screen flex-1 bg-[#f2f7f5] px-7 py-6 font-sans text-[#172a23] max-[640px]:px-4 max-[640px]:py-5">
      <header className="mb-5">
        <h1 className="m-0 text-[28px] font-semibold leading-9">Dashboard</h1>
        <p className="mb-0 mt-1 text-sm leading-5 text-[#596a64]">
          Overview of faculty, programs and departments
        </p>
        {loading && (
          <p role="status" className="mb-0 mt-2 text-sm text-[#596a64]">
            Loading dashboard data...
          </p>
        )}
      </header>

      {error && (
        <div
          role="alert"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            className="font-semibold underline"
            onClick={() => dispatch(getDashboard())}
          >
            Retry
          </button>
        </div>
      )}

      <section aria-label="Overview" className="mb-6 grid grid-cols-3 gap-3 max-[560px]:grid-cols-1">
        <SummaryCard
          label="Total faculty"
          value={loading ? '...' : data.totalFaculty}
          icon="faculty"
        />
        <SummaryCard
          label="Total programs"
          value={loading ? '...' : data.totalPrograms}
          icon="programs"
        />
        <SummaryCard
          label="Total departments"
          value={loading ? '...' : data.totalDepartments}
          icon="departments"
        />
      </section>

      <section aria-labelledby="faculty-heading" className="mb-6">
        <h2 id="faculty-heading" className="mb-3 mt-0 text-lg font-semibold leading-6">
          Faculty
        </h2>
        <div className="grid grid-cols-2 gap-3 max-[900px]:grid-cols-1">
          <ChartCard title="Faculty by department">
            <BarChart data={data.facultyByDepartment} loading={loading} />
          </ChartCard>
          <ChartCard title="Faculty by designation">
            <BarChart data={data.facultyByJobTitle} loading={loading} />
          </ChartCard>
          {/* <ChartCard title="Faculty status">
            <div className="flex min-h-[232px] items-center justify-center text-center text-sm text-[#596a64]">
              Faculty status breakdown is not available yet.
            </div>
          </ChartCard> */}
        </div>
      </section>

      <section aria-labelledby="programs-heading">
        <h2 id="programs-heading" className="mb-3 mt-0 text-lg font-semibold leading-6">
          Programs
        </h2>
        <div className="grid grid-cols-2 gap-3 max-[900px]:grid-cols-1">
          <ChartCard title="Program duration (years)">
            <BarChart data={data.programsByDuration} loading={loading} />
          </ChartCard>
          <ChartCard title="Programs by duration">
            <ProgramsDurationChart data={data.programsByDuration} loading={loading} />
          </ChartCard>
        </div>
      </section>
    </main>
  )
}

export default Dashboard

