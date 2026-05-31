import { GraphDef } from '../types';

export const REGEX_1_STR = "(aa + bb)(a + b)*(a + b + ab + ba)(a + b + ab + ba)*(aa + bab)*(a + b + aa)(a + b + bb + aa)";
export const REGEX_2_STR = "(((101) + (111)* + (100)) + (1 + 0 + 11)*)(1 + 0 + 01)*(111 + 000 + 101)(1 + 0)*";

export const CFG_1 = `S -> A B C D E F G
A -> aa | bb
B -> aB | bB | λ
C -> a | b | ab | ba
D -> aD | bD | abD | baD | λ
E -> aaE | babE | λ
F -> a | b | aa
G -> a | b | bb | aa`;

export const CFG_2 = `S -> X Y Z W
X -> 101 | 100 | 111X | U
U -> 1U | 0U | 11U | λ
Y -> 1Y | 0Y | 01Y | λ
Z -> 111 | 000 | 101
W -> 1W | 0W | λ`;

// --- Graph Definitions --- //

export const dfa1: GraphDef = {
  nodes: [
    { id: 'S0', label: 'S0', x: 80, y: 240, isStart: true },
    { id: 'S1', label: 'S1', x: 280, y: 100 },
    { id: 'S2', label: 'S2', x: 280, y: 380 },
    { id: 'S3', label: 'S3', x: 480, y: 240 },
    { id: 'S4', label: 'S4', x: 700, y: 240 },
    { id: 'S5', label: 'S5', x: 920, y: 240 },
    { id: 'S6', label: 'S6', x: 1140, y: 240, isAccepting: true },
    { id: 'T',  label: 'T',  x: 480, y: 440, isTrap: true },
  ],
  edges: [
    { id: 'e1', from: 'S0', to: 'S1', label: 'a' },
    { id: 'e2', from: 'S0', to: 'S2', label: 'b' },
    { id: 'e3', from: 'S1', to: 'S3', label: 'a' },
    { id: 'e4', from: 'S1', to: 'T', label: 'b' },
    { id: 'e5', from: 'S2', to: 'S3', label: 'b' },
    { id: 'e6', from: 'S2', to: 'T', label: 'a' },
    { id: 'e7', from: 'S3', to: 'S4', label: 'a, b' },
    { id: 'e8', from: 'S4', to: 'S5', label: 'a, b' },
    { id: 'e9', from: 'S5', to: 'S6', label: 'a, b' },
    { id: 'e10', from: 'S6', to: 'S6', label: 'a, b', curveDeltaY: -40 },
    { id: 'e11', from: 'T', to: 'T', label: 'a, b', curveDeltaY: 40 },
  ]
};

export const dfa2: GraphDef = {
  nodes: [
    { id: 'S0', label: 'q0', x: 100, y: 300, isStart: true },
    { id: 'S1', label: 'q1', x: 300, y: 140 },
    { id: 'S2', label: 'q2', x: 300, y: 460 },
    { id: 'S3', label: 'q3', x: 550, y: 140 },
    { id: 'S4', label: 'q4', x: 550, y: 300 },
    { id: 'S6', label: 'q6', x: 550, y: 460 },
    { id: 'S5', label: 'q5', x: 800, y: 140 },
    { id: 'S7', label: 'q7', x: 1050, y: 300, isAccepting: true },
  ],
  edges: [
    { id: 'd1', from: 'S0', to: 'S1', label: '1' },
    { id: 'd2', from: 'S0', to: 'S2', label: '0' },
    { id: 'd3', from: 'S1', to: 'S3', label: '1' },
    { id: 'd4', from: 'S1', to: 'S4', label: '0' },
    { id: 'd5', from: 'S2', to: 'S5', label: '1', curveDeltaY: 200 },
    { id: 'd6', from: 'S2', to: 'S6', label: '0' },
    { id: 'd7', from: 'S3', to: 'S7', label: '1' },
    { id: 'd8', from: 'S3', to: 'S4', label: '0' },
    { id: 'd9', from: 'S4', to: 'S7', label: '1' },
    { id: 'd10', from: 'S4', to: 'S6', label: '0' },
    { id: 'd11', from: 'S5', to: 'S3', label: '1', curveDeltaY: -60 },
    { id: 'd12', from: 'S5', to: 'S4', label: '0' },
    { id: 'd13', from: 'S6', to: 'S5', label: '1', curveDeltaX: 100 },
    { id: 'd14', from: 'S6', to: 'S7', label: '0' },
    { id: 'd15', from: 'S7', to: 'S7', label: '0, 1', curveDeltaY: -50 },
  ]
};

