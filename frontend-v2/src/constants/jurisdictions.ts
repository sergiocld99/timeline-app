// Jurisdictions of the visited places, identified by the first letter of the zipcode.
export const JURISDICTIONS = [
  { prefix: "C", key: "capital" },
  { prefix: "B", key: "buenosAires" },
  { prefix: "U", key: "uruguay" },
] as const;

export type Jurisdiction = typeof JURISDICTIONS[number];

export const getJurisdiction = (zipcode?: string): Jurisdiction | undefined =>
  JURISDICTIONS.find(({ prefix }) => zipcode?.toUpperCase().startsWith(prefix));
