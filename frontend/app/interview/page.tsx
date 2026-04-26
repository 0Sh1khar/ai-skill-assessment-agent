'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAssessment, Message } from '../../context/AssessmentContext';
import { Send, User, Bot, Loader2 } from 'lucide-react';

const MAX_QUESTIONS = 4;

export default function InterviewPage() {
  const router = useRouter();
  const { state, updateState } = useAssessment();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [questionCount, setQuestionCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Redirect if no data
  useEffect(() => {
    if (!state.gapAnalysis || state.gapAnalysis.missing_skills.length === 0 && state.gapAnalysis.doubtful_skills.length === 0 && state.gapAnalysis.matched_skills.length === 0) {
      router.push('/');
    }
  }, [state.gapAnalysis, router]);

  // Fetch first question on load
  useEffect(() => {
    if (questionCount === 0 && messages.length === 0) {
      fetchNextQuestion();
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const fetchNextQuestion = async () => {
    setLoading(true);
    try {
      const skillToTest = state.gapAnalysis?.missing_skills?.[0] || state.gapAnalysis?.doubtful_skills?.[0] || 'General Knowledge';
      
      const res = await fetch('http://localhost:8000/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skill: skillToTest,
        }),
      });
      const data = await res.json();
      
      if (data.questions) {
        setMessages(prev => [...prev, { role: 'agent', content: data.questions }]);
        setQuestionCount(prev => prev + 1);
      }
    } catch (error) {
      console.error('Error fetching question:', error);
      setMessages(prev => [...prev, { role: 'agent', content: "I'm having trouble connecting to the server. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || loading) return;

    const userMsg = inputValue.trim();
    setInputValue('');
    const newMessages: Message[] = [...messages, { role: 'user', content: userMsg }];
    setMessages(newMessages);
    updateState({ chatHistory: newMessages });
    setLoading(true);

    try {
      // Get the last question asked by the agent
      const lastAgentMessage = [...messages].reverse().find(m => m.role === 'agent')?.content || '';

      const skillTested = state.gapAnalysis?.missing_skills?.[0] || state.gapAnalysis?.doubtful_skills?.[0] || 'General Knowledge';
      
      // Evaluate the answer
      const evalRes = await fetch('http://localhost:8000/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skill: skillTested,
          answers: [userMsg]
        }),
      });
      const evalData = await evalRes.json();
      
      // Assume evalData returns { skill: "React", score: 4 }
      if (evalData.skill && evalData.score !== undefined) {
        updateState({
          scores: { ...state.scores, [evalData.skill]: evalData.score }
        });
      }

      // Check if we reached max questions
      if (questionCount >= MAX_QUESTIONS) {
        router.push('/results');
      } else {
        // Fetch next question
        await fetchNextQuestion();
      }
    } catch (error) {
      console.error('Error in chat loop:', error);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[80vh] flex flex-col bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
      <div className="bg-white border-b px-6 py-4 flex justify-between items-center z-10 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Skill Assessment Interview</h2>
          <p className="text-sm text-gray-500">Question {Math.min(questionCount, MAX_QUESTIONS)} of {MAX_QUESTIONS}</p>
        </div>
        <div className="flex space-x-1">
          {[...Array(MAX_QUESTIONS)].map((_, i) => (
            <div key={i} className={`h-2 w-8 rounded-full ${i < questionCount ? 'bg-blue-600' : 'bg-gray-200'}`} />
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-blue-600 ml-4' : 'bg-indigo-600 mr-4'}`}>
                {msg.role === 'user' ? <User className="h-6 w-6 text-white" /> : <Bot className="h-6 w-6 text-white" />}
              </div>
              <div className={`p-4 rounded-2xl shadow-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'}`}>
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex max-w-[80%] flex-row">
              <div className="flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center bg-indigo-600 mr-4">
                <Bot className="h-6 w-6 text-white" />
              </div>
              <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm rounded-tl-none flex items-center space-x-2">
                <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
                <span className="text-gray-500">Thinking...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t">
        <form onSubmit={handleSubmit} className="flex space-x-4">
          <input
            type="text"
            className="flex-1 rounded-xl border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-4 border"
            placeholder="Type your answer here..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !inputValue.trim()}
            className="inline-flex items-center justify-center px-6 py-4 border border-transparent text-base font-medium rounded-xl text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-colors"
          >
            <Send className="h-5 w-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
