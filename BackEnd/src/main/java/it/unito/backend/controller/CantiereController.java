package it.unito.backend.controller;

import it.unito.backend.config.AuthHelper;
import it.unito.backend.model.Cantiere;
import it.unito.backend.model.RuoloUtente;
import it.unito.backend.service.CantiereService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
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

    // ROUTE 1: GET /api/cantieri oppure GET /api/cantieri?stato=IN_RITARDO (Query String)
    @GetMapping
    public ResponseEntity<List<Cantiere>> getCantieri(
            @RequestParam(required = false) String stato,
            HttpSession session) {
        if (!AuthHelper.isAutenticato(session)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        if (stato != null && !stato.isEmpty()) {
            return ResponseEntity.ok(service.recuperaPerStato(stato));
        }
        return ResponseEntity.ok(service.recuperaTutti());
    }

    // ROUTE 2: GET /api/cantieri/{id} (Path Variable + 404)
    @GetMapping("/{id}")
    public ResponseEntity<Cantiere> getCantiereById(@PathVariable Long id, HttpSession session) {
        if (!AuthHelper.isAutenticato(session)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Optional<Cantiere> cantiere = service.trovaPerId(id);
        if (cantiere.isPresent()) {
            return ResponseEntity.ok(cantiere.get());
        }
        return ResponseEntity.notFound().build();
    }

    // ROUTE 3: POST /api/cantieri (Request Body - solo CEO)
    @PostMapping
    public ResponseEntity<Cantiere> creaCantiere(
            @RequestBody Cantiere nuovoCantiere,
            HttpSession session) {
        if (!AuthHelper.haRuolo(session, RuoloUtente.CEO)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(service.salvaCantiere(nuovoCantiere));
    }

    // ROUTE 4: PUT /api/cantieri/{id}/stato?stato=COMPLETATO (solo CAPO_CANTIERE)
    @PutMapping("/{id}/stato")
    public ResponseEntity<Cantiere> aggiornaStato(
            @PathVariable Long id,
            @RequestParam String stato,
            HttpSession session) {
        // Controllo PRIMA di toccare il database!
        if (!AuthHelper.haRuolo(session, RuoloUtente.CAPO_CANTIERE)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Optional<Cantiere> aggiornato = service.aggiornaStato(id, stato);
        if (aggiornato.isPresent()) {
            return ResponseEntity.ok(aggiornato.get());
        }
        return ResponseEntity.notFound().build();
    }

    // ROUTE 5: DELETE /api/cantieri/{id} (solo CEO)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminaCantiere(@PathVariable Long id, HttpSession session) {
        // Controllo PRIMA di cancellare dal database!
        if (!AuthHelper.haRuolo(session, RuoloUtente.CEO)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        boolean eliminato = service.eliminaCantiere(id);
        if (eliminato) {
            return ResponseEntity.noContent().build(); // 204 No Content
        }
        return ResponseEntity.notFound().build(); // 404 Not Found
    }
}
