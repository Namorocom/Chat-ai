
import React from 'react';
import { GeneratedDesign, DesignRequest } from '../types';

interface DesignCanvasProps {
  design: GeneratedDesign | null;
  loading: boolean;
  onDownload: () => void;
  t: any;
  activeConfig?: DesignRequest;
}

const DesignCanvas: React.FC<DesignCanvasProps> = ({ design, loading, onDownload, t, activeConfig }) => {
  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center space-y-6 min-h-[500px] glass-panel rounded-2xl p-8 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 animate-loading-bar"></div>
        
        <div className="relative">
          <div className="w-24 h-24 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 border-4 border-purple-500 border-b-transparent rounded-full animate-spin-slow"></div>
          </div>
        </div>

        <div className="text-center w-full max-w-md">
          <h3 className="text-xl font-bold text-white mb-2">{t.loadingTitle}</h3>
          <p className="text-slate-400 text-sm mb-8">{t.loadingSubtitle}</p>
          
          {activeConfig && (
            <div className="bg-slate-900/50 border border-slate-700/50 rounded-2xl p-4 text-left space-y-3 animate-in fade-in slide-in-from-bottom-4">
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Parâmetros Ativos</span>
                <span className="text-[10px] font-bold text-slate-500 uppercase">{activeConfig.aspectRatio}</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[9px] text-slate-500 uppercase font-bold tracking-tighter">Empresa</p>
                  <p className="text-xs text-white truncate font-medium">{activeConfig.companyName}</p>
                </div>
                <div>
                  <p className="text-[9px] text-slate-500 uppercase font-bold tracking-tighter">Estilo</p>
                  <p className="text-xs text-white truncate font-medium">{activeConfig.style}</p>
                </div>
              </div>
              <div>
                <p className="text-[9px] text-slate-500 uppercase font-bold tracking-tighter mb-1">Prompt de Visão</p>
                <p className="text-[11px] text-slate-300 italic leading-relaxed line-clamp-3">
                  "{activeConfig.prompt || 'Gerando detalhes automáticos baseados no setor...'}"
                </p>
              </div>
            </div>
          )}
        </div>

        <style>{`
          .animate-spin-slow {
            animation: spin 3s linear infinite;
          }
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          @keyframes loading-bar {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
          .animate-loading-bar {
            animation: loading-bar 2s ease-in-out infinite;
          }
        `}</style>
      </div>
    );
  }

  if (!design) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[500px] glass-panel rounded-2xl border-dashed border-2 border-slate-700">
        <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-4">
          <svg className="w-10 h-10 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 className="text-xl font-medium text-slate-400">{t.emptyTitle}</h3>
        <p className="text-slate-500 text-sm mt-2">{t.emptySubtitle}</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center glass-panel rounded-2xl overflow-hidden group transition-all duration-500 hover:shadow-2xl hover:shadow-indigo-500/10">
      <div className="w-full relative bg-slate-900 flex items-center justify-center overflow-hidden">
        <img 
          src={design.imageUrl} 
          alt="Generated Design" 
          className="max-w-full max-h-[70vh] object-contain transition-transform duration-700 group-hover:scale-[1.02]"
        />
        
        <div className="absolute top-4 right-4 flex gap-2">
          <button 
            onClick={onDownload}
            className="p-3 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white/20 transition-colors shadow-lg"
            title={t.downloadTooltip}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          </button>
        </div>
      </div>
      
      <div className="p-6 w-full border-t border-white/5 bg-slate-800/50">
        <div className="flex justify-between items-start">
          <div>
            <h4 className="text-lg font-bold text-white mb-1">{design.request.companyName}</h4>
            <div className="flex gap-2 flex-wrap">
              <span className="px-2 py-1 bg-indigo-500/20 text-indigo-400 text-xs rounded-md uppercase font-bold tracking-wider">{design.request.type.replace('_', ' ')}</span>
              <span className="px-2 py-1 bg-purple-500/20 text-purple-400 text-xs rounded-md uppercase font-bold tracking-wider">{design.request.style}</span>
            </div>
          </div>
          <div className="text-right">
             <span className="text-xs text-slate-500 block mb-1">{t.generatedAt} {new Date(design.timestamp).toLocaleTimeString()}</span>
             <p className="text-xs text-slate-400 italic max-w-md line-clamp-2">"{design.request.prompt}"</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DesignCanvas;
