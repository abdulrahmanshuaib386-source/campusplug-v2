import React, { useState } from 'react';
import { supabase, supabaseConfigError } from '../lib/supabase';
import { X, User, Mail, Lock, Phone } from 'lucide-react';

function Auth({ onClose, onAuthSuccess }) {
  const isRecovery = new URLSearchParams(
    window.location.hash.replace(/^#/, '')
  ).get('type') === 'recovery';

  const [mode, setMode] = useState(
    isRecovery ? 'reset' : 'signup'
  );

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: '',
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
      if (!supabase) {
        throw new Error(
          supabaseConfigError || 'Authentication is unavailable.'
        );
      }

      if (mode === 'forgot') {
        const { error } =
          await supabase.auth.resetPasswordForEmail(
            formData.email.trim(),
            {
              redirectTo:
                'https://campusplug-v2-fsj8-jq4i1r3qu-adeshina1.vercel.app/',
            }
          );

        if (error) throw error;

        setMessage(
          'Password reset link sent! Check your email inbox.'
        );
      }

      else if (mode === 'reset') {
        if (formData.password.length < 6) {
          throw new Error('Password must contain at least 6 characters.');
        }

        if (formData.password !== formData.confirmPassword) {
          throw new Error('Your passwords do not match.');
        }

        const { error } = await supabase.auth.updateUser({
          password: formData.password,
        });

        if (error) throw error;

        setMessage('Password updated successfully! You can now continue.');

        window.history.replaceState(
          null,
          '',
          window.location.pathname
        );

        setTimeout(() => {
          onAuthSuccess?.();
          onClose?.();
        }, 1800);
      }

      else if (mode === 'signup') {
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

        if (data.user && data.session) {
          const { error: profileError } = await supabase
            .from('profiles')
            .upsert({
              id: data.user.id,
              full_name: formData.full_name.trim(),
              whatsapp: formData.whatsapp.trim(),
            });

          if (profileError) {
            console.error(profileError.message);
          }

          onAuthSuccess?.(data.user);
          onClose?.();
        } else {
          setMessage(
            'Account created! Check your email to verify your account.'
          );
        }
      }

      else {
        const { data, error } =
          await supabase.auth.signInWithPassword({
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
      console.error('[CampusPlug Auth]', error);
      setMessage(error.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const heading = {
    signup: 'Create Account',
    login: 'Welcome Back',
    forgot: 'Forgot Password?',
    reset: 'Create New Password',
  };

  const description = {
    signup: 'Join CampusPlug and connect with your campus community.',
    login: 'Log in to continue to CampusPlug.',
    forgot: 'Enter your email address to receive a password reset link.',
    reset: 'Choose a new secure password for your account.',
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <button style={styles.close} onClick={onClose}>
          <X size={22} />
        </button>

        <div style={styles.header}>
          <h2>{heading[mode]}</h2>
          <p>{description[mode]}</p>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <>
              <div style={styles.inputGroup}>
                <User size={18} />
                <input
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
                  name="whatsapp"
                  placeholder="WhatsApp Number"
                  value={formData.whatsapp}
                  onChange={handleChange}
                  required
                />
              </div>
            </>
          )}

          {mode !== 'reset' && (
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
          )}

          {(mode === 'signup' || mode === 'login' ||
            mode === 'reset') && (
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
          )}

          {mode === 'reset' && (
            <div style={styles.inputGroup}>
              <Lock size={18} />
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm New Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                minLength={6}
                required
              />
            </div>
          )}

          {mode === 'login' && (
            <div style={styles.forgot}>
              <button
                type="button"
                style={styles.switchButton}
                onClick={() => {
                  setMode('forgot');
                  setMessage('');
                }}
              >
                Forgot Password?
              </button>
            </div>
          )}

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
              : mode === 'signup'
              ? 'Create Account'
              : mode === 'login'
              ? 'Log In'
              : mode === 'forgot'
              ? 'Send Reset Link'
              : 'Update Password'}
          </button>
        </form>

        {mode !== 'reset' && (
          <p style={styles.switchText}>
            {mode === 'signup'
              ? 'Already have an account?'
              : mode === 'login'
              ? "Don't have an account?"
              : 'Remembered your password?'}{' '}

            <button
              type="button"
              style={styles.switchButton}
              onClick={() => {
                setMode(
                  mode === 'signup' || mode === 'forgot'
                    ? 'login'
                    : 'signup'
                );
                setMessage('');
              }}
            >
              {mode === 'signup' || mode === 'forgot'
                ? 'Log In'
                : 'Sign Up'}
            </button>
          </p>
        )}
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
    background: '#effaf4',
    color: '#087443',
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
    background: '#075344',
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
    color: '#087f6b',
    fontWeight: '600',
    cursor: 'pointer',
  },

  forgot: {
    textAlign: 'right',
    marginBottom: '12px',
  },
};

export default Auth;