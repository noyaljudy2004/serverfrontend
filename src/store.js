import { configureStore } from '@reduxjs/toolkit'
import itemsReducer from './features/itemsSlice'

const store = configureStore({
  reducer: {
    items: itemsReducer
  }
})

// persist to localStorage on changes
store.subscribe(() => {
  const state = store.getState()
  try {
    localStorage.setItem('crud_items_v1', JSON.stringify(state.items.items))
  } catch (e) {
    console.error('Failed to save to localStorage', e)
  }
})

export default store
