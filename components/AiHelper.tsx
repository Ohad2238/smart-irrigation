import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Zap, AlertTriangle } from 'lucide-react';
import { ChatMessage, ComponentItem } from '../types';
import { sendMessageToGemini } from '../services/geminiService';

interface Props {
  inventory: ComponentItem[];
}

const AiHelper: React.FC<Props> = ({ inventory }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'שלום! אני עוזר ה-AI שלך לפרוייקט ההשקיה. אני מכיר את כל הרכיבים שלך (Arduino Nano, LM2596, Relay וכו׳). איך אפשר לעזור בחיווט או בתכנות?',
      timestamp: new Date()
    }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    // Prepare history for API
    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    // Add current user message to history effectively for the context
    history.push({ role: 'user', parts: [{ text: userMsg.text }] });

    const responseText = await sendMessageToGemini(userMsg.text, history, inventory);

    const modelMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, modelMsg]);
    setLoading(false);
  };

  const suggestions = [
    "איך לחבר את הממסר ל-Arduino?",
    "איך לכוון את ה-LM2596 ל-5V?",
    "מה ההבדל בין חיישן קיבולי לרגיל?",
    "הלד לא נדלק, מה לבדוק?"
  ];

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-emerald-600 p-4 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot size={24} />
          <div>
            <h3 className="font-bold">עוזר חכם לפרוייקט</h3>
            <p className="text-xs text-emerald-100 opacity-90">מופעל על ידי Gemini 2.5 Flash</p>
          </div>
        </div>
        <div className="bg-emerald-500/30 p-1.5 rounded-lg">
           <Zap size={18} className="text-yellow-300" />
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
          >
            <div 
              className={`max-w-[80%] rounded-2xl p-4 shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-white text-gray-800 rounded-br-none border border-gray-100' 
                  : 'bg-emerald-600 text-white rounded-bl-none'
              }`}
            >
              <div className="flex items-center gap-2 mb-1 opacity-70 text-xs">
                {msg.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                <span>{msg.role === 'user' ? 'אתה' : 'עוזר'}</span>
              </div>
              <div className="whitespace-pre-wrap leading-relaxed text-sm">
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-end">
             <div className="bg-emerald-600/10 text-emerald-800 rounded-2xl p-3 flex items-center gap-2">
               <Loader2 className="animate-spin" size={16} />
               <span className="text-sm">חושב...</span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100">
        {messages.length < 3 && (
            <div className="flex gap-2 overflow-x-auto pb-3 no-scrollbar">
                {suggestions.map((s, i) => (
                    <button 
                        key={i}
                        onClick={() => setInput(s)}
                        className="whitespace-nowrap px-3 py-1.5 bg-gray-100 hover:bg-emerald-50 text-emerald-700 text-xs rounded-full border border-gray-200 transition-colors"
                    >
                        {s}
                    </button>
                ))}
            </div>
        )}
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="שאל כל דבר על החיווט, הקוד או הרכיבים..."
            className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 rounded-lg transition-colors shadow-md"
          >
            <Send size={20} className={loading ? 'opacity-0' : 'opacity-100'} />
            {loading && <Loader2 size={20} className="absolute animate-spin" />}
          </button>
        </div>
        <div className="mt-2 text-center">
             <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
                 <AlertTriangle size={12} />
                 שים לב: העוזר עלול לטעות. וודא תמיד חיבורים ומתחים לפני הפעלת חשמל.
             </p>
        </div>
      </div>
    </div>
  );
};

export default AiHelper;