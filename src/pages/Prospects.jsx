import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Filter, Trash2, Eye, Edit, ChevronUp, ChevronDown } from 'lucide-react';
import Header from '../components/Header';
import { useCRM } from '../context/CRMContext';
import { getStatusColor, getStatusLabel, formatDate } from '../utils/helpers';
import { DIPLOMES, SOURCES } from '../data/constants';
import { PIPELINE_COLUMNS } from '../data/constants';

const Prospects = () => {
  const { prospects, deleteProspect } = useCRM();

  const [search, setSearch] = useState('');
  const [filterStatut, setFilterStatut] = useState('');
  const [filterDiplome, setFilterDiplome] = useState('');
  const [filterSource, setFilterSource] = useState('');
  const [sortField, setSortField] = useState('dateCreation');
  const [sortOrder, setSortOrder] = useState('desc');

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return null;
    return sortOrder === 'asc' ? (
      <ChevronUp className="w-4 h-4 inline ml-1" />
    ) : (
      <ChevronDown className="w-4 h-4 inline ml-1" />
    );
  };

  const filtered = useMemo(() => {
    let result = [...prospects];

    if (search) {
      const s = search.toLowerCase();
      result = result.filter(
        (p) =>
          (p.nom || '').toLowerCase().includes(s) ||
          (p.prenom || '').toLowerCase().includes(s) ||
          (p.email || '').toLowerCase().includes(s)
      );
    }

    if (filterStatut) {
      result = result.filter((p) => p.statut === filterStatut);
    }

    if (filterDiplome) {
      result = result.filter((p) => p.diplomeVise === filterDiplome);
    }

    if (filterSource) {
      result = result.filter((p) => p.source === filterSource);
    }

    result.sort((a, b) => {
      let valA = a[sortField] || '';
      let valB = b[sortField] || '';
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [prospects, search, filterStatut, filterDiplome, filterSource, sortField, sortOrder]);

  const handleDelete = (id, nom, prenom) => {
    if (window.confirm(`Supprimer le prospect ${prenom} ${nom} ?`)) {
      deleteProspect(id);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header title="Prospects" subtitle={`${prospects.length} prospect${prospects.length > 1 ? 's' : ''} au total`} />

      <div className="flex-1 overflow-auto p-6">
        {/* Top bar */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom, prénom ou email..."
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
              {PIPELINE_COLUMNS.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.label}
                </option>
              ))}
            </select>

            <select
              value={filterDiplome}
              onChange={(e) => setFilterDiplome(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="">Tous les diplômes</option>
              {DIPLOMES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={filterSource}
              onChange={(e) => setFilterSource(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="">Toutes les sources</option>
              {SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <Link
              to="/prospects/nouveau"
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Nouveau prospect
            </Link>
          </div>
        </div>

        {/* Table (desktop) */}
        <div className="hidden md:block bg-white rounded-xl shadow-sm border overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th
                  className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                  onClick={() => handleSort('nom')}
                >
                  Nom Prénom <SortIcon field="nom" />
                </th>
                <th
                  className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                  onClick={() => handleSort('telephone')}
                >
                  Téléphone <SortIcon field="telephone" />
                </th>
                <th
                  className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                  onClick={() => handleSort('diplomeVise')}
                >
                  Diplôme visé <SortIcon field="diplomeVise" />
                </th>
                <th
                  className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                  onClick={() => handleSort('statut')}
                >
                  Statut <SortIcon field="statut" />
                </th>
                <th
                  className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                  onClick={() => handleSort('source')}
                >
                  Source <SortIcon field="source" />
                </th>
                <th
                  className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                  onClick={() => handleSort('financement')}
                >
                  Financement <SortIcon field="financement" />
                </th>
                <th
                  className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                  onClick={() => handleSort('dateCreation')}
                >
                  Date de création <SortIcon field="dateCreation" />
                </th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((prospect) => (
                <tr key={prospect.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {prospect.nom} {prospect.prenom}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{prospect.telephone || '—'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{prospect.diplomeVise || '—'}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(prospect.statut)}`}>
                      {getStatusLabel(prospect.statut)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{prospect.source || '—'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{prospect.financement || '—'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{formatDate(prospect.dateCreation)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/prospects/${prospect.id}`}
                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Voir"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <Link
                        to={`/prospects/${prospect.id}/edit`}
                        className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                        title="Modifier"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(prospect.id, prospect.nom, prospect.prenom)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                    Aucun prospect trouvé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Cards (mobile) */}
        <div className="md:hidden flex flex-col gap-4">
          {filtered.map((prospect) => (
            <div key={prospect.id} className="bg-white rounded-xl shadow-sm border p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {prospect.nom} {prospect.prenom}
                  </h3>
                  <p className="text-sm text-gray-500">{prospect.telephone || '—'}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(prospect.statut)}`}>
                  {getStatusLabel(prospect.statut)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                <div>
                  <span className="text-gray-500">Diplôme : </span>
                  <span className="text-gray-700">{prospect.diplomeVise || '—'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Source : </span>
                  <span className="text-gray-700">{prospect.source || '—'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Financement : </span>
                  <span className="text-gray-700">{prospect.financement || '—'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Créé le : </span>
                  <span className="text-gray-700">{formatDate(prospect.dateCreation)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 border-t pt-3">
                <Link
                  to={`/prospects/${prospect.id}`}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Eye className="w-4 h-4" /> Voir
                </Link>
                <Link
                  to={`/prospects/${prospect.id}/edit`}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 text-sm text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                >
                  <Edit className="w-4 h-4" /> Modifier
                </Link>
                <button
                  onClick={() => handleDelete(prospect.id, prospect.nom, prospect.prenom)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" /> Supprimer
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center text-gray-500 py-12">Aucun prospect trouvé.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Prospects;
