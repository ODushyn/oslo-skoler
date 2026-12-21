// Language support: Norwegian (default), English and Ukrainian.
//
// The Norwegian text is the key. t('Nullstill') returns the English or Ukrainian text when that
// language is chosen, otherwise the Norwegian text itself. Texts with values use placeholders:
// t('Viser {shown} av {total}', { shown: 20, total: 300 }).
// The English texts are below (EN). The Ukrainian texts are in i18n-uk.js (I18N_UK), which this
// file loads only when Ukrainian is chosen, so the other languages do not download them.
//
// Fixed texts in the HTML and in content added later (lists, popups, the school page) are
// translated automatically when their whole text matches a key, so most code needs no
// changes. Only texts with values in them call t() directly.
//
// The English and Ukrainian texts must be checked by a person. A notice under the header says that the
// Norwegian version applies if anything differs.
// Choose language with ?lang=en, ?lang=uk or ?lang=no; the choice is remembered in this browser.

const I18N = (() => {
    const SUPPORTED = ['no', 'en', 'uk'];
    // Each language in its own words, for the switch: [long name, short name]
    const NAMES = { no: ['Norsk', 'NO'], en: ['English', 'EN'], uk: ['Українська', 'УКР'] };
    const STORAGE_KEY = 'skolekartet-lang';
    // Pages whose own content is translated; on the others only the header and footer are
    const TRANSLATED_PAGES = ['', 'kart', 'om-skolekartet', 'skole', 'datakilder', 'om-fargefordelingen', 'om-skolekrets', 'tilbakemelding',
                              'ny-i-norge', 'skolefritid', 'skolehverdag', 'tilgjengelighet', 'personvern'];

    // The site's root, from this file's own address (static/js/i18n.js), so links and data work the same
    // on the pages at the top and on the school and kommune pages under skoler/
    const ROOT = new URL('../../', (document.currentScript && document.currentScript.src) || location.href);
    // The site's addresses have no .html ending (GitHub Pages serves kart.html at /kart). An old link with the
    // ending shows the page under its address without it, so the address bar and shared links are the same.
    if (/\.html$/.test(location.pathname)) {
        history.replaceState(history.state, '', location.pathname.replace(/(index)?\.html$/, '') + location.search + location.hash);
    }
    // The page's path from the root: "", "skole", "skoler/oslo/", "skoler/oslo/majorstuen-skole"
    const PAGE = location.pathname.startsWith(ROOT.pathname) ? location.pathname.slice(ROOT.pathname.length) : location.pathname.split('/').pop();
    // A school page under skoler/<kommune>/ is drawn by school-page.js with translations, like skole
    const SCHOOL_PAGE = /^skoler\/[^/]+\/[^/]+$/.test(PAGE);

    // A file or page of this site, as a path from the site's root ("static/js/x.json" → "/static/js/x.json")
    function url(path) {
        return new URL(path, ROOT).pathname;
    }

    let lang = 'no';
    try {
        const fromUrl = new URLSearchParams(location.search).get('lang');
        if (SUPPORTED.includes(fromUrl)) {
            lang = fromUrl;
            localStorage.setItem(STORAGE_KEY, fromUrl);
        } else if (SUPPORTED.includes(localStorage.getItem(STORAGE_KEY))) {
            lang = localStorage.getItem(STORAGE_KEY);
        }
    } catch (error) {
        // Storage can be blocked (private mode); the URL parameter still works
    }
    const isEnglish = lang === 'en';
    const translated = lang !== 'no';
    const locale = { no: 'nb-NO', en: 'en-GB', uk: 'uk-UA' }[lang];
    // Bokmål is "nb" for screen readers and search engines; the site's own language code stays "no"
    document.documentElement.lang = lang === 'no' ? 'nb' : lang;
    // The Ukrainian texts: a blocking script, so they are there before the page is drawn
    if (lang === 'uk') {
        const self = document.currentScript && document.currentScript.src;
        const version = self ? (self.match(/[?&]v=(\d+)/) || [])[1] : null;
        document.write(`<script src="${url('static/js/i18n-uk.js')}${version ? `?v=${version}` : ''}"><\/script>`);
    }

    const EN = {
        // ── Header, footer, notices ───────────────────────────────────────
        'Hovedmeny': 'Main menu',
        'Om fargefordelingen': 'About the colours',
        'Om skolekrets': 'About school districts',
        'Tilbakemelding': 'Feedback',
        'Datakilder': 'Data sources',
        'Til toppen': 'Back to top',
        'Resultater fra nasjonale prøver på kart. Fargene viser skolens snitt sammenlignet med landsgjennomsnittet.':
            'Results from the national tests on a map. The colours show each school’s average compared with the national average.',
        'Om tjenesten': 'About the service',
        'Personvern': 'Privacy',
        'Adressen du søker på sendes til Kartverkets adresse-API for å finne posisjonen. Skolekartet lagrer den ikke.':
            'The address you search for is sent to the Norwegian Mapping Authority’s address API to find its position. Skolekartet does not store it.',
        'Hopp til hovedinnhold': 'Skip to main content',
        'Kjennetegn': 'Features',
        'Tilbake til kartet': 'Back to the map',
        'Tilbake': 'Back',
        'Skolekartet – finn skole og se nasjonale prøver på kart': 'Skolekartet – find a school and see national test results on a map',
        'Skole – Skolekartet': 'School – Skolekartet',
        'Laster skole…': 'Loading school…',

        // ── Search ────────────────────────────────────────────────────────
        'Adresse': 'Address',
        'Adresse, skole, kommune eller postnummer': 'Address, school, municipality or postcode',
        'Søk på adresse, skole, kommune eller postnummer': 'Search by address, school, municipality or postcode',
        'Ingen treff': 'No matches',
        '%d treff': '%d matches',
        'Postnummer': 'Postcode',
        'I postnummer {postnummer}': 'In postcode {postnummer}',
        '{distance} fra midten av {postnummer}': '{distance} from the middle of {postnummer}',
        'Tøm søket': 'Clear the search',
        'Ingen adresser funnet': 'No addresses found',
        'Adressesøket er ikke tilgjengelig akkurat nå': 'The address search is not available right now',

        // ── Filters ───────────────────────────────────────────────────────
        'Filtrer skoler': 'Filter schools',
        'Alle': 'All',
        'Resultat': 'Result',
        'Ingen': 'None',
        '1 aktivt filter': '1 active filter',
        '{count} aktive filtre': '{count} active filters',
        'Skoletype': 'School type',
        'Barneskole': 'Primary school',
        'Ungdomsskole': 'Lower secondary school',
        'Eierform': 'Ownership',
        'Offentlig': 'Public',
        'Privat': 'Private',
        'Kommune': 'Municipality',
        'Alle kommuner': 'All municipalities',
        'Profil': 'Profile',
        'Alle profiler': 'All profiles',
        'Snittet er gjennomsnittet av skolens skalapoeng i engelsk, lesing og regning på nasjonale prøver 2025–26. Fag uten publisert resultat telles ikke med. Skalaen er satt slik at landsgjennomsnittet var 50 i 2022.':
            'The average of the school’s scale points in English, reading and numeracy on the 2025–26 national tests. Subjects without a published result are not counted. The scale is set so that the national average was 50 in 2022.',
        'Under 45': 'Under 45',
        '45–49,3': '45–49.3',
        '49,3–55': '49.3–55',
        '55 og over': '55 and over',
        'Skolen har ingen offentlige resultater og er derfor ikke med i lista.': 'The school has no published results, so it is not in the list.',
        'Ingen data': 'No data',
        'Trivsel (1–5)': 'Well-being (1–5)',
        'Elevenes gjennomsnittlige svar på «Trives du på skolen?» i Elevundersøkelsen, på en skala fra 1 til 5. 7. trinn for barneskoler og 10. trinn for ungdomsskoler. Små grupper er skjult av Udir.':
            'Pupils’ average answer to “Do you enjoy school?” in the Pupil Survey, on a scale from 1 to 5. Year 7 for primary schools and year 10 for lower secondary schools. Small groups are hidden by Udir.',
        'Under 3,8': 'Under 3.8',
        '3,8–3,9': '3.8–3.9',
        '4,0–4,1': '4.0–4.1',
        '4,2–4,3': '4.2–4.3',
        '4,4 og over': '4.4 and over',
        'Mobbing (andel elever)': 'Bullying (share of pupils)',
        'Andelen elever som svarer at de er blitt mobbet to eller tre ganger i måneden eller oftere, av andre elever, digitalt eller av voksne på skolen. Elevundersøkelsen 2025–26, 7. trinn for barneskoler og 10. trinn for ungdomsskoler. Landsgjennomsnittet er 11,3 % på 7. trinn og 9,6 % på 10. trinn. Små grupper er skjult av Udir.':
            'The share of pupils who say they have been bullied two or three times a month or more, by other pupils, online or by adults at school. Pupil Survey 2025–26, year 7 for primary schools and year 10 for lower secondary schools. The national average is 11.3% in year 7 and 9.6% in year 10. Small groups are hidden by Udir.',
        'Under 5 %': 'Under 5%',
        '5–9,9 %': '5–9.9%',
        '10–14,9 %': '10–14.9%',
        '15 % og over': '15% and over',
        'Montessori': 'Montessori',
        'Steiner': 'Steiner',
        'Kristen': 'Christian',
        'Internasjonal': 'International',
        'Toppidrett': 'Elite sports',
        'Realfag': 'Science',
        'Andre privatskoler': 'Other private schools',

        // ── School list ───────────────────────────────────────────────────
        'Skoler og kart': 'Schools and map',
        'Skoler': 'Schools',
        'Nærmest': 'Nearest',
        'Navn': 'Name',
        'Høyest snitt': 'Highest average',
        'Lavest snitt': 'Lowest average',
        'Høyest trivsel': 'Highest well-being',
        'Lavest trivsel': 'Lowest well-being',
        'Minst mobbing': 'Least bullying',
        'Mest mobbing': 'Most bullying',
        'Vis flere skoler': 'Show more schools',
        'Kart over skoler': 'Map of schools',
        'skole': 'school',
        'skoler': 'schools',
        'Ingen skoler': 'No schools',
        'Viser {shown} av {total} {noun}': 'Showing {shown} of {total} {noun}',
        '{total} {noun}': '{total} {noun}',
        'filtrert': 'filtered',
        'Flytt kartet eller endre filtrene.': 'Move the map or change the filters.',
        'Privat, {profile}': 'Private, {profile}',
        'Snitt': 'Average',
        'Trivsel': 'Well-being',
        'Mobbing': 'Bullying',
        '{value} av 5': '{value} out of 5',
        'Skolekrets (pilot)': 'School district (pilot)',
        'Slå opp adressen hos Oslo kommune:': 'Look up the address with Oslo municipality (in Norwegian):',
        'Finn barneskole': 'Find primary school',
        'Finn ungdomsskole': 'Find lower secondary school',
        'Skolen for adressen': 'The school for the address',
        'Lagre': 'Save',
        'Om skolekretsdataene': 'About the school district data',
        'Lagret': 'Saved',
        'Del': 'Share',
        'Lenken er kopiert': 'Link copied',
        'Kopier lenken til skolen:': 'Copy the link to the school:',

        // ── School district note (address search) ─────────────────────────
        'Listen viser skolene nærmest adressen. Det er ikke sikkert at dette er skolen barnet sogner til. Kommunen bestemmer skolekretsen.':
            'The list shows the schools nearest to the address. This is not necessarily the school your child belongs to. The municipality decides the school district.',
        'Sjekk skolekretsen hos {kommune} kommune': 'Check the school district with {kommune} municipality',
        'Sjekk skolekretsen hos kommunen': 'Check the school district with the municipality',
        'Pilot': 'Pilot',
        'Skolekrets fra kommunens åpne data': 'School district from the municipality’s open data',
        'Barneskole:': 'Primary school:',
        'Ungdomsskole:': 'Lower secondary school:',
        'ingen skole i dataene': 'no school in the data',
        '({name} skolekrets)': '({name} school district)',
        "Dette er en pilot og kan avvike fra kommunens gjeldende grenser.": "This is a pilot and may differ from the municipality’s current boundaries.",
        'Kilde:': 'Source:',
        'Halden kommune, «Barneskolekretser i Halden kommune» (Geonorge, åpne data)':
            'Halden municipality, “Primary school districts in Halden” (Geonorge, open data)',
        'Bare barneskolekretser. Halden har ikke publisert ungdomsskolekretsene som åpne data.':
            'Primary school districts only. Halden has not published its lower secondary districts as open data.',
        'Stavanger kommune, «Skolekretser Stavanger» (NLOD 2.0)': 'Stavanger municipality, “School districts Stavanger” (NLOD 2.0)',
        'Plan- og bygningsetaten, Oslo kommune, barneskolekretser (brukt med tillatelse)': 'Agency for Planning and Building Services, City of Oslo, primary school catchment areas (used with permission)',
        'Kretsgrensene er veiledende. Det er kommunen som fatter vedtak om skoleplass.': 'The district boundaries are a guide. The municipality decides on the school place.',
        'Datasettet er ikke datert, og datakatalogen oppgir 2018 som siste oppdatering. Kretsene kan derfor avvike fra dagens grenser.':
            'The dataset is not dated, and the data catalogue gives 2018 as the last update. The districts may therefore differ from today’s boundaries.',

        // ── Map popup ─────────────────────────────────────────────────────
        'Barneskole (5. trinn)': 'Primary school (year 5)',
        'Engelsk {engelsk} · Lesing {lesing} · Regning {regning}': 'English {engelsk} · Reading {lesing} · Numeracy {regning}',
        'Ingen resultater publisert': 'No results published',
        'ingen data': 'no data',
        '({count} fag)': '({count} subjects)',
        '({trinn}. trinn)': '(year {trinn})',
        '(landet {value})': '(national {value})',
        'Vis historikk': 'Show history',
        'Skjul historikk': 'Hide history',
        'Resultater tidligere år': 'Results in earlier years',
        'Les mer om skolen': 'Read more about the school',
        'Barneskolen adressen hører til': 'The primary school for this address',
        'Ungdomsskolen adressen hører til': 'The lower secondary school for this address',
        'Vi har ikke informasjon om hvilken skole adressen hører til.': 'We have no information about which school this address belongs to.',
        'Vi har ikke informasjon om hvilken barneskole adressen hører til.': 'We have no information about which primary school this address belongs to.',
        'Vi har ikke informasjon om hvilken ungdomsskole adressen hører til.': 'We have no information about which lower secondary school this address belongs to.',
        'Nærmeste barneskole': 'Nearest primary school',
        'Nærmeste ungdomsskole': 'Nearest lower secondary school',
        'Nærmeste videregående skole': 'Nearest upper secondary school',
        'Foto av {name}': 'Photo of {name}',
        'Foto:': 'Photo:',

        // ── School page ───────────────────────────────────────────────────
        'Kunne ikke laste skolen': 'Could not load the school',
        'Kunne ikke laste skolene': 'Could not load the schools',
        'Sjekk nettforbindelsen og prøv igjen.': 'Check your internet connection and try again.',
        'Prøv igjen': 'Try again',
        'Laster skoler…': 'Loading schools…',
        'Fant ikke skolen': 'School not found',
        'Lenken peker ikke til en skole vi har data for.': 'The link does not point to a school we have data for.',
        'Gå til kartet': 'Go to the map',
        'Geonorge, Grunnskoler (Udir)': 'Geonorge, Primary schools (Udir)',
        'Nasjonalt skoleregister (Udir)': 'National School Register (Udir)',
        'Kartverket, adresse fra skoleregisteret': 'Norwegian Mapping Authority, address from the school register',
        'OpenStreetMap': 'OpenStreetMap',
        'åpne kilder': 'open sources',
        'landet {value}': 'national {value}',
        'Snitt av skalapoeng i engelsk, lesing og regning ({count} fag). Skalaen har ingen makspoeng, derfor vises landsgjennomsnittet.':
            'Average scale points in English, reading and numeracy ({count} subjects). The scale has no maximum, so the national average is shown.',
        'Nasjonale prøver, {type}, {year}': 'National tests, {type}, {year}',
        'Udir har ikke publisert resultater for skolen, ofte fordi gruppen er liten.': 'Udir has not published results for the school, often because the group is small.',
        'av 5': 'out of 5',
        'Elevenes gjennomsnittlige svar på en skala fra 1 til 5.': 'Pupils’ average answer on a scale from 1 to 5.',
        'Trivsel, {trinn}. trinn, Elevundersøkelsen {year}': 'Well-being, year {trinn}, Pupil Survey {year}',
        'Ikke publisert for skolen, ofte fordi for få elever svarte.': 'Not published for the school, often because too few pupils answered.',
        'Andel elever som er blitt mobbet to eller tre ganger i måneden eller oftere. Landsgjennomsnitt: {value}.':
            'Share of pupils who have been bullied two or three times a month or more. National average: {value}.',
        'Mobbing på skolen, {trinn}. trinn, Elevundersøkelsen {year}': 'Bullying at school, year {trinn}, Pupil Survey {year}',
        'Om skolen': 'About the school',
        'Resultater': 'Results',
        'Aktivitetsskolen': 'After-school care',
        'SFO': 'After-school care',
        'Ny i Norge': 'New in Norway',
        'Kart': 'Map',
        'Skole i': 'School in',
        '{kommune} kommune': '{kommune} municipality',
        'Besøksadresse': 'Visiting address',
        'Henter adresse…': 'Fetching address…',
        'Åpne i Google Maps': 'Open in Google Maps',
        'Kontakt': 'Contact',
        'Følg skolen': 'Follow the school',
        'Vis på kartet': 'Show on the map',
        'Vis {name} på kartet': 'Show {name} on the map',
        'Mer om skolen': 'More about the school',
        'Du er her': 'You are here',
        'Relatert': 'Related',
        "Oppsummering": "Summary",
        "Barneskolekretser ({count})": "Primary school districts ({count})",
        "Ungdomsskolekretser ({count})": "Lower secondary school districts ({count})",
        "Hvilke kommuner har skolekretser?": "Which municipalities have school districts?",
        "{count} kommuner": "{count} municipalities",
        "Bare barneskolekretser: {kommuner}.": "Primary school districts only: {kommuner}.",
        "Se skolekretser og skoler på kartet": "See school districts and schools on the map",
        "Alle {count} grunnskolene i Norge og skolekretsene i kommunene der vi har dem.": "All {count} primary and lower secondary schools in Norway, and the school districts in the municipalities where we have them.",
        "Skolekrets i Halden": "School district in Halden",
        "Skolekrets i Stavanger": "School district in Stavanger",
        "Skolekrets i Fredrikstad": "School district in Fredrikstad",
        "Skolekretser": "School districts",
        "Skolekrets i Nordre Follo og 48 andre kommuner": "School district in Nordre Follo and 48 other municipalities",
        "Kommunenes egne kart (listen står på «Om skolekrets»)": "The municipalities’ own maps (the list is on “About school districts”)",
        "Hentet én gang, kilden står ved kretsen": "Collected once; the source is shown with the district",
        "Kommuner der vi viser skolekretsen": "Municipalities where we show the school district",
        "Skolekartet viser skolekretsen for adresser i 54 kommuner. Grensene er veiledende og kan avvike fra kommunens gjeldende grenser. Kilden står under kretsen når du søker på en adresse.": "Skolekartet shows the school district for addresses in 54 municipalities. The boundaries are a guide and may differ from the municipality’s current boundaries. The source is shown with the district when you search for an address.",
        "Åpne data:": "Open data:",
        "Halden (barneskolekretser, oppdatert 1. august 2025), Stavanger (datasettet er ikke datert, datakatalogen oppgir 2018) og Fredrikstad (inntakssoner, oppdatert 2018).": "Halden (primary school districts, updated 1 August 2025), Stavanger (the dataset is not dated; the data catalogue says 2018) and Fredrikstad (intake zones, updated 2018).",
        "barneskolekretser fra Plan- og bygningsetaten, brukt med tillatelse. Ungdomsskolekretsene er satt sammen av barneskolekretsene etter Oslo kommunes oversikt over hvilken ungdomsskole elevene går videre til.": "primary school districts from the Planning and Building Agency, used with permission. The lower secondary districts are put together from the primary school districts using Oslo municipality’s list of which lower secondary school the pupils move on to.",
        "fra kommunens kart «Utdanning Nordre Follo», i tråd med forskrift om skoletilhørighet fra 1. august 2024.": "from the municipality’s map “Utdanning Nordre Follo”, in line with the regulation on school affiliation from 1 August 2024.",
        "De andre kommunene:": "The other municipalities:",
        "hentet fra kommunens eget kart.": "taken from the municipality’s own map.",
        "Alle kommunene: Alver, Asker, Askøy, Bergen, Bjørnafjorden, Bodø, Bærum, Drammen, Eidskog, Eidsvoll, Elverum, Enebakk, Etnedal, Fredrikstad, Grimstad, Halden, Hamar, Harstad, Haugesund, Heim, Indre Fosen, Indre Østfold, Karmøy, Kongsberg, Lier, Lillehammer, Lillestrøm, Lørenskog, Molde, Nesodden, Nittedal, Nord-Aurdal, Nordre Follo, Osen, Oslo, Porsgrunn, Ringebu, Sandefjord, Sarpsborg, Skien, Sortland, Stange, Stavanger, Sør-Aurdal, Tromsø, Trondheim, Vang, Vestby, Vestre Slidre, Ørland, Øygarden, Øystre Slidre, Åfjord, Ålesund.": "All the municipalities: Alver, Asker, Askøy, Bergen, Bjørnafjorden, Bodø, Bærum, Drammen, Eidskog, Eidsvoll, Elverum, Enebakk, Etnedal, Fredrikstad, Grimstad, Halden, Hamar, Harstad, Haugesund, Heim, Indre Fosen, Indre Østfold, Karmøy, Kongsberg, Lier, Lillehammer, Lillestrøm, Lørenskog, Molde, Nesodden, Nittedal, Nord-Aurdal, Nordre Follo, Osen, Oslo, Porsgrunn, Ringebu, Sandefjord, Sarpsborg, Skien, Sortland, Stange, Stavanger, Sør-Aurdal, Tromsø, Trondheim, Vang, Vestby, Vestre Slidre, Ørland, Øygarden, Øystre Slidre, Åfjord, Ålesund.",
        "I andre kommuner viser Skolekartet de nærmeste offentlige skolene og lenker til hvordan du finner skolekretsen hos kommunen.": "In other municipalities Skolekartet shows the nearest public schools and links to how to find the school district at the municipality.",
        "Det finnes ikke et åpent, nasjonalt datasett med skolekretsgrenser. Kommunene registrerer kretsene i matrikkelen hos Kartverket, men disse dataene er ikke åpent tilgjengelige. Skolekartet viser derfor skolekretsen bare i kommunene der vi har grensene (se under).": "There is no open national dataset of school district boundaries. The municipalities register the districts in the cadastre at the Norwegian Mapping Authority, but this data is not openly available. Skolekartet therefore shows the school district only in the municipalities where we have the boundaries (see below).",
        "Slik finner du skolekretsen hos kommunen": "How to find the school district at the municipality",
        "Ungdomsskolekretsene er satt sammen av barneskolekretsene. For noen barneskoler avhenger ungdomsskolen av adressen.": "The lower secondary districts are put together from the primary school districts. For some primary schools, the lower secondary school depends on the address.",
        "Kretsene følger forskrift om skoletilhørighet fra 1. august 2024. Elever i Skotbu skolekrets går på Kråkstad skole fra 5. trinn.": "The districts follow the regulation on school affiliation from 1 August 2024. Pupils in Skotbu school district go to Kråkstad school from year 5.",
        "Grensene er veiledende og kan avvike fra kommunens gjeldende grenser. Det er kommunen som bestemmer skoleplass.": "The boundaries are a guide and may differ from the municipality’s current boundaries. The municipality decides the school place.",
        "Slå opp skolekretsen hos {kommune} kommune": "Look up the school district at {kommune} municipality",
        "Den stiplede linjen viser skolekretsen ({name}). Grensene er veiledende og kan avvike fra kommunens.": "The dotted line shows the school district ({name}). The boundaries are a guide and may differ from the municipality’s.",
        "Alle svar fra Elevundersøkelsen": "All answers from the Pupil Survey",
        "Barne- og ungdomsskole": "Primary and lower secondary school",
        "Skriv ut": "Print",
        "Vis tabell for alle fag og år": "Show table for all subjects and years",
        "Over snittet ({value})": "Above average ({value})",
        "Under snittet ({value})": "Below average ({value})",
        "Omtrent som snittet ({value})": "About average ({value})",
        "Som snittet ({value})": "Average ({value})",
        "Ingen tall for hele landet": "No national figure",
        "Over dobbelt så høyt som landet": "More than twice the national level",
        "Høyere enn landet ({value})": "Higher than the country ({value})",
        "Lavere enn landet ({value})": "Lower than the country ({value})",
        "Omtrent som landet ({value})": "About the national level ({value})",
        "Mobbing {value} – {words}": "Bullying {value} – {words}",
        "Hva gjør dere for å få ned mobbingen, og hvordan følger dere opp?": "What are you doing to reduce bullying, and how do you follow up?",
        "Hvordan forebygger dere mobbing, og hva gjør dere hvis det skjer?": "How do you prevent bullying, and what do you do if it happens?",
        "Hvordan får elever som er sterke faglig – og de som trenger mer hjelp – utfordringer som passer?": "How do pupils who are strong academically – and those who need more help – get suitable challenges?",
        "Hvordan tilrettelegger dere for barn som trenger ekstra støtte – og hvem kontakter vi?": "How do you support children who need extra help – and whom do we contact?",
        "Kan vi besøke skolen og snakke med noen før skolestart?": "Can we visit the school and talk to someone before the school year starts?",
        "Verdt å sjekke:": "Worth checking:",
        "spør skolen hva de gjør": "ask the school what they are doing",
        "Kilde: Elevundersøkelsen og nasjonale prøver (Udir), {year}.": "Source: Pupil Survey and national tests (Udir), {year}.",
        "Spørsmål å stille skolen": "Questions to ask the school",
        "Kopier spørsmålene": "Copy the questions",
        "Spørsmål til {name}": "Questions for {name}",
        "Spørsmålene er kopiert.": "The questions have been copied.",
        "Kunne ikke kopiere. Marker spørsmålene og kopier selv.": "Could not copy. Select the questions and copy them yourself.",
        "Skoler i {kommune}": "Schools in {kommune}",
        "Det mangler noe før vi kan sende": "Something is missing before we can send",
        "Skriv hva saken gjelder (feltet «Melding»)": "Write what it is about (the “Message” field)",
        "Skriv hva saken gjelder.": "Write what it is about.",
        "Hva gjelder det?": "What is it about?",
        "Hjelp til å finne skole": "Help finding a school",
        "Feil i opplysninger om en skole": "Wrong information about a school",
        "Tilgjengelighet på nettsiden": "Accessibility of the website",
        "Annet": "Other",
        "Ikke skriv navn eller helseopplysninger om barnet.": "Do not write the child’s name or health information.",
        "E-post": "Email",
        "Fyll ut hvis du vil ha svar.": "Fill in if you would like a reply.",
        "Slik behandler vi meldingene dine": "How we handle your messages",
        'Se {type}': 'See {type}',
        'Skolens nettside': 'School website',
        'Snarveier': 'Shortcuts',
        'Vis i skolekartet': 'Show on the school map',
        'Postadresse og beliggenhet': 'Postal address and location',
        'Kart og gangtid': 'Map and walking time',
        'Anlegg': 'Facilities',
        'Mat hver dag': 'Food every day',
        'Mat på AKS: hvor mange dager, varm mat og dager med ekstra matpakke': 'Food at after-school care: how many days, warm food and days with an extra packed lunch',
        'AKS-sidene på skolens nettside (startsiden og sidene i AKS-menyen)': 'The after-school pages on the school’s website (the start page and the pages in its menu)',
        'Bare disse faktaene, lest med faste regler, ikke tekst fra siden. Vises bare når sidene sier det tydelig og ikke motsier hverandre': 'Only these facts, read with fixed rules, not text from the pages. Shown only when the pages say it clearly and do not contradict each other',
        'Mat én dag i uken': 'Food one day a week',
        'Mat {count} dager i uken': 'Food {count} days a week',
        'Varm mat': 'Warm food',
        'Hver dag': 'Every day',
        '{count} ganger i uken': '{count} times a week',
        'Ta med ekstra matpakke': 'Bring an extra packed lunch',
        'AKS-sidene på skolens nettside, lest {date}': 'the after-school pages on the school’s website, read {date}',
        'Én gang i uken': 'Once a week',
        'Lagre til senere': 'Save for later',
        'Skolekart med kartlag, tegning og måling': 'School map with layers, drawing and measuring',
        'Skolekart med kartlag, tegning og måling – Skolekartet': 'School map with layers, drawing and measuring – Skolekartet',
        'Kart med kartlag og måling': 'Map with layers and measuring',
        'Kartlag': 'Map layers',
        'Lukk kartlag': 'Close map layers',
        'Barneskoler': 'Primary schools',
        'Ungdomsskoler': 'Lower secondary schools',
        'Grenser': 'Boundaries',
        'Skolekretser (Halden, Stavanger, Fredrikstad)': 'School catchment areas (Halden, Stavanger, Fredrikstad)',
        'Skolekretser ({kommuner})': 'School catchment areas ({kommuner})',
        'Skolekretser for barneskoler': 'School catchment areas, primary schools',
        'Skolekretser for ungdomsskoler': 'School catchment areas, lower secondary schools',
        'Skolekretser for barneskoler ({kommuner})': 'School catchment areas, primary schools ({kommuner})',
        'Skolekretser for ungdomsskoler ({kommuner})': 'School catchment areas, lower secondary schools ({kommuner})',
        'Videregående skoler har ikke skolekretser: elevene søker selv. Voksenopplæring har ikke et eget kartlag ennå.': 'Upper secondary schools have no catchment areas: pupils apply themselves. Adult education does not have its own map layer yet.',
        'Kommuner': 'Municipalities',
        'Grunnkretser': 'Basic statistical units',
        'Bydeler i Oslo': 'Districts in Oslo',
        'Bydel': 'District',
        'ikke bydel': 'not a district',
        'Voksenopplæring har ikke et eget kartlag ennå.': 'Adult education does not have a map layer of its own yet.',
        'Videregående skoler': 'Upper secondary schools',
        'Videregående skole': 'Upper secondary school',
        'Kartverktøy': 'Map tools',
        'Min posisjon': 'My position',
        'Fjern tegninger og målinger': 'Remove drawings and measurements',
        'Bytt bakgrunnskart': 'Change background map',
        'Bytt til vanlig kart': 'Back to the standard map',
        'Tegn': 'Draw',
        'Mål avstand': 'Measure distance',
        'Mål areal': 'Measure area',
        'Zoom inn': 'Zoom in',
        'Zoom ut': 'Zoom out',
        'Ferdig': 'Done',
        'Angre siste punkt': 'Undo last point',
        'Avbryt': 'Cancel',
        'Klikk i kartet for å tegne en linje. Trykk Ferdig når du er ferdig.': 'Click on the map to draw a line. Press Done when you are finished.',
        'Klikk i kartet for hvert punkt på strekningen. Trykk Ferdig når du er ferdig.': 'Click on the map for each point along the way. Press Done when you are finished.',
        'Klikk i kartet for hvert hjørne av området. Trykk Ferdig når du er ferdig.': 'Click on the map for each corner of the area. Press Done when you are finished.',
        'Nettleseren kan ikke finne posisjonen din.': 'Your browser cannot find your position.',
        'Fikk ikke tilgang til posisjonen din. Sjekk at nettleseren har lov til å bruke den.': 'Could not get your position. Check that the browser is allowed to use it.',
        'Fjern alle': 'Remove all',
        'Aktive filtre': 'Active filters',
        'Fjern filter: {label}': 'Remove filter: {label}',
        'lavere enn landsgjennomsnittet': 'lower than the national average',
        'høyere enn landsgjennomsnittet': 'higher than the national average',
        'Rødt betyr lavere enn landsgjennomsnittet.': 'Red means lower than the national average.',
        'Rødt betyr høyere enn landsgjennomsnittet.': 'Red means higher than the national average.',
        'Rødt betyr lavere enn landsgjennomsnittet, for mobbing høyere.': 'Red means lower than the national average; for bullying, higher.',
        'Skoler etter kommune': 'Schools by municipality',
        'Nasjonale prøver {year}': 'National tests {year}',
        'Skjul kartet': 'Hide the map',
        "Skolekartet er et privat, ikke-kommersielt prosjekt og har ansvaret for opplysningene som beskrives her. Spørsmål om personvern, eller ønske om å få slettet en tilbakemelding, kan sendes via": "Skolekartet is a private, non-commercial project and is responsible for the information described here. Questions about privacy, or a request to have feedback deleted, can be sent through",
        "Kom i kontakt med oss": "Get in touch",
        "Kildekoden på GitHub": "Source code on GitHub",
        "Fargene på kartet og i listen bygger på det siste skoleåret med publiserte resultater fra nasjonale prøver. Resultatene fra tidligere år ser du på siden til hver skole.": "The colours on the map and in the list are based on the latest school year with published national test results. Results from earlier years are on each school’s page.",
        "Snitt nasjonale prøver": "National test average",
        "Lukk filter": "Close filters",
        "Vis skolene": "Show the schools",
        "Vis 1 skole": "Show 1 school",
        "Vis {count} skoler": "Show {count} schools",
        "Filter": "Filters",
        "Nullstill": "Reset",
        "Sist oppdatert 21. desember 2026.": "Last updated 21 December 2026.",
        "Tekststørrelse, kontrast og andre visningsvalg du har gjort": "Text size, contrast and other display choices you have made",
        "Om sammenligningen vises som kort eller liste": "Whether the comparison is shown as cards or a list",
        "Om du har sagt ja eller nei til besøksstatistikk": "Whether you have said yes or no to visitor statistics",
        "Til du endrer valget eller sletter nettstedsdata": "Until you change your choice or clear site data",
        "Kartverket: adressesøk, postnummerområder og kartlag på kartsiden, også grunnkretsene fra SSB": "Norwegian Mapping Authority: address search, postcode areas and map layers on the map page, including the basic statistical units from Statistics Norway",
        "Valget er glemt, og informasjonskapslene fra Google Analytics er slettet. Du blir spurt på nytt neste gang du åpner forsiden.": "Your choice has been forgotten and the Google Analytics cookies have been deleted. You will be asked again the next time you open the front page.",
        "Adressen eller posisjonen du søkte på, for gangtid på skolesiden": "The address or location you searched from, for the walking time on the school page",
        "Finn en skole": "Find a school",
        "Velger du «Din posisjon» i adressefeltet eller på kartet, spør nettleseren deg først om lov. Posisjonen brukes bare i nettleseren din, akkurat som en adresse du har søkt på: den sendes ikke til Kartverket eller oss og legges ikke i lenker. For gangtid sendes bare koordinatene til Entur, som for en adresse. Du kan når som helst ta tilbake tillatelsen i nettleserens innstillinger.": "If you choose “Your location” in the address field or on the map, the browser first asks for your permission. The location is only used in your browser, just like an address you have searched for: it is not sent to the Norwegian Mapping Authority or to us and is not put in links. For the walking time, only the coordinates are sent to Entur, as for an address. You can withdraw the permission at any time in the browser’s settings.",
        "Tema": "Theme",
        "Temaet du har valgt": "The theme you have chosen",
        "Bruk min posisjon": "Use my location",
        "Din posisjon": "Your location",
        "Nettleseren har ikke lov til å bruke posisjonen din. Skriv inn en adresse i stedet.": "The browser is not allowed to use your location. Enter an address instead.",
        "Fant ikke posisjonen din. Skriv inn en adresse i stedet.": "Could not find your location. Enter an address instead.",
        "Adressesøk, posisjon og gangtid": "Address search, location and walking time",
        "Til du velger noe annet eller sletter nettstedsdata": "Until you choose something else or clear site data",
        "Skoler i nærheten ({shown} av {total})": "Nearby schools ({shown} of {total})",
        "Skoler i nærheten ({count})": "Nearby schools ({count})",
        "Datakilder og metode – Skolekartet": "Data sources and method – Skolekartet",
        "Datakilder og metode": "Data sources and method",
        "Hvor tallene i Skolekartet kommer fra, hvor ofte de oppdateres, og hva du bør vite om dem.": "Where the figures in Skolekartet come from, how often they are updated, and what you should know about them.",
        "Vi kjøper ingen data og bruker ingen kommersielle dataleverandører.": "We do not buy any data and use no commercial data suppliers.",
        "På denne siden": "On this page",
        "Kilder og lisenser": "Sources and licences",
        "Hvor ofte tallene oppdateres": "How often the figures are updated",
        "Kjente begrensninger": "Known limitations",
        "Retting av feil": "Correcting errors",
        "Vi henter nye tall når kilden har publisert dem, aldri oftere. Nederst på hver side står datoen da tallene sist ble sjekket mot kildene.": "We fetch new figures when the source has published them, never more often. The bottom of every page shows the date the figures were last checked against the sources.",
        "Kilden publiserer": "The source publishes",
        "Hos oss": "On Skolekartet",
        "Navn, adresse, eierform og elevtall (Nasjonalt skoleregister)": "Name, address, ownership and number of pupils (National School Register)",
        "Løpende": "Continuously",
        "Sjekkes hver natt": "Checked every night",
        "Elevundersøkelsen: trivsel, mobbing og de andre indikatorene": "Pupil Survey: well-being, bullying and the other indicators",
        "Én gang i året": "Once a year",
        "Sjekkes hver natt og lastes ned når Udir har publisert nye tall": "Checked every night and downloaded when Udir has published new figures",
        "Legges inn når Udir har publisert resultatene": "Added when Udir has published the results",
        "Skolekretser (pilot)": "School catchment areas (pilot)",
        "Når kommunen oppdaterer kartdataene": "When the municipality updates its map data",
        "Legges inn for hånd": "Added by hand",
        "Opplysninger fra skolenes og kommunenes nettsider": "Information from the schools’ and municipalities’ websites",
        "Når skolen eller kommunen endrer siden": "When the school or municipality changes the page",
        "Hentes jevnlig. Datoen står ved opplysningen på skolesiden": "Fetched regularly. The date is shown next to the information on the school page",
        "Ingen datakilde er uten hull. Det er viktigere å være åpen om dem enn å gi inntrykk av at tallene sier alt.": "No data source is without gaps. It is more important to be open about them than to give the impression that the figures say everything.",
        "Små grupper er skjult.": "Small groups are hidden.",
        "Udir publiserer ikke resultater når det er så få elever at tallene kan si noe om enkeltelever. Små skoler mangler derfor ofte tall, og vi viser «–». Det betyr ikke at skolen har noe å skjule.": "Udir does not publish results when there are so few pupils that the figures could reveal something about individual pupils. Small schools therefore often lack figures, and we show “–”. This does not mean the school has anything to hide.",
        "Svarene er frivillige.": "Answering is voluntary.",
        "Skolene må gjennomføre Elevundersøkelsen på 7. og 10. trinn, men elevene velger selv om de vil svare. Når få har svart, er tallene mindre sikre.": "Schools must run the Pupil Survey in years 7 and 10, but pupils choose whether to answer. When few have answered, the figures are less reliable.",
        "Tallene er fra forrige skoleår.": "The figures are from the previous school year.",
        "Udir publiserer resultatene noen måneder etter at prøvene og undersøkelsen er gjennomført. Tallene du ser, kan derfor være opptil et år gamle. Det er vanlig for slik statistikk.": "Udir publishes the results a few months after the tests and the survey have taken place. The figures you see can therefore be up to a year old. This is normal for this kind of statistics.",
        "Ett år er et øyeblikksbilde.": "One year is a snapshot.",
        "Resultatene kan variere mye fra år til år, særlig på små skoler. Se utviklingen over flere år på skolesiden.": "Results can vary a lot from year to year, especially at small schools. See the trend over several years on the school page.",
        "Skolekrets bare i noen kommuner.": "Catchment areas only in some municipalities.",
        "Vi viser skolekrets for adressen bare der kommunen har åpne kartdata, og i Oslo, der vi har fått tillatelse. Ellers viser vi den nærmeste skolen, som trolig er nærskolen, men det avgjør kommunen.": "We only show the catchment area for an address where the municipality has open map data, and in Oslo, where we have been given permission. Elsewhere we show the nearest school, which is probably the local school, but the municipality decides.",
        "Avstand og gangtid er beregnet.": "Distance and walking time are calculated.",
        "Avstanden er i luftlinje, og gangtiden er et anslag fra Enturs reiseplanlegger.": "The distance is in a straight line, and the walking time is an estimate from Entur’s journey planner.",
        "Ser du noe som er feil, for eksempel en lenke som ikke virker eller et tall som ikke stemmer med Udir?": "Do you see something wrong, for example a link that does not work or a figure that does not match Udir?",
        "Feil vi har gjort selv, retter vi. Tall fra Udir eller kommunen kan vi ikke endre. Hvis vi viser dem slik kilden publiserer dem, må feilen rettes hos kilden, og da hjelper vi deg gjerne med å finne hvem du skal kontakte.": "We correct errors we have made ourselves. We cannot change figures from Udir or the municipality. If we show them as the source publishes them, the error must be corrected by the source, and we are happy to help you find who to contact.",
        "Slik melder du fra om feil, og slik retter vi dem:": "How to report errors, and how we correct them:",
        "Sorter:": "Sort:",
        "Ansvar for innholdet": "Responsibility for the content",
        "Skolekartet er bare til informasjon. Innholdet skal gjøre det lettere å finne og sammenligne skoler, men er ikke et offisielt vedtak eller et råd om skolevalg.": "Skolekartet is for information only. The content is meant to make it easier to find and compare schools, but it is not an official decision or advice on choosing a school.",
        "Opplysningene kommer fra offentlige kilder og skolenes og kommunenes egne nettsider. Alle kilder og lisenser står under": "The information comes from public sources and the schools’ and municipalities’ own websites. All sources and licences are listed under",
        "Vi gjør vårt beste for at opplysningene er riktige og oppdaterte, men tar forbehold om feil og mangler.": "We do our best to keep the information correct and up to date, but we cannot rule out errors and omissions.",
        "Hvis noe her avviker fra kilden, er det kilden som gjelder.": "If anything here differs from the source, the source applies.",
        "Hvilken skole et barn skal gå på, og hvilket tilbud skolen har, avgjør kommunen og skolen. Ta kontakt med dem før du tar viktige valg.": "Which school a child attends, and what the school offers, is decided by the municipality and the school. Contact them before you make important choices.",
        "Vi har ikke ansvar for innholdet på nettsider vi lenker til.": "We are not responsible for the content of websites we link to.",
        "Hvem som står bak Skolekartet: uavhengig, uten reklame og uten sponsorer, og bare til informasjon.": "Who is behind Skolekartet: independent, with no advertising or sponsors, and for information only.",
        "Snittet er gjennomsnittet av skolens skalapoeng i engelsk, lesing og regning på nasjonale prøver {year}. Fag uten publisert resultat telles ikke med. Skalaen er satt slik at landsgjennomsnittet var 50 i 2022.": "The average of the school’s scale points in English, reading and numeracy on the {year} national tests. Subjects without a published result are not counted. The scale is set so that the national average was 50 in 2022.",
        "Andelen elever som svarer at de er blitt mobbet to eller tre ganger i måneden eller oftere, av andre elever, digitalt eller av voksne på skolen. Elevundersøkelsen {year}, 7. trinn for barneskoler og 10. trinn for ungdomsskoler. Landsgjennomsnittet er {barne} på 7. trinn og {ungdom} på 10. trinn. Små grupper er skjult av Udir.": "The share of pupils who say they have been bullied two or three times a month or more, by other pupils, online or by adults at school. Pupil Survey {year}, year 7 for primary schools and year 10 for lower secondary schools. The national average is {barne} in year 7 and {ungdom} in year 10. Small groups are hidden by Udir.",
        "Tallene ble sist sjekket mot kildene {date}.": "The figures were last checked against the sources on {date}.",
        "Vi bruker tilbakemeldingene bare til å rette feil, forbedre Skolekartet og svare deg hvis du har oppgitt e-post. Grunnlaget er vår berettigede interesse i å drive en tjeneste som fungerer (personvernforordningen artikkel 6 nr. 1 bokstav f). Vi publiserer ikke tilbakemeldinger og deler dem ikke med andre. Vi beholder dem så lenge de er nyttige for å forbedre tjenesten, og sletter dem når de ikke lenger trengs. Du kan når som helst be oss slette en tilbakemelding du har sendt.": "We only use feedback to fix errors, improve Skolekartet and reply to you if you have given an email address. The legal basis is our legitimate interest in running a service that works (GDPR Article 6(1)(f)). We do not publish feedback or share it with others. We keep it as long as it is useful for improving the service, and delete it when it is no longer needed. You can ask us at any time to delete feedback you have sent.",
        "Grønn": "Green",
        "Blå": "Blue",
        "Skolekartet er en informasjonstjeneste. Vi samler ikke inn opplysninger om deg, med to unntak: besøksstatistikk fra Google Analytics på forsiden og tilbakemeldinger du selv velger å sende. Vi har ingen innlogging. Google Analytics setter informasjonskapsler (cookies).": "Skolekartet is an information service. We do not collect information about you, with two exceptions: visitor statistics from Google Analytics on the home page and feedback you choose to send. We have no login. Google Analytics sets cookies.",
        "Adressen du søker på, lagres ikke hos oss og legges aldri i lenker du kan dele.": "The address you search for is not stored by us and is never put in links you can share.",
        "Det er frivillig å sende tilbakemelding. Svar på «Fant du det du lette etter?» og meldinger fra tilbakemeldingsskjemaet sendes via Formspree (Formspree Inc., USA), som behandler dem på våre vegne. Med svaret følger adressen til siden og sidetittelen. E-postadressen din følger bare med hvis du selv skriver den inn. Formspree registrerer også IP-adressen din. Formspree lagrer data hos Amazon Web Services i USA og oppgir at overføringen bygger på EUs standardkontraktsklausuler.": "Sending feedback is voluntary. Answers to “Did you find what you were looking for?” and messages from the feedback form are sent through Formspree (Formspree Inc., USA), which processes them on our behalf. The answer includes the page address and page title. Your email address is only included if you enter it yourself. Formspree also records your IP address. Formspree stores data with Amazon Web Services in the USA and states that the transfer is based on the EU standard contractual clauses.",
        "Ikke skriv navn, telefonnummer eller andre personopplysninger i tekstfeltet.": "Do not write names, phone numbers or other personal information in the text field.",
        "Snitt 5. trinn": "Average year 5",
        "Snitt ungdomstrinnet": "Average lower secondary",
        "Om Skolekartet": "About Skolekartet",
        "Skolekartet samler resultater fra nasjonale prøver og annen offentlig informasjon om grunnskoler på ett kart, slik at det blir lettere å finne og sammenligne skoler.": "Skolekartet brings together results from the national tests and other public information about primary and lower secondary schools on one map, making it easier to find and compare schools.",
        "Dette er vi ikke": "What we are not",
        "Ikke en offentlig etat.": "Not a public authority.",
        "Vi er ikke Utdanningsdirektoratet, statsforvalteren, en kommune eller en annen offentlig myndighet.": "We are not the Norwegian Directorate for Education and Training, the county governor, a municipality or any other public authority.",
        "Ikke sponset.": "Not sponsored.",
        "Ingen skole, kommune, forlag, friskole eller programvareleverandør betaler for å bli omtalt eller vist.": "No school, municipality, publisher, independent school or software supplier pays to be mentioned or shown.",
        "Ingen reklame.": "No advertising.",
        "Du ser ingen bannere, popup-vinduer, cookie-vegger eller tilknyttede lenker (affiliate). Forsiden bruker Google Analytics til besøksstatistikk, og det setter informasjonskapsler. Les mer under": "You will see no banners, pop-ups, cookie walls or affiliate links. The home page uses Google Analytics for visitor statistics, which sets cookies. Read more under",
        "Finansiering": "Funding",
        "Skolekartet er finansiert med egne midler. Hvis tjenesten en dag trenger annen finansiering, skal det skje åpent og uten at det går ut over den redaksjonelle uavhengigheten.": "Skolekartet is self-funded. If the service one day needs other funding, this will be done openly and without affecting its editorial independence.",
        "Hvem har ansvaret?": "Who is responsible?",
        "tilbakemeldingsskjemaet": "the feedback form",
        "Dette samler vi ikke inn": "What we do not collect",
        "Vi har ingen innlogging eller brukerkontoer.": "We have no login or user accounts.",
        "Vi lagrer ikke hvilke skoler du ser på eller hva du søker etter.": "We do not store which schools you look at or what you search for.",
        "Adressen du skriver, sendes direkte fra nettleseren din til Kartverkets adresse-API for å finne posisjonen. Kartverket ser da teksten og IP-adressen din. For gangtid sendes bare koordinatene for adressen og skolen til Enturs reiseplanlegger, ikke selve adressen. Adressen huskes i nettleserfanen så lenge den er åpen, slik at skolesiden kan vise gangtid og kartet kan vises likt når du går tilbake. Den forsvinner når fanen lukkes.": "The address you type is sent directly from your browser to the Norwegian Mapping Authority’s address API to find the position. The Mapping Authority then sees the text and your IP address. For the walking time, only the coordinates of the address and the school are sent to Entur’s journey planner, not the address itself. The address is remembered in the browser tab while it is open, so the school page can show the walking time and the map looks the same when you go back. It disappears when the tab is closed.",
        "Besøksstatistikk (Google Analytics)": "Visitor statistics (Google Analytics)",
        "Forsiden (kartet med søket) bruker Google Analytics (Google Ireland Limited) med målings-ID G-HHMNN59GDS for å telle besøk. Google Analytics setter informasjonskapsler i nettleseren din og sender opplysninger om besøket til Google: adressen til siden, nettleser, enhet, omtrentlig sted og IP-adressen din. Google kan overføre opplysningene til USA. Vi bruker tallene bare til å se hvor mange som bruker Skolekartet og hvordan. Du kan blokkere informasjonskapslene i nettleseren din, eller slette dem ved å slette nettstedsdata.": "The home page (the map with the search) uses Google Analytics (Google Ireland Limited) with measurement ID G-HHMNN59GDS to count visits. Google Analytics sets cookies in your browser and sends information about the visit to Google: the page address, browser, device, approximate location and your IP address. Google may transfer the information to the USA. We only use the figures to see how many people use Skolekartet and how. You can block the cookies in your browser, or delete them by clearing site data.",
        "Lagring på enheten din": "Storage on your device",
        "Skolekartet lagrer det som trengs for funksjoner du selv bruker. I tillegg setter Google Analytics informasjonskapsler på forsiden. Du kan slette alt ved å slette nettstedsdata i nettleseren.": "Skolekartet stores what is needed for features you use yourself. In addition, Google Analytics sets cookies on the home page. You can delete everything by clearing site data in your browser.",
        "Skiller besøkende fra hverandre i besøksstatistikken (Google Analytics, bare forsiden)": "Tells visitors apart in the visitor statistics (Google Analytics, home page only)",
        "2 år": "2 years",
        "Nøkkel og type": "Key and type",
        "Formål": "Purpose",
        "Lagringstid": "Storage period",
        "Skoler du selv lagrer med bokmerket («Lagre til senere»)": "Schools you save yourself with the bookmark (“Save for later”)",
        "Til du fjerner skolene eller sletter nettstedsdata": "Until you remove the schools or clear site data",
        "Språket du har valgt": "The language you have chosen",
        "Til du velger et annet språk eller sletter nettstedsdata": "Until you choose another language or clear site data",
        "Til fanen lukkes": "Until the tab is closed",
        "Kartet og listen slik de var, når du går tilbake fra en skoleside": "The map and list as they were, when you go back from a school page",
        "At du har svart på «Fant du det du lette etter?» på en side": "That you have answered “Did you find what you were looking for?” on a page",
        "Tilbakemeldinger": "Feedback",
        "Tjenester nettleseren din kontakter": "Services your browser contacts",
        "Når du bruker Skolekartet, henter nettleseren innhold fra disse tjenestene. De ser IP-adressen din, slik det er på de fleste nettsider, men får ikke vite hva du søker på, med unntak av Kartverket ved adressesøk.": "When you use Skolekartet, your browser fetches content from these services. They see your IP address, as on most websites, but do not learn what you search for, except Kartverket when you search for an address.",
        "GitHub Pages (GitHub Inc., USA): selve nettstedet": "GitHub Pages (GitHub Inc., USA): the website itself",
        "Google Analytics (Google Ireland Limited): besøksstatistikk på forsiden": "Google Analytics (Google Ireland Limited): visitor statistics on the home page",
        "OpenFreeMap: bakgrunnskartet": "OpenFreeMap: the background map",
        "jsDelivr og cdnjs: Designsystemet og kartbibliotekene": "jsDelivr and cdnjs: Designsystemet and the map libraries",
        "Entur: gangrute, bare koordinater": "Entur: walking route, coordinates only",
        "Utdanningsdirektoratet: opplysninger fra skoleregisteret når du åpner en skoleside": "Norwegian Directorate for Education and Training: information from the school register when you open a school page",
        "Wikimedia Commons: bilder av skolene": "Wikimedia Commons: photos of the schools",
        "Opplysninger om skoler": "Information about schools",
        "Vi viser offentlige opplysninger om skolene. Fra Enhetsregisteret viser vi bare felles e-postadresser og fasttelefon, ikke adresser eller mobilnumre som ser ut til å tilhøre en person. Ved bilder står fotografens navn, slik lisensen krever. Resultatene fra nasjonale prøver og Elevundersøkelsen er tall for hele grupper. Udir skjuler tall for små grupper, og vi viser aldri svar fra enkeltelever.": "We show public information about the schools. From the Central Coordinating Register we only show shared email addresses and landlines, not addresses or mobile numbers that seem to belong to a person. Photos show the photographer’s name, as the licence requires. The results from the national tests and the Pupil Survey are figures for whole groups. Udir hides figures for small groups, and we never show answers from individual pupils.",
        "Dine rettigheter": "Your rights",
        "Du kan be om innsyn i, retting av eller sletting av opplysninger vi har om deg, for eksempel en tilbakemelding du har sendt. Du kan også klage til": "You can ask for access to, correction of or deletion of information we have about you, for example feedback you have sent. You can also complain to",
        "Skolekartet bruker åpne data og offentlige opplysninger fra skolenes og kommunenes egne nettsider. Tabellen viser hvor hver opplysning kommer fra, og hvilken lisens eller hvilke vilkår som gjelder.": "Skolekartet uses open data and public information from the schools’ and municipalities’ own websites. The table shows where each piece of information comes from, and which licence or terms apply.",
        "Hvordan vi behandler opplysninger, og hva som lagres på enheten din, står på siden": "How we handle information, and what is stored on your device, is described on the page",
        "Data": "Data",
        "Personvern – Skolekartet": "Privacy – Skolekartet",
        "Skolekrets, pilot for Fredrikstad": "School district, pilot for Fredrikstad",
        "Inntakssoner for barne- og ungdomsskoler i Fredrikstad kommune (Geonorge)": "Intake zones for primary and lower secondary schools in Fredrikstad municipality (Geonorge)",
        "Åpne data, ingen vilkår for bruk (2018)": "Open data, no conditions of use (2018)",
        "En skole med 1.–10. trinn har egne resultater for barnetrinnet (nasjonale prøver på 5. trinn, Elevundersøkelsen på 7. trinn) og ungdomstrinnet (nasjonale prøver på 8. trinn, Elevundersøkelsen på 10. trinn). På kartet vises den som én skole. Når begge trinn er valgt i filteret, sorteres den etter gjennomsnittet av de to resultatene, og begge vises på kortet.": "A school with years 1–10 has separate results for the primary level (national tests in year 5, the Pupil Survey in year 7) and the lower secondary level (national tests in year 8, the Pupil Survey in year 10). On the map it is shown as one school. When both levels are selected in the filter, it is sorted by the mean of the two results, and both are shown on the card.",
        "Tilgjengelighetserklæring": "Accessibility statement",
        "Tilgjengelighetserklæring – Skolekartet": "Accessibility statement – Skolekartet",
        "Sist oppdatert 6. november 2026.": "Last updated 6 November 2026.",
        "Skolekartet skal kunne brukes av alle, også med skjermleser, tastatur eller forstørrelse. Vi følger kravene i WCAG 2.2 på nivå AA så langt vi klarer, og bygger på Designsystemet fra Digdir.": "Skolekartet should be usable by everyone, including with a screen reader, keyboard or magnification. We follow WCAG 2.2 at level AA as far as we can, and build on Designsystemet from Digdir.",
        "Slik har vi sjekket": "How we have checked",
        "Navigering med tastatur": "Navigation with the keyboard",
        "Skjermbredder fra mobil til PC": "Screen widths from mobile to PC",
        "Alternativ tekst til bilder og tabeller til diagrammene": "Alternative text for images and tables for the charts",
        "Løsningen er ikke kontrollert av en uavhengig revisor.": "The service has not been checked by an independent auditor.",
        "Dette fungerer ikke godt nok ennå": "What does not work well enough yet",
        "Kartet er vanskelig å bruke med skjermleser. På forsiden har listen ved siden av kartet de samme skolene. På kartsiden finnes skolekretser, bydeler og andre kartlag bare i kartet.": "The map is hard to use with a screen reader. On the front page, the list next to the map has the same schools. On the map page, school districts, city districts and other map layers are only on the map.",
        "Fargene på resultatene (rød, oransje og grønn) kan være vanskelige å skille for personer med fargesvakhet. Tallene står alltid også i tekst.": "The colours of the results (red, orange and green) can be hard to tell apart for people with colour vision deficiency. The numbers are always shown as text too.",
        "Den engelske og den ukrainske versjonen er ikke kontrollert av en person ennå.": "The English and the Ukrainian version have not yet been checked by a person.",
        "Vi har ikke ansvar for skolenes og kommunenes egne nettsider som vi lenker til.": "We are not responsible for the schools’ and municipalities’ own websites that we link to.",
        "Gi oss beskjed": "Let us know",
        "Opplever du problemer, eller trenger du innholdet i en annen form?": "Do you have problems, or do you need the content in another form?",
        "Send oss en tilbakemelding": "Send us feedback",
        "Les mer om kravene til universell utforming hos": "Read more about the requirements for universal design at",
        "Tilsynet for universell utforming av ikt (Uutilsynet)": "the Authority for Universal Design of ICT (Uutilsynet)",
        "Gi tilbakemelding": "Give feedback",
        'Skolen har 1.–10. trinn og egne resultater for barnetrinnet og ungdomstrinnet.': 'The school has years 1–10 and separate results for the primary and the lower secondary level.',
        'Resultater for': 'Results for',
        'Barnetrinnet (5. trinn)': 'Primary level (year 5)',
        'Barne- og ungdomsskole (1.–10. trinn)': 'Primary and lower secondary school (years 1–10)',
        '5. trinn': 'Year 5',
        'Ungdomstrinnet': 'Lower secondary',
        'Meny': 'Menu',
        'Finn skole': 'Find a school',
        'For foreldre': 'For parents',
        'Skolekartet': 'Skolekartet',
        'SFO og AKS': 'After-school care (SFO and AKS)',
        'Mat og aktiviteter': 'Food and activities',
        'Aktiviteter': 'Activities',
        'Nettbrett og nettfilter': 'Tablets and web filter',
        'Nyankomne elever i Oslo': 'Newly arrived pupils in Oslo',
        'Om AKS i Oslo: søknad, plass og pris': 'About AKS in Oslo: application, place and price',
        'Om språkopplæring, tolk og informasjon på ditt språk': 'About language support, interpreters and information in your language',
        'Om skolehage, fritidsaktiviteter og nettfilter i Osloskolen': 'About school gardens, leisure activities and the web filter in Oslo schools',
        'Om skolemat i Oslo, allergier og spesialkost': 'About school meals in Oslo, allergies and special diets',
        'Kilde: Utdanningsdirektoratet, Oslo kommune, Ny i Norge (IMDi) og tolkeloven, hentet 2. november 2026.': 'Source: Norwegian Directorate for Education and Training, City of Oslo, Ny i Norge (IMDi) and the Interpreter Act, retrieved 2 November 2026.',
        'På siden til hver skole i Oslo ser du om skolen har mottaksgruppe eller alfabetiseringsgruppe.': 'On the page for each school in Oslo you can see whether the school has a reception group or a literacy group.',
        'Kilde: Oslo kommune og opplæringsloven, hentet 2. november 2026.': 'Source: City of Oslo and the Education Act, retrieved 2 November 2026.',
        'Mat på AKS: Et mellommåltid etter skolelunsjen. Matpengene er med i prisen.': 'Food at AKS: a snack meal after school lunch. Food money is included in the price.',
        'Aktiviteter, kurs og meny på AKS ved hver skole i Oslo finner du på skolens side i Skolekartet.': 'Activities, courses and the menu at AKS for each school in Oslo are on the school’s page in Skolekartet.',
        'Kilde: Oslo kommune og Aktiv i Oslo, hentet 2. november 2026.': 'Source: City of Oslo and Aktiv i Oslo, retrieved 2 November 2026.',
        'Ny i Norge – Skolekartet': 'New in Norway – Skolekartet',
        'SFO og AKS – Skolekartet': 'After-school care – Skolekartet',
        'Mat og aktiviteter – Skolekartet': 'Food and activities – Skolekartet',
        'Velg språk': 'Choose language',
        'Kilde: {np} og {eu}, Utdanningsdirektoratet (NLOD).': 'Source: {np} and {eu}, Norwegian Directorate for Education and Training (NLOD).',
        'Videre': 'Next school',
        'Barnetrinnet (1.–7. trinn) på samme skole: {school}.': 'Primary level (years 1–7) at the same school: {school}.',
        'Lagrede skoler': 'Saved schools',
        'E-post og telefon': 'Email and phone',
        'Enhetsregisteret, Brønnøysundregistrene (NLOD)': 'The Central Coordinating Register for Legal Entities, Brønnøysund Register Centre (NLOD)',
        'Bare felles postkasser (som postmottak@) og fasttelefon. Adresser som ser ut som en persons navn og mobilnumre vises ikke': 'Only shared mailboxes (such as postmottak@) and landlines. Addresses that look like a person’s name and mobile numbers are not shown',
        'Skolekrets på kartet (Halden, Stavanger, Fredrikstad)': 'School district on the map (Halden, Stavanger, Fredrikstad)',
        'Kommunenes egne åpne data, se Om skolekrets': 'The municipalities’ own open data, see About school districts',
        'Pilot, kan avvike fra kommunens gjeldende grenser': 'Pilot; may differ from the municipality’s current boundaries',
        'Skoler du lagrer med bokmerket («Lagre til senere») huskes bare i denne nettleseren (localStorage), som en liste over skolene. Den sendes ikke noe sted, og du kan fjerne en skole ved å trykke på bokmerket igjen. Valg av språk og tema huskes på samme måte.': 'Schools you save with the bookmark (“Save for later”) are remembered only in this browser (localStorage), as a list of schools. It is not sent anywhere, and you can remove a school by tapping the bookmark again. Your choice of language and theme is remembered the same way.',
        'Lagret. Klikk for å fjerne': 'Saved. Click to remove',
        'Lagrede skoler ({count})': 'Saved schools ({count})',
        'Adresser': 'Addresses',
        'Kommuner og postnummer': 'Municipalities and postcodes',
        'Søker …': 'Searching …',
        'Adresse: viser skolekretsen og skolene i nærheten': 'Address: shows the catchment area and the schools nearby',
        'Bruk posisjonen i stedet for en adresse': 'Use your location instead of an address',
        "Skole: viser skolen på kartet": "School: shows the school on the map",
        "Søk på en adresse for å se skolene i nærheten, eller gå rett til en skole, en kommune eller et postnummer. Du kan også bruke posisjonen din.": "Search for an address to see the schools nearby, or go straight to a school, a municipality or a postcode. You can also use your location.",
        'Godt over snittet': 'Well above average',
        'Over snittet': 'Above average',
        'Under snittet': 'Below average',
        'Som snittet': 'Same as average',
        "Velg det som er viktig. Ingenting er valgt fra start – listen viser alle skoler til du velger noe.": "Choose what matters to you. Nothing is chosen from the start – the list shows all schools until you choose something.",
        'Litt under snittet': 'Slightly below average',
        'Godt under snittet': 'Well below average',
        'Slik leser du fargene': 'How to read the colours',
        "Skolekrets": "School catchment area",
        "Skolekretser på kartet": "School catchment areas on the map",
        "Linjene viser skolekretsen": "The lines show the school catchment area",
        "Barn som bor innenfor linjen, sokner til skolen i den kretsen.": "Children who live inside the line belong to the school in that area.",
        "Barneskolekrets (1.–7. trinn)": "Primary school area (years 1–7)",
        "Ungdomsskolekrets (8.–10. trinn)": "Lower secondary school area (years 8–10)",
        "Grensene kan endre seg – sjekk med kommunen.": "The boundaries can change – check with the municipality.",
        "Sammenlign skolene ut fra det som er viktig for dere. Listen ligger bare i denne nettleseren.": "Compare the schools by what matters to you. The list is only kept in this browser.",
        "Skriv ut eller lagre som PDF": "Print or save as PDF",
        "Hva skiller dem?": "What sets them apart?",
        "Korte svar for prøver, trivsel og mobbing. Detaljene står i tabellen under.": "Short answers for tests, well-being and bullying. The details are in the table below.",
        "Vis som:": "Show as:",
        "Tabell": "Table",
        "Kort og kart": "Cards and map",
        "Dra i håndtaket foran skolen for å endre rekkefølgen, eller bruk piltastene på det.": "Drag the handle in front of a school to change the order, or use the arrow keys on it.",
        "Pil opp og ned: over og under snittet for hele landet. For mobbing er lavere bedre.": "Arrow up and down: above and below the national average. For bullying, lower is better.",
        "Rekkefølge": "Order",
        "Skole": "School",
        "Prøver": "Tests",
        "Avstand": "Distance",
        "Ikke oppgitt": "Not given",
        "Flytt {name}, plass {place} av {total}": "Move {name}, place {place} of {total}",
        "Ingen tydelig forskjell": "No clear difference",
        "{low}–{high} poeng.": "{low}–{high} points.",
        "{name} litt høyere": "{name} slightly higher",
        "{name} høyest": "{name} highest",
        "{value} mot {others}.": "{value} against {others}.",
        "Små forskjeller kan være tilfeldige.": "Small differences may be random.",
        "{low}–{high} av 5.": "{low}–{high} out of 5.",
        "Landet: {value}.": "National: {value}.",
        "Best trivsel på {name}": "Best well-being at {name}",
        "{name} skiller seg ut": "{name} stands out",
        "{value} – over dobbelt så høyt som landet ({national}).": "{value} – more than twice the national figure ({national}).",
        "{value} – høyere enn landet ({national}).": "{value} – higher than the national figure ({national}).",
        "{name} har minst ({value}).": "{name} has the least ({value}).",
        "{low}–{high}.": "{low}–{high}.",
        "Minst mobbing på {name}": "Least bullying at {name}",
        "{name} er nærmest": "{name} is closest",
        "{name} er flyttet til plass {place} av {total}": "{name} moved to place {place} of {total}",
        "Sortert etter {column}": "Sorted by {column}",
        "Sammenlign": "Compare",
        "Kilde: Nasjonalt skoleregister, Elevundersøkelsen og nasjonale prøver (Udir), {year}.": "Source: National School Register, Pupil Survey and national tests (Udir), {year}.",
        "Kort": "Cards",
        "Liste": "List",
        "Fjern": "Remove",
        "Fjern {name} fra listen": "Remove {name} from the list",
        "Best på prøver": "Best in tests",
        "Best trivsel": "Best well-being",
        "Over dobbelt så høyt": "More than twice as high",
        "Høyere enn snittet": "Higher than average",
        "Lavere enn snittet": "Lower than average",
        "Verdt å sjekke: Mobbing": "Worth checking: Bullying",
        "Se hele skolesiden": "See the whole school page",
        "Legg til en skole": "Add a school",
        "Lagre skoler med bokmerket i listen eller på kartet": "Save schools with the bookmark in the list or on the map",
        "{name} er fjernet fra listen": "{name} was removed from the list",
        "Bokmål": "Bokmål",
        "Nynorsk": "Nynorsk",
        "Tilbake til skolene": "Back to the schools",
        "Opptil 4": "Up to 4",
        "Del listen": "Share the list",
        "Sammenlign skolene ut fra det som er viktig for dere, og del listen med familien. Lenken inneholder bare skolene – ingen personopplysninger.": "Compare the schools by what matters to you, and share the list with your family. The link only contains the schools – no personal data.",
        "Dette er en liste noen har delt med deg. Den er ikke lagret i nettleseren din ennå.": "Someone shared this list with you. It is not saved in your browser yet.",
        "Lagre listen": "Save the list",
        "Listen er lagret": "The list is saved",
        "Delt liste ({count})": "Shared list ({count})",
        "Kopier lenken til listen:": "Copy the link to the list:",
        "Send til e-post": "Send by e-mail",
        "Lagrede skoler på Skolekartet": "Saved schools on Skolekartet",
        "Veiviser for foreldre": "Guide for parents",
        "Skolekrets og skoleplass, SFO og AKS, mat og aktiviteter, og hjelp til familier som er nye i Norge.": "Catchment area and school place, after-school care (SFO and AKS), food and activities, and help for families who are new to Norway.",
        "Hva en skolekrets er, og hvor du finner skolekretsen for adressen din.": "What a catchment area is, and where to find the one for your address.",
        "Hva skolefritidsordningen er, søknad og priser.": "What after-school care is, how to apply and prices.",
        "Skolemat, aktiviteter og digitale verktøy i skolen.": "School meals, activities and digital tools in school.",
        "Språkopplæring, tolk og informasjon på ditt språk for familier som er nye i Norge.": "Language training, interpreters and information in your language for families who are new to Norway.",
        "Skolekrets og skoleplass, SFO og AKS, og hjelp til familier som er nye i Norge.": "Catchment area and school place, after-school care (SFO and AKS), and help for families who are new to Norway.",
        "OK": "OK",
        "Lagret – 1 skole i listen": "Saved – 1 school in the list",
        "Lagret – {count} skoler i listen": "Saved – {count} schools in the list",
        "Du finner dem under «Lagrede skoler» øverst på siden.": "You find them under «Saved schools» at the top of the page.",
        "Se lagrede skoler": "See saved schools",
        "Fortsett å se": "Keep looking",
        "Sorter skolene": "Sort the schools",
        "Del listen med familien": "Share the list with your family",
        "Lenken viser de samme skolene. Adressen deres er ikke med.": "The link shows the same schools. Your address is not included.",
        "Lenke til listen": "Link to the list",
        "Kopier lenke": "Copy link",
        "Lim den inn i en melding til familien.": "Paste it into a message to your family.",
        "Send på SMS": "Send by text message",
        "Send på e-post": "Send by e-mail",
        "E-posten er klar": "The e-mail is ready",
        "Vi åpnet e-postprogrammet ditt med lenken og en kort forklaring. Du velger selv hvem den går til.": "We opened your e-mail program with the link and a short explanation. You choose who it goes to.",
        "Angre": "Undo",
        "{name} er tilbake i listen": "{name} is back in the list",
        "Slik tillater du posisjon": "How to allow your location",
        "På PC (Chrome, Edge)": "On a PC (Chrome, Edge)",
        "Klikk på ikonet til venstre for nettadressen": "Click the icon to the left of the web address",
        "Velg «Posisjon» → «Tillat»": "Choose «Location» → «Allow»",
        "Last inn siden på nytt": "Reload the page",
        "På iPhone (Safari)": "On an iPhone (Safari)",
        "Innstillinger → Personvern og sikkerhet → Stedstjenester → Safari-nettsteder → «Når appen er i bruk»": "Settings → Privacy & Security → Location Services → Safari Websites → «While Using the App»",
        "Skriv adressen i stedet": "Type the address instead",
        "{count} spørsmål er kopiert": "{count} questions copied",
        "Ring {name}": "Call {name}",
        "Spør etter kontaktlærer, sosiallærer eller rektor.": "Ask for the class teacher, the social teacher or the head teacher.",
        "Tips: Ha spørsmålene klare. Trykk «Kopier spørsmålene» på skolesiden før du ringer.": "Tip: Have your questions ready. Press «Copy the questions» on the school page before you call.",
        "Ring nå": "Call now",
        "Kopier nummeret": "Copy the number",
        "Nummeret er kopiert": "The number is copied",
        "Kopier nummeret:": "Copy the number:",
        "Takk for svaret!": "Thank you for your answer!",
        "Det hjelper oss å gjøre Skolekartet bedre for alle familier.": "It helps us make Skolekartet better for all families.",
        "Hva manglet?": "What was missing?",
        "Kryss av det som passer. Alt er valgfritt.": "Tick what fits. Everything is optional.",
        "Jeg fant ikke skolen jeg lette etter": "I did not find the school I was looking for",
        "Informasjonen var vanskelig å forstå": "The information was hard to understand",
        "Det manglet informasjon om tilrettelegging": "Information about adaptation was missing",
        "Noe annet": "Something else",
        "Skriv gjerne mer her (valgfritt)": "Feel free to write more here (optional)",
        "Vi fikk ikke bruke posisjonen din": "We could not use your location",
        "Nettleseren har blokkert posisjon. Skriv adressen i stedet, eller tillat posisjon i innstillingene og prøv igjen. Vi lagrer aldri posisjonen din.": "The browser has blocked location. Type the address instead, or allow location in the settings and try again. We never store your location.",
        "Se skolene i listen og skolekretsene på kartet.": "See the schools in the list and the catchment areas on the map.",
        "Vis kart": "Show map",
        "Statistikk": "Statistics",
        "Vil du hjelpe oss med statistikk? Vi bruker Google Analytics til å se hvor mange som besøker siden. Google setter informasjonskapsler og får IP-adressen din. Du bestemmer selv.": "Would you like to help us with statistics? We use Google Analytics to see how many people visit the site. Google sets cookies and gets your IP address. You decide.",
        "Ja, godta": "Yes, accept",
        "Nei takk": "No thanks",
        "Endre valg for statistikk": "Change my choice for statistics",
        "{name} vises på kartet": "{name} is shown on the map",
        "Fritid i nærheten": "Leisure nearby",
        "{count} lekeplasser innen 400 m": "{count} playgrounds within 400 m",
        "Lekeplass i nærheten": "Playground nearby",
        "Nærmeste: {distance}": "Nearest: {distance}",
        "Nærmeste bibliotek: {name}": "Nearest library: {name}",
        "Bibliotek": "Library",
        "Park: {name}": "Park: {name}",
        "Park": "Park",
        "Fritidsklubb: {name}": "Youth club: {name}",
        "Fritidsklubb": "Youth club",
        "Skatepark: {name}": "Skate park: {name}",
        "Skatepark": "Skate park",
        "Skøytebane: {name}": "Ice rink: {name}",
        "Skøytebane": "Ice rink",
        "idrett": "sport",
        "kultur": "culture",
        "barn og unge": "children and youth",
        "Lag og foreninger registrert i postnummer {code}": "Clubs and associations registered in postcode {code}",
        "og {count} til": "and {count} more",
        "Adressen er der laget er registrert, ikke alltid der aktivitetene er. Spør laget om tilbud for barn.": "The address is where the club is registered, not always where its activities are. Ask the club about activities for children.",
        "Frivillighetsregisteret og Enhetsregisteret (Brønnøysundregistrene, NLOD), hentet {date}": "Frivillighetsregisteret and Enhetsregisteret (Brønnøysund Register Centre, NLOD), fetched {date}",
        "Fritid i nærheten: lekeplass, bibliotek, park, fritidsklubb, skatepark og skøytebane": "Leisure nearby: playground, library, park, youth club, skate park and ice rink",
        "Lag og foreninger i skolens postnummer (idrett, barn og unge, kultur for barn)": "Clubs and associations in the school's postcode (sport, children and youth, culture for children)",
        "Fargene": "Colours",
        "Fargene på kartet": "Colours on the map",
        "Fargene viser resultater på nasjonale prøver": "The colours show national test results",
        "Skolens snitt siste skoleår, sammenlignet med snittet for alle skoler (49,3)": "The school's average in the last school year, compared with the average for all schools (49.3)",
        "Godt over": "Well above",
        "Over": "Above",
        "Under": "Below",
        "Godt under": "Well below",
        "49,3–55": "49.3–55",
        "45–49,3": "45–49.3",
        "under 45": "below 45",
        "Grå: ingen resultater publisert": "Grey: no results published",
        'Les mer om fargene': 'Read more about the colours',
        'Vis i kart': 'Show on map',
        'Fargen på kartet og på kanten av skolekortet viser skolens snitt på nasjonale prøver, sammenlignet med landssnittet.': 'The colour on the map and on the edge of the school card shows the school’s average on the national tests, compared with the national average.',
        'Alle {count} grunnskolene i Norge på kart. Søk først for å se skolene nær dere.': 'All {count} primary and lower secondary schools in Norway on a map. Search first to see the schools near you.',
        "Åpne stort kart med kartlag, skolekretser og måling →": "Open the large map with layers, school districts and measuring →",
        "Kom i gang": "Get started",
        'Visning': 'Display',
        'Tekststørrelse': 'Text size',
        'Kontrast': 'Contrast',
        'Fargetema': 'Colour theme',
        'Normal': 'Normal',
        'Stor': 'Large',
        'Ekstra stor': 'Extra large',
        'Standard': 'Standard',
        'Høy kontrast': 'High contrast',
        'Mindre bevegelse og animasjon': 'Less movement and animation',
        'Innstillingene huskes på denne enheten. Du kan også bruke innstillingene i nettleseren eller telefonen – vi følger dem automatisk.': 'The settings are remembered on this device. You can also use the settings in the browser or on the phone – we follow them automatically.',
        'Du kan også skrive til oss – se «Kontakt oss».': 'You can also write to us – see «Contact us».',
        'Kontakt oss': 'Contact us',
        'Skolekrets og skoleplass': 'Catchment area and school place',
        'Slik leser du tallene': 'How to read the numbers',
        'Finn skoler i hele Norge og se resultater, trivsel og mobbing – i liste og på kart.': 'Find schools all over Norway and see results, well-being and bullying – in a list and on a map.',
        'Elevundersøkelsen og skoleregisteret ble sist sjekket {date}.': 'The Pupil Survey and the school register were last checked {date}.',
        'Språk': 'Language',
        'Vis alle skoler': 'Show all schools',
        'Lagret i denne nettleseren. Bare du ser dem.': 'Saved in this browser. Only you can see them.',
        'Du har ikke lagret noen skoler ennå. Trykk på bokmerket ved en skole for å lagre den til senere.': 'You have not saved any schools yet. Tap the bookmark next to a school to save it for later.',
        'Åpne i Google Maps': 'Open in Google Maps',
        'Send e-post til skolen': 'Email the school',
        'Ring skolen': 'Call the school',
        "Den stiplede linjen viser skolekretsen ({name}). Dette er en pilot og kan avvike fra kommunens gjeldende grenser.": "The dashed line shows the school district ({name}). This is a pilot and may differ from the municipality’s current boundaries.",
        'mandag': 'Monday',
        'tirsdag': 'Tuesday',
        'onsdag': 'Wednesday',
        'torsdag': 'Thursday',
        'fredag': 'Friday',
        'Fra skolens nettside ({count} lenker)': 'From the school’s website ({count} links)',
        'Slå opp skolekretsen hos Oslo kommune:': 'Look up the school catchment area with the City of Oslo:',
        'Trolig skolekrets for adressen': 'Likely school district for the address',
        'Skolekrets for adressen': 'School district for the address',
        'Om skolekretsen': 'About the school district',
        'Kommunen bestemmer skolekretsen, men har ikke publisert kretsgrensene som åpne data. Vi viser derfor de nærmeste offentlige skolene, som oftest er skolene i kretsen. Sjekk alltid med kommunen.': 'The municipality decides the school district, but has not published the district boundaries as open data. We therefore show the nearest public schools, which are usually the schools in the district. Always check with the municipality.',
        'Fant du det du lette etter?': 'Did you find what you were looking for?',
        'Skjul spørsmålet': 'Hide the question',
        'Vis spørsmålet': 'Show the question',
        'Ja': 'Yes',
        'Nei': 'No',
        'Neste': 'Next',
        'Svaret ditt er sendt.': 'Your answer has been sent.',
        'Hva lette du etter? (Svaret hjelper oss med å forbedre nettstedet!)': 'What were you looking for? (Your answer helps us improve the website!)',
        'Er det noe vi kan gjøre bedre? (valgfritt)': 'Is there anything we can do better? (optional)',
        'Ikke skriv navn, telefonnummer eller andre personopplysninger.': 'Do not write names, phone numbers or other personal data.',
        'Hopp over': 'Skip',
        'Send': 'Send',
        'Noe gikk galt. Prøv igjen senere.': 'Something went wrong. Please try again later.',
        'Takk for tilbakemeldingen!': 'Thank you for your feedback!',
        'Svar på spørsmålet «Fant du det du lette etter?» nederst på sidene sendes via Formspree, som har servere i USA. Med svaret følger adressen til siden og sidetittelen, men ikke IP-adressen din i teksten i e-posten. Svarene lagres hos Formspree og i Skolekartets e-post. Ikke skriv navn eller andre personopplysninger i tekstfeltet.':
            'Answers to the question “Did you find what you were looking for?” at the bottom of the pages are sent via Formspree, which has servers in the USA. The answer comes with the page address and page title, but not your IP address in the email text. The answers are stored at Formspree and in Skolekartet’s email. Do not write names or other personal data in the text field.',
        'Adresse for å se gangtid til skolen': 'Address to see the walking time to the school',
        'Skriv inn en adresse': 'Enter an address',
        'Entur fant ingen gangrute akkurat nå, så gangtiden er et anslag ut fra luftlinjen.': 'Entur found no walking route just now, so the walking time is an estimate from the straight-line distance.',
        'Andel elever som er blitt mobbet to eller tre ganger i måneden eller oftere.': 'Share of pupils who have been bullied two or three times a month or more.',
        'Hele landet: {value}': 'Whole country: {value}',
        '{count} svar': '{count} answers',
        'Resultat per fag, {year}': 'Result per subject, {year}',
        'Skolen': 'The school',
        'Hele landet': 'Whole country',
        'Fag': 'Subject',
        'Prøveresultater sier noe om svarene på én prøve, ikke om hele skolen.': 'Test results say something about the answers on one test, not about the whole school.',
        'Elevundersøkelsen, {trinn}. trinn': 'Pupil Survey, year {trinn}',
        'Skala fra 1 til 5, der høyere er bedre. Mobbing er andel elever i prosent, der lavere er bedre.': 'Scale from 1 to 5, where higher is better. Bullying is the share of pupils in percent, where lower is better.',
        'Indikator': 'Indicator',
        'Utvikling': 'Trend',
        'Støtte fra lærerne': 'Support from teachers',
        'Mestring': 'Mastery',
        'Motivasjon': 'Motivation',
        'Vurdering for læring': 'Assessment for learning',
        'Læringskultur': 'Learning culture',
        'Elevdemokrati og medvirkning': 'Pupil democracy and participation',
        '* betyr at Udir har skjult tallet, ofte fordi for få elever svarte. – betyr at skolen ikke har tall det året.': '* means Udir has hidden the figure, often because too few pupils answered. – means the school has no figure that year.',
        'Andre skoler i nærheten': 'Other schools nearby',
        '{km} km i luftlinje': '{km} km in a straight line',
        'Ingen andre skoler av samme type innen 3 km.': 'No other schools of the same type within 3 km.',
        'De nærmeste skolene med samme trinn, innen 3 km. Det er kommunen som bestemmer hvilken skole eleven hører til.': 'The nearest schools with the same years, within 3 km. The municipality decides which school a pupil belongs to.',
        'Kilde: skolenes posisjon fra Geonorge og Utdanningsdirektoratet. Avstanden er målt i luftlinje.': 'Source: school positions from Geonorge and the Norwegian Directorate for Education and Training. The distance is measured in a straight line.',
        'AKS': 'After-school care',
        'Aktiviteter og anlegg': 'Activities and facilities',
        'Mat': 'Food',
        'Henter…': 'Loading…',
        'Les mer': 'Read more',
        'Svømmebasseng ved skolen': 'Swimming pool at the school',
        'Nærmeste svømmehall: {name}': 'Nearest indoor pool: {name}',
        'Nærmeste svømmebasseng: {name}': 'Nearest swimming pool: {name}',
        '{distance} i luftlinje fra skolen': '{distance} in a straight line from the school',
        'Fotballbane ved skolen': 'Football pitch at the school',
        'Gymsal eller idrettshall ved skolen': 'Gym or sports hall at the school',
        'OpenStreetMap (ODbL), kartdata fra {date}': 'OpenStreetMap (ODbL), map data from {date}',
        'Leksehjelp på AKS': 'Homework help at after-school care',
        'Kurs og aktiviteter på AKS': 'Courses and activities at after-school care',
        'Ferietilbud på AKS': 'Holiday programme at after-school care',
        'SFO ved skolen': 'After-school care (SFO) at the school',
        'Leksehjelp': 'Homework help',
        'Kurs og aktiviteter på SFO': 'Courses and activities at after-school care',
        'Ferietilbud på SFO': 'Holiday programme at after-school care',
        'Mat på SFO': 'Food at after-school care',
        'Frokost på skolen': 'Breakfast at school',
        'Frukt og grønt': 'Fruit and vegetables',
        'Kantine': 'Canteen',
        'Skolemat': 'School meals',
        'SFO-sidene på skolens nettside, lest {date}': 'the after-school care pages on the school’s website, read {date}',
        'Læringsbrett – les mer på skolens nettside': 'Learning tablets – read more on the school’s website',
        'lenker fra skolens nettside, hentet {date}': 'links from the school’s website, retrieved {date}',
        'Alle kommunale skoler i Oslo kan søke om en parsell i Geitmyra skolehage.': 'All municipal schools in Oslo can apply for a plot in the Geitmyra school garden.',
        'Om skolehagene': 'About the school gardens',
        'På nettbrett og PC fra Osloskolen har elever på 1.–4. trinn bare tilgang til læremidler og godkjente apper. For 5.–7. trinn sperrer et nettfilter skadelig innhold, reklame, sosiale medier og YouTube.':
            'On tablets and PCs from Oslo schools, pupils in years 1–4 can only use learning resources and approved apps. For years 5–7 a web filter blocks harmful content, ads, social media and YouTube.',
        'Osloskolens nettfilter': 'The Oslo schools’ web filter',
        'Fritidsaktiviteter for barn i Oslo': 'Leisure activities for children in Oslo',
        'Oslo kommune og Aktiv i Oslo, hentet {date}': 'City of Oslo and Aktiv i Oslo, retrieved {date}',
        'Vi har ikke funnet idrettsanlegg ved skolen i OpenStreetMap eller sider om aktiviteter på skolens nettside.':
            'We found no sports facilities at the school in OpenStreetMap and no pages about activities on the school’s website.',
        'Nasjonalt skoleregister (skolens nettside)': 'National School Register (the school’s website)',
        'Mat på AKS': 'Food at after-school care',
        'Et mellommåltid etter skolelunsjen. Matpengene er med i prisen.': 'A snack meal after school lunch. Food money is included in the price.',
        'Se menyen': 'See the menu',
        'Skolemelk': 'School milk',
        'Oslo kommune har ingen felles ordning med gratis skolemat på barnetrinnet. Noen skoler serverer likevel mat enkelte dager, så sjekk skolens nettside.':
            'The City of Oslo has no common free school meal scheme for primary school. Some schools still serve food on some days, so check the school’s website.',
        'Gratis skolemåltid i ungdomsskolene i Oslo ble avviklet i 2024. Skolene fikk i stedet mer penger som de kan prioritere selv.':
            'Free school meals in Oslo’s lower secondary schools ended in 2024. Instead, the schools got more money that they can prioritise themselves.',
        'Les saken fra Oslo kommune': 'Read the article from the City of Oslo',
        'Oslo kommune, hentet {date}': 'City of Oslo, retrieved {date}',
        'Spørsmål om allergier, vegetarmat eller halal? Se menyen eller spør AKS på skolen.': 'Questions about allergies, vegetarian food or halal? See the menu or ask the after-school care at the school.',
        'Spørsmål om allergier, vegetarmat eller halal? Spør skolen.': 'Questions about allergies, vegetarian food or halal? Ask the school.',
        'Vi har ikke opplysninger om mat ved denne skolen.': 'We have no information about food at this school.',
        'Henter opplysninger fra Nasjonalt skoleregister…': 'Fetching details from the National School Register…',
        'Resultater, trivsel og mobbing': 'Results, well-being and bullying',
        'Velg et kort for å se utviklingen over tid.': 'Choose a card to see the trend over time.',
        'Velg hva du vil se over tid': 'Choose what to see over time',
        'Nasjonale prøver': 'National tests',
        'Nasjonale prøver over tid': 'National tests over time',
        'År': 'Year',
        'Engelsk': 'English',
        'Lesing': 'Reading',
        'Regning': 'Numeracy',
        'Hele landet': 'Whole country',
        'Skalapoeng, {type}. Landsgjennomsnittet var 50 i 2022. * betyr at resultatet ikke er publisert. Resultater for 2026–27 kommer når Udir publiserer dem.':
            'Scale points, {type}. The national average was 50 in 2022. * means the result is not published. Results for 2026–27 will come when Udir publishes them.',
        'Henter tall…': 'Fetching figures…',
        'Aktivitetsskolen (AKS)': 'After-school care (AKS)',
        'Skolefritidsordning (SFO)': 'After-school care (SFO)',
        'Kart som viser hvor {name} ligger': 'Map showing where {name} is',
        'Posisjon: {source}.': 'Position: {source}.',
        'Mer fra skoleregisteret': 'More from the school register',
        'Kilder: nasjonale prøver, Elevundersøkelsen og Nasjonalt skoleregister fra Utdanningsdirektoratet (NLOD). Foto fra Wikimedia Commons med fotografens lisens. Lenker til nettside og sosiale medier er hentet fra skolens egen nettside.':
            'Sources: national tests, the Pupil Survey and the National School Register from the Norwegian Directorate for Education and Training (NLOD). Photos from Wikimedia Commons under the photographer’s licence. Links to websites and social media are taken from the school’s own website.',
        'Om datakildene': 'About the data sources',
        'Hjertesone: bilfri sone ved skolen': 'Heart zone: car-free zone at the school',
        'Hjertesone betyr en bilfri sone rundt skolen. Foreldre blir bedt om ikke å kjøre barna helt fram, slik at skoleveien blir tryggere.':
            'A heart zone is a car-free zone around the school. Parents are asked not to drive their children all the way to the door, so the way to school is safer.',
        'Les mer under Trygg skolevei': 'Read more under Safe way to school',
        'Udir har ikke publisert {label} for skolen noen år, ofte fordi for få elever svarte.':
            'Udir has not published {label} for the school in any year, often because too few pupils answered.',
        'trivsel': 'well-being',
        'mobbing': 'bullying',
        'Som landet': 'Same as national',
        'Over landet': 'Above national',
        'Under landet': 'Below national',
        'Skolen': 'School',
        'Sammenlignet': 'Compared',
        'Trivsel over tid': 'Well-being over time',
        'Mobbing over tid': 'Bullying over time',
        'Gjennomsnittlig svar på «Trives du på skolen?» på en skala fra 1 til 5, {trinn}. trinn. År som mangler, er ikke publisert av Udir.':
            'Average answer to “Do you enjoy school?” on a scale from 1 to 5, year {trinn}. Missing years are not published by Udir.',
        'Andel elever på {trinn}. trinn som er blitt mobbet to eller tre ganger i måneden eller oftere. År som mangler, er ikke publisert av Udir, ofte fordi for få svarte. Landsgjennomsnittet steg mye fra 2022–23 til 2023–24, og fra 2023–24 publiserer Udir tall for langt flere skoler. Sammenlign derfor helst år fra 2023–24 og senere.':
            'Share of pupils in year {trinn} who have been bullied two or three times a month or more. Missing years are not published by Udir, often because too few answered. The national average rose sharply from 2022–23 to 2023–24, and from 2023–24 Udir publishes figures for many more schools. It is best to compare years from 2023–24 onwards.',
        'Ingen åpent lisensiert foto av skolen ennå': 'No openly licensed photo of the school yet',
        'Ingen bilde av skolen ennå': 'No photo of the school yet',
        '1.–7. trinn': 'Years 1–7',
        '8.–10. trinn': 'Years 8–10',
        '1.–10. trinn': 'Years 1–10',
        'Grunnskole {from}.–{to}. trinn': 'Primary and lower secondary, years {from}–{to}',
        'Videregående {from}.–{to}. trinn': 'Upper secondary, years {from}–{to}',
        'KOSTRA-gruppe {number}': 'KOSTRA group {number} (Statistics Norway’s group of similar municipalities)',
        'Underenhet til næringsdrivende og offentlig sektor': 'Sub-unit of a business or public body',
        'Aksjeselskap': 'Limited company',
        'Stiftelse': 'Foundation',
        'Forening/lag/innretning': 'Association',
        'Eierstruktur': 'Owner',
        'Administrativ struktur': 'Administrative structure',
        'Tilsynsstruktur': 'Supervised by',
        'Tilknytningsstruktur': 'Part of',
        'Bokmål': 'Bokmål (written Norwegian)',
        'Nynorsk': 'Nynorsk (written Norwegian)',
        'Jobber du på skolen?': 'Do you work at the school?',
        'Skolekartet viser det offentlige kilder publiserer. Rett opplysningene i kilden, så kommer endringen hit ved neste oppdatering.': 'Skolekartet shows what public sources publish. Correct the information at the source, and the change comes here with the next update.',
        'Adresse, telefon, e-post, nettside og elevtall: Nasjonalt skoleregister. Skoleeieren (kommunen) melder endringer.': 'Address, phone, email, website and number of pupils: the National School Register. The school owner (the municipality) reports changes.',
        'Nasjonale prøver, Elevundersøkelsen og lærertetthet: Utdanningsdirektoratet. Tall Udir ikke publiserer, for eksempel når for få elever svarte, vises ikke.': 'National tests, the Pupil Survey and teacher density: the Norwegian Directorate for Education and Training. Figures Udir does not publish, for example when too few pupils answered, are not shown.',
        'Lenker til mat, SFO, Facebook og Instagram: skolens egen nettside. Legg dem ut der.': 'Links to food, after-school care (SFO), Facebook and Instagram: the school’s own website. Put them there.',
        'Bilder: Wikimedia Commons. Et bilde med fri lisens av skolen der kan vises her.': 'Photos: Wikimedia Commons. A freely licensed photo of the school there can be shown here.',
        'Meld fra om feil på denne siden': 'Report an error on this page',
        'Ordinær grunnskoleundervisning': 'Ordinary primary and lower secondary education',
        'bilde': 'image',
        'karusell': 'carousel',
        '{current} av {total}': '{current} of {total}',
        'Bilder av {name}': 'Photos of {name}',
        'Forrige bilde': 'Previous image',
        'Neste bilde': 'Next image',
        'Ikke registrert i skoleregisteret': 'Not registered in the school register',
        'Nasjonalt skoleregister': 'National School Register',
        '{name}: fant ingen offisiell side': '{name}: no official page found',
        'Fant ingen offisiell {name}-side for skolen': 'No official {name} page found for the school',
        'Kilde: Oslo kommune, Skolekrets ungdomsskole, hentet {date}.': 'Source: Oslo municipality, lower secondary school districts, retrieved {date}.',
        'Etter 7. trinn fortsetter elevene på samme skole: {school}.': 'After year 7, pupils continue at the same school: {school}.',
        'Etter 7. trinn går elevene videre til {first} eller {second}. Det avhenger av hvor eleven bor.': 'After year 7, pupils go on to {first} or {second}. It depends on where the pupil lives.',
        'Etter 7. trinn går elevene videre til {school}.': 'After year 7, pupils go on to {school}.',
        'Se grensekartet': 'See the boundary map (in Norwegian)',
        'Elevene kommer fra': 'Where the pupils come from',
        'Elever fra disse barneskolene går videre hit:': 'Pupils from these primary schools go on to this school:',
        'ca. {minutes} min å gå': 'about {minutes} min walk',
        'Gangtid': 'Walking time',
        'Gangtid fra adressen': 'Walking time from the address',
        'Skriv inn en adresse for å se omtrent hvor lang tid det tar å gå til skolen.': 'Enter an address to see roughly how long it takes to walk to the school.',
        'Adressen sendes til Kartverkets adresse-API for å finne posisjonen. Den lagres bare i denne fanen og legges ikke i lenken.':
            'The address is sent to the Norwegian Mapping Authority’s address API to find its position. It is kept only in this browser tab and is not added to the link.',
        'Adresse:': 'Address:',
        'Bytt adresse': 'Change address',
        'Fjern adressen': 'Remove the address',
        'omtrent': 'about',
        'min å gå': 'min walk',
        'For langt å gå': 'Too far to walk',
        'Luftlinje omtrent {air} km, omtrent {road} km langs vei.': 'About {air} km in a straight line, about {road} km along roads.',
        'Skoleveien er anslått til over 4 km. Elever i grunnskolen har rett til gratis skyss når de bor mer enn 4 km fra skolen, og elever på 1. trinn når de bor mer enn 2 km unna.':
            'The way to school is estimated at more than 4 km. Pupils in compulsory school have the right to free school transport when they live more than 4 km from school, and pupils in year 1 when they live more than 2 km away.',
        'Skoleveien er anslått til over 2 km. Elever på 1. trinn har rett til gratis skyss når de bor mer enn 2 km fra skolen.':
            'The way to school is estimated at more than 2 km. Pupils in year 1 have the right to free school transport when they live more than 2 km from school.',
        'Kommunen måler den faktiske skoleveien, og retten gjelder også når veien er særlig farlig eller vanskelig.':
            'The municipality measures the actual way to school, and the right also applies when the way is particularly dangerous or difficult.',
        'Opplæringslova § 4-1': 'Education Act section 4-1 (in Norwegian)',
        'Slik regner vi': 'How we calculate',
        'Vi måler luftlinjen mellom adressen og skolen og ganger med 1,3 for å anslå avstanden langs vei. Gangtiden bygger på 4,5 km/t. Dette er ikke en beregnet rute og sier ikke noe om trafikksikkerhet, kryssinger eller terreng.':
            'We measure the straight line between the address and the school and multiply it by 1.3 to estimate the distance along roads. The walking time assumes 4.5 km/h. This is not a calculated route and says nothing about road safety, crossings or terrain.',
        'Se gangrute på OpenStreetMap': 'See a walking route on OpenStreetMap',
        'fra {address}': 'from {address}',
        '{km} km i luftlinje': '{km} km in a straight line',
        'Se gangrute': 'See walking route',
        'Omtrent {road} km langs gangveien ({air} km i luftlinje).': 'About {road} km along the walking route ({air} km in a straight line).',
        'Beregner gangrute…': 'Calculating walking route…',
        'Kunne ikke hente gangruten akkurat nå. Tallet er et anslag ut fra luftlinjen.': 'Could not get the walking route right now. The figure is an estimate based on the straight line.',
        'Vi finner korteste gangvei langs veier og stier med Enturs reiseplanlegger, som bruker kartdata fra OpenStreetMap. Gangtiden bygger på 4,5 km/t, et tempo som passer for barn. Ruten sier ikke noe om trafikksikkerhet eller kryssinger, og kommunen måler selv skoleveien når den vurderer skyss.':
            'We find the shortest walking route along roads and paths with Entur’s journey planner, which uses map data from OpenStreetMap. The walking time assumes 4.5 km/h, a pace that suits children. The route says nothing about road safety or crossings, and the municipality measures the way to school itself when it decides on school transport.',
        '{km} km langs gangveien': '{km} km along the walking route',
        'Lukk': 'Close',
        'Nettsiden svarer ikke': 'The website does not respond',
        'svarer ikke': 'does not respond',

        // AKS and SFO
        'Alle kommuner skal ha et tilbud om skolefritidsordning (SFO) før og etter skoletid for elever på 1.–4. trinn. Innhold, åpningstider og priser finner du hos skolen eller kommunen.':
            'All municipalities must offer after-school care (SFO) before and after school for pupils in years 1–4. Ask the school or the municipality about activities, opening hours and prices.',
        'Gå til skolens nettside': 'Go to the school’s website',
        'Fra skolens nettside': 'From the school’s website',
        'Alt om AKS på skolens nettside': 'All about AKS on the school’s website',
        'Aktiviteter, kurs og åpningstid for AKS på skolen finner du på': 'Activities, courses and opening hours for AKS at the school are on',
        'skolens nettside': 'the school’s website',
        'Aktivitetsskolen er Oslo kommunes skolefritidsordning (SFO). Den er et tilbud før og etter skoletid og i noen av skolens ferier for elever på 1.–4. trinn.':
            'The Activity School (AKS) is Oslo municipality’s after-school care. It is offered before and after school and in some school holidays for pupils in years 1–4.',
        'Alle elever på 1.–3. trinn har tilbud om gratis deltidsplass skoleåret 2026/2027.': 'All pupils in years 1–3 are offered a free part-time place in the 2026/2027 school year.',
        'Elever på 4. trinn i bydelene Alna, Bjerke, Gamle Oslo, Grorud, Stovner og Søndre Nordstrand har også gratis deltidsplass.':
            'Pupils in year 4 in the districts of Alna, Bjerke, Gamle Oslo, Grorud, Stovner and Søndre Nordstrand also get a free part-time place.',
        'Vanlig åpningstid er 07.30–16.30, men den kan variere fra skole til skole. AKS er stengt hele juli.':
            'Usual opening hours are 07:30–16:30, but they can vary from school to school. AKS is closed all of July.',
        'Søknad og betaling': 'Applying and paying',
        'Søk om plass på Aktivitetsskolen': 'Apply for a place at the Activity School',
        'Heltidsplass eller deltidsplass': 'Full-time or part-time place',
        'Pris og betaling': 'Prices and payment',
        'Les om hva barna gjør på AKS': 'Read about what children do at AKS',
        'Kilde: Oslo kommune (oslo.kommune.no), hentet 2. november 2026': 'Source: Oslo municipality (oslo.kommune.no), retrieved 2 November 2026',
        ', og lenker fra skolens nettside': ', and links from the school’s website',

        // New in Norway
        'Barn som ikke kan nok norsk ennå, har rett til særskilt språkopplæring. Skolen kartlegger norsken til eleven og vurderer hva eleven trenger. Tilbudet er frivillig.':
            'Children who do not yet know enough Norwegian have the right to special language education. The school assesses the pupil’s Norwegian and decides what the pupil needs. The offer is voluntary.',
        'Denne skolen har:': 'This school has:',
        'Mottaksgruppe': 'Reception group',
        'Alfabetiseringsgruppe': 'Literacy group',
        'barnetrinnet': 'primary level',
        'ungdomstrinnet': 'lower secondary level',
        '{group} for {level}': '{group} for {level}',
        ' ({count} plasser totalt)': ' ({count} places in total)',
        'Antall plasser er totalt, ikke ledige plasser.': 'The number of places is the total, not free places.',
        'Skolen står ikke på Oslo kommunes liste over skoler med mottaksgruppe eller alfabetiseringsgruppe. Eleven kan likevel få særskilt språkopplæring på skolen.':
            'The school is not on Oslo municipality’s list of schools with a reception group or literacy group. The pupil can still get special language education at the school.',
        'Tilbudet kan være:': 'The offer can include:',
        'Forsterket opplæring i norsk': 'Extra teaching in Norwegian',
        'Tospråklig fagopplæring – fag på et språk eleven kan og på norsk': 'Bilingual subject teaching – subjects in a language the pupil knows and in Norwegian',
        'Morsmålsopplæring – kan være på en annen skole': 'Mother tongue teaching – may be at another school',
        'Nyankomne elever': 'Newly arrived pupils',
        '1.–2. trinn begynner i vanlig klasse på nærskolen. Fra 3. trinn kan eleven også få plass i en mottaksgruppe eller alfabetiseringsgruppe, og fra 5. trinn på Språksenteret.':
            'Pupils in years 1–2 start in an ordinary class at their local school. From year 3, a pupil can also get a place in a reception group or literacy group, and from year 5 at the Language Centre (Språksenteret).',
        'Tilbud til minoritetsspråklige elever (Oslo kommune)': 'Offers for minority language pupils (Oslo municipality, in Norwegian)',
        'Ny i norsk skole (Språksenteret)': 'New to Norwegian school (Language Centre, in Norwegian)',
        "Spør skolen eller kommunen om hvilke tilbud de har. På siden til hver skole ser du hvor stor andel av elevene som får forsterket opplæring i norsk.": "Ask the school or the municipality what they offer. Each school’s page shows the share of pupils who get extra teaching in Norwegian.",
        'Tolk': 'Interpreter',
        'Skolen skal bruke tolk når det trengs for at dere skal forstå hverandre, for eksempel i foreldresamtaler. Barn under 18 år skal ikke brukes som tolk.':
            'The school must use an interpreter when it is needed for you to understand each other, for example in parent meetings. Children under 18 must not be used as interpreters.',
        'Om tolkeloven': 'About the Interpreting Act (in Norwegian)',
        'Bruk av tolk i barnehagen og skolen (Udir)': 'Use of interpreters in kindergarten and school (Udir, in Norwegian)',
        'Informasjon på ditt språk': 'Information in your language',
        '«Skole i Norge» fra Ny i Norge (IMDi) og informasjon fra Udir:': '“School in Norway” from New in Norway (IMDi) and information from Udir:',
        'Kilde: {sources}, hentet {date}.': 'Source: {sources}, retrieved {date}.',
        'Oslo kommune, Utdanningsdirektoratet, Ny i Norge (IMDi) og tolkeloven': 'Oslo municipality, the Norwegian Directorate for Education and Training, New in Norway (IMDi) and the Interpreting Act',
        'Utdanningsdirektoratet, Ny i Norge (IMDi) og tolkeloven': 'the Norwegian Directorate for Education and Training, New in Norway (IMDi) and the Interpreting Act',

        // Safe way to school
        'Trygg skolevei': 'Safe way to school',
        '{name} er en hjertesoneskole. Rundt skolen er det en sone der foreldre blir bedt om ikke å kjøre barna helt fram, slik at det blir tryggere for dem som går og sykler.':
            '{name} is a heart zone school. Around the school there is a zone where parents are asked not to drive their children all the way to the door, so it is safer for those who walk and cycle.',
        '{name} står ikke på Oslo kommunes liste over hjertesoneskoler. Spør gjerne skolen eller FAU om hvordan de jobber med trygg skolevei.':
            '{name} is not on Oslo municipality’s list of heart zone schools. You can ask the school or the parents’ council (FAU) how they work for a safe way to school.',
        'Hjertesone er et samarbeid mellom skolen, FAU, Bymiljøetaten og Trygg Trafikk.':
            'Heart zones are a cooperation between the school, the parents’ council (FAU), the city’s Agency for Urban Environment and the Norwegian Council for Road Safety.',
        'Les om hjertesoner': 'Read about heart zones (in Norwegian)',
        'Kilde: Oslo kommune, liste over hjertesoneskoler, hentet {date}.': 'Source: Oslo municipality, list of heart zone schools, retrieved {date}.',

        // School register
        'Fant ikke skolen i Nasjonalt skoleregister.': 'The school was not found in the National School Register.',
        'Kunne ikke hente opplysninger fra Nasjonalt skoleregister akkurat nå.': 'Could not fetch details from the National School Register right now.',
        'Trinn': 'Years',
        'Elever': 'Pupils',
        'Ansatte': 'Staff',
        'Målform': 'Written Norwegian',
        '{from}.–{to}. trinn': 'Years {from}–{to}',
        'Spesialskole': 'Special school',
        'Godkjent etter {law}, status: {status}': 'Approved under {law}, status: {status}',
        'Kilde: Nasjonalt skoleregister (Udir).': 'Source: National School Register (Udir).',
        'Nøkkeltall fra Nasjonalt skoleregister (Udir).': 'Key figures from the National School Register (Udir).',
        'Skolen har elever på {from}. til {to}. trinn.': 'The school has pupils in years {from} to {to}.',
        'Videregående trinn.': 'Upper secondary years.',
        'Elever registrert ved skolen.': 'Pupils registered at the school.',
        'Ansatte registrert ved skolen.': 'Staff registered at the school.',
        'Skolens hovedmålform.': 'The school’s main written form of Norwegian.',
        'Kontakt og beliggenhet': 'Contact and location',
        'Postadresse': 'Postal address',
        'Fylke': 'County',
        'Nettside': 'Website',
        'Registeropplysninger': 'Register details',
        'Navn i registeret': 'Name in the register',
        'Organisasjonsnummer': 'Organisation number',
        'Organisasjonsform': 'Type of organisation',
        'Næringskode': 'Industry code',
        'Status': 'Status',
        'Aktiv': 'Active',
        'Ikke aktiv': 'Not active',
        'Oppstart': 'Started',
        'Sist endret i registeret': 'Last changed in the register',
        'Tilknytning': 'Connections',
        '(underenhet)': '(sub-unit)',
        'Se skolen i Nasjonalt skoleregister': 'See the school in the National School Register',
        // ── Info pages: datakilder ───────────────────────────────────────
        'Datakilder – Skolekartet': 'Data sources – Skolekartet',
        'Kilde': 'Source',
        'Lisens': 'Licence',
        'Resultater fra nasjonale prøver': 'Results from the national tests',
        'Udirs statistikkbank': 'Udir’s statistics bank',
        'Trivsel (Elevundersøkelsen)': 'Well-being (Pupil Survey)',
        'Udirs statistikkbank, API': 'Udir’s statistics bank, API',
        'Mobbing (Elevundersøkelsen)': 'Bullying (Pupil Survey)',
        'Udirs statistikkbank, tabell «EUG – Mobbing»': 'Udir’s statistics bank, table “EUG – Mobbing”',
        'Eierform, adresse, elevtall, tilknytning': 'Ownership, address, number of pupils, connections',
        'Skolens posisjon': 'School position',
        'Geonorge, Grunnskoler (data fra Udir)': 'Geonorge, Primary schools (data from Udir)',
        '. For noen få skoler: Nasjonalt skoleregister, Kartverkets adresse-API eller OpenStreetMap.':
            '. For a few schools: the National School Register, the Norwegian Mapping Authority’s address API or OpenStreetMap.',
        'Adressesøk': 'Address search',
        'Gangrute og gangtid': 'Walking route and time',
        'Entur, reiseplanlegger (API)': 'Entur, journey planner (API)',
        ', kartdata fra OpenStreetMap': ', map data from OpenStreetMap',
        'Åpent API. Kartdata:': 'Open API. Map data:',
        'Kartverkets adresse-API': 'Norwegian Mapping Authority’s address API',
        ', © Kartverket': ', © Norwegian Mapping Authority',
        'Bilder av skolene': 'Photos of the schools',
        'Skolens eget bilde og bilder fra skolens kategori på': 'The school’s own photo and photos from the school’s category on',
        ', funnet via Wikidata': ', found through Wikidata',
        'Bildets egen frie lisens (CC BY, CC BY-SA, CC0 m.fl.), vist ved hvert bilde. Wikidata: CC0':
            'Each photo’s own free licence (CC BY, CC BY-SA, CC0 and others), shown with each photo. Wikidata: CC0',
        'Bakgrunnskart': 'Background map',
        'Kartdata fra OpenStreetMap:': 'Map data from OpenStreetMap:',
        'Nettside, Facebook og Instagram': 'Website, Facebook and Instagram',
        'Nettside fra Nasjonalt skoleregister. Facebook og Instagram er lenker som skolen selv viser på forsiden av nettsiden sin. Lenker til kommunens sider er filtrert bort.':
            'Website from the National School Register. Facebook and Instagram are links the school itself shows on the front page of its website. Links to the municipality’s pages are filtered out.',
        'Bare lenker lagres, ikke innhold': 'Only links are stored, not content',
        'Aktivitetsskolen (AKS) i Oslo': 'After-school care (AKS) in Oslo',
        'Oslo kommune': 'Oslo municipality',
        'og AKS-menyen på skolens nettside': 'and the AKS menu on the school’s website',
        'Fakta og lenker, ikke tekst fra sidene': 'Facts and links, not text from the pages',
        'Svømmebasseng, fotballbane og idrettshall ved skolen': 'Swimming pool, football pitch and sports hall at the school',
        'OpenStreetMap, uttrekk for Norge fra Geofabrik': 'OpenStreetMap, extract for Norway from Geofabrik',
        '. Anleggsregisteret brukes ikke: den åpne nedlastingen oppdateres ikke lenger.': '. We do not use Anleggsregisteret: its open download is no longer updated.',
        'ODbL 1.0 (© OpenStreetMap-bidragsytere). Bare det som er kartlagt i OSM, innen 150 m fra skolen (basseng innen 2 km)':
            'ODbL 1.0 (© OpenStreetMap contributors). Only what is mapped in OSM, within 150 m of the school (pools within 2 km)',
        'Leksehjelp, kurs, ferietilbud og meny på AKS i Oslo': 'Homework help, courses, holiday programme and menu at after-school care in Oslo',
        'Lenker i AKS-menyen på skolens nettside': 'Links in the AKS menu on the school’s website',
        'Bare lenketittel og adresse, ikke tekst fra sidene': 'Only link title and address, not text from the pages',
        'Læringsbrett': 'Learning tablets',
        'Lenker på forsiden av skolens nettside som nevner læringsbrett, iPad eller Chromebook': 'Links on the school’s front page that mention learning tablets, iPad or Chromebook',
        'Mat på AKS og skolemat i Oslo': 'Food at after-school care and school meals in Oslo',
        'Oslo kommune:': 'City of Oslo:',
        'Hva er Aktivitetsskolen': 'What is after-school care (AKS)',
        'Pris og betaling': 'Price and payment',
        'evaluering av gratis skolemat': 'evaluation of free school meals',
        'Fakta med egne ord og lenker, ikke tekst fra sidene': 'Facts in our own words and links, not text from the pages',
        'Skolehage, nettfilter og fritidsaktiviteter i Oslo': 'School garden, web filter and leisure activities in Oslo',
        'Oslo kommune, skolehager': 'City of Oslo, school gardens',
        'Fakta med egne ord og lenker': 'Facts in our own words and links',
        'Alle indikatorer i Elevundersøkelsen, tre siste år, med kommune og hele landet': 'All Pupil Survey indicators, three latest years, with municipality and whole country',
        "Udirs statistikkbank, tabell 148 (EUG – Indikator)": "Udir’s statistics bank, table 148 (EUG – Indicator)",
        'tabell 150 (EUG - Mobbing)': 'table 150 (EUG - Bullying)',
        'NLOD. Tall som Udir har skjult, vises som *': 'NLOD. Figures hidden by Udir are shown as *',
        'Kommunesnitt på nasjonale prøver': 'Municipality averages on the national tests',
        'Samme Udir-filer som skoleresultatene, raden «Alle skoler» i kommunen': 'The same Udir files as the school results, the row “Alle skoler” in the municipality',
        'Regnet ut fra skolenes posisjon (se «Skolens posisjon»), avstand i luftlinje': 'Calculated from the schools’ positions (see “School position”), straight-line distance',
        'Samme lisens som posisjonen': 'Same licence as the position',
        'Hjertesoneskoler i Oslo': 'Heart zone schools in Oslo',
        'Oslo kommune, Hjertesone – tryggere skolevei': 'Oslo municipality, Heart zone – safer way to school (in Norwegian)',
        'Bare skolenavn fra listen på siden': 'Only school names from the list on the page',
        'Mottaks- og alfabetiseringsgrupper i Oslo': 'Reception and literacy groups in Oslo',
        'Oslo kommune, Tilbud til minoritetsspråklige elever': 'Oslo municipality, Offers for minority language pupils (in Norwegian)',
        'Bare skolenavn og antall plasser fra listene på siden': 'Only school names and number of places from the lists on the page',
        'Ungdomsskole etter barneskolen i Oslo': 'Lower secondary school after primary school in Oslo',
        'Oslo kommune, Skolekrets ungdomsskole': 'Oslo municipality, lower secondary school districts (in Norwegian)',
        'Bare skolenavn og lenker til grensekart fra listen på siden': 'Only school names and links to boundary maps from the list on the page',
        'Informasjon til nyankomne': 'Information for newcomers',
        'Ny i Norge (IMDi), Skole i Norge': 'New in Norway (IMDi), School in Norway',
        'og Utdanningsdirektoratet': 'and the Norwegian Directorate for Education and Training',
        'Bare lenker': 'Links only',
        'Skolekrets, pilot for Halden': 'School district, pilot for Halden',
        'Barneskolekretser i Halden kommune (Geonorge)': 'Primary school districts in Halden (Geonorge)',
        'Åpne data': 'Open data',
        'Skolekrets, pilot for Stavanger': 'School district, pilot for Stavanger',
        'Skolekretser Stavanger': 'School districts Stavanger',
        'Profil (Montessori, Steiner …)': 'Profile (Montessori, Steiner …)',
        'Utledet fra skolens navn': 'Derived from the school’s name',
        'Om tallene': 'About the figures',
        'Snitt er gjennomsnittet av skolens skalapoeng i engelsk, lesing og regning på nasjonale prøver. Trivsel er elevenes gjennomsnittlige svar på «Trives du på skolen?» i Elevundersøkelsen, på en skala fra 1 til 5, for 7. trinn på barneskoler og 10. trinn på ungdomsskoler. Mobbing er andelen elever som svarer at de er blitt mobbet to eller tre ganger i måneden eller oftere, av andre elever, digitalt eller av voksne på skolen, på de samme trinnene. Udir skjuler resultater for små grupper, og da står det en strek (–) eller en stjerne (*).':
            'The average is the mean of the school’s scale points in English, reading and numeracy on the national tests. Well-being is pupils’ average answer to “Do you enjoy school?” in the Pupil Survey, on a scale from 1 to 5, for year 7 at primary schools and year 10 at lower secondary schools. Bullying is the share of pupils who say they have been bullied two or three times a month or more, by other pupils, online or by adults at school, in the same years. Udir hides results for small groups, and then a dash (–) or an asterisk (*) is shown.',
        'Profilen er utledet fra skolens navn, fordi Udir ikke publiserer godkjenningsgrunnlaget for privatskoler som åpne data. Noen skoler kan derfor mangle profil.':
            'The profile is derived from the school’s name, because Udir does not publish the grounds on which private schools are approved as open data. Some schools may therefore lack a profile.',
        'Vi viser ikke bilder eller kart fra Google Maps, fordi de ikke har åpen lisens. Skolesiden har bare en lenke som åpner skolens adresse i Google Maps.':
            'We do not show photos or maps from Google Maps, because they are not openly licensed. The school page only has a link that opens the school’s address in Google Maps.',
        'Adressen du søker på sendes til Kartverkets adresse-API for å finne posisjonen. Skolekartet lagrer den ikke på noen server, og den legges ikke i lenken du kan dele. For å vise gangtid på skolesiden huskes adressen bare i denne nettleserfanen, og den forsvinner når fanen lukkes. Gangruten hentes fra Enturs reiseplanlegger: bare koordinatene for adressen og skolen sendes dit, ikke selve adressen. Bilder hentes fra Wikimedias servere, og opplysningene på skolesiden hentes fra Udirs skoleregister når du åpner siden.':
            'The address you search for is sent to the Norwegian Mapping Authority’s address API to find its position. Skolekartet does not store it on any server, and it is not added to the link you can share. To show the walking time on the school page, the address is kept only in this browser tab and disappears when the tab is closed. The walking route comes from Entur’s journey planner: only the coordinates of the address and the school are sent there, not the address itself. Photos are loaded from Wikimedia’s servers, and the details on the school page are fetched from Udir’s school register when you open the page.',

        // ── Info pages: om fargefordelingen ──────────────────────────────
        'Om fargefordelingen – Skolekartet': 'About the colours – Skolekartet',
        "Offisiell skala": "Official scale",
        'Til nasjonale prøver er det utviklet en egen skala (skalapoeng) hvor': 'The national tests use their own scale (scale points), where',
        'gjennomsnittet i 2022 ble satt til 50': 'the average in 2022 was set to 50',
        'og': 'and',
        'standardavviket til 10': 'the standard deviation to 10',
        '. Alle prøveresultater blir omregnet til denne skalaen.': '. All test results are converted to this scale.',
        "Datagrunnlag (2 260 skoler):": "Data (2,260 schools):",
        "Gjennomsnitt: 49,26 (nær landsgjennomsnittet ✓)": "Average: 49.26 (close to the national average ✓)",
        "Median: 49,33": "Median: 49.33",
        "Standardavvik: 2,83": "Standard deviation: 2.83",
        "Spredning: 38–67 poeng": "Range: 38–67 points",
        'Fargeforklaring': 'What the colours mean',
        'Rød (< 45):': 'Red (< 45):',
        "Betydelig under landsgjennomsnittet (5,3 % av skolene)": "Well below the national average (5.3% of schools)",
        'Oransje (45 – 49,26):': 'Orange (45 – 49.26):',
        "Under landsgjennomsnittet (44,0 % av skolene)": "Below the national average (44.0% of schools)",
        'Lysegrønn (49,26 – 55):': 'Light green (49.26 – 55):',
        "Over landsgjennomsnittet (47,7 % av skolene)": "Above the national average (47.7% of schools)",
        'Mørkegrønn (≥ 55):': 'Dark green (≥ 55):',
        "Betydelig over landsgjennomsnittet (3,1 % av skolene)": "Well above the national average (3.1% of schools)",
        'Grå:': 'Grey:',
        'Ingen data tilgjengelig (alle fag mangler)': 'No data available (all subjects missing)',
        'Intervall': 'Interval',
        'Andel': 'Share',
        "Basert på 2 260 skoler med data (2026–27). Skolen er talt i intervallet der snittet ligger, for eksempel 49,5 i 49–50.": "Based on 2,260 schools with data (2026–27). A school is counted in the interval its average falls in, for example 49.5 in 49–50.",
        'Begrunnelse': 'Why these colours',
        'Fargefordelingen bruker det faktiske gjennomsnittlige resultatet blant skoler i datagrunnlaget (':
            'The colours use the actual average result among the schools in the data (',
        ') som skillelinje mellom oransje og lysegrønn, i stedet for den teoretiske midtverdien 50. Dette gir en:':
            ') as the line between orange and light green, instead of the theoretical midpoint of 50. This gives a:',
        'Realistisk fordeling': 'Realistic spread',
        "basert på faktiske resultater fra 2 260 skoler": "based on actual results from 2,260 schools",
        'Rettferdig vurdering': 'Fair assessment',
        "som gjenspeiler det faktiske landsgjennomsnittet": "that reflects the actual national average",
        'Meningsfull tolkning': 'Meaningful reading',
        '– ca. halvparten av skolene er over/under midten': '– about half of the schools are above or below the middle',
        'Dette sikrer at skoler som presterer over det faktiske gjennomsnittet får anerkjennelse, mens skoler som trenger støtte blir identifisert.':
            'This makes sure that schools performing above the actual average get recognition, while schools that need support are identified.',
        'Les mer hos UDIR (offisiell forklaring)': 'Read more at Udir (official explanation, in Norwegian)',

        // ── Info pages: om skolekrets ────────────────────────────────────
        'Om skolekrets – Skolekartet': 'About school districts – Skolekartet',
        'En': 'A',
        'skolekrets': 'school district',
        'er det geografiske området som sogner til en bestemt skole. Hvilken skole barnet ditt tilhører, avhenger av hvilken adresse dere er folkeregistrert på.':
            'is the geographical area that belongs to a particular school. Which school your child belongs to depends on the address you are registered at in the National Population Register.',
        'Skolekretsinformasjon administreres av den enkelte kommune. Du finner din skolekrets på den offisielle nettsiden til kommunen skolen ligger i.':
            'School districts are managed by each municipality. You can find your school district on the official website of the municipality the school is in.',
        'Hvorfor viser kartet nærmeste skole?': 'Why does the map show the nearest school?',
        'Når du søker på en adresse, sorterer Skolekartet skolene etter avstand i luftlinje. Nærmeste skole er ofte, men ikke alltid, skolen adressen sogner til. Grensene kan følge veier, elver eller gamle kretser, og noen kommuner har ikke faste kretsgrenser i det hele tatt.':
            'When you search for an address, Skolekartet sorts the schools by straight-line distance. The nearest school is often, but not always, the school the address belongs to. Boundaries can follow roads, rivers or old districts, and some municipalities have no fixed district boundaries at all.',
        "Det finnes ikke et åpent, nasjonalt datasett med skolekretsgrenser. Kommunene registrerer kretsene i matrikkelen hos Kartverket, men disse dataene er ikke åpent tilgjengelige. Skolekartet viser derfor skolekretsen bare i kommunene som har publisert den som åpne data, og i Oslo, der vi har fått tillatelse fra kommunen (se under).": "There is no open national dataset of school district boundaries. The municipalities register the districts in the land register at the Norwegian Mapping Authority, but this data is not openly available. Skolekartet therefore only shows the school district in the municipalities that have published it as open data, and in Oslo, where the municipality has given us permission (see below).",
        'Vi har søkt i Geonorge og den nasjonale datakatalogen (data.norge.no) i november 2026. Bergen, Trondheim, Hamar og de andre kommunene har ikke publisert skolekretsene som åpne data. For dem viser Skolekartet de nærmeste offentlige skolene og lenker til kommunens eget oppslag.':
            'We searched Geonorge and the national data catalogue (data.norge.no) in November 2026. Bergen, Trondheim, Hamar and the other municipalities have not published their school districts as open data. For them, Skolekartet shows the nearest public schools and links to the municipality’s own lookup.',
        'Lærertetthet i ordinær undervisning. Lavere tall betyr flere lærere per elev.': 'Teacher density in ordinary teaching. A lower number means more teachers per pupil.',
        'Lærertetthet, {trinn}. trinn, GSI {year}': 'Teacher density, years {trinn}, GSI {year}',
        'Ikke publisert for skolen.': 'Not published for the school.',
        'Lærertetthet': 'Teacher density',
        'Udir har ikke publisert lærertetthet for skolen.': 'Udir has not published teacher density for the school.',
        '{trinn}. trinn': 'Years {trinn}',
        'Lærertetthet og elever over tid': 'Teacher density and pupils over time',
        'Forsterket norsk': 'Extra Norwegian',
        'Lærertetthet er antall elever per lærer i ordinær undervisning, uten spesialundervisning og særskilt norskopplæring. Forsterket norsk er andelen elever ved hele skolen som får forsterket opplæring i norsk. Tallene gjelder 1. oktober hvert skoleår. * betyr at Udir ikke har publisert tallet.': 'Teacher density is the number of pupils per teacher in ordinary teaching, excluding special needs education and special Norwegian teaching. Extra Norwegian is the share of pupils at the whole school who get extra teaching in Norwegian. The numbers are for 1 October each school year. * means Udir has not published the number.',
        'Grunnskolens informasjonssystem (GSI), Utdanningsdirektoratet (NLOD)': 'Primary school information system (GSI), Norwegian Directorate for Education and Training (NLOD)',
        'Boligsøk på Finn.no for postnumrene i skolekretsen:': 'Housing search on Finn.no for the postcodes in the school district:',
        'Boligsøk på Finn.no for postnummer {n}': 'Housing search on Finn.no for postcode {n}',
        'Fra {school} går noen elever til {others}, avhengig av adressen.': 'From {school}, some pupils go to {others}, depending on the address.',
        'Se kretskartet': 'See the district map',
        'Lærertetthet (elever per lærer)': 'Teacher density (pupils per teacher)',
        'Under 14': 'Under 14',
        '14–15,9': '14–15.9',
        '16–17,9': '16–17.9',
        '18 og over': '18 and over',
        'Antall elever per lærer i ordinær undervisning, fra Grunnskolens informasjonssystem (GSI) {year}. Lavere tall betyr flere lærere per elev. 5.–7. trinn for barneskoler og 8.–10. trinn for ungdomsskoler. Landsgjennomsnittet er {barne} på 5.–7. trinn og {ungdom} på 8.–10. trinn.': 'Number of pupils per teacher in ordinary teaching, from the primary school information system (GSI) {year}. A lower number means more teachers per pupil. Years 5–7 for primary schools and years 8–10 for lower secondary schools. The national average is {barne} in years 5–7 and {ungdom} in years 8–10.',
        'Kretsgrensene er veiledende. Ungdomsskolekretsene er satt sammen av barneskolekretsene etter Oslo kommunes oversikt over hvilken ungdomsskole elevene går videre til. For noen barneskoler avhenger ungdomsskolen av adressen. Det er kommunen som fatter vedtak om skoleplass.': 'The district boundaries are a guide. The lower secondary districts are put together from the primary school districts, using the City of Oslo’s list of which lower secondary school pupils move on to. For some primary schools the lower secondary school depends on the address. The municipality decides on the school place.',
        'per lærer': 'per teacher',
        "barneskolekretser fra Plan- og bygningsetaten, brukt med tillatelse. Ungdomsskolekretsene er satt sammen av barneskolekretsene etter Oslo kommunes oversikt over hvilken ungdomsskole elevene går videre til. For noen barneskoler avhenger det av adressen.": "primary school catchment areas from the Agency for Planning and Building Services, used with permission. The lower secondary catchment areas are put together from the primary ones, using the City of Oslo’s list of which lower secondary school pupils move on to. For some primary schools it depends on the address.",
        "Lærertetthet, elevtall og forsterket opplæring i norsk, alle år fra 2014–15": "Teacher density, pupil numbers and extra Norwegian teaching, every year since 2014–15",
        "Grunnskolens informasjonssystem (GSI), Udirs statistikkportal": "Primary school information system (GSI), Udir’s statistics portal",
        "Skolekrets i Oslo": "School districts in Oslo",
        "Barneskolekretser fra Plan- og bygningsetaten, Oslo kommune": "Primary school districts from the Agency for Planning and Building Services, City of Oslo",
        ". Ungdomsskolekretsene er satt sammen etter": ". The lower secondary districts are put together using",
        "Oslo kommunes oversikt": "the City of Oslo’s list",
        "Brukt med tillatelse": "Used with permission",
        "Postnumre i skolekretsen, med lenke til boligsøk på Finn.no": "Postcodes in the school district, with links to housing search on Finn.no",
        "Postnummerområder, Kartverket": "Postcode areas, Norwegian Mapping Authority",
        "Lærertetthet, elevtall og forsterket opplæring i norsk (GSI)": "Teacher density, pupil numbers and extra Norwegian teaching (GSI)",
        "Én gang i året, i desember": "Once a year, in December",
        "Legges inn for hånd når Udir har publisert nye tall": "Added by hand when Udir has published new numbers",
        "Forsterket opplæring i norsk (andel elever)": "Extra Norwegian teaching (share of pupils)",
        "10–19,9 %": "10–19.9%",
        "20 % og over": "20% and over",
        "Andelen elever ved skolen som får forsterket opplæring i norsk, fra Grunnskolens informasjonssystem (GSI) {year}. Landsgjennomsnittet er {value}.": "The share of pupils at the school who get extra teaching in Norwegian, from the primary school information system (GSI) {year}. The national average is {value}.",
        "Gjennomgang av koden mot WCAG 2.2 i november 2026": "A review of the code against WCAG 2.2 in November 2026",
        "Kartet flyttes med musen ved å dra. Med tastaturet flytter piltastene kartet, og knappene zoomer inn og ut. Tegning og måling på kartsiden fungerer også med tastatur: Enter setter et punkt midt i kartet.": "With a mouse, the map is moved by dragging. With the keyboard, the arrow keys move the map and the buttons zoom in and out. Drawing and measuring on the map page also work with the keyboard: Enter sets a point in the middle of the map.",
        "Med tastatur: flytt kartet med piltastene og trykk Enter for å sette et punkt der krysset er.": "With the keyboard: move the map with the arrow keys and press Enter to set a point where the cross is.",
        "1 treff": "1 result",
        "{count} treff": "{count} results",
        "snitt {value}": "average {value}",
        "ingen resultater": "no results",
        "Bakgrunnskartet kunne ikke lastes. Skolene vises likevel.": "The background map could not be loaded. The schools are still shown.",
        "Du kan også bla i": "You can also browse",
        "Fant ikke siden – Skolekartet": "Page not found – Skolekartet",
        "Fant ikke siden": "Page not found",
        "Siden kan ha blitt flyttet, eller skolen kan ha byttet navn.": "The page may have moved, or the school may have changed its name.",
        "Søk etter skole på forsiden": "Search for a school on the front page",
        "Alle skoler etter kommune": "All schools by municipality",
        "Kartet": "The map",
        "Siden finnes ikke på Skolekartet.": "This page does not exist on Skolekartet.",
        "Nordre Follo:": "Nordre Follo:",
        "barne- og ungdomsskolekretser fra kommunens kart «Utdanning Nordre Follo», i tråd med forskrift om skoletilhørighet fra 1. august 2024. Elever i Skotbu skolekrets går på Kråkstad skole fra 5. trinn.": "primary and lower secondary school districts from the municipality’s map «Utdanning Nordre Follo», in line with the regulation on school affiliation from 1 August 2024. Pupils in Skotbu school district go to Kråkstad skole from year 5.",
        'Oslo:': 'Oslo:',
        'Fredrikstad:': 'Fredrikstad:',
        'inntakssoner for barne- og ungdomsskoler, oppdatert 3. juli 2018. Grensene kan derfor avvike fra dagens.':
            'intake zones for primary and lower secondary schools, updated 3 July 2018. The boundaries may therefore differ from today’s.',
        'Se hvilke kommuner vi kan vise skolekretsen for, og hvor dataene kommer fra': 'See which municipalities we can show the school district for, and where the data comes from',
        'Fredrikstad kommune, «Inntakssoner for barneskoler» og «Inntakssoner for ungdomskoler» (Geonorge, åpne data)':
            'Fredrikstad municipality, “Intake zones for primary schools” and “Intake zones for lower secondary schools” (Geonorge, open data)',
        'Inntakssonene ble sist oppdatert i 2018 og kan avvike fra dagens grenser.': 'The intake zones were last updated in 2018 and may differ from today’s boundaries.',
        'Selv innenfor skolekretsen er det kommunen som fatter vedtak om skoleplass. Sjekk alltid med kommunen.':
            'Even within the school district, the municipality decides on the school place. Always check with the municipality.',
        "Pilot: skolekrets fra kommunene": "Pilot: school districts from the municipalities",
        "Noen få kommuner publiserer skolekretsene sine som åpne data, og Oslo kommune har gitt oss tillatelse til å bruke sine. For adresser i disse kommunene viser Skolekartet skolekretsen som en pilot, med lenker til boligsøk på Finn.no for postnumrene i kretsen. Den er merket «Pilot» og kan avvike fra kommunens gjeldende grenser.": "A few municipalities publish their school districts as open data, and the City of Oslo has given us permission to use its districts. For addresses in these municipalities Skolekartet shows the school district as a pilot, with links to housing search on Finn.no for the postcodes in the district. It is marked «Pilot» and may differ from the municipality’s current boundaries.",
        'Halden:': 'Halden:',
        'barneskolekretser, oppdatert 1. august 2025. Ungdomsskolekretsene er ikke publisert som åpne data.':
            'primary school districts, updated 1 August 2025. The lower secondary districts are not published as open data.',
        'Stavanger:': 'Stavanger:',
        'barne- og ungdomsskolekretser. Datasettet er ikke datert, og datakatalogen oppgir 2018 som siste oppdatering.':
            'primary and lower secondary school districts. The dataset is not dated, and the data catalogue gives 2018 as the last update.',
        'Skolekrets – barneskole': 'School district – primary school (in Norwegian)',
        'Skolekrets – ungdomsskole': 'School district – lower secondary school (in Norwegian)',
        'Bergen kommune': 'Bergen municipality',
        'Kart over skoler og skolekretsgrenser': 'Map of schools and school district boundaries (in Norwegian)',
        'Andre kommuner': 'Other municipalities',
        'Søk etter «skolekrets» eller «nærskole» på kommunens egne nettsider. Mange kommuner har et kart der du kan slå opp adressen din.':
            'Search for “skolekrets” (school district) or “nærskole” (local school) on the municipality’s own website. Many municipalities have a map where you can look up your address.',

        // ── Info pages: tilbakemelding ───────────────────────────────────
        'Tilbakemelding – Skolekartet': 'Feedback – Skolekartet',
        'Send tilbakemelding': 'Send feedback',
        'Har du spørsmål, feil du vil melde fra om, eller forslag til forbedringer? Vi setter pris på din tilbakemelding!':
            'Do you have questions, errors to report or ideas for improvements? We appreciate your feedback!',
        'Din e-post': 'Your e-mail',
        '(valgfritt)': '(optional)',
        'din@epost.no': 'you@example.com',
        'Melding': 'Message',
        'Må fylles ut': 'Required',
        'Skriv din melding her...': 'Write your message here...',
        'Send melding': 'Send message',
        'Sender...': 'Sending...',
        'Takk! Meldingen din er sendt.': 'Thank you! Your message has been sent.',
        'Sendt!': 'Sent!',
        'Noe gikk galt. Prøv igjen litt senere.': 'Something went wrong. Please try again a little later.'
    };

    // The dictionary for the chosen language (null for Norwegian)
    function dictionary() {
        return lang === 'en' ? EN : lang === 'uk' ? (window.I18N_UK || {}) : null;
    }

    function has(key) {
        const dict = dictionary();
        return Boolean(dict) && Object.prototype.hasOwnProperty.call(dict, key);
    }

    function t(key, values) {
        const text = has(key) ? dictionary()[key] : key;
        return values ? text.replace(/\{(\w+)\}/g, (match, name) => (name in values ? values[name] : match)) : text;
    }

    // Internal links: from the site's root, so links built in code work at any depth ("skole" is the
    // same page from skoler/oslo/), and with the language, so it also works when the browser blocks storage.
    // `base`: what a relative link is read from; links already in the page use the page's own address.
    // Anchors on the page, e-mail and phone links stay as they are.
    function href(link, base = ROOT) {
        if (!link || /^(#|mailto:|tel:)/.test(link)) return link;
        try {
            const target = new URL(link, base);
            if (target.origin !== location.origin) return link;
            if (translated) target.searchParams.set('lang', lang);
            return target.pathname + target.search + target.hash;
        } catch (error) {
            return link;
        }
    }

    // ── Automatic translation of fixed texts and attributes ────────────────
    const ATTRIBUTES = ['placeholder', 'aria-label', 'data-tooltip', 'title', 'alt', 'aria-roledescription',
                        'data-sr-singular', 'data-sr-plural'];

    function translateText(node) {
        const raw = node.nodeValue;
        const key = raw.replace(/\s+/g, ' ').trim();
        if (!key || !has(key)) return;
        const value = dictionary()[key];
        const lead = raw.match(/^\s*/)[0] ? ' ' : '';
        const tail = raw.match(/\s*$/)[0] ? ' ' : '';
        const next = lead + value + tail;
        // Only write when it changes, or the observer would loop on texts that are the same in both languages
        if (next !== raw && value !== key) node.nodeValue = next;
    }

    function translateElement(element) {
        ATTRIBUTES.forEach(name => {
            const value = element.getAttribute(name);
            const key = value && value.trim();
            if (key && has(key) && dictionary()[key] !== key) element.setAttribute(name, dictionary()[key]);
        });
        if (element.tagName === 'A' && element.hasAttribute('href') && !element.hasAttribute('data-lang-keep')) {
            const original = element.getAttribute('href');
            const localized = href(original, location.href);
            if (localized !== original) element.setAttribute('href', localized);
        }
    }

    function translate(root) {
        if (!translated || !root) return;
        if (root.nodeType === Node.TEXT_NODE) {
            translateText(root);
            return;
        }
        if (root.nodeType !== Node.ELEMENT_NODE) return;
        if (['SCRIPT', 'STYLE', 'TEXTAREA'].includes(root.tagName)) return;
        translateElement(root);
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
            acceptNode: node => {
                if (node.nodeType !== Node.ELEMENT_NODE) return NodeFilter.FILTER_ACCEPT;
                // A textarea's placeholder is translated, never what the user has typed
                if (node.tagName === 'TEXTAREA') translateElement(node);
                return ['SCRIPT', 'STYLE', 'TEXTAREA', 'svg'].includes(node.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
            }
        });
        let node = walker.nextNode();
        while (node) {
            if (node.nodeType === Node.TEXT_NODE) translateText(node);
            else translateElement(node);
            node = walker.nextNode();
        }
    }

    // ── Language switch and language notice ────────────────────────────────
    function switchUrl(target) {
        const url = new URL(location.href);
        url.searchParams.set('lang', target);
        return url.pathname + url.search + url.hash;
    }

    // Language menu (Designsystemet Dropdown): the button shows the chosen language's short name,
    // the list has every language in its own words, the chosen one marked as current
    const CHEVRON_DOWN = '<svg class="ds-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M5.96967 9.46967C6.26256 9.17678 6.73744 9.17678 7.03033 9.46967L12 14.4393L16.9697 9.46967C17.2626 9.17678 17.7374 9.17678 18.0303 9.46967C18.3232 9.76256 18.3232 10.2374 18.0303 10.5303L12.5303 16.0303C12.2374 16.3232 11.7626 16.3232 11.4697 16.0303L5.96967 10.5303C5.67678 10.2374 5.67678 9.76256 5.96967 9.46967Z" fill="currentColor"/></svg>';
    const MENU_LABEL = { no: 'Velg språk', en: 'Choose language', uk: 'Виберіть мову' };

    // The languages as menu items: in the language dropdown, and on phones in «Meny» (layout.js)
    function langItemsHtml() {
        return SUPPORTED.map(code => {
            const [long, short] = NAMES[code];
            const current = code === lang ? ' aria-current="true"' : '';
            return `<li><a class="ds-button lang-menu__item" data-variant="tertiary" data-size="sm" href="${switchUrl(code)}" lang="${code}" hreflang="${code}" data-lang-keep${current}>`
                + `<span class="lang-menu__code" aria-hidden="true">${short}</span><span>${long}</span></a></li>`;
        }).join('');
    }

    // The language button opens «Velg språk» (Figma I1, dialogs.js): one row per language, each a link to the same
    // page in that language, marked like a radio button
    function switchLink() {
        return `<button type="button" class="ds-button lang-switch" data-variant="tertiary" data-size="sm" data-lang-dialog aria-haspopup="dialog"
                        aria-label="${MENU_LABEL[lang]}: ${NAMES[lang][0]}"><span class="lang-switch__long">${NAMES[lang][0]}</span><span class="lang-switch__short">${NAMES[lang][1]}</span>${CHEVRON_DOWN}</button>`;
    }

    function openLanguageDialog() {
        const rows = SUPPORTED.map(code => `<li><a class="ui-choice" href="${switchUrl(code)}" lang="${code}" hreflang="${code}" data-lang-keep${code === lang ? ' aria-current="true"' : ''}>`
            + `<span class="ui-choice__mark" aria-hidden="true"></span><span>${NAMES[code][0]}</span></a></li>`).join('');
        window.UiDialog.open({
            title: MENU_LABEL[lang],
            html: `<ul class="ui-choices">${rows}</ul>
                <p class="ui-note">${t('Den engelske og den ukrainske versjonen er ikke kontrollert av en person ennå.')}</p>`
        });
    }
    document.addEventListener('click', event => {
        if (!event.target.closest('[data-lang-dialog]') || !window.UiDialog) return;
        openLanguageDialog();
    });


    // The language notice, in the chosen language, with a link back to Norwegian
    const NOTICE = {
        en: {
            applies: 'If anything differs, the Norwegian version applies.',
            onlyNorwegian: 'The main text on this page is only available in Norwegian.'
        },
        uk: {
            applies: 'Якщо щось відрізняється, чинною є норвезька версія.',
            onlyNorwegian: 'Основний текст цієї сторінки доступний лише норвезькою.'
        }
    };

    function noticeHtml() {
        if (!translated) return '';
        const text = NOTICE[lang];
        const onlyNorwegian = TRANSLATED_PAGES.includes(PAGE) || SCHOOL_PAGE ? '' : ` ${text.onlyNorwegian}`;
        return `<div class="lang-notice" role="note"><div class="site-container">
                    <p class="ds-paragraph" data-size="sm">${text.applies}${onlyNorwegian}
                    <a class="ds-link" href="${switchUrl('no')}" lang="nb" hreflang="nb" data-lang-keep>Norsk versjon</a></p>
                </div></div>`;
    }

    if (translated) {
        // Hide the page until the first translation pass, so Norwegian does not flash (max 1.5 s)
        document.documentElement.classList.add('i18n-pending');
        setTimeout(() => document.documentElement.classList.remove('i18n-pending'), 1500);

        document.addEventListener('DOMContentLoaded', () => {
            if (has(document.title)) document.title = dictionary()[document.title];
            translate(document.body);
            document.documentElement.classList.remove('i18n-pending');
            new MutationObserver(records => records.forEach(record => {
                if (record.type === 'characterData') translateText(record.target);
                else if (record.type === 'attributes') translateElement(record.target);
                else record.addedNodes.forEach(translate);
            })).observe(document.body, {
                childList: true, subtree: true, characterData: true,
                attributes: true, attributeFilter: ATTRIBUTES
            });
        });
    }

    return { lang, isEnglish, translated, locale, page: PAGE, t, href, url, translate, switchLink, langItemsHtml, noticeHtml };
})();

const t = I18N.t;
