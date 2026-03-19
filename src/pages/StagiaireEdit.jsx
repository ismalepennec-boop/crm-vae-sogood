import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import { useCRM } from '../context/CRMContext';
import { DIPLOMES, STATUTS_STAGIAIRE } from '../data/constants';

const StagiaireEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { stagiaires, formateurs, updateStagiaire } = useCRM();

  const stagiaire = stagiaires.find((s) => s.id === id);

  const [formData, setFormData] = useState({
    formateurId: '',
    dateDebutAccompagnement: '',
    dateFinPrevisionnelle: '',
    financementMontant: '',
    financementOrganisme: '',
    diplomePrepare: '',
    statutGlobal: '',
  });

  useEffect(() => {
    if (stagiaire) {
      setFormData({
        formateurId: stagiaire.formateurId || '',
        dateDebutAccompagnement: stagiaire.dateDebutAccompagnement ? stagiaire.dateDebutAccompagnement.split('T')[0] : '',
        dateFinPrevisionnelle: stagiaire.dateFinPrevisionnelle ? stagiaire.dateFinPrevisionnelle.split('T')[0] : '',
        financementMontant: stagiaire.financementMontant || '',
        financementOrganisme: stagiaire.financementOrganisme || '',
        diplomePrepare: stagiaire.diplomePrepare || '',
        statutGlobal: stagiaire.statutGlobal || '',
      });
    }
  }, [stagiaire]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const updates = {
      ...formData,
      financementMontant: formData.financementMontant ? Number(formData.financementMontant) : null,
      dateDebutAccompagnement: formData.dateDebutAccompagnement ? new Date(formData.dateDebutAccompagnement).toISOString() : null,
      dateFinPrevisionnelle: formData.dateFinPrevisionnelle ? new Date(formData.dateFinPrevisionnelle).toISOString() : null,
    };

    updateStagiaire(id, updates);
    navigate(`/stagiaires/${id}`);
  };

  if (!stagiaire) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="Stagiaire non trouvé" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500 mb-4">Ce stagiaire n'existe pas.</p>
            <button onClick={() => navigate('/stagiaires')} className="text-blue-600 hover:underline">
              Retour aux stagiaires
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header
        title={`Modifier ${stagiaire.prenom} ${stagiaire.nom}`}
        subtitle="Modifier les informations du stagiaire"
      />

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border p-8">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Formateur */}
              <div>
                <label htmlFor="formateurId" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Formateur référent
                </label>
                <select
                  id="formateurId"
                  name="formateurId"
                  value={formData.formateurId}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="">Sélectionner un formateur</option>
                  {formateurs.map((f) => (
                    <option key={f.id} value={f.id}>{f.nom}</option>
                  ))}
                </select>
              </div>

              {/* Diplôme préparé */}
              <div>
                <label htmlFor="diplomePrepare" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Diplôme préparé
                </label>
                <select
                  id="diplomePrepare"
                  name="diplomePrepare"
                  value={formData.diplomePrepare}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="">Sélectionner un diplôme</option>
                  {DIPLOMES.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              {/* Statut global */}
              <div>
                <label htmlFor="statutGlobal" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Statut global
                </label>
                <select
                  id="statutGlobal"
                  name="statutGlobal"
                  value={formData.statutGlobal}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="">Sélectionner un statut</option>
                  {STATUTS_STAGIAIRE.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Date début */}
              <div>
                <label htmlFor="dateDebutAccompagnement" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Date début accompagnement
                </label>
                <input
                  type="date"
                  id="dateDebutAccompagnement"
                  name="dateDebutAccompagnement"
                  value={formData.dateDebutAccompagnement}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>

              {/* Date fin prévisionnelle */}
              <div>
                <label htmlFor="dateFinPrevisionnelle" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Date fin prévisionnelle
                </label>
                <input
                  type="date"
                  id="dateFinPrevisionnelle"
                  name="dateFinPrevisionnelle"
                  value={formData.dateFinPrevisionnelle}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>

              {/* Financement montant */}
              <div>
                <label htmlFor="financementMontant" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Montant du financement (EUR)
                </label>
                <input
                  type="number"
                  id="financementMontant"
                  name="financementMontant"
                  value={formData.financementMontant}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="3500"
                />
              </div>

              {/* Financement organisme */}
              <div className="lg:col-span-2">
                <label htmlFor="financementOrganisme" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Organisme de financement
                </label>
                <input
                  type="text"
                  id="financementOrganisme"
                  name="financementOrganisme"
                  value={formData.financementOrganisme}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="Caisse des Dépôts (CPF)"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4 mt-8 pt-6 border-t border-gray-200">
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Enregistrer les modifications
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

export default StagiaireEdit;
