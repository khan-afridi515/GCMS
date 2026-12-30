import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import DetailsPage from '../../components/DetailsPage'
import EmptyState from '../../components/EmptyState'
import {
  addFacultyLocally,
  clearDeleteError,
  clearDeleteSuccess,
  clearError,
  clearFetchError,
  clearSuccess,
  createFaculty,
  deleteFaculty,
  getFaculty,
  updateFacultyLocally,
  updateFaculty as updateFacultyRequest,
} from '../../features/faculty/facultySlice'
import { getDepartments } from '../../features/department/departmentSlice'

const emptyForm = {
  name: '',
  experience: '',
  education: '',
  jobTitle: '',
  department: '',
  biography: '',
}

const fields = [
  { name: 'name', label: 'Name' },
  { name: 'experience', label: 'Experience' },
  { name: 'education', label: 'Education' },
  { name: 'jobTitle', label: 'Designation' },
  { name: 'department', label: 'Department' },
]

function Faculty() {
  const [form, setForm] = useState(emptyForm)
  const [imageFile, setImageFile] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [selectedFaculty, setSelectedFaculty] = useState(null)
  const [validationErrors, setValidationErrors] = useState({})
  const [updateValidationError, setUpdateValidationError] = useState('')
  const dispatch = useDispatch()
  const {
    items: faculty,
    fetchLoading,
    fetchError,
    loading,
    error,
    success,
    deleteLoadingId,
    deleteError,
    deleteSuccess,
    updateLoading,
    updateError,
    updateSuccess,
  } = useSelector((state) => state.faculty)
  const {
    items: departments,
    fetchLoading: departmentsLoading,
    fetchError: departmentsError,
  } = useSelector((state) => state.department)
  const imageInputRef = useRef(null)
  const formLoading = editingId === null ? loading : updateLoading
  const formError = editingId === null ? error : updateError
  const formSuccess = updateSuccess || success

  useEffect(() => {
    dispatch(getFaculty())
    dispatch(getDepartments())
  }, [dispatch])

  const resetForm = () => {
    setForm(emptyForm)
    setImageFile(null)
    setEditingId(null)
    setUpdateValidationError('')
    imageInputRef.current.value = ''
  }

  const removeSelectedImage = () => {
    setImageFile(null)
    imageInputRef.current.value = ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setValidationErrors({})

    const existing = faculty.find((item) => item.id === editingId)
    if (editingId !== null) {
      setUpdateValidationError('')
      const updatedFields = Object.fromEntries(
        Object.entries(form).filter(([, value]) => value.trim() !== ''),
      )

      if (Object.keys(updatedFields).length === 0 && !imageFile) {
        setUpdateValidationError('Enter at least one field to update.')
        return
      }

      try {
        const facultyData = new FormData()
        Object.entries(updatedFields).forEach(([name, value]) => facultyData.append(name, value))
        if (imageFile) facultyData.append('image', imageFile)

        await dispatch(
          updateFacultyRequest({ id: editingId, facultyData }),
        ).unwrap()

        const imageUrl = imageFile
          ? URL.createObjectURL(imageFile)
          : existing?.imageUrl || ''

        if (existing && imageFile && existing.imageUrl?.startsWith('blob:')) {
          URL.revokeObjectURL(existing.imageUrl)
        }

        dispatch(
          updateFacultyLocally({
            id: editingId,
            changes: {
              ...updatedFields,
              ...(imageFile ? { imageUrl } : {}),
            },
          }),
        )
        resetForm()
      } catch {
        // The rejected thunk updates faculty.updateError, which is displayed below.
      }
      return
    }

    const nextValidationErrors = {}
    fields.forEach(({ name }) => {
      if (!form[name].trim()) nextValidationErrors[name] = 'This field is required.'
    })
    if (!form.biography.trim()) {
      nextValidationErrors.biography = 'This field is required.'
    }

    if (Object.keys(nextValidationErrors).length > 0) {
      setValidationErrors(nextValidationErrors)
      return
    }

    try {
      const facultyData = new FormData()
      Object.entries(form).forEach(([name, value]) => facultyData.append(name, value))
      if (imageFile) facultyData.append('image', imageFile)

      await dispatch(createFaculty(facultyData)).unwrap()
      const imageUrl = imageFile ? URL.createObjectURL(imageFile) : ''
      dispatch(addFacultyLocally({ id: Date.now(), ...form, imageUrl }))
      resetForm()
      dispatch(getFaculty())
    } catch {
      // The rejected thunk updates faculty.error, which is displayed below.
    }
  }

  const handleEdit = (item) => {
    setEditingId(item.id)
    setForm(emptyForm)
    setValidationErrors({})
    setUpdateValidationError('')
    setImageFile(null)
    imageInputRef.current.value = ''
  }

  const handleDelete = async (item) => {
    try {
      await dispatch(deleteFaculty(item.id)).unwrap()
      if (item.imageUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(item.imageUrl)
      }

      if (editingId === item.id) {
        resetForm()
      }
    } catch {
      // The rejected thunk updates faculty.deleteError, which is displayed below.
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
      <h1 className="mb-[14px] mt-0 text-[28px] font-semibold leading-[1.2]">Faculty</h1>

      <section className="mb-[14px] rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        <h2 className="mb-[14px] mt-0 text-[14px] font-semibold">
          {editingId === null ? 'Add new' : 'Update faculty'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-3 gap-x-[15px] gap-y-[12px] max-[700px]:grid-cols-1">
            {fields.map(({ name, label }) => (
              <label key={name} className="flex flex-col gap-[5px] text-[13px] font-medium">
                {label}
                {name === 'department' ? (
                  <select
                    value={form[name]}
                    onChange={(event) => {
                      setUpdateValidationError('')
                      setForm((currentForm) => ({
                        ...currentForm,
                        [name]: event.target.value,
                      }))
                      setValidationErrors((currentErrors) => {
                        const nextErrors = { ...currentErrors }
                        delete nextErrors[name]
                        return nextErrors
                      })
                    }}
                    aria-invalid={Boolean(validationErrors[name])}
                    className="h-[36px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
                  >
                    <option value="">
                      {departmentsLoading ? 'Loading departments...' : 'Select department'}
                    </option>
                    {departments.map((department) => (
                      <option key={department.id} value={department.name}>
                        {department.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={form[name]}
                    onChange={(event) => {
                      setUpdateValidationError('')
                      setForm((currentForm) => ({
                        ...currentForm,
                        [name]: event.target.value,
                      }))
                      setValidationErrors((currentErrors) => {
                        const nextErrors = { ...currentErrors }
                        delete nextErrors[name]
                        return nextErrors
                      })
                    }}
                    aria-invalid={Boolean(validationErrors[name])}
                    className="h-[36px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
                  />
                )}
                {validationErrors[name] && (
                  <span className="text-[11px] font-normal text-red-700">{validationErrors[name]}</span>
                )}
                {name === 'department' && departmentsError && (
                  <span className="text-[11px] font-normal text-red-700" role="alert">
                    {departmentsError}{' '}
                    <button
                      type="button"
                      onClick={() => dispatch(getDepartments())}
                      className="font-semibold underline"
                    >
                      Retry
                    </button>
                  </span>
                )}
              </label>
            ))}
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Biography
              <textarea
                value={form.biography}
                onChange={(event) =>
                  {
                    setUpdateValidationError('')
                    setForm((currentForm) => ({
                      ...currentForm,
                      biography: event.target.value,
                    }))
                    setValidationErrors((currentErrors) => {
                      const nextErrors = { ...currentErrors }
                      delete nextErrors.biography
                      return nextErrors
                    })
                  }
                }
                aria-invalid={Boolean(validationErrors.biography)}
                className="min-h-[72px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 py-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              />
              {validationErrors.biography && (
                <span className="text-[11px] font-normal text-red-700">{validationErrors.biography}</span>
              )}
            </label>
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
            {imageFile && (
              <div className="flex items-center gap-2 text-[12px]">
                <span className="max-w-[220px] truncate">{imageFile.name}</span>
                <button
                  type="button"
                  onClick={removeSelectedImage}
                  aria-label="Remove selected image"
                  title="Remove image"
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-base leading-none text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                >
                  ×
                </button>
              </div>
            )}
          </div>
          <div className="mt-[14px] flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={formLoading}
              className="rounded-[5px] bg-[#096142] px-[17px] py-[8px] text-[12px] font-semibold text-white hover:bg-[#074e36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
            >
              {formLoading ? 'Saving...' : editingId === null ? 'Save' : 'Update'}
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
          {formError && (
            <div
              className="mb-0 mt-2 flex items-start justify-between gap-3 text-[11px] text-red-700"
              role="alert"
            >
              <span>{formError}</span>
              <button
                type="button"
                onClick={() => dispatch(clearError())}
                aria-label="Dismiss form error"
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-lg leading-none hover:bg-red-50"
              >
                ×
              </button>
            </div>
          )}
          {updateValidationError && (
            <div
              className="mb-0 mt-2 flex items-start justify-between gap-3 text-[11px] text-red-700"
              role="alert"
            >
              <span>{updateValidationError}</span>
              <button
                type="button"
                onClick={() => setUpdateValidationError('')}
                aria-label="Dismiss validation message"
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-lg leading-none hover:bg-red-50"
              >
                ×
              </button>
            </div>
          )}
          {formSuccess && (
            <div
              className="mb-0 mt-3 flex items-start justify-between gap-3 rounded-[6px] border border-green-200 bg-green-50 px-3 py-2 text-sm font-semibold text-green-800"
              role="status"
            >
              <span>{formSuccess}</span>
              <button
                type="button"
                onClick={() => dispatch(clearSuccess())}
                aria-label="Dismiss success message"
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-lg leading-none hover:bg-green-100"
              >
                ×
              </button>
            </div>
          )}
        </form>
      </section>

      <section className="rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        <div className="mb-[10px] flex items-center justify-between gap-3">
          {faculty.length > 0 && (
            <h2 className="m-0 text-[14px] font-semibold">All faculty</h2>
          )}
          {faculty.length > 0 && (
            <button
              type="button"
              onClick={() => dispatch(getFaculty())}
              disabled={fetchLoading}
              className="rounded-[5px] border border-[#096142] px-3 py-1.5 text-[11px] font-semibold text-[#096142] disabled:opacity-60"
            >
              {fetchLoading ? 'Loading...' : 'Refresh'}
            </button>
          )}
        </div>
        {fetchLoading && (
          <p className="mb-3 text-sm text-[#59635e]" role="status">Loading faculty...</p>
        )}
        {fetchError && (
          <div
            className="mb-3 flex items-start justify-between gap-3 text-sm text-red-700"
            role="alert"
          >
            <span>{fetchError}</span>
            <button
              type="button"
              onClick={() => dispatch(clearFetchError())}
              aria-label="Dismiss loading error"
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-lg leading-none hover:bg-red-50"
            >
              ×
            </button>
          </div>
        )}
        {deleteError && (
          <div
            className="mb-3 flex items-start justify-between gap-3 text-sm text-red-700"
            role="alert"
          >
            <span>{deleteError}</span>
            <button
              type="button"
              onClick={() => dispatch(clearDeleteError())}
              aria-label="Dismiss delete error"
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-lg leading-none hover:bg-red-50"
            >
              ×
            </button>
          </div>
        )}
        {deleteSuccess && (
          <div
            className="mb-3 flex items-start justify-between gap-3 rounded-[6px] border border-green-200 bg-green-50 px-3 py-2 text-sm font-semibold text-green-800"
            role="status"
          >
            <span>{deleteSuccess}</span>
            <button
              type="button"
              onClick={() => dispatch(clearDeleteSuccess())}
              aria-label="Dismiss delete success message"
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-lg leading-none hover:bg-green-100"
            >
              ×
            </button>
          </div>
        )}
        {!fetchLoading && !fetchError && faculty.length === 0 && (
          <EmptyState />
        )}
        {faculty.length > 0 && (
          <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-[11px]">
            <thead>
              <tr className="border-b border-[#eeece7]">
                <th className="w-[8%] px-2 py-[8px] font-semibold">Image</th>
                <th className="px-2 py-[8px] font-semibold">Name</th>
                <th className="px-2 py-[8px] font-semibold">Job title</th>
                <th className="px-2 py-[8px] font-semibold">Department</th>
                <th className="px-2 py-[8px] font-semibold">Education</th>
                <th className="px-2 py-[8px] font-semibold">Experience</th>
                <th className="px-2 py-[8px] font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {faculty.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedFaculty(item)}
                  className={`cursor-pointer border-b border-[#eeece7] ${
                    editingId === item.id
                      ? 'bg-[#d2e5d8] hover:bg-[#d2e5d8]'
                      : 'hover:bg-[#f7f5f0]'
                  }`}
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
                      {item.name}
                  </td>
                  <td className="px-2 py-[8px]">{item.jobTitle}</td>
                  <td className="px-2 py-[8px]">{item.department}</td>
                  <td className="px-2 py-[8px]">{item.education}</td>
                  <td className="px-2 py-[8px]">{item.experience} Years</td>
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
                        disabled={deleteLoadingId !== null}
                        className="rounded-[5px] bg-[#b02f2f] px-[10px] py-[6px] text-[11px] text-white hover:bg-[#922525]"
                      >
                        {deleteLoadingId === item.id ? 'Deleting...' : 'Delete'}
                      </button>
                      </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </section>
    </main>
  )
}

export default Faculty
