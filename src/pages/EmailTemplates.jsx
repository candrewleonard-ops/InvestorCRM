import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { v4 as uuid } from 'uuid';

export default function EmailTemplates() {
  const { state, dispatch } = useApp();
  const [activeTab, setActiveTab] = useState('built-in');
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', category: '', subject: '', body: '' });
  const [savingCustom, setSavingCustom] = useState(false);
  const [customForm, setCustomForm] = useState({ name: '', category: '', subject: '', body: '' });
  const [categoryFilter, setCategoryFilter] = useState('');

  const templates = activeTab === 'built-in' ? state.builtInTemplates : state.customEmails;
  const categories = [...new Set(templates.map(t => t.category))];
  const filtered = categoryFilter ? templates.filter(t => t.category === categoryFilter) : templates;

  /* ── View a template ────────────────── */
  const openTemplate = (tpl) => {
    setSelected(tpl);
    setEditing(false);
  };

  /* ── Edit a built-in → save as custom ─ */
  const startEditBuiltIn = () => {
    setEditForm({ name: selected.name + ' (Copy)', category: selected.category, subject: selected.subject, body: selected.body });
    setEditing(true);
  };

  const saveAsCustom = () => {
    dispatch({
      type: 'ADD_CUSTOM_EMAIL',
      payload: { id: uuid(), ...editForm, createdAt: new Date().toISOString() },
    });
    setEditing(false);
    setSelected(null);
    setActiveTab('custom');
  };

  /* ── Edit an existing custom ─────────── */
  const startEditCustom = () => {
    setEditForm({ name: selected.name, category: selected.category, subject: selected.subject, body: selected.body });
    setEditing(true);
  };

  const saveCustomEdit = () => {
    dispatch({
      type: 'UPDATE_CUSTOM_EMAIL',
      payload: { id: selected.id, ...editForm },
    });
    setSelected({ ...selected, ...editForm });
    setEditing(false);
  };

  const deleteCustom = (id) => {
    dispatch({ type: 'DELETE_CUSTOM_EMAIL', payload: id });
    setSelected(null);
  };

  /* ── Create brand new custom ─────────── */
  const createCustom = () => {
    if (!customForm.name.trim() || !customForm.subject.trim()) return;
    dispatch({
      type: 'ADD_CUSTOM_EMAIL',
      payload: { id: uuid(), ...customForm, createdAt: new Date().toISOString() },
    });
    setCustomForm({ name: '', category: '', subject: '', body: '' });
    setSavingCustom(false);
  };

  return (
    <>
      <div className="topbar">
        <h1>Email Templates</h1>
        <button className="btn btn-primary" onClick={() => setSavingCustom(true)}>+ Create Custom Email</button>
      </div>
      <div className="page">
        {/* Tabs */}
        <div className="tabs">
          <div className={`tab ${activeTab === 'built-in' ? 'active' : ''}`} onClick={() => { setActiveTab('built-in'); setCategoryFilter(''); }}>
            Built-In Templates ({state.builtInTemplates.length})
          </div>
          <div className={`tab ${activeTab === 'custom' ? 'active' : ''}`} onClick={() => { setActiveTab('custom'); setCategoryFilter(''); }}>
            Custom Emails ({state.customEmails.length})
          </div>
        </div>

        {/* Category filter */}
        {categories.length > 0 && (
          <div className="filter-bar" style={{ marginBottom: 16 }}>
            <button className={`btn btn-sm ${!categoryFilter ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setCategoryFilter('')}>All</button>
            {categories.map(c => (
              <button key={c} className={`btn btn-sm ${categoryFilter === c ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setCategoryFilter(c)}>{c}</button>
            ))}
          </div>
        )}

        {/* Grid */}
        {filtered.length === 0 && (
          <p style={{ color: '#555b6e', textAlign: 'center', marginTop: 40 }}>
            {activeTab === 'custom' ? 'No custom emails yet. Create one or save a built-in template as custom!' : 'No templates match.'}
          </p>
        )}
        <div className="template-grid">
          {filtered.map(tpl => (
            <div className="template-card" key={tpl.id} onClick={() => openTemplate(tpl)}>
              <div className="category">{tpl.category}</div>
              <h4>{tpl.name}</h4>
              <p>{tpl.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Template detail modal ────────── */}
      {selected && !editing && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span style={{ fontSize: '.72rem', color: '#818cf8', textTransform: 'uppercase', fontWeight: 600 }}>{selected.category}</span>
                <h2 style={{ marginBottom: 4 }}>{selected.name}</h2>
              </div>
              <button className="btn btn-ghost" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="form-group" style={{ marginTop: 10 }}>
              <label>Subject Line</label>
              <div style={{ color: '#fff', fontSize: '.92rem', padding: '8px 0' }}>{selected.subject}</div>
            </div>
            <div className="form-group">
              <label>Email Body</label>
              <div className="email-preview">{selected.body}</div>
            </div>
            <div className="modal-actions">
              {activeTab === 'built-in' ? (
                <button className="btn btn-primary" onClick={startEditBuiltIn}>Edit & Save as Custom</button>
              ) : (
                <>
                  <button className="btn btn-danger btn-sm" onClick={() => deleteCustom(selected.id)}>Delete</button>
                  <button className="btn btn-primary" onClick={startEditCustom}>Edit</button>
                </>
              )}
              <button className="btn btn-secondary" onClick={() => setSelected(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit modal ───────────────────── */}
      {selected && editing && (
        <div className="modal-overlay" onClick={() => setEditing(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <h2>{activeTab === 'built-in' ? 'Edit & Save as Custom Email' : 'Edit Custom Email'}</h2>
            <div style={{ display: 'flex', gap: 12 }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Template Name</label>
                <input value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Category</label>
                <input value={editForm.category} onChange={e => setEditForm({ ...editForm, category: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Subject Line</label>
              <input value={editForm.subject} onChange={e => setEditForm({ ...editForm, subject: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Email Body</label>
              <textarea value={editForm.body} onChange={e => setEditForm({ ...editForm, body: e.target.value })} style={{ minHeight: 200 }} />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
              {activeTab === 'built-in' ? (
                <button className="btn btn-primary" onClick={saveAsCustom}>Save to Custom Emails</button>
              ) : (
                <button className="btn btn-primary" onClick={saveCustomEdit}>Save Changes</button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Create Custom modal ──────────── */}
      {savingCustom && (
        <div className="modal-overlay" onClick={() => setSavingCustom(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <h2>Create Custom Email</h2>
            <div style={{ display: 'flex', gap: 12 }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Template Name *</label>
                <input value={customForm.name} onChange={e => setCustomForm({ ...customForm, name: e.target.value })} placeholder="e.g. My Intro Email" />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Category</label>
                <input value={customForm.category} onChange={e => setCustomForm({ ...customForm, category: e.target.value })} placeholder="e.g. Outreach" />
              </div>
            </div>
            <div className="form-group">
              <label>Subject Line *</label>
              <input value={customForm.subject} onChange={e => setCustomForm({ ...customForm, subject: e.target.value })} placeholder="Email subject..." />
            </div>
            <div className="form-group">
              <label>Email Body</label>
              <textarea value={customForm.body} onChange={e => setCustomForm({ ...customForm, body: e.target.value })} placeholder="Write your email template..." style={{ minHeight: 200 }} />
            </div>
            <p style={{ color: '#777b8e', fontSize: '.78rem' }}>Tip: Use {'{{placeholders}}'} like {'{{First Name}}'} or {'{{Company}}'} for dynamic content.</p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setSavingCustom(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={createCustom}>Save Custom Email</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
