import React from 'react';
import { TerminalSquare } from 'lucide-react';

export function CodeTerminal({ code, title, isDark }: { code: string; title: string, isDark: boolean }) {
  return (
    <div className={`w-full h-full border rounded-2xl flex flex-col overflow-hidden relative shadow-sm transition-colors duration-300 ${isDark ? 'bg-[#0a0a0a] border-[#27272a]' : 'bg-white border-[#e5e5e5]'}`}>
      <div className={`h-14 border-b flex items-center px-6 shrink-0 gap-3 transition-colors duration-300 ${isDark ? 'bg-[#18181b] border-[#27272a]' : 'bg-[#fafafa] border-[#e5e5e5]'}`}>
        <div className="flex gap-1.5 mr-3">
           <div className={`w-2.5 h-2.5 rounded-full ${isDark ? 'bg-[#3f3f46]' : 'bg-[#d4d4d4]'}`}></div>
           <div className={`w-2.5 h-2.5 rounded-full ${isDark ? 'bg-[#3f3f46]' : 'bg-[#d4d4d4]'}`}></div>
           <div className={`w-2.5 h-2.5 rounded-full ${isDark ? 'bg-[#3f3f46]' : 'bg-[#d4d4d4]'}`}></div>
        </div>
        <TerminalSquare className={`w-4 h-4 ${isDark ? 'text-[#a1a1aa]' : 'text-[#71717a]'}`} />
        <div className={`text-xs font-medium tracking-wide ${isDark ? 'text-[#a1a1aa]' : 'text-[#71717a]'}`}>{title}</div>
      </div>
      
      {/* Terminal Content */}
      <div className={`p-8 overflow-auto grow transition-colors duration-300 ${isDark ? 'bg-transparent text-[#e5e5e5]' : 'bg-transparent text-[#171717]'}`}>
        <div className="font-mono text-[15px] leading-loose tracking-wide">
          {code.split('\n').map((line, i) => {
            // Very simple custom CFG highlighter
            const parts = line.split(/(->|\||λ)/g);

            return (
               <div key={i} className={`flex px-4 py-1.5 -mx-4 rounded-lg transition-colors ${isDark ? 'hover:bg-[#18181b]' : 'hover:bg-[#fafafa]'}`}>
                 <span className={`w-8 shrink-0 select-none text-right mr-6 text-sm tabular-nums flex flex-col justify-center opacity-30`}>{i + 1}</span>
                 <div className="whitespace-pre-wrap flex gap-1 items-center font-medium">
                    {parts.map((p, j) => {
                       if (p === '->') return <span key={j} className={`${isDark ? 'text-[#3b82f6]' : 'text-[#2563eb]'} mx-2`}>{'→'}</span>
                       if (p === '|') return <span key={j} className="opacity-40 mx-2">{p}</span>
                       if (p === 'λ') return <span key={j} className="text-rose-500">{p}</span>
                       
                       // Color non-terminals
                       return <span key={j} className="flex gap-1.5">
                         {p.split(' ').map((token, k) => {
                             if (!token.trim()) return <span key={k}>{token}</span>;
                             const isNonterminal = /^[A-Z WXYZS]+$/.test(token);
                             return <span key={k} className={isNonterminal ? (isDark ? 'text-[#3b82f6]' : 'text-[#2563eb]') : (isDark ? 'text-[#f4f4f5]' : 'text-[#171717]')}>{token}</span>
                         })}
                       </span>
                    })}
                 </div>
               </div>
            )
          })}
        </div>
      </div>
    </div>
  );
}
