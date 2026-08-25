import {
  Utensils,
  IceCream,
  Pill,
  ShoppingCart,
  CupSoda,
  PawPrint,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react";

export interface CategoryDef {
  label: string;
  segment: string; // deve bater com Establishment.segment para filtrar
  desc: string;
  icon: LucideIcon;
  bg: string; // classe Tailwind de fundo do ícone
}

export const CATEGORIES: CategoryDef[] = [
  {
    label: "Restaurantes",
    segment: "Restaurante",
    desc: "Os melhores pratos da cidade",
    icon: Utensils,
    bg: "bg-azul",
  },
  {
    label: "Sorveterias",
    segment: "Sorveteria",
    desc: "Sorvetes e açaís para refrescar",
    icon: IceCream,
    bg: "bg-sorvete",
  },
  {
    label: "Farmácias",
    segment: "Farmácia",
    desc: "Saúde e bem-estar",
    icon: Pill,
    bg: "bg-verde",
  },
  {
    label: "Mercados",
    segment: "Mercado",
    desc: "Tudo que você precisa",
    icon: ShoppingCart,
    bg: "bg-verde",
  },
  {
    label: "Bebidas",
    segment: "Bebidas",
    desc: "Geladas, destiladas e mais",
    icon: CupSoda,
    bg: "bg-terracota",
  },
  {
    label: "Pet Shops",
    segment: "Pet Shop",
    desc: "Cuidados para seu pet",
    icon: PawPrint,
    bg: "bg-petshop",
  },
  {
    label: "Outros",
    segment: "Outros",
    desc: "Lojas e serviços diversos",
    icon: MoreHorizontal,
    bg: "bg-ink",
  },
];

/** Retorna a classe de cor de fundo associada a um segmento. */
export function categoryColor(segment: string): string {
  return CATEGORIES.find((c) => c.segment === segment)?.bg ?? "bg-ink";
}
