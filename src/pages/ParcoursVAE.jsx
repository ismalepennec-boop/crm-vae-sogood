import React from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Link } from 'react-router-dom';
import { GripVertical, BookOpen, User } from 'lucide-react';
import Header from '../components/Header';
import { useCRM } from '../context/CRMContext';
import { PARCOURS_VAE_COLUMNS } from '../data/constants';
import { formatDate } from '../utils/helpers';

const ParcoursVAE = () => {
  const { stagiaires, moveStagiaire, formateurs } = useCRM();

  const getStagiairesByStatut = (statutId) => {
    return stagiaires.filter((s) => s.statutParcours === statutId);
  };

  const handleDragEnd = (result) => {
    const { draggableId, destination } = result;
    if (!destination) return;
    const newStatut = destination.droppableId;
    moveStagiaire(draggableId, newStatut);
  };

  const getFormateur = (formateurId) => {
    return formateurs.find((f) => f.id === formateurId);
  };

  const getProgressionPercent = (columnId) => {
    const index = PARCOURS_VAE_COLUMNS.findIndex((c) => c.id === columnId);
    if (index < 0) return 0;
    return Math.round(((index + 1) / PARCOURS_VAE_COLUMNS.length) * 100);
  };

  return (
    <>
      <Header title="Parcours VAE" />
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="overflow-x-auto">
          <div className="flex gap-4 px-8 py-6 min-w-max">
            {PARCOURS_VAE_COLUMNS.map((column) => {
              const columnStagiaires = getStagiairesByStatut(column.id);

              return (
                <div
                  key={column.id}
                  className="min-w-[260px] w-[260px] bg-white/50 rounded-xl border border-gray-200 flex flex-col"
                >
                  {/* Column Header */}
                  <div className={`px-4 py-3 rounded-t-xl ${column.color}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${column.dotColor}`} />
                        <h3 className={`text-sm font-semibold ${column.textColor}`}>
                          {column.label}
                        </h3>
                      </div>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${column.color} ${column.textColor}`}>
                        {columnStagiaires.length}
                      </span>
                    </div>
                  </div>

                  {/* Droppable Area */}
                  <Droppable droppableId={column.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 p-3 min-h-[120px] transition-colors ${
                          snapshot.isDraggingOver ? 'bg-blue-50/50' : ''
                        }`}
                      >
                        {columnStagiaires.length === 0 ? (
                          <div className="flex items-center justify-center h-full">
                            <p className="text-sm text-gray-400 italic">Aucun stagiaire</p>
                          </div>
                        ) : (
                          columnStagiaires.map((stagiaire, index) => {
                            const formateur = getFormateur(stagiaire.formateurId);
                            const progression = getProgressionPercent(column.id);

                            return (
                              <Draggable
                                key={stagiaire.id}
                                draggableId={stagiaire.id}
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
                                        to={`/stagiaires/${stagiaire.id}`}
                                        className="text-sm font-semibold text-gray-900 hover:text-blue-600 transition-colors"
                                      >
                                        {stagiaire.nom} {stagiaire.prenom}
                                      </Link>
                                      <div
                                        {...provided.dragHandleProps}
                                        className="text-gray-400 hover:text-gray-600"
                                      >
                                        <GripVertical size={16} />
                                      </div>
                                    </div>

                                    {stagiaire.diplomePrepare && (
                                      <div className="flex items-center gap-1.5 mb-2">
                                        <BookOpen size={12} className="text-indigo-500" />
                                        <span className="inline-block text-xs font-medium px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600">
                                          {stagiaire.diplomePrepare}
                                        </span>
                                      </div>
                                    )}

                                    {formateur && (
                                      <div className="flex items-center gap-2 mb-2">
                                        {formateur.avatar ? (
                                          <img
                                            src={formateur.avatar}
                                            alt={formateur.nom}
                                            className="w-5 h-5 rounded-full object-cover"
                                          />
                                        ) : (
                                          <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center">
                                            <User size={12} className="text-gray-500" />
                                          </div>
                                        )}
                                        <span className="text-xs text-gray-600">
                                          {formateur.prenom} {formateur.nom}
                                        </span>
                                      </div>
                                    )}

                                    {/* Mini progression bar */}
                                    <div className="mt-2">
                                      <div className="flex items-center justify-between mb-1">
                                        <span className="text-[10px] text-gray-400">Progression</span>
                                        <span className="text-[10px] text-gray-400">{progression}%</span>
                                      </div>
                                      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                          className="h-full bg-blue-500 rounded-full transition-all"
                                          style={{ width: `${progression}%` }}
                                        />
                                      </div>
                                    </div>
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
    </>
  );
};

export default ParcoursVAE;
