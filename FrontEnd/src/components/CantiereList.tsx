import type { Cantiere, RegistroOre, RuoloUtente } from '../types';

// I 5 "cavi" che collegano la Lista al genitore App.tsx
type CantiereListProps = {
  cantieri: Cantiere[];
  oreLavorate: RegistroOre[];
  ruolo: RuoloUtente;
  onElimina: (id: number) => void;
  onCambiaStato: (id: number, nuovoStato: 'IN_CORSO' | 'IN_RITARDO' | 'COMPLETATO') => void;
};

export default function CantiereList({ cantieri, oreLavorate, ruolo, onElimina, onCambiaStato }: CantiereListProps) {
  
  // Se la lista è vuota, mostriamo un messaggio carino invece di una pagina bianca
  if (cantieri.length === 0) {
    return (
      <div className="alert alert-secondary text-center shadow-sm">
        Nessun cantiere attivo. Aggiungine uno dal pannello Direzione!
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-3">
      {/* Inizia il ciclo che stampa un "Riquadro Cantiere" per ogni elemento dell'array */}
      {cantieri.map((cantiere) => {
        
        // Calcoliamo le ore consumate SOLO per questo specifico cantiere
        const oreConsumate = oreLavorate
          .filter((record) => record.cantiereId === cantiere.id)
          .reduce((somma, record) => somma + record.ore, 0);

        const percentuale = Math.min(Math.round((oreConsumate / cantiere.budgetOre) * 100), 100);

        // Prepariamo l'etichetta dello stato con i colori giusti
        let badgeClass = 'bg-primary';
        let statoTesto = 'In Corso';
        if (cantiere.stato === 'IN_RITARDO') {
          badgeClass = 'bg-danger';
          statoTesto = 'In Ritardo';
        } else if (cantiere.stato === 'COMPLETATO') {
          badgeClass = 'bg-success';
          statoTesto = 'Completato';
        }

        return (
          <div key={cantiere.id} className="card shadow-sm border-0 border-start border-4 border-secondary">
            <div className="card-body">
              
              {/* Testata: Titolo e Stato */}
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <h5 className="card-title fw-bold mb-1">{cantiere.nome}</h5>
                  <p className="text-muted small mb-0">📍 {cantiere.indirizzo}</p>
                </div>
                <span className={`badge ${badgeClass}`}>{statoTesto}</span>
              </div>

              {/* Corpo: Barra di avanzamento ore interna al cantiere */}
              <div className="mb-3">
                <div className="d-flex justify-content-between small text-muted mb-1 fw-bold">
                  <span>{oreConsumate} h lavorate</span>
                  <span>Budget: {cantiere.budgetOre} h</span>
                </div>
                <div className="progress" style={{ height: '8px' }}>
                  <div
                    className={`progress-bar ${percentuale >= 90 ? 'bg-danger' : 'bg-info'}`}
                    style={{ width: `${percentuale}%` }}
                  ></div>
                </div>
              </div>

              {/* Piede: Controlli Condizionali per Ruolo */}
              <div className="d-flex justify-content-end gap-2 mt-3 pt-3 border-top">
                
                {/* Il CEO può solo cancellare il cantiere */}
                {ruolo === 'CEO' && (
                  <button className="btn btn-outline-danger btn-sm fw-bold" onClick={() => onElimina(cantiere.id)}>
                    🗑️ Elimina Progetto
                  </button>
                )}

                {/* Il CAPO CANTIERE può solo cambiare lo stato */}
                {ruolo === 'CAPO_CANTIERE' && cantiere.stato !== 'COMPLETATO' && (
                  <>
                    {cantiere.stato !== 'IN_RITARDO' && (
                      <button className="btn btn-warning btn-sm fw-bold text-dark" onClick={() => onCambiaStato(cantiere.id, 'IN_RITARDO')}>
                        ⚠️ Segnala Ritardo
                      </button>
                    )}
                    <button className="btn btn-success btn-sm fw-bold" onClick={() => onCambiaStato(cantiere.id, 'COMPLETATO')}>
                      ✅ Dichiara Completato
                    </button>
                  </>
                )}

                {/* L'OPERAIO non ha bottoni qui, vede solo il cantiere */}
                {ruolo === 'OPERAIO' && (
                  <span className="text-muted small">
                    <em>(Nessuna azione disponibile per questo ruolo)</em>
                  </span>
                )}

              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}