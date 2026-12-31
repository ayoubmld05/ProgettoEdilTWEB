package it.unito.backend.model;
import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.util.ArrayList;
import java.util.List;

@Entity
public class Cantiere {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nome;
    private String indirizzo;
    private String stato;
    private int budgetOre;

    @JsonIgnore
    //mapped by indica che la relazione è definita dall'attributo cantiere all esterno
    @OneToMany(mappedBy = "cantiere", cascade = CascadeType.REMOVE, orphanRemoval = true)
    private List<RegistroOre> registriOre = new ArrayList<>();


    public Cantiere() {}

    public Cantiere(String nome, String indirizzo, String stato, int budgetOre) {
        this.nome = nome;
        this.indirizzo = indirizzo;
        this.stato = stato;
        this.budgetOre = budgetOre;
    }

    public Long getId() { return id; }

    public void setId(Long id) { this.id = id; }



    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getIndirizzo() { return indirizzo; }
    public void setIndirizzo(String indirizzo) { this.indirizzo = indirizzo; }
    public String getStato() { return stato; }
    public void setStato(String stato) { this.stato = stato; }
    public int getBudgetOre() { return budgetOre; }
    public void setBudgetOre(int budgetOre) { this.budgetOre = budgetOre; }
}