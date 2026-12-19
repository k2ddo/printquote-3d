import "./style.css";
export const metadata = {
  title: "PrintQuote · Расчёт 3D-печати",
  description: "Стоимость печати партии деталей и предложение для заказчика",
};
export default function Layout({ children }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
