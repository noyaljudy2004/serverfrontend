import React from 'react'

export default function ItemCard({ item, onEdit, onDelete }) {
  return (
    <div className="item-card">
      <div className="item-head">
        <strong>{item.title}</strong>
        <div className="meta">{new Date(item.createdAt).toLocaleString()}</div>
      </div>
      <div className="item-body">{item.content}</div>
      <div className="item-actions">
        <button className="btn small" onClick={() => onEdit(item)}>Edit</button>
        <button className="btn small danger" onClick={() => onDelete(item.id)}>Delete</button>
      </div>
    </div>
  )
}
