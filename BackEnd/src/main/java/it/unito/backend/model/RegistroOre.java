package it.unito.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.util.Date;

@Entity
public class RegistroOre {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "id_cantiere", insertable = false, updatable = false)
    private Long idCantiere;

    private String operaio;

    private int ore;

    private Date data;

    @JsonIgnore
    @ManyToOne
   // la colonna id_cantiere nomimata da noi fa riferimento alla chiave primaria dell oggetto cantiere
    @JoinColumn(name = "id_cantiere", nullable = false)
    private Cantiere cantiere;

    public RegistroOre(Long idCantiere, String operaio, int ore, Date data) {
        this.idCantiere = idCantiere;
        this.operaio = operaio;
        this.ore = ore;
        this.data = data;
    }

    public RegistroOre() {

    }

    public Long getId() {
        return id;
    }

    public Long getCantiereId() {
        return cantiere != null ? cantiere.getId() : idCantiere;
    }

    public void setCantiereId(Long cantiereId) {
        this.idCantiere = cantiereId;
    }

    public void setCantiere(Cantiere cantiere) {
        this.cantiere = cantiere;
        this.idCantiere = cantiere != null ? cantiere.getId() : null;
    }

    public String getOperaio() {
        return operaio;
    }

    public void setOperaio(String operaio) {
        this.operaio = operaio;
    }

    public int getOre() {
        return ore;
    }

    public void setOre(int ore) {
        this.ore = ore;
    }

    public Date getData() {
        return data;
    }

    public void setData(Date data) {
        this.data = data;
    }
}
