import React from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Calendar, Clock, TrendingUp, UserPlus, AlertTriangle,
  GraduationCap, Scale, ClipboardList, AlertCircle
} from 'lucide-react';
import Header from '../components/Header';
import { useCRM } from '../context/CRMContext';
import { isToday, formatDateTime, getStatusLabel, getStatusColor, daysSince, getRelativeTime } from '../utils/helpers';

const notificationIcon = (type) => {
  switch (type) {
    case 'nouveau_prospect': return <UserPlus className="w-5 h-5 text-blue-500" />;
    case 'entretien_proche': case 'nouvel_entretien': return <Calendar className="w-5 h-5 text-green-500" />;
    case 'escalade': return <AlertTriangle className="w-5 h-5 text-amber-500" />;
    case 'inactivite': case 'inactivite_plateforme': return <AlertCircle className="w-5 h-5 text-red-500" />;
    case 'diplome': return <GraduationCap className="w-5 h-5 text-green-500" />;
    case 'jury': return <Scale className="w-5 h-5 text-amber-500" />;
    case 'questionnaire': return <ClipboardList className="w-5 h-5 text-indigo-500" />;
    case 'conversion': return <UserPlus className="w-5 h-5 text-teal-500" />;
    case 'validation_partielle': return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
    case 'relance': return <Clock className="w-5 h-5 text-purple-500" />;
    default: return <Clock className="w-5 h-5 text-gray-500" />;
  }
};

