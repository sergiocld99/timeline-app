package com.timeline.stats.service;

import static com.timeline.stats.TestFixtures.aLocation;
import static com.timeline.stats.TestFixtures.aTravel;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.List;

import org.junit.jupiter.api.Test;

import com.timeline.stats.domain.Location;
import com.timeline.stats.domain.Travel;
import com.timeline.stats.dto.DashboardStatsDTO;
import com.timeline.stats.dto.TopPlaceDTO;
import com.timeline.stats.repository.TravelRepository;

import io.quarkus.test.InjectMock;
import io.quarkus.test.junit.QuarkusTest;
import jakarta.inject.Inject;

@QuarkusTest
public class DashboardServiceTest {

  @Inject
  DashboardService dashboardService;

  @InjectMock
  TravelRepository travelRepository;

  @InjectMock
  PlacesService placesService;

  @Test
  public void testMonthlyStatsAndTopRoutesAndHome() {
    Location casa = aLocation().named("Casa").at("B1000").build();
    Location trabajo = aLocation().named("Trabajo").at("B2000").build();
    Location gimnasio = aLocation().named("Gimnasio").at("B3000").build();

    Instant january = Instant.parse("2026-01-15T12:00:00Z");
    Instant february = Instant.parse("2026-02-10T12:00:00Z");

    List<Travel> travels = List.of(
        aTravel().from(casa).to(trabajo).startingAt(january).km(10.0).build(),
        aTravel().from(casa).to(trabajo).startingAt(january).km(10.0).build(),
        aTravel().from(casa).to(gimnasio).startingAt(february).km(5.0).build());

    when(travelRepository.findByDateRangeAndUser(any(), any(), any())).thenReturn(travels);
    when(placesService.getLocationsFromTravels(any())).thenReturn(List.of(casa, trabajo, gimnasio));
    when(placesService.getZipcodesFromLocations(any())).thenCallRealMethod();
    when(placesService.getPlaceInfoByZipcode(any())).thenCallRealMethod();

    DashboardStatsDTO result = dashboardService.calculateDashboardStats(january, february.plusSeconds(3600), 1);

    assertEquals(3, result.count);
    assertEquals(2, result.monthlyStats.size());
    assertEquals(20.0, result.monthlyStats.get("2026-01").km, 0.001);
    assertEquals(2, result.monthlyStats.get("2026-01").count);
    assertEquals(20.0, result.monthlyStats.get("2026-01").kmByZipcode.get("B2000"), 0.001);
    assertEquals(5.0, result.monthlyStats.get("2026-02").km, 0.001);

    assertEquals("Casa", result.home);
    assertEquals("Casa ↔ Trabajo", result.topRoutes.get(0).route);
    assertEquals(2, result.topRoutes.get(0).count);
    assertEquals("Casa ↔ Gimnasio", result.topRoutes.get(1).route);

    assertEquals(List.of("B2000", "B3000"), result.topPlaces.stream().map(TopPlaceDTO::zipcode).toList());
    assertEquals(100.0, result.topRoutesWeight, 0.001);
    assertEquals(100.0, result.topPlacesWeight, 0.001);
  }

  @Test
  public void testHomeIsLeftOutOfTopPlacesEvenIfItsZipcodeShowsAnotherPlace() {
    Location casa = aLocation().named("Casa").at("B1000").build();
    Location plaza = aLocation().named("Plaza").at("B1000").build();
    Location trabajo = aLocation().named("Trabajo").at("B2000").build();
    Location gimnasio = aLocation().named("Gimnasio").at("B3000").build();
    Location club = aLocation().named("Club").at("B4000").build();
    Instant january = Instant.parse("2026-01-15T12:00:00Z");

    List<Travel> travels = List.of(
        aTravel().from(casa).to(trabajo).startingAt(january).km(10.0).build(),
        aTravel().from(trabajo).to(casa).startingAt(january).km(10.0).build(),
        aTravel().from(casa).to(gimnasio).startingAt(january).km(5.0).build(),
        aTravel().from(gimnasio).to(casa).startingAt(january).km(5.0).build(),
        aTravel().from(plaza).to(trabajo).startingAt(january).km(4.0).build(),
        aTravel().from(plaza).to(gimnasio).startingAt(january).km(4.0).build(),
        aTravel().from(plaza).to(club).startingAt(january).km(2.0).build(),
        aTravel().from(plaza).to(plaza).startingAt(january).km(0.0).build());

    when(travelRepository.findByDateRangeAndUser(any(), any(), any())).thenReturn(travels);
    when(placesService.getLocationsFromTravels(any())).thenReturn(List.of(casa, plaza, trabajo, gimnasio, club));
    when(placesService.getZipcodesFromLocations(any())).thenCallRealMethod();
    when(placesService.getPlaceInfoByZipcode(any())).thenCallRealMethod();

    DashboardStatsDTO result = dashboardService.calculateDashboardStats(january, january, 1);

    assertEquals("Casa", result.home);
    assertEquals("Plaza", result.placesVisited.data.get("B1000").name());
    assertEquals(List.of("B2000", "B3000", "B4000"), result.topPlaces.stream().map(TopPlaceDTO::zipcode).toList());
    // 14 km to work, 9 to the gym and 2 to the club, out of 40
    assertEquals(62.5, result.topPlacesWeight, 0.001);
  }

