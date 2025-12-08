import React, { useState, useEffect } from 'react';
import { MapPin, ExternalLink, FileText, Info, Trophy, ListPlus } from 'lucide-react';
import { BusinessLocation } from '../types';

interface ResultsGridProps {
  locations: BusinessLocation[];
  searchSummary?: string;
  onGenerateReport: (filteredLocations: BusinessLocation[]) => void;
  isGenerating: boolean;
}

const ResultsGrid: React.FC<ResultsGridProps> = ({ locations, searchSummary, onGenerateReport, isGenerating }) => {
  const [viewMode, setViewMode] = useState<'top20' | 'rest'>('top20');
  
  // Reset view mode when new locations arrive
  useEffect(() => {
    setViewMode('top20');
  }, [locations]);

  if (locations.length === 0) {
    return (
      <div className="text-center p-12 bg-white rounded-xl border border-dashed border-gray-300">
        <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">Nenhum local encontrado nesta região.</p>
      </div>
    );
  }

  const top20 = locations.slice(0, 20);
  const rest = locations.slice(20);
  
  const displayedLocations = viewMode === 'top20' ? top20 : rest;
  const hasRest = rest.length > 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 slide-in-from-bottom-4">
      
      {/* AI Analysis Summary */}
      {searchSummary && (
        <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex gap-3 text-blue-800 text-sm shadow-sm">
           <Info className="w-5 h-5 shrink-0 mt-0.5" />
           <div>
             <span className="font-semibold block mb-1">Análise de Mercado da IA:</span>
             <p>{searchSummary}</p>
           </div>
        </div>
      )}

      {/* Control Bar */}
      <div className="bg-white p-4 rounded-xl shadow-md border border-gray-100">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Tabs / Filter Buttons */}
          <div className="flex bg-gray-100 p-1 rounded-lg w-full md:w-auto">
            <button
              onClick={() => setViewMode('top20')}
              className={`flex-1 md:flex-none px-6 py-2 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2
                ${viewMode === 'top20' 
                  ? 'bg-white text-indigo-700 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              <Trophy className="w-4 h-4" />
              Top 20 (Mais Populares)
              <span className="ml-1 bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full text-xs">
                {top20.length}
              </span>
            </button>
            
            <button
              onClick={() => setViewMode('rest')}
              disabled={!hasRest}
              className={`flex-1 md:flex-none px-6 py-2 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2
                ${viewMode === 'rest' 
                  ? 'bg-white text-indigo-700 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700'
                }
                ${!hasRest ? 'opacity-60 cursor-not-allowed' : ''}
              `}
            >
              <ListPlus className="w-4 h-4" />
              {hasRest ? 'Ver Restantes' : 'Apenas Principais Encontrados'}
              {hasRest && (
                <span className="ml-1 bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full text-xs">
                  {rest.length}
                </span>
              )}
            </button>
          </div>

          {/* Action Button */}
          <button
            onClick={() => onGenerateReport(locations)}
            disabled={isGenerating || locations.length === 0}
            className={`w-full md:w-auto px-6 py-2.5 rounded-full font-medium flex items-center justify-center gap-2 transition-all shadow-md
              ${isGenerating 
                ? 'bg-gray-100 text-gray-400 cursor-wait' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95'
              }`}
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Gerando...
              </>
            ) : (
              <>
                <FileText className="w-4 h-4" />
                Gerar Relatório Completo ({locations.length})
              </>
            )}
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayedLocations.map((loc, index) => (
          <div key={index} className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
               <a 
                 href={loc.uri} 
                 target="_blank" 
                 rel="noopener noreferrer"
                 className="p-2 bg-gray-100 rounded-full hover:bg-indigo-100 hover:text-indigo-600 block transition-colors"
                 title="Abrir no Google Maps"
               >
                 <ExternalLink className="w-4 h-4" />
               </a>
            </div>
            <div className="flex items-start gap-3">
              <div className="p-2 bg-indigo-50 rounded-lg shrink-0 text-center min-w-[3rem]">
                 <span className="block text-xs font-bold text-indigo-400 mb-0.5">
                   #{viewMode === 'top20' ? index + 1 : index + 21}
                 </span>
                <MapPin className="w-6 h-6 text-indigo-600 mx-auto" />
              </div>
              <div className="min-w-0">
                <h4 className="font-semibold text-gray-900 truncate pr-6" title={loc.title}>{loc.title}</h4>
                <p className="text-xs text-gray-500 mt-1">
                   {viewMode === 'top20' ? 'Alta relevância na região' : 'Estabelecimento na região'}
                </p>
                {loc.uri && (
                  <a 
                    href={loc.uri} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-xs text-indigo-600 hover:underline mt-2 inline-block"
                  >
                    Ver localização
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ResultsGrid;