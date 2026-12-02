#!/usr/bin/env python3
"""Build a deterministic, standalone DSA textbook using Python's standard library."""
from __future__ import annotations
import argparse
import builtins
import html
import io
import json
import keyword
import re
import tokenize
from html.parser import HTMLParser
from pathlib import Path
import runpy

ROOT = Path(__file__).resolve().parent
runtime_script = runpy.run_path(str(ROOT / "tools" / "embed_python_runtime.py"))["runtime_script"]
CHAPTERS = [
    ('學習與分析', 'Big O、遞迴與 Python 的真實成本', '打好基礎'),
    ('陣列與字串', '雙指標、滑動視窗與前綴和', '打好基礎'),
    ('雜湊', '存在性、計數與前綴狀態', '打好基礎'),
    ('鏈結串列', '快慢指標、反轉與指標不變量', '選對結構'),
    ('堆疊與佇列', '解析、deque 與單調結構', '選對結構'),
    ('樹與圖', 'DFS、BFS、BST 與拓樸排序', '選對結構'),
    ('堆積', 'heapq、Top K 與串流合併', '選對結構'),
    ('貪婪', '交換論證、排序與反例', '設計解法'),
    ('二分搜尋', '邊界、答案空間與單調判定', '設計解法'),
    ('回溯', '生成、剪枝與狀態復原', '設計解法'),
    ('動態規劃', '狀態、轉移、記憶化與填表', '設計解法'),
    ('面試工具箱', '解題流程、模板與原創模擬題', '整合與延伸'),
    ('進階補給', '差分、Trie、Union-Find 與最短路徑', '整合與延伸'),
    ('排序與選擇', '穩定排序、分治、計數、桶與第 k 小', '排序、數學與字串'),
    ('數學與組合', '因數、質數、計數與組合數', '排序、數學與字串'),
    ('字串比對與索引', 'KMP、雜湊、滾動雜湊與後綴陣列', '排序、數學與字串'),
    ('機率與取樣', '洗牌、期望值、水塘與拒絕取樣', '排序、數學與字串'),
    ('區間與有序集合', '線段樹、Fenwick Tree 與平衡搜尋樹', '進階結構與圖'),
    ('圖的連通與路徑', '生成樹、Euler、SCC、雙連通與最短路', '進階結構與圖'),
    ('幾何與掃描線', '方向、凸包與事件順序', '進階結構與圖'),
    ('設計與串流', 'LRU、雙向串列、迭代器與中位數', '設計與實作'),
    ('遊戲與不變量', '取石子、Minimax 與奇偶推理', '設計與實作'),
    ('資料查詢與協作', 'SQL、Shell、執行緒與互動評測', '設計與實作'),
    ('列舉、折半與模擬', '縮小搜尋量，推進事件狀態', '設計與實作'),
]

KEYWORDS = [
    'Big O recursion complexity Python',
    'array arrays string strings two pointers sliding window prefix sum',
    'hash hashing map set counting longest substring unique sliding window last position',
    'linked list fast slow reverse dummy',
    'stack queue deque monotonic',
    'tree graph DFS BFS BST visited topological sort Kahn DAG indegree',
    'heap heapq top k merge',
    'greedy exchange sorting',
    'binary search lower_bound upper_bound bisect',
    'backtracking pruning undo',
    'dynamic programming DP memoization tabulation',
    'interview template complexity',
    'difference array trie bit intervals modular Dijkstra union find disjoint set DSU',
    'sorting stable insertion merge sort counting sort bucket sort radix sort quickselect divide conquer inversions',
    'math number theory gcd sieve prime combinatorics pascal factorial',
    'string matching KMP rolling hash hash function suffix array',
    'randomized probability statistics reservoir sampling rejection sampling shuffle expectation',
    'segment tree binary indexed tree Fenwick ordered set AVL balanced BST',
    'minimum spanning tree Kruskal Eulerian circuit strongly connected component biconnected component Bellman Ford zero one BFS shortest path',
    'geometry convex hull cross product sweep line',
    'design doubly linked list iterator data stream LRU median',
    'game theory minimax brainteaser parity invariant',
    'database SQL shell concurrency interactive oracle lock condition',
    'enumeration meet in the middle simulation event',
]

