package it.unito.backend.service;

import it.unito.backend.model.Utente;
import it.unito.backend.repository.UtenteRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UtenteService {

    private final UtenteRepository repository;

    public UtenteService(UtenteRepository repository) {
        this.repository = repository;
    }

    public Optional<Utente> autentica(String username, String password) {
        if (username == null || password == null) {
            return Optional.empty();
        }
        return repository.findByUsername(username.trim())
                .filter(u -> u.getPassword().equals(password));
    }

    public Optional<Utente> trovaPerId(Long id) {
        return repository.findById(id);
    }
}
