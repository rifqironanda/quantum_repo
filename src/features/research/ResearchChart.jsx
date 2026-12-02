import { useId } from 'react';

export default function ResearchChart({ points, series }) {
  const titleId = useId();
  const width = 880;
  const height = 330;
  const left = 65;
  const right = width - 24;
  const top = 32;
  const bottom = height - 50;
  const max = Math.max(...points.flatMap(({ counts }) => Object.values(counts)));
  const step = Math.max(1, Math.ceil(max / 4));
  const firstYear = points[0].year;
  const lastYear = points.at(-1).year;
  const labelStep = Math.max(1, Math.ceil((lastYear - firstYear) / 7));
  const y = value => bottom - value / (4 * step) * (bottom - top);
  const x = year => firstYear === lastYear
    ? (left + right) / 2
    : left + (year - firstYear) * (right - left) / (lastYear - firstYear);

  return <svg className="research-line-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby={titleId}>
    <title id={titleId}>Tren publikasi unik per tahun dan kategori</title>
    <text x={left} y="16">Publikasi unik</text>
    <text x={right} y={height - 4} textAnchor="end">Tahun publikasi</text>
    {[0, step, step * 2, step * 3, step * 4].map(value => <g key={value}>
      <line x1={left} y1={y(value)} x2={right} y2={y(value)} stroke="#dfe4f0" />
      <text x={left - 8} y={y(value) + 4} textAnchor="end">{value.toLocaleString('id-ID')}</text>
    </g>)}
    {points.filter(({ year }) => year === lastYear || ((year - firstYear) % labelStep === 0 && year < lastYear - labelStep / 2))
      .map(({ year }) => <text key={year} x={x(year)} y={bottom + 20} textAnchor="middle">{year}</text>)}
    {series.map(item => <g key={item.id}>
      <polyline fill="none" stroke={item.color} strokeWidth="2.5" strokeDasharray={item.dash}
        strokeLinejoin="round" strokeLinecap="round"
        points={points.map(({ year, counts }) => `${x(year)},${y(counts[item.id])}`).join(' ')} />
      {points.map(({ year, counts }) => <circle key={year} cx={x(year)} cy={y(counts[item.id])} r="3" fill={item.color}>
        <title>{item.label} · {year} · {counts[item.id].toLocaleString('id-ID')} publikasi</title>
      </circle>)}
    </g>)}
  </svg>;
}
