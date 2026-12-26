package it.unito.backend.config;

import it.unito.backend.model.RuoloUtente;
import jakarta.servlet.http.HttpSession;

public final class AuthHelper {

    // Costruttore privato: classe di soli metodi statici, non va istanziata
    private AuthHelper() {}

    public static boolean isAutenticato(HttpSession session) {
        return session.getAttribute("utenteId") != null;
    }

    public static boolean haRuolo(HttpSession session, RuoloUtente... ruoliAmmessi) {
        if (!isAutenticato(session)) {
            return false;
        }
        Object ruoloObj = session.getAttribute("ruolo");
        if (!(ruoloObj instanceof RuoloUtente ruoloCorrente)) {
            return false;
        }
        for (RuoloUtente ammesso : ruoliAmmessi) {
            if (ruoloCorrente == ammesso) {
                return true;
            }
        }
        return false;
    }
}
