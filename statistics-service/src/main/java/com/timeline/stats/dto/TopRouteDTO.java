package com.timeline.stats.dto;

import java.util.List;

public class TopRouteDTO {
  public String route;
  public int count;
  /** Hex IDs of both endpoints, in the same order as the names in `route`. */
  public List<String> locationIds;

  public TopRouteDTO() {
  }

  public TopRouteDTO(String route, int count) {
    this(route, count, null);
  }

  public TopRouteDTO(String route, int count, List<String> locationIds) {
    this.route = route;
    this.count = count;
    this.locationIds = locationIds;
  }
}
