import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import DetailsPage from '../../components/DetailsPage'
import EmptyState from '../../components/EmptyState'
import {
  addActivityLocally,
  clearActivityError,
  clearActivityDeleteError,
  clearActivityDeleteSuccess,
  clearActivityFetchError,
  clearActivitySuccess,
  createActivity,
  deleteActivity,
  getActivities,
  updateActivity,
  updateActivityLocally,
} from '../../features/activity/activitySlice'

const emptyForm = { name: '', details: '' }

const truncateDetails = (details, wordLimit = 5) => {
  if (typeof details !== 'string') return ''

  const words = details.trim().split(/\s+/)
  return words.length > wordLimit
    ? `${words.slice(0, wordLimit).join(' ')}...`
    : details
}

function SportsActivities() {
  const [form, setForm] = useState(emptyForm)
  const [originalForm, setOriginalForm] = useState(emptyForm)
  const [imageFile, setImageFile] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [selectedActivity, setSelectedActivity] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [updateValidationError, setUpdateValidationError] = useState('')
  const imageInputRef = useRef(null)
  const objectUrlsRef = useRef(new Set())
  const dispatch = useDispatch()
  const {
    items: fetchedActivities,
    fetchLoading,
    fetchError,
    loading,
    error,
    success,
    updateLoading,
    updateError,
    updateSuccess,
    deleteLoadingId,
    deleteError,
    deleteSuccess,
  } = useSelector((state) => state.activity)
  const activities = fetchedActivities
  const formLoading = loading || updateLoading
  const formError = updateError || error
  const formSuccess = updateSuccess || success
  const loadingMessage = updateLoading
    ? 'Updating activity...'
    : 'Creating activity...'
  const submitLabel = updateLoading
    ? 'Updating...'
    : loading
      ? 'Saving...'
      : editingId === null
        ? 'Save'
        : 'Update'

  useEffect(() => {
    dispatch(getActivities())
  }, [dispatch])

  useEffect(
    () => () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url))
    },
    [],
  )

  const resetForm = () => {
    setForm(emptyForm)
    setOriginalForm(emptyForm)
    setImageFile(null)
    setEditingId(null)
    setFieldErrors({})
    setUpdateValidationError('')
    if (imageInputRef.current) imageInputRef.current.value = ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (editingId !== null) {
      const changedFields = Object.fromEntries(
        Object.entries(form)
          .map(([field, value]) => [field, value.trim()])
          .filter(
            ([field, value]) =>
              value !== '' && value !== originalForm[field],
          ),
      )

      if (Object.keys(changedFields).length === 0 && !imageFile) {
        setUpdateValidationError('Enter at least one non-empty field to update.')
        return
      }

      setUpdateValidationError('')
      const activityData = new FormData()
      Object.entries(changedFields).forEach(([field, value]) =>
        activityData.append(field, value),
      )
      if (imageFile) activityData.append('image', imageFile)

      try {
        await dispatch(
          updateActivity({ id: editingId, activityData }),
        ).unwrap()

        const existing = activities.find((item) => item.id === editingId)
        const imageUrl = imageFile
          ? URL.createObjectURL(imageFile)
          : existing?.imageUrl || ''

        if (imageFile) {
          objectUrlsRef.current.add(imageUrl)
          if (existing?.imageUrl?.startsWith('blob:')) {
            URL.revokeObjectURL(existing.imageUrl)
            objectUrlsRef.current.delete(existing.imageUrl)
          }
        }

        dispatch(
          updateActivityLocally({
            id: editingId,
            changes: {
              ...changedFields,
              ...(imageFile ? { imageUrl } : {}),
            },
          }),
        )
        resetForm()
      } catch {
        // The rejected thunk updates activity.updateError, which is displayed below.
      }
      return
    }

    const errors = {}
    if (!form.name.trim()) errors.name = 'Name is required.'
    if (!form.details.trim()) errors.details = 'Details are required.'
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) {
      return
    }

    const activityData = new FormData()
    activityData.append('name', form.name.trim())
    activityData.append('details', form.details.trim())
    if (imageFile) activityData.append('image', imageFile)

    try {
      const response = await dispatch(createActivity(activityData)).unwrap()
      const createdActivity =
        response?.data?.activity ||
        response?.activity ||
        response?.data ||
        response
      const returnedImage =
        createdActivity?.imageUrl || createdActivity?.image || ''
      const imageUrl = imageFile
        ? URL.createObjectURL(imageFile)
        : typeof returnedImage === 'string'
          ? returnedImage
          : ''

      if (imageUrl.startsWith('blob:')) objectUrlsRef.current.add(imageUrl)
      dispatch(
        addActivityLocally({
          ...(createdActivity && typeof createdActivity === 'object'
            ? createdActivity
            : {}),
          id: createdActivity?._id || createdActivity?.id || Date.now(),
          name: createdActivity?.name || form.name.trim(),
          details: createdActivity?.details || form.details.trim(),
          imageUrl,
        }),
      )
      resetForm()
    } catch {
      // The rejected thunk updates activity.error, which is displayed below.
    }
  }

  const handleEdit = (activity) => {
    setEditingId(activity.id)
    const activityForm = {
      name: activity.name || '',
      details: activity.details || activity.description || '',
    }
    setForm(emptyForm)
    setOriginalForm(activityForm)
    setImageFile(null)
    setFieldErrors({})
    setUpdateValidationError('')
    if (imageInputRef.current) imageInputRef.current.value = ''
  }

  const handleDelete = async (activity) => {
    try {
      await dispatch(deleteActivity(activity.id)).unwrap()

      if (activity.imageUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(activity.imageUrl)
        objectUrlsRef.current.delete(activity.imageUrl)
      }

      if (editingId === activity.id) resetForm()
    } catch {
      // The rejected thunk updates activity.deleteError, which is displayed below.
    }
  }

  const renderActions = (activity) => (
    <div className="flex flex-wrap gap-1">
      <button
        type="button"
        disabled={deleteLoadingId !== null}
        onClick={() => handleEdit(activity)}
        className="rounded-[5px] border border-[#096142] px-[10px] py-[6px] text-[11px] text-[#096142] hover:bg-[#096142]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
      >
        Update
      </button>
      <button
        type="button"
        disabled={deleteLoadingId !== null}
        onClick={() => handleDelete(activity)}
        className="rounded-[5px] bg-[#b02f2f] px-[10px] py-[6px] text-[11px] text-white hover:bg-[#922525] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#922525]"
      >
        {deleteLoadingId === activity.id ? 'Deleting...' : 'Delete'}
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
        <form onSubmit={handleSubmit} noValidate>
          {formLoading && (
            <div
              className="mb-3 rounded-[6px] border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-800"
              role="status"
              aria-live="polite"
            >
              {loadingMessage}
            </div>
          )}
          {formError && (
            <div
              className="mb-3 flex items-center justify-between gap-3 rounded-[6px] border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
              role="alert"
            >
              <span>{formError}</span>
              <button
                type="button"
                onClick={() => dispatch(clearActivityError())}
                aria-label="Dismiss error message"
                className="shrink-0 rounded px-1 text-lg leading-none text-red-700 hover:bg-red-100"
              >
                ×
              </button>
            </div>
          )}
          {formSuccess && (
            <div
              className="mb-3 flex items-center justify-between gap-3 rounded-[6px] border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800"
              role="status"
              aria-live="polite"
            >
              <span>{formSuccess}</span>
              <button
                type="button"
                onClick={() => dispatch(clearActivitySuccess())}
                aria-label="Dismiss success message"
                className="shrink-0 rounded px-1 text-lg leading-none text-green-700 hover:bg-green-100"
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
                aria-label="Dismiss update validation message"
                className="shrink-0 rounded px-1 text-lg leading-none text-red-700 hover:bg-red-100"
              >
                ×
              </button>
            </div>
          )}
          <div className="grid grid-cols-3 items-start gap-x-[15px] gap-y-[12px] max-[700px]:grid-cols-1">
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Name
              <input
                type="text"
                value={form.name}
                aria-invalid={Boolean(fieldErrors.name)}
                onChange={(event) => {
                  setForm((currentForm) => ({ ...currentForm, name: event.target.value }))
                  setFieldErrors((currentErrors) => ({ ...currentErrors, name: '' }))
                  setUpdateValidationError('')
                }}
                className={`h-[36px] w-full rounded-[6px] border bg-white px-2 text-[12px] focus:outline-2 ${
                  fieldErrors.name
                    ? 'border-red-600 focus:border-red-600 focus:outline-red-600/20'
                    : 'border-[#dedbd4] focus:border-[#096142] focus:outline-[#096142]/20'
                }`}
              />
              {fieldErrors.name && (
                <span className="text-[11px] font-normal text-red-700">{fieldErrors.name}</span>
              )}
            </label>
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Details
              <textarea
                rows={3}
                value={form.details}
                aria-invalid={Boolean(fieldErrors.details)}
                onChange={(event) => {
                  setForm((currentForm) => ({
                    ...currentForm,
                    details: event.target.value,
                  }))
                  setFieldErrors((currentErrors) => ({ ...currentErrors, details: '' }))
                  setUpdateValidationError('')
                }}
                className={`min-h-[62px] w-full resize-y rounded-[6px] border bg-white px-2 py-[7px] text-[12px] focus:outline-2 ${
                  fieldErrors.details
                    ? 'border-red-600 focus:border-red-600 focus:outline-red-600/20'
                    : 'border-[#dedbd4] focus:border-[#096142] focus:outline-[#096142]/20'
                }`}
              />
              {fieldErrors.details && (
                <span className="text-[11px] font-normal text-red-700">{fieldErrors.details}</span>
              )}
            </label>

            <label className="flex min-w-0 flex-col gap-[5px] text-[13px] font-medium">
              Image
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={(event) => {
                  setImageFile(event.target.files?.[0] || null)
                  setUpdateValidationError('')
                }}
                className="h-[38px] w-full min-w-0 rounded-[6px] border border-[#dedbd4] bg-white px-2 py-[5px] text-[12px] file:mr-2 file:border file:border-[#dedbd4] file:bg-[#f7f5f0] file:text-[12px]"
              />
            </label>
          </div>
          <div className="mt-[14px] flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={formLoading}
              className="rounded-[5px] bg-[#096142] px-[17px] py-[8px] text-[12px] font-semibold text-white hover:bg-[#074e36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
            >
              {submitLabel}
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
        {activities.length > 0 && (
          <h2 className="mb-[10px] mt-0 text-[14px] font-semibold">
            All sports activities
          </h2>
        )}
        {deleteError && (
          <div
            className="mb-3 flex items-center justify-between gap-3 rounded-[6px] border border-violet-200 bg-violet-50 px-3 py-2 text-sm text-violet-900"
            role="alert"
          >
            <span>{deleteError}</span>
            <button
              type="button"
              onClick={() => dispatch(clearActivityDeleteError())}
              aria-label="Dismiss delete error"
              className="shrink-0 rounded px-1 text-lg leading-none text-violet-800 hover:bg-violet-100"
            >
              ×
            </button>
          </div>
        )}
        {deleteSuccess && (
          <div
            className="mb-3 flex items-center justify-between gap-3 rounded-[6px] border border-violet-200 bg-violet-50 px-3 py-2 text-sm text-violet-900"
            role="status"
            aria-live="polite"
          >
            <span>{deleteSuccess}</span>
            <button
              type="button"
              onClick={() => dispatch(clearActivityDeleteSuccess())}
              aria-label="Dismiss delete success"
              className="shrink-0 rounded px-1 text-lg leading-none text-violet-800 hover:bg-violet-100"
            >
              ×
            </button>
          </div>
        )}
        {fetchError && (
          <div
            className="mb-3 flex items-center justify-between gap-3 rounded-[6px] border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
            role="alert"
          >
            <span>{fetchError}</span>
            <button
              type="button"
              onClick={() => dispatch(clearActivityFetchError())}
              aria-label="Dismiss activity loading error"
              className="shrink-0 rounded px-1 text-lg leading-none text-red-700 hover:bg-red-100"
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
            Loading activities...
          </div>
        ) : !fetchError && activities.length === 0 ? (
          <EmptyState />
        ) : activities.length > 0 ? (
          <div className="max-w-full overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-[11px]">
            <thead>
              <tr className="border-b border-[#eeece7] text-[#4d5b55]">
                <th scope="col" className="w-[15%] px-2 py-[8px] font-semibold">Image</th>
                <th scope="col" className="w-[17%] px-2 py-[8px] font-semibold">Name</th>
                <th scope="col" className="w-[29%] px-2 py-[8px] font-semibold">Details</th>
                <th scope="col" className="px-2 py-[8px] font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {activities.map((activity) => (
                <tr
                  key={activity.id}
                  onClick={() => setSelectedActivity(activity)}
                  className={`cursor-pointer border-b border-[#eeece7] ${
                    editingId === activity.id
                      ? 'bg-[#d2e5d8] hover:bg-[#d2e5d8]'
                      : 'hover:bg-[#f7f5f0]'
                  }`}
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
                  <td className="break-words px-2 py-[8px]">
                    {truncateDetails(activity.details || activity.description)}
                  </td>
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
        ) : null}
      </section>
    </main>
  )
}

export default SportsActivities
