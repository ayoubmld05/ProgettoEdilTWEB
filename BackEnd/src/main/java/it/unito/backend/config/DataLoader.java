package it.unito.backend.config;
import it.unito.backend.model.Cantiere;
import it.unito.backend.model.Fornitore;
import it.unito.backend.model.Materiale;
import it.unito.backend.model.OrdineMateriale;
import it.unito.backend.model.RegistroOre;
import it.unito.backend.model.RuoloUtente;
import it.unito.backend.model.StatoOrdineMateriale;
import it.unito.backend.model.Utente;
import it.unito.backend.repository.CantiereRepository;
import it.unito.backend.repository.FornitoreRepository;
import it.unito.backend.repository.MaterialeRepository;
import it.unito.backend.repository.OrdineMaterialeRepository;
import it.unito.backend.repository.RegistroOreRepository;
import it.unito.backend.repository.UtenteRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Component
public class DataLoader implements CommandLineRunner {
    private final UtenteRepository utenteRepo;

    private final CantiereRepository cantiereRepo;
    private final RegistroOreRepository oreRepo;
    private final FornitoreRepository fornitoreRepo;
    private final MaterialeRepository materialeRepo;
    private final OrdineMaterialeRepository ordineRepo;

    public DataLoader(
            CantiereRepository cantiereRepo,
            RegistroOreRepository oreRepo,
            UtenteRepository utenteRepo,
            FornitoreRepository fornitoreRepo,
            MaterialeRepository materialeRepo,
            OrdineMaterialeRepository ordineRepo
    ) {
        this.cantiereRepo = cantiereRepo;
        this.oreRepo = oreRepo;
        this.utenteRepo = utenteRepo;
        this.fornitoreRepo = fornitoreRepo;
        this.materialeRepo = materialeRepo;
        this.ordineRepo = ordineRepo;
    }

    @Override
    public void run(String... args) {
        if (cantiereRepo.count() == 0) {
            Cantiere c1 = new Cantiere();
            c1.setNome("Residenze Parco Dora");
            c1.setIndirizzo("Corso Umbria 42, Torino");
            c1.setStato("IN_CORSO");
            c1.setBudgetOre(500);
            c1 = cantiereRepo.save(c1);

            Cantiere c2 = new Cantiere();
            c2.setNome("Consolidamento Ponte Po");
            c2.setIndirizzo("Lungopo Diaz 10, Torino");
            c2.setStato("IN_RITARDO");
            c2.setBudgetOre(300);
            cantiereRepo.save(c2);

            RegistroOre r1 = new RegistroOre();
            r1.setCantiereId(c1.getId());
            r1.setOperaio("Luca Bianchi (Muratore)");
            r1.setOre(40);
            r1.setCantiere(c1);
            r1.setData(java.sql.Date.valueOf("2026-12-18"));
            oreRepo.save(r1);
        }
        if (utenteRepo.count() == 0) {
            utenteRepo.save(new Utente("ceo", "ceo123", "Giulia Conti", RuoloUtente.CEO));
            utenteRepo.save(new Utente("capo", "capo123", "Marco Rossi", RuoloUtente.CAPO_CANTIERE));
            utenteRepo.save(new Utente("operaio", "operaio123", "Luca Bianchi", RuoloUtente.OPERAIO));
        }

        if (fornitoreRepo.count() == 0) {
            fornitoreRepo.saveAll(List.of(
                    new Fornitore(
                            "Edilizia Piemonte S.r.l.",
                            "ordini@ediliziapiemonte.example, 011 555 0101",
                            "IT12345678901",
                            "Fornitore di materiali da costruzione"
                    ),
                    new Fornitore(
                            "Ferramenta Dora S.p.A.",
                            "commerciale@ferramentadora.example, 011 555 0102",
                            "IT10987654321",
                            "Ferramenta e attrezzature"
                    )
            ));
        }

        if (materialeRepo.count() == 0) {
            materialeRepo.saveAll(List.of(
                    new Materiale("Cemento", "Cemento per uso strutturale", "sacco"),
                    new Materiale("Mattoni", "Mattoni pieni per muratura", "pezzo"),
                    new Materiale("Tondini in acciaio", "Acciaio per armatura", "kg")
            ));
        }

        if (ordineRepo.count() == 0) {
            List<Cantiere> cantieri = cantiereRepo.findAll();
            List<Fornitore> fornitori = fornitoreRepo.findAll();
            List<Materiale> materiali = materialeRepo.findAll();

            if (!cantieri.isEmpty() && fornitori.size() >= 2 && materiali.size() >= 2) {
                OrdineMateriale ordineCemento = new OrdineMateriale();
                ordineCemento.setCantiere(cantieri.get(0));
                ordineCemento.setFornitore(fornitori.get(0));
                ordineCemento.setMateriale(materiali.get(0));
                ordineCemento.setQuantita(new BigDecimal("50.000"));
                ordineCemento.setPrezzoUnitario(new BigDecimal("6.50"));
                ordineCemento.setDataPrevista(LocalDate.now().plusDays(7));
                ordineCemento.setStato(StatoOrdineMateriale.ORDINATO);

                OrdineMateriale ordineMattoni = new OrdineMateriale();
                ordineMattoni.setCantiere(cantieri.get(0));
                ordineMattoni.setFornitore(fornitori.get(1));
                ordineMattoni.setMateriale(materiali.get(1));
                ordineMattoni.setQuantita(new BigDecimal("1000.000"));
                ordineMattoni.setPrezzoUnitario(new BigDecimal("0.80"));
                ordineMattoni.setDataPrevista(LocalDate.now().plusDays(14));
                ordineMattoni.setStato(StatoOrdineMateriale.RICHIESTO);

                ordineRepo.saveAll(List.of(ordineCemento, ordineMattoni));
            }
        }
    }
}
