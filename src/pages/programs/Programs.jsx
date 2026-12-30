import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import DetailsPage from '../../components/DetailsPage'
import EmptyState from '../../components/EmptyState'
import {
  addProgramLocally,
  clearFetchError,
  clearStatus,
  createProgram,
  deleteProgram,
  getPrograms,
  updateProgram,
  updateProgramLocally,
} from '../../features/program/programSlice'

const emptyForm = {
  name: '',
  abbreviation: '',
  duration: '',
  details: '',
}

const fieldLabels = {
  name: 'Name',
  abbreviation: 'Full abbreviation',
  duration: 'Duration',
  details: 'Description',
}

const truncateDescription = (description, wordLimit = 5) => {
  if (typeof description !== 'string') return ''

  const words = description.trim().split(/\s+/)
  return words.length > wordLimit
    ? `${words.slice(0, wordLimit).join(' ')}...`
    : description
}

function Programs() {
  const [form, setForm] = useState(emptyForm)
  const [originalForm, setOriginalForm] = useState(emptyForm)
  const [fieldErrors, setFieldErrors] = useState({})
  const [updateValidationError, setUpdateValidationError] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [selectedProgram, setSelectedProgram] = useState(null)
  const dispatch = useDispatch()
  const {
    items: programs,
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
  } = useSelector((state) => state.program)
  const formLoading = editingId === null ? loading : updateLoading
  const formError = error || updateError || deleteError
  const formSuccess = success || updateSuccess

  useEffect(() => {
    dispatch(getPrograms())
  }, [dispatch])

  const resetForm = () => {
    setForm(emptyForm)
    setOriginalForm(emptyForm)
    setFieldErrors({})
    setUpdateValidationError('')
    setEditingId(null)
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

      if (Object.keys(changedFields).length === 0) {
        setUpdateValidationError('Enter at least one non-empty field to update.')
        dispatch(clearStatus())
        return
      }

      setUpdateValidationError('')
      try {
        await dispatch(
          updateProgram({
            id: editingId,
            programData: changedFields,
          }),
        ).unwrap()
        dispatch(
          updateProgramLocally({
            id: editingId,
            changes: changedFields,
          }),
        )
        resetForm()
      } catch {
        // The rejected thunk updates program.updateError, which is displayed below.
      }
      return
    }

    const errors = Object.fromEntries(
      Object.entries(form)
        .filter(([, value]) => !value.trim())
        .map(([field]) => [field, `${fieldLabels[field]} is required.`]),
    )
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) {
      dispatch(clearStatus())
      return
    }

    try {
      const payload = await dispatch(createProgram(form)).unwrap()
      const createdProgram =
        payload?.data || payload?.program || (payload?.name ? payload : null)

      dispatch(
        addProgramLocally({
          ...form,
          ...(createdProgram || {}),
          id: createdProgram?._id || createdProgram?.id || Date.now(),
        }),
      )
      resetForm()
    } catch {
      // The rejected thunk updates program.error, which is displayed below.
    }
  }

  const handleFieldChange = (field, value) => {
    setForm((currentForm) => ({ ...currentForm, [field]: value }))
    setFieldErrors((currentErrors) => ({ ...currentErrors, [field]: '' }))
    setUpdateValidationError('')
    dispatch(clearStatus())
  }

  const handleEdit = (program) => {
    const programForm = {
      name: program.name || '',
      abbreviation: program.abbreviation || '',
      duration: program.duration || '',
      details: program.details || program.description || '',
    }

    setEditingId(program.id)
    setForm(emptyForm)
    setOriginalForm(programForm)
    setFieldErrors({})
    setUpdateValidationError('')
    dispatch(clearStatus())
  }

  const handleDelete = async (program) => {
    try {
      await dispatch(deleteProgram(program.id)).unwrap()

      if (editingId === program.id) {
        resetForm()
      }
    } catch {
      // The rejected thunk updates program.deleteError, which is displayed below.
    }
  }

  if (selectedProgram) {
    return (
      <DetailsPage
        title="Program"
        item={selectedProgram}
        primaryField="name"
        onBack={() => setSelectedProgram(null)}
      />
    )
  }

  return (
    <main className="min-h-screen flex-1 bg-[#f7f5f0] px-[25px] py-[24px] font-sans text-[#17231f] max-[640px]:px-4 max-[640px]:py-5">
      <h1 className="mb-[14px] mt-0 text-[28px] font-semibold leading-[1.2]">Programs</h1>

      <section className="mb-[14px] rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        <h2 className="mb-[14px] mt-0 text-[14px] font-semibold">
          {editingId === null ? 'Add new' : 'Update program'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-3 items-start gap-x-[15px] gap-y-[12px] max-[700px]:grid-cols-1">
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Name
              <input
                type="text"
                value={form.name}
                aria-invalid={Boolean(fieldErrors.name)}
                onChange={(event) => handleFieldChange('name', event.target.value)}
                className="h-[36px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              />
              {fieldErrors.name && (
                <span className="text-[11px] font-normal text-red-700">{fieldErrors.name}</span>
              )}
            </label>
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Full abbreviation
              <input
                type="text"
                value={form.abbreviation}
                aria-invalid={Boolean(fieldErrors.abbreviation)}
                onChange={(event) => handleFieldChange('abbreviation', event.target.value)}
                className="h-[36px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              />
              {fieldErrors.abbreviation && (
                <span className="text-[11px] font-normal text-red-700">{fieldErrors.abbreviation}</span>
              )}
            </label>
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Duration
              <input
                type="text"
                value={form.duration}
                aria-invalid={Boolean(fieldErrors.duration)}
                onChange={(event) => handleFieldChange('duration', event.target.value)}
                className="h-[36px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              />
              {fieldErrors.duration && (
                <span className="text-[11px] font-normal text-red-700">{fieldErrors.duration}</span>
              )}
            </label>
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Description
              <textarea
                rows={3}
                value={form.details}
                aria-invalid={Boolean(fieldErrors.details)}
                onChange={(event) => handleFieldChange('details', event.target.value)}
                className="min-h-[62px] w-full resize-y rounded-[6px] border border-[#dedbd4] bg-white px-2 py-[7px] text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              />
              {fieldErrors.details && (
                <span className="text-[11px] font-normal text-red-700">{fieldErrors.details}</span>
              )}
            </label>
          </div>
          <div className="mt-[14px] flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={formLoading}
              className="rounded-[5px] bg-[#096142] px-[17px] py-[8px] text-[12px] font-semibold text-white hover:bg-[#074e36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#096142]"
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
          {updateValidationError && (
            <p className="mt-3 text-sm text-red-700" role="alert">
              {updateValidationError}
            </p>
          )}
          {formError && (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-[6px] border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
              <span>{formError}</span>
              <button
                type="button"
                onClick={() => dispatch(clearStatus())}
                aria-label="Dismiss error"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-700"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                  <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          )}
          {formSuccess && (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-[6px] border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800" role="status">
              <span>{formSuccess}</span>
              <button
                type="button"
                onClick={() => dispatch(clearStatus())}
                aria-label="Dismiss success message"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded hover:bg-green-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-green-700"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                  <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          )}
          {deleteSuccess && (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-[6px] border border-blue-300 bg-blue-100 px-3 py-2 text-sm text-blue-900" role="status">
              <span>{deleteSuccess}</span>
              <button
                type="button"
                onClick={() => dispatch(clearStatus())}
                aria-label="Dismiss delete success message"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded hover:bg-blue-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                  <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          )}
        </form>
      </section>

      <section className="rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        {!fetchLoading && !fetchError && programs.length > 0 && (
          <h2 className="mb-[10px] mt-0 text-[14px] font-semibold">All programs</h2>
        )}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-[11px]">
            <thead>
              {!fetchLoading && !fetchError && programs.length > 0 && (
                <tr className="border-b border-[#eeece7]">
                <th className="w-[12%] px-2 py-[8px] font-semibold">Name</th>
                <th className="w-[26%] px-2 py-[8px] font-semibold">Full abbreviation</th>
                <th className="w-[16%] px-2 py-[8px] font-semibold">Duration</th>
                <th className="w-[20%] px-2 py-[8px] font-semibold">Description</th>
                <th className="px-2 py-[8px] font-semibold">Actions</th>
                </tr>
              )}
            </thead>
            <tbody>
              {fetchLoading ? (
                <tr>
                  <td className="px-2 py-4 text-center text-sm text-[#66716c]" colSpan={5}>
                    Loading programs...
                  </td>
                </tr>
              ) : fetchError ? (
                <tr>
                  <td className="px-2 py-4 text-center text-sm text-red-700" colSpan={5}>
                    <div className="flex items-center justify-center gap-3">
                      <span role="alert">{fetchError}</span>
                      <button
                        type="button"
                        onClick={() => dispatch(getPrograms())}
                        className="rounded border border-[#096142] px-2 py-1 text-[#096142] hover:bg-[#096142]/5"
                      >
                        Retry
                      </button>
                      <button
                        type="button"
                        onClick={() => dispatch(clearFetchError())}
                        aria-label="Dismiss loading error"
                        className="rounded px-2 py-1 text-red-700 hover:bg-red-50"
                      >
                        ×
                      </button>
                    </div>
                  </td>
                </tr>
              ) : programs.length === 0 ? (
                <tr>
                  <td className="p-0" colSpan={5}>
                    <EmptyState />
                  </td>
                </tr>
              ) : programs.map((program) => (
                <tr
                  key={program.id}
                  onClick={() => setSelectedProgram(program)}
                  className={`cursor-pointer border-b border-[#eeece7] ${
                    editingId === program.id
                      ? 'bg-[#d2e5d8] hover:bg-[#d2e5d8]'
                      : 'hover:bg-[#f7f5f0]'
                  }`}
                >
                  <td className="px-2 py-[9px]">{program.name}</td>
                  <td className="px-2 py-[9px]">{program.abbreviation}</td>
                  <td className="px-2 py-[9px]">{program.duration} Years</td>
                  <td className="px-2 py-[9px]">
                    {truncateDescription(program.details || program.description || '')}
                  </td>
                  <td
                    className="px-2 py-[9px]"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(program)}
                        className="cursor-pointer rounded-[5px] border border-[#096142] px-[10px] py-[6px] text-[11px] text-[#096142] hover:bg-[#096142]/5"
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(program)}
                        disabled={deleteLoadingId !== null}
                        className="cursor-pointer rounded-[5px] bg-[#b02f2f] px-[10px] py-[6px] text-[11px] text-white hover:bg-[#922525] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {deleteLoadingId === program.id ? 'Deleting...' : 'Delete'}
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

export default Programs
