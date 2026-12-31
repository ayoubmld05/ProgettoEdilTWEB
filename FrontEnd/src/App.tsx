import { useState, useEffect } from 'react';
import type {
  Cantiere,
  Fornitore,
  Materiale,
  NuovoOrdineMateriale,
  RegistroOre,
  UtenteLoggato
} from './types';

import LoginForm from './components/LoginForm';
import Navbar from './components/Navbar';
import DashboardStats from './components/DashboardStats';
import BudgetBar from './components/BudgetBar';
import CantiereForm from './components/CantiereForm';
import OreForm from './components/OreForm';
import CantiereList from './components/CantiereList';
import BarraFiltri from './components/BarraFiltri';
import StoricoOreRecenti from './components/StoricoOreRecenti';
import OrdineMaterialeForm from './components/OrdineMaterialeForm';

// Tipo locale riutilizzabile per gli stati ammessi di un cantiere
type StatoCantiere = 'IN_CORSO' | 'IN_RITARDO' | 'COMPLETATO';

// Costanti API centralizzate
// ATTENZIONE: verifica che in RegistroOreController.java il @RequestMapping sia "/api/ore"
// (se usi "/api/registroOre", cambia solo la riga API_ORE qui sotto)
const API_BASE_URL = 'http://localhost:8080/api';
const API_AUTH = `${API_BASE_URL}/auth`;
const API_CANTIERI = `${API_BASE_URL}/cantieri`;
const API_ORE = `${API_BASE_URL}/ore`;
const API_MATERIALI= `${API_BASE_URL}/materiali`;
const API_FORNITORI= `${API_BASE_URL}/fornitori`;
const API_ORDINI= `${API_BASE_URL}/ordini-materiale`


