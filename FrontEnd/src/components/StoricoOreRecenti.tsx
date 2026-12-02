import  type{ Cantiere, RegistroOre } from '../types';

type StoricoProps = {
  oreLavorate: RegistroOre[];
  cantieri: Cantiere[];
};

export default function StoricoOreRecenti({ oreLavorate, cantieri }: StoricoProps) {
  // Prendiamo gli ultimi 5 inserimenti ordinati dal più recente (basandoci sull'ID)
  // Usiamo slice() per non modificare l'array originale di React
  const ultimeOre = oreLavorate
    .slice()
    .sort((a, b) => b.id - a.id)
    .slice(0, 5);

  return (
    <div className="card shadow-sm mb-4 border-0">
      <div className="card-header bg-dark text-white fw-bold">
        📋 Ultimi Interventi Registrati
      </div>
      <ul className="list-group list-group-flush">
        {ultimeOre.length === 0 ? (
          <li className="list-group-item text-muted small py-3 text-center">
            Nessun intervento registrato.
          </li>
        ) : (
          ultimeOre.map((record) => {
            // Incrocio Dati: Troviamo il nome del cantiere partendo dall'ID
            const cantiere = cantieri.find((c) => c.id === record.cantiereId);
            const nomeCantiere = cantiere ? cantiere.nome : 'Cantiere Eliminato';

            return (
              <li key={record.id} className="list-group-item py-3">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="fw-bold small">{record.operaio}</span>
                  <span className="badge bg-success rounded-pill">+{record.ore} h</span>
                </div>
                <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                  📌 {nomeCantiere} <br />
                  📅 {record.data}
                </div>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}