import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import { useCRM } from '../context/CRMContext';
import { SOURCES, DIPLOMES, FINANCEMENTS, STATUTS_FINANCEMENT, NIVEAUX_ETUDES } from '../data/constants';

const ProspectForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { prospects, addProspect, updateProspect } = useCRM();

  const isEditMode = Boolean(id);
  const existingProspect = isEditMode ? prospects.find((p) => p.id === id) : null;

  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    telephone: '',
    email: '',
    source: '',
    diplomeVise: '',
    niveauEtudes: '',
    financement: '',
    statutFinancement: '',
    experience: '',
    notes: '',
  });

  useEffect(() => {
    if (isEditMode && existingProspect) {
      setFormData({
        nom: existingProspect.nom || '',
        prenom: existingProspect.prenom || '',
        telephone: existingProspect.telephone || '',
        email: existingProspect.email || '',
        source: existingProspect.source || '',
        diplomeVise: existingProspect.diplomeVise || '',
        niveauEtudes: existingProspect.niveauEtudes || '',
        financement: existingProspect.financement || '',
        statutFinancement: existingProspect.statutFinancement || '',
        experience: existingProspect.experience || '',
        notes: existingProspect.notes || '',
      });
    }
  }, [isEditMode, existingProspect]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.nom.trim() || !formData.prenom.trim()) {
      return;
    }

    if (isEditMode) {
      updateProspect(id, formData);
    } else {
      addProspect(formData);
    }

    navigate('/prospects');
  };

  if (isEditMode && !existingProspect) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="Prospect non trouvé" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500 mb-4">Ce prospect n'existe pas.</p>
            <button onClick={() => navigate('/prospects')} className="text-blue-600 hover:underline">
              Retour aux prospects
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header
        title={isEditMode ? `Modifier ${existingProspect.prenom} ${existingProspect.nom}` : 'Nouveau prospect'}
        subtitle={isEditMode ? 'Modifier les informations du prospect' : 'Ajouter un nouveau prospect au CRM'}
      />

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border p-8">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Nom */}
              <div>
                <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Nom <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="nom"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="Nom de famille"
                />
              </div>

              {/* Prénom */}
              <div>
                <label htmlFor="prenom" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Prénom <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="prenom"
                  name="prenom"
                  value={formData.prenom}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="Prénom"
                />
              </div>

              {/* Téléphone */}
              <div>
                <label htmlFor="telephone" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Téléphone
                </label>
                <input
                  type="tel"
                  id="telephone"
                  name="telephone"
                  value={formData.telephone}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="06 12 34 56 78"
                />
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="email@exemple.com"
                />
              </div>

              {/* Source */}
              <div>
                <label htmlFor="source" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Source
                </label>
                <select
                  id="source"
                  name="source"
                  value={formData.source}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="">Sélectionner une source</option>
                  {SOURCES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Diplôme visé */}
              <div>
                <label htmlFor="diplomeVise" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Diplôme visé
                </label>
                <select
                  id="diplomeVise"
                  name="diplomeVise"
                  value={formData.diplomeVise}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="">Sélectionner un diplôme</option>
                  {DIPLOMES.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              {/* Niveau d'études actuel */}
              <div>
                <label htmlFor="niveauEtudes" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Niveau d'études actuel
                </label>
                <select
                  id="niveauEtudes"
                  name="niveauEtudes"
                  value={formData.niveauEtudes}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="">Sélectionner un niveau</option>
                  {NIVEAUX_ETUDES.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>

              {/* Financement */}
              <div>
                <label htmlFor="financement" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Financement
                </label>
                <select
                  id="financement"
                  name="financement"
                  value={formData.financement}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="">Sélectionner un financement</option>
                  {FINANCEMENTS.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>

              {/* Statut du financement */}
              <div>
                <label htmlFor="statutFinancement" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Statut du financement
                </label>
                <select
                  id="statutFinancement"
                  name="statutFinancement"
                  value={formData.statutFinancement}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="">Sélectionner un statut</option>
                  {STATUTS_FINANCEMENT.map((sf) => (
                    <option key={sf} value={sf}>{sf}</option>
                  ))}
                </select>
              </div>

              {/* Spacer for grid alignment */}
              <div className="hidden lg:block" />

              {/* Expérience professionnelle (full width) */}
              <div className="lg:col-span-2">
                <label htmlFor="experience" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Expérience professionnelle
                </label>
                <textarea
                  id="experience"
                  name="experience"
                  rows={4}
                  value={formData.experience}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-vertical"
                  placeholder="Décrivez l'expérience professionnelle du prospect..."
                />
              </div>

              {/* Notes libres (full width) */}
              <div className="lg:col-span-2">
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Notes libres
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  rows={3}
                  value={formData.notes}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-vertical"
                  placeholder="Notes complémentaires..."
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4 mt-8 pt-6 border-t border-gray-200">
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                {isEditMode ? 'Enregistrer les modifications' : 'Créer le prospect'}
              </button>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProspectForm;
