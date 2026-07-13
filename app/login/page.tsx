'use client';

import { useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  async function handleSignUp() {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) {
      setMessage('Error: ' + error.message);
    } else {
      setMessage('Success! Check your email to confirm your account.');
    }
  }

  async function handleLogIn() {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setMessage('Error: ' + error.message);
    } else {
      setMessage('Logged in successfully!');
    }
  }

  return (
    <main style={{ padding: '2rem', maxWidth: '400px', fontFamily: 'sans-serif' }}>
      <h1>TutorAI Login</h1>

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ display: 'block', width: '100%', padding: '0.5rem', marginBottom: '1rem' }}
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{ display: 'block', width: '100%', padding: '0.5rem', marginBottom: '1rem' }}
      />

      <button onClick={handleSignUp} style={{ marginRight: '1rem', padding: '0.5rem 1rem' }}>
        Sign Up
      </button>
      <button onClick={handleLogIn} style={{ padding: '0.5rem 1rem' }}>
        Log In
      </button>

      {message && <p style={{ marginTop: '1rem' }}>{message}</p>}
    </main>
  );
}