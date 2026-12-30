import type { Travel } from "@/types/travel";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, expect, it, vi } from "vitest";

import RouteDirectionSelector from "@/components/selectors/RouteDirectionSelector";

import messages from "../../messages/es.json";

const travel = (origin: string) => ({ origin: { _id: origin }, duration: 10, distance: 2 }) as unknown as Travel;

afterEach(cleanup);

it("labels the trips as outbound and return from the first location", () => {
  const onValueChange = vi.fn();
  render(
    <NextIntlClientProvider locale="es" messages={messages}>
      <RouteDirectionSelector
        travels={[travel("home"), travel("home"), travel("centro")]}
        locationAId="home"
        names={["Casa", "Centro"]}
        value="all"
        onValueChange={onValueChange}
      />
    </NextIntlClientProvider>
  );

  fireEvent.click(screen.getByRole("button", { name: /Ida a Centro.*2 viajes/ }));
  expect(onValueChange).toHaveBeenLastCalledWith("forward");

  fireEvent.click(screen.getByRole("button", { name: /Vuelta a Casa.*1 viaje/ }));
  expect(onValueChange).toHaveBeenLastCalledWith("backward");
});
