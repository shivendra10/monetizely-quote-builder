"use client";

import { useEffect, useState } from "react";
import { products } from "@/data/products";
import * as XLSX from "xlsx";

import { readExcelWorkbook } from "@/utils/readExcel";
import { exportQuoteToExcel } from "@/utils/exportQuote";
export default function QuoteBuilder() {
    const [excelData, setExcelData] = useState<any[]>([]);
    const [customerName, setCustomerName] =useState("");
    const [companyName, setCompanyName] =useState("");
    const [addons, setAddons] = useState<any[]>([]);
    const quoteId = `Q-${Math.floor(
    100000 + Math.random() * 900000
    )}`;
    const quoteDate =
        new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            });

        const validUntil = new Date(
        new Date().setDate(
            new Date().getDate() + 30
        )
        ).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            })
   /*  const addons = [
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
    ]; */
  const tiers = excelData.map((item: any) => ({
  name: item.name,
  price: item.price,
}));
  const [selectedAddons, setSelectedAddons] =
  useState<string[]>([]);
  const [selectedTier, setSelectedTier] =
  useState<any>(null);

    const [seats, setSeats] = useState(1);
    const [billingCycle, setBillingCycle] = useState("monthly");
    const [addonQuantities, setAddonQuantities] =  useState<Record<string, number>>({});
   useEffect(() => {
        const loadExcel = async () => {
            const workbook = await readExcelWorkbook("/catalog-example.xlsx");

            // =========================
            // 1. Load Product / Tier Data
            // =========================
            const catalogSheet = workbook.Sheets[workbook.SheetNames[0]];

            const catalogRows: any[] = XLSX.utils.sheet_to_json(catalogSheet, {
            defval: "",
            });

            const cleanedProducts = catalogRows
            .filter(
                (row: any) =>
                row["Example Client Catalog: Acme Analytics"] === "Analytics Suite"
            )
            .map((row: any) => ({
                product: row["Example Client Catalog: Acme Analytics"],
                name: row["__EMPTY"],
                price: Number(row["__EMPTY_1"]),
                notes: row["__EMPTY_2"],
            }));

            setExcelData(cleanedProducts);

            if (cleanedProducts.length > 0) {
            setSelectedTier(cleanedProducts[0]);
            }

            // =========================
            // 2. Load Add-on Pricing Data
            // =========================
            const addonWorksheet = workbook.Sheets["Add-on Pricing"];

            const addonRawRows: any[][] = XLSX.utils.sheet_to_json(addonWorksheet, {
            header: 1,
            defval: "",
            });

            const headerIndex = addonRawRows.findIndex(
            (row) =>
                row.includes("Tier") &&
                row.includes("Feature") &&
                row.includes("Pricing Model") &&
                row.includes("Value")
            );

            const addonRows = addonRawRows.slice(headerIndex + 1);

            const parsedAddons = addonRows
            .filter((row) => row[0] && row[1])
            .map((row) => {
                const rawValue = String(row[3]);

                return {
                tier: row[0],
                name: row[1],
                pricingModel:
                    row[2] === "Per seat per month"
                    ? "per-seat"
                    : row[2] === "% of product cost"
                    ? "percentage"
                    : "fixed",
                price: Number(rawValue.replace(/[$,%]/g, "").replace(",", "")),
                example: row[4],
                };
            });

            console.log("Tiers:", cleanedProducts);
            console.log("Addons:", parsedAddons);

            setAddons(parsedAddons);
        };

        loadExcel();
        }, []);

    const monthlyPrice = (selectedTier?.price || 0) * seats;

    const annualPrice = monthlyPrice * 12;

    const discount = billingCycle === "annual"
        ? annualPrice * 0.15
        : 0;

    const basePrice = billingCycle === "annual"? annualPrice - discount: monthlyPrice;
    const toggleAddon = (addonKey: string) => {
        setSelectedAddons((prev) => {
            if (prev.includes(addonKey)) {
            return prev.filter(
                (item) => item !== addonKey
            );
            }

            return [...prev, addonKey];
        });
    };
    const availableAddons = addons.filter((addon) => {
        const addonTiers = String(addon.tier)
            .split(",")
            .map((tier) => tier.trim().toLowerCase());

        return addonTiers.includes(
            selectedTier?.name?.toLowerCase().trim()
        );
    });

    const months = billingCycle === "annual" ? 12 : 1;

    const addonTotal = availableAddons.reduce((total, addon) => {
    const addonKey = `${selectedTier?.name}-${addon.name}`;

    if (!selectedAddons.includes(addonKey)) {
        return total;
    }

    if (addon.pricingModel === "per-seat") {
        const addonSeats = addonQuantities[addonKey] || 1;
        return total + addon.price * addonSeats * months;
    }

    if (addon.pricingModel === "fixed") {
        return total + addon.price * months;
    }

    if (addon.pricingModel === "percentage") {
        return total + (basePrice * addon.price) / 100;
    }

    return total;
    }, 0);

    const finalTotal = basePrice + addonTotal;
    const formattedAddons = availableAddons
        .filter((addon) => {
            const addonKey = `${selectedTier?.name}-${addon.name}`;

            return selectedAddons.includes(addonKey);
        })
        .map((addon) => {
            const addonKey = `${selectedTier?.name}-${addon.name}`;

            let addonPrice = 0;

            const months =
            billingCycle === "annual"
                ? 12
                : 1;

            if (
            addon.pricingModel === "per-seat"
            ) {
            const addonSeats =
                addonQuantities[addonKey] || 1;

            addonPrice =
                addon.price *
                addonSeats *
                months;
            }

            if (
            addon.pricingModel === "fixed"
            ) {
            addonPrice =
                addon.price * months;
            }

            if (
            addon.pricingModel ===
            "percentage"
            ) {
            addonPrice =
                (basePrice *
                addon.price) /
                100;
            }

            return {
            name: addon.name,

            description:
                addon.pricingModel ===
                "per-seat"
                ? `${
                    addonQuantities[
                        addonKey
                    ] || 1
                    } seats × $${
                    addon.price
                    } × ${months} months`
                : addon.pricingModel ===
                    "percentage"
                ? `${addon.price}% of product cost`
                : `$${
                    addon.price
                    } × ${months} months`,

            price: addonPrice,
            };
        });
    const handleExport = () => {
        const quoteData = {
            CustomerName: customerName,
            CompanyName: companyName,
            QuoteDate: quoteDate,
            ValidUntil: validUntil,
            Tier: selectedTier?.name,
            QuoteId:quoteId,
            Seats: seats,
            BillingCycle: billingCycle,
            BasePrice: basePrice,
            Addons: formattedAddons,
            FinalTotal: finalTotal,
        };

        exportQuoteToExcel(quoteData);
    };
    
  return (
    <div className="mt-10 border p-6 rounded-lg max-w-xl">
      <h2 className="text-2xl font-semibold mb-4">
        Create Quote
      </h2>
    <div className="mb-4">
    <label className="block mb-2 font-medium">
        Customer Name
    </label>

    <input
        type="text"
        value={customerName}
        onChange={(e) =>
        setCustomerName(e.target.value)
        }
        className="border p-2 w-full"
        placeholder="Enter customer name"
    />
    </div>

    <div className="mb-4">
    <label className="block mb-2 font-medium">
        Company Name
    </label>

    <input
        type="text"
        value={companyName}
        onChange={(e) =>
        setCompanyName(e.target.value)
        }
        className="border p-2 w-full"
        placeholder="Enter company name"
    />
    </div>
      {/* Tier Selection */}
      <div className="mb-4">
        <label className="block mb-2 font-medium">
          Select Tier
        </label>

        <select
          className="border p-2 w-full"
          onChange={(e) => {
            const tier = tiers.find(
              (t) => t.name === e.target.value
            );

            if (tier) {
              setSelectedTier(tier);
            }
          }}
        >
          {tiers.map((tier) => (
            <option key={tier.name} value={tier.name}>
                {tier.name}
            </option>
            ))}
        </select>
      </div>

      {/* Seats */}
      <div className="mb-4">
        <label className="block mb-2 font-medium">
          Number of Seats
        </label>

        <input
          type="number"
          value={seats}
          min={1}
          className="border p-2 w-full"
          onChange={(e) =>
            setSeats(Number(e.target.value))
          }
        />
      </div>
      {/* Billing Cycle */}
        <div className="mb-4">
        <label className="block mb-2 font-medium">
            Billing Cycle
        </label>

        <select
            className="border p-2 w-full"
            value={billingCycle}
            onChange={(e) =>
            setBillingCycle(e.target.value)
            }
        >
            <option value="monthly">
            Monthly
            </option>

            <option value="annual">
            Annual (15% Discount)
            </option>
        </select>
        </div>
      {/* Add-ons */}
    <div className="mb-4">
        <label className="block mb-2 font-medium">
            Add-ons
        </label>

        {availableAddons.length === 0 ? (
            <p className="text-sm text-gray-500">
            No add-ons available for this tier
            </p>
        ) : (
            <div className="space-y-3">
            {availableAddons.map((addon) => {
                const addonKey = `${selectedTier?.name}-${addon.name}`;
                const isSelected = selectedAddons.includes(addonKey);

                return (
                <div key={addonKey} className="border p-3 rounded">
                    <label className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleAddon(addonKey)}
                    />

                    <span>
                        {addon.name} -{" "}
                        {addon.pricingModel === "percentage"
                        ? `${addon.price}%`
                        : `$${addon.price}`}
                    </span>
                    </label>

                    {addon.pricingModel === "per-seat" && isSelected && (
                    <div className="mt-2 ml-6">
                        <label className="block text-sm mb-1">
                        Add-on Seats
                        </label>

                        <input
                        type="number"
                        min={1}
                        value={addonQuantities[addonKey] || 1}
                        onChange={(e) =>
                            setAddonQuantities({
                            ...addonQuantities,
                            [addonKey]: Number(e.target.value),
                            })
                        }
                        className="border p-2 w-32"
                        placeholder="Seats"
                        />
                    </div>
                    )}
                </div>
                );
            })}
            </div>
        )}
        </div>

      {/* Summary */}
      <div className="mt-6 border-t pt-4">
        <h3 className="text-xl font-semibold">
          Quote Summary
        </h3>
        <div className="flex justify-between">
            <span>Tier</span>
            <span>{selectedTier?.name}</span>
        </div>
        <div className="flex justify-between">
            <span>Seats</span>
            <span>{seats}</span>
        </div>
        <div className="flex justify-between">
            <span> Billing Cycle:</span>
            <span className="font-medium ml-2 capitalize flex justify-between"> {billingCycle}</span>
        </div>
        <div className="flex justify-between">
            <span> Base Price:</span>
            <span > ${basePrice}</span>
        </div>
        <div className="flex justify-between">
            <span> Discount:</span>
            <span > ${discount}</span>
        </div>
        <div className="flex justify-between">
            <span> Add-ons:</span>
            <span > ${addonTotal}</span>
        </div>
        <div className="flex justify-between">
            <span> Final Total:</span>
            <span > ${finalTotal}</span>
        </div>
        <button
            onClick={handleExport}
            className="mt-6 bg-black text-white px-4 py-2 rounded cursor-pointer"
            >
            Download Quote Excel
            </button>
      </div>
    </div>
  );
}