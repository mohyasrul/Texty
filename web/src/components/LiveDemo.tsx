"use client"
import { useState, useRef, ChangeEvent, KeyboardEvent } from 'react';
import { Plus, MousePointerClick, ArrowRight, Search, Lightbulb, CheckCircle, FileText } from 'lucide-react';

type Snippet = {
  id: number;
  shortcut: string;
  text: string;
};

export default function LiveDemo({ dict }: { dict: any }) {
  const initSnippets: Snippet[] = (dict.initSnippets || []).map((s: { shortcut: string; text: string }, i: number) => ({
    id: i + 1,
    shortcut: s.shortcut,
    text: s.text,
  }));

  const [snippets, setSnippets] = useState<Snippet[]>(initSnippets);
  const [selectedSnippetId, setSelectedSnippetId] = useState<number | null>(null);
  const [keystrokesSaved, setKeystrokesSaved] = useState(0);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newShortcut, setNewShortcut] = useState('');
  const [newText, setNewText] = useState('');
  
  // Textarea state
  const [demoText, setDemoText] = useState("");
  const [inlineHints, setInlineHints] = useState<Snippet[]>([]);
  const [showHints, setShowHints] = useState(false);
  
  // Feedback state
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);

  const selectedSnippet = snippets.find(s => s.id === selectedSnippetId);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  const handleAddSnippet = () => {
    const cleanShortcut = newShortcut.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    const cleanText = newText.trim();
    
    if (!cleanShortcut || !cleanText) {
      showToast(dict.requiredMsg || 'Nama shortcut dan isi pesan wajib diisi.', 'error');
      return;
    }
    if (snippets.find(s => s.shortcut === cleanShortcut)) {
      showToast((dict.duplicateMsg || 'Shortcut sudah ada.').replace('{shortcut}', cleanShortcut), 'error');
      return;
    }
    
    setSnippets([...snippets, { id: Date.now(), shortcut: cleanShortcut, text: cleanText }]);
    setNewShortcut('');
    setNewText('');
    setShowAddForm(false);
    showToast((dict.successMsg || 'Pintasan berhasil disimpan.').replace('{shortcut}', cleanShortcut), 'success');
  };

  const handleDeleteSnippet = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setSnippets(snippets.filter(s => s.id !== id));
    if (selectedSnippetId === id) {
      setSelectedSnippetId(null);
    }
  };

  const insertSnippetToDemo = () => {
    if (!selectedSnippet) return;
    const textarea = textareaRef.current;
    if (!textarea) return;
    
    const cursorPos = textarea.selectionStart;
    const before = demoText.substring(0, cursorPos);
    const after = demoText.substring(cursorPos);
    const newTextContent = before + ';;' + selectedSnippet.shortcut + ' ' + after;
    
    setDemoText(newTextContent);
    
    setTimeout(() => {
      const newPos = cursorPos + selectedSnippet.shortcut.length + 3;
      textarea.setSelectionRange(newPos, newPos);
      textarea.focus();
      triggerExpansion(textarea, newTextContent, newPos);
    }, 10);
  };

  const triggerExpansion = (textarea: HTMLTextAreaElement, currentText: string, cursorPos: number) => {
    const textBefore = currentText.substring(0, cursorPos);
    const snippetMatch = textBefore.match(/;;(\w+)\s$/);
    
    if (snippetMatch) {
      const shortcut = snippetMatch[1];
      const snippet = snippets.find(s => s.shortcut.toLowerCase() === shortcut.toLowerCase());
      if (snippet) {
        expandSnippetInTextarea(textarea, snippet, snippetMatch.index as number, currentText);
      }
    }
  };

  const expandSnippetInTextarea = (textarea: HTMLTextAreaElement, snippet: Snippet, startIndex: number, currentText: string) => {
    const shortcutFull = ';;' + snippet.shortcut + ' ';
    const endPos = startIndex + shortcutFull.length;
    
    const expandedValue = currentText.substring(0, startIndex) + snippet.text + currentText.substring(endPos);
    setDemoText(expandedValue);
    
    const saved = snippet.shortcut.length + 3;
    setKeystrokesSaved(prev => prev + saved);
    
    if (counterRef.current) {
      counterRef.current.classList.remove('count-bump');
      void counterRef.current.offsetWidth;
      counterRef.current.classList.add('count-bump');
    }
    
    textarea.classList.add('expand-pulse');
    setTimeout(() => textarea.classList.remove('expand-pulse'), 600);
    
    const feedbackMsg = (dict.savedFormat || ';;{shortcut} -> {saved} keystrokes saved')
      .replace('{shortcut}', snippet.shortcut)
      .replace('{saved}', String(saved));
    setFeedbackText(feedbackMsg);
    setShowFeedback(true);
    setTimeout(() => setShowFeedback(false), 2500);
    setShowHints(false);
    
    setTimeout(() => {
      const newPos = startIndex + snippet.text.length;
      textarea.setSelectionRange(newPos, newPos);
    }, 10);
  };

  const handleDemoChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setDemoText(val);
    
    const cursorPos = e.target.selectionStart;
    const textBefore = val.substring(0, cursorPos);
    
    const lastNewline = textBefore.lastIndexOf('\n');
    const currentLine = textBefore.substring(lastNewline + 1);
    const match = currentLine.match(/;;(\w*)$/);
    
    if (match) {
      const query = match[1].toLowerCase();
      const matching = snippets.filter(s => s.shortcut.toLowerCase().startsWith(query));
      if (matching.length > 0 && query.length < 20) {
        setInlineHints(matching);
        setShowHints(true);
      } else {
        setShowHints(false);
      }
    } else {
      setShowHints(false);
    }
    
    if (val.endsWith(' ') && val.length > demoText.length) {
       triggerExpansion(e.target, val, cursorPos);
    }
  };

  const handleDemoKeydown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (showHints && e.key === 'Escape') {
      setShowHints(false);
      e.preventDefault();
    }
  };

  const insertFromHints = (snippet: Snippet) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    
    const cursorPos = textarea.selectionStart;
    const textBefore = demoText.substring(0, cursorPos);
    const match = textBefore.match(/;;\w*$/);
    
    if (match) {
      const startPos = match.index as number;
      const after = demoText.substring(cursorPos);
      const newTextContent = demoText.substring(0, startPos) + snippet.text + after;
      setDemoText(newTextContent);
      
      const saved = snippet.shortcut.length + 3;
      setKeystrokesSaved(prev => prev + saved);
      
      if (counterRef.current) {
        counterRef.current.classList.remove('count-bump');
        void counterRef.current.offsetWidth;
        counterRef.current.classList.add('count-bump');
      }
      
      textarea.classList.add('expand-pulse');
      setTimeout(() => textarea.classList.remove('expand-pulse'), 600);
      
      const feedbackMsg = (dict.savedFormat || ';;{shortcut} -> {saved} keystrokes saved')
        .replace('{shortcut}', snippet.shortcut)
        .replace('{saved}', String(saved));
      setFeedbackText(feedbackMsg);
      setShowFeedback(true);
      setTimeout(() => setShowFeedback(false), 2500);
      setShowHints(false);
      
      setTimeout(() => {
        const newPos = startPos + snippet.text.length;
        textarea.setSelectionRange(newPos, newPos);
        textarea.focus();
      }, 10);
    }
  };

  const clearDemo = () => {
    setDemoText('');
    setShowHints(false);
    textareaRef.current?.focus();
  };

  return (
    <section className="py-20 lg:py-28 relative overflow-hidden">
      {toast && (
        <div className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl shadow-lg border text-xs font-medium flex items-center gap-2 ${
          toast.type === 'error' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-ink text-cream border-ink'
        }`}>
          <span>{toast.message}</span>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl reveal">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sand/40 border border-sand text-ink/80 font-mono text-xs font-medium tracking-wide mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
            {dict.badge}
          </div>
          <h2 className="font-display text-3xl lg:text-4xl font-bold tracking-tight leading-tight text-ink" dangerouslySetInnerHTML={{ __html: dict.title }}>
          </h2>
          <p className="mt-3 text-base sm:text-lg text-muted">{dict.desc}</p>
        </div>

        <div className="mt-12 grid lg:grid-cols-3 gap-5 reveal">
          {/* Panel 1: Shortcuts */}
          <div className="bg-white rounded-2xl border border-sand shadow-sm flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 border-b border-sand bg-stone-50/60 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-accent">01</span>
                <span className="font-display font-semibold text-sm text-ink">{dict.panel1Title}</span>
              </div>
              <button aria-label="Add Snippet" onClick={() => setShowAddForm(!showAddForm)} className="w-6 h-6 rounded-md bg-accent/10 hover:bg-accent/20 text-accent flex items-center justify-center transition-colors cursor-pointer">
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {showAddForm && (
              <div className="px-4 py-4 border-b border-sand bg-stone-50/70">
                <input 
                  type="text" placeholder={dict.addShortcut}
                  value={newShortcut}
                  onChange={e => setNewShortcut(e.target.value)}
                  className="w-full bg-white border border-sand rounded-lg px-3 py-2 text-xs text-ink placeholder-stone-400 focus:outline-none focus:border-accent mb-2 font-mono"
                  maxLength={20}
                />
                <textarea 
                  placeholder={dict.addText}
                  value={newText}
                  onChange={e => setNewText(e.target.value)}
                  className="w-full bg-white border border-sand rounded-lg px-3 py-2 text-xs text-ink placeholder-stone-400 focus:outline-none focus:border-accent resize-none h-20"
                />
                <button onClick={handleAddSnippet} className="mt-2 w-full py-2 bg-ink text-cream text-xs font-semibold rounded-lg hover:bg-ink/90 transition-colors cursor-pointer">
                  {dict.btnSave}
                </button>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-3 space-y-1.5" style={{ maxHeight: '340px', scrollbarWidth: 'thin', scrollbarColor: '#d6cec4 transparent' }}>
              {snippets.map(s => {
                const isActive = s.id === selectedSnippetId;
                const preview = s.text.split('\n')[0].substring(0, 35) + (s.text.length > 35 ? '...' : '');
                return (
                  <div key={s.id} onClick={() => setSelectedSnippetId(s.id)} className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150 ${isActive ? 'bg-accent/10 border border-accent/25 text-accent font-medium' : 'hover:bg-stone-50 border border-transparent text-ink'}`}>
                    <code className={`font-mono text-xs ${isActive ? 'text-accent font-semibold' : 'text-accent/90'} whitespace-nowrap`}>;;{s.shortcut}</code>
                    <span className="text-xs text-muted truncate flex-1">{preview}</span>
                    <button aria-label="Delete Snippet" onClick={(e) => handleDeleteSnippet(e, s.id)} className="opacity-0 group-hover:opacity-100 text-stone-400 hover:text-red-500 transition-all duration-150 shrink-0 cursor-pointer">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                  </div>
                )
              })}
            </div>

            <div className="px-5 py-3.5 border-t border-sand bg-stone-50/40 flex items-center justify-between">
              <div className="text-xs text-muted font-mono">{dict.keystrokes}</div>
              <div ref={counterRef} className="font-display text-xl font-bold text-accent">{keystrokesSaved}</div>
            </div>
          </div>

          {/* Panel 2: Pesan / Preview */}
          <div className="bg-white rounded-2xl border border-sand shadow-sm flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 border-b border-sand bg-stone-50/60 flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-accent">02</span>
              <span className="font-display font-semibold text-sm text-ink">{dict.panel2Title}</span>
            </div>
            <div className="flex-1 p-5 flex flex-col">
              <div className="flex-1 flex items-center justify-center">
                {!selectedSnippet ? (
                  <div className="text-center py-6">
                    <div className="w-11 h-11 rounded-xl bg-stone-100 flex items-center justify-center mx-auto mb-3 text-stone-500">
                      <MousePointerClick className="w-5 h-5 text-muted" />
                    </div>
                    <p className="text-xs sm:text-sm text-muted max-w-[220px] mx-auto" dangerouslySetInnerHTML={{ __html: dict.clickPrompt }}></p>
                  </div>
                ) : (
                  <div className="w-full">
                    <div className="flex items-center gap-2 mb-3">
                      <code className="font-mono text-xs text-accent bg-accent/10 border border-accent/20 px-2 py-0.5 rounded font-semibold">;;{selectedSnippet.shortcut}</code>
                      <span className="text-xs text-muted">{dict.willProduce}</span>
                    </div>
                    <div className="bg-stone-50 rounded-xl p-4 text-xs sm:text-sm text-ink/80 leading-relaxed whitespace-pre-wrap border border-sand/70 font-mono">
                      {selectedSnippet.text}
                    </div>
                    <button onClick={insertSnippetToDemo} className="mt-4 w-full py-2.5 px-4 bg-ink text-cream text-xs font-semibold rounded-xl hover:bg-ink/90 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm">
                      <ArrowRight className="w-3.5 h-3.5" />
                      {dict.tryInPanel}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Panel 3: Coba Langsung */}
          <div className="bg-white rounded-2xl border border-sand shadow-sm flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 border-b border-sand bg-stone-50/60 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-accent">03</span>
                <span className="font-display font-semibold text-sm text-ink">{dict.panel3Title}</span>
              </div>
              <button onClick={clearDemo} className="text-xs text-muted hover:text-ink font-mono transition-colors cursor-pointer">{dict.reset}</button>
            </div>

            <div className="flex-1 p-4 flex flex-col relative">
              <textarea 
                ref={textareaRef}
                value={demoText}
                onChange={handleDemoChange}
                onKeyDown={handleDemoKeydown}
                onBlur={() => setTimeout(() => setShowHints(false), 200)}
                className="w-full flex-1 bg-stone-50/60 border border-sand/80 rounded-xl px-4 py-3 text-xs sm:text-sm text-ink placeholder-muted/60 focus:outline-none focus:bg-white focus:border-accent/70 resize-none leading-relaxed font-body"
                style={{ minHeight: '220px' }}
                placeholder={dict.placeholder}
              />

              {showHints && inlineHints.length > 0 && (
                <div className="absolute left-4 right-4 bg-white rounded-xl border border-sand shadow-xl overflow-hidden z-20" style={{ bottom: '60px' }}>
                  <div className="px-3 py-2 border-b border-sand bg-stone-50 flex items-center gap-2">
                    <Search className="w-3 h-3 text-accent" />
                    <span className="text-xs text-accent font-mono font-medium">{inlineHints.length} {dict.snippetFound}</span>
                  </div>
                  <div className="max-h-40 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: '#d6cec4 transparent' }}>
                    {inlineHints.map(s => {
                      const preview = s.text.split('\n')[0].substring(0, 40) + (s.text.split('\n')[0].length > 40 ? '...' : '');
                      return (
                        <div key={s.id} onMouseDown={(e) => { e.preventDefault(); insertFromHints(s); }} className="px-3 py-2.5 flex items-center gap-3 cursor-pointer hover:bg-accent/5 transition-colors border-b border-sand/40 last:border-0">
                          <FileText className="w-3.5 h-3.5 text-accent shrink-0" />
                          <code className="font-mono text-xs text-accent font-semibold">;;{s.shortcut}</code>
                          <span className="text-xs text-muted truncate">{preview}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="px-4 pb-4">
              {!showFeedback ? (
                <div className="bg-sand/30 border border-sand/60 rounded-xl px-3.5 py-2 text-xs text-muted flex items-center gap-2">
                  <Lightbulb className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span dangerouslySetInnerHTML={{ __html: dict.tip }}></span>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2 text-xs text-emerald-700 font-medium flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                  <span>{feedbackText}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}