import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import DetailsPage from '../../components/DetailsPage'
import EmptyState from '../../components/EmptyState'
import {
  addDepartmentLocally,
  clearStatus,
  createDepartment,
  deleteDepartment,
  getDepartments,
  updateDepartment,
  updateDepartmentLocally,
} from '../../features/department/departmentSlice'

const emptyForm = {
  name: '',
  head: '',
  details: '',
}

const truncateDetails = (details, wordLimit = 5) => {
  const words = details.trim().split(/\s+/)
  return words.length > wordLimit
    ? `${words.slice(0, wordLimit).join(' ')}...`
    : details
}

function Departments() {
  const [form, setForm] = useState(emptyForm)
  const [originalForm, setOriginalForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [selectedDepartment, setSelectedDepartment] = useState(null)
  const [updateValidationError, setUpdateValidationError] = useState('')
  const dispatch = useDispatch()
  const {
    items: departments,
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
  } = useSelector((state) => state.department)
  const formLoading = editingId === null ? loading : updateLoading
  const formError = editingId === null ? error : updateError
  const formSuccess = updateSuccess || success

  useEffect(() => {
    dispatch(getDepartments())
  }, [dispatch])

  const resetForm = () => {
    setForm(emptyForm)
    setOriginalForm(emptyForm)
    setEditingId(null)
    setUpdateValidationError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (editingId !== null) {
      setUpdateValidationError('')
      const changedFields = Object.fromEntries(
        Object.entries(form).filter(
          ([name, value]) =>
            value.trim() !== '' && value !== originalForm[name],
        ),
      )

      if (Object.keys(changedFields).length === 0) {
        setUpdateValidationError('Change at least one field to update.')
        return
      }

      try {
        await dispatch(
          updateDepartment({
            id: editingId,
            departmentData: changedFields,
          }),
        ).unwrap()
        dispatch(
          updateDepartmentLocally({
            id: editingId,
            changes: changedFields,
          }),
        )
        resetForm()
      } catch {
        // The rejected thunk updates department.updateError, which is displayed below.
      }
      return
    }

    try {
      const payload = await dispatch(createDepartment(form)).unwrap()
      const createdDepartment =
        payload?.data || payload?.department || (payload?.name ? payload : null)

      dispatch(
        addDepartmentLocally({
          ...form,
          ...(createdDepartment || {}),
          id: createdDepartment?._id || createdDepartment?.id || Date.now(),
        }),
      )
      resetForm()
    } catch {
      // The rejected thunk updates department.error, which is displayed below.
    }
  }

  const handleEdit = (department) => {
    const departmentForm = {
      name: department.name,
      head: department.head,
      details: department.details,
    }

    setEditingId(department.id)
    setForm(emptyForm)
    setOriginalForm(departmentForm)
    setUpdateValidationError('')
  }

  const handleDelete = async (department) => {
    try {
      await dispatch(deleteDepartment(department.id)).unwrap()

      if (editingId === department.id) {
        resetForm()
      }
    } catch {
      // The rejected thunk updates department.deleteError, which is displayed below.
    }
  }

  if (selectedDepartment) {
    return (
      <DetailsPage
        title="Department"
        item={selectedDepartment}
        primaryField="name"
        onBack={() => setSelectedDepartment(null)}
      />
    )
  }

  return (
    <main className="min-h-screen flex-1 bg-[#f7f5f0] px-[25px] py-[24px] font-sans text-[#17231f] max-[640px]:px-4 max-[640px]:py-5">
      <h1 className="mb-[14px] mt-0 text-[24px] font-semibold leading-[1.2]">Departments</h1>

      <section className="mb-[14px] rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        <h2 className="mb-[14px] mt-0 text-[14px] font-semibold">
          {editingId === null ? 'Add new' : 'Update department'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-3 items-start gap-x-[15px] gap-y-[12px] max-[700px]:grid-cols-1">
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Department Name
              <input
                type="text"
                value={form.name}
                onChange={(event) =>
                  setForm((currentForm) => ({ ...currentForm, name: event.target.value }))
                }
                className="h-[36px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              />
            </label>
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Head of Department
              <input
                type="text"
                value={form.head}
                onChange={(event) =>
                  setForm((currentForm) => ({ ...currentForm, head: event.target.value }))
                }
                className="h-[36px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-2 text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              />
            </label>
            <label className="flex flex-col gap-[5px] text-[13px] font-medium">
              Details
              <textarea
                rows={3}
                value={form.details}
                onChange={(event) =>
                  setForm((currentForm) => ({
                    ...currentForm,
                    details: event.target.value,
                  }))
                }
                className="min-h-[62px] w-full resize-y rounded-[6px] border border-[#dedbd4] bg-white px-2 py-[7px] text-[12px] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
              />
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
          {formError && (
            <div
              className="mt-3 flex items-start justify-between gap-3 rounded-[6px] border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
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
          {updateValidationError && (
            <p className="mb-0 mt-2 text-[11px] text-red-700" role="alert">
              {updateValidationError}
            </p>
          )}
          {formSuccess && (
            <div
              className="mt-3 flex items-start justify-between gap-3 rounded-[6px] border border-green-200 bg-green-50 px-3 py-2 text-sm font-semibold text-green-800"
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

      <section className="rounded-[9px] border border-[#eeece7] bg-white p-[18px]">
        <div className="mb-[10px] flex items-center justify-between gap-3">
          {departments.length > 0 && (
            <h2 className="m-0 text-[16px] font-semibold">All departments</h2>
          )}
          {departments.length > 0 && (
            <button
              type="button"
              onClick={() => dispatch(getDepartments())}
              disabled={fetchLoading}
              className="rounded-[5px] border border-[#096142] px-3 py-1.5 text-[11px] font-semibold text-[#096142] disabled:opacity-60"
            >
              {fetchLoading ? 'Loading...' : 'Refresh'}
            </button>
          )}
        </div>
        {fetchLoading && (
          <p className="mb-3 text-sm text-[#59635e]" role="status">
            Loading departments...
          </p>
        )}
        {fetchError && (
          <div
            className="mb-3 flex items-start justify-between gap-3 rounded-[6px] border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
            role="alert"
          >
            <span>{fetchError}</span>
            <button
              type="button"
              onClick={() => dispatch(clearStatus())}
              aria-label="Dismiss fetch error"
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-lg leading-none hover:bg-red-100"
            >
              ×
            </button>
          </div>
        )}
        {deleteError && (
          <div
            className="mb-3 flex items-start justify-between gap-3 rounded-[6px] border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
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
            className="mb-3 flex items-start justify-between gap-3 rounded-[6px] border border-green-200 bg-green-50 px-3 py-2 text-sm font-semibold text-green-800"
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
        {!fetchLoading && !fetchError && departments.length === 0 && (
          <EmptyState />
        )}
        {departments.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#eeece7]">
                <th className="w-[16%] px-2 py-[8px] text-[14px] font-semibold">Name</th>
                <th className="w-[16%] px-2 py-[8px] text-[14px] font-semibold">Head</th>
                <th className="w-[28%] px-2 py-[8px] text-[14px] font-semibold">Details</th>
                <th className="px-2 py-[8px] text-[14px] font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {departments.map((department) => (
                <tr
                  key={department.id}
                  onClick={() => setSelectedDepartment(department)}
                  className={`cursor-pointer border-b border-[#eeece7] ${
                    editingId === department.id
                      ? 'bg-[#d2e5d8] hover:bg-[#d2e5d8]'
                      : 'hover:bg-[#f7f5f0]'
                  }`}
                >
                  <td className="px-2 py-[9px]">{department.name}</td>
                  <td className="px-2 py-[9px]">{department.head}</td>
                  <td className="px-2 py-[9px]">
                    {truncateDetails(department.details || '')}
                  </td>
                  <td
                    className="px-2 py-[9px]"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(department)}
                        className="cursor-pointer rounded-[5px] border border-[#096142] px-[10px] py-[6px] text-[11px] text-[#096142] hover:bg-[#096142]/5"
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(department)}
                        disabled={deleteLoadingId !== null}
                        className="cursor-pointer rounded-[5px] bg-[#b02f2f] px-[10px] py-[6px] text-[11px] text-white hover:bg-[#922525] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {deleteLoadingId === department.id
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

export default Departments
