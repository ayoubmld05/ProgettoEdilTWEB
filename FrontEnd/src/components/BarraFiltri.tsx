type BarraFiltriProps = {
    testoRicerca: string;
    onCambiaTesto: (testo: string) => void;
    filtroStato: string;
    onCambiaFiltroStato: (stato: string) => void;
  };
  
  export default function BarraFiltri({
    testoRicerca,
    onCambiaTesto,
    filtroStato,
    onCambiaFiltroStato,
  }: BarraFiltriProps) {
    return (
      <div className="card shadow-sm mb-3 bg-white border-0">
        <div className="card-body p-3">
          <div className="row g-2">
            {/* Cerca per nome testuale */}
            <div className="col-md-8">
              <input
                type="text"
                className="form-control bg-light"
                placeholder="🔍 Cerca cantiere per nome..."
                value={testoRicerca}
                onChange={(e) => onCambiaTesto(e.target.value)}
              />
            </div>
            {/* Filtra per stato */}
            <div className="col-md-4">
              <select
                className="form-select bg-light"
                value={filtroStato}
                onChange={(e) => onCambiaFiltroStato(e.target.value)}
              >
                <option value="TUTTI">Tutti gli stati</option>
                <option value="IN_CORSO">In Corso</option>
                <option value="IN_RITARDO">In Ritardo</option>
                <option value="COMPLETATO">Completati</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    );
  }