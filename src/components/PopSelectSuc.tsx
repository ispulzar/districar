import { useFetchSuc } from "@/hooks/useSucursales";
import { Button } from "@heroui/button";
import { Popover, PopoverTrigger, PopoverContent } from "@heroui/popover";

export default function PopSelectSuc({
  selectedSuc,
  setSelectedSuc,
}: {
  selectedSuc: string;
  setSelectedSuc: (value: string) => void;
}) {
  const { dataSucursales } = useFetchSuc();

  return (
    <Popover placement="right">
      <PopoverTrigger>
        <Button>Seleccionar {selectedSuc || "Sucursal"}</Button>
      </PopoverTrigger>

      <PopoverContent>
        <div className="px-1 py-2 flex flex-col gap-1">
          {dataSucursales?.sucursales.map((suc) => (
            <button
              key={suc.cod_suc}
              onClick={() => setSelectedSuc(suc.cod_suc)}
              className="py-1 px-2 text-left hover:bg-default-200 rounded transition"
            >
              {suc.name_suc} ({suc.cod_suc})
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
