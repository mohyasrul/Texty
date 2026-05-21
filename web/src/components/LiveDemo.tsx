"use client"
import { useState, useRef, useEffect, ChangeEvent, KeyboardEvent } from 'react';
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
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);

  const selectedSnippet = snippets.find(s => s.id === selectedSnippetId);

  const showToast = (msg: string) => {
    alert(msg);
  };

  const handleAddSnippet = () => {
    const cleanShortcut = newShortcut.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    const cleanText = newText.trim();
    
    if (!cleanShortcut || !cleanText) {
      showToast(dict.requiredMsg || '⚠️ Shortcut name and message content are required.');
      return;
    }
    if (snippets.find(s => s.shortcut === cleanShortcut)) {
      showToast((dict.duplicateMsg || '⚠️ Shortcut already exists.').replace('{shortcut}', cleanShortcut));
      return;
    }
    
    setSnippets([...snippets, { id: Date.now(), shortcut: cleanShortcut, text: cleanText }]);
    setNewShortcut('');
    setNewText('');
    setShowAddForm(false);
    showToast((dict.successMsg || '✅ Snippet saved!').replace('{shortcut}', cleanShortcut));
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
    
    const feedbackMsg = (dict.savedFormat || ';;{shortcut} → {saved} keystrokes saved')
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
      
      const feedbackMsg = (dict.savedFormat || ';;{shortcut} → {saved} keystrokes saved')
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
    <section className="py-24 lg:py-32 bg-ink text-cream overflow-hidden">
        <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl reveal">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 mb-6">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse"></span>
                    <span className="font-mono text-xs text-accent tracking-wider font-semibold uppercase">{dict.badge}</span>
                </div>
                <h2 className="mt-4 font-display text-3xl lg:text-5xl font-bold tracking-tight leading-[1.05]" dangerouslySetInnerHTML={{ __html: dict.title }}>
                </h2>
                <p className="mt-4 text-stone-400 text-lg">{dict.desc}</p>
            </div>

            <div className="mt-12 grid lg:grid-cols-3 gap-4 reveal">
                {/* Panel 1: Shortcuts */}
                <div className="bg-stone-900/60 rounded-2xl border border-stone-700/50 flex flex-col overflow-hidden">
                    <div className="px-5 py-4 border-b border-stone-700/50 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] text-accent tracking-wider">01</span>
                            <span className="font-display font-semibold text-sm">{dict.panel1Title}</span>
                        </div>
                        <button aria-label="Add Snippet" onClick={() => setShowAddForm(!showAddForm)} className="w-6 h-6 rounded-md bg-accent/10 hover:bg-accent/20 text-accent flex items-center justify-center transition-colors">
                            <Plus className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    {showAddForm && (
                      <div className="px-4 py-4 border-b border-stone-700/50 bg-stone-800/40">
                          <input 
                              type="text" placeholder={dict.addShortcut}
                              value={newShortcut}
                              onChange={e => setNewShortcut(e.target.value)}
                              className="w-full bg-stone-800 border border-stone-600 rounded-lg px-3 py-2 text-sm text-cream placeholder-stone-500 focus:outline-none focus:border-accent/50 mb-2 font-mono"
                              maxLength={20}
                          />
                          <textarea 
                              placeholder={dict.addText}
                              value={newText}
                              onChange={e => setNewText(e.target.value)}
                              className="w-full bg-stone-800 border border-stone-600 rounded-lg px-3 py-2 text-sm text-cream placeholder-stone-500 focus:outline-none focus:border-accent/50 resize-none h-20"
                          />
                          <button onClick={handleAddSnippet} className="mt-2 w-full py-2 bg-accent text-white text-sm font-medium rounded-lg hover:bg-accent-dark transition-colors">
                              {dict.btnSave}
                          </button>
                      </div>
                    )}

                    <div className="flex-1 overflow-y-auto p-3 space-y-1.5" style={{ maxHeight: '360px', scrollbarWidth: 'thin', scrollbarColor: '#44403c transparent' }}>
                        {snippets.map(s => {
                          const isActive = s.id === selectedSnippetId;
                          const preview = s.text.split('\n')[0].substring(0, 35) + (s.text.length > 35 ? '…' : '');
                          return (
                            <div key={s.id} onClick={() => setSelectedSnippetId(s.id)} className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-200 ${isActive ? 'bg-accent/10 border border-accent/20' : 'hover:bg-stone-800 border border-transparent'}`}>
                                <code className={`font-mono text-xs ${isActive ? 'text-accent' : 'text-accent/70'} whitespace-nowrap`}>;;{s.shortcut}</code>
                                <span className="text-[11px] text-stone-500 truncate flex-1">{preview}</span>
                                <button aria-label="Delete Snippet" onClick={(e) => handleDeleteSnippet(e, s.id)} className="opacity-0 group-hover:opacity-100 text-stone-600 hover:text-red-400 transition-all duration-200 shrink-0">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                                </button>
                            </div>
                          )
                        })}
                    </div>

                    <div className="px-5 py-3 border-t border-stone-700/50 flex items-center justify-between">
                        <div className="text-[11px] text-stone-500 font-mono">{dict.keystrokes}</div>
                        <div ref={counterRef} className="font-display text-xl font-bold text-accent">{keystrokesSaved}</div>
                    </div>
                </div>

                {/* Panel 2: Pesan / Preview */}
                <div className="bg-stone-900/60 rounded-2xl border border-stone-700/50 flex flex-col overflow-hidden">
                    <div className="px-5 py-4 border-b border-stone-700/50 flex items-center gap-2">
                        <span className="font-mono text-[10px] text-accent tracking-wider">02</span>
                        <span className="font-display font-semibold text-sm">{dict.panel2Title}</span>
                    </div>
                    <div className="flex-1 p-5 flex flex-col">
                        <div className="flex-1 flex items-center justify-center">
                            {!selectedSnippet ? (
                              <div className="text-center">
                                  <div className="w-12 h-12 rounded-xl bg-stone-800 flex items-center justify-center mx-auto mb-3">
                                      <MousePointerClick className="w-5 h-5 text-stone-600" />
                                  </div>
                                  <p className="text-sm text-stone-500" dangerouslySetInnerHTML={{ __html: dict.clickPrompt }}></p>
                              </div>
                            ) : (
                              <div className="w-full">
                                  <div className="flex items-center gap-2 mb-3">
                                      <code className="font-mono text-xs text-accent bg-accent/10 px-2 py-0.5 rounded">;;{selectedSnippet.shortcut}</code>
                                      <span className="text-[11px] text-stone-500">{dict.willProduce}</span>
                                  </div>
                                  <div className="bg-stone-800/60 rounded-xl p-4 text-sm text-stone-300 leading-relaxed whitespace-pre-wrap border border-stone-700/30">
                                    {selectedSnippet.text}
                                  </div>
                                  <button onClick={insertSnippetToDemo} className="mt-3 w-full py-2 border border-accent/30 text-accent text-sm font-medium rounded-lg hover:bg-accent/10 transition-colors flex items-center justify-center gap-1.5">
                                      <ArrowRight className="w-3.5 h-3.5" />
                                      {dict.tryInPanel}
                                  </button>
                              </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Panel 3: Coba Langsung */}
                <div className="bg-stone-900/60 rounded-2xl border border-stone-700/50 flex flex-col overflow-hidden">
                    <div className="px-5 py-4 border-b border-stone-700/50 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] text-accent tracking-wider">03</span>
                            <span className="font-display font-semibold text-sm">{dict.panel3Title}</span>
                        </div>
                        <button onClick={clearDemo} className="text-[11px] text-stone-500 hover:text-stone-300 font-mono transition-colors">{dict.reset}</button>
                    </div>

                    <div className="flex-1 p-4 flex flex-col relative">
                        <textarea 
                            ref={textareaRef}
                            value={demoText}
                            onChange={handleDemoChange}
                            onKeyDown={handleDemoKeydown}
                            onBlur={() => setTimeout(() => setShowHints(false), 200)}
                            className="w-full flex-1 bg-stone-800/40 border border-stone-700/30 rounded-xl px-4 py-3 text-sm text-cream placeholder-stone-600 focus:outline-none focus:border-accent/40 resize-none leading-relaxed font-body"
                            style={{ minHeight: '220px' }}
                            placeholder={dict.placeholder}
                        />

                        {showHints && inlineHints.length > 0 && (
                          <div className="absolute left-4 right-4 bg-stone-800 rounded-xl border border-stone-600 shadow-2xl overflow-hidden z-10" style={{ bottom: '60px' }}>
                              <div className="px-3 py-2 border-b border-stone-700 flex items-center gap-2">
                                  <Search className="w-3 h-3 text-accent/60" />
                                  <span className="text-[11px] text-accent font-mono">{inlineHints.length} {dict.snippetFound}</span>
                              </div>
                              <div className="max-h-40 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: '#44403c transparent' }}>
                                  {inlineHints.map(s => {
                                    const preview = s.text.split('\n')[0].substring(0, 40) + (s.text.split('\n')[0].length > 40 ? '…' : '');
                                    return (
                                      <div key={s.id} onMouseDown={(e) => { e.preventDefault(); insertFromHints(s); }} className="px-3 py-2.5 flex items-center gap-3 cursor-pointer hover:bg-accent/10 transition-colors">
                                          <FileText className="w-3.5 h-3.5 text-accent/60 shrink-0" />
                                          <code className="font-mono text-xs text-accent">;;{s.shortcut}</code>
                                          <span className="text-[11px] text-stone-500 truncate">{preview}</span>
                                      </div>
                                    )
                                  })}
                              </div>
                          </div>
                        )}
                    </div>

                    <div className="px-4 pb-4">
                        {!showFeedback ? (
                          <div className="bg-accent/5 border border-accent/10 rounded-lg px-3 py-2 text-[11px] text-stone-400 flex items-center gap-2">
                              <Lightbulb className="w-3.5 h-3.5 text-accent/60 shrink-0" />
                              <span dangerouslySetInnerHTML={{ __html: dict.tip }}></span>
                          </div>
                        ) : (
                          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2 text-[11px] text-emerald-400 flex items-center gap-2">
                              <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>{feedbackText}</span>
                          </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="lg:hidden mt-6 flex items-center justify-center gap-3 text-stone-600">
                <span className="font-mono text-xs">01 → 02 → 03</span>
            </div>
        </div>
    </section>
  );
}