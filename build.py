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
    ('學習與分析', '看懂 Big O、遞迴開銷與 Python 內建操作的真實成本', '打好基礎'),
    ('陣列與字串', '用雙指標、滑動視窗與前綴和減少重複掃描', '打好基礎'),
    ('雜湊', '用雜湊處理存在檢查、頻率計數與前綴狀態', '打好基礎'),
    ('鏈結串列', '練熟快慢指標、串列反轉與指標更新不變量', '選對結構'),
    ('堆疊與佇列', '處理括號與運算式解析、deque 以及單調結構', '選對結構'),
    ('樹與圖', '比較 DFS、BFS、二元搜尋樹與拓樸排序的適用時機', '選對結構'),
    ('堆積', '用 heapq 解決 Top K 問題與多路串流合併', '選對結構'),
    ('貪婪', '學會用交換論證驗證貪婪策略，或用反例推翻假設', '設計解法'),
    ('二分搜尋', '寫對二分搜尋邊界，並把單調判定用在答案空間', '設計解法'),
    ('回溯', '走過解空間樹的生成、剪枝條件與狀態復原', '設計解法'),
    ('動態規劃', '拆解狀態定義與轉移式，銜接記憶化搜尋與表格法', '設計解法'),
    ('面試工具箱', '整理實戰解題流程、常用模板與原創模擬練習', '整合與延伸'),
    ('進階補給', '補齊差分陣列、Trie、Union-Find 與最短路徑工具', '整合與延伸'),
    ('排序與選擇', '掌握穩定排序、分治概念，以及計數、桶排序與第 k 小元素', '排序、數學與字串'),
    ('數學與組合', '把因數分解、質數篩法與組合計數放進解題工具箱', '排序、數學與字串'),
    ('字串比對與索引', '用 KMP、字串雜湊、滾動雜湊與後綴陣列加速比對', '排序、數學與字串'),
    ('機率與取樣', '理解均勻洗牌、期望值計算、水塘取樣與拒絕取樣', '排序、數學與字串'),
    ('區間與有序集合', '用線段樹、Fenwick Tree 與平衡搜尋樹處理動態區間查詢', '進階結構與圖'),
    ('圖的連通與路徑', '串起最小生成樹、歐拉迴路、強／雙連通分量與最短路徑', '進階結構與圖'),
    ('幾何與掃描線', '以向量外積判斷方向，實作凸包與掃描線事件排序', '進階結構與圖'),
    ('設計與串流', '設計 LRU 快取、雙向串列、惰性迭代器與串流中位數', '設計與實作'),
    ('遊戲與不變量', '透過取石子賽局、Minimax 搜尋與奇偶不變量找出必勝策略', '設計與實作'),
    ('資料查詢與協作', '練習 SQL 查詢、Shell 文字處理、執行緒同步與互動評測', '設計與實作'),
    ('列舉、折半與模擬', '用折半搜尋縮減枚舉規模，並按時間推進事件模擬', '設計與實作'),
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

CHAPTERS.append(("AI 系統演算法", "實作 BPE 分詞、向量近鄰檢索、Online Softmax 與 Token 排程", "AI 工程"))
KEYWORDS.append("AI LLM tokenizer BPE vector retrieval exact top k ANN softmax FlashAttention continuous batching round robin token scheduling")

LABS = [
    ('two-pointers', '雙指標', '在排序好的陣列中，找出兩個相加等於目標值的元素索引。', 'chapter-02',
     [('array', '有序整數（2–12 個，逗號分隔）', '1, 3, 4, 6, 8, 11', 'text'), ('target', '目標總和', '10', 'number')],
     '只要答案存在，兩個索引就一定還在 [left, right] 區間裡；兩端相加太小時把 left 往右縮，太大時把 right 往左縮。', '時間複雜度 O(n)，只需 O(1) 額外空間。'),
    ('sliding-window', '滑動視窗', '在固定長度 k 的連續子陣列中，找出總和最大的一段。', 'chapter-02',
     [('array', '整數（1–12 個，可含負數）', '4, -2, 5, 1, -3, 6, 2', 'text'), ('k', '視窗長度 k', '3', 'number')],
     'sum 始終維持目前視窗內元素的總和；視窗往右滑一格時，只要減掉離開的元素、加上剛進來的元素即可。', '時間複雜度 O(n)、額外空間 O(1)；即使陣列含負數，固定長度視窗也一樣成立。'),
    ('binary-search', '二分搜尋', '找出第一個大於或等於 target 的位置（lower_bound）。', 'chapter-09',
     [('array', '有序整數（0–12 個；可留空）', '1, 3, 3, 3, 7, 9, 12', 'text'), ('target', 'target', '3', 'number')],
     '全程維持半開區間 [lo, hi)：lo 左邊的元素都小於 target，從 hi 開始往右（包含 hi 本身）都大於或等於 target。', '時間複雜度 O(log n)、額外空間 O(1)；遇到空陣列時直接回傳插入位置 0。'),
    ('bfs', '廣度優先搜尋', '在無向、無權圖中，算出起點到各個節點最少要走幾條邊。', 'chapter-06',
     [('edges', 'A–F 的邊（逗號分隔；可留空）', 'A-B, A-C, B-D, C-D, D-E, E-F', 'text'), ('start', '起點（A–F）', 'A', 'text')],
     '節點在第一次加入佇列時就標記為 visited。先進先出（FIFO）的順序能確保距離一層一層往外擴展，也不會重複排入同一個節點。', '一般 BFS 的時間複雜度為 O(V+E)、額外空間 O(V)；這個互動實驗固定使用 6 個節點。'),
    ('backtracking', '回溯與剪枝', '從 1 到 n 每個數字最多取一次，找出所有總和等於 target 的子集合。', 'chapter-10',
     [('n', 'n（1–6）', '4', 'number'), ('target', 'target（0–30）', '5', 'number')],
     '每一層遞迴決定下一個數字要選還是不選；退回上一層前，必須把 path 和目前的 sum 還原成進入前的狀態。', '最壞時間複雜度為 O(n·2ⁿ)（包含複製輸出的成本）；遞迴堆疊深度為 O(n)，另計儲存答案的空間。'),
    ('dp', '動態規劃', '每種硬幣都可以重複使用，算出湊出指定金額 amount 最少需要幾枚。', 'chapter-11',
     [('coins', '硬幣面額（1–6 個，正整數 1–20）', '1, 3, 4', 'text'), ('amount', 'amount（0–18）', '6', 'number')],
     'dp[s] 代表湊出金額 s 所需的最少硬幣數；計算時所依賴的 dp[s−coin] 都已經先算好，屬於更小的子問題。', '時間複雜度 O(amount × 硬幣種類數)、空間複雜度 O(amount)；表格顯示 ∞ 表示目前無法湊出該金額。'),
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
    replacements['STYLES'] += chr(10) + chr(10).join((source / name).read_text(encoding='utf-8') for name in ['training.css', 'home-navigation.css', 'growth-path.css', 'engineering-path.css', 'recall-practice.css', 'transfer-lab.css', 'learning-path.css', 'curriculum-labs.css', 'code-arena.css'])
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
