
import { AdditionProblem, Digit } from '../types';

const generateId = () => Math.random().toString(36).substr(2, 9);

const numberToDigits = (num: number): number[] => {
  return num.toString().padStart(4, '0').split('').map(Number);
};

export const createProblem = (): AdditionProblem => {
  // Гарантируем, что n1, n2 и сумма всегда 4-значные и n1, n2 >= 1000
  // Чтобы сумма была <= 9999, n1 + n2 <= 9999
  const n1 = Math.floor(Math.random() * (8000 - 1000 + 1)) + 1000;
  const maxN2 = 9999 - n1;
  const n2 = Math.floor(Math.random() * (maxN2 - 1000 + 1)) + 1000;
  const s = n1 + n2;

  const d1 = numberToDigits(n1);
  const d2 = numberToDigits(n2);
  const ds = numberToDigits(s);

  const mapToDigits = (digits: number[]): Digit[] => 
    digits.map(val => ({
      value: val,
      isHidden: false,
      userValue: ''
    }));

  const problem: AdditionProblem = {
    id: generateId(),
    num1: mapToDigits(d1),
    num2: mapToDigits(d2),
    sum: mapToDigits(ds),
    carries: ['', '', '', ''],
    status: 'active',
    attempts: 0
  };

  // Ровно одно неизвестное на каждый вертикальный столбец
  const rows: ('num1' | 'num2' | 'sum')[] = ['num1', 'num2', 'sum'];
  for (let colIdx = 0; colIdx < 4; colIdx++) {
    const randomRow = rows[Math.floor(Math.random() * rows.length)];
    problem[randomRow][colIdx].isHidden = true;
  }

  return problem;
};

/**
 * Возвращает true, если все скрытые поля заполнены.
 */
export const isEveryFieldFilled = (problem: AdditionProblem): boolean => {
  const allHidden = [...problem.num1, ...problem.num2, ...problem.sum].filter(d => d.isHidden);
  return allHidden.every(d => d.userValue.trim() !== '');
};

export const checkProblem = (problem: AdditionProblem): boolean => {
  const constructNumber = (digits: Digit[]) => {
    const s = digits.map(d => (d.isHidden ? d.userValue : d.value.toString())).join('');
    return parseInt(s, 10);
  };

  const v1 = constructNumber(problem.num1);
  const v2 = constructNumber(problem.num2);
  const vs = constructNumber(problem.sum);

  return v1 + v2 === vs;
};
