import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Header from '../components/Header';
import { useCRM } from '../context/CRMContext';

const JuryForm = () => {
  const navigate = useNavigate();
  const { stagiaires, addJury } = useCRM();

  const [date, setDate] = useState('');
  const [heure, setHeure] = useState('');
  const [lieu, setLieu] = useState('');
  const [modalite, setModalite] = useState('Présentiel');
  const [selectedStagiaires, setSelectedStagiaires] = useState([]);

  // Stagiaires eligible for jury
  const eligibleStagiaires = useMemo(() => {
    return (stagiaires || []).filter(
      (s) => s.statutParcours === 'jury_planifie' || s.statutParcours === 'livret2_finalise'
    );
  }, [stagiaires]);

  const toggleStagiaire = (stagiaireId) => {
    setSelectedStagiaires((prev) =>
      prev.includes(stagiaireId)
        ? prev.filter((id) => id !== stagiaireId)
        : [...prev, stagiaireId]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!date || !heure || !lieu.trim()) return;

    // Combine date + time into ISO string
    const dateTime = new Date(`${date}T${heure}`).toISOString();

    const candidats = selectedStagiaires.map((stagiaireId) => ({
      stagiaireId,
      resultat: 'En attente',
      blocsValides: [],
      notes: '',
    }));

    addJury({
      date: dateTime,
      lieu: lieu.trim(),
      modalite,
      statut: 'À venir',
      candidats,
    });

    navigate('/jurys');
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header title="Nouveau jury" subtitle="Planifier un nouveau jury de VAE" />

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-4xl mx-auto">
          {/* Back link */}
          <button
            onClick={() => navigate('/jurys')}
            className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 transition-colors text-sm mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour aux jurys
          </button>

          <div className="bg-white rounded-xl shadow-sm border p-8">
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Date */}
                <div>
                  <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    id="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>

                {/* Heure */}
                <div>
                  <label htmlFor="heure" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Heure <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="time"
                    id="heure"
                    value={heure}
                    onChange={(e) => setHeure(e.target.value)}
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>

                {/* Lieu */}
                <div>
                  <label htmlFor="lieu" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Lieu <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="lieu"
                    value={lieu}
                    onChange={(e) => setLieu(e.target.value)}
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="Adresse ou salle"
                  />
                </div>

                {/* Modalité */}
                <div>
                  <label htmlFor="modalite" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Modalité
                  </label>
                  <select
                    id="modalite"
                    value={modalite}
                    onChange={(e) => setModalite(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  >
                    <option value="Présentiel">Présentiel</option>
                    <option value="Distanciel">Distanciel</option>
                  </select>
                </div>
              </div>

              {/* Sélection des candidats */}
              <div className="mt-8">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                  Sélection des candidats
                </h3>

                {eligibleStagiaires.length > 0 ? (
                  <div className="border border-gray-200 rounded-lg divide-y divide-gray-100 max-h-80 overflow-y-auto">
                    {eligibleStagiaires.map((stagiaire) => (
                      <label
                        key={stagiaire.id}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={selectedStagiaires.includes(stagiaire.id)}
                          onChange={() => toggleStagiaire(stagiaire.id)}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <span className="text-sm font-medium text-gray-900">
                            {stagiaire.prenom} {stagiaire.nom}
                          </span>
                          {stagiaire.diplomePrepare && (
                            <span className="ml-2 px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-xs font-medium">
                              {stagiaire.diplomePrepare}
                            </span>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>
                ) : (
                  <div className="border border-gray-200 rounded-lg p-6 text-center">
                    <p className="text-sm text-gray-500">
                      Aucun stagiaire éligible pour un jury (statut parcours : jury planifié ou livret 2 finalisé).
                    </p>
                  </div>
                )}

                {selectedStagiaires.length > 0 && (
                  <p className="text-sm text-gray-500 mt-2">
                    {selectedStagiaires.length} candidat{selectedStagiaires.length > 1 ? 's' : ''} sélectionné{selectedStagiaires.length > 1 ? 's' : ''}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-4 mt-8 pt-6 border-t border-gray-200">
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Créer le jury
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/jurys')}
                  className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JuryForm;
