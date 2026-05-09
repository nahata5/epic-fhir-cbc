import { useState, useEffect } from "react";
import type Client from "fhirclient/lib/Client";
import { fetchPatient, fetchCBCObservations } from "../lib/fhir";
import { groupByComponent } from "../lib/cbc";
import type { PatientInfo, CBCComponentWithTrend } from "../lib/types";
import PatientBanner from "./PatientBanner";
import CBCTable from "./CBCTable";
import CBCTrend from "./CBCTrend";
import Loading from "./Loading";
import ErrorDisplay from "./ErrorDisplay";

interface DashboardProps {
  client: Client;
}

export default function Dashboard({ client }: DashboardProps) {
  const [patient, setPatient] = useState<PatientInfo | null>(null);
  const [cbcData, setCbcData] = useState<CBCComponentWithTrend[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [pt, observations] = await Promise.all([
          fetchPatient(client),
          fetchCBCObservations(client),
        ]);
        setPatient(pt);
        setCbcData(groupByComponent(observations));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load data");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [client]);

  if (loading) return <Loading />;
  if (error) return <ErrorDisplay message="Failed to load patient data" detail={error} />;
  if (!patient) return <ErrorDisplay message="No patient context" detail="This app must be launched from within Epic." />;

  return (
    <div className="min-h-screen bg-gray-50">
      <PatientBanner patient={patient} />
      <div className="max-w-5xl mx-auto p-6">
        <h1 className="text-xl font-semibold text-gray-900 mb-4">
          CBC Results
        </h1>
        {cbcData.length === 0 ? (
          <p className="text-gray-500">No CBC results found for this patient.</p>
        ) : (
          <>
            <div className="bg-white rounded-lg shadow">
              <CBCTable data={cbcData} />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 mt-8 mb-4">
              Trends
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {cbcData.map((item) => (
                <div
                  key={item.component.loincCode}
                  className="bg-white rounded-lg shadow p-3"
                >
                  <p className="text-xs font-medium text-gray-500 mb-1">
                    {item.component.name}
                  </p>
                  <CBCTrend item={item} />
                </div>
              ))}
            </div>
          </>
        )}
        <p className="text-xs text-gray-400 mt-8 text-center">
          Data retrieved via FHIR R4 API &middot;{" "}
          {new Date().toLocaleString()}
        </p>
      </div>
    </div>
  );
}
