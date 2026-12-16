import type { Appointment, CatalogCategory, SubService } from './App';
import { exactPrice } from './promotionPricing';
import { isStraighteningSupplement } from './StraighteningProduct';

type QuickVariant = { id: string; label: string; priceCents: number | null; catalogPrice?: string; catalogPriceType?: SubService['priceType'] };
export type CashQuickService = QuickVariant & { variants: QuickVariant[]; categoryId?: string; categoryLabel?: string };

// lst-cash-reference-v1: a numeric reference is not a fixed tariff.
export function cashQuickReferenceCents(item?: QuickVariant): number | null {
  if (!item) return null;
  if (item.priceCents !== null) return item.priceCents;
  const raw = (item.catalogPrice?.trim() || '').replace(/^(?:desde|a partir de|aproximad[oa]|aprox\.?)\s*:?\s*/i, '');
  const amount = exactPrice(raw);
  if (amount === null) return null;
  const value = Math.round(amount * 100);
  return value > 0 && value <= 99_999_999 ? value : null;
}

export function cashQuickPriceLabel(item: QuickVariant, money: (cents: number) => string): string {
  if (item.priceCents !== null) return money(item.priceCents);
  const raw = (item.catalogPrice?.trim() || '').replace(/^desde\s*:?\s*/i, '');
  if (!raw) return 'Precio manual';
  const parsed = exactPrice(raw);
  if (parsed !== null && parsed > 0 && parsed <= 999999.99) {
    const prefix = item.catalogPriceType === 'aprox' ? 'Aprox. ' : '';
    return prefix + money(Math.round(parsed * 100)) + ' · confirmar';
  }
  return raw.slice(0, 60) + ' · confirmar';
}

export function cashQuickServices(
  catalog: CatalogCategory[], appointments: Appointment[], bookingName: (service: SubService) => string, today: string,
): CashQuickService[] {
  const from = new Date(today + 'T00:00:00Z');
  from.setUTCDate(from.getUTCDate() - 89);
  const firstDay = from.toISOString().slice(0, 10);
  const counts = new Map<string, number>();

  for (const appointment of appointments) {
    if (!appointment.completedAt || appointment.lifecycleStatus || appointment.dateKey < firstDay || appointment.dateKey > today) continue;
    for (const id of new Set(appointment.services?.map(({ sub }) => sub.id))) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }

  const categoryByService = new Map(catalog.flatMap(category => category.subservices.map(service => [service.id, {id:category.id,label:category.title}] as const)));
  return catalog.flatMap(category => category.subservices)
    .filter(service => service.active !== false && !isStraighteningSupplement(service))
    .sort((a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0))
    .map(service => {
      const fixed = !service.priceType || service.priceType === 'fijo';
      function priceInCents(value: string): number | null {
        const price = fixed ? exactPrice(value) : null;
        const cents = price === null ? null : Math.round(price * 100);
        return cents !== null && cents > 0 && cents <= 99_999_999 ? cents : null;
      }
      return {
        id: service.id,
        label: bookingName(service),
        categoryId: categoryByService.get(service.id)?.id,
        categoryLabel: categoryByService.get(service.id)?.label,
        priceCents: priceInCents(service.price),
        catalogPrice: service.price, catalogPriceType: service.priceType,
        variants: service.hasVariants
          ? (service.variants ?? []).map(variant => ({ id: variant.id, label: variant.name, priceCents: priceInCents(variant.price), catalogPrice: variant.price, catalogPriceType: service.priceType }))
          : [],
      };
    });
}
