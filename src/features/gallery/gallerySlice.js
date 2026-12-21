import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  createGalleryItem as createGalleryItemRequest,
  deleteGalleryItem as deleteGalleryItemRequest,
  getGallery as getGalleryRequest,
  updateGalleryItem as updateGalleryItemRequest,
} from '../../services/galleryService'

const isEmptyGalleryMessage = (message) =>
  typeof message === 'string' &&
  /(?:no\s+(?:gallery|items|data)|(?:gallery|data)\s+(?:was\s+)?not found)/i.test(
    message,
  )

export const getGallery = createAsyncThunk(
  'gallery/getGallery',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getGalleryRequest()
      const payload = response.data
      const gallery = Array.isArray(payload)
        ? payload
        : payload?.gallery ||
          payload?.galleryItems ||
          payload?.data?.gallery ||
          payload?.data?.galleryItems ||
          payload?.data?.data ||
          payload?.data

      if (!Array.isArray(gallery)) {
        if (isEmptyGalleryMessage(payload?.message)) return []
        return rejectWithValue({
          type: 'server',
          message:
            (typeof payload?.message === 'string' && payload.message) ||
            'The gallery response was not a valid list.',
        })
      }

      return gallery
        .filter((item) => item && typeof item === 'object')
        .map((item, index) => ({
          ...item,
          id: item._id || item.id || `gallery-${index}`,
          title: item.title || '',
          category: item.category || '',
          imageUrl: item.imageUrl || item.image || '',
        }))
    } catch (error) {
      const message = error.response?.data?.message
      if (error.response?.status === 404 && isEmptyGalleryMessage(message)) {
        return []
      }

      return rejectWithValue({
        type: error.response ? 'server' : 'network',
        message:
          (typeof message === 'string' && message) ||
          error.message ||
          'Unable to load gallery. Please try again.',
      })
    }
  },
)

export const createGalleryItem = createAsyncThunk(
  'gallery/createGalleryItem',
  async (galleryData, { rejectWithValue }) => {
    try {
      const response = await createGalleryItemRequest(galleryData)
      return response.data
    } catch (error) {
      const message = error.response?.data?.message
      return rejectWithValue(
        (typeof message === 'string' && message) ||
          error.message ||
          'Unable to create gallery item. Please try again.',
      )
    }
  },
)

export const updateGalleryItem = createAsyncThunk(
  'gallery/updateGalleryItem',
  async ({ id, galleryData }, { rejectWithValue }) => {
    try {
      const response = await updateGalleryItemRequest(id, galleryData)
      return response.data
    } catch (error) {
      const message = error.response?.data?.message
      return rejectWithValue(
        (typeof message === 'string' && message) ||
          error.message ||
          'Unable to update gallery item. Please try again.',
      )
    }
  },
)

export const deleteGalleryItem = createAsyncThunk(
  'gallery/deleteGalleryItem',
  async (id, { rejectWithValue }) => {
    try {
      const response = await deleteGalleryItemRequest(id)
      return response.data
    } catch (error) {
      const message = error.response?.data?.message
      return rejectWithValue(
        (typeof message === 'string' && message) ||
          error.message ||
          'Unable to delete gallery item. Please try again.',
      )
    }
  },
)

const gallerySlice = createSlice({
  name: 'gallery',
  initialState: {
    items: [],
    fetchLoading: true,
    fetchError: null,
    loading: false,
    error: null,
    success: null,
    deleteLoadingId: null,
    deleteError: null,
    deleteSuccess: null,
  },
  reducers: {
    addGalleryItemLocally: (state, action) => {
      state.items.push(action.payload)
      state.fetchError = null
    },
    updateGalleryItemLocally: (state, action) => {
      const item = state.items.find((galleryItem) => galleryItem.id === action.payload.id)
      if (item) Object.assign(item, action.payload.changes)
    },
    clearGalleryMessages: (state) => {
      state.error = null
      state.success = null
    },
    clearGalleryDeleteError: (state) => {
      state.deleteError = null
    },
    clearGalleryDeleteSuccess: (state) => {
      state.deleteSuccess = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getGallery.pending, (state) => {
        state.fetchLoading = true
        state.fetchError = null
      })
      .addCase(getGallery.fulfilled, (state, action) => {
        state.fetchLoading = false
        state.items = action.payload
      })
      .addCase(getGallery.rejected, (state, action) => {
        state.fetchLoading = false
        state.fetchError =
          action.payload || {
            type: 'server',
            message:
              action.error.message || 'Unable to load gallery. Please try again.',
          }
      })
      .addCase(createGalleryItem.pending, (state) => {
        state.loading = true
        state.error = null
        state.success = null
      })
      .addCase(createGalleryItem.fulfilled, (state, action) => {
        state.loading = false
        const message =
          action.payload?.message || action.payload?.data?.message
        state.success =
          typeof message === 'string'
            ? message
            : 'Gallery item created successfully.'
      })
      .addCase(createGalleryItem.rejected, (state, action) => {
        state.loading = false
        state.error =
          action.payload ||
          action.error.message ||
          'Unable to create gallery item. Please try again.'
      })
      .addCase(updateGalleryItem.pending, (state) => {
        state.loading = true
        state.error = null
        state.success = null
      })
      .addCase(updateGalleryItem.fulfilled, (state, action) => {
        state.loading = false
        const message =
          action.payload?.message || action.payload?.data?.message
        state.success =
          typeof message === 'string'
            ? message
            : 'Gallery item updated successfully.'
      })
      .addCase(updateGalleryItem.rejected, (state, action) => {
        state.loading = false
        state.error =
          action.payload ||
          action.error.message ||
          'Unable to update gallery item. Please try again.'
      })
      .addCase(deleteGalleryItem.pending, (state, action) => {
        state.deleteLoadingId = action.meta.arg
        state.deleteError = null
        state.deleteSuccess = null
      })
      .addCase(deleteGalleryItem.fulfilled, (state, action) => {
        state.deleteLoadingId = null
        const message =
          action.payload?.message || action.payload?.data?.message
        state.deleteSuccess =
          (typeof message === 'string' && message) ||
          'Gallery item deleted successfully.'
        state.items = state.items.filter(
          (item) => item.id !== action.meta.arg,
        )
      })
      .addCase(deleteGalleryItem.rejected, (state, action) => {
        state.deleteLoadingId = null
        state.deleteError =
          action.payload ||
          action.error.message ||
          'Unable to delete gallery item. Please try again.'
      })
  },
})

export const {
  addGalleryItemLocally,
  clearGalleryDeleteError,
  clearGalleryDeleteSuccess,
  clearGalleryMessages,
  updateGalleryItemLocally,
} = gallerySlice.actions

export default gallerySlice.reducer
