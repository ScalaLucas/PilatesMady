// Vista de datos en tabla para cada gráfico — accesibilidad: todo valor que
// se puede ver en el gráfico también tiene que poder leerse sin necesidad de
// pasar el mouse por encima.
export function ChartDataTable({
  columns,
  rows,
}: {
  columns: [string, string];
  rows: { label: string; value: string }[];
}) {
  return (
    <details className="mt-2 text-sm">
      <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
        Ver como tabla
      </summary>
      <table className="mt-2 w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-border text-xs uppercase text-muted-foreground">
            <th className="py-1.5 pr-2">{columns[0]}</th>
            <th className="py-1.5">{columns[1]}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-border/60">
              <td className="py-1.5 pr-2 text-foreground">{row.label}</td>
              <td className="py-1.5 text-muted-foreground">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
