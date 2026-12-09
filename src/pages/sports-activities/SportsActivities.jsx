import { useEffect, useRef, useState } from 'react'
import DetailsPage from '../../components/DetailsPage'

const initialActivities = [
  { id: 1, imageUrl: '', name: '[NAME]', description: '[DESCRIPTION]' },
  { id: 2, imageUrl: '', name: '[NAME]', description: '[DESCRIPTION]' },
  { id: 3, imageUrl: '', name: '[NAME]', description: '[DESCRIPTION]' },
]

const emptyForm = { name: '', description: '' }

function SportsActivities() {
  const [activities, setActivities] = useState(initialActivities)
  const [form, setForm] = useState(emptyForm)
  const [imageFile, setImageFile] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [selectedActivity, setSelectedActivity] = useState(null)
  const imageInputRef = useRef(null)
  const objectUrlsRef = useRef(new Set())

  useEffect(
    () => () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url))
    },
    [],
  )

  const resetForm = () => {
    setForm(emptyForm)
    setImageFile(null)
    setEditingId(null)
    if (imageInputRef.current) imageInputRef.current.value = ''
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const existing = activities.find((item) => item.id === editingId)
    let imageUrl = existing?.imageUrl || ''

    if (imageFile) {
      imageUrl = URL.createObjectURL(imageFile)
      objectUrlsRef.current.add(imageUrl)
      if (existing?.imageUrl) {
        URL.revokeObjectURL(existing.imageUrl)
        objectUrlsRef.current.delete(existing.imageUrl)
      }
    }

    if (editingId !== null) {
      setActivities((items) =>
        items.map((item) =>
          item.id === editingId ? { ...item, ...form, imageUrl } : item,
        ),
      )
    } else {
      setActivities((items) => [
        ...items,
        { id: Math.max(0, ...items.map((item) => item.id)) + 1, ...form, imageUrl },
      ])
    }

    resetForm()
  }

  const handleEdit = (activity) => {
    setEditingId(activity.id)
    setForm({ name: activity.name, description: activity.description })
    setImageFile(null)
    if (imageInputRef.current) imageInputRef.current.value = ''
  }

  const handleDelete = (activity) => {
    if (activity.imageUrl) {
      URL.revokeObjectURL(activity.imageUrl)
      objectUrlsRef.current.delete(activity.imageUrl)
    }
    setActivities((items) => items.filter((item) => item.id !== activity.id))

    if (editingId === activity.id) resetForm()
  }

  const renderActions = (activity) => (
    <div className="flex flex-wrap gap-1">
      <button
        type="button"
        onClick={() => handleEdit(activity)}
        className="rounded-[5px] border border-[#096142] px-[10px] py-[6px] text-[11px] text-[#096142] hover:bg-[#096142]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
      >
        Update
      </button>
      <button
        type="button"
        onClick={() => handleDelete(activity)}
        className="rounded-[5px] bg-[#b02f2f] px-[10px] py-[6px] text-[11px] text-white hover:bg-[#922525] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#922525]"
      >
        Delete
      </button>
    </div>
  )

  if (selectedActivity) {
    return (
      <DetailsPage
        title="Sports activity"
        item={selectedActivity}
        primaryField="name"
        onBack={() => setSelectedActivity(null)}
      />
    )
  }

  return (
    <main className="min-h-screen flex-1 bg-[#f7f5f0] px-[25px] py-[24px] font-sans text-[#17231f] max-[640px]:px-4 max-[640px]:py-5">
      <h1 className="mb-[14px] mt-0 text-[24px] font-semibold leading-[1.2]">
        Sports Activities
      </h1>

      <section className="mb-[14px] rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        <h2 className="mb-[14px] mt-0 text-[14px] font-semibold">
          {editingId === null ? 'Add new' : 'Update activity'}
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

             <label className="flex min-w-0 flex-col gap-[5px] text-[13px] font-medium">
              Image
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={(event) => setImageFile(event.target.files?.[0] || null)}
                className="h-[38px] w-full min-w-0 rounded-[6px] border border-[#dedbd4] bg-white px-2 py-[5px] text-[12px] file:mr-2 file:border file:border-[#dedbd4] file:bg-[#f7f5f0] file:text-[12px]"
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
        <h2 className="mb-[10px] mt-0 text-[14px] font-semibold">All sports activities</h2>
        <div className="max-w-full overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-[11px]">
            <thead>
              <tr className="border-b border-[#eeece7] text-[#4d5b55]">
                <th scope="col" className="w-[15%] px-2 py-[8px] font-semibold">Image</th>
                <th scope="col" className="w-[17%] px-2 py-[8px] font-semibold">Name</th>
                <th scope="col" className="w-[29%] px-2 py-[8px] font-semibold">Description</th>
                <th scope="col" className="px-2 py-[8px] font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {activities.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-2 py-3 text-[12px] text-[#59645f]">
                    No sports activities yet.
                  </td>
                </tr>
              )}
              {activities.map((activity) => (
                <tr
                  key={activity.id}
                  onClick={() => setSelectedActivity(activity)}
                  className="cursor-pointer border-b border-[#eeece7] hover:bg-[#f7f5f0]"
                >
                  <td className="px-2 py-[8px]">
                    {activity.imageUrl ? (
                      <img
                        src={activity.imageUrl}
                        alt={activity.name}
                        className="h-[30px] w-[30px] rounded-[6px] object-cover"
                      />
                    ) : (
                      <div aria-hidden="true" className="h-[30px] w-[30px] rounded-[6px] bg-[#e8e4d7]" />
                    )}
                  </td>
                  <td className="break-words px-2 py-[8px]">{activity.name}</td>
                  <td className="break-words px-2 py-[8px]">{activity.description}</td>
                  <td
                    className="px-2 py-[8px]"
                    onClick={(event) => event.stopPropagation()}
                  >
                    {renderActions(activity)}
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

export default SportsActivities
