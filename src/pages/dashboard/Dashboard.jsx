const departments = [
  { label: 'Commerce', value: 14 },
  { label: 'Business Admin', value: 16 },
  { label: 'Computer Science', value: 10 },
  { label: 'English', value: 8 },
  { label: 'Mathematics', value: 7 },
  { label: 'Islamiat', value: 5 },
]

const designations = [
  'Professor',
  'Associate Professor',
  'Assistant Professor',
  'Lecturer',
  'Visiting',
]

const programs = ['ICom', 'ICS', 'FA', 'ADP-Com', 'ADP-IT', 'BBA', 'B.Com', 'BS IT', 'BS A&F']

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

function BarChart({ labels, values, maxValue, formatTick = (value) => value }) {
  const chartLeft = 48
  const chartRight = 384
  const chartTop = 18
  const chartBottom = 174
  const chartHeight = chartBottom - chartTop
  const chartWidth = chartRight - chartLeft
  const step = chartWidth / labels.length
  const tickCount = maxValue === 1 ? 10 : 8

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
              {formatTick(value)}
            </text>
          </g>
        )
      })}
      {labels.map((label, index) => {
        const x = chartLeft + step * (index + 0.5)
        const barHeight = (values[index] / maxValue) * chartHeight

        return (
          <g key={label}>
            <line
              x1={chartLeft + step * (index + 1)}
              x2={chartLeft + step * (index + 1)}
              y1={chartTop}
              y2={chartBottom}
              stroke="#e3ebe8"
            />
            {values[index] > 0 && (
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

function ProgramsDurationChart() {
  return (
    <div
      role="img"
      aria-label="Programs by duration: two years and four years"
      className="flex min-h-[232px] flex-col items-center justify-center gap-4"
    >
      <div className="relative h-40 w-40 rounded-full bg-[conic-gradient(#2c9284_0deg_180deg,#105440_180deg_360deg)]">
        <div className="absolute inset-[28px] rounded-full bg-white" />
      </div>
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm text-[#596a64]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#2c9284]" />
          2 years
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#105440]" />
          4 years
        </span>
      </div>
    </div>
  )
}

function Dashboard() {
  return (
    <main className="min-h-screen flex-1 bg-[#f2f7f5] px-7 py-6 font-sans text-[#172a23] max-[640px]:px-4 max-[640px]:py-5">
      <header className="mb-5">
        <h1 className="m-0 text-[28px] font-semibold leading-9">Dashboard</h1>
        <p className="mb-0 mt-1 text-sm leading-5 text-[#596a64]">
          Overview of faculty, programs and departments
        </p>
      </header>

      <section aria-label="Overview" className="mb-6 grid grid-cols-3 gap-3 max-[560px]:grid-cols-1">
        <SummaryCard label="Total faculty" value="60" icon="faculty" />
        <SummaryCard label="Total programs" value="9" icon="programs" />
        <SummaryCard label="Total departments" value="6" icon="departments" />
      </section>

      <section aria-labelledby="faculty-heading" className="mb-6">
        <h2 id="faculty-heading" className="mb-3 mt-0 text-lg font-semibold leading-6">
          Faculty
        </h2>
        <div className="grid grid-cols-2 gap-3 max-[900px]:grid-cols-1">
          <ChartCard title="Faculty by department">
            <BarChart
              labels={departments.map(({ label }) => label)}
              values={departments.map(({ value }) => value)}
              maxValue={16}
            />
          </ChartCard>
          <ChartCard title="Faculty by designation">
            <BarChart
              labels={designations}
              values={designations.map(() => 0)}
              maxValue={1}
              formatTick={(value) => value.toFixed(1)}
            />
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
            <BarChart
              labels={programs}
              values={programs.map(() => 0)}
              maxValue={1}
              formatTick={(value) => value.toFixed(1)}
            />
          </ChartCard>
          <ChartCard title="Programs by duration">
            <ProgramsDurationChart />
          </ChartCard>
        </div>
      </section>
    </main>
  )
}

export default Dashboard