CHAPTERS.append(("AI 系統演算法", "BPE、向量近鄰、Online Softmax、Token 排程", "AI 工程"))
KEYWORDS.append("AI LLM tokenizer BPE vector retrieval exact top k ANN softmax FlashAttention continuous batching round robin token scheduling")

LABS = [
    ('two-pointers', '雙指標', '找出有序陣列中總和等於目標的一組索引。', 'chapter-02',
     [('array', '有序整數（2–12 個，逗號分隔）', '1, 3, 4, 6, 8, 11', 'text'), ('target', '目標總和', '10', 'number')],
     '若答案存在，兩個索引都在 [left, right] 內。兩端總和太小就排除 left，太大就排除 right。', 'O(n) 時間、O(1) 額外空間。'),
    ('sliding-window', '滑動視窗', '固定長度 k 的連續子陣列，哪一段總和最大？', 'chapter-02',
     [('array', '整數（1–12 個，可含負數）', '4, -2, 5, 1, -3, 6, 2', 'text'), ('k', '視窗長度 k', '3', 'number')],
     'sum 永遠等於目前視窗內元素總和；移動時只減掉離開者、加上進入者。', 'O(n) 時間、O(1) 額外空間；負數也適用固定長度視窗。'),
    ('binary-search', '二分搜尋', '尋找第一個大於或等於 target 的位置（lower_bound）。', 'chapter-09',
     [('array', '有序整數（0–12 個；可留空）', '1, 3, 3, 3, 7, 9, 12', 'text'), ('target', 'target', '3', 'number')],
     '使用半開區間 [lo, hi)；lo 左側一定小於 target，hi 右側（含 hi）一定不小於 target。', 'O(log n) 時間、O(1) 額外空間；空陣列回傳插入位置 0。'),
    ('bfs', '廣度優先搜尋', '在無向、無權圖上找出起點到各節點的最少邊數。', 'chapter-06',
     [('edges', 'A–F 的邊（逗號分隔；可留空）', 'A-B, A-C, B-D, C-D, D-E, E-F', 'text'), ('start', '起點（A–F）', 'A', 'text')],
     '節點第一次入列就標記 visited。FIFO 保證距離按層增加，不重複入列。', '原 BFS 為 O(V+E) 時間、O(V) 額外空間；本圖固定 6 個節點。'),
    ('backtracking', '回溯與剪枝', '從 1…n 各取最多一次，列出總和等於 target 的子集合。', 'chapter-10',
     [('n', 'n（1–6）', '4', 'number'), ('target', 'target（0–30）', '5', 'number')],
     '每一層決定下一個數字選或不選；返回上一層前，必須把 path 與 sum 還原。', '最壞 O(n·2ⁿ) 含輸出複製；遞迴路徑 O(n)，另計答案空間。'),
    ('dp', '動態規劃', '每種硬幣可用不限次，湊出 amount 所需的最少硬幣數。', 'chapter-11',
     [('coins', '硬幣面額（1–6 個，正整數 1–20）', '1, 3, 4', 'text'), ('amount', 'amount（0–18）', '6', 'number')],
     'dp[s] 是湊出總額 s 的最少硬幣數；每個依賴 dp[s−coin] 都是已經完成的更小狀態。', 'O(amount × 面額數) 時間、O(amount) 空間；∞ 表示目前無法湊出。'),
]

class ChapterParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.articles = []
        self.headings = []
        self.ids = []
        self.refs = []
        self.current = None
        self.forbidden = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            self.ids.append(attrs['id'])
        if attrs.get('href', '').startswith('#'):
            self.refs.append(attrs['href'][1:])
        if tag == 'article':
            self.articles.append(attrs)
        if tag == 'h3':
            self.current = {'id': attrs.get('id'), 'text': ''}
        if tag in ('script', 'iframe', 'html', 'head', 'body'):
            self.forbidden.append(tag)
    def handle_data(self, data):
        if self.current is not None:
            self.current['text'] += data
    def handle_endtag(self, tag):
        if tag == 'h3' and self.current is not None:
            self.headings.append(self.current)
            self.current = None


def highlight_python(code: str) -> str:
    """Color Python tokens while preserving the exact text and whitespace."""
    tokens = list(tokenize.generate_tokens(io.StringIO(code).readline))
    line_offsets = [0] + [match.end() for match in re.finditer('\n', code)]
    builtin_names = set(dir(builtins))
    output, cursor = [], 0
    for index, token in enumerate(tokens):
        kind, value = token.type, token.string
        style = None
        if kind == tokenize.COMMENT:
            style = 'comment'
        elif kind == tokenize.STRING or tokenize.tok_name[kind].startswith('FSTRING_'):
            style = 'string'
        elif kind == tokenize.NUMBER:
            style = 'number'
        elif kind == tokenize.OP:
            style = 'punctuation' if value in '()[]{}:.,;' else 'operator'
        elif kind == tokenize.NAME:
            previous = tokens[index - 1].string if index else ''
            following = tokens[index + 1].string if index + 1 < len(tokens) else ''
            if value in ('True', 'False', 'None'):
                style = 'constant'
            elif keyword.iskeyword(value):
                style = 'keyword'
            elif previous == 'def':
                style = 'function'
            elif previous == 'class' or value[:1].isupper():
                style = 'class-name'
            elif previous == '@':
                style = 'decorator'
            elif value in builtin_names:
                style = 'builtin'
            elif following == '(':
                style = 'function'
        if style is None:
            continue
        start = line_offsets[token.start[0] - 1] + token.start[1]
        end = line_offsets[token.end[0] - 1] + token.end[1]
        output.append(html.escape(code[cursor:start]))
        output.append(f'<span class="token {style}">{html.escape(code[start:end])}</span>')
        cursor = end
    output.append(html.escape(code[cursor:]))
    return ''.join(output)


def highlight_code_blocks(content: str) -> str:
    def render(match):
        code = html.unescape(match.group(2))
        try:
            highlighted = highlight_python(code)
        except (tokenize.TokenError, IndentationError) as error:
            raise ValueError(f'Python 程式碼無法上色：{error}') from error
        return match.group(1) + highlighted + match.group(3)
    return re.sub(r'(<pre><code class="language-python">)(.*?)(</code></pre>)',
                  render, content, flags=re.DOTALL)


def lab_markup():
    blocks = []
    for i, (key, title, question, chapter, fields, invariant, cost) in enumerate(LABS, 1):
        controls = []
        for name, label, value, typ in fields:
            step = 'step="1"' if typ == 'number' else ''
            controls.append(f'<label for="{key}-{name}">{html.escape(label)}<input id="{key}-{name}" name="{name}" type="{typ}" value="{html.escape(value)}" autocomplete="off" {step}></label>')
        form = ''.join(controls)
        blocks.append(f'''<section class="algorithm-lab" id="lab-{key}" data-lab="{key}" aria-labelledby="{key}-title">
<div class="lab-heading"><span class="lab-number">{i:02}</span><div><h3 id="{key}-title">{title}</h3><p>{question}</p></div><a href="#{chapter}" class="lab-chapter-link">讀相關章節</a></div>
<form class="lab-inputs js-only" novalidate>{form}<button type="submit" class="button secondary">套用輸入</button><p class="lab-error" role="alert" hidden></p></form>
<div class="lab-controls js-only"><button type="button" data-action="prev" aria-label="{title}上一步">上一步</button><button type="button" data-action="next" aria-label="{title}下一步">下一步 <span aria-hidden="true">→</span></button><button type="button" data-action="reset" aria-label="{title}重新開始">重新開始</button><span class="lab-step" aria-live="off"></span></div>
<div class="lab-stage js-only"><div class="lab-visual" aria-label="{title}目前狀態"></div><dl class="lab-vars"></dl><p class="lab-explanation" role="status" aria-live="polite" aria-atomic="true"></p></div>
<div class="lab-principle"><strong>不變量</strong><p>{invariant}</p><small>{cost}</small></div>
<noscript><p class="lab-noscript">啟用 JavaScript 即可逐步操作本實驗。先<a href="#{chapter}">閱讀章節中的完整步驟、圖解與 Python 範例</a>。</p></noscript>
</section>''')
    return '\n'.join(blocks)



