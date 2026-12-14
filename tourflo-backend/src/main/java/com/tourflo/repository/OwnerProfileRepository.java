
package com.tourflo.repository;

import com.tourflo.entity.OwnerProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OwnerProfileRepository extends JpaRepository<OwnerProfile, Long> {
    Optional<OwnerProfile> findByUserId(Long userId);
    boolean existsByUserId(Long userId);


    List<OwnerProfile> findAllByOrderByCreatedAtDesc();


}
