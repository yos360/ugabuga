"""Builds the library's books (public/books-data/<slug>.json) and their list (src/data/books/list.js) from list.psv.
Texts: Project Ben-Yehuda's public domain dump, https://github.com/projectbenyehuda/public_domain_dump (free to use, no permission needed).
A book enters only when its author AND its translator died before 1956 (70 years, Israeli law). Checked in Wikidata on 28.12.2026.
Run: git clone --depth 1 --filter=blob:none --no-checkout <dump> /tmp/pby && python3 -I scripts/books/ingest.py /tmp/pby"""
import csv, html, json, os, re, subprocess, sys
from html.parser import HTMLParser
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); DUMP = sys.argv[1]
strip = lambda s: re.sub('[\u0591-\u05af\u05b0-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7]', '', s)
cat = {r['ID']: r for r in csv.DictReader(open(f'{DUMP}/pseudocatalogue.csv', encoding='utf8'))}
rows = [l.rstrip('\n').split('|') for l in open(f'{HERE}/list.psv', encoding='utf8') if l.strip() and l[0] != '#']
def ids_of(spec):
    if spec == '*mishlei':
        r = [i for i, x in cat.items() if x['authors'].startswith('ברכיה הנקדן') and strip(x['title']).startswith('משל ')]
        return sorted(r, key=int)
    return [i for i in spec.split(',') if i.isdigit()]
want = sorted({f"html{cat[i]['path']}.html" for r in rows for i in ids_of(r[6])})
subprocess.run(['git', '-C', DUMP, '-c', 'gc.auto=0', 'checkout', 'HEAD', '--', *want], check=True)

class P(HTMLParser):
    """Blocks in reading order: ('h', level, text), ('p', text), ('b', text) for a paragraph that is all bold."""
    def __init__(s): super().__init__(); s.out = []; s.buf = ''; s.skip = 0; s.h = 0; s.body = 0; s.bold = 0; s.boldlen = 0; s.stack = []
    def flush(s, kind='p', level=0):
        t = re.sub(r'[ \t\r]+', ' ', s.buf); t = re.sub(r' *\n *', '\n', t).strip(); n = len(t.replace('\n', '')); b = s.boldlen; s.buf = ''; s.boldlen = 0
        if not t: return
        if kind == 'h': s.out.append(('h', level, t.replace('\n', ' ')))
        else: s.out.append(('b' if b >= n * .9 and n < 90 else 'p', 0, t))
    def handle_starttag(s, tag, attrs):
        a = dict(attrs)
        if tag == 'body': s.body += 1
        if tag in ('style', 'script', 'title', 'figure', 'figcaption') or (tag == 'a' and 'footnote' in (a.get('class') or '')) or (tag == 'div' and a.get('class') == 'footnotes'): s.skip += 1; s.stack.append(tag); return
        if s.skip: s.stack.append(tag) if tag not in ('br', 'img', 'hr', 'meta', 'link', 'input') else None; return
        if tag in ('p', 'blockquote', 'li', 'div', 'tr', 'table', 'ul', 'ol', 'hr'): s.flush()
        if re.fullmatch('h[1-6]', tag): s.flush(); s.h = int(tag[1])
        if tag == 'br':
            if s.buf.strip(): s.buf += '\x01'
            elif s.out and s.out[-1][0] != 'gap': s.out.append(('gap', 0, ''))
        if tag in ('strong', 'b'): s.bold += 1
        if tag == 'td': s.buf += ' '
    def handle_endtag(s, tag):
        if s.skip:
            if tag in s.stack:
                while s.stack:
                    t = s.stack.pop()
                    if t in ('style', 'script', 'title', 'figure', 'figcaption') or not s.stack: s.skip -= 1 if s.skip else 0
                    if t == tag: break
            if not s.stack: s.skip = 0
            return
        if re.fullmatch('h[1-6]', tag): s.flush('h', s.h); s.h = 0
        elif tag in ('p', 'blockquote', 'li', 'div', 'tr'): s.flush()
        if tag in ('strong', 'b'): s.bold = max(0, s.bold - 1)
    def handle_data(s, d):
        if s.skip or not s.body: return
        d = d.replace('\n', ' '); s.buf += d
        if s.bold: s.boldlen += len(d.strip())
