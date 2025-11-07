import React, { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import ItemForm from './components/ItemForm'
import ItemCard from './components/ItemCard'
import { addItem, updateItem, deleteItem, setStatus } from './features/itemsSlice'

// create worker (Vite)
const SyncWorker = new Worker(new URL('./workers/syncWorker.js', import.meta.url), { type: 'module' })

export default function App() {
  const dispatch = useDispatch()
  const items = useSelector(s => s.items.items)
  const status = useSelector(s => s.items.status)
  const workerRef = useRef(null)
  const [editItem, setEditItem] = useState(null)
  const [running, setRunning] = useState(true)

  useEffect(() => {
    // handle messages from worker
    workerRef.current = SyncWorker
    SyncWorker.onmessage = (e) => {
      const { type, payload } = e.data || {}
      if (type === 'SYNC') {
        dispatch(setStatus('synced'))
      } else if (type === 'PUSHED_ITEM') {
        dispatch(addItem(payload))
      }
    }
    SyncWorker.onerror = (err) => console.error('Worker error', err)

    // start worker
    SyncWorker.postMessage({ type: 'START', payload: { intervalMs: 7000 } })
    dispatch(setStatus('syncing'))

    return () => {
      SyncWorker.postMessage({ type: 'STOP' })
      SyncWorker.terminate()
    }
  }, [dispatch])

  function handleSave(payload) {
    const exists = items.find(i => i.id === payload.id)
    if (exists) {
      dispatch(updateItem(payload))
    } else {
      dispatch(addItem(payload))
    }
    workerRef.current.postMessage({ type: 'PUSH', payload: { title: 'Ack: ' + payload.title } })
    dispatch(setStatus('syncing'))
  }

  function handleEdit(item) {
    setEditItem(item)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleCancelEdit() {
    setEditItem(null)
  }

  function handleDelete(id) {
    if (!confirm('Delete this item?')) return
    dispatch(deleteItem(id))
  }

  return (
    <div className="app-root">
      <header className="topbar">
        <h1>CRUD App </h1>
        <div className="controls">
          <div className="status">Status: <strong>{status}</strong></div>
          <button className="btn" onClick={() => {
            if (running) { workerRef.current.postMessage({ type: 'STOP' }); setRunning(false); dispatch(setStatus('idle')) }
            else { workerRef.current.postMessage({ type: 'START', payload: { intervalMs: 7000 } }); setRunning(true); dispatch(setStatus('syncing')) }
          }}>{running ? 'Pause Sync' : 'Resume Sync'}</button>
        </div>
      </header>

      <main className="content">
        <section className="form-section">
          <ItemForm onSave={handleSave} editItem={editItem} onCancel={handleCancelEdit} />
        </section>

        <section className="list-section">
          {items.length === 0 && <div className="empty">No items yet — add one!</div>}
          {items.map(item => (
            <ItemCard key={item.id} item={item} onEdit={handleEdit} onDelete={handleDelete} />
          ))}
        </section>
      </main>

      <footer className="footer">
        Local persistence: saved to localStorage. Worker simulates server sync & can push items.
      </footer>
    </div>
  )
}
