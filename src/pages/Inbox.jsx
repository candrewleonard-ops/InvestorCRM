import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { v4 as uuid } from 'uuid';

export default function Inbox() {
  const { state, dispatch } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', dueDate: '', priority: 'medium', investorId: '' });
  const [filter, setFilter] = useState('all'); // all | pending | completed

  const tasks = [...state.tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const prio = { high: 0, medium: 1, low: 2 };
    return (prio[a.priority] ?? 1) - (prio[b.priority] ?? 1);
  });

  const filtered = filter === 'all' ? tasks : filter === 'pending' ? tasks.filter(t => !t.completed) : tasks.filter(t => t.completed);

  const toggle = (id, completed) => dispatch({ type: 'UPDATE_TASK', payload: { id, completed: !completed } });

  const addTask = () => {
    if (!form.title.trim()) return;
    dispatch({
      type: 'ADD_TASK',
      payload: {
        id: uuid(),
        ...form,
        investorId: form.investorId || null,
        completed: false,
        createdAt: new Date().toISOString(),
      },
    });
    setForm({ title: '', description: '', dueDate: '', priority: 'medium', investorId: '' });
    setShowAdd(false);
  };

  const deleteTask = (id) => dispatch({ type: 'DELETE_TASK', payload: id });

  const investorName = (id) => {
    const inv = state.investors.find(i => i.id === id);
    return inv ? `${inv.firstName} ${inv.lastName}` : '';
  };

  const pendingCount = state.tasks.filter(t => !t.completed).length;
  const overdueCount = state.tasks.filter(t => !t.completed && t.dueDate && new Date(t.dueDate) < new Date()).length;

  return (
    <>
      <div className="topbar">
        <h1>Inbox</h1>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ New Task</button>
      </div>
      <div className="page">
        {/* Stats */}
        <div className="debt-summary" style={{ marginBottom: 20 }}>
          <div className="debt-stat">
            <div className="stat-label">Pending Tasks</div>
            <div className="stat-value">{pendingCount}</div>
          </div>
          <div className="debt-stat">
            <div className="stat-label">Overdue</div>
            <div className="stat-value" style={{ color: overdueCount > 0 ? '#f87171' : undefined }}>{overdueCount}</div>
          </div>
          <div className="debt-stat">
            <div className="stat-label">Completed</div>
            <div className="stat-value">{state.tasks.filter(t => t.completed).length}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="filter-bar">
          {['all', 'pending', 'completed'].map(f => (
            <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Task list */}
        {filtered.length === 0 && <p style={{ color: '#555b6e', textAlign: 'center', marginTop: 40 }}>No tasks yet. Create one to get started!</p>}
        {filtered.map(task => (
          <div className="task-item" key={task.id}>
            <div className={`task-check ${task.completed ? 'done' : ''}`} onClick={() => toggle(task.id, task.completed)} />
            <div className="task-content">
              <div className={`task-title ${task.completed ? 'done' : ''}`}>{task.title}</div>
              {task.description && <div className="task-desc">{task.description}</div>}
              <div className="task-meta">
                {task.dueDate && <span>Due {task.dueDate}</span>}
                <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                {task.investorId && <span>Linked: {investorName(task.investorId)}</span>}
              </div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => deleteTask(task.id)} title="Delete">✕</button>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>New Task / Follow-Up</h2>
            <div className="form-group">
              <label>Title *</label>
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Follow up with investor" />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Add details..." />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Due Date</label>
                <input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Priority</label>
                <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Link to Investor (optional)</label>
              <select value={form.investorId} onChange={e => setForm({ ...form, investorId: e.target.value })}>
                <option value="">None</option>
                {state.investors.map(inv => (
                  <option key={inv.id} value={inv.id}>{inv.firstName} {inv.lastName}</option>
                ))}
              </select>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={addTask}>Create Task</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