const makePDA = (dfa: GraphDef): GraphDef => {
  const pdaNodes: any[] = [];
  const pdaEdges: any[] = [];
  
  const startDfaNode = dfa.nodes.find(n => n.isStart)!;
  pdaNodes.push({ id: 'pda_START', label: 'START', x: startDfaNode.x, y: startDfaNode.y - 140, shape: 'rect' });
  
  // Cleanly position ACCEPT node top-right
  const maxDfaX = Math.max(...dfa.nodes.map(n => n.x));
  const acceptNodeForLayout = dfa.nodes.find(n => n.x === maxDfaX);
  pdaNodes.push({ 
      id: 'pda_ACCEPT', 
      label: 'ACCEPT', 
      x: acceptNodeForLayout ? acceptNodeForLayout.x : 880, 
      y: acceptNodeForLayout ? acceptNodeForLayout.y - 140 : 40, 
      shape: 'rect', 
      isAccepting: true 
  });
  
  dfa.nodes.forEach(n => {
    if (n.isTrap) return;
    
    // Create local REJECT node right below to avoid tangles
    const rejectId = `pda_REJECT_${n.id}`;
    
    let rx = n.x;
    let ry = n.y + 120;
    
    // Custom offsets for DFA2's dense structure
    const isDfa2 = dfa.nodes.some(node => node.id === 'S7');
    if (isDfa2 && n.id.startsWith('S')) {
       if (n.id === 'S4') { rx = n.x + 120; ry = n.y + 60; }
       else if (n.id === 'S3') { rx = n.x + 120; ry = n.y - 60; }
       else if (n.id === 'S1') { rx = n.x - 100; ry = n.y - 60; }
       else if (n.id === 'S0') { rx = n.x - 60; ry = n.y + 120; }
       else if (n.id === 'S2') { rx = n.x - 100; ry = n.y + 80; }
       else if (n.id === 'S5') { rx = n.x + 120; ry = n.y - 60; }
       else if (n.id === 'S7') { rx = n.x + 100; ry = n.y + 100; }
    }

    pdaNodes.push({
      id: rejectId,
      label: 'REJECT',
      x: rx,
      y: ry,
      shape: 'rect',
      isTrap: true
    });

    pdaNodes.push({
      ...n,
      id: `pda_${n.id}`,
      // Correct label for PDA diagram format
      label: n.label.includes('READ ') ? n.label : `READ ${n.id.replace('S', '')}`,
      shape: 'diamond',
      isStart: false,
      isAccepting: false,
      isTrap: false
    });
    
    if (n.isAccepting) {
       pdaEdges.push({
         id: `p_${n.id}_delta`,
         from: `pda_${n.id}`,
         to: 'pda_ACCEPT',
         label: 'Δ'
       });
    } else {
       pdaEdges.push({
         id: `p_${n.id}_delta`,
         from: `pda_${n.id}`,
         to: rejectId,
         label: 'Δ'
       });
    }
  });

  pdaEdges.push({
    id: `p_start_edge`,
    from: 'pda_START',
    to: `pda_${startDfaNode.id}`,
    label: 'Δ'
  });

  let edgeIdCounter = 0;
  dfa.edges.forEach(e => {
     const chars = e.label.split(',').map(s => s.trim());
     const fromTrap = dfa.nodes.find(n => n.id === e.from)?.isTrap;
     if (fromTrap) return;

     const fromNode = dfa.nodes.find(n => n.id === e.from)!;
     const destTrap = dfa.nodes.find(n => n.id === e.to)?.isTrap;
     
     let targetId = `pda_${e.to}`;
     if (destTrap) {
         targetId = `pda_REJECT_${fromNode.id}`;
     }

     chars.forEach(c => {
       pdaEdges.push({
          id: `p_e_${edgeIdCounter++}`,
          from: `pda_${e.from}`,
          to: targetId,
          label: c,
          curveDeltaY: destTrap ? 0 : e.curveDeltaY,
          curveDeltaX: destTrap ? 0 : e.curveDeltaX
       });
     });
  });

  return { nodes: pdaNodes, edges: pdaEdges };
};

