package com.tourflo.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Data
@Table(name = "app_users")
public class AppUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String name;

    @Column(nullable = false, unique = true, length = 120)
    private String email;

    @Column(length = 15)
    private String phone;

    @JsonIgnore
    @Column(nullable = false)
    private String passwordHash;

    // Legacy security role: USER or ADMIN.
    // All internal staff accounts will remain ADMIN here.
    @Column(nullable = false, length = 20)
    private String role = "USER";

    @Column(nullable = false, columnDefinition = "BOOLEAN DEFAULT TRUE")
    private boolean enabled = true;

    private LocalDateTime createdAt = LocalDateTime.now();

    // Business roles: SUPER_ADMIN, HR_MANAGER, OPERATIONS_MANAGER, etc.
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
            name = "admin_user_roles",
            joinColumns = @JoinColumn(name = "user_id"),
            inverseJoinColumns = @JoinColumn(name = "role_id"),
            uniqueConstraints = @UniqueConstraint(
                    name = "uk_admin_user_role",
                    columnNames = {"user_id", "role_id"}
            )
    )
    private Set<AdminRole> adminRoles = new HashSet<>();
}