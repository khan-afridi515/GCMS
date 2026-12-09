import { useState } from 'react'
import DetailsPage from '../../components/DetailsPage'

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const initialSchedule = [
  {
    id: 1,
    day: '[DAY]',
    startTime: '[START TIME]',
    endTime: '[END TIME]',
    sport: '[SPORT]',
    venue: '[VENUE]',
  },
  {
    id: 2,
    day: '[DAY]',
    startTime: '[START TIME]',
    endTime: '[END TIME]',
    sport: '[SPORT]',
    venue: '[VENUE]',
  },
  {
    id: 3,
    day: '[DAY]',
    startTime: '[START TIME]',
    endTime: '[END TIME]',
    sport: '[SPORT]',
    venue: '[VENUE]',
  },
]

const emptyForm = {
  day: 'Monday',
  startTime: '',
  endTime: '',
  sport: '',
  venue: '',
}

const fields = [
  { name: 'sport', label: 'Sport' },
  { name: 'venue', label: 'Venue' },
]

function TrainingSchedule() {
  const [schedule, setSchedule] = useState(initialSchedule)
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [selectedSchedule, setSelectedSchedule] = useState(null)

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (editingId !== null) {
      setSchedule((items) =>
        items.map((item) =>
          item.id === editingId ? { ...item, ...form } : item,
        ),
      )
    } else {
      setSchedule((items) => [
        ...items,
        { id: Math.max(0, ...items.map((item) => item.id)) + 1, ...form },
      ])
    }

    resetForm()
  }

  const handleEdit = (item) => {
    setEditingId(item.id)
    setForm({
      day: item.day,
      startTime: item.startTime,
      endTime: item.endTime,
      sport: item.sport,
      venue: item.venue,
    })
  }

  const handleDelete = (item) => {
    setSchedule((items) => items.filter((currentItem) => currentItem.id !== item.id))

    if (editingId === item.id) resetForm()
  }

  if (selectedSchedule) {
    return (
      <DetailsPage
        title="Training schedule"
        item={selectedSchedule}
        primaryField="day"
        onBack={() => setSelectedSchedule(null)}
      />
    )
  }

  return (
    <main className="min-h-screen flex-1 bg-[#f7f5f0] px-[25px] py-[24px] font-sans text-[#17231f] max-[640px]:px-4 max-[640px]:py-5">
      <h1 className="mb-[14px] mt-0 text-[24px] font-semibold leading-[1.2]">
        Training Schedule
      </h1>

      <section className="mb-[14px] rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        <h2 className="mb-[14px] mt-0 text-[14px] font-semibold">
          {editingId === null ? 'Add new' : 'Update schedule'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-3 items-start gap-x-[15px] gap-y-[12px] max-[700px]:grid-cols-1">
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Day
              <select
                required
                value={form.day}
                onChange={(event) =>
                  setForm((currentForm) => ({ ...currentForm, day: event.target.value }))
                }
                className="h-[38px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              >
                {days.map((day) => (
                  <option key={day} value={day}>{day}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Start time
              <input
                type="time"
                required
                value={form.startTime}
                onChange={(event) =>
                  setForm((currentForm) => ({ ...currentForm, startTime: event.target.value }))
                }
                className="h-[38px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              />
            </label>
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              End time
              <input
                type="time"
                required
                value={form.endTime}
                onChange={(event) =>
                  setForm((currentForm) => ({ ...currentForm, endTime: event.target.value }))
                }
                className="h-[38px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              />
            </label>
            {fields.map(({ name, label }) => (
              <label key={name} className="flex flex-col gap-[5px] text-[13px] font-medium">
                {label}
                <input
                  type="text"
                  required
                  value={form[name]}
                  onChange={(event) =>
                    setForm((currentForm) => ({
                      ...currentForm,
                      [name]: event.target.value,
                    }))
                  }
                  className="h-[36px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
                />
              </label>
            ))}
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
        <h2 className="mb-[10px] mt-0 text-[14px] font-semibold">All training schedule</h2>
        <div className="max-w-full overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-[11px]">
            <thead>
              <tr className="border-b border-[#eeece7] text-[#4d5b55]">
                <th scope="col" className="w-[10%] px-2 py-[8px] font-semibold">Day</th>
                <th scope="col" className="w-[19%] px-2 py-[8px] font-semibold">Start time</th>
                <th scope="col" className="w-[17%] px-2 py-[8px] font-semibold">End time</th>
                <th scope="col" className="w-[13%] px-2 py-[8px] font-semibold">Sport</th>
                <th scope="col" className="w-[13%] px-2 py-[8px] font-semibold">Venue</th>
                <th scope="col" className="px-2 py-[8px] font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {schedule.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-2 py-3 text-[12px] text-[#59645f]">
                    No training schedule entries yet.
                  </td>
                </tr>
              )}
              {schedule.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedSchedule(item)}
                  className="cursor-pointer border-b border-[#eeece7] hover:bg-[#f7f5f0]"
                >
                  <td className="break-words px-2 py-[9px]">{item.day}</td>
                  <td className="break-words px-2 py-[9px]">{item.startTime}</td>
                  <td className="break-words px-2 py-[9px]">{item.endTime}</td>
                  <td className="break-words px-2 py-[9px]">{item.sport}</td>
                  <td className="break-words px-2 py-[9px]">{item.venue}</td>
                  <td
                    className="px-2 py-[9px]"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        className="rounded-[5px] border border-[#096142] px-[10px] py-[6px] text-[11px] text-[#096142] hover:bg-[#096142]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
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

export default TrainingSchedule
