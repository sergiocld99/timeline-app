package com.timeline.stats.service;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import com.timeline.stats.domain.MonthMap;
import com.timeline.stats.dto.MonthlyStatDTO;
import com.timeline.stats.dto.PlaceInfoDTO;
import com.timeline.stats.dto.TopPlaceDTO;

import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class TopPlacesService {

  private static final int TOP_PLACES_LIMIT = 7;

  // Zipcode goes last so that full ties do not depend on the order of the data
  private static final Comparator<TopPlaceDTO> BY_MONTHS_THEN_KM = Comparator
      .comparingInt((TopPlaceDTO place) -> place.monthKeys().size()).reversed()
      .thenComparing(Comparator.comparingDouble(TopPlaceDTO::totalKm).reversed())
      .thenComparing(TopPlaceDTO::zipcode);

  /**
   * Ranks zipcodes by how many distinct months they were visited in. The home is
   * left out because it would dominate every ranking.
   */
  public List<TopPlaceDTO> rankByMonths(Map<String, MonthlyStatDTO> monthlyStats,
      Map<String, PlaceInfoDTO> placeInfo, String homeZipcode) {
    return monthlyStats.values().stream()
        .flatMap(month -> month.zipcodes.stream())
        .filter(Objects::nonNull)
        .distinct()
        .filter(zipcode -> !zipcode.equals(homeZipcode))
        .map(zipcode -> buildPlace(zipcode, monthlyStats, placeInfo.get(zipcode)))
        .sorted(BY_MONTHS_THEN_KM)
        .limit(TOP_PLACES_LIMIT)
        .toList();
  }

  private TopPlaceDTO buildPlace(String zipcode, Map<String, MonthlyStatDTO> monthlyStats, PlaceInfoDTO info) {
    MonthMap<Double> kmByMonth = new MonthMap<>();

    monthlyStats.forEach((monthKey, month) -> {
      if (month.zipcodes.contains(zipcode)) {
        // Km only count arrivals, so a month visited just as an origin has 0
        kmByMonth.put(monthKey, month.kmByZipcode.getOrDefault(zipcode, 0.0));
      }
    });

    return new TopPlaceDTO(zipcode, info != null ? info.name() : zipcode, info != null ? info.id() : null,
        List.copyOf(kmByMonth.keySet()), kmByMonth);
  }
}
