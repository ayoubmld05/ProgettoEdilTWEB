package it.unito.backend.controller;
import it.unito.backend.model.Cantiere;
import it.unito.backend.service.CantiereService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cantieri")
public class CantiereController {

    private final CantiereService service;

    public CantiereController(CantiereService service) {
        this.service = service;
    }

    @GetMapping
    public List<Cantiere> getCantieri() {
        return service.recuperaTutti();
    }
    // @PostMapping dice: "Ascolta le richieste POST" (quelle che inviano dati)
    @PostMapping
    // @RequestBody dice: "Prendi il JSON che arriva da React e trasformalo in un oggetto Java Cantiere"
    public Cantiere creaCantiere(@RequestBody Cantiere nuovoCantiere) {
        return service.salvaCantiere(nuovoCantiere);
    }
}