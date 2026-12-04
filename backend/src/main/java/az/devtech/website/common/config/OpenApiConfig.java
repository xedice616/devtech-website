package az.devtech.website.common.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * OpenAPI metadata. The spec is served at {@code /v3/api-docs} and Swagger UI at {@code /swagger-ui.html}
 * only where springdoc is enabled (local and test profiles; disabled in production).
 */
@Configuration(proxyBeanMethods = false)
public class OpenApiConfig {

    @Bean
    OpenAPI devtechOpenApi() {
        return new OpenAPI().info(new Info()
                .title("DevTech Website API")
                .version("v1")
                .description("Public, read-only content API for the DevTech community website "
                        + "(Azerbaijani / English) and the contact form endpoint."));
    }
}
