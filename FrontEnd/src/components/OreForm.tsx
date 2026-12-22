import { useState } from 'react';
import type {Cantiere, RegistroOre} from '../types';

type OreFormProps = {
  cantieri: Cantiere[];
  onAggiungiOre: (cantiereId: number, operaio: string, ore: number, data: string) => void;
  oreLavorate: RegistroOre[];
};

export default function OreForm({ cantieri, onAggiungiOre, oreLavorate }: OreFormProps) {
  const [cantiereId, setCantiereId] = useState<number>(0);
  const [operaio, setOperaio] = useState('');
  const [ore, setOre] = useState('8');
  const [data, setData] = useState(() => new Date().toISOString().split('T')[0]);
  const [errore, setErrore] = useState('');

  const gestisciInvio = (e: React.FormEvent) => {
    e.preventDefault();

    // Se l'utente non ha toccato il menu a tendina, prendiamo il primo cantiere disponibile
    const idScelto = cantiereId !== 0 ? cantiereId : (cantieri[0]?.id ?? 0);

    if (idScelto === 0) {
      setErrore('Nessun cantiere disponibile su cui registrare le ore.');
      return;
    }

    if (!operaio.trim()) {
      setErrore('Inserisci il nome e la qualifica dell’operaio.');
      return;
    }

    const oreNumeriche = Number(ore);
    if (isNaN(oreNumeriche) || oreNumeriche <= 0 || oreNumeriche > 24) {
      setErrore('Inserisci un numero di ore valido (tra 1 e 24).');
      return;
    }
    //idScelto corrisponde all'id del DB, non alla posizione dell'indice in cantieri, dobbiamo trovare l'oggetto preciso
    const cantiereScelto = cantieri.find((c) => c.id === idScelto);

    const oreConsumate = oreLavorate
        //prendo i registri delle ore per uno specifico cantiere
        .filter((record) => record.cantiereId === idScelto)
        //sommo tutte le ore di quel cantiere
        .reduce((somma, record) => somma + record.ore, 0);

    if (!cantiereScelto) {
      setErrore('Cantiere selezionato non trovato.');
      return;
    }
    if(oreNumeriche+oreConsumate>cantiereScelto.budgetOre){
      setErrore("Budget ore finito per questo cantiere");
      return;
    }

    if (!data) {
      setErrore('Seleziona una data valida.');
      return;
    }

    setErrore('');
    onAggiungiOre(idScelto, operaio.trim(), oreNumeriche, data);

    // Resettiamo solo nome operaio e ore
    setOperaio('');
    setOre('8');
  };

  return (
    <div className="card shadow-sm mb-4 border-primary">
      <div className="card-header bg-primary text-white fw-bold">
        ⏱️ Registra Ore Lavorate
      </div>
      <div className="card-body">
        <form onSubmit={gestisciInvio}>
          <div className="mb-3">
            <label className="form-label fw-semibold">Seleziona Cantiere</label>
            <select
              className="form-select"
              value={cantiereId || (cantieri[0]?.id ?? 0)}
              onChange={(e) => setCantiereId(Number(e.target.value))}
            >
              {cantieri.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">Operaio / Artigiano</label>
            <input
              type="text"
              className="form-control"
              placeholder="Es. Marco Verdi (Elettricista)"
              value={operaio}
              onChange={(e) => setOperaio(e.target.value)}
            />
          </div>

          <div className="row mb-3">
            <div className="col-6">
              <label className="form-label fw-semibold">Ore Svolte</label>
              <input
                type="number"
                className="form-control"
                value={ore}
                onChange={(e) => setOre(e.target.value)}
              />
            </div>
            <div className="col-6">
              <label className="form-label fw-semibold">Data</label>
              <input
                type="date"
                className="form-control"
                value={data}
                onChange={(e) => setData(e.target.value)}
              />
            </div>
          </div>

          {errore && (
            <div className="mb-3">
              <label className="text-danger small fw-bold">⚠️ {errore}</label>
            </div>
          )}

          <button type="submit" className="btn btn-primary w-100 fw-bold">
            + Salva Ore nel Registro
          </button>
        </form>
      </div>
    </div>
  );
}