import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { v4 as uuid } from 'uuid';

export default function ContactPage({ investorId, onBack }) {
  const { state, dispatch } = useApp();
  const investor = state.investors.find(i => i.id === investorId);
  const [activeTab, setActiveTab] = useState('details');
  const [noteText, setNoteText] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef();
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  if (!investor) return <div className="page"><p>Investor not found.</p></div>;

  const initials = `${(investor.firstName || '')[0] || ''}${(investor.lastName || '')[0] || ''}`.toUpperCase();

  /* ── Custom field editing ───────────── */
  const updateCustomField = (fieldId, value) => {
    const updated = { ...investor.customFields, [fieldId]: value };
    dispatch({ type: 'UPDATE_INVESTOR', payload: { id: investorId, customFields: updated } });
  };

  /* ── Notes ───────────────────────────── */
  const addNote = () => {
    if (!noteText.trim()) return;
    const notes = [...(investor.notes || []), { id: uuid(), text: noteText, createdAt: new Date().toISOString() }];
    dispatch({ type: 'UPDATE_INVESTOR', payload: { id: investorId, notes } });
    setNoteText('');
  };

  const deleteNote = (noteId) => {
    const notes = (investor.notes || []).filter(n => n.id !== noteId);
    dispatch({ type: 'UPDATE_INVESTOR', payload: { id: investorId, notes } });
  };

  /* ── Files (drag & drop) ─────────────── */
  const handleFiles = (fileList) => {
    const newFiles = Array.from(fileList).map(f => ({
      id: uuid(),
      name: f.name,
      size: f.size,
      type: f.type,
      addedAt: new Date().toISOString(),
    }));
    const files = [...(investor.files || []), ...newFiles];
    dispatch({ type: 'UPDATE_INVESTOR', payload: { id: investorId, files } });
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
  };

  const removeFile = (fileId) => {
    const files = (investor.files || []).filter(f => f.id !== fileId);
    dispatch({ type: 'UPDATE_INVESTOR', payload: { id: investorId, files } });
  };

  /* ── Edit basic info ─────────────────── */
  const startEdit = () => {
    setEditForm({ firstName: investor.firstName, lastName: investor.lastName, email: investor.email, phone: investor.phone, firm: investor.firm, title: investor.title });
    setEditing(true);
  };
  const saveEdit = () => {
    dispatch({ type: 'UPDATE_INVESTOR', payload: { id: investorId, ...editForm } });
    setEditing(false);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  return (
    <>
      <div className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn btn-ghost" onClick={onBack}>&larr; Back</button>
          <h1>{investor.firstName} {investor.lastName}</h1>
        </div>
        <button className="btn btn-secondary" onClick={startEdit}>Edit Info</button>
      </div>
      <div className="page">
        {/* Header */}
        <div className="contact-header">
          <div className="contact-avatar">{initials}</div>
          <div className="contact-info">
            <h2>{investor.firstName} {investor.lastName}</h2>
            <p>{[investor.title, investor.firm].filter(Boolean).join(' at ') || investor.email}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          {['details', 'notes', 'files'].map(t => (
            <div key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </div>
          ))}
        </div>

        {/* ── Details tab ───────────────── */}
        {activeTab === 'details' && (
          <div className="card">
            <div className="card-header"><h3>Contact Information</h3></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div><span style={{ color: '#555b6e', fontSize: '.78rem' }}>Email</span><div style={{ color: '#fff' }}>{investor.email || '—'}</div></div>
              <div><span style={{ color: '#555b6e', fontSize: '.78rem' }}>Phone</span><div style={{ color: '#fff' }}>{investor.phone || '—'}</div></div>
              <div><span style={{ color: '#555b6e', fontSize: '.78rem' }}>Firm</span><div style={{ color: '#fff' }}>{investor.firm || '—'}</div></div>
              <div><span style={{ color: '#555b6e', fontSize: '.78rem' }}>Title</span><div style={{ color: '#fff' }}>{investor.title || '—'}</div></div>
            </div>

            {/* Custom Fields */}
            <div style={{ marginTop: 24 }}>
              <div className="card-header"><h3>Custom Fields</h3></div>
              {state.customFieldDefs.length === 0 && <p style={{ color: '#555b6e', fontSize: '.84rem' }}>No custom fields defined yet. Go to Investors &rarr; Manage Fields to create some.</p>}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                {state.customFieldDefs.map(def => (
                  <div key={def.id} className="form-group">
                    <label>{def.name}</label>
                    {def.type === 'select' ? (
                      <select
                        value={investor.customFields[def.id] || ''}
                        onChange={e => updateCustomField(def.id, e.target.value)}
                      >
                        <option value="">Select...</option>
                        {def.options.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : (
                      <input
                        value={investor.customFields[def.id] || ''}
                        onChange={e => updateCustomField(def.id, e.target.value)}
                        placeholder={`Enter ${def.name.toLowerCase()}...`}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Notes tab ─────────────────── */}
        {activeTab === 'notes' && (
          <div className="card">
            <div className="card-header"><h3>Notes</h3></div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
              <textarea value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="Write a note..." style={{ flex: 1, minHeight: 60 }} />
              <button className="btn btn-primary" onClick={addNote} style={{ alignSelf: 'flex-end' }}>Add Note</button>
            </div>
            <div className="notes-list">
              {(!investor.notes || investor.notes.length === 0) && <p style={{ color: '#555b6e', fontSize: '.84rem' }}>No notes yet.</p>}
              {(investor.notes || []).slice().reverse().map(note => (
                <div className="note-item" key={note.id}>
                  <div className="note-text">{note.text}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div className="note-date">{new Date(note.createdAt).toLocaleString()}</div>
                    <button className="btn btn-ghost btn-sm" onClick={() => deleteNote(note.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Files tab ─────────────────── */}
        {activeTab === 'files' && (
          <div className="card">
            <div className="card-header"><h3>Files</h3></div>
            <div
              className={`drop-zone ${dragActive ? 'active' : ''}`}
              onDragOver={e => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <div style={{ marginBottom: 4, fontSize: '1.4rem' }}>&#128206;</div>
              Drop files here or click to browse
              <input ref={fileInputRef} type="file" multiple hidden onChange={e => handleFiles(e.target.files)} />
            </div>
            <div className="file-list">
              {(!investor.files || investor.files.length === 0) && <p style={{ color: '#555b6e', fontSize: '.84rem', marginTop: 10 }}>No files attached.</p>}
              {(investor.files || []).map(file => (
                <div className="file-item" key={file.id}>
                  <div>
                    <span style={{ color: '#fff', fontWeight: 500 }}>{file.name}</span>
                    <span style={{ color: '#555b6e', marginLeft: 10, fontSize: '.78rem' }}>{formatSize(file.size)}</span>
                  </div>
                  <button className="btn btn-ghost btn-sm" onClick={() => removeFile(file.id)}>✕</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Edit Info Modal */}
      {editing && (
        <div className="modal-overlay" onClick={() => setEditing(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Edit Investor Info</h2>
            <div style={{ display: 'flex', gap: 12 }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>First Name</label>
                <input value={editForm.firstName} onChange={e => setEditForm({ ...editForm, firstName: e.target.value })} />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Last Name</label>
                <input value={editForm.lastName} onChange={e => setEditForm({ ...editForm, lastName: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Firm</label>
                <input value={editForm.firm} onChange={e => setEditForm({ ...editForm, firm: e.target.value })} />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Title</label>
                <input value={editForm.title} onChange={e => setEditForm({ ...editForm, title: e.target.value })} />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveEdit}>Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
