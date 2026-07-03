import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Lock, Mail, User, MapPin, Phone } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (token: string, user: any) => void;
  initialMode?: 'login' | 'register';
  requireBilling?: boolean;
}

export default function AuthModal({
  isOpen,
  onClose,
  onSuccess,
  initialMode = 'login',
  requireBilling = false,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'billing'>(initialMode);

  // Auth fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Billing fields
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [phone, setPhone] = useState('');
  const [zip, setZip] = useState('');



  const [coupon, setCoupon] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);

  const validateCoupon = async () => {
    if (!coupon.trim()) return;
    try {
      const res = await fetch('/api/checkout/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: coupon }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCouponDiscount(data.discountPercent);
        setError('');
      } else {
        setCouponDiscount(0);
        setError(data.error || 'Invalid coupon code.');
      }
    } catch (e) {
      setError('Coupon validation failed.');
    }
  };

  if (!isOpen) return null;

  const getFingerprint = () => {
    return `${navigator.userAgent}-${navigator.language}`;
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, fingerprint: getFingerprint() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('mangoseed_reader_email', data.user.email);
        onSuccess(data.token, data.user);
        onClose();
      } else {
        setError(data.error || 'Invalid credentials.');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password || !name) {
      setError('All fields are required.');
      return;
    }

    if (requireBilling) {
      // Transition to billing step
      setMode('billing');
    } else {
      executeRegister({});
    }
  };

  const handleBillingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !city || !country || !phone || !zip) {
      setError('All billing fields are required.');
      return;
    }
    executeRegister({ address, city, country, phone, zip });
  };

  const executeRegister = async (billingDetails: any) => {
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          name,
          billing: billingDetails,
          fingerprint: getFingerprint(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('mangoseed_reader_email', data.user.email);
        onSuccess(data.token, data.user);
        onClose();
      } else {
        setError(data.error || 'Registration failed.');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md p-8 rounded-2xl relative shadow-2xl"
        style={{ backgroundColor: '#F5ECD7' }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-[#6B4C3B] hover:text-[#2C2417] transition-colors"
          aria-label="Close modal"
        >
          <X size={20} />
        </button>

        <div className="text-center mb-6">
          <h2 className="font-playfair text-2xl font-bold text-[#2C2417]">
            {mode === 'login' && 'Sign In to Your Library'}
            {mode === 'register' && 'Create Reader Account'}
            {mode === 'billing' && 'Enter Billing Details'}
          </h2>
          <p className="font-ui text-xs text-[#8B6F5E] mt-1 uppercase tracking-wider">
            {mode === 'billing' ? 'Required for License Generation' : 'The Mango Seed Platform'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded bg-red-100 text-red-700 font-ui text-xs font-semibold">
            {error}
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-3.5 text-[#8B6F5E]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E8D5B7] focus:border-[#D4A853] focus:outline-none font-ui text-sm"
                  style={{ backgroundColor: '#FDF6E3' }}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-3.5 text-[#8B6F5E]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E8D5B7] focus:border-[#D4A853] focus:outline-none font-ui text-sm"
                  style={{ backgroundColor: '#FDF6E3' }}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg font-ui font-semibold text-xs uppercase tracking-wider transition-colors mt-2"
              style={{ backgroundColor: '#D4A853', color: '#2C2417' }}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>

            <p className="text-center font-ui text-xs text-[#6B4C3B] mt-4">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => setMode('register')}
                className="font-bold underline text-[#3A5233]"
              >
                Register here
              </button>
            </p>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div>
              <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-3.5 text-[#8B6F5E]" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E8D5B7] focus:border-[#D4A853] focus:outline-none font-ui text-sm"
                  style={{ backgroundColor: '#FDF6E3' }}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-3.5 text-[#8B6F5E]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E8D5B7] focus:border-[#D4A853] focus:outline-none font-ui text-sm"
                  style={{ backgroundColor: '#FDF6E3' }}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-3.5 text-[#8B6F5E]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E8D5B7] focus:border-[#D4A853] focus:outline-none font-ui text-sm"
                  style={{ backgroundColor: '#FDF6E3' }}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg font-ui font-semibold text-xs uppercase tracking-wider transition-colors mt-2"
              style={{ backgroundColor: '#3A5233', color: '#FDF6E3' }}
            >
              {requireBilling ? 'Continue to Billing' : 'Create Account'}
            </button>

            <p className="text-center font-ui text-xs text-[#6B4C3B] mt-4">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setMode('login')}
                className="font-bold underline text-[#D4A853]"
              >
                Sign In
              </button>
            </p>
          </form>
        )}

        {mode === 'billing' && (
          <form onSubmit={handleBillingSubmit} className="space-y-4">
            <div>
              <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Street Address</label>
              <div className="relative">
                <MapPin size={16} className="absolute left-3 top-3.5 text-[#8B6F5E]" />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="123 Mango Street"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E8D5B7] focus:border-[#D4A853] focus:outline-none font-ui text-sm"
                  style={{ backgroundColor: '#FDF6E3' }}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Jaipur"
                  className="w-full px-4 py-2.5 rounded-lg border border-[#E8D5B7] focus:border-[#D4A853] focus:outline-none font-ui text-sm"
                  style={{ backgroundColor: '#FDF6E3' }}
                  required
                />
              </div>
              <div>
                <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Postal / ZIP</label>
                <input
                  type="text"
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                  placeholder="302001"
                  className="w-full px-4 py-2.5 rounded-lg border border-[#E8D5B7] focus:border-[#D4A853] focus:outline-none font-ui text-sm"
                  style={{ backgroundColor: '#FDF6E3' }}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="India"
                  className="w-full px-4 py-2.5 rounded-lg border border-[#E8D5B7] focus:border-[#D4A853] focus:outline-none font-ui text-sm"
                  style={{ backgroundColor: '#FDF6E3' }}
                  required
                />
              </div>
              <div>
                <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Phone Number</label>
                <div className="relative">
                  <Phone size={14} className="absolute left-3 top-3.5 text-[#8B6F5E]" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 99999 99999"
                    className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-[#E8D5B7] focus:border-[#D4A853] focus:outline-none font-ui text-sm"
                    style={{ backgroundColor: '#FDF6E3' }}
                    required
                  />
                </div>

                <div>
                  <label className="block font-ui text-xs font-semibold text-[#6B4C3B] uppercase mb-1">Coupon Code</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={coupon}
                      onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                      placeholder="LAUNCH50"
                      className="w-2/3 px-4 py-2 rounded-lg border border-[#E8D5B7] focus:outline-none focus:border-[#D4A853] font-ui text-sm bg-[#FDF6E3]"
                    />
                    <button
                      type="button"
                      onClick={validateCoupon}
                      className="w-1/3 py-2 rounded-lg bg-[#D4A853] text-[#2C2417] font-ui text-xs font-semibold uppercase"
                    >
                      Apply
                    </button>
                  </div>
                  {couponDiscount > 0 && (
                    <p className="text-green-700 font-ui text-xs font-semibold mt-1">✓ {couponDiscount}% Discount Applied!</p>
                  )}
                </div>

                <div className="flex gap-3 mt-4">
                  <button
                    type="button"
                    onClick={() => setMode('register')}
                    className="w-1/3 py-2.5 rounded-lg font-ui text-xs border border-[#6B4C3B]/20 text-[#6B4C3B]"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-2/3 py-2.5 rounded-lg font-ui font-semibold text-xs uppercase tracking-wider text-white bg-[#3A5233]"
                  >
                    {loading ? 'Creating...' : 'Register & Pay'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}