  @Test
  public void testRankingsAreEmptyAndHaveNoWeightWithoutTravels() {
    Instant january = Instant.parse("2026-01-15T12:00:00Z");

    when(travelRepository.findByDateRangeAndUser(any(), any(), any())).thenReturn(List.of());
    when(placesService.getLocationsFromTravels(any())).thenReturn(List.of());
    when(placesService.getZipcodesFromLocations(any())).thenCallRealMethod();
    when(placesService.getPlaceInfoByZipcode(any())).thenCallRealMethod();

    DashboardStatsDTO result = dashboardService.calculateDashboardStats(january, january, 1);

    assertEquals(List.of(), result.topPlaces);
    assertNull(result.topRoutesWeight);
    assertNull(result.topPlacesWeight);
  }

  @Test
  public void testTiedRoutesAreOrderedByNameRegardlessOfTravelOrder() {
    Location casa = aLocation().named("Casa").at("B1000").build();
    Location trabajo = aLocation().named("Trabajo").at("B2000").build();
    Location gimnasio = aLocation().named("Gimnasio").at("B3000").build();

    Instant january = Instant.parse("2026-01-15T12:00:00Z");

    // Both routes end up with one travel each; the repository does not sort, so
    // the tie must not be decided by whichever travel Mongo happened to return first
    List<Travel> travels = List.of(
        aTravel().from(casa).to(trabajo).startingAt(january).km(10.0).build(),
        aTravel().from(casa).to(gimnasio).startingAt(january).km(5.0).build());
    List<Travel> reversed = List.of(travels.get(1), travels.get(0));

    when(placesService.getLocationsFromTravels(any())).thenReturn(List.of(casa, trabajo, gimnasio));
    when(placesService.getZipcodesFromLocations(any())).thenCallRealMethod();
    when(placesService.getPlaceInfoByZipcode(any())).thenCallRealMethod();

    when(travelRepository.findByDateRangeAndUser(any(), any(), any())).thenReturn(travels);
    DashboardStatsDTO result = dashboardService.calculateDashboardStats(january, january, 1);

    when(travelRepository.findByDateRangeAndUser(any(), any(), any())).thenReturn(reversed);
    DashboardStatsDTO reversedResult = dashboardService.calculateDashboardStats(january, january, 1);

    assertEquals("Casa ↔ Gimnasio", result.topRoutes.get(0).route);
    assertEquals(result.topRoutes.get(0).route, reversedResult.topRoutes.get(0).route);
    assertEquals(result.home, reversedResult.home);
  }

  @Test
  public void testRoutesAreGroupedByLocationIdInBothDirections() {
    Location casa = aLocation().named("Casa").at("B1000").build();
    Location trabajo = aLocation().named("Trabajo").at("B2000").build();
    Location otroTrabajo = aLocation().named("Trabajo").at("B3000").build();
    Instant january = Instant.parse("2026-01-15T12:00:00Z");

    List<Travel> travels = List.of(
        aTravel().from(casa).to(trabajo).startingAt(january).km(10.0).build(),
        aTravel().from(trabajo).to(casa).startingAt(january).km(10.0).build(),
        aTravel().from(casa).to(otroTrabajo).startingAt(january).km(5.0).build());

    when(travelRepository.findByDateRangeAndUser(any(), any(), any())).thenReturn(travels);
    when(placesService.getLocationsFromTravels(any())).thenReturn(List.of(casa, trabajo, otroTrabajo));
    when(placesService.getZipcodesFromLocations(any())).thenCallRealMethod();
    when(placesService.getPlaceInfoByZipcode(any())).thenCallRealMethod();

    DashboardStatsDTO result = dashboardService.calculateDashboardStats(january, january, 1);

    assertEquals(2, result.topRoutes.size());
    assertEquals(2, result.topRoutes.get(0).count);
    assertEquals(List.of(casa.id.toHexString(), trabajo.id.toHexString()), result.topRoutes.get(0).locationIds);
    assertEquals(1, result.topRoutes.get(1).count);
    assertEquals(List.of(casa.id.toHexString(), otroTrabajo.id.toHexString()), result.topRoutes.get(1).locationIds);
  }
}
