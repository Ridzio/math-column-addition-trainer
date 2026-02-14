
export interface Digit {
  value: number;
  isHidden: boolean;
  userValue: string;
}

export type ProblemStatus = 'active' | 'solved' | 'failed' | 'revealed';

export interface AdditionProblem {
  id: string;
  num1: Digit[];
  num2: Digit[];
  sum: Digit[];
  carries: string[]; // State for carry-over notes above columns
  status: ProblemStatus;
  attempts: number;
}
