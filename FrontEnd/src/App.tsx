import type { RuoloUtente, Cantiere, RegistroOre } from './types';
import Navbar from './components/Navbar';
import DashboardStats from './components/DashboardStats';
import BudgetBar from './components/BudgetBar';
import CantiereForm from './components/CantiereForm';
import OreForm from './components/OreForm';
import CantiereList from './components/CantiereList';
import BarraFiltri from './components/BarraFiltri';
import StoricoOreRecenti from './components/StoricoOreRecenti';
import { useState, useEffect } from 'react';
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
  const [cantieri, setCantieri] = useState<Cantiere[]>([]);

  const [oreLavorate, setOreLavorate] = useState<RegistroOre[]>([
    { id: 101, cantiereId: 1, operaio: 'Luca Bianchi (Muratore)', ore: 40, data: '2026-11-18' },
  ]);

  // --- STATI DI RICERCA E FILTRO ---
  const [testoRicerca, setTestoRicerca] = useState('');
  const [filtroStato, setFiltroStato] = useState('TUTTI');
  //--- FUNZIONI OPERATIVE (CRUD) ---
  const aggiungiCantiere = (nome: string, indirizzo: string, budgetOre: number) => {
    // Prepariamo il "pacco" da spedire (senza ID, ci pensa il database!)
    const nuovoCantiere = { nome, indirizzo, stato: 'IN_CORSO', budgetOre };

    fetch("http://localhost:8080/api/cantieri", {
      method: "POST", // Stiamo INVIANDO dati
      headers: {
        "Content-Type": "application/json", // Diciamo a Spring che gli mandiamo un JSON
      },
      body: JSON.stringify(nuovoCantiere), // Trasformiamo l'oggetto JS in testo JSON
    })
      .then((response) => response.json())
      .then((cantiereSalvatoDalDb) => {
        // Il server ci risponde con il cantiere salvato (che ora ha un VERO ID numerico)
        // Lo aggiungiamo alla lista di React per farlo apparire a schermo
        setCantieri([...cantieri, cantiereSalvatoDalDb]);
      })
      .catch((errore) => console.error("Errore nel salvataggio:", errore));
  };

  const aggiungiOre = (cantiereId: number, operaio: string, ore: number, data: string) => {

    const lavoro={cantiereId,operaio,ore,data};
    fetch('http://localhost:8080/api/registroOre',{
      method: "POST", // Stiamo INVIANDO dati
      headers: {
        "Content-Type": "application/json", // Diciamo a Spring che gli mandiamo un JSON
      },
      body: JSON.stringify(lavoro), // Trasformiamo l'oggetto JS in testo JSON
    })
        .then((response)=>response.json())
        .then((registroSalvatoDB)=>{
          setOreLavorate([...oreLavorate, registroSalvatoDB]);
        })

        .catch((errore) => console.error("Errore nel salvataggio:", errore))

  };

  const eliminaCantiere = (id: number) => {
    fetch(`http://localhost:8080/api/cantieri/${id}`, {
      method: "DELETE",
    })
      .then((response) => {
        if (response.status === 404) {
          alert("Errore 404: Cantiere non trovato sul server!");
          return;
        }
        if (response.ok) {
          setCantieri((attuali) => attuali.filter((c) => c.id !== id));
          setOreLavorate((attuali) => attuali.filter((o) => o.cantiereId !== id));
        }
      })
      .catch((errore) => console.error("Errore durante l'eliminazione:", errore));
  };

  const cambiaStato = (id: number, nuovoStato: 'IN_CORSO' | 'IN_RITARDO' | 'COMPLETATO') => {
    fetch(`http://localhost:8080/api/cantieri/${id}/stato?stato=${nuovoStato}`, {
      method: "PUT",
    })
      .then((response) => {
        if (response.status === 404) {
          alert("Errore 404: Cantiere non trovato sul server!");
          return null;
        }
        return response.json();
      })
      .then((cantiereAggiornato) => {
        if (cantiereAggiornato) {
          setCantieri((attuali) =>
            attuali.map((c) => (c.id === id ? cantiereAggiornato : c))
          );
        }
      })
      .catch((errore) => console.error("Errore nel cambio stato:", errore));
  };
  // --- CARICAMENTO DATI DAL BACKEND ---
  useEffect(() => {
    fetch("http://localhost:8080/api/cantieri")
      .then((response) => response.json())
      .then((dati) => {
        setCantieri(dati); // Mettiamo i dati veri nello stato di React
      })
      .catch((errore) => console.error("Errore di connessione:", errore));
  }, []); // L'array vuoto [] significa: "Fallo solo una volta all'avvio dell'app"

  useEffect(() => {
    fetch("http://localhost:8080/api/registroOre")
        .then((response) => response.json())
        .then((dati) => {
          setOreLavorate(dati); // Mettiamo i dati veri nello stato di React
        })
        .catch((errore) => console.error("Errore di connessione:", errore));
  }, []);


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
            {ruolo === 'OPERAIO' && <OreForm cantieri={cantieri} onAggiungiOre={aggiungiOre} oreLavorate={oreLavorate} />}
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