export const pda1: GraphDef = makePDA(dfa1);
export const pda2: GraphDef = makePDA(dfa2);

export function generateTestCases(isRegex1: boolean, count: number): string[] {
   const results: string[] = [];
   const r1 = [
     'aabaa', 'bbaaba', 'bbbababaa', 'aabb', 'a', 'b', 'ab', 'ba', 'aaaaa', 'bbbbb', 'aabbaabbaa', 'ababa'
   ];
   const r2 = [
     '101', '100', '111', '000', '1011', '1000', '111111', '110001', '0', '1', '10', '0110011', '000111'
   ];
   const source = isRegex1 ? r1 : r2;
   for (let i = 0; i < count; i++) {
      results.push(source[Math.floor(Math.random() * source.length)]);
   }
   return results;
}

export function simulatePath(input: string, isRegex1: boolean, isPDA: boolean): { path: string[], isValid: boolean, explanation: string } {
  const dfa = isRegex1 ? dfa1 : dfa2;
  const startNode = dfa.nodes.find(n => n.isStart)!;
  
  if (isPDA) {
     const path: string[] = ['pda_START'];
     let currentDfaNodeId = startNode.id;
     path.push(`pda_${currentDfaNodeId}`);

     const getRejectNode = (id: string) => `pda_REJECT_${id}`;

     for (const char of input) {
        const edge = dfa.edges.find(e => e.from === currentDfaNodeId && e.label.includes(char));
        
        if (edge) {
           const targetTrap = dfa.nodes.find(n => n.id === edge.to)?.isTrap;
           if (targetTrap) {
              path.push(getRejectNode(currentDfaNodeId));
              return { path, isValid: false, explanation: `The character '${char}' pushed the machine into a reject state. This denotes an invalid structural sequence.` };
           } else {
              currentDfaNodeId = edge.to;
              path.push(`pda_${currentDfaNodeId}`);
           }
        } else {
           path.push(getRejectNode(currentDfaNodeId));
           return { path, isValid: false, explanation: `The pattern is invalid. There is no valid transition rule defined for '${char}' from the current state.` };
        }
     }
     
     const finalDfaNode = dfa.nodes.find(n => n.id === currentDfaNodeId);
     if (finalDfaNode?.isAccepting) {
        path.push('pda_ACCEPT');
        return { path, isValid: true, explanation: 'The sequence was valid and accepted. It successfully reached the accepting state, obeying all rules.' };
     } else {
        path.push(getRejectNode(currentDfaNodeId));
        return { path, isValid: false, explanation: 'The sequence was rejected. It stopped processing before reaching an accepting state, meaning the sequence was incomplete.' };
     }
  }

  let currentNodeId = startNode.id;
  const path: string[] = [currentNodeId];
  let failedChar = '';
  let hitTrap = false;
  let noEdge = false;

  for (const char of input) {
    const edge = dfa.edges.find(e => e.from === currentNodeId && e.label.includes(char));
    if (edge) {
      currentNodeId = edge.to;
      path.push(currentNodeId);
      const node = dfa.nodes.find(n => n.id === currentNodeId);
      if (node && node.isTrap) {
         hitTrap = true;
         failedChar = char;
         break;
      }
    } else {
      noEdge = true;
      failedChar = char;
      break;
    }
  }

  const finalNode = dfa.nodes.find(n => n.id === currentNodeId);
  const isValid = !!finalNode?.isAccepting && !finalNode.isTrap;

  let explanation = '';
  if (isValid) {
     explanation = 'The string was accepted. It followed the allowed paths and landed precisely on an accepting state.';
  } else if (hitTrap) {
     explanation = `The character '${failedChar}' caused a failure. It forced the machine into a trap state, meaning the input is permanently invalid.`;
  } else if (noEdge) {
     explanation = `The machine halted early. The character '${failedChar}' does not have a valid path forward from the current state.`;
  } else {
     explanation = 'The input was fully read but rejected. It ended on a state that is not an accepting state.';
  }

  return { path, isValid, explanation };
}
