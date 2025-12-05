import { ListaDeSucursales } from "@/types";
import { useEffect, useState } from "react";

export function useFetchSuc() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<null | string>();
  const [dataSucursales, setDataInventario] = useState<undefined | ListaDeSucursales>(
    undefined
  );

  async function fetchSuc() {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch("http://192.168.3.66:3000/api/sucursales");

      if (!res.ok) {
        throw new Error(res.statusText);
      }

      const json = await res.json();
      setDataInventario(json);
    } catch (err: any) {
      console.error("❌ Error en fetch:", err);
      setError(err.message ?? "Error desconocido");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    fetchSuc();
  }, []);

  return {
    dataSucursales,
    loading,
    error,
    forceRefresh: fetchSuc,
  };
}
