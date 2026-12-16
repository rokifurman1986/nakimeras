import qrcode from 'qrcode-generator';
import { SELLER } from '../pages/LegalPage';

// ISO-8859-2 za slovenske znake (UPN QR zahteva ta nabor)
const L2: Record<string, number> = { 'Č': 0xC8, 'č': 0xE8, 'Š': 0xA9, 'š': 0xB9, 'Ž': 0xAE, 'ž': 0xBE, 'Ć': 0xC6, 'ć': 0xE6, 'Đ': 0xD0, 'đ': 0xF0 };
function toLatin2(s: string): number[] {
  const out: number[] = [];
  for (const ch of s) {
    const c = ch.charCodeAt(0);
    if (L2[ch] !== undefined) out.push(L2[ch]);
    else if (c < 128) out.push(c);
    else out.push(0x3F);
  }
  return out;
}

export function upnString(o: { znesek: number; referenca: string; namen: string; rok?: string; placnik?: { ime: string; ulica: string; kraj: string } }) {
  const cut = (s: string, n: number) => (s || '').slice(0, n);
  const f = [
    'UPNQR', '', '', '', '',
    cut(o.placnik?.ime || '', 33), cut(o.placnik?.ulica || '', 33), cut(o.placnik?.kraj || '', 33),
    String(Math.round(o.znesek * 100)).padStart(11, '0'),
    '', '', 'GDSV', cut(o.namen, 42), o.rok || '',
    SELLER.iban.replace(/\s/g, ''), o.referenca,
    cut(SELLER.name, 33), cut(SELLER.street, 33), cut(SELLER.city, 33),
  ];
  const len = f.reduce((a, x) => a + x.length + 1, 0);
  return f.join('\n') + '\n' + String(len).padStart(3, '0') + '\n';
}

export function upnQrSvg(data: string): string {
  (qrcode as any).stringToBytes = (s: string) => toLatin2(s);
  const qr = qrcode(15, 'M');
  qr.addData(data, 'Byte');
  qr.make();
  return qr.createSvgTag({ cellSize: 3, margin: 4, scalable: true });
}
