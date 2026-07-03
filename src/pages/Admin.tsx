import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Seo from '../components/Seo';
import { BookOpen, Receipt, Gift, BarChart2, RefreshCw, Mail } from 'lucide-react';

interface Blog {
  slug: string;
  title: string;
  date: string;
  author: string;
  readTime: string;
  excerpt: string;
  content: string[];
}

interface Order {
  orderId: string;
  email: string;
  name: string;
  amount: number;
  currency: string;
  edition: string;
  paymentId: string;
  status: string;
  createdAt: string;
}

interface Coupon {
  code: string;
  discountPercent: number;
  active: boolean;
}

interface BookConfig {
  id: string;
  title: string;
  price: number;
  coverUrl: string;
  sampleUrl: string;
  published: boolean;
}

interface Analytics {
  totalReaders: number;
  activeReaders: number;
  completionRate: number;
  averageReadingTime: number;
  mostReadChapter: string;
}

interface Contact {
  name: string;
  email: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export default function Admin() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('mangoseed_admin_token'));
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState<'blogs' | 'books' | 'orders' | 'coupons' | 'analytics' | 'contacts'>('blogs');

  // Stats
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [books, setBooks] = useState<BookConfig[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);

  // Form states
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    contentStr: '',
    author: 'Dhruv Jain',
    date: '',
    readTime: '',
  });
  const [_formError, setFormError] = useState('');

  // Coupon Form
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(20);

  // Book Config Form
  const [isBookFormOpen, setIsBookFormOpen] = useState(false);
  const [_editingBook, setEditingBook] = useState<BookConfig | null>(null);
  const [bookData, setBookData] = useState({
    id: 'mango-seed-ebook',
    title: 'The Mango Seed — E-Book',
    price: 349,
    coverUrl: '/book-cover-mockup.jpg',
    sampleUrl: '/sample.pdf',
    published: true
  });

  useEffect(() => {
    if (token) {
      fetchAdminData();
    }
  }, [token]);

  const fetchAdminData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      // Blogs
      const resBlogs = await fetch('/api/blogs');
      if (resBlogs.ok) setBlogs(await resBlogs.json());

      // Orders
      const resOrders = await fetch('/api/admin/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resOrders.ok) {
        const d = await resOrders.json();
        setOrders(d.orders || []);
      }

      // Coupons
      const resCoupons = await fetch('/api/admin/coupons', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resCoupons.ok) {
        const d = await resCoupons.json();
        setCoupons(d.coupons || []);
      }

      // Books Config
      const resBooks = await fetch('/api/admin/books', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resBooks.ok) {
        const d = await resBooks.json();
        setBooks(d.books || []);
      }

      // Analytics
      const resAnalytics = await fetch('/api/admin/analytics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resAnalytics.ok) {
        setAnalytics(await resAnalytics.json());
      }

      // Contacts
      const resContacts = await fetch('/api/admin/contacts', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resContacts.ok) {
        const d = await resContacts.json();
        setContacts(d.contacts || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('mangoseed_admin_token', data.token);
        setToken(data.token);
      } else {
        setLoginError(data.error || 'Login failed.');
      }
    } catch (err) {
      setLoginError('Server error.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('mangoseed_admin_token');
    setToken(null);
  };

  // Blog CRUD
  const handleOpenCreateForm = () => {
    setEditingBlog(null);
    setFormData({
      title: '',
      slug: '',
      excerpt: '',
      contentStr: '',
      author: 'Dhruv Jain',
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      readTime: '',
    });
    setFormError('');
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (blog: Blog) => {
    setEditingBlog(blog);
    setFormData({
      title: blog.title,
      slug: blog.slug,
      excerpt: blog.excerpt,
      contentStr: blog.content.join('\n\n'),
      author: blog.author,
      date: blog.date,
      readTime: blog.readTime,
    });
    setFormError('');
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const paragraphs = formData.contentStr.split('\n\n').map(p => p.trim()).filter(p => p.length > 0);
    if (!formData.title || !formData.slug || paragraphs.length === 0) {
      setFormError('All major fields are required.');
      return;
    }

    try {
      const res = await fetch('/api/admin/blogs', {
        method: editingBlog ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ...formData, content: paragraphs }),
      });
      if (res.ok) {
        setIsFormOpen(false);
        fetchAdminData();
      } else {
        const d = await res.json();
        setFormError(d.error || 'Failed to save blog.');
      }
    } catch (err) {
      setFormError('Network error.');
    }
  };

  const handleDeleteBlog = async (slug: string) => {
    if (!confirm('Are you sure you want to delete this blog?')) return;
    try {
      await fetch('/api/admin/blogs', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ slug }),
      });
      fetchAdminData();
    } catch (err) {}
  };

  // Coupons Create
  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ code: couponCode, discountPercent: couponDiscount }),
      });
      if (res.ok) {
        setCouponCode('');
        fetchAdminData();
      }
    } catch (err) {}
  };

  // Refund Order
  const handleRefund = async (orderId: string) => {
    if (!confirm('Refund this order? The reader will lose E-Book access.')) return;
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ orderId, action: 'refund' }),
      });
      if (res.ok) fetchAdminData();
    } catch (err) {}
  };

  // Book Settings CRUD
  const handleOpenBookForm = (bk: BookConfig | null) => {
    if (bk) {
      setEditingBook(bk);
      setBookData({
        id: bk.id,
        title: bk.title,
        price: bk.price,
        coverUrl: bk.coverUrl,
        sampleUrl: bk.sampleUrl,
        published: bk.published
      });
    } else {
      setEditingBook(null);
      setBookData({
        id: `book-${Date.now()}`,
        title: '',
        price: 349,
        coverUrl: '/book-cover-mockup.jpg',
        sampleUrl: '/sample.pdf',
        published: true
      });
    }
    setIsBookFormOpen(true);
  };

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/books', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(bookData)
      });
      if (res.ok) {
        setIsBookFormOpen(false);
        fetchAdminData();
      }
    } catch (err) {}
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center py-20 px-4" style={{ backgroundColor: '#FDF6E3' }}>
        <Seo title="Admin Login — The Mango Seed" description="Admin portal login" path="/admin" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md p-8 rounded-2xl border border-[#D4A853]/30"
          style={{ backgroundColor: '#F5ECD7' }}
        >
          <div className="text-center mb-8">
            <h1 className="font-playfair text-3xl font-bold text-[#2C2417]">Admin Portal</h1>
            <p className="font-ui text-xs text-[#8B6F5E] mt-2 uppercase tracking-wider">The Mango Seed CMS</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase tracking-wider mb-2">
                Enter Admin Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-lg border-2 border-[#E8D5B7] focus:border-[#D4A853] focus:outline-none font-ui"
                style={{ backgroundColor: '#FDF6E3' }}
                required
              />
            </div>

            {loginError && (
              <p className="font-ui text-sm text-red-600 font-semibold">{loginError}</p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-lg font-ui font-semibold text-sm uppercase tracking-wider transition-colors duration-300"
              style={{ backgroundColor: '#D4A853', color: '#2C2417' }}
            >
              Sign In
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-16" style={{ backgroundColor: '#FDF6E3' }}>
      <Seo title="Admin Dashboard — The Mango Seed" description="Manage app content" path="/admin" />
      <div className="max-w-6xl mx-auto px-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-[#E8D5B7] pb-6 mb-8 gap-4">
          <div>
            <h1 className="font-playfair text-4xl font-bold text-[#2C2417]">Publisher's CMS Console</h1>
            <p className="font-ui text-xs text-[#8B6F5E] uppercase tracking-widest mt-1">
              Active Server Connection &bull; Advanced Security Configured
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={fetchAdminData}
              className="p-2.5 rounded-full border border-[#6B4C3B]/25 hover:bg-[#F5ECD7] transition-all"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={handleLogout}
              className="px-5 py-2.5 rounded-full border-2 border-[#6B4C3B]/25 hover:border-[#6B4C3B] transition-colors font-ui text-xs uppercase tracking-wider"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap border-b border-[#E8D5B7] mb-8 font-ui text-xs md:text-sm">
          {[
            { id: 'blogs', label: 'Manage Blogs', icon: <BookOpen size={16} /> },
            { id: 'books', label: 'Book Settings', icon: <BookOpen size={16} /> },
            { id: 'orders', label: 'Orders Ledger', icon: <Receipt size={16} /> },
            { id: 'coupons', label: 'Discounts & Offers', icon: <Gift size={16} /> },
            { id: 'analytics', label: 'Reader Analytics', icon: <BarChart2 size={16} /> },
            { id: 'contacts', label: 'Contact Messages', icon: <Mail size={16} /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className="py-3 px-5 uppercase tracking-wider font-semibold border-b-2 transition-all flex items-center gap-2"
              style={{
                borderColor: activeTab === tab.id ? '#D4A853' : 'transparent',
                color: activeTab === tab.id ? '#2C2417' : '#8B6F5E',
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {loading ? (
          <div className="py-20 text-center font-ui text-[#8B6F5E]">Syncing ledger data...</div>
        ) : (
          <div>
            {activeTab === 'blogs' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="font-playfair text-2xl font-bold text-[#2C2417]">Articles Ledger</h2>
                  <button
                    onClick={handleOpenCreateForm}
                    className="px-6 py-2.5 rounded-full font-ui text-xs uppercase tracking-wider font-semibold text-white bg-[#3A5233] hover:bg-[#4A6741] transition-colors"
                  >
                    + Write Article
                  </button>
                </div>

                <div className="space-y-4">
                  {blogs.map((b) => (
                    <div
                      key={b.slug}
                      className="p-6 rounded-xl border border-[#D4A853]/15 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all hover:border-[#D4A853]/40 bg-[#F5ECD7]"
                    >
                      <div>
                        <h3 className="font-playfair text-xl font-bold text-[#3A5233]">{b.title}</h3>
                        <p className="font-ui text-xs text-[#8B6F5E] mt-1">
                          {b.date} &bull; By {b.author} &bull; /{b.slug}
                        </p>
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleOpenEditForm(b)}
                          className="px-4 py-2 rounded border border-[#6B4C3B]/20 font-ui text-xs uppercase font-semibold text-[#6B4C3B] hover:bg-[#FDF6E3] transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteBlog(b.slug)}
                          className="px-4 py-2 rounded bg-red-800 text-white font-ui text-xs uppercase font-semibold hover:bg-red-700 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'books' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="font-playfair text-2xl font-bold text-[#2C2417]">Book Offerings</h2>
                  <button
                    onClick={() => handleOpenBookForm(null)}
                    className="px-6 py-2.5 rounded-full font-ui text-xs uppercase tracking-wider font-semibold text-white bg-[#3A5233]"
                  >
                    + Configure Format
                  </button>
                </div>

                <div className="space-y-4">
                  {books.map((bk) => (
                    <div
                      key={bk.id}
                      className="p-6 rounded-xl border border-[#D4A853]/15 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#F5ECD7]"
                    >
                      <div>
                        <h3 className="font-playfair text-xl font-bold text-[#3A5233]">{bk.title}</h3>
                        <p className="font-ui text-xs text-[#8B6F5E] mt-1">
                          ID: {bk.id} &bull; Price: ₹{bk.price} &bull; Status: {bk.published ? 'Published' : 'Draft'}
                        </p>
                      </div>
                      <button
                        onClick={() => handleOpenBookForm(bk)}
                        className="px-4 py-2 rounded border border-[#6B4C3B]/20 font-ui text-xs uppercase font-semibold text-[#6B4C3B] hover:bg-[#FDF6E3]"
                      >
                        Settings
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="overflow-x-auto rounded-xl border border-[#D4A853]/20 bg-[#F5ECD7]">
                <table className="min-w-full font-ui text-sm text-[#2C2417]">
                  <thead>
                    <tr className="border-b border-[#E8D5B7] bg-[#E8D5B7]/50">
                      <th className="py-4 px-6 text-left text-xs uppercase tracking-wider text-[#6B4C3B]">Order Ref</th>
                      <th className="py-4 px-6 text-left text-xs uppercase tracking-wider text-[#6B4C3B]">Customer</th>
                      <th className="py-4 px-6 text-left text-xs uppercase tracking-wider text-[#6B4C3B]">Format</th>
                      <th className="py-4 px-6 text-left text-xs uppercase tracking-wider text-[#6B4C3B]">Status</th>
                      <th className="py-4 px-6 text-left text-xs uppercase tracking-wider text-[#6B4C3B]">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8D5B7]">
                    {orders.map((o) => (
                      <tr key={o.orderId} className="hover:bg-[#FDF6E3]/35">
                        <td className="py-3.5 px-6 font-semibold">{o.orderId}</td>
                        <td className="py-3.5 px-6 text-xs">
                          <div>{o.name}</div>
                          <div className="opacity-60">{o.email}</div>
                        </td>
                        <td className="py-3.5 px-6 text-xs uppercase">{o.edition}</td>
                        <td className="py-3.5 px-6">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              o.status === 'refunded'
                                ? 'bg-red-200 text-red-800'
                                : 'bg-green-200 text-green-800'
                            }`}
                          >
                            {o.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3.5 px-6">
                          {o.status !== 'refunded' && (
                            <button
                              onClick={() => handleRefund(o.orderId)}
                              className="px-3 py-1 bg-red-900 text-white font-ui text-[11px] rounded uppercase font-semibold hover:bg-red-800"
                            >
                              Refund
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'coupons' && (
              <div>
                <h2 className="font-playfair text-2xl font-bold text-[#2C2417] mb-6">Promotional Codes</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  
                  {/* Create coupon */}
                  <form onSubmit={handleCreateCoupon} className="p-6 rounded-xl border border-[#D4A853]/25 bg-[#F5ECD7] space-y-4 h-fit">
                    <h3 className="font-playfair text-lg font-bold">New Coupon</h3>
                    <div>
                      <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Coupon Code</label>
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        placeholder="LAUNCH50"
                        className="w-full px-4 py-2 rounded border border-[#E8D5B7] focus:outline-none focus:border-[#D4A853] font-ui text-sm bg-[#FDF6E3]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Discount %</label>
                      <input
                        type="number"
                        value={couponDiscount}
                        onChange={(e) => setCouponDiscount(parseInt(e.target.value, 10))}
                        min={1}
                        max={100}
                        className="w-full px-4 py-2 rounded border border-[#E8D5B7] focus:outline-none focus:border-[#D4A853] font-ui text-sm bg-[#FDF6E3]"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded font-ui text-xs font-semibold uppercase tracking-wider text-white bg-[#3A5233]"
                    >
                      Create Coupon
                    </button>
                  </form>

                  {/* Coupon lists */}
                  <div className="md:col-span-2 space-y-4">
                    {coupons.map((c) => (
                      <div
                        key={c.code}
                        className="p-4 rounded-lg border border-[#D4A853]/20 flex justify-between items-center bg-[#F5ECD7]"
                      >
                        <div>
                          <span className="font-ui font-bold text-sm tracking-wider">{c.code}</span>
                          <span className="font-ui text-xs text-[#8B6F5E] ml-4">{c.discountPercent}% Discount</span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            c.active ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
                          }`}
                        >
                          {c.active ? 'ACTIVE' : 'EXPIRED'}
                        </span>
                      </div>
                    ))}
                  </div>

                </div>
              </div>
            )}

            {activeTab === 'analytics' && (
              <div className="space-y-6">
                <h2 className="font-playfair text-2xl font-bold text-[#2C2417]">Reading Metrics</h2>
                {analytics ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-6">
                    <div className="p-6 rounded-xl border border-[#D4A853]/25 bg-[#F5ECD7]">
                      <h4 className="font-ui text-xs uppercase opacity-75 mb-1">Total Readers</h4>
                      <p className="font-playfair text-4xl font-bold text-[#2C2417]">{analytics.totalReaders}</p>
                    </div>
                    <div className="p-6 rounded-xl border border-[#D4A853]/25 bg-[#F5ECD7]">
                      <h4 className="font-ui text-xs uppercase opacity-75 mb-1">Active Readers</h4>
                      <p className="font-playfair text-4xl font-bold text-[#2C2417]">{analytics.activeReaders}</p>
                    </div>
                    <div className="p-6 rounded-xl border border-[#D4A853]/25 bg-[#F5ECD7]">
                      <h4 className="font-ui text-xs uppercase opacity-75 mb-1">Completion %</h4>
                      <p className="font-playfair text-4xl font-bold text-[#2C2417]">{analytics.completionRate}%</p>
                    </div>
                    <div className="p-6 rounded-xl border border-[#D4A853]/25 bg-[#F5ECD7]">
                      <h4 className="font-ui text-xs uppercase opacity-75 mb-1">Avg Reading Time</h4>
                      <p className="font-playfair text-4xl font-bold text-[#2C2417]">{analytics.averageReadingTime}m</p>
                    </div>
                    <div className="p-6 rounded-xl border border-[#D4A853]/25 bg-[#F5ECD7]">
                      <h4 className="font-ui text-xs uppercase opacity-75 mb-1">Most Read</h4>
                      <p className="font-playfair text-2xl font-bold text-[#2C2417] mt-2">{analytics.mostReadChapter}</p>
                    </div>
                  </div>
                ) : (
                  <p className="font-ui text-xs opacity-60">No metrics collected yet.</p>
                )}
              </div>
            )}

            {activeTab === 'contacts' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="font-playfair text-2xl font-bold text-[#2C2417]">Contact Submissions</h2>
                  <span className="font-ui text-xs text-[#8B6F5E] uppercase tracking-wider px-3 py-1 rounded-full border border-[#D4A853]/30 bg-[#F5ECD7]">
                    {contacts.length} message{contacts.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {contacts.length === 0 ? (
                  <div className="py-20 text-center rounded-xl border border-[#D4A853]/15 bg-[#F5ECD7]">
                    <Mail size={40} className="mx-auto text-[#D4A853] mb-3 opacity-60" />
                    <p className="font-ui text-sm text-[#8B6F5E]">No contact messages yet.</p>
                    <p className="font-ui text-xs text-[#8B6F5E] opacity-60 mt-1">Messages from the /contact page will appear here.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {contacts.map((c, idx) => (
                      <div
                        key={idx}
                        className="p-6 rounded-xl border border-[#D4A853]/15 bg-[#F5ECD7] hover:border-[#D4A853]/40 transition-all"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                          <div>
                            <h3 className="font-playfair text-lg font-bold text-[#2C2417]">{c.name}</h3>
                            <a
                              href={`mailto:${c.email}`}
                              className="font-ui text-xs text-[#D4A853] hover:underline"
                            >
                              {c.email}
                            </a>
                          </div>
                          <span className="font-ui text-[11px] text-[#8B6F5E] shrink-0">
                            {new Date(c.createdAt).toLocaleString('en-IN', {
                              day: 'numeric', month: 'short', year: 'numeric',
                              hour: '2-digit', minute: '2-digit'
                            })}
                          </span>
                        </div>
                        <p className="font-body text-sm text-[#6B4C3B] leading-relaxed whitespace-pre-wrap border-t border-[#E8D5B7] pt-3">
                          {c.message}
                        </p>
                        <div className="mt-3 flex gap-2">
                          <a
                            href={`mailto:${c.email}?subject=Re: Your message to The Mango Seed`}
                            className="inline-block px-4 py-1.5 rounded font-ui text-xs font-semibold uppercase tracking-wider border border-[#D4A853]/40 text-[#6B4C3B] hover:bg-[#FDF6E3] transition-colors"
                          >
                            Reply by Email
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

      </div>

      {/* Blog Editor Modal Form */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl p-8 rounded-2xl max-h-[90vh] overflow-y-auto bg-[#F5ECD7]"
            >
              <h2 className="font-playfair text-2xl font-bold mb-6 text-[#2C2417]">
                {editingBlog ? 'Edit Blog Post' : 'Compose Blog Post'}
              </h2>

              <form onSubmit={handleFormSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Title</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Article Title"
                      className="w-full px-4 py-2.5 rounded-lg border border-[#E8D5B7] focus:border-[#D4A853] focus:outline-none font-ui bg-[#FDF6E3]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Slug</label>
                    <input
                      type="text"
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      placeholder="article-url-slug"
                      className="w-full px-4 py-2.5 rounded-lg border border-[#E8D5B7] focus:border-[#D4A853] focus:outline-none font-ui bg-[#FDF6E3]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Excerpt</label>
                  <input
                    type="text"
                    value={formData.excerpt}
                    onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-[#E8D5B7] focus:border-[#D4A853] focus:outline-none font-ui bg-[#FDF6E3]"
                    required
                  />
                </div>

                <div>
                  <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Content</label>
                  <textarea
                    rows={8}
                    value={formData.contentStr}
                    onChange={(e) => setFormData({ ...formData, contentStr: e.target.value })}
                    placeholder="Enter paragraphs here..."
                    className="w-full px-4 py-3 rounded-lg border border-[#E8D5B7] focus:border-[#D4A853] focus:outline-none font-body text-base bg-[#FDF6E3]"
                    required
                  />
                </div>

                <div className="flex justify-end gap-3 pt-5 border-t border-[#E8D5B7]">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-5 py-2.5 rounded-full border border-[#6B4C3B]/20 font-ui text-xs uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full font-ui text-xs uppercase tracking-wider font-semibold text-white bg-[#D4A853]"
                    style={{ color: '#2C2417' }}
                  >
                    Save Article
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Book Configuration Modal */}
      <AnimatePresence>
        {isBookFormOpen && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-full max-w-md p-8 rounded-2xl bg-[#F5ECD7] space-y-4"
            >
              <h3 className="font-playfair text-xl font-bold">Configure Format Settings</h3>
              <form onSubmit={handleBookSubmit} className="space-y-4">
                <div>
                  <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Title</label>
                  <input
                    type="text"
                    value={bookData.title}
                    onChange={(e) => setBookData({ ...bookData, title: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-[#E8D5B7] bg-[#FDF6E3]"
                    required
                  />
                </div>
                <div>
                  <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Price (INR)</label>
                  <input
                    type="number"
                    value={bookData.price}
                    onChange={(e) => setBookData({ ...bookData, price: parseInt(e.target.value, 10) })}
                    className="w-full px-4 py-2.5 rounded-lg border border-[#E8D5B7] bg-[#FDF6E3]"
                    required
                  />
                </div>
                <div>
                  <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Published</label>
                  <input
                    type="checkbox"
                    checked={bookData.published}
                    onChange={(e) => setBookData({ ...bookData, published: e.target.checked })}
                    className="mr-2"
                  />
                  <span className="font-ui text-xs text-[#6B4C3B]">Make format available for readers</span>
                </div>
                <div className="flex justify-end gap-3 border-t border-[#E8D5B7] pt-4">
                  <button
                    type="button"
                    onClick={() => setIsBookFormOpen(false)}
                    className="px-4 py-2 rounded border font-ui text-xs uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#3A5233] text-white rounded font-ui text-xs uppercase"
                  >
                    Save
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
