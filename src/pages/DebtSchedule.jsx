import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { v4 as uuid } from 'uuid';

export default function DebtSchedule() {
  const { state, dispatch } = useApp();
  const [showCreate, setShowCreate] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [form, setForm] = useState({
    name: '',
    amount: '',
    dueDate: '',
    owedTo: '',
    owedToName: '',
    interestRate: '',
    status: 'active',
    notes: '',
  });

  const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(n);

  const totalDebt = state.debts.filter(d => d.status === 'active').reduce((s, d) => s + Number(d.amount), 0);
  const overdueCount = state.debts.filter(d => d.status === 'active' && d.dueDate && new Date(d.dueDate) < new Date()).length;
  const nextDue = state.debts
    .filter(d => d.status === 'active' && d.dueDate)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0];

  const getStatus = (debt) => {
    if (debt.status === 'paid') return 'paid';
    if (debt.dueDate && new Date(debt.dueDate) < new Date()) return 'overdue';
    return 'active';
  };

  const createDebt = () => {
    if (!form.name.trim()) return;
    dispatch({
      type: 'ADD_DEBT',
      payload: {
        id: uuid(),
        ...form,
        amount: parseFloat(form.amount) || 0,
        interestRate: parseFloat(form.interestRate) || 0,
        owedTo: form.owedTo || null,
        createdAt: new Date().toISOString(),
      },
    });
    setForm({ name: '', amount: '', dueDate: '', owedTo: '', owedToName: '', interestRate: '', status: 'active', notes: '' });
    setShowCreate(false);
  };

  const markPaid = (id) => {
    dispatch({ type: 'UPDATE_DEBT', payload: { id, status: 'paid' } });
    if (showDetail?.id === id) setShowDetail({ ...showDetail, status: 'paid' });
  };

  const markActive = (id) => {
    dispatch({ type: 'UPDATE_DEBT', payload: { id, status: 'active' } });
    if (showDetail?.id === id) setShowDetail({ ...showDetail, status: 'active' });
  };

  const deleteDebt = (id) => {
    dispatch({ type: 'DELETE_DEBT', payload: id });
    setShowDetail(null);
  };

  return (
    <>
      <div className="topbar">
        <h1>Debt Schedule</h1>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ Create Debt</button>
      </div>
      <div className="page">
        {/* Summary */}
        <div className="debt-summary">
          <div className="debt-stat">
            <div className="stat-label">Total Outstanding</div>
            <div className="stat-value">{fmt(totalDebt)}</div>
          </div>
          <div className="debt-stat">
            <div className="stat-label">Active Debts</div>
            <div className="stat-value">{state.debts.filter(d => d.status === 'active').length}</div>
          </div>
          <div className="debt-stat">
            <div className="stat-label">Overdue</div>
            <div className="stat-value" style={{ color: overdueCount > 0 ? '#f87171' : undefined }}>{overdueCount}</div>
          </div>
          <div className="debt-stat">
            <div className="stat-label">Next Due</div>
            <div className="stat-value" style={{ fontSize: '1rem' }}>
              {nextDue ? `${nextDue.dueDate}` : '—'}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Loan Name</th>
                  <th>Amount</th>
                  <th>Due Date</th>
                  <th>Owed To</th>
                  <th>Interest</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {state.debts.length === 0 && (
                  <tr><td colSpan={6} style={{ textAlign: 'center', color: '#555b6e' }}>No debts tracked yet</td></tr>
                )}
                {state.debts.map(debt => {
                  const status = getStatus(debt);
                  return (
                    <tr key={debt.id} onClick={() => setShowDetail(debt)}>
                      <td style={{ color: '#fff', fontWeight: 500 }}>{debt.name}</td>
                      <td>{fmt(debt.amount)}</td>
                      <td>{debt.dueDate || '—'}</td>
                      <td>{debt.owedToName || '—'}</td>
                      <td>{debt.interestRate ? `${debt.interestRate}%` : '—'}</td>
                      <td><span className={`badge badge-${status}`}>{status}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── Create Debt Modal ─────────── */}
      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Create Debt</h2>
            <div className="form-group">
              <label>Loan Name *</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder='e.g. "Renovation Loan for Rain City Capital Properties"' />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Amount ($)</label>
                <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="20000" />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Interest Rate (%)</label>
                <input type="number" step="0.1" value={form.interestRate} onChange={e => setForm({ ...form, interestRate: e.target.value })} placeholder="0" />
              </div>
            </div>
            <div className="form-group">
              <label>Due Date</label>
              <input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Owed To</label>
              <select value={form.owedTo} onChange={e => {
                const inv = state.investors.find(i => i.id === e.target.value);
                setForm({ ...form, owedTo: e.target.value, owedToName: inv ? `${inv.firstName} ${inv.lastName}` : '' });
              }}>
                <option value="">Select contact...</option>
                {state.investors.map(inv => (
                  <option key={inv.id} value={inv.id}>{inv.firstName} {inv.lastName}</option>
                ))}
              </select>
              {!form.owedTo && (
                <input
                  style={{ marginTop: 8 }}
                  placeholder="Or type a name..."
                  value={form.owedToName}
                  onChange={e => setForm({ ...form, owedToName: e.target.value })}
                />
              )}
            </div>
            <div className="form-group">
              <label>Notes</label>
              <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Additional details..." />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={createDebt}>Create Debt</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Debt Detail Modal ─────────── */}
      {showDetail && (
        <div className="modal-overlay" onClick={() => setShowDetail(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{showDetail.name}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
              <div><span style={{ color: '#555b6e', fontSize: '.78rem' }}>Amount</span><div style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700 }}>{fmt(showDetail.amount)}</div></div>
              <div><span style={{ color: '#555b6e', fontSize: '.78rem' }}>Due Date</span><div style={{ color: '#fff' }}>{showDetail.dueDate || '—'}</div></div>
              <div><span style={{ color: '#555b6e', fontSize: '.78rem' }}>Owed To</span><div style={{ color: '#fff' }}>{showDetail.owedToName || '—'}</div></div>
              <div><span style={{ color: '#555b6e', fontSize: '.78rem' }}>Interest Rate</span><div style={{ color: '#fff' }}>{showDetail.interestRate ? `${showDetail.interestRate}%` : '—'}</div></div>
              <div><span style={{ color: '#555b6e', fontSize: '.78rem' }}>Status</span><div><span className={`badge badge-${getStatus(showDetail)}`}>{getStatus(showDetail)}</span></div></div>
            </div>
            {showDetail.notes && (
              <div style={{ marginBottom: 16 }}>
                <span style={{ color: '#555b6e', fontSize: '.78rem' }}>Notes</span>
                <div style={{ color: '#c0c4d0', marginTop: 4, whiteSpace: 'pre-wrap' }}>{showDetail.notes}</div>
              </div>
            )}
            <div className="modal-actions">
              <button className="btn btn-danger btn-sm" onClick={() => deleteDebt(showDetail.id)}>Delete</button>
              {showDetail.status === 'active' ? (
                <button className="btn btn-primary" onClick={() => markPaid(showDetail.id)}>Mark as Paid</button>
              ) : (
                <button className="btn btn-secondary" onClick={() => markActive(showDetail.id)}>Mark as Active</button>
              )}
              <button className="btn btn-secondary" onClick={() => setShowDetail(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
