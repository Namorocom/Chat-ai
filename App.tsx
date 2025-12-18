
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { DesignRequest, GeneratedDesign, DesignType, VisualStyle, Language } from './types';
import { generateDesignImage } from './services/geminiService';
import ControlPanel from './components/ControlPanel';
import DesignCanvas from './components/DesignCanvas';
import LoginPage from './components/LoginPage';

const translations = {
  en: {
    historyTitle: "Generation History",
    historyLink: "History ↓",
    homeLink: "Home ↑",
    configBtn: "Setup API Key",
    configNeededTitle: "Configuration Required",
    configNeededSubtitle: "To use AdGenius AI, you must select an API Key with billing enabled.",
    configLink: "See billing documentation",
    selectKeyBtn: "Select API Key",
    paramsTitle: "Design Parameters",
    companyLabel: "Company Name",
    companyPlaceholder: "e.g. Lumina Tech",
    typeLabel: "Project Type",
    aestheticLabel: "Visual Aesthetic",
    industryLabel: "Industry / Sector",
    industryPlaceholder: "e.g. Artificial Intelligence",
    promptLabel: "Design Focus (Prompt)",
    promptPlaceholder: "Describe key elements like 'geometric shapes', 'nature motifs'...",
    aspectRatioLabel: "Aspect Ratio",
    generateBtn: "Magic Generate",
    generatingStatus: "Generating...",
    disclaimer: "AI-generated images focus on aesthetics. For complex branding, manual refinements are recommended.",
    loadingTitle: "Architecting your vision...",
    loadingSubtitle: "Our AI agent is mixing styles and colors to create your perfect design.",
    emptyTitle: "Your masterpiece awaits",
    emptySubtitle: "Configure the panel on the left to start generating",
    downloadTooltip: "Download Design",
    generatedAt: "Generated",
    errorTitle: "Error",
    apiKeyError: "API Key Error: Please ensure you have selected an API key from a paid GCP project with billing enabled.",
    copyright: "© 2024 AdGenius AI - AI Powered Advertising Design."
  },
  pt: {
    historyTitle: "Histórico de Criação",
    historyLink: "Histórico ↓",
    homeLink: "Início ↑",
    configBtn: "Configurar API Key",
    configNeededTitle: "Configuração Necessária",
    configNeededSubtitle: "Para utilizar a IA do AdGenius, você deve selecionar uma API Key com faturamento habilitado.",
    configLink: "Veja documentação de faturamento",
    selectKeyBtn: "Selecionar API Key",
    paramsTitle: "Parâmetros de Design",
    companyLabel: "Nome da Empresa",
    companyPlaceholder: "ex: Lumina Tech",
    typeLabel: "Tipo de Projeto",
    aestheticLabel: "Estética Visual",
    industryLabel: "Indústria / Setor",
    industryPlaceholder: "ex: Inteligência Artificial",
    promptLabel: "Foco do Design (Prompt)",
    promptPlaceholder: "Descreva elementos como 'formas geométricas', 'motivos naturais'...",
    aspectRatioLabel: "Proporção",
    generateBtn: "Gerar Magia",
    generatingStatus: "Gerando...",
    disclaimer: "Imagens geradas por IA focam na estética. Para branding complexo, recomenda-se refinamentos manuais.",
    loadingTitle: "Arquitetando sua visão...",
    loadingSubtitle: "Nossa IA está misturando estilos e cores para criar seu design perfeito.",
    emptyTitle: "Sua obra-prima espera",
    emptySubtitle: "Configure o painel à esquerda para começar a gerar",
    downloadTooltip: "Baixar Design",
    generatedAt: "Gerado às",
    errorTitle: "Erro",
    apiKeyError: "Erro de API Key: Certifique-se de ter selecionado uma chave de um projeto GCP pago com faturamento ativo.",
    copyright: "© 2024 AdGenius AI - Inteligência Artificial para Design Publicitário."
  }
};

