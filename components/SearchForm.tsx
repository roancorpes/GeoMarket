import React, { useState } from 'react';
import { Search, MapPin, Building2, Store } from 'lucide-react';
import { SearchParams } from '../types';

interface SearchFormProps {
  onSearch: (params: SearchParams) => void;
  isLoading: boolean;
}

const SearchForm: React.FC<SearchFormProps> = ({ onSearch, isLoading }) => {
  const [city, setCity] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [segment, setSegment] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Neighborhood is now optional
    if (city && segment) {
      onSearch({ city, neighborhood: neighborhood.trim(), segment });
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 mb-8">
      <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <Search className="w-5 h-5 text-indigo-600" />
        Nova Pesquisa de Mercado
      </h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        <div className="relative">
          <label className="block text-xs font-medium text-gray-500 mb-1 ml-1">Cidade</label>
          <div className="relative">
            <Building2 className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Ex: São Paulo"
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="relative">
          <label className="block text-xs font-medium text-gray-500 mb-1 ml-1">Bairro (Opcional)</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Deixe em branco para toda a cidade"
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
            />
          </div>
        </div>

        <div className="relative">
          <label className="block text-xs font-medium text-gray-500 mb-1 ml-1">Segmento</label>
          <div className="relative">
            <Store className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Ex: Padarias, Academias"
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              value={segment}
              onChange={(e) => setSegment(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="md:col-span-3 mt-2">
          <button
            type="submit"
            disabled={isLoading || !city || !segment}
            className={`w-full py-3 rounded-lg font-semibold text-white shadow-md transition-all flex items-center justify-center gap-2
              ${isLoading 
                ? 'bg-indigo-400 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99]'
              }`}
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Analisando {neighborhood ? `o bairro ${neighborhood}` : 'toda a cidade'}...
              </>
            ) : (
              `Buscar ${segment} em ${city}${neighborhood ? ` (${neighborhood})` : ' (Toda a Cidade)'}`
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SearchForm;