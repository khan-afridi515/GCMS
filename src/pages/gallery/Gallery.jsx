import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import DetailsPage from '../../components/DetailsPage'
import EmptyState from '../../components/EmptyState'
import {
  addGalleryItemLocally,
  clearGalleryDeleteError,
  clearGalleryDeleteSuccess,
  clearGalleryMessages,
  createGalleryItem,
  deleteGalleryItem,
  getGallery,
  updateGalleryItem,
  updateGalleryItemLocally,
} from '../../features/gallery/gallerySlice'

const emptyForm = { title: '', category: '', ocasion: '' }
const categories = ['academic', 'sports', 'campus']

const truncateText = (text, wordLimit = 5) => {
  if (typeof text !== 'string') return ''

  const words = text.trim().split(/\s+/)
  return words.length > wordLimit
    ? `${words.slice(0, wordLimit).join(' ')}...`
    : text
}

const fetchStatusStyles = {
  network: {
    title: 'Network Error',
    description: 'Check your internet connection and try again.',
    panel: 'border-rose-100 bg-rose-50 text-rose-600',
    button: 'bg-rose-200 text-rose-700 hover:bg-rose-300',
  },
  server: {
    title: 'Server Error',
    description: 'The server could not load gallery items. Please try again.',
    panel: 'border-amber-100 bg-amber-50 text-amber-700',
    button: 'bg-amber-200 text-amber-800 hover:bg-amber-300',
  },
  empty: {
    title: 'Data Not Found',
    description: 'No gallery items were found.',
    panel: 'border-sky-100 bg-sky-50 text-sky-700',
    button: 'bg-sky-200 text-sky-800 hover:bg-sky-300',
  },
}

function GalleryFetchStatus({ type, message, onRetry }) {
  const status = fetchStatusStyles[type] || fetchStatusStyles.server

  return (
    <div
      className={`flex min-h-[205px] flex-col items-center justify-center rounded-[8px] border px-4 py-6 text-center ${status.panel}`}
      role={type === 'empty' ? 'status' : 'alert'}
    >
      <h3 className="m-0 text-[20px] font-semibold">{status.title}</h3>
      <p className="mb-0 mt-1 text-[14px]">
        {type === 'server' && message ? message : status.description}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className={`mt-3 rounded-full px-4 py-1.5 text-[14px] font-semibold transition-colors ${status.button}`}
      >
        Try Again
      </button>
    </div>
  )
}

