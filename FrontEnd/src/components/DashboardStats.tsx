import type { Cantiere, RegistroOre } from '../types';

type DashboardStatsProps = {
  cantieri: Cantiere[];
  oreLavorate: RegistroOre[];
};

export default function DashboardStats({ cantieri, oreLavorate }: DashboardStatsProps) {
  // 1. Contiamo i cantieri non ancora completati
  const cantieriAttivi = cantieri.filter((c) => c.stato !== 'COMPLETATO').length;

  // 2. Contiamo quelli segnalati in ritardo
  const cantieriInRitardo = cantieri.filter((c) => c.stato === 'IN_RITARDO').length;

  // 3. Sommiamo tutte le ore registrate dagli operai (partendo da 0)
  const totaleOre = oreLavorate.reduce((somma, record) => somma + record.ore, 0);

  return (
    <div className="row g-3 mb-4">
      {/* Card 1: Cantieri Attivi */}
      <div className="col-md-4">
        <div className="card text-bg-primary shadow-sm h-100">
          <div className="card-body">
            <h6 className="card-title text-uppercase opacity-75">🏗️ Cantieri Attivi</h6>
            <p className="display-6 fw-bold mb-0">{cantieriAttivi}</p>
          </div>
        </div>
      </div>

      {/* Card 2: Cantieri in Ritardo */}
      <div className="col-md-4">
        <div className="card text-bg-danger shadow-sm h-100">
          <div className="card-body">
            <h6 className="card-title text-uppercase opacity-75">⚠️ In Ritardo</h6>
            <p className="display-6 fw-bold mb-0">{cantieriInRitardo}</p>
          </div>
        </div>
      </div>

      {/* Card 3: Ore Lavorate Totali */}
      <div className="col-md-4">
        <div className="card text-bg-success shadow-sm h-100">
          <div className="card-body">
            <h6 className="card-title text-uppercase opacity-75">⏱️ Ore Registrate</h6>
            <p className="display-6 fw-bold mb-0">{totaleOre} h</p>
          </div>
        </div>
      </div>
    </div>
  );
}