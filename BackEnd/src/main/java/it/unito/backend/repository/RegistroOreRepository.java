package it.unito.backend.repository;

import it.unito.backend.model.RegistroOre;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RegistroOreRepository extends JpaRepository<RegistroOre,Long> {

    List<RegistroOre> findAllByIdCantiere(Long idCantiere);

    List<RegistroOre> findAllByOperaio(String operaio);
}
