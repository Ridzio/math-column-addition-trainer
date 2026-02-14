
import React, { useState } from 'react';
import { AdditionProblem, Digit } from '../types';
import { checkProblem, isEveryFieldFilled } from '../utils/mathGenerator';

// Fix: Moved DigitBox outside to resolve TS "key" prop error and avoid unnecessary re-mounts.
// This properly types the component as React.FC which handles the built-in 'key' prop.
interface DigitBoxProps {
  digit: Digit;
  row: 'num1' | 'num2' | 'sum';
  idx: number;
  isLocked: boolean;
  status: AdditionProblem['status'];
  onDigitChange: (row: 'num1' | 'num2' | 'sum', digitIdx: number, val: string) => void;
}

const DigitBox: React.FC<DigitBoxProps> = ({ digit, row, idx, isLocked, status, onDigitChange }) => {
  const isRevealed = status === 'revealed' && digit.isHidden;
  const valToShow = isRevealed ? digit.value.toString() : digit.userValue;
  
  if (!digit.isHidden) {
    return (
      <div className="w-12 h-12 flex items-center justify-center text-2xl font-bold text-black math-font">
        {digit.value}
      </div>
    );
  }

  return (
    <div className="w-12 h-12">
      <input
        type="text"
        inputMode="numeric"
        disabled={isLocked}
        value={valToShow}
        onChange={(e) => onDigitChange(row, idx, e.target.value)}
        className={`w-full h-full text-center text-2xl font-bold border-2 rounded-lg focus:outline-none focus:ring-4 transition-all
          ${status === 'solved' ? 'border-green-500 bg-green-50 text-green-700' : 
            status === 'revealed' ? 'border-purple-500 bg-purple-50 text-purple-700' :
            status === 'failed' ? 'border-red-500 bg-red-50 text-red-700 animate-shake' : 
            'border-blue-300 focus:border-blue-500 bg-white text-black'}
          ${isLocked ? 'cursor-not-allowed' : 'hover:border-blue-400'}`}
      />
    </div>
  );
};

interface ProblemCardProps {
  problem: AdditionProblem;
  index: number;
  onUpdate: (id: string, updatedProblem: AdditionProblem) => void;
}

