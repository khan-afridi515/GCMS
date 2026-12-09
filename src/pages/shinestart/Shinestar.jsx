import { useRef, useState } from 'react'
import DetailsPage from '../../components/DetailsPage'

const initialItems = [
  { id: 1, imageUrl: '', name: '[NAME]', position: '[POSITION]' },
  { id: 2, imageUrl: '', name: '[NAME]', position: '[POSITION]' },
  { id: 3, imageUrl: '', name: '[NAME]', position: '[POSITION]' },
]

function Shinestar() {
  const [items, setItems] = useState(initialItems)
  const [name, setName] = useState('')
  const [position, setPosition] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [selectedItem, setSelectedItem] = useState(null)
  const imageInputRef = useRef(null)

  const resetForm = () => {
    setName('')
    setPosition('')
    setImageFile(null)
    setEditingId(null)
    imageInputRef.current.value = ''
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const existingItem = items.find((item) => item.id === editingId)
    const imageUrl = imageFile
      ? URL.createObjectURL(imageFile)
      : existingItem?.imageUrl || ''

    if (existingItem && imageFile && existingItem.imageUrl) {
      URL.revokeObjectURL(existingItem.imageUrl)
    }

    if (editingId !== null) {
      setItems((currentItems) =>
        currentItems.map((item) =>
          item.id === editingId ? { ...item, imageUrl, name, position } : item,
        ),
      )
    } else {
      setItems((currentItems) => [
        ...currentItems,
        { id: Date.now(), imageUrl, name, position },
      ])
    }

    resetForm()
  }

  const handleEdit = (item) => {
    setEditingId(item.id)
    setName(item.name)
    setPosition(item.position)
    setImageFile(null)
    imageInputRef.current.value = ''
  }

  const handleDelete = (item) => {
    if (item.imageUrl) {
      URL.revokeObjectURL(item.imageUrl)
    }
    setItems((currentItems) => currentItems.filter((currentItem) => currentItem.id !== item.id))

    if (editingId === item.id) {
      resetForm()
    }
  }

  if (selectedItem) {
    return (
      <DetailsPage
        title="Shinestar"
        item={selectedItem}
        primaryField="name"
        onBack={() => setSelectedItem(null)}
      />
    )
  }

  return (
    <main className="min-h-screen flex-1 bg-[#f7f5f0] px-[22px] py-[20px] font-sans text-[#101010] max-[640px]:px-4">
      <h1 className="mb-[12px] mt-0 text-[24px] font-semibold leading-[1.2]">Shine Star</h1>

      <section className="mb-3 rounded-[9px] border border-[#eeece7] bg-white p-4">
        <h2 className="mb-[12px] mt-0 text-[14px] font-semibold">Add new</h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-3 gap-3 max-[700px]:grid-cols-1">
           
            <label className="flex flex-col gap-[5px] text-[13px]">
              Name
              <input
                type="text"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="h-[34px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              />
            </label>
            <label className="flex flex-col gap-[5px] text-[13px]">
              Position
              <input
                type="text"
                required
                value={position}
                onChange={(event) => setPosition(event.target.value)}
                className="h-[34px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              />
            </label>

             <label className="flex flex-col gap-[5px] text-[13px]">
              Image
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={(event) => setImageFile(event.target.files[0] || null)}
                className="h-[34px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 py-[5px] text-[11px] file:mr-2 file:border file:border-[#dedbd4] file:bg-[#f7f5f0] file:text-[11px]"
              />
            </label>
          </div>
          <button
            type="submit"
            className="mt-4 rounded-[5px] bg-[#096142] px-[15px] py-[7px] text-[13px] font-semibold text-white hover:bg-[#074e36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
          >
            {editingId === null ? 'Save' : 'Update'}
          </button>
        </form>
      </section>

      <section className="rounded-[9px] border border-[#eeece7] bg-white p-4">
        <h2 className="mb-[8px] mt-0 text-[14px] font-semibold">All shinestar</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left text-[10px]">
            <thead>
              <tr className="border-b border-[#eeece7] text-[#202020]">
                <th className="w-[16%] px-2 py-[7px] font-medium text-sm">Image</th>
                <th className="w-[18%] px-2 py-[7px] font-medium text-sm">Name</th>
                <th className="w-[24%] px-2 py-[7px] font-medium text-sm">Position</th>
                <th className="px-2 py-[7px] font-medium text-sm">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className="cursor-pointer border-b border-[#eeece7] hover:bg-[#f7f5f0]"
                >
                  <td className="px-2 py-[7px]">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-[26px] w-[26px] rounded-[6px] object-cover"
                      />
                    ) : (
                      <div className="h-[26px] w-[26px] rounded-[6px] bg-[#e8e4d7]" />
                    )}
                  </td>
                  <td className="px-2 py-[7px]">{item.name}</td>
                  <td className="px-2 py-[7px]">{item.position}</td>
                  <td
                    className="px-2 py-[7px]"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        className="rounded-[5px] border border-[#096142] px-[10px] py-[5px] text-[10px] text-[#096142] hover:bg-[#096142]/5"
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="rounded-[5px] bg-[#b02f2f] px-[10px] py-[5px] text-[10px] text-white hover:bg-[#922525]"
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

export default Shinestar
