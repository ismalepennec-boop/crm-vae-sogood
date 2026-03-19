import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Save } from 'lucide-react';
import Header from '../components/Header';
import { useCRM } from '../context/CRMContext';
import { formatDate } from '../utils/helpers';

const RESULTATS_JURY = ['Validation totale', 'Validation partielle', 'Non validé', 'En attente'];

const STATUT_COLORS = {
  'À venir': 'bg-blue-100 text-blue-700',
  'En cours': 'bg-amber-100 text-amber-700',
  'Terminé': 'bg-green-100 text-green-700',
};

const MODALITE_COLORS = {
  'Présentiel': 'bg-indigo-100 text-indigo-700',
  'Distanciel': 'bg-cyan-100 text-cyan-700',
};

const JuryDetail = () => {
  const { id } = useParams();
  const { jurys, stagiaires, updateJury, updateJuryResultat } = useCRM();

  const jury = (jurys || []).find((j) => j.id === id);

  // Local state for each candidat's editable fields
  const [candidatData, setCandidatData] = useState(() => {
    if (!jury) return {};
    const data = {};
    (jury.candidats || []).forEach((c) => {
      data[c.stagiaireId] = {
        resultat: c.resultat || 'En attente',
        blocsValides: (c.blocsValides || []).join(', '),
        blocsManquants: (c.blocsManquants || []).join(', '),
        notes: c.notes || '',
      };
    });
    return data;
  });

  if (!jury) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="Jury non trouvé" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500 text-lg mb-4">Ce jury n'existe pas ou a été supprimé.</p>
            <Link to="/jurys" className="text-blue-600 hover:underline font-medium">
              Retour à la liste des jurys
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleMarkTermine = () => {
    updateJury(id, { statut: 'Terminé' });
  };

  const handleFieldChange = (stagiaireId, field, value) => {
    setCandidatData((prev) => ({
      ...prev,
      [stagiaireId]: {
        ...prev[stagiaireId],
        [field]: value,
      },
    }));
  };

  const handleSaveCandidat = (stagiaireId) => {
    const data = candidatData[stagiaireId];
    if (!data) return;

    const blocsValides = data.blocsValides
      ? data.blocsValides.split(',').map((b) => b.trim()).filter(Boolean)
      : [];
    const blocsManquants = data.blocsManquants
      ? data.blocsManquants.split(',').map((b) => b.trim()).filter(Boolean)
      : [];

    updateJuryResultat({
      juryId: id,
      stagiaireId,
      resultat: data.resultat,
      blocsValides,
      blocsManquants,
      notes: data.notes,
    });
  };

  const getStagiaire = (stagiaireId) => {
    return (stagiaires || []).find((s) => s.id === stagiaireId);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header title="Détail du jury" subtitle={`Jury du ${formatDate(jury.date)}`} />

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Back link */}
          <Link
            to="/jurys"
            className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour aux jurys
          </Link>

          {/* Top section */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{formatDate(jury.date)}</h2>
                <p className="text-gray-600 mb-3">{jury.lieu || '—'}</p>
                <div className="flex items-center gap-3">
                  {jury.modalite && (
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${MODALITE_COLORS[jury.modalite] || 'bg-gray-100 text-gray-700'}`}>
                      {jury.modalite}
                    </span>
                  )}
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUT_COLORS[jury.statut] || 'bg-gray-100 text-gray-700'}`}>
                    {jury.statut}
                  </span>
                </div>
              </div>

              {(jury.statut === 'À venir' || jury.statut === 'En cours') && (
                <button
                  onClick={handleMarkTermine}
                  className="inline-flex items-center gap-2 bg-green-600 text-white px-4 py-2.5 rounded-lg hover:bg-green-700 transition-colors font-medium text-sm"
                >
                  <CheckCircle className="w-4 h-4" />
                  Marquer comme terminé
                </button>
              )}
            </div>
          </div>

          {/* Candidats list */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Candidats ({(jury.candidats || []).length})
            </h3>

            {(jury.candidats || []).length > 0 ? (
              (jury.candidats || []).map((candidat) => {
                const stagiaire = getStagiaire(candidat.stagiaireId);
                const data = candidatData[candidat.stagiaireId] || {
                  resultat: candidat.resultat || 'En attente',
                  blocsValides: '',
                  blocsManquants: '',
                  notes: '',
                };

                return (
                  <div key={candidat.stagiaireId} className="bg-white rounded-xl shadow-sm border p-6 mb-4">
                    {/* Stagiaire info */}
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        {stagiaire ? (
                          <Link
                            to={`/stagiaires/${candidat.stagiaireId}`}
                            className="text-base font-semibold text-gray-900 hover:text-blue-600 transition-colors"
                          >
                            {stagiaire.prenom} {stagiaire.nom}
                          </Link>
                        ) : (
                          <span className="text-base font-semibold text-gray-400">Stagiaire inconnu</span>
                        )}
                        {stagiaire?.diplomePrepare && (
                          <span className="ml-3 px-2.5 py-0.5 bg-indigo-50 text-indigo-700 rounded text-xs font-medium">
                            {stagiaire.diplomePrepare}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Résultat */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Résultat
                        </label>
                        <select
                          value={data.resultat}
                          onChange={(e) => handleFieldChange(candidat.stagiaireId, 'resultat', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                        >
                          {RESULTATS_JURY.map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Blocs fields (only for Validation partielle) */}
                    {data.resultat === 'Validation partielle' && (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Blocs validés <span className="text-gray-400 text-xs">(séparés par des virgules)</span>
                          </label>
                          <input
                            type="text"
                            value={data.blocsValides}
                            onChange={(e) => handleFieldChange(candidat.stagiaireId, 'blocsValides', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                            placeholder="Bloc 1, Bloc 2..."
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Blocs manquants <span className="text-gray-400 text-xs">(séparés par des virgules)</span>
                          </label>
                          <input
                            type="text"
                            value={data.blocsManquants}
                            onChange={(e) => handleFieldChange(candidat.stagiaireId, 'blocsManquants', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                            placeholder="Bloc 3, Bloc 4..."
                          />
                        </div>
                      </div>
                    )}

                    {/* Notes */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Notes
                      </label>
                      <textarea
                        value={data.notes}
                        onChange={(e) => handleFieldChange(candidat.stagiaireId, 'notes', e.target.value)}
                        rows={3}
                        className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-vertical text-sm"
                        placeholder="Notes sur ce candidat..."
                      />
                    </div>

                    {/* Save button */}
                    <div className="flex justify-end">
                      <button
                        onClick={() => handleSaveCandidat(candidat.stagiaireId)}
                        className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
                      >
                        <Save className="w-4 h-4" />
                        Enregistrer
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="bg-white rounded-xl shadow-sm border p-6 text-center">
                <p className="text-gray-500">Aucun candidat dans ce jury.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JuryDetail;
