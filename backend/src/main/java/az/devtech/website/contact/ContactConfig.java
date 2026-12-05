package az.devtech.website.contact;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.time.Clock;

/**
 * Wiring for the contact feature: properties, async notification sending, the retry/eviction schedules, and a UTC
 * clock (a bean so tests can control time).
 */
@Configuration(proxyBeanMethods = false)
@EnableAsync
@EnableScheduling
@EnableConfigurationProperties(ContactProperties.class)
public class ContactConfig {

    @Bean
    Clock clock() {
        return Clock.systemUTC();
    }
}
