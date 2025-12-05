import { Inventario } from "@/types";
import { useEffect, useState } from "react";

export function useFetchInventario(url: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<null | string>();
  const [dataInventario, setDataInventario] = useState<undefined | Inventario>(undefined);
  const [lastUpdated, setLastUpdated] = useState<null | Date>();
  const [intervalMS, setIntervalMS] = useState(300000);
  async function fetchInv() {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(url);

      if (!res.ok) {
        throw new Error(res.statusText);
      }

      const json = await res.json();
      setDataInventario(json);
      setLastUpdated(new Date());
    } catch (err: any) {
      console.error("❌ Error en fetch:", err);
      setError(err.message ?? "Error desconocido");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    fetchInv();

    const id = setInterval(fetchInv, intervalMS);

    return () => clearInterval(id);
  }, [url, intervalMS]);
  return {
    dataInventario,
    loading,
    error,
    lastUpdated,
    forceRefresh: fetchInv,
  };
}
