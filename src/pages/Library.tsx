import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Seo from '../components/Seo';
import { BookOpen, ShieldCheck, Clock, Bookmark, MessageSquare, Receipt, Download } from 'lucide-react';

export default function Library() {
  const [session, setSession] = useState<any | null>(null);
  const [licenses, setLicenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Tab state
  const [activeTab, setActiveTab] = useState<'books' | 'progress' | 'invoices'>('books');

  useEffect(() => {
    const token = localStorage.getItem('mangoseed_reader_token');
    if (!token) {
      setLoading(false);
      return;
    }

    fetch('/api/auth/me', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Session invalid');
      })
      .then(data => {
        setSession(data.user);
        setLicenses(data.licenses || []);
        setLoading(false);
      })
      .catch(() => {
        localStorage.removeItem('mangoseed_reader_token');
        setLoading(false);
      });
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('mangoseed_reader_token');
    setSession(null);
    setLicenses([]);
    navigate('/');
  };

  // Simulate Invoice download
  const handleDownloadInvoice = (license: any) => {
    const invoiceContent = `
========================================
           THE MANGO SEED INVOICE
========================================
Order Ref: ${license.paymentId}
Date: ${new Date(license.createdAt).toLocaleDateString()}
Customer: ${session.name} (${session.email})
----------------------------------------
Item: The Mango Seed (E-Book Edition)
Qty: 1
Amount: INR 349.00
----------------------------------------
Payment Gateway Status: SUCCESS
License ID: LIC-${btoa(license.paymentId).substring(0, 10).toUpperCase()}
========================================
Thank you for your purchase!
`;
    
    const blob = new Blob([invoiceContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Invoice-${license.paymentId}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center animate-pulse" style={{ backgroundColor: '#FDF6E3' }}>
        <div className="font-ui text-sm uppercase tracking-wider text-[#8B6F5E]">Loading Library...</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 py-20" style={{ backgroundColor: '#FDF6E3' }}>
        <div className="max-w-md w-full text-center p-8 rounded-2xl border border-[#D4A853]/20 shadow-lg" style={{ backgroundColor: '#F5ECD7' }}>
          <BookOpen className="mx-auto text-[#D4A853] mb-4 animate-bounce" size={48} />
          <h2 className="font-playfair text-2xl font-bold text-[#2C2417] mb-2">Access Your Library</h2>
          <p className="font-body text-sm text-[#6B4C3B] mb-6 leading-relaxed">
            Please log in or pre-order the E-Book format to activate your online library access.
          </p>
          <div className="space-y-3">
            <Link
              to="/preorder"
              className="block w-full py-3 rounded-lg font-ui font-semibold text-xs uppercase tracking-wider text-center"
              style={{ backgroundColor: '#D4A853', color: '#2C2417' }}
            >
              Pre-Order E-Book
            </Link>
            <Link
              to="/"
              className="block w-full py-3 rounded-lg font-ui font-semibold text-xs uppercase tracking-wider text-center border border-[#6B4C3B]/20 text-[#6B4C3B]"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const hasEbook = licenses.some(l => l.edition === 'ebook' && l.status === 'active');
  const progress = session.progress || {};

  return (
    <div className="min-h-screen py-16" style={{ backgroundColor: '#FDF6E3' }}>
      <Seo title="My Library — The Mango Seed" description="Manage your digital e-books" path="/library" />
      <div className="max-w-4xl mx-auto px-6">
        
        {/* Library Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[#E8D5B7] pb-6 mb-10 gap-4">
          <div>
            <h1 className="font-playfair text-4xl font-bold text-[#2C2417]">Reader Library</h1>
            <p className="font-ui text-xs text-[#8B6F5E] uppercase tracking-widest mt-1">
              Welcome back, {session.name}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="px-5 py-2.5 rounded-full border-2 border-[#6B4C3B]/25 hover:border-[#6B4C3B] transition-colors font-ui text-xs uppercase tracking-wider"
          >
            Logout
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-[#E8D5B7] mb-8 font-ui text-sm">
          <button
            onClick={() => setActiveTab('books')}
            className={`py-3 px-6 uppercase tracking-wider font-semibold border-b-2 transition-all ${
              activeTab === 'books' ? 'border-[#D4A853] text-[#2C2417]' : 'border-transparent text-[#8B6F5E]'
            }`}
          >
            My Books
          </button>
          <button
            onClick={() => setActiveTab('progress')}
            className={`py-3 px-6 uppercase tracking-wider font-semibold border-b-2 transition-all ${
              activeTab === 'progress' ? 'border-[#D4A853] text-[#2C2417]' : 'border-transparent text-[#8B6F5E]'
            }`}
          >
            Reading Progress
          </button>
          <button
            onClick={() => setActiveTab('invoices')}
            className={`py-3 px-6 uppercase tracking-wider font-semibold border-b-2 transition-all ${
              activeTab === 'invoices' ? 'border-[#D4A853] text-[#2C2417]' : 'border-transparent text-[#8B6F5E]'
            }`}
          >
            Receipts & Invoices
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'books' && (
          <div>
            {hasEbook ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in">
                <div
                  className="p-8 rounded-2xl border border-[#D4A853]/30 flex flex-col justify-between"
                  style={{ backgroundColor: '#F5ECD7' }}
                >
                  <div>
                    <span className="font-ui text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-[#3A5233] text-white">
                      LICENSE ACTIVE
                    </span>
                    <h3 className="font-playfair text-2xl font-semibold text-[#2C2417] mt-4 mb-2">
                      The Mango Seed — E-Book
                    </h3>
                    <p className="font-body text-sm text-[#6B4C3B] leading-relaxed mb-6">
                      Online secure reading license is fully generated. Access your digital copy under the tree anywhere.
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#E8D5B7]/30 pt-4">
                    <span className="flex items-center gap-1.5 font-ui text-xs text-[#3A5233]">
                      <ShieldCheck size={16} /> Certified Reader
                    </span>
                    <Link
                      to="/read"
                      className="px-6 py-2.5 rounded-full font-ui text-xs uppercase tracking-wider font-semibold"
                      style={{ backgroundColor: '#D4A853', color: '#2C2417' }}
                    >
                      Read Online &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-16 p-8 rounded-2xl border border-[#D4A853]/15" style={{ backgroundColor: '#F5ECD7' }}>
                <h3 className="font-playfair text-xl font-semibold text-[#2C2417] mb-2">No Active Books</h3>
                <p className="font-body text-sm text-[#6B4C3B] max-w-md mx-auto mb-6">
                  You do not have any active reading licenses. Purchase the E-Book to read online securely.
                </p>
                <Link
                  to="/preorder"
                  className="inline-block px-8 py-3 rounded-full font-ui text-xs uppercase tracking-wider font-semibold text-white bg-[#3A5233]"
                >
                  Order E-Book Now
                </Link>
              </div>
            )}
          </div>
        )}

        {activeTab === 'progress' && (
          <div className="space-y-6 animate-fade-in">
            <div className="p-6 rounded-xl border border-[#D4A853]/20" style={{ backgroundColor: '#F5ECD7' }}>
              <h3 className="font-playfair text-xl font-bold mb-4">Current Reading Progress</h3>
              <div className="flex items-center justify-between mb-2">
                <span className="font-ui text-xs font-semibold uppercase text-[#6B4C3B]">
                  Chapter {typeof progress.chapterIndex === 'number' ? progress.chapterIndex + 1 : 1}
                </span>
                <span className="font-ui text-xs font-semibold text-[#D4A853]">
                  {typeof progress.chapterIndex === 'number' ? Math.round(((progress.chapterIndex + 1) / 3) * 100) : 0}% Complete
                </span>
              </div>
              <div className="w-full bg-[#E8D5B7] rounded-full h-2">
                <div
                  className="bg-[#D4A853] h-2 rounded-full transition-all duration-500"
                  style={{ width: `${typeof progress.chapterIndex === 'number' ? ((progress.chapterIndex + 1) / 3) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Bookmarks */}
              <div className="p-6 rounded-xl border border-[#D4A853]/20" style={{ backgroundColor: '#F5ECD7' }}>
                <h4 className="font-playfair text-lg font-bold mb-3 flex items-center gap-1.5"><Bookmark size={18} /> Bookmarks</h4>
                <ul className="space-y-2 font-ui text-xs text-[#6B4C3B]">
                  {progress.bookmarks && progress.bookmarks.map((b: number) => (
                    <li key={b} className="p-2 rounded bg-[#FDF6E3]/40">
                      Chapter {b + 1}
                    </li>
                  ))}
                  {(!progress.bookmarks || progress.bookmarks.length === 0) && (
                    <p className="opacity-60">No bookmarks saved.</p>
                  )}
                </ul>
              </div>

              {/* Notes */}
              <div className="p-6 rounded-xl border border-[#D4A853]/20" style={{ backgroundColor: '#F5ECD7' }}>
                <h4 className="font-playfair text-lg font-bold mb-3 flex items-center gap-1.5"><MessageSquare size={18} /> Notes</h4>
                <ul className="space-y-2 font-ui text-xs text-[#6B4C3B]">
                  {progress.notes && progress.notes.map((n: any, idx: number) => (
                    <li key={idx} className="p-2 rounded bg-[#FDF6E3]/40">
                      <strong>Ch {n.chapterIndex + 1}:</strong> {n.text}
                    </li>
                  ))}
                  {(!progress.notes || progress.notes.length === 0) && (
                    <p className="opacity-60">No notes written.</p>
                  )}
                </ul>
              </div>

              {/* History */}
              <div className="p-6 rounded-xl border border-[#D4A853]/20" style={{ backgroundColor: '#F5ECD7' }}>
                <h4 className="font-playfair text-lg font-bold mb-3 flex items-center gap-1.5"><Clock size={18} /> Reading History</h4>
                <ul className="space-y-2 font-ui text-xs text-[#6B4C3B]">
                  {progress.history && progress.history.map((h: string, idx: number) => (
                    <li key={idx} className="p-2 rounded bg-[#FDF6E3]/40">
                      {h}
                    </li>
                  ))}
                  {(!progress.history || progress.history.length === 0) && (
                    <p className="opacity-60">No reading history logged.</p>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'invoices' && (
          <div className="space-y-4 animate-fade-in">
            {licenses.map((lic, idx) => (
              <div
                key={idx}
                className="p-6 rounded-xl border border-[#D4A853]/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                style={{ backgroundColor: '#F5ECD7' }}
              >
                <div>
                  <h4 className="font-playfair text-lg font-bold text-[#2C2417] flex items-center gap-1.5">
                    <Receipt size={18} /> Pre-order Receipt
                  </h4>
                  <p className="font-ui text-xs text-[#8B6F5E] mt-1">
                    Order Ref: {lic.paymentId} &bull; Date: {new Date(lic.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDownloadInvoice(lic)}
                  className="px-5 py-2.5 rounded-full font-ui text-xs font-semibold uppercase tracking-wider flex items-center gap-2 border border-[#6B4C3B]/25 hover:border-[#6B4C3B]"
                >
                  <Download size={14} /> Download Receipt
                </button>
              </div>
            ))}
            {licenses.length === 0 && (
              <p className="font-ui text-xs text-center opacity-60 py-10">No invoice records found.</p>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
