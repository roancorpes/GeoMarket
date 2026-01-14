import React, { useState } from 'react';
import { Map as MapIcon, AlertCircle, LayoutGrid, MapPin } from 'lucide-react';
import SearchForm from './components/SearchForm';
import ResultsGrid from './components/ResultsGrid';
import ReportTable from './components/ReportTable';
import MapView from './components/MapView';
import { AppStatus, BusinessLocation, BusinessReportItem, SearchParams } from './types';
import { searchBusinessesOnMap, generateDetailedReport } from './services/geminiService';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [locations, setLocations] = useState<BusinessLocation[]>([]);
  const [searchSummary, setSearchSummary] = useState<string>("");
  const [reportData, setReportData] = useState<BusinessReportItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [viewType, setViewType] = useState<'grid' | 'map'>('grid');

  const handleSearch = async (params: SearchParams) => {
    setStatus(AppStatus.SEARCHING);
    setErrorMsg(null);
    setReportData([]);
    setSearchSummary(""); 
    setLocations([]);
    
    try {
      const result = await searchBusinessesOnMap(params.segment, params.city, params.neighborhood);
      setLocations(result.locations);
      setSearchSummary(result.rawText);
      setStatus(AppStatus.RESULTS_READY);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Falha ao buscar locais. Verifique sua chave API ou tente novamente.");
      setStatus(AppStatus.ERROR);
    }
  };

  const handleGenerateReport = async (locationsToReport: BusinessLocation[]) => {
    if (locationsToReport.length === 0) return;

    setStatus(AppStatus.GENERATING_REPORT);
    try {
      const report = await generateDetailedReport(locationsToReport);
      setReportData(report);
      setStatus(AppStatus.REPORT_READY);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Erro ao gerar o relatório detalhado.");
      setStatus(AppStatus.RESULTS_READY);
    }
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="bg-indigo-700 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
              <MapIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">GeoMarket Scout</h1>
              <p className="text-xs text-indigo-200">Pesquisa de Mercado via Google Maps & IA</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Intro Text */}
        {status === AppStatus.IDLE && (
          <div className="mb-8 text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-800 mb-3">Encontre Oportunidades Comerciais</h2>
            <p className="text-gray-600">
              Mapeie concorrentes e parceiros em qualquer bairro. Obtenha contagens precisas e relatórios com contatos potenciais usando a inteligência do Gemini.
            </p>
          </div>
        )}

        {/* Search Form */}
        <SearchForm 
          onSearch={handleSearch} 
          isLoading={status === AppStatus.SEARCHING} 
        />

        {/* Error Message */}
        {status === AppStatus.ERROR && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r flex items-center gap-3 animate-pulse">
            <AlertCircle className="w-5 h-5" />
            {errorMsg}
          </div>
        )}

        {/* Results Area */}
        {(status === AppStatus.RESULTS_READY || status === AppStatus.GENERATING_REPORT || status === AppStatus.REPORT_READY) && (
          <div className="space-y-6">
            
            {/* View Toggle */}
            <div className="flex justify-end mb-2">
              <div className="bg-white p-1 rounded-xl shadow-sm border border-gray-200 flex gap-1">
                <button 
                  onClick={() => setViewType('grid')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${viewType === 'grid' ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:bg-gray-100'}`}
                >
                  <LayoutGrid className="w-4 h-4" />
                  Lista
                </button>
                <button 
                  onClick={() => setViewType('map')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${viewType === 'map' ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:bg-gray-100'}`}
                >
                  <MapPin className="w-4 h-4" />
                  Mapa
                </button>
              </div>
            </div>

            {viewType === 'grid' ? (
              <ResultsGrid 
                locations={locations} 
                searchSummary={searchSummary}
                onGenerateReport={handleGenerateReport}
                isGenerating={status === AppStatus.GENERATING_REPORT}
              />
            ) : (
              <MapView locations={locations} />
            )}
          </div>
        )}

        {/* Report Area */}
        {status === AppStatus.REPORT_READY && (
          <ReportTable data={reportData} />
        )}

      </main>
      
      {/* Footer */}
      <footer className="text-center text-gray-400 text-sm py-6 border-t border-gray-200 mt-auto">
        <p>© {new Date().getFullYear()} GeoMarket Scout. Powered by Google Gemini & Maps Grounding.</p>
      </footer>
    </div>
  );
};

export default App;