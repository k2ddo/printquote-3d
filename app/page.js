"use client";
import { useState } from "react";
import {
  Layers,
  RotateCcw,
  Printer,
  Copy,
  Box,
  SlidersHorizontal,
  Check,
} from "lucide-react";
import { defaults, calculate, limits, valid } from "./quote.mjs";
const labels = {
  grams: ["Масса детали", "г"],
  hours: ["Время на деталь", "ч"],
  count: ["Количество", "шт."],
  kg: ["Цена пластика", "BYN/кг"],
  rate: ["Работа принтера", "BYN/ч"],
  setup: ["Подготовка партии", "BYN"],
  markup: ["Наценка", "%"],
};
const prices = { PLA: 60, PETG: 72, ABS: 68 };
const money = (n) =>
  (n / 100).toLocaleString("ru-RU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
export default function Home() {
  const [data, set] = useState(defaults),
    [material, choose] = useState("PLA"),
    [status, notify] = useState("");
  const q = calculate(data);
  function update(key, value) {
    set({ ...data, [key]: value });
    notify("");
  }
  function field(key) {
    const [label, unit] = labels[key];
    const ok = valid(key, data[key]);
    return (
      <label key={key}>
        {label}
        <span className="input">
          <input
            type="number"
            step={key === "count" ? 1 : 0.01}
            min={
              ["grams", "hours", "count"].includes(key)
                ? key === "count"
                  ? 1
                  : 0.01
                : 0
            }
            max={limits[key]}
            value={data[key]}
            aria-invalid={!ok}
            onChange={(e) =>
              update(key, e.target.value === "" ? "" : Number(e.target.value))
            }
          />
          {unit}
        </span>
        {!ok && (
          <small>
            {key === "count"
              ? "Целое от 1"
              : ["grams", "hours"].includes(key)
                ? "От 0,01"
                : "От 0"}{" "}
            до {limits[key]}
            {key !== "count" && ", до 2 знаков после запятой"}
          </small>
        )}
      </label>
    );
  }
  const message =
    q &&
    `3D-печать · ${material}\n${data.count} шт. по ${data.grams} г\nСтоимость партии с подготовкой: ${money(q.total)} BYN`;
  return (
    <>
      <main>
        <header>
          <strong>
            <Layers />
            PrintQuote
          </strong>
          <button
            onClick={() => {
              set(defaults);
              choose("PLA");
              notify("");
            }}
          >
            <RotateCcw />
            Сбросить
          </button>
        </header>
        <h1>Расчёт 3D-печати</h1>
        <p>
          Введите данные из слайсера для одной детали и укажите размер партии.
        </p>
        <div className="grid">
          <section>
            <h2>
              <Box />
              Параметры заказа
            </h2>
            <div className="options">
              {Object.keys(prices).map((m) => (
                <button
                  key={m}
                  aria-pressed={m === material}
                  onClick={() => {
                    choose(m);
                    update("kg", prices[m]);
                  }}
                >
                  {m}
                  {m === material && <Check />}
                </button>
              ))}
            </div>
            <div className="fields">
              {["grams", "hours", "count"].map(field)}
            </div>
            <hr />
            <h2>
              <SlidersHorizontal />
              Тарифы мастерской
            </h2>
            <div className="fields rates">
              {["kg", "rate", "setup", "markup"].map(field)}
            </div>
          </section>
          <aside>
            <div className="summary" aria-live="polite">
              Стоимость партии
              {q ? (
                <>
                  <div className="price">
                    {money(q.total)} <b>BYN</b>
                  </div>
                  <div>
                    {money(Math.round(q.total / data.count))} BYN за штуку
                  </div>
                  <div className="bar">
                    {[
                      q.plastic,
                      q.machine,
                      Math.round(data.setup * 100),
                      q.extra,
                    ].map((n, i) => (
                      <i key={i} style={{ flex: n }} />
                    ))}
                  </div>
                  {[
                    ["Пластик", q.plastic],
                    ["Печать", q.machine],
                    ["Подготовка", Math.round(data.setup * 100)],
                    ["Наценка", q.extra],
                  ].map(([label, n], i) => (
                    <div className="row" key={label}>
                      <i className={"dot d" + i} />
                      {label}
                      <b>{money(n)}</b>
                    </div>
                  ))}
                  <div className="row cost">
                    Себестоимость <b>{money(q.cost)} BYN</b>
                  </div>
                </>
              ) : (
                <p>Исправьте отмеченные поля для расчёта.</p>
              )}
            </div>
            <button
              disabled={!q}
              className="primary"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(message);
                  notify("ok");
                } catch {
                  notify("manual");
                }
              }}
            >
              {status === "ok" ? (
                <>
                  <Check />
                  Скопировано
                </>
              ) : (
                <>
                  <Copy />
                  Скопировать для клиента
                </>
              )}
            </button>
            {status === "manual" && (
              <textarea
                readOnly
                value={message}
                onFocus={(e) => e.target.select()}
                aria-label="Текст для копирования"
              />
            )}
            <button disabled={!q} onClick={() => window.print()}>
              <Printer />
              Печать / PDF
            </button>
          </aside>
        </div>
      </main>
      {q && (
        <article>
          <h1>Предложение на 3D-печать</h1>
          <p>{message}</p>
          <p>
            Цена за штуку с округлением —{" "}
            {money(Math.round(q.total / data.count))} BYN
          </p>
        </article>
      )}
    </>
  );
}
