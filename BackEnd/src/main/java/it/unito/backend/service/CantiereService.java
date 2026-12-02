package it.unito.backend.service;
import it.unito.backend.model.Cantiere;
import it.unito.backend.repository.CantiereRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CantiereService {

    private final CantiereRepository repository;

    public CantiereService(CantiereRepository repository) {
        this.repository = repository;
    }

    public List<Cantiere> recuperaTutti() {
        return repository.findAll();
    }
    // Metodo per salvare un nuovo cantiere
    public Cantiere salvaCantiere(Cantiere nuovoCantiere) {
        // Il cuoco passa il cantiere al magazziniere che lo salva nel database
        // .save() è un altro comando magico regalato dal Repository!
        return repository.save(nuovoCantiere);
    }
}