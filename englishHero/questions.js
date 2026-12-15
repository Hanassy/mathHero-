/*  מאגר השאלות של "גיבורת האנגלית"
 *  ------------------------------------------------------------------
 *  מבוסס על דף הנושאים למבחן באנגלית לשכבה ד'.
 *  כאן השאלות נוצרות מחדש בכל פעם מתוך רשימות המילים שלמטה –
 *  כדי להוסיף מילה פשוט מוסיפים שורה לרשימה המתאימה.
 *
 *  כל נושא הוא פונקציה שמקבלת רמה (1 קל · 2 בינוני · 3 מאתגר) ומחזירה שאלה:
 *  q – השאלה · options – התשובה הנכונה ראשונה (או answer מפורש, ו-keepOrder כדי לא לערבב) · ltr – התשובות באנגלית
 *  say – מילה/משפט שהמשחק מקריא באנגלית · pic – ציור (אימוג'י) · hint / explain – רמז והסבר
 */
(function () {
    const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
    const pick = arr => arr[rnd(0, arr.length - 1)];
    const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const sample = (arr, n, not = []) => shuffle(arr.filter(x => !not.includes(x))).slice(0, n);
    const big = html => `<div class="pic-display">${html}</div>`;
    const word = w => `<span class="eng" dir="ltr">${w}</span>`;

    // ---------- אוצר מילים: לקרוא ולתרגם ----------
    // [מילה, תרגום, ציור (אם יש)]
    const VOCAB = [
        ['cat', 'חָתוּל', '🐱'], ['dog', 'כֶּלֶב', '🐶'], ['hen', 'תַּרְנְגֹלֶת', '🐔'], ['panda', 'פַּנְדָּה', '🐼'],
        ['banana', 'בָּנָנָה', '🍌'], ['pen', 'עֵט', '🖊️'], ['hat', 'כּוֹבַע', '🎩'], ['bag', 'תִּיק', '👜'],
        ['man', 'אִישׁ', '👨'], ['ball', 'כַּדּוּר', '⚽'], ['hand', 'יָד', '✋'], ['sun', 'שֶׁמֶשׁ', '☀️'],
        ['car', 'מְכוֹנִית', '🚗'], ['book', 'סֵפֶר', '📖'], ['egg', 'בֵּיצָה', '🥚'], ['gift', 'מַתָּנָה', '🎁'],
        ['bed', 'מִטָּה', '🛏️'], ['big', 'גָּדוֹל', '🐘'], ['small', 'קָטָן', '🐜'], ['sad', 'עָצוּב', '😢'],
        ['run', 'לָרוּץ', '🏃'], ['jump', 'לִקְפֹּץ', '🤸'], ['sit', 'לָשֶׁבֶת', '🪑'], ['look', 'לְהִסְתַּכֵּל', '👀'],
        ['up', 'לְמַעְלָה', '⬆️'], ['add', 'לְהוֹסִיף', '➕'], ['bad', 'רַע', '👎'],
        ['in', 'בְּתוֹךְ', null], ['on', 'עַל', null], ['and', 'וְ... (וְגַם)', null], ['can', 'יָכוֹל', null],
        ['has', 'יֵשׁ לוֹ / יֵשׁ לָהּ', null], ['I have', 'יֵשׁ לִי', null], ['I am', 'אֲנִי', null], ['The', 'הַ... (ה\' הַיְּדִיעָה)', null]
    ];
    const VOCAB_PIC = VOCAB.filter(v => v[2]);

    // ---------- מילים רק לקריאה (בלי תרגום) ----------
    const READ = [
        ['monkey', '🐵'], ['nose', '👃'], ['guitar', '🎸'], ['igloo', '❄️🏠'], ['boy', '👦'], ['girl', '👧'],
        ['happy', '😀'], ['woman', '👩'], ['jacket', '🧥'], ['balloon', '🎈'], ['baby', '👶'], ['fish', '🐟'],
        ['home', '🏡'], ['house', '🏠'], ['penguin', '🐧']
    ];
    const LOOK_ALIKE = { home: ['house', 'igloo'], house: ['home', 'igloo'], igloo: ['home', 'house'] };

    // ---------- האותיות שנלמדו ----------
    const LEARNED = 'ABCDEFGHIJKLMNOPRSTU'.split('');
    const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const CONFUSE = { b: ['d', 'p', 'h'], d: ['b', 'p', 'q'], p: ['q', 'b', 'd'], m: ['n', 'w', 'u'], n: ['m', 'u', 'h'],
                      i: ['l', 'j', 't'], l: ['i', 't', 'j'], j: ['i', 'g', 'l'], u: ['n', 'v', 'a'], g: ['q', 'j', 'p'],
                      h: ['n', 'b', 'k'], a: ['o', 'e', 'u'], e: ['c', 'a', 'o'], f: ['t', 'l', 'j'], t: ['f', 'l', 'i'] };

    // ---------- צלילים: מילים שנבדלות בתנועה אחת ----------
    const SOUND_SETS = [['pen', 'pan', 'pin'], ['bag', 'bug', 'big'], ['hat', 'hot', 'hut'], ['bed', 'bad', 'bud'],
                        ['sit', 'sat', 'set'], ['cat', 'cut', 'cot'], ['ten', 'tan', 'tin'], ['dog', 'dig', 'dug']];

    // ---------- אותיות תנועה aeiou: מילים עם תנועה אחת, מתוך המילים שנלמדו ----------
    const VOWELS = ['a', 'e', 'i', 'o', 'u'];
    const VOWEL_WORDS = [
        ['cat', '🐱'], ['hat', '🎩'], ['bag', '👜'], ['man', '👨'], ['hand', '✋'], ['sad', '😢'], ['panda', null],
        ['hen', '🐔'], ['pen', '🖊️'], ['bed', '🛏️'], ['egg', '🥚'],
        ['sit', '🪑'], ['gift', '🎁'], ['fish', '🐟'],
        ['dog', '🐶'],
        ['sun', '☀️'], ['run', '🏃'], ['jump', '🤸'], ['up', '⬆️']
    ].filter(([w]) => w.split('').filter(ch => VOWELS.includes(ch)).length === 1);   // exactly one vowel
    const vowelOf = w => w.split('').find(ch => VOWELS.includes(ch));
    const VOWEL_HE = { a: 'אַ (כְּמוֹ cat)', e: 'אֶ (כְּמוֹ pen)', i: 'אִי קְצָרָה (כְּמוֹ sit)', o: 'אוֹ (כְּמוֹ dog)', u: 'אַ קְצָרָה (כְּמוֹ sun)' };
    const VOWEL_TIP = '💡 <strong>אוֹתִיּוֹת הַתְּנוּעָה</strong> בְּאַנְגְּלִית הֵן חָמֵשׁ: <strong>a e i o u</strong>.<br>כָּל שְׁאָר הָאוֹתִיּוֹת הֵן עִיצוּרִים.';

    // ---------- מספרים ----------
    const NUM =['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
    const COUNT_PICS = ['🍌', '⚽', '🎈', '🐟', '🥚', '🎁', '🐱', '⭐'];

    // ---------- משפטים ----------
    const SUBJ = [['A man', '👨'], ['A woman', '👩'], ['A boy', '👦'], ['A girl', '👧'], ['A cat', '🐱'], ['A dog', '🐶'], ['A panda', '🐼'], ['A monkey', '🐵']];
    const OBJ = [['pen', '🖊️'], ['hat', '🎩'], ['bag', '👜'], ['ball', '⚽'], ['book', '📖'], ['banana', '🍌'], ['gift', '🎁'], ['egg', '🥚'], ['car', '🚗'], ['balloon', '🎈']];
    const art = w => (/^[aeiou]/.test(w) ? 'an' : 'a');
    const sentence = (s, o) => `${s} has ${art(o)} ${o}.`;

    window.QUESTION_BANK = {

        // ===================== אותיות ABC =====================
        letters(lv) {
            if (lv === 1) {
                const L = pick(LEARNED), toSmall = Math.random() < 0.6;
                const right = toSmall ? L.toLowerCase() : L;
                const pool = toSmall ? (CONFUSE[L.toLowerCase()] || []).concat(sample(LEARNED.map(x => x.toLowerCase()), 4, [L.toLowerCase()]))
                                     : sample(LEARNED, 5, [L]);
                const others = [...new Set(pool)].filter(x => x !== right).slice(0, 3);
                return {
                    q: toSmall ? `מָה הָאוֹת הַקְּטַנָּה שֶׁל הָאוֹת הַגְּדוֹלָה ${L}?` : `מָה הָאוֹת הַגְּדוֹלָה שֶׁל הָאוֹת הַקְּטַנָּה ${L.toLowerCase()}?`,
                    pic: big(word(toSmall ? L : L.toLowerCase())), say: L,
                    options: [right, ...others], ltr: true,
                    hint: toSmall ? `💡 חִשְׁבִי עַל מִלָּה שֶׁמַּתְחִילָה בָּאוֹת ${L}. שִׂימִי לֵב לְאוֹתִיּוֹת שֶׁדּוֹמוֹת זוֹ לָזוֹ, כְּמוֹ <strong>b</strong> וְ-<strong>d</strong>.` : '💡 לְכָל אוֹת קְטַנָּה יֵשׁ אוֹת גְּדוֹלָה שֶׁל אוֹתוֹ צְלִיל.',
                    explain: `${word(L)} גְּדוֹלָה = ${word(L.toLowerCase())} קְטַנָּה.`
                };
            }
            if (lv === 2) {
                const after = Math.random() < 0.5;
                const cands = LEARNED.filter(L => { const i = ALPHABET.indexOf(L) + (after ? 1 : -1); return i >= 0 && LEARNED.includes(ALPHABET[i]); });
                const L = pick(cands), ans = ALPHABET[ALPHABET.indexOf(L) + (after ? 1 : -1)];
                const near = LEARNED.filter(x => x !== ans && Math.abs(ALPHABET.indexOf(x) - ALPHABET.indexOf(L)) <= 3 && x !== L);
                return {
                    q: after ? `אֵיזוֹ אוֹת בָּאָה אַחֲרֵי ${L}?` : `אֵיזוֹ אוֹת בָּאָה לִפְנֵי ${L}?`,
                    pic: big(word(after ? `${L} ➜ ?` : `? ➜ ${L}`)),
                    options: [ans, ...sample(near, 3)], ltr: true,
                    hint: `💡 שִׁירִי אֶת שִׁיר הָ-ABC בְּשֶׁקֶט עַד שֶׁמַּגִּיעִים לְ-${L}.`,
                    explain: after ? `${word(L)} ➜ ${word(ans)}` : `${word(ans)} ➜ ${word(L)}`
                };
            }
            if (Math.random() < 0.5) {
                const start = rnd(0, LEARNED.length - 4), seq = LEARNED.slice(start, start + 4);
                const hole = rnd(1, 2), ans = seq[hole];
                const shown = seq.map((x, i) => (i === hole ? '_' : x)).join(' ');
                return {
                    q: 'אֵיזוֹ אוֹת חֲסֵרָה בַּשּׁוּרָה?',
                    pic: big(word(shown)),
                    options: [ans, ...sample(LEARNED, 3, seq)], ltr: true,
                    hint: '💡 הָאוֹתִיּוֹת לְפִי סֵדֶר הָ-ABC. מָה בָּא בֵּין הָאוֹת שֶׁלִּפְנֵי לָאוֹת שֶׁאַחֲרֵי?',
                    explain: word(seq.join(' '))
                };
            }
            const items = sample(LEARNED, 4).sort((a, b) => ALPHABET.indexOf(a) - ALPHABET.indexOf(b));
            return {
                type: 'order', q: 'סַדְּרִי אֶת הָאוֹתִיּוֹת לְפִי סֵדֶר הָ-ABC:',
                items, ltr: true,
                hint: '💡 אֵיזוֹ מֵהָאוֹתִיּוֹת מוֹפִיעָה הֲכִי מֻקְדָּם בְּשִׁיר הָ-ABC?',
                explain: word(items.join(' ➜ '))
            };
        },

        // ===================== צלילים (תנועות וצליל ראשון) =====================
        sounds(lv) {
            if (lv === 1) {
                const [w, , pic] = pick(VOCAB_PIC.filter(v => !v[0].includes(' ')));
                const first = w[0].toUpperCase();
                return {
                    q: 'בְּאֵיזוֹ אוֹת מַתְחִילָה הַמִּלָּה שֶׁל הַצִּיּוּר?',
                    pic: big(pic), say: w,
                    options: [first, ...sample(LEARNED, 3, [first])], ltr: true,
                    hint: `💡 לַחְצִי עַל 🔊 וְהַקְשִׁיבִי לַצְּלִיל הָרִאשׁוֹן שֶׁל הַמִּלָּה.`,
                    explain: `${pic} ${word(w)} מַתְחִילָה בָּאוֹת ${word(first)}.`
                };
            }
            const set = pick(SOUND_SETS), w = pick(set);
            const others = set.filter(x => x !== w);
            return {
                q: 'הַקְשִׁיבִי 🔊 – אֵיזוֹ מִלָּה שָׁמַעְתְּ?',
                pic: big('🎧'), say: w, listen: true,
                options: [w, ...(lv === 2 ? [pick(others)] : others)], ltr: true,
                hint: `💡 הַמִּלִּים כִּמְעַט זֵהוֹת – רַק הַתְּנוּעָה בָּאֶמְצַע שׁוֹנָה: <strong>a</strong> (אַ), <strong>e</strong> (אֶ), <strong>i</strong> (אִי), <strong>o</strong> (אוֹ), <strong>u</strong> (אַ קְצָרָה). הַקְשִׁיבִי שׁוּב לָאֶמְצַע.`,
                explain: `שָׁמַעְנוּ ${word(w)} – הַתְּנוּעָה בָּאֶמְצַע הִיא ${word(w[1])}.`
            };
        },

        // ===================== אוצר מילים – לקרוא ולתרגם =====================
        vocab(lv) {
            if (lv === 3) {
                const [w, he] = pick(VOCAB.filter(v => !v[0].includes(' ') && v[0] !== 'The'));
                const similar = VOCAB.map(v => v[0]).filter(x => x !== w && !x.includes(' ') && (x[0] === w[0] || x.slice(-1) === w.slice(-1) || x.length === w.length));
                const opts = sample(similar.length >= 3 ? similar : VOCAB.map(v => v[0]).filter(x => x !== w), 3);
                return {
                    q: `אֵיךְ אוֹמְרִים בְּאַנְגְּלִית: "${he}"?`,
                    options: [w, ...opts], ltr: true, say: w, sayAfter: true,
                    hint: '💡 הַמִּלִּים דּוֹמוֹת! קִרְאִי כָּל אַחַת לְאַט, אוֹת אַחַר אוֹת.',
                    explain: `"${he}" = ${word(w)}`
                };
            }
            const pool = lv === 1 ? VOCAB_PIC : VOCAB;
            const [w, he, pic] = pick(pool);
            return {
                q: 'מָה פֵּרוּשׁ הַמִּלָּה?',
                pic: big(word(w) + (lv === 1 && pic ? `<div class="pic-small">${pic}</div>` : '')), say: w,
                options: [he, ...sample(VOCAB.map(v => v[1]), 3, [he])],
                hint: lv === 1 ? '💡 הִסְתַּכְּלִי עַל הַצִּיּוּר – הוּא רֶמֶז!' : '💡 קִרְאִי אֶת הַמִּלָּה בְּקוֹל, וְנַסִּי לִזְכֹּר מָתַי שָׁמַעְתְּ אוֹתָהּ.',
                explain: `${word(w)} = "${he}"${pic ? ' ' + pic : ''}`
            };
        },

        // ===================== מילים רק לקריאה =====================
        reading(lv) {
            const [w, pic] = pick(READ);
            const avoid = [w, ...(LOOK_ALIKE[w] || [])];
            if (lv === 3) {
                const others = sample(READ.filter(x => !avoid.includes(x[0])), 3);
                return {
                    q: 'קִרְאִי אֶת הַמִּלָּה וּבַחֲרִי אֶת הַצִּיּוּר הַמַּתְאִים:',
                    pic: big(word(w)), say: w, sayAfter: true,
                    options: [pic, ...others.map(x => x[1])], picOptions: true,
                    hint: '💡 קִרְאִי לְאַט: אֵיזֶה צְלִיל יֵשׁ בַּהַתְחָלָה? וּמָה בַּסּוֹף?',
                    explain: `${word(w)} = ${pic}`
                };
            }
            let pool = READ.map(x => x[0]).filter(x => !avoid.includes(x));
            if (lv === 2) {
                const near = pool.filter(x => x[0] === w[0] || Math.abs(x.length - w.length) <= 1);
                if (near.length >= 3) pool = near;
            }
            return {
                q: 'אֵיזוֹ מִלָּה מַתְאִימָה לַצִּיּוּר?',
                pic: big(pic), say: w, sayAfter: true,
                options: [w, ...sample(pool, 3)], ltr: true,
                hint: '💡 אֵיךְ קוֹרְאִים לַצִּיּוּר? בְּאֵיזוֹ אוֹת הַמִּלָּה מַתְחִילָה?',
                explain: `${pic} = ${word(w)}`
            };
        },

        // ===================== התאמת משפט לתמונה =====================
        sentences(lv) {
            const [s, sp] = pick(SUBJ), [o, op] = pick(OBJ);
            const right = sentence(s, o);
            const otherS = sample(SUBJ, 3, [SUBJ.find(x => x[0] === s)]).map(x => x[0]);
            const otherO = sample(OBJ, 3, [OBJ.find(x => x[0] === o)]).map(x => x[0]);
            let opts;
            if (lv === 1) opts = otherS.map(x => sentence(x, o));
            else if (lv === 2) opts = otherO.map(x => sentence(s, x));
            else opts = [sentence(otherS[0], o), sentence(s, otherO[0]), sentence(otherS[1], otherO[1])];
            return {
                q: 'אֵיזֶה מִשְׁפָּט מַתְאִים לַתְּמוּנָה?',
                pic: big(`${sp}<span class="pic-plus">+</span>${op}`), say: right, sayAfter: true,
                options: [right, ...opts], ltr: true,
                hint: `💡 <strong>has</strong> = יֵשׁ לוֹ / יֵשׁ לָהּ.<br>קֹדֶם בִּדְקִי <strong>מִי</strong> בַּתְּמוּנָה (${sp}), וְאַחַר כָּךְ <strong>מָה</strong> יֵשׁ לוֹ (${op}).`,
                explain: `${sp} + ${op} = ${word(right)}`
            };
        },

        // ===================== אותיות תנועה aeiou =====================
        vowels(lv) {
            const consonants = LEARNED.map(x => x.toLowerCase()).filter(x => !VOWELS.includes(x));
            if (lv === 1) {
                if (Math.random() < 0.6) {
                    const v = pick(VOWELS);
                    return {
                        q: 'אֵיזוֹ מֵהָאוֹתִיּוֹת הִיא אוֹת תְּנוּעָה (vowel)?',
                        options: [v, ...sample(consonants, 3)], ltr: true, say: v, sayAfter: true,
                        hint: VOWEL_TIP,
                        explain: `${word(v)} הִיא אוֹת תְּנוּעָה – אַחַת מֵ-${word('a e i o u')}.`
                    };
                }
                const c = pick(consonants);
                return {
                    q: 'אֵיזוֹ אוֹת הִיא לֹא אוֹת תְּנוּעָה?',
                    options: [c, ...sample(VOWELS, 3)], ltr: true, say: c, sayAfter: true,
                    hint: VOWEL_TIP + '<br>מְחַפְּשִׂים אֶת הָאוֹת שֶׁ<strong>לֹא</strong> בָּרְשִׁימָה.',
                    explain: `${word(c)} הִיא עִיצוּר. אוֹתִיּוֹת הַתְּנוּעָה הֵן ${word('a e i o u')}.`
                };
            }
            if (lv === 2) {
                // the missing vowel, with a picture and the word read aloud
                const [w, pic] = pick(VOWEL_WORDS.filter(x => x[1]));
                const v = vowelOf(w), gap = w.replace(v, '_');
                return {
                    q: 'אֵיזוֹ אוֹת תְּנוּעָה חֲסֵרָה בַּמִּלָּה?',
                    pic: big(`${pic}<div>${word(gap)}</div>`), say: w,
                    options: [...VOWELS], answer: v, ltr: true, keepOrder: true,
                    hint: `💡 לַחְצִי עַל 🔊 וְהַקְשִׁיבִי לַצְּלִיל בָּאֶמְצַע.<br>a = ${VOWEL_HE.a} · e = ${VOWEL_HE.e} · i = ${VOWEL_HE.i} · o = ${VOWEL_HE.o} · u = ${VOWEL_HE.u}`,
                    explain: `${pic} ${word(w)} – הַתְּנוּעָה הִיא ${word(v)}, ${VOWEL_HE[v]}.`
                };
            }
            if (Math.random() < 0.5) {
                // listening only – no picture
                const [w] = pick(VOWEL_WORDS);
                const v = vowelOf(w), gap = w.replace(v, '_');
                return {
                    q: 'הַקְשִׁיבִי 🔊 – אֵיזוֹ אוֹת תְּנוּעָה חֲסֵרָה?',
                    pic: big(word(gap)), say: w, listen: true,
                    options: [...VOWELS], answer: v, ltr: true, keepOrder: true,
                    hint: `💡 הַקְשִׁיבִי שׁוּב לַמִּלָּה וְהִתְרַכְּזִי בַּתְּנוּעָה.<br>a = ${VOWEL_HE.a} · e = ${VOWEL_HE.e} · i = ${VOWEL_HE.i} · o = ${VOWEL_HE.o} · u = ${VOWEL_HE.u}`,
                    explain: `${word(w)} – הַתְּנוּעָה הִיא ${word(v)}.`
                };
            }
            // which word has the vowel …?  (each option has a different vowel, so exactly one fits)
            const vs = sample(VOWELS.filter(v => VOWEL_WORDS.some(x => vowelOf(x[0]) === v)), 4);
            const target = vs[0];
            const opts = vs.map(v => pick(VOWEL_WORDS.filter(x => vowelOf(x[0]) === v))[0]);
            return {
                q: `בְּאֵיזוֹ מִלָּה יֵשׁ אֶת אוֹת הַתְּנוּעָה ${target}?`,
                pic: big(word(target)),
                options: opts, ltr: true,
                hint: `💡 קִרְאִי כָּל מִלָּה וְחַפְּשִׂי בָּהּ אֶת הָאוֹת ${word(target)}.<br>${word(target)} = ${VOWEL_HE[target]}`,
                explain: `${word(opts[0])} – יֵשׁ בָּהּ ${word(target)}.`
            };
        },

        // ===================== מספרים עד 10 =====================
        numbers(lv) {
            const n = rnd(1, 10), w = NUM[n - 1];
            if (lv === 1) return {
                q: 'אֵיךְ כּוֹתְבִים אֶת הַמִּסְפָּר בְּאַנְגְּלִית?',
                pic: big(word(String(n))), say: w, sayAfter: true,
                options: [w, ...sample(NUM, 3, [w])], ltr: true,
                hint: '💡 סִפְרִי בְּאַנְגְּלִית מֵהַהַתְחָלָה: one, two, three...',
                explain: `${word(String(n))} = ${word(w)}`
            };
            if (lv === 2) return {
                q: 'אֵיזֶה מִסְפָּר כָּתוּב כָּאן?',
                pic: big(word(w)), say: w,
                options: [String(n), ...sample(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], 3, [String(n)])], ltr: true,
                hint: '💡 סִפְרִי עַל הָאֶצְבָּעוֹת בְּאַנְגְּלִית עַד שֶׁמַּגִּיעִים לַמִּלָּה.',
                explain: `${word(w)} = ${word(String(n))}`
            };
            const p = pick(COUNT_PICS);
            return {
                q: 'כַּמָּה יֵשׁ? בַּחֲרִי אֶת הַמִּלָּה בְּאַנְגְּלִית:',
                pic: big(`<span class="count-pics">${p.repeat(n)}</span>`), say: w, sayAfter: true,
                options: [w, ...sample(NUM.filter((x, i) => Math.abs(i + 1 - n) <= 3), 3, [w])], ltr: true,
                hint: '💡 סִפְרִי אֶחָד-אֶחָד, וְאָז מִצְאִי אֶת הַמִּלָּה.',
                explain: `${p} × ${n} = ${word(w)}`
            };
        }
    };
})();
