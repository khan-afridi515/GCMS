import { useState } from 'react'
import DetailsPage from '../../components/DetailsPage'

const initialFacilities = [
  { id: 1, name: '[NAME]', description: '[DESCRIPTION]', facilities: '[FACILITIES]' },
  { id: 2, name: '[NAME]', description: '[DESCRIPTION]', facilities: '[FACILITIES]' },
  { id: 3, name: '[NAME]', description: '[DESCRIPTION]', facilities: '[FACILITIES]' },
]

const emptyForm = { name: '', description: '', facilities: '' }

function Facilities() {
  const [facilities, setFacilities] = useState(initialFacilities)
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [selectedFacility, setSelectedFacility] = useState(null)

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (editingId !== null) {
      setFacilities((items) =>
        items.map((item) =>
          item.id === editingId ? { ...item, ...form } : item,
        ),
      )
    } else {
      setFacilities((items) => [
        ...items,
        { id: Math.max(0, ...items.map((item) => item.id)) + 1, ...form },
      ])
    }

    resetForm()
  }

  const handleEdit = (facility) => {
    setEditingId(facility.id)
    setForm({
      name: facility.name,
      description: facility.description,
      facilities: facility.facilities,
    })
  }

  const handleDelete = (facility) => {
    setFacilities((items) => items.filter((item) => item.id !== facility.id))

    if (editingId === facility.id) resetForm()
  }

  if (selectedFacility) {
    return (
      <DetailsPage
        title="Facility"
        item={selectedFacility}
        primaryField="name"
        onBack={() => setSelectedFacility(null)}
      />
    )
  }

  return (
    <main className="min-h-screen flex-1 bg-[#f7f5f0] px-[25px] py-[24px] font-sans text-[#17231f] max-[640px]:px-4 max-[640px]:py-5">
      <h1 className="mb-[14px] mt-0 text-[24px] font-semibold leading-[1.2]">Facilities</h1>

      <section className="mb-[14px] rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        <h2 className="mb-[14px] mt-0 text-[14px] font-semibold">
          {editingId === null ? 'Add new' : 'Update facility'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-3 items-start gap-x-[15px] gap-y-[12px] max-[700px]:grid-cols-1">
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Name
              <input
                type="text"
                required
                value={form.name}
                onChange={(event) =>
                  setForm((currentForm) => ({ ...currentForm, name: event.target.value }))
                }
                className="h-[36px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              />
            </label>
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Description
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(event) =>
                  setForm((currentForm) => ({
                    ...currentForm,
                    description: event.target.value,
                  }))
                }
                className="min-h-[62px] w-full resize-y rounded-[6px] border border-[#dedbd4] bg-white px-2 py-[7px] text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              />
            </label>
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Facilities
              <textarea
                required
                rows={3}
                value={form.facilities}
                onChange={(event) =>
                  setForm((currentForm) => ({
                    ...currentForm,
                    facilities: event.target.value,
                  }))
                }
                className="min-h-[62px] w-full resize-y rounded-[6px] border border-[#dedbd4] bg-white px-2 py-[7px] text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              />
            </label>
          </div>
          <div className="mt-[14px] flex flex-wrap gap-2">
            <button
              type="submit"
              className="rounded-[5px] bg-[#096142] px-[17px] py-[8px] text-[12px] font-semibold text-white hover:bg-[#074e36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
            >
              {editingId === null ? 'Save' : 'Update'}
            </button>
            {editingId !== null && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-[5px] border border-[#dedbd4] px-[12px] py-[8px] text-[12px] font-medium text-[#17231f] hover:bg-[#f7f5f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        <h2 className="mb-[10px] mt-0 text-[14px] font-semibold">All facilities</h2>
        <div className="max-w-full overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-[11px]">
            <thead>
              <tr className="border-b border-[#eeece7] text-[#4d5b55]">
                <th scope="col" className="w-[16%] px-2 py-[8px] font-semibold">Name</th>
                <th scope="col" className="w-[27%] px-2 py-[8px] font-semibold">Description</th>
                <th scope="col" className="w-[22%] px-2 py-[8px] font-semibold">Facilities</th>
                <th scope="col" className="px-2 py-[8px] font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {facilities.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-2 py-3 text-[12px] text-[#59645f]">
                    No facilities yet.
                  </td>
                </tr>
              )}
              {facilities.map((facility) => (
                <tr
                  key={facility.id}
                  onClick={() => setSelectedFacility(facility)}
                  className="cursor-pointer border-b border-[#eeece7] hover:bg-[#f7f5f0]"
                >
                  <td className="break-words px-2 py-[9px]">{facility.name}</td>
                  <td className="break-words px-2 py-[9px]">{facility.description}</td>
                  <td className="break-words px-2 py-[9px]">{facility.facilities}</td>
                  <td
                    className="px-2 py-[9px]"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(facility)}
                        className="rounded-[5px] border border-[#096142] px-[10px] py-[6px] text-[11px] text-[#096142] hover:bg-[#096142]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(facility)}
                        className="rounded-[5px] bg-[#b02f2f] px-[10px] py-[6px] text-[11px] text-white hover:bg-[#922525] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#922525]"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}

export default Facilities
