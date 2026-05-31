import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Grid, Terminal, Cpu, Target, Aperture, Moon, Sun } from 'lucide-react';
import { ActiveProblem, ViewMode, TestResult } from './types';
import { REGEX_1_STR, REGEX_2_STR, CFG_1, CFG_2, dfa1, dfa2, pda1, pda2, simulatePath, generateTestCases } from './lib/automata';
import { GraphCanvas } from './components/GraphCanvas';
import { CodeTerminal } from './components/CodeTerminal';
import { TesterPanel } from './components/TesterPanel';
import { LandingPage } from './components/LandingPage';

const PixelStar = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path fillRule="evenodd" clipRule="evenodd" d="M8 0H12V4H16V8H20V12H16V16H12V20H8V16H4V12H0V8H4V4H8V0ZM8 4V8H4V12H8V16H12V12H16V8H12V4H8Z" />
    <rect x="8" y="8" width="4" height="4" />
  </svg>
);

export default function App() {
  const [isStarted, setIsStarted] = useState(false);
  const [problem, setProblem] = useState<ActiveProblem>('REGEX_1');
  const [view, setView] = useState<ViewMode>('DFA');
  const [tests, setTests] = useState<TestResult[]>([]);
  const [isDark, setIsDark] = useState(false); // Defaulting to light retro theme
  
  // Animation state
  const [activePathNodes, setActivePathNodes] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'running' | 'accepted' | 'rejected'>('idle');
  const playbackRef = useRef<NodeJS.Timeout | null>(null);

  // Layout calculations
  const activeGraph = problem === 'REGEX_1' 
    ? (view === 'DFA' ? dfa1 : pda1) 
    : (view === 'DFA' ? dfa2 : pda2);

  const activeCFG = problem === 'REGEX_1' ? CFG_1 : CFG_2;

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    return () => {
      if (playbackRef.current) clearTimeout(playbackRef.current);
    };
  }, []);

  const handleAddTest = (input: string) => {
    setTests([{ id: Math.random().toString(), input, timestamp: Date.now() }, ...tests]);
  };

  const handleAutoGenerate = () => {
    const newCases = generateTestCases(problem === 'REGEX_1', 6).map(input => ({
      id: Math.random().toString(),
      input,
      timestamp: Date.now()
    }));
    setTests(prev => [...newCases, ...prev]);
  };

  const handleClear = () => {
    setTests([]);
    setActivePathNodes([]);
    setTestStatus('idle');
  };

  const processValidation = (id: string, input: string, animate: boolean) => {
    if (view === 'CFG') setView('DFA');
    
    const { path, isValid, explanation } = simulatePath(input, problem === 'REGEX_1', view === 'PDA');

    if (animate) {
       setIsRunning(true);
       setActivePathNodes([]);
       setTestStatus('running');
       let step = 0;
       const playNext = () => {
          if (step < path.length) {
             setActivePathNodes(prev => [...prev, path[step]]);
             step++;
             playbackRef.current = setTimeout(playNext, Math.max(100, 400 - path.length * 10)); // Speed up long paths
          } else {
             setIsRunning(false);
             setTests(prev => prev.map(t => t.id === id ? { ...t, isValid, path, explanation } : t));
             setTestStatus(isValid ? 'accepted' : 'rejected');
             playbackRef.current = setTimeout(() => {
                 setActivePathNodes([]);
                 setTestStatus('idle');
             }, 2000);
          }
       };
       playNext();
    } else {
       setTests(prev => prev.map(t => t.id === id ? { ...t, isValid, path, explanation } : t));
    }
  };

  const handleValidateSingle = (id: string, input: string) => {
    processValidation(id, input, true);
  };

  const handleValidateAll = () => {
    tests.forEach(t => {
      if (t.isValid === undefined) {
         processValidation(t.id, t.input, false);
      }
    });
  };

  if (!isStarted) {
     return (
       <div className={isDark ? 'dark' : ''}>
         <LandingPage onEnter={() => setIsStarted(true)} isDark={isDark} />
         <button onClick={() => setIsDark(!isDark)} className={`absolute top-6 right-6 p-3 rounded-full transition-colors z-50 ${isDark ? 'bg-[#1e1e1e] hover:bg-[#333] text-[#f4f1ea]' : 'bg-white hover:bg-[#f4f1ea] text-[#1a1a1a] shadow-sm border-2 border-[#1a1a1a]'}`}>
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
         </button>
       </div>
     );
  }

  return (
    <div className={`flex flex-col h-screen w-full overflow-hidden font-sans transition-colors duration-300 ${isDark ? 'bg-[#0a0a0a] text-[#f4f4f5]' : 'bg-[#fafafa] text-[#171717]'}`}>
      
      {/* --- Top Navigation --- */}
      <header className={`h-16 flex items-center justify-between px-6 shrink-0 border-b z-20 transition-colors duration-300 ${isDark ? 'bg-[#0a0a0a] border-[#27272a]' : 'bg-white border-[#e5e5e5]'}`}>
         <div className="flex items-center gap-3">
             <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${isDark ? 'bg-[#ffffff] text-[#0a0a0a]' : 'bg-[#171717] text-white'}`}>
                 <Aperture className="w-5 h-5" />
             </div>
             <span className="font-semibold text-lg tracking-tight hidden md:block">Automata Studio</span>
         </div>
         <button onClick={() => setIsDark(!isDark)} className={`p-2 rounded-lg transition-all hover:bg-black/5 dark:hover:bg-white/10 ${isDark ? 'text-[#a1a1aa]' : 'text-[#71717a]'}`}>
             {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
         </button>
      </header>

      <div className="flex flex-1 min-h-0 relative">
        {/* --- Sidebar Navigation --- */}
        <div className={`w-64 flex flex-col shrink-0 border-r z-10 transition-colors duration-300 ${isDark ? 'bg-[#0a0a0a] border-[#27272a]' : 'bg-[#fafafa] border-[#e5e5e5]'}`}>
          <div className="p-6 space-y-8 overflow-y-auto custom-scrollbar">
             <div>
               <p className="text-xs font-semibold uppercase tracking-wider mb-3 opacity-50">Target Language</p>
               <div className="space-y-1.5">
                 <button
                   onClick={() => { setProblem('REGEX_1'); setActivePathNodes([]); setTests([]); }}
                   className={`w-full text-left px-3 py-2 rounded-md flex items-center gap-3 transition-colors text-sm font-medium
                     ${problem === 'REGEX_1' ? (isDark ? 'bg-white/10 text-white' : 'bg-black/5 text-black') : (isDark ? 'text-[#a1a1aa] hover:bg-white/5 hover:text-white' : 'text-[#71717a] hover:bg-black/5 hover:text-black')}`}
                 >
                    <Target className="w-4 h-4 shrink-0" />
                    <span>RegEx {"{a,b}"}</span>
                 </button>
                 
                 <button
                   onClick={() => { setProblem('REGEX_2'); setActivePathNodes([]); setTests([]); }}
                   className={`w-full text-left px-3 py-2 rounded-md flex items-center gap-3 transition-colors text-sm font-medium
                     ${problem === 'REGEX_2' ? (isDark ? 'bg-white/10 text-white' : 'bg-black/5 text-black') : (isDark ? 'text-[#a1a1aa] hover:bg-white/5 hover:text-white' : 'text-[#71717a] hover:bg-black/5 hover:text-black')}`}
                 >
                    <Target className="w-4 h-4 shrink-0" />
                    <span>RegEx {"{0,1}"}</span>
                 </button>
               </div>
             </div>

             <div>
               <p className="text-xs font-semibold uppercase tracking-wider mb-3 opacity-50">Machine Model</p>
               <div className="space-y-1.5">
                 {[
                   { id: 'DFA', icon: Grid, label: 'Deterministic Finite Automaton' },
                   { id: 'CFG', icon: Terminal, label: 'Context-Free Grammar' },
                   { id: 'PDA', icon: Cpu, label: 'Pushdown Automaton' }
                 ].map((tab) => (
                   <button
                     key={tab.id}
                     onClick={() => setView(tab.id as ViewMode)}
                     className={`w-full text-left px-3 py-2 rounded-md flex items-center gap-3 transition-colors text-sm font-medium
                     ${view === tab.id ? (isDark ? 'bg-white/10 text-white' : 'bg-black/5 text-black') : (isDark ? 'text-[#a1a1aa] hover:bg-white/5 hover:text-white' : 'text-[#71717a] hover:bg-black/5 hover:text-black')}`}
                   >
                      <tab.icon className="w-4 h-4 shrink-0" />
                      <span>{tab.label}</span>
                   </button>
                 ))}
               </div>
             </div>
          </div>
        </div>

        {/* --- Main Workspace --- */}
        <div className={`flex-1 flex flex-col min-w-0 transition-colors duration-300 relative z-0 ${isDark ? 'bg-[#000000]' : 'bg-[#f4f4f5]'}`}>
           <div className={`px-8 py-5 border-b shrink-0 flex items-center flex-wrap gap-6 transition-colors duration-300 ${isDark ? 'bg-[#0a0a0a] border-[#27272a]' : 'bg-[#fafafa] border-[#e5e5e5]'}`}>
              <p className="text-[14px] font-semibold uppercase tracking-wider opacity-50 shrink-0">Expression</p>
              <div className={`font-mono text-[16px] font-semibold px-5 py-3 rounded-lg transition-colors ${isDark ? 'bg-[#18181b] text-white border border-[#27272a]' : 'bg-white text-black border border-[#e5e5e5]'} shadow-sm select-all tracking-widest leading-relaxed break-all max-w-full overflow-hidden`}>
                {problem === 'REGEX_1' ? REGEX_1_STR : REGEX_2_STR}
              </div>
           </div>

           {/* --- Dynamic Content Area --- */}
           <div className="flex-1 p-6 md:p-8 flex min-h-0 items-center justify-center relative bg-transparent">
               <div className="absolute inset-0 overflow-hidden pointer-events-none">
                 <div className={`absolute inset-0 opacity-[0.2] transition-opacity`} style={{
                     backgroundImage: `radial-gradient(${isDark ? 'rgba(255,255,255,1)' : 'rgba(0,0,0,1)'} 1px, transparent 1px)`,
                     backgroundSize: '32px 32px'
                 }} />
               </div>
               
               <AnimatePresence mode="wait">
                  <motion.div 
                     key={view + problem}
                     initial={{ opacity: 0, scale: 0.98, y: 10 }}
                     animate={{ opacity: 1, scale: 1, y: 0 }}
                     exit={{ opacity: 0, scale: 0.98, y: -10 }}
                     transition={{ duration: 0.2, ease: "easeOut" }}
                     className="w-full h-full max-w-7xl relative z-10 flex flex-col"
                  >
                     <div className="flex-1 min-h-0 relative">
                        {view === 'DFA' || view === 'PDA' ? (
                            <GraphCanvas graph={activeGraph} activePathNodes={activePathNodes} isDark={isDark} testStatus={testStatus} />
                        ) : (
                            <CodeTerminal code={activeCFG} title={`Context-Free Grammar — ${problem === 'REGEX_1' ? '{a,b}' : '{0,1}'}`} isDark={isDark} />
                        )}
                     </div>
                  </motion.div>
               </AnimatePresence>
               
               <div className={`absolute bottom-3 right-6 text-xs font-medium z-10 opacity-30 select-none ${isDark ? 'text-white' : 'text-black'}`}>
                 Developed by Joanna Mae F. Canila
               </div>
           </div>
        </div>

        {/* --- Tester Side Panel --- */}
        <TesterPanel 
          tests={tests}
          isRunning={isRunning}
          onAddTest={handleAddTest}
          onAutoGenerate={handleAutoGenerate}
          onValidateAll={handleValidateAll}
          onClear={handleClear}
          onValidateSingle={handleValidateSingle}
          isDark={isDark}
        />
      </div>
    </div>
  );
}
