package com.timeline.stats.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;

import org.junit.jupiter.api.Test;

import com.timeline.stats.domain.MonthMap;
import com.timeline.stats.dto.MonthlyStatDTO;
import com.timeline.stats.dto.PlaceInfoDTO;
import com.timeline.stats.dto.TopPlaceDTO;

public class TopPlacesServiceTest {

  private final TopPlacesService topPlacesService = new TopPlacesService();

  private final MonthMap<MonthlyStatDTO> monthlyStats = new MonthMap<>();

  private void arrive(String monthKey, String zipcode, double km) {
    MonthlyStatDTO month = monthlyStats.computeIfAbsent(monthKey, key -> new MonthlyStatDTO());
    month.zipcodes.put(zipcode);
    month.kmByZipcode.merge(zipcode, km, Double::sum);
  }

  private List<String> rank(String homeZipcode) {
    return topPlacesService.rankByMonths(monthlyStats, Map.of(), homeZipcode).stream()
        .map(TopPlaceDTO::zipcode).toList();
  }

  @Test
  public void testMoreMonthsGoBeforeMoreKm() {
    arrive("2026-01", "FAR", 500);
    arrive("2026-01", "NEAR", 1);
    arrive("2026-02", "NEAR", 1);

    assertEquals(List.of("NEAR", "FAR"), rank(null));
  }

  @Test
  public void testTiesAreBrokenByKmOfAllMonthsAndThenByZipcode() {
    arrive("2026-01", "C", 30);
    arrive("2026-02", "C", 5);
    arrive("2026-01", "B", 20);
    arrive("2026-02", "B", 40);
    arrive("2026-01", "A", 15);
    arrive("2026-02", "A", 20);

    assertEquals(List.of("B", "A", "C"), rank(null));
  }

  @Test
  public void testLimitAppliesAfterTheTieBreak() {
    IntStream.rangeClosed(1, 9).forEach(i -> arrive("2026-01", "Z" + i, i));

    assertEquals(List.of("Z9", "Z8", "Z7", "Z6", "Z5", "Z4", "Z3"), rank(null));
  }

  @Test
  public void testHomeAndMissingZipcodesAreLeftOut() {
    arrive("2026-01", "HOME", 50);
    arrive("2026-01", "A", 10);
    monthlyStats.get("2026-01").zipcodes.put(null);

    assertEquals(List.of("A"), rank("HOME"));
  }

  @Test
  public void testMonthVisitedOnlyAsOriginHasZeroKm() {
    arrive("2026-01", "A", 10);
    monthlyStats.computeIfAbsent("2026-02", key -> new MonthlyStatDTO()).zipcodes.put("A");

    TopPlaceDTO place = topPlacesService.rankByMonths(monthlyStats,
        Map.of("A", new PlaceInfoDTO("Plaza", "plaza-id", List.of(), 0, 0)), null).get(0);

    assertEquals("Plaza", place.name());
    assertEquals("plaza-id", place.id());
    assertEquals(List.of("2026-01", "2026-02"), place.monthKeys());
    assertEquals(Map.of("2026-01", 10.0, "2026-02", 0.0), place.kmByMonth());
  }

  @Test
  public void testPlaceWithoutInfoFallsBackToItsZipcode() {
    arrive("2026-01", "A", 10);

    TopPlaceDTO place = topPlacesService.rankByMonths(monthlyStats, Map.of(), null).get(0);

    assertEquals("A", place.name());
    assertNull(place.id());
  }
}
