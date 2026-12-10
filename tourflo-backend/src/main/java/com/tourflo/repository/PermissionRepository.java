package com.tourflo.repository;

import com.tourflo.entity.Permission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PermissionRepository extends JpaRepository<Permission, Long> {

    Optional<Permission> findByCode(String code);

    List<Permission> findAllByOrderByModuleAscNameAsc();

    List<Permission> findByCodeIn(Iterable<String> codes);
}