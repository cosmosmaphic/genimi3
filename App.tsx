import React, { useState, useEffect } from 'react';
import { Plus, Command, Sparkles, BookOpen } from 'lucide-react';
import CellComponent from './components/CellComponent';
import { evaluateCell } from './services/gemini';
import { Cell, CellType } from './types';

const INITIAL_CELL_ID = 'cell-' + Date.now();

const App: React.FC = () => {
  const [cells, setCells] = useState<Cell[]>([
    {
      id: INITIAL_CELL_ID,
      type: CellType.QUERY,
      content: '',
      output: null,
      isExecuting: false,
    }
  ]);
  
  const [apiKeyMissing, setApiKeyMissing] = useState(false);

  useEffect(() => {
    if (!process.env.API_KEY) {
      setApiKeyMissing(true);
    }
  }, []);

  const addCell = () => {
    const newCell: Cell = {
      id: 'cell-' + Date.now(),
      type: CellType.QUERY,
      content: '',
      output: null,
      isExecuting: false,
    };
    setCells(prev => [...prev, newCell]);
  };

  const updateCellContent = (id: string, content: string) => {
    setCells(prev => prev.map(cell => cell.id === id ? { ...cell, content } : cell));
  };

  const deleteCell = (id: string) => {
    if (cells.length === 1) {
      // Don't delete the last cell, just clear it
      updateCellContent(id, '');
      setCells(prev => prev.map(c => c.id === id ? { ...c, output: null } : c));
      return;
    }
    setCells(prev => prev.filter(cell => cell.id !== id));
  };

  const runCell = async (id: string, content: string) => {
    // 1. Set Executing State
    setCells(prev => prev.map(c => c.id === id ? { ...c, isExecuting: true, output: null } : c));
    
    // 2. Prepare Context (Cells before this one)
    const cellIndex = cells.findIndex(c => c.id === id);
    const previousCells = cells.slice(0, cellIndex);

    const startTime = Date.now();

    // 3. Call Gemini
    const result = await evaluateCell(content, previousCells);

    const endTime = Date.now();

    // 4. Update Result
    setCells(prev => prev.map(c => {
      if (c.id === id) {
        return {
          ...c,
          isExecuting: false,
          output: {
            ...result,
            executionTime: endTime - startTime
          }
        };
      }
      return c;
    }));

    // 5. If this was the last cell and execution was successful, add a new one automatically
    if (cellIndex === cells.length - 1 && !result.error) {
      addCell();
    }
  };

  if (apiKeyMissing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-800 font-sans p-4">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-bold mb-4">API Key Required</h1>
          <p className="mb-4 text-gray-600">Please provide a valid Gemini API Key in the environment variables to use this computational notebook.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f9f9f9] text-gray-900 font-sans selection:bg-orange-100 selection:text-orange-900 pb-20">
      
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-wolfram-orange rounded-md flex items-center justify-center text-white">
              <Sparkles size={18} />
            </div>
            <h1 className="text-lg font-semibold tracking-tight text-gray-800">Gemini Computational Notebook</h1>
          </div>
          
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1 hidden sm:flex">
               <BookOpen size={14} /> 
               <span>Untitled Notebook</span>
            </span>
            <div className="h-4 w-px bg-gray-300 hidden sm:block"></div>
            <span className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded text-xs border border-gray-200">
              <Command size={10} /> + Enter to Run
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        
        {cells.map((cell, index) => (
          <CellComponent
            key={cell.id}
            cell={cell}
            index={index}
            onRun={runCell}
            onDelete={deleteCell}
            onUpdate={updateCellContent}
          />
        ))}

        {/* Add Cell Button (Bottom) */}
        <div className="flex justify-center mt-8">
          <button
            onClick={addCell}
            className="group flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 rounded-full shadow-sm hover:shadow-md hover:border-wolfram-orange hover:text-wolfram-orange transition-all duration-200"
          >
            <div className="bg-gray-100 group-hover:bg-orange-50 rounded-full p-1 transition-colors">
              <Plus size={16} />
            </div>
            <span className="text-sm font-medium text-gray-600 group-hover:text-wolfram-orange">Add Calculation Cell</span>
          </button>
        </div>

      </main>

    </div>
  );
};

export default App;
