import FHIR from "fhirclient";
import type Client from "fhirclient/lib/Client";
import { CBC_COMPONENTS } from "./cbc";
import type { PatientInfo } from "./types";

export function buildObservationQuery(): string {
  const codes = CBC_COMPONENTS.map((c) => c.loincCode).join(",");
  return `Observation?category=laboratory&code=${codes}&_sort=-date&_count=50`;
}

export async function smartLaunch(): Promise<void> {
  await FHIR.oauth2.authorize({
    clientId: import.meta.env.VITE_EPIC_CLIENT_ID,
    scope: "launch openid fhirUser patient/Patient.read patient/Observation.read",
    redirectUri: import.meta.env.VITE_EPIC_REDIRECT_URI,
  });
}

export async function smartReady(): Promise<Client> {
  return FHIR.oauth2.ready();
}

export function parsePatientResource(patient: fhir4.Patient): PatientInfo {
  const name = patient.name?.[0];
  const display = name
    ? [name.family, (name.given ?? []).join(" ")].filter(Boolean).join(", ")
    : "Unknown";

  const mrn =
    patient.identifier?.find((id) =>
      id.type?.coding?.some((c) => c.code === "MR")
    )?.value ??
    patient.id ??
    "";

  return {
    id: patient.id ?? "",
    name: display,
    birthDate: patient.birthDate ?? "",
    mrn,
  };
}

export async function fetchPatient(client: Client): Promise<PatientInfo> {
  const patient = await client.patient.read();
  return parsePatientResource(patient as fhir4.Patient);
}

export async function fetchCBCObservations(
  client: Client
): Promise<fhir4.Observation[]> {
  const query = buildObservationQuery();
  const bundle = await client.patient.request(query, { flat: true });
  return (bundle as fhir4.Observation[]) ?? [];
}
