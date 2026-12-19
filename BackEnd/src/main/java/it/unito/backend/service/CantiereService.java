package it.unito.backend.service;

import it.unito.backend.model.Cantiere;
import it.unito.backend.repository.CantiereRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class CantiereService {

    private final CantiereRepository repository;

    public CantiereService(CantiereRepository repository) {
        this.repository = repository;
    }

    public List<Cantiere> recuperaTutti() {
        return repository.findAll();
    }

    public List<Cantiere> recuperaPerStato(String stato) {
        return repository.findByStato(stato);
    }

    public Optional<Cantiere> trovaPerId(Long id) {
        return repository.findById(id);
    }

    public Cantiere salvaCantiere(Cantiere nuovoCantiere) {
        return repository.save(nuovoCantiere);
    }

    public Cantiere recuperaPerNome(String nome){
        return repository.findByNome(nome);
    }
    public Optional<Cantiere> aggiornaStato(Long id, String nuovoStato) {
        Optional<Cantiere> cantiereTrovato = repository.findById(id);
        if (cantiereTrovato.isPresent()) {
            Cantiere c = cantiereTrovato.get();
            c.setStato(nuovoStato);
            return Optional.of(repository.save(c));
        }
        return Optional.empty();
    }

    public boolean eliminaCantiere(Long id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return true;
        }
        return false;
    }


    @PostConstruct
    public void init(){
        this.repository.save(new Cantiere("OFA","Dipartimento di informatica",
                "da fare",1000));
    }
}
