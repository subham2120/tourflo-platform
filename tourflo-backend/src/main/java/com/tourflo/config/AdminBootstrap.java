
package com.tourflo.config;

import com.tourflo.entity.AdminRole;
import com.tourflo.entity.AppUser;
import com.tourflo.repository.AdminRoleRepository;
import com.tourflo.repository.AppUserRepository;
import com.tourflo.service.AdminRoleService;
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
    private final AdminRoleRepository adminRoleRepository;
    private final AdminRoleService adminRoleService;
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

        // Step 1: Create default roles and permissions
        adminRoleService.seedDefaultRolesAndPermissions();

        if (adminEmail == null || adminEmail.isBlank()
                || adminPassword == null || adminPassword.isBlank()) {

            log.warn("Admin credentials not configured. Bootstrap skipped.");
            return;
        }

        // Step 2: Find or create bootstrap admin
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

        // Step 3: Find Super Admin role
        AdminRole superAdminRole = adminRoleRepository
                .findByCode("SUPER_ADMIN")
                .orElseThrow(() ->
                        new IllegalStateException("SUPER_ADMIN role not found")
                );

        // Step 4: Assign Super Admin role
        admin.getAdminRoles().add(superAdminRole);

        userRepository.save(admin);

        log.info("Super Admin account ensured for {}", normalizedEmail);
    }
}
