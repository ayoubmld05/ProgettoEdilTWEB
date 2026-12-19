package it.unito.backend.repository;
import it.unito.backend.model.Cantiere;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CantiereRepository extends JpaRepository<Cantiere, Long> {
    // Magia Spring Data JPA: traduce automaticamente in "SELECT * FROM cantiere WHERE stato = ?"
    List<Cantiere> findByStato(String stato);

    Cantiere findByNome(String nome);
}