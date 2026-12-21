import {
  deleteRequest,
  getRequest,
  patchRequest,
  postRequest,
} from '../api/apiRequest'

const GALLERY_ENDPOINT = '/gallery'

export const getGallery = () => getRequest(GALLERY_ENDPOINT)

export const createGalleryItem = (galleryData) =>
  postRequest(GALLERY_ENDPOINT, galleryData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

export const updateGalleryItem = (id, galleryData) =>
  patchRequest(
    `${GALLERY_ENDPOINT}/${encodeURIComponent(id)}`,
    galleryData,
    typeof FormData !== 'undefined' && galleryData instanceof FormData
      ? {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      : undefined,
  )

export const deleteGalleryItem = (id) =>
  deleteRequest(`${GALLERY_ENDPOINT}/${encodeURIComponent(id)}`)
