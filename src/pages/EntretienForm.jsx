import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import { useCRM } from '../context/CRMContext';

const EntretienForm = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addEntretien, prospects, conseillers } = useCRM();

  const preselectedProspectId = searchParams.get('prospect') || '';

  const [formData, setFormData] = useState({
    prospectId: preselectedProspectId,
    conseillerId: '',
    date: '',
    heure: '',
    type: 'Entretien 1',
    notes: '',
  });

  useEffect(() => {
    if (preselectedProspectId) {
      setFormData((prev) => ({ ...prev, prospectId: preselectedProspectId }));
    }
  }, [preselectedProspectId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.prospectId || !formData.conseillerId || !formData.date || !formData.heure) {
      return;
    }

    const dateTime = new Date(`${formData.date}T${formData.heure}:00`).toISOString();

    addEntretien({
      prospectId: formData.prospectId,
      conseillerId: formData.conseillerId,
      date: dateTime,
      type: formData.type,
      notes: formData.notes,
      resultat: null,
      compteRenduAuto: null,
    });

    navigate('/entretiens');
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header
        title="Planifier un entretien"
        subtitle="Créer un nouvel entretien avec un prospect"
      />

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border p-8">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Prospect */}
              <div>
                <label htmlFor="prospectId" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Prospect <span className="text-red-500">*</span>
                </label>
                <select
                  id="prospectId"
                  name="prospectId"
                  value={formData.prospectId}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="">Sélectionner un prospect</option>
                  {prospects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.prenom} {p.nom}
                    </option>
                  ))}
                </select>
              </div>

              {/* Conseiller */}
              <div>
                <label htmlFor="conseillerId" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Conseiller <span className="text-red-500">*</span>
                </label>
                <select
                  id="conseillerId"
                  name="conseillerId"
                  value={formData.conseillerId}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="">Sélectionner un conseiller</option>
                  {conseillers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nom} — {c.role}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div>
                <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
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
                  name="heure"
                  value={formData.heure}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>

              {/* Type */}
              <div>
                <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Type
                </label>
                <select
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="Entretien 1">Entretien 1</option>
                  <option value="Entretien 2">Entretien 2</option>
                </select>
              </div>

              {/* Spacer for grid alignment */}
              <div className="hidden lg:block" />

              {/* Notes initiales */}
              <div className="lg:col-span-2">
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Notes initiales
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  rows={4}
                  value={formData.notes}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-vertical"
                  placeholder="Notes ou observations avant l'entretien..."
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4 mt-8 pt-6 border-t border-gray-200">
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Planifier l'entretien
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

export default EntretienForm;
