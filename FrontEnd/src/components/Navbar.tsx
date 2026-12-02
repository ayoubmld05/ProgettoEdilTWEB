import type { RuoloUtente } from '../types';

type NavbarProps = {
  ruolo: RuoloUtente;
  onCambiaRuolo: (nuovoRuolo: RuoloUtente) => void;
};

export default function Navbar({ ruolo, onCambiaRuolo }: NavbarProps) {
  return (
    <nav className="navbar navbar-dark bg-dark shadow-sm px-4">
      {/* Logo / Titolo a sinistra */}
      <span className="navbar-brand fw-bold fs-4">
        🏗️ EdilManager <span className="badge bg-warning text-dark fs-6 ms-2">PRO</span>
      </span>

      {/* Selettore Login / Ruolo a destra */}
      <div className="d-flex align-items-center gap-2 flex-wrap">
        <span className="text-light small me-2">Simula Login:</span>
        
        <button
          className={`btn btn-sm ${ruolo === 'CEO' ? 'btn-warning fw-bold' : 'btn-outline-light'}`}
          onClick={() => onCambiaRuolo('CEO')}
        >
          👔 CEO
        </button>

        <button
          className={`btn btn-sm ${ruolo === 'CAPO_CANTIERE' ? 'btn-info fw-bold' : 'btn-outline-light'}`}
          onClick={() => onCambiaRuolo('CAPO_CANTIERE')}
        >
          🦺 Capo Cantiere
        </button>

        <button
          className={`btn btn-sm ${ruolo === 'OPERAIO' ? 'btn-success fw-bold' : 'btn-outline-light'}`}
          onClick={() => onCambiaRuolo('OPERAIO')}
        >
          👷‍♂️ Operaio
        </button>
      </div>
    </nav>
  );
}