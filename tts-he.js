/*  tts-he.js – "two texts for one sentence" for Hebrew text-to-speech
 *  ------------------------------------------------------------------
 *  The screen shows Hebrew WITHOUT niqqud; the speech engine gets a PHONETIC version.
 *  The spoken text is always derived from the displayed one (never written by hand), word for word,
 *  so the two can't drift apart.
 *
 *  Phonetic niqqud follows one rule: write the vowel you HEAR, not the one grammar requires.
 *   1. No shva at all – ב/כ/ל/ו (and מ/נ/י, which are said me/ne/ye) at the start of a word get tsere
 *      (לְכָל → לֵכוֹל, מְחַבְּרִים → מֵחַבּרִים); other shvas are dropped.
 *   2. No kamatz – it can be read /a/ or /o/; /a/ is written with patach, /o/ with a full vav (כָּל → כּוֹל).
 *   3. Write sounded letters, drop silent ones: holam and kubutz become a written vav (חֹק → חוֹק, כֻּלָּם → כּוּלַּם).
 *   4. Hataf vowels become full vowels.
 *  Kamatz katan can't be told apart by rule, so those words live in the dictionary.
 *
 *  Pipeline for each word: dictionary (also with prefixes ו/ה/ב/ל/כ/מ/ש) → rules → unchanged.
 *  A word the dictionary doesn't know is read exactly as before – coverage only ever improves things.
 */