def clean(t):
    t = t.replace('\x01', '\n').replace('\xa0', ' ').replace('\u200f', '').replace('\u200e', '').replace('\ufeff', '')
    t = re.sub(r'\[\d+\]|\{\d+\}', '', t); t = re.sub(r'[ \t]+', ' ', t); t = re.sub(r' *\n *', '\n', t); t = re.sub(r'\n{3,}', '\n\n', t)
    t = re.sub(r' ([,.;:!?])(?=\s|$)', r'\1', t)
    return t.strip()
JUNK = re.compile(r'\.(jpg|jpeg|png|gif)|^להאזנה|^לפסקת הפתיחה|פרויקט בן.יהודה|^\[?תמונה|^\W*$|^\*|^לקריאה|^איור')
WORDS = 'ראשון|ראשונה|שני|שניה|שנייה|שלישי|שלישית|רביעי|רביעית|חמישי|חמישית|ששי|שישי|שביעי|שמיני|תשיעי|עשירי'
VAL = {c: v for v, cs in ((1, 'א'), (2, 'ב'), (3, 'ג'), (4, 'ד'), (5, 'ה'), (6, 'ו'), (7, 'ז'), (8, 'ח'), (9, 'ט'), (10, 'י'), (20, 'כ'), (30, 'ל'), (40, 'מ'), (50, 'נ'), (60, 'ס')) for c in cs}
ORD = re.compile(rf'^(?:{WORDS})(?:\s*עשר(?:ה)?)?$')
def mark(t):
    """Is this short line only a chapter number? א / פרק ב' / חלק שלישי / IV / 12"""
    t = strip(t).strip(' .:׃)(–-'); m = re.match(r'^(פרק|מערכה|חלק|שיר|תמונה|מחזה|ספר)\s+(.+)$', t); word = bool(m); t = m[2].strip() if m else t
    if ORD.match(t): return word
    if re.fullmatch(r'[IVXL]{1,6}|\d{1,2}', t): return True
    t = re.sub(r"['\"׳״]", '', t); v = [VAL.get(c, 0) for c in t]
    return 0 < len(v) <= 2 and all(v) and (len(v) == 1 or (v[0] >= 10 and v[1] < 10) or t in ('טו', 'טז'))
def blocks(i):
    s = open(f"{DUMP}/html{cat[i]['path']}.html", encoding='utf8').read()
    s = re.split(r'<div class="footnotes"|<hr ?/?>\s*<ol>', s)[0]
    s = re.sub(r'<a[^>]*(?:class="(?:footnote|reversefootnote)"|href="#fn)[^>]*>.*?</a>', '', s, flags=re.S); s = re.sub(r'<br ?/?>\s*', '\x01', s); s = re.sub(r'<figure.*?</figure>|<img[^>]*>', '', s, flags=re.S)
    p = P(); p.feed(s); p.flush(); out = []
    for k, l, t in p.out:
        if k == 'gap': out.append((k, l, t)); continue
        t = clean(t.replace('**', '').replace('^', ''))
        if t and not JUNK.search(t): out.append((k, l, t))
    return out
