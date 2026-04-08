import React, { createContext, useContext, useReducer, useEffect } from 'react';
import {
  builtInTemplates,
  seedInvestors,
  seedDebts,
  seedTasks,
} from '../data/seedData';

const AppContext = createContext();

/* ── helpers ─────────────────────────────────────────────────── */
const load = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const initialState = {
  investors: load('crm_investors', seedInvestors),
  tasks: load('crm_tasks', seedTasks),
  debts: load('crm_debts', seedDebts),
  customEmails: load('crm_customEmails', []),
  campaigns: load('crm_campaigns', []),
  customFieldDefs: load('crm_customFieldDefs', [
    { id: 'cf-1', name: 'Investment Stage', type: 'select', options: ['Seed', 'Series A', 'Series B', 'Growth'] },
    { id: 'cf-2', name: 'Sector Focus', type: 'text', options: [] },
    { id: 'cf-3', name: 'Check Size', type: 'text', options: [] },
  ]),
  builtInTemplates,
};

/* ── reducer ─────────────────────────────────────────────────── */
function reducer(state, action) {
  switch (action.type) {
    /* investors */
    case 'ADD_INVESTOR':
      return { ...state, investors: [...state.investors, action.payload] };
    case 'UPDATE_INVESTOR':
      return {
        ...state,
        investors: state.investors.map((i) =>
          i.id === action.payload.id ? { ...i, ...action.payload } : i
        ),
      };
    case 'DELETE_INVESTOR':
      return {
        ...state,
        investors: state.investors.filter((i) => i.id !== action.payload),
      };

    /* tasks */
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id ? { ...t, ...action.payload } : t
        ),
      };
    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter((t) => t.id !== action.payload) };

    /* debts */
    case 'ADD_DEBT':
      return { ...state, debts: [...state.debts, action.payload] };
    case 'UPDATE_DEBT':
      return {
        ...state,
        debts: state.debts.map((d) =>
          d.id === action.payload.id ? { ...d, ...action.payload } : d
        ),
      };
    case 'DELETE_DEBT':
      return { ...state, debts: state.debts.filter((d) => d.id !== action.payload) };

    /* custom emails (saved templates) */
    case 'ADD_CUSTOM_EMAIL':
      return { ...state, customEmails: [...state.customEmails, action.payload] };
    case 'UPDATE_CUSTOM_EMAIL':
      return {
        ...state,
        customEmails: state.customEmails.map((e) =>
          e.id === action.payload.id ? { ...e, ...action.payload } : e
        ),
      };
    case 'DELETE_CUSTOM_EMAIL':
      return {
        ...state,
        customEmails: state.customEmails.filter((e) => e.id !== action.payload),
      };

    /* campaigns */
    case 'ADD_CAMPAIGN':
      return { ...state, campaigns: [...state.campaigns, action.payload] };
    case 'UPDATE_CAMPAIGN':
      return {
        ...state,
        campaigns: state.campaigns.map((c) =>
          c.id === action.payload.id ? { ...c, ...action.payload } : c
        ),
      };
    case 'DELETE_CAMPAIGN':
      return {
        ...state,
        campaigns: state.campaigns.filter((c) => c.id !== action.payload),
      };

    /* custom field definitions */
    case 'ADD_FIELD_DEF':
      return { ...state, customFieldDefs: [...state.customFieldDefs, action.payload] };
    case 'UPDATE_FIELD_DEF':
      return {
        ...state,
        customFieldDefs: state.customFieldDefs.map((f) =>
          f.id === action.payload.id ? { ...f, ...action.payload } : f
        ),
      };
    case 'DELETE_FIELD_DEF':
      return {
        ...state,
        customFieldDefs: state.customFieldDefs.filter((f) => f.id !== action.payload),
      };

    default:
      return state;
  }
}

/* ── provider ────────────────────────────────────────────────── */
export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    localStorage.setItem('crm_investors', JSON.stringify(state.investors));
    localStorage.setItem('crm_tasks', JSON.stringify(state.tasks));
    localStorage.setItem('crm_debts', JSON.stringify(state.debts));
    localStorage.setItem('crm_customEmails', JSON.stringify(state.customEmails));
    localStorage.setItem('crm_campaigns', JSON.stringify(state.campaigns));
    localStorage.setItem('crm_customFieldDefs', JSON.stringify(state.customFieldDefs));
  }, [state]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
