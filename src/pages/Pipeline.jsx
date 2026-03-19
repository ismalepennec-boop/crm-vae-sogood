import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Link } from 'react-router-dom';
import { GripVertical, User, Calendar, CreditCard } from 'lucide-react';
import Header from '../components/Header';
import { useCRM } from '../context/CRMContext';
import { PIPELINE_COLUMNS } from '../data/constants';
import { formatDate } from '../utils/helpers';

const Pipeline = () => {
  const { prospects, moveProspect, convertProspect, conseillers, formateurs } = useCRM();
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [convertingProspect, setConvertingProspect] = useState(null);
  const [convertForm, setConvertForm] = useState({
    formateurId: '',
    dateDebutAccompagnement: new Date().toISOString().split('T')[0],
    dateFinPrevisionnelle: '',
    financementMontant: '',
    financementOrganisme: '',
  });

  // Filter out converted prospects from pipeline
  const pipelineProspects = prospects.filter((p) => p.statut !== 'converti');

  const getProspectsByStatut = (statutId) => {
    return pipelineProspects.filter((p) => p.statut === statutId);
  };

  const handleDragEnd = (result) => {
    const { draggableId, destination } = result;
    if (!destination) return;
    const newStatut = destination.droppableId;

    // If moving to "valide" → trigger conversion modal
    if (newStatut === 'valide') {
      const prospect = prospects.find((p) => p.id === draggableId);
      if (prospect && prospect.statut !== 'valide') {
        setConvertingProspect(prospect);
        setShowConvertModal(true);
        // Still move to valide first
        moveProspect(draggableId, newStatut);
        return;
      }
    }

    moveProspect(draggableId, newStatut);
  };

  const handleConvert = () => {
    if (!convertingProspect) return;
    const endDate = convertForm.dateFinPrevisionnelle
      ? new Date(convertForm.dateFinPrevisionnelle).toISOString()
      : null;
    convertProspect(convertingProspect.id, {
      formateurId: convertForm.formateurId || null,
      dateDebutAccompagnement: new Date(convertForm.dateDebutAccompagnement).toISOString(),
      dateFinPrevisionnelle: endDate,
      financementMontant: convertForm.financementMontant ? Number(convertForm.financementMontant) : 0,
      financementOrganisme: convertForm.financementOrganisme,
    });
    setShowConvertModal(false);
    setConvertingProspect(null);
    setConvertForm({
      formateurId: '',
      dateDebutAccompagnement: new Date().toISOString().split('T')[0],
      dateFinPrevisionnelle: '',
      financementMontant: '',
      financementOrganisme: '',
    });
  };

  const getConseiller = (conseillerId) => {
    return conseillers.find((c) => c.id === conseillerId);
  };

  return (
    <>
      <Header title="Pipeline de prospection" subtitle={`${pipelineProspects.length} prospects actifs`} />
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="overflow-x-auto">
          <div className="flex gap-4 px-8 py-6 min-w-max">
            {PIPELINE_COLUMNS.map((column) => {
              const columnProspects = getProspectsByStatut(column.id);

              return (
                <div
                  key={column.id}
                  className="min-w-[280px] w-[280px] bg-white/50 rounded-xl border border-gray-200 flex flex-col"
                >
                  <div className={`px-4 py-3 rounded-t-xl ${column.color}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${column.dotColor}`} />
                        <h3 className={`text-sm font-semibold ${column.textColor}`}>
                          {column.label}
                        </h3>
                      </div>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${column.color} ${column.textColor}`}>
                        {columnProspects.length}
                      </span>
                    </div>
                  </div>

                  <Droppable droppableId={column.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 p-3 min-h-[120px] transition-colors ${
                          snapshot.isDraggingOver ? 'bg-blue-50/50' : ''
                        }`}
                      >
                        {columnProspects.length === 0 ? (
                          <div className="flex items-center justify-center h-full">
                            <p className="text-sm text-gray-400 italic">Aucun prospect</p>
                          </div>
                        ) : (
                          columnProspects.map((prospect, index) => {
                            const conseiller = getConseiller(prospect.conseillerId);

                            return (
                              <Draggable
                                key={prospect.id}
                                draggableId={prospect.id}
                                index={index}
                              >
                                {(provided, snapshot) => (
                                  <div
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-3 hover:shadow-md transition-shadow cursor-grab ${
                                      snapshot.isDragging
                                        ? 'shadow-lg ring-2 ring-blue-400'
                                        : ''
                                    }`}
                                  >
                                    <div className="flex items-start justify-between mb-2">
                                      <Link
                                        to={`/prospects/${prospect.id}`}
                                        className="text-sm font-semibold text-gray-900 hover:text-blue-600 transition-colors"
                                      >
                                        {prospect.prenom} {prospect.nom}
                                      </Link>
                                      <div
                                        {...provided.dragHandleProps}
                                        className="text-gray-400 hover:text-gray-600"
                                      >
                                        <GripVertical size={16} />
                                      </div>
                                    </div>

                                    {prospect.diplomeVise && (
                                      <span className="inline-block text-xs font-medium px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 mb-2">
                                        {prospect.diplomeVise}
                                      </span>
                                    )}

                                    {prospect.financement && (
                                      <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-2">
                                        <CreditCard size={12} />
                                        <span>{prospect.financement}</span>
                                      </div>
                                    )}

                                    {conseiller && (
                                      <div className="flex items-center gap-2 mb-2">
                                        <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center">
                                          <User size={12} className="text-gray-500" />
                                        </div>
                                        <span className="text-xs text-gray-600">
                                          {conseiller.nom}
                                        </span>
                                      </div>
                                    )}

                                    {prospect.dateCreation && (
                                      <div className="flex items-center gap-1.5 text-xs text-gray-400">
                                        <Calendar size={12} />
                                        <span>{formatDate(prospect.dateCreation)}</span>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </Draggable>
                            );
                          })
                        )}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </div>
      </DragDropContext>

      {/* Conversion Modal */}
      {showConvertModal && convertingProspect && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Convertir en stagiaire
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              {convertingProspect.prenom} {convertingProspect.nom} — {convertingProspect.diplomeVise}
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Formateur référent</label>
                <select
                  value={convertForm.formateurId}
                  onChange={(e) => setConvertForm({ ...convertForm, formateurId: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Sélectionner un formateur</option>
                  {formateurs.map((f) => (
                    <option key={f.id} value={f.id}>{f.nom} — {f.specialite}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date début</label>
                  <input
                    type="date"
                    value={convertForm.dateDebutAccompagnement}
                    onChange={(e) => setConvertForm({ ...convertForm, dateDebutAccompagnement: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date fin prévisionnelle</label>
                  <input
                    type="date"
                    value={convertForm.dateFinPrevisionnelle}
                    onChange={(e) => setConvertForm({ ...convertForm, dateFinPrevisionnelle: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Montant financement (€)</label>
                  <input
                    type="number"
                    value={convertForm.financementMontant}
                    onChange={(e) => setConvertForm({ ...convertForm, financementMontant: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="3500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Organisme financeur</label>
                  <input
                    type="text"
                    value={convertForm.financementOrganisme}
                    onChange={(e) => setConvertForm({ ...convertForm, financementOrganisme: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ex: Caisse des Dépôts"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => { setShowConvertModal(false); setConvertingProspect(null); }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleConvert}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Convertir en stagiaire
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Pipeline;
