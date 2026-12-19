export const defaults = {
  grams: 120,
  hours: 4,
  count: 2,
  kg: 60,
  rate: 3,
  setup: 5,
  markup: 40,
};
export const limits = {
  grams: 100000,
  hours: 1000,
  count: 10000,
  kg: 10000,
  rate: 10000,
  setup: 100000,
  markup: 1000,
};
export function valid(key, value) {
  return (
    typeof value === "number" &&
    value >= (["grams", "hours", "count"].includes(key) ? 0.01 : 0) &&
    value <= limits[key] &&
    (key === "count"
      ? Number.isInteger(value)
      : Math.abs(value * 100 - Math.round(value * 100)) < 1e-7)
  );
}
export function calculate(data) {
  if (!Object.keys(defaults).every((key) => valid(key, data[key]))) return null;
  const { grams, hours, count, kg, rate, setup, markup } = data;
  // Все строки счета округляются до копеек до сложения.
  const cents = (x) => Math.round(x * 100);
  const plastic = Math.round((cents(grams) * cents(kg) * count) / 100000);
  const machine = Math.round((cents(hours) * cents(rate) * count) / 100);
  const cost = plastic + machine + cents(setup);
  const extra = Math.round((cost * cents(markup)) / 10000);
  return { plastic, machine, cost, extra, total: cost + extra };
}
