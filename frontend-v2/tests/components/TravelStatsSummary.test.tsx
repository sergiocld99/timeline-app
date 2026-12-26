import type { Travel, TravelStats } from "@/types/travel";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";

import TravelStatsSummary from "@/components/charts/TravelStatsSummary";

import messages from "../../messages/es.json";

const { statsMock } = vi.hoisted(() => ({ statsMock: { current: undefined as TravelStats | undefined } }));

vi.mock("@/hooks/useTravelStats", () => ({ useTravelStats: () => ({ stats: statsMock.current }) }));

const renderPlaces = (zipcodes: string[], days = ["05"]) => {
  const travels = zipcodes.map((zipcode, index) => {
    const place = { name: `Place ${zipcode}`, zipcode, latitude: -34, longitude: -58 };
    const day = `2026-12-${days[index % days.length]}`;
    return { startTime: `${day}T10:00:00.000Z`, endTime: `${day}T11:00:00.000Z`, origin: place, destination: place, distance: 5 };
  }) as Travel[];
  statsMock.current = { averageLatitude: -34, averageLongitude: -58, placesVisited: { count: zipcodes.length, zipcodes } } as TravelStats;

  render(
    <NextIntlClientProvider locale="es" messages={messages}>
      <TravelStatsSummary travels={travels} />
    </NextIntlClientProvider>
  );
  fireEvent.click(screen.getByRole("button", { name: "Visitaste" }));
};

afterEach(cleanup);

describe("TravelStatsSummary places by jurisdiction", () => {
  it("shows the count of each jurisdiction", () => {
    renderPlaces(["B1800", "B1900", "C1000"]);

    expect(screen.getByText("1 CABA")).toBeTruthy();
    expect(screen.getByText("2 Provincia")).toBeTruthy();
  });

  it.each([
    [["B1800", "B1900"], "todos en Provincia"],
    [["C1000"], "en CABA"],
    [["X5000", "X5100"], "2 Otros"],
  ])("summarizes %j as '%s' when all are in the same jurisdiction", (zipcodes, expected) => {
    renderPlaces(zipcodes);

    expect(screen.getByText(expected)).toBeTruthy();
  });
});

describe("TravelStatsSummary highlights worth showing", () => {
  const getLabels = () => screen.getAllByRole("button").filter(button => button.hasAttribute("aria-current")).map(button => button.title);

  it("shows every highlight when the travels span several days", () => {
    renderPlaces(["B1800", "C1000"], ["06", "05"]);

    expect(getLabels()).toEqual(["Visitaste", "Centro", "Viaje más largo", "Día más activo", "Más tiempo sin volver"]);
    expect(screen.getByText("en 2 días")).toBeTruthy();
  });

  it("hides the ones that compare days, and the day count, on a single day", () => {
    renderPlaces(["B1800", "C1000"]);

    expect(getLabels()).toEqual(["Visitaste", "Centro", "Viaje más largo"]);
    expect(screen.queryByText("en 1 día")).toBeNull();
  });

  it("also hides the longest travel when there is only one", () => {
    renderPlaces(["B1800"]);

    expect(getLabels()).toEqual(["Visitaste", "Centro"]);
  });
});
