import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Edit, Trash2, Phone, Mail, GraduationCap, Briefcase, Calendar, ArrowLeft, Plus } from 'lucide-react';
import Header from '../components/Header';
import { useCRM } from '../context/CRMContext';
import { getStatusColor, getStatusLabel, formatDate, formatDateTime } from '../utils/helpers';
import { PIPELINE_COLUMNS } from '../data/constants';

const ProspectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { prospects, entretiens, conseillers, moveProspect, deleteProspect } = useCRM();

  const prospect = prospects.find((p) => p.id === id);

  if (!prospect) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="Prospect non trouvé" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500 text-lg mb-4">Ce prospect n'existe pas ou a été supprimé.</p>
            <Link to="/prospects" className="text-blue-600 hover:underline font-medium">
              Retour à la liste des prospects
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const prospectEntretiens = entretiens
    .filter((e) => e.prospectId === id)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const conseiller = prospect.conseillerId
    ? conseillers.find((c) => c.id === prospect.conseillerId)
    : null;

  const handleDelete = () => {
    if (window.confirm(`Supprimer le prospect ${prospect.prenom} ${prospect.nom} ?`)) {
      deleteProspect(id);
      navigate('/prospects');
    }
  };

  const handleMoveProspect = (newStatut) => {
    moveProspect(id, newStatut);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header title={`${prospect.prenom} ${prospect.nom}`} subtitle="Fiche prospect" />

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Back link + top actions */}
          <div className="flex items-center justify-between">
            <Link
              to="/prospects"
              className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 transition-colors text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Retour aux prospects
            </Link>
            <div className="flex items-center gap-3">
              <Link
                to={`/prospects/${id}/edit`}
                className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                <Edit className="w-4 h-4" />
                Modifier
              </Link>
              <button
                onClick={handleDelete}
                className="inline-flex items-center gap-2 px-4 py-2 border border-red-300 rounded-lg text-red-600 hover:bg-red-50 transition-colors text-sm font-medium"
              >
                <Trash2 className="w-4 h-4" />
                Supprimer
              </button>
            </div>
          </div>

          {/* Top section: name + status */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xl font-bold">
                {prospect.prenom?.charAt(0)}{prospect.nom?.charAt(0)}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {prospect.prenom} {prospect.nom}
                </h2>
                <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(prospect.statut)}`}>
                  {getStatusLabel(prospect.statut)}
                </span>
              </div>
            </div>

            {/* Info grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Téléphone</p>
                    <p className="text-sm text-gray-900">{prospect.telephone || '—'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="text-sm text-gray-900">{prospect.email || '—'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Briefcase className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Source</p>
                    <p className="text-sm text-gray-900">{prospect.source || '—'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Date de création</p>
                    <p className="text-sm text-gray-900">{formatDate(prospect.dateCreation)}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <GraduationCap className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Diplôme visé</p>
                    <p className="text-sm text-gray-900">{prospect.diplomeVise || '—'}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 ml-7">Niveau d'études actuel</p>
                  <p className="text-sm text-gray-900 ml-7">{prospect.niveauEtudes || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 ml-7">Financement</p>
                  <p className="text-sm text-gray-900 ml-7">{prospect.financement || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 ml-7">Statut du financement</p>
                  <p className="text-sm text-gray-900 ml-7">{prospect.statutFinancement || '—'}</p>
                </div>
              </div>

              {/* Expérience (full width) */}
              {prospect.experience && (
                <div className="md:col-span-2 border-t pt-4">
                  <p className="text-xs text-gray-500 mb-1">Expérience professionnelle</p>
                  <p className="text-sm text-gray-900 whitespace-pre-line">{prospect.experience}</p>
                </div>
              )}

              {/* Notes (full width) */}
              {prospect.notes && (
                <div className="md:col-span-2 border-t pt-4">
                  <p className="text-xs text-gray-500 mb-1">Notes</p>
                  <p className="text-sm text-gray-900 whitespace-pre-line">{prospect.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Changer le statut */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">Changer le statut</h3>
            <div className="flex flex-wrap gap-2">
              {PIPELINE_COLUMNS.map((col) => (
                <button
                  key={col.id}
                  onClick={() => handleMoveProspect(col.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                    prospect.statut === col.id
                      ? `${col.color} ${col.textColor} border-current ring-2 ring-offset-1 ring-current`
                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {col.label}
                </button>
              ))}
            </div>
          </div>

          {/* Conseiller assigné */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">Conseiller assigné</h3>
            {conseiller ? (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm font-bold">
                  {conseiller.prenom?.charAt(0)}{conseiller.nom?.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {conseiller.prenom} {conseiller.nom}
                  </p>
                  {conseiller.email && (
                    <p className="text-xs text-gray-500">{conseiller.email}</p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500">Aucun conseiller assigné.</p>
            )}
          </div>

          {/* Historique des entretiens */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-700">
                Historique des entretiens ({prospectEntretiens.length})
              </h3>
              <Link
                to={`/entretiens/nouveau?prospect=${id}`}
                className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                <Plus className="w-4 h-4" />
                Planifier un entretien
              </Link>
            </div>

            {prospectEntretiens.length > 0 ? (
              <div className="space-y-4">
                {prospectEntretiens.map((entretien) => {
                  const entretienConseiller = entretien.conseillerId
                    ? conseillers.find((c) => c.id === entretien.conseillerId)
                    : null;

                  return (
                    <div key={entretien.id} className="border border-gray-100 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1.5 text-sm text-gray-900 font-medium">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            {formatDateTime(entretien.date)}
                          </div>
                          {entretien.type && (
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-medium">
                              {entretien.type}
                            </span>
                          )}
                        </div>
                        {entretien.resultat && (
                          <span className="px-2.5 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium max-w-xs truncate">
                            {entretien.resultat}
                          </span>
                        )}
                      </div>
                      {entretienConseiller && (
                        <p className="text-xs text-gray-500 mb-1">
                          Conseiller : {entretienConseiller.prenom} {entretienConseiller.nom}
                        </p>
                      )}
                      {entretien.notes && (
                        <p className="text-sm text-gray-600 mt-2 line-clamp-2">{entretien.notes}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-500 text-center py-6">Aucun entretien pour ce prospect.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProspectDetail;
