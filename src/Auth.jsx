import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { X, User, Mail, Lock, Phone } from 'lucide-react';

function Auth({ onClose, onAuthSuccess }) {
  const [isSignup, setIsSignup] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    university: 'Ahmadu Bello University',
    whatsapp: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!supabase) {
      setMessage('Connection unavailable. Please try again later.');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email: form.email,
          password: form.password,
          options: {
            data: {
              full_name: form.full_name,
              university: form.university,
              whatsapp: form.whatsapp
            }
          }
        });

        if (error) throw error;

        if (data.session && data.user) {
          const { error: profileError } = await supabase
            .from('profiles')
            .upsert({
              id: data.user.id,
              full_name: form.full_name,
              university: form.university,
              whatsapp: form.whatsapp
            });

          if (profileError) {
            console.error(profileError);
          }

          onAuthSuccess(data.user);
        } else {
          setMessage(
            'Registration successful! Check your email to confirm your account, then log in.'
          );
        }
      } else {
        const { data, error } =
          await supabase.auth.signInWithPassword({
            email: form.email,
            password: form.password
          });

        if (error) throw error;

        const user = data.user;
        const metadata = user.user_metadata || {};

        await supabase.from('profiles').upsert({
          id: user.id,
          full_name: metadata.full_name || 'Student',
          university: metadata.university || 'Ahmadu Bello University',
          whatsapp: metadata.whatsapp || ''
        });

        onAuthSuccess(user);
      }
    } catch (error) {
      setMessage(error.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field, value) => {
    setForm(previous => ({
      ...previous,
      [field]: value
    }));
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.card}>
        <button style={styles.close} onClick={onClose}>
          <X />
        </button>

        <div style={styles.brand}>
          Campus<span>Plug</span>.
        </div>

        <h2>{isSignup ? 'Join CampusPlug' : 'Welcome back'}</h2>

        <p style={styles.subtitle}>
          {isSignup
            ? 'Create your student account and explore your campus marketplace.'
            : 'Log in to continue to your campus marketplace.'}
        </p>

        <form onSubmit={handleSubmit}>
          {isSignup && (
            <>
              <label style={styles.label}>Full name</label>
              <div style={styles.inputBox}>
                <User size={18} />
                <input
                  required
                  placeholder="Your full name"
                  value={form.full_name}
                  onChange={e => updateField('full_name', e.target.value)}
                />
              </div>

              <label style={styles.label}>University</label>
              <input
                style={styles.fullInput}
                required
                value={form.university}
                onChange={e => updateField('university', e.target.value)}
              />

              <label style={styles.label}>WhatsApp number</label>
              <div style={styles.inputBox}>
                <Phone size={18} />
                <input
                  required
                  placeholder="2348012345678"
                  value={form.whatsapp}
                  onChange={e => updateField('whatsapp', e.target.value)}
                />
              </div>
            </>
          )}

          <label style={styles.label}>Email address</label>
          <div style={styles.inputBox}>
            <Mail size={18} />
            <input
              required
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => updateField('email', e.target.value)}
            />
          </div>

          <label style={styles.label}>Password</label>
          <div style={styles.inputBox}>
            <Lock size={18} />
            <input
              required
              type="password"
              minLength={6}
              placeholder="At least 6 characters"
              value={form.password}
              onChange={e => updateField('password', e.target.value)}
            />
          </div>

          {message && (
            <div style={styles.message}>
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={styles.submit}
          >
            {loading
              ? 'Please wait...'
              : isSignup
                ? 'Create account'
                : 'Log in'}
          </button>
        </form>

        <p style={styles.switch}>
          {isSignup
            ? 'Already have an account?'
            : "Don't have an account?"}

          <button
            onClick={() => {
              setIsSignup(!isSignup);
              setMessage('');
            }}
            style={styles.switchButton}
          >
            {isSignup ? 'Log in' : 'Sign up'}
          </button>
        </p>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    zIndex: 1000,
    background: 'rgba(0,0,0,0.65)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '16px',
    overflowY: 'auto'
  },
  card: {
    background: '#fff',
    width: '100%',
    maxWidth: '440px',
    padding: '30px',
    borderRadius: '18px',
    position: 'relative',
    maxHeight: '90vh',
    overflowY: 'auto',
    color: '#183d32'
  },
  close: {
    position: 'absolute',
    right: '18px',
    top: '18px',
    border: 'none',
    background: 'transparent',
    cursor: 'pointer'
  },
  brand: {
    fontSize: '25px',
    fontWeight: '800',
    marginBottom: '20px'
  },
  subtitle: {
    color: '#777',
    lineHeight: 1.6,
    marginBottom: '22px'
  },
  label: {
    display: 'block',
    fontSize: '13px',
    fontWeight: '600',
    margin: '14px 0 7px'
  },
  inputBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    border: '1px solid #ddd',
    borderRadius: '9px',
    padding: '0 12px'
  },
  fullInput: {
    width: '100%',
    padding: '13px',
    border: '1px solid #ddd',
    borderRadius: '9px',
    boxSizing: 'border-box'
  },
  submit: {
    width: '100%',
    padding: '14px',
    marginTop: '22px',
    background: '#183d32',
    color: '#fff',
    border: 'none',
    borderRadius: '9px',
    fontWeight: '700',
    cursor: 'pointer'
  },
  message: {
    background: '#fff4e5',
    color: '#8a5100',
    padding: '12px',
    borderRadius: '8px',
    marginTop: '15px',
    fontSize: '13px',
    lineHeight: 1.5
  },
  switch: {
    textAlign: 'center',
    marginTop: '20px',
    fontSize: '14px'
  },
  switchButton: {
    border: 'none',
    background: 'transparent',
    color: '#16845e',
    fontWeight: '700',
    cursor: 'pointer',
    marginLeft: '5px'
  }
};

export default Auth;