/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { Language } from "../types";
import { translations } from "../data/mockData";
import { 
  MessageSquareCode, 
  Send, 
  Bot, 
  User, 
  X, 
  Copy, 
  Check, 
  Loader2, 
  AlertCircle,
  HelpCircle,
  Sparkles
} from "lucide-react";

interface AICounselorProps {
  language: Language;
  initialMessage?: string;
  initialContext?: string;
  onClearInitial?: () => void;
}

interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}

export default function AICounselor({
  language,
  initialMessage,
  initialContext,
  onClearInitial
}: AICounselorProps) {
  const t = translations[language];
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-msg",
      sender: "ai",
      text: language === "ne"
        ? "नमस्ते! म नारी हकहित विकास केन्द्र (WRDC) को कानुनी र परामर्श सहायता सहायक हुँ। म तपाईंलाई नेपालको कानुन (मुलुकी देवानी संहिता २०७४, घरेलु हिंसा ऐन २०६६ आदि) अनुसार मुद्दा दर्ता, मेलमिलाप प्रक्रिया र परामर्श मस्यौदा बनाउन मद्दत गर्न सक्छु। मलाई केहि सोध्नुहोस् वा तलका उदाहरणहरू चयन गर्नुहोस्।"
        : "Namaste! I am the Legal Support & Counseling AI Assistant for WRDC. I can assist you with case summaries, mediation checklists, or drafting institutional documents according to Nepalese legal frameworks (National Civil Code 2074, Domestic Violence Act 2066, etc.). How can I help you today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [apiError, setApiError] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-trigger if initialMessage changes (from case page shortcut)
  useEffect(() => {
    if (initialMessage) {
      handleSend(null, initialMessage, initialContext);
      if (onClearInitial) onClearInitial();
    }
  }, [initialMessage]);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent | null, textToSend?: string, contextOver?: string) => {
    if (e) e.preventDefault();
    const msgText = textToSend || inputMessage;
    if (!msgText.trim()) return;

    setApiError("");
    setInputMessage("");

    // Add User Message
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: msgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const response = await fetch("/api/ai-counselor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: msgText,
          language: language,
          context: contextOver || "General Legal Counselling desk"
        })
      });

      if (!response.ok) {
        throw new Error("Failed to communicate with legal intelligence server.");
      }

      const data = await response.json();
      
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err: any) {
      console.error(err);
      setApiError(language === "ne" 
        ? "ए.पि.आई कुञ्जी प्रमाणीकरणमा समस्या भयो। कृपया प्रणाली प्रशासकलाई सम्पर्क गर्नुहोस्।" 
        : "Failed to fetch response. Standard connection timed out.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const legalSuggestions = language === "ne" ? [
    {
      title: "मुलुकी देवानी संहिता २०७४ अंशबन्डा",
      query: "नेपालको मुलुकी देवानी संहिता २०७४ अनुसार महिलाको अंशबन्डा र वैवाहिक सम्पत्ति माथिको अधिकार के छ? विस्तृत व्याख्या गर्नुहोस्।"
    },
    {
      title: "घरेलु हिंसा ऐन २०६६ परामर्श",
      query: "घरेलु हिंसा ऐन २०६६ अन्तर्गत पीडित महिलालाई सुरक्षा र अन्तरिम संरक्षणात्मक आदेश कसरी दिलाउन सकिन्छ? प्रक्रिया मस्यौदा गर्नुहोस्।"
    },
    {
      title: "मेलमिलाप सम्झौता पत्र मस्यौदा",
      query: "घरेलु वादविवादमा पति र पत्नी बीचको मेलमिलाप सम्झौता पत्र (Mediation Accord) को एक आधिकारिक ढाँचा तयार पार्नुहोस्।"
    }
  ] : [
    {
      title: "National Civil Code 2074 Property",
      query: "Explain women's marital property division and maintenance rights under the National Civil Code 2074 of Nepal."
    },
    {
      title: "Domestic Violence Protection Act 2066",
      query: "Draft a caseworker counseling checklist for physical assault incidents under the Domestic Violence Act 2066."
    },
    {
      title: "Mediation Agreement Draft",
      query: "Draft a legal template for family mediation agreement (Milapatra) to resolve verbal disputes at WRDC."
    }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-180px)] fade-in">
      {/* Suggestions Sidebar */}
      <div className="lg:col-span-1 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl p-5 space-y-4 h-full flex flex-col justify-between overflow-y-auto">
        <div className="space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-display font-bold text-zinc-850 dark:text-zinc-100 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-teal-600 animate-pulse" />
              Legal Knowledge Templates
            </h3>
            <p className="text-[11px] text-zinc-500 font-sans leading-normal">
              Select any of the predefined legal guides below to trigger a counseling draft:
            </p>
          </div>

          <div className="space-y-3">
            {legalSuggestions.map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(null, s.query, s.title)}
                disabled={loading}
                className="w-full text-left p-3.5 rounded-xl border border-zinc-150 dark:border-zinc-800 text-xs font-sans hover:border-teal-500 hover:bg-teal-50/20 dark:hover:bg-teal-950/20 transition-all text-zinc-700 dark:text-zinc-300 font-medium block cursor-pointer disabled:opacity-50"
              >
                {s.title}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3 bg-teal-50 dark:bg-teal-950/20 rounded-xl text-[11px] text-teal-800 dark:text-teal-300 leading-normal border border-teal-100/40 dark:border-teal-900/40 font-sans">
          <div className="font-semibold mb-1 flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" />
            Caseworker Guide
          </div>
          You can copy the drafted legal summaries directly and attach them to your Case Follow-up logs inside the WRDC database.
        </div>
      </div>

      {/* Primary Chat Box */}
      <div className="lg:col-span-3 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl h-full flex flex-col overflow-hidden relative shadow-xs">
        {/* Chat header */}
        <div className="px-5 py-4 bg-zinc-50 dark:bg-zinc-800/40 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-teal-700 text-white rounded-xl">
              <MessageSquareCode className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-display font-bold text-zinc-850 dark:text-zinc-100">
                WRDC Legal & Counseling Desk
              </h3>
              <p className="text-[10px] text-zinc-500 font-sans flex items-center gap-1">
                <Bot className="w-3.5 h-3.5 text-teal-600" />
                Gemini 3.5 Flash Active
              </p>
            </div>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 font-mono font-semibold uppercase">
            Online Sync
          </span>
        </div>

        {/* Conversation area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m) => (
            <div 
              key={m.id} 
              className={`flex items-start gap-3.5 max-w-[85%] ${
                m.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
              }`}
            >
              {/* Sender Icon */}
              <div className={`p-2 rounded-xl shrink-0 ${
                m.sender === "user" 
                  ? "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300" 
                  : "bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300 border border-teal-100 dark:border-teal-900"
              }`}>
                {m.sender === "user" ? <User className="w-4.5 h-4.5" /> : <Bot className="w-4.5 h-4.5" />}
              </div>

              {/* Message bubble */}
              <div className={`space-y-1.5 p-4 rounded-2xl relative group ${
                m.sender === "user" 
                  ? "bg-teal-800 text-teal-50" 
                  : "bg-zinc-50 dark:bg-zinc-800/40 text-zinc-800 dark:text-zinc-200 border border-zinc-150 dark:border-zinc-850"
              }`}>
                {/* Copy Button */}
                {m.sender === "ai" && (
                  <button
                    onClick={() => handleCopy(m.text, m.id)}
                    className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 p-1.5 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg transition-all text-zinc-400 hover:text-zinc-700 cursor-pointer"
                    title="Copy legal template"
                  >
                    {copiedId === m.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                )}

                <p className="text-xs font-sans leading-relaxed whitespace-pre-wrap">{m.text}</p>
                <p className={`text-[9px] font-mono ${m.sender === "user" ? "text-teal-200" : "text-zinc-400"}`}>
                  {m.timestamp}
                </p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-start gap-3.5 max-w-[80%] mr-auto">
              <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-100 dark:border-teal-900 shrink-0">
                <Bot className="w-4.5 h-4.5" />
              </div>
              <div className="bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-150 p-4 rounded-2xl flex items-center gap-2 text-xs text-zinc-500">
                <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
                {language === "ne" ? "कानुनी सल्लाह मस्यौदा हुँदैछ..." : "AI legal Desk is thinking..."}
              </div>
            </div>
          )}

          {apiError && (
            <div className="p-3.5 bg-red-50 dark:bg-red-950/10 border border-red-200 dark:border-red-900/45 text-red-600 dark:text-red-400 text-xs rounded-xl flex items-center gap-2 max-w-[85%] mx-auto font-sans">
              <X className="w-4 h-4 text-red-500" />
              <p>{apiError}</p>
            </div>
          )}

          <div ref={chatEndRef}></div>
        </div>

        {/* Input box */}
        <form onSubmit={(e) => handleSend(e)} className="p-4 bg-zinc-50 dark:bg-zinc-800/40 border-t border-zinc-150 dark:border-zinc-800 flex gap-2.5">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={loading}
            placeholder={language === "ne" ? "नेपाली कानुनी वा परामर्शको बारेमा सोध्नुहोस्..." : "Ask your legal or caseworker question..."}
            className="flex-1 p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-800 dark:text-zinc-200 focus:outline-hidden focus:border-teal-500 font-sans disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || loading}
            className="p-3 bg-teal-700 hover:bg-teal-800 disabled:opacity-40 text-white rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