const ProblemCard: React.FC<ProblemCardProps> = ({ problem, index, onUpdate }) => {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const isLocked = problem.status === 'solved' || problem.status === 'revealed';

  const handleDigitChange = (row: 'num1' | 'num2' | 'sum', digitIdx: number, val: string) => {
    if (isLocked) return;
    setErrorMsg(null);
    const sanitizedVal = val.replace(/[^0-9]/g, '').slice(-1);
    
    // Fix: Updated state immutably to follow React best practices and avoid side effects.
    const newProblem = {
      ...problem,
      [row]: problem[row].map((d, i) => i === digitIdx ? { ...d, userValue: sanitizedVal } : d),
      status: problem.status === 'failed' ? 'active' : problem.status
    } as AdditionProblem;
    
    onUpdate(problem.id, newProblem);
  };

  const handleCarryChange = (idx: number, val: string) => {
    if (isLocked) return;
    const sanitizedVal = val.replace(/[^0-9]/g, '').slice(-1);
    
    // Fix: Updated state immutably.
    const newProblem = {
      ...problem,
      carries: problem.carries.map((c, i) => i === idx ? sanitizedVal : c)
    };
    
    onUpdate(problem.id, newProblem);
  };

  const handleCheck = () => {
    if (isLocked) return;

    if (!isEveryFieldFilled(problem)) {
      setErrorMsg('Заполни все пустые клетки!');
      return;
    }

    const isCorrect = checkProblem(problem);
    const newProblem = { ...problem };
    
    if (isCorrect) {
      newProblem.status = 'solved';
      setErrorMsg(null);
    } else {
      newProblem.attempts += 1;
      if (newProblem.attempts >= 2) {
        newProblem.status = 'revealed';
        setErrorMsg('Использованы все попытки. Посмотри правильный ответ.');
      } else {
        newProblem.status = 'failed';
        setErrorMsg('Неверно. У тебя осталась 1 попытка!');
      }
    }
    onUpdate(problem.id, newProblem);
  };

  return (
    <div className={`bg-white p-8 rounded-3xl shadow-xl border-2 transition-all duration-500 ${
      problem.status === 'solved' ? 'border-green-200' : 
      problem.status === 'revealed' ? 'border-purple-200' :
      problem.status === 'failed' ? 'border-red-200' : 'border-gray-100'
    }`}>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest">Пример {index + 1}</h3>
          <div className="flex space-x-1 mt-1">
            <div className={`h-1.5 w-6 rounded-full ${problem.attempts >= 1 ? 'bg-red-400' : 'bg-gray-200'}`}></div>
            <div className={`h-1.5 w-6 rounded-full ${problem.attempts >= 2 ? 'bg-red-600' : 'bg-gray-200'}`}></div>
          </div>
        </div>
        
        <div className="text-right">
          {problem.status === 'solved' && <span className="text-green-600 font-bold px-4 py-2 bg-green-50 rounded-full text-sm">✓ Решено</span>}
          {problem.status === 'revealed' && <span className="text-purple-600 font-bold px-4 py-2 bg-purple-50 rounded-full text-sm">Ответ показан</span>}
          {problem.status === 'failed' && <span className="text-red-500 font-bold px-4 py-2 bg-red-50 rounded-full text-sm">Попробуй ещё</span>}
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2 max-w-[280px] mx-auto items-center">
        {/* Row 0: Carry Markers */}
        <div className="w-12 h-6"></div> {/* Operator placeholder */}
        {problem.carries.map((val, idx) => (
          <input
            key={`c-${idx}`}
            type="text"
            placeholder="."
            disabled={isLocked}
            value={val}
            onChange={(e) => handleCarryChange(idx, e.target.value)}
            className="w-12 h-6 text-center text-[10px] font-bold border border-dotted border-gray-300 rounded bg-gray-50 text-blue-500 focus:outline-none focus:border-blue-400 placeholder-gray-200"
          />
        ))}

        {/* Row 1: Num1 */}
        <div className="w-12 h-12"></div> {/* Operator placeholder */}
        {problem.num1.map((d, i) => (
          <DigitBox 
            key={`n1-${i}`} 
            digit={d} 
            row="num1" 
            idx={i} 
            isLocked={isLocked} 
            status={problem.status} 
            onDigitChange={handleDigitChange} 
          />
        ))}

        {/* Row 2: Num2 */}
        <div className="w-12 h-12 text-3xl font-bold text-gray-400 flex items-center justify-center">+</div>
        {problem.num2.map((d, i) => (
          <DigitBox 
            key={`n2-${i}`} 
            digit={d} 
            row="num2" 
            idx={i} 
            isLocked={isLocked} 
            status={problem.status} 
            onDigitChange={handleDigitChange} 
          />
        ))}

        {/* Divider */}
        <div className="col-span-5 h-1 bg-gray-800 rounded-full my-2"></div>

        {/* Row 3: Sum */}
        <div className="w-12 h-12"></div> {/* Operator placeholder */}
        {problem.sum.map((d, i) => (
          <DigitBox 
            key={`s-${i}`} 
            digit={d} 
            row="sum" 
            idx={i} 
            isLocked={isLocked} 
            status={problem.status} 
            onDigitChange={handleDigitChange} 
          />
        ))}
      </div>

      <div className="mt-10 min-h-[60px] flex flex-col items-center">
        {errorMsg && (
          <p className={`text-sm font-bold mb-3 ${problem.status === 'failed' ? 'text-red-500' : 'text-blue-500'}`}>
            {errorMsg}
          </p>
        )}
        
        {!isLocked && (
          <button
            onClick={handleCheck}
            className="w-full py-4 bg-gray-900 hover:bg-black text-white font-bold rounded-2xl shadow-lg transition-all active:scale-95 focus:ring-4 focus:ring-gray-300"
          >
            Проверить
          </button>
        )}
      </div>
    </div>
  );
};

export default ProblemCard;
