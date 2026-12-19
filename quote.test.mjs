import test from "node:test";
import assert from "node:assert/strict";
import { calculate, defaults } from "./app/quote.mjs";
test("Базовый заказ в копейках", () =>
  assert.deepEqual(calculate(defaults), {
    plastic: 1440,
    machine: 2400,
    cost: 4340,
    extra: 1736,
    total: 6076,
  }));
test("Подготовка оплачивается один раз", () =>
  assert.equal(calculate({ ...defaults, count: 1 }).total, 3388));
test("Без наценки", () =>
  assert.equal(calculate({ ...defaults, markup: 0 }).total, 4340));
test("Округление половины копейки", () =>
  assert.equal(
    calculate({ ...defaults, grams: 1, count: 1, kg: 5 }).plastic,
    1,
  ));
test("Ошибки ввода", () => {
  for (const bad of [
    { grams: 0 },
    { hours: -1 },
    { count: 1.5 },
    { kg: "" },
    { markup: 1001 },
    { rate: 1.234 },
  ])
    assert.equal(calculate({ ...defaults, ...bad }), null);
});
