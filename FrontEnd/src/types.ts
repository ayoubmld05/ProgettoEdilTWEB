// I tre ruoli previsti dal nostro sistema di Login
export type RuoloUtente = 'CEO' | 'CAPO_CANTIERE' | 'OPERAIO';

// Com'è fatto un singolo Cantiere
export type Cantiere = {
  id: number;
  nome: string;          // Es. "Ristrutturazione Palazzo Reale"
  indirizzo: string;     // Es. "Via Roma 15, Torino"
  stato: 'IN_CORSO' | 'IN_RITARDO' | 'COMPLETATO';
  budgetOre: number;     // Ore massime previste per il progetto
};

// Com'è fatta una singola registrazione di ore (per il 2° Form POST)
export type RegistroOre = {
  id: number;
  cantiereId: number;    // Collega queste ore a un cantiere specifico
  operaio: string;       // Es. "Marco Rossi (Muratore)"
  ore: number;           // Es. 8
  data: string;          // Es. "2026-11-19"
};

export type Fornitore = {
  id: number;
  ragioneSociale: string;
  contatti: string | null;
  partitaIva: string | null;
  note: string | null;
};

export type Materiale = {
  id: number;
  nome: string;
  descrizione: string | null;
  unitaMisura: string;
};

export type StatoOrdineMateriale =
  | 'RICHIESTO'
  | 'ORDINATO'
  | 'CONSEGNATO'
  | 'ANNULLATO';

export type NuovoOrdineMateriale = {
  cantiere: Cantiere;
  fornitore: { id: number };
  materiale: { id: number };
  quantita: number;
  prezzoUnitario: number;
  dataPrevista: string;
  stato: StatoOrdineMateriale;
};

export type UtenteLoggato = {
  id: number;
  username: string;
  nomeCompleto: string;
  ruolo: RuoloUtente;
};
