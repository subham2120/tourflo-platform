
package com.tourflo.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Data
@Table(name = "rental_fleet")
public class RentalFleet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String slug;

    @Column(nullable = false)
    private String vehicleName;

    private String vehicleType;

    @Column(length = 1000)
    private String imageUrl;

    // String because values can be 5, 13–25, 45+, etc.
    private String passengerCapacity;

    private String luggageCapacity;

    @Column(length = 2000)
    private String description;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
            name = "rental_fleet_features",
            joinColumns = @JoinColumn(name = "fleet_id")
    )
    @Column(name = "feature")
    private List<String> features = new ArrayList<>();

    private BigDecimal startingPrice;

    private Integer displayOrder = 0;

    private boolean active = true;
}
