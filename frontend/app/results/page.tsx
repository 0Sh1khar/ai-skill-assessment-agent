'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAssessment } from '../../context/AssessmentContext';
import { Award, BookOpen, CheckCircle, AlertCircle, Loader2, ArrowLeft } from 'lucide-react';

export default function ResultsPage() {
  const router = useRouter();
  const { state } = useAssessment();
  const [loading, setLoading] = useState(true);
  const [resultData, setResultData] = useState<any>(null);

  useEffect(() => {
    // If no scores or history, redirect to home
    if (Object.keys(state.scores).length === 0 && state.chatHistory.length === 0) {
      router.push('/');
      return;
    }

    generateResults();
  }, []);

  const generateResults = async () => {
    try {
      // 1. Get Gap Analysis from Backend
      const assessments = Object.entries(state.scores).map(([skill, score]) => ({ skill, score }));
      
      const gapRes = await fetch('http://localhost:8000/gap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          required_skills: state.gapAnalysis?.missing_skills?.concat(state.gapAnalysis?.doubtful_skills || []) || [],
          assessments: assessments,
        }),
      });
      const gapData = await gapRes.json();
      
      // 2. Generate Plan
      const planRes = await fetch('http://localhost:8000/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          strong: gapData.strong || [],
          weak: gapData.weak || [],
          missing: gapData.missing || [],
        }),
      });
      const planData = await planRes.json();
      
      setResultData({
        readiness_score: gapData.strong?.length ? Math.round((gapData.strong.length / (gapData.strong.length + gapData.weak.length + gapData.missing.length)) * 100) : 0,
        learning_plan: typeof planData.plan === 'string' ? [{ title: "Your Plan", description: planData.plan }] : planData.plan
      });
    } catch (error) {
      console.error('Error generating results:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <Loader2 className="h-12 w-12 text-blue-600 animate-spin mb-4" />
        <h2 className="text-2xl font-semibold text-gray-800">Generating Your Personalized Plan...</h2>
        <p className="text-gray-500 mt-2">Analyzing your interview responses and identifying growth areas.</p>
      </div>
    );
  }

  if (!resultData) {
    return (
      <div className="text-center mt-20">
        <h2 className="text-2xl font-semibold text-red-600">Failed to load results.</h2>
        <button onClick={() => router.push('/')} className="mt-4 text-blue-600 hover:underline">
          Go back to start
        </button>
      </div>
    );
  }

  // Fallbacks if data structure varies
  const readinessScore = resultData.readiness_score || 0;
  const learningPlan = resultData.learning_plan || [];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header Section */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-400 to-blue-500"></div>
        <Award className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
        <h1 className="text-4xl font-extrabold text-gray-900 mb-2">Assessment Complete</h1>
        <p className="text-lg text-gray-600">Here is your comprehensive skill analysis and learning path.</p>
        
        <div className="mt-8 flex justify-center items-center">
          <div className="relative">
            <svg className="w-40 h-40 transform -rotate-90">
              <circle cx="80" cy="80" r="70" fill="transparent" stroke="#f3f4f6" strokeWidth="12" />
              <circle
                cx="80" cy="80" r="70" fill="transparent"
                stroke={readinessScore > 75 ? "#10b981" : readinessScore > 50 ? "#f59e0b" : "#ef4444"}
                strokeWidth="12"
                strokeDasharray="440"
                strokeDashoffset={440 - (440 * readinessScore) / 100}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
              <span className="text-4xl font-bold text-gray-800">{readinessScore}%</span>
              <span className="block text-xs text-gray-500 uppercase tracking-wider font-semibold">Readiness</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Skill Breakdown */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-900 flex items-center mb-4">
              <CheckCircle className="h-5 w-5 text-green-500 mr-2" /> Verified Skills
            </h3>
            <ul className="space-y-2">
              {state.gapAnalysis?.matched_skills?.map((skill: string, i: number) => (
                <li key={i} className="flex items-center text-sm text-gray-700 bg-green-50 px-3 py-2 rounded-lg border border-green-100">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span> {skill}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-900 flex items-center mb-4">
              <AlertCircle className="h-5 w-5 text-orange-500 mr-2" /> Areas to Improve
            </h3>
            <ul className="space-y-2">
              {[...(state.gapAnalysis?.missing_skills || []), ...(state.gapAnalysis?.doubtful_skills || [])].map((skill: string, i: number) => (
                <li key={i} className="flex items-center text-sm text-gray-700 bg-orange-50 px-3 py-2 rounded-lg border border-orange-100">
                  <span className="w-2 h-2 bg-orange-500 rounded-full mr-2"></span> {skill}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column: Learning Plan */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 h-full">
            <h3 className="text-2xl font-bold text-gray-900 flex items-center mb-6">
              <BookOpen className="h-6 w-6 text-blue-600 mr-3" /> Personalized Learning Plan
            </h3>
            
            <div className="space-y-8">
              {learningPlan.length > 0 ? (
                learningPlan.map((step: any, index: number) => (
                  <div key={index} className="relative pl-8 before:absolute before:left-[11px] before:top-2 before:bottom-[-2rem] before:w-[2px] before:bg-blue-100 last:before:hidden">
                    <div className="absolute left-0 top-1.5 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold ring-4 ring-white shadow-sm">
                      {index + 1}
                    </div>
                    <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                      <h4 className="text-lg font-bold text-gray-900 mb-2">{step.topic || step.title}</h4>
                      <p className="text-gray-600 mb-4">{step.description || step.action}</p>
                      
                      {step.resources && (
                        <div>
                          <h5 className="text-sm font-semibold text-gray-800 uppercase tracking-wide mb-2">Recommended Resources:</h5>
                          <ul className="list-disc list-inside space-y-1 text-blue-600 text-sm">
                            {step.resources.map((res: string, idx: number) => (
                              <li key={idx}><a href="#" className="hover:underline">{res}</a></li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 italic">No specific learning steps were generated.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="text-center pt-8">
        <button
          onClick={() => router.push('/')}
          className="inline-flex items-center px-6 py-3 border border-gray-300 shadow-sm text-base font-medium rounded-xl text-gray-700 bg-white hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <ArrowLeft className="mr-2 h-5 w-5 text-gray-500" />
          Start New Assessment
        </button>
      </div>
    </div>
  );
}
