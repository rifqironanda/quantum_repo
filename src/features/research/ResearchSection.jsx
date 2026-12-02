import ResearchChart from './ResearchChart.jsx';
import data from '../../data/researchSummary.json';
import googleLinks from '../../data/googleLinks.json';

const labels = {
  academic_research: { label: 'Riset akademik', color: '#334fc8', dash: '' },
  cybersecurity: { label: 'Keamanan siber', color: '#087065', dash: '8 4' },
  technology: { label: 'Teknologi', color: '#ad4c0a', dash: '2 4' },
  financial_and_banking: { label: 'Keuangan dan perbankan', color: '#a52b76', dash: '10 4 2 4' },
};
const series = data.categoryCounts.map(item => ({
  ...item,
  ...(labels[item.id] ?? { label: item.id.replaceAll('_', ' '), color: '#505975' }),
}));
const resourceLabels = { docs: 'Google Docs', sheets: 'Google Sheets', slides: 'Google Slides', colab: 'Google Colab' };
const resources = Object.entries(googleLinks).filter(([type, url]) => resourceLabels[type] && /^https:\/\//.test(url));
const largestCategoryCount = Math.max(1, series[0].count);
const formatCount = new Intl.NumberFormat('id-ID');
const firstYear = data.points[0].year;
const lastYear = data.points.at(-1).year;

export default function ResearchSection() {
  return <section id="perkembangan-riset" className="section research-section" aria-labelledby="research-heading">
    <div className="intro">
      <h2 id="research-heading">Perkembangan riset kuantum di sektor keuangan</h2>
      <p>{formatCount.format(data.uniquePublications)} publikasi unik dalam dataset OpenAlex ({firstYear}–{lastYear}). Grafik mencakup seluruh dataset riset kuantum, termasuk kategori Keuangan dan perbankan.</p>
    </div>
    <figure className="research-panel">
      <figcaption><h3>Tren publikasi per tahun dan kategori</h3></figcaption>
      <ul className="research-legend">{series.map(item =>
        <li key={item.id}><svg width="26" height="9" aria-hidden="true"><line x1="0" y1="4" x2="26" y2="4" stroke={item.color} strokeDasharray={item.dash} strokeWidth="3" /></svg>{item.label}</li>)}</ul>
      <div className="research-chart-scroll" tabIndex={0} role="region" aria-label="Grafik tren yang dapat digulir">
        <ResearchChart points={data.points} series={series} />
      </div>
    </figure>
    <figure className="research-panel">
      <figcaption><h3>Distribusi publikasi menurut kategori</h3><p className="meta">Jumlah publikasi unik</p></figcaption>
      <ul className="research-category-bars">{series.map(item =>
        <li key={item.id}>
          <div className="research-category-track">
            <span className="research-category-bar" style={{ height: `${100 * item.count / largestCategoryCount}%`, backgroundColor: item.color }}>
              <span>{formatCount.format(item.count)}</span>
            </span>
          </div>
          <span>{item.label}</span>
        </li>)}</ul>
    </figure>
    {data.topKeywords.length > 0 && <figure className="research-panel">
      <figcaption><h3>{data.topKeywords.length} kata kunci teratas</h3><p className="meta">Frekuensi kemunculan</p></figcaption>
      <ol className="research-keyword-bars">{data.topKeywords.map(({ label, count }) =>
        <li key={label}>
          <span>{label}</span>
          <span className="research-keyword-track" aria-hidden="true">
            <span style={{ width: `${100 * count / data.topKeywords[0].count}%` }} />
          </span>
          <span>{formatCount.format(count)}</span>
        </li>)}</ol>
    </figure>}
    <details className="research-panel">
      <summary>Lihat tabel dan metode penghitungan</summary>
      <p className="meta">Tren dan distribusi menghitung ID OpenAlex unik di setiap kategori. Satu publikasi dapat masuk ke beberapa kategori. Publikasi tanpa kategori tetap masuk dalam total publikasi. Kategori mengikuti klasifikasi di sumber, termasuk entri berstatus perlu ditinjau. Frekuensi kata kunci dihitung dari seluruh dataset setelah spasi di tepi dibuang dan huruf diseragamkan ke huruf kecil.</p>
      <div className="tablebox" tabIndex={0} role="region" aria-label="Tabel jumlah publikasi menurut tahun">
        <table><caption>Jumlah publikasi unik per tahun dan kategori</caption><thead><tr><th scope="col">Tahun</th>{series.map(item =>
          <th key={item.id} scope="col">{item.label}</th>)}</tr></thead>
          <tbody>{data.points.map(({ year, counts }) => <tr key={year}><th scope="row">{year}</th>{series.map(item => <td key={item.id}>{formatCount.format(counts[item.id])}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </details>
    {resources.length > 0 && <nav className="research-resources" aria-label="Dokumen sumber Google">
      {resources.map(([type, url]) => <a key={type} href={url}>{resourceLabels[type]} ↗</a>)}
    </nav>}
  </section>;
}