def category_catalog(source):
    order = json.loads((source / 'category-order.json').read_text(encoding='utf-8'))
    entries = []
    for path in sorted(source.glob('categories-*.json')):
        entries.extend(json.loads(path.read_text(encoding='utf-8')))
    names = [entry['name'] for entry in entries]
    if len(names) != len(set(names)):
        raise ValueError('類別索引含有重複名稱')
    if set(names) != set(order) or len(order) != len(set(order)):
        missing = sorted(set(order) - set(names))
        extra = sorted(set(names) - set(order))
        raise ValueError(f'類別對照不完整；缺少 {missing}，多出 {extra}')
    by_name = {entry['name']: entry for entry in entries}
    entries = [by_name[name] for name in order]
    groups = {}
    for entry in entries:
        groups.setdefault(entry['group'], []).append(entry)
    blocks = []
    for index, (group, items) in enumerate(groups.items(), 1):
        links = []
        for item in items:
            keywords = item['name'] + ' ' + item['label']
            links.append(f'<li data-group="{html.escape(group)}" data-keywords="{html.escape(keywords)}"><a class="category-link" href="#{html.escape(item["lesson"])}" data-category="{html.escape(item["name"])}"><strong lang="en">{html.escape(item["name"])}</strong><span>{html.escape(item["label"])}</span></a><a class="category-experiment js-only" href="#{html.escape(item["lesson"])}" data-category-experiment="{html.escape(item["name"])}" data-category-model="{html.escape(item["model"])}" aria-label="{html.escape(item["label"])}互動圖解">互動 <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 9 6-9 6z"/></svg></a></li>')
        blocks.append(f'<section class="category-group" aria-labelledby="category-group-{index}"><h3 id="category-group-{index}">{html.escape(group)}</h3><ul class="category-grid">{"".join(links)}</ul></section>')
    return entries, '\n'.join(blocks)



