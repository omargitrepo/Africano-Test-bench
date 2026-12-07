import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { SpendWiseStorage } from './spendwise-account-storage.js';
import './expenses.css';
import './features.css';
import './app.css';

function Root() {
  const [user, setUser] = React.useState(() => SpendWiseStorage.getCurrentUser());
  if (user) {
    return <>
      <App />
      <button
        type="button"
        onClick={() => { SpendWiseStorage.logout(); setUser(null); }}
        aria-label="Log out of Team Africano"
        style={{ position: 'fixed', top: 12, right: 110, zIndex: 100, padding: '9px 14px', border: '1px solid #d5ddd6', borderRadius: 9, background: '#fff', color: '#184b3d', font: 'inherit', fontWeight: 700, cursor: 'pointer' }}
      >Log out</button>
    </>;
  }
  return <Login onLogin={setUser} />;
}

function Login({ onLogin }) {
  const [create, setCreate] = React.useState(false);
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState('');
  const [notice, setNotice] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      if (create) {
        await SpendWiseStorage.register(username, password);
        setCreate(false);
        setPassword('');
        setNotice('Account created. Log in with your new username and password to continue.');
        return;
      }
      const account = await SpendWiseStorage.login(username, password);
      onLogin(account);
    } catch (problem) {
      setError(problem?.message || 'Could not sign in. Check your username and password.');
    } finally {
      setBusy(false);
    }
  }

  const inputStyle = { width: '100%', boxSizing: 'border-box', padding: '12px 14px', border: '1px solid #d5ddd6', borderRadius: 9, font: 'inherit' };
  return <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#f5f7f3', fontFamily: 'inherit' }}>
    <section style={{ width: 'min(100%, 440px)', boxSizing: 'border-box', padding: 36, background: 'white', border: '1px solid #e6e9e3', borderRadius: 20, boxShadow: '0 20px 60px #12382c12' }}>
      <div style={{ color: '#184b3d', fontSize: 24, fontWeight: 800 }}>◒ Team Africano</div>
      <p style={{ color: '#748078', margin: '8px 0 24px' }}>Your money, made clearer.</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderBottom: '1px solid #e4e9e2' }}>
        <button type="button" onClick={() => { setCreate(false); setError(''); setNotice(''); }} style={{ padding: 12, border: 0, borderBottom: create ? 0 : '2px solid #c8a951', background: 'transparent', color: create ? '#738078' : '#184b3d', fontWeight: 700, cursor: 'pointer' }}>Log in</button>
        <button type="button" onClick={() => { setCreate(true); setError(''); setNotice(''); }} style={{ padding: 12, border: 0, borderBottom: create ? '2px solid #c8a951' : 0, background: 'transparent', color: create ? '#184b3d' : '#738078', fontWeight: 700, cursor: 'pointer' }}>Create account</button>
      </div>
      <h1 style={{ margin: '24px 0 6px', fontSize: 26 }}>{create ? 'Create your account' : 'Welcome back'}</h1>
      <p style={{ color: '#748078', margin: '0 0 20px' }}>{create ? 'Set up an account to start tracking your budget.' : 'Log in to open your budget tracker.'}</p>
      <form onSubmit={submit} style={{ display: 'grid', gap: 16, margin: '20px 0' }}>
        <label style={{ display: 'grid', gap: 7, fontSize: 14, fontWeight: 650 }}>Username<input style={inputStyle} value={username} onChange={e => setUsername(e.target.value)} minLength={3} required autoComplete="username" /></label>
        <label style={{ display: 'grid', gap: 7, fontSize: 14, fontWeight: 650 }}>Password<input style={inputStyle} type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={6} required autoComplete={create ? 'new-password' : 'current-password'} /></label>
        {error && <p role="alert" style={{ color: '#a83232', margin: 0 }}>{error}</p>}
        {notice && <p role="status" style={{ color: '#184b3d', background: '#edf5ef', borderRadius: 9, padding: 12, margin: 0 }}>{notice}</p>}
        <button type="submit" disabled={busy} className="sw-primary" style={{ width: '100%', justifyContent: 'center', opacity: busy ? 0.7 : 1, cursor: busy ? 'wait' : 'pointer' }}>{busy ? 'Please wait…' : create ? 'Create account' : 'Log in to tracker'}</button>
      </form>
      <small style={{ color: '#7b847e' }}>Your account and tracker data are saved in this browser.</small>
    </section>
  </main>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><Root /></React.StrictMode>);
