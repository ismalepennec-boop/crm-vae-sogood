import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { generateId } from '../utils/helpers';
import {
  initialProspects, initialEntretiens, initialNotifications,
  initialStagiaires, initialTimelineEvents, initialPlateformeData,
  initialJurys, initialQuestionnaires, initialRelances,
} from '../data/mockData';
import { conseillers } from '../data/conseillers';
import { formateurs } from '../data/formateurs';

const CRMContext = createContext();

const STORAGE_KEYS = {
  prospects: 'crm_vae_prospects',
  entretiens: 'crm_vae_entretiens',
  notifications: 'crm_vae_notifications',
  stagiaires: 'crm_vae_stagiaires',
  timelineEvents: 'crm_vae_timeline',
  plateformeData: 'crm_vae_plateforme',
  jurys: 'crm_vae_jurys',
  questionnaires: 'crm_vae_questionnaires',
  relances: 'crm_vae_relances',
};

const loadFromStorage = (key, fallback) => {
  try {
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    console.error(`Erreur chargement ${key}:`, e);
  }
  return fallback;
};

const saveToStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error(`Erreur sauvegarde ${key}:`, e);
  }
};

const initialState = {
  prospects: loadFromStorage(STORAGE_KEYS.prospects, initialProspects),
  entretiens: loadFromStorage(STORAGE_KEYS.entretiens, initialEntretiens),
  notifications: loadFromStorage(STORAGE_KEYS.notifications, initialNotifications),
  stagiaires: loadFromStorage(STORAGE_KEYS.stagiaires, initialStagiaires),
  timelineEvents: loadFromStorage(STORAGE_KEYS.timelineEvents, initialTimelineEvents),
  plateformeData: loadFromStorage(STORAGE_KEYS.plateformeData, initialPlateformeData),
  jurys: loadFromStorage(STORAGE_KEYS.jurys, initialJurys),
  questionnaires: loadFromStorage(STORAGE_KEYS.questionnaires, initialQuestionnaires),
  relances: loadFromStorage(STORAGE_KEYS.relances, initialRelances),
};

