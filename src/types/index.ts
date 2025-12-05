import { SVGProps } from "react";

export type IconSvgProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

export interface Inventario {
  items: [
    {
      descripcion: string;
      cantidad: number;
      minimo: number;
      COD_NASA: number;
    },
  ];
}

// Define el tipo para un único objeto de sucursal
interface Sucursal {
    /** Código único de la sucursal (e.g., "0101") */
    cod_suc: string;
    
    /** Nombre comercial completo de la sucursal (e.g., "FARMACIA Y MULTITIENDAS LAS RUBIO") */
    name_suc: string;
    
    /** Registro de Información Fiscal (RIF) de la sucursal o empresa (e.g., "J299310131") */
    rif_suc: string;
}

// El objeto JSON completo es un array de este tipo
export type ListaDeSucursales = Sucursal[];