const Dashboard = () => {
  const { prospects, entretiens, notifications, conseillers, stagiaires, jurys, questionnaires, plateformeData } = useCRM();

  // Prospect KPIs
  const activeProspects = prospects.filter(p => p.statut !== 'converti');
  const totalProspects = activeProspects.length;
  const entretiensAujourdhui = entretiens.filter(e => isToday(e.date) && e.resultat === null).length;
  const enAttente = prospects.filter(p => p.statut === 'entretien1_realise' || p.statut === 'entretien2_realise').length;
  const prospectsActifs = prospects.filter(p => p.statut !== 'abandonne' && p.statut !== 'converti');
  const prospectsValides = prospects.filter(p => p.statut === 'valide' || p.statut === 'converti');
  const tauxConversion = prospectsActifs.length + prospectsValides.length > 0
    ? Math.round((prospectsValides.length / (prospectsActifs.length + prospectsValides.length)) * 100) : 0;

  // Stagiaire KPIs
  const stagiairesEnCours = stagiaires.filter(s => !['Diplômé', 'Abandon'].includes(s.statutGlobal)).length;

  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();
  const jurysACeVenir = jurys.filter(j => {
    const jDate = new Date(j.date);
    return jDate >= now && jDate.getMonth() === thisMonth && jDate.getFullYear() === thisYear;
  }).length;

  const allCandidats = jurys.flatMap(j => j.candidats);
  const juryResults = allCandidats.filter(c => c.resultat && c.resultat !== 'En attente');
  const juryReussites = allCandidats.filter(c => c.resultat === 'Validation totale' || c.resultat === 'Validation partielle');
  const tauxReussiteJury = juryResults.length > 0 ? Math.round((juryReussites.length / juryResults.length) * 100) : 0;

  const questionnairesEnAttente = questionnaires.filter(q => q.statut !== 'Complété').length;

  const stagiairesInactifs = Object.entries(plateformeData || {}).filter(([sid, data]) => {
    const stag = stagiaires.find(s => s.id === sid);
    return stag && !['Diplômé', 'Abandon'].includes(stag.statutGlobal) && daysSince(data.derniereConnexion) > 14;
  }).length;

  // Recent data
  const recentNotifications = [...notifications]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  const prochainEntretiens = [...entretiens]
    .filter(e => new Date(e.date) > now && e.resultat === null)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5);

  const prospectsRecents = [...prospects]
    .filter(p => p.statut !== 'converti')
    .sort((a, b) => new Date(b.dateCreation) - new Date(a.dateCreation))
    .slice(0, 5);

  const getProspectName = (prospectId) => {
    const prospect = prospects.find(p => p.id === prospectId);
    return prospect ? `${prospect.prenom} ${prospect.nom}` : 'Inconnu';
  };

  const getConseillerName = (conseillerId) => {
    const c = conseillers.find(c => c.id === conseillerId);
    return c ? c.nom : 'Non assigné';
  };

  const kpiRow1 = [
    { label: 'Total Prospects', value: totalProspects, icon: Users, color: 'blue',
      trend: `${prospects.filter(p => daysSince(p.dateCreation) <= 7 && p.statut !== 'converti').length} cette semaine` },
    { label: "Entretiens aujourd'hui", value: entretiensAujourdhui, icon: Calendar, color: 'green',
      trend: `${entretiens.filter(e => e.resultat === null).length} total à venir` },
    { label: 'En attente de décision', value: enAttente, icon: Clock, color: 'amber', trend: 'Après entretien' },
    { label: 'Taux de conversion', value: `${tauxConversion}%`, icon: TrendingUp, color: 'purple',
      trend: `${prospectsValides.length} converti(s)` },
  ];

  const kpiRow2 = [
    { label: 'Stagiaires en cours', value: stagiairesEnCours, icon: GraduationCap, color: 'teal',
      trend: `${stagiaires.length} total` },
    { label: 'Jurys ce mois', value: jurysACeVenir, icon: Scale, color: 'orange',
      trend: `${jurys.length} total` },
    { label: 'Taux réussite jury', value: `${tauxReussiteJury}%`, icon: TrendingUp, color: 'emerald',
      trend: `${juryReussites.length}/${juryResults.length} réussis` },
    { label: 'Questionnaires en attente', value: questionnairesEnAttente, icon: ClipboardList, color: 'indigo',
      trend: `${questionnaires.length} total` },
  ];

  if (stagiairesInactifs > 0) {
    kpiRow2.push({
      label: 'Stagiaires inactifs', value: stagiairesInactifs, icon: AlertCircle, color: 'red',
      trend: 'Inactifs > 14 jours',
    });
  }

  const colorClasses = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', icon: 'text-blue-600' },
    green: { bg: 'bg-green-50', text: 'text-green-600', icon: 'text-green-600' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-600', icon: 'text-amber-600' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', icon: 'text-purple-600' },
    teal: { bg: 'bg-teal-50', text: 'text-teal-600', icon: 'text-teal-600' },
    orange: { bg: 'bg-orange-50', text: 'text-orange-600', icon: 'text-orange-600' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', icon: 'text-emerald-600' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', icon: 'text-indigo-600' },
    red: { bg: 'bg-red-50', text: 'text-red-600', icon: 'text-red-600' },
  };

  const renderKpiRow = (cards) => (
    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${Math.min(cards.length, 5)} gap-6`}>
      {cards.map((card) => {
        const Icon = card.icon;
        const colors = colorClasses[card.color] || colorClasses.blue;
        return (
          <div key={card.label} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${colors.bg}`}>
                <Icon className={`w-6 h-6 ${colors.icon}`} />
              </div>
            </div>
            <p className="text-sm font-medium text-gray-500">{card.label}</p>
            <p className={`text-3xl font-bold mt-1 ${colors.text}`}>{card.value}</p>
            <p className="text-xs text-gray-400 mt-2">{card.trend}</p>
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      <Header title="Tableau de bord" />

      <div className="p-8 space-y-8">
        {/* KPI Row 1 — Prospection */}
        <div>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Prospection</h2>
          {renderKpiRow(kpiRow1)}
        </div>

        {/* KPI Row 2 — Accompagnement */}
        <div>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Accompagnement & Qualité</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {kpiRow2.map((card) => {
              const Icon = card.icon;
              const colors = colorClasses[card.color] || colorClasses.blue;
              return (
                <div key={card.label} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-lg ${colors.bg}`}>
                      <Icon className={`w-6 h-6 ${colors.icon}`} />
                    </div>
                  </div>
                  <p className="text-sm font-medium text-gray-500">{card.label}</p>
                  <p className={`text-3xl font-bold mt-1 ${colors.text}`}>{card.value}</p>
                  <p className="text-xs text-gray-400 mt-2">{card.trend}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Activité récente + Prochains entretiens */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Activité récente</h2>
            {recentNotifications.length === 0 ? (
              <p className="text-sm text-gray-400">Aucune notification</p>
            ) : (
              <div className="space-y-4">
                {recentNotifications.map((notif) => (
                  <div key={notif.id} className="flex items-start gap-3">
                    <div className="mt-0.5">{notificationIcon(notif.type)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-700 truncate">{notif.message}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{getRelativeTime(notif.date)}</p>
                    </div>
                    {!notif.lu && (
                      <span className="mt-1.5 w-2.5 h-2.5 rounded-full bg-blue-500 flex-shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Prochains entretiens</h2>
            {prochainEntretiens.length === 0 ? (
              <p className="text-sm text-gray-400">Aucun entretien à venir</p>
            ) : (
              <div className="space-y-4">
                {prochainEntretiens.map((entretien) => (
                  <div key={entretien.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800">
                        {getProspectName(entretien.prospectId)}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {getConseillerName(entretien.conseillerId)}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0 ml-4">
                      <p className="text-sm text-gray-700">{formatDateTime(entretien.date)}</p>
                      <span className="inline-block text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded mt-1">
                        {entretien.type}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Prospects récents */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Prospects récents</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Nom</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Diplôme visé</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Statut</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Source</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Date</th>
                </tr>
              </thead>
              <tbody>
                {prospectsRecents.map((prospect) => (
                  <tr key={prospect.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4">
                      <Link to={`/prospects/${prospect.id}`} className="text-blue-600 hover:text-blue-800 font-medium hover:underline">
                        {prospect.prenom} {prospect.nom}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-gray-700">{prospect.diplomeVise}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full ${getStatusColor(prospect.statut)}`}>
                        {getStatusLabel(prospect.statut)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-700">{prospect.source}</td>
                    <td className="py-3 px-4 text-gray-500">{formatDateTime(prospect.dateCreation)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
