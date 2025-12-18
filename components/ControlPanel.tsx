
import React from 'react';
import { DesignRequest, DesignType, VisualStyle, Language } from '../types';

interface ControlPanelProps {
  config: DesignRequest;
  setConfig: (config: DesignRequest) => void;
  onGenerate: () => void;
  loading: boolean;
  t: any;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ config, setConfig, onGenerate, loading, t }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setConfig({ ...config, [name]: value });
  };

  return (
    <div className="w-full lg:w-96 flex flex-col gap-6 h-fit sticky top-6">
      <div className="glass-panel p-6 rounded-2xl flex flex-col gap-5">
        <h2 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
          {t.paramsTitle}
        </h2>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{t.companyLabel}</label>
          <input
            type="text"
            name="companyName"
            value={config.companyName}
            onChange={handleChange}
            placeholder={t.companyPlaceholder}
            className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{t.typeLabel}</label>
            <select
              name="type"
              value={config.type}
              onChange={handleChange}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              {Object.values(DesignType).map(type => (
                <option key={type} value={type}>{type.replace('_', ' ')}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{t.aestheticLabel}</label>
            <select
              name="style"
              value={config.style}
              onChange={handleChange}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              {Object.values(VisualStyle).map(style => (
                <option key={style} value={style}>{style}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{t.industryLabel}</label>
          <input
            type="text"
            name="industry"
            value={config.industry}
            onChange={handleChange}
            placeholder={t.industryPlaceholder}
            className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{t.promptLabel}</label>
          <textarea
            name="prompt"
            value={config.prompt}
            onChange={handleChange}
            rows={3}
            placeholder={t.promptPlaceholder}
            className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{t.aspectRatioLabel}</label>
          <div className="grid grid-cols-3 gap-2">
            {["1:1", "16:9", "9:16"].map((ratio) => (
              <button
                key={ratio}
                onClick={() => setConfig({...config, aspectRatio: ratio as any})}
                className={`py-2 px-1 text-xs rounded border transition-all ${config.aspectRatio === ratio ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-700 text-slate-400 hover:border-slate-500'}`}
              >
                {ratio}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={onGenerate}
          disabled={loading || !config.companyName}
          className={`w-full py-4 px-6 rounded-xl font-bold text-white transition-all shadow-lg flex items-center justify-center gap-2 ${
            loading || !config.companyName
              ? 'bg-slate-700 cursor-not-allowed'
              : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 hover:scale-[1.02] shadow-indigo-500/25'
          }`}
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>{t.generatingStatus}</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>{t.generateBtn}</span>
            </>
          )}
        </button>
      </div>

      <div className="bg-slate-800/30 p-4 rounded-2xl border border-slate-800 text-xs text-slate-500">
        <p className="flex items-center gap-2">
          <svg className="w-4 h-4 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          {t.disclaimer}
        </p>
      </div>
    </div>
  );
};

export default ControlPanel;
