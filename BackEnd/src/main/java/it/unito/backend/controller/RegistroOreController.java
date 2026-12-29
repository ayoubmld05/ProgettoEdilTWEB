package it.unito.backend.controller;

import it.unito.backend.model.RegistroOre;
import it.unito.backend.service.RegistroOreService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/ore")
public class RegistroOreController {

    private final RegistroOreService service;

    public RegistroOreController(RegistroOreService service) {
        this.service = service;
    }

    // ROUTE 6: GET /api/ore
    @GetMapping
    public ResponseEntity<List<RegistroOre>> getRegistri() {
        return ResponseEntity.ok(service.recuperaTutti());
    }

    // ROUTE 7: GET /api/ore/5 (Path Variable + 404)
    @GetMapping("/{id}")
    public ResponseEntity<RegistroOre> getRegistroOreById(@PathVariable Long id) {
        Optional<RegistroOre> registro = service.trovaPerId(id);
        if (registro.isPresent()) {
            return ResponseEntity.ok(registro.get());
        }
        return ResponseEntity.notFound().build();
    }

    // ROUTE 8: GET /api/ore/cantiere/1 (Path distinto + Path Variable)
    @GetMapping("/cantiere/{idCantiere}")
    public ResponseEntity<List<RegistroOre>> getRegistroOreByCantiere(@PathVariable Long idCantiere) {
        return ResponseEntity.ok(service.trovaPeridCantiere(idCantiere));
    }

    // ROUTE 9: POST /api/ore (solo OPERAIO)
    @PostMapping
    public ResponseEntity<RegistroOre> createRegistroOre(@RequestBody RegistroOre register) {
        try {
            return ResponseEntity.ok(service.salvaRegistroOre(register));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build(); // 400: dati non validi o cantiere COMPLETATO
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build(); // 404: cantiere inesistente
        }
    }

    // ROUTE 10: DELETE /api/ore/{id} (solo CEO o OPERAIO)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminaRegistroOre(@PathVariable Long id) {
        boolean eliminato = service.eliminaRegistroOre(id);
        if (eliminato) {
            return ResponseEntity.noContent().build(); // 204 No Content
        }
        return ResponseEntity.notFound().build(); // 404 Not Found
    }
}
