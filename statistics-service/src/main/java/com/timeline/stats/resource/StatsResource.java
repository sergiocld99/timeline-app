package com.timeline.stats.resource;

import com.timeline.stats.dto.TravelStatsDTO;
import com.timeline.stats.dto.StatsRequestDTO;
import com.timeline.stats.dto.MapConfigDTO;
import com.timeline.stats.dto.PlacesVisitedDTO;
import com.timeline.stats.dto.DashboardStatsDTO;
import com.timeline.stats.service.StatsService;
import com.timeline.stats.service.MapService;
import com.timeline.stats.service.DashboardService;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.openapi.annotations.Operation;
import org.eclipse.microprofile.openapi.annotations.tags.Tag;

import java.time.Instant;
import java.time.format.DateTimeParseException;
import java.util.Map;

/**
 * REST API for travel statistics
 */
@Path("/api/v2/stats")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Tag(name = "Statistics", description = "Travel statistics endpoints")
public class StatsResource {

  @Inject
  StatsService statsService;

  @Inject
  MapService mapService;

  @Inject
  DashboardService dashboardService;

  @GET
  @Path("/ping")
  @Operation(summary = "Health check endpoint")
  public String ping() {
    return "{\"status\":\"ok\",\"service\":\"statistics-service\",\"version\":\"1.0.0\"}";
  }

  @POST
  @Path("/travels/from-ids")
  @Operation(summary = "Get basic travel statistics from weighted travels")
  public TravelStatsDTO getTravelStatsFromWeighted(StatsRequestDTO request) {
    return statsService.calculateBasicStatsFromIds(request.travels());
  }

  @POST
  @Path("/travels/map-config")
  @Operation(summary = "Get map configuration from travels")
  public MapConfigDTO getMapConfig(StatsRequestDTO request) {
    return mapService.calculateMapConfigFromIds(request.travels());
  }

  @GET
  @Path("/dashboard")
  @Operation(summary = "Get dashboard statistics (monthly breakdown, top routes, home) for a date range")
  public DashboardStatsDTO getDashboardStats(
    @QueryParam("dateFrom") String dateFrom,
    @QueryParam("dateTo") String dateTo,
    @QueryParam("userId") Integer userId
  ) {
    return dashboardService.calculateDashboardStats(parseDate("dateFrom", dateFrom), parseDate("dateTo", dateTo), userId);
  }

  @GET 
  @Path("/monthly-places")
  public PlacesVisitedDTO getMonthlyPlaces(
    @QueryParam("dateFrom") String dateFrom,
    @QueryParam("dateTo") String dateTo,
    @QueryParam("userId") Integer userId
  ) {
    return dashboardService.calculateMonthlyPlaces(parseDate("dateFrom", dateFrom), parseDate("dateTo", dateTo), userId);
  }

  private static Instant parseDate(String name, String value) {
    if (value == null || value.isBlank()) {
      throw badRequest("Missing required query param '" + name + "'");
    }

    try {
      return Instant.parse(value);
    } catch (DateTimeParseException e) {
      throw badRequest("Invalid query param '" + name + "'");
    }
  }

  private static BadRequestException badRequest(String problem) {
    String message = problem + ": expected an ISO-8601 timestamp such as 2026-01-01T00:00:00.000Z";

    return new BadRequestException(Response.status(Response.Status.BAD_REQUEST)
      .type(MediaType.APPLICATION_JSON)
      .entity(Map.of("message", message))
      .build());
  }
}
