import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import DetailsPage from '../../components/DetailsPage'
import EmptyState from '../../components/EmptyState'
import {
  addFacilityLocally,
  clearDeleteError,
  clearDeleteSuccess,
  clearFacilityMessages,
  createFacility,
  deleteFacility,
  getFacilities,
  updateFacility,
  updateFacilityLocally,
} from '../../features/facility/facilitySlice'

const emptyForm = { title: '', details: '', facilities: '' }

const parseFacilities = (value) =>
  value
    .split(/[,\n]+/)
    .map((facility) => facility.trim())
    .filter(Boolean)

const truncateDetails = (details, wordLimit = 5) => {
  if (typeof details !== 'string') return ''

  const words = details.trim().split(/\s+/)
  return words.length > wordLimit
    ? `${words.slice(0, wordLimit).join(' ')}...`
    : details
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
    description: 'The server could not load facilities. Please try again.',
    panel: 'border-amber-100 bg-amber-50 text-amber-700',
    button: 'bg-amber-200 text-amber-800 hover:bg-amber-300',
  },
  empty: {
    title: 'Data Not Found',
    description: 'No sports facilities were found.',
    panel: 'border-sky-100 bg-sky-50 text-sky-700',
    button: 'bg-sky-200 text-sky-800 hover:bg-sky-300',
  },
}

