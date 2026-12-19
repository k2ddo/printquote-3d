"use client";
import { useState } from "react";
import { RotateCcw, Printer, Copy, Check } from "lucide-react";
import { defaults, calculate, limits, valid } from "./quote.mjs";
import CostLayers from "./CostLayers";
const labels = {
  grams: ["Масса детали", "г"],
  hours: ["Печать детали", "ч"],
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
  const qty = (n) => n.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
  const rows = q && [
    [
      "Пластик",
      q.plastic,
      qty(data.grams * data.count) + " г × " + qty(data.kg) + " BYN/кг",
    ],
    [
      "Печать",
      q.machine,
      qty(data.hours * data.count) + " ч × " + qty(data.rate) + " BYN/ч",
    ],
    ["Подготовка", Math.round(data.setup * 100), "На всю партию"],
    ["Наценка", q.extra, qty(data.markup) + " % от себестоимости"],
  ];
  const message =
    q &&
    `3D-печать · ${material}\n${data.count} шт. по ${qty(data.grams)} г\nСтоимость партии с подготовкой: ${money(q.total)} BYN`;
  return (
    <>
      <main>
        <header>
          <strong>
            <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
              <path
                fill="currentColor"
                d="M1 22l15 7 15-7v4l-15 7-15-7zm0-7 15 7 15-7v4l-15 7-15-7z"
              />
              <path fill="#f25721" d="M1 12 16 5l15 7-15 7z" />
            </svg>
            PrintQuote
          </strong>
          <h1>Расчёт 3D-печати</h1>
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
        <div className="grid">
          <section>
            <h2>Параметры заказа</h2>
            <p>
              Массу с поддержками и время печати возьмите из слайсера для одной
              детали
            </p>
            <div className="material">
              <span>Материал</span>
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
                  </button>
                ))}
              </div>
            </div>
            <div className="fields">
              {["grams", "hours", "count"].map(field)}
            </div>
            <hr />
            <h2>Тарифы мастерской</h2>
            <div className="fields rates">
              {["kg", "rate", "setup", "markup"].map(field)}
            </div>
          </section>
          <aside>
            <div className="summary" aria-live="polite">
              {q ? (
                <>
                  <div className="total">
                    <div>
                      <h2>Стоимость партии</h2>
                      <div
                        className="price"
                        style={{ "--digits": String(q.total).length }}
                      >
                        {money(q.total)} <b>BYN</b>
                      </div>
                      <div className="each">
                        {money(Math.round(q.total / data.count))} BYN за штуку
                      </div>
                    </div>
                    <CostLayers rows={rows} total={q.total} />
                  </div>
                  <div className="spec">
                    {material} <span>·</span> {data.count} шт. <span>·</span>{" "}
                    {qty(data.grams * data.count)} г <span>·</span>{" "}
                    {qty(data.hours * data.count)} ч
                  </div>
                  {rows.map(([name, amount, detail], i) => (
                    <div className="row" key={name}>
                      <i className={"shade" + i} />
                      <div>
                        {name}
                        <small>{detail}</small>
                      </div>
                      <b>{money(amount)}</b>
                    </div>
                  ))}
                  <div className="row cost">
                    Себестоимость <b>{money(q.cost)} BYN</b>
                  </div>
                </>
              ) : (
                <p role="alert">
                  Проверьте выделенные поля, чтобы увидеть стоимость
                </p>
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
