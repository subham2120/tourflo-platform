
package com.tourflo.config;

import com.tourflo.entity.RentalOccasion;
import com.tourflo.repository.RentalOccasionRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RentalOccasionSeeder {

    @Bean
    CommandLineRunner seedRentalOccasions(
            RentalOccasionRepository repository) {

        return args -> {

            if (repository.count() > 0) {
                return;
            }

            add(repository, "Weddings",
                    "Guest shuttles and baraat buses, for the whole wedding party.",
                    "Wedding", 1);

            add(repository, "Team outings and conferences",
                    "Shuttles between office, hotel and venue.",
                    "Corporate", 2);

            add(repository, "Corporate offsites",
                    "Get the whole team to the venue together, and back again.",
                    "Corporate", 3);

            add(repository, "Pilgrimages",
                    "Shirdi, Tirupati and religious tours.",
                    "Pilgrimage", 4);

            add(repository, "Family trips and group travel",
                    "Weekend getaways and family outings, in the city or out of it.",
                    "Family trip", 5);
        };
    }

    private void add(
            RentalOccasionRepository repository,
            String title,
            String description,
            String purposeTag,
            int order) {

        RentalOccasion occasion = new RentalOccasion();

        occasion.setTitle(title);
        occasion.setDescription(description);
        occasion.setPurposeTag(purposeTag);
        occasion.setDisplayOrder(order);
        occasion.setActive(true);

        repository.save(occasion);
    }
}
