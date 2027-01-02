package com.timeline.stats.resource;

import static io.restassured.RestAssured.given;
import static org.hamcrest.CoreMatchers.allOf;
import static org.hamcrest.CoreMatchers.containsString;
import static org.hamcrest.CoreMatchers.is;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.bson.types.ObjectId;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import com.timeline.stats.dto.DashboardStatsDTO;
import com.timeline.stats.dto.StatsRequestDTO;
import com.timeline.stats.dto.TopPlaceDTO;
import com.timeline.stats.dto.TopRouteDTO;
import com.timeline.stats.dto.TravelDTO;
import com.timeline.stats.dto.TravelStatsDTO;
import com.timeline.stats.dto.PlacesVisitedDTO;
import com.timeline.stats.service.DashboardService;
import com.timeline.stats.service.StatsService;

import io.quarkus.test.InjectMock;
import io.quarkus.test.junit.QuarkusTest;
import jakarta.ws.rs.core.MediaType;

@QuarkusTest
public class StatsResourceTest {

  private static final String VALID_DATE = "2026-01-01T00:00:00.000Z";

  @InjectMock
  StatsService statsService;

  @InjectMock
  DashboardService dashboardService;

  @Test
  @SuppressWarnings("unchecked")
  public void testGetTravelStatsFromIds() {
    ObjectId travelId = new ObjectId();
    ObjectId originId = new ObjectId();
    ObjectId destinationId = new ObjectId();

    TravelDTO travelDTO = new TravelDTO(travelId, originId, destinationId);
    StatsRequestDTO request = new StatsRequestDTO(List.of(travelDTO));

    PlacesVisitedDTO placesVisitedDTO = new PlacesVisitedDTO(Set.of("12345"));
    TravelStatsDTO responseStats = new TravelStatsDTO(1, 10.0, 60.0, 15.0, 25.0, placesVisitedDTO, 1, 1);

    when(statsService.calculateBasicStatsFromIds(any(List.class))).thenReturn(responseStats);

    given()
        .contentType(MediaType.APPLICATION_JSON)
        .body(request)
        .when()
        .post("/api/v2/stats/travels/from-ids")
        .then()
        .statusCode(200)
        .body("count", is(1))
        .body("totalDistance", is(10.0f))
        .body("totalMinutes", is(60.0f))
        .body("uniqueDays", is(1))
        .body("uniqueRoutes", is(1));
  }

  @Test
  public void testGetDashboardStats() {
    PlacesVisitedDTO placesVisitedDTO = new PlacesVisitedDTO(Set.of("12345"));
    TravelStatsDTO baseStats = new TravelStatsDTO(2, 30.0, 120.0, 15.0, 25.0, placesVisitedDTO, 2, 1);
    DashboardStatsDTO responseStats = new DashboardStatsDTO(baseStats, java.util.Map.of(),
        List.of(new TopRouteDTO("Casa ↔ Trabajo", 2)),
        List.of(new TopPlaceDTO("B2000", "Trabajo", "trabajo-id", List.of("2026-01"), java.util.Map.of("2026-01", 30.0))),
        "Casa");
    responseStats.topPlacesWeight = 50.0;

    when(dashboardService.calculateDashboardStats(any(), any(), any())).thenReturn(responseStats);

    given()
        .queryParam("dateFrom", Instant.now().minusSeconds(3600).toString())
        .queryParam("dateTo", Instant.now().toString())
        .queryParam("userId", 1)
        .when()
        .get("/api/v2/stats/dashboard")
        .then()
        .statusCode(200)
        .body("count", is(2))
        .body("home", is("Casa"))
        .body("topRoutes[0].route", is("Casa ↔ Trabajo"))
        .body("topPlaces[0].zipcode", is("B2000"))
        .body("topPlaces[0].monthKeys[0]", is("2026-01"))
        .body("topPlaces[0].kmByMonth.'2026-01'", is(30.0f))
        .body("topPlacesWeight", is(50.0f));
  }

  @Test
  public void testGetMonthlyPlaces() {
    when(dashboardService.calculateMonthlyPlaces(any(), any(), any()))
        .thenReturn(new PlacesVisitedDTO(Set.of("12345")));

    given()
        .queryParam("dateFrom", VALID_DATE)
        .queryParam("dateTo", VALID_DATE)
        .queryParam("userId", 1)
        .when()
        .get("/api/v2/stats/monthly-places")
        .then()
        .statusCode(200);
  }

  @ParameterizedTest
  @ValueSource(strings = { "dashboard", "monthly-places" })
  public void testInvalidDateReturnsBadRequest(String endpoint) {
    assertBadRequest(endpoint, Map.of("dateFrom", "2026-01-01", "dateTo", VALID_DATE), "Invalid", "dateFrom");
    assertBadRequest(endpoint, Map.of("dateFrom", VALID_DATE, "dateTo", "not-a-date"), "Invalid", "dateTo");
  }

  @ParameterizedTest
  @ValueSource(strings = { "dashboard", "monthly-places" })
  public void testMissingDateReturnsBadRequest(String endpoint) {
    assertBadRequest(endpoint, Map.of("dateTo", VALID_DATE), "Missing", "dateFrom");
    assertBadRequest(endpoint, Map.of("dateFrom", VALID_DATE), "Missing", "dateTo");
    assertBadRequest(endpoint, Map.of("dateFrom", "", "dateTo", VALID_DATE), "Missing", "dateFrom");
  }

  private void assertBadRequest(String endpoint, Map<String, String> params, String problem, String paramName) {
    given()
        .queryParams(params)
        .queryParam("userId", 1)
        .when()
        .get("/api/v2/stats/" + endpoint)
        .then()
        .statusCode(400)
        .contentType(MediaType.APPLICATION_JSON)
        .body("message", allOf(containsString(problem), containsString("'" + paramName + "'"),
            containsString("ISO-8601")));

    verifyNoInteractions(dashboardService);
  }

  @Test
  public void testPing() {
    given()
        .when()
        .get("/api/v2/stats/ping")
        .then()
        .statusCode(200)
        .body("status", is("ok"));
  }
}
