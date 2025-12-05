import { ModalConfig } from "@/components/ModalConfig";
import PopSelectSuc from "@/components/PopSelectSuc";
import { useFetchInventario } from "@/hooks/useFetchInvetario";
import DefaultLayout from "@/layouts/default";
import { useDisclosure } from "@heroui/modal";
import {
  Table,
  TableHeader,
  TableBody,
  TableColumn,
  TableRow,
  TableCell,
} from "@heroui/table";
import { useEffect, useMemo, useState } from "react";

const dataInventarioEjemplo = {
  items: [
    {
      descripcion: "Item 1",
      piso: 0,
      almacen: 15,
      minimo: 5,
      COD_NASA: 12345,
    },
    {
      descripcion: "Item 2",
      piso: 3,
      almacen: 7,
      minimo: 5,
      COD_NASA: 67890,
    },
    {
      descripcion: "Item 3",
      piso: 8,
      almacen: 8,
      minimo: 2,
      COD_NASA: 11223,
    },
    {
      descripcion: "Item 3",
      piso: 8,
      almacen: 8,
      minimo: 2,
      COD_NASA: 11225,
    },
    {
      descripcion: "Item 3",
      piso: 8,
      almacen: 8,
      minimo: 2,
      COD_NASA: 11227,
    },
    {
      descripcion: "Item 3",
      piso: 8,
      almacen: 8,
      minimo: 2,
      COD_NASA: 11229,
    },
    {
      descripcion: "Item 3",
      piso: 8,
      almacen: 8,
      minimo: 2,
      COD_NASA: 11231,
    },
    {
      descripcion: "Item 3",
      piso: 8,
      almacen: 8,
      minimo: 2,
      COD_NASA: 11233,
    },
    {
      descripcion: "Item 3",
      piso: 8,
      almacen: 8,
      minimo: 2,
      COD_NASA: 11234,
    },
    {
      descripcion: "Item 3",
      piso: 8,
      almacen: 8,
      minimo: 2,
      COD_NASA: 11235,
    },
    {
      descripcion: "Item 3",
      piso: 8,
      almacen: 8,
      minimo: 2,
      COD_NASA: 11236,
    },
    {
      descripcion: "Item 3",
      piso: 8,
      almacen: 8,
      minimo: 2,
      COD_NASA: 11237,
    },
    {
      descripcion: "Item 3",
      piso: 8,
      almacen: 8,
      minimo: 2,
      COD_NASA: 11239,
    },
    {
      descripcion: "Item 3",
      piso: 8,
      almacen: 8,
      minimo: 2,
      COD_NASA: 11241,
    },
    {
      descripcion: "Item 3",
      piso: 8,
      almacen: 8,
      minimo: 2,
      COD_NASA: 11243,
    },
    {
      descripcion: "Item 3",
      piso: 8,
      almacen: 8,
      minimo: 2,
      COD_NASA: 11245,
    },
    {
      descripcion: "Item 3",
      piso: 8,
      almacen: 8,
      minimo: 2,
      COD_NASA: 11247,
    },
    {
      descripcion: "Item 3",
      piso: 8,
      almacen: 8,
      minimo: 2,
      COD_NASA: 11249,
    },
    {
      descripcion: "Item 3",
      piso: 8,
      almacen: 8,
      minimo: 2,
      COD_NASA: 11251,
    },
    {
      descripcion: "Item 3",
      piso: 0,
      almacen: 8,
      minimo: 2,
      COD_NASA: 11253,
    },
  ],
};

type ItemInv = (typeof dataInventarioEjemplo.items)[number];

function getPisoStatus(item: ItemInv): "red" | "yellow" | "green" {
  const nivelPiso = item.minimo > 0 ? item.piso / item.minimo : 0;

  if (item.piso === 0) return "red"; // 0%
  if (item.piso < item.minimo && nivelPiso <= 0.5) return "yellow"; // <= 50% del mínimo
  if (item.piso < item.minimo) return "yellow"; // debajo del mínimo
  return "green"; // normal o por encima
}

function getStatusPriority(status: "red" | "yellow" | "green"): number {
  if (status === "red") return 0; // primero
  if (status === "yellow") return 1; // segundo
  return 2; // tercero
}

const MAXIMOS_STORAGE_KEY = "monitor_maximos";

