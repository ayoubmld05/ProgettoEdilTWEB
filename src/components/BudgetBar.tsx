import type { Cantiere, RegistroOre } from '../types';

type BudgetBarProps = {
  cantieri: Cantiere[];
  oreLavorate: RegistroOre[];
};

export default function BudgetBar({ cantieri, oreLavorate }: BudgetBarProps) {
  // Sommiamo il budget ore di tutti i cantieri
  const budgetTotale = cantieri.reduce((somma, c) => somma + c.budgetOre, 0);
  
  // Sommiamo le ore già lavorate
  const oreConsumate = oreLavorate.reduce((somma, r) => somma + r.ore, 0);

  // Calcoliamo la percentuale (evitando la divisione per zero se non ci sono cantieri)
  const percentuale = budgetTotale > 0 
    ? Math.min(Math.round((oreConsumate / budgetTotale) * 100), 100) 
    : 0;

  // Cambiamo colore della barra in base al consumo
  let coloreBarra = 'bg-success';
  if (percentuale >= 90) {
    coloreBarra = 'bg-danger';
  } else if (percentuale >= 70) {
    coloreBarra = 'bg-warning';
  }

  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h6 className="fw-bold mb-0">📊 Avanzamento Monte Ore Aziendale</h6>
          <span className="text-muted small fw-bold">
            {oreConsumate} h consumate su {budgetTotale} h previste ({percentuale}%)
          </span>
        </div>

        {/* Barra di progresso Bootstrap */}
        <div className="progress" style={{ height: '22px' }}>
          <div
            className={`progress-bar progress-bar-striped progress-bar-animated ${coloreBarra}`}
            role="progressbar"
            style={{ width: `${percentuale}%` }}
            aria-valuenow={percentuale}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            {percentuale}%
          </div>
        </div>
      </div>
    </div>
  );
}