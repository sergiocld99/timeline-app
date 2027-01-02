package com.timeline.stats.service;

import com.timeline.stats.domain.Location;
import com.timeline.stats.domain.MonthMap;
import com.timeline.stats.domain.Travel;
import com.timeline.stats.dto.DashboardStatsDTO;
import com.timeline.stats.dto.LocatedTravelDTO;
import com.timeline.stats.dto.MonthlyStatDTO;
import com.timeline.stats.dto.PlacesVisitedDTO;
import com.timeline.stats.dto.StatsContextDTO;
import com.timeline.stats.dto.TopPlaceDTO;
import com.timeline.stats.dto.TopRouteDTO;
import com.timeline.stats.dto.TravelStatsDTO;
import com.timeline.stats.repository.TravelRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Service for calculating dashboard-specific statistics: monthly breakdown,
 * top routes, top places and home location, on top of the shared basic stats.
 */
@ApplicationScoped
public class DashboardService {

  private static final int TOP_ROUTES_LIMIT = 5;

  @Inject
  TravelRepository travelRepository;

  @Inject
  PlacesService placesService;

  @Inject
  StatsService statsService;

  @Inject
  RouteService routeService;

  @Inject
  TopPlacesService topPlacesService;

  /**
   * 1. Obtiene los viajes de userId entre dateFrom y dateTo.
   * 2. Obtiene las locations a partir de esos viajes.
   * 3. Puebla cada viaje con datos completos de origen y destino.
   * 4. Calcula zipcodes visitados, totales, días y rutas únicas.
   * 5. Calcula los km y zipcodes de cada mes.
   * 6. Calcula las rutas más frecuentes.
   * 7. Calcula los lugares con más meses visitados, sin la casa.
   */
  public DashboardStatsDTO calculateDashboardStats(Instant dateFrom, Instant dateTo, Integer userId) {
    List<Travel> travels = travelRepository.findByDateRangeAndUser(dateFrom, dateTo, userId);
    List<Location> locations = placesService.getLocationsFromTravels(travels);
    StatsContextDTO context = new StatsContextDTO(travels, locations);

    TravelStatsDTO baseStats = statsService.calculateBasicStatsFromContext(context);

    // TreeMap so the "YYYY-MM" keys come out chronologically for any consumer
    MonthMap<MonthlyStatDTO> monthlyStats = new MonthMap<>();
    Map<List<String>, TopRouteDTO> routesByLocationIds = new HashMap<>();

    for (LocatedTravelDTO locatedTravel : context.locatedTravels) {
      Travel travel = locatedTravel.travel();
      Location origin = locatedTravel.origin();
      Location destination = locatedTravel.destination();

      travel.enrich();
      String monthKey = travel.date.substring(0, 7);
      MonthlyStatDTO monthStat = monthlyStats.computeIfAbsent(monthKey, key -> new MonthlyStatDTO());
      monthStat.km += travel.distance;
      monthStat.minutes += travel.duration;
      monthStat.count += 1;

      if (origin != null && destination != null) {
        TopRouteDTO route = buildRoute(origin, destination);
        routesByLocationIds.computeIfAbsent(route.locationIds, key -> route).count += 1;

        monthStat.zipcodes.put(origin.zipcode);
        monthStat.zipcodes.put(destination.zipcode);

        if (destination.zipcode != null) {
          monthStat.kmByZipcode.merge(destination.zipcode, travel.distance, Double::sum);
        }
      }
    }

    // Ties are broken by route name on purpose: `travelRepository` does not sort,
    // so relying on encounter order would let Mongo decide `topRoutes` — and with
    // it `home`, which is picked from the top two routes only.
    List<TopRouteDTO> topRoutes = routesByLocationIds.values().stream()
        .sorted(Comparator.comparingInt((TopRouteDTO route) -> route.count).reversed()
            .thenComparing(route -> route.route)
            .thenComparing(route -> String.join(",", route.locationIds)))
        .limit(TOP_ROUTES_LIMIT)
        .collect(Collectors.toCollection(ArrayList::new));

    String home = routeService.calculateHome(topRoutes);
    if (home != null) {
      routeService.reorderRoutesAroundHome(topRoutes, home);
    }

    List<TopPlaceDTO> topPlaces = topPlacesService.rankByMonths(monthlyStats, baseStats.placesVisited.data,
        findHomeZipcode(topRoutes, home, locations));

    DashboardStatsDTO result = new DashboardStatsDTO(baseStats, monthlyStats, topRoutes, topPlaces, home);
    result.topRoutesWeight = calculateWeight(topRoutes.stream().mapToInt(route -> route.count).sum(), baseStats.count);
    result.topPlacesWeight = calculateWeight(topPlaces.stream().mapToDouble(TopPlaceDTO::totalKm).sum(),
        baseStats.totalDistance);

    return result;
  }

  /** Uses the ID and not the name, because a zipcode may be displayed with another of its places. */
  private String findHomeZipcode(List<TopRouteDTO> topRoutes, String home, List<Location> locations) {
    return topRoutes.stream()
        .filter(route -> route.route.startsWith(home + RouteService.ROUTE_SEPARATOR))
        .findFirst()
        .map(route -> route.locationIds.get(0))
        .flatMap(homeId -> locations.stream().filter(location -> location.id.toHexString().equals(homeId)).findFirst())
        .map(location -> location.zipcode)
        .orElse(null);
  }

  private Double calculateWeight(double part, double total) {
    return total > 0 ? 100 * part / total : null;
  }

  /** Both directions of a trip produce the same route: endpoints are sorted by name, then ID. */
  private TopRouteDTO buildRoute(Location origin, Location destination) {
    List<Location> endpoints = Stream.of(origin, destination)
        .sorted(Comparator.comparing((Location location) -> location.name)
            .thenComparing(location -> location.id))
        .toList();
    Location first = endpoints.get(0);
    Location second = endpoints.get(1);

    return new TopRouteDTO(first.name + RouteService.ROUTE_SEPARATOR + second.name, 0,
        List.of(first.id.toHexString(), second.id.toHexString()));
  }

  public PlacesVisitedDTO calculateMonthlyPlaces(Instant dateFrom, Instant dateTo, Integer userId) {
    List<Travel> travels = travelRepository.findByDateRangeAndUser(dateFrom, dateTo, userId);
    List<Location> locations = placesService.getLocationsFromTravels(travels);
    StatsContextDTO context = new StatsContextDTO(travels, locations);
    
    Set<String> zipcodes = placesService.getZipcodesFromLocations(context.locations);
    return new PlacesVisitedDTO(zipcodes, placesService.getPlaceInfoByZipcode(context));
  }
}