nw = lambda ps: sum(len(p.split()) for p in ps)
def verse(b, kind):
    """Poems and plays come one line to a paragraph: join the lines of a stanza; in a play a speaker's name ('§name') opens a speech."""
    names = set()
    if kind == 'play':
        b = [('b', 0, t) if k == 'h' and not re.search('מחזה|מערכה|חלק|תמונה|נפשות|הקדמה|מכתב|דברי|פתיחה|שמות|אינטרמ|עליל|פרולוג|מבוא', strip(t)) else (k, l, t) for k, l, t in b if not strip(t).startswith('תם ')]
        c = {}
        for k, _, t in b:
            u = strip(t).strip(' .:')
            if k in 'pb' and '\n' not in t and 0 < len(u) < 22 and len(u.split()) <= 3 and not re.search('[?!,;]', u): c[u] = c.get(u, 0) + 1
        names = {u for u, n in c.items() if n >= 4}
    out = []; cur = []
    def end():
        nonlocal cur
        if cur: out.append(('p', 0, '\n'.join(cur)))
        cur = []
    for k, l, t in b:
        if k == 'gap' and kind == 'play' and cur and cur[0][0] == '§': continue
        if k == 'gap': end(); continue
        if k == 'h': end(); out.append((k, l, t)); continue
        if kind == 'play' and strip(t).strip(' .:') in names: end(); cur = ['§' + t.strip(' .:')]; continue
        if kind == 'play' and t[0] in '[(' and len(t) > 25: end(); out.append(('p', 0, t)); continue
        for n, st in enumerate(re.split(r'\n\n', t)):
            if n: end()
            cur += [re.sub(r'(?<=\D) \d{1,3}$', '', x) for x in st.split('\n') if x.strip()]
        if len(t) > 160 or (len(cur) >= 24 and re.search(r'[.!?]\W*$', cur[-1])): end()
    end()
    return out
def chapters(i, kind):
    b = blocks(i)
    b = verse(b, kind) if kind in ('poem', 'play') or (kind == 'fable' and not any(' / ' in t for _, _, t in b)) else [x for x in b if x[0] != 'gap']
    b = [(k, l, re.sub(r'\n{2,}', '\n', re.sub(r' / ', '\n', t) if t.count(' / ') > (0 if kind == 'fable' else 1) else t)) for k, l, t in b]
    title = strip(cat[i]['title'])
    if not any(k == 'h' for k, _, _ in b) or sum(k == 'h' for k, _, _ in b) < 2:
        m = [n for n, (k, _, t) in enumerate(b) if k != 'h' and len(t) < 40 and mark(t)]
        if len(m) >= 2: b = [('h', 2, t) if n in m else (k, l, t) for n, (k, l, t) in enumerate(b)]
    out = []; cur = {'title': '', 'paras': []}; pre = []
    def push():
        nonlocal cur
        if cur['paras']: out.append(cur)
        cur = {'title': '', 'paras': []}
    for k, l, t in b:
        if k == 'h':
            t = re.sub(r'\s+', ' ', t).strip(' .:')
            if cur['paras']: push()
            pre = [x for x in pre if x[0] < l] + [(l, t)]; cur['title'] = t
            if len(pre) > 1: cur['part'] = ' · '.join(x[1] for x in pre[:-1])
        else: cur['paras'].append(t)
    push()
    return out
def split_long(c, size=1700):
    """No headings at all: parts of about ten minutes, cut between paragraphs."""
    if len(c) != 1 or nw(c[0]['paras']) < size * 1.7: return c
    parts, cur, n = [], [], 0
    for p in c[0]['paras']:
        cur.append(p); n += len(p.split())
        if n >= size: parts.append(cur); cur, n = [], 0
    if cur: parts[-1].extend(cur) if n < 500 and parts else parts.append(cur)
    return [{'title': f'חלק {k + 1}', 'paras': p} for k, p in enumerate(parts)]
def split_big(ch, most=7000, size=3500):
    """A chapter of an hour or more is cut into sittings."""
    out = []
    for x in ch:
        if nw(x['paras']) <= most: out.append(x); continue
        parts, cur = [], []
        for p in x['paras']:
            cur.append(p)
            if nw(cur) >= size: parts.append(cur); cur = []
        if cur: parts[-1].extend(cur) if parts and nw(cur) < size / 3 else parts.append(cur)
        out += [{**x, 'title': f"{x['title']} ({k + 1} מתוך {len(parts)})" if len(parts) > 1 else x['title'], 'paras': p} for k, p in enumerate(parts)]
    return out
