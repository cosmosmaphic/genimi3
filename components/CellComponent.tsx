import React, { useState, useRef, useEffect } from 'react';
import { Play, Trash2, StopCircle, Type, Activity } from 'lucide-react';
import { Cell, OutputType, CellType } from '../types';
import OutputPlot from './OutputPlot';

interface CellComponentProps {
  cell: Cell;
  index: number;
  onRun: (id: string, content: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, content: string) => void;
}

const CellComponent: React.FC<CellComponentProps> = ({
  cell,
  index,
  onRun,
  onDelete,
  onUpdate
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [cell.content]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.shiftKey) {
      e.preventDefault();
      onRun(cell.id, cell.content);
    }
  };

  return (
    <div className="group relative w-full max-w-4xl mx-auto mb-6 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200">
      {/* Cell Number / Sidebar */}
      <div className="absolute left-0 top-0 bottom-0 w-12 bg-gray-50 border-r border-gray-200 flex flex-col items-center pt-4 z-10">
        <span className="text-xs font-mono text-gray-400 font-semibold">In[{index + 1}]</span>
        
        {/* Quick Actions (Visible on Hover) */}
        <div className="mt-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
           <button 
             onClick={() => onDelete(cell.id)}
             className="p-1.5 text-gray-400 hover:text-red-500 rounded hover:bg-red-50 transition-colors"
             title="Delete Cell"
           >
             <Trash2 size={14} />
           </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="pl-12">
        {/* Input Area */}
        <div className="p-4 bg-white relative">
          <div className="flex items-start gap-3">
             <div className="mt-1.5">
               {cell.isExecuting ? (
                 <div className="animate-spin text-wolfram-orange">
                   <Activity size={18} />
                 </div>
               ) : (
                 <div className="text-gray-300">
                   <Type size={18} />
                 </div>
               )}
             </div>
             
             <textarea
                ref={textareaRef}
                value={cell.content}
                onChange={(e) => onUpdate(cell.id, e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Enter a math problem, code request, or query... (Shift + Enter to run)"
                className="w-full resize-none outline-none font-mono text-sm text-gray-800 bg-transparent placeholder-gray-300 leading-relaxed"
                rows={1}
                spellCheck={false}
             />
          </div>
          
          {/* Run Button Overlay (Bottom Right of input) */}
          <div className="absolute bottom-2 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onRun(cell.id, cell.content)}
              disabled={cell.isExecuting || !cell.content.trim()}
              className={`p-2 rounded-full shadow-sm transition-all ${
                cell.isExecuting 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-wolfram-orange text-white hover:bg-[#c9621b] hover:shadow-md active:scale-95'
              }`}
              title="Evaluate Cell (Shift+Enter)"
            >
              {cell.isExecuting ? <StopCircle size={16} /> : <Play size={16} fill="currentColor" />}
            </button>
          </div>
        </div>

        {/* Output Area */}
        {cell.output && (
          <div className="border-t border-gray-100 bg-gray-50/50 p-6 animate-in fade-in duration-300">
            <div className="flex gap-4">
              <div className="w-6 shrink-0 pt-1 flex justify-center">
                 <span className="text-xs font-mono text-gray-400 font-semibold">Out[{index + 1}]</span>
              </div>
              
              <div className="flex-1 min-w-0">
                {/* Error Output */}
                {cell.output.type === OutputType.ERROR && (
                   <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded text-sm font-mono">
                     Error: {cell.output.error}
                   </div>
                )}

                {/* Markdown/Text Output */}
                {(cell.output.type === OutputType.TEXT || cell.output.type === OutputType.PLOT) && (
                   <div className="prose prose-sm prose-slate max-w-none font-serif leading-relaxed text-gray-800">
                      {/* Simple Markdown rendering using whitespace-pre-wrap as fallback if not using a library */}
                      <div className="whitespace-pre-wrap font-sans text-base">
                        {cell.output.markdown?.split('$').map((part, i) => {
                          // Simple mock LaTeX detector: assume every odd index is latex
                          if (i % 2 === 1) {
                            return <span key={i} className="font-mono bg-gray-200 px-1 rounded text-wolfram-dark">{part}</span>;
                          }
                          return part;
                        })}
                      </div>
                   </div>
                )}

                {/* Plot Output */}
                {cell.output.type === OutputType.PLOT && cell.output.plot && (
                  <OutputPlot config={cell.output.plot} />
                )}
                
                <div className="mt-2 text-right">
                   <span className="text-[10px] text-gray-400">
                     Evaluated in {(cell.output.executionTime || 0) / 1000}s
                   </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CellComponent;
