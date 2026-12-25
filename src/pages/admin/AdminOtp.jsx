import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import usePageTitle from '../../hooks/usePageTitle';
import { getPendingOtp, verifyAdminOtp, resendAdminOtp } from './adminStore';

const secondsLeft = (pending) => Math.max(0, Math.round(((pending?.expiresAt || 0) - Date.now()) / 1000));

const AdminOtp = () => {
  usePageTitle('Verify Code');
  const navigate = useNavigate();
  const [pending, setPending] = useState(getPendingOtp);
  const { email, demoOtp } = pending || {};

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(() => secondsLeft(pending));
  const [resending, setResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  const inputRefs = useRef([]);

  // Redirect if arrived without an active session
  useEffect(() => {
    if (!pending) {
      navigate('/admin/login', { replace: true });
    }
  }, [pending, navigate]);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(secondsLeft(pending)), 1000);
    return () => clearInterval(timer);
  }, [pending]);

  // Format mm:ss
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Handle single digit changes & focus
  const handleDigitChange = (index, value) => {
    // Only accept single numeric char
    const clean = value.replace(/\D/g, '').slice(-1);
    const updated = [...digits];
    updated[index] = clean;
    setDigits(updated);
    setError('');

    if (clean && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const updated = [...digits];
    for (let i = 0; i < 6; i++) {
      updated[i] = pasted[i] || '';
    }
    setDigits(updated);
    const nextEmpty = updated.findIndex((d) => !d);
    if (nextEmpty !== -1) {
      inputRefs.current[nextEmpty]?.focus();
    } else {
      inputRefs.current[5]?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    const fullOtp = digits.join('');
    if (fullOtp.length < 6) {
      setError('Please enter all 6 digits of the OTP.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await verifyAdminOtp(fullOtp);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError('');
    setResendSuccess(false);
    try {
      const renewed = await resendAdminOtp();
      setPending(renewed);
      setTimeLeft(secondsLeft(renewed));
      setDigits(['', '', '', '', '', '']);
      setResendSuccess(true);
      inputRefs.current[0]?.focus();
      setTimeout(() => setResendSuccess(false), 4000);
    } catch (err) {
      setError(err.message || 'Failed to resend code.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#12143d] via-secondary to-[#0b0c24] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full">
        {/* Card */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 sm:p-10 shadow-2xl text-white relative overflow-hidden">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto bg-primary/20 border border-primary/40 rounded-2xl flex items-center justify-center mb-4 text-primary">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h1 className="text-2xl sm:text-3xl">Verify Your Identity</h1>
            <p className="text-white/70 text-sm mt-2">
              We sent a 6-digit verification code to
            </p>
            <p className="text-primary font-semibold text-sm mt-0.5 font-mono">
              {email || 'your registered email'}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div role="alert" className="mb-6 p-4 rounded-xl bg-accent/20 border border-accent/40 text-red-100 text-sm flex items-start gap-3">
              <svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Resend success notice */}
          {resendSuccess && (
            <div role="status" className="mb-6 p-3 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs text-center">
              A fresh verification code has been dispatched.
            </div>
          )}

          {/* OTP Input Grid */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex justify-between gap-2 sm:gap-3" onPaste={handlePaste}>
              {digits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => (inputRefs.current[idx] = el)}
                  type="text"
                  aria-label={`Digit ${idx + 1} of 6`}
                  autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  autoFocus={idx === 0}
                  className="w-12 h-14 sm:w-13 sm:h-16 text-center text-2xl font-bold rounded-xl bg-white/10 border border-white/20 text-white focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              ))}
            </div>

            {/* Timer & Resend */}
            <div className="flex items-center justify-between text-xs text-white/70 px-1">
              <span className="flex items-center gap-1.5 font-mono">
                <svg className="w-3.5 h-3.5 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {timeLeft > 0 ? `Expires in ${formatTime(timeLeft)}` : 'Code expired'}
              </span>
              <button
                type="button"
                onClick={handleResend}
                disabled={resending || Date.now() < pending?.resendAt}
                className="text-primary hover:text-white font-medium underline underline-offset-4 disabled:opacity-40 disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
              >
                {resending ? 'Sending...' : 'Resend Code'}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading || digits.join('').length < 6}
              className="w-full py-3.5 px-4 bg-primary text-secondary font-bold rounded-xl shadow-lg hover:bg-white active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-secondary" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Verifying Code...</span>
                </>
              ) : (
                <>
                  <span>Verify & Access Dashboard</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </>
              )}
            </button>
          </form>

          {/* Quick Auto-Fill Demo OTP Button */}
          {demoOtp && (
            <div className="mt-6 p-3.5 rounded-2xl bg-white/5 border border-white/10 text-center">
              <p className="text-[11px] text-white/50 mb-1">
                Development only: email is not set up, so the code is shown here
              </p>
              <div className="flex items-center justify-center gap-2">
                <span className="font-mono text-sm tracking-widest text-primary font-bold">{demoOtp}</span>
                <button
                  type="button"
                  onClick={() => {
                    const chars = demoOtp.split('');
                    setDigits(chars);
                  }}
                  className="text-[10px] px-2 py-0.5 rounded bg-primary/20 hover:bg-primary/40 text-white font-medium"
                >
                  Auto-fill
                </button>
              </div>
            </div>
          )}

          {/* Back to Login */}
          <div className="mt-6 pt-4 border-t border-white/10 text-center">
            <Link
              to="/admin/login"
              className="text-xs text-white/60 hover:text-white transition-colors inline-flex items-center gap-1.5"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>Back to Login</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOtp;