function Gallery() {
  const [form, setForm] = useState(emptyForm)
  const [imageFile, setImageFile] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [selectedGalleryItem, setSelectedGalleryItem] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [updateValidationError, setUpdateValidationError] = useState('')
  const dispatch = useDispatch()
  const {
    items: gallery,
    fetchLoading,
    fetchError,
    loading,
    error,
    success,
    deleteLoadingId,
    deleteError,
    deleteSuccess,
  } = useSelector((state) => state.gallery)
  const imageInputRef = useRef(null)
  const objectUrlsRef = useRef(new Set())

  useEffect(() => {
    dispatch(getGallery())
  }, [dispatch])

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
    setFieldErrors({})
    setUpdateValidationError('')
    if (imageInputRef.current) imageInputRef.current.value = ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (editingId !== null) {
      const existing = gallery.find((item) => item.id === editingId)
      const galleryData = {}
      const title = form.title.trim()
      const category = form.category.trim()
      const ocasion = form.ocasion.trim()

      if (title && title !== existing?.title) galleryData.title = title
      if (category && category !== existing?.category) {
        galleryData.category = category
      }
      if (ocasion && ocasion !== existing?.ocasion) {
        galleryData.ocasion = ocasion
      }

      if (imageFile) galleryData.image = imageFile

      if (Object.keys(galleryData).length === 0) {
        setUpdateValidationError('Change at least one non-empty field to update.')
        return
      }

      setUpdateValidationError('')
      const requestData = imageFile ? new FormData() : galleryData
      if (imageFile) {
        Object.entries(galleryData).forEach(([key, value]) => {
          requestData.append(key, value)
        })
      }

      try {
        await dispatch(
          updateGalleryItem({ id: editingId, galleryData: requestData }),
        ).unwrap()

        const changes = { ...galleryData }
        delete changes.image
        if (imageFile) {
          const imageUrl = URL.createObjectURL(imageFile)
          objectUrlsRef.current.add(imageUrl)
          if (existing?.imageUrl?.startsWith('blob:')) {
            URL.revokeObjectURL(existing.imageUrl)
            objectUrlsRef.current.delete(existing.imageUrl)
          }
          changes.imageUrl = imageUrl
        }

        dispatch(updateGalleryItemLocally({ id: editingId, changes }))
        resetForm()
      } catch {
        // The rejected thunk stores the error message in Redux for display.
      }
      return
    }

    const errors = {}
    if (!form.title.trim()) errors.title = 'Title is required.'
    if (!form.category.trim()) errors.category = 'Category is required.'
    if (!imageFile) errors.image = 'Image is required.'
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) return

    const galleryData = new FormData()
    galleryData.append('title', form.title.trim())
    galleryData.append('category', form.category.trim())
    galleryData.append('image', imageFile)
    galleryData.append('ocasion', form.ocasion.trim())

    try {
      const response = await dispatch(createGalleryItem(galleryData)).unwrap()
      const createdItem =
        response?.data?.gallery ||
        response?.gallery ||
        response?.data ||
        response
      const returnedImage = createdItem?.imageUrl || createdItem?.image
      const imageUrl =
        typeof returnedImage === 'string' && returnedImage
          ? returnedImage
          : URL.createObjectURL(imageFile)

      if (imageUrl.startsWith('blob:')) objectUrlsRef.current.add(imageUrl)
      dispatch(addGalleryItemLocally(
        {
          ...(createdItem && typeof createdItem === 'object' ? createdItem : {}),
          id: createdItem?._id || createdItem?.id || Date.now(),
          title: form.title.trim(),
          category: form.category.trim(),
          ocasion: form.ocasion.trim(),
          imageUrl,
        },
      ))
      resetForm()
    } catch {
      // The rejected thunk stores the error message in Redux for display.
    }
  }

  const handleEdit = (item) => {
    setEditingId(item.id)
    // setForm({ title: item.title, category: item.category })
    setForm(emptyForm)
    setImageFile(null)
    setFieldErrors({})
    setUpdateValidationError('')
    if (imageInputRef.current) imageInputRef.current.value = ''
  }

  const handleDelete = async (item) => {
    try {
      await dispatch(deleteGalleryItem(item.id)).unwrap()

      if (item.imageUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(item.imageUrl)
        objectUrlsRef.current.delete(item.imageUrl)
      }
      if (editingId === item.id) resetForm()
    } catch {
      // The rejected thunk stores the error message for display.
    }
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
      <h1 className="mb-[14px] mt-0 text-[28px] font-semibold leading-[1.2]">Gallery</h1>

      <section className="mb-[14px] rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        <h2 className="mb-[14px] mt-0 text-[14px] font-semibold">
          {editingId === null ? 'Add new' : 'Update gallery item'}
        </h2>
        <form onSubmit={handleSubmit} noValidate>
          {loading && (
            <div
              className="mb-3 rounded-[6px] border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-800"
              role="status"
              aria-live="polite"
            >
              {editingId === null
                ? 'Creating gallery item...'
                : 'Updating gallery item...'}
            </div>
          )}
          {error && (
            <div
              className="mb-3 flex items-center justify-between gap-3 rounded-[6px] border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
              role="alert"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => dispatch(clearGalleryMessages())}
                aria-label="Dismiss error message"
                className="shrink-0 rounded px-1 text-lg leading-none text-red-700 hover:bg-red-100"
              >
                ×
              </button>
            </div>
          )}
          {updateValidationError && (
            <div
              className="mb-3 flex items-center justify-between gap-3 rounded-[6px] border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
              role="alert"
            >
              <span>{updateValidationError}</span>
              <button
                type="button"
                onClick={() => setUpdateValidationError('')}
                aria-label="Dismiss error message"
                className="shrink-0 rounded px-1 text-lg leading-none text-red-700 hover:bg-red-100"
              >
                ×
              </button>
            </div>
          )}
          {success && (
            <div
              className="mb-3 flex items-center justify-between gap-3 rounded-[6px] border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800"
              role="status"
              aria-live="polite"
            >
              <span>{success}</span>
              <button
                type="button"
                onClick={() => dispatch(clearGalleryMessages())}
                aria-label="Dismiss success message"
                className="shrink-0 rounded px-1 text-lg leading-none text-green-700 hover:bg-green-100"
              >
                ×
              </button>
            </div>
          )}
          <div className="grid grid-cols-3 items-start gap-x-[15px] gap-y-[12px] max-[700px]:grid-cols-1">
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Title
              <input
                type="text"
                value={form.title}
                aria-invalid={Boolean(fieldErrors.title)}
                onChange={(event) => {
                  setForm((currentForm) => ({ ...currentForm, title: event.target.value }))
                  setFieldErrors((currentErrors) => ({ ...currentErrors, title: '' }))
                  setUpdateValidationError('')
                }}
                className={`h-[36px] w-full rounded-[6px] border bg-white px-2 text-[12px] focus:outline-2 ${
                  fieldErrors.title
                    ? 'border-red-600 focus:border-red-600 focus:outline-red-600/20'
                    : 'border-[#dedbd4] focus:border-[#096142] focus:outline-[#096142]/20'
                }`}
              />
              {fieldErrors.title && (
                <span className="text-[11px] font-normal text-red-700">{fieldErrors.title}</span>
              )}
            </label>
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Category
              <select
                value={form.category}
                aria-invalid={Boolean(fieldErrors.category)}
                onChange={(event) => {
                  setForm((currentForm) => ({ ...currentForm, category: event.target.value }))
                  setFieldErrors((currentErrors) => ({ ...currentErrors, category: '' }))
                  setUpdateValidationError('')
                }}
                className={`h-[36px] w-full rounded-[6px] border bg-white px-2 text-[12px] focus:outline-2 ${
                  fieldErrors.category
                    ? 'border-red-600 focus:border-red-600 focus:outline-red-600/20'
                    : 'border-[#dedbd4] focus:border-[#096142] focus:outline-[#096142]/20'
                }`}
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </option>
                ))}
              </select>
              {fieldErrors.category && (
                <span className="text-[11px] font-normal text-red-700">{fieldErrors.category}</span>
              )}
            </label>

            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Ocasion
              <input
                type="text"
                value={form.ocasion}
                onChange={(event) => {
                  setForm((currentForm) => ({ ...currentForm, ocasion: event.target.value }))
                  setUpdateValidationError('')
                }}
                className="h-[36px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              />
            </label>

            <label className="flex min-w-0 flex-col gap-[5px] text-[13px] font-medium">
              Image
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                aria-invalid={Boolean(fieldErrors.image)}
                onChange={(event) => {
                  setImageFile(event.target.files?.[0] || null)
                  setFieldErrors((currentErrors) => ({ ...currentErrors, image: '' }))
                  setUpdateValidationError('')
                }}
                className={`h-[38px] w-full min-w-0 rounded-[6px] border bg-white px-2 py-[5px] text-[12px] file:mr-2 file:border file:border-[#dedbd4] file:bg-[#f7f5f0] ${
                  fieldErrors.image ? 'border-red-600' : 'border-[#dedbd4]'
                }`}
              />
              {fieldErrors.image && (
                <span className="text-[11px] font-normal text-red-700">{fieldErrors.image}</span>
              )}
            </label>
            
          </div>
          <div className="mt-[14px] flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={loading}
              className="rounded-[5px] bg-[#096142] px-[17px] py-[8px] text-[12px] font-semibold text-white hover:bg-[#074e36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Saving...' : editingId === null ? 'Save' : 'Update'}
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
        {!fetchLoading && !fetchError && gallery.length > 0 && (
          <h2 className="mb-[10px] mt-0 text-[14px] font-semibold">All gallery</h2>
        )}
        {deleteError && (
          <div
            className="mb-3 flex items-center justify-between gap-3 rounded-[6px] border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
            role="alert"
          >
            <span>{deleteError}</span>
            <button
              type="button"
              onClick={() => dispatch(clearGalleryDeleteError())}
              aria-label="Dismiss delete error"
              className="shrink-0 rounded px-1 text-lg leading-none text-red-700 hover:bg-red-100"
            >
              ×
            </button>
          </div>
        )}
        {deleteSuccess && (
          <div
            className="mb-3 flex items-center justify-between gap-3 rounded-[6px] border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800"
            role="status"
            aria-live="polite"
          >
            <span>{deleteSuccess}</span>
            <button
              type="button"
              onClick={() => dispatch(clearGalleryDeleteSuccess())}
              aria-label="Dismiss delete success"
              className="shrink-0 rounded px-1 text-lg leading-none text-green-700 hover:bg-green-100"
            >
              ×
            </button>
          </div>
        )}
        {fetchLoading ? (
          <div
            className="flex min-h-[205px] items-center justify-center text-sm text-[#59645f]"
            role="status"
          >
            Loading gallery...
          </div>
        ) : fetchError ? (
          <GalleryFetchStatus
            type={fetchError.type}
            message={fetchError.message}
            onRetry={() => dispatch(getGallery())}
          />
        ) : gallery.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="max-w-full overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#eeece7] text-[#4d5b55]">
                  <th scope="col" className="w-[15%] px-2 py-[8px] text-[14px] font-semibold">Image</th>
                  <th scope="col" className="w-[17%] px-2 py-[8px] text-[14px] font-semibold">Title</th>
                  <th scope="col" className="w-[18%] px-2 py-[8px] text-[14px] font-semibold">Category</th>
                  <th scope="col" className="w-[30%] px-2 py-[8px] text-[14px] font-semibold">Ocasion</th>
                  <th scope="col" className="px-2 py-[8px] text-[14px] font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {gallery.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedGalleryItem(item)}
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
                    <td className="break-words px-2 py-[8px]">{truncateText(item.title)}</td>
                    <td className="break-words px-2 py-[8px]">{truncateText(item.category)}</td>
                    <td className="break-words px-2 py-[8px]">{truncateText(item.ocasion)}</td>
                    <td
                      className="px-2 py-[8px]"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <div className="flex flex-wrap gap-1">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="rounded-[5px] border border-[#096142] px-[10px] py-[6px] text-[13px] text-[#096142] hover:bg-[#096142]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
                        >
                          Update
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          disabled={deleteLoadingId !== null}
                          className="cursor-pointer rounded-[5px] bg-[#b02f2f] px-[10px] py-[6px] text-[13px] text-white hover:bg-[#922525] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#922525] disabled:opacity-60"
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

export default Gallery
