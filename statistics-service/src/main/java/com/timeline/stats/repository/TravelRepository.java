package com.timeline.stats.repository;

import com.timeline.stats.domain.Travel;
import io.quarkus.mongodb.panache.PanacheMongoRepository;
import jakarta.enterprise.context.ApplicationScoped;

import java.time.Instant;
import java.util.List;

/**
 * Repository for Travel entities - READ ONLY operations.
 * A travel belongs to the range where it starts, even if it ends after it.
 */
@ApplicationScoped
public class TravelRepository implements PanacheMongoRepository<Travel> {

  // Native query: in PanacheQL, a second condition on startTime overwrites the first one.
  private static final String STARTED_BETWEEN = "{'startTime': {'$gte': ?1, '$lte': ?2}";

  /**
   * Find travels by date range
   */
  public List<Travel> findByDateRange(Instant dateFrom, Instant dateTo) {
    return find(STARTED_BETWEEN + "}", dateFrom, dateTo).list();
  }

  /**
   * Find travels by date range and userId
   */
  public List<Travel> findByDateRangeAndUser(Instant dateFrom, Instant dateTo, Integer userId) {
    return find(STARTED_BETWEEN + ", 'userId': ?3}", dateFrom, dateTo, userId).list();
  }

  /**
   * Count travels by date range
   */
  public long countByDateRange(Instant dateFrom, Instant dateTo) {
    return count(STARTED_BETWEEN + "}", dateFrom, dateTo);
  }
}
