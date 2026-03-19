import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import Header from '../components/Header';
import { useCRM } from '../context/CRMContext';
import { formatDate } from '../utils/helpers';

const STATUT_COLORS = {
  'À venir': 'bg-blue-100 text-blue-700',
  'En cours': 'bg-amber-100 text-amber-700',
  'Terminé': 'bg-green-100 text-green-700',
};

const Jurys = () => {
  const { jurys } = useCRM();

  const sorted = useMemo(() => {
    return [...(jurys || [])].sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [jurys]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header title="Jurys" subtitle={`${(jurys || []).length} jury${(jurys || []).length > 1 ? 's' : ''} au total`} />

      <div className="flex-1 overflow-auto p-6">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6">
          <div />
          <Link
            to="/jurys/nouveau"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
          >
            <Plus className="w-4 h-4" />
            Créer un jury
          </Link>
        </div>

        {/* Table */}
        {sorted.length > 0 ? (
          <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Date</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Lieu / Modalité</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Candidats</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sorted.map((jury) => (
                    <tr key={jury.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <Link to={`/jurys/${jury.id}`} className="text-gray-900 font-medium hover:text-blue-600 transition-colors">
                          {formatDate(jury.date)}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {jury.lieu || '—'}
                        {jury.modalite && (
                          <span className="ml-2 px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-medium">
                            {jury.modalite}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {(jury.candidats || []).length} candidat{(jury.candidats || []).length > 1 ? 's' : ''}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUT_COLORS[jury.statut] || 'bg-gray-100 text-gray-700'}`}>
                          {jury.statut}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">Aucun jury enregistré.</p>
            <p className="text-gray-400 text-sm mt-1">
              Créez votre premier jury en cliquant sur le bouton ci-dessus.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Jurys;
