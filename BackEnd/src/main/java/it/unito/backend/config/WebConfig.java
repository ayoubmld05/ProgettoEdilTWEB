package it.unito.backend.config;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**") // Autorizza tutti gli endpoint (es. /api/cantieri)
                .allowedOrigins("http://localhost:5173", "http://localhost:5174", "http://localhost:5175") // Autorizza le porte più comuni di React (Vite)
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS") // Autorizza tutti i metodi HTTP necessari
                .allowedHeaders("*") // Autorizza tutti gli header
                .allowCredentials(true);
    }
}