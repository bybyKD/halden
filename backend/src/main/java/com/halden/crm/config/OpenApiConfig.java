package com.halden.crm.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI haldenOpenApi() {
        return new OpenAPI().info(new Info()
                .title("Halden CRM API")
                .description("Contacts, companies, deals, activities and dashboard analytics.")
                .version("0.1.0"));
    }
}
