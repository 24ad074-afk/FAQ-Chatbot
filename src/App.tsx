import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Terminal,
  FileCode,
  Award,
  BookOpen,
  AlertTriangle,
  Copy,
  Trash2,
  Send,
  RotateCcw,
  Brain,
  ExternalLink,
  ArrowRight,
  Check,
  CheckCheck,
  PlayCircle,
  FolderOpen,
  File,
  ChevronRight,
  ChevronDown,
  Info,
  Linkedin,
  FileText,
  HelpCircle,
  Download
} from 'lucide-react';
import { FAQS, FAQItem } from './faqData';
import { tfidfEngine, preprocessText } from './nlpEngine';
import { codeFiles, CodeFile } from './codeSnippets';
import { vivaQuestions, commonErrors, resumeBulletPoints, linkedInPost } from './careerKit';

interface LocalMessage {
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  metadata?: {
    confidence: number;
    category: string;
  };
}

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'simulator' | 'code' | 'viva' | 'career' | 'trouble'>('simulator');
  
  // Simulator Chat State
  const [messages, setMessages] = useState<LocalMessage[]>([
    {
      sender: 'bot',
      text: "Hello! I am **AlphaBot**, your intelligent CodeAlpha assistant. I understand queries using **TF-IDF Vectorization** and **Cosine Similarity** on top of custom **NLTK NLP preprocessing**.\n\nAsk me anything regarding Python programming, NLP tokenization, stopwords, TF-IDF vector models, or Flask operations!",
      timestamp: getFormattedTime()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Code Explorer State
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});

  // Viva expand state
  const [expandedVivaIndex, setExpandedVivaIndex] = useState<number | null>(0);

  // Time Formatter
  function getFormattedTime() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`;
  }

  // Scroll bottom on client simulator
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = (text: string) => {
    const query = text.trim();
    if (!query) return;

    // 1. Append User Message
    const userMsg: LocalMessage = {
      sender: 'user',
      text: query,
      timestamp: getFormattedTime()
    };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    // 2. Compute Match in local TF-IDF Engine
    setTimeout(() => {
      const match = tfidfEngine.matchQuery(query, selectedCategory);
      setIsTyping(false);

      if (match.matchedFAQ && match.confidence >= 0.20) {
        setMessages(prev => [
          ...prev,
          {
            sender: 'bot',
            text: match.matchedFAQ!.answer,
            timestamp: getFormattedTime(),
            metadata: {
              confidence: match.confidence,
              category: match.matchedFAQ!.category
            }
          }
        ]);
      } else {
        const fallback = "I'm sorry, I couldn't find a direct answer to that in my FAQ database. You can try asking 'What is Python?', 'What is Machine Learning?', or 'Explain TF-IDF'.";
        setMessages(prev => [
          ...prev,
          {
            sender: 'bot',
            text: fallback,
            timestamp: getFormattedTime(),
            metadata: {
              confidence: match.confidence,
              category: 'Unknown'
            }
          }
        ]);
      }
    }, 600);
  };

  const handleCopyCode = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setCopiedStates(prev => ({ ...prev, [id]: false }));
    }, 2000);
  };

  const handleResetChat = () => {
    if (confirm("Reset conversation logs? This clears messages inside this live sandbox.")) {
      setMessages([
        {
          sender: 'bot',
          text: "Let's start fresh! Ask me anything regarding Python variables, NLTK cleaning, TF-IDF weights, or Flask configurations.",
          timestamp: getFormattedTime()
        }
      ]);
    }
  };

  // Predefined Suggestions for clicking
  const suggestionQueries = [
    "What is Python?",
    "What is Tokenization?",
    "Explain TF-IDF",
    "How does Flask work?"
  ];

  const categories = [
    { key: 'all', label: 'All Topics', count: FAQS.length, color: 'border-indigo-500' },
    ...Array.from(new Set(FAQS.map(faq => faq.category))).map(category => ({
      key: category,
      label: category === 'NLP' ? 'Natural Language' :
             category === 'AI' ? 'Artificial Intelligence' :
             category === 'Flask' ? 'Flask Framework' :
             category === 'Math' ? 'Mathematics & ML' :
             category === 'Python' ? 'Python Basics' : category,
      count: FAQS.filter(faq => faq.category === category).length,
      color: category === 'Python' ? 'border-emerald-500' :
             category === 'AI' ? 'border-amber-500' :
             category === 'NLP' ? 'border-rose-500' :
             category === 'Flask' ? 'border-violet-500' :
             category === 'Math' ? 'border-sky-500' : 'border-slate-500'
    }))
  ];

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#F8FAFC] text-slate-900 font-sans antialiased">
      {/* 1. Header Banner */}
      <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <Brain className="w-5 h-5 text-indigo-600 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 id="app-heading" className="text-lg font-bold text-slate-900 tracking-tight leading-none">CodeAlpha AI FAQ Platform</h1>
              <span className="px-2 py-0.5 text-[10px] uppercase font-semibold tracking-wider bg-emerald-50 text-emerald-600 rounded-sm border border-emerald-200">
                TASK 2 COMPLETED
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium">NLP-powered FAQ Chatbot Website • Submit Reference Suite</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Status Label */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span>Live Interactive Demo Ready</span>
          </div>
          {/* Download Project Guide */}
          <button
            onClick={() => {
              const guide = `# CodeAlpha FAQ Chatbot\n\n## Run locally\n\ncd FAQ_Chatbot\npython -m venv venv\nvenv\\\\Scripts\\\\activate\npip install -r requirements.txt\npython app.py\n\nOpen http://127.0.0.1:5000\n\n## Features\n- NLTK text preprocessing\n- TF-IDF vector matching\n- Cosine similarity ranking\n- Friendly fallback responses\n- Category-aware FAQ filtering\n`;
              const blob = new Blob([guide], { type: 'text/plain;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const anchor = document.createElement('a');
              anchor.href = url;
              anchor.download = 'CodeAlpha-FAQ-Chatbot-Guide.txt';
              anchor.click();
              URL.revokeObjectURL(url);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-xs text-white font-medium shadow-lg shadow-indigo-600/15 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Guide</span>
          </button>
        </div>
      </header>

      {/* 2. Main Interface Console split screen (Left sandbox chatbot, Right Deliverable documentation tab view) */}
      <div className="flex flex-1 overflow-hidden">
        {/* TAB NAVIGATION RAIL (FOR SMALL SCREEN COMPATIBILITY OR SIDE BAR SELECTION) */}
        <aside className="w-72 bg-white border-r border-slate-200 flex flex-col justify-between flex-shrink-0">
          <div className="p-4 flex flex-col gap-6 overflow-y-auto">
            <div>
              <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block mb-3 pl-2">INTERNSHIP SUBMISSION</span>
              <nav className="flex flex-col gap-1.5">
                <button
                  id="tab-simulator"
                  onClick={() => setActiveTab('simulator')}
                  className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'simulator'
                      ? 'bg-indigo-50 text-indigo-700 border-l-4 border-indigo-600 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>FAQ Chatbot Sandbox</span>
                </button>

                <button
                  id="tab-code"
                  onClick={() => setActiveTab('code')}
                  className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'code'
                      ? 'bg-indigo-50 text-indigo-700 border-l-4 border-indigo-600 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <FileCode className="w-4 h-4" />
                  <span>Python Source Code</span>
                </button>

                <button
                  id="tab-viva"
                  onClick={() => setActiveTab('viva')}
                  className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'viva'
                      ? 'bg-indigo-50 text-indigo-700 border-l-4 border-indigo-600 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Viva Q&A Kit</span>
                </button>

                <button
                  id="tab-career"
                  onClick={() => setActiveTab('career')}
                  className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'career'
                      ? 'bg-indigo-50 text-indigo-700 border-l-4 border-indigo-600 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Award className="w-4 h-4" />
                  <span>LinkedIn & Resume</span>
                </button>

                <button
                  id="tab-trouble"
                  onClick={() => setActiveTab('trouble')}
                  className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'trouble'
                      ? 'bg-indigo-50 text-indigo-700 border-l-4 border-indigo-600 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>Troubleshooting</span>
                </button>
              </nav>
            </div>

            {/* Sidebar FAQ categorization display */}
            <div>
              <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block mb-3 pl-2">FAQ CLASSIFICATION</span>
              <div className="flex flex-col gap-1.5 pl-2 max-h-48 overflow-y-auto">
                {categories.map(cat => (
                  <button
                    key={cat.key}
                    onClick={() => {
                      setSelectedCategory(cat.key);
                      // Trigger visual announcement
                      setMessages(prev => [
                        ...prev,
                        {
                          sender: 'bot',
                          text: `You loaded FAQ category filters for: **${cat.label}**. Ask related queries below!`,
                          timestamp: getFormattedTime()
                        }
                      ]);
                    }}
                    className={`flex items-center justify-between text-xs transition-colors py-1.5 px-2 rounded-lg ${
                      selectedCategory === cat.key ? 'text-indigo-600 bg-indigo-50/50 font-semibold' : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full border-2 ${cat.color}`}></span>
                      <span>{cat.label}</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-[10px] font-mono text-slate-500">{cat.count}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Processing Stats Section from Design HTML */}
            <div>
              <div className="text-[11px] font-semibold text-slate-400 uppercase px-2 py-1 tracking-widest">Processing Stats</div>
              <div className="px-2 space-y-3 mt-2">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-500">TF-IDF Vectorizer</span>
                    <span className="text-indigo-600">Ready</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full">
                    <div className="h-full w-full bg-indigo-500 rounded-full"></div>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-500">NLTK Preprocessing</span>
                    <span className="text-indigo-600">Active</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full">
                    <div className="h-full w-full bg-indigo-500 rounded-full"></div>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-500">FAQ Dataset</span>
                    <span className="text-slate-700">{FAQS.length} Entries</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full">
                    <div className="h-full w-[80%] bg-indigo-300 rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-slate-100 bg-white">
            <div className="bg-slate-50 rounded-xl p-4">
              <div className="text-xs font-bold text-slate-700 mb-1">Intern Profile</div>
              <div className="text-[11px] text-slate-500 leading-tight">
                Python & AI Beginner Path<br/>
                Submission ID: 8942-X<br/>
                <span className="font-semibold text-indigo-600 mt-1 block">Nithyasree P</span>
              </div>
            </div>
          </div>
        </aside>

        {/* 3. CENTER VIEW WINDOW - CHANGES CONTENT DYNAMOCALLY */}
        <main className="flex-1 flex overflow-hidden">
          <AnimatePresence mode="wait">
            {/* TAB 1: WORKING LIVE CHATBOT SIMULATOR */}
            {activeTab === 'simulator' && (
              <motion.div
                key="simulator"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                className="flex-1 flex flex-col md:flex-row h-full overflow-hidden"
              >
                {/* Visual simulator workspace */}
                <div id="chatbot-frame" className="flex-1 flex flex-col h-full bg-[#F8FAFC] border-r border-slate-200 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]">
                  {/* Chat header mimicking physical HTML index */}
                  <div className="bg-white px-8 py-4 border-b border-slate-200 flex items-center justify-between z-10 shadow-xs">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center border border-indigo-100">
                        <Terminal className="w-5 h-5 text-indigo-600" />
                        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white animate-pulse"></span>
                      </div>
                      <div>
                        <h2 className="text-sm font-semibold text-slate-800 leading-none">AlphaBot Live Simulator</h2>
                        <span className="text-[11px] text-emerald-600 font-medium font-mono">Listening on http://127.0.0.1:5000</span>
                      </div>
                    </div>

                    <button
                      id="reset-chat-btn"
                      onClick={handleResetChat}
                      className="text-xs font-semibold text-slate-500 hover:text-red-500 flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear Chat</span>
                    </button>
                  </div>

                  {/* Messages list viewports */}
                  <div id="messages-container" className="flex-1 overflow-y-auto p-8 flex flex-col gap-6">
                    {messages.map((msg, index) => (
                      <div
                        key={index}
                        className={`flex items-end gap-3 max-w-[75%] ${
                          msg.sender === 'user' ? 'self-end flex-row-reverse' : 'self-start'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs flex-shrink-0 border ${
                            msg.sender === 'user'
                              ? 'bg-indigo-600 border-indigo-600 text-white font-bold text-[10px]'
                              : 'bg-indigo-100 border-indigo-100 text-indigo-600'
                          }`}
                        >
                          {msg.sender === 'user' ? 'ME' : (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                            </svg>
                          )}
                        </div>
                        <div className="flex flex-col gap-1">
                          <div
                            className={`p-4 rounded-2xl shadow-sm text-sm ${
                              msg.sender === 'user'
                                ? 'bg-indigo-600 text-white rounded-br-none'
                                : 'bg-white text-slate-700 border border-slate-200 rounded-bl-none'
                            }`}
                          >
                            <p className="text-[14px] leading-relaxed whitespace-pre-line font-normal">
                              {msg.text}
                            </p>

                            {/* Similarity metadata pills matching design specs */}
                            {msg.metadata && (
                              <div className="flex gap-1.5 mt-3 pt-2.5 border-t border-slate-100 flex-wrap">
                                <span className="flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-100">
                                  Cosine Similarity: {msg.metadata.confidence}
                                </span>
                                {msg.metadata.category && (
                                  <span className="flex items-center gap-1 text-[10px] font-mono text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                                    Category: {msg.metadata.category}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                          <span className={`text-[10px] text-slate-400 font-medium px-1 ${
                            msg.sender === 'user' ? 'text-right' : 'text-left'
                          }`}>
                            {msg.sender === 'user' ? 'You' : 'Bot'} • {msg.timestamp}
                          </span>
                        </div>
                      </div>
                    ))}

                    {/* Loading typing bubble */}
                    {isTyping && (
                      <div className="self-start flex items-end gap-3 max-w-[70%]">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 border border-indigo-100 flex items-center justify-center text-indigo-600 flex-shrink-0">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                          </svg>
                        </div>
                        <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-bl-none shadow-sm text-sm text-slate-700 flex flex-col gap-1.5">
                          <div className="flex gap-1.5">
                            <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></div>
                            <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                            <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                          </div>
                          <span className="italic text-[11px] text-slate-400">Calculating cosine similarity...</span>
                        </div>
                      </div>
                    )}
                    <div ref={chatBottomRef} />
                  </div>

                  {/* Predefined Chip suggestion clicks */}
                  <div className="bg-white px-6 py-3 border-t border-slate-150 flex-shrink-0">
                    <p className="text-[11px] text-slate-400 font-medium mb-1.5 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
                      <span>Suggested questions inside physical data structures:</span>
                    </p>
                    <div className="flex gap-2 overflow-x-auto pb-1 max-w-full">
                      {suggestionQueries.map((q, idx) => (
                        <button
                          key={idx}
                          id={`suggest-btn-${idx}`}
                          onClick={() => handleSendMessage(q)}
                          className="flex-shrink-0 text-xs px-3 py-1.5 rounded-full border border-slate-200 hover:border-indigo-400 bg-slate-50 text-slate-600 hover:text-indigo-600 font-medium transition-colors cursor-pointer hover:bg-indigo-50/20"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Input container footer */}
                  <div className="bg-white p-6 border-t border-slate-200 flex-shrink-0">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSendMessage(inputValue);
                      }}
                      className="relative flex items-center"
                    >
                      <input
                        id="chat-user-input"
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Type a query (e.g., Explain Cosine Similarity, What are stopwords in Python?)..."
                        maxLength={120}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-6 py-4 pr-32 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm text-slate-700"
                      />
                      <div className="absolute right-2 flex gap-2">
                        <button
                          id="chat-send-btn"
                          type="submit"
                          disabled={!inputValue.trim()}
                          className={`px-4 py-2 text-white rounded-lg text-sm font-semibold flex items-center gap-2 transition-all ${
                            inputValue.trim()
                              ? 'bg-indigo-600 hover:bg-indigo-700 shadow-sm'
                              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          <span>Send</span>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                          </svg>
                        </button>
                      </div>
                    </form>
                    <div className="mt-3 flex justify-center gap-6">
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">NLP Powered</span>
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Flask Backend</span>
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Scikit-Learn</span>
                    </div>
                  </div>
                </div>

                {/* SIDE INFOBAR EXPLAINING RECONCILIATION */}
                <div className="hidden lg:flex w-80 bg-white flex-col h-full overflow-y-auto p-5 border-l border-slate-200">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">NLP Pipeline Visualization</h3>
                  <div className="flex flex-col gap-4">
                    {/* Pipeline Stage 1 */}
                    <div className="p-3 bg-indigo-50/50 border border-indigo-100/60 rounded-xl">
                      <div className="flex items-center gap-1.5 text-xs text-indigo-700 font-bold mb-1">
                        <span className="w-5 h-5 rounded-md bg-indigo-600 text-white flex items-center justify-center text-[10px]">1</span>
                        <span>NLTK Tokenizer Filtering</span>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">Strips punctuation, lowers capitalization casing, and deletes stopwords (e.g., "what is a"). Only retains rare lexical cores.</p>
                    </div>

                    {/* Pipeline Stage 2 */}
                    <div className="p-3 bg-emerald-50/50 border border-emerald-100/60 rounded-xl">
                      <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-bold mb-1">
                        <span className="w-5 h-5 rounded-md bg-emerald-600 text-white flex items-center justify-center text-[10px]">2</span>
                        <span>TF-IDF Vector Weights</span>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">Computes local Term Frequency multiplied by log Inverse Document Frequency to weight rare, selective search indicators highly.</p>
                    </div>

                    {/* Pipeline Stage 3 */}
                    <div className="p-3 bg-amber-50/50 border border-amber-100/60 rounded-xl">
                      <div className="flex items-center gap-1.5 text-xs text-amber-700 font-bold mb-1">
                        <span className="w-5 h-5 rounded-md bg-amber-600 text-white flex items-center justify-center text-[10px]">3</span>
                        <span>Cosine Math Sim</span>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">Extracts dot product magnitudes inside the unified corpus. The highest similarity score determines the returned feedback bubble.</p>
                    </div>
                  </div>

                  <div className="mt-auto pt-6 border-t border-slate-100">
                    <div className="flex items-center gap-2 p-3 bg-slate-50 border border-slate-250 rounded-xl text-slate-700 text-xs mb-3">
                      <Info className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                      <div>
                        <div className="font-semibold text-[11px] text-slate-900">Ready for Hand-In?</div>
                        <p className="text-[10px] text-slate-500 mt-0.5">Physical Python files reside under the active <strong className="text-slate-900">/FAQ_Chatbot</strong> subdirectory.</p>
                      </div>
                    </div>
                    
                    <button
                      id="view-code-shortcut"
                      onClick={() => setActiveTab('code')}
                      className="flex items-center justify-between w-full p-2.5 bg-slate-100 hover:bg-slate-200 text-xs text-slate-700 font-semibold rounded-lg text-left transition-colors"
                    >
                      <span>Explore generated Python code</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 2: CODE SNIPPET EXPLORER WITH COPY LOGIC */}
            {activeTab === 'code' && (
              <motion.div
                key="code"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="flex-1 flex flex-col h-full overflow-hidden bg-white text-slate-700"
              >
                <div className="flex h-full overflow-hidden">
                  {/* File tree navigation list */}
                  <div className="w-64 border-r border-slate-200 py-4 flex flex-col gap-2 bg-slate-50/50 overflow-y-auto">
                    <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block px-4 mb-2">Workspace Files</span>
                    {codeFiles.map((file, idx) => (
                      <button
                        key={idx}
                        id={`file-btn-${idx}`}
                        onClick={() => setSelectedFileIndex(idx)}
                        className={`flex items-center justify-between gap-2 px-4 py-2.5 text-xs font-semibold text-left transition-all ${
                          selectedFileIndex === idx
                            ? 'bg-indigo-50 text-indigo-700 border-l-2 border-indigo-600'
                            : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/50'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          {file.name.endsWith('.py') ? (
                            <File className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          ) : file.name.endsWith('.html') ? (
                            <File className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                          ) : (
                            <File className="w-3.5 h-3.5 text-sky-600 flex-shrink-0" />
                          )}
                          <span className="truncate">{file.name}</span>
                        </div>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-105 text-slate-500 lowercase font-mono">
                          {file.language}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Code viewer pane */}
                  <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#F8FAFC]">
                    <div className="px-6 py-4 border-b border-slate-200 bg-white flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-indigo-600 font-mono font-semibold">{codeFiles[selectedFileIndex].path}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 font-medium">{codeFiles[selectedFileIndex].description}</p>
                      </div>

                      <button
                        id="copy-code-btn"
                        onClick={() => handleCopyCode(codeFiles[selectedFileIndex].name, codeFiles[selectedFileIndex].code)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100/80 active:scale-95 border border-indigo-250 rounded-lg transition-all cursor-pointer font-medium"
                      >
                        {copiedStates[codeFiles[selectedFileIndex].name] ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-605">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-indigo-500" />
                            <span>Copy File Code</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex-1 overflow-auto p-6 font-mono text-xs leading-relaxed bg-white text-slate-800 border-t border-slate-100 shadow-inner">
                      <pre className="whitespace-pre">
                        <code>{codeFiles[selectedFileIndex].code}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 3: VIVA INTERVIEW QUESTIONS & SOLUTIONS */}
            {activeTab === 'viva' && (
              <motion.div
                key="viva"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="flex-1 p-8 overflow-y-auto bg-[#F8FAFC]"
              >
                <div className="max-w-4xl mx-auto">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 rounded-xl bg-violet-50 text-violet-600 border border-violet-100">
                      <BookOpen className="w-5 h-5 text-violet-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-800 tracking-tight">Viva & Oral Examination Study Guide</h2>
                      <p className="text-xs text-slate-500 mt-0.5 font-medium">Essential Python NLP interview questions with detailed, grading-ready answers</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    {vivaQuestions.map((viva, idx) => (
                      <div
                        key={idx}
                        className="p-4 bg-white border border-slate-250 rounded-xl hover:shadow-sm transition-all"
                      >
                        <button
                          id={`viva-toggle-${idx}`}
                          onClick={() => setExpandedVivaIndex(expandedVivaIndex === idx ? null : idx)}
                          className="flex items-start justify-between w-full text-slate-700 hover:text-slate-950 font-bold text-left cursor-pointer"
                        >
                          <span className="text-sm flex gap-2">
                            <span className="text-violet-600 font-mono">Q{idx + 1}.</span>
                            <span>{viva.question}</span>
                          </span>
                          {expandedVivaIndex === idx ? (
                            <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
                          ) : (
                            <ChevronRight className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
                          )}
                        </button>

                        <AnimatePresence>
                          {expandedVivaIndex === idx && (
                            <motion.div
								initial={{ height: 0, opacity: 0 }}
								animate={{ height: 'auto', opacity: 1 }}
								exit={{ height: 0, opacity: 0 }}
								className="overflow-hidden"
                            >
                              <div className="mt-3 pl-7 pt-3 border-t border-slate-100 text-xs text-slate-605 leading-relaxed font-normal">
                                <strong className="text-indigo-600">Sample Answer:</strong>
                                <p className="mt-1.5">{viva.answer}</p>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 4: SOCIAL MEDIA & PORTFOLIO WRITING CODES */}
            {activeTab === 'career' && (
              <motion.div
                key="career"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="flex-1 p-8 overflow-y-auto bg-[#F8FAFC]"
              >
                <div className="max-w-4xl mx-auto flex flex-col gap-8">
                  {/* LinkedIn block section */}
                  <div className="p-6 bg-white border border-slate-250 rounded-2xl shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                      <div className="flex items-center gap-2">
                        <Linkedin className="w-5 h-5 text-[#0a66c2]" />
                        <h3 className="font-bold text-slate-800 text-sm">Professional LinkedIn Post Copy</h3>
                      </div>
                      <button
                        id="copy-linkedin-btn"
                        onClick={() => handleCopyCode('linkedin', `${linkedInPost.title}\n\n${linkedInPost.body}`)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100/80 active:scale-95 border border-indigo-200 rounded-lg transition-all cursor-pointer font-medium"
                      >
                        {copiedStates['linkedin'] ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-600 text-[11px]">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-indigo-500" />
                            <span className="text-[11px]">Copy Text</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div id="linkedin-post-box" className="p-4 bg-slate-50/50 rounded-xl border border-slate-200 text-xs text-slate-600 leading-relaxed font-mono whitespace-pre-wrap max-h-72 overflow-y-auto shadow-inner">
                      <strong>{linkedInPost.title}</strong>
                      <br /><br />
                      {linkedInPost.body}
                    </div>
                  </div>

                  {/* Resume Block section */}
                  <div className="p-6 bg-white border border-slate-250 rounded-2xl shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                      <div className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-indigo-500" />
                        <h3 className="font-bold text-slate-800 text-sm">Targeted Resume Bullet Points</h3>
                      </div>
                      <button
                        id="copy-resume-btn"
                        onClick={() => handleCopyCode('resume', resumeBulletPoints.join('\n'))}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100/80 active:scale-95 border border-indigo-200 rounded-lg transition-all cursor-pointer font-medium"
                      >
                        {copiedStates['resume'] ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-600 text-[11px]">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-indigo-500" />
                            <span className="text-[11px]">Copy All Points</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex flex-col gap-3">
                      {resumeBulletPoints.map((pt, idx) => (
                        <div key={idx} className="flex gap-2 text-xs text-slate-605 leading-relaxed">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <p>{pt}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 5: TROUBLESHOOTING GUIDE */}
            {activeTab === 'trouble' && (
              <motion.div
                key="trouble"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="flex-1 p-8 overflow-y-auto bg-[#F8FAFC]"
              >
                <div className="max-w-4xl mx-auto">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
                      <AlertTriangle className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-800 tracking-tight">Troubleshooting & Error Directory</h2>
                      <p className="text-xs text-slate-500 mt-0.5 font-medium">A compilation of common issues students encounter while compiling Flask + NLTK code locally, with direct solutions.</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    {commonErrors.map((err, idx) => (
                      <div
                        key={idx}
                        className="p-5 bg-white border border-slate-205 rounded-xl hover:shadow-sm transition-all border-l-4 border-l-rose-500"
                      >
                        <h3 className="text-slate-800 font-bold text-sm mb-2 flex items-center gap-2">
                          <span className="font-mono text-rose-500">#{idx + 1}</span>
                          <span>{err.title}</span>
                        </h3>
                        
                        <div className="pl-4 border-l border-slate-100 flex flex-col gap-2 text-xs">
                          <p className="text-slate-500 leading-relaxed">
                            <strong className="text-slate-700">Root Cause: </strong>
                            {err.cause}
                          </p>
                          <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
                            <strong className="text-indigo-600 font-bold block mb-1">How to fix:</strong>
                            {err.solution}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
