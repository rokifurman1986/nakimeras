import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

export const SELLER = {
  name: 'Elektroinštalacije Roki Furman s.p.',
  brand: "Nakimera's",
  address: 'Slatina pri Ponikvi 36, 3232 Ponikva',
  email: 'roki.furman@gmail.com',
  phone: '+386 31 282 891',
  street: 'Slatina pri Ponikvi 36',
  city: '3232 Ponikva',
  maticna: '9581863000',
  davcna: '42086264',
  iban: 'DE36 1001 1001 2641 3729 92',
  bank: 'N26 Bank (BIC NTSBDEB1XXX)',
  vat: 'DDV ni obračunan na podlagi 1. odstavka 94. člena ZDDV-1.',
};

function SellerBlock() {
  return (
    <div className="bg-brand-beige/60 border border-brand-beige rounded-2xl p-5 text-sm leading-relaxed not-prose">
      <b>{SELLER.name}</b><br />
      {SELLER.address}<br />
      {SELLER.maticna && <>Matična številka: {SELLER.maticna}<br /></>}
      {SELLER.davcna && <>Davčna številka: {SELLER.davcna} (ni zavezanec za DDV)<br /></>}
      E-pošta: <a className="text-brand-olive underline" href={`mailto:${SELLER.email}`}>{SELLER.email}</a><br />
      Telefon: {SELLER.phone}
    </div>
  );
}

const H = ({ children }: { children: React.ReactNode }) => <h2 className="text-xl font-bold text-brand-brown mt-10 mb-3">{children}</h2>;
const P = ({ children }: { children: React.ReactNode }) => <p className="text-gray-600 leading-relaxed mb-3">{children}</p>;
const L = ({ items }: { items: React.ReactNode[] }) => (
  <ul className="list-disc pl-6 text-gray-600 leading-relaxed mb-3 space-y-1">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>
);

function Terms() {
  return (
    <>
      <h1 className="text-3xl md:text-4xl font-bold text-brand-brown mb-2">Splošni pogoji poslovanja</h1>
      <P>Veljajo za nakupe v spletni trgovini {SELLER.brand} (nakimeras.com) od 16. 12. 2026 dalje.</P>
      <H>1. Prodajalec</H>
      <SellerBlock />
      <H>2. Izdelki in cene</H>
      <P>V trgovini prodajamo hrano, priboljške in prehranska dopolnila za živali. Cene so v evrih in so končne. {SELLER.vat} Slike so lahko simbolične; pri izdelku velja opis in podatki na embalaži.</P>
      <H>3. Naročilo in sklenitev pogodbe</H>
      <P>Pogodba je sklenjena, ko vam po oddaji naročila potrdimo naročilo po e-pošti ali telefonu. Če izdelka ni na zalogi, vas obvestimo in se dogovorimo za zamenjavo, kasnejšo dobavo ali preklic naročila. Pogodbo hranimo v elektronski obliki; na zahtevo vam jo pošljemo.</P>
      <H>4. Plačilo</H>
      <L items={[
        `Z nakazilom na TRR ${SELLER.iban} (${SELLER.bank}) z referenco iz potrditve naročila. Po oddaji naročila prejmete podatke za plačilo in QR kodo za bančno aplikacijo. Blago odpošljemo po prejemu plačila. Če plačila ne prejmemo v 5 delovnih dneh, naročilo prekličemo.`,
        'Po prejemu plačila izdamo račun v PDF obliki, ki je kupcu na voljo v »Moja naročila« (za prijavljene kupce) in ga na zahtevo pošljemo po e-pošti.',
      ]} />
      <H>5. Dostava</H>
      <L items={['Dostava po Sloveniji s Pošto Slovenije, praviloma v 1–3 delovnih dneh po potrditvi naročila.', 'Poštnina se obračuna po veljavnem ceniku Pošte Slovenije glede na težo paketa (do 2 kg 7,24 €, do 5 kg 8,82 €, do 10 kg 10,66 €, do 15 kg 12,47 €, do 20 kg 14,16 €, do 25 kg 16,32 €, do 31,5 kg 18,61 €; težji paketi se razdelijo). Za naročila nad 79 € je dostava brezplačna. Točen znesek je prikazan v košarici pred oddajo naročila.', 'Ob prevzemu preverite, ali je paket nepoškodovan. Poškodbe nam sporočite čim prej, najbolje s fotografijo.']} />
      <H>6. Odstop od pogodbe (14 dni)</H>
      <P>Kot potrošnik lahko v 14 dneh od prevzema blaga brez navedbe razloga odstopite od pogodbe. Odstop nam sporočite po e-pošti na {SELLER.email} (npr. »Odstopam od pogodbe za naročilo št. … z dne …«). Blago vrnite najkasneje v 14 dneh od sporočila o odstopu na naslov prodajalca. Strošek vračila nosi kupec. Kupnino, vključno s prvotnimi stroški dostave, vrnemo najkasneje v 14 dneh od prejema sporočila o odstopu, vendar ne preden prejmemo vrnjeno blago.</P>
      <P>Pravica do odstopa ne velja za blago v zapečateni embalaži, ki je bila po dobavi odprta in ga iz zdravstvenih ali higienskih razlogov ni mogoče vrniti (odprta hrana in priboljški), ter za blago, ki se hitro pokvari ali mu poteče rok uporabe.</P>
      <H>7. Stvarne napake in reklamacije</H>
      <P>Za skladnost blaga odgovarjamo v skladu z Zakonom o varstvu potrošnikov (ZVPot-1). Napako sporočite po e-pošti ali telefonu z opisom in fotografijo; na reklamacijo odgovorimo v 8 dneh. Priporočamo, da preverite rok uporabe ob prevzemu.</P>
      <H>8. Izvensodno reševanje sporov</H>
      <P>Spore skušamo rešiti sporazumno. Prodajalec ne priznava nobenega izvajalca izvensodnega reševanja potrošniških sporov kot pristojnega. Potrošnik lahko spor vedno predloži pristojnemu sodišču.</P>
      <H>9. Varstvo podatkov</H>
      <P>Kako ravnamo z vašimi podatki, piše v <Link className="text-brand-olive underline" to="/zasebnost">politiki zasebnosti</Link>.</P>
    </>
  );
}

