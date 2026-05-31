import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ZoomIn, ZoomOut, Maximize, Minimize } from 'lucide-react';
import { GraphDef } from '../types';

interface GraphCanvasProps {
  graph: GraphDef;
  activePathNodes: string[];
  isDark: boolean;
}

function shortenLine(x1: number, y1: number, x2: number, y2: number, r1: number, r2: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.sqrt(dx * dx + dy * dy);
  if (length === 0) return { x1, y1, x2, y2 };
  
  const ratio1 = r1 / length;
  const ratio2 = (length - r2) / length;
  
  return {
    x1: x1 + dx * ratio1,
    y1: y1 + dy * ratio1,
    x2: x1 + dx * ratio2,
    y2: y1 + dy * ratio2,
  };
}

export function GraphCanvas({ graph, activePathNodes, isDark, testStatus = 'idle' }: GraphCanvasProps) {
  const activeNodeId = activePathNodes[activePathNodes.length - 1] || null;

  const [scale, setScale] = useState(1);

  const handleZoomIn = () => setScale(s => Math.min(s + 0.25, 3));
  const handleZoomOut = () => setScale(s => Math.max(s - 0.25, 0.5));
  const handleResetZoom = () => setScale(1);

  let containerGlow = isDark ? 'bg-[#121212] border-[#333]' : 'bg-white border-[#e5e5e5]';
  if (testStatus === 'accepted') {
    containerGlow = isDark ? 'bg-[#121212] border-[#10b981] shadow-[0_0_30px_rgba(16,185,129,0.15)]' : 'bg-white border-[#10b981] shadow-[0_0_30px_rgba(16,185,129,0.2)]';
  } else if (testStatus === 'rejected') {
    containerGlow = isDark ? 'bg-[#121212] border-[#ef4444] shadow-[0_0_30px_rgba(239,68,68,0.15)]' : 'bg-white border-[#ef4444] shadow-[0_0_30px_rgba(239,68,68,0.2)]';
  }

  return (
    <div className={`w-full h-full relative flex items-center justify-center p-4 lg:p-8 overflow-hidden rounded-[24px] border transition-all duration-500 ${containerGlow}`}>
      <div className={`absolute top-6 right-6 flex items-center gap-2 p-1.5 rounded-lg border shadow-sm z-20 transition-colors ${isDark ? 'bg-[#18181b] border-[#27272a] text-[#a1a1aa]' : 'bg-white border-[#e5e5e5] text-[#71717a]'}`}>
         <button onClick={handleZoomOut} className={`p-1.5 rounded-md transition-colors ${isDark ? 'hover:bg-[#27272a] hover:text-white' : 'hover:bg-[#f4f4f5] hover:text-black'}`} title="Zoom Out">
            <Minimize className="w-4 h-4" />
         </button>
         <div className="w-px h-4 bg-current opacity-20" />
         <button onClick={handleResetZoom} className={`px-2 text-xs font-semibold font-mono tracking-wider transition-colors ${isDark ? 'hover:text-white' : 'hover:text-black'}`} title="Reset Zoom">
            {Math.round(scale * 100)}%
         </button>
         <div className="w-px h-4 bg-current opacity-20" />
         <button onClick={handleZoomIn} className={`p-1.5 rounded-md transition-colors ${isDark ? 'hover:bg-[#27272a] hover:text-white' : 'hover:bg-[#f4f4f5] hover:text-black'}`} title="Zoom In">
            <Maximize className="w-4 h-4" />
         </button>
      </div>

      <motion.div 
         className="w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing text-[19px]"
         drag
         dragConstraints={{ left: -1000, right: 1000, top: -1000, bottom: 1000 }}
         dragElastic={0.1}
         animate={{ scale }}
         transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
         style={{ touchAction: "none" }}
      >
        <svg 
           viewBox="-50 -20 1300 800" 
           className="w-full h-full max-w-full pointer-events-none" 
           preserveAspectRatio="xMidYMid meet"
        >
        <defs>
          <marker id="arrowhead" markerWidth="6" markerHeight="6" refX="5.5" refY="3" orient="auto">
            <polygon points="0 0, 6 3, 0 6" fill={isDark ? "#737373" : "#a3a3a3"} className="transition-all duration-300" />
          </marker>
          <marker id="arrowhead-active" markerWidth="6" markerHeight="6" refX="5.5" refY="3" orient="auto">
            <polygon points="0 0, 6 3, 0 6" fill={testStatus === 'accepted' ? '#10b981' : testStatus === 'rejected' ? '#ef4444' : (isDark ? "#3b82f6" : "#2563eb")} className="transition-all duration-300" />
          </marker>
        </defs>

        {/* --- Render Edges --- */}
        {graph.edges.map((e) => {
          const start = graph.nodes.find((n) => n.id === e.from);
          const end = graph.nodes.find((n) => n.id === e.to);
          if (!start || !end) return null;

          const isActiveTraversed = activePathNodes.includes(start.id) && activePathNodes.includes(end.id);
          
          let strokeColor = isDark ? "#404040" : "#d4d4d4";
          if (isActiveTraversed) {
            if (testStatus === 'accepted') strokeColor = "#10b981";
            else if (testStatus === 'rejected') strokeColor = "#ef4444";
            else strokeColor = isDark ? "#3b82f6" : "#2563eb";
          }
          
          const strokeWidth = isActiveTraversed ? "3" : "2";

          const labelBg = isDark ? '#121212' : 'white';
          const labelColor = isDark ? '#a3a3a3' : '#525252';
          const activeLabelColor = isDark ? '#f4f1ea' : '#171717';

          // Self loop
          if (start.id === end.id) {
            const dy = e.curveDeltaY || -50;
            const path = `M ${start.x - 16} ${start.y - 28} C ${start.x - 50} ${start.y + dy - 40}, ${start.x + 50} ${start.y + dy - 40}, ${start.x + 16} ${start.y - 28}`;
            return (
              <g key={e.id}>
                <path d={path} fill="none" stroke={strokeColor} strokeWidth={strokeWidth} markerEnd={isActiveTraversed ? "url(#arrowhead-active)" : "url(#arrowhead)"} className="transition-all duration-300" />
                <rect x={start.x - 20} y={start.y + dy - 36} width="40" height="24" fill={labelBg} rx="6" className="transition-all duration-300" />
                <text x={start.x} y={start.y + dy - 18} fill={isActiveTraversed ? activeLabelColor : labelColor} fontSize="19" fontWeight="500" fontFamily="sans-serif" textAnchor="middle" className="transition-colors duration-300">{e.label}</text>
              </g>
            );
          }

          // Curved or straight edge
          const pts = shortenLine(start.x, start.y, end.x, end.y, 35, 35);
          if (e.curveDeltaY || (e as any).curveDeltaX) {
            const midX = (pts.x1 + pts.x2) / 2 + ((e as any).curveDeltaX || 0);
            const midY = (pts.y1 + pts.y2) / 2 + (e.curveDeltaY || 0);
            return (
              <g key={e.id}>
                <path d={`M ${pts.x1} ${pts.y1} Q ${midX} ${midY} ${pts.x2} ${pts.y2}`} fill="none" stroke={strokeColor} strokeWidth={strokeWidth} markerEnd={isActiveTraversed ? "url(#arrowhead-active)" : "url(#arrowhead)"} className="transition-all duration-300"/>
                <rect x={midX - 16} y={midY - 12} width="32" height="24" fill={labelBg} rx="6" className="transition-all duration-300" />
                <text x={midX} y={midY + 5} fill={isActiveTraversed ? activeLabelColor : labelColor} fontSize="19" fontWeight="500" fontFamily="sans-serif" textAnchor="middle" className="transition-colors duration-300">{e.label}</text>
              </g>
            )
          }

          return (
            <g key={e.id}>
              <line x1={pts.x1} y1={pts.y1} x2={pts.x2} y2={pts.y2} stroke={strokeColor} strokeWidth={strokeWidth} markerEnd={isActiveTraversed ? "url(#arrowhead-active)" : "url(#arrowhead)"} className="transition-all duration-300" />
              <rect x={(pts.x1 + pts.x2)/2 - 16} y={(pts.y1 + pts.y2)/2 - 12} width="32" height="24" fill={labelBg} rx="6" className="transition-all duration-300" />
              <text x={(pts.x1 + pts.x2)/2} y={(pts.y1 + pts.y2)/2 + 5} fill={isActiveTraversed ? activeLabelColor : labelColor} fontSize="19" fontWeight="500" fontFamily="sans-serif" textAnchor="middle" className="transition-colors duration-300">{e.label}</text>
            </g>
          );
        })}

        {/* --- Render Nodes --- */}
        {graph.nodes.map((n) => {
          const isActive = activeNodeId === n.id;
          const wasVisited = activePathNodes.includes(n.id);
          
          let fillClass = isDark ? "#121212" : "#ffffff";
          let strokeClass = isDark ? "#404040" : "#d4d4d4";
          let textFill = isDark ? "#e5e5e5" : "#171717";
          
          if (n.isAccepting && n.shape === 'rect') {
             fillClass = isDark ? "#333" : "#f4f4f5";
             strokeClass = isDark ? "#525252" : "#d4d4d4";
          } else if (n.id === 'pda_START') {
             fillClass = isDark ? "#121212" : "#ffffff";
          } else if (n.isTrap) {
             fillClass = isDark ? "#1a1a1a" : "#fafafa";
             textFill = isDark ? "#a3a3a3" : "#737373";
             strokeClass = isDark ? "#333" : "#e5e5e5";
          }
          
          if (wasVisited && !isActive && !n.isTrap && !n.isAccepting) {
             fillClass = isDark ? "#1e1e1e" : "#f4f4f5";
          }
          
          if (isActive) {
             if (testStatus === 'accepted') {
                 fillClass = "#10b981";
                 strokeClass = "#059669";
                 textFill = "#ffffff";
             } else if (testStatus === 'rejected') {
                 fillClass = "#ef4444";
                 strokeClass = "#b91c1c";
                 textFill = "#ffffff";
             } else {
                 fillClass = isDark ? "#3b82f6" : "#2563eb";
                 strokeClass = isDark ? "#2563eb" : "#1d4ed8";
                 textFill = "#ffffff";
             }
          }

          const NodeShape = () => {
             if (n.shape === 'rect') {
                return <rect x={n.x - 50} y={n.y - 24} width={100} height={48} rx={10} fill={fillClass} stroke={strokeClass} strokeWidth="2" className="transition-all duration-300" />
             }
             if (n.shape === 'diamond') {
                return <polygon points={`${n.x},${n.y-34} ${n.x+48},${n.y} ${n.x},${n.y+34} ${n.x-48},${n.y}`} fill={fillClass} stroke={strokeClass} strokeWidth="2" className="transition-all duration-300" />
             }
             return <circle cx={n.x} cy={n.y} r="32" fill={fillClass} stroke={strokeClass} strokeWidth="2" className="transition-all duration-300" />
          };

          return (
             <g key={n.id} className="cursor-default">
               <NodeShape />
               {n.isAccepting && n.shape !== 'diamond' && n.shape !== 'rect' && (
                  <circle cx={n.x} cy={n.y} r="26" fill="none" stroke={strokeClass} strokeWidth="1.5" className="transition-all duration-300" opacity={isActive && (testStatus === 'accepted' || testStatus === 'rejected') ? 0.5 : 1} />
               )}
               {n.isStart && (
                  <motion.polygon points={`${n.x - 48},${n.y} ${n.x - 36},${n.y - 9} ${n.x - 36},${n.y + 9}`} fill={strokeClass} className="transition-all duration-300" />
               )}
               <text x={n.x} y={n.y + 6.5} fill={textFill} fontSize="19" fontWeight="500" tracking="wide" fontFamily="sans-serif" textAnchor="middle" className="select-none pointer-events-none transition-all duration-300">
                 {(n.isStart && !n.label.startsWith('-') ? '- ' : '') + n.label + (n.isAccepting && !n.label.endsWith('+') ? ' +' : '')}
               </text>
             </g>
          );
        })}
      </svg>
      </motion.div>
      
      {/* HUD Layer */}
      <div className="absolute flex top-6 left-6 gap-2">
         {testStatus !== 'idle' && (
            <motion.div 
               initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
               className={`px-4 py-2 rounded-full font-semibold uppercase text-xs tracking-wider flex items-center gap-2 transition-colors duration-300 shadow-md ${testStatus === 'running' ? (isDark ? 'bg-[#3b82f6] text-white' : 'bg-[#2563eb] text-white') : testStatus === 'accepted' ? 'bg-[#10b981] text-white' : 'bg-[#ef4444] text-white'}`}
            >
               {testStatus === 'running' && <div className={`w-1.5 h-1.5 animate-pulse rounded-full bg-white`}></div>}
               {testStatus === 'running' && 'Running'}
               {testStatus === 'accepted' && 'Accepted'}
               {testStatus === 'rejected' && 'Rejected'}
            </motion.div>
         )}
      </div>
    </div>
  );
}
