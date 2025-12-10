import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { AnalyticsMetric, Question } from '../types';

interface AnalyticsDashboardProps {
  questions: Question[];
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ questions }) => {
  // Aggregate mock data from questions
  const topicCounts: Record<string, number> = {};
  
  questions.forEach(q => {
    const mainTag = q.tags[0] || 'Uncategorized';
    topicCounts[mainTag] = (topicCounts[mainTag] || 0) + 1;
  });

  const data: AnalyticsMetric[] = Object.entries(topicCounts).map(([topic, count]) => ({
    topic,
    questionCount: count,
    avgConfusionScore: Math.floor(Math.random() * 5) + 5 // Mock confusion score
  }));

  // Sort by count descending
  data.sort((a, b) => b.questionCount - a.questionCount);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-medium text-slate-500 uppercase">Total Questions</h3>
          <p className="text-3xl font-bold text-slate-800 mt-2">{questions.length}</p>
          <div className="mt-2 text-xs text-green-600 font-medium">+12% from last week</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-medium text-slate-500 uppercase">High Confusion Topic</h3>
          <p className="text-3xl font-bold text-slate-800 mt-2 capitalize">{data[0]?.topic || 'N/A'}</p>
          <div className="mt-2 text-xs text-amber-600 font-medium">Needs Review</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
           <h3 className="text-sm font-medium text-slate-500 uppercase">AI Answer Rate</h3>
           <p className="text-3xl font-bold text-slate-800 mt-2">98%</p>
           <div className="mt-2 text-xs text-slate-400 font-medium">First-pass coverage</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-[400px]">
          <h3 className="font-bold text-lg text-slate-800 mb-6">Confusion by Topic (Volume)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="topic" tick={{fontSize: 12}} />
              <YAxis />
              <Tooltip cursor={{fill: '#f1f5f9'}} />
              <Bar dataKey="questionCount" fill="#4f46e5" radius={[4, 4, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 0 ? '#ef4444' : '#4f46e5'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-lg text-slate-800 mb-4">Recommended Actions</h3>
          <ul className="space-y-4">
            <li className="flex gap-4 items-start p-4 bg-red-50 rounded-lg border border-red-100">
              <div className="bg-red-100 text-red-600 p-2 rounded-full font-bold">1</div>
              <div>
                <h4 className="font-semibold text-red-900">Review {data[0]?.topic || 'Current Topic'}</h4>
                <p className="text-sm text-red-700 mt-1">
                  High volume of questions detected. Consider adding a recap video or supplement material.
                </p>
              </div>
            </li>
            <li className="flex gap-4 items-start p-4 bg-indigo-50 rounded-lg border border-indigo-100">
              <div className="bg-indigo-100 text-indigo-600 p-2 rounded-full font-bold">2</div>
              <div>
                <h4 className="font-semibold text-indigo-900">Verify Pending AI Answers</h4>
                <p className="text-sm text-indigo-700 mt-1">
                  5 questions have AI answers flagged for review by TAs.
                </p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
