export interface Tier {
  name: string;
  price: number;
}

export interface Addon {
  name: string;
  pricingModel: "per-seat" | "fixed" | "percentage";
  price: number;
}

export interface Product {
  id: number;
  name: string;
  tiers: Tier[];
  addons: Addon[];
}