def standalone_lesson(title, fragment):
    """Keep exported lessons readable when opened directly outside the reader."""
    title = html.escape(title)
    return (
        '<!doctype html>\n<html lang="zh-Hant"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        '<title>' + title + '</title><style>\n'
        ':root{color-scheme:light dark;--paper:#fbfaf7;--ink:#24322f;--muted:#53655f;'
        '--line:#d7dfd8;--tint:#edf2ed;--link:#17685d;'
        'font-family:system-ui,"Noto Sans TC","Microsoft JhengHei",sans-serif}\n'
        '*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);'
        'font-size:18px;line-height:1.85;overflow-wrap:anywhere}'
        'main{max-width:900px;margin:0 auto;padding:48px 28px 80px}'
        'h1,h2,h3,h4{line-height:1.45;color:var(--ink);scroll-margin-top:24px}'
        'h1{font-size:clamp(1.9rem,5vw,2.6rem);margin:0 0 32px}'
        'h2{margin:48px 0 22px;font-size:1.6rem}h3{margin-top:38px;font-size:1.3rem}'
        'h4{margin-top:28px;font-size:1.08rem}p,ul,ol{margin:0 0 22px}'
        'li{margin:10px 0}a{color:var(--link);text-underline-offset:3px}'
        'a:focus-visible,summary:focus-visible{outline:3px solid var(--link);outline-offset:4px}'
        'code{font:0.9em/1.7 Consolas,monospace;background:var(--tint);padding:2px 5px;'
        'border-radius:4px;overflow-wrap:anywhere}'
        'pre{max-width:100%;overflow:auto;padding:18px;background:var(--tint);'
        'border:1px solid var(--line);border-radius:6px;line-height:1.65}'
        'pre code{padding:0;background:none;overflow-wrap:normal;word-break:normal}'
        'table{display:block;max-width:100%;overflow-x:auto;border-collapse:collapse;'
        'margin:26px 0;font-size:0.93rem}'
        'th,td{min-width:8rem;padding:12px 16px;text-align:left;vertical-align:top;'
        'border:1px solid var(--line)}th{background:var(--tint)}'
        'details{margin:24px 0;padding:16px 20px;border:1px solid var(--line);border-radius:6px}'
        'summary{cursor:pointer;font-weight:600}details[open]>summary{margin-bottom:16px}'
        'blockquote{margin:24px 0;padding:12px 20px;border-left:3px solid var(--link);'
        'color:var(--muted)}img,svg,video{max-width:100%;height:auto}'
        '@media(max-width:600px){body{font-size:17px}main{padding:28px 20px 56px}'
        'h2{font-size:1.4rem}th,td{min-width:6rem;padding:10px 12px}'
        'ul,ol{padding-left:24px}pre{padding:14px}}'
        '@media(prefers-color-scheme:dark){:root{--paper:#17211e;--ink:#e4eee7;'
        '--muted:#b5c6bd;--line:#3b5046;--tint:#223229;--link:#91d6bb}}'
        '@media print{body{background:white;color:black;font-size:11pt}'
        'main{max-width:none;padding:0}pre,table{overflow:visible}a{color:inherit}}\n'
        '</style></head><body><main><h1>' + title + '</h1>\n'
        + fragment + '\n</main></body></html>\n'
    )


