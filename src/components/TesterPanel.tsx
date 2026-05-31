import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TestResult } from '../types';
import { CheckCircle2, XCircle, Play, Sparkles, Trash2, Plus, Terminal, RefreshCw } from 'lucide-react';

interface TesterPanelProps {
  tests: TestResult[];
  onAddTest: (input: string) => void;
  onAutoGenerate: () => void;
  onValidateAll: () => void;
  onClear: () => void;
  onValidateSingle: (id: string, input: string) => void;
  isRunning: boolean;
  isDark: boolean;
}

export function TesterPanel({ tests, onAddTest, onAutoGenerate, onValidateAll, onClear, onValidateSingle, isRunning, isDark }: TesterPanelProps) {
  const [inputVal, setInputVal] = useState('');

  const submitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim() && inputVal !== '') return;
    onAddTest(inputVal.trim() === '' ? 'ε' : inputVal.trim());
    setInputVal('');
  };

  return (
    <div className={`w-80 flex flex-col shrink-0 h-full border-l z-10 transition-colors duration-300 ${isDark ? 'bg-[#0a0a0a] border-[#27272a]' : 'bg-[#fafafa] border-[#e5e5e5]'}`}>
       <div className={`p-6 flex flex-col gap-5 border-b ${isDark ? 'border-[#27272a]' : 'border-[#e5e5e5]'}`}>
          <div className="flex items-center justify-between">
            <h2 className={`text-xs font-semibold uppercase tracking-wider flex items-center gap-2 ${isDark ? 'text-white' : 'text-[#171717]'}`}>
              <Terminal className="w-4 h-4" />
              Runtime Tests
            </h2>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${isDark ? 'bg-white/10 text-white' : 'bg-black/5 text-[#171717]'}`}>
              {tests.length}
            </span>
          </div>
          
          <form onSubmit={submitAdd} className="relative group flex gap-2">
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="String (blank=ε)"
              className={`flex-1 text-sm px-3 py-2 border rounded-md outline-none font-mono transition-shadow focus:ring-2 focus:ring-offset-0 
                ${isDark ? 'bg-[#18181b] border-[#27272a] text-white focus:ring-white/20' : 'bg-white border-[#e5e5e5] text-[#171717] focus:ring-black/10'}`}
              disabled={isRunning}
            />
            <button
              type="submit"
              disabled={isRunning || (!inputVal.trim() && inputVal !== '')}
              className={`px-3 py-2 rounded-md border shadow-sm transition-all disabled:opacity-50
                ${isDark ? 'bg-white text-black border-transparent hover:bg-white/90' : 'bg-[#171717] text-white border-transparent hover:bg-black/90'}`}
            >
               <Plus className="w-4 h-4" />
            </button>
          </form>

          <div className="flex gap-2">
            <button onClick={onAutoGenerate} disabled={isRunning} className={`flex-1 py-2 rounded-md border text-xs font-medium transition-colors
              ${isDark ? 'bg-[#18181b] border-[#27272a] text-[#a1a1aa] hover:text-white hover:bg-[#27272a]' : 'bg-white border-[#e5e5e5] text-[#71717a] hover:text-black hover:bg-[#f4f4f5]'}`}>
               Auto-Gen
            </button>
            <button onClick={onValidateAll} disabled={isRunning || tests.length === 0} className={`flex-1 py-2 rounded-md border text-xs font-medium transition-colors disabled:opacity-50
              ${isDark ? 'bg-[#ffffff] border-transparent text-black hover:bg-white/90' : 'bg-[#171717] border-transparent text-white hover:bg-black/90'}`}>
               Run All
            </button>
          </div>
       </div>

       <div className={`flex-1 overflow-auto p-4 space-y-3 custom-scrollbar`}>
          <AnimatePresence initial={false}>
            {tests.length === 0 && (
               <div className="text-center mt-12 text-xs font-medium uppercase tracking-widest opacity-40">
                 No test tasks.
               </div>
            )}
            {tests.map((test) => {
              const pending = test.isValid === undefined;
              const accepted = test.isValid === true;
              const rejected = test.isValid === false;

              let bgClass = isDark ? 'bg-[#18181b] border-[#27272a] text-white' : 'bg-white border-[#e5e5e5] text-[#171717]';
              let badgeColor = isDark ? 'text-white' : 'text-black';
              
              if (accepted) {
                bgClass = isDark ? 'bg-[#064e3b] border-[#059669] text-white' : 'bg-[#ecfdf5] border-[#10b981] text-[#065f46]';
                badgeColor = isDark ? 'text-[#34d399]' : 'text-[#10b981]';
              } else if (rejected) {
                bgClass = isDark ? 'bg-[#7f1d1d] border-[#b91c1c] text-white' : 'bg-[#fef2f2] border-[#ef4444] text-[#b91c1c]';
                badgeColor = isDark ? 'text-[#fca5a5]' : 'text-[#ef4444]';
              }

              return (
                <motion.div
                  key={test.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`group p-4 rounded-xl border shadow-sm transition-all ${bgClass}`}
                >
                  <div className="flex items-center justify-between mb-1">
                     <span className={`font-mono text-sm tracking-widest ${test.input === 'ε' || test.input === '' ? 'opacity-60' : ''}`}>
                        {test.input === 'ε' || test.input === '' ? 'ε' : test.input}
                     </span>
                     
                     <div className="flex items-center gap-2">
                        {pending ? (
                           <button onClick={() => onValidateSingle(test.id, test.input)} disabled={isRunning} className={`opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-md border hover:bg-black/5 dark:hover:bg-white/10 ${isDark ? 'bg-[#27272a] border-[#3f3f46]' : 'bg-white border-[#e5e5e5]'}`}>
                              <Play className="w-3.5 h-3.5" fill="currentColor" />
                           </button>
                        ) : accepted ? (
                           <CheckCircle2 className={`w-4 h-4 ${badgeColor}`} />
                        ) : (
                           <XCircle className={`w-4 h-4 ${badgeColor}`} />
                        )}
                     </div>
                  </div>
                  
                  {!pending && test.path && (
                    <div className={`mt-3 text-[11px] font-mono leading-relaxed break-all p-2 rounded-md border
                      ${isDark ? (accepted ? 'bg-black/20 border-white/10 text-white/80' : rejected ? 'bg-black/20 border-white/10 text-white/80' : 'bg-[#0a0a0a] border-[#27272a] text-[#a1a1aa]') 
                               : (accepted ? 'bg-white/50 border-black/5 text-[#064e3b]' : rejected ? 'bg-white/50 border-black/5 text-[#7f1d1d]' : 'bg-[#fafafa] border-[#e5e5e5] text-[#71717a]')}`}
                    >
                       {test.path.map((p, i) => {
                         let name = p;
                         if (name.startsWith('pda_')) {
                            name = name.replace('pda_', '');
                            if (name !== 'START' && name !== 'ACCEPT' && !name.startsWith('REJECT')) {
                               name = name.replace('S', 'READ ');
                            }
                            if (name.startsWith('REJECT')) name = 'REJECT';
                         }
                         return <span key={i}>
                           {name}{i < test.path!.length - 1 ? ' \u2192 ' : ''}
                         </span>
                       })}
                    </div>
                  )}

                  {!pending && test.explanation && (
                     <div className={`mt-2 flex gap-2 items-start text-xs p-2.5 rounded-lg
                       ${isDark ? (accepted ? 'bg-black/20 text-[#34d399]' : rejected ? 'bg-black/20 text-[#fca5a5]' : 'bg-black/20 text-[#a1a1aa]')
                                : (accepted ? 'bg-white/50 text-[#065f46]' : rejected ? 'bg-white/50 text-[#b91c1c]' : 'bg-white/50 text-[#71717a]')}`}
                     >
                        <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-70" />
                        <span className="leading-relaxed opacity-90">{test.explanation}</span>
                     </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
       </div>

       {tests.length > 0 && (
         <div className={`p-4 border-t ${isDark ? 'border-[#27272a]' : 'border-[#e5e5e5]'}`}>
            <button
               onClick={onClear}
               className={`w-full py-2.5 rounded-md border text-xs font-medium transition-colors
                 ${isDark ? 'bg-[#18181b] border-[#27272a] text-[#fca5a5] hover:bg-[#7f1d1d] hover:text-white' 
                          : 'bg-white border-[#e5e5e5] text-[#ef4444] hover:bg-[#fef2f2]'}`}
            >
               Clear All
            </button>
         </div>
       )}
    </div>
  );
}
