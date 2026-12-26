import type { UtenteLoggato } from '../types';

type NavbarProps = {
  utente: UtenteLoggato;
  onLogout: () => void;
};

export default function Navbar({ utente, onLogout }: NavbarProps) {
  let badgeClass = 'bg-success';
  let etichettaRuolo = '👷‍♂️ Operaio';

  if (utente.ruolo === 'CEO') {
    badgeClass = 'bg-warning text-dark';
    etichettaRuolo = '👔 CEO';
  } else if (utente.ruolo === 'CAPO_CANTIERE') {
    badgeClass = 'bg-info text-dark';
    etichettaRuolo = '🦺 Capo Cantiere';
  }

  return (
    <nav className="navbar navbar-dark bg-dark shadow-sm px-4">
      <span className="navbar-brand fw-bold fs-4">
        🏗️ EdilManager <span className="badge bg-warning text-dark fs-6 ms-2">PRO</span>
      </span>

      <div className="d-flex align-items-center gap-3 flex-wrap">
        <span className="text-light small">
          <strong>{utente.nomeCompleto}</strong>
        </span>
        <span className={`badge ${badgeClass}`}>{etichettaRuolo}</span>
        <button className="btn btn-outline-light btn-sm" onClick={onLogout}>
          Esci
        </button>
      </div>
    </nav>
  );
}
