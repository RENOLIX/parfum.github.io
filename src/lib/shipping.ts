import type { DeliveryMethod } from "@/types";

export const WILAYAS = [
  "Adrar", "Chlef", "Laghouat", "Oum El Bouaghi", "Batna", "Béjaïa", "Biskra", "Béchar",
  "Blida", "Bouira", "Tamanrasset", "Tébessa", "Tlemcen", "Tiaret", "Tizi Ouzou", "Alger",
  "Djelfa", "Jijel", "Sétif", "Saïda", "Skikda", "Sidi Bel Abbès", "Annaba", "Guelma",
  "Constantine", "Médéa", "Mostaganem", "M'Sila", "Mascara", "Ouargla", "Oran", "El Bayadh",
  "Illizi", "Bordj Bou Arréridj", "Boumerdès", "El Tarf", "Tindouf", "Tissemsilt", "El Oued",
  "Khenchela", "Souk Ahras", "Tipaza", "Mila", "Aïn Defla", "Naâma", "Aïn Témouchent",
  "Ghardaïa", "Relizane", "Timimoun", "Bordj Badji Mokhtar", "Ouled Djellal", "Béni Abbès",
  "In Salah", "In Guezzam", "Touggourt", "Djanet", "El M'Ghair", "El Meniaa",
];

const basePrices: Record<string, { domicile: number; bureau: number }> = Object.fromEntries(
  WILAYAS.map((wilaya, index) => {
    const zone = index < 16 ? 500 : index < 35 ? 700 : index < 48 ? 900 : 1200;
    return [wilaya, { domicile: zone, bureau: Math.max(350, zone - 200) }];
  }),
) as Record<string, { domicile: number; bureau: number }>;

export const SHIPPING_PRICES: Record<string, { domicile: number; bureau: number }> = {
  ...basePrices,
  Alger: { domicile: 450, bureau: 300 },
  Blida: { domicile: 550, bureau: 400 },
  Oran: { domicile: 700, bureau: 500 },
  Constantine: { domicile: 750, bureau: 550 },
  Annaba: { domicile: 800, bureau: 600 },
};

export const FREE_SHIPPING_THRESHOLD = 15000;

export function getShippingPrice(wilaya: string, method: DeliveryMethod, subtotal: number) {
  if (!wilaya) return 0;
  if (subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
  return SHIPPING_PRICES[wilaya]?.[method] ?? 900;
}
