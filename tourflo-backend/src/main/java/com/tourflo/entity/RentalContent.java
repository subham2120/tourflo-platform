package com.tourflo.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "rental_content", uniqueConstraints = @UniqueConstraint(columnNames = "contentKey"))
public class RentalContent {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true, length = 100)
    private String contentKey;
    @Lob
    @Column(nullable = false, columnDefinition = "LONGTEXT")
    private String contentJson;
    private boolean active = true;
    private int sortOrder = 0;
}
