package it.unito.backend.config;
import it.unito.backend.model.Cantiere;
import it.unito.backend.model.RegistroOre;
import it.unito.backend.model.RuoloUtente;
import it.unito.backend.model.Utente;
import it.unito.backend.repository.CantiereRepository;
import it.unito.backend.repository.RegistroOreRepository;
import it.unito.backend.repository.UtenteRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;


@Component
public class DataLoader implements CommandLineRunner {
    private final UtenteRepository utenteRepo;

    private final CantiereRepository cantiereRepo;
    private final RegistroOreRepository oreRepo;

    public DataLoader(
            CantiereRepository cantiereRepo,
            RegistroOreRepository oreRepo,
            UtenteRepository utenteRepo
    ) {
        this.cantiereRepo = cantiereRepo;
        this.oreRepo = oreRepo;
        this.utenteRepo = utenteRepo;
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

    }
}
