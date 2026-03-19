import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Calendar, Clock, User, FileText, ChevronDown, ChevronUp, Mic } from 'lucide-react';
import Header from '../components/Header';
import { useCRM } from '../context/CRMContext';
import { formatDateTime, formatDate, isToday } from '../utils/helpers';
import { RESULTATS_ENTRETIEN } from '../data/constants';

const TABS = [
  { id: 'tous', label: 'Tous' },
  { id: 'avenir', label: 'À venir' },
  { id: 'aujourdhui', label: "Aujourd'hui" },
  { id: 'passes', label: 'Passés' },
];

const Entretiens = () => {
  const { entretiens, prospects, conseillers, updateEntretien } = useCRM();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('tous');
  const [expandedId, setExpandedId] = useState(null);
  const [editNotes, setEditNotes] = useState({});
  const [editResultats, setEditResultats] = useState({});

  const now = new Date();

  const getProspect = (prospectId) => prospects.find((p) => p.id === prospectId);
  const getConseiller = (conseillerId) => conseillers.find((c) => c.id === conseillerId);

  const isUpcoming = (dateStr) => new Date(dateStr) > now;
  const isPast = (dateStr) => new Date(dateStr) <= now;

  const filteredEntretiens = useMemo(() => {
    let result = [...entretiens];

    switch (activeTab) {
      case 'avenir':
        result = result.filter((e) => isUpcoming(e.date));
        break;
      case 'aujourdhui':
        result = result.filter((e) => isToday(e.date));
        break;
      case 'passes':
        result = result.filter((e) => isPast(e.date) && !isToday(e.date));
        break;
      default:
        break;
    }

    // Sort: upcoming first (asc), then past (desc)
    const upcoming = result.filter((e) => isUpcoming(e.date)).sort((a, b) => new Date(a.date) - new Date(b.date));
    const past = result.filter((e) => !isUpcoming(e.date)).sort((a, b) => new Date(b.date) - new Date(a.date));

    return [...upcoming, ...past];
  }, [entretiens, activeTab]);

  const toggleExpand = (id) => {
    if (expandedId === id) {
      setExpandedId(null);
    } else {
      setExpandedId(id);
      // Initialize edit state for this entretien
      const entretien = entretiens.find((e) => e.id === id);
      if (entretien) {
        setEditNotes((prev) => ({ ...prev, [id]: entretien.notes || '' }));
        setEditResultats((prev) => ({ ...prev, [id]: entretien.resultat || '' }));
      }
    }
  };

  const handleSave = (id) => {
    const updates = {};
    if (editNotes[id] !== undefined) updates.notes = editNotes[id];
    if (editResultats[id] !== undefined && editResultats[id] !== '') {
      updates.resultat = editResultats[id];
    }
    updateEntretien(id, updates);
  };

  const handleNotesBlur = (id) => {
    if (editNotes[id] !== undefined) {
      updateEntretien(id, { notes: editNotes[id] });
    }
  };

  const handleResultatChange = (id, value) => {
    setEditResultats((prev) => ({ ...prev, [id]: value }));
  };

  const getStatusBadge = (entretien) => {
    if (isUpcoming(entretien.date)) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
          <Clock className="w-3 h-3" />
          À venir
        </span>
      );
    }
    if (entretien.resultat) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
          <FileText className="w-3 h-3" />
          {entretien.resultat.length > 40 ? entretien.resultat.substring(0, 40) + '...' : entretien.resultat}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
        <Clock className="w-3 h-3" />
        En attente de résultat
      </span>
    );
  };

  const getTypeBadge = (type) => {
    const isType1 = type === 'Entretien 1';
    return (
      <span
        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
          isType1 ? 'bg-indigo-100 text-indigo-700' : 'bg-purple-100 text-purple-700'
        }`}
      >
        {type}
      </span>
    );
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header title="Entretiens" subtitle={`${entretiens.length} entretien${entretiens.length > 1 ? 's' : ''} au total`} />

      <div className="flex-1 overflow-auto p-6">
        {/* Top bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <Link
            to="/entretiens/nouveau"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            Planifier un entretien
          </Link>
        </div>

        {/* Entretiens list */}
        <div className="flex flex-col gap-4">
          {filteredEntretiens.map((entretien) => {
            const prospect = getProspect(entretien.prospectId);
            const conseiller = getConseiller(entretien.conseillerId);
            const isExpanded = expandedId === entretien.id;

            return (
              <div key={entretien.id} className="bg-white rounded-xl shadow-sm border p-6">
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    {prospect ? (
                      <Link
                        to={`/prospects/${prospect.id}`}
                        className="text-base font-semibold text-gray-900 hover:text-blue-600 transition-colors"
                      >
                        {prospect.prenom} {prospect.nom}
                      </Link>
                    ) : (
                      <span className="text-base font-semibold text-gray-400">Prospect inconnu</span>
                    )}
                    {getTypeBadge(entretien.type)}
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    {getStatusBadge(entretien)}
                  </div>
                </div>

                {/* Date and conseiller row */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-sm text-gray-600 mb-3">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span>{formatDate(entretien.date)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span>
                      {new Date(entretien.date).toLocaleTimeString('fr-FR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  {conseiller && (
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-medium">
                        {conseiller.avatar}
                      </div>
                      <span>{conseiller.nom}</span>
                    </div>
                  )}
                </div>

                {/* Expand/collapse button */}
                <button
                  onClick={() => toggleExpand(entretien.id)}
                  className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 transition-colors mt-1"
                >
                  {isExpanded ? (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      Masquer les détails
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      Afficher les détails
                    </>
                  )}
                </button>

                {/* Expandable section */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-gray-200 space-y-5">
                    {/* Notes */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        <FileText className="w-4 h-4 inline mr-1" />
                        Notes
                      </label>
                      <textarea
                        value={editNotes[entretien.id] ?? entretien.notes ?? ''}
                        onChange={(e) => setEditNotes((prev) => ({ ...prev, [entretien.id]: e.target.value }))}
                        onBlur={() => handleNotesBlur(entretien.id)}
                        rows={3}
                        className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-vertical text-sm"
                        placeholder="Ajouter des notes..."
                      />
                    </div>

                    {/* Compte-rendu automatique */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        <Mic className="w-4 h-4 inline mr-1" />
                        Compte-rendu automatique
                      </label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                        <button
                          type="button"
                          className="inline-flex items-center gap-2 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
                          onClick={() => {}}
                        >
                          <Mic className="w-4 h-4" />
                          Lancer l'enregistrement
                        </button>
                        <p className="text-xs text-gray-400 mt-3">
                          La transcription automatique sera disponible prochainement
                        </p>
                      </div>
                    </div>

                    {/* Résultat */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Résultat de l'entretien
                      </label>
                      <select
                        value={editResultats[entretien.id] ?? entretien.resultat ?? ''}
                        onChange={(e) => handleResultatChange(entretien.id, e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                      >
                        <option value="">Sélectionner un résultat</option>
                        {RESULTATS_ENTRETIEN.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Save button */}
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleSave(entretien.id)}
                        className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                      >
                        Enregistrer
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {filteredEntretiens.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              Aucun entretien trouvé pour ce filtre.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Entretiens;
