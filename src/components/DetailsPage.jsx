const imageFields = new Set(['imageurl', 'image', 'photourl', 'photo'])
const hiddenFields = new Set(['id', 'createdat', 'updatedat', 'updateat', 'v'])

function normalizeFieldName(field) {
  return field.toLowerCase().replace(/[_-]/g, '')
}

function formatLabel(field) {
  return field
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function formatValue(value) {
  if (Array.isArray(value)) return value.join(', ')
  if (value && typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

function DetailsPage({ title, item, onBack, primaryField, listField }) {
  const imageField = Object.keys(item).find((field) =>
    imageFields.has(normalizeFieldName(field)) && item[field],
  )
  const headingField =
    primaryField ||
    ['name', 'title', 'day', 'sport'].find((field) => item[field])
  const heading = headingField ? item[headingField] : `${title} record`
  const fields = Object.entries(item).filter(
    ([field, value]) =>
      !hiddenFields.has(normalizeFieldName(field)) &&
      !imageFields.has(normalizeFieldName(field)) &&
      field !== headingField &&
      value !== null &&
      value !== undefined &&
      value !== '',
  )

  return (
    <main className="min-h-screen flex-1 bg-[#f7f5f0] px-[25px] py-[24px] font-sans text-[#17231f] max-[640px]:px-4 max-[640px]:py-5">
      <button
        type="button"
        onClick={onBack}
        className="mb-[18px] rounded-[5px] border border-[#096142] px-[12px] py-[8px] text-[12px] font-semibold text-[#096142] hover:bg-[#096142]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
      >
        Back to {title}
      </button>

      <h1 className="mb-[14px] mt-0 text-[28px] font-semibold leading-[1.2]">
        {title} details
      </h1>

      <section className="rounded-[9px] border border-[#eeece7] bg-white p-[20px]">
        <div className="flex flex-col items-start gap-[18px] border-b border-[#eeece7] pb-[18px] max-[480px]:items-start">
           {imageField && (
            <img
              src={item[imageField]}
              alt={String(heading)}
              className="h-[150px] w-[150px] shrink-0 rounded-[10px] object-cover border border-blue-500"
            />
          )}
          <div className="min-w-0">
            <h2 className="m-0 break-words text-[20px] font-semibold">
              {heading}
            </h2>
            <p className="mb-0 mt-[6px] text-[13px] text-[#59635e]">
              Record details
            </p>
          </div>
        </div>

        <dl className="mb-0 mt-[18px] grid grid-cols-2 gap-3 max-[520px]:grid-cols-1">
          {fields.map(([field, value]) => (
            <div
              key={field}
              className={`min-w-0 rounded-[7px] border border-[#eeece7] bg-[#fcfbf9] p-[12px] ${
                field.toLowerCase().includes('description') ? 'col-span-full' : ''
              }`}
            >
              <dt className="mb-[6px] text-[12px] font-semibold text-[#59635e]">
                {formatLabel(field)}
              </dt>
              <dd className="m-0 whitespace-pre-wrap break-words text-[14px] leading-6">
                {field === listField ? (
                  <ul className="m-0 list-none space-y-1 pl-5">
                    {(Array.isArray(value) ? value : String(value).split(/[,\n]+/))
                      .map((entry) => (typeof entry === 'string' ? entry.trim() : entry))
                      .filter((entry) => entry !== '')
                      .map((entry, index) => (
                        <li key={`${field}-${index}`} className="flex items-baseline gap-2">
                          <span aria-hidden="true" className="text-base font-bold leading-none">
                            •
                          </span>
                          <span>{formatValue(entry)}</span>
                        </li>
                      ))}
                  </ul>
                ) : (
                  formatValue(value)
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  )
}

export default DetailsPage