const crmReducer = (state, action) => {
  switch (action.type) {
    // ===== PROSPECTS =====
    case 'ADD_PROSPECT': {
      const newProspect = {
        ...action.payload,
        id: generateId(),
        dateCreation: new Date().toISOString(),
        statut: 'nouveau',
      };
      const notification = {
        id: generateId(),
        type: 'nouveau_prospect',
        message: `Nouveau prospect ajouté : ${newProspect.prenom} ${newProspect.nom}`,
        date: new Date().toISOString(),
        lu: false,
        prospectId: newProspect.id,
      };
      return {
        ...state,
        prospects: [...state.prospects, newProspect],
        notifications: [notification, ...state.notifications],
      };
    }
    case 'UPDATE_PROSPECT':
      return {
        ...state,
        prospects: state.prospects.map((p) =>
          p.id === action.payload.id ? { ...p, ...action.payload.updates } : p
        ),
      };
    case 'DELETE_PROSPECT':
      return {
        ...state,
        prospects: state.prospects.filter((p) => p.id !== action.payload),
        entretiens: state.entretiens.filter((e) => e.prospectId !== action.payload),
      };
    case 'MOVE_PROSPECT': {
      const { id, newStatut } = action.payload;
      return {
        ...state,
        prospects: state.prospects.map((p) =>
          p.id === id ? { ...p, statut: newStatut } : p
        ),
      };
    }

    // ===== ENTRETIENS =====
    case 'ADD_ENTRETIEN': {
      const newEntretien = { ...action.payload, id: generateId() };
      const prospect = state.prospects.find((p) => p.id === newEntretien.prospectId);
      const notification = {
        id: generateId(),
        type: 'nouvel_entretien',
        message: `Entretien planifié pour ${prospect ? `${prospect.prenom} ${prospect.nom}` : 'un prospect'}`,
        date: new Date().toISOString(),
        lu: false,
        prospectId: newEntretien.prospectId,
      };
      return {
        ...state,
        entretiens: [...state.entretiens, newEntretien],
        notifications: [notification, ...state.notifications],
      };
    }
    case 'UPDATE_ENTRETIEN': {
      const updatedEntretiens = state.entretiens.map((e) =>
        e.id === action.payload.id ? { ...e, ...action.payload.updates } : e
      );
      const updatedEntretien = updatedEntretiens.find((e) => e.id === action.payload.id);
      let updatedProspects = state.prospects;
      let updatedNotifications = state.notifications;

      if (
        action.payload.updates.resultat ===
        'Diplôme ou financement non clair → Entretien 2 requis (escalade)'
      ) {
        updatedProspects = state.prospects.map((p) =>
          p.id === updatedEntretien?.prospectId
            ? { ...p, statut: 'entretien2_necessaire' }
            : p
        );
        const prospect = state.prospects.find((p) => p.id === updatedEntretien?.prospectId);
        updatedNotifications = [{
          id: generateId(),
          type: 'escalade',
          message: `Escalade : entretien 2 requis pour ${prospect ? `${prospect.prenom} ${prospect.nom}` : 'un prospect'}`,
          date: new Date().toISOString(),
          lu: false,
          prospectId: updatedEntretien?.prospectId,
        }, ...state.notifications];
      }

      return {
        ...state,
        entretiens: updatedEntretiens,
        prospects: updatedProspects,
        notifications: updatedNotifications,
      };
    }

    // ===== NOTIFICATIONS =====
    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.payload ? { ...n, lu: true } : n
        ),
      };
    case 'MARK_ALL_NOTIFICATIONS_READ':
      return {
        ...state,
        notifications: state.notifications.map((n) => ({ ...n, lu: true })),
      };
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [{ ...action.payload, id: generateId(), date: new Date().toISOString() }, ...state.notifications],
      };

    // ===== STAGIAIRES =====
    case 'ADD_STAGIAIRE': {
      const newStagiaire = { ...action.payload, id: generateId(), dateCreation: new Date().toISOString() };
      // Mark prospect as converted
      const convertedProspects = state.prospects.map((p) =>
        p.id === newStagiaire.prospectId ? { ...p, statut: 'converti' } : p
      );
      // Create admission timeline event
      const timelineEvent = {
        id: generateId(),
        stagiaireId: newStagiaire.id,
        type: 'admission',
        date: new Date().toISOString(),
        titre: 'Admission validée',
        description: `Conversion en stagiaire — diplôme préparé : ${newStagiaire.diplomePrepare}`,
      };
      return {
        ...state,
        stagiaires: [...state.stagiaires, newStagiaire],
        prospects: convertedProspects,
        timelineEvents: [...state.timelineEvents, timelineEvent],
      };
    }
    case 'UPDATE_STAGIAIRE':
      return {
        ...state,
        stagiaires: state.stagiaires.map((s) =>
          s.id === action.payload.id ? { ...s, ...action.payload.updates } : s
        ),
      };
    case 'MOVE_STAGIAIRE':
      return {
        ...state,
        stagiaires: state.stagiaires.map((s) =>
          s.id === action.payload.id ? { ...s, statutParcours: action.payload.newStatut } : s
        ),
      };
    case 'CONVERT_PROSPECT': {
      const { prospectId, stagiaireData } = action.payload;
      const prospect = state.prospects.find(p => p.id === prospectId);
      const newStagiaire = {
        id: generateId(),
        prospectId,
        nom: prospect.nom,
        prenom: prospect.prenom,
        telephone: prospect.telephone,
        email: prospect.email,
        diplomePrepare: prospect.diplomeVise,
        niveauEtudes: prospect.niveauEtudes,
        experience: prospect.experience,
        statutGlobal: 'En cours',
        statutParcours: 'livret1_redaction',
        dateCreation: new Date().toISOString(),
        ...stagiaireData,
      };
      const timelineEvent = {
        id: generateId(),
        stagiaireId: newStagiaire.id,
        type: 'admission',
        date: new Date().toISOString(),
        titre: 'Admission validée',
        description: `Conversion en stagiaire — diplôme préparé : ${newStagiaire.diplomePrepare}`,
      };
      const notif = {
        id: generateId(),
        type: 'conversion',
        message: `✅ ${prospect.prenom} ${prospect.nom} converti en stagiaire`,
        date: new Date().toISOString(),
        lu: false,
        prospectId,
      };
      // Also add prior entretien events to timeline
      const priorEvents = state.entretiens
        .filter(e => e.prospectId === prospectId && e.resultat)
        .map(e => ({
          id: generateId(),
          stagiaireId: newStagiaire.id,
          type: 'entretien',
          date: e.date,
          titre: `${e.type} réalisé`,
          description: e.resultat || '',
        }));
      // Add contact event
      const contactEvent = {
        id: generateId(),
        stagiaireId: newStagiaire.id,
        type: 'contact',
        date: prospect.dateCreation,
        titre: 'Premier contact',
        description: `${prospect.source} — ${prospect.diplomeVise}`,
      };
      return {
        ...state,
        stagiaires: [...state.stagiaires, newStagiaire],
        prospects: state.prospects.map(p => p.id === prospectId ? { ...p, statut: 'converti' } : p),
        timelineEvents: [...state.timelineEvents, contactEvent, ...priorEvents, timelineEvent],
        notifications: [notif, ...state.notifications],
      };
    }

    // ===== TIMELINE =====
    case 'ADD_TIMELINE_EVENT':
      return {
        ...state,
        timelineEvents: [...state.timelineEvents, { ...action.payload, id: generateId() }],
      };

    // ===== JURYS =====
    case 'ADD_JURY':
      return {
        ...state,
        jurys: [...state.jurys, { ...action.payload, id: generateId() }],
      };
    case 'UPDATE_JURY':
      return {
        ...state,
        jurys: state.jurys.map((j) =>
          j.id === action.payload.id ? { ...j, ...action.payload.updates } : j
        ),
      };
    case 'UPDATE_JURY_RESULTAT': {
      const { juryId, stagiaireId, resultat, blocsValides, blocsManquants, notes } = action.payload;
      let newStagiaires = state.stagiaires;
      let newNotifications = state.notifications;
      let newQuestionnaires = state.questionnaires;
      let newRelances = state.relances;
      let newTimelineEvents = state.timelineEvents;
      const stagiaire = state.stagiaires.find(s => s.id === stagiaireId);
      const stagName = stagiaire ? `${stagiaire.prenom} ${stagiaire.nom}` : 'Stagiaire';

      if (resultat === 'Validation totale') {
        newStagiaires = state.stagiaires.map(s => s.id === stagiaireId
          ? { ...s, statutGlobal: 'Diplômé', statutParcours: 'diplome' } : s);
        newNotifications = [{
          id: generateId(), type: 'diplome',
          message: `🎉 ${stagName} a obtenu son diplôme !`,
          date: new Date().toISOString(), lu: false,
        }, ...newNotifications];
        // Create questionnaire
        newQuestionnaires = [...newQuestionnaires, {
          id: generateId(), stagiaireId, dateCreation: new Date().toISOString(),
          statut: 'Non envoyé', reponses: {},
        }];
        // Create relances
        const now = new Date();
        const r3 = new Date(now); r3.setMonth(r3.getMonth() + 3);
        const r6 = new Date(now); r6.setMonth(r6.getMonth() + 6);
        const r12 = new Date(now); r12.setMonth(r12.getMonth() + 12);
        newRelances = [...newRelances,
          { id: generateId(), stagiaireId, type: '3 mois', dateEcheance: r3.toISOString(), statut: 'À faire', situationPro: '' },
          { id: generateId(), stagiaireId, type: '6 mois', dateEcheance: r6.toISOString(), statut: 'À faire', situationPro: '' },
          { id: generateId(), stagiaireId, type: '12 mois', dateEcheance: r12.toISOString(), statut: 'À faire', situationPro: '' },
        ];
        newTimelineEvents = [...newTimelineEvents, {
          id: generateId(), stagiaireId, type: 'diplome',
          date: new Date().toISOString(), titre: 'Diplôme obtenu !',
          description: 'Validation totale — félicitations !',
        }];
      } else if (resultat === 'Validation partielle') {
        newStagiaires = state.stagiaires.map(s => s.id === stagiaireId
          ? { ...s, statutGlobal: 'Validation partielle', statutParcours: 'validation_partielle', blocsManquants: blocsManquants || [] } : s);
        newNotifications = [{
          id: generateId(), type: 'validation_partielle',
          message: `⚠️ Validation partielle pour ${stagName} — blocs à repasser`,
          date: new Date().toISOString(), lu: false,
        }, ...newNotifications];
        newTimelineEvents = [...newTimelineEvents, {
          id: generateId(), stagiaireId, type: 'jury',
          date: new Date().toISOString(), titre: 'Résultat : validation partielle',
          description: `Blocs à repasser : ${(blocsManquants || []).join(', ')}`,
        }];
      } else if (resultat === 'Non validé') {
        newStagiaires = state.stagiaires.map(s => s.id === stagiaireId
          ? { ...s, statutGlobal: 'Abandon', statutParcours: 'non_valide' } : s);
        newNotifications = [{
          id: generateId(), type: 'non_valide',
          message: `❌ ${stagName} n'a pas été validé au jury`,
          date: new Date().toISOString(), lu: false,
        }, ...newNotifications];
      }

      const updatedJurys = state.jurys.map(j => {
        if (j.id !== juryId) return j;
        return {
          ...j,
          candidats: j.candidats.map(c =>
            c.stagiaireId === stagiaireId
              ? { ...c, resultat, blocsValides: blocsValides || c.blocsValides, blocsManquants: blocsManquants || c.blocsManquants, notes: notes !== undefined ? notes : c.notes }
              : c
          ),
        };
      });

      return {
        ...state,
        jurys: updatedJurys,
        stagiaires: newStagiaires,
        notifications: newNotifications,
        questionnaires: newQuestionnaires,
        relances: newRelances,
        timelineEvents: newTimelineEvents,
      };
    }

    // ===== QUESTIONNAIRES =====
    case 'UPDATE_QUESTIONNAIRE':
      return {
        ...state,
        questionnaires: state.questionnaires.map(q =>
          q.id === action.payload.id ? { ...q, ...action.payload.updates } : q
        ),
      };
    case 'ADD_QUESTIONNAIRE':
      return {
        ...state,
        questionnaires: [...state.questionnaires, { ...action.payload, id: generateId() }],
      };

    // ===== RELANCES =====
    case 'UPDATE_RELANCE':
      return {
        ...state,
        relances: state.relances.map(r =>
          r.id === action.payload.id ? { ...r, ...action.payload.updates } : r
        ),
      };

    // ===== RESET =====
    case 'RESET_DATA':
      Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
      return {
        prospects: initialProspects,
        entretiens: initialEntretiens,
        notifications: initialNotifications,
        stagiaires: initialStagiaires,
        timelineEvents: initialTimelineEvents,
        plateformeData: initialPlateformeData,
        jurys: initialJurys,
        questionnaires: initialQuestionnaires,
        relances: initialRelances,
      };

    default:
      return state;
  }
};

