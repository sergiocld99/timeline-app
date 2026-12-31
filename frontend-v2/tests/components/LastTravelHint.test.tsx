import type { Travel } from "@/types/travel";

import { cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, expect, it } from "vitest";

import LastTravelHint from "@/components/forms/LastTravelHint";

import messages from "../../messages/es.json";

const lastTravel = {
  endTime: "2020-01-15T15:34:00.000Z",
  destination: { _id: "home", name: "Casa" },
} as unknown as Travel;

const renderHint = (origin: string) => render(
  <NextIntlClientProvider locale="es" messages={messages} timeZone="UTC">
    <LastTravelHint lastTravel={lastTravel} origin={origin} />
  </NextIntlClientProvider>
);

afterEach(cleanup);

it("leaves the place out when the origin already shows it", () => {
  renderHint("home");
  expect(screen.getByText(/^Último viaje: .*, llegada 15:34$/)).toBeTruthy();
});

it("names the place when another origin is chosen", () => {
  renderHint("work");
  expect(screen.getByText(/llegada 15:34 a Casa$/)).toBeTruthy();
});
