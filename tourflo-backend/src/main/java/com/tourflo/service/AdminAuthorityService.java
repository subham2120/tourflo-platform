
package com.tourflo.service;

import com.tourflo.entity.AdminRole;
import com.tourflo.entity.AppUser;
import com.tourflo.entity.Permission;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashSet;
import java.util.Set;

@Service
public class AdminAuthorityService {

    @Transactional(readOnly = true)
    public Set<GrantedAuthority> getAuthorities(AppUser user) {

        Set<GrantedAuthority> authorities = new LinkedHashSet<>();

        // Existing USER / ADMIN role ko preserve karna
        if (user.getRole() != null) {
            authorities.add(
                    new SimpleGrantedAuthority("ROLE_" + user.getRole())
            );
        }

        // Assigned admin roles se permissions collect karna
        if (user.getAdminRoles() != null) {
            for (AdminRole role : user.getAdminRoles()) {

                if (!role.isActive()) {
                    continue;
                }

                for (Permission permission : role.getPermissions()) {
                    authorities.add(
                            new SimpleGrantedAuthority(permission.getCode())
                    );
                }
            }
        }

        return authorities;
    }
}
