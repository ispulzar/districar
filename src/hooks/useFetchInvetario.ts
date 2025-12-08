import { Inventario } from "@/types";
import { useEffect, useState } from "react";

export function useFetchInventario(
  url: string,
  options?: { autoRefresh?: boolean; interval?: number }
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<null | string>();
  const [dataInventario, setDataInventario] = useState<Inventario>();
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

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

  // Ejecutar al cambiar URL
  useEffect(() => {
    fetchInv();
  }, [url]);

  // Auto-refresh
  useEffect(() => {
    if (!options?.autoRefresh) return;

    const intervalTime = options.interval ?? 5000; // 5s default

    const interval = setInterval(() => {
      fetchInv();
    }, intervalTime);

    return () => clearInterval(interval);
  }, [url, options?.autoRefresh, options?.interval]);

  return {
    dataInventario,
    loading,
    error,
    lastUpdated,
    forceRefresh: fetchInv,
  };
}
