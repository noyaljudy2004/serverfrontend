import { createSlice } from '@reduxjs/toolkit'
const BASE_URL = 'http://localhost:5000/items'



const loadInitial = () => {
  try {
    const raw = localStorage.getItem('crud_items_v1')
    if (!raw) return []
    return JSON.parse(raw)
  } catch (e) {
    console.error('Failed to load items', e)
    return []
  }
}

const itemsSlice = createSlice({
  name: 'items',
  initialState: {
    items: loadInitial(),
    status: 'idle', // 'idle' | 'syncing' | 'synced'
    lastSyncedAt: null
  },
  reducers: {
    addItem(state, action) {
      state.items.unshift(action.payload) // newest first
    },
    updateItem(state, action) {
      const idx = state.items.findIndex(i => i.id === action.payload.id)
      if (idx !== -1) state.items[idx] = { ...state.items[idx], ...action.payload }
    },
    deleteItem(state, action) {
      state.items = state.items.filter(i => i.id !== action.payload)
    },
    setItems(state, action) {
      state.items = action.payload
    },
    setStatus(state, action) {
      state.status = action.payload
      if (action.payload === 'synced') state.lastSyncedAt = Date.now()
    }
  }
})

export const { addItem, updateItem, deleteItem, setItems, setStatus } = itemsSlice.actions
export default itemsSlice.reducer
