
package com.tourflo.service;

import com.tourflo.entity.AppUser;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
public class AdminAuthorityService {

    public Set<GrantedAuthority> getAuthorities(AppUser user) {

        if (user.getRole() == null) {
            return Set.of();
        }

        return Set.of(
                new SimpleGrantedAuthority("ROLE_" + user.getRole())
        );
    }
}
