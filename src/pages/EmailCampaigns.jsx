import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { useApp } from '../context/AppContext';
import { v4 as uuid } from 'uuid';

export default function EmailCampaigns() {
  const { state, dispatch } = useApp();
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [campaignName, setCampaignName] = useState('');
  const [tplFilter, setTplFilter] = useState('all'); // all | built-in | custom

  /* ── All available templates ─────────── */
  const allTemplates = [
    ...state.builtInTemplates.map(t => ({ ...t, source: 'built-in' })),
    ...state.customEmails.map(t => ({ ...t, source: 'custom' })),
  ];
  const filteredTemplates = tplFilter === 'all' ? allTemplates : allTemplates.filter(t => t.source === tplFilter);

  /* ── Create campaign ────────────────── */
  const createCampaign = () => {
    if (!campaignName.trim()) return;
    const c = { id: uuid(), name: campaignName, steps: [], createdAt: new Date().toISOString() };
    dispatch({ type: 'ADD_CAMPAIGN', payload: c });
    setSelectedCampaign(c);
    setCampaignName('');
    setShowCreate(false);
  };

  /* ── Drag end ───────────────────────── */
  const onDragEnd = (result) => {
    if (!result.destination || !selectedCampaign) return;

    const { source, destination } = result;

    // Dragging from template panel into sequence
    if (source.droppableId === 'template-panel' && destination.droppableId === 'campaign-sequence') {
      const tpl = filteredTemplates[source.index];
      const newStep = {
        id: uuid(),
        templateId: tpl.id,
        name: tpl.name,
        subject: tpl.subject,
        body: tpl.body,
        category: tpl.category,
        source: tpl.source,
      };
      const steps = [...selectedCampaign.steps];
      steps.splice(destination.index, 0, newStep);
      const updated = { ...selectedCampaign, steps };
      setSelectedCampaign(updated);
      dispatch({ type: 'UPDATE_CAMPAIGN', payload: updated });
      return;
    }

    // Reordering within sequence
    if (source.droppableId === 'campaign-sequence' && destination.droppableId === 'campaign-sequence') {
      const steps = [...selectedCampaign.steps];
      const [moved] = steps.splice(source.index, 1);
      steps.splice(destination.index, 0, moved);
      const updated = { ...selectedCampaign, steps };
      setSelectedCampaign(updated);
      dispatch({ type: 'UPDATE_CAMPAIGN', payload: updated });
    }
  };

  /* ── Remove step ────────────────────── */
  const removeStep = (stepId) => {
    const steps = selectedCampaign.steps.filter(s => s.id !== stepId);
    const updated = { ...selectedCampaign, steps };
    setSelectedCampaign(updated);
    dispatch({ type: 'UPDATE_CAMPAIGN', payload: updated });
  };

  const deleteCampaign = (id) => {
    dispatch({ type: 'DELETE_CAMPAIGN', payload: id });
    if (selectedCampaign?.id === id) setSelectedCampaign(null);
  };

  /* ── Campaign list view ─────────────── */
  if (!selectedCampaign) {
    return (
      <>
        <div className="topbar">
          <h1>Email Campaigns</h1>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ New Campaign</button>
        </div>
        <div className="page">
          {state.campaigns.length === 0 && (
            <div style={{ textAlign: 'center', marginTop: 60, color: '#555b6e' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 10 }}>&#9993;</div>
              <p>No campaigns yet. Create one to start building email sequences!</p>
            </div>
          )}
          <div className="template-grid">
            {state.campaigns.map(c => (
              <div className="template-card" key={c.id} onClick={() => setSelectedCampaign(c)}>
                <div className="category">Campaign</div>
                <h4>{c.name}</h4>
                <p>{c.steps.length} email{c.steps.length !== 1 ? 's' : ''} in sequence</p>
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ position: 'absolute', top: 10, right: 10 }}
                  onClick={e => { e.stopPropagation(); deleteCampaign(c.id); }}
                >✕</button>
              </div>
            ))}
          </div>

          {showCreate && (
            <div className="modal-overlay" onClick={() => setShowCreate(false)}>
              <div className="modal" onClick={e => e.stopPropagation()}>
                <h2>Create New Campaign</h2>
                <div className="form-group">
                  <label>Campaign Name *</label>
                  <input value={campaignName} onChange={e => setCampaignName(e.target.value)} placeholder="e.g. Q2 Investor Outreach" />
                </div>
                <div className="modal-actions">
                  <button className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
                  <button className="btn btn-primary" onClick={createCampaign}>Create Campaign</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </>
    );
  }

  /* ── Campaign builder view ──────────── */
  return (
    <>
      <div className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn btn-ghost" onClick={() => setSelectedCampaign(null)}>&larr; Back</button>
          <h1>{selectedCampaign.name}</h1>
        </div>
        <span style={{ color: '#555b6e', fontSize: '.84rem' }}>{selectedCampaign.steps.length} step{selectedCampaign.steps.length !== 1 ? 's' : ''}</span>
      </div>
      <div className="page" style={{ padding: 20 }}>
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="campaign-builder">
            {/* ── Left: Sequence ─────────── */}
            <Droppable droppableId="campaign-sequence">
              {(provided, snapshot) => (
                <div
                  className="campaign-sequence"
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                >
                  <h3 style={{ color: '#fff', fontSize: '.95rem', marginBottom: 16 }}>Email Sequence</h3>
                  {selectedCampaign.steps.length === 0 && (
                    <div className="empty-sequence">
                      <div style={{ fontSize: '1.6rem', marginBottom: 8 }}>&larr;</div>
                      Drag templates from the right panel to build your sequence
                    </div>
                  )}
                  {selectedCampaign.steps.map((step, idx) => (
                    <Draggable key={step.id} draggableId={step.id} index={idx}>
                      {(provided, snapshot) => (
                        <div
                          className={`sequence-step ${snapshot.isDragging ? 'dragging' : ''}`}
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                        >
                          <div className="step-number">Email {idx + 1}</div>
                          <div className="step-name">{step.name}</div>
                          <div className="step-subject">Subject: {step.subject}</div>
                          <span style={{ fontSize: '.72rem', color: step.source === 'custom' ? '#34d399' : '#818cf8', marginTop: 6, display: 'inline-block' }}>
                            {step.source === 'custom' ? 'Custom Email' : 'Built-in Template'}
                          </span>
                          <button className="remove-step" onClick={() => removeStep(step.id)}>✕</button>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>

            {/* ── Right: Template panel ──── */}
            <div className="campaign-templates-panel">
              <h3>Templates</h3>
              <div style={{ display: 'flex', gap: 4, marginBottom: 12 }}>
                {['all', 'built-in', 'custom'].map(f => (
                  <button
                    key={f}
                    className={`btn btn-sm ${tplFilter === f ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setTplFilter(f)}
                    style={{ fontSize: '.72rem', padding: '4px 8px' }}
                  >
                    {f === 'all' ? 'All' : f === 'built-in' ? 'Built-in' : 'Custom'}
                  </button>
                ))}
              </div>
              <Droppable droppableId="template-panel" isDropDisabled={true}>
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.droppableProps}>
                    {filteredTemplates.length === 0 && (
                      <p style={{ color: '#555b6e', fontSize: '.8rem', textAlign: 'center', padding: 20 }}>
                        {tplFilter === 'custom' ? 'No custom emails yet. Save some from Templates!' : 'No templates.'}
                      </p>
                    )}
                    {filteredTemplates.map((tpl, idx) => (
                      <Draggable key={`panel-${tpl.id}`} draggableId={`panel-${tpl.id}`} index={idx}>
                        {(provided, snapshot) => (
                          <div
                            className="drag-template"
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            style={{
                              ...provided.draggableProps.style,
                              opacity: snapshot.isDragging ? 0.6 : 1,
                            }}
                          >
                            <div className="tpl-cat">
                              {tpl.source === 'custom' ? 'Custom' : tpl.category}
                            </div>
                            <div className="tpl-name">{tpl.name}</div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          </div>
        </DragDropContext>
      </div>
    </>
  );
}
