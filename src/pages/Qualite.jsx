import React from 'react';
import { Star, ThumbsUp, Award, GraduationCap, UserX, Users, Clock, ClipboardList } from 'lucide-react';
import Header from '../components/Header';
import { useCRM } from '../context/CRMContext';

const Qualite = () => {
  const { questionnaires, stagiaires, jurys, relances } = useCRM();

  // === Completed questionnaires ===
  const completedQ = questionnaires.filter((q) => q.statut === 'Complété');

  // Taux de satisfaction moyen (q1 + q2 + q3 average across completed)
  const satisfactionMoyenne =
    completedQ.length > 0
      ? (
          completedQ.reduce((sum, q) => {
            const r = q.reponses || {};
            return sum + ((r.q1 || 0) + (r.q2 || 0) + (r.q3 || 0)) / 3;
          }, 0) / completedQ.length
        ).toFixed(1)
      : '—';

  // Score NPS moyen (q4 average)
  const npsMoyen =
    completedQ.length > 0
      ? (
          completedQ.reduce((sum, q) => sum + ((q.reponses || {}).q4 || 0), 0) /
          completedQ.length
        ).toFixed(1)
      : '—';

  // === Jury results ===
  const allCandidats = jurys.flatMap((j) => j.candidats || []);
  const totalPassages = allCandidats.filter((c) => c.resultat && c.resultat !== 'En attente').length;
  const validationTotale = allCandidats.filter((c) => c.resultat === 'Validation totale').length;
  const validationPartielle = allCandidats.filter((c) => c.resultat === 'Validation partielle').length;
  const nonValide = allCandidats.filter((c) => c.resultat === 'Non validé').length;

  const tauxReussite =
    totalPassages > 0
      ? Math.round(((validationTotale + validationPartielle) / totalPassages) * 100)
      : 0;

  const tauxDiplomes =
    totalPassages > 0 ? Math.round((validationTotale / totalPassages) * 100) : 0;

  // === Stagiaires ===
  const totalStagiaires = stagiaires.length;
  const abandons = stagiaires.filter((s) => s.statutGlobal === 'Abandon').length;
  const tauxAbandon =
    totalStagiaires > 0 ? Math.round((abandons / totalStagiaires) * 100) : 0;

  // Durée moyenne accompagnement
  const stagiairesAvecDate = stagiaires.filter((s) => s.dateDebutAccompagnement);
  const dureeMoyenne =
    stagiairesAvecDate.length > 0
      ? Math.round(
          stagiairesAvecDate.reduce((sum, s) => {
            const start = new Date(s.dateDebutAccompagnement);
            const now = new Date();
            return sum + Math.floor((now - start) / (1000 * 60 * 60 * 24));
          }, 0) / stagiairesAvecDate.length
        )
      : '—';

  // Questionnaires en attente
  const questionnairesEnAttente = questionnaires.filter((q) => q.statut !== 'Complété').length;

  // === Stars display ===
  const renderStars = (value) => {
    const numVal = parseFloat(value);
    if (isNaN(numVal)) return '';
    const full = Math.round(numVal);
    return Array.from({ length: 5 }, (_, i) => (i < full ? '⭐' : '☆')).join('');
  };

  const colorClasses = {
    amber: { bg: 'bg-amber-50', text: 'text-amber-600', icon: 'text-amber-600' },
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', icon: 'text-blue-600' },
    green: { bg: 'bg-green-50', text: 'text-green-600', icon: 'text-green-600' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', icon: 'text-emerald-600' },
    red: { bg: 'bg-red-50', text: 'text-red-600', icon: 'text-red-600' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', icon: 'text-indigo-600' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', icon: 'text-purple-600' },
    orange: { bg: 'bg-orange-50', text: 'text-orange-600', icon: 'text-orange-600' },
  };

  const kpiCards = [
    // Row 1
    {
      label: 'Taux de satisfaction moyen',
      value: satisfactionMoyenne !== '—' ? `${satisfactionMoyenne}/5` : '—',
      subtitle: satisfactionMoyenne !== '—' ? renderStars(satisfactionMoyenne) : '',
      icon: Star,
      color: 'amber',
    },
    {
      label: 'Score NPS moyen',
      value: npsMoyen !== '—' ? `${npsMoyen}/10` : '—',
      subtitle: `${completedQ.length} réponse(s)`,
      icon: ThumbsUp,
      color: 'blue',
    },
    {
      label: 'Taux de réussite jury',
      value: `${tauxReussite}%`,
      subtitle: `${validationTotale + validationPartielle}/${totalPassages} passages`,
      icon: Award,
      color: 'green',
    },
    {
      label: 'Taux de diplômés',
      value: `${tauxDiplomes}%`,
      subtitle: `${validationTotale} validation(s) totale(s)`,
      icon: GraduationCap,
      color: 'emerald',
    },
    // Row 2
    {
      label: "Taux d'abandon",
      value: `${tauxAbandon}%`,
      subtitle: `${abandons}/${totalStagiaires} stagiaire(s)`,
      icon: UserX,
      color: 'red',
    },
    {
      label: 'Stagiaires accompagnés',
      value: totalStagiaires,
      subtitle: 'Total',
      icon: Users,
      color: 'indigo',
    },
    {
      label: 'Durée moyenne accompagnement',
      value: dureeMoyenne !== '—' ? `${dureeMoyenne}j` : '—',
      subtitle: `${stagiairesAvecDate.length} stagiaire(s) avec date`,
      icon: Clock,
      color: 'purple',
    },
    {
      label: 'Questionnaires en attente',
      value: questionnairesEnAttente,
      subtitle: `sur ${questionnaires.length} total`,
      icon: ClipboardList,
      color: 'orange',
    },
  ];

  // === Bar chart data ===
  const chartData = [
    { label: 'Validation totale', count: validationTotale, color: 'bg-green-500' },
    { label: 'Validation partielle', count: validationPartielle, color: 'bg-amber-500' },
    { label: 'Non validé', count: nonValide, color: 'bg-red-500' },
  ];
  const maxCount = Math.max(...chartData.map((d) => d.count), 1);

  return (
    <>
      <Header title="Qualité / Indicateurs Qualiopi" />

      <div className="p-8 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            const colors = colorClasses[card.color];
            return (
              <div
                key={card.label}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg ${colors.bg}`}>
                    <Icon className={`w-6 h-6 ${colors.icon}`} />
                  </div>
                </div>
                <p className="text-sm font-medium text-gray-500">{card.label}</p>
                <p className={`text-3xl font-bold mt-1 ${colors.text}`}>{card.value}</p>
                {card.subtitle && (
                  <p className="text-xs text-gray-400 mt-2">{card.subtitle}</p>
                )}
              </div>
            );
          })}
        </div>

        {/* Bar chart section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-6">Résultats par type</h2>
          <div className="space-y-4">
            {chartData.map((item) => (
              <div key={item.label} className="flex items-center gap-4">
                <div className="w-40 text-sm font-medium text-gray-600 flex-shrink-0">
                  {item.label}
                </div>
                <div className="flex-1 bg-gray-100 rounded-full h-8 relative overflow-hidden">
                  <div
                    className={`${item.color} h-full rounded-full transition-all duration-500 flex items-center justify-end pr-3`}
                    style={{ width: `${Math.max((item.count / maxCount) * 100, 8)}%` }}
                  >
                    <span className="text-white text-sm font-bold">{item.count}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {totalPassages === 0 && (
            <p className="text-sm text-gray-400 mt-4 text-center">
              Aucun passage jury enregistré pour le moment
            </p>
          )}
        </div>

        {/* Export button */}
        <div className="flex justify-end">
          <div className="relative group">
            <button
              disabled
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-200 text-gray-400 rounded-lg cursor-not-allowed text-sm font-medium"
            >
              <span>📊</span>
              Exporter les indicateurs (PDF)
            </button>
            <div className="absolute bottom-full mb-2 right-0 hidden group-hover:block bg-gray-800 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap shadow-lg">
              Bientôt disponible
              <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Qualite;
