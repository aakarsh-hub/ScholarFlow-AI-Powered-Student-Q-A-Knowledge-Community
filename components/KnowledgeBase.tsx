import React, { useState } from 'react';
    import { KnowledgeChunk } from '../types';
    import { FileText, Plus, UploadCloud, CheckCircle, Database } from 'lucide-react';
    import { generateEmbedding } from '../services/geminiService';
    
    interface KnowledgeBaseProps {
      chunks: KnowledgeChunk[];
      courseId: string;
      onAddChunk: (chunk: KnowledgeChunk) => void;
    }
    
    export const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({ chunks, courseId, onAddChunk }) => {
      const [isUploading, setIsUploading] = useState(false);
      const [newContent, setNewContent] = useState('');
      const [newTopic, setNewTopic] = useState('');
      const [sourceType, setSourceType] = useState<KnowledgeChunk['sourceType']>('textbook');
      const [processing, setProcessing] = useState(false);
    
      const handleIngest = async () => {
        if (!newContent || !newTopic) return;
        setProcessing(true);
    
        try {
          // Ingest: Generate Embedding
          const embedding = await generateEmbedding(newContent);
          
          const newChunk: KnowledgeChunk = {
            id: `k-${Date.now()}`,
            courseId,
            content: newContent,
            sourceType,
            topic: newTopic,
            embedding
          };
    
          onAddChunk(newChunk);
          setNewContent('');
          setNewTopic('');
          setIsUploading(false);
        } catch (e) {
          alert('Failed to ingest content');
        } finally {
          setProcessing(false);
        }
      };
    
      return (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Course Knowledge Base</h2>
              <p className="text-slate-500">Manage materials used by AI for RAG responses.</p>
            </div>
            <button 
              onClick={() => setIsUploading(!isUploading)}
              className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 flex items-center gap-2"
            >
              {isUploading ? <Database size={18} /> : <Plus size={18} />}
              {isUploading ? 'View Knowledge' : 'Add Material'}
            </button>
          </div>
    
          {isUploading ? (
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm animate-in fade-in slide-in-from-top-4">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <UploadCloud className="text-indigo-600" /> Ingest New Content
              </h3>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Topic / Week</label>
                  <input 
                    className="w-full p-2 border rounded" 
                    value={newTopic}
                    onChange={(e) => setNewTopic(e.target.value)}
                    placeholder="e.g. Week 5 - Neural Networks"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Source Type</label>
                  <select 
                    className="w-full p-2 border rounded"
                    value={sourceType}
                    onChange={(e) => setSourceType(e.target.value as any)}
                  >
                    <option value="textbook">Textbook Excerpt</option>
                    <option value="lecture_transcript">Lecture Transcript</option>
                    <option value="syllabus">Syllabus</option>
                    <option value="assignment">Assignment Solution</option>
                  </select>
                </div>
              </div>
    
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-1">Content Text</label>
                <textarea 
                  className="w-full p-3 border rounded h-40 font-mono text-sm"
                  placeholder="Paste text content here..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                />
                <p className="text-xs text-slate-500 mt-1">
                  * In a real production app, this would be a file upload (PDF/PPTX) that gets OCR'd and chunked automatically.
                </p>
              </div>
    
              <div className="flex justify-end">
                <button 
                  onClick={handleIngest}
                  disabled={processing || !newContent}
                  className="px-6 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
                >
                  {processing ? 'Vectorizing...' : 'Ingest to Vector Store'}
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {chunks.map(chunk => (
                <div key={chunk.id} className="bg-white p-5 rounded-lg border border-slate-200 hover:border-indigo-200 transition-colors">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${
                      chunk.sourceType === 'textbook' ? 'bg-blue-100 text-blue-700' :
                      chunk.sourceType === 'lecture_transcript' ? 'bg-purple-100 text-purple-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {chunk.sourceType.replace('_', ' ')}
                    </span>
                  </div>
                  <h4 className="font-semibold text-slate-800 mb-2">{chunk.topic}</h4>
                  <p className="text-slate-500 text-sm line-clamp-4 font-mono bg-slate-50 p-2 rounded">
                    {chunk.content}
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-xs text-green-600 font-medium">
                    <CheckCircle size={12} /> Vector Indexed
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    };
    