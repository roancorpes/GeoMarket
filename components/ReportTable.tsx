import React from 'react';
import { Phone, Instagram, MapPin, Download, MessageCircle } from 'lucide-react';
import { BusinessReportItem } from '../types';

interface ReportTableProps {
  data: BusinessReportItem[];
}

const ReportTable: React.FC<ReportTableProps> = ({ data }) => {
  const downloadCSV = () => {
    const headers = ["Nome", "Telefone", "Instagram", "Endereço"];
    const csvContent = [
      headers.join(","),
      ...data.map(row => 
        `"${row.name}","${row.phone}","${row.instagram}","${row.address}"`
      )
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'relatorio_comercial.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getWhatsAppUrl = (phoneStr: string): string | null => {
    if (!phoneStr) return null;
    
    // Remove all non-numeric characters
    const clean = phoneStr.replace(/\D/g, '');
    
    // Basic validation: needs to have at least 10 digits (DDD + Number)
    // This filters out "Não disponível" or incomplete numbers
    if (clean.length < 10) return null;

    let finalNumber = clean;
    
    // Heuristic: If it doesn't start with 55 and it looks like a Brazilian number (10-11 digits), add 55
    // This assumes the context of the app is primarily for Brazil based on the language
    if (!clean.startsWith('55') && clean.length <= 11) {
      finalNumber = `55${clean}`;
    }

    return `https://wa.me/${finalNumber}`;
  };

  return (
    <div className="mt-8 animate-in fade-in duration-700 slide-in-from-bottom-8">
      <div className="flex justify-between items-end mb-4">
        <div>
           <h3 className="text-xl font-bold text-gray-800">Relatório de Contatos</h3>
           <p className="text-sm text-gray-500">Dados enriquecidos via IA (sujeitos a verificação).</p>
        </div>
        <button 
          onClick={downloadCSV}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm text-sm font-medium"
        >
          <Download className="w-4 h-4" />
          Exportar CSV
        </button>
      </div>
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="p-4 font-semibold text-gray-600 text-sm">Empresa</th>
                <th className="p-4 font-semibold text-gray-600 text-sm">Telefone (Estimado)</th>
                <th className="p-4 font-semibold text-gray-600 text-sm">Instagram (Estimado)</th>
                <th className="p-4 font-semibold text-gray-600 text-sm">Endereço</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.map((item, idx) => {
                const waLink = getWhatsAppUrl(item.phone);
                
                return (
                  <tr key={idx} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="p-4 font-medium text-gray-900">{item.name}</td>
                    <td className="p-4 text-gray-600">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <Phone className="w-3 h-3 text-gray-400" />
                          <span className="text-sm">{item.phone}</span>
                        </div>
                        {waLink && (
                          <a 
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-600 hover:bg-green-500 hover:text-white transition-all shadow-sm"
                            title="Iniciar conversa no WhatsApp"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-gray-600">
                      <div className="flex items-center gap-2">
                        <Instagram className="w-3 h-3 text-pink-500" />
                        <span className="text-sm text-indigo-600 hover:underline cursor-pointer">
                          {item.instagram}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-gray-500 text-sm">
                       <div className="flex items-start gap-2 max-w-xs">
                         <MapPin className="w-3 h-3 text-gray-400 mt-1 shrink-0" />
                         {item.address}
                       </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportTable;