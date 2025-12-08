import { useEffect, useMemo, useState } from "react";
import { useDisclosure } from "@heroui/modal";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Input } from "@heroui/input";
import { Spinner } from "@heroui/spinner";

import DefaultLayout from "@/layouts/default";
import { ModalConfig } from "@/components/ModalConfig";
import PopSelectSuc from "@/components/PopSelectSuc";
import { useFetchInventario } from "@/hooks/useFetchInvetario";

// --- 1. TIPOS Y CONSTANTES ---

export interface ItemInv {
  maestro: string;
  descripcion: string;
  cod_suc: string;
  existencia: string;
}

type PisoStatus = "red" | "yellow" | "green";

const MAXIMOS_STORAGE_KEY = "monitor_maximos";
const BASE_EXISTENCIAS_URL =
  "http://192.168.3.66:3000/api/existencias/sucursal";

// --- 2. HELPERS DE NEGOCIO ---

// Ahora el status solo depende de la existencia
function getPisoStatus(item: ItemInv): PisoStatus {
  if (Number(item.existencia) === 0) return "red";
  // Si quieres un "amarillo" podrías meter un umbral fijo aquí
  // ej: if (Number(item.existencia) > 0 && Number(item.existencia) <= 5) return "yellow";
  return "green";
}

function getStatusPriority(status: PisoStatus): number {
  if (status === "red") return 0;
  if (status === "yellow") return 1;
  return 2;
}

function getStatusColorClass(status: PisoStatus): string {
  if (status === "red") return "bg-red-500";
  if (status === "yellow") return "bg-yellow-500";
  return "bg-green-500";
}

// Diferencia: máximo (usuario) - existencia
function getDiferenciaColor(diferencia: number): string {
  if (diferencia < 0) return "text-yellow-600 font-semibold"; // existencia > máximo
  if (diferencia === 0) return "text-green-600 font-semibold"; // en el máximo
  return "text-red-600 font-bold"; // falta producto para llegar al máximo
}

// --- 3. HOOK PARA MANEJAR Y PERSISTIR MÁXIMOS ---

function usePersistedMaximos() {
  const [maximos, setMaximos] = useState<Record<string, number>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = window.localStorage.getItem(MAXIMOS_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as Record<string, number>;
      const normalized: Record<string, number> = {};
      Object.entries(parsed).forEach(([k, v]) => {
        normalized[k] = v;
      });
      return normalized;
    } catch {
      return {};
    }
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(MAXIMOS_STORAGE_KEY, JSON.stringify(maximos));
    } catch {
      // Ignorar errores de localStorage
    }
  }, [maximos]);

  const updateMaximo = (key: string, value: string) => {
    const num = parseFloat(value);
    if (Number.isNaN(num) || num < 0) return;
    setMaximos((prev) => ({ ...prev, [key]: num }));
  };

  // Setear un máximo global para una lista de items (ya filtrados por sucursal)
  const setGlobalMaximosForItems = (items: ItemInv[], value: number) => {
    setMaximos((prev) => {
      const updated = { ...prev };
      items.forEach((item) => {
        const key = `${item.cod_suc}-${item.maestro}`;
        updated[key] = value;
      });
      return updated;
    });
  };

  return { maximos, updateMaximo, setGlobalMaximosForItems };
}

// --- 4. COMPONENTE PRINCIPAL ---

export function IndexPage() {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [selectedSuc, setSelectedSuc] = useState<string>("");

  // input del máximo general (visible)
  const [globalMaxInput, setGlobalMaxInput] = useState<string>("");

  // URL dinámica según sucursal seleccionada
  const inventarioUrl = useMemo(() => {
    if (!selectedSuc) return `${BASE_EXISTENCIAS_URL}`; // opcional: URL por defecto
    return `${BASE_EXISTENCIAS_URL}/${selectedSuc}`;
  }, [selectedSuc]);

  const {
    dataInventario: realInventarioData,
    loading,
    error,
  } = useFetchInventario(inventarioUrl, { autoRefresh: true, interval: 80000 });

  const { maximos, updateMaximo, setGlobalMaximosForItems } =
    usePersistedMaximos();

  // Ordenar ítems por prioridad de status
  const sortedItems = useMemo(() => {
    const items: ItemInv[] = realInventarioData?.existencias ?? [];
    return [...items].sort((a, b) => {
      const sa = getPisoStatus(a);
      const sb = getPisoStatus(b);
      return getStatusPriority(sa) - getStatusPriority(sb);
    });
  }, [realInventarioData]);

  // Atajo de teclado (Ctrl + Y) para abrir ModalConfig
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key.toLowerCase() === "y") {
        event.preventDefault();
        onOpen();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onOpen]);

  // Al cambiar sucursal, limpiamos el input visual de máximo general
  useEffect(() => {
    setGlobalMaxInput("");
  }, [selectedSuc]);

  // Handler para el input general que actualiza todos los máximos de la sucursal actual
  const handleGlobalMaxChange = (value: string) => {
    setGlobalMaxInput(value);
    const num = parseFloat(value);
    if (Number.isNaN(num) || num < 0) return;
    setGlobalMaximosForItems(sortedItems, num);
  };

  return (
    <DefaultLayout>
      <ModalConfig isOpen={isOpen} onOpenChange={onOpenChange} />

      {/* HEADER PRINCIPAL */}
      <div className="w-full mb-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <h1 className="text-center md:text-left font-bold text-2xl md:text-3xl text-white">
            Monitor Disprocar
          </h1>

          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="flex items-center gap-3">
              <span className="text-sm text-neutral-200">Sucursal:</span>
              <PopSelectSuc
                selectedSuc={selectedSuc}
                setSelectedSuc={setSelectedSuc}
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm text-neutral-200">Máximo general:</span>
              <Input
                type="number"
                min={0}
                step="0.01"
                size="sm"
                variant="bordered"
                radius="sm"
                className="w-28"
                value={globalMaxInput}
                onChange={(e) => handleGlobalMaxChange(e.target.value)}
                aria-label="Máximo general para todos los productos de la sucursal"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ESTADOS DE CARGA / ERROR */}
      {loading && (
        <div className="flex flex-col items-center justify-center gap-2 my-6">
          <Spinner size="lg" />
        </div>
      )} 

      {error && (
        <p className="text-center text-red-500 mb-4">
          Error al cargar inventario: {error}
        </p>
      )}

      {/* CARD PRINCIPAL */}
      <Card className="w-full mx-auto rounded-xl border border-neutral-800 bg-neutral-900/70 backdrop-blur">
        <CardHeader className="sticky top-0 z-10 bg-neutral-900/80 border-b border-neutral-800">
          <div className="grid grid-cols-1 md:grid-cols-8 gap-2 w-full text-xs md:text-sm font-semibold text-neutral-200 uppercase tracking-wide">
            <div className="col-span-1 text-center">Status</div>
            <div className="col-span-1 text-center">Código</div>
            <div className="col-span-3 text-left">Descripción</div>
            <div className="col-span-1 text-center">Existencia</div>
            <div className="col-span-1 text-center">Máximo</div>
            <div className="col-span-1 text-center">Diferencia</div>
          </div>
        </CardHeader>

        <CardBody className="p-0">
          <div className="max-h-[600px] overflow-y-auto">
            {sortedItems.length === 0 && !loading ? (
              <div className="p-12 text-center text-neutral-500">
                No hay datos disponibles para la sucursal seleccionada.
              </div>
            ) : (
              sortedItems.map((item) => {
                const status = getPisoStatus(item);
                const statusClass = getStatusColorClass(status);

                // clave única por sucursal + producto
                const key = `${item.cod_suc}-${item.maestro}`;
                const maximo = maximos[key] ?? 0;

                const existenciaNum = Number(item.existencia) || 0;
                const diferencia = maximo - existenciaNum;
                const diffColor = getDiferenciaColor(diferencia);

                return (
                  <div
                    key={key}
                    className="grid grid-cols-1 md:grid-cols-8 gap-2 p-3 md:p-4 border-b border-neutral-800 hover:bg-neutral-800/70 transition-colors duration-150 odd:bg-neutral-900 even:bg-neutral-900/80 text-neutral-100"
                  >
                    {/* STATUS */}
                    <div className="flex justify-center items-center">
                      <span
                        className={`w-4 h-4 rounded-full ${statusClass}`}
                        title={`Estatus existencia: ${status.toUpperCase()}`}
                      />
                    </div>

                    {/* CÓDIGO */}
                    <div className="flex justify-center items-center text-sm md:text-base font-semibold">
                      {item.maestro}
                    </div>

                    {/* DESCRIPCIÓN */}
                    <div className="col-span-3 flex items-center text-sm md:text-base">
                      <span className="line-clamp-2">{item.descripcion}</span>
                    </div>

                    {/* EXISTENCIA */}
                    <div className="flex justify-center items-center text-sm md:text-base font-medium">
                      {existenciaNum.toFixed(2)}
                    </div>

                    <div className="flex justify-center items-center">
                      <Input
                        type="text"
                        value={maximo.toString()}
                        onChange={(e) => updateMaximo(key, e.target.value)}
                        className="w-24"
                        size="sm"
                        variant="bordered"
                        radius="sm"
                        aria-label={`Máximo para código ${item.maestro}`}
                      />
                    </div>

                    {/* DIFERENCIA */}
                    <div
                      className={`flex justify-center items-center text-sm md:text-base font-bold ${diffColor}`}
                    >
                      {diferencia.toFixed(2)}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardBody>
      </Card>
    </DefaultLayout>
  );
}

export default IndexPage;