def engineering_assets(root, course):
    """Embed project lessons and source downloads in the offline reader."""
    import base64
    import io
    import zipfile
    base = root / 'practice' / 'engineering'
    order = {'runtime': 0, 'codebase': 1, 'raft_kv': 0, 'production_service': 1, 'ml_systems': 2, 'career': 10}
    paths = sorted([*base.glob('*/metadata.json'), *(root / 'practice' / 'capstones').glob('*/metadata.json')], key=lambda p: (order.get(p.parent.name, 9), p.parent.name))
    modules, sections, links = [], [], []
    for path in paths:
        item = json.loads(path.read_text(encoding='utf-8'))
        identifier = item['id']
        if any(m['id'] == identifier for m in modules):
            raise ValueError('工程專題 id 重複: ' + identifier)
        lesson = (path.parent / 'lesson.html').read_text(encoding='utf-8')
        prefix = 'eng-content-' + identifier + '-'
        lesson = re.sub(r'\bid="([^"]+)"', lambda m: 'id="' + prefix + m.group(1) + '"', lesson)
        lesson = re.sub(r'href="#([^"]+)"', lambda m: 'href="#' + prefix + m.group(1) + '"', lesson)
        archive = io.BytesIO()
        with zipfile.ZipFile(archive, 'w', compression=zipfile.ZIP_DEFLATED) as bundle:
            for file in sorted(path.parent.rglob('*')):
                if not file.is_file() or any(part in ('__pycache__', '.venv', 'outputs', 'runs', 'logs') for part in file.relative_to(path.parent).parts):
                    continue
                if file.suffix.lower() not in ('.py', '.md', '.json', '.html', '.toml', '.yaml', '.yml', '.txt', '.sh', '.ps1', '.csv', '.cu', '.cuh') and file.name not in ('Dockerfile', 'Makefile'):
                    continue
                info = zipfile.ZipInfo(str(Path(identifier) / file.relative_to(path.parent)).replace('\\', '/'), (2026, 1, 1, 0, 0, 0))
                info.compress_type = zipfile.ZIP_DEFLATED
                content = (standalone_lesson(item['title'], file.read_text(encoding='utf-8')).encode('utf-8')
                           if file == path.parent / 'lesson.html' else file.read_bytes())
                bundle.writestr(info, content)
        encoded = base64.b64encode(archive.getvalue()).decode('ascii')
        title = html.escape(item['title'])
        links.append('<li><a href="#eng-reading-' + identifier + '">' + title + '</a></li>')
        sections.append('<section class="eng-reading-unit" id="eng-reading-' + identifier + '"><h2>' + title + '</h2>'
            '<div class="eng-reading-actions"><a href="#engineering-path" class="js-only">回工程實戰</a>'
            '<a id="eng-download-' + identifier + '" href="data:application/zip;base64,' + encoded + '" download="' + identifier + '.zip">下載專案 ZIP</a></div>'
            '<div class="eng-lesson" id="eng-lesson-' + identifier + '">' + lesson + '</div></section>')
        modules.append(item)
    reading = '<section id="engineering-reading" class="engineering-reading"><h2>工程實戰教學</h2><nav aria-label="工程實戰教材"><ul>' + ''.join(links) + '</ul></nav>' + ''.join(sections) + '</section>'
    data = json.dumps({'course': course, 'modules': modules}, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
    return reading, 'window.EngineeringData=' + data + ';\n'

def build(root: Path = ROOT, output: Path | None = None):
    output = output or root / 'index.html'
    missing = [f'{i:02}.html' for i in range(1, len(CHAPTERS) + 1) if not (root / 'chapters' / f'{i:02}.html').is_file()]
    if missing:
        raise ValueError('無法建置：缺少 chapters/' + ', chapters/'.join(missing))
    all_ids = set()
    all_refs = []
    contents, meta, sidebar, cards = [], [], [], []
    previous_group = None
    for i, (short, description, group) in enumerate(CHAPTERS, 1):
        path = root / 'chapters' / f'{i:02}.html'
        content = path.read_text(encoding='utf-8')
        parser = ChapterParser()
        parser.feed(content)
        chapter_id = f'chapter-{i:02}'
        if len(parser.articles) != 1 or parser.articles[0].get('id') != chapter_id:
            raise ValueError(f'{path.name}: 必須恰有一個 article，id 為 {chapter_id}')
        if parser.forbidden:
            raise ValueError(f'{path.name}: 不可包含 {parser.forbidden}')
        if any(not h['id'] for h in parser.headings):
            raise ValueError(f'{path.name}: 每個 h3 都需要穩定的 id')
        for identifier in parser.ids:
            if identifier in all_ids:
                raise ValueError(f'重複 id: {identifier}')
            all_ids.add(identifier)
        all_refs.extend(parser.refs)
        title = parser.articles[0].get('data-title', short)
        meta.append({'id': chapter_id, 'number': f'{i:02}', 'title': title, 'short': short, 'keywords': KEYWORDS[i - 1], 'topics': parser.headings})
        contents.append(highlight_code_blocks(content))
        if group != previous_group:
            sidebar.append(f'<li class="nav-group">{group}</li>')
            previous_group = group
        sidebar.append(f'<li><a class="chapter-link" data-chapter="{chapter_id}" href="#{chapter_id}"><span class="chapter-number">{i:02}</span><span>{html.escape(short)}</span><span class="nav-done" aria-hidden="true"></span></a></li>')
        cards.append(f'<li><a href="#{chapter_id}"><span class="map-number">{i:02}</span><span class="map-content"><strong>{html.escape(short)}</strong><span class="map-summary">{html.escape(description)}</span></span><span class="map-arrow" aria-hidden="true">→</span></a></li>')
    source = root / 'source'
    categories, category_html = category_catalog(source)
    replacements = {'STYLES': '\n'.join((source / filename).read_text(encoding='utf-8') for filename in ('styles.css', 'labs-interactive.css', 'reader.css', 'topic-labs.css', 'exploration-studio.css')), 'APP_JS': (source / 'app.js').read_text(encoding='utf-8'), 'READER_JS': (source / 'reader.js').read_text(encoding='utf-8'), 'LABS_JS': (source / 'labs.js').read_text(encoding='utf-8'), 'CHAPTERS': '\n'.join(contents), 'CHAPTER_META': json.dumps(meta, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c'), 'SIDEBAR': '\n'.join(sidebar), 'CHAPTER_MAP': '\n'.join(cards), 'LABS': lab_markup(), 'TOPIC_COUNT': str(sum(len(ch['topics']) for ch in meta))}
    replacements.update({
        'CHAPTER_COUNT': str(len(CHAPTERS)),
        'CATEGORY_COUNT': str(len(categories)),
        'CATEGORIES': category_html,
        'CATEGORY_META': json.dumps(categories, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c'),
        'MODEL_JS': '\n'.join(path.read_text(encoding='utf-8') for path in sorted(source.glob('models-*.js'))),
        'TOPIC_LABS_JS': (source / 'topic-labs.js').read_text(encoding='utf-8'),
        'CATEGORY_JS': (source / 'category-ui.js').read_text(encoding='utf-8'),
        'EXPLORATION_STUDIO_JS': (source / 'exploration-studio.js').read_text(encoding='utf-8'),
    })
    replacements.update({
        'TRAINING_HTML': (source / 'training.html').read_text(encoding='utf-8').replace('<!-- ADVANCED_PANE -->', (source / 'transfer-lab.html').read_text(encoding='utf-8')),
        'TRAINING_JS': chr(10).join((source / name).read_text(encoding='utf-8') for name in ['training-core.js', 'practice-data.js', 'recall-practice.js', 'curriculum-labs.js', 'progress-transfer.js', 'learning-path.js', 'course-sync.js', 'arena-evaluation.js', 'arena-projects.js', 'arena-python.js', 'code-arena.js', 'transfer-projects.js', 'transfer-lab.js', 'engineering-path.js', 'growth-data.js', 'growth-path.js', 'learning-extensions.js', 'training-ui.js']),
    })
    replacements['STYLES'] += chr(10) + chr(10).join((source / name).read_text(encoding='utf-8') for name in ['training.css', 'growth-path.css', 'engineering-path.css', 'recall-practice.css', 'transfer-lab.css', 'learning-path.css', 'curriculum-labs.css', 'code-arena.css'])
    engineering_reading, engineering_data = engineering_assets(root, 'dsa')
    replacements['ENGINEERING_READING'] = engineering_reading
    replacements['TRAINING_JS'] = engineering_data + replacements['TRAINING_JS']
    rendered = (source / 'shell.html').read_text(encoding='utf-8').replace('</body>', runtime_script(root) + '</body>')
    for key, value in replacements.items():
        rendered = rendered.replace('{{' + key + '}}', value)
    if re.search(r'\{\{[A-Z_]+\}\}', rendered):
        raise ValueError('有未替換的建置變數')
    # Validate final unique IDs and internal links, including shell + chapters.
    final = ChapterParser()
    final.feed(rendered)
    ids = set()
    for identifier in final.ids:
        if identifier in ids:
            raise ValueError(f'整合後 id 重複: {identifier}')
        ids.add(identifier)
    broken = sorted({ref for ref in final.refs if ref and ref not in ids})
    if broken:
        raise ValueError('無效的內部連結: ' + ', '.join(broken))
    with output.open('w', encoding='utf-8', newline='\n') as stream:
        stream.write(rendered)
    return {'categories': len(categories), 'chapters': len(meta), 'topics': sum(len(ch['topics']) for ch in meta), 'bytes': output.stat().st_size, 'path': str(output)}

if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--root', type=Path, default=ROOT)
    cli.add_argument('--output', type=Path)
    args = cli.parse_args()
    try:
        result = build(args.root.resolve(), args.output)
    except (ValueError, OSError) as error:
        cli.exit(1, str(error) + '\n')
    print(json.dumps(result, ensure_ascii=False))
