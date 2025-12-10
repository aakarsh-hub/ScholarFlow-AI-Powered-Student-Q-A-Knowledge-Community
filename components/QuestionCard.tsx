import React from 'react';
import { MessageCircle, ThumbsUp, CheckCircle2, Clock } from 'lucide-react';
import { Question } from '../types';

interface QuestionCardProps {
  question: Question;
  answerCount: number;
  hasVerifiedAnswer: boolean;
  onClick: () => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({ question, answerCount, hasVerifiedAnswer, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className="bg-white border border-slate-200 rounded-lg p-5 hover:shadow-md transition-shadow cursor-pointer group"
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-semibold text-slate-800 text-lg group-hover:text-indigo-600 transition-colors">
          {question.title}
        </h3>
        {hasVerifiedAnswer && (
          <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full flex items-center gap-1 font-medium">
            <CheckCircle2 size={12} /> Resolved
          </span>
        )}
      </div>
      
      <p className="text-slate-500 text-sm mb-4 line-clamp-2">
        {question.body}
      </p>

      <div className="flex items-center justify-between text-slate-400 text-sm">
        <div className="flex items-center gap-2">
          {question.tags.map(tag => (
            <span key={tag} className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs font-medium">
              #{tag}
            </span>
          ))}
        </div>
        
        <div className="flex items-center gap-4">
           <span className="flex items-center gap-1 hover:text-indigo-600">
             <ThumbsUp size={14} /> {question.upvotes}
           </span>
           <span className="flex items-center gap-1 hover:text-indigo-600">
             <MessageCircle size={14} /> {answerCount}
           </span>
           <span className="flex items-center gap-1">
             <Clock size={14} /> {new Date(question.createdAt).toLocaleDateString()}
           </span>
        </div>
      </div>
    </div>
  );
};
