
import React, { useState, useEffect, useCallback } from 'react';
import { AdditionProblem } from './types';
import { createProblem } from './utils/mathGenerator';
import ProblemCard from './components/ProblemCard';

const App: React.FC = () => {
  const [problems, setProblems] = useState<AdditionProblem[]>([]);

  const initProblems = useCallback(() => {
    const newProblems = Array.from({ length: 5 }, () => createProblem());
    setProblems(newProblems);
  }, []);

  useEffect(() => {
    initProblems();
  }, [initProblems]);

  const updateProblem = (id: string, updatedProblem: AdditionProblem) => {
    setProblems(prev => prev.map(p => p.id === id ? updatedProblem : p));
  };

  const solvedCount = problems.filter(p => p.status === 'solved').length;
  const finishedCount = problems.filter(p => p.status !== 'active' && p.status !== 'failed').length;

  return (
    <div className="min-h-screen py-10 px-4 pb-32">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">
            Математический тренажер
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-6">
            Заполни пустые клетки. Ты можешь делать пометки "в уме" в маленьких квадратиках над первым числом.
          </p>
          
          <div className="flex justify-center items-center space-x-6 bg-white p-4 rounded-2xl shadow-sm inline-flex">
             <div className="text-center">
               <span className="block text-2xl font-bold text-blue-600">{solvedCount}/5</span>
               <span className="text-xs text-gray-400 uppercase font-semibold">Верно</span>
             </div>
             <div className="w-px h-8 bg-gray-200"></div>
             <div className="text-center">
               <span className="block text-2xl font-bold text-gray-600">{finishedCount}/5</span>
               <span className="text-xs text-gray-400 uppercase font-semibold">Завершено</span>
             </div>
          </div>
        </header>

        <div className="space-y-8 mb-12">
          {problems.map((problem, idx) => (
            <ProblemCard 
              key={problem.id} 
              problem={problem} 
              index={idx} 
              onUpdate={updateProblem}
            />
          ))}
        </div>

        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
          <button
            onClick={initProblems}
            className="px-12 py-4 bg-gray-800 hover:bg-black text-white font-bold rounded-2xl shadow-2xl transition-all active:scale-95 flex items-center space-x-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Новые 5 примеров</span>
          </button>
        </div>
      </div>
      
      <footer className="mt-20 text-center text-gray-400 text-sm">
        У каждого примера 2 попытки. Маленькие поля сверху — для записи переноса разряда.
      </footer>
    </div>
  );
};

export default App;
