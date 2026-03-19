export const SOURCES = [
  'Appel entrant',
  'Formulaire web',
  'Bouche-à-oreille',
  'Réseaux sociaux',
];

export const DIPLOMES = [
  'CAP',
  'BEP',
  'Bac Pro',
  'BTS',
  'Licence',
  'Master',
  'Autre',
];

export const FINANCEMENTS = [
  'CPF',
  'Employeur',
  'Pôle Emploi / France Travail',
  'Autofinancement',
  'Non défini',
];

export const STATUTS_FINANCEMENT = ['Clair', 'En cours', 'Non défini'];

export const NIVEAUX_ETUDES = [
  'Sans diplôme',
  'CAP / BEP',
  'Baccalauréat',
  'Bac +2',
  'Bac +3',
  'Bac +4',
  'Bac +5 et plus',
];

export const PIPELINE_COLUMNS = [
  { id: 'nouveau', label: 'Nouveau contact', color: 'bg-gray-100', textColor: 'text-gray-700', dotColor: 'bg-gray-400' },
  { id: 'entretien1_planifie', label: 'Entretien 1 planifié', color: 'bg-blue-50', textColor: 'text-blue-700', dotColor: 'bg-blue-400' },
  { id: 'entretien1_realise', label: 'Entretien 1 réalisé', color: 'bg-indigo-50', textColor: 'text-indigo-700', dotColor: 'bg-indigo-400' },
  { id: 'entretien2_necessaire', label: 'Entretien 2 nécessaire', color: 'bg-amber-50', textColor: 'text-amber-700', dotColor: 'bg-amber-400' },
  { id: 'entretien2_realise', label: 'Entretien 2 réalisé', color: 'bg-purple-50', textColor: 'text-purple-700', dotColor: 'bg-purple-400' },
  { id: 'valide', label: 'Admis / Stagiaire', color: 'bg-green-50', textColor: 'text-green-700', dotColor: 'bg-green-400' },
  { id: 'abandonne', label: 'Abandonné / Non éligible', color: 'bg-red-50', textColor: 'text-red-700', dotColor: 'bg-red-400' },
];

export const RESULTATS_ENTRETIEN = [
  'Diplôme et financement clairs → Inscription',
  'Diplôme ou financement non clair → Entretien 2 requis (escalade)',
  'Prospect non éligible',
  'Prospect souhaite réfléchir',
];

export const STATUTS_STAGIAIRE = [
  'En cours',
  'Livret 1',
  'Livret 2',
  'Prêt pour jury',
  'Jury planifié',
  'Jury passé',
  'Diplômé',
  'Validation partielle',
  'Abandon',
];

export const PARCOURS_VAE_COLUMNS = [
  { id: 'livret1_redaction', label: 'Dossier de recevabilité (Livret 1)', color: 'bg-slate-50', textColor: 'text-slate-700', dotColor: 'bg-slate-400' },
  { id: 'livret1_depose', label: 'Livret 1 déposé', color: 'bg-blue-50', textColor: 'text-blue-700', dotColor: 'bg-blue-400' },
  { id: 'livret1_valide', label: 'Livret 1 validé', color: 'bg-cyan-50', textColor: 'text-cyan-700', dotColor: 'bg-cyan-400' },
  { id: 'livret2_redaction', label: 'Rédaction Livret 2', color: 'bg-indigo-50', textColor: 'text-indigo-700', dotColor: 'bg-indigo-400' },
  { id: 'livret2_finalise', label: 'Livret 2 finalisé', color: 'bg-violet-50', textColor: 'text-violet-700', dotColor: 'bg-violet-400' },
  { id: 'jury_planifie', label: 'Jury planifié', color: 'bg-amber-50', textColor: 'text-amber-700', dotColor: 'bg-amber-400' },
  { id: 'jury_passe', label: 'Jury passé — En attente résultat', color: 'bg-orange-50', textColor: 'text-orange-700', dotColor: 'bg-orange-400' },
  { id: 'diplome', label: '✅ Diplômé', color: 'bg-green-50', textColor: 'text-green-700', dotColor: 'bg-green-400' },
  { id: 'validation_partielle', label: '⚠️ Validation partielle', color: 'bg-yellow-50', textColor: 'text-yellow-700', dotColor: 'bg-yellow-400' },
  { id: 'non_valide', label: '❌ Non validé / Abandon', color: 'bg-red-50', textColor: 'text-red-700', dotColor: 'bg-red-400' },
];

export const RESULTATS_JURY = [
  'Validation totale',
  'Validation partielle',
  'Non validé',
  'En attente',
];

export const STATUTS_RELANCE = ['À faire', 'Réalisée', 'Sans réponse'];

export const QUESTIONS_SATISFACTION = [
  { id: 'q1', question: "Comment évaluez-vous l'accompagnement reçu ?", type: 'stars', max: 5 },
  { id: 'q2', question: "Votre formateur référent était-il disponible et à l'écoute ?", type: 'stars', max: 5 },
  { id: 'q3', question: "La plateforme interne était-elle facile d'utilisation ?", type: 'stars', max: 5 },
  { id: 'q4', question: "Recommanderiez-vous notre organisme ?", type: 'nps', max: 10 },
  { id: 'q5', question: "Commentaires libres", type: 'text' },
];