function App() {
  // --- STATO AUTENTICAZIONE ---
  const [utente, setUtente] = useState<UtenteLoggato | null>(null);
  const [controlloSessione, setControlloSessione] = useState<boolean>(true);
  // Derivato direttamente dall'utente autenticato (null se non loggato)
  const ruolo = utente?.ruolo ?? null;

  // --- STATI PRINCIPALI (dati provenienti dal DB H2 via Spring Boot) ---
  const [cantieri, setCantieri] = useState<Cantiere[]>([]);
  const [oreLavorate, setOreLavorate] = useState<RegistroOre[]>([]);
  const [fornitori,setFornitori]=useState<Fornitore[]>([]);
  const [materiali,setMateriali]=useState<Materiale[]>([]);
  const [,setOrdini]=useState<NuovoOrdineMateriale[]>([]);

  // --- STATI DI SUPPORTO UI ---
  const [caricamento, setCaricamento] = useState<boolean>(false);
  const [erroreServer, setErroreServer] = useState<string>('');

  // --- STATI DI RICERCA E FILTRO (Lifting State Up) ---
  // BarraFiltri li aggiorna -> App filtra -> CantiereList visualizza
  const [testoRicerca, setTestoRicerca] = useState<string>('');
  const [filtroStato, setFiltroStato] = useState<string>('TUTTI');

  // --- 1° EFFECT: CONTROLLO SESSIONE ALL'AVVIO ---
  useEffect(() => {
    let attivo = true;

    fetch(`${API_AUTH}/me`, { credentials: 'include' })
      .then((response) => {
        if (response.status === 200) {
          return response.json() as Promise<UtenteLoggato>;
        }
        return null; // 204 No Content: nessun utente loggato
      })
      .then((u) => {
        if (attivo) setUtente(u);
      })
      .catch((err) => {
        console.error('Errore verifica sessione:', err);
      })
      .finally(() => {
        if (attivo) setControlloSessione(false);
      });

    //funzione di cleanup, se una fetch è lenta e lo user cambia pagina, dunque il componente attuale viene smontato,
    //attivo fa si che il componente quando finalmente finisce le fetch non carica certi componenti o fa variazioni di stato
    // poichè si è passato ad un altro componente e non interessa più i risultati della fetch
    return () => {
      attivo = false;
    };
  }, []);

  // --- 2° EFFECT: CARICAMENTO DATI SOLO DOPO IL LOGIN ---
  useEffect(() => {
    if (!utente) {
      setCantieri([]);
      setOreLavorate([]);
      setErroreServer('');
      setCaricamento(false);
      return;
    }

    let attivo = true;
    setCaricamento(true);

    const caricaDati = async () => {
      try {
        const [datiCantieri, datiOre] = await Promise.all([
          fetch(API_CANTIERI, { credentials: 'include' }).then((response) => {
            if (!response.ok) {
              throw new Error(`Errore caricamento cantieri (HTTP ${response.status})`);
            }
            return response.json() as Promise<Cantiere[]>;
          }),
          fetch(API_ORE, { credentials: 'include' }).then((response) => {
            if (!response.ok) {
              throw new Error(`Errore caricamento ore (HTTP ${response.status})`);
            }
            return response.json() as Promise<RegistroOre[]>;
          }),
        ]);

        if (!attivo) return;
        setCantieri(datiCantieri);
        setOreLavorate(datiOre);
        setErroreServer('');

        if (ruolo === 'CAPO_CANTIERE') {
          const [datiMateriali, datiFornitori, datiOrdini] = await Promise.all([
            fetch(API_MATERIALI, { credentials: 'include' }).then((response) => {
              if (!response.ok) {
                throw new Error(`Errore caricamento materiali (HTTP ${response.status})`);
              }
              return response.json() as Promise<Materiale[]>;
            }),
            fetch(API_FORNITORI, { credentials: 'include' }).then((response) => {
              if (!response.ok) {
                throw new Error(`Errore caricamento fornitori (HTTP ${response.status})`);
              }
              return response.json() as Promise<Fornitore[]>;
            }),
            fetch(API_ORDINI, { credentials: 'include' }).then((response) => {
              if (!response.ok) {
                throw new Error(`Errore caricamento ordini (HTTP ${response.status})`);
              }
              return response.json() as Promise<NuovoOrdineMateriale[]>;
            }),
          ]);

          if (!attivo) return;
          setFornitori(datiFornitori);
          setMateriali(datiMateriali);
          setOrdini(datiOrdini);
        }
      } catch (errore: unknown) {
        if (!attivo) return;
        console.error('Errore durante il caricamento iniziale:', errore);
        setErroreServer(
          'Impossibile caricare i dati dal server (controlla che Spring Boot sia avviato su localhost:8080 e che le API richieste siano disponibili).'
        );
      } finally {
        if (attivo) setCaricamento(false);
      }
    };

    void caricaDati();

    return () => {
      attivo = false;
    };
  }, [utente]);

  // --- LOGOUT ---
  const gestisciLogout = () => {
    fetch(`${API_AUTH}/logout`, {
      method: 'POST',
      credentials: 'include',
    }).finally(() => {
      setUtente(null);
      setTestoRicerca('');
      setFiltroStato('TUTTI');
    });
  };

  // --- OPERAZIONI CRUD VERSO IL BACKEND ---

  // 1. CREA CANTIERE (POST /api/cantieri -> @RequestBody)
  const aggiungiCantiere = (nome: string, indirizzo: string, budgetOre: number) => {
    setErroreServer('');

    const nuovoCantiere = {
      nome,
      indirizzo,
      stato: 'IN_CORSO' as StatoCantiere,
      budgetOre,
    };

    fetch(API_CANTIERI, {
      method: 'POST',
      credentials: 'include', // Indispensabile per inviare il cookie JSESSIONID
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(nuovoCantiere),
    })
      .then((response) => {
        if (response.status === 401) {
          setErroreServer('Non autorizzato (401): solo il CEO può creare nuovi cantieri.');
          return null;
        }
        if (!response.ok) {
          setErroreServer(`Errore nel salvataggio del cantiere (HTTP ${response.status}).`);
          return null;
        }
        return response.json() as Promise<Cantiere>;
      })
      .then((cantiereSalvatoDalDb: Cantiere | null) => {
        if (cantiereSalvatoDalDb) {
          setCantieri((attuali) => [...attuali, cantiereSalvatoDalDb]);
        }
      })
      .catch((errore: unknown) => {
        console.error('Errore di rete nel salvataggio del cantiere:', errore);
        setErroreServer('Errore di connessione al server durante la creazione del cantiere.');
      });
  };

  // 2. REGISTRA ORE LAVORATE (POST /api/ore -> @RequestBody)
  const aggiungiOre = (cantiereId: number, operaio: string, ore: number, data: string) => {
    setErroreServer('');

    const nuovoRegistro = { cantiereId, operaio, ore, data };

    fetch(API_ORE, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(nuovoRegistro),
    })
      .then((response) => {
        if (response.status === 401) {
          setErroreServer('Non autorizzato (401): solo un Operaio può registrare ore.');
          return null;
        }
        if (response.status === 404) {
          setErroreServer('Errore 404: il cantiere selezionato non esiste più sul server.');
          return null;
        }
        if (response.status === 400) {
          setErroreServer('Impossibile registrare ore: il cantiere è completato o i dati non sono validi.');
          return null;
        }
        if (!response.ok) {
          setErroreServer(`Errore nel salvataggio delle ore (HTTP ${response.status}).`);
          return null;
        }
        return response.json() as Promise<RegistroOre>;
      })
      .then((registroSalvato: RegistroOre | null) => {
        if (registroSalvato) {
          setOreLavorate((attuali) => [...attuali, registroSalvato]);
        }
      })
      .catch((errore: unknown) => {
        console.error('Errore di rete nel salvataggio ore:', errore);
        setErroreServer('Errore di connessione al server durante la registrazione delle ore.');
      });
  };

  const creaOrdine = (ordine: NuovoOrdineMateriale) => {

    setErroreServer('');
    const nuovoOrdine=ordine;
    fetch(API_ORDINI,{
      method: "POST",
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(nuovoOrdine),
    })
        .then((response)=>{
          if (response.status === 401) {
            setErroreServer('Non autorizzato (401): solo un CapoCantiere può registrare Ordini.');
            return null;
          }
          if (response.status === 400) {
            return response.text().then((dettaglio) => {
              setErroreServer(dettaglio || 'Impossibile creare l’ordine: dati non validi.');
              return null;
            });
          }
          if (response.status === 404) {
            return response.text().then((dettaglio) => {
              setErroreServer(dettaglio || 'Cantiere, fornitore o materiale non trovato.');
              return null;
            });
          }
          if (response.status === 403) {
            setErroreServer('Non autorizzato (403): il ruolo corrente non può creare ordini.');
            return null;
          }
          if (!response.ok) {
            setErroreServer(`Errore nel salvataggio dell'ordine (HTTP ${response.status}).`);
            return null;
          }
          return response.json() as Promise<NuovoOrdineMateriale>;
        })
        .then((nuovoOrdine: NuovoOrdineMateriale|null)=>{

          if(nuovoOrdine){
            setOrdini((ordini) => [...ordini, nuovoOrdine])
          }

        })
        .catch((errore:unknown)=>{
          console.error('Errore di rete nel salvataggio ordine:', errore);
          setErroreServer('Errore di connessione al server durante la registrazione del ordine.');
        });
  };

  // 3. ELIMINA CANTIERE (DELETE /api/cantieri/{id} -> @PathVariable)
  const eliminaCantiere = (id: number) => {
    setErroreServer('');

    fetch(`${API_CANTIERI}/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    })
      .then((response) => {
        if (response.status === 404) {
          setErroreServer('Errore 404: cantiere non trovato sul server.');
          return;
        }
        if (response.status === 401) {
          setErroreServer('Non autorizzato (401): solo il CEO può eliminare un cantiere.');
          return;
        }
        if (!response.ok) {
          setErroreServer(`Errore durante l'eliminazione del cantiere (HTTP ${response.status}).`);
          return;
        }
        setCantieri((attuali) => attuali.filter((c) => c.id !== id));
        setOreLavorate((attuali) => attuali.filter((o) => o.cantiereId !== id));
      })
      .catch((errore: unknown) => {
        console.error("Errore di rete durante l'eliminazione:", errore);
        setErroreServer("Errore di connessione al server durante l'eliminazione del cantiere.");
      });
  };

  // 4. CAMBIA STATO CANTIERE (PUT /api/cantieri/{id}/stato?stato=... -> @PathVariable + @RequestParam)
  const cambiaStato = (id: number, nuovoStato: StatoCantiere) => {
    setErroreServer('');

    fetch(`${API_CANTIERI}/${id}/stato?stato=${encodeURIComponent(nuovoStato)}`, {
      method: 'PUT',
      credentials: 'include',
    })
      .then((response) => {
        if (response.status === 404) {
          setErroreServer('Errore 404: cantiere non trovato sul server.');
          return null;
        }
        if (response.status === 401) {
          setErroreServer('Non autorizzato (401): solo il Capo Cantiere può cambiare lo stato.');
          return null;
        }
        if (!response.ok) {
          setErroreServer(`Errore durante il cambio di stato (HTTP ${response.status}).`);
          return null;
        }
        return response.json() as Promise<Cantiere>;
      })
      .then((cantiereAggiornato: Cantiere | null) => {
        if (cantiereAggiornato) {
          setCantieri((attuali) =>
            attuali.map((c) => (c.id === id ? cantiereAggiornato : c))
          );
        }
      })
      .catch((errore: unknown) => {
        console.error('Errore di rete nel cambio stato:', errore);
        setErroreServer('Errore di connessione al server durante il cambio di stato.');
      });
  };

  // --- STATO DERIVATO: FILTRO CANTIERI ---
  const cantieriFiltrati = cantieri.filter((cantiere) => {
    const nomeSoddisfaRicerca = cantiere.nome
      .toLowerCase()
      .includes(testoRicerca.toLowerCase());
    const statoSoddisfaRicerca =
      filtroStato === 'TUTTI' || cantiere.stato === filtroStato;
    return nomeSoddisfaRicerca && statoSoddisfaRicerca;
  });

  // --- RETURN CONDIZIONALI (vanno SEMPRE dopo tutti gli hook e prima della dashboard) ---
  if (controlloSessione) {
    return (
      <div className="bg-light min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-muted fw-semibold">Verifica sessione in corso...</div>
      </div>
    );
  }

  if (!utente || !ruolo) {
    return <LoginForm onLoginSuccess={setUtente} />;
  }

  // --- INTERFACCIA GRAFICA PRINCIPALE ---
  return (
    <div className="bg-light min-vh-100 pb-5">
      <Navbar utente={utente} onLogout={gestisciLogout} />

      <div className="container mt-4">
        {erroreServer && (
          <div
            className="alert alert-danger d-flex justify-content-between align-items-center shadow-sm mb-4"
            role="alert"
          >
            <span>⚠️ {erroreServer}</span>
            <button
              type="button"
              className="btn-close"
              aria-label="Chiudi avviso"
              onClick={() => setErroreServer('')}
            />
          </div>
        )}

        <DashboardStats cantieri={cantieri} oreLavorate={oreLavorate} />
        <BudgetBar cantieri={cantieri} oreLavorate={oreLavorate} />

        <div className="row">
          {/* Colonna Sinistra: form operativi in base al ruolo + storico */}
          <div className="col-lg-4">
            {ruolo === 'CEO' && (
              <CantiereForm onAggiungiCantiere={aggiungiCantiere} />
            )}

            {/* Se in OreForm.tsx non hai aggiunto la prop oreLavorate, rimuovila qui sotto */}
            {ruolo === 'OPERAIO' && (
              <OreForm
                cantieri={cantieri}
                onAggiungiOre={aggiungiOre}
                oreLavorate={oreLavorate}
              />
            )}

            {ruolo === 'CAPO_CANTIERE' && (
              <>
                <OrdineMaterialeForm
                  cantieri={cantieri}
                  fornitori={fornitori}
                  materiali={materiali}
                  onCreaOrdine={creaOrdine}
                />
                <div className="alert alert-info shadow-sm mb-4">
                  🦺 <strong>Pannello Capo Cantiere:</strong> Usa i controlli a destra
                  per gestire l'avanzamento lavori.
                </div>
              </>
            )}

            <StoricoOreRecenti oreLavorate={oreLavorate} cantieri={cantieri} />
          </div>

          {/* Colonna Destra: barra filtri + lista cantieri filtrati */}
          <div className="col-lg-8">
            <BarraFiltri
              testoRicerca={testoRicerca}
              onCambiaTesto={setTestoRicerca}
              filtroStato={filtroStato}
              onCambiaFiltroStato={setFiltroStato}
            />

            {caricamento ? (
              <div className="alert alert-light text-center shadow-sm border">
                Caricamento dati dal server in corso...
              </div>
            ) : (
              <CantiereList
                cantieri={cantieriFiltrati}
                oreLavorate={oreLavorate}
                ruolo={ruolo}
                onElimina={eliminaCantiere}
                onCambiaStato={cambiaStato}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
