import { formatearPrecio } from "@/lib/formato";

export function Precio({
  valor,
  className = "",
}: {
  valor: number;
  className?: string;
}) {
  return (
    <span className={`font-bold tabular-nums ${className}`}>
      {formatearPrecio(valor)}
    </span>
  );
}
