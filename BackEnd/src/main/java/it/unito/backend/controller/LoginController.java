package it.unito.backend.controller;

import it.unito.backend.dto.LoginRequest;
import it.unito.backend.model.Utente;
import it.unito.backend.service.UtenteService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class LoginController {

    private final UtenteService utenteService;

    public LoginController(UtenteService utenteService) {
        this.utenteService = utenteService;
    }

    // POST /api/auth/login
    @PostMapping("/login")
    public ResponseEntity<Utente> login(@RequestBody LoginRequest request, HttpSession session) {
        Optional<Utente> utente = utenteService.autentica(request.username(), request.password());
        if (utente.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build(); // 401 credenziali errate
        }

        Utente trovato = utente.get();
        // Salviamo ID e ruolo nella sessione lato server (collegata al cookie JSESSIONID del browser)
        session.setAttribute("utenteId", trovato.getId());
        session.setAttribute("ruolo", trovato.getRuolo());

        // La password NON viene inviata grazie a @JsonIgnore su Utente
        return ResponseEntity.ok(trovato);
    }

    // POST /api/auth/logout
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpSession session) {
        session.invalidate(); // Distrugge la sessione lato server
        return ResponseEntity.noContent().build();
    }

    // GET /api/auth/me (verifica se esiste già una sessione attiva)
    @GetMapping("/me")
    public ResponseEntity<Utente> getUtenteCorrente(HttpSession session) {
        Object idObj = session.getAttribute("utenteId");
        if (!(idObj instanceof Long utenteId)) {
            return ResponseEntity.noContent().build();
        }

        Optional<Utente> utente = utenteService.trovaPerId(utenteId);
        if (utente.isEmpty()) {
            // Succede se il server è stato riavviato ma il browser ha tenuto il vecchio cookie
            session.invalidate();
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(utente.get());
    }
}
