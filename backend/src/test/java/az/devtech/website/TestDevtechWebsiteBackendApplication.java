package az.devtech.website;

import org.springframework.boot.SpringApplication;

public class TestDevtechWebsiteBackendApplication {

	public static void main(String[] args) {
		SpringApplication.from(DevtechWebsiteBackendApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
