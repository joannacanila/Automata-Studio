export type ActiveProblem = 'REGEX_1' | 'REGEX_2';
export type ViewMode = 'DFA' | 'CFG' | 'PDA';

export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  isAccepting?: boolean;
  isTrap?: boolean;
  isStart?: boolean;
  shape?: 'circle' | 'diamond' | 'rect';
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  curveDeltaY?: number;
  curveDeltaX?: number;
}

export interface GraphDef {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface TestResult {
  id: string;
  input: string;
  isValid?: boolean;
  path?: string[];
  explanation?: string;
  timestamp: number;
}
