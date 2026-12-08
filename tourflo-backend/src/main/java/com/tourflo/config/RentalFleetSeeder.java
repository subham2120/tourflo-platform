
package com.tourflo.config;

import com.tourflo.entity.RentalFleet;
import com.tourflo.repository.RentalFleetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
@RequiredArgsConstructor
public class RentalFleetSeeder {

    private final RentalFleetRepository fleetRepo;

    @Bean
    CommandLineRunner seedRentalFleet() {
        return args -> {

            // Do not overwrite existing admin-managed fleet data.
            if (fleetRepo.count() > 0) {
                return;
            }

            List<RentalFleet> vehicles = List.of(

                    create("hyryder", "Toyota Hyryder", "5",
                            "Hybrid Executive SUV",
                            "Our Toyota Hyryder offers hybrid efficiency, plush interiors with premium finishes, and advanced safety features to ensure a smooth and secure ride.",
                            List.of(
                                    "Self-charging Hybrid AC",
                                    "Plush Leatherette Cabin",
                                    "3 Large Suitcases",
                                    "Chauffeur Included"
                            ), 1),

                    create("crysta", "Toyota Innova Crysta", "7",
                            "Captain Seat MPV",
                            "Built for effortless highway comfort with individual captain seats, rear roof AC vents, and generous boot space for family and VIP transfers.",
                            List.of(
                                    "7-Seater Captain Layout",
                                    "Dual-Zone Climate Control",
                                    "Highway Cruise Comfort",
                                    "Chauffeur Included"
                            ), 2),

                    create("byd", "BYD eMAX 7", "7",
                            "All-Electric Luxury MPV",
                            "Whisper-quiet electric mobility with panoramic glass roof, ventilated seats, and zero tailpipe emissions for executive city & airport runs.",
                            List.of(
                                    "100% Electric Luxury",
                                    "Panoramic Roof",
                                    "Ultra-Quiet Cabin",
                                    "Chauffeur Included"
                            ), 3),

                    create("tempo", "Force Tempo Travellers", "13–25",
                            "Group Outstation Favourite",
                            "High-roof pushback seating with individual AC vents and dedicated overhead & rear luggage compartments for treks, pilgrimages, and family groups.",
                            List.of(
                                    "High-Roof Walkable Aisle",
                                    "Pushback Recliner Seats",
                                    "Ample Luggage Carrier",
                                    "Chauffeur Included"
                            ), 4),

                    create("urbania", "Urbania buses", "15–17",
                            "Next-Gen Luxury Van",
                            "Monocoque suspension, panoramic sealed windows, individual USB ports, and whisper-quiet NVH levels for premium corporate & wedding guests.",
                            List.of(
                                    "Monocoque Car-Like Ride",
                                    "Individual Reading Lamps",
                                    "USB Ports at Every Seat",
                                    "Chauffeur Included"
                            ), 5),

                    create("bharatbenz", "Bharatbenz and Eicher buses", "30–40",
                            "Large Group Coach",
                            "Air-suspension coaches engineered for smooth intercity and intra-city group movement with wide reclining seats and PA audio system.",
                            List.of(
                                    "Air Suspension Comfort",
                                    "30–40 Reclining Seats",
                                    "PA System & Mic",
                                    "Chauffeur Included"
                            ), 6),

                    create("volvo", "Volvo luxury buses", "45+",
                            "Flagship Multi-Axle Coach",
                            "Our flagship long-distance luxury coaches with Scandinavian air suspension, climate-controlled cabin, and undercarriage luggage bays.",
                            List.of(
                                    "Multi-Axle Air Suspension",
                                    "45+ Plush Recliners",
                                    "Massive Undercarriage Boot",
                                    "2 Trained Captains"
                            ), 7)
            );

            fleetRepo.saveAll(vehicles);
        };
    }

    private RentalFleet create(
            String slug,
            String name,
            String capacity,
            String type,
            String description,
            List<String> features,
            int order) {

        RentalFleet vehicle = new RentalFleet();

        vehicle.setSlug(slug);
        vehicle.setVehicleName(name);
        vehicle.setPassengerCapacity(capacity);
        vehicle.setVehicleType(type);
        vehicle.setDescription(description);
        vehicle.setFeatures(features);
        vehicle.setDisplayOrder(order);
        vehicle.setActive(true);

        // Images and prices can be managed later from Admin.
        vehicle.setImageUrl(null);
        vehicle.setStartingPrice(null);
        vehicle.setLuggageCapacity(null);

        return vehicle;
    }
}
