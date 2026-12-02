package it.unito.backend.model;
import jakarta.persistence.*;

@Entity
public class Cantiere {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nome;
    private String indirizzo;
    private String stato;
    private int budgetOre;

    public Cantiere() {}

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