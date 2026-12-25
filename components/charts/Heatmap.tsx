const STEPS = ["#eef4fb", "#cfe2fc", "#9dc3f9", "#5f9af2", "#2463eb"];

export default function Heatmap({ days, rows }: { days: Array<{ key: string; label: string }>; rows: Array<{ label: string; values: number[] }> }) {
  const max = Math.max(1, ...rows.flatMap((row) => row.values));
  const step = (value: number) => (value === 0 ? 0 : Math.max(1, Math.ceil((value / max) * (STEPS.length - 1))));
  if (!rows.length) return <p className="text-sm text-ink-2">Belum ada laporan.</p>;
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-[34rem] border-separate border-spacing-1 text-sm">
        <caption className="sr-only">Jumlah laporan per kota per hari</caption>
        <thead><tr><td />{days.map((day) => <th key={day.key} scope="col" className="pb-1 text-xs font-medium text-ink-2">{day.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row" className="pr-3 text-left font-semibold whitespace-nowrap">{row.label}</th>
              {row.values.map((value, index) => <td key={days[index].key} className="h-11 rounded-lg text-center font-semibold tabular-nums" style={{ background: STEPS[step(value)], color: step(value) === 4 ? "#fff" : step(value) ? "#16234a" : "#68748f" }}>{value}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
