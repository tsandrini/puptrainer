// Czech. Typed against the English messages: a missing or extra key fails
// the type check.

import type { Messages } from './en.js';

/** Czech has three plural forms: 1, 2–4, the rest. */
const plural = (n: number, one: string, few: string, many: string) =>
	n === 1 ? one : n >= 2 && n <= 4 ? few : many;

export const cs: Messages = {
	nav: {
		takes: 'Nahrávky',
		practice: 'Cvičení',
		record: 'Nahrát',
		progress: 'Pokrok',
		import: 'Import',
		devices: 'Mikrofony',
		people: 'Lidé',
		duel: 'Souboj'
	},
	theme: { label: 'Vzhled', system: 'Podle systému', light: 'Světlý', dark: 'Tmavý' },
	groups: {
		recording: 'Nahrávka',
		pitch: 'Výška hlasu',
		resonance: 'Rezonance',
		quality: 'Kvalita hlasu',
		range: 'Rozsah'
	},
	groupIntro: {
		recording: 'O nahrávce, ne o hlasu: jestli se jejím číslům dá věřit.',
		pitch: 'První cíl: jak rychle hlasivky kmitají.',
		resonance: 'Druhý cíl: co se zvukem hlasivek udělá prostor nad nimi.',
		quality:
			'Není to cíl: je to podmínka pro oba. Změna se počítá, když hlas zůstane čistý a snadný.',
		range: 'Prostor pro první cíl: tóny, na které hlas vůbec dosáhne.'
	},
	targets: {
		pitch: 'Výška',
		resonance: 'Rezonance',
		condition: 'Co to stojí',
		intro: {
			pitch:
				'První cíl: jak rychle hlasivky kmitají. Je to nejsilnější jednotlivé vodítko toho, jak hlas působí, a také to, co se nejsnáz přežene.',
			resonance:
				'Druhý cíl: co se zvukem hlasivek udělá prostor nad nimi. Menší prostor zvedá rezonance a hlas pak zní menší a jasnější, v jakékoli výšce.',
			condition:
				'Není to cíl: je to podmínka, kterou musí splnit oba cíle. Změna se počítá, když hlas zůstane zhruba stejně hlasitý, čistý a snadný jako váš běžný hlas.'
		}
	},
	reading: {
		title: 'Proti vašemu běžnému hlasu',
		basis: {
			'same-text': (n) =>
				n === 1
					? 'Počítáno od vaší jediné běžné nahrávky stejného textu.'
					: `Počítáno od vašich prvních ${n} běžných nahrávek stejného textu.`,
			'same-kind': (n) =>
				n === 1
					? 'Počítáno od vaší jediné běžné nahrávky tohoto druhu: jiná slova, takže rezonance je hrubší než u textu.'
					: `Počítáno od vašich prvních ${n} běžných nahrávek tohoto druhu: pokaždé jiná slova, takže rezonance je hrubší než u textu.`,
			speech: (n) =>
				n === 1
					? 'Počítáno od vaší jediné běžné nahrávky řeči, což jsou jiná slova.'
					: `Počítáno od vašich prvních ${n} běžných nahrávek řeči, což jsou jiná slova.`,
			vowels: (n) =>
				n === 1
					? 'Počítáno od vaší jediné běžné nahrávky samohlásek, samohlásku po samohlásce.'
					: `Počítáno od vašich prvních ${n} běžných nahrávek samohlásek, samohlásku po samohlásce.`
		},
		everyday: (value) => `běžně ${value}`,
		scatter: (value) => `vaše běžné nahrávky kolísají o ±${value}`,
		zero: 'běžný hlas',
		clipped:
			'Tato nahrávka se přebudila, takže její čísla jsou méně jistá: tišeji, nebo dál od mikrofonu.',
		yours: 'kolísání vašich běžných nahrávek',
		noResonance:
			'Rezonance se tu neporovnává: jsou to jiná slova než ve vašich běžných nahrávkách a formanty se řídí slovy.',
		recordText:
			'Nahrajte tento text jednou běžným hlasem (Nahrát, pod „Co nahrát“) a každá jeho nahrávka se pak přečte i v rezonanci.',
		none: 'Zatím není žádná běžná nahrávka, proti které by se tato dala přečíst. Nahrajte tento druh nahrávky jednou běžným hlasem.',
		r1Unreadable: 'na této nahrávce nelze přečíst',
		notes: {
			everyday: 'Rezonance: v rozmezí kolísání vašich běžných nahrávek. Nic se tu nepohnulo.',
			darker: 'Rezonance: tmavší než váš běžný hlas.',
			brighter:
				'Rezonance: zřetelně jasnější než váš běžný hlas a ještě pod místem, kde leží ženské hlasy. S tím se dá pracovat: dalším krokem je udržet to s menším úsilím, ne tlačit dál.',
			typical:
				'Rezonance: uvnitř rozmezí, kde leží ženské hlasy. Víc není potřeba; potřeba je lehkost a stálost.',
			beyond:
				'Rezonance: za rozmezím dospělých hlasů. Tolik už obvykle zní dětsky nebo stísněně a postojem se toho bez tlaku dosáhne málokdy: uberte.',
			'r1-unreadable':
				'První rezonance (R1) se na této nahrávce nečte: hlas je na to příliš vysoký a lehký. Rozbor najde výšku hlasu tam, kde má být rezonance, takže by číslo sledovalo výšku a o hrdle by neříkalo nic. Spolehlivě ukáže R1 šepot.',
			lighter:
				'Lehčí než váš běžný hlas: základní tón víc převyšuje harmonické nad sebou. Něco z toho k vyššímu hlasu patří a je v pořádku; lehčí ale neznamená bez konce lepší, sledujte vedle toho plnost.',
			thin: 'Tenký: vyšší harmonické nesou mnohem méně zvuku než ve vašem běžném hlasu, který je teď hlavně svůj základní tón. Takový hlas zní spíš drobně a dětsky, ať je jakkoli jasný. Nechte výšku trochu klesnout a hlas zpevnit, aniž byste přidávali na hlasitosti.',
			heavier:
				'Těžší než váš běžný hlas: harmonické jsou blíž základnímu tónu, jako u pevnějšího nebo hlasitějšího hlasu.',
			quieter: 'Zřetelně tišší než váš běžný hlas: často znamení zadržování nebo svírání.',
			'less-clear':
				'Tón je méně čistý než ve vašem běžném hlasu: dostal se do něj dech nebo tlak. Uberte, dokud nebude zase čistý.'
		}
	},
	traces: {
		title: 'Nahrávka okamžik po okamžiku',
		reads:
			'Tři mřížky na časové ose obrázku nahoře, jedna pro každou jednotku. Legenda pod každou říká její hodnoty pod ukazatelem, nebo tam, kde právě stojí přehrávání. Kliknutím na okamžik si ho poslechnete; tažením se úsek přiblíží, dvojklik ho zase oddálí.',
		grids: {
			pitch: 'Výška (Hz)',
			resonance: 'Rezonance (% proti nule)',
			source: 'Zdroj (dB proti nule)',
			sourceOwn: 'Zdroj (dB proti středu této nahrávky)'
		},
		live: 'Co nakreslilo živé vodítko při nahrávání, na časové ose obrázku nahoře. Uložená nahrávka se měří pečlivěji.',
		rows: {
			pitch_hz: 'Výška',
			pitch_pct: 'Výška, proti prvnímu zvuku',
			brightness_pct: 'Jas',
			r1_pct: 'První rezonance (R1)',
			lightness_db: 'Lehkost',
			fullness_db: 'Plnost',
			clarity_db: 'Čistota',
			level_db: 'Hlasitost'
		},
		hints: {
			pitch_pct:
				'Výška ještě jednou, v procentech proti prvnímu zvuku, aby se dala číst na jedné stupnici s rezonancemi: půltón je 6 %. Kde se hýbe tahle čára a ostatní ne, změnil se jen tón.',
			pitch_hz:
				'Jak rychle kmitají hlasivky. Vybarvené pásmo je pásmo výšky, proti kterému se nahrávalo, nebo 145–185 Hz.',
			brightness_pct:
				'O kolik výš leží horní rezonance (F2 až F4) než v nule. Vybarvený úsek je místo, kde leží ženské hlasy nad průměrným mužským.',
			r1_pct:
				'O kolik výš leží nejnižší rezonance než v nule. Zašedlá je tam, kde je hlas na její přečtení příliš lehký: rozbor tam najde výšku hlasu, ne rezonanci.',
			lightness_db:
				'O kolik základní tón převyšuje další harmonickou. Výš znamená lehčí, tenčí hlas: „váha“, o které mluví učitelé, jde dolů.',
			fullness_db:
				'O kolik vyšší harmonické dohromady převyšují základní tón. Níž znamená tenčí zvuk, blíž čistému tónu; klesá tam, kde hlas zlehkne.',
			clarity_db:
				'Jak zřetelně periodický tón je. Dech a chraplavost ji snižují: pokles tady spolu s růstem lehkosti je vzduch.',
			level_db: 'Jak je to hlasité, v dB pod plným rozsahem.'
		},
		zero: {
			'first-sound': 'Jas a R1 se počítají od prvního podrženého zvuku této nahrávky.',
			'first-whisper': 'Jas a R1 se počítají od prvních tří šeptaných vteřin této nahrávky.'
		},
		shaded: 'Kde je mřížka rezonance zašedlá, je hlas na přečtení R1 příliš lehký.',
		unreadable: 'nelze přečíst',
		whisper: 'šepot',
		older:
			'Tuto nahrávku rozebrala starší verze, která uchovala jen výšku: nechte ji rozebrat znovu a přibudou ostatní řádky.',
		speech:
			'Rezonance se řídí slovy, proto řeč řádek jasu nemá: její jas je jedno číslo za celou nahrávku, níže.',
		what: 'Co řádky ukazují'
	},
	live: {
		title: 'Rezonance, živě',
		caption: 'Vodítko při mluvení. Uložená nahrávka se měří pečlivěji a obvykle vyjde výš.',
		soFar: 'tato nahrávka zatím',
		recent: (seconds) => `posledních ${seconds} s`,
		brightness: 'Jas',
		first: 'R1',
		settingZero: (heard, need) => `Nastavuje se nula z prvního zvuku: ${heard} z ${need} s.`,
		fromStart: '0 % je první zvuk této nahrávky, ne váš běžný hlas.',
		fromSet: '0 % je zvuk, na kterém byla nula nastavena.',
		setZero: 'Nastavit nulu tady',
		setZeroHint: 'Udělejte svůj obyčejný zvuk a stiskněte: všechno další se počítá od něj.',
		graph: {
			title: (seconds) => `Posledních ${seconds} sekund`,
			reads:
				'Co mikrofon slyší, tak jak to přichází: nejnovější okamžik je u pravého okraje. Vodítko; uložená nahrávka se měří pečlivěji.',
			speech:
				'Co mikrofon slyší, tak jak to přichází. V řeči jas sleduje každou samohlásku, proto je jeho řádek posledních osm sekund, pomalá čára; výška, lehkost a hlasitost jsou okamžik.',
			map: 'Výška proti jasu',
			mapReads:
				'Výška roste doprava, jas nahoru. Rovně nahoru je rezonance bez výšky; úhlopříčka je obojí najednou.',
			pitchAxis: 'výška',
			brightAxis: 'jasněji'
		},
		fromEveryday: 'Počítáno od vašich běžných nahrávek tohoto textu.',
		fromKind: 'Počítáno od vaší běžné volné řeči: jiná slova, takže se hýbe víc než u textu.',
		preparing: 'Měří se vaše běžné nahrávky pro živé srovnání…',
		none: 'Zatím není žádná běžná nahrávka tohoto textu (nebo, u volné řeči, volné řeči), takže není od čeho počítat: nahrajte ji jednou běžným hlasem.',
		waiting: 'Čeká se na zvuk…',
		tooHigh: 'Nad 300 Hz se rezonance nedá přečíst: jděte s výškou dolů.'
	},
	common: {
		save: 'Uložit',
		cancel: 'Zrušit',
		delete: 'Smazat',
		edit: 'Upravit',
		retry: 'Zkusit znovu',
		discard: 'Zahodit',
		loading: 'Načítání…',
		none: '—',
		language: 'Jazyk',
		anyLanguage: 'bez jazyka',
		install: 'Nainstalovat aplikaci',
		showValues: 'Zobrazit hodnoty',
		hideValues: 'Skrýt hodnoty'
	},
	status: {
		apiDown: 'API není dostupné. Nahrávky zůstávají v tomto zařízení, dokud se nevrátí.',
		workerDown: 'Analýza neběží: nahrávky jsou uložené, čísla doplníme později.',
		queued: (n) =>
			`${n} ${plural(n, 'nahrávka čeká', 'nahrávky čekají', 'nahrávek čeká')} na odeslání`,
		practiceQueued: 'Sezení cvičení čeká na odeslání.'
	},
	item: {
		vowels: 'Držené samohlásky',
		glide: 'Klouzání výšky',
		sustain: 'Držený zvuk',
		phrase: 'Krátká věta',
		passage: 'Čtení',
		free: 'Volná řeč',
		other: 'Jiné'
	},
	intent: {
		label: 'Hlas',
		habitual: 'Běžný hlas',
		attempt: 'Pokus',
		drill: 'Cvičný zvuk',
		habitualHint: 'Jak mluvíte, když se nesnažíte nic měnit.',
		attemptHint: 'Váš nejlepší současný pokus o hlas, který trénujete.',
		drillHint: 'Zvuk vytvořený pro cvičení, ne hlas.'
	},
	languages: { en: 'angličtina', cs: 'čeština' },
	analysis: {
		pending: 'Čeká na analýzu',
		claimed: 'Analyzuje se',
		done: 'Analyzováno',
		failed: 'Analýza selhala',
		none: 'Bez analýzy',
		again: 'Analyzovat znovu'
	},
	takes: {
		title: 'Nahrávky',
		empty: 'Zatím žádné nahrávky. Nahrajte první, nebo importujte existující soubory.',
		emptyFiltered: 'Těmto filtrům neodpovídá žádná nahrávka.',
		recorded: 'Nahráno',
		what: 'Co',
		device: 'Mikrofon',
		duration: 'Délka',
		pitch: 'Výška',
		status: 'Analýza',
		text: 'Text nebo cvičení',
		origin: 'Zdroj',
		from: { lab: 'Stránka Nahrát', practice: 'Cvičení' },
		gone: 'dřívější cvičení',
		duel: 'Souboj',
		duelScore: 'Skóre v soubojích',
		duelHint: (spread: string, wins: number, losses: number, ties: number) =>
			`±${spread} · výher ${wins}, proher ${losses}, bez rozdílu ${ties}`,
		comfort: 'Pohodlí',
		result: 'Výsledek',
		met: 'splněno',
		notYet: 'zatím ne',
		listen: 'Poslechnout',
		against: 'proti vašemu běžnému hlasu',
		shifts: {
			pitch_shift_st: 'Δ výška',
			brightness_pct: 'Δ jas',
			r1_shift_pct: 'Δ R1',
			lightness_shift_db: 'Δ lehkost',
			fullness_shift_db: 'Δ plnost',
			level_shift_db: 'Δ hlasitost',
			clarity_shift_db: 'Δ čistota'
		},
		unreadable: 'nelze',
		unreadableHint:
			'Na této nahrávce nelze přečíst: hlas je příliš vysoký a lehký, než aby se jeho první rezonance dala odlišit od výšky.',
		exportHint: 'Uložit to, co tabulka vypisuje, jako soubor CSV',
		help: [
			'Každá nahrávka je řádek. Tlačítko přehrát pošle nahrávku do přehrávače dole na stránce; předchozí a další tam procházejí tabulku tak, jak je právě vyfiltrovaná a seřazená.',
			'Sloupce Δ jsou vzdálenost nahrávky od vašeho běžného hlasu u stejného druhu nahrávky: výška v půltónech, rezonance v procentech, ostatní v decibelech. Další sloupce jsou pod „Sloupce“.',
			'Kliknutí na záhlaví řadí, kliknutí se Shiftem na další přidá druhý klíč. Zaškrtnuté řádky lze přehrát, dvě porovnat, analyzovat znovu nebo uložit jako CSV. Pohled je v adrese: odkaz na ni ukáže stejnou tabulku.'
		],
		compare: 'Porovnat',
		compareHint: 'K porovnání zaškrtněte právě dvě nahrávky.',
		outdated: (n) =>
			`${n} ${plural(n, 'nahrávka byla analyzována', 'nahrávky byly analyzovány', 'nahrávek bylo analyzováno')} starší verzí analýzy.`,
		reanalyse: 'Analyzovat znovu'
	},
	take: {
		duelRank: (rank: number) => `${rank}. místo svého textu v soubojích`,
		notFound: 'Tato nahrávka neexistuje.',
		previous: 'Předchozí nahrávka v tabulce ( [ )',
		next: 'Následující nahrávka v tabulce ( ] )',
		labels: 'Popis',
		note: 'Poznámka',
		metrics: 'Měření',
		noMetrics: 'Zatím žádná měření.',
		file: 'Soubor',
		original: 'Původní název',
		format: (rate, channels) =>
			`${String(rate / 1000).replace('.', ',')} kHz, ${channels === 1 ? 'mono' : `${channels} kanály`}, FLAC`,
		pipeline: (version) => `verze analýzy ${version}`,
		passage: 'Čtený text',
		confirmDelete: 'Smazat tuto nahrávku i s jejím záznamem? Nelze to vrátit.',
		saved: 'Uloženo',
		time: 'Čas',
		vowels: 'Samohlásky jednotlivě',
		vowel: 'Samohláska',
		pitch: 'Výška',
		heldFor: 'Délka',
		segments: 'Podržené zvuky jednotlivě',
		exercise: 'Cvičení',
		session: 'Sezení',
		comfort: 'Pohodlí'
	},
	progress: {
		title: 'Pokrok',
		kind: 'Druh nahrávky',
		allKinds: 'Všechny druhy',
		practice: 'I pokusy ze cvičení',
		empty: 'Těmto filtrům zatím neodpovídá žádná analyzovaná nahrávka.',
		noReading:
			'Tyto nahrávky zatím není s čím srovnat: nahrajte stejný druh nahrávky běžným hlasem.',
		oneKind: 'Měření se dají srovnávat jen v rámci jednoho druhu nahrávky: vyberte jeden nahoře.',
		noDrills: 'V tomto úseku času nebylo hodnoceno žádné cvičení.',
		tabs: {
			voice: 'Proti běžnému hlasu',
			measures: 'Měření',
			relations: 'Souvislosti',
			exercises: 'Cvičení',
			practice: 'Procvičování',
			taste: 'Vkus'
		},
		taste: {
			score: 'Skóre v soubojích',
			none: 'Zatím jste nerozhodli žádný souboj. Rozhodněte pár dvojic a tahle záložka ukáže, čemu vaše ucho dává přednost.',
			lost: 'Skóre ze soubojů se nepodařilo načíst.',
			toDuel: 'K soubojům',
			trend: 'Skóre podle dne, kdy byla nahrávka pořízena',
			trendHelp: [
				'Každá nahrávka, která byla v souboji, v den svého pořízení a na skóre, které jí dávají vaše odpovědi. Mrak, který doprava stoupá, znamená, že dáváte přednost novějším nahrávkám.',
				'Skóre je vaše: rozhodovali jste vy. Nahrávka s málo souboji se ještě může hodně pohnout.'
			],
			follows: 'Čím se vaše ucho řídí',
			followsHelp: [
				'U každé míry, jak těsně s ní jde skóre nahrávek (korelace r, od −1 do +1) přes zde zobrazené nahrávky, které byly v souboji. Míra blízko +1 nebo −1 je ta, kterou vaše ucho odměňuje nebo trestá; míra kolem 0 mu je jedno.',
				'S hrstkou nahrávek tato čísla hodně kolísají: berte je jako podnět se podívat, pak obě vyneste proti sobě a poslechněte si nahrávky na koncích.'
			],
			measure: 'Míra',
			r: 'r',
			n: 'Nahrávek',
			plot: 'Vynést',
			few: 'Jsou potřeba aspoň čtyři nahrávky se skóre a s danou mírou.'
		},
		practiceTab: {
			none: 'V tomto úseku času není žádné sezení s nahrávkou.',
			lost: 'Sezení se nepodařilo načíst. Načtěte stránku znovu.',
			sessions: 'Sezení',
			onDays: (n) => `v ${n} ${plural(n, 'dni', 'dnech', 'dnech')}`,
			minutes: 'Procvičeno',
			aSession: (minutes) => `jedno sezení: ${minutes} min`,
			metShare: 'Nahrávky, které splnily laťku',
			comfort: 'Pohodlí na konci',
			lastTense: (when) => `naposledy: ${when}`,
			noTense: 'žádné v pohledu',
			tensionHelp:
				'Sezení, po kterých podle vás napětí v krku nebo na krku přetrvalo. V grafu níže jsou to jantarové body.',
			perDay: 'Procvičování po dnech',
			perDayHelp:
				'Minuty cvičení v každém dni, podle sezení. Sezení se počítá od začátku do chvíle krátce po poslední nahrávce, takže sezení nechané otevřené se nepočítá za hodinu.',
			calendar: 'Dny s cvičením',
			weeks: (n) => `posledních ${n} týdnů`,
			perSession: 'Sezení po sezení',
			count: (n) => `${n} ${plural(n, 'sezení', 'sezení', 'sezení')}`,
			perSessionHelp:
				'Jaké bylo každé sezení na konci (1 s napětím až 5 bez námahy) a kolik jeho hodnocených nahrávek splnilo laťku. Jantarový bod je sezení, po kterém napětí přetrvalo. Kliknutí na bod sezení otevře.',
			open: 'Kliknutím otevřít sezení',
			byExercise: 'Podle cvičení',
			met: 'Splněno',
			repComfort: 'Pohodlí',
			last: 'Naposledy'
		},
		taken: 'Nahráno',
		takes: (n) => `${n} ${plural(n, 'nahrávka', 'nahrávky', 'nahrávek')}`,
		trend: 'V čase',
		by: 'Bod za',
		bys: { take: 'každou nahrávku', day: 'každý den' },
		spread: 'Jak se který hlas rozprostírá',
		source: 'Zdroj',
		before: 'proti předchozímu pokusu',
		middle: (n, value) => (n === 1 ? 'jeden pokus' : `medián z ${n}: ${value}`),
		unreadable: 'na vašich pokusech nelze přečíst',
		noAttempt: 'žádný pokus v pohledu',
		matrix: 'Jak spolu vzdálenosti souvisejí',
		scatter: 'Jedna veličina proti druhé',
		across: 'Vodorovně',
		upwards: 'Svisle',
		stat: (r, n) => `r = ${r} z ${n} nahrávek`,
		few: 'obě veličiny mají méně než tři nahrávky',
		inBox: (n) => `${n} ${plural(n, 'nahrávka', 'nahrávky', 'nahrávek')} v obdélníku`,
		clickToListen: 'Kliknutím přehrát',
		clickToPlot: 'Kliknutím vykreslit ty dvě proti sobě',
		dayTakes: (n) =>
			n === 1
				? '1 nahrávka toho dne'
				: `${n} ${plural(n, 'nahrávka', 'nahrávky', 'nahrávek')} toho dne: jejich medián`,
		reps: (n, met) => `${n} ${plural(n, 'nahrávka', 'nahrávky', 'nahrávek')}, splněno ${met}`,
		atLeast: (value) => `nejméně ${value}`,
		atMost: (value) => `nejvýše ${value}`,
		yourBand: 'vaše pásmo',
		help: {
			page: [
				'Každá nahrávka jako data, vždy pro jedno nastavení mikrofonu a jeden druh nahrávky, za zvolený úsek času. Čísla se srovnávají jen stejné se stejným; „Všechny druhy“ ukazují vzdálenosti od vašeho běžného hlasu, které se napříč druhy srovnávat dají.',
				'Bod je nahrávka. Ukazatel ji pojmenuje; kliknutí ji přehraje v přehrávači dole a seznamem jsou nahrávky toho grafu. Každý graf jde otevřít přes celou obrazovku, ukáže svá čísla jako tabulku a uloží je jako CSV nebo jako obrázek.',
				'Čára a značka říkají na každém grafu, o který hlas jde:'
			],
			tile: 'Dlaždice ukazuje poslední pokus, jak se pohnul proti předchozímu, medián pokusů v pohledu a jejich průběh jako malou čáru (vystínováno: kde leží ženské hlasy).',
			trend: [
				'Každá nahrávka jako vzdálenost od vašeho běžného hlasu u stejného druhu nahrávky: výška v půltónech, rezonance v procentech, zdroj v decibelech. Běžné nahrávky kolísají kolem nuly; to kolísání je šum, který musí pokus překonat.',
				'Vystínováno: kde leží ženské hlasy proti průměrnému mužskému (10 až 23 % u horních rezonancí, 8 až 29 % u první) a nad tím dětské. Okolí, ne čára: váš běžný hlas nemusí být průměrný mužský.',
				'Kliknutí na název v legendě veličinu skryje. Tažením se graf posouvá, Ctrl + kolečko přibližuje (přes celou obrazovku stačí kolečko); proužek dole ukazuje celý úsek a část v pohledu. „Každý den“ kreslí medián dne a rozpětí dne jako úsečku.'
			],
			spread:
				'Každá nahrávka jako bod, řádek pro každý hlas: pruh je prostřední polovina nahrávek hlasu, čárka jeho medián. Když se řádky nepřekrývají, je rozdíl větší než vaše kolísání ze dne na den.',
			matrix:
				'Pro každé dvě vzdálenosti r říká, jak těsně se napříč nahrávkami v pohledu pohybují spolu: +1 přesně spolu (modrá), −1 přesně proti sobě (oranžová), 0 vůbec. Se zapnutými oběma hlasy r říká hlavně to, čím se pokusy liší od běžných nahrávek; pohled dovnitř jednoho hlasu dá vypnutí toho druhého. Z hrstky nahrávek je to náznak, ne zákon.',
			scatter:
				'Jeden bod za nahrávku a přímka, která jimi prochází nejlépe. Dvě veličiny se vybírají tady, nebo kliknutím do mřížky vedle. Obdélník (vpravo nahoře) vybere nahrávky k poslechu za sebou.',
			exercises:
				'Podle čeho se cvičení hodnotilo, nahrávku po nahrávce. Plný zelený bod svou laťku splnil, prázdný ne; čárkovaná čára je laťka sama.'
		}
	},
	range: {
		label: 'Čas',
		all: 'všechno',
		last: (days) => `posledních ${days} dní`,
		quick: 'Rychlá rozmezí',
		exact: 'Přesně',
		from: 'Od',
		to: 'Do',
		untilNow: 'Až do teď',
		apply: 'Použít',
		problems: {
			incomplete: 'Je potřeba začátek i konec.',
			backwards: 'Konec musí ležet po začátku.'
		}
	},
	help: {
		about: (title) => `O čem je: ${title}`
	},
	palette: {
		open: 'Hledat',
		title: 'Hledání a příkazy',
		hint: 'Přejít na stránku, najít nahrávku, spustit cvičení…',
		session: 'sezení',
		exercise: 'cvičení',
		nothing: 'Nic neodpovídá.',
		lost: 'Nahrávky se nepodařilo načíst, v tomto seznamu proto nejsou.',
		foot: 'Enter vybere · u nahrávky ji Alt + Enter místo toho přehraje · Esc zavře',
		keys: 'Klávesy',
		groups: {
			pages: 'Stránky',
			start: 'Spustit',
			takes: 'Nahrávky',
			settings: 'Nastavení'
		},
		sections: [
			{
				title: 'Všude',
				keys: [
					['Ctrl K', 'hledání a příkazy'],
					['?', 'tento seznam'],
					['/', 'hledat v tabulce na stránce']
				]
			},
			{
				title: 'Přehrávač dole',
				keys: [
					['K', 'přehrát nebo pozastavit (i mezerník, když nic nemá fokus)'],
					['J / L', 'pět sekund zpět / vpřed'],
					['P / N', 'předchozí / další nahrávka seznamu']
				]
			},
			{
				title: 'Nahrávka a dvě nahrávky',
				keys: [
					['[ / ]', 'nahrávka před ní / po ní v tabulce'],
					['X', 'porovnání: pokračovat v té druhé nahrávce na stejném místě']
				]
			},
			{
				title: 'Souboj',
				keys: [
					['A / B', 'přehrát první / druhou nahrávku'],
					['← / →', 'líp zní první / druhá'],
					['↓', 'žádný rozdíl'],
					['Enter', 'další dvojice'],
					['U', 'vzít poslední odpověď zpět']
				]
			},
			{
				title: 'Grafy a tabulky',
				keys: [
					['Kliknutí', 'na bod: poslechnout jeho nahrávku'],
					['Ctrl + kolečko', 'přiblížit graf na stránce Pokrok; tažení ho posouvá'],
					['Tažení', 'v grafech nahrávky: přiblížit; dvojklik oddálí'],
					['Shift + kliknutí', 'na záhlaví: druhý klíč řazení']
				]
			}
		]
	},
	chart: {
		full: 'Přes celou obrazovku',
		more: 'Další: čísla, soubory',
		asTable: 'Zobrazit čísla jako tabulku',
		asChart: 'Zobrazit graf',
		csv: 'Uložit čísla jako CSV',
		png: 'Uložit graf jako obrázek'
	},
	table: {
		search: 'Hledat',
		searchHint: 'Hledat…  ( / )',
		columns: 'Sloupce',
		chosen: (n) => `vybráno ${n}`,
		clear: 'Vymazat',
		nothing: 'Není co zobrazit.',
		nothingFound: 'Hledání nic neodpovídá.',
		showing: (from, to, all) => `${from}–${to} z ${all}`,
		of: (all) => `vyfiltrováno z ${all}`,
		perPage: 'Řádků na stránku',
		page: (at, all) => `Strana ${at} z ${all}`,
		first: 'První strana',
		previous: 'Předchozí strana',
		next: 'Další strana',
		last: 'Poslední strana',
		tick: 'Zaškrtnout tento řádek',
		tickAll: 'Zaškrtnout všechny řádky tabulky',
		ticked: (n) => `zaškrtnuto ${n}`,
		untick: 'Odškrtnout vše',
		reset: 'Výchozí pohled'
	},
	dock: {
		label: 'Přehrávač',
		previous: 'Předchozí nahrávka seznamu',
		next: 'Další nahrávka seznamu',
		close: 'Zavřít přehrávač',
		seek: 'Pozice v nahrávce',
		speed: 'Rychlost',
		loop: 'Po skončení přehrát nahrávku znovu',
		onward: 'Po skončení pokračovat další nahrávkou',
		place: (at, all) => `${at} / ${all}`,
		problems: {
			blocked: 'Prohlížeč přehrává zvuk až po kliknutí na stránku: stiskněte přehrát ještě jednou.',
			failed: 'Tuto nahrávku se nepodařilo přehrát.'
		},
		help: [
			'Nahrávka poslaná sem z řádku tabulky nebo z grafu hraje dál, i když otevřete jinou stránku. Lišta je sama nahrávka: hlasitost jako tvar, výška jako čára. Kliknutím nebo tažením v ní se posunete.',
			'Předchozí a další procházejí seznam, ze kterého nahrávka přišla, v jeho pořadí.'
		],
		keys: [
			['K', 'přehrát nebo pozastavit (i mezerník, když nic nemá fokus)'],
			['J / L', 'pět sekund zpět / vpřed'],
			['P / N', 'předchozí / další nahrávka']
		]
	},
	compare: {
		title: 'Porovnání dvou nahrávek',
		pick: 'Zaškrtněte v seznamu dvě nahrávky a zvolte Porovnat.',
		failed: 'Tyto nahrávky se nepodařilo načíst: jedna z nich mohla být smazána.',
		back: 'Zpět na nahrávky',
		flip: 'Prohodit A a B',
		moment: 'Okamžik po okamžiku',
		swap: (to) => `Pokračovat v ${to}`,
		swapHint: 'Zastaví tuto nahrávku a pokračuje v té druhé na stejném místě ( X )',
		align: 'Srovnat na sebe',
		moved: 'O kolik je B posunuté',
		noGraph: (side) =>
			`Nahrávka ${side} nemá graf okamžik po okamžiku: nechte ji na její stránce rozebrat znovu.`,
		noGraphs:
			'Ani jedna nahrávka nemá graf okamžik po okamžiku: nechte je na jejich stránkách rozebrat znovu.',
		earlier: 'Posunout B o desetinu sekundy dřív',
		later: 'Posunout B o desetinu sekundy později',
		together: 'Začít společně',
		help: [
			'Dvě nahrávky proti sobě: jejich grafy přes sebe, obě nahrávky k poslechu a každé měření, které mají společné, s rozdílem mezi nimi.',
			'Běžný hlas je čárkovaně, jako všude. Kde by obě nahrávky vypadaly stejně, je B ta bledší.'
		],
		momentHelp: [
			'Mřížka pro každou veličinu na jedné časové ose, každá nahrávka se svými vlastními hodnotami: dají se číst přímo proti sobě. Legenda říká obě hodnoty u ukazatele nebo tam, kde stojí přehrávání.',
			'Dvě nahrávky málokdy začínají ve stejný okamžik: „Srovnat na sebe“ posune B tak, aby jeho první zvuk začal s prvním zvukem A, a − a + ho posouvají o desetinu sekundy. Kliknutí přejde na ten okamžik v obou nahrávkách; „Pokračovat v B“ zastaví A a přehraje B od stejného místa. Tažením se přibližuje, dvojklik oddálí.'
		],
		metric: 'Měření',
		difference: 'B − A',
		setups:
			'Nahrávky pocházejí z různých nastavení mikrofonu: rozdíly v rezonanci, sklonu a úrovni mohou být dané nastavením, ne hlasem.',
		kinds: 'Nahrávky jsou různého druhu: porovnat lze jen některá měření.'
	},
	duel: {
		title: 'Souboj',
		round: (n: number) => `Kolo ${n}`,
		versus: 'VS',
		picture:
			'Co souboj z této nahrávky přehrál, jako obrázek: čas běží doprava, výška a vyšší harmonické nahoru.',
		crowned: 'Nový nejlepší hlas tohoto textu!',
		upset: 'Překvapení: vyhrála nahrávka, která stála níž.',
		todayTitle: 'Dnes',
		todayHelp: [
			'Tlapka za každý souboj, který dnes rozhodnete, do deseti. Pár soubojů každý den naučí skóre víc než hodně najednou a deset jich zabere asi pět minut.',
			'O půlnoci je řada zase prázdná.'
		],
		today: (done: number, goal: number) => `dnes ${done} z ${goal}`,
		todayDone: (extra: number) =>
			extra > 0 ? `Dnešních deset je hotovo, a ${extra} navíc.` : 'Dnešních deset je hotovo.',
		help: [
			'Dvě vaše nahrávky stejných slov, jedna po druhé. Řekněte, který hlas se vám líbí víc, nebo že rozdíl neslyšíte. Dokud nevyberete, neukáže se o žádné nic: ani datum, ani číslo.',
			'Když nahrávka hraje, prstenec kolem jejího tlačítka tančí podle zvuku: vidíte jen to, co právě slyšíte. Skutečný obrázek každé nahrávky přijde, až se karty otočí, aby rozhodovalo ucho, a ne oko.',
			'Obě hrají stejně hlasitě a přes stejnou část textu. Každá odpověď pohne skóre obou nahrávek. Skóre se počítá ze všech vašich odpovědí najednou, takže nezáleží na pořadí, v jakém rozhodujete: 1500 je průměrná nahrávka a nahrávka o 400 bodů nad jinou vyhraje desetkrát z jedenácti.',
			'Dvojice, kterou jste rozhodli, se vrátí nejdřív za týden. Jestli řeknete znovu totéž, ukazuje, jak stálé je vaše ucho.',
			'Potkávají se jen nahrávky stejného hlasu, stejného textu a stejného mikrofonu: jinak byste vybírali mezi větami nebo mikrofony.'
		],
		judge: 'Kdo rozhoduje',
		pool: 'Které nahrávky se potkávají',
		allKinds: 'Všechny texty',
		kind: (name: string, count: number) => `${name} (${count})`,
		free: 'Volná řeč',
		everyday: 'I běžný hlas',
		everydayHint:
			'Vypnuto: potkávají se jen vaše pokusy. Zapnuto: přidají se k nim nahrávky běžného hlasu, což ukáže, jak daleko pokusy došly.',
		seconds: (count: string) => `${count} s`,
		heard: 'slyšeno',
		unheard: 'zatím neslyšeno',
		standing: (rank: number, of: number) => `${rank}. z ${of}`,
		notes: {
			everyday: 'běžná rezonance',
			darker: 'tmavší',
			brighter: 'jasnější',
			typical: 'jasný jako ženské hlasy',
			beyond: 'za dospělými hlasy',
			lighter: 'lehčí',
			heavier: 'těžší',
			thin: 'tenký',
			quieter: 'tišší',
			'less-clear': 'méně čistý',
			'r1-unreadable': 'R1 nelze přečíst'
		},
		play: (side: string) => `Přehrát ${side}`,
		stop: (side: string) => `Zastavit ${side}`,
		loading: 'Načítám nahrávky…',
		heardFirst: 'Poslechněte si obě, pak vyberte.',
		prefer: (side: string) => `${side} zní líp`,
		tie: 'Žádný rozdíl',
		preferred: 'tuhle jste vybrali',
		tied: 'Rozdíl jste neslyšeli.',
		next: 'Další dvojice',
		undo: 'Vzít zpět',
		repeat: 'Tuhle dvojici jste už jednou rozhodovali.',
		points: (value: string) => `${value} b.`,
		score: 'Skóre',
		open: 'Otevřít nahrávku',
		compare: 'Porovnat obě',
		later: 'nahraná později',
		none: 'Všechny dvojice z tohoto výběru jste za poslední týden rozhodli. Rozšiřte výběr, nahrajte nový pokus, nebo se vraťte za pár dní.',
		empty:
			'Souboj potřebuje dva pokusy stejného textu na jednom mikrofonu. Nahrajte pasáž dvakrát a mohou se tu potkat.',
		record: 'Nahrát',
		failed: 'Další dvojici se nepodařilo načíst.',
		soundFailed: 'Jednu z nahrávek této dvojice se nepodařilo přehrát.',
		voteFailed: 'Odpověď se nepodařilo uložit. Zkuste to znovu.',
		retry: 'Zkusit znovu',
		board: {
			title: 'Nejlepší hlasy',
			help: [
				'Vaše nahrávky tohoto textu podle skóre, nejlepší první. Po odpovědi jsou obě nahrávky souboje orámované barvou své karty a řádek sjede na nové místo, když se pořadí změní. Číslo za ± říká, o kolik asi může skóre být vedle: zmenšuje se s každým soubojem, kterého se nahrávka účastní.',
				'Nahrávka s méně než pěti souboji je označená jako předběžná: její místo se ještě může hodně pohnout.',
				'Příčka říká, která nahrávka to je, její výšku, plnost a jas proti vašemu běžnému hlasu, pak jak dopadly její poslední souboje (plná tečka je výhra, šedá prohra, kroužek bez rozdílu), kolik soubojů vyhrála, prohrála a kolik skončilo bez rozdílu, a jaký podíl vyhrála.'
			],
			of: (name: string) => `· ${name}`,
			recordHint: 'výhry, prohry, bez rozdílu',
			facts: {
				pitch_median_hz: 'výška',
				fullness_shift_db: 'plnost',
				brightness_pct: 'jas'
			},
			formHint: 'Její poslední souboje, nejnovější vpravo: výhra, prohra, nebo bez rozdílu.',
			results: { won: 'výhra', lost: 'prohra', tied: 'bez rozdílu' },
			rateHint: 'Podíl soubojů, které vyhrála; souboj bez rozdílu se počítá za půl.',
			provisional: 'předběžné',
			entered: 'nová',
			best: 'zatím nejlepší',
			up: (places: number) => `o ${places} výš`,
			down: (places: number) => `o ${places} níž`,
			play: 'Přehrát tuto nahrávku',
			none: 'Žádná nahrávka tohoto textu ještě v souboji nebyla.',
			lost: 'Skóre se nepodařilo načíst.'
		},
		stats: {
			duels: 'Rozhodnuté souboje',
			newer: 'Vyhrála pozdější nahrávka',
			newerHint: (won: number, of: number) =>
				`V ${won} z ${of} soubojů s vítězem jste dali přednost nahrávce pořízené později. Víc než polovina znamená, že podle vašeho ucha jsou novější nahrávky lepší.`,
			steady: 'Stejná odpověď při opakování',
			steadyHint: (same: number, of: number) =>
				`${same} z ${of} dvojic, které jste slyšeli znovu, dostalo stejnou odpověď jako předtím.`,
			noneYet: 'zatím nic'
		},
		keys: 'A a B přehrají obě nahrávky · ← → vybírají · ↓ žádný rozdíl · Enter další dvojice · U vezme poslední odpověď zpět'
	},
	record: {
		title: 'Nahrát',
		needDevice: 'Nejdřív přidejte mikrofon, aby se nahrávky daly později rozlišit.',
		addDevice: 'Přidat mikrofon',
		setup: 'Mikrofon',
		input: 'Vstup',
		defaultInput: 'Výchozí vstup systému',
		what: 'Co nahrát',
		start: 'Začít nahrávat',
		stop: 'Zastavit',
		recording: 'Nahrává se',
		level: 'Úroveň',
		target: 'nejhlasitější místa mají být mezi −12 a −6 dBFS',
		tooQuiet: 'Příliš tiché: zvyšte zisk nebo dejte mikrofon blíž.',
		clipping: 'Přebuzení: snižte zisk.',
		pitch: 'Výška hlasu (živě, jen orientačně)',
		review: 'Kontrola',
		peak: (db) => `špička ${db} dBFS`,
		clipped: (n) =>
			`${n} ${plural(n, 'přebuzený vzorek', 'přebuzené vzorky', 'přebuzených vzorků')}: nahrajte znovu s nižším ziskem.`,
		saveTake: 'Uložit nahrávku',
		again: 'Nahrát znovu',
		saved: 'Uloženo. Analýza proběhne za chvíli.',
		savedOffline: 'Uloženo v tomto zařízení; odešle se, až bude API dostupné.',
		denied: 'Prohlížeč odmítl přístup k mikrofonu. Povolte ho pro tuto stránku a zkuste to znovu.',
		noMic: 'Nenašel se žádný mikrofon.',
		insecure: 'Nahrávání vyžaduje zabezpečenou stránku (https nebo localhost).',
		failed: (why) => `Nahrávání selhalo: ${why}`,
		baseline: 'Výchozí stav',
		baselineToday: (done, total) => `dnes nahráno ${done} z ${total}`,
		recordedToday: 'dnes nahráno',
		texts: 'Texty cvičení',
		textsHint:
			'Přečtěte každý běžným hlasem, pokud možno ve třech dnech: pak se každá jeho nahrávka čte i v rezonanci.',
		textTaken: (n) => `běžným hlasem: ${n} ${plural(n, 'nahrávka', 'nahrávky', 'nahrávek')}`
	},
	import: {
		title: 'Import nahrávek',
		intro:
			'Soubory WAV nebo FLAC. Názvy jako 2026-11-16_passage-en_habitual.wav vyplní popis samy.',
		choose: 'Vybrat soubory',
		file: 'Soubor',
		date: 'Nahráno',
		importAll: (n) => `Importovat ${n} ${plural(n, 'soubor', 'soubory', 'souborů')}`,
		done: (n) =>
			`${n} ${plural(n, 'soubor zařazen', 'soubory zařazeny', 'souborů zařazeno')} k odeslání.`,
		remove: 'Odebrat'
	},
	devices: {
		title: 'Mikrofony',
		intro:
			'Jeden záznam pro každé uspořádání: mikrofon a jeho umístění. Nahrávky se porovnávají jen v rámci jednoho uspořádání.',
		name: 'Název',
		kind: 'Druh',
		note: 'Poznámky k umístění',
		notePlaceholder: 'Kde je umístěn, zisk, místnost',
		add: 'Přidat mikrofon',
		empty: 'Zatím žádné mikrofony.',
		kinds: {
			lavalier: 'Klopový',
			headset: 'Náhlavní souprava',
			desktop: 'Stolní mikrofon',
			laptop: 'Notebook',
			phone: 'Telefon',
			other: 'Jiný'
		}
	},
	people: {
		title: 'Lidé',
		intro:
			'Čí hlas na nahrávce je. Jedna osoba je výchozí: aplikace sleduje její trénink, každá nahrávka se čte proti jejímu běžnému hlasu a grafy ukazují ji, dokud nevyberete další.',
		help: [
			'Každá nahrávka patří jedné osobě. Když nahráváte nebo importujete někoho jiného, vyberte tu osobu u „Čí hlas“; nahrávku lze na její stránce přesunout k jiné osobě.',
			'Výchozí osoba je ta, která s aplikací trénuje. Každá nahrávka, ať je to hlas kohokoli, se čte proti běžným nahrávkám výchozí osoby: „o 10 % jasnější“ vždy znamená jasnější než běžný hlas výchozí osoby. Nahrávka nikoho jiného se součástí tohoto základu nestane, ať má jakýkoli štítek. Pásmo výšky a sezení cvičení patří také výchozí osobě.',
			'Pokrok ukazuje výchozí osobu. Vyberte tam další lidi a uvidíte jejich nahrávky vedle, každého s vlastní značkou; lidé se nikdy nemíchají do jednoho čísla.',
			'Smazáním osoby se smažou i její nahrávky. Výchozí osoba zůstává: nejdřív nastavte jako výchozí někoho jiného.'
		],
		add: 'Přidat osobu',
		name: 'Jméno',
		note: 'Poznámka',
		notePlaceholder: 'Kdo to je, proč je tu ten hlas',
		default: 'výchozí',
		defaultHint: 'Každá nahrávka se čte proti běžnému hlasu této osoby',
		makeDefault: 'Nastavit jako výchozí',
		confirmDefault: (name) =>
			`Nastavit osobu ${name} jako výchozí? Každá nahrávka se pak bude číst proti běžnému hlasu této osoby a grafy ji ukážou jako první.`,
		confirmDelete: (name, takes) =>
			takes
				? `Smazat osobu ${name} i s nahrávkami (${takes})? Nelze to vrátit.`
				: `Smazat osobu ${name}?`,
		takes: (n) => `${n} ${plural(n, 'nahrávka', 'nahrávky', 'nahrávek')}`,
		whose: 'Čí hlas',
		person: 'Osoba',
		taking: (name) => `Nahrává se hlas: ${name}.`,
		back: (name) => `Zpět na: ${name}`,
		shown: 'Lidé',
		only: (name) => `Jen: ${name}`,
		onlyHint:
			'Lidé se nikdy nemíchají do jednoho čísla: dlaždice, mřížka, proložená přímka a cvičení patří jedné osobě.'
	},
	practice: {
		title: 'Cvičení',
		intro:
			'Dvě krátká vedená sezení, jedno pro každý cíl: výšku a rezonanci. Každé je pár cvičení a pak řeč. Čísla jsou nástroje, ne skóre; jde o hlas, který se drží snadno.',
		sessions: 'Sezení',
		minutes: (n) => `asi ${n} min`,
		start: 'Začít',
		catalogue: 'Katalog cvičení',
		alone: 'Procvičit samostatně',
		why: 'K čemu to je',
		right: 'Když se to daří',
		mistakes: 'Časté chyby',
		safety: 'Kdy přestat',
		advice: {
			'above-band':
				'Hlas byl nad vaším pásmem. Zkuste to níž: mělo by to jít snáz a výš se nic nezíská.',
			'below-band':
				'Hlas byl pod vaším pásmem. Začněte lehkým vyšším zvukem a sklouzněte do pásma.',
			unsteady:
				'Hlas tam došel, ale nezůstal. Dojděte na místo a držte jeden klidný tón o něco déle.',
			effortful:
				'Čísla vyšla, ale stálo to námahu. Příště níž nebo lehčeji: snadnost je důležitější než výška.',
			'pitch-moved':
				'Mezi zvuky se změnila výška. Cvičení je měnit barvu, zatímco tón zůstává: před každým zvukem si svůj tón zabrukejte a sledujte značku.',
			'pitch-too-high':
				'Hlas vystoupal nad zhruba 300 Hz, kde se rezonance nedá změřit: harmonické hlasu jsou od sebe moc daleko, než aby ji ukázaly. Zvednutý hrtan s sebou rád táhne výšku; vraťte výšku dolů a jas si nechte.',
			'not-brighter':
				'Poslední zvuk nevyšel jasnější než váš obyčejný. Malá změna se může ztratit v šumu měření: udělejte rozdíl o trochu větší, nechte samohlásku „á“ a tón tam, kde je.',
			'resonance-unsteady':
				'Rezonance jednoho z obou zvuků se nedaly přečíst ustáleně, proto se nesrovnávají: rozbor přeskakoval mezi dvěma čteními. O zvuku to nic neříká; nahrajte to znovu.',
			'r1-unreadable':
				'R1 se u této nahrávky neukazuje: v jednom z obou zvuků byl hlas tak lehký, že rozbor najde výšku hlasu tam, kde má být první rezonance. Se zvukem není nic špatně; to číslo se tam jen nedá přečíst.',
			'whisper-same':
				'Malá poloha nevyšla výš než začátek. Začněte třemi vteřinami obyčejného, velkého šepotu a pak nechte šum zmenšit a zvýšit; samohláska zůstává „e“.',
			aboveNote: (semitones) =>
				`Hlas byl asi ${semitones} půltónů nad tónem. Klouzejte dolů, až značka sedne na čáru.`,
			belowNote: (semitones) =>
				`Hlas byl asi ${semitones} půltónů pod tónem. Zpočátku je to běžné: klouzejte nahoru, až značka sedne na čáru.`
		},
		sources: 'Zdroje',
		aliases: 'Také se říká',
		log: 'Deník cvičení',
		logEmpty: 'Zatím žádná sezení.',
		takes: (n) => `${n} ${plural(n, 'nahrávka', 'nahrávky', 'nahrávek')}`,
		unfinished: 'nedokončeno',
		single: 'Jedno cvičení',
		order: 'Jedna nahrávka, po pořadě',
		pause: 'pauza',
		earlier: 'Dřívější sestava',
		needBand: 'Nejdřív nastavte své pásmo: cvičení se posuzují podle něj.',
		needDevice: 'Nejdřív přidejte nastavení mikrofonu.',
		band: {
			title: 'Vaše pásmo',
			intro:
				'Rozsah výšky, ve kterém cvičíte: pracovní prostor pro hledání lehčího hlasu, ne cíl. Má ležet těsně nad vaším běžným hlasem, kde jde lehký zvuk snadno; výš neznamená líp. Posuňte ho, kdykoli chcete.',
			own: (low, high) => `Použít pásmo podle vlastního hlasu: ${low}–${high} Hz`,
			reach: (semitones) =>
				`Toto pásmo začíná asi ${semitones} půltónů nad vaším běžným hlasem. Pokud je cvičení namáhavé, v nižším pásmu se lehkost drží snáz.`,
			none: 'Pásmo zatím není nastavené.',
			low: 'Od (Hz)',
			high: 'Do (Hz)',
			set: 'Nastavit pásmo',
			starting: 'Použít běžné výchozí pásmo: F3–A3, 174–220 Hz',
			conventions:
				'Wiki Sumian Voice používá jako tréninkovou výšku asi 200 Hz (G3); kurz Scinguistics míří na F3 až A3.',
			glide: (low, high) => `Poslední klouzání vedlo od ${low} do ${high}.`,
			everyday: (hz) => `Váš běžný hlas: medián ${hz}.`,
			invalid: 'Horní hranice musí ležet aspoň o půltón nad dolní.'
		},
		run: {
			checkin: 'Jak se dnes cítí váš hlas?',
			feel: {
				fresh: 'Svěží',
				normal: 'Normálně',
				tired: 'Unavený',
				hoarse: 'Chraptivý nebo bolavý'
			},
			hoarse:
				'Chraptivý nebo bolavý hlas potřebuje odpočinek, ne cvičení. Dnes odpočívejte a zkuste to zítra.',
			rest: 'Dnes odpočinek',
			gently: 'Pokračovat, opatrně',
			language: 'Jazyk mluvených kroků',
			begin: 'Začít',
			skip: 'Přeskočit',
			step: (i, n) => `Cvičení ${i} z ${n}`,
			rep: (i, n) => `opakování ${i} z ${n}`,
			playNote: 'Přehrát tón',
			demo: 'Poslechnout si tvar',
			demoHint: 'Tón, který se pohybuje tak, jak se má pohybovat hlas. Nenahrává se.',
			you: (pitch) => `Vy: ${pitch}`,
			youSilent: 'Vy: —',
			metWithEffort: 'Splněno, s námahou',
			yourNote: (name) => `Váš tón: ${name}`,
			record: 'Nahrávat',
			try: 'Nejdřív zkusit',
			tryHint: 'Živé ukazatele běží z mikrofonu; nic se nenahrává ani neukládá.',
			trying: 'Zkouška: nic se nenahrává.',
			doneTrying: 'Konec zkoušky',
			clipped: (n) =>
				`Tato nahrávka se přebudila (${n} vzorků na plném rozsahu): byla na mikrofon příliš hlasitá, takže její čísla nesedí. O tišší zvuk tu jde i tak: cvičení chtějí snadný zvuk, ne hlasitý. Zahoďte ji a zkuste to znovu o něco tišeji nebo dál od mikrofonu.`,
			stop: 'Stop',
			listen: 'Poslechnout si',
			comfort: 'Jak se vám to dělalo?',
			comforts: ['S napětím', 'Namáhavě', 'Ujde to', 'Pohodlně', 'Bez námahy'],
			measuring: 'Měří se…',
			offline: 'Uloženo v tomto zařízení; změří se, až bude aplikace zase dostupná.',
			met: 'Splněno',
			notYet: 'Zatím ne',
			hint: 'vodítko',
			hintNote: 'Vodítko, ne hodnocení: jak moc mu věřit, říká stránka měření.',
			next: 'Další opakování',
			nextStep: (title) => `Dál: ${title}`,
			toCheckout: 'Dokončit',
			skipStep: 'Přeskočit toto cvičení',
			end: 'Ukončit sezení',
			strained: 'Napětí je signál přestat. Odpočiňte si a příště to zkuste lehčeji nebo níž.',
			strainedNext: 'Přejít na další cvičení',
			strainedRetry: 'Zkusit ještě jednou, lehčeji',
			effortful: 'Namáhavé: zkuste to lehčeji, nebo o kousek níž.',
			strainedResult: 'Čísla vyšla, ale s napětím, takže se to nepočítá: příště lehčeji nebo níž.',
			checkout: 'Jaké bylo sezení jako celek?',
			tension: 'Trvalo nějaké napětí v krku nebo na šíji i po skončení?',
			yes: 'Ano',
			no: 'Ne',
			tensionAdvice: 'Přetrvávající napětí znamená odpočinek: dnes už žádné hlasové cvičení.',
			note: 'Poznámka',
			finish: 'Uložit sezení',
			done: 'Sezení je uložené.',
			summary: (takes, met) => `Nahrávky: ${takes}, splněno: ${met}.`,
			toLog: 'Otevřít v deníku',
			back: 'Zpět na cvičení'
		},
		problems: {
			'not-analysed': 'Zatím nezměřeno.',
			'no-band': 'K této nahrávce nebylo nastavené pásmo.',
			'no-note': 'K této nahrávce nezazněl žádný tón.',
			'too-little-voice': 'Příliš málo hlasu na posouzení.',
			'not-measured': 'Na této nahrávce se to nedalo změřit.',
			'too-little-whisper':
				'Příliš málo šepotu na přečtení: je potřeba aspoň šest vteřin, ve kterých něco zní.',
			'unknown-exercise': 'Toto cvičení už v katalogu není.'
		},
		session: {
			title: 'Sezení cvičení',
			feel: 'Na začátku',
			comfort: 'Celkové pohodlí',
			tension: 'Přetrvávající napětí',
			notFound: 'Toto sezení neexistuje.',
			confirmDelete: 'Smazat toto sezení z deníku? Jeho nahrávky zůstanou.'
		}
	},
	player: {
		play: 'Přehrát',
		pause: 'Pozastavit',
		download: 'Stáhnout nahrávku',
		position: 'Pozice v nahrávce',
		spectrogram: 'Spektrogram: frekvence směrem nahoru do 5 kHz v čase, pod ním úroveň',
		drawing: 'Kreslí se…',
		live: (seconds) =>
			`Posledních ${seconds} sekund: frekvence směrem nahoru, pod ní úroveň. Obrázek na dívání, ne měření.`,
		view: 'Co spektrogram ukazuje',
		views: { harmonics: 'Harmonické', formants: 'Formanty' },
		viewHint: {
			harmonics:
				'Dlouhé okno: jednotlivé harmonické hlasu jako tenké čáry. Výška je jejich rozestup: čáry dál od sebe, vyšší hlas. Vidět je i váha: lehčí hlas má nahoře méně čar a slabší.',
			formants:
				'Krátké okno: rezonance hrdla a úst jako široké pásy. Rezonance je to, kde pásy leží: menší prostor je posouvá nahoru.'
		},
		problems: {
			missing: 'Nahrávka v úložišti chybí.',
			unreachable: 'Nahrávku se nepodařilo načíst: API není dostupné.',
			undecodable: 'Tento prohlížeč neumí tuto nahrávku vykreslit. Stáhnout ji lze.'
		}
	},
	login: {
		title: 'Přihlášení',
		prompt: 'Tento puptrainer vyžaduje přístupový token.',
		token: 'Přístupový token',
		submit: 'Přihlásit se',
		wrong: 'Tento token nebyl přijat.',
		signOut: 'Odhlásit se'
	},
	queue: {
		title: 'Čeká na odeslání',
		rejected: 'API soubor odmítlo',
		practice: 'Sezení cvičení'
	}
};
