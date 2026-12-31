package it.unito.backend.filter;

import it.unito.backend.model.RuoloUtente;
import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Set;

@Component
@Order(1)
public class LoginFilter implements Filter {

    @Override
    public void doFilter(ServletRequest servletRequest, ServletResponse servletResponse, FilterChain filterChain) throws IOException, ServletException {
        HttpServletRequest request = (HttpServletRequest) servletRequest;
        HttpServletResponse response = (HttpServletResponse) servletResponse;

        String method = request.getMethod();
        String path = request.getRequestURI().substring(request.getContextPath().length());

        //options è per CORS, bisogna lasciarlo passare sempre
        if ("OPTIONS".equals(method) || isPublicEndpoint(method, path) || !path.startsWith("/api/")) {
            //questo filtro accetta e passa ad altri evenutali controlli come altri filter
            filterChain.doFilter(request, response);
            return;
        }

        //ottiene la sessione attuale senza crearne una
        HttpSession session = request.getSession(false);
        if(session == null){
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }
        Long userId = (Long) session.getAttribute("utenteId");
        RuoloUtente ruolo = (RuoloUtente) session.getAttribute("ruolo");

        if (userId == null || ruolo == null ) {
            //usiamo unauthorized accessi allo user non concessi (login)
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }


        Set<RuoloUtente> ruoliRichiesti = ruoliRichiesti(method, path);

        //vengono confrontati i ruoli che possono fare la richiesta con l'effettivo ruolo dello user
        if (!ruoliRichiesti.isEmpty() && !ruoliRichiesti.contains(ruolo)) {
            //usiamo forbidden per gli accessi a ruoli non autorizzati
            response.sendError(HttpServletResponse.SC_FORBIDDEN);
            return;
        }

        filterChain.doFilter(request, response);
    }


    //se la richiesta è di login o logout oppure riguarda il controllo della sessione il filtro fa passare la richiesta
    private boolean isPublicEndpoint(String method, String path) {
        return ("POST".equals(method) && ("/api/auth/login".equals(path)
                                        ||"/api/auth/logout".equals(path)))
                || ("GET".equals(method) && "/api/auth/me".equals(path));
    }


    //data la richiesta, restituisce i ruoli che possono farla in modo legittimo
    private Set<RuoloUtente> ruoliRichiesti(String method, String path) {
        if ("POST".equals(method) && "/api/cantieri".equals(path)) {
            return Set.of(RuoloUtente.CEO);
        }
        if ("PUT".equals(method) && path.matches("/api/cantieri/[0-9]+/stato")) {
            return Set.of(RuoloUtente.CAPO_CANTIERE);
        }
        if ("DELETE".equals(method) && path.matches("/api/cantieri/[0-9]+")) {
            return Set.of(RuoloUtente.CEO);
        }
        if ("POST".equals(method) && "/api/ore".equals(path)) {
            return Set.of(RuoloUtente.OPERAIO);
        }
        if ("DELETE".equals(method) && path.matches("/api/ore/[0-9]+")) {
            return Set.of(RuoloUtente.CEO, RuoloUtente.OPERAIO);
        }
        if ("POST".equals(method) && "/api/ordini-materiale".equals(path)) {
            return Set.of(RuoloUtente.CAPO_CANTIERE);
        }
        if (("PUT".equals(method) || "DELETE".equals(method))
                && path.matches("/api/ordini-materiale/[0-9]+")) {
            return Set.of(RuoloUtente.CAPO_CANTIERE);
        }
        if (("POST".equals(method) && ("/api/fornitori".equals(path) || "/api/materiali".equals(path)))
                || (("PUT".equals(method) || "DELETE".equals(method))
                && (path.matches("/api/fornitori/[0-9]+") || path.matches("/api/materiali/[0-9]+")))) {
            return Set.of(RuoloUtente.CEO);
        }
        return Set.of();
    }
}
