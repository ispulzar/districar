import { useFetchSuc } from "@/hooks/useSucursales";
import { Button } from "@heroui/button";
import { Popover, PopoverTrigger, PopoverContent } from "@heroui/popover";

export default function PopSelectSuc() {
  const { dataSucursales } = useFetchSuc();
  return (
    <Popover placement="right">
      <PopoverTrigger>
        <Button>Seleccionar</Button>
      </PopoverTrigger>
      <PopoverContent>
        <div className="px-1 py-2">
          {dataSucursales?.map((suc) => (
            <div key={suc.cod_suc} className="py-1 px-2 hover:bg-default-200 rounded">
              {suc.name_suc} ({suc.cod_suc})
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
