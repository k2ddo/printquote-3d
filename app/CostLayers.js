// Толщина каждого слоя пропорциональна его доле в сумме заказа.
export default function CostLayers({ rows, total }) {
  if (!total) return null;
  let bottom = 106;
  return (
    <svg
      className="layers"
      viewBox="0 0 124 144"
      role="img"
      aria-label="Состав цены снизу вверх: пластик, печать, подготовка, наценка"
    >
      <defs>
        <pattern id="lines" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 0H4" stroke="white" opacity=".27" />
        </pattern>
        <pattern id="infill" width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 6L6 0" stroke="#fff" opacity=".4" />
        </pattern>
      </defs>
      {rows.map(([name, amount], i) => {
        if (!amount) return null;
        const height = (amount / total) * 68;
        bottom -= height;
        const face = `M6 0l56 26 56-26v${height}l-56 26-56-26Z`;
        return (
          <g
            className={"shade" + i}
            key={name}
            transform={`translate(0 ${bottom})`}
          >
            <path d={face} fill="currentColor" />
            <path d={`M62 26l56-26v${height}l-56 26Z`} opacity=".24" />
            <path d={face} fill="url(#lines)" />
            <path d="M6 0L62 -26 118 0 62 26Z" fill="currentColor" />
            <path d="M6 0L62 -26 118 0 62 26Z" fill="white" opacity=".21" />
            <path d="M6 0L62 -26 118 0 62 26Z" fill="url(#infill)" />
          </g>
        );
      })}
    </svg>
  );
}
