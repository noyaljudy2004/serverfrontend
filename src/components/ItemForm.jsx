import React, { useState, useEffect } from 'react'

export default function ItemForm({ onSave, editItem, onCancel }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  useEffect(() => {
    if (editItem) {
      setTitle(editItem.title || '')
      setContent(editItem.content || '')
    } else {
      setTitle('')
      setContent('')
    }
  }, [editItem])

  function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return alert('Title required')
    const payload = {
      id: editItem?.id || ('id-' + Date.now()),
      title: title.trim(),
      content: content.trim(),
      createdAt: editItem?.createdAt || Date.now()
    }
    onSave(payload)
    setTitle('')
    setContent('')
  }

  return (
    <form className="item-form" onSubmit={handleSubmit}>
      <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Title" />
      <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Content (optional)" rows={4} />
      <div className="form-actions">
        <button type="submit" className="btn">Save</button>
        {editItem && <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  )
}
