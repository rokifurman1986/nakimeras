import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { SELLER } from './LegalPage';
import { upnString, upnQrSvg } from '../lib/upn';
import { prenesiRacun, racunBase64 } from '../lib/racun';

async function posljiRacun(o: any): Promise<string> {
  try {
    const pdf = await racunBase64(o);
    const { data, error } = await supabase.functions.invoke('poslji-racun', { body: { id: o.id, pdf } });
    if (error) { let m = error.message; try { m = (await (error as any).context.json()).error || m; } catch { } return 'Računa ni bilo mogoče poslati: ' + m; }
    return 'Račun je poslan kupcu na ' + data.to + '.';
  } catch (e: any) { return 'Računa ni bilo mogoče poslati: ' + (e?.message || e); }
}

export const STATUS: Record<string, [string, string]> = {
  novo: ['Prejeto', 'bg-amber-100 text-amber-800'],
  placano: ['Plačano', 'bg-sky-100 text-sky-800'],
  poslano: ['Poslano', 'bg-violet-100 text-violet-800'],
  zakljuceno: ['Zaključeno', 'bg-emerald-100 text-emerald-800'],
  preklicano: ['Preklicano', 'bg-gray-200 text-gray-600'],
};
const eur = (n: any) => Number(n).toFixed(2).replace('.', ',') + ' €';
const dat = (s: string) => new Date(s).toLocaleDateString('sl-SI');

export function PaymentInfo({ o }: { o: { stevilka: string; referenca: string; skupaj: number; ime?: string; ulica?: string; posta?: string; mesto?: string } }) {
  const svg = useMemo(() => upnQrSvg(upnString({
    znesek: Number(o.skupaj), referenca: o.referenca, namen: `Narocilo ${o.stevilka} Nakimeras`,
    placnik: o.ime ? { ime: o.ime, ulica: o.ulica || '', kraj: `${o.posta || ''} ${o.mesto || ''}`.trim() } : undefined,
  })), [o]);
  const copy = (t: string) => navigator.clipboard?.writeText(t.replace(/\s/g, ''));
  return (
    <div className="bg-brand-beige/60 border border-brand-beige rounded-2xl p-5 flex flex-col sm:flex-row gap-5 items-center">
      <div className="w-44 shrink-0 bg-white rounded-xl p-2" dangerouslySetInnerHTML={{ __html: svg }} />
      <div className="text-sm text-brand-brown space-y-1.5 w-full">
        <p className="font-bold text-base">Plačilo z nakazilom</p>
        <p className="text-gray-600">QR kodo skenirajte v bančni aplikaciji (UPN QR) ali vnesite podatke ročno:</p>
        <p>Prejemnik: <b>{SELLER.name}</b></p>
        <p>IBAN: <b className="font-mono">{SELLER.iban}</b> <button type="button" onClick={() => copy(SELLER.iban)} className="text-brand-olive underline text-xs">kopiraj</button></p>
        <p>Referenca: <b className="font-mono">{o.referenca.replace(/^SI00/, 'SI00 ')}</b> <button type="button" onClick={() => copy(o.referenca)} className="text-brand-olive underline text-xs">kopiraj</button></p>
        <p>Znesek: <b>{eur(o.skupaj)}</b> · Namen: Naročilo {o.stevilka}</p>
        <p className="text-xs text-gray-500">Paket odpošljemo, ko prejmemo plačilo. Če plačila ne prejmemo v 5 delovnih dneh, naročilo prekličemo.</p>
      </div>
    </div>
  );
}

