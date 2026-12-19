package it.unito.backend.controller;

import it.unito.backend.model.Cantiere;
import it.unito.backend.model.RegistroOre;
import it.unito.backend.service.CantiereService;
import it.unito.backend.service.RegistroOreService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/cantieri")
public class CantiereController {

    private final CantiereService service;


    public CantiereController(CantiereService service) {
        this.service = service;
    }

    // ROUTE 1: GET /api/cantieri  oppure  GET /api/cantieri?stato=IN_RITARDO (Query String!)
    @GetMapping
    public List<Cantiere> getCantieri(@RequestParam(required = false) String stato) {
        if (stato != null && !stato.isEmpty()) {
            return service.recuperaPerStato(stato);
        }
        return service.recuperaTutti();
    }

    // ROUTE 2: GET /api/cantieri/{id} (Path Variable + 404 Not Found!)
    @GetMapping("/{id}")
    public ResponseEntity<Cantiere> getCantiereById(@PathVariable Long id) {
        Optional<Cantiere> cantiere = service.trovaPerId(id);
        if (cantiere.isPresent()) {
            return ResponseEntity.ok(cantiere.get());
        }
        return ResponseEntity.notFound().build(); // Risponde 404!
    }

    // ROUTE 3: POST /api/cantieri (Request Body!)
    @PostMapping
    public Cantiere creaCantiere(@RequestBody Cantiere nuovoCantiere) {
        return service.salvaCantiere(nuovoCantiere);
    }

    // ROUTE 4: PUT /api/cantieri/{id}/stato?stato=COMPLETATO (Path Variable + Query String!)
    @PutMapping("/{id}/stato")
    public ResponseEntity<Cantiere> aggiornaStato(
            @PathVariable Long id,
            @RequestParam String stato) {
        Optional<Cantiere> aggiornato = service.aggiornaStato(id, stato);
        if (aggiornato.isPresent()) {
            return ResponseEntity.ok(aggiornato.get());
        }
        return ResponseEntity.notFound().build(); // Risponde 404 se l'ID non esiste!
    }

    // ROUTE 5: DELETE /api/cantieri/{id} (Path Variable + 404 Not Found!)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminaCantiere(@PathVariable Long id) {
        boolean eliminato = service.eliminaCantiere(id);
        if (eliminato) {

            return ResponseEntity.noContent().build(); // Risponde 204 (Eliminato con successo)
        }
        return ResponseEntity.notFound().build(); // Risponde 404!
    }
}
