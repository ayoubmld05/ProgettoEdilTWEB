import { useState } from 'react';
import type { UtenteLoggato } from '../types';

type LoginFormProps = {
  onLoginSuccess: (utente: UtenteLoggato) => void;
};

export default function LoginForm({ onLoginSuccess }: LoginFormProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errore, setErrore] = useState('');
  const [invioInCorso, setInvioInCorso] = useState(false);

  const gestisciLogin = (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim() || !password) {
      setErrore('Inserisci username e password.');
      return;
    }

    setErrore('');
    setInvioInCorso(true);

    fetch('http://localhost:8080/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Fondamentale per ricevere e salvare il cookie di sessione (JSESSIONID)
      credentials: 'include',
      body: JSON.stringify({ username: username.trim(), password }),
    })
      .then((response) => {
        if (response.status === 401) {
          setErrore('Credenziali non valide. Riprova.');
          return null;
        }
        if (!response.ok) {
          setErrore(`Errore del server durante l'accesso (HTTP ${response.status}).`);
          return null;
        }
        return response.json() as Promise<UtenteLoggato>;
      })
      .then((utente) => {
        if (utente) {
          onLoginSuccess(utente);
        }
      })
      .catch(() => {
        setErrore('Impossibile contattare il server Spring Boot (localhost:8080).');
      })
      .finally(() => {
        setInvioInCorso(false);
      });
  };

  return (
    <div className="bg-light min-vh-100 d-flex align-items-center justify-content-center p-3">
      <div className="card shadow border-0" style={{ maxWidth: '420px', width: '100%' }}>
        <div className="card-header bg-dark text-white text-center py-3">
          <h4 className="mb-0 fw-bold">
            🏗️ EdilManager <span className="badge bg-warning text-dark fs-6 ms-1">PRO</span>
          </h4>
          <small className="text-secondary">Accedi con le tue credenziali aziendali</small>
        </div>
        <div className="card-body p-4">
          <form onSubmit={gestisciLogin}>
            <div className="mb-3">
              <label htmlFor="login-username" className="form-label fw-semibold">
                Username
              </label>
              <input
                id="login-username"
                type="text"
                className="form-control"
                placeholder="Es. ceo"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
              />
            </div>

            <div className="mb-3">
              <label htmlFor="login-password" className="form-label fw-semibold">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                className="form-control"
                placeholder="Inserisci la password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>

            {errore && (
              <div className="mb-3">
                <label className="text-danger small fw-bold">⚠️ {errore}</label>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-warning w-100 fw-bold"
              disabled={invioInCorso}
            >
              {invioInCorso ? 'Accesso in corso...' : 'Accedi'}
            </button>
          </form>

          <div className="alert alert-light border small mt-4 mb-0">
            <strong>Account demo predefiniti:</strong>
            <ul className="mb-0 mt-1 ps-3">
              <li><code>ceo</code> / <code>ceo123</code> (CEO)</li>
              <li><code>capo</code> / <code>capo123</code> (Capo Cantiere)</li>
              <li><code>operaio</code> / <code>operaio123</code> (Operaio)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
