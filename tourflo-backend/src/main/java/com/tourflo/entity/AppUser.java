package com.tourflo.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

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

    // USER or ADMIN
    @Column(nullable = false, length = 20)
    private String role = "USER";

    private LocalDateTime createdAt = LocalDateTime.now();
}