function FacilitiesFetchStatus({ type, message, onRetry }) {
  const status = fetchStatusStyles[type] || fetchStatusStyles.server

  return (
    <div
      className={`flex min-h-[205px] flex-col items-center justify-center rounded-[8px] border px-4 py-6 text-center ${status.panel}`}
      role={type === 'empty' ? 'status' : 'alert'}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="mb-3 h-11 w-11"
      >
        {type === 'network' ? (
          <path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M9 16a4 4 0 0 1 6 0M12 20h.01M3 3l18 18" />
        ) : type === 'empty' ? (
          <>
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 5 5M8 10.5h5" />
          </>
        ) : (
          <>
            <rect x="3" y="4" width="18" height="6" rx="2" />
            <rect x="3" y="14" width="18" height="6" rx="2" />
            <path d="M7 7h.01M7 17h.01M11 7h6M11 17h6" />
          </>
        )}
      </svg>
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

function Facilities() {
  const [form, setForm] = useState(emptyForm)
  const [originalForm, setOriginalForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [selectedFacility, setSelectedFacility] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [updateValidationError, setUpdateValidationError] = useState('')
  const dispatch = useDispatch()
  const {
    items: facilities,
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
  } = useSelector((state) => state.facility)
  const formLoading = editingId === null ? loading : updateLoading
  const formError = editingId === null ? error : updateError
  const formSuccess = updateSuccess || success

  useEffect(() => {
    dispatch(getFacilities())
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
      setUpdateValidationError('')
      const changedFields = {}
      const title = form.title.trim()
      const details = form.details.trim()
      const facilityList = parseFacilities(form.facilities)
      const originalFacilities = parseFacilities(originalForm.facilities)

      if (title && title !== originalForm.title) changedFields.title = title
      if (details && details !== originalForm.details) changedFields.details = details
      if (
        facilityList.length > 0 &&
        JSON.stringify(facilityList) !== JSON.stringify(originalFacilities)
      ) {
        changedFields.facilities = facilityList
      }

      if (Object.keys(changedFields).length === 0) {
        setUpdateValidationError('Change at least one non-empty field to update.')
        return
      }

      try {
        await dispatch(
          updateFacility({
            id: editingId,
            facilityData: changedFields,
          }),
        ).unwrap()
        dispatch(
          updateFacilityLocally({
            id: editingId,
            changes: changedFields,
          }),
        )
        resetForm()
      } catch {
        // The rejected thunk stores the error for the dismissible message below.
      }
      return
    }

    const errors = {}
    const facilityList = parseFacilities(form.facilities)
    if (!form.title.trim()) errors.title = 'Title is required.'
    if (!form.details.trim()) errors.details = 'Details are required.'
    if (facilityList.length === 0) errors.facilities = 'Facilities are required.'
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) return

    const facilityData = {
      title: form.title.trim(),
      details: form.details.trim(),
      facilities: facilityList,
    }

    try {
      const response = await dispatch(createFacility(facilityData)).unwrap()
      const createdFacility =
        response?.data?.facility ||
        response?.facility ||
        response?.data ||
        response

      dispatch(
        addFacilityLocally({
          ...(createdFacility && typeof createdFacility === 'object'
            ? createdFacility
            : {}),
          id:
            createdFacility?._id ||
            createdFacility?.id ||
            Date.now(),
          ...facilityData,
        }),
      )
      resetForm()
    } catch {
      // The rejected thunk stores the error for the dismissible message below.
    }
  }

  const handleEdit = (facility) => {
    const facilityForm = {
      title: facility.title || '',
      details: facility.details || '',
      facilities: Array.isArray(facility.facilities)
        ? facility.facilities.join(', ')
        : facility.facilities || '',
    }

    setEditingId(facility.id)
    setFieldErrors({})
    setForm(emptyForm)
    setOriginalForm(facilityForm)
    setUpdateValidationError('')
    dispatch(clearFacilityMessages())
  }

  const handleDelete = async (facility) => {
    try {
      await dispatch(deleteFacility(facility.id)).unwrap()

      if (editingId === facility.id) resetForm()
    } catch {
      // The rejected thunk stores the error for the dismissible message below.
    }
  }

  if (selectedFacility) {
    return (
      <DetailsPage
        title="Facility"
        item={selectedFacility}
        primaryField="title"
        listField="facilities"
        onBack={() => setSelectedFacility(null)}
      />
    )
  }

  return (
    <main className="min-h-screen flex-1 bg-[#f7f5f0] px-[25px] py-[24px] font-sans text-[#17231f] max-[640px]:px-4 max-[640px]:py-5">
      <h1 className="mb-[14px] mt-0 text-[28px] font-semibold leading-[1.2]">Sports Facilities</h1>

      <section className="mb-[14px] rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        <h2 className="mb-[14px] mt-0 text-[14px] font-semibold">
          {editingId === null ? 'Add new' : 'Update facility'}
        </h2>
        <form onSubmit={handleSubmit} noValidate>
          {formLoading && (
            <div
              className="mb-3 rounded-[6px] border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-800"
              role="status"
              aria-live="polite"
            >
              {editingId === null ? 'Creating facility...' : 'Updating facility...'}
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
                onClick={() => dispatch(clearFacilityMessages())}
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
                onClick={() => dispatch(clearFacilityMessages())}
                aria-label="Dismiss success message"
                className="shrink-0 rounded px-1 text-lg leading-none text-green-700 hover:bg-green-100"
              >
                ×
              </button>
            </div>
          )}
          {updateValidationError && (
            <div
              className="mb-3 rounded-[6px] border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800"
              role="alert"
            >
              {updateValidationError}
            </div>
          )}
          <div className="grid grid-cols-3 items-start gap-x-[15px] gap-y-[12px] max-[700px]:grid-cols-1">
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Title
              <input
                type="text"
                value={form.title}
                aria-invalid={Boolean(fieldErrors.title)}
                aria-describedby={fieldErrors.title ? 'facility-title-error' : undefined}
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
                <span id="facility-title-error" className="text-[11px] font-normal text-red-700">
                  {fieldErrors.title}
                </span>
              )}
            </label>
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Details
              <textarea
                rows={3}
                value={form.details}
                aria-invalid={Boolean(fieldErrors.details)}
                aria-describedby={fieldErrors.details ? 'facility-details-error' : undefined}
                onChange={(event) => {
                  setForm((currentForm) => ({
                    ...currentForm,
                    details: event.target.value,
                  }))
                  setFieldErrors((currentErrors) => ({
                    ...currentErrors,
                    details: '',
                  }))
                  setUpdateValidationError('')
                }}
                className={`min-h-[62px] w-full resize-y rounded-[6px] border bg-white px-2 py-[7px] text-[12px] focus:outline-2 ${
                  fieldErrors.details
                    ? 'border-red-600 focus:border-red-600 focus:outline-red-600/20'
                    : 'border-[#dedbd4] focus:border-[#096142] focus:outline-[#096142]/20'
                }`}
              />
              {fieldErrors.details && (
                <span id="facility-details-error" className="text-[11px] font-normal text-red-700">
                  {fieldErrors.details}
                </span>
              )}
            </label>
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Facilities
              <textarea
                rows={3}
                value={form.facilities}
                aria-invalid={Boolean(fieldErrors.facilities)}
                aria-describedby={fieldErrors.facilities ? 'facility-list-error' : undefined}
                onChange={(event) => {
                  setForm((currentForm) => ({
                    ...currentForm,
                    facilities: event.target.value,
                  }))
                  setFieldErrors((currentErrors) => ({
                    ...currentErrors,
                    facilities: '',
                  }))
                  setUpdateValidationError('')
                }}
                className={`min-h-[62px] w-full resize-y rounded-[6px] border bg-white px-2 py-[7px] text-[12px] focus:outline-2 ${
                  fieldErrors.facilities
                    ? 'border-red-600 focus:border-red-600 focus:outline-red-600/20'
                    : 'border-[#dedbd4] focus:border-[#096142] focus:outline-[#096142]/20'
                }`}
              />
              <span className="text-[11px] font-normal text-[#59645f]">
                Separate entries with commas or new lines.
              </span>
              {fieldErrors.facilities && (
                <span id="facility-list-error" className="text-[11px] font-normal text-red-700">
                  {fieldErrors.facilities}
                </span>
              )}
            </label>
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
                disabled={formLoading}
                className="rounded-[5px] border border-[#dedbd4] px-[12px] py-[8px] text-[12px] font-medium text-[#17231f] hover:bg-[#f7f5f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        {!fetchLoading && !fetchError && facilities.length > 0 && (
          <h2 className="mb-[10px] mt-0 text-[14px] font-semibold">
            All facilities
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
              onClick={() => dispatch(clearDeleteError())}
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
              onClick={() => dispatch(clearDeleteSuccess())}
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
            Loading facilities...
          </div>
        ) : fetchError ? (
          <FacilitiesFetchStatus
            type={fetchError.type}
            message={fetchError.message}
            onRetry={() => dispatch(getFacilities())}
          />
        ) : facilities.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="max-w-full overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#eeece7] text-[#4d5b55]">
                  <th scope="col" className="w-[16%] px-2 py-[8px] font-semibold">Title</th>
                  <th scope="col" className="w-[27%] px-2 py-[8px] font-semibold">Details</th>
                  <th scope="col" className="w-[22%] px-2 py-[8px] font-semibold">Facilities</th>
                  <th scope="col" className="px-2 py-[8px] font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {facilities.map((facility) => (
                  <tr
                    key={facility.id}
                    onClick={() => setSelectedFacility(facility)}
                    className={`cursor-pointer border-b border-[#eeece7] ${
                      editingId === facility.id
                        ? 'bg-[#d2e5d8] hover:bg-[#d2e5d8]'
                        : 'hover:bg-[#f7f5f0]'
                    }`}
                  >
                    <td className="break-words px-2 py-[9px]">{facility.title}</td>
                    <td className="break-words px-2 py-[9px]">
                      {truncateDetails(facility.details)}
                    </td>
                    <td className="break-words px-2 py-[9px]">
                      {truncateDetails(
                        Array.isArray(facility.facilities)
                          ? facility.facilities.join(', ')
                          : facility.facilities,
                      )}
                    </td>
                    <td
                      className="px-2 py-[9px]"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <div className="flex flex-wrap gap-1">
                        <button
                          type="button"
                          onClick={() => handleEdit(facility)}
                          disabled={deleteLoadingId !== null}
                          className="rounded-[5px] border border-[#096142] px-[10px] py-[6px] text-[13px] text-[#096142] hover:bg-[#096142]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Update
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(facility)}
                          disabled={deleteLoadingId !== null}
                          className="cursor-pointer rounded-[5px] bg-[#b02f2f] px-[10px] py-[6px] text-[13px] text-white hover:bg-[#922525] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#922525] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {deleteLoadingId === facility.id
                            ? 'Deleting...'
                            : 'Delete'}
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

export default Facilities
