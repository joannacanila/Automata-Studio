import React from 'react';
import { motion } from 'motion/react';
import { Grid, Terminal, Cpu, Aperture, ArrowRight } from 'lucide-react';

interface LandingPageProps {
  onEnter: () => void;
  isDark: boolean;
}

export function LandingPage({ onEnter, isDark }: LandingPageProps) {
  return (
    <div className={`flex flex-col min-h-screen w-full font-sans transition-colors duration-300 overflow-y-auto ${isDark ? 'bg-[#000000] text-white' : 'bg-[#fafafa] text-[#171717]'}`}>
      
      {/* Clean Grid Background Layer */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.3]" style={{
         backgroundImage: `radial-gradient(${isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)'} 1px, transparent 1px)`,
         backgroundSize: '32px 32px'
      }} />

      <div className="flex-1 flex flex-col items-center justify-center relative z-10 p-6 md:p-12">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-center max-w-4xl w-full flex flex-col items-center"
        >
          {/* Logo */}
          <div className="mb-12 flex flex-col items-center">
             <motion.div 
               className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-8 ${isDark ? 'bg-white text-black' : 'bg-black text-white'} shadow-sm`}
               initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2, duration: 0.5 }}
             >
               <Aperture className="w-8 h-8" />
             </motion.div>
             <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-tight">
                Automata <span className={isDark ? "text-white/60" : "text-black/50"}>Studio</span>
             </h1>
          </div>
          
          <p className={`text-lg md:text-xl mb-12 max-w-2xl mx-auto font-medium leading-relaxed
            ${isDark ? 'text-[#a1a1aa]' : 'text-[#71717a]'}`}>
            Explore the theory of computation through interactive visualization.
            Simulate Deterministic Finite Automata, Context-Free Grammars, and Pushdown Automata in real-time.
          </p>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onEnter}
            className={`group flex items-center justify-center gap-4 mx-auto px-12 py-5 rounded-full font-bold text-lg transition-all shadow-md ${isDark ? 'bg-white text-black hover:bg-white/90' : 'bg-black text-white hover:bg-black/90'}`}
          >
            Launch Application
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </motion.button>
        </motion.div>

        {/* Feature Layout */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-32 max-w-5xl w-full"
        >
          {features.map((feature, idx) => (
             <div key={idx} className={`p-8 rounded-2xl border transition-all ${isDark ? 'bg-[#0a0a0a] border-[#27272a]' : 'bg-white border-[#e5e5e5] shadow-sm'}`}>
                <div className={`w-10 h-10 rounded-lg mb-6 flex items-center justify-center ${isDark ? 'bg-[#18181b] text-white border border-[#27272a]' : 'bg-[#fafafa] text-black border border-[#e5e5e5]'}`}>
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className={`text-sm leading-relaxed ${isDark ? 'text-[#a1a1aa]' : 'text-[#71717a]'}`}>
                  {feature.description}
                </p>
             </div>
          ))}
        </motion.div>
        
        <div className="mt-20 text-center text-sm font-medium opacity-60">
          Developed by Joanna Mae F. Canila
        </div>
      </div>
    </div>
  );
}

const features = [
  {
    icon: <Grid className="w-5 h-5" />,
    title: 'Deterministic Finite Automaton',
    description: 'Trace strings through state machines with strictly visual and instant feedback.'
  },
  {
    icon: <Terminal className="w-5 h-5" />,
    title: 'Context-Free Grammar',
    description: 'Understand the specific production rules dictating valid language elements.'
  },
  {
    icon: <Cpu className="w-5 h-5" />,
    title: 'Pushdown Automaton',
    description: 'Monitor stack memory visually as you step through non-regular languages.'
  }
];
