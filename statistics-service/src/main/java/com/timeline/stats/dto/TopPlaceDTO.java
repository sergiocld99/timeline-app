package com.timeline.stats.dto;

import java.util.List;
import java.util.Map;

/** A zipcode of the places ranking, with the months it was visited and the km that arrived at it in each. */
public record TopPlaceDTO(String zipcode, String name, String id, List<String> monthKeys,
    Map<String, Double> kmByMonth) {

  public double totalKm() {
    return kmByMonth.values().stream().mapToDouble(Double::doubleValue).sum();
  }
}
