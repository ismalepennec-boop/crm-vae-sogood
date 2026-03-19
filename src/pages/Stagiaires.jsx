import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter } from 'lucide-react';
import Header from '../components/Header';
import { useCRM } from '../context/CRMContext';
import { formatDate } from '../utils/helpers';
import { getStagiaireStatusColor } from '../utils/helpers';
import { STATUTS_STAGIAIRE, DIPLOMES } from '../data/constants';
import { PARCOURS_VAE_COLUMNS } from '../data/constants';

const Stagiaires = () => {
  const { stagiaires, formateurs } = useCRM();

  const [search, setSearch] = useState('');
  const [filterStatut, setFilterStatut] = useState('');
  const [filterDiplome, setFilterDiplome] = useState('');
  const [filterFormateur, setFilterFormateur] = useState('');

  const getFormateurName = (formateurId) => {
    const formateur = formateurs.find((f) => f.id === formateurId);
    return formateur ? formateur.nom : '—';
  };

  const getParcoursProgress = (statutParcours) => {
    if (!statutParcours) return 0;
    const index = PARCOURS_VAE_COLUMNS.findIndex((col) => col.id === statutParcours);
    if (index === -1) return 0;
    return Math.round(((index + 1) / PARCOURS_VAE_COLUMNS.length) * 100);
  };

  const filtered = useMemo(() => {
    let result = [...stagiaires];

    if (search) {
      const s = search.toLowerCase();
      result = result.filter(
        (st) =>
          (st.nom || '').toLowerCase().includes(s) ||
          (st.prenom || '').toLowerCase().includes(s)
      );
    }

    if (filterStatut) {
      result = result.filter((st) => st.statutGlobal === filterStatut);
    }

    if (filterDiplome) {
      result = result.filter((st) => st.diplomePrepare === filterDiplome);
    }

    if (filterFormateur) {
      result = result.filter((st) => st.formateurId === filterFormateur);
    }

    return result;
  }, [stagiaires, search, filterStatut, filterDiplome, filterFormateur]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header title="Stagiaires" subtitle={`${stagiaires.length} stagiaire${stagiaires.length > 1 ? 's' : ''} au total`} />

      <div className="flex-1 overflow-auto p-6">
        {/* Top bar */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom ou prénom..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
            </div>
            <select
              value={filterStatut}
              onChange={(e) => setFilterStatut(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="">Tous les statuts</option>
              {STATUTS_STAGIAIRE.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select
              value={filterDiplome}
              onChange={(e) => setFilterDiplome(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="">Tous les diplômes</option>
              {DIPLOMES.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <select
              value={filterFormateur}
              onChange={(e) => setFilterFormateur(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="">Tous les formateurs</option>
              {formateurs.map((f) => (
                <option key={f.id} value={f.id}>{f.nom}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Cards */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((stagiaire) => {
              const progress = getParcoursProgress(stagiaire.statutParcours);
              return (
                <div key={stagiaire.id} className="bg-white rounded-xl shadow-sm border p-5 mb-3">
                  <div className="flex items-start justify-between mb-3">
                    <Link
                      to={`/stagiaires/${stagiaire.id}`}
                      className="text-base font-semibold text-gray-900 hover:text-blue-600 transition-colors"
                    >
                      {stagiaire.prenom} {stagiaire.nom}
                    </Link>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStagiaireStatusColor(stagiaire.statutGlobal)}`}>
                      {stagiaire.statutGlobal}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm">
                    {stagiaire.diplomePrepare && (
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-xs font-medium">
                          {stagiaire.diplomePrepare}
                        </span>
                      </div>
                    )}

                    <div className="text-gray-600">
                      <span className="text-gray-500">Formateur : </span>
                      {getFormateurName(stagiaire.formateurId)}
                    </div>

                    {stagiaire.dateDebutAccompagnement && (
                      <div className="text-gray-600">
                        <span className="text-gray-500">Début : </span>
                        {formatDate(stagiaire.dateDebutAccompagnement)}
                      </div>
                    )}
                  </div>

                  {/* Mini progress bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                      <span>Progression parcours</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          progress === 100 ? 'bg-green-500' : progress >= 70 ? 'bg-blue-500' : progress >= 40 ? 'bg-amber-500' : 'bg-gray-400'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">Aucun stagiaire trouvé.</p>
            <p className="text-gray-400 text-sm mt-1">
              Les stagiaires sont créés via la conversion de prospects admis.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Stagiaires;
