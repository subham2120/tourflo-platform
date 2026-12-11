
package com.tourflo.config;

import com.tourflo.entity.AppUser;
import com.tourflo.repository.AppUserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
@Slf4j
public class AdminBootstrap implements CommandLineRunner {

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Value("${app.admin.name:Tourflo Admin}")
    private String adminName;

    @Override
    @Transactional
    public void run(String... args) {

        if (adminEmail == null || adminEmail.isBlank()
                || adminPassword == null || adminPassword.isBlank()) {

            log.warn("Admin credentials not configured. Bootstrap skipped.");
            return;
        }

        String normalizedEmail = adminEmail.trim().toLowerCase();

        AppUser admin = userRepository
                .findByEmailIgnoreCase(normalizedEmail)
                .orElseGet(AppUser::new);

        admin.setName(
                adminName == null || adminName.isBlank()
                        ? "Tourflo Admin"
                        : adminName.trim()
        );

        admin.setEmail(normalizedEmail);
        admin.setRole("ADMIN");
        admin.setPasswordHash(passwordEncoder.encode(adminPassword));

        userRepository.save(admin);

        log.info("Admin account ensured for {}", normalizedEmail);
    }
}
