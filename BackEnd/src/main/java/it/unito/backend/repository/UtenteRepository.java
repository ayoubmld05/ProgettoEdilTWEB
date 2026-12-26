package it.unito.backend.repository;

import it.unito.backend.model.Utente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UtenteRepository extends JpaRepository<Utente, Long> {
    // Spring genera automaticamente: SELECT * FROM utenti WHERE username = ?
    Optional<Utente> findByUsername(String username);

    boolean existsByUsername(String username);
}
