package com.tourflo.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "admin_permissions",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_admin_permission_code",
                columnNames = "code"
        )
)
@Getter
@Setter
@NoArgsConstructor
public class Permission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String code;

    @Column(nullable = false, length = 100)
    private String module;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(length = 500)
    private String description;
}