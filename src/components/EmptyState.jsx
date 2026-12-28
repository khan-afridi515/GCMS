function EmptyState() {
  return (
    <div
      className="flex min-h-[205px] flex-col items-center justify-center px-4 py-8 text-center"
      role="status"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="mb-5 h-10 w-10 text-[#666666]"
      >
        <ellipse cx="16" cy="7" rx="9" ry="4" />
        <path d="M7 7v18c0 2.2 4 4 9 4s9-1.8 9-4V7M7 16c0 2.2 4 4 9 4s9-1.8 9-4M7 23c0 2.2 4 4 9 4s9-1.8 9-4" />
      </svg>
      <h3 className="m-0 text-[20px] font-semibold text-[#171717]">
        No data available
      </h3>
      <p className="mb-0 mt-2 text-[16px] text-[#666666]">
        There are currently no records to display.
      </p>
      <span className="mt-3 rounded-full bg-[#f0f0f0] px-3 py-1 text-[14px] font-semibold text-[#171717]">
        Empty state
      </span>
    </div>
  )
}

export default EmptyState
