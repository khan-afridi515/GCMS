import { useEffect, useRef, useState } from 'react'
import DetailsPage from '../../components/DetailsPage'

const initialGallery = [
  { id: 1, imageUrl: '', title: '[TITLE]', category: '[CATEGORY]' },
  { id: 2, imageUrl: '', title: '[TITLE]', category: '[CATEGORY]' },
  { id: 3, imageUrl: '', title: '[TITLE]', category: '[CATEGORY]' },
]

const emptyForm = { title: '', category: '' }

function Gallery() {
  const [gallery, setGallery] = useState(initialGallery)
  const [form, setForm] = useState(emptyForm)
  const [imageFile, setImageFile] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [selectedGalleryItem, setSelectedGalleryItem] = useState(null)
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

    const existing = gallery.find((item) => item.id === editingId)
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
      setGallery((items) =>
        items.map((item) =>
          item.id === editingId ? { ...item, ...form, imageUrl } : item,
        ),
      )
    } else {
      setGallery((items) => [
        ...items,
        { id: Math.max(0, ...items.map((item) => item.id)) + 1, ...form, imageUrl },
      ])
    }

    resetForm()
  }

  const handleEdit = (item) => {
    setEditingId(item.id)
    setForm({ title: item.title, category: item.category })
    setImageFile(null)
    if (imageInputRef.current) imageInputRef.current.value = ''
  }

  const handleDelete = (item) => {
    if (item.imageUrl) {
      URL.revokeObjectURL(item.imageUrl)
      objectUrlsRef.current.delete(item.imageUrl)
    }
    setGallery((items) => items.filter((currentItem) => currentItem.id !== item.id))

    if (editingId === item.id) resetForm()
  }

  if (selectedGalleryItem) {
    return (
      <DetailsPage
        title="Gallery item"
        item={selectedGalleryItem}
        primaryField="title"
        onBack={() => setSelectedGalleryItem(null)}
      />
    )
  }

  return (
    <main className="min-h-screen flex-1 bg-[#f7f5f0] px-[25px] py-[24px] font-sans text-[#17231f] max-[640px]:px-4 max-[640px]:py-5">
      <h1 className="mb-[14px] mt-0 text-[24px] font-semibold leading-[1.2]">Gallery</h1>

      <section className="mb-[14px] rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        <h2 className="mb-[14px] mt-0 text-[14px] font-semibold">
          {editingId === null ? 'Add new' : 'Update gallery item'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-3 items-start gap-x-[15px] gap-y-[12px] max-[700px]:grid-cols-1">
       
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Title
              <input
                type="text"
                required
                value={form.title}
                onChange={(event) =>
                  setForm((currentForm) => ({ ...currentForm, title: event.target.value }))
                }
                className="h-[36px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              />
            </label>
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Category
              <input
                type="text"
                required
                value={form.category}
                onChange={(event) =>
                  setForm((currentForm) => ({ ...currentForm, category: event.target.value }))
                }
                className="h-[36px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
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
        <h2 className="mb-[10px] mt-0 text-[14px] font-semibold">All gallery</h2>
        <div className="max-w-full overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-[11px]">
            <thead>
              <tr className="border-b border-[#eeece7] text-[#4d5b55]">
                <th scope="col" className="w-[15%] px-2 py-[8px] font-semibold">Image</th>
                <th scope="col" className="w-[17%] px-2 py-[8px] font-semibold">Title</th>
                <th scope="col" className="w-[24%] px-2 py-[8px] font-semibold">Category</th>
                <th scope="col" className="px-2 py-[8px] font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {gallery.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-2 py-3 text-[12px] text-[#59645f]">
                    No gallery items yet.
                  </td>
                </tr>
              )}
              {gallery.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedGalleryItem(item)}
                  className="cursor-pointer border-b border-[#eeece7] hover:bg-[#f7f5f0]"
                >
                  <td className="px-2 py-[8px]">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-[32px] w-[32px] rounded-[6px] object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="h-[32px] w-[32px] rounded-[6px] bg-[#e8e4d7]"
                      />
                    )}
                  </td>
                  <td className="break-words px-2 py-[8px]">{item.title}</td>
                  <td className="break-words px-2 py-[8px]">{item.category}</td>
                  <td
                    className="px-2 py-[8px]"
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

export default Gallery
