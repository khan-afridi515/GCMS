import { useRef, useState } from 'react'
import DetailsPage from '../../components/DetailsPage'

const initialFaculty = [
  {
    id: 1,
    imageUrl: '/ebay.png',
    name: '[NAME]',
    designation: '[DESIGNATION]',
    department: '[DEPARTMENT]',
    qualification: '[QUALIFICATION]',
    experience: '[EXPERIENCE]',
  },
  {
    id: 2,
    imageUrl: '',
    name: '[NAME]',
    designation: '[DESIGNATION]',
    department: '[DEPARTMENT]',
    qualification: '[QUALIFICATION]',
    experience: '[EXPERIENCE]',
  },
  {
    id: 3,
    imageUrl: '',
    name: '[NAME]',
    designation: '[DESIGNATION]',
    department: '[DEPARTMENT]',
    qualification: '[QUALIFICATION]',
    experience: '[EXPERIENCE]',
  },
]

const emptyForm = {
  name: '',
  designation: '',
  department: '',
  qualification: '',
  experience: '',
}

const fields = [
  { name: 'name', label: 'Name' },
  { name: 'designation', label: 'Designation' },
  { name: 'department', label: 'Department' },
  { name: 'qualification', label: 'Qualification' },
  { name: 'experience', label: 'Experience' },
]

function Faculty() {
  const [faculty, setFaculty] = useState(initialFaculty)
  const [form, setForm] = useState(emptyForm)
  const [imageFile, setImageFile] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [selectedFaculty, setSelectedFaculty] = useState(null)
  const imageInputRef = useRef(null)

  const resetForm = () => {
    setForm(emptyForm)
    setImageFile(null)
    setEditingId(null)
    imageInputRef.current.value = ''
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const existing = faculty.find((item) => item.id === editingId)
    const imageUrl = imageFile
      ? URL.createObjectURL(imageFile)
      : existing?.imageUrl || ''

    if (existing && imageFile && existing.imageUrl) {
      URL.revokeObjectURL(existing.imageUrl)
    }

    if (editingId !== null) {
      setFaculty((items) =>
        items.map((item) =>
          item.id === editingId ? { ...item, ...form, imageUrl } : item,
        ),
      )
    } else {
      setFaculty((items) => [
        ...items,
        { id: Date.now(), ...form, imageUrl },
      ])
    }

    resetForm()
  }

  const handleEdit = (item) => {
    setEditingId(item.id)
    setForm({
      name: item.name,
      designation: item.designation,
      department: item.department,
      qualification: item.qualification,
      experience: item.experience,
    })
    setImageFile(null)
    imageInputRef.current.value = ''
  }

  const handleDelete = (item) => {
    if (item.imageUrl) {
      URL.revokeObjectURL(item.imageUrl)
    }
    setFaculty((items) => items.filter((currentItem) => currentItem.id !== item.id))

    if (editingId === item.id) {
      resetForm()
    }
  }

  if (selectedFaculty) {
    return (
      <DetailsPage
        title="Faculty"
        item={selectedFaculty}
        primaryField="name"
        onBack={() => setSelectedFaculty(null)}
      />
    )
  }

  return (
    <main className="min-h-screen flex-1 bg-[#f7f5f0] px-[25px] py-[24px] font-sans text-[#17231f] max-[640px]:px-4 max-[640px]:py-5">
      <h1 className="mb-[14px] mt-0 text-[24px] font-semibold leading-[1.2]">Faculty</h1>

      <section className="mb-[14px] rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        <h2 className="mb-[14px] mt-0 text-[14px] font-semibold">Add new</h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-3 gap-x-[15px] gap-y-[12px] max-[700px]:grid-cols-1">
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
            
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Image
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={(event) => setImageFile(event.target.files[0] || null)}
                className="h-[38px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 py-[5px] text-[12px] file:mr-2 file:border file:border-[#dedbd4] file:bg-[#f7f5f0] file:text-[12px]"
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
        <h2 className="mb-[10px] mt-0 text-[14px] font-semibold">All faculty</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-[11px]">
            <thead>
              <tr className="border-b border-[#eeece7]">
                <th className="w-[8%] px-2 py-[8px] font-semibold">Image</th>
                <th className="px-2 py-[8px] font-semibold">Name</th>
                <th className="px-2 py-[8px] font-semibold">Designation</th>
                <th className="px-2 py-[8px] font-semibold">Department</th>
                <th className="px-2 py-[8px] font-semibold">Qualification</th>
                <th className="px-2 py-[8px] font-semibold">Experience</th>
                <th className="px-2 py-[8px] font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {faculty.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedFaculty(item)}
                  className="cursor-pointer border-b border-[#eeece7] hover:bg-[#f7f5f0]"
                >
                  <td className="px-2 py-[8px]">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-[30px] w-[30px] rounded-[6px] object-cover"
                      />
                    ) : (
                      <div className="h-[30px] w-[30px] rounded-[6px] bg-[#e8e4d7]" />
                    )}
                  </td>
                  <td className="px-2 py-[8px]">
                    {/* <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation()
                        setSelectedFaculty(item)
                      }}
                      className="text-left font-medium text-[#096142] underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
                    > */}
                      {item.name}
                    {/* </button> */}
                  </td>
                  <td className="px-2 py-[8px]">{item.designation}</td>
                  <td className="px-2 py-[8px]">{item.department}</td>
                  <td className="px-2 py-[8px]">{item.qualification}</td>
                  <td className="px-2 py-[8px]">{item.experience}</td>
                  <td className="px-2 py-[8px]">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          handleEdit(item)
                        }}
                        className="rounded-[5px] border border-[#096142] px-[10px] py-[6px] text-[11px] text-[#096142] hover:bg-[#096142]/5"
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          handleDelete(item)
                        }}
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

export default Faculty
