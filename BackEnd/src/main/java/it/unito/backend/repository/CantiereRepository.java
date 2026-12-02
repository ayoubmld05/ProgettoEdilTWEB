package it.unito.backend.repository;
import it.unito.backend.model.Cantiere;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CantiereRepository extends JpaRepository<Cantiere, Long> {
}