function OrderCard({ o, admin, onChange }: { o: any; admin?: boolean; onChange?: () => void; key?: React.Key }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [s, cls] = STATUS[o.status] || STATUS.novo;
  const setStatus = async (status: string) => {
    setBusy(true);
    if (status === 'placano' && !o.racun_st) {
      if (!confirm(`Potrdiš, da je plačilo ${eur(o.skupaj)} za ${o.stevilka} prispelo? Izda se račun.`)) { setBusy(false); return; }
      const { data, error } = await supabase.rpc('izdaj_racun', { p_id: o.id });
      setBusy(false);
      if (error) { alert('Napaka: ' + error.message); return; }
      const msg = await posljiRacun(data);
      onChange?.();
      alert(msg);
      return;
    }
    const { error } = await supabase.from('narocila').update({ status }).eq('id', o.id);
    setBusy(false);
    if (error) alert('Napaka: ' + error.message); else onChange?.();
  };
  return (
    <div className="bg-white border border-brand-beige rounded-2xl p-4 md:p-5">
      <button className="w-full flex flex-wrap items-center gap-x-4 gap-y-1 text-left" onClick={() => setOpen(v => !v)}>
        <span className="font-bold text-brand-brown">{o.stevilka}</span>
        <span className="text-sm text-gray-500">{dat(o.ustvarjeno)}</span>
        {admin && <span className="text-sm text-brand-brown">{o.ime}</span>}
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${cls}`}>{s}</span>
        {o.racun_st ? <span className="text-xs text-gray-500">Račun {o.racun_st}</span> : null}
        <span className="ml-auto font-bold text-brand-orange">{eur(o.skupaj)}</span>
        <span className="text-gray-400">{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div className="mt-4 border-t pt-4 space-y-4 text-sm">
          <div className="space-y-1">
            {o.postavke.map((p: any, i: number) => (
              <div key={i} className="flex justify-between gap-4"><span className="text-gray-600">{p.kolicina}× {p.ime}{admin && p.sifra ? <span className="text-gray-400"> · {p.sifra}</span> : null}</span><span className="shrink-0">{eur(p.znesek)}</span></div>
            ))}
            <div className="flex justify-between text-gray-500 pt-2 border-t"><span>Dostava{o.dostava_opis ? <span className="text-xs"> · {o.dostava_opis}</span> : null}</span><span>{Number(o.dostava) ? eur(o.dostava) : 'Brezplačno'}</span></div>
            {Number(o.provizija) > 0 && <div className="flex justify-between text-gray-500"><span>Provizija povzetja</span><span>{eur(o.provizija)}</span></div>}
            <div className="flex justify-between font-bold text-brand-brown"><span>Skupaj</span><span>{eur(o.skupaj)}</span></div>
          </div>
          <div className="text-gray-600">
            <b className="text-brand-brown">Dostava:</b> {o.ime}, {o.ulica}, {o.posta} {o.mesto}
            {admin && <><br /><a className="text-brand-olive underline" href={`tel:${o.telefon}`}>{o.telefon}</a> · <a className="text-brand-olive underline" href={`mailto:${o.email}`}>{o.email}</a></>}
          </div>
          {o.nacin_placila === 'nakazilo' && o.status === 'novo' && !admin && <PaymentInfo o={o} />}
          {o.racun_st && <button onClick={() => prenesiRacun(o)} className="bg-brand-olive text-white px-5 py-2.5 rounded-full text-sm font-medium">Prenesi račun {o.racun_st} (PDF)</button>}
          {admin && o.racun_st && <button disabled={busy} onClick={async () => { if (!confirm(`Pošljem račun ${o.racun_st} na ${o.email}?`)) return; setBusy(true); const m = await posljiRacun(o); setBusy(false); alert(m); onChange?.(); }} className="border border-brand-olive text-brand-olive px-5 py-2.5 rounded-full text-sm font-medium">{o.racun_poslan ? 'Pošlji račun znova' : 'Pošlji račun kupcu'}</button>}
          {admin && o.racun_poslan && <span className="text-xs text-gray-500 self-center">Račun poslan {new Date(o.racun_poslan).toLocaleString('sl-SI')}</span>}
          {admin && o.nacin_placila === 'nakazilo' && <p className="text-gray-500">Referenca za plačilo: <b className="font-mono">{o.referenca}</b></p>}
          {admin && (
            <div className="flex flex-wrap gap-2">
              {Object.entries(STATUS).map(([k, [lbl]]) => (
                <button key={k} disabled={busy || o.status === k} onClick={() => setStatus(k)}
                  className={`px-4 py-2 rounded-full text-sm font-medium border ${o.status === k ? 'bg-brand-olive text-white border-brand-olive' : 'bg-white text-brand-brown border-brand-beige hover:bg-brand-beige'} disabled:opacity-70`}>{lbl}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function useOrders(user: any) {
  const [orders, setOrders] = useState<any[] | null>(null);
  const load = async () => {
    if (!user) { setOrders(null); return; }
    const { data } = await supabase.from('narocila').select('*').order('ustvarjeno', { ascending: false });
    setOrders(data || []);
  };
  useEffect(() => { load(); }, [user?.id]);
  return { orders, load };
}

export function MyOrdersPage({ user, onLogin }: { user: any; onLogin: () => void }) {
  const { orders } = useOrders(user);
  const mine = (orders || []).filter(o => o.user_id === user?.id);
  return (
    <div className="flex-1 max-w-3xl mx-auto w-full px-4 py-10">
      <h1 className="text-3xl font-bold text-brand-brown mb-6">Moja naročila</h1>
      {!user ? (
        <div className="bg-white border border-brand-beige rounded-2xl p-6 text-gray-600">
          Za pregled naročil se prijavite z e-naslovom, s katerim ste naročali.
          <div className="mt-4"><button onClick={onLogin} className="bg-brand-olive text-white px-6 py-3 rounded-full font-medium">Prijava / registracija</button></div>
          <p className="text-xs text-gray-500 mt-4">Naročila, oddana brez prijave, niso vidna tukaj. Vse podatke o naročilu dobite tudi po telefonu {SELLER.phone}.</p>
        </div>
      ) : orders === null ? <p className="text-gray-500">Nalagam …</p> : mine.length === 0 ? (
        <div className="bg-white border border-brand-beige rounded-2xl p-6 text-gray-600">Še nimate naročil. <Link to="/katalog" className="text-brand-olive underline">Na katalog</Link></div>
      ) : (
        <div className="space-y-3">{mine.map(o => <OrderCard key={o.id} o={o} />)}</div>
      )}
    </div>
  );
}

export function AdminOrdersPage({ user, isAdmin, onLogin }: { user: any; isAdmin: boolean; onLogin: () => void }) {
  const { orders, load } = useOrders(isAdmin ? user : null);
  const [filter, setFilter] = useState('aktivna');
  const [kontakti, setKontakti] = useState<any[]>([]);
  useEffect(() => { if (isAdmin) supabase.from('kontakti').select('*').order('ustvarjeno', { ascending: false }).then(({ data }) => setKontakti(data || [])); }, [isAdmin]);
  if (!isAdmin) return (
    <div className="flex-1 max-w-3xl mx-auto w-full px-4 py-10">
      <h1 className="text-3xl font-bold text-brand-brown mb-4">Upravljanje trgovine</h1>
      <p className="text-gray-600 mb-4">{user ? `Prijavljeni ste kot ${user.email}, ki nima dostopa.` : `Prijavite se z ${'roki.furman@gmail.com'}.`}</p>
      <button onClick={onLogin} className="bg-brand-olive text-white px-6 py-3 rounded-full font-medium">Prijava</button>
    </div>
  );
  const list = (orders || []).filter(o => filter === 'vsa' ? true : filter === 'aktivna' ? ['novo', 'placano'].includes(o.status) : o.status === filter);
  const csv = (rows: string[][], name: string) => {
    const t = '﻿' + rows.map(r => r.map(x => '"' + String(x ?? '').replace(/"/g, '""') + '"').join(';')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv' })); a.download = name; a.click();
  };
  return (
    <div className="flex-1 max-w-5xl mx-auto w-full px-4 py-10 space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold text-brand-brown mr-auto">Naročila</h1>
        <button onClick={load} className="px-4 py-2 rounded-full border border-brand-beige bg-white text-sm">Osveži</button>
        <button onClick={() => csv([['Številka', 'Datum', 'Ime', 'E-pošta', 'Telefon', 'Naslov', 'Plačilo', 'Status', 'Skupaj'], ...(orders || []).map(o => [o.stevilka, dat(o.ustvarjeno), o.ime, o.email, o.telefon, `${o.ulica}, ${o.posta} ${o.mesto}`, o.nacin_placila, STATUS[o.status]?.[0], String(o.skupaj).replace('.', ',')])], 'nakimeras-narocila.csv')} className="px-4 py-2 rounded-full border border-brand-beige bg-white text-sm">Izvoz CSV</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {[['aktivna', 'Za obdelavo'], ['poslano', 'Poslano'], ['zakljuceno', 'Zaključeno'], ['preklicano', 'Preklicano'], ['vsa', 'Vsa']].map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)} className={`px-4 py-2 rounded-full text-sm font-medium ${filter === k ? 'bg-brand-brown text-white' : 'bg-white border border-brand-beige text-brand-brown'}`}>
            {l} ({(orders || []).filter(o => k === 'vsa' ? true : k === 'aktivna' ? ['novo', 'placano'].includes(o.status) : o.status === k).length})
          </button>
        ))}
      </div>
      {orders === null ? <p className="text-gray-500">Nalagam …</p> : list.length === 0 ? <p className="text-gray-500">Ni naročil.</p> :
        <div className="space-y-3">{list.map(o => <OrderCard key={o.id} o={o} admin onChange={load} />)}</div>}
      <p className="text-xs text-gray-500">Za naročila z nakazilom preveri plačilo v banki (referenca = SI00 + številka) in klikni »Plačano«, nato »Poslano«.</p>

      <div className="pt-8 border-t">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <h2 className="text-2xl font-bold text-brand-brown mr-auto">Prijave na e-novice ({kontakti.filter(k => !k.odjavljen).length})</h2>
          <button onClick={() => csv([['E-naslov', 'Ime', 'Stran', 'Datum', 'Odjavljen'], ...kontakti.map(k => [k.email, k.ime, k.vir, dat(k.ustvarjeno), k.odjavljen ? 'da' : 'ne'])], 'kontakti.csv')} className="px-4 py-2 rounded-full border border-brand-beige bg-white text-sm">Izvoz CSV</button>
        </div>
        <div className="bg-white border border-brand-beige rounded-2xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-gray-500"><th className="p-3">E-naslov</th><th>Ime</th><th>Stran</th><th>Datum</th><th></th></tr></thead>
            <tbody>
              {kontakti.length === 0 && <tr><td className="p-3 text-gray-500" colSpan={5}>Še ni prijav.</td></tr>}
              {kontakti.map(k => (
                <tr key={k.id} className={`border-t ${k.odjavljen ? 'opacity-40' : ''}`}>
                  <td className="p-3">{k.email}</td><td>{k.ime}</td><td>{k.vir === 'elektrofurman' ? 'elektrofurman.si' : 'Nakimeras'}</td><td>{dat(k.ustvarjeno)}</td>
                  <td className="text-right pr-3"><button className="text-brand-olive underline" onClick={async () => { await supabase.from('kontakti').update({ odjavljen: !k.odjavljen }).eq('id', k.id); setKontakti(ks => ks.map(x => x.id === k.id ? { ...x, odjavljen: !x.odjavljen } : x)); }}>{k.odjavljen ? 'Ponovno prijavi' : 'Odjavi'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
