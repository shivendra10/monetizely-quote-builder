import { Product } from "@/types/product";

export const products: Product[] = [
  {
    id: 1,
    name: "Analytics Suite",
    tiers: [
      {
        name: "Starter",
        price: 25,
      },
      {
        name: "Growth",
        price: 50,
      },
      {
        name: "Enterprise",
        price: 100,
      },
    ],
    addons: [
      {
        name: "API Access",
        pricingModel: "per-seat",
        price: 10,
      },
      {
        name: "SSO",
        pricingModel: "fixed",
        price: 200,
      },
      {
        name: "Custom Integrations",
        pricingModel: "percentage",
        price: 5,
      },
    ],
  },
];