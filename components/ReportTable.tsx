import React, { useState } from 'react';
import { Phone, Instagram, MapPin, Download, MessageCircle, ExternalLink, Send, X, Check, Copy } from 'lucide-react';
import { BusinessReportItem } from '../types';

interface ReportTableProps {
  data: BusinessReportItem[];
}

const ReportTable: React.FC<ReportTableProps> = ({ data }) => {
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkMessage, setBulkMessage] = useState("Olá, encontrei sua empresa no Google Maps e gostaria de mais informações sobre seus serviços.");
  const [sentStatus, setSentStatus] = useState<Record<number, boolean>>({});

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
    if (!clean.startsWith('55') && clean.length <= 11) {
      finalNumber = `55${clean}`;
    }

    return `https://wa.me/${finalNumber}`;
  };

  const getInstagramUrl = (handle: string): string | null => {
    if (!handle || handle.toLowerCase().includes('não disponível') || handle.toLowerCase().includes('not available')) {
      return null;
    }
    const cleanHandle = handle.replace('@', '').trim();
    return `https://www.instagram.com/${cleanHandle}/`;
  };

  // Filter contacts valid for bulk sending
  const validContacts = data.map((item, idx) => {
    const url = getWhatsAppUrl(item.phone);
    return { ...item, originalIndex: idx, waBaseUrl: url };
  }).filter(item => item.waBaseUrl !== null);

  const handleBulkSend = (index: number, baseUrl: string) => {
    const finalUrl = `${baseUrl}?text=${encodeURIComponent(bulkMessage)}`;
    window.open(finalUrl, '_blank');
    setSentStatus(prev => ({ ...prev, [index]: true }));
  };

  const copyAllNumbers = () => {
    const numbers = validContacts.map(c => c.phone.replace(/\D/g, '')).join('\n');
    navigator.clipboard.writeText(numbers);
    alert(`${validContacts.length} números copiados para a área de transferência!`);
  };

  return (
    <div className="mt-8 animate-in fade-in duration-700 slide-in-from-bottom-8">
      <div className="flex flex-col md:flex-row justify-between items-end mb-4 gap-4">
        <div>
           <h3 className="text-xl font-bold text-gray-800">Relatório de Contatos</h3>
           <p className="text-sm text-gray-500">Dados enriquecidos via IA (sujeitos a verificação).</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsBulkModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm text-sm font-medium"
          >
            <Send className="w-4 h-4" />
            Disparo em Massa
          </button>
          <button 
            onClick={downloadCSV}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm text-sm font-medium"
          >
            <Download className="w-4 h-4" />
            Exportar CSV
          </button>
        </div>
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
                const instaUrl = getInstagramUrl(item.instagram);
                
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
                        <Instagram className="w-3 h-3 text-pink-500 shrink-0" />
                        {instaUrl ? (
                          <a 
                            href={instaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-indigo-600 hover:text-indigo-800 hover:underline transition-colors flex items-center gap-1"
                            title="Abrir Instagram"
                          >
                            {item.instagram}
                            <ExternalLink className="w-3 h-3 opacity-50" />
                          </a>
                        ) : (
                          <span className="text-sm text-gray-500">
                            {item.instagram}
                          </span>
                        )}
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

      {/* Bulk Send Modal */}
      {isBulkModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-indigo-50 rounded-t-xl">
              <div>
                <h3 className="text-xl font-bold text-indigo-900 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  Painel de Disparo Rápido
                </h3>
                <p className="text-sm text-indigo-700 mt-1">
                  {validContacts.length} contatos com WhatsApp identificados
                </p>
              </div>
              <button onClick={() => setIsBulkModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mensagem Padrão (será preenchida automaticamente)
                </label>
                <textarea
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm min-h-[80px]"
                  value={bulkMessage}
                  onChange={(e) => setBulkMessage(e.target.value)}
                  placeholder="Digite a mensagem que deseja enviar para todos..."
                />
              </div>

              <div className="flex justify-between items-center mb-3">
                 <h4 className="font-semibold text-gray-800">Fila de Envio</h4>
                 <button 
                   onClick={copyAllNumbers}
                   className="text-xs flex items-center gap-1 text-gray-500 hover:text-indigo-600 transition-colors"
                 >
                   <Copy className="w-3 h-3" />
                   Copiar lista de números
                 </button>
              </div>

              <div className="space-y-2">
                {validContacts.length === 0 ? (
                   <div className="text-center py-8 text-gray-400">
                     Nenhum número de WhatsApp válido identificado na lista.
                   </div>
                ) : (
                  validContacts.map((item, idx) => {
                    const isSent = sentStatus[item.originalIndex];
                    return (
                      <div 
                        key={idx} 
                        className={`flex items-center justify-between p-3 rounded-lg border transition-all
                          ${isSent ? 'bg-green-50 border-green-200 opacity-70' : 'bg-white border-gray-100 hover:border-indigo-200 hover:shadow-sm'}
                        `}
                      >
                        <div className="min-w-0">
                          <p className={`font-medium truncate ${isSent ? 'text-green-800' : 'text-gray-900'}`}>
                            {item.name}
                          </p>
                          <p className="text-xs text-gray-500">{item.phone}</p>
                        </div>
                        
                        <button
                          onClick={() => item.waBaseUrl && handleBulkSend(item.originalIndex, item.waBaseUrl)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all shrink-0
                            ${isSent 
                              ? 'bg-transparent text-green-600 cursor-default' 
                              : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 shadow-sm'
                            }`}
                        >
                          {isSent ? (
                            <>
                              <Check className="w-4 h-4" />
                              Enviado
                            </>
                          ) : (
                            <>
                              Enviar
                              <ExternalLink className="w-3 h-3 opacity-80" />
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
            
            <div className="p-4 border-t border-gray-100 bg-gray-50 rounded-b-xl text-center text-xs text-gray-500">
              Devido a limitações de segurança dos navegadores, é necessário clicar em "Enviar" para cada contato individualmente.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportTable;