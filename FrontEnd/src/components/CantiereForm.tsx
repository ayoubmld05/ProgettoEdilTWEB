import { useState } from 'react';

type CantiereFormProps = {
  onAggiungiCantiere: (nome: string, indirizzo: string, budgetOre: number) => void;
};

export default function CantiereForm({ onAggiungiCantiere }: CantiereFormProps) {
  // Stati locali solo per gestire ciò che l'utente digita nei campi
  const [nome, setNome] = useState('');
  const [indirizzo, setIndirizzo] = useState('');
  const [budgetOre, setBudgetOre] = useState('');
  const [errore, setErrore] = useState('');

  const gestisciInvio = (e: React.FormEvent) => {
    e.preventDefault(); // Impedisce al browser di ricaricare la pagina

    // Validazione dei dati (requisito gestione errori del bando)
    if (!nome.trim() || !indirizzo.trim()) {
      setErrore('Inserisci sia il nome del cantiere che l’indirizzo.');
      return;
    }

    const oreNumeriche = Number(budgetOre);
    if (isNaN(oreNumeriche) || oreNumeriche <= 0) {
      setErrore('Il budget ore deve essere un numero maggiore di zero.');
      return;
    }

    // Se tutto è valido, puliamo eventuali errori e mandiamo i dati ad App.tsx
    setErrore('');
    onAggiungiCantiere(nome.trim(), indirizzo.trim(), oreNumeriche);

    // Svuotiamo i campi del form dopo l'invio
    setNome('');
    setIndirizzo('');
    setBudgetOre('');
  };

  return (
    <div className="card shadow-sm mb-4 border-warning">
      <div className="card-header bg-warning text-dark fw-bold">
        👔 Apri Nuovo Cantiere (Solo Direzione)
      </div>
      <div className="card-body">
        <form onSubmit={gestisciInvio}>
          <div className="mb-3">
            <label className="form-label fw-semibold">Nome Progetto</label>
            <input
              type="text"
              className="form-control"
              placeholder="Es. Ristrutturazione Scuola Manzoni"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">Indirizzo Cantiere</label>
            <input
              type="text"
              className="form-control"
              placeholder="Es. Via Garibaldi 22, Torino"
              value={indirizzo}
              onChange={(e) => setIndirizzo(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">Budget Ore Previste</label>
            <input
              type="number"
              className="form-control"
              placeholder="Es. 400"
              value={budgetOre}
              onChange={(e) => setBudgetOre(e.target.value)}
            />
          </div>

          {/* Spazio dedicato al messaggio di errore richiesto dal bando */}
          {errore && (
            <div className="mb-3">
              <label className="text-danger small fw-bold">⚠️ {errore}</label>
            </div>
          )}

          <button type="submit" className="btn btn-warning w-100 fw-bold">
            + Registra Nuovo Cantiere
          </button>
        </form>
      </div>
    </div>
  );
}