export const CRMProvider = ({ children }) => {
  const [state, dispatch] = useReducer(crmReducer, initialState);

  useEffect(() => { saveToStorage(STORAGE_KEYS.prospects, state.prospects); }, [state.prospects]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.entretiens, state.entretiens); }, [state.entretiens]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.notifications, state.notifications); }, [state.notifications]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.stagiaires, state.stagiaires); }, [state.stagiaires]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.timelineEvents, state.timelineEvents); }, [state.timelineEvents]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.plateformeData, state.plateformeData); }, [state.plateformeData]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.jurys, state.jurys); }, [state.jurys]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.questionnaires, state.questionnaires); }, [state.questionnaires]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.relances, state.relances); }, [state.relances]);

  const actions = {
    addProspect: (prospect) => dispatch({ type: 'ADD_PROSPECT', payload: prospect }),
    updateProspect: (id, updates) => dispatch({ type: 'UPDATE_PROSPECT', payload: { id, updates } }),
    deleteProspect: (id) => dispatch({ type: 'DELETE_PROSPECT', payload: id }),
    moveProspect: (id, newStatut) => dispatch({ type: 'MOVE_PROSPECT', payload: { id, newStatut } }),
    addEntretien: (entretien) => dispatch({ type: 'ADD_ENTRETIEN', payload: entretien }),
    updateEntretien: (id, updates) => dispatch({ type: 'UPDATE_ENTRETIEN', payload: { id, updates } }),
    markNotificationRead: (id) => dispatch({ type: 'MARK_NOTIFICATION_READ', payload: id }),
    markAllNotificationsRead: () => dispatch({ type: 'MARK_ALL_NOTIFICATIONS_READ' }),
    addNotification: (notification) => dispatch({ type: 'ADD_NOTIFICATION', payload: notification }),
    addStagiaire: (stagiaire) => dispatch({ type: 'ADD_STAGIAIRE', payload: stagiaire }),
    updateStagiaire: (id, updates) => dispatch({ type: 'UPDATE_STAGIAIRE', payload: { id, updates } }),
    moveStagiaire: (id, newStatut) => dispatch({ type: 'MOVE_STAGIAIRE', payload: { id, newStatut } }),
    convertProspect: (prospectId, stagiaireData) => dispatch({ type: 'CONVERT_PROSPECT', payload: { prospectId, stagiaireData } }),
    addTimelineEvent: (event) => dispatch({ type: 'ADD_TIMELINE_EVENT', payload: event }),
    addJury: (jury) => dispatch({ type: 'ADD_JURY', payload: jury }),
    updateJury: (id, updates) => dispatch({ type: 'UPDATE_JURY', payload: { id, updates } }),
    updateJuryResultat: (payload) => dispatch({ type: 'UPDATE_JURY_RESULTAT', payload }),
    updateQuestionnaire: (id, updates) => dispatch({ type: 'UPDATE_QUESTIONNAIRE', payload: { id, updates } }),
    addQuestionnaire: (q) => dispatch({ type: 'ADD_QUESTIONNAIRE', payload: q }),
    updateRelance: (id, updates) => dispatch({ type: 'UPDATE_RELANCE', payload: { id, updates } }),
    resetData: () => dispatch({ type: 'RESET_DATA' }),
  };

  const value = {
    ...state,
    conseillers,
    formateurs,
    ...actions,
  };

  return <CRMContext.Provider value={value}>{children}</CRMContext.Provider>;
};

export const useCRM = () => {
  const context = useContext(CRMContext);
  if (!context) throw new Error('useCRM doit être utilisé dans un CRMProvider');
  return context;
};

export default CRMContext;