def merge_tiny(c, least=60):
    out = []
    for x in c:
        if out and nw(out[-1]['paras']) < least: # a motto or a list of names goes in front of the chapter it opens
            y = out.pop(); x = {**x, 'title': x['title'] or y['title'], 'paras': y['paras'] + x['paras']}
        out.append(x)
    if len(out) > 1 and nw(out[-1]['paras']) < least: y = out.pop(); out[-1]['paras'] += y['paras']
    return out
import shutil; shutil.rmtree(f'{ROOT}/public/books-data', ignore_errors=True); os.makedirs(f'{ROOT}/public/books-data'); lst = []; rep = []
for slug, title, author, ad, tr, td, spec, stage, kind, emoji, cur, blurb in rows:
    ids = ids_of(spec); single = len(ids) == 1 or slug in ('ee-hataalumot', 'batzefon-hadarom', 'alovei-hachaim'); ch = []
    for n, i in enumerate(ids):
        c = chapters(i, kind)
        if single:
            c = split_long(merge_tiny(c) if kind != 'poem' or len(c) > 30 else c)
            if len(ids) > 1: c = [{**x, 'part': f"כרך {'אבג'[n]}" + (f" · {x['part']}" if x.get('part') else '')} for x in c]
            ch += c
        else:
            t = re.sub(r'\s*\((?!נוסח).*?\)\s*$', '', cat[i]['title'].strip('[] .')).replace('\u00a0', ' ')
            paras = []
            for x in c:
                if x['title'] and len(c) > 1 and strip(x['title']) != strip(t): paras.append('## ' + x['title'])
                paras += x['paras']
            if paras and strip(paras[0]).strip(' .:') == strip(t).strip(' .:'): paras = paras[1:]
            if paras: ch.append({'title': t, 'paras': paras})
    for x in ch:
        if not x['title']: x['title'] = 'פתיחה' if len(ch) > 1 else title
    src = f"https://benyehuda.org/read/{ids[0]}"
    words = sum(nw(x['paras']) for x in ch)
    for x in ch:
        if strip(x['title']) == 'הנפשות' and nw(x['paras']) > 2000: x['title'] = 'המחזה'
    ch = split_big(ch)
    ch = [x for x in ch if 'תוכן הענ' not in strip(x['title'])]
    if len({x.get('part') for x in ch}) == 1: [x.pop('part', 0) for x in ch]
    if single and len({(x.get('part'), x['title']) for x in ch}) < len(ch) and not any(x.get('part') for x in ch): # the numbers start again: two parts without a heading
        part = 0; seen = set()
        for x in ch:
            if x['title'] in seen: part += 1; seen = set()
            seen.add(x['title']); x['part'] = f"חלק {'אבגדה'[min(part, 4)]}"

    json.dump({'slug': slug, 'kind': kind, 'source': src, 'chapters': ch}, open(f'{ROOT}/public/books-data/{slug}.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    lst.append({k: v for k, v in dict(slug=slug, title=title, author=author, died=int(ad), tr=tr, trDied=int(td or 0), stage=stage, kind=kind, emoji=emoji, school=cur, blurb=blurb, set=0 if single else 1, n=len(ch), min=max(1, round(words / 160))).items() if v})
    rep.append((slug, len(ch), words, os.path.getsize(f'{ROOT}/public/books-data/{slug}.json') // 1024, [x['title'][:28] for x in ch[:3]], min(nw(x['paras']) for x in ch), max(nw(x['paras']) for x in ch)))
open(f'{ROOT}/src/data/books/list.js', 'w', encoding='utf8').write('// Written by scripts/books/ingest.py from scripts/books/list.psv. Do not edit by hand.\nexport const BOOKS = [\n' + ''.join('  ' + json.dumps(b, ensure_ascii=False) + ',\n' for b in lst) + ']\n')
for r in rep: print(*r, sep=' | ')
print(len(lst), 'books', sum(b['n'] for b in lst), 'chapters', sum(r[2] for r in rep), 'words', sum(r[3] for r in rep) // 1024, 'MB')