const App: React.FC = () => {
  const [history, setHistory] = useState<GeneratedDesign[]>([]);
  const [currentDesign, setCurrentDesign] = useState<GeneratedDesign | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [hasApiKey, setHasApiKey] = useState<boolean>(true);
  const [language, setLanguage] = useState<Language>('pt');
  
  // Persistence of authentication to simulate "database" presence
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('adgenius_auth') === 'true';
  });
  
  const historyRef = useRef<HTMLDivElement>(null);
  const t = translations[language];

  const [config, setConfig] = useState<DesignRequest>({
    companyName: '',
    industry: '',
    type: DesignType.LOGO,
    style: VisualStyle.MINIMALIST,
    prompt: '',
    aspectRatio: '1:1',
    language: 'pt'
  });

  const [activeGenerationConfig, setActiveGenerationConfig] = useState<DesignRequest | undefined>();

  const handleLogin = (entity: string, secret: string) => {
    // Exact credentials as requested by the user
    if (entity === '248015' && secret === '0842') {
      setIsAuthenticated(true);
      localStorage.setItem('adgenius_auth', 'true');
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('adgenius_auth');
  };

  useEffect(() => {
    setConfig(prev => ({ ...prev, language }));
  }, [language]);

  useEffect(() => {
    const checkApiKey = async () => {
      const aistudio = (window as any).aistudio;
      if (aistudio && typeof aistudio.hasSelectedApiKey === 'function') {
        try {
          const selected = await aistudio.hasSelectedApiKey();
          setHasApiKey(selected);
        } catch (e) {
          console.error("Failed to check API key status:", e);
        }
      }
    };
    checkApiKey();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSelectKey = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio && typeof aistudio.openSelectKey === 'function') {
      try {
        await aistudio.openSelectKey();
        setHasApiKey(true);
      } catch (e) {
        console.error("Failed to open key selection dialog:", e);
      }
    }
  };

  const handleGenerate = async () => {
    if (!hasApiKey) {
      await handleSelectKey();
    }

    setLoading(true);
    setActiveGenerationConfig({ ...config });
    setError(null);
    
    try {
      const imageUrl = await generateDesignImage(config);
      
      const newDesign: GeneratedDesign = {
        id: Math.random().toString(36).substring(2, 11),
        imageUrl,
        timestamp: Date.now(),
        request: { ...config }
      };

      setCurrentDesign(newDesign);
      setHistory(prev => [newDesign, ...prev].slice(0, 10));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error("Caught error in App:", err);
      const errorMessage = err.message || "";
      
      if (errorMessage.includes("403") || errorMessage.includes("permission") || errorMessage.includes("Requested entity was not found")) {
        if (errorMessage.includes("Requested entity was not found")) {
          setHasApiKey(false);
        }
        setError(t.apiKeyError);
      } else {
        setError(errorMessage || "An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  const downloadDesign = useCallback(() => {
    if (!currentDesign) return;
    const link = document.createElement('a');
    link.href = currentDesign.imageUrl;
    link.download = `AdGenius-${currentDesign.request.companyName.replace(/\s+/g, '-')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [currentDesign]);

  const scrollToHistory = () => {
    historyRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'pt' : 'en');
  };

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} t={t} />;
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 selection:bg-indigo-500/30">
      <nav className="border-b border-white/5 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={scrollToTop}>
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
              </svg>
            </div>
            <span className="text-2xl font-black tracking-tighter text-white">AD<span className="text-indigo-500">GENIUS</span></span>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-1.5 glass-panel rounded-lg hover:bg-white/5 transition-all text-xs font-bold uppercase tracking-wider text-indigo-400 border border-indigo-500/20"
            >
              {language.toUpperCase()}
            </button>

            <button 
              onClick={handleLogout}
              className="p-2 text-slate-500 hover:text-red-400 transition-colors"
              title="Sair"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>

            <button 
              onClick={scrollToHistory}
              className="hidden sm:block text-sm font-medium text-slate-400 hover:text-white transition-colors px-4 py-2 rounded-lg hover:bg-white/5"
            >
              {t.historyLink}
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <ControlPanel 
            config={config} 
            setConfig={setConfig} 
            onGenerate={handleGenerate} 
            loading={loading}
            t={t}
          />

          <div className="flex-1 flex flex-col gap-8">
            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-400 text-sm">
                <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="font-bold">{t.errorTitle}</p>
                  <p className="opacity-80">{error}</p>
                </div>
              </div>
            )}

            <DesignCanvas 
              design={currentDesign} 
              loading={loading} 
              onDownload={downloadDesign} 
              t={t}
              activeConfig={activeGenerationConfig}
            />

            <div ref={historyRef} className="space-y-4 pb-20 scroll-mt-20">
              {history.length > 0 && (
                <>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {t.historyTitle}
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {history.map((design) => (
                      <div 
                        key={design.id} 
                        onClick={() => {
                          setCurrentDesign(design);
                          scrollToTop();
                        }}
                        className={`group relative aspect-square rounded-xl overflow-hidden cursor-pointer border-2 transition-all hover:scale-[1.03] ${currentDesign?.id === design.id ? 'border-indigo-500 shadow-lg' : 'border-slate-800'}`}
                      >
                        <img src={design.imageUrl} alt="History thumb" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center">
                           <span className="text-[10px] text-indigo-400 font-black uppercase tracking-widest mb-1">{design.request.type}</span>
                           <span className="text-xs text-white font-bold leading-tight">{design.request.companyName}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      <button
        onClick={scrollToTop}
        className={`fixed bottom-8 right-8 p-4 bg-indigo-600 text-white rounded-full shadow-2xl transition-all duration-300 transform z-50 hover:bg-indigo-500 hover:-translate-y-1 ${showScrollTop ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-10 scale-50 pointer-events-none'}`}
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" />
        </svg>
      </button>

      <footer className="border-t border-white/5 py-12 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-xl font-black text-white">ADGENIUS</span>
          </div>
          <p className="text-slate-500 text-sm">{t.copyright}</p>
          <div className="flex gap-4">
            <button onClick={scrollToTop} className="text-slate-400 hover:text-white transition-colors text-xs uppercase tracking-widest font-bold">{t.homeLink}</button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
