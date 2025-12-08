import { SVGProps } from "react";

export type IconSvgProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

export interface Inventario {
  existencias: [
    {
      maestro: string;
      descripcion: string;
      cod_suc: string;
      existencia: string;
    },
  ];
}

export interface Sucursales {
  sucursales: [
    {
      cod_suc: string;
      name_suc: string;
      rif_suc: string;
    },
  ];
}
