
package com.tourflo.service;

import com.tourflo.entity.AdminRole;
import com.tourflo.entity.Permission;
import com.tourflo.repository.AdminRoleRepository;
import com.tourflo.repository.PermissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AdminRoleService {

    private final PermissionRepository permissionRepository;
    private final AdminRoleRepository adminRoleRepository;

    @Transactional
    public void seedDefaultRolesAndPermissions() {

        Map<String, String[]> modules = new LinkedHashMap<>();

        modules.put("DASHBOARD", new String[]{
                "dashboard.view"
        });

        modules.put("DRIVERS", new String[]{
                "drivers.view",
                "drivers.create",
                "drivers.update",
                "drivers.delete"
        });

        modules.put("BUSES", new String[]{
                "buses.view",
                "buses.create",
                "buses.update",
                "buses.delete"
        });

        modules.put("ATTENDANCE", new String[]{
                "attendance.view",
                "attendance.manage"
        });

        modules.put("ROUTES", new String[]{
                "routes.view",
                "routes.create",
                "routes.update",
                "routes.delete"
        });

        modules.put("BOOKINGS", new String[]{
                "bookings.view",
                "bookings.manage"
        });

        modules.put("ACCOUNTS", new String[]{
                "accounts.view",
                "accounts.manage"
        });

        modules.put("RENTALS", new String[]{
                "rentals.view",
                "rentals.manage"
        });

        modules.put("CUSTOMERS", new String[]{
                "customers.view",
                "customers.manage"
        });

        modules.put("ADMIN_USERS", new String[]{
                "admin_users.view",
                "admin_users.manage",
                "admin_users.permissions"
        });

        Set<Permission> allPermissions = new LinkedHashSet<>();

        modules.forEach((module, codes) -> {
            for (String code : codes) {

                Permission permission = permissionRepository
                        .findByCode(code)
                        .orElseGet(() -> {
                            Permission newPermission = new Permission();
                            newPermission.setCode(code);
                            newPermission.setModule(module);
                            newPermission.setName(
                                    code.substring(code.indexOf('.') + 1)
                                            .replace("_", " ")
                            );
                            return permissionRepository.save(newPermission);
                        });

                allPermissions.add(permission);
            }
        });

        // Super Admin - Full Access
        createRole(
                "Super Admin",
                "SUPER_ADMIN",
                "Complete access to all admin modules",
                allPermissions
        );

        // HR Manager
        createRole(
                "HR Manager",
                "HR_MANAGER",
                "Manages drivers and attendance",
                getPermissions(allPermissions,
                        "dashboard.view",
                        "drivers.view",
                        "drivers.create",
                        "drivers.update",
                        "buses.view",
                        "buses.create",
                        "buses.update",
                        "attendance.view",
                        "attendance.manage")
        );

        // Operations Manager
        createRole(
                "Operations Manager",
                "OPERATIONS_MANAGER",
                "Manages buses, routes and bookings",
                getPermissions(allPermissions,
                        "dashboard.view",
                        "drivers.view",
                        "drivers.create",
                        "drivers.update",
                        "buses.view",
                        "buses.create",
                        "buses.update",
                        "routes.view",
                        "routes.create",
                        "routes.update",
                        "bookings.view",
                        "bookings.manage")
        );

        // Accounts Manager
        createRole(
                "Accounts Manager",
                "ACCOUNTS_MANAGER",
                "Manages accounts and booking records",
                getPermissions(allPermissions,
                        "dashboard.view",
                        "drivers.view",
                        "drivers.create",
                        "drivers.update",
                        "buses.view",
                        "buses.create",
                        "buses.update",
                        "accounts.view",
                        "accounts.manage",
                        "bookings.view")
        );

        // Rental Manager
        createRole(
                "Rental Manager",
                "RENTAL_MANAGER",
                "Manages rental operations",
                getPermissions(allPermissions,
                        "dashboard.view",
                        "drivers.view",
                        "drivers.create",
                        "drivers.update",
                        "buses.view",
                        "buses.create",
                        "buses.update",
                        "rentals.view",
                        "rentals.manage")
        );

        // Support Manager
        createRole(
                "Support Manager",
                "SUPPORT_MANAGER",
                "Manages customer support",
                getPermissions(allPermissions,
                        "dashboard.view",
                        "drivers.view",
                        "drivers.create",
                        "drivers.update",
                        "buses.view",
                        "buses.create",
                        "buses.update",
                        "customers.view",
                        "customers.manage",
                        "bookings.view")
        );
    }

    private void createRole(
            String name,
            String code,
            String description,
            Set<Permission> permissions
    ) {

        AdminRole role = adminRoleRepository.findByCode(code)
                .orElseGet(AdminRole::new);

        role.setName(name);
        role.setCode(code);
        role.setDescription(description);
        role.setActive(true);
        role.setSystemRole(true);
        role.setPermissions(permissions);

        adminRoleRepository.save(role);
    }

    private Set<Permission> getPermissions(
            Set<Permission> allPermissions,
            String... codes
    ) {

        Set<String> selectedCodes = Set.of(codes);
        Set<Permission> selected = new LinkedHashSet<>();

        for (Permission permission : allPermissions) {
            if (selectedCodes.contains(permission.getCode())) {
                selected.add(permission);
            }
        }

        return selected;
    }
}
