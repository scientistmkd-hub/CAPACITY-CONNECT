import React, { useEffect, useState } from 'react';
import { Bot, Send } from 'lucide-react';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  mode?: 'live' | 'basic';
}

const QUICK_PROMPTS = [
  'Analyze my skill gaps and suggest a weekly learning path',
  'Give me 3 practice MCQ questions on JavaScript and TypeScript',
  'Explain React hooks and state management simply',
  'Recommend courses from the catalog for placement readiness',
];

export const AiAssistantPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset } = useAppData();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Hello! I am the Skilora Learning Assistant. Ask me to explain a technical concept, analyze your skill gaps, suggest a learning roadmap, or generate practice MCQ questions.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiServiceConfigured, setAiServiceConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => setAiServiceConfigured(Boolean(data.aiServiceConfigured)))
      .catch(() => setAiServiceConfigured(false));
  }, []);

  if (!currentUser) return null;

  const mySkills = dataset.skills
    .filter((s) => s.userId === currentUser.id)
    .map((s) => ({ name: s.name, level: s.proficiency, targetLevel: s.targetLevel }));

  const myEnrolledTitles = dataset.enrollments
    .filter((e) => e.traineeId === currentUser.id)
    .map((e) => dataset.courses.find((c) => c.id === e.courseId)?.title || '')
    .filter(Boolean);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          context: {
            role: currentUser.role,
            userName: currentUser.fullName,
            skills: mySkills,
            enrolledCourses: myEnrolledTitles,
            availableCourses: dataset.courses
              .filter((c) => c.status === 'approved')
              .map((c) => ({
                title: c.title,
                category: c.category,
                difficulty: c.difficulty,
              })),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Assistant service returned an error.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'assistant',
          text: data.reply,
          mode: data.mode,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          text: `Unable to reach the assistant endpoint: ${
            err instanceof Error ? err.message : 'Unexpected error'
          }`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardShell
      title="AI Learning Assistant"
      subtitle="AI-powered learning assistant for study guidance, concept explanations, and practice quizzes"
    >
      <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col h-[calc(100vh-14rem)] min-h-[520px]">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-[#2563EB]" />
            <span className="text-sm font-bold text-[#14213D]">Skilora Tutor</span>
          </div>
          <span className="text-xs text-slate-600">
            {aiServiceConfigured === null
              ? 'Checking assistant service...'
              : aiServiceConfigured
                ? 'AI service connected'
                : 'Basic assistant mode'}
          </span>
        </div>

        {/* Quick Prompts */}
        <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-[#F8FAFC] border border-slate-200 text-slate-800'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="text-xs text-slate-500">Generating tailored guidance...</div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-4 border-t border-slate-200 flex gap-3 bg-white"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about a topic, skill gap, or request practice MCQs..."
            className="flex-1 px-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>
    </DashboardShell>
  );
};
