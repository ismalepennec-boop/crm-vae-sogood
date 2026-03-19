import React from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, Edit, Phone, Mail, GraduationCap, Calendar, Users,
  CheckCircle, FileText, BookOpen, Scale, PhoneCall,
} from 'lucide-react';
import Header from '../components/Header';
import { useCRM } from '../context/CRMContext';
import { formatDate, formatDateTime, formatTime, daysSince, getStagiaireStatusColor } from '../utils/helpers';
import { STATUTS_STAGIAIRE, PARCOURS_VAE_COLUMNS, STATUTS_RELANCE, QUESTIONS_SATISFACTION } from '../data/constants';

const StagiaireDetail = () => {
  const { id } = useParams();
  const {
    stagiaires, formateurs, entretiens, timelineEvents, plateformeData,
    relances, questionnaires, updateStagiaire, updateRelance,
  } = useCRM();

  const stagiaire = stagiaires.find((s) => s.id === id);

  if (!stagiaire) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="Stagiaire non trouvé" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500 text-lg mb-4">Ce stagiaire n'existe pas ou a été supprimé.</p>
            <Link to="/stagiaires" className="text-blue-600 hover:underline font-medium">
              Retour à la liste des stagiaires
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const formateur = formateurs.find((f) => f.id === stagiaire.formateurId);
  const formateurName = formateur ? formateur.nom : '—';

  const handleChangeStatut = (newStatut) => {
    updateStagiaire(id, { statutGlobal: newStatut });
  };

  // Plateforme data (Module C)
  const plateforme = plateformeData?.[stagiaire.id] || null;

  // Timeline events (Module D)
  const events = (timelineEvents || [])
    .filter((e) => e.stagiaireId === id)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  // Entretiens linked via prospectId
  const stagiaireEntretiens = (entretiens || [])
    .filter((e) => e.prospectId === stagiaire.prospectId)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  // Relances (Module H)
  const stagiaireRelances = (relances || []).filter((r) => r.stagiaireId === id);

  // Questionnaire
  const questionnaire = (questionnaires || []).find((q) => q.stagiaireId === id);

  // Timeline icon mapping
  const getTimelineIcon = (type) => {
    switch (type) {
      case 'contact':
        return { icon: <PhoneCall className="w-4 h-4" />, color: 'bg-blue-100 text-blue-600' };
      case 'entretien':
        return { icon: <Users className="w-4 h-4" />, color: 'bg-indigo-100 text-indigo-600' };
      case 'admission':
        return { icon: <CheckCircle className="w-4 h-4" />, color: 'bg-green-100 text-green-600' };
      case 'livret':
        return { icon: <FileText className="w-4 h-4" />, color: 'bg-purple-100 text-purple-600' };
      case 'session':
        return { icon: <BookOpen className="w-4 h-4" />, color: 'bg-cyan-100 text-cyan-600' };
      case 'jury':
        return { icon: <Scale className="w-4 h-4" />, color: 'bg-amber-100 text-amber-600' };
      case 'diplome':
        return { icon: <GraduationCap className="w-4 h-4" />, color: 'bg-green-100 text-green-600' };
      default:
        return { icon: <Calendar className="w-4 h-4" />, color: 'bg-gray-100 text-gray-600' };
    }
  };

  const getRelanceStatusColor = (statut) => {
    switch (statut) {
      case 'À faire': return 'bg-amber-100 text-amber-700';
      case 'Réalisée': return 'bg-green-100 text-green-700';
      case 'Sans réponse': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const parcoursProgress = (() => {
    if (!stagiaire.statutParcours) return 0;
    const index = PARCOURS_VAE_COLUMNS.findIndex((col) => col.id === stagiaire.statutParcours);
    if (index === -1) return 0;
    return Math.round(((index + 1) / PARCOURS_VAE_COLUMNS.length) * 100);
  })();

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header title={`${stagiaire.prenom} ${stagiaire.nom}`} subtitle="Fiche stagiaire" />

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Back link + actions */}
          <div className="flex items-center justify-between">
            <Link
              to="/stagiaires"
              className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 transition-colors text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Retour aux stagiaires
            </Link>
            <Link
              to={`/stagiaires/${id}/edit`}
              className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium"
            >
              <Edit className="w-4 h-4" />
              Modifier
            </Link>
          </div>

          {/* ===== TOP SECTION ===== */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xl font-bold">
                {stagiaire.prenom?.charAt(0)}{stagiaire.nom?.charAt(0)}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {stagiaire.prenom} {stagiaire.nom}
                </h2>
                <div className="flex items-center gap-3 mt-1">
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStagiaireStatusColor(stagiaire.statutGlobal)}`}>
                    {stagiaire.statutGlobal}
                  </span>
                  {stagiaire.diplomePrepare && (
                    <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 rounded text-xs font-medium">
                      {stagiaire.diplomePrepare}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Info grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Téléphone</p>
                    <p className="text-sm text-gray-900">{stagiaire.telephone || '—'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="text-sm text-gray-900">{stagiaire.email || '—'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <GraduationCap className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Diplôme préparé</p>
                    <p className="text-sm text-gray-900">{stagiaire.diplomePrepare || '—'}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 ml-7">Niveau d'études</p>
                  <p className="text-sm text-gray-900 ml-7">{stagiaire.niveauEtudes || '—'}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Users className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Formateur référent</p>
                    <p className="text-sm text-gray-900">{formateurName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Début accompagnement</p>
                    <p className="text-sm text-gray-900">{formatDate(stagiaire.dateDebutAccompagnement)}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 ml-7">Fin prévisionnelle</p>
                  <p className="text-sm text-gray-900 ml-7">{formatDate(stagiaire.dateFinPrevisionnelle) || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 ml-7">Financement</p>
                  <p className="text-sm text-gray-900 ml-7">
                    {stagiaire.financementMontant ? `${stagiaire.financementMontant} €` : '—'}
                    {stagiaire.financementOrganisme ? ` — ${stagiaire.financementOrganisme}` : ''}
                  </p>
                </div>
              </div>

              {/* Blocs manquants */}
              {stagiaire.blocsManquants && stagiaire.blocsManquants.length > 0 && (
                <div className="md:col-span-2 border-t pt-4">
                  <p className="text-xs text-gray-500 mb-2">Blocs manquants</p>
                  <div className="flex flex-wrap gap-2">
                    {stagiaire.blocsManquants.map((bloc, i) => (
                      <span key={i} className="px-2.5 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                        {bloc}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Parcours progress bar */}
            <div className="mt-6 pt-4 border-t">
              <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                <span className="font-medium">Progression du parcours</span>
                <span>{parcoursProgress}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all ${
                    parcoursProgress === 100 ? 'bg-green-500' : parcoursProgress >= 70 ? 'bg-blue-500' : parcoursProgress >= 40 ? 'bg-amber-500' : 'bg-gray-400'
                  }`}
                  style={{ width: `${parcoursProgress}%` }}
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Étape actuelle : {PARCOURS_VAE_COLUMNS.find((c) => c.id === stagiaire.statutParcours)?.label || '—'}
              </p>
            </div>
          </div>

          {/* ===== CHANGER LE STATUT ===== */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">Changer le statut global</h3>
            <div className="flex flex-wrap gap-2">
              {STATUTS_STAGIAIRE.map((statut) => (
                <button
                  key={statut}
                  onClick={() => handleChangeStatut(statut)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                    stagiaire.statutGlobal === statut
                      ? 'bg-blue-100 text-blue-700 border-blue-300 ring-2 ring-offset-1 ring-blue-400'
                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {statut}
                </button>
              ))}
            </div>
          </div>

          {/* ===== SUIVI PLATEFORME INTERNE (Module C) ===== */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">Suivi Plateforme Interne</h3>

            {plateforme ? (
              <>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-5 text-sm text-blue-700">
                  Données synchronisées depuis la plateforme interne — Dernière synchro : {formatDate(plateforme.derniereSynchro)}
                </div>

                {/* Avancement global */}
                <div className="mb-5">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-600 font-medium">Avancement global</span>
                    <span className="font-semibold text-gray-900">{plateforme.avancementGlobal || 0}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3">
                    <div
                      className="h-3 rounded-full bg-blue-500 transition-all"
                      style={{ width: `${plateforme.avancementGlobal || 0}%` }}
                    />
                  </div>
                </div>

                {/* Dernière connexion */}
                <div className="mb-5">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Dernière connexion plateforme :</span>{' '}
                    {formatDate(plateforme.derniereConnexion)}
                  </p>
                  {plateforme.derniereConnexion && daysSince(plateforme.derniereConnexion) > 14 && (
                    <div className="mt-2 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
                      Stagiaire inactif depuis {daysSince(plateforme.derniereConnexion)} jours
                    </div>
                  )}
                </div>

                {/* Modules */}
                {plateforme.modules && plateforme.modules.length > 0 && (
                  <div className="mb-5">
                    <p className="text-sm font-medium text-gray-700 mb-3">Modules</p>
                    <div className="space-y-3">
                      {plateforme.modules.map((mod, i) => (
                        <div key={i} className="flex items-center gap-3">
                          <span className="text-lg">
                            {mod.statut === 'termine' ? '\u2705' : mod.statut === 'en_cours' ? '\u23F3' : '\u274C'}
                          </span>
                          <div className="flex-1">
                            <div className="flex items-center justify-between text-sm mb-1">
                              <span className="text-gray-700">{mod.nom}</span>
                              <span className="text-gray-500">{mod.progression || 0}%</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-1.5">
                              <div
                                className={`h-1.5 rounded-full transition-all ${
                                  mod.statut === 'termine' ? 'bg-green-500' : mod.statut === 'en_cours' ? 'bg-amber-500' : 'bg-gray-300'
                                }`}
                                style={{ width: `${mod.progression || 0}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Heures d'accompagnement */}
                {plateforme.heuresConsommees !== undefined && (
                  <div className="mb-5">
                    <p className="text-sm font-medium text-gray-700 mb-2">Heures d'accompagnement</p>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-600">{plateforme.heuresConsommees} / {plateforme.heuresTotal || '—'} heures consommées</span>
                    </div>
                    {plateforme.heuresTotal && (
                      <div className="w-full bg-gray-100 rounded-full h-2.5">
                        <div
                          className="h-2.5 rounded-full bg-indigo-500 transition-all"
                          style={{ width: `${Math.min(100, Math.round((plateforme.heuresConsommees / plateforme.heuresTotal) * 100))}%` }}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Prochaine session */}
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Prochaine session</p>
                  {plateforme.prochaineSession ? (
                    <div className="bg-gray-50 rounded-lg p-3 text-sm">
                      <p className="text-gray-900 font-medium">{formatDate(plateforme.prochaineSession.date)}</p>
                      {plateforme.prochaineSession.heure && (
                        <p className="text-gray-600">Heure : {plateforme.prochaineSession.heure}</p>
                      )}
                      {plateforme.prochaineSession.modalite && (
                        <p className="text-gray-600">Modalité : {plateforme.prochaineSession.modalite}</p>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">Aucune session planifiée</p>
                  )}
                </div>

                <a
                  href="#"
                  className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Voir sur la plateforme interne
                </a>
              </>
            ) : (
              <p className="text-sm text-gray-500 text-center py-6">Aucune donnée de plateforme disponible</p>
            )}
          </div>

          {/* ===== TIMELINE (Module D) ===== */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">Timeline du parcours</h3>

            {events.length > 0 ? (
              <div className="relative">
                {/* Vertical line */}
                <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-200" />

                <div className="space-y-6">
                  {events.map((event) => {
                    const { icon, color } = getTimelineIcon(event.type);
                    return (
                      <div key={event.id} className="relative flex gap-4">
                        <div className={`z-10 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${color}`}>
                          {icon}
                        </div>
                        <div className="flex-1 pt-1">
                          <p className="text-xs text-gray-400 mb-0.5">{formatDateTime(event.date)}</p>
                          <p className="text-sm font-semibold text-gray-900">{event.titre}</p>
                          {event.description && (
                            <p className="text-sm text-gray-600 mt-0.5">{event.description}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500 text-center py-6">Aucun événement dans la timeline.</p>
            )}
          </div>

          {/* ===== HISTORIQUE DES ENTRETIENS ===== */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">
              Historique des entretiens ({stagiaireEntretiens.length})
            </h3>

            {stagiaireEntretiens.length > 0 ? (
              <div className="space-y-4">
                {stagiaireEntretiens.map((entretien) => (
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
                    {entretien.conseillerId && (
                      <p className="text-xs text-gray-500 mb-1">
                        Conseiller : {entretien.conseillerId}
                      </p>
                    )}
                    {entretien.notes && (
                      <p className="text-sm text-gray-600 mt-2 line-clamp-2">{entretien.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 text-center py-6">Aucun entretien enregistré.</p>
            )}
          </div>

          {/* ===== RELANCES POST-DIPLOME (Module H) ===== */}
          {stagiaire.statutGlobal === 'Diplômé' && (
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Relances post-diplôme</h3>

              {stagiaireRelances.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500 uppercase">Type</th>
                        <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500 uppercase">Date échéance</th>
                        <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500 uppercase">Statut</th>
                        <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500 uppercase">Situation professionnelle</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {stagiaireRelances.map((relance) => (
                        <tr key={relance.id}>
                          <td className="px-4 py-3 font-medium text-gray-900">{relance.type}</td>
                          <td className="px-4 py-3 text-gray-600">{formatDate(relance.dateEcheance)}</td>
                          <td className="px-4 py-3">
                            <select
                              value={relance.statut}
                              onChange={(e) => updateRelance(relance.id, { statut: e.target.value })}
                              className={`px-2 py-1 rounded text-xs font-medium border-0 cursor-pointer ${getRelanceStatusColor(relance.statut)}`}
                            >
                              {STATUTS_RELANCE.map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3">
                            <textarea
                              value={relance.situationPro || ''}
                              onBlur={(e) => updateRelance(relance.id, { situationPro: e.target.value })}
                              onChange={(e) => {
                                // Local state update handled via onBlur save
                                e.target.dataset.dirty = 'true';
                              }}
                              defaultValue={relance.situationPro || ''}
                              rows={1}
                              className="w-full border border-gray-200 rounded px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                              placeholder="Décrire la situation..."
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-gray-500 text-center py-6">Aucune relance planifiée.</p>
              )}
            </div>
          )}

          {/* ===== QUESTIONNAIRE DE SATISFACTION ===== */}
          {questionnaire && (
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Questionnaire de satisfaction</h3>

              <div className="mb-4">
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                  questionnaire.statut === 'Complété' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  {questionnaire.statut}
                </span>
              </div>

              {questionnaire.statut === 'Complété' && questionnaire.reponses ? (
                <div className="space-y-4">
                  {QUESTIONS_SATISFACTION.map((q) => {
                    const reponse = questionnaire.reponses[q.id];
                    if (reponse === undefined && reponse === null) return null;
                    return (
                      <div key={q.id} className="border-b border-gray-100 pb-3 last:border-0">
                        <p className="text-sm font-medium text-gray-700 mb-1">{q.question}</p>
                        {q.type === 'stars' && (
                          <p className="text-sm text-gray-900">
                            {Array.from({ length: reponse || 0 }, (_, i) => '\u2B50').join('')}
                            <span className="text-gray-400 ml-2">({reponse}/{q.max})</span>
                          </p>
                        )}
                        {q.type === 'nps' && (
                          <p className="text-sm text-gray-900">
                            Score : <span className="font-semibold">{reponse}</span> / {q.max}
                          </p>
                        )}
                        {q.type === 'text' && (
                          <p className="text-sm text-gray-600 italic">{reponse || '—'}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  Le questionnaire n'a pas encore été complété.
                  {questionnaire.dateCreation && (
                    <span className="block mt-1 text-xs text-gray-400">
                      Créé le {formatDate(questionnaire.dateCreation)}
                    </span>
                  )}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StagiaireDetail;
