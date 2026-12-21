import type { FeaturedProduct } from "../types/featured-product";

export const featuredProducts: FeaturedProduct[] = [
  {
    id: "rhomb", brand: "KFF", name: "Rhomb",
    description: "Diseñada con precisión y funcionalidad",
    hoverDescription: "Diseñada con precisión y funcionalidad",
    imageUrl: "/home/featured/rhomb.png",
    href: "/mobiliario/mesa-de-comedor-rhomb-roble-natural-d3b18567",
    badge: "German Design Award 2017",
  },
  {
    id: "polygon", brand: "KFF", name: "Polygon",
    description: "Ícono de diseño.", hoverDescription: "Ícono de diseño.",
    imageUrl: "/home/featured/polygon.png",
    href: "/mobiliario/polygon-indoor-easy-chair-ec30ea07",
  },
  {
    id: "up-lift", brand: "Leolux", name: "Up-Lift",
    description: "Innovación en sofá cama.", hoverDescription: "Innovación en sofá cama.",
    imageUrl: "/home/featured/up-lift.png",
    href: "/mobiliario/sofa-cama-up-lift-gris-d99fed80",
  },
  {
    id: "out", brand: "Objekte Unserer Tage", name: "OUT",
    description: "Diseño made in Berlin.", hoverDescription: "Diseño made in Berlin.",
    imageUrl: "/home/featured/out.png", href: "/nuestras-marcas",
  },
];
