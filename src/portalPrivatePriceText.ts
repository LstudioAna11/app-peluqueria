// lst-private-price-text-v1: presentation only; never change stored prices.
export function hideServicePriceText(value: string): string {
  const amount = '(?:\\d{1,3}(?:[.\\u00a0 ]\\d{3})+(?:,\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)';
  const currency = '(?:€|EUR\\b|euros?\\b)';
  const money = '(?:' + amount + '\\s*' + currency + '|' + currency + '\\s*' + amount + ')';
  const pattern = new RegExp('(?:\\s*[-–—·:]\\s*)?(?:(?:desde|aprox(?:imadamente)?\\.?|precio)\\s+)?' + money, 'gi');
  return value.replace(pattern, '').replace(/\(\s*\)/g, '').replace(/\s+\)/g, ')').replace(/\(\s+/g, '(').replace(/ {2,}/g, ' ').trim();
}
