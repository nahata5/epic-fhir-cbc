import { useState, useEffect } from "react";
import type Client from "fhirclient/lib/Client";
import { smartLaunch, smartReady } from "./lib/fhir";
import Loading from "./components/Loading";
import ErrorDisplay from "./components/ErrorDisplay";
import Dashboard from "./components/Dashboard";

export default function App() {
  const [client, setClient] = useState<Client | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hasLaunchParams = params.has("iss") && params.has("launch");
    const hasCode = params.has("code");

    if (hasLaunchParams) {
      smartLaunch().catch((err) =>
        setError(err instanceof Error ? err.message : "Launch failed")
      );
    } else if (hasCode || sessionStorage.getItem("SMART_KEY")) {
      smartReady()
        .then(setClient)
        .catch((err) =>
          setError(err instanceof Error ? err.message : "Authorization failed")
        );
    } else {
      setError(
        "No launch parameters detected. This app must be launched from Epic."
      );
    }
  }, []);

  if (error) return <ErrorDisplay message="Launch Error" detail={error} />;
  if (!client) return <Loading />;
  return <Dashboard client={client} />;
}