(function () {
    // ---------- characters ----------
    const SHVA = 'ְ', HATAF_SEGOL = 'ֱ', HATAF_PATAH = 'ֲ', HATAF_QAMATS = 'ֳ',
          TSERE = 'ֵ', SEGOL = 'ֶ', PATAH = 'ַ', QAMATS = 'ָ', HOLAM = 'ֹ',
          QUBUTS = 'ֻ', METEG = 'ֽ', QAMATS_QATAN = 'ׇ', DAGESH = 'ּ';
    // niqqud + cantillation, but not maqaf (05BE), paseq (05C0) or sof pasuq (05C3)
    const NIQQUD = /[֑-ׇֽֿׁׂׅׄ]/g;
    const MARK = /[֑-ׇֽֿׁׂׅׄ]/;
    const strip = s => String(s).replace(NIQQUD, '');

    // ---------- phonetic dictionary: plain word → how it should sound ----------
    // Written by the rules above (no shva, no kamatz, full vav for o/u).
    const DICT = {
        // the document's own examples
        'כל': 'כּוֹל', 'אוויר': 'אַוִיר', 'מאסק': 'מַסק',
        // body & skin
        'עור': 'עוֹר', 'אפידרמיס': 'אֶפִּידֶרמִיס', 'דרמיס': 'דֶּרמִיס', 'היפודרמיס': 'הִיפּוֹדֶּרמִיס',
        'קולטן': 'קוֹלטַן', 'קולטנים': 'קוֹלטַנִים', 'קולטני': 'קוֹלטַנֵי',
        'בלוטות': 'בַּלוּטוֹת', 'בלוטת': 'בַּלוּטַת', 'זיעה': 'זֵיעַה', 'הזעה': 'הַזַּעַה',
        'טסיות': 'טַסִּיּוֹת', 'לוחיות': 'לוּחִיּוֹת', 'כדוריות': 'כַּדּוּרִיּוֹת', 'כדור': 'כַּדּוּר',
        'גלד': 'גֶּלֶד', 'קריש': 'קַרִישׁ', 'דימום': 'דִּימוּם', 'פצע': 'פֶּצַע', 'פצעים': 'פַּצַעִים',
        'שומן': 'שׁוּמַן', 'כרית': 'כַּרִית', 'תא': 'תַּא', 'תאים': 'תַּאִים', 'תאי': 'תַּאֵי',
        'קיבה': 'קֵיבַה', 'מעיים': 'מֵעַיִים', 'ושט': 'וֶשֶׁט', 'ריאות': 'רֵיאוֹת', 'עיכול': 'עִיכּוּל',
        'מוח': 'מוֹחַ', 'לב': 'לֵב', 'דם': 'דַּם', 'פה': 'פֶּה', 'אף': 'אַף', 'יד': 'יַד', 'ידיים': 'יַדַיִים',
        'שלד': 'שֶׁלֶד', 'שריר': 'שׁרִיר', 'שרירים': 'שׁרִירִים', 'עצם': 'עֶצֶם', 'עצמות': 'עַצַמוֹת',
        'גולגולת': 'גּוּלגּוֹלֶת', 'צלעות': 'צַלעוֹת', 'חזה': 'חַזֶה', 'עצבים': 'עַצַבִּים', 'נוירונים': 'נוֹירוֹנִים',
        'גוף': 'גּוּף', 'בגופנו': 'בֵּגוּפֵנוּ', 'גופנו': 'גּוּפֵנוּ', 'איבר': 'אֵיבַר', 'איברים': 'אֵיבַרִים',
        'מערכת': 'מַעַרֶכֶת', 'מערכות': 'מַעַרכוֹת',
        'חמצן': 'חַמצַן', 'פחמן': 'פַּחמַן', 'חמצני': 'חַמצַנִי', 'דו': 'דּוּ',
        'אדמומיות': 'אַדמוּמִיּוּת', 'הסמקה': 'הַסמַקַה', 'רעידות': 'רעִידוֹת', 'ברווז': 'בַּרוַז',
        'מתאדה': 'מִתאַדֶּה', 'אדים': 'אֵדִים', 'מעלות': 'מַעַלוֹת', 'חום': 'חוֹם', 'קור': 'קוֹר',
        'כוויות': 'כֵּוִיּוֹת', 'מכת': 'מַכַּת', 'קרינת': 'קרִינַת', 'קרם': 'קרֶם', 'כובע': 'כּוֹבַע',
        'מגע': 'מַגַּע', 'לחץ': 'לַחַץ', 'כאב': 'כֵּאֵב', 'חישה': 'חִישַׁה', 'מקומט': 'מקוּמַט',
        'מקומטות': 'מקוּמַטוֹת', 'מתקמט': 'מִתקַמֵּט', 'קמטים': 'קמַטִים', 'צמיג': 'צַמִּיג',
        'צמיגי': 'צַמִּיגֵי', 'צמיגים': 'צַמִּיגִים', 'חריצים': 'חַרִיצִים', 'גולות': 'גּוּלוֹת',
        'שלולית': 'שׁלוּלִית', 'מדחום': 'מַדחוֹם', 'ציפורן': 'צִיפּוֹרֶן', 'שערה': 'שַׂעַרַה',
        'שערות': 'שַׂעַרוֹת', 'חיוור': 'חִיוֵר', 'חיוורון': 'חִיוַרוֹן', 'מושב': 'מוֹשַׁב',
        // germs & the experiment
        'חיידק': 'חַיידַק', 'חיידקים': 'חַיידַקִים', 'וירוסים': 'וִירוּסִים', 'ווירוסים': 'וֵוִירוּסִים',
        'אינקובטור': 'אִינקוּבַּטוֹר', 'פטרי': 'פֶּטרִי', 'מיקרוסקופ': 'מִיקרוֹסקוֹפּ', 'מקלון': 'מַקלוֹן',
        'צמר': 'צֶמֶר', 'גפן': 'גֶּפֶן', 'מצע': 'מַצַּע', 'דגימות': 'דּגִימוֹת', 'דגימה': 'דּגִימַה',
        'ניסוי': 'נִיסּוּי', 'מושבות': 'מוֹשַׁבוֹת', 'מסקנה': 'מַסקַנַה', 'חקר': 'חֵקֶר', 'אסלה': 'אַסלַה',
        'ידית': 'יַדִית', 'מסך': 'מַסַךְ', 'טלפון': 'טֶלֶפוֹן', 'עיפרון': 'עִיפַּרוֹן', 'כפית': 'כַּפִּית',
        'מסננת': 'מַסנֶנֶת', 'כפפה': 'כּפַפַה', 'פלסטר': 'פּלַסטֶר', 'סבון': 'סַבּוֹן', 'שטיפה': 'שׁטִיפַה',
        'טמפרטורה': 'טֶמפֶּרַטוּרַה', 'אמבטיה': 'אַמבַּטיַה', 'מחסום': 'מַחסוֹם', 'סכנה': 'סַכַּנַה',
        'אזעקה': 'אַזעַקַה', 'קסדה': 'קַסדַּה', 'כלוב': 'כּלוּב', 'משאבה': 'מַשאֵבַה', 'חיישנים': 'חַיישַׁנִים',
        // story
        'גיבורת': 'גִּבּוֹרַת', 'גיבורה': 'גִּבּוֹרַה', 'סוכנת': 'סוֹכֶנֶת', 'חייזר': 'חַיזַר', 'חללית': 'חַלַלִית',
        'ספינה': 'ספִינַה', 'ברית': 'בּרִית', 'מתרגם': 'מתַרגֵּם', 'תרגום': 'תִּרגּוּם', 'נחיתה': 'נחִיתַה',
        'מפקדה': 'מִפקַדַה', 'נוף': 'נוֹף', 'פסגה': 'פִּסגַּה', 'מירי': 'מִירִי', 'נועה': 'נוֹעַה',
        'טיפסה': 'טִיפּסַה', 'רוכבת': 'רוֹכֶבֶת', 'תפוח': 'תַּפּוּחַ', 'ביס': 'בִּיס', 'לועסים': 'לוֹעַסִים',
        // everyday words the engine tends to misread
        'לספר': 'לֵסַפֵּר', 'ספרי': 'סִפרִי', 'מספר': 'מִספַּר', 'שלם': 'שַׁלֵם', 'שלמים': 'שׁלֵמִים',
        'חלקי': 'חֶלקֵי', 'כלום': 'כּלוּם', 'כלומר': 'כּלוֹמַר', 'אוכל': 'אוֹכֶל', 'מים': 'מַיִם', 'צל': 'צֵל',
        'חם': 'חַם', 'קר': 'קַר', 'רך': 'רַךְ', 'קל': 'קַל', 'כך': 'כַּךְ', 'כאן': 'כַּאן', 'בה': 'בַּהּ',
        'יציבה': 'יַצִּיבַה', 'בריא': 'בַּרִיא', 'בריאות': 'בּרִיאוּת', 'תמיד': 'תַּמִיד', 'הרבה': 'הַרבֵּה',
        'מאוד': 'מֵאוֹד', 'פחות': 'פַּחוֹת', 'יותר': 'יוֹתֵר', 'צריך': 'צַרִיךְ', 'כמו': 'כּמוֹ', 'אבל': 'אַבַל',
        'סנטימטר': 'סַנטִימֶטֶר'
    };
    // a few dictionary words are only safe as whole words (never with a prefix stripped off)
    const NO_PREFIX = new Set(['דו', 'אף', 'יד', 'פה', 'לב', 'דם', 'תא', 'חם', 'קר', 'קל', 'רך', 'צל', 'כך', 'בה', 'כל']);
    const PREFIX = {
        'ו': 'וֵ', 'ה': 'הַ', 'ב': 'בַּ', 'ל': 'לַ', 'כ': 'כַּ', 'מ': 'מִ', 'ש': 'שֶׁ',
        'וה': 'וֵהַ', 'וב': 'וּבַ', 'ול': 'וּלַ', 'ומ': 'וּמִ', 'וכ': 'וּכַ', 'וש': 'וֵשֶׁ',
        'שה': 'שֶׁהַ', 'מה': 'מֵהַ', 'כש': 'כֵּשֶׁ', 'וכש': 'וּכֵשֶׁ', 'שב': 'שֶׁבַּ'
    };
    // "כל" after a prefix: בכל, לכל, וכל, שכל
    Object.assign(DICT, { 'בכל': 'בֵּכוֹל', 'לכל': 'לֵכוֹל', 'וכל': 'וֵכוֹל', 'שכל': 'שֶׁכּוֹל', 'מכל': 'מִכּוֹל', 'הכל': 'הַכּוֹל', 'כשכל': 'כֵּשֶׁכּוֹל' });

    function lookup(plainWord) {
        if (DICT[plainWord]) return DICT[plainWord];
        for (const len of [3, 2, 1]) {
            const pre = plainWord.slice(0, len), rest = plainWord.slice(len);
            if (PREFIX[pre] && rest.length >= 2 && DICT[rest] && !NO_PREFIX.has(rest)) {
                // "and" is pronounced /u/ before ב, מ, פ (וּבְכָל, וּמִן): the following ב/פ loses its dagesh
                if (pre === 'ו' && 'במפ'.includes(rest[0])) return 'וּ' + DICT[rest].replace(/^([בפ])([ְ-ּ]*)/, (m, l, ms) => l + ms.replace('ּ', ''));
                return PREFIX[pre] + DICT[rest];
            }
        }
        return null;
    }

    // ---------- rules: grammatical niqqud → phonetic niqqud ----------
    function clusters(word) {
        const out = [];
        for (const ch of word) {
            if (MARK.test(ch) && out.length) out[out.length - 1].marks.push(ch);
            else out.push({ base: ch, marks: [] });
        }
        return out;
    }
    function applyRules(word) {
        if (!MARK.test(word)) return word;
        const cs = clusters(word);
        const firstHeb = cs.findIndex(c => /[א-ת]/.test(c.base));
        let out = '';
        cs.forEach((c, i) => {
            let marks = c.marks.filter(m => !/[֑-֯]/.test(m) && m !== METEG); // cantillation, meteg
            // a consonantal vav (dagesh + shva, as in הִתְכַּוְּצָה) would turn into shuruk /u/ once the shva goes,
            // so it is written as a double vav – the usual spelling of /v/
            if (c.base === 'ו' && marks.includes(DAGESH) && marks.includes(SHVA) && i !== firstHeb) { out += 'וו'; return; }
            let addVav = '';
            marks = marks.map(m => {
                if (m === SHVA) return (i === firstHeb && 'בכלומני'.includes(c.base)) ? TSERE : '';
                if (m === HATAF_PATAH) return PATAH;
                if (m === HATAF_SEGOL) return SEGOL;
                if (m === QAMATS) return PATAH;
                if (m === HATAF_QAMATS || m === QAMATS_QATAN) { if (c.base !== 'ו') addVav = 'וֹ'; return c.base === 'ו' ? HOLAM : ''; }
                if (m === HOLAM && c.base !== 'ו') { addVav = 'וֹ'; return ''; }
                if (m === QUBUTS) { addVav = 'וּ'; return ''; }
                return m;
            }).filter(Boolean);
            // keep dagesh first, then shin/sin dot, then vowel – the order engines expect
            marks.sort((a, b) => (a === DAGESH ? -1 : b === DAGESH ? 1 : 0));
            out += c.base + marks.join('') + addVav;
        });
        return out;
    }

    // ---------- one word, then a whole text ----------
    function phoneticWord(w) {
        if (!/[א-ת]/.test(w)) return w;
        const hit = lookup(strip(w));
        if (hit) return applyRules(hit);
        return applyRules(w);
    }
    // Hebrew words (with their niqqud, gershayim and geresh) are replaced; everything else stays.
    const WORD = /[א-ת][א-ת֑-ׇֽֿׁׂׅׄ"'׳״]*/g;
    function phonetic(text) {
        return String(text).replace(WORD, w => {
            const tail = (w.match(/["'׳״]+$/) || [''])[0];     // a quote ending the word is punctuation
            const core = tail ? w.slice(0, -tail.length) : w;
            return phoneticWord(core) + tail;
        });
    }
    const words = s => strip(s).split(/[\s־]+/).filter(x => /[א-ת]/.test(x));

    // ---------- display: never show niqqud ----------
    function stripNode(node) {
        if (node.nodeType === 3) {
            // never touch code: the parser adds a <script>'s text as a node before running it,
            // and the game's strings must keep their niqqud – that is what the speech is built from
            const parent = node.parentNode;
            if (parent && (parent.nodeName === 'SCRIPT' || parent.nodeName === 'STYLE')) return;
            const t = node.nodeValue, s = strip(t); if (s !== t) node.nodeValue = s; return;
        }
        if (node.nodeType !== 1) return;
        if (node.tagName === 'SCRIPT' || node.tagName === 'STYLE') return;
        for (const attr of ['placeholder', 'title', 'alt', 'aria-label']) {
            const v = node.getAttribute && node.getAttribute(attr);
            if (v && MARK.test(v)) node.setAttribute(attr, strip(v));
        }
        for (const child of node.childNodes) stripNode(child);
    }
    function startStripping() {
        stripNode(document.body);
        new MutationObserver(list => {
            for (const m of list) {
                if (m.type === 'characterData') stripNode(m.target);
                else if (m.type === 'attributes') stripNode(m.target);
                else m.addedNodes.forEach(stripNode);
            }
        }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'alt', 'aria-label'] });
    }
    if (document.body) startStripping(); else document.addEventListener('DOMContentLoaded', startStripping);

    window.HeTTS = { strip, phonetic, phoneticWord, words, lookup, DICT };
})();
