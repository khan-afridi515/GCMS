import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import DetailsPage from '../../components/DetailsPage'
import EmptyState from '../../components/EmptyState'
import {
  clearStatus,
  createShineStar,
  deleteShineStar,
  getShineStars,
  updateShineStar,
} from '../../features/shineStar/shineStarSlice'

function Shinestar() {
  const [localItems, setLocalItems] = useState(null)
  const [name, setName] = useState('')
  const [position, setPosition] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [selectedItem, setSelectedItem] = useState(null)
  const [validationErrors, setValidationErrors] = useState({})
  const imageInputRef = useRef(null)
  const dispatch = useDispatch()
  const {
    data,
    loading,
    error,
    success,
    fetchLoading,
    fetchError,
    updateLoading,
    updateError,
    updateSuccess,
    deleteLoadingId,
    deleteError,
    deleteSuccess,
  } = useSelector((state) => state.shineStar)
  const items = localItems ?? data
  const formLoading = editingId === null ? loading : updateLoading
  const formError = editingId === null ? error : updateError
  const formSuccess = updateSuccess || success

  useEffect(() => {
    dispatch(getShineStars())
  }, [dispatch])

  const resetForm = () => {
    setName('')
    setPosition('')
    setImageFile(null)
    setEditingId(null)
    setValidationErrors({})
    imageInputRef.current.value = ''
  }

  const removeSelectedImage = () => {
    const existingItem = items.find((item) => item.id === editingId)
    setImageFile(null)
    imageInputRef.current.value = ''
    if (!existingItem?.imageUrl) {
      setValidationErrors((currentErrors) => ({
        ...currentErrors,
        image: 'Image is required.',
      }))
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const existingItem = items.find((item) => item.id === editingId)
    const nextValidationErrors = {}

    if (editingId !== null) {
      const changedFields = {}
      if (name.trim()) changedFields.name = name
      if (position.trim()) {
        changedFields.position = position
      }

      if (Object.keys(changedFields).length === 0 && !imageFile) {
        setValidationErrors({
          form: 'Change at least one field to update.',
        })
        return
      }

      const shineStarData = new FormData()
      Object.entries(changedFields).forEach(([field, value]) =>
        shineStarData.append(field, value),
      )
      if (imageFile) shineStarData.append('image', imageFile)

      try {
        await dispatch(
          updateShineStar({ id: editingId, shineStarData }),
        ).unwrap()

        const imageUrl = imageFile
          ? URL.createObjectURL(imageFile)
          : existingItem?.imageUrl || ''

        if (imageFile && existingItem?.imageUrl?.startsWith('blob:')) {
          URL.revokeObjectURL(existingItem.imageUrl)
        }

        setLocalItems((currentItems) =>
          (currentItems ?? data).map((item) =>
            item.id === editingId
              ? { ...item, ...changedFields, imageUrl }
              : item,
          ),
        )
        resetForm()
      } catch {
        // The rejected thunk updates shineStar.updateError.
      }
      return
    }

    if (!name.trim()) nextValidationErrors.name = 'Name is required.'
    if (!position.trim()) nextValidationErrors.position = 'Position is required.'
    if (!imageFile) nextValidationErrors.image = 'Image is required.'

    setValidationErrors(nextValidationErrors)
    if (Object.keys(nextValidationErrors).length > 0) return

    const shineStarData = new FormData()
    shineStarData.append('name', name)
    shineStarData.append('position', position)
    shineStarData.append('image', imageFile)

    try {
      await dispatch(createShineStar(shineStarData)).unwrap()
      const imageUrl = imageFile ? URL.createObjectURL(imageFile) : ''
      setLocalItems((currentItems) => [
        ...(currentItems ?? data),
        { id: Date.now(), imageUrl, name, position },
      ])
      resetForm()
    } catch {
      // The rejected thunk updates shineStar.error, which is displayed below.
    }
  }

  const handleEdit = (item) => {
    setEditingId(item.id)
    setName('')
    setPosition('')
    setImageFile(null)
    setValidationErrors({})
    imageInputRef.current.value = ''
  }

  const handleDelete = async (item) => {
    try {
      await dispatch(deleteShineStar(item.id)).unwrap()

      if (item.imageUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(item.imageUrl)
      }

      setLocalItems((currentItems) =>
        (currentItems ?? data).filter(
          (currentItem) => currentItem.id !== item.id,
        ),
      )

      if (editingId === item.id) {
        resetForm()
      }
    } catch {
      // The rejected thunk updates shineStar.deleteError.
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
      <h1 className="mb-[12px] mt-0 text-[28px] font-semibold leading-[1.2]">Shining Star Student</h1>

      <section className="mb-3 rounded-[9px] border border-[#eeece7] bg-white p-4">
        <div className="mb-[12px]">
          <h2 className="m-0 text-[16px] font-semibold">
            {editingId === null ? 'Add new' : 'Update shine star'}
          </h2>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-3 gap-3 max-[700px]:grid-cols-1">
           
            <label className="flex flex-col gap-[5px] text-[15px]">
              Name
              <input
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  setValidationErrors((currentErrors) => ({
                    ...currentErrors,
                    name: undefined,
                    form: undefined,
                  }))
                }}
                aria-invalid={Boolean(validationErrors.name)}
                className={`h-[38px] w-full rounded-[6px] border bg-white px-2 text-[14px] focus:outline-2 ${
                  validationErrors.name
                    ? 'border-red-600 focus:border-red-600 focus:outline-red-600/20'
                    : 'border-[#dedbd4] focus:border-[#096142] focus:outline-[#096142]/20'
                }`}
              />
              {validationErrors.name && (
                <span className="text-[13px] text-red-700">
                  {validationErrors.name}
                </span>
              )}
            </label>
            <label className="flex flex-col gap-[5px] text-[15px]">
              Position
              <input
                type="text"
                value={position}
                onChange={(event) => {
                  setPosition(event.target.value)
                  setValidationErrors((currentErrors) => ({
                    ...currentErrors,
                    position: undefined,
                    form: undefined,
                  }))
                }}
                aria-invalid={Boolean(validationErrors.position)}
                className={`h-[38px] w-full rounded-[6px] border bg-white px-2 text-[14px] focus:outline-2 ${
                  validationErrors.position
                    ? 'border-red-600 focus:border-red-600 focus:outline-red-600/20'
                    : 'border-[#dedbd4] focus:border-[#096142] focus:outline-[#096142]/20'
                }`}
              />
              {validationErrors.position && (
                <span className="text-[13px] text-red-700">
                  {validationErrors.position}
                </span>
              )}
            </label>

            <div className="flex flex-col gap-[5px] text-[15px]">
              <label htmlFor="shine-star-image">Image</label>
              <div
                className={`flex h-[38px] items-center gap-2 rounded-[6px] border bg-white px-2 ${
                  validationErrors.image
                    ? 'border-red-600'
                    : 'border-[#dedbd4]'
                }`}
              >
                <input
                  id="shine-star-image"
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(event) => {
                    setImageFile(event.target.files[0] || null)
                    setValidationErrors((currentErrors) => ({
                      ...currentErrors,
                      image: undefined,
                      form: undefined,
                    }))
                  }}
                  aria-invalid={Boolean(validationErrors.image)}
                  className="sr-only"
                />
                <label
                  htmlFor="shine-star-image"
                  className="min-w-0 flex-1 cursor-pointer truncate text-[13px] text-[#59635e]"
                >
                  {imageFile?.name || 'Choose image'}
                </label>
                {imageFile && (
                  <button
                    type="button"
                    onClick={removeSelectedImage}
                    aria-label="Remove selected image"
                    title="Remove selected image"
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-base leading-none text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                  >
                    ×
                  </button>
                )}
              </div>
              {validationErrors.image && (
                <span className="text-[13px] text-red-700">
                  {validationErrors.image}
                </span>
              )}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={formLoading}
              className="rounded-[5px] bg-[#096142] px-[15px] py-[8px] text-[15px] font-semibold text-white hover:bg-[#074e36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
            >
              {formLoading
                ? editingId === null
                  ? 'Saving...'
                  : 'Updating...'
                : editingId === null
                  ? 'Save'
                  : 'Update'}
            </button>
            {editingId !== null && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-[5px] border border-[#dedbd4] px-[12px] py-[8px] text-[13px] font-medium text-[#17231f] hover:bg-[#f7f5f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
              >
                Cancel
              </button>
            )}
          </div>
          {validationErrors.form && (
            <p className="mb-0 mt-2 text-[13px] text-red-700" role="alert">
              {validationErrors.form}
            </p>
          )}
          {formError && (
            <div
              className="mt-3 flex items-start justify-between gap-3 rounded-[6px] border border-red-200 bg-red-50 px-3 py-2 text-base text-red-800"
              role="alert"
            >
              <span>{formError}</span>
              <button
                type="button"
                onClick={() => dispatch(clearStatus())}
                aria-label="Dismiss error"
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-lg leading-none hover:bg-red-100"
              >
                ×
              </button>
            </div>
          )}
          {formSuccess && (
            <div
              className="mt-3 flex items-start justify-between gap-3 rounded-[6px] border border-green-200 bg-green-50 px-3 py-2 text-base font-semibold text-green-800"
              role="status"
            >
              <span>{formSuccess}</span>
              <button
                type="button"
                onClick={() => dispatch(clearStatus())}
                aria-label="Dismiss success"
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-lg leading-none hover:bg-green-100"
              >
                ×
              </button>
            </div>
          )}
        </form>
      </section>

      <section className="rounded-[9px] border border-[#eeece7] bg-white p-4">
        {items.length > 0 && (
          <h2 className="mb-[8px] mt-0 text-[16px] font-semibold">All shinestar</h2>
        )}
        {fetchLoading && (
          <p className="mb-3 text-base text-[#59635e]" role="status">
            Loading shine stars...
          </p>
        )}
        {fetchError && (
          <p className="mb-3 text-base text-red-700" role="alert">
            {fetchError}
          </p>
        )}
        {deleteError && (
          <div
            className="mb-3 flex items-start justify-between gap-3 rounded-[6px] border border-red-200 bg-red-50 px-3 py-2 text-base text-red-800"
            role="alert"
          >
            <span>{deleteError}</span>
            <button
              type="button"
              onClick={() => dispatch(clearStatus())}
              aria-label="Dismiss delete error"
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-lg leading-none hover:bg-red-100"
            >
              ×
            </button>
          </div>
        )}
        {deleteSuccess && (
          <div
            className="mb-3 flex items-start justify-between gap-3 rounded-[6px] border border-green-200 bg-green-50 px-3 py-2 text-base font-semibold text-green-800"
            role="status"
          >
            <span>{deleteSuccess}</span>
            <button
              type="button"
              onClick={() => dispatch(clearStatus())}
              aria-label="Dismiss delete success"
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-lg leading-none hover:bg-green-100"
            >
              ×
            </button>
          </div>
        )}
        {!fetchLoading && !fetchError && items.length === 0 && (
          <EmptyState />
        )}
        {items.length > 0 && (
          <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-[#eeece7] text-[#202020]">
                <th className="w-[16%] px-2 py-[7px] font-medium text-base">Image</th>
                <th className="w-[18%] px-2 py-[7px] font-medium text-base">Name</th>
                <th className="w-[24%] px-2 py-[7px] font-medium text-base">Position</th>
                <th className="px-2 py-[7px] font-medium text-base">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className={`cursor-pointer border-b border-[#eeece7] ${
                    editingId === item.id
                      ? 'bg-[#d2e5d8] hover:bg-[#d2e5d8]'
                      : 'hover:bg-[#f7f5f0]'
                  }`}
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
                        className="cursor-pointer rounded-[5px] border border-[#096142] px-[10px] py-[5px] text-[12px] text-[#096142] hover:bg-[#096142]/5"
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        disabled={deleteLoadingId !== null}
                        className="cursor-pointer rounded-[5px] bg-[#b02f2f] px-[10px] py-[5px] text-[12px] text-white hover:bg-[#922525]"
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

export default Shinestar
