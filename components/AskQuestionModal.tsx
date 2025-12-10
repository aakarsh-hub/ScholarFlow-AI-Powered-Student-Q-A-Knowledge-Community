import React, { useState, useEffect } from 'react';
import { X, Search, Sparkles, AlertCircle } from 'lucide-react';
import { Question } from '../types';
import { calculateSimilarity, generateEmbedding } from '../services/geminiService';

interface AskQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (title: string, body: string, tags: string[]) => void;
  existingQuestions: Question[];
  isSubmitting: boolean;
}

export const AskQuestionModal: React.FC<AskQuestionModalProps> = ({ 
  isOpen, onClose, onSubmit, existingQuestions, isSubmitting 
}) => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tags, setTags] = useState('');
  const [similarQuestions, setSimilarQuestions] = useState<Question[]>([]);
  const [checkingDuplicates, setCheckingDuplicates] = useState(false);

  // Debounce duplicate check
  useEffect(() => {
    const checkDuplicates = async () => {
      if (title.length < 5) {
        setSimilarQuestions([]);
        return;
      }
      setCheckingDuplicates(true);
      
      // Real embedding generation for title to find duplicates
      // In a real app, this happens on backend.
      try {
         const titleEmbedding = await generateEmbedding(title);
         
         const scored = existingQuestions.map(q => ({
             ...q,
             score: q.embedding ? calculateSimilarity(titleEmbedding, q.embedding) : 0
         }));

         // Threshold for "similar"
         const matches = scored
            .filter(q => q.score > 0.6) // Mock threshold
            .sort((a, b) => b.score - a.score)
            .slice(0, 3);
         
         setSimilarQuestions(matches);
      } catch (err) {
        console.error("Duplicate check failed", err);
      } finally {
        setCheckingDuplicates(false);
      }
    };

    const timeoutId = setTimeout(checkDuplicates, 800);
    return () => clearTimeout(timeoutId);
  }, [title, existingQuestions]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Ask a Doubt</h2>
            <p className="text-sm text-slate-500">Get an instant AI answer and community support</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full text-slate-500">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Title Input */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Question Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., How does Gradient Descent actually work?"
              className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            />
          </div>

          {/* Duplicate Detection UI */}
          {(checkingDuplicates || similarQuestions.length > 0) && (
             <div className="bg-amber-50 border border-amber-100 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-amber-800 flex items-center gap-2 mb-2">
                  {checkingDuplicates ? (
                    <>
                      <Search className="animate-spin" size={14} /> Checking for similar questions...
                    </>
                  ) : (
                    <>
                      <AlertCircle size={14} /> We found similar questions
                    </>
                  )}
                </h3>
                {!checkingDuplicates && (
                  <ul className="space-y-2">
                    {similarQuestions.map(q => (
                      <li key={q.id} className="text-sm">
                        <a href={`#question-${q.id}`} className="text-indigo-600 hover:underline flex items-start gap-2">
                          <span className="mt-1 block w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0"></span>
                          {q.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
             </div>
          )}

          {/* Body Input */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Details & Context</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Provide more details, paste code, or reference a specific lecture slide..."
              className="w-full p-3 border border-slate-200 rounded-lg h-32 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Tags (comma separated)</label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g., Week 4, Optimization, Math"
              className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg font-medium transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={() => onSubmit(title, body, tags.split(',').map(t => t.trim()).filter(t => t))}
            disabled={!title || !body || isSubmitting}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium shadow-sm transition-all flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Sparkles className="animate-spin" size={18} /> Generating AI Answer...
              </>
            ) : (
              <>
                <Sparkles size={18} /> Post & Ask AI
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
