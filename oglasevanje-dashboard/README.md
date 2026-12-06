# Nadzorna plošča – učinkovitost oglaševanja

Ena datoteka (`index.html`), brez strežniške kode. Podatke bere neposredno iz **Google Analytics 4** (Data API) v brskalniku uporabnika – nič ne gre prek tretjih strežnikov.

## Kaj prikazuje

**Zavihek »Učinek oglaševanja«**
- KPI-ji za izbrano obdobje s primerjavo s predhodnim enako dolgim obdobjem: prikazi, kliki, CTR, stroški, seje, angažiranost, konverzije, stopnja konverzije, CPA, ROAS.
- Trend izbrane metrike (dnevno) + črtkano predhodno obdobje.
- Razdelitev po kanalih (GA4 *Default Channel Group*).
- Primerjava kampanj (graf + razvrstljiva tabela). Klik na kampanjo filtrira celotno ploščo na to kampanjo.
- Stolpec **Dodatni stroški**: ročni vnos stroškov, ki jih GA4 ne pozna (Meta, LinkedIn, OOH, tisk, radio …). Vneseni zneski se upoštevajo v CPA in ROAS in se shranijo v brskalnik.
- Izvoz tabele kampanj v CSV (Excel, slovenski format z `;`).

**Zavihek »Letne ugotovitve raziskav«**
- Letni seštevek oglaševanja (iz GA4) z medletno primerjavo.
- Kartice z ugotovitvami raziskav po letih (področje, kazalnik, vrednost, interpretacija, vir) in samodejna primerjava s preteklim letom.
- Graf kazalnika skozi leta (npr. prepoznavnost, NPS, priklic oglaševanja).
- Ugotovitve se shranijo v brskalnik; z **Izvozi/Uvozi (JSON)** jih delite s sodelavci ali hranite v repozitoriju.

> Vnaprej vnesene ugotovitve so označene **PRIMER** in niso dejanski podatki – zamenjajte ali izbrišite jih.

## Priklop Google Analytics 4

1. **Google Cloud Console** → izberite/ustvarite projekt → *APIs & Services → Library* → omogočite **Google Analytics Data API**.
2. *APIs & Services → OAuth consent screen* → tip **Internal** (če ima banka Google Workspace) ali External + dodajte testne uporabnike.
3. *Credentials → Create credentials → OAuth client ID* → **Web application**.
   Pod *Authorized JavaScript origins* dodajte naslov, kjer bo plošča objavljena, npr. `http://localhost:8080` in/ali `https://dashboard.vasa-domena.si`.
4. V GA4: *Admin → Property settings* → kopirajte **Property ID** (samo številke).
   Uporabnik, ki se prijavi, mora imeti na lastnosti vsaj vlogo **Viewer**.
5. Ploščo odprite prek http(s) (prijava Google **ne deluje** z `file://`):
   ```bash
   cd oglasevanje-dashboard && python3 -m http.server 8080
   ```
   in obiščite `http://localhost:8080`.
6. Kliknite **⚙ Povezava z Google Analytics**, vnesite Client ID in Property ID → *Poveži in naloži*.

### Nastavitve
- **Dimenzija kampanje**: `sessionCampaignName` zajame vse kampanje z UTM parametri (Meta, e-pošta, display …); `sessionGoogleAdsCampaignName` samo Google Ads.
- **Konverzije**: prazno = vsi ključni dogodki (*key events*); ali vpišite ime enega dogodka (npr. `oddaja_obrazca_kredit`).
- **Stroški Google Ads**: prikazi, kliki in stroški (`advertiserAdImpressions`, `advertiserAdClicks`, `advertiserAdCost`) so na voljo le, če je Google Ads povezan z GA4. Če niso, se plošča naloži brez njih in to izpiše.
- **Vrednost konverzij / ROAS** uporablja `totalRevenue`. Za banko smiselno: ključnim dogodkom določite vrednost (npr. ocenjena vrednost leada) v GA4.

## Uvoz CSV (brez GA4 povezave)

Stolpci (ločilo `;` ali `,`, decimalna vejica ali pika): glejte `primer_uvoz.csv`.

```
date;campaign;channel;sessions;users;engaged;conv;revenue;impressions;clicks;cost
```

Obvezna sta `date` (YYYY-MM-DD ali YYYYMMDD) in `campaign`.

## Opombe
- Vse nastavitve, ročni stroški in ugotovitve so v `localStorage` brskalnika – za skupno rabo uporabljajte izvoz JSON.
- Barvo poudarka spremenite v `index.html` (`--brand`) skladno s CGP.
- Knjižnica grafov: Chart.js (CDN jsDelivr). Če je CDN v bančnem omrežju blokiran, prenesite `chart.umd.min.js` in spremenite `<script src>` v lokalno pot.
