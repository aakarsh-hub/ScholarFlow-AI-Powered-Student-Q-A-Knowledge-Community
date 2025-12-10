import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { KnowledgeBase } from './components/KnowledgeBase';
import { QuestionCard } from './components/QuestionCard';
import { AskQuestionModal } from './components/AskQuestionModal';
import { Role, User, Course, Question, KnowledgeChunk, Answer } from './types';
import { 
  MOCK_USER, MOCK_INSTRUCTOR, COURSES, INITIAL_CHUNKS, INITIAL_QUESTIONS, INITIAL_ANSWERS 
} from './constants';
import { generateAiAnswer, generateEmbedding, retrieveRelevantChunks } from './services/geminiService';
import { Sparkles, MessageSquare, BadgeCheck, Send } from 'lucide-react';

export default function App() {
  // --- State Management ---
  const [currentUser, setCurrentUser] = useState<User>(MOCK_USER);
  const [activeTab, setActiveTab] = useState('qa');
  const [activeCourseId, setActiveCourseId] = useState(COURSES[0].id);
  
  // Data Store (Simulated DB)
  const [questions, setQuestions] = useState<Question[]>(INITIAL_QUESTIONS);
  const [answers, setAnswers] = useState<Answer[]>(INITIAL_ANSWERS);
  const [knowledgeChunks, setKnowledgeChunks] = useState<KnowledgeChunk[]>(INITIAL_CHUNKS);
  
  // UI State
  const [isAskModalOpen, setAskModalOpen] = useState(false);
  const [isSubmittingQuestion, setIsSubmittingQuestion] = useState(false);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);

  // --- Initial Embedding Population (Mock RAG Setup) ---
  useEffect(() => {
    const initEmbeddings = async () => {
      // Check if chunks need embeddings (mocking lazy load)
      const needsEmbed = knowledgeChunks.some(k => !k.embedding || k.embedding.length === 0);
      if (needsEmbed) {
        const updatedChunks = await Promise.all(knowledgeChunks.map(async (k) => {
          if (k.embedding && k.embedding.length > 0) return k;
          const embedding = await generateEmbedding(k.content);
          return { ...k, embedding };
        }));
        setKnowledgeChunks(updatedChunks);
      }
      
      // Also embed existing questions for similarity search
      const updatedQuestions = await Promise.all(questions.map(async (q) => {
        if (q.embedding) return q;
        const embedding = await generateEmbedding(q.title);
        return { ...q, embedding };
      }));
      setQuestions(updatedQuestions);
    };
    initEmbeddings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); 

  // --- Handlers ---

  const handleRoleSwitch = () => {
    setCurrentUser(prev => prev.role === Role.STUDENT ? MOCK_INSTRUCTOR : MOCK_USER);
  };

  const handleNewQuestion = async (title: string, body: string, tags: string[]) => {
    setIsSubmittingQuestion(true);
    try {
      // 1. Create Question Object
      const qEmbedding = await generateEmbedding(title);
      
      const newQuestion: Question = {
        id: `q-${Date.now()}`,
        courseId: activeCourseId,
        authorId: currentUser.id,
        title,
        body,
        tags,
        createdAt: new Date().toISOString(),
        status: 'open',
        upvotes: 0,
        views: 0,
        embedding: qEmbedding
      };

      setQuestions(prev => [newQuestion, ...prev]);

      // 2. RAG Retrieval
      const relevantChunks = await retrieveRelevantChunks(qEmbedding, knowledgeChunks);

      // 3. AI Answer Generation
      const aiResponse = await generateAiAnswer(newQuestion, relevantChunks);

      // 4. Save AI Answer
      const newAnswer: Answer = {
        id: `a-${Date.now()}`,
        questionId: newQuestion.id,
        authorId: 'ai_bot',
        authorName: 'ScholarFlow AI',
        body: aiResponse.text,
        isAiGenerated: true,
        isVerified: false,
        upvotes: 0,
        createdAt: new Date().toISOString(),
        references: aiResponse.references
      };

      setAnswers(prev => [...prev, newAnswer]);
      setAskModalOpen(false);
    } catch (error) {
      console.error("Error asking question:", error);
      alert("Failed to post question. Please check console.");
    } finally {
      setIsSubmittingQuestion(false);
    }
  };

  // --- Render Helpers ---

  const renderContent = () => {
    if (activeTab === 'analytics') {
      return <AnalyticsDashboard questions={questions.filter(q => q.courseId === activeCourseId)} />;
    }

    if (activeTab === 'knowledge') {
      return (
        <KnowledgeBase 
          chunks={knowledgeChunks.filter(c => c.courseId === activeCourseId)} 
          courseId={activeCourseId}
          onAddChunk={(chunk) => setKnowledgeChunks(prev => [...prev, chunk])}
        />
      );
    }

    if (activeTab === 'qa') {
      // Detailed Question View
      if (selectedQuestionId) {
        const q = questions.find(q => q.id === selectedQuestionId);
        if (!q) return null;
        const qAnswers = answers.filter(a => a.questionId === q.id).sort((a,b) => (b.isVerified ? 1 : 0) - (a.isVerified ? 1 : 0));

        return (
          <div className="space-y-6">
             <button onClick={() => setSelectedQuestionId(null)} className="text-sm text-slate-500 hover:text-indigo-600 mb-2">
               &larr; Back to Questions
             </button>

             {/* Question Header */}
             <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <h1 className="text-2xl font-bold text-slate-900">{q.title}</h1>
                  <span className="text-xs text-slate-400">{new Date(q.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{q.body}</p>
                <div className="mt-6 flex gap-2">
                  {q.tags.map(t => <span key={t} className="bg-slate-100 px-3 py-1 rounded-full text-xs text-slate-600 font-medium">#{t}</span>)}
                </div>
             </div>

             {/* Answers */}
             <div className="space-y-4">
                <h3 className="font-semibold text-slate-500 uppercase text-sm tracking-wider">Answers ({qAnswers.length})</h3>
                {qAnswers.map(a => (
                  <div key={a.id} className={`p-6 rounded-xl border ${a.isAiGenerated ? 'bg-indigo-50/50 border-indigo-100' : 'bg-white border-slate-200'}`}>
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-3">
                         {a.isAiGenerated ? (
                           <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white">
                             <Sparkles size={16} />
                           </div>
                         ) : (
                           <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">
                             {a.authorName[0]}
                           </div>
                         )}
                         <div>
                           <p className="font-semibold text-slate-900 flex items-center gap-2">
                             {a.authorName}
                             {a.isVerified && <BadgeCheck className="text-green-500" size={16} fill="currentColor" />}
                           </p>
                           <p className="text-xs text-slate-500">
                             {a.isAiGenerated ? 'AI Answer (First Pass)' : 'Instructor'} &bull; {new Date(a.createdAt).toLocaleTimeString()}
                           </p>
                         </div>
                      </div>
                      {currentUser.role !== Role.STUDENT && !a.isVerified && (
                        <button 
                          onClick={() => {
                            setAnswers(prev => prev.map(ans => ans.id === a.id ? { ...ans, isVerified: true } : ans))
                          }}
                          className="text-xs border border-green-600 text-green-600 px-3 py-1 rounded hover:bg-green-50"
                        >
                          Verify Answer
                        </button>
                      )}
                    </div>
                    
                    <div className="prose prose-sm max-w-none text-slate-700">
                      <p>{a.body}</p>
                    </div>

                    {a.references && a.references.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-indigo-100">
                        <p className="text-xs font-semibold text-slate-500 mb-2">Sources Used:</p>
                        <div className="flex flex-wrap gap-2">
                          {a.references.map(refId => {
                            const chunk = knowledgeChunks.find(c => c.id === refId);
                            return chunk ? (
                               <span key={refId} className="text-xs bg-white border border-slate-200 px-2 py-1 rounded text-slate-600">
                                 {chunk.sourceType}: {chunk.topic}
                               </span>
                            ) : null;
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
             </div>
          </div>
        );
      }

      // Feed View
      return (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-800">Community Questions</h2>
            <button 
              onClick={() => setAskModalOpen(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium shadow-sm flex items-center gap-2 transition-all"
            >
              <MessageSquare size={18} /> Ask a Question
            </button>
          </div>

          <div className="space-y-4">
             {questions
                .filter(q => q.courseId === activeCourseId)
                .map(q => (
                  <QuestionCard 
                    key={q.id} 
                    question={q} 
                    answerCount={answers.filter(a => a.questionId === q.id).length}
                    hasVerifiedAnswer={answers.some(a => a.questionId === q.id && a.isVerified)}
                    onClick={() => setSelectedQuestionId(q.id)}
                  />
                ))
             }
             {questions.length === 0 && (
               <div className="text-center py-12 text-slate-500">
                 No questions yet. Be the first to ask!
               </div>
             )}
          </div>
        </div>
      );
    }

    return <div>Coming soon...</div>;
  };

  return (
    <Layout 
      user={currentUser} 
      onRoleSwitch={handleRoleSwitch}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
       {renderContent()}

       <AskQuestionModal 
         isOpen={isAskModalOpen} 
         onClose={() => setAskModalOpen(false)}
         onSubmit={handleNewQuestion}
         existingQuestions={questions}
         isSubmitting={isSubmittingQuestion}
       />
    </Layout>
  );
}