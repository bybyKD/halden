package com.halden.crm.company;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface CompanyRepository extends JpaRepository<Company, Long>, JpaSpecificationExecutor<Company> {
    long countByOwnerId(Long ownerId);

    Optional<Company> findByNameIgnoreCase(String name);

    @Query("""
            select c.company.id, count(c) from Contact c
            where c.company.id in :ids group by c.company.id
            """)
    List<Object[]> contactCountsByCompanyId(@Param("ids") Collection<Long> ids);

    @Query("""
            select d.company.id, coalesce(sum(d.amount), 0) from Deal d
            where d.company.id in :ids
              and d.stage not in (com.halden.crm.deal.DealStage.WON, com.halden.crm.deal.DealStage.LOST)
            group by d.company.id
            """)
    List<Object[]> openDealValuesByCompanyId(@Param("ids") Collection<Long> ids);
}
