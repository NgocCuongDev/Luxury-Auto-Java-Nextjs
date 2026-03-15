package com.nguyenngoccuong.example05.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.ExternalDocumentation;

@Configuration  // THÊM DÒNG NÀY
public class SwaggerConfig {
    
    @Bean
    public OpenAPI springShopOpenAPI() {
        return new OpenAPI()
                .info(new Info().title("E-Commerce Application API")
                        .description("Backend API documentation for E-Commerce Application")
                        .version("v1.0.0")
                        .contact(new Contact().name("nguyenngoccuong").url("quockiet1395@gmail.com")
                                .email("quockiet1395@gmail.com"))
                        .license(new License().name("License").url("/")))
                .externalDocs(new ExternalDocumentation().description("E-Commerce Application Documentation")
                        .url("https://localhost:8080/swagger-ui/index.html"));
    }
}