export function IndexPage() {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  // Inicializar máximos desde localStorage
  const [maximos, setMaximos] = useState<Record<number, number>>(() => {
    try {
      const raw = localStorage.getItem(MAXIMOS_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as Record<string, number>;
      // Convertir claves string -> number
      const normalized: Record<number, number> = {};
      Object.entries(parsed).forEach(([k, v]) => {
        const numKey = Number(k);
        if (!Number.isNaN(numKey)) {
          normalized[numKey] = v;
        }
      });
      return normalized;
    } catch {
      return {};
    }
  });

  // Guardar en localStorage cuando cambien los máximos
  useEffect(() => {
    try {
      localStorage.setItem(MAXIMOS_STORAGE_KEY, JSON.stringify(maximos));
    } catch {
      // ignorar errores de almacenamiento
    }
  }, [maximos]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === "y") {
        event.preventDefault();
        onOpen();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onOpen]);

  const { loading, error } = useFetchInventario("localhost:3000/inventario");

  const sortedItems = useMemo(() => {
    // 1️⃣ obtener datos reales del hook
    const items = dataInventarioEjemplo?.items ?? [];

    // 2️⃣ copia para ordenar
    const copy = [...items];

    // 3️⃣ ordenar según estatus
    copy.sort((a, b) => {
      const sa = getPisoStatus(a);
      const sb = getPisoStatus(b);
      return getStatusPriority(sa) - getStatusPriority(sb);
    });

    return copy;
  }, [dataInventarioEjemplo]); // 👈 ahora se actualiza cuando llegan datos nuevos

  const handleMaximoChange = (cod: number, value: string) => {
    const num = Number(value);
    setMaximos((prev) => ({
      ...prev,
      [cod]: Number.isNaN(num) ? 0 : num,
    }));
  };

  return (
    <DefaultLayout>
      <ModalConfig isOpen={isOpen} onOpenChange={onOpenChange} />

      <div className="w-full mb-8">
        <p className="text-center font-bold text-3xl">
          Monitor Disprocar
          <PopSelectSuc />
        </p>
      </div>

      {/* {loading && <p>Loading...</p>}
      {error && <p>Error: {error}</p>} */}

      <Table
        isVirtualized
        isHeaderSticky
        aria-label="Inventario"
        maxTableHeight={600}
        rowHeight={40}
        className="font-bold rounded-xl shadow-lg overflow-hidden"
      >
        <TableHeader>
          <TableColumn width={200} className="text-center font-bold">
            CÓDIGO
          </TableColumn>
          <TableColumn width={700} className="text-center font-bold">
            DESCRIPCIÓN
          </TableColumn>
          <TableColumn width={120} className="text-center font-bold">
            PISO DE VENTA
          </TableColumn>
          <TableColumn width={120} className="text-center font-bold">
            MÁXIMO
          </TableColumn>
          <TableColumn width={120} className="text-center font-bold">
            DIFERENCIA
          </TableColumn>
        </TableHeader>

        <TableBody items={sortedItems} emptyContent="No hay datos disponibles">
          {(item) => {
            const maximo = maximos[item.COD_NASA] ?? 0;
            const diferencia = maximo - item.piso;

            let diffColor = "text-green-600";
            if (diferencia <= 0) {
              diffColor = "text-red-600 font-bold";
            } else if (diferencia > 0 && diferencia <= item.minimo) {
              diffColor = "text-yellow-500 font-bold";
            } else if (diferencia > item.minimo) {
              diffColor = "text-green-600 font-bold";
            }

            return (
              <TableRow
                key={item.COD_NASA}
                className="odd:bg-neutral-100 even:bg-neutral-200 hover:bg-neutral-300 transition-colors"
              >
                <TableCell className="font-semibold text-center">
                  {item.COD_NASA}
                </TableCell>

                <TableCell>{item.descripcion}</TableCell>

                <TableCell className="text-center">{item.piso}</TableCell>

                <TableCell className="text-center">
                  <input
                    type="number"
                    className="w-20 text-center border rounded px-1 py-0.5 text-sm"
                    onChange={(e) =>
                      handleMaximoChange(item.COD_NASA, e.target.value)
                    }
                  />
                </TableCell>

                <TableCell className={`text-center ${diffColor}`}>
                  {Number.isNaN(diferencia) ? "-" : diferencia}
                </TableCell>
              </TableRow>
            );
          }}
        </TableBody>
      </Table>
    </DefaultLayout>
  );
}
