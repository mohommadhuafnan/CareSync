import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  User,
  AlertTriangle,
  CheckCircle2,
  Paperclip,
  Clock,
  Calendar,
  Stethoscope,
  Building2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  ShieldAlert,
  Loader2,
  FileText
} from 'lucide-react';
import { aiApi } from '@/api';
import { AIChatMessage, AgentTraceItem, AICard, PendingAction } from '@/types';
import { toast } from 'sonner';

import { Appointment } from '@/types';
import { BookingConfirmedModal } from '@/components/appointments/BookingConfirmedModal';
import { useAuthStore } from '@/store/authStore';

export const PatientAssistantPage: React.FC = () => {
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      id: 'init-1',
      sender: 'assistant',
      text: 'Ayubowan! I am your CareSync AI Health Assistant powered by autonomous clinical agents across Medora Central Hospital. Ask me anything about your appointments, token number, wait time, clinical preparation guidelines, or which specialist you would like to book.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState<string>('conv-' + Date.now());
  const [language, setLanguage] = useState<'en' | 'si' | 'ta'>('en');
  const [geminiModel, setGeminiModel] = useState<string>('gemini-flash-lite-latest');
  const [isTyping, setIsTyping] = useState(false);
  const [quickReplies, setQuickReplies] = useState<string[]>([
    'What is my token number for today?',
    'How long is my wait time?',
    'Can I drink water before my appointment?',
    'I need a cardiologist tomorrow morning',
  ]);
  const [progress, setProgress] = useState(0);
  const [traceLogs, setTraceLogs] = useState<AgentTraceItem[]>([]);
  const [showTrace, setShowTrace] = useState(true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [confirmedAppt, setConfirmedAppt] = useState<Appointment | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || isTyping) return;

    const userMsg: AIChatMessage = {
      id: 'user-' + Date.now(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    try {
      const response = await aiApi.chat(text, conversationId, language, geminiModel);
      if (response.conversation_id) setConversationId(response.conversation_id);

      const assistantMsg: AIChatMessage = {
        id: 'ai-' + Date.now(),
        sender: 'assistant',
        text: response.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        agent_trace: response.agent_trace,
        cards: response.cards,
        pending_action: response.pending_action || undefined,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      if (response.agent_trace && response.agent_trace.length > 0) {
        setTraceLogs(response.agent_trace);
      }

      // Check if response has booking_session progress
      const sess = (response as any).booking_session;
      if (sess && typeof sess.progress === 'number') {
        setProgress(sess.progress);
      }

      // Check if quick replies returned
      if ((response as any).quick_replies && Array.isArray((response as any).quick_replies)) {
        setQuickReplies((response as any).quick_replies);
      }
    } catch (err: any) {
      console.error('AI assistant error:', err);
      const detail = err.response?.data?.detail || err.message || 'AI assistant service encountered an error.';
      toast.error(detail);
    } finally {
      setIsTyping(false);
    }
  };

  const handleConfirmAction = async (actionId: string, approve: boolean) => {
    setIsTyping(true);
    try {
      const res = await aiApi.confirmAction(actionId, approve);
      toast.success(res.message || (approve ? 'Appointment confirmed!' : 'Action cancelled.'));

      if (approve && res.appointment) {
        setConfirmedAppt(res.appointment);
      }

      const confirmMsg: AIChatMessage = {
        id: 'ai-conf-' + Date.now(),
        sender: 'assistant',
        text: res.message || (approve ? 'Your appointment has been successfully confirmed and registered into the live queue!' : 'Action cancelled.'),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, confirmMsg]);
      setProgress(approve ? 100 : 0);
    } catch (err: any) {
      const detail = err.response?.data?.detail || 'Failed to confirm booking.';
      toast.error(detail);
    } finally {
      setIsTyping(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsTyping(true);
    toast.info(`Uploading and analyzing clinical document: ${file.name}...`);

    try {
      const result = await aiApi.uploadDocument(file);
      const summaryText = `Document Analysis (${file.name}):
Suggested Specialty: ${result.suggested_specialty}
Summary: ${result.summary}
Urgency Note: ${result.urgency_note}`;

      const docMsg: AIChatMessage = {
        id: 'ai-doc-' + Date.now(),
        sender: 'assistant',
        text: summaryText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, docMsg]);
      if (result.suggested_specialty) {
        setQuickReplies([
          `Find ${result.suggested_specialty} doctors today`,
          `Book earliest ${result.suggested_specialty} slot`,
        ]);
      }
    } catch {
      toast.error('Document upload and clinical extraction failed.');
    } finally {
      setIsTyping(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink flex items-center gap-2">
            <Bot className="w-7 h-7 text-primary" />
            <span>AI Multi-Agent Health Assistant</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Clinical triage, specialty discovery, slot coordination, and transparent pricing in English, Sinhala & Tamil.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {/* Gemini Multi-Model Selector */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-teal-200 text-xs font-bold bg-teal-50/60 text-teal-900 shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <select
              value={geminiModel}
              onChange={(e) => {
                setGeminiModel(e.target.value);
                toast.success(`Switched AI Model to ${e.target.options[e.target.selectedIndex].text}`);
              }}
              className="bg-transparent border-none text-xs font-semibold text-teal-950 focus:outline-none cursor-pointer pr-1"
            >
              <option value="gemini-3.8-flash">Gemini 3.8 Flash (Latest)</option>
              <option value="gemini-3.6-flash">Gemini 3.6 Flash</option>
              <option value="gemini-3.5-flash">Gemini 3.5 Flash</option>
              <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash Lite</option>
              <option value="gemini-flash-lite-latest">Gemini Flash Lite</option>
            </select>
          </div>

          {/* Language Selector */}
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white"
          >
            <option value="en">English (EN)</option>
            <option value="si">සිංහල (Sinhala)</option>
            <option value="ta">தமிழ் (Tamil)</option>
          </select>

          <button
            onClick={() => {
              setMessages([
                {
                  id: 'init-' + Date.now(),
                  sender: 'assistant',
                  text: 'Ayubowan! Session reset. How can our CareSync clinical agents assist you today?',
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
              ]);
              setProgress(0);
              setConversationId('conv-' + Date.now());
            }}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-primary transition-colors"
            title="Reset Session"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      {progress > 0 && (
        <div className="p-3 bg-white rounded-2xl border border-teal-100 shadow-xs space-y-1.5 animate-in fade-in">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700">
            <span>Booking Coordination Progress</span>
            <span className="text-primary">{progress}%</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-500 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Chat Area & Trace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Chat Box */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-teal-100 shadow-sm flex flex-col h-[620px] overflow-hidden">
          {/* Messages */}
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-2xl ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
              >
                <div
                  className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 text-sm font-bold shadow-xs ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-tr from-[#00A896] to-[#002B4C] text-white'
                      : 'bg-primary-tint text-primary-deep border border-teal-100'
                  }`}
                >
                  {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-primary" />}
                </div>

                <div className="space-y-3 flex-1 min-w-0">
                  <div
                    className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-primary text-white font-medium rounded-tr-none'
                        : 'bg-slate-50 border border-slate-100 text-ink rounded-tl-none'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                    <span
                      className={`block text-[10px] mt-1.5 ${
                        msg.sender === 'user' ? 'text-teal-200' : 'text-muted'
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                  </div>

                  {/* Render Cards if present */}
                  {msg.cards && msg.cards.length > 0 && (
                    <div className="space-y-2">
                      {msg.cards.map((card, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl bg-primary-tint/40 border border-teal-100 text-xs space-y-2"
                        >
                          {card.type === 'doctor' && (
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-bold text-ink">{card.data.name}</h4>
                                <p className="text-[11px] text-muted">{card.data.specialty} • LKR {card.data.fee}</p>
                              </div>
                              <button
                                onClick={() => handleSendMessage(`Book ${card.data.name}`)}
                                className="px-3 py-1 rounded-lg bg-primary text-white font-bold text-[11px] hover:bg-primary-hover shadow-xs"
                              >
                                Select
                              </button>
                            </div>
                          )}
                          {card.type === 'slot' && (
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-slate-700">
                                {card.data.date} at {card.data.start} - {card.data.end}
                              </span>
                              <button
                                onClick={() => handleSendMessage(`Select slot ${card.data.slot_id || card.data.start}`)}
                                className="px-3 py-1 rounded-lg bg-primary text-white font-bold text-[11px] hover:bg-primary-hover shadow-xs"
                              >
                                Confirm Time
                              </button>
                            </div>
                          )}
                          {card.type === 'summary' && (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className="font-bold text-ink text-xs">{card.data.title || 'Consultation Token'}</h4>
                                  <p className="text-[11px] text-muted">{card.data.doctor} • {card.data.specialty}</p>
                                </div>
                                <span className="px-2 py-0.5 rounded-lg bg-primary text-white font-extrabold text-xs">
                                  Token #{card.data.token_no}
                                </span>
                              </div>
                              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-teal-100 text-[11px]">
                                <div>
                                  <span className="text-muted block text-[10px]">Live Position</span>
                                  <span className="font-bold text-slate-800">{card.data.position} in line</span>
                                </div>
                                <div>
                                  <span className="text-muted block text-[10px]">Estimated Wait</span>
                                  <span className="font-bold text-emerald-600">{card.data.est_wait}</span>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Render Pending Action Approval Card */}
                  {msg.pending_action && (
                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-3 animate-in fade-in">
                      <div className="flex items-start gap-2">
                        <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-xs font-bold text-amber-900">Action Confirmation Required</h4>
                          <p className="text-xs text-amber-800 mt-0.5">{msg.pending_action.summary}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => handleConfirmAction(msg.pending_action!.action_id, true)}
                          className="px-4 py-1.5 rounded-xl bg-primary text-white font-bold text-xs hover:bg-primary-hover shadow-sm"
                        >
                          Confirm & Book
                        </button>
                        <button
                          onClick={() => handleConfirmAction(msg.pending_action!.action_id, false)}
                          className="px-4 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-muted pl-12">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span>Multi-agents orchestrating response...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Replies */}
          {quickReplies.length > 0 && (
            <div className="p-2.5 bg-slate-50 border-t border-slate-100 flex items-center gap-2 overflow-x-auto">
              <span className="text-[10px] font-bold text-muted uppercase shrink-0">Suggestions:</span>
              {quickReplies.map((qr, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(qr)}
                  className="px-3 py-1 rounded-full bg-white border border-slate-200 hover:border-primary hover:text-primary text-xs font-medium text-slate-700 shrink-0 transition-colors"
                >
                  {qr}
                </button>
              ))}
            </div>
          )}

          {/* Input Bar */}
          <div className="p-3 sm:p-4 border-t border-slate-100 flex items-center gap-2 bg-white">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
              accept=".pdf,.png,.jpg,.jpeg"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2.5 rounded-xl text-slate-400 hover:text-primary hover:bg-primary-tint/50 transition-colors"
              title="Upload Medical Referral or Lab Report"
            >
              <Paperclip className="w-5 h-5" />
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type symptoms, request a doctor, or ask about queue delays..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />

            <button
              onClick={() => handleSendMessage()}
              disabled={!input.trim() || isTyping}
              className="p-2.5 rounded-xl bg-primary text-white hover:bg-primary-hover transition-colors shadow-sm disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Multi-Agent Telemetry Panel */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-teal-100 shadow-sm p-5 flex flex-col h-[620px]">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <h3 className="text-xs font-extrabold text-ink uppercase tracking-wider">
                Multi-Agent Execution Trace
              </h3>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>

          <div className="mt-3 flex-1 overflow-y-auto space-y-2.5 pr-1">
            {traceLogs.length === 0 ? (
              <div className="text-center py-16 text-muted text-xs space-y-2">
                <Bot className="w-8 h-8 mx-auto text-slate-300" />
                <p>Telemetry will display when clinical agents execute tools.</p>
              </div>
            ) : (
              traceLogs.map((trace, i) => (
                <div
                  key={i}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] space-y-1 animate-in fade-in"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-primary-deep">{trace.agent}</span>
                    <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-semibold">
                      {trace.ms}ms
                    </span>
                  </div>
                  <p className="text-slate-600 truncate font-mono text-[10px]">tool: {trace.tool || 'inference'}</p>
                </div>
              ))
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 text-[10px] text-muted leading-relaxed">
            Clinical Safety Protocol: No diagnostic prescribing. Emergency symptoms routed immediately to 1990 Suwa Seriya.
          </div>
        </div>
      </div>

      {/* Booking Confirmed Success Modal */}
      <BookingConfirmedModal
        isOpen={!!confirmedAppt}
        onClose={() => setConfirmedAppt(null)}
        appointment={confirmedAppt}
        patientEmail={user?.email || 'your registered email'}
      />
    </div>
  );
};
