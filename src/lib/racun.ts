// Račun Nakimera's v PDF (pdfmake, naloži se šele ob uporabi)
import { SELLER } from '../pages/LegalPage';

const PURPLE = '#8154A8', DARK = '#33273A', LILAC = '#F4EEFA', GREY = '#6b6472';
const eur = (n: any) => Number(n).toFixed(2).replace('.', ',') + ' €';
const d = (s: string) => { const [y, m, dd] = String(s).slice(0, 10).split('-'); return `${+dd}. ${+m}. ${y}`; };

let logoCache: string | null = null;
async function logo(): Promise<string> {
  if (logoCache) return logoCache;
  // CDN lahko vrne WebP, pdfmake pa zna samo PNG/JPEG -> pretvori prek canvasa v PNG
  const b = await (await fetch('/nakimeras-logo.png', { cache: 'force-cache' })).blob();
  const url = URL.createObjectURL(b);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext('2d')!.drawImage(img, 0, 0);
    logoCache = c.toDataURL('image/png');
  } finally { URL.revokeObjectURL(url); }
  return logoCache!;
}

function doc(o: any, logoUrl: string): any {
  const rows: any[] = (o.postavke || []).map((p: any, i: number) => [
    { text: String(i + 1), color: GREY },
    { text: [{ text: p.ime + '\n', bold: true }, { text: 'Šifra: ' + (p.sifra || ''), fontSize: 8, color: GREY }] },
    { text: String(p.kolicina), alignment: 'center' },
    { text: 'kos', alignment: 'center', color: GREY },
    { text: eur(p.cena), alignment: 'right' },
    { text: eur(p.znesek), alignment: 'right', bold: true },
  ]);
  rows.push([{ text: String(rows.length + 1), color: GREY }, { text: [{ text: 'Poštnina\n', bold: true }, { text: o.dostava_opis || 'Pošta Slovenije', fontSize: 8, color: GREY }] }, { text: '1', alignment: 'center' }, { text: 'kos', alignment: 'center', color: GREY }, { text: eur(o.dostava), alignment: 'right' }, { text: eur(o.dostava), alignment: 'right', bold: true }]);
  const lbl = (t: string) => ({ text: t, fontSize: 8, bold: true, color: PURPLE, characterSpacing: 1, margin: [0, 0, 0, 4] });
  return {
    pageSize: 'A4', pageMargins: [40, 40, 40, 70],
    defaultStyle: { font: 'Roboto', fontSize: 9.5, color: DARK, lineHeight: 1.15 },
    info: { title: `Račun ${o.racun_st}`, author: "Nakimera's" },
    footer: (page: number, pages: number) => ({
      margin: [40, 10, 40, 0],
      columns: [
        { text: `${SELLER.name} · ${SELLER.street}, ${SELLER.city} · Matična št. ${SELLER.maticna} · Davčna št. ${SELLER.davcna} · nakimeras.com`, fontSize: 7.5, color: GREY },
        { text: `${page}/${pages}`, alignment: 'right', fontSize: 7.5, color: GREY, width: 30 },
      ],
    }),
    content: [
      { columns: [
        { image: logoUrl, width: 105 },
        { width: '*', alignment: 'right', stack: [
          { text: 'RAČUN', fontSize: 24, bold: true, color: PURPLE, characterSpacing: 2 },
          { text: o.racun_st, fontSize: 13, bold: true, margin: [0, 2, 0, 10] },
          { table: { widths: ['*', 'auto'], body: [
            [{ text: 'Datum izdaje:', color: GREY }, { text: d(o.racun_datum), bold: true }],
            [{ text: 'Datum dobave:', color: GREY }, { text: d(o.racun_datum), bold: true }],
            [{ text: 'Kraj izdaje:', color: GREY }, { text: 'Ponikva', bold: true }],
            [{ text: 'Naročilo:', color: GREY }, { text: o.stevilka, bold: true }],
          ] }, layout: 'noBorders' },
        ] },
      ] },
      { margin: [0, 22, 0, 18], columns: [
        { stack: [lbl('IZDAJATELJ'), { text: SELLER.name, bold: true }, "spletna trgovina Nakimera's", SELLER.street, SELLER.city, `Matična št.: ${SELLER.maticna}`, `Davčna št.: ${SELLER.davcna}`, `${SELLER.email} · ${SELLER.phone}`] },
        { stack: [lbl('KUPEC'), { text: o.ime, bold: true }, o.ulica, `${o.posta} ${o.mesto}`, o.email] },
      ] },
      { table: { headerRows: 1, widths: [16, '*', 34, 28, 60, 66], body: [
        ['#', 'Opis', 'Kol.', 'EM', 'Cena', 'Znesek'].map((h, i) => ({ text: h, bold: true, color: '#fff', fillColor: PURPLE, alignment: i >= 2 ? (i >= 4 ? 'right' : 'center') : 'left', margin: [0, 3, 0, 3] })),
        ...rows,
      ] }, layout: {
        hLineWidth: (i: number) => (i <= 1 ? 0 : 0.5), vLineWidth: () => 0, hLineColor: () => '#e6dff0',
        paddingTop: () => 6, paddingBottom: () => 6, fillColor: (i: number) => (i > 0 && i % 2 === 0 ? '#FCFAFE' : null),
      } },
      { margin: [0, 12, 0, 0], columns: [{ width: '*', text: '' }, { width: 230, table: { widths: ['*', 'auto'], body: [[
        { text: 'Skupaj za plačilo', bold: true, fontSize: 12, fillColor: LILAC, margin: [6, 6, 0, 6] },
        { text: eur(o.skupaj), bold: true, fontSize: 14, color: PURPLE, fillColor: LILAC, alignment: 'right', margin: [0, 5, 6, 5] },
      ]] }, layout: 'noBorders' }] },
      { text: SELLER.vat, margin: [0, 14, 0, 0], italics: true, color: GREY },
      { margin: [0, 16, 0, 0], table: { widths: ['*'], body: [[{ fillColor: LILAC, margin: [10, 8, 10, 8], stack: [
        lbl('PLAČILO'),
        { text: [{ text: 'PLAČANO ', bold: true, color: '#1f7a4d' }, `z nakazilom na TRR dne ${d(o.placano_datum || o.racun_datum)} · referenca ${String(o.referenca).replace(/^SI00/, 'SI00 ')}`] },
        { text: `TRR: ${SELLER.iban} (${SELLER.bank})`, color: GREY, fontSize: 8.5, margin: [0, 3, 0, 0] },
      ] }]] }, layout: 'noBorders' },
      { text: 'Hvala za nakup in lep pozdrav vašemu ljubljenčku!', margin: [0, 22, 0, 2], bold: true, color: PURPLE },
      { text: `Reklamacije in odstop od pogodbe: ${SELLER.email} · splošni pogoji na nakimeras.com/pogoji`, fontSize: 8.5, color: GREY },
      { text: 'Račun je izdan elektronsko in je veljaven brez podpisa in žiga.', fontSize: 8.5, color: GREY, margin: [0, 2, 0, 0] },
    ],
  };
}

async function pdf(o: any) {
  const [{ default: pdfMake }, fonts]: any = await Promise.all([import('pdfmake/build/pdfmake'), import('pdfmake/build/vfs_fonts')]);
  const f = fonts.default || fonts;
  pdfMake.vfs = f.pdfMake ? f.pdfMake.vfs : (f.vfs || f);
  return pdfMake.createPdf(doc(o, await logo()));
}

export async function prenesiRacun(o: any) {
  (await pdf(o)).download(`Racun-${o.racun_st}-Nakimeras.pdf`);
}

export async function racunBase64(o: any): Promise<string> {
  const p = await pdf(o);
  return new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('PDF ni bil ustvarjen')), 30000); try { p.getBase64((b: string) => { clearTimeout(t); res(b); }); } catch (e) { clearTimeout(t); rej(e); } });
}