function Privacy() {
  return (
    <>
      <h1 className="text-3xl md:text-4xl font-bold text-brand-brown mb-2">Politika zasebnosti</h1>
      <P>Velja od 16. 12. 2026.</P>
      <H>Upravljavec podatkov</H>
      <SellerBlock />
      <H>Katere podatke zbiramo in zakaj</H>
      <L items={[
        <><b>Naročila:</b> ime in priimek, naslov, e-pošta, telefon, naročeni izdelki. Namen: izvedba naročila in dostava (pogodba). Podatke za račune hranimo toliko časa, kot zahteva zakon (10 let).</>,
        <><b>E-novice in Nakimera's Club:</b> e-pošta in po želji ime. Namen: obvestila o novostih, akcijah in ponudbah (vaša privolitev). Hranimo do odjave.</>,
        <><b>Zahteva za klic:</b> ime, telefon, želen čas klica. Namen: da vas pokličemo. Hranimo do 1 leta.</>,
        <><b>Uporabniški račun:</b> e-pošta, seznam priljubljenih izdelkov in pregled vaših naročil. Hranimo, dokler račun ne izbrišete.</>,
      ]} />
      <H>Kdo še obdeluje podatke (obdelovalci)</H>
      <L items={[
        'Hostinger – gostovanje spletne strani.',
        'Supabase – podatkovna baza (strežniki v EU).',
        'Web3Forms – posredovanje obrazcev na našo e-pošto.',
        'Pošta Slovenije – dostava paketov.',
        'Google – samo če se prijavite z Google računom.',
      ]} />
      <P>Podatkov ne prodajamo in jih ne posredujemo tretjim osebam za njihove namene.</P>
      <H>Odjava od e-novic</H>
      <P>Od e-novic se lahko kadar koli odjavite: odgovorite na katero koli sporočilo z besedo »odjava« ali pišite na {SELLER.email}. Odjava ne vpliva na zakonitost prejšnje obdelave.</P>
      <H>Vaše pravice</H>
      <P>Imate pravico do dostopa, popravka, izbrisa, omejitve obdelave, prenosljivosti in ugovora ter do preklica privolitve. Zahtevo pošljite na {SELLER.email}; odgovorimo najkasneje v enem mesecu. Pritožbo lahko vložite pri Informacijskem pooblaščencu RS (Dunajska cesta 22, 1000 Ljubljana, www.ip-rs.si).</P>
      <H>Piškotki</H>
      <P>Kako uporabljamo piškotke, piše na strani <Link className="text-brand-olive underline" to="/piskotki">Piškotki</Link>.</P>
    </>
  );
}

function Cookies() {
  return (
    <>
      <h1 className="text-3xl md:text-4xl font-bold text-brand-brown mb-2">Piškotki</h1>
      <P>Piškotki so majhne datoteke, ki jih spletna stran shrani v vaš brskalnik. Nekateri so nujni za delovanje, za druge potrebujemo vaše soglasje.</P>
      <H>Nujni piškotki (brez soglasja)</H>
      <L items={[
        <><b>cc_consent_v1</b> – shrani vašo izbiro glede piškotkov (do preklica).</>,
        <><b>sb-…-auth-token</b> – ohranja prijavo v uporabniški račun (do odjave).</>,
      ]} />
      <H>Analitični in oglaševalski piškotki (le s soglasjem)</H>
      <P>Uporabimo jih samo, če jih dovolite v pasici. Z njimi merimo obisk strani (npr. Google Analytics) in uspešnost oglasov (npr. Meta/Facebook, Google Ads). Brez vašega soglasja se ne naložijo.</P>
      <H>Sprememba izbire</H>
      <P>Svojo izbiro lahko kadar koli spremenite:</P>
      <button data-cc-open className="bg-brand-olive text-white px-6 py-3 rounded-full font-medium hover:bg-brand-brown transition-colors">Nastavitve piškotkov</button>
    </>
  );
}

export default function LegalPage({ kind }: { kind: 'pogoji' | 'zasebnost' | 'piskotki' }) {
  useEffect(() => { window.scrollTo(0, 0); }, [kind]);
  return (
    <div className="flex-1 max-w-3xl mx-auto w-full px-4 py-12">
      {kind === 'pogoji' ? <Terms /> : kind === 'zasebnost' ? <Privacy /> : <Cookies />}
    </div>
  );
}
