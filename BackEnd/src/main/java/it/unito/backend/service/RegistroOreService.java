package it.unito.backend.service;

import it.unito.backend.model.Cantiere;
import it.unito.backend.model.RegistroOre;
import it.unito.backend.repository.CantiereRepository;
import it.unito.backend.repository.RegistroOreRepository;
import jakarta.annotation.PostConstruct;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;
import java.util.Optional;

@Service
public class RegistroOreService {

    private final RegistroOreRepository repository;
    private final CantiereRepository cantiereRepository;

    public RegistroOreService(RegistroOreRepository repository, CantiereRepository cantiereRepository) {
        this.repository = repository;
        this.cantiereRepository = cantiereRepository;
    }
    public Optional<RegistroOre> trovaPerId(Long id) {
        return repository.findById(id);
    }

    public List<RegistroOre> trovaPeridCantiere(Long idCantiere){
        return this.repository.findAllByIdCantiere(idCantiere);
    }

    public List<RegistroOre> recuperaTutti(){
        return this.repository.findAll();
    }

    @Transactional
    public RegistroOre salvaRegistroOre(RegistroOre nuovoRegistro) {
        Long cantiereId = nuovoRegistro.getCantiereId();
        if (cantiereId == null) {
            throw new IllegalArgumentException("cantiereId è obbligatorio");
        }

        Cantiere cantiere = cantiereRepository.findById(cantiereId)
                .orElseThrow(() -> new EntityNotFoundException("Cantiere non trovato: " + cantiereId));
        nuovoRegistro.setCantiere(cantiere);
        return repository.save(nuovoRegistro);
    }

    public boolean eliminaRegistroOre(Long id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return true;
        }
        return false;
    }

    public List<RegistroOre> trovaPerOperaio(String operaio){
        return this.repository.findAllByOperaio(operaio);
    }

    @PostConstruct
    public void init() {
        Cantiere c = cantiereRepository.findByNome("OFA");
        if (c != null) {
            salvaRegistroOre(new RegistroOre(c.getId(), "Fede", 8, new Date()));
        }
    }

}
