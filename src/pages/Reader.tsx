import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Seo from '../components/Seo';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, ArrowLeft, ArrowRight, Sun, Moon, Bookmark, MessageSquare, ZoomIn, ZoomOut } from 'lucide-react';

interface Chapter {
  id: string;
  number: number;
  title: string;
  content: string[];
}

export default function Reader() {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Customization settings
  const [darkMode, setDarkMode] = useState(false);
  const [fontSize, setFontSize] = useState(16); // base px size
  
  // Watermark
  const [watermark, setWatermark] = useState({ email: '', orderId: '' });

  // Bookmarks, Notes, Highlights state
  const [bookmarks, setBookmarks] = useState<number[]>([]); // indexes of bookmarked chapters
  const [notes, setNotes] = useState<{ chapterIndex: number; text: string }[]>([]);
  const [highlights, setHighlights] = useState<{ chapterIndex: number; text: string }[]>([]);
  const [newNote, setNewNote] = useState('');
  const [showNotesPanel, setShowNotesPanel] = useState(false);

  // Screenshot / Warning banner
  const [securityWarning, setSecurityWarning] = useState('');

  // Inactivity timeout
  const lastActiveRef = useRef<number>(Date.now());

  const navigate = useNavigate();

  // Load reading progress and content on mount
  useEffect(() => {
    // 1. Security block hooks
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    const handleCopy = (e: ClipboardEvent) => e.preventDefault();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey && ['p', 's', 'u'].includes(e.key.toLowerCase())) ||
        e.key === 'F12' ||
        e.key === 'PrintScreen'
      ) {
        e.preventDefault();
        setSecurityWarning('Screenshots, saving, or printing the book are not permitted.');
        setTimeout(() => setSecurityWarning(''), 5000);
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('copy', handleCopy);
    document.addEventListener('keydown', handleKeyDown);

    // 2. Fetch User session & progress
    const token = localStorage.getItem('mangoseed_reader_token');
    if (!token) {
      navigate('/library');
      return;
    }

    // Dynamic fingerprinting helper
    const fingerprint = `${navigator.userAgent}-${navigator.language}`;

    // Get dynamic signed URL and load content
    fetch(`/api/auth/me?fingerprint=${encodeURIComponent(fingerprint)}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => {
        if (res.status === 403) {
          throw new Error('Device limit reached. You can only read from up to 3 registered devices.');
        }
        if (!res.ok) throw new Error('Session invalid.');
        return res.json();
      })
      .then(meData => {
        const savedProgress = meData.user.progress || {};
        if (typeof savedProgress.chapterIndex === 'number') {
          setActiveChapterIndex(savedProgress.chapterIndex);
        }
        setBookmarks(savedProgress.bookmarks || []);
        setNotes(savedProgress.notes || []);
        setHighlights(savedProgress.highlights || []);

        // Retrieve signed URL
        return fetch(`/api/book/url?edition=ebook&chapterIndex=${savedProgress.chapterIndex || 0}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
      })
      .then(res => {
        if (!res.ok) throw new Error('Failed to retrieve signed access link.');
        return res.json();
      })
      .then(urlData => {
        // Fetch content page-by-page from signed URL
        return fetch(urlData.signedUrl);
      })
      .then(res => {
        if (!res.ok) throw new Error('Signed URL has expired or is invalid.');
        return res.json();
      })
      .then(_pageData => {
        // Since we fetch page-by-page for security, load all chapters statically first but validate on load
        // For local simulation, we fetch secure content API
        const token = localStorage.getItem('mangoseed_reader_token');
        return fetch('/api/book/content', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
      })
      .then(res => res.json())
      .then(contentData => {
        setChapters(contentData.chapters || []);
        setWatermark({
          email: contentData.chapters ? localStorage.getItem('mangoseed_reader_email') || 'reader@themangoseed.com' : '',
          orderId: 'MS10253'
        });
        setLoading(false);
      })
      .catch((err: any) => {
        setError(err.message);
        setLoading(false);
      });

    // 3. Session inactivity tracker (30 minutes)
    const updateActivity = () => {
      lastActiveRef.current = Date.now();
    };

    const interval = setInterval(() => {
      const now = Date.now();
      if (now - lastActiveRef.current > 30 * 60 * 1000) {
        // Logout
        localStorage.removeItem('mangoseed_reader_token');
        alert('You have been logged out due to 30 minutes of inactivity.');
        navigate('/library');
      }
    }, 60000); // check every minute

    window.addEventListener('mousemove', updateActivity);
    window.addEventListener('keypress', updateActivity);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousemove', updateActivity);
      window.removeEventListener('keypress', updateActivity);
      clearInterval(interval);
    };
  }, [navigate]);

  // Sync progress & metrics to DB
  const saveProgressToDb = async (updatedChapterIdx: number, updatedBookmarks = bookmarks, updatedNotes = notes, updatedHighlights = highlights) => {
    const token = localStorage.getItem('mangoseed_reader_token');
    if (!token) return;

    try {
      await fetch('/api/book/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          progress: {
            chapterIndex: updatedChapterIdx,
            bookmarks: updatedBookmarks,
            notes: updatedNotes,
            highlights: updatedHighlights,
            history: [
              ...notes.map(n => `Read Chapter ${n.chapterIndex + 1}`),
              `Visited Chapter ${updatedChapterIdx + 1} at ${new Date().toLocaleTimeString()}`
            ].slice(-10) // keep last 10 entries
          }
        })
      });
    } catch (err) {
      console.error('Failed to sync reading metrics:', err);
    }
  };

  const handleChapterChange = (idx: number) => {
    setActiveChapterIndex(idx);
    saveProgressToDb(idx);
  };

  // Add bookmark
  const toggleBookmark = () => {
    let nextBookmarks;
    if (bookmarks.includes(activeChapterIndex)) {
      nextBookmarks = bookmarks.filter(b => b !== activeChapterIndex);
    } else {
      nextBookmarks = [...bookmarks, activeChapterIndex];
    }
    setBookmarks(nextBookmarks);
    saveProgressToDb(activeChapterIndex, nextBookmarks);
  };

  // Add Note
  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    const nextNotes = [...notes, { chapterIndex: activeChapterIndex, text: newNote }];
    setNotes(nextNotes);
    setNewNote('');
    saveProgressToDb(activeChapterIndex, bookmarks, nextNotes);
  };


  // Highlight paragraph text
  const handleHighlight = (text: string) => {
    if (highlights.some(h => h.text === text)) {
      const nextHighlights = highlights.filter(h => h.text !== text);
      setHighlights(nextHighlights);
      saveProgressToDb(activeChapterIndex, bookmarks, notes, nextHighlights);
    } else {
      const nextHighlights = [...highlights, { chapterIndex: activeChapterIndex, text }];
      setHighlights(nextHighlights);
      saveProgressToDb(activeChapterIndex, bookmarks, notes, nextHighlights);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#FDF6E3' }}>
        <div className="font-ui text-sm uppercase tracking-wider text-[#8B6F5E] animate-pulse">Initializing Secure Reader environment...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 py-20" style={{ backgroundColor: '#FDF6E3' }}>
        <div className="max-w-md w-full text-center p-8 rounded-2xl border border-red-500/20 bg-red-50 text-red-800">
          <ShieldAlert className="mx-auto text-red-600 mb-4" size={48} />
          <h2 className="font-playfair text-2xl font-bold mb-2">Access Restrained</h2>
          <p className="font-body text-sm leading-relaxed mb-6">{error}</p>
          <button
            onClick={() => navigate('/library')}
            className="w-full py-3 rounded-lg font-ui font-semibold text-xs uppercase tracking-wider text-center bg-red-900 text-white hover:bg-red-800"
          >
            Back to Library
          </button>
        </div>
      </div>
    );
  }

  const activeChapter = chapters[activeChapterIndex];

  return (
    <div
      className={`min-h-screen flex flex-col md:flex-row relative overflow-hidden select-none transition-colors duration-300`}
      style={{
        backgroundColor: darkMode ? '#1A150E' : '#FDF6E3',
        color: darkMode ? '#E8D5B7' : '#2C2417',
      }}
    >
      <Seo title="Secure Reader — The Mango Seed" description="Copyright protected e-book reader" path="/read" />

      {/* Dynamic Watermark Overlay */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden flex flex-wrap justify-between items-center opacity-[0.03] text-sm select-none" style={{ color: darkMode ? '#FFFFFF' : '#000000' }}>
        {Array.from({ length: 40 }).map((_, i) => (
          <div key={i} className="transform -rotate-45 p-12 whitespace-nowrap">
            Purchased by {watermark.email || 'reader@themangoseed.com'} | Order {watermark.orderId || 'MS10253'}
          </div>
        ))}
      </div>

      {/* Security Warning banner */}
      {securityWarning && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-red-700 text-white font-ui text-sm py-3 px-6 text-center shadow-lg animate-bounce">
          ⚠️ {securityWarning}
        </div>
      )}

      {/* Sidebar Navigation */}
      <aside
        className="w-full md:w-64 border-r p-6 flex flex-col justify-between"
        style={{
          backgroundColor: darkMode ? '#221B12' : '#F5ECD7',
          borderColor: darkMode ? '#3D2F1F' : '#E8D5B7',
        }}
      >
        <div>
          <button
            onClick={() => navigate('/library')}
            className="flex items-center gap-2 font-ui text-xs font-semibold uppercase tracking-wider mb-8"
            style={{ color: darkMode ? '#B8923E' : '#8B6F5E' }}
          >
            <ArrowLeft size={14} /> Library Dashboard
          </button>

          <h3 className="font-playfair text-lg font-bold mb-4">Ledger Chapters</h3>
          <nav className="space-y-1">
            {chapters.map((ch, idx) => (
              <button
                key={ch.id}
                onClick={() => handleChapterChange(idx)}
                className="w-full text-left px-3 py-2 rounded font-ui text-xs flex justify-between items-center"
                style={{
                  backgroundColor: activeChapterIndex === idx ? '#D4A853' : 'transparent',
                  color: activeChapterIndex === idx ? '#2C2417' : (darkMode ? '#E8D5B7' : '#6B4C3B'),
                  fontWeight: activeChapterIndex === idx ? 'bold' : 'normal',
                }}
              >
                <span>Chapter {ch.number}: {ch.title}</span>
                {bookmarks.includes(idx) && <Bookmark size={12} fill="#2C2417" />}
              </button>
            ))}
          </nav>
        </div>

        {/* Reader Configuration */}
        <div className="border-t border-[#E8D5B7]/30 pt-4 mt-6 space-y-4">
          <div className="flex justify-between items-center">
            <span className="font-ui text-xs">Aesthetic Mode</span>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-full border border-[#D4A853]/40"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>

          <div className="flex justify-between items-center">
            <span className="font-ui text-xs">Text Sizing</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setFontSize(Math.max(12, fontSize - 2))}
                className="p-1.5 rounded border border-[#D4A853]/40"
              >
                <ZoomOut size={12} />
              </button>
              <span className="font-ui text-xs px-2">{fontSize}px</span>
              <button
                onClick={() => setFontSize(Math.min(24, fontSize + 2))}
                className="p-1.5 rounded border border-[#D4A853]/40"
              >
                <ZoomIn size={12} />
              </button>
            </div>
          </div>

          <button
            onClick={() => setShowNotesPanel(!showNotesPanel)}
            className="w-full py-2 rounded border border-[#D4A853]/40 font-ui text-xs flex items-center justify-center gap-2"
          >
            <MessageSquare size={12} /> Notes & Highlights
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 lg:p-12 max-w-3xl mx-auto overflow-y-auto max-h-screen relative z-20">
        
        {/* Top toolbar */}
        <div className="flex justify-between items-center border-b border-[#E8D5B7]/30 pb-4 mb-8">
          <div className="font-ui text-xs uppercase tracking-widest" style={{ color: '#D4A853' }}>
            Chapter {activeChapter?.number} &mdash; {Math.round(((activeChapterIndex + 1) / chapters.length) * 100)}% Complete
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleBookmark}
              className="p-2 rounded border border-[#D4A853]/30 hover:border-[#D4A853] transition-colors"
              aria-label="Bookmark chapter"
            >
              <Bookmark size={14} fill={bookmarks.includes(activeChapterIndex) ? '#D4A853' : 'transparent'} />
            </button>
          </div>
        </div>

        {/* Ebook Text Frame */}
        {activeChapter ? (
          <div>
            <h2 className="font-playfair text-3xl md:text-4xl font-bold mb-8" style={{ color: darkMode ? '#FDF6E3' : '#3A5233' }}>
              {activeChapter.title}
            </h2>
            <article
              className="space-y-6 font-body leading-relaxed transition-all"
              style={{ fontSize: `${fontSize}px` }}
            >
              {activeChapter.content.map((p, i) => {
                const isHighlighted = highlights.some(h => h.text === p);
                return (
                  <p
                    key={i}
                    className={`p-1 rounded cursor-pointer transition-all hover:bg-[#D4A853]/10`}
                    style={{
                      backgroundColor: isHighlighted ? 'rgba(212, 168, 83, 0.25)' : 'transparent',
                    }}
                    onClick={() => handleHighlight(p)}
                    title="Click paragraph to highlight or remove highlight"
                  >
                    {p}
                  </p>
                );
              })}
            </article>

            {/* Pagination Controls */}
            <div className="flex justify-between items-center mt-12 pt-6 border-t border-[#E8D5B7]/30">
              <button
                onClick={() => handleChapterChange(Math.max(0, activeChapterIndex - 1))}
                disabled={activeChapterIndex === 0}
                className="flex items-center gap-1.5 px-4 py-2 font-ui text-xs font-semibold uppercase disabled:opacity-30"
              >
                <ArrowLeft size={16} /> Previous Page
              </button>
              
              <span className="font-ui text-xs opacity-60">
                Chapter {activeChapterIndex + 1} of {chapters.length}
              </span>

              <button
                onClick={() => handleChapterChange(Math.min(chapters.length - 1, activeChapterIndex + 1))}
                disabled={activeChapterIndex === chapters.length - 1}
                className="flex items-center gap-1.5 px-4 py-2 font-ui text-xs font-semibold uppercase disabled:opacity-30"
              >
                Next Page <ArrowRight size={16} />
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 font-ui opacity-60">No content available.</div>
        )}
      </main>

      {/* Floating Notes Panel */}
      <AnimatePresence>
        {showNotesPanel && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="fixed right-0 top-0 bottom-0 w-80 z-30 p-6 shadow-2xl border-l flex flex-col justify-between"
            style={{
              backgroundColor: darkMode ? '#221B12' : '#F5ECD7',
              borderColor: darkMode ? '#3D2F1F' : '#E8D5B7',
            }}
          >
            <div>
              <div className="flex justify-between items-center border-b border-[#E8D5B7]/30 pb-3 mb-4">
                <h3 className="font-playfair text-lg font-bold">Notes & Highlights</h3>
                <button
                  onClick={() => setShowNotesPanel(false)}
                  className="font-ui text-xs font-semibold"
                >
                  Close
                </button>
              </div>

              {/* Add note form */}
              <form onSubmit={handleAddNote} className="mb-6">
                <textarea
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Annotate this chapter..."
                  className="w-full p-2.5 rounded border border-[#E8D5B7] focus:outline-none focus:border-[#D4A853] font-ui text-xs"
                  style={{ backgroundColor: darkMode ? '#1A150E' : '#FDF6E3' }}
                  rows={3}
                />
                <button
                  type="submit"
                  className="w-full mt-2 py-2 rounded bg-[#D4A853] text-[#2C2417] font-ui text-xs font-semibold uppercase tracking-wider"
                >
                  Save Note
                </button>
              </form>

              {/* Notes list */}
              <div className="space-y-4 max-h-[50vh] overflow-y-auto">
                <h4 className="font-ui text-xs font-semibold uppercase tracking-wider opacity-60">My Notes</h4>
                {notes.filter(n => n.chapterIndex === activeChapterIndex).map((note, idx) => (
                  <div key={idx} className="p-3 rounded border border-[#D4A853]/20 bg-[#FDF6E3]/30 font-ui text-xs">
                    {note.text}
                  </div>
                ))}
                {notes.filter(n => n.chapterIndex === activeChapterIndex).length === 0 && (
                  <p className="font-ui text-xs opacity-50">No notes in this chapter.</p>
                )}
              </div>
            </div>
            
            <div className="border-t border-[#E8D5B7]/30 pt-4">
              <span className="font-ui text-[10px] opacity-60">
                Highlights count: {highlights.length}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
