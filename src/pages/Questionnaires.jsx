import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Send, Eye, Shuffle } from 'lucide-react';
import Header from '../components/Header';
import { useCRM } from '../context/CRMContext';
import { QUESTIONS_SATISFACTION } from '../data/constants';

const COMMENTAIRES_PREDEFINITS = [
  "Très bon accompagnement, je recommande vivement !",
  "L'équipe est professionnelle et à l'écoute.",
  "Quelques améliorations possibles sur la plateforme, mais globalement satisfait.",
  "Excellent suivi tout au long de mon parcours VAE.",
  "Merci pour votre aide précieuse dans l'obtention de mon diplôme.",
  "Bonne expérience, formateur très compétent.",
];

const Questionnaires = () => {
  const { questionnaires, stagiaires, updateQuestionnaire } = useCRM();
  const [expandedRows, setExpandedRows] = useState({});

  // Stats
  const total = questionnaires.length;
  const completes = questionnaires.filter((q) => q.statut === 'Complété').length;
  const enAttente = questionnaires.filter((q) => q.statut !== 'Complété').length;
  const tauxReponse = total > 0 ? Math.round((completes / total) * 100) : 0;

  const getStagiaireName = (stagiaireId) => {
    const s = stagiaires.find((st) => st.id === stagiaireId);
    return s ? `${s.prenom} ${s.nom}` : 'Inconnu';
  };

  const getStatutBadge = (statut) => {
    switch (statut) {
      case 'Non envoyé':
        return 'bg-gray-100 text-gray-700';
      case 'Envoyé':
        return 'bg-blue-100 text-blue-700';
      case 'Complété':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const handleEnvoyer = (id) => {
    updateQuestionnaire(id, { statut: 'Envoyé' });
  };

  const handleSimulerReponse = (id) => {
    const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
    const reponses = {
      q1: randomInt(3, 5),
      q2: randomInt(3, 5),
      q3: randomInt(3, 5),
      q4: randomInt(6, 10),
      q5: COMMENTAIRES_PREDEFINITS[randomInt(0, COMMENTAIRES_PREDEFINITS.length - 1)],
    };
    updateQuestionnaire(id, { statut: 'Complété', reponses });
  };

  const toggleExpand = (id) => {
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderStars = (value, max) => {
    return (
      <span className="text-lg">
        {Array.from({ length: max }, (_, i) => (
          <span key={i}>{i < value ? '⭐' : '☆'}</span>
        ))}
      </span>
    );
  };

  const renderNPS = (value) => {
    let colorClass = 'text-red-600';
    if (value >= 9) colorClass = 'text-green-600';
    else if (value >= 7) colorClass = 'text-amber-600';
    return <span className={`text-2xl font-bold ${colorClass}`}>{value}/10</span>;
  };

  const renderAnswer = (question, reponses) => {
    const value = reponses[question.id];
    if (value === undefined || value === null) return <span className="text-gray-400">—</span>;

    if (question.type === 'stars') {
      return renderStars(value, question.max);
    }
    if (question.type === 'nps') {
      return renderNPS(value);
    }
    if (question.type === 'text') {
      return (
        <blockquote className="border-l-4 border-blue-300 pl-4 italic text-gray-600">
          "{value}"
        </blockquote>
      );
    }
    return <span>{value}</span>;
  };

  const stats = [
    { label: 'Total questionnaires', value: total, color: 'text-gray-800' },
    { label: 'Complétés', value: completes, color: 'text-green-600' },
    { label: 'En attente', value: enAttente, color: 'text-amber-600' },
    { label: 'Taux de réponse', value: `${tauxReponse}%`, color: 'text-blue-600' },
  ];

  return (
    <>
      <Header title="Questionnaires de satisfaction" />

      <div className="p-8 space-y-8">
        {/* Stats row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
            >
              <p className="text-sm font-medium text-gray-500">{stat.label}</p>
              <p className={`text-3xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Stagiaire</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Date de création</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Statut</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {questionnaires.map((q) => {
                  const stagiaire = stagiaires.find((s) => s.id === q.stagiaireId);
                  return (
                    <React.Fragment key={q.id}>
                      <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4">
                          {stagiaire ? (
                            <Link
                              to={`/stagiaires/${stagiaire.id}`}
                              className="text-blue-600 hover:text-blue-800 font-medium hover:underline"
                            >
                              {stagiaire.prenom} {stagiaire.nom}
                            </Link>
                          ) : (
                            <span className="text-gray-400">Inconnu</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-gray-700">
                          {new Date(q.dateCreation).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full ${getStatutBadge(q.statut)}`}
                          >
                            {q.statut}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {q.statut === 'Non envoyé' && (
                            <button
                              onClick={() => handleEnvoyer(q.id)}
                              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                            >
                              <Send className="w-4 h-4" />
                              Envoyer
                            </button>
                          )}
                          {q.statut === 'Envoyé' && (
                            <button
                              onClick={() => handleSimulerReponse(q.id)}
                              className="inline-flex items-center gap-1.5 text-sm font-medium text-purple-600 hover:text-purple-800 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-lg transition-colors"
                            >
                              <Shuffle className="w-4 h-4" />
                              Simuler la réponse
                            </button>
                          )}
                          {q.statut === 'Complété' && (
                            <button
                              onClick={() => toggleExpand(q.id)}
                              className="inline-flex items-center gap-1.5 text-sm font-medium text-green-600 hover:text-green-800 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                              {expandedRows[q.id] ? 'Masquer' : 'Voir les réponses'}
                            </button>
                          )}
                        </td>
                      </tr>
                      {/* Expandable responses row */}
                      {q.statut === 'Complété' && expandedRows[q.id] && (
                        <tr>
                          <td colSpan={4} className="bg-gray-50 px-8 py-6">
                            <div className="space-y-4">
                              <h4 className="text-sm font-semibold text-gray-700 mb-3">
                                Réponses de {getStagiaireName(q.stagiaireId)}
                              </h4>
                              {QUESTIONS_SATISFACTION.map((question) => (
                                <div key={question.id} className="flex flex-col gap-1">
                                  <p className="text-sm font-medium text-gray-600">
                                    {question.question}
                                  </p>
                                  <div className="ml-2">
                                    {renderAnswer(question, q.reponses || {})}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
                {questionnaires.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-gray-400">
                      Aucun questionnaire pour le moment
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default Questionnaires;
