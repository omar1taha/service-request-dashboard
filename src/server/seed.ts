import type {
  Coordinates,
  Provider,
  ProviderStatus,
  RequestStatus,
  ServiceRequest,
} from "@/lib/api-types";

const MINUTE = 60_000;
const REQUEST_COUNT = 40;
const CITY_CENTER: Coordinates = { lat: 51.5074, lng: -0.1278 };

const PROVIDERS: [name: string, status: ProviderStatus][] = [
  ["Northside Transport", "available"],
  ["Riverside Couriers", "busy"],
  ["Metro Assist", "available"],
  ["Parkway Services", "busy"],
  ["Beacon Logistics", "available"],
  ["Harbour Support", "offline"],
];

const FIRST_NAMES = [
  "Alex",
  "Blake",
  "Casey",
  "Devon",
  "Ellis",
  "Frankie",
  "Gray",
  "Harper",
];
const LAST_NAMES = ["Archer", "Bennett", "Carver", "Dalton", "Everett"];

const STATUS_CYCLE: RequestStatus[] = [
  "pending",
  "accepted",
  "completed",
  "pending",
  "cancelled",
];

function pointFor(index: number): Coordinates {
  const angle = index * 2.4;
  const radius = 0.01 + (index % 7) * 0.006;
  return {
    lat: Number((CITY_CENTER.lat + Math.sin(angle) * radius).toFixed(5)),
    lng: Number((CITY_CENTER.lng + Math.cos(angle) * radius * 1.6).toFixed(5)),
  };
}

function customerFor(index: number): string {
  return `${FIRST_NAMES[index % FIRST_NAMES.length]} ${LAST_NAMES[index % LAST_NAMES.length]}`;
}

export function createPendingRequest(
  index: number,
  now: number,
): ServiceRequest {
  const createdAt = new Date(now).toISOString();
  return {
    id: `REQ-${1001 + index}`,
    customer: customerFor(index),
    provider: null,
    status: "pending",
    pickup: pointFor(index),
    destination: pointFor(index + 50),
    createdAt,
    updatedAt: createdAt,
    version: 1,
  };
}

export function createSeed(now: number): {
  providers: Provider[];
  requests: ServiceRequest[];
} {
  const providers = PROVIDERS.map(([name, status], index): Provider => ({
    id: `PRV-${index + 1}`,
    name,
    status,
    location: pointFor(index + 100),
    locationUpdatedAt: new Date(
      now - (status === "offline" ? 45 * MINUTE : index * 2_000),
    ).toISOString(),
    version: 1,
  }));

  const requests = Array.from({ length: REQUEST_COUNT }, (_, index) => {
    const status = STATUS_CYCLE[index % STATUS_CYCLE.length];
    const provider = providers[index % providers.length];
    const isAssigned =
      status === "accepted" ||
      status === "completed" ||
      (status === "cancelled" && index % 2 === 0);
    const createdAt = now - (REQUEST_COUNT - index) * 37 * MINUTE;
    const updatedAt =
      status === "pending"
        ? createdAt
        : createdAt + (5 + (index % 6) * 4) * MINUTE;

    return {
      ...createPendingRequest(index, createdAt),
      provider: isAssigned ? { id: provider.id, name: provider.name } : null,
      status,
      updatedAt: new Date(updatedAt).toISOString(),
    };
  });

  return { providers, requests };
}
