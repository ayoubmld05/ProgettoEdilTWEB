package it.unito.backend.controller;

import it.unito.backend.dto.LoginRequest;
import it.unito.backend.model.Utente;
import it.unito.backend.service.UtenteService;
import jakarta.servlet.http.HttpServletRequest;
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


    public ResponseEntity<Utente> login(@RequestBody LoginRequest request, HttpServletRequest trySession) {
        Optional<Utente> utente = utenteService.autentica(request.username(), request.password());
        if (utente.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build(); // 401 credenziali errate
        }

        Utente trovato = utente.get();
        HttpSession session=trySession.getSession();
        // Salviamo ID e ruolo nella sessione lato server (collegata al cookie JSESSIONID del browser)
        session.setAttribute("utenteId", trovato.getId());
        session.setAttribute("ruolo", trovato.getRuolo());

        // La password NON viene inviata grazie a @JsonIgnore su Utente
        return ResponseEntity.ok(trovato);
    }

    // POST /api/auth/logout
    @PostMapping("/logout")

    //quando mettiamo nei parametri HttpSession Spring crea in automatico una sessione
    //in questo caso di logout il browser manda il cookie e il server side identifica la sessione
    //usata, dunque non ne crea una nuova ma gestisce quella passata
    public ResponseEntity<Void> logout(HttpSession session) {
        session.invalidate(); // Distrugge la sessione lato server
        return ResponseEntity.noContent().build();
    }

    // GET /api/auth/me (verifica se esiste già una sessione attiva)
    @GetMapping("/me")
    public ResponseEntity<Utente> getUtenteCorrente(HttpServletRequest request) {

       HttpSession session= request.getSession(false);
        if(session==null){
           return ResponseEntity.noContent().build();
        }
        Long userId = (Long) session.getAttribute("utenteId");
        if (userId == null) {
            return ResponseEntity.noContent().build();
        }

        Optional<Utente> utente = utenteService.trovaPerId(userId);
        if (utente.isEmpty()) {
            // Succede se il server è stato riavviato ma il browser ha tenuto il vecchio cookie
            session.invalidate();
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(utente.get());
    }
}
