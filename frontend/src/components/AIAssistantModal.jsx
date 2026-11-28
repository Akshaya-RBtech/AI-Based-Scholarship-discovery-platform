import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { callGemini, getStoredApiKey, saveStoredApiKey } from '../services/geminiService';
import { Sparkles, Bot, Key, Send, Copy, Check, X, FileText, Lightbulb, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AIAssistantModal({ sch, onClose }) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('sop'); // 'sop' | 'match' | 'chat' | 'key'
  const [loading, setLoading] = useState(false);
  const [resultText, setResultText] = useState('');
  const [copied, setCopied] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(getStoredApiKey());
  
  // Chat state
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', text: `Hello ${user?.name || 'Student'}! I am your ScholarSense Gemini AI Advisor. How can I help you with your scholarship application today?` }
  ]);

  const handleGenerateSOP = async () => {
    setLoading(true);
    const profile = user?.profile || {};
    const prompt = `Write a compelling 3-paragraph Statement of Purpose (SOP) / Scholarship Application Essay for a student named "${user?.name || 'Applicant'}".
Student Profile:
- Education Level: ${user?.educationLevel || 'College'}
- Course/Stream: ${profile.course || 'Higher Education'}
- Percentage/Marks: ${profile.percentage || profile.cgpa || 'Good Academic Standing'}
- Annual Family Income: ₹${profile.annualIncome || 'Low-Income Family'}
- Category: ${profile.category || 'General'}

Scholarship Applied For:
- Name: ${sch?.name || 'Higher Education Scholarship'}
- Offered by: ${sch?.provider || 'Scholarship Foundation'}
- Reward Amount: ₹${sch?.amount ? sch.amount.toLocaleString() : 'Financial Grant'}/yr

Instructions:
Highlight academic enthusiasm, genuine financial need, and how receiving this scholarship will empower their future career goals. Make it professional, persuasive, and inspiring.`;

    try {
      const res = await callGemini(prompt);
      setResultText(res);
      setActiveTab('sop');
    } catch (err) {
      toast.error('Failed to generate SOP. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateMatchAnalysis = async () => {
    setLoading(true);
    const profile = user?.profile || {};
    const prompt = `Act as an expert scholarship selection committee advisor. Analyze why student "${user?.name || 'Applicant'}" matches the scholarship "${sch?.name}".
Student Details: Course: ${profile.course || 'N/A'}, Marks: ${profile.percentage || profile.cgpa || 'N/A'}, Income: ₹${profile.annualIncome || '0'}, Category: ${profile.category || 'General'}.
Scholarship Details: Min Marks: ${sch?.minMarks || 0}%, Max Income: ₹${sch?.maxIncome || 0}, Target Group: ${sch?.category?.join(', ') || 'All'}.

Provide 3 concise bullet points explaining:
1. Why their profile is competitive for this scholarship.
2. The key strength of their application.
3. Strategic advice to ensure selection during committee review.`;

    try {
      const res = await callGemini(prompt);
      setResultText(res);
      setActiveTab('match');
    } catch (err) {
      toast.error('Failed to generate analysis.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    const prompt = `You are ScholarSense AI, an intelligent scholarship guidance bot.
Current Scholarship Context: ${sch?.name || 'Scholarship Portal'} (Provider: ${sch?.provider || 'Government/Private'}).
User Question: ${userMsg}
Give a helpful, encouraging, and accurate 2-3 sentence advice.`;

    try {
      const reply = await callGemini(prompt);
      setChatMessages(prev => [...prev, { role: 'assistant', text: reply }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'assistant', text: "I'm having trouble connecting right now. Please check your API key or network." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(resultText);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveKey = () => {
    saveStoredApiKey(apiKeyInput);
    toast.success(apiKeyInput ? 'Gemini API Key saved!' : 'Cleared API key (using fallback engine).');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: 680 }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header" style={{ background: 'linear-gradient(135deg, rgba(108,60,225,0.2), rgba(236,72,153,0.15))', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg, #6C3CE1, #ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
              <Sparkles size={20} />
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800 }}>Gemini AI Assistant</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Powered by Google Gemini LLM</div>
            </div>
          </div>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <X size={16} />
          </button>
        </div>

        {/* Tab Buttons */}
        <div style={{ display: 'flex', gap: 8, padding: '12px 20px', borderBottom: '1px solid var(--border)', background: 'rgba(0,0,0,0.15)', flexWrap: 'wrap' }}>
          <button
            onClick={() => { setActiveTab('sop'); if (!resultText) handleGenerateSOP(); }}
            className={`btn btn-sm ${activeTab === 'sop' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <FileText size={14} /> AI SOP Writer
          </button>
          <button
            onClick={() => { setActiveTab('match'); handleGenerateMatchAnalysis(); }}
            className={`btn btn-sm ${activeTab === 'match' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <Lightbulb size={14} /> AI Match Explainer
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`btn btn-sm ${activeTab === 'chat' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <Bot size={14} /> AI Advisor Q&A
          </button>
          <button
            onClick={() => setActiveTab('key')}
            className={`btn btn-sm ${activeTab === 'key' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ marginLeft: 'auto' }}
          >
            <Key size={14} /> API Key
          </button>
        </div>

        {/* Body Content */}
        <div className="modal-body" style={{ minHeight: 300, display: 'flex', flexDirection: 'column' }}>
          {/* SOP or Match Analysis Tab */}
          {(activeTab === 'sop' || activeTab === 'match') && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--purple-light)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  {activeTab === 'sop' ? <FileText size={16} /> : <Lightbulb size={16} />}
                  {activeTab === 'sop' ? 'Generated Application SOP / Essay' : 'AI Strategic Selection Advice'}
                </div>
                {resultText && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={activeTab === 'sop' ? handleGenerateSOP : handleGenerateMatchAnalysis} className="btn btn-secondary btn-sm" disabled={loading}>
                      <RefreshCw size={13} className={loading ? 'spinner' : ''} /> Regenerate
                    </button>
                    <button onClick={handleCopy} className="btn btn-secondary btn-sm">
                      {copied ? <Check size={13} color="var(--green)" /> : <Copy size={13} />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                )}
              </div>

              {loading ? (
                <div style={{ padding: 40, textAlign: 'center' }}>
                  <div className="spinner" style={{ margin: '0 auto 16px', width: 36, height: 36 }} />
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                    {activeTab === 'sop' ? 'Gemini is drafting your personalized Statement of Purpose...' : 'Analyzing profile metrics with Gemini LLM...'}
                  </p>
                </div>
              ) : resultText ? (
                <div style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid var(--border)', borderRadius: 12, padding: 16, fontSize: 13, lineHeight: 1.7, color: 'var(--text-primary)', whiteSpace: 'pre-line', maxHeight: 320, overflowY: 'auto' }}>
                  {resultText}
                </div>
              ) : (
                <div style={{ padding: 30, textAlign: 'center' }}>
                  <button className="btn btn-primary" onClick={activeTab === 'sop' ? handleGenerateSOP : handleGenerateMatchAnalysis}>
                    <Sparkles size={16} /> Click to Generate with Gemini AI
                  </button>
                </div>
              )}
            </div>
          )}

          {/* AI Chat Tab */}
          {activeTab === 'chat' && (
            <div style={{ display: 'flex', flexDirection: 'column', height: 320 }}>
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, paddingRight: 4, marginBottom: 12 }}>
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    style={{
                      alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                      maxWidth: '82%',
                      background: msg.role === 'user' ? 'linear-gradient(135deg, #6C3CE1, #4a24a3)' : 'rgba(255,255,255,0.06)',
                      border: '1px solid var(--border)',
                      borderRadius: 12,
                      padding: '10px 14px',
                      fontSize: 13,
                      lineHeight: 1.5,
                      color: 'var(--text-primary)'
                    }}
                  >
                    {msg.text}
                  </div>
                ))}
                {loading && (
                  <div style={{ alignSelf: 'flex-start', background: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: '8px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>
                    Gemini AI is thinking...
                  </div>
                )}
              </div>
              <form onSubmit={handleSendChat} style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  placeholder="Ask Gemini AI about documents, eligibility, deadlines..."
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  className="input-field"
                  style={{ flex: 1 }}
                />
                <button type="submit" className="btn btn-primary" disabled={loading || !chatInput.trim()}>
                  <Send size={15} />
                </button>
              </form>
            </div>
          )}

          {/* API Key Settings Tab */}
          {activeTab === 'key' && (
            <div style={{ padding: 10 }}>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Key size={16} color="var(--purple-light)" /> Configure Gemini LLM API Key
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16, lineHeight: 1.5 }}>
                ScholarSense features built-in fallback AI generation. To connect your live Google Gemini 2.5 Flash model directly, paste your Gemini API key below:
              </p>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <input
                  type="password"
                  placeholder="AIzaSy..."
                  value={apiKeyInput}
                  onChange={e => setApiKeyInput(e.target.value)}
                  className="input-field"
                  style={{ flex: 1 }}
                />
                <button onClick={handleSaveKey} className="btn btn-primary">Save Key</button>
              </div>
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Don't have a key? You can generate a free Gemini API key at <strong>aistudio.google.com</strong>.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button className="btn btn-secondary btn-sm" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
