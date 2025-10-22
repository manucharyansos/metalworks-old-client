// store/works.js
export const namespaced = true

export const state = () => ({
  items: [],
  pagination: null,
  loading: false,
  error: null,

  lastLoadedLocale: null,
})

export const getters = {
  works: (s) =>
    (s.items || []).map((w) => {
      const cover =
        w.image_url ||
        (Array.isArray(w.images) && w.images.length ? w.images[0].url : null) ||
        '/placeholder.svg'
      return {
        id: w.id,
        title: w.title,
        slug: w.slug,
        description: w.description,
        image: cover,
        tags: w.tags || [],
        created_at: w.created_at,
        images: w.images,
      }
    }),
  getWorksPagination: (s) => s.pagination,
  loading: (s) => s.loading,
  error: (s) => s.error,
}

export const mutations = {
  SET_LOADING(s, v) {
    s.loading = v
  },
  SET_ERROR(s, e) {
    s.error = e
  },
  SET_ITEMS(s, items) {
    s.items = Array.isArray(items) ? items : []
  },
  SET_PAGINATION(s, p) {
    s.pagination = p || null
  },
  SET_LAST_LOCALE(s, code) {
    s.lastLoadedLocale = code
  }, // ✅ ՆՈՐԸ

  UPSERT_WORK(s, item) {
    const i = s.items.findIndex((x) => x.id === item.id)
    if (i === -1) s.items.unshift(item)
    else s.items.splice(i, 1, item)
  },
  REMOVE_WORK(s, id) {
    s.items = s.items.filter((x) => x.id !== id)
  },
}

function unwrapItems(resBody) {
  if (!resBody || typeof resBody !== 'object') return []
  if (Array.isArray(resBody.data)) return resBody.data
  if (resBody.data && Array.isArray(resBody.data.data)) return resBody.data.data
  return []
}
function unwrapPagination(resBody) {
  if (!resBody || typeof resBody !== 'object') return null
  return resBody.pagination || (resBody.data && resBody.data.pagination) || null
}

export const actions = {
  async fetchWorks(
    { commit },
    { perPage = 10, simple = true, page = 1, search } = {}
  ) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    try {
      const params = simple
        ? { simple: true, search: search || undefined }
        : { per_page: perPage, page, search: search || undefined }

      const { data: res } = await this.$axios.get('/api/works', { params })
      const items = unwrapItems(res)
      const pagination = unwrapPagination(res)
      commit('SET_ITEMS', items)
      commit('SET_PAGINATION', pagination)
      return { data: res }
    } catch (e) {
      commit('SET_ERROR', 'Չհաջողվեց բեռնել աշխատանքները')
      commit('SET_ITEMS', [])
      commit('SET_PAGINATION', null)
      throw e
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async deleteWork({ commit }, id) {
    const { data } = await this.$axios.delete(`/api/works/${id}`)
    if (!data?.status) throw new Error(data?.message || 'Delete failed')
    commit('REMOVE_WORK', id)
    return true
  },
}
