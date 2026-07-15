'use client';

import { useState } from 'react';import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser } from '../../lib/auth';
import { supabase } from '../../lib/supabase';
type Message = {
  role: 'user' | 'assistant';
  content: string;
};

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hi! I'm your AI tutor. What subject or topic would you like help with today?" },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);const [userEmail, setUserEmail] = useState<string | null>(null);
  const [personality, setPersonality] = useState('friendly');
  const router = useRouter();

  useEffect(() => {
    async function checkUser() {
      const user = await getCurrentUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUserEmail(user.email ?? null);

      const { data } = await supabase
        .from('messages')
        .select('role, content')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (data && data.length > 0) {
        setMessages(data as Message[]);
      }
    }
    checkUser();
  }, [router]);

  async function sendMessage() {
    if (!input.trim()) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: input }];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, personality }),
      });

      const data = await res.json();

      if (data.reply) {
        setMessages([...newMessages, { role: 'assistant', content: data.reply }]);

        const user = await getCurrentUser();
        if (user) {
          await supabase.from('messages').insert([
            { user_id: user.id, role: 'user', content: input },
            { user_id: user.id, role: 'assistant', content: data.reply },
          ]);
        }
      } else {
        setMessages([...newMessages, { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' }]);
      }
    } catch (error) {
      setMessages([...newMessages, { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: '600px', margin: '0 auto', padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>TutorAI Chat</h1>

      <div style={{ marginBottom: '1rem' }}>
        <label style={{ marginRight: '0.5rem', fontSize: '0.9rem', color: '#555' }}>Tutor style:</label>
        <select
          value={personality}
          onChange={(e) => setPersonality(e.target.value)}
          style={{ padding: '0.25rem' }}
        >
          <option value="friendly">Friendly Teacher</option>
          <option value="strict">Strict Exam Coach</option>
          <option value="beginner">Patient Beginner Tutor</option>
        </select>
      </div>
{userEmail && <p style={{ color: '#666' }}>Logged in as {userEmail}</p>}

      <div style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '1rem', height: '400px', overflowY: 'auto', marginBottom: '1rem' }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ marginBottom: '1rem', textAlign: msg.role === 'user' ? 'right' : 'left' }}>
            <span style={{
              display: 'inline-block',
              padding: '0.5rem 1rem',
              borderRadius: '12px',
              backgroundColor: msg.role === 'user' ? '#0070f3' : '#f0f0f0',
              color: msg.role === 'user' ? 'white' : 'black',
              maxWidth: '80%',
            }}>
              {msg.content}
            </span>
          </div>
        ))}
        {loading && <p style={{ color: '#888' }}>TutorAI is typing...</p>}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Type your question..."
          style={{ flex: 1, padding: '0.5rem' }}
        />
        <button onClick={sendMessage} disabled={loading} style={{ padding: '0.5rem 1rem' }}>
          Send
        </button>
      </div>
    </main>
  );
}