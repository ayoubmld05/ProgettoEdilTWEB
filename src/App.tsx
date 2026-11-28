import { useState } from 'react';
import type { RuoloUtente, Cantiere, RegistroOre } from './types';
import Navbar from './components/Navbar';
import DashboardStats from './components/DashboardStats';
import BudgetBar from './components/BudgetBar';
import CantiereForm from './components/CantiereForm';
import OreForm from './components/OreForm';
import CantiereList from './components/CantiereList';
import BarraFiltri from './components/BarraFiltri';
import StoricoOreRecenti from './components/StoricoOreRecenti';

function App() {
  const [ruolo, setRuolo] = useState<RuoloUtente>('CEO');
  //funzione per il controllo del cantiere per il cambio stato
  function modificaSingoloCantiere(
    idDaTrovare: number,
    nuovoStato: 'IN_CORSO' | 'IN_RITARDO' | 'COMPLETATO',
    c: Cantiere
  ) {
    if (c.id === idDaTrovare) {
      return { ...c, stato: nuovoStato };
    }
    return c;
  }
  // --- STATI PRINCIPALI (I Dati) ---
  const [cantieri, setCantieri] = useState<Cantiere[]>([
    { id: 1, nome: 'Residenze Parco Dora', indirizzo: 'Corso Umbria 42, Torino', stato: 'IN_CORSO', budgetOre: 500 },
    { id: 2, nome: 'Consolidamento Ponte Po', indirizzo: 'Lungopo Diaz 10, Torino', stato: 'IN_RITARDO', budgetOre: 300 },
  ]);

  const [oreLavorate, setOreLavorate] = useState<RegistroOre[]>([
    { id: 101, cantiereId: 1, operaio: 'Luca Bianchi (Muratore)', ore: 40, data: '2026-11-18' },
  ]);

  // --- STATI DI RICERCA E FILTRO ---
  const [testoRicerca, setTestoRicerca] = useState('');
  const [filtroStato, setFiltroStato] = useState('TUTTI');

  // --- FUNZIONI DI MODIFICA DEI DATI ---
  const aggiungiCantiere = (nome: string, indirizzo: string, budgetOre: number) => {
    const nuovoCantiere: Cantiere = { id: Date.now(), nome, indirizzo, stato: 'IN_CORSO', budgetOre };
    setCantieri([...cantieri, nuovoCantiere]);
  };

  const aggiungiOre = (cantiereId: number, operaio: string, ore: number, data: string) => {
    const nuovoRegistro: RegistroOre = { id: Date.now(), cantiereId, operaio, ore, data };
    setOreLavorate([...oreLavorate, nuovoRegistro]);
  };

  const eliminaCantiere = (id: number) => {
    setCantieri((attuali) => attuali.filter((c) => c.id !== id));
    setOreLavorate((attuali) => attuali.filter((o) => o.cantiereId !== id));
  };

  const cambiaStato = function(id: number, nuovoStato: "IN_CORSO" | "IN_RITARDO" | "COMPLETATO") {
  
    setCantieri((attuali) => {
      // "attuali" è la scatola. Il map tira fuori un cantiere "c" alla volta, 
      // e lo manda alla tua funzione esterna assieme all'ID e al nuovoStato.
      return attuali.map((c) => modificaSingoloCantiere(id, nuovoStato, c));
    });
  
  };

  // --- DERIVAZIONE DEI DATI: Filtriamo i cantieri prima di passarli alla lista ---
  const cantieriFiltrati = cantieri.filter((cantiere) => {
    const nomeSoddisfaRicerca = cantiere.nome.toLowerCase().includes(testoRicerca.toLowerCase());
    const statoSoddisfaRicerca = filtroStato === 'TUTTI' || cantiere.stato === filtroStato;
    return nomeSoddisfaRicerca && statoSoddisfaRicerca;
  });

  return (
    <div className="bg-light min-vh-100 pb-5">
      <Navbar ruolo={ruolo} onCambiaRuolo={setRuolo} />

      <div className="container mt-4">
        <DashboardStats cantieri={cantieri} oreLavorate={oreLavorate} />
        <BudgetBar cantieri={cantieri} oreLavorate={oreLavorate} />

        <div className="row">
          {/* Colonna Sinistra (Form e Storico) */}
          <div className="col-lg-4">
            
            {/* 1. Moduli operativi in base al ruolo */}
            {ruolo === 'CEO' && <CantiereForm onAggiungiCantiere={aggiungiCantiere} />} ()
            {ruolo === 'OPERAIO' && <OreForm cantieri={cantieri} onAggiungiOre={aggiungiOre} />}
            {ruolo === 'CAPO_CANTIERE' && (
              <div className="alert alert-info shadow-sm mb-4">
                🦺 <strong>Pannello Capo Cantiere:</strong> Usa i controlli a destra per gestire l'avanzamento lavori.
              </div>
            )}

            {/* 2. L'Audit Log visibile a tutti */}
            <StoricoOreRecenti oreLavorate={oreLavorate} cantieri={cantieri} />
          </div>

          {/* Colonna Destra (Ricerca e Lista) */}
          <div className="col-lg-8">
            
            {/* Barra dei filtri */}
            <BarraFiltri 
              testoRicerca={testoRicerca} 
              onCambiaTesto={setTestoRicerca} 
              filtroStato={filtroStato} 
              onCambiaFiltroStato={setFiltroStato} 
            />

            {/* Lista Cantieri (Riceve i dati FILTRATI, non quelli originali!) */}
            <CantiereList 
              cantieri={cantieriFiltrati} 
              oreLavorate={oreLavorate} 
              ruolo={ruolo}
              onElimina={eliminaCantiere}
              onCambiaStato={cambiaStato}
            />

          </div>
        </div>
      </div>
    </div>
  );
}

export default App;