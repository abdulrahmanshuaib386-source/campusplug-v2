import React, { useState } from 'react';
import { supabase, supabaseConfigError } from '../lib/supabase';
import { X, User, Mail, Lock, Phone } from 'lucide-react';

function Auth({ onClose, onAuthSuccess }) {
  const [isSignup, setIsSignup] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    whatsapp: '',
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage('');

    try {
      // Check Supabase before attempting authentication.
      if (!supabase) {
        throw new Error(
          supabaseConfigError ||
          'Unable to connect to CampusPlug authentication. Please try again later.'
        );
      }

      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email: formData.email.trim(),
          password: formData.password,
          options: {
            data: {
              full_name: formData.full_name.trim(),
              whatsapp: formData.whatsapp.trim(),
            },
          },
        });

        if (error) throw error;

        if (data.user) {
          if (data.session) {
            const { error: profileError } = await supabase
              .from('profiles')
              .upsert({
                id: data.user.id,
                full_name: formData.full_name.trim(),
                whatsapp: formData.whatsapp.trim(),
              });

            if (profileError) {
              console.error(
                '[CampusPlug] Profile update error:',
                profileError.message
              );
            }

            onAuthSuccess?.(data.user);
            onClose?.();
          } else {
            setMessage(
              'Account created! Please check your email to verify your account before logging in.'
            );
          }
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: formData.email.trim(),
          password: formData.password,
        });

        if (error) throw error;

        if (data.user) {
          onAuthSuccess?.(data.user);
          onClose?.();
        }
      }
    } catch (error) {
      console.error('[CampusPlug Authentication Error]', error);

      setMessage(
        error.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <button style={styles.close} onClick={onClose}>
          <X size={22} />
        </button>

        <div style={styles.header}>
          <h2>{isSignup ? 'Create Account' : 'Welcome Back'}</h2>

          <p>
            {isSignup
              ? 'Join CampusPlug and connect with your campus community.'
              : 'Log in to continue to CampusPlug.'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {isSignup && (
            <>
              <div style={styles.inputGroup}>
                <User size={18} />

                <input
                  type="text"
                  name="full_name"
                  placeholder="Full Name"
                  value={formData.full_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <Phone size={18} />

                <input
                  type="tel"
                  name="whatsapp"
                  placeholder="WhatsApp Number"
                  value={formData.whatsapp}
                  onChange={handleChange}
                  required
                />
              </div>
            </>
          )}

          <div style={styles.inputGroup}>
            <Mail size={18} />

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <Lock size={18} />

            <input
              type="password"
              name="password"
              placeholder="Password (minimum 6 characters)"
              value={formData.password}
              onChange={handleChange}
              minLength={6}
              required
            />
          </div>

          {message && (
            <p style={styles.message}>
              {message}
            </p>
          )}

          <button
            type="submit"
            style={styles.submit}
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : isSignup
              ? 'Create Account'
              : 'Log In'}
          </button>
        </form>

        <p style={styles.switchText}>
          {isSignup
            ? 'Already have an account?'
            : "Don't have an account?"}{' '}

          <button
            type="button"
            style={styles.switchButton}
            onClick={() => {
              setIsSignup(!isSignup);
              setMessage('');
            }}
          >
            {isSignup ? 'Log In' : 'Sign Up'}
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
    background: 'rgba(0,0,0,0.65)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '16px',
    zIndex: 9999,
  },

  modal: {
    position: 'relative',
    background: '#fff',
    width: '100%',
    maxWidth: '420px',
    padding: '32px 24px',
    borderRadius: '18px',
    boxShadow: '0 15px 50px rgba(0,0,0,0.2)',
    maxHeight: '90vh',
    overflowY: 'auto',
  },

  close: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    color: '#555',
  },

  header: {
    marginBottom: '25px',
  },

  inputGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    border: '1px solid #ddd',
    borderRadius: '10px',
    padding: '0 14px',
    marginBottom: '15px',
    color: '#777',
  },

  message: {
    background: '#fff3f3',
    color: '#c0392b',
    padding: '12px',
    borderRadius: '8px',
    fontSize: '13px',
    marginBottom: '15px',
  },

  submit: {
    width: '100%',
    padding: '14px',
    border: 'none',
    borderRadius: '10px',
    background: '#111827',
    color: '#fff',
    fontWeight: '600',
    fontSize: '15px',
    cursor: 'pointer',
    marginTop: '8px',
  },

  switchText: {
    textAlign: 'center',
    marginTop: '22px',
    fontSize: '14px',
    color: '#666',
  },

  switchButton: {
    border: 'none',
    background: 'transparent',
    color: '#2563eb',
    fontWeight: '600',
    cursor: 'pointer',
  },
};

export default Auth;