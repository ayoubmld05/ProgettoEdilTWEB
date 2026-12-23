package it.unito.backend.controller;

import it.unito.backend.model.Cantiere;
import it.unito.backend.model.RegistroOre;
import it.unito.backend.service.RegistroOreService;

import org.springframework.data.repository.query.Param;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/registroOre")
public class RegistroOreController {

    private final RegistroOreService service;

    public RegistroOreController(RegistroOreService service) {
        this.service = service;
    }

    @GetMapping
    public List<RegistroOre> getRegistri(){
       return service.recuperaTutti();
    }
    // GET /api/registroOre/5 (Path Variable)
   @GetMapping("/{id}")
   public ResponseEntity<RegistroOre> getRegistroOreById(@RequestParam long id){
      Optional<RegistroOre> registro= service.trovaPerId(id);
       if (registro.isPresent()) {
           return ResponseEntity.ok(registro.get());
       }
       return ResponseEntity.notFound().build(); // Risponde 404!
   }
    // GET /api/registroOre/cantiere/1 (Path distinto, nessun conflitto)
    @GetMapping("/cantiere/{idCantiere}")
    public List<RegistroOre> getRegistroOreById(@RequestParam Long id){
       return service.trovaPeridCantiere(id);
    }

    @PostMapping
    public RegistroOre createRegistroOre(@RequestBody RegistroOre register){
       return service.salvaRegistroOre(register);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminaRegistroOre(@PathVariable Long id) {
        boolean eliminato = service.eliminaRegistroOre(id);
        if (eliminato) {
            return ResponseEntity.noContent().build(); // Risponde 204 (Eliminato con successo)
        }
        return ResponseEntity.notFound().build(); // Risponde 404!
    }





}
