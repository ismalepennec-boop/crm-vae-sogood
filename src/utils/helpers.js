export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatTime = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const isToday = (dateStr) => {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  const today = new Date();
  return date.toDateString() === today.toDateString();
};

export const daysSince = (dateStr) => {
  if (!dateStr) return 0;
  const date = new Date(dateStr);
  const today = new Date();
  const diff = today - date;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
};

export const getStatusLabel = (statut) => {
  const labels = {
    nouveau: 'Nouveau contact',
    entretien1_planifie: 'Entretien 1 planifié',
    entretien1_realise: 'Entretien 1 réalisé',
    entretien2_necessaire: 'Entretien 2 nécessaire',
    entretien2_realise: 'Entretien 2 réalisé',
    valide: 'Admis / Stagiaire',
    abandonne: 'Abandonné / Non éligible',
    converti: 'Converti en stagiaire',
  };
  return labels[statut] || statut;
};

export const getStatusColor = (statut) => {
  const colors = {
    nouveau: 'bg-gray-100 text-gray-700',
    entretien1_planifie: 'bg-blue-100 text-blue-700',
    entretien1_realise: 'bg-indigo-100 text-indigo-700',
    entretien2_necessaire: 'bg-amber-100 text-amber-700',
    entretien2_realise: 'bg-purple-100 text-purple-700',
    valide: 'bg-green-100 text-green-700',
    abandonne: 'bg-red-100 text-red-700',
    converti: 'bg-teal-100 text-teal-700',
  };
  return colors[statut] || 'bg-gray-100 text-gray-700';
};

export const getStagiaireStatusColor = (statut) => {
  const colors = {
    'En cours': 'bg-blue-100 text-blue-700',
    'Livret 1': 'bg-slate-100 text-slate-700',
    'Livret 2': 'bg-indigo-100 text-indigo-700',
    'Prêt pour jury': 'bg-violet-100 text-violet-700',
    'Jury planifié': 'bg-amber-100 text-amber-700',
    'Jury passé': 'bg-orange-100 text-orange-700',
    'Diplômé': 'bg-green-100 text-green-700',
    'Validation partielle': 'bg-yellow-100 text-yellow-700',
    'Abandon': 'bg-red-100 text-red-700',
  };
  return colors[statut] || 'bg-gray-100 text-gray-700';
};

export const getRelativeTime = (dateStr) => {
  if (!dateStr) return '';
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now - date;
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMs < 0) {
    const futureDays = Math.abs(diffDays);
    if (futureDays === 0) return "Aujourd'hui";
    if (futureDays === 1) return 'Demain';
    return `Dans ${futureDays}j`;
  }
  if (diffMinutes < 1) return "À l'instant";
  if (diffMinutes < 60) return `Il y a ${diffMinutes}min`;
  if (diffHours < 24) return `Il y a ${diffHours}h`;
  if (diffDays < 30) return `Il y a ${diffDays}j`;
  return `Il y a ${Math.floor(diffDays / 30)} mois`;
};

export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};
