import { useState } from 'react'
import DetailsPage from '../../components/DetailsPage'

const initialPrograms = [
  {
    id: 1,
    name: '[NAME]',
    abbreviation: '[FULL ABBREVIATION]',
    duration: '[DURATION]',
    description: '[DESCRIPTION]',
  },
  {
    id: 2,
    name: '[NAME]',
    abbreviation: '[FULL ABBREVIATION]',
    duration: '[DURATION]',
    description: '[DESCRIPTION]',
  },
  {
    id: 3,
    name: '[NAME]',
    abbreviation: '[FULL ABBREVIATION]',
    duration: '[DURATION]',
    description: '[DESCRIPTION]',
  },
]

const emptyForm = {
  name: '',
  abbreviation: '',
  duration: '',
  description: '',
}

function Programs() {
  const [programs, setPrograms] = useState(initialPrograms)
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [selectedProgram, setSelectedProgram] = useState(null)

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (editingId !== null) {
      setPrograms((items) =>
        items.map((item) =>
          item.id === editingId ? { ...item, ...form } : item,
        ),
      )
    } else {
      setPrograms((items) => [...items, { id: Date.now(), ...form }])
    }

    resetForm()
  }

  const handleEdit = (program) => {
    setEditingId(program.id)
    setForm({
      name: program.name,
      abbreviation: program.abbreviation,
      duration: program.duration,
      description: program.description,
    })
  }

  const handleDelete = (program) => {
    setPrograms((items) => items.filter((item) => item.id !== program.id))

    if (editingId === program.id) {
      resetForm()
    }
  }

  if (selectedProgram) {
    return (
      <DetailsPage
        title="Program"
        item={selectedProgram}
        primaryField="name"
        onBack={() => setSelectedProgram(null)}
      />
    )
  }

  return (
    <main className="min-h-screen flex-1 bg-[#f7f5f0] px-[25px] py-[24px] font-sans text-[#17231f] max-[640px]:px-4 max-[640px]:py-5">
      <h1 className="mb-[14px] mt-0 text-[24px] font-semibold leading-[1.2]">Programs</h1>

      <section className="mb-[14px] rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        <h2 className="mb-[14px] mt-0 text-[14px] font-semibold">Add new</h2>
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
              Full abbreviation
              <input
                type="text"
                required
                value={form.abbreviation}
                onChange={(event) =>
                  setForm((currentForm) => ({
                    ...currentForm,
                    abbreviation: event.target.value,
                  }))
                }
                className="h-[36px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              />
            </label>
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Duration
              <input
                type="text"
                required
                value={form.duration}
                onChange={(event) =>
                  setForm((currentForm) => ({ ...currentForm, duration: event.target.value }))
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
          </div>
          <button
            type="submit"
            className="mt-[14px] rounded-[5px] bg-[#096142] px-[17px] py-[8px] text-[12px] font-semibold text-white hover:bg-[#074e36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
          >
            {editingId === null ? 'Save' : 'Update'}
          </button>
        </form>
      </section>

      <section className="rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        <h2 className="mb-[10px] mt-0 text-[14px] font-semibold">All programs</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-[11px]">
            <thead>
              <tr className="border-b border-[#eeece7]">
                <th className="w-[12%] px-2 py-[8px] font-semibold">Name</th>
                <th className="w-[26%] px-2 py-[8px] font-semibold">Full abbreviation</th>
                <th className="w-[16%] px-2 py-[8px] font-semibold">Duration</th>
                <th className="w-[20%] px-2 py-[8px] font-semibold">Description</th>
                <th className="px-2 py-[8px] font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {programs.map((program) => (
                <tr
                  key={program.id}
                  onClick={() => setSelectedProgram(program)}
                  className="cursor-pointer border-b border-[#eeece7] hover:bg-[#f7f5f0]"
                >
                  <td className="px-2 py-[9px]">{program.name}</td>
                  <td className="px-2 py-[9px]">{program.abbreviation}</td>
                  <td className="px-2 py-[9px]">{program.duration}</td>
                  <td className="px-2 py-[9px]">{program.description}</td>
                  <td
                    className="px-2 py-[9px]"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(program)}
                        className="rounded-[5px] border border-[#096142] px-[10px] py-[6px] text-[11px] text-[#096142] hover:bg-[#096142]/5"
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(program)}
                        className="rounded-[5px] bg-[#b02f2f] px-[10px] py-[6px] text-[11px] text-white hover:bg-[#922525]"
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

export default Programs
