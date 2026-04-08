import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { v4 as uuid } from 'uuid';

export default function Investors({ onSelectInvestor }) {
  const { state, dispatch } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [showFieldMgr, setShowFieldMgr] = useState(false);
  const [search, setSearch] = useState('');
  const [filterField, setFilterField] = useState('');
  const [filterValue, setFilterValue] = useState('');
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', firm: '', title: '' });

  /* new custom field form */
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState('text');
  const [newFieldOptions, setNewFieldOptions] = useState('');

  const investors = state.investors.filter(inv => {
    const q = search.toLowerCase();
    const matchesSearch = !q || `${inv.firstName} ${inv.lastName} ${inv.email} ${inv.firm}`.toLowerCase().includes(q);
    const matchesFilter = !filterField || !filterValue || (inv.customFields[filterField] || '').toLowerCase().includes(filterValue.toLowerCase());
    return matchesSearch && matchesFilter;
  });

  const addInvestor = () => {
    if (!form.firstName.trim()) return;
    dispatch({
      type: 'ADD_INVESTOR',
      payload: { id: uuid(), ...form, customFields: {}, notes: [], files: [], createdAt: new Date().toISOString() },
    });
    setForm({ firstName: '', lastName: '', email: '', phone: '', firm: '', title: '' });
    setShowAdd(false);
  };

  const addFieldDef = () => {
    if (!newFieldName.trim()) return;
    dispatch({
      type: 'ADD_FIELD_DEF',
      payload: {
        id: uuid(),
        name: newFieldName.trim(),
        type: newFieldType,
        options: newFieldType === 'select' ? newFieldOptions.split(',').map(s => s.trim()).filter(Boolean) : [],
      },
    });
    setNewFieldName('');
    setNewFieldType('text');
    setNewFieldOptions('');
  };

  const deleteFieldDef = (id) => dispatch({ type: 'DELETE_FIELD_DEF', payload: id });

  return (
    <>
      <div className="topbar">
        <h1>Investors</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary" onClick={() => setShowFieldMgr(true)}>Manage Fields</button>
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Investor</button>
        </div>
      </div>
      <div className="page">
        {/* Filter bar */}
        <div className="filter-bar">
          <input placeholder="Search investors..." value={search} onChange={e => setSearch(e.target.value)} />
          <select value={filterField} onChange={e => { setFilterField(e.target.value); setFilterValue(''); }}>
            <option value="">Filter by field...</option>
            {state.customFieldDefs.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
          {filterField && (
            (() => {
              const def = state.customFieldDefs.find(f => f.id === filterField);
              if (def && def.type === 'select') {
                return (
                  <select value={filterValue} onChange={e => setFilterValue(e.target.value)}>
                    <option value="">Any</option>
                    {def.options.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                );
              }
              return <input placeholder="Filter value..." value={filterValue} onChange={e => setFilterValue(e.target.value)} />;
            })()
          )}
        </div>

        {/* Table */}
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Firm</th>
                  <th>Title</th>
                  {state.customFieldDefs.map(f => <th key={f.id}>{f.name}</th>)}
                </tr>
              </thead>
              <tbody>
                {investors.length === 0 && (
                  <tr><td colSpan={4 + state.customFieldDefs.length} style={{ textAlign: 'center', color: '#555b6e' }}>No investors found</td></tr>
                )}
                {investors.map(inv => (
                  <tr key={inv.id} onClick={() => onSelectInvestor(inv.id)}>
                    <td style={{ color: '#fff', fontWeight: 500 }}>{inv.firstName} {inv.lastName}</td>
                    <td>{inv.email}</td>
                    <td>{inv.firm}</td>
                    <td>{inv.title}</td>
                    {state.customFieldDefs.map(f => (
                      <td key={f.id}>{inv.customFields[f.id] || '—'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Investor Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Add New Investor</h2>
            <div style={{ display: 'flex', gap: 12 }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>First Name *</label>
                <input value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Last Name</label>
                <input value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Firm</label>
                <input value={form.firm} onChange={e => setForm({ ...form, firm: e.target.value })} />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Title</label>
                <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={addInvestor}>Add Investor</button>
            </div>
          </div>
        </div>
      )}

      {/* Manage Custom Fields Modal */}
      {showFieldMgr && (
        <div className="modal-overlay" onClick={() => setShowFieldMgr(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Manage Custom Fields</h2>
            <p style={{ color: '#777b8e', fontSize: '.84rem', marginBottom: 16 }}>
              Custom fields appear on every investor contact page and in the investor table. Create fields here, then set values on each investor's page.
            </p>
            {state.customFieldDefs.map(f => (
              <div key={f.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #1e2130' }}>
                <div>
                  <span style={{ color: '#fff', fontWeight: 500, fontSize: '.9rem' }}>{f.name}</span>
                  <span style={{ color: '#555b6e', fontSize: '.78rem', marginLeft: 10 }}>({f.type}{f.type === 'select' ? `: ${f.options.join(', ')}` : ''})</span>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => deleteFieldDef(f.id)}>✕</button>
              </div>
            ))}
            <div style={{ marginTop: 16, padding: '16px', background: '#0f1117', borderRadius: 10 }}>
              <div style={{ fontWeight: 600, color: '#fff', fontSize: '.85rem', marginBottom: 10 }}>Add New Field</div>
              <div style={{ display: 'flex', gap: 10 }}>
                <input placeholder="Field name" value={newFieldName} onChange={e => setNewFieldName(e.target.value)} style={{ flex: 1 }} />
                <select value={newFieldType} onChange={e => setNewFieldType(e.target.value)} style={{ width: 100 }}>
                  <option value="text">Text</option>
                  <option value="select">Select</option>
                </select>
              </div>
              {newFieldType === 'select' && (
                <input placeholder="Options (comma-separated)" value={newFieldOptions} onChange={e => setNewFieldOptions(e.target.value)} style={{ marginTop: 8 }} />
              )}
              <button className="btn btn-primary btn-sm" style={{ marginTop: 10 }} onClick={addFieldDef}>+ Add Field</button>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowFieldMgr(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
