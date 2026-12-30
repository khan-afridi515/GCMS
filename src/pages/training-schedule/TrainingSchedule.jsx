import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import DetailsPage from '../../components/DetailsPage'
import EmptyState from '../../components/EmptyState'
import {
  addTrainingScheduleLocally,
  clearTrainingScheduleMessages,
  createTrainingSchedule,
  deleteTrainingSchedule,
  getTrainingSchedules,
  updateTrainingSchedule,
  updateTrainingScheduleLocally,
} from '../../features/trainingSchedule/trainingScheduleSlice'

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const emptyForm = {
  day: '',
  startTime: '',
  endTime: '',
  sport: '',
  venue: '',
}

const fields = [
  { name: 'sport', label: 'Sport' },
  { name: 'venue', label: 'Venue' },
]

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
    description: 'The server could not load training schedules. Please try again.',
    panel: 'border-amber-100 bg-amber-50 text-amber-700',
    button: 'bg-amber-200 text-amber-800 hover:bg-amber-300',
  },
  empty: {
    title: 'Data Not Found',
    description: 'No training schedules were found.',
    panel: 'border-sky-100 bg-sky-50 text-sky-700',
    button: 'bg-sky-200 text-sky-800 hover:bg-sky-300',
  },
}

function TrainingScheduleFetchStatus({ type, message, onRetry }) {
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

function TrainingSchedule() {
  const [form, setForm] = useState(emptyForm)
  const [originalForm, setOriginalForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [selectedSchedule, setSelectedSchedule] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [updateValidationError, setUpdateValidationError] = useState('')
  const dispatch = useDispatch()
  const {
    items: schedule,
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
  } = useSelector((state) => state.trainingSchedule)
  const formLoading = editingId === null ? loading : updateLoading
  const formError = editingId === null ? error : updateError
  const formSuccess = updateSuccess || success

  useEffect(() => {
    dispatch(getTrainingSchedules())
  }, [dispatch])

  const resetForm = () => {
    setForm(emptyForm)
    setOriginalForm(emptyForm)
    setEditingId(null)
    setFieldErrors({})
    setUpdateValidationError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (editingId !== null) {
      const changedFields = Object.fromEntries(
        Object.entries(form).filter(
          ([field, value]) =>
            value.trim() !== '' && value !== originalForm[field],
        ),
      )

      setUpdateValidationError('')
      if (Object.keys(changedFields).length === 0) {
        setUpdateValidationError('Change at least one non-empty field to update.')
        return
      }

      try {
        await dispatch(
          updateTrainingSchedule({
            id: editingId,
            scheduleData: changedFields,
          }),
        ).unwrap()
        dispatch(
          updateTrainingScheduleLocally({
            id: editingId,
            changes: changedFields,
          }),
        )
        resetForm()
      } catch {
        // The rejected thunk stores the error message in Redux for display.
      }
      return
    }

    const errors = {}
    if (!form.day) errors.day = 'Please select a day.'
    if (!form.startTime) errors.startTime = 'Start time is required.'
    if (!form.endTime) errors.endTime = 'End time is required.'
    if (!form.sport.trim()) errors.sport = 'Sport is required.'
    if (!form.venue.trim()) errors.venue = 'Venue is required.'
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) return

    const scheduleData = {
      ...form,
      sport: form.sport.trim(),
      venue: form.venue.trim(),
    }

    try {
      const response = await dispatch(
        createTrainingSchedule(scheduleData),
      ).unwrap()
      const createdSchedule =
        response?.data?.trainingSchedule ||
        response?.trainingSchedule ||
        response?.data ||
        response

      dispatch(
        addTrainingScheduleLocally({
          ...(createdSchedule && typeof createdSchedule === 'object'
            ? createdSchedule
            : {}),
          id:
            createdSchedule?._id ||
            createdSchedule?.id ||
            Date.now(),
          ...scheduleData,
        }),
      )
      resetForm()
    } catch {
      // The rejected thunk stores the error message in Redux for display.
    }
  }

  const handleFieldChange = (name, value) => {
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
    setFieldErrors((currentErrors) => ({ ...currentErrors, [name]: '' }))
    setUpdateValidationError('')
  }

  const handleEdit = (item) => {
    setEditingId(item.id)
    const scheduleForm = {
      day: item.day || '',
      startTime: item.startTime || '',
      endTime: item.endTime || '',
      sport: item.sport || '',
      venue: item.venue || '',
    }
    setForm(emptyForm)
    setOriginalForm(scheduleForm)
    setFieldErrors({})
    setUpdateValidationError('')
    dispatch(clearTrainingScheduleMessages())
  }

  const handleDelete = async (item) => {
    try {
      await dispatch(deleteTrainingSchedule(item.id)).unwrap()

      if (editingId === item.id) resetForm()
    } catch {
      // The rejected thunk stores the error message in Redux for display.
    }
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
      <h1 className="mb-[14px] mt-0 text-[28px] font-semibold leading-[1.2]">
        Training Schedule
      </h1>

      <section className="mb-[14px] rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        <h2 className="mb-[14px] mt-0 text-[14px] font-semibold">
          {editingId === null ? 'Add new' : 'Update schedule'}
        </h2>
        <form onSubmit={handleSubmit} noValidate>
          {formLoading && (
            <div
              className="mb-3 rounded-[6px] border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-800"
              role="status"
              aria-live="polite"
            >
              {editingId === null
                ? 'Creating training schedule...'
                : 'Updating training schedule...'}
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
                onClick={() => dispatch(clearTrainingScheduleMessages())}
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
                aria-label="Dismiss update validation message"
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
                onClick={() => dispatch(clearTrainingScheduleMessages())}
                aria-label="Dismiss success message"
                className="shrink-0 rounded px-1 text-lg leading-none text-green-700 hover:bg-green-100"
              >
                ×
              </button>
            </div>
          )}
          <div className="grid grid-cols-3 items-start gap-x-[15px] gap-y-[12px] max-[700px]:grid-cols-1">
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Day
              <select
                value={form.day}
                aria-invalid={Boolean(fieldErrors.day)}
                onChange={(event) => handleFieldChange('day', event.target.value)}
                className={`h-[38px] w-full rounded-[6px] border bg-white px-2 text-[12px] focus:outline-2 ${
                  fieldErrors.day
                    ? 'border-red-600 focus:border-red-600 focus:outline-red-600/20'
                    : 'border-[#dedbd4] focus:border-[#096142] focus:outline-[#096142]/20'
                }`}
              >
                <option value="">Select a day</option>
                {days.map((day) => (
                  <option key={day} value={day}>{day}</option>
                ))}
              </select>
              {fieldErrors.day && (
                <span className="text-[11px] font-normal text-red-700">{fieldErrors.day}</span>
              )}
            </label>
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Start time
              <input
                type="text"
                placeholder="e.g. 9:30 AM"
                value={form.startTime}
                aria-invalid={Boolean(fieldErrors.startTime)}
                onChange={(event) => handleFieldChange('startTime', event.target.value)}
                className={`h-[38px] w-full rounded-[6px] border bg-white px-2 text-[12px] focus:outline-2 ${
                  fieldErrors.startTime
                    ? 'border-red-600 focus:border-red-600 focus:outline-red-600/20'
                    : 'border-[#dedbd4] focus:border-[#096142] focus:outline-[#096142]/20'
                }`}
              />
              {fieldErrors.startTime && (
                <span className="text-[11px] font-normal text-red-700">{fieldErrors.startTime}</span>
              )}
            </label>
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              End time
              <input
                type="text"
                placeholder="e.g. 10:30 AM"
                value={form.endTime}
                aria-invalid={Boolean(fieldErrors.endTime)}
                onChange={(event) => handleFieldChange('endTime', event.target.value)}
                className={`h-[38px] w-full rounded-[6px] border bg-white px-2 text-[12px] focus:outline-2 ${
                  fieldErrors.endTime
                    ? 'border-red-600 focus:border-red-600 focus:outline-red-600/20'
                    : 'border-[#dedbd4] focus:border-[#096142] focus:outline-[#096142]/20'
                }`}
              />
              {fieldErrors.endTime && (
                <span className="text-[11px] font-normal text-red-700">{fieldErrors.endTime}</span>
              )}
            </label>
            {fields.map(({ name, label }) => (
              <label key={name} className="flex flex-col gap-[5px] text-[13px] font-medium">
                {label}
                <input
                  type="text"
                  value={form[name]}
                  aria-invalid={Boolean(fieldErrors[name])}
                  onChange={(event) => handleFieldChange(name, event.target.value)}
                  className={`h-[36px] w-full rounded-[6px] border bg-white px-2 text-[12px] focus:outline-2 ${
                    fieldErrors[name]
                      ? 'border-red-600 focus:border-red-600 focus:outline-red-600/20'
                      : 'border-[#dedbd4] focus:border-[#096142] focus:outline-[#096142]/20'
                  }`}
                />
                {fieldErrors[name] && (
                  <span className="text-[11px] font-normal text-red-700">{fieldErrors[name]}</span>
                )}
              </label>
            ))}
          </div>
          <div className="mt-[14px] flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={formLoading}
              className="rounded-[5px] bg-[#096142] px-[17px] py-[8px] text-[12px] font-semibold text-white hover:bg-[#074e36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142] disabled:cursor-not-allowed disabled:opacity-60"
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
                className="rounded-[5px] border border-[#dedbd4] px-[12px] py-[8px] text-[12px] font-medium text-[#17231f] hover:bg-[#f7f5f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        {!fetchLoading && !fetchError && schedule.length > 0 && (
          <h2 className="mb-[10px] mt-0 text-[14px] font-semibold">
            All training schedules
          </h2>
        )}
        {deleteError && (
          <div
            className="mb-3 flex items-center justify-between gap-3 rounded-[6px] border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
            role="alert"
          >
            <span>{deleteError}</span>
            <button
              type="button"
              onClick={() => dispatch(clearTrainingScheduleMessages())}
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
              onClick={() => dispatch(clearTrainingScheduleMessages())}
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
            Loading training schedules...
          </div>
        ) : fetchError ? (
          <TrainingScheduleFetchStatus
            type={fetchError.type}
            message={fetchError.message}
            onRetry={() => dispatch(getTrainingSchedules())}
          />
        ) : schedule.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="max-w-full overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#eeece7] text-[#4d5b55]">
                  <th scope="col" className="w-[10%] px-2 py-[8px] text-[14px] font-semibold">Day</th>
                  <th scope="col" className="w-[19%] px-2 py-[8px] text-[14px] font-semibold">Start time</th>
                  <th scope="col" className="w-[17%] px-2 py-[8px] text-[14px] font-semibold">End time</th>
                  <th scope="col" className="w-[13%] px-2 py-[8px] text-[14px] font-semibold">Sport</th>
                  <th scope="col" className="w-[13%] px-2 py-[8px] text-[14px] font-semibold">Venue</th>
                  <th scope="col" className="px-2 py-[8px] text-[14px] font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedSchedule(item)}
                    className={`cursor-pointer border-b border-[#eeece7] ${
                      editingId === item.id
                        ? 'bg-[#d2e5d8] hover:bg-[#d2e5d8]'
                        : 'hover:bg-[#f7f5f0]'
                    }`}
                  >
                    <td className="break-words px-2 py-[9px]">{item.day}</td>
                    <td className="break-words px-2 py-[9px]">{item.startTime}</td>
                    <td className="break-words px-2 py-[9px]">{item.endTime}</td>
                    <td className="break-words px-2 py-[9px]">{truncateText(item.sport)}</td>
                    <td className="break-words px-2 py-[9px]">{truncateText(item.venue)}</td>
                    <td
                      className="px-2 py-[9px]"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <div className="flex flex-wrap gap-1">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          disabled={deleteLoadingId !== null}
                          className="rounded-[5px] border border-[#096142] px-[10px] py-[6px] text-[13px] text-[#096142] hover:bg-[#096142]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
                        >
                          Update
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          disabled={deleteLoadingId !== null}
                          className="cursor-pointer rounded-[5px] bg-[#b02f2f] px-[10px] py-[6px] text-[13px] text-white hover:bg-[#922525] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#922525] disabled:cursor-not-allowed disabled:opacity-60"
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

export default TrainingSchedule
