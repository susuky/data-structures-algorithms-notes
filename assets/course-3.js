(function(root,factory){const models=factory();if(typeof module==='object'&&module.exports)module.exports=models;else root.TopicModels=Object.assign(root.TopicModels||{},models);})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const field=(name,label,value,type='text')=>({name,label,value,type});
const preset=(label,values)=>({label,values});
const row=(label,cells)=>({label,cells});
const frame=(title,explanation,rows=[],vars={},extra={})=>JSON.parse(JSON.stringify({title,explanation,rows,vars,...extra}));
function int(x,min,max){if(String(x).trim()===''||!Number.isInteger(Number(x))||Number(x)<min||Number(x)>max)throw new Error('請輸入 '+min+'–'+max+' 的整數');return Number(x);}
function nums(s,min,max){if(!String(s).trim())throw new Error('請輸入數字');const a=String(s).split(',').map(x=>int(x,min,max));if(a.length>12)throw new Error('最多 12 個數字');return a;}
function points(s){const a=String(s).split(';').map(p=>nums(p,-20,20));if(a.length>10||a.some(p=>p.length!==2))throw new Error('請輸入最多 10 個二維座標，以分號分隔');return a;}
function compareCodePoints(a,b){const x=Array.from(a),y=Array.from(b);for(let i=0;i<Math.min(x.length,y.length);i++){const d=x[i].codePointAt(0)-y[i].codePointAt(0);if(d)return d;}return x.length-y.length;}
function comparePairKeys(a,b){const x=JSON.parse(a),y=JSON.parse(b);return compareCodePoints(x[0],y[0])||compareCodePoints(x[1],y[1]);}
const fixed=x=>x.toFixed(6);
return {
'ai-bpe':{title:'BPE 合併',inputs:[field('text','文字（1–24 個字元）','banana'),field('merges','合併輪數',4,'number')],presets:[preset('banana',{text:'banana',merges:4}),preset('重疊 pair',{text:'aaa',merges:2}),preset('相同頻率',{text:'ababac',merges:3})],run(input){let t=Array.from(String(input.text)),n=int(input.merges,0,12);if(!t.length||t.length>24)throw new Error('文字需為 1–24 個字元');const frames=[frame('起始','先拆成單字元 token。',[row('Tokens',t)],{輪數:0})];for(let step=0;step<n&&t.length>1;step++){const pairs=new Map();for(let i=0;i<t.length-1;i++){const p=JSON.stringify([t[i],t[i+1]]);pairs.set(p,(pairs.get(p)||0)+1);}const list=[...pairs].sort((a,b)=>b[1]-a[1]||comparePairKeys(a[0],b[0]));const [a,b]=JSON.parse(list[0][0]);frames.push(frame('計數','挑出出現最多次的 pair，平手就按字典序排在前面。',[row('Tokens',t)],{選擇:a+' + '+b},{table:{columns:['Pair','頻率'],rows:list.map(([p,c])=>[JSON.parse(p).join(' + '),c])}}));let next=[];for(let i=0;i<t.length;i++){if(t[i]===a&&t[i+1]===b){next.push(a+b);i++;}else next.push(t[i]);}t=next;frames.push(frame('合併第 '+(step+1)+' 輪','從左到右依序合併（同一個字元不重複合併）。',[row('Tokens',t)],{輪數:step+1,數量:t.length}));}return frames;}},
'ai-nearest':{title:'精確向量 Top-K',inputs:[field('points','座標 x,y；以半形分號分隔','0,0;2,2;3,3;1,3;4,1'),field('query','查詢 x,y','2,2'),field('k','K',3,'number')],presets:[preset('鄰近查詢',{points:'0,0;2,2;3,3;1,3;4,1',query:'2,2',k:3}),preset('平手',{points:'1,0;-1,0;0,1',query:'0,0',k:2})],run(input){const p=points(input.points),q=nums(input.query,-20,20),k=int(input.k,1,p.length);if(q.length!==2)throw new Error('查詢需為二維座標');let best=[],frames=[frame('起始','逐一算每個向量到查詢點的距離，最多保留 K 個最近候選。',[row('點',p.map((x,i)=>i+': ('+x.join(',')+')'))],{K:k})];for(let i=0;i<p.length;i++){const d=p[i].reduce((s,x,j)=>s+(x-q[j])**2,0);best=[...best,{i,d}].sort((a,b)=>a.d-b.d||a.i-b.i).slice(0,k);frames.push(frame('掃描點 '+i,'距離平方是 '+d+'，重新排序後保留最接近的 K 個。',[row('候選索引',best.map(x=>x.i))],{已掃描:i+1},{table:{columns:['點','距離平方'],rows:best.map(x=>[x.i,x.d])}}));}return frames;}},
'ai-softmax':{title:'Online Softmax',inputs:[field('scores','整數分數（逗號分隔）','1000,1001,1002')],presets:[preset('大分數',{scores:'1000,1001,1002'}),preset('最大值先到',{scores:'1002,1001,1000'}),preset('同分',{scores:'5,5,5'})],run(input){const a=nums(input.scores,-10000,10000);let m=-Infinity,z=0;const frames=[frame('起始','還沒讀入任何分數。',[row('Scores',a)],{m:'−∞',z:0})];for(let i=0;i<a.length;i++){let x=a[i],n=Math.max(m,x);z=z*Math.exp(m-n)+Math.exp(x-n);m=n;frames.push(frame('讀取 '+x,'換成目前的最大值當基準，同步調整累積分母。',[row('已讀',a.slice(0,i+1))],{m,z:fixed(z)}));}frames.push(frame('機率','算出每個位置的 exp(score − m) / z，全部加起來會接近 1。',[row('機率',a.map(x=>fixed(Math.exp(x-m)/z)))],{m,z:fixed(z)}));return frames;}},
'ai-schedule':{title:'Token round-robin',inputs:[field('lengths','輸出 token 數（逗號分隔）','5,2,4'),field('budget','每輪 token 預算',2,'number')],presets:[preset('短長混合',{lengths:'5,2,4',budget:2}),preset('有空請求',{lengths:'0,1,0,3',budget:4}),preset('單 token 預算',{lengths:'3,2,1',budget:1})],run(input){const a=nums(input.lengths,0,12),b=int(input.budget,1,12),q=a.map((n,i)=>({i,n})).filter(x=>x.n);let step=0,total=0;const frames=[frame('起始','只把還有 token 要輸出的請求放進佇列。',[row('活躍佇列',q.map(x=>x.i+': '+x.n))],{已生成:0})];while(q.length){let batch=[],count=Math.min(b,q.length);for(let j=0;j<count;j++){const x=q.shift();batch.push(x.i);if(--x.n>0)q.push(x);}total+=batch.length;frames.push(frame('第 '+(++step)+' 輪','每個被選中的請求各輸出 1 個 token，還沒印完的就排回佇列尾端。',[row('本輪請求',batch),row('活躍佇列',q.map(x=>x.i+': '+x.n))],{已生成:total,活躍:q.length}));}return frames;}}
};});

(function (root) {
  'use strict';
  const models = {};
  const copy = value => JSON.parse(JSON.stringify(value));
  const field = (name, label, value, type = 'text') => ({name, label, value, type});
  const preset = (label, values) => ({label, values});
  const row = (label, cells) => ({label, cells});
  const marked = (values, active = -1, done = -1) => values.map((value, i) => ({text: String(value), state: i === active ? 'active' : i <= done ? 'done' : ''}));
  function integer(value, min, max, label) {
    if (String(value).trim() === '' || !Number.isInteger(Number(value)) || Number(value) < min || Number(value) > max) throw Error(label + '請填 ' + min + '–' + max + ' 的整數。');
    return Number(value);
  }
  function numbers(raw, {min = -9999, max = 9999, whole = true, maxLength = 12, empty = true} = {}) {
    const text = String(raw ?? '').trim();
    if (!text && empty) return [];
    const tokens = text.split(/[,，]/).map(value => value.trim());
    if (!text || tokens.length > maxLength || tokens.some(value => !value || !Number.isFinite(Number(value)) || Number(value) < min || Number(value) > max || (whole && !Number.isInteger(Number(value))))) {
      throw Error('請填最多 ' + maxLength + ' 個' + (whole ? '整數' : '數值') + '，範圍 ' + min + '–' + max + '，以逗號分隔。');
    }
    return tokens.map(Number);
  }
  function chars(value, maxLength = 30, empty = true) {
    const letters = Array.from(String(value ?? ''));
    if (letters.length > maxLength || (!empty && !letters.length)) throw Error('請填' + (empty ? '最多 ' : '1–') + maxLength + ' 個字元。');
    return letters;
  }
  function recorder() {
    const frames = [];
    return {frames, push(title, explanation, rows = [], vars = {}, extra = {}) { frames.push(copy({title, explanation, rows, vars, ...extra})); }};
  }
  const arrayFields = [field('array', '整數，逗號分隔', '7, 2, 5, 1, 2')];

  models['insertion-sort'] = {
    title: '插入排序：把新值插進有序前段', inputs: arrayFields,
    presets: [preset('未排序', {array: '7,2,5,1,2'}), preset('已排序', {array: '1,2,2,4'}), preset('反向', {array: '5,4,3,2,1'})],
    run(input) {
      const a = numbers(input.array), trace = recorder();
      trace.push('建立有序前段', '先當作第 0 個元素自己已經排好了，再把右邊的新值一個個插進正確位置。', [row('陣列', marked(a, -1, 0))], {長度: a.length});
      for (let i = 1; i < a.length; i++) {
        const value = a[i]; let j = i;
        trace.push('取出 ' + value, '把 ' + value + ' 先握在手上，從已排好那段的最右邊開始往左比。', [row('陣列', marked(a, i, i - 1))], {i, j, 手上的值: value});
        while (j > 0 && a[j - 1] > value) {
          a[j] = a[j - 1]; j--;
          trace.push('較大的值往右移', a[j] + ' 大於 ' + value + '，把它往右挪一格，空位移到 ' + j + '。', [row('陣列', a.map((v, p) => ({text: p === j ? '空位' : String(v), state: p === j ? 'active' : ''})))], {i, 空位: j, 手上的值: value});
        }
        a[j] = value;
        trace.push('放進空位', '前 ' + (i + 1) + ' 個元素已經排好了，遇到相等的值不會交換，保留原本先後順序。', [row('陣列', marked(a, j, i))], {i, 插入位置: j});
      }
      trace.push('排序完成', '所有位置都已加入有序前段。', [row('結果', marked(a, -1, a.length - 1))], {}, {result: a});
      return trace.frames;
    }
  };

  models['merge-sort'] = {
    title: '合併排序：兩邊只看最前端', inputs: arrayFields,
    presets: [preset('四個值', {array: '7,2,5,1'}), preset('重複值', {array: '3,1,3,1'}), preset('空輸入', {array: ''})],
    run(input) {
      const values = numbers(input.array), trace = recorder();
      trace.push('從整列開始', '一直對半切到每段最多只剩一個元素，再由下往上兩兩合併。', [row('輸入', values)], {});
      function sort(a, depth) {
        if (a.length < 2) return a.slice();
        const mid = Math.floor(a.length / 2);
        trace.push('分成兩段', '左右兩段各自排好，合併時只要比各自的最前端就好。', [row('左段', a.slice(0, mid)), row('右段', a.slice(mid))], {深度: depth});
        const left = sort(a.slice(0, mid), depth + 1), right = sort(a.slice(mid), depth + 1), out = [];
        let i = 0, j = 0;
        while (i < left.length || j < right.length) {
          const explanation = j >= right.length ? '右邊已經用完了，把左邊剩下的值依序接上。' : i >= left.length ? '左邊已經用完了，把右邊剩下的值依序接上。' : left[i] <= right[j] ? '左邊前端較小或相等，先把它接到輸出尾端。' : '右邊前端較小，先把它接到輸出尾端。';
          const useLeft = j >= right.length || (i < left.length && left[i] <= right[j]);
          const value = useLeft ? left[i++] : right[j++]; out.push(value);
          trace.push('取出 ' + value, explanation, [row('左側剩下', left.slice(i)), row('右側剩下', right.slice(j)), row('已合併', out)], {深度: depth, i, j});
        }
        return out;
      }
      const result = sort(values, 0);
      trace.push('排序完成', '最上層也合併好了，整段陣列都已經照順序接在一起。', [row('結果', result)], {}, {result});
      return trace.frames;
    }
  };

  models['inversion-count'] = {
    title: '分治：合併時一次算一批逆序對', inputs: arrayFields,
    presets: [preset('跨線逆序', {array: '2,4,1,3'}), preset('全反向', {array: '5,4,3,2,1'}), preset('全相等', {array: '2,2,2'})],
    run(input) {
      const values = numbers(input.array), trace = recorder();
      trace.push('把每一對歸到一個區域', '左右內部的逆序對交給遞迴各自算，合併這一步只數跨過中線的配對。', [row('輸入', values)]);
      function solve(a) {
        if (a.length < 2) return {values: a.slice(), count: 0};
        const mid = Math.floor(a.length / 2), l = solve(a.slice(0, mid)), r = solve(a.slice(mid));
        const out = []; let i = 0, j = 0, count = l.count + r.count;
        while (i < l.values.length && j < r.values.length) {
          if (l.values[i] <= r.values[j]) out.push(l.values[i++]);
          else {
            const addition = l.values.length - i, value = r.values[j++]; count += addition; out.push(value);
            trace.push('新增 ' + addition + ' 對', value + ' 小於左邊所有剩下的值，一次加上 ' + addition + ' 對。', [row('左側剩下', l.values.slice(i)), row('右側剩下', r.values.slice(j)), row('已合併', out)], {本子問題對數: count, 本次增加: addition});
          }
        }
        out.push(...l.values.slice(i), ...r.values.slice(j));
        trace.push('這個子問題完成', '左內部、右內部與跨線對數合在一起。', [row('有序片段', out)], {本子問題對數: count});
        return {values: out, count};
      }
      const result = solve(values).count;
      trace.push('逆序對總數：' + result, '相等的數值不算是逆序對。', [row('原始輸入', values)], {逆序對: result}, {result});
      return trace.frames;
    }
  };

  models['counting-sort'] = {
    title: '計數排序：用累積數量找到落點', inputs: [field('array', '0–9 的整數', '2,0,2,1')],
    presets: [preset('相同鍵的順序', {array: '2,0,2,1'}), preset('缺少中間鍵', {array: '5,0,5,0'}), preset('空輸入', {array: ''})],
    run(input) {
      const a = numbers(input.array, {min: 0, max: 9}), trace = recorder(), k = Math.max(0, ...a), counts = Array(k + 1).fill(0), out = Array(a.length).fill(null);
      const pairs = a.map((key, index) => ({key, index}));
      const show = () => [row('鍵', counts.map((_, i) => i)), row('計數／邊界', counts), row('輸出（值@原索引）', out.map(item => item ? item.key + '@' + item.index : '·'))];
      trace.push('統計每一種鍵', '@ 後面是原始索引，用來追蹤相同鍵的順序。', [row('輸入', pairs.map(item => item.key + '@' + item.index)), ...show()]);
      for (const item of pairs) { counts[item.key]++; trace.push('計入鍵 ' + item.key, '把這個鍵的計數加一。', show(), {原始索引: item.index}); }
      for (let i = 1; i < counts.length; i++) counts[i] += counts[i - 1];
      trace.push('改成前綴總數', '現在每格記的是小於等於這個鍵的總筆數，剛好就是這組鍵在輸出陣列的右邊界。', show());
      for (let i = pairs.length - 1; i >= 0; i--) {
        const item = pairs[i], index = --counts[item.key]; out[index] = item;
        trace.push('放入 ' + item.key + '@' + item.index, '刻意從右往左處理，讓相同鍵裡比較晚出現的資料放到比較右邊。', show(), {寫入索引: index});
      }
      const result = {values: out.map(item => item.key), indices: out.map(item => item.index)};
      trace.push('穩定排序完成', '同鍵資料的原始索引維持遞增。', show(), {}, {result}); return trace.frames;
    }
  };

  models['bucket-sort'] = {
    title: '桶排序：先按區間分散', inputs: [field('array', '0 ≤ x < 1，逗號分隔', '0.78,0.17,0.39,0.26')],
    presets: [preset('分散', {array: '0.78,0.17,0.39,0.26'}), preset('擠在同桶', {array: '0.99,0.98,0.97,0.96'}), preset('空輸入', {array: ''})],
    run(input) {
      const a = numbers(input.array, {min: 0, max: 1, whole: false}), trace = recorder();
      if (a.some(v => v === 1)) throw Error('每個值需小於 1。');
      const buckets = Array.from({length: a.length}, () => []), show = () => buckets.map((bucket, i) => row('桶 ' + i, bucket));
      trace.push('建立 ' + a.length + ' 個桶', '值 x 放進 floor(n×x) 號桶，每個桶內再用插入排序整理。', [row('輸入', a), ...show()]);
      for (const value of a) {
        const index = Math.min(a.length - 1, Math.floor(value * a.length)), bucket = buckets[index]; bucket.push(value);
        trace.push('放進桶 ' + index, value + ' 剛好落在這個桶的數值區間裡。', show(), {值: value, 桶: index});
        let j = bucket.length - 1;
        while (j > 0 && bucket[j - 1] > value) { bucket[j] = bucket[j - 1]; j--; }
        bucket[j] = value;
        trace.push('桶內已排序', '只在同一個桶裡搬動位置，其他桶的資料不受影響。', show(), {桶: index, 插入位置: j});
      }
      const result = buckets.flat(); trace.push('依桶編號串接', '小編號桶裡的值一定小於大編號桶，順序直接接起來就好。', [row('結果', result)], {}, {result}); return trace.frames;
    }
  };

  models['radix-sort'] = {
    title: '基數排序：低位順序一路保留', inputs: [field('array', '0–9999 的整數', '170,45,75,90,802,24,2,66')],
    presets: [preset('三位數', {array: '170,45,75,90,802,24,2,66'}), preset('兩輪', {array: '21,13,12,22'}), preset('全零', {array: '0,0,0'})],
    run(input) {
      let a = numbers(input.array, {min: 0, max: 9999}); const trace = recorder(), maximum = Math.max(0, ...a);
      trace.push('從個位開始', '每輪穩定地分桶，保留前面已經排好的低位順序。', [row('陣列', a)]);
      for (let place = 1; place <= maximum; place *= 10) {
        const buckets = Array.from({length: 10}, () => []);
        for (const value of a) buckets[Math.floor(value / place) % 10].push(value);
        trace.push('按 ' + place + ' 位分桶', '同數位的值依原本順序放進桶裡。', buckets.map((bucket, i) => row('數位 ' + i, bucket)), {位權: place});
        a = buckets.flat();
        trace.push('這一輪完成', '到這裡為止，數字已經照最低 ' + (Math.log10(place) + 1) + ' 位數排好順序了。', [row('陣列', a)], {位權: place});
      }
      trace.push('所有數位完成', '從低位到高位的穩定排列，最後形成完整的整數順序。', [row('結果', a)], {}, {result: a}); return trace.frames;
    }
  };

  models.quickselect = {
    title: 'Quickselect：只留下目標所在群組', inputs: [field('array', '整數，逗號分隔', '7,2,5,2,9'), field('k', '第 k 小（從 1 起算）', '3', 'number')],
    presets: [preset('第三小', {array: '7,2,5,2,9', k: 3}), preset('全相等', {array: '8,8,8,8', k: 3}), preset('最大值', {array: '1,3,2,5,4', k: 5})],
    run(input) {
      let a = numbers(input.array, {empty: false}), k = integer(input.k, 1, a.length, 'k') - 1;
      const trace = recorder(); trace.push('目標排名 ' + (k + 1), '固定拿候選陣列的中間位置當 pivot，每次重播都會走完全相同的路徑。', [row('候選', a)], {k});
      while (true) {
        const pivot = a[Math.floor(a.length / 2)], smaller = a.filter(v => v < pivot), equal = a.filter(v => v === pivot), larger = a.filter(v => v > pivot);
        trace.push('以 ' + pivot + ' 切成三群', '看較小、相等、較大這三群各有幾個元素，就能判斷目標落在哪裡。', [row('較小', smaller), row('相等', equal), row('較大', larger)], {pivot, k});
        if (k < smaller.length) { a = smaller; trace.push('留下較小群', '目標排名落在較小群裡，k 保持不變。', [row('候選', a)], {k}); }
        else if (k < smaller.length + equal.length) { trace.push('找到答案 ' + pivot, '目標剛好落在相等群，這群裡的值都是答案。', [row('答案', [pivot])], {k}, {result: pivot}); break; }
        else { k -= smaller.length + equal.length; a = larger; trace.push('留下較大群', '前面兩群都捨棄掉，k 也要跟著扣掉已排除的元素個數。', [row('候選', a)], {k}); }
      }
      return trace.frames;
    }
  };

  models['factorial-zeroes'] = {
    title: '階乘尾端零：逐層數因數 5', inputs: [field('n', 'n（0–1000000）', '100', 'number')],
    presets: [preset('100!', {n: 100}), preset('25!', {n: 25}), preset('0!', {n: 0})],
    run(input) {
      const n = integer(input.n, 0, 1000000, 'n'), trace = recorder(), contributions = [];
      let remaining = n, total = 0, power = 1;
      trace.push('尋找 2×5 配對', '因數 2 永遠夠用，逐層數出 n! 裡有多少個因數 5 就好。', [row('n', [n])], {累計: total});
      while (remaining) {
        remaining = Math.floor(remaining / 5); power *= 5; total += remaining;
        contributions.push([power, remaining, total]);
        trace.push('計算 ' + power + ' 的倍數', '這層再多貢獻 ' + remaining + ' 個因數 5。', [], {累計: total}, {table: {columns: ['因數層', '本層數量', '累計'], rows: contributions}});
      }
      trace.push(n + '! 尾端有 ' + total + ' 個零', '把每一層的因數 5 加起來，就是 10 的總因數個數。', [], {尾端零數: total}, {result: total}); return trace.frames;
    }
  };

  models['euclid-gcd'] = {
    title: '最大公因數：餘數接著算', inputs: [field('a', 'a', '84', 'number'), field('b', 'b', '30', 'number')],
    presets: [preset('84 與 30', {a: 84, b: 30}), preset('互質', {a: 35, b: 12}), preset('其中一個是零', {a: 0, b: 18})],
    run(input) {
      let a = Math.abs(integer(input.a, -1000000, 1000000, 'a')), b = Math.abs(integer(input.b, -1000000, 1000000, 'b'));
      const trace = recorder(), history = [];
      trace.push('先取絕對值', 'gcd(a, b) 跟 gcd(b, a % b) 答案相同，每次取餘數都能把數字縮小。', [row('a, b', [a, b])]);
      while (b) {
        const remainder = a % b; history.push([a, b, remainder]);
        trace.push(a + ' = ' + Math.floor(a / b) + ' × ' + b + ' + ' + remainder, '下一輪只留下除數與餘數。', [row('下一組', [b, remainder])], {餘數: remainder}, {table: {columns: ['a', 'b', 'a % b'], rows: history}});
        [a, b] = [b, remainder];
      }
      trace.push('gcd = ' + a, '餘數變成 0 時，最後留下來的 a 就是最大公因數。', [row('答案', [a])], {}, {result: a}); return trace.frames;
    }
  };

  models['prime-sieve'] = {
    title: '質數篩：劃掉小質數的倍數', inputs: [field('n', '上限 n（0–80）', '30', 'number')],
    presets: [preset('篩到 30', {n: 30}), preset('49 的平方邊界', {n: 49}), preset('沒有質數', {n: 1})],
    run(input) {
      const n = integer(input.n, 0, 80, 'n'), prime = Array(n + 1).fill(true), trace = recorder();
      prime[0] = false; if (n >= 1) prime[1] = false;
      const show = active => [row('候選整數', prime.map((yes, value) => ({text: String(value), state: value === active ? 'active' : yes ? '' : 'muted'})))];
      trace.push('0 與 1 先排除', '從 2 開始找還沒被劃掉的 p，直接從 p² 往後劃掉它的倍數。', show(-1));
      for (let p = 2; p * p <= n; p++) {
        if (!prime[p]) continue;
        const removed = [];
        for (let value = p * p; value <= n; value += p) { if (prime[value]) removed.push(value); prime[value] = false; }
        trace.push('用質數 ' + p + ' 篩一輪', '從 ' + p * p + ' 開始。本輪新增排除：' + (removed.join('、') || '無') + '。', show(p), {p, 起點: p * p});
      }
      const result = prime.flatMap((yes, value) => yes ? [value] : []);
      trace.push('剩下 ' + result.length + ' 個質數', '每個合數一定會被不超過它平方根的某個質因數劃掉。', [row('質數', result)], {}, {result}); return trace.frames;
    }
  };

  models['pascal-combinations'] = {
    title: '組合數：一列 Pascal 三角形', inputs: [field('n', '人數 n（0–12）', '5', 'number'), field('k', '選取 k 人', '2', 'number')],
    presets: [preset('5 選 2', {n: 5, k: 2}), preset('6 選 3', {n: 6, k: 3}), preset('全選', {n: 5, k: 5})],
    run(input) {
      const n = integer(input.n, 0, 12, 'n'), originalK = integer(input.k, 0, n, 'k'), k = Math.min(originalK, n - originalK), values = [1, ...Array(k).fill(0)], trace = recorder();
      trace.push('從 C(0,0)=1 開始', '選 k 人跟留下 n−k 人的組合數一樣，所以只保留比較短的那一側。', [row('選取人數', values.map((_, i) => i)), row('組合數', values)], {有效k: k});
      for (let i = 1; i <= n; i++) {
        for (let j = Math.min(i, k); j > 0; j--) {
          const same = values[j], previous = values[j - 1]; values[j] += values[j - 1];
          trace.push('C(' + i + ',' + j + ') = ' + values[j], same + ' 種不選最後一人，加上 ' + previous + ' 種選最後一人。', [row('組合數', marked(values, j))], {已處理人數: i, 選取人數: j});
        }
      }
      trace.push('C(' + n + ',' + originalK + ') = ' + values[k], '每輪由右往左更新，才不會覆蓋掉還沒用到、屬於上一列的數值。', [row('最後一列', values)], {}, {result: values[k]}); return trace.frames;
    }
  };

  models['kmp-matching'] = {
    title: 'KMP：失敗時沿用共同字首', inputs: [field('text', '文字（最多 30 字元）', 'abababaca'), field('pattern', '模式（最多 12 字元）', 'ababaca')],
    presets: [preset('回退再接上', {text: 'abababaca', pattern: 'ababaca'}), preset('重疊匹配', {text: 'aaaa', pattern: 'aa'}), preset('空模式', {text: 'abc', pattern: ''})],
    run(input) {
      const text = chars(input.text), pattern = chars(input.pattern, 12), trace = recorder(), pi = Array(pattern.length).fill(0), result = [];
      trace.push('先看模式自己的重複', 'pi 陣列記住每個字首「同時是真字首又是真字尾」的最長長度。', [row('模式', pattern), row('pi', pi)]);
      if (!pattern.length) { const positions = Array.from({length: text.length + 1}, (_, i) => i); trace.push('空模式匹配每個間隙', '長度 n 的文字共有 n + 1 個字元間隙。', [row('起點', positions)], {}, {result: positions}); return trace.frames; }
      for (let i = 1; i < pattern.length; i++) {
        let j = pi[i - 1];
        while (j && pattern[i] !== pattern[j]) {
          const before = j; j = pi[j - 1];
          trace.push('建立 pi：候選長度 ' + before + ' → ' + j, '索引 ' + i + ' 的 ' + pattern[i] + ' 接不上 ' + pattern[before] + '，沿 pi[' + (before - 1) + '] 往回退，繼續比對同一格字元。', [row('模式', pattern.map((char, position) => ({text: char, state: position === i || position === j ? 'active' : ''}))), row('pi', pi)], {建表位置: i, 回退前: before, 回退後: j});
        }
        if (pattern[i] === pattern[j]) j++; pi[i] = j;
        trace.push('pi[' + i + '] = ' + j, '目前片段可沿用的共同字首字尾長度是 ' + j + '。', [row('模式', marked(pattern, i)), row('pi', marked(pi, i))], {i, j});
      }
      let j = 0;
      for (let i = 0; i < text.length; i++) {
        while (j && text[i] !== pattern[j]) {
          const before = j; j = pi[j - 1];
          trace.push('匹配長度 ' + before + ' → ' + j, '字元 ' + text[i] + ' 比對失敗了，文字指標留在原位，改試比較短的共同字首。', [row('文字', marked(text, i)), row('模式', marked(pattern, j)), row('pi', pi)], {i, j});
        }
        if (text[i] === pattern[j]) j++;
        trace.push('處理文字索引 ' + i, '已連續匹配 ' + j + ' 個字元。', [row('文字', marked(text, i)), row('模式', marked(pattern, -1, j - 1))], {i, j});
        if (j === pattern.length) {
          result.push(i - pattern.length + 1); j = pi[j - 1];
          trace.push('找到起點 ' + result.at(-1), '退回到長度 ' + j + '，保留可能重疊的字首。', [row('已找到的起點', result)], {i, j});
        }
      }
      trace.push('比對完成', result.length ? '依序找到 ' + result.length + ' 個匹配。' : '文字掃描完畢，沒有完整匹配。', [row('起點', result)], {}, {result}); return trace.frames;
    }
  };

  const hash = (letters, base, modulus) => letters.reduce((value, char) => (value * base + char.codePointAt(0)) % modulus, 0);
  const hashFields = [field('base', 'base（1–257）', '31', 'number'), field('modulus', 'modulus（2–1009）', '101', 'number')];
  models['polynomial-hash'] = {
    title: '雜湊函數：每次接上一個字元', inputs: [field('text', '文字（最多 16 字元）', 'cat'), ...hashFields],
    presets: [preset('cat', {text: 'cat', base: 31, modulus: 101}), preset('ab 的小模數', {text: 'ab', base: 1, modulus: 7}), preset('ba 的小模數', {text: 'ba', base: 1, modulus: 7})],
    run(input) {
      const text = chars(input.text, 16), base = integer(input.base, 1, 257, 'base'), modulus = integer(input.modulus, 2, 1009, 'modulus'), trace = recorder(), history = []; let value = 0;
      trace.push('h 從 0 開始', '每個字元依序套用 h = (h × base + 碼點) % modulus。', [row('字串', text)], {base, modulus, h: value});
      text.forEach((char, i) => {
        const previous = value, point = char.codePointAt(0); value = (value * base + point) % modulus; history.push([char, point, previous, value]);
        trace.push('加入 ' + char, '(' + previous + '×' + base + '+' + point + ') % ' + modulus + ' = ' + value, [row('字串', marked(text, i))], {h: value}, {table: {columns: ['字元', '碼點', '原 h', '新 h'], rows: history}});
      });
      trace.push('雜湊值 ' + value, '查表時先靠這個值找槽位，再進去比對原始鍵確認是不是同一個鍵。', [row('h', [value])], {}, {result: value}); return trace.frames;
    }
  };

  models['rolling-hash'] = {
    title: '滾動雜湊：刪左、位移、加右', inputs: [field('text', '文字（最多 30 字元）', 'ababc'), field('pattern', '模式（最多 12 字元）', 'abc'), ...hashFields],
    presets: [preset('找到 abc', {text: 'ababc', pattern: 'abc', base: 31, modulus: 101}), preset('看見碰撞', {text: 'abac', pattern: 'ba', base: 1, modulus: 7}), preset('重疊', {text: 'aaaa', pattern: 'aa', base: 31, modulus: 101})],
    run(input) {
      const text = chars(input.text), pattern = chars(input.pattern, 12), base = integer(input.base, 1, 257, 'base'), modulus = integer(input.modulus, 2, 1009, 'modulus'), trace = recorder(), result = [], m = pattern.length;
      if (!m) { const positions = Array.from({length: text.length + 1}, (_, i) => i); trace.push('空模式匹配每個間隙', '依照常見規格，空模式直接回傳 0 到 n。', [row('起點', positions)], {}, {result: positions}); return trace.frames; }
      if (m > text.length) { trace.push('模式比文字長', '文字中沒有塞得下整個模式的視窗。', [row('文字', text), row('模式', pattern)], {}, {result}); return trace.frames; }
      let high = 1; for (let i = 1; i < m; i++) high = high * base % modulus;
      const target = hash(pattern, base, modulus); let value = hash(text.slice(0, m), base, modulus);
      trace.push('建立第一個視窗', '目標雜湊為 ' + target + '，最左字元的權重是 ' + high + '。', [row('模式', pattern)], {target, high});
      for (let left = 0; left + m <= text.length; left++) {
        const window = text.slice(left, left + m), sameHash = value === target, sameText = sameHash && window.every((char, i) => char === pattern[i]);
        if (sameHash && sameText) result.push(left);
        trace.push('檢查起點 ' + left, sameHash ? (sameText ? '雜湊相同，逐字也吻合，加入答案。' : '雜湊相同，但原字串不同；這是雜湊碰撞，略過。') : '雜湊不同，移到下一個視窗。', [row('視窗', window), row('模式', pattern), row('已找到起點', result)], {left, h: value, 目標: target});
        if (left + m < text.length) {
          const old = value, removed = text[left].codePointAt(0) * high, tail = text[left + m].codePointAt(0);
          const withoutLeft = ((value - removed) % modulus + modulus) % modulus;
          value = (withoutLeft * base + tail) % modulus;
          trace.push('視窗右移一格', '先扣掉最左字元的位權項，再乘 base、補進右邊新字元 ' + text[left + m] + '。', [row('下一個視窗', text.slice(left + 1, left + m + 1))], {原h: old, 扣左後: withoutLeft, 新h: value});
        }
      }
      trace.push('搜尋完成', '所有雜湊相等的候選都已逐字確認完畢。', [row('匹配起點', result)], {}, {result}); return trace.frames;
    }
  };

  models['suffix-array'] = {
    title: '後綴陣列：排名長度每輪加倍', inputs: [field('text', '文字（最多 16 字元）', 'banana')],
    presets: [preset('banana', {text: 'banana'}), preset('重複字元', {text: 'aaaaa'}), preset('空字串', {text: ''})],
    run(input) {
      const text = chars(input.text, 16), n = text.length, trace = recorder(); let sa = Array.from({length: n}, (_, i) => i), rank = text.map(c => c.codePointAt(0));
      trace.push('單字元作為起始排名', '每輪用前半與後半的排名，排好兩倍長度的片段。', [row('字元', text), row('初始排名', rank)]);
      for (let width = 1; width < n; width *= 2) {
        const pair = i => [rank[i], i + width < n ? rank[i + width] : -1];
        sa.sort((i, j) => pair(i)[0] - pair(j)[0] || pair(i)[1] - pair(j)[1]);
        const next = Array(n).fill(0);
        for (let j = 1; j < n; j++) { const a = pair(sa[j - 1]), b = pair(sa[j]); next[sa[j]] = next[sa[j - 1]] + (a[0] !== b[0] || a[1] !== b[1] ? 1 : 0); }
        trace.push('比較長度 ' + width * 2 + ' 的片段', '相同的排名 pair 共用同一個名次，超出字尾補 −1，讓短後綴排在前面。', [row('依原索引的新排名', next)], {半段長度: width}, {table: {columns: ['起點', '後綴', '排名 pair', '新排名'], rows: sa.map(i => [i, text.slice(i).join(''), pair(i).join(', '), next[i]])}});
        rank = next; if (rank[sa[n - 1]] === n - 1) break;
      }
      trace.push('後綴順序完成', '最後輸出只存起點索引；相同字首的後綴會排在一起。', [row('後綴陣列', sa)], {}, {table: {columns: ['起點', '後綴'], rows: sa.map(i => [i, text.slice(i).join('')])}, result: sa}); return trace.frames;
    }
  };

  function labels(raw) {
    const text = String(raw ?? '').trim(); if (!text) return [];
    const items = text.split(/[,，]/).map(value => value.trim());
    if (items.length > 12 || items.some(value => !value || Array.from(value).length > 12)) throw Error('請填最多 12 筆標籤，每筆 1–12 字，以逗號分隔。');
    return items;
  }
  function drawTape(raw, needed) {
    const draws = numbers(raw, {min: 0, max: 1, whole: false, maxLength: 24});
    if (draws.some(value => value >= 1) || draws.length < needed) throw Error('請填至少 ' + needed + ' 個 0 ≤ u < 1 的抽籤值。');
    return draws;
  }
  const tapeValue = '0.8,0.2,0.6,0.1,0.9,0.4,0.7,0.3,0.5,0.15,0.85,0.25';
  models['fisher-yates'] = {
    title: 'Fisher–Yates：逐一確定最後的位置', inputs: [field('items', '資料標籤，逗號分隔', 'A,B,C,D'), field('draws', '抽籤值 u（0 ≤ u < 1）', tapeValue)],
    presets: [preset('四張牌', {items: 'A,B,C,D', draws: tapeValue}), preset('每次抽第一張', {items: 'A,B,C,D', draws: '0,0,0'}), preset('每次留在原位', {items: 'A,B,C,D', draws: '0.99,0.99,0.99'})],
    run(input) {
      const a = labels(input.items), draws = drawTape(input.draws, Math.max(0, a.length - 1)), trace = recorder(); let step = 0;
      trace.push('從最後一格開始', '固定抽籤清單讓每一步都可以重播；決定第 i 格時，候選範圍是索引 0…i。', [row('資料', a)]);
      for (let i = a.length - 1; i > 0; i--) {
        const u = draws[step++], j = Math.floor(u * (i + 1));
        trace.push('在 0…' + i + ' 中抽到 ' + j, 'floor(' + u + '×' + (i + 1) + ') = ' + j + '，把索引 ' + i + ' 與 ' + j + ' 交換。', [row('交換前', a.map((v, p) => ({text: v, state: p === i || p === j ? 'active' : p > i ? 'done' : ''})))], {i, j, u});
        [a[i], a[j]] = [a[j], a[i]];
        trace.push('確定位置 ' + i, '之後只處理左側還沒確定的部分。', [row('交換後', a.map((v, p) => ({text: v, state: p >= i ? 'done' : ''})))], {已確定位置: i});
      }
      trace.push('洗牌完成', '每一步的候選數依序是 n、n−1、…、2。', [row('結果', a)], {}, {result: a}); return trace.frames;
    }
  };

  models['weighted-moments'] = {
    title: '期望與變異數：按機率加權', inputs: [field('outcomes', '結果（整數）', '-3,0,5'), field('weights', '對應權重（非負整數）', '1,2,1')],
    presets: [preset('抽獎報酬', {outcomes: '-3,0,5', weights: '1,2,1'}), preset('固定結果', {outcomes: '5', weights: '1'}), preset('公平骰子', {outcomes: '1,2,3,4,5,6', weights: '1,1,1,1,1,1'})],
    run(input) {
      const outcomes = numbers(input.outcomes, {min: -100, max: 100, empty: false}), weights = numbers(input.weights, {min: 0, max: 100, empty: false}), trace = recorder();
      if (outcomes.length !== weights.length || weights.every(weight => !weight)) throw Error('每個結果各需一個權重，且權重總和需大於 0。');
      const total = weights.reduce((a, b) => a + b, 0), history = []; let mean = 0, variance = 0;
      const format = value => String(Number(value.toFixed(6)));
      trace.push('權重除以總和 ' + total, '每個結果的機率是它的權重占總權重的比例。', [row('結果', outcomes), row('權重', weights)], {總權重: total});
      for (let i = 0; i < outcomes.length; i++) {
        const probability = weights[i] / total, addition = probability * outcomes[i]; mean += addition;
        history.push([outcomes[i], weights[i] + '/' + total, format(addition), format(mean)]);
        trace.push('加入結果 ' + outcomes[i] + ' 的貢獻', '機率 × 結果 = ' + format(addition) + '。', [], {目前期望: format(mean)}, {table: {columns: ['結果', '機率', '本項貢獻', '累計期望'], rows: history}});
      }
      const varianceRows = [];
      for (let i = 0; i < outcomes.length; i++) {
        const difference = outcomes[i] - mean, addition = weights[i] / total * difference * difference; variance += addition;
        varianceRows.push([outcomes[i], format(difference), format(addition)]);
        trace.push('計算離平均的平方距離', '結果 ' + outcomes[i] + ' 對變異數貢獻 ' + format(addition) + '。', [], {期望: format(mean), 目前變異數: format(variance)}, {table: {columns: ['結果', '離平均距離', '加權平方距離'], rows: varianceRows}});
      }
      trace.push('分布計算完成', '期望值是加權平均，變異數則衡量結果在平均周圍的波動程度。', [], {期望: format(mean), 變異數: format(variance)}, {result: {mean, variance}}); return trace.frames;
    }
  };

  models['reservoir-sampling'] = {
    title: '水塘取樣：串流抵達時保留 k 筆', inputs: [field('items', '抵達資料，逗號分隔', 'A,B,C,D,E'), field('k', '保留筆數 k（0–12）', '2', 'number'), field('draws', '抽籤值 u（0 ≤ u < 1）', '0.5,0.9,0.1,0.8,0.2,0.6,0.4,0.7,0.3,0.5,0.15,0.85')],
    presets: [preset('五筆保留兩筆', {items: 'A,B,C,D,E', k: 2, draws: '0.5,0.9,0.1'}), preset('保留一筆', {items: 'A,B,C,D', k: 1, draws: '0.1,0.8,0.2'}), preset('資料少於容量', {items: 'A,B', k: 4, draws: ''})],
    run(input) {
      const items = labels(input.items), k = integer(input.k, 0, 12, 'k'), draws = drawTape(input.draws, k ? Math.max(0, items.length - k) : 0), trace = recorder(), sample = []; let step = 0;
      trace.push('準備容量 ' + k + ' 的水塘', '前 k 筆直接放進來，之後每筆都在索引 0…i 之間抽一個位置決定要不要替換。', [row('串流', items), row('水塘', sample)], {k});
      items.forEach((item, i) => {
        if (i < k) { sample.push(item); trace.push('加入 ' + item, '水塘還有空位，直接放進來。', [row('串流', marked(items, i)), row('水塘', sample)], {已看筆數: i + 1}); }
        else if (k) {
          const u = draws[step++], j = Math.floor(u * (i + 1)), replaced = j < k ? sample[j] : null;
          if (j < k) sample[j] = item;
          trace.push('第 ' + (i + 1) + ' 筆抽到 j=' + j, j < k ? item + ' 取代水塘第 ' + j + ' 格的 ' + replaced + '。' : '抽到的 j 超出水塘位置了，這一筆直接略過。', [row('串流', marked(items, i)), row('水塘', sample)], {已看筆數: i + 1, j, u, 本筆入選率: k + '/' + (i + 1)});
        }
      });
      trace.push('取樣完成', k === 0 ? '容量為 0，結果為空樣本。' : '串流掃描結束，保留 ' + sample.length + ' 筆資料。', [row('樣本', sample)], {}, {result: sample}); return trace.frames;
    }
  };

  models['rejection-sampling'] = {
    title: '拒絕取樣：每個答案分到相同數量的來源', inputs: [field('bound', '目標個數 bound（1–7）', '5', 'number'), field('draws', 'rand7 抽籤序列（1–7）', '7,6,3,1,5,7,2,4')],
    presets: [preset('七轉五', {bound: 5, draws: '7,6,3,1,5,7,2,4'}), preset('七轉三', {bound: 3, draws: '1,2,3,4,5,6,7'}), preset('全部被拒絕', {bound: 5, draws: '6,7,7,6'})],
    run(input) {
      const bound = integer(input.bound, 1, 7, 'bound'), draws = numbers(input.draws, {min: 1, max: 7, maxLength: 24}), usable = Math.floor(7 / bound) * bound, trace = recorder(), samples = []; let rejected = 0;
      trace.push('接受 1…' + usable, '只保留 1…' + usable + ' 這 ' + usable + ' 個值，才能剛好平均分給 ' + bound + ' 種結果。', [row('來源值', Array.from({length: 7}, (_, i) => ({text: String(i + 1), state: i < usable ? '' : 'muted'})))], {接受率: usable + '/7'});
      draws.forEach((raw, i) => {
        if (raw <= usable) samples.push((raw - 1) % bound); else rejected++;
        trace.push('抽到 ' + raw, raw <= usable ? '接受，(' + raw + '−1) % ' + bound + ' = ' + samples.at(-1) + '。' : '這個值落在多出來的尾端區間，丟掉並看下一次抽籤。', [row('候選序列', marked(draws, i)), row('已接受樣本', samples)], {已處理抽籤: i + 1, 拒絕次數: rejected});
      });
      trace.push('清單處理完成', '這份抽籤清單產生 ' + samples.length + ' 個樣本；每個合法結果都對應到相同數量的來源值。', [row('樣本', samples)], {拒絕次數: rejected}, {result: {samples, rejected}}); return trace.frames;
    }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = models;
  else root.TopicModels = Object.assign(root.TopicModels || {}, models);
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* Input-driven demonstrations for chapters 21–24. Each run returns immutable snapshots. */
(function (root, factory) {
  const models = factory();
  if (typeof module === 'object' && module.exports) module.exports = models;
  else root.TopicModels = Object.assign(root.TopicModels || {}, models);
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const models = {};
  const clone = value => JSON.parse(JSON.stringify(value));
  const field = (name, label, value, type = 'text') => ({name, label, value, type});
  const preset = (label, values) => ({label, values});
  const fail = message => { throw new Error(message); };
  function integer(value, min, max, label) {
    if (String(value ?? '').trim() === '') fail(label + '請填整數。');
    const n = Number(value);
    if (!Number.isSafeInteger(n) || n < min || n > max) fail(label + '須為 ' + min + ' 到 ' + max + ' 的整數。');
    return n;
  }
  function numbers(text, max = 12) {
    const raw = String(text ?? '').trim();
    if (!raw) return [];
    const parts = raw.split(',').map(s => s.trim());
    if (parts.length > max) fail('最多輸入 ' + max + ' 個數字。');
    return parts.map(s => integer(s, -100, 100, '數值'));
  }
  function frame(title, explanation, rows = [], vars = {}, extras = {}) {
    return clone({title, explanation, rows, vars, ...extras});
  }
  const row = (label, cells) => ({label, cells});
  const marked = (value, state) => ({text: String(value), state});

  models['lru-cache'] = {
    title: 'LRU：最近使用的移到尾端',
    inputs: [field('capacity', '容量（0–5）', 2, 'number'), field('operations', '操作（put:鍵:值 或 get:鍵）', 'put:A:10, put:B:20, get:A, put:C:30, get:B')],
    presets: [preset('讀取後淘汰', {capacity:2,operations:'put:A:10,put:B:20,get:A,put:C:30,get:B'}), preset('覆寫既有鍵', {capacity:2,operations:'put:A:1,put:B:2,put:A:9,put:C:3'}), preset('容量為零', {capacity:0,operations:'put:A:1,get:A'})],
    run(input) {
      const capacity=integer(input.capacity,0,5,'容量');
      const raw=String(input.operations ?? '').trim(), ops=raw ? raw.split(',').map(x=>x.trim().split(':')) : [];
      if(ops.length>14) fail('操作最多 14 次。');
      for(const op of ops) {
        if(!['put','get'].includes(op[0]) || op.length!==(op[0]==='put'?3:2) || !/^[A-Za-z][A-Za-z0-9]{0,5}$/.test(op[1])) fail('請使用 put:A:10 或 get:A，鍵最多 6 個英數字。');
        if(op[0]==='put') integer(op[2],-100,100,'寫入值');
      }
      const head={key:'head'},tail={key:'tail'},nodes=new Map(),outputs=[];
      head.next=tail;tail.prev=head;
      const detach=n=>{n.prev.next=n.next;n.next.prev=n.prev;};
      const append=n=>{const last=tail.prev;last.next=n;n.prev=last;n.next=tail;tail.prev=n;};
      const order=()=>{const values=[];for(let n=head.next;n!==tail;n=n.next)values.push(n.key);return values;};
      const snap=(title,message)=>frame(title,message,[row('最舊 → 最新',order())],{'容量':capacity,'目前筆數':nodes.size,'get 結果':outputs.map(x=>x===null?'None':x).join(', ')||'—'},{table:{columns:['鍵','值','prev','next'],rows:[...nodes.values()].map(n=>[n.key,n.value,n.prev.key,n.next.key])}});
      const frames=[snap('空快取','字典與雙向串列從空集合開始。')];
      for(const op of ops) {
        const [kind,key]=op;
        if(kind==='get') {
          const node=nodes.get(key);
          if(!node){outputs.push(null);frames.push(snap('get('+key+') 未命中','鍵不在快取字典裡，使用順序維持不變。'));continue;}
          outputs.push(node.value);detach(node);append(node);
          frames.push(snap('get('+key+') → '+node.value,'把 '+key+' 從原位剪下，接到最近使用的尾端。'));
        } else {
          let node=nodes.get(key);
          if(node){detach(node);node.value=Number(op[2]);}
          else{node={key,value:Number(op[2])};nodes.set(key,node);}
          append(node);
          let evicted='';
          if(nodes.size>capacity){const victim=head.next;evicted=victim.key;detach(victim);nodes.delete(evicted);}
          frames.push(snap('put('+key+', '+op[2]+')',evicted?'容量已滿，先淘汰最久沒用到的 '+evicted+'。':'寫入後把 '+key+' 移到最近使用的尾端。'));
        }
      }
      frames.at(-1).result={order:order(),values:Object.fromEntries([...nodes].map(([k,n])=>[k,n.value])),outputs};
      return frames;
    }
  };

  models['list-splice'] = {
    title:'雙向串列：把一個節點接到另一個後面',
    inputs:[field('nodes','節點（不同英文字母）','A,B,C,D'),field('move','搬動節點','B'),field('after','接到誰後面','D')],
    presets:[preset('中間搬到尾端',{nodes:'A,B,C,D',move:'B',after:'D'}),preset('往前搬',{nodes:'A,B,C,D',move:'D',after:'A'}),preset('原本就在後面',{nodes:'A,B,C,D',move:'B',after:'A'})],
    run(input) {
      const ids=String(input.nodes??'').split(',').map(s=>s.trim());
      if(ids.length<1||ids.length>6||ids.some(x=>!/^[A-Za-z]$/.test(x))||new Set(ids).size!==ids.length) fail('請輸入 1–6 個不同的英文字母。');
      const move=String(input.move??'').trim(),after=String(input.after??'').trim();
      if(!ids.includes(move)||!ids.includes(after)) fail('搬動節點與接入位置都須出現在串列裡。');
      const all=['head',...ids,'tail'],links={};
      all.forEach((id,i)=>links[id]={prev:all[i-1]??null,next:all[i+1]??null});
      function walk(){const seen=[],used=new Set();let id=links.head.next;while(id!=='tail'&&id!==null&&!used.has(id)){seen.push(id);used.add(id);id=links[id].next;}return seen;}
      const snap=(title,message)=>frame(title,message,[row('沿 next 走',walk())],{'node':move,'anchor':after},{table:{columns:['節點','prev','next'],rows:all.map(id=>[id,links[id].prev??'None',links[id].next??'None'])}});
      const frames=[snap('原始連結','每個相鄰節點的 next 與 prev 互相對應。')];
      if(move===after||links[after].next===move){frames.push(snap('順序已符合','它已經接在指定位置後面了，原本串列就是目標順序。'));frames.at(-1).result={order:walk(),links:clone(links)};return frames;}
      const before=links[move].prev,following=links[move].next;
      links[before].next=following;links[following].prev=before;
      frames.push(snap('剪下 '+move,'把 '+before+' 跟 '+following+' 直接相連，讓 '+move+' 暫時移出主串列。'));
      const targetNext=links[after].next;
      links[after].next=move;links[move].prev=after;links[move].next=targetNext;links[targetNext].prev=move;
      frames.push(snap('接到 '+after+' 後面',after+' ⇄ '+move+' ⇄ '+targetNext+' 的雙向連結已接好。'));
      frames.at(-1).result={order:walk(),links:clone(links)};
      return frames;
    }
  };

  models['lazy-iterator'] = {
    title:'逐次 next，跨過空列',
    inputs:[field('rows','各列以分號分隔；列內用逗號','1,2;;3;'),field('requests','next 次數（0–12）',5,'number')],
    presets:[preset('中間與尾端空列',{rows:'1,2;;3;',requests:5}),preset('先略過空列',{rows:';;7',requests:1}),preset('只取第一筆',{rows:'1,2;3,4',requests:1})],
    run(input) {
      const raw=String(input.rows??''),groups=raw===''?[]:raw.split(';').map(x=>numbers(x,6));
      if(groups.length>6) fail('最多輸入 6 列。');
      const requests=integer(input.requests,0,12,'next 次數');
      let r=0,c=0,exhausted=false;const output=[];
      const snap=(title,message)=>frame(title,message,groups.map((items,i)=>row('列 '+i,items.map((v,j)=>marked(v,i===r&&j===c?'active':i<r||(i===r&&j<c)?'done':'muted')))),{'外層列':r,'列內位置':c,'回傳值':output.join(', ')||'—'});
      const frames=[snap('尚未取值','初始化只保存迭代位置。')];
      for(let call=1;call<=requests;call++){
        while(!exhausted&&r<groups.length&&c>=groups[r].length){r++;c=0;frames.push(snap('換下一列','這一列已經讀完了，切到外層的下一列。'));}
        if(r>=groups.length) exhausted=true;
        if(exhausted){frames.push(snap('next '+call+'：StopIteration','所有列都走完了，接下來每次呼叫 next 都會持續回報結束。'));continue;}
        const value=groups[r][c++];output.push(value);
        frames.push(snap('next '+call+' → '+value,'這次只吐出這一格的值，後面的元素留到下次呼叫再讀。'));
      }
      frames.at(-1).result={output,exhausted,row:r,column:c};return frames;
    }
  };

  function heapPush(heap,value){
    heap.push(value);let i=heap.length-1;
    while(i>0){const p=(i-1)>>1;if(heap[p]<=heap[i])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}
  }
  function heapPop(heap){
    const first=heap[0],last=heap.pop();
    if(heap.length){heap[0]=last;let i=0;while(2*i+1<heap.length){let c=2*i+1;if(c+1<heap.length&&heap[c+1]<heap[c])c++;if(heap[i]<=heap[c])break;[heap[i],heap[c]]=[heap[c],heap[i]];i=c;}}
    return first;
  }
  models['stream-median'] = {
    title:'兩個堆積維持中間位置',
    inputs:[field('values','依序抵達的整數（0–12 個）','8,2,5,10')],
    presets:[preset('大小交錯',{values:'8,2,5,10'}),preset('重複與負值',{values:'5,-4,5,2,5'}),preset('空串流',{values:''})],
    run(input) {
      const values=numbers(input.values),low=[],high=[],medians=[];
      const snap=(title,message,median='—')=>frame(title,message,[row('較小半：最大堆積',low.map(v=>-v)),row('較大半：最小堆積',high)],{'中位數':median,'已接收':medians.length},{table:{columns:['左半大小','右半大小','左半最大','右半最小'],rows:[[low.length,high.length,low.length?-low[0]:'—',high.length?high[0]:'—']]}});
      const frames=[snap('尚無資料','第一筆資料抵達後才有中位數。')];
      for(const value of values){
        heapPush(low,-value);heapPush(high,-heapPop(low));
        if(high.length>low.length)heapPush(low,-heapPop(high));
        const median=low.length>high.length?-low[0]:(-low[0]+high[0])/2;
        medians.push(median);
        frames.push(snap('加入 '+value,'調整兩邊大小後，左半跟右半等大或只多一筆；中位數一定留在堆積頂端。',median));
      }
      frames.at(-1).result={medians,low:low.map(v=>-v),high:[...high]};return frames;
    }
  };

  models['stone-game'] = {
    title:'把對手送進敗態',
    inputs:[field('stones','石子數（0–24）',7,'number'),field('maxTake','每次最多取幾顆（1–6）',3,'number')],
    presets:[preset('留下 4 顆',{stones:7,maxTake:3}),preset('整除的敗態',{stones:8,maxTake:3}),preset('每回合最多 4 顆',{stones:18,maxTake:4})],
    run(input){
      const stones=integer(input.stones,0,24,'石子數'),maxTake=integer(input.maxTake,1,6,'上限'),win=Array(stones+1).fill(null),choice=Array(stones+1).fill(null);
      win[0]=false;
      const snap=(s,title,message)=>frame(title,message,[row('剩餘顆數',win.map((v,i)=>marked(i+':'+(v===null?'?':v?'勝':'敗'),i===s?'active':v===null?'muted':'done')))],{'正在求解':s,'可取上限':maxTake,'第一個好選擇':choice[s]??'—'});
      const frames=[snap(0,'0 顆是敗態','輪到你時已經沒有石子可拿，沒有合法動作。')];
      for(let s=1;s<=stones;s++){
        win[s]=false;
        for(let take=1;take<=Math.min(maxTake,s);take++)if(!win[s-take]){win[s]=true;choice[s]=take;break;}
        const next=Array.from({length:Math.min(maxTake,s)},(_,i)=>s-i-1);
        frames.push(snap(s,s+' 顆：'+(win[s]?'勝':'敗'),win[s]?'拿走 '+choice[s]+' 顆，剛好把 '+(s-choice[s])+' 顆這個敗態丟給對手。':'不管拿幾顆，剩下的 '+next.join('、')+' 都會讓對手拿到勝態。'));
      }
      frames.at(-1).result={win,choice};return frames;
    }
  };

  models['minimax-tree'] = {
    title:'分數沿遊戲樹向上傳',
    inputs:[field('leaves','葉分數（1、2、4 或 8 個）','3,5,2,9'),field('pruning','alpha-beta 剪枝（0 關、1 開）',1,'number')],
    presets:[preset('右邊可以剪枝',{leaves:'3,5,2,9',pruning:1}),preset('完整 Minimax',{leaves:'3,5,2,9',pruning:0}),preset('先看到高分，還要往下讀',{leaves:'7,4,8,1',pruning:1})],
    run(input){
      const leaves=numbers(input.leaves,8),n=leaves.length,pruning=integer(input.pruning,0,1,'剪枝');
      if(![1,2,4,8].includes(n))fail('葉分數數量須為 1、2、4 或 8。');
      const depth=Math.log2(n),values={},visited=[],pruned=new Set(),frames=[];
      const bound=x=>Number.isFinite(x)?x:(x<0?'−∞':'∞');
      function graph(active){
        const nodes=[],edges=[];
        for(let id=1;id<2*n;id++){
          const level=Math.floor(Math.log2(id)),slot=id-2**level;
          nodes.push({id:String(id),label:values[id]!==undefined?String(values[id]):id>=n?'?':level%2?'MIN':'MAX',x:(slot+.5)*600/(2**level),y:35+level*230/Math.max(1,depth),state:id===active?'active':pruned.has(id)?'muted':values[id]!==undefined?'done':'muted'});
          if(id>1)edges.push({from:String(Math.floor(id/2)),to:String(id),directed:true,state:pruned.has(id)?'muted':'done'});
        }
        return {nodes,edges};
      }
      function snap(id,title,message,alpha=-Infinity,beta=Infinity){
        frames.push(frame(title,message,[row('葉分數',leaves.map((v,i)=>marked(v,visited.includes(i)?'done':pruned.has(n+i)?'muted':'active')))],{'alpha':bound(alpha),'beta':bound(beta),'已評估葉數':visited.length},{graph:graph(id)}));
      }
      function markSubtree(id){if(id>=2*n)return;pruned.add(id);markSubtree(2*id);markSubtree(2*id+1);}
      function visit(id,level,alpha,beta){
        if(id>=n){values[id]=leaves[id-n];visited.push(id-n);snap(id,'讀取葉 '+(id-n),'這個終局給 MAX 的分數是 '+values[id]+'。',alpha,beta);return values[id];}
        const maximize=level%2===0;let best=maximize?-Infinity:Infinity;
        for(const child of [id*2,id*2+1]){
          const value=visit(child,level+1,alpha,beta);
          best=maximize?Math.max(best,value):Math.min(best,value);
          if(maximize)alpha=Math.max(alpha,best);else beta=Math.min(beta,best);
          values[id]=best;
          snap(id,(maximize?'MAX':'MIN')+' 暫定 '+best,'從已讀的子分支取'+(maximize?'最大':'最小')+'值。',alpha,beta);
          if(pruning&&alpha>=beta&&child===id*2){markSubtree(id*2+1);snap(id,'略過另一個分支','alpha ≥ beta，上層已經有更好的保底選擇，這條分支不用再往下看。',alpha,beta);break;}
        }
        return best;
      }
      snap(1,'根由 MAX 選擇','MIN 會選擇讓 MAX 得分較小的子分支。');
      const value=visit(1,0,-Infinity,Infinity);
      snap(1,'根的值是 '+value,'所有影響根選擇的分支都已完成。');
      frames.at(-1).result={value,visited,pruned:[...pruned]};return frames;
    }
  };

  models['parity-lights'] = {
    title:'亮燈數的奇偶性',
    inputs:[field('bits','燈號（0、1，以逗號分隔）','1,0,1,1,0,1')],
    presets:[preset('四盞亮燈',{bits:'1,0,1,1,0,1'}),preset('奇數盞亮燈',{bits:'1,0,1,1'}),preset('已經全暗',{bits:'0,0,0'})],
    run(input){
      const bits=numbers(input.bits,12);
      if(bits.some(v=>v!==0&&v!==1))fail('燈號只接受 0 與 1。');
      const on=bits.map((v,i)=>v?i:-1).filter(i=>i>=0),moves=[];
      const snap=(title,message,active=[])=>frame(title,message,[row('燈號',bits.map((v,i)=>marked(v,active.includes(i)?'active':v?'done':'muted')))],{'亮燈數':bits.reduce((a,b)=>a+b,0),'奇偶':bits.reduce((a,b)=>a^b,0)===0?'偶數':'奇數','已操作':moves.length});
      const frames=[snap('先算奇偶性','一次翻轉兩個不同位置，亮燈數只會 +2、−2 或不變，奇偶性永遠不會改變。')];
      if(on.length%2){frames.push(snap('奇數狀態無法到達全暗','原本有奇數盞燈亮著，不管怎麼操作都還是奇數，永遠沒辦法變成 0 盞（偶數）。'));frames.at(-1).result={possible:false,moves:null,final:bits};return frames;}
      for(let i=0;i<on.length;i+=2){const a=on[i],b=on[i+1];bits[a]^=1;bits[b]^=1;moves.push([a,b]);frames.push(snap('翻轉 '+a+' 與 '+b,'把兩盞亮燈配成一組，一步同時關掉。',[a,b]));}
      frames.push(snap('全暗，共 '+moves.length+' 步','每步最多只能關掉兩盞燈，這樣兩兩配對已經是最少步數了。'));
      frames.at(-1).result={possible:true,moves,final:bits};return frames;
    }
  };

  models['sql-ranking'] = {
    title:'訂單先分組，再按總額排名',
    inputs:[field('orders','訂單（客戶:金額，以逗號分隔）','A:12,A:8,B:20,C:7'),field('top','保留前幾種名次（1–6）',2,'number')],
    presets:[preset('總額並列',{orders:'A:12,A:8,B:20,C:7',top:2}),preset('只保留第一名',{orders:'A:12,A:8,B:20,C:7',top:1}),preset('含退款',{orders:'A:30,A:-10,B:5,C:5',top:2})],
    run(input){
      const top=integer(input.top,1,6,'名次'),raw=String(input.orders??'').trim();
      const orders=raw?raw.split(',').map(pair=>{const p=pair.trim().split(':');if(p.length!==2||!/^[A-Za-z][A-Za-z0-9]{0,5}$/.test(p[0]))fail('請使用 A:12 的訂單格式。');return [p[0],integer(p[1],-100,100,'金額')];}):[];
      if(orders.length>16)fail('最多輸入 16 張訂單。');
      const totals=new Map(),frames=[frame('一列是一張訂單','相同客戶的多張訂單先保留為多列。',[],{'訂單數':orders.length},{table:{columns:['customer','amount'],rows:orders}})];
      for(const [customer,amount] of orders){
        totals.set(customer,(totals.get(customer)||0)+amount);
        frames.push(frame('GROUP BY：累加 '+customer,'把這張 '+amount+' 的訂單加進客戶總額。',[],{'正在處理':customer},{table:{columns:['customer','total'],rows:[...totals]}}));
      }
      const sorted=[...totals].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:a[0]>b[0]?1:0));let last=null,rank=0;
      const ranked=sorted.map(([customer,total])=>{if(last===null||total!==last){rank++;last=total;}return [customer,total,rank];});
      frames.push(frame('DENSE_RANK：同額同名次','下一個不同總額的名次只加一，名次之間不會跳號留空。',[],{'客戶數':totals.size},{table:{columns:['customer','total','place'],rows:ranked}}));
      const result=ranked.filter(r=>r[2]<=top);
      frames.push(frame('WHERE place ≤ '+top,'只保留名次在前 '+top+' 名內的客戶，再照名次跟客戶代號輸出。',[],{'輸出列數':result.length},{table:{columns:['customer','total','place'],rows:result},result}));
      return frames;
    }
  };

  models['shell-frequency'] = {
    title:'詞頻管線的每一段輸出',
    inputs:[field('text','文字（英文字母組成單字，最多 240 字）','Tea, coffee TEA. tea!')],
    presets:[preset('大小寫與標點',{text:'Tea, coffee TEA. tea!'}),preset('次數相同',{text:'red blue RED blue green'}),preset('只有分隔字元',{text:'... 123 !!!'})],
    run(input){
      const text=String(input.text??'');if(text.length>240)fail('文字最多 240 字。');
      const words=text.match(/[A-Za-z]+/g)||[],lower=words.map(x=>x.toLowerCase()),sorted=[...lower].sort(),counts=[];
      for(const word of sorted){const last=counts.at(-1);if(last&&last[0]===word)last[1]++;else counts.push([word,1]);}
      const ranked=[...counts].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:a[0]>b[0]?1:0));
      return [
        frame('tr：切成單字','連續英文字母保留，其他字元變成分隔。',[row('單字',words)],{'單字數':words.length}),
        frame('tr：換成小寫','大小寫不同的相同單字會落在同一群。',[row('小寫',lower)]),
        frame('sort：相同單字排相鄰','uniq 會合併相鄰的相同行。',[row('排序後',sorted)]),
        frame('uniq -c：數相鄰群組','每群輸出一次，附上出現次數。',[],{}, {table:{columns:['單字','次數'],rows:counts}}),
        frame('sort：次數遞減，同分依單字','第 1 欄使用數字排序；第 2 欄決定同次數順序。',[],{'不同單字':ranked.length},{table:{columns:['單字','次數'],rows:ranked},result:ranked})
      ];
    }
  };

  models['thread-interleaving'] = {
    title:'讀取與寫回的交錯',
    inputs:[field('schedule','排程（兩個 A、兩個 B）','ABAB'),field('locked','完整操作加鎖（0 關、1 開）',0,'number')],
    presets:[preset('更新遺失',{schedule:'ABAB',locked:0}),preset('同排程加鎖',{schedule:'ABAB',locked:1}),preset('依序完成',{schedule:'AABB',locked:0})],
    run(input){
      const schedule=String(input.schedule??'').replaceAll(' ','').toUpperCase();
      if([...schedule].sort().join('')!=='AABB')fail('排程須恰好包含兩個 A 與兩個 B，例如 ABAB。');
      const locked=integer(input.locked,0,1,'加鎖'),phase={A:0,B:0},local={},pending=[...schedule];
      let value=0,owner=null;
      const snap=(title,message)=>frame(title,message,[row('尚未執行的排程',pending)],{'共享 value':value,'持鎖者':owner??'無'},{table:{columns:['工作者','本機暫存讀值','下一步'],rows:['A','B'].map(id=>[id,local[id]??'—',['讀取','寫回','完成'][phase[id]]])}});
      const frames=[snap('共享值從 0 開始','每位工作者依序執行一次讀取與一次寫回。')];
      while(pending.length){
        const worker=pending.shift();
        if(locked&&owner!==null&&owner!==worker){pending.push(worker);frames.push(snap(worker+' 等待鎖','鎖正被 '+owner+' 拿著，'+worker+' 先讓出排程，等它寫回後再重試。'));continue;}
        if(phase[worker]===0){
          if(locked)owner=worker;
          local[worker]=value;phase[worker]++;
          frames.push(snap(worker+' 讀到 '+value,'讀到的值先存在 '+worker+' 自己的區域變數裡，這時還沒改動共享的 value。'));
        }else{
          value=local[worker]+1;phase[worker]++;owner=null;
          frames.push(snap(worker+' 寫回 '+value,'把剛才暫存的 '+local[worker]+' 加一後，直接覆寫回共享計數器。'));
        }
      }
      frames.at(-1).result={value,local,locked:Boolean(locked)};return frames;
    }
  };

  models['oracle-search'] = {
    title:'每次回覆刪去一半候選',
    inputs:[field('n','上界 n（1–128）',20,'number'),field('secret','隱藏答案（1–n）',14,'number')],
    presets:[preset('中間答案',{n:20,secret:14}),preset('最右邊界',{n:100,secret:100}),preset('只有一個候選',{n:1,secret:1})],
    run(input){
      const n=integer(input.n,1,128,'上界'),secret=integer(input.secret,1,n,'隱藏答案');
      let low=1,high=n,queries=0;const history=[],budget=Math.floor(Math.log2(n))+1;
      const candidates=()=>high-low<16?Array.from({length:Math.max(0,high-low+1)},(_,i)=>low+i):[low,'…',high];
      const snap=(title,message,guess='—',reply='—')=>frame(title,message,[row('仍可能的答案',candidates())],{'猜測':guess,'oracle 回覆':reply,'已提問':queries,'最壞上限':budget},{table:{columns:['猜測','回覆'],rows:history}});
      const frames=[snap('答案在 [1, '+n+']','只靠 oracle 告訴你的大小方向來縮小候選。')];
      while(low<=high){
        const mid=Math.floor((low+high)/2),answer=Math.sign(secret-mid);queries++;history.push([mid,answer]);
        if(answer===0){frames.push(snap('找到 '+mid,'oracle 回覆 0，搜尋結束。',mid,0));frames.at(-1).result={answer:mid,queries,budget};return frames;}
        if(answer>0)low=mid+1;else high=mid-1;
        frames.push(snap('詢問 '+mid+' → '+answer,answer>0?'答案更大，刪去中點與左半部。':'答案更小，刪去中點與右半部。',mid,answer));
      }
      return frames;
    }
  };

  models['triple-enumeration'] = {
    title:'遞增索引列舉三個位置',
    inputs:[field('values','整數（0–8 個）','1,1,2,3'),field('target','目標總和（−300–300）',6,'number')],
    presets:[preset('相同值，不同索引',{values:'1,1,2,3',target:6}),preset('四個零',{values:'0,0,0,0',target:0}),preset('不足三個位置',{values:'2,4',target:6})],
    run(input){
      const values=numbers(input.values,8),target=integer(input.target,-300,300,'目標總和'),answers=[],frames=[];
      let examined=0;
      const snap=(title,message,active=[],sum='—')=>frame(title,message,[row('原陣列',values.map((v,i)=>marked(i+':'+v,active.includes(i)?'active':'muted')))],{'目標':target,'目前總和':sum,'已檢查':examined,'已找到':answers.length},{table:{columns:['i','j','k'],rows:answers}});
      frames.push(snap('固定 i < j < k','每個三索引集合都只會以唯一的遞增順序出現一次。'));
      for(let i=0;i<values.length;i++)for(let j=i+1;j<values.length;j++)for(let k=j+1;k<values.length;k++){
        const sum=values[i]+values[j]+values[k];examined++;if(sum===target)answers.push([i,j,k]);
        frames.push(snap('檢查 ('+[i,j,k].join(', ')+')',sum===target?'總和符合，把這組索引加入答案。':'這組總和不對，換下一組遞增索引繼續試。',[i,j,k],sum));
      }
      frames.push(snap('完成，共 '+answers.length+' 組','所有合法三索引組合都已檢查完畢。'));frames.at(-1).result={answers,examined};return frames;
    }
  };

  models['subset-mitm'] = {
    title:'左右子集合總和配對',
    inputs:[field('values','整數（0–10 個）','4,-1,6,0'),field('target','目標總和（−1000–1000）',9,'number')],
    presets:[preset('零造成不同子集合',{values:'4,-1,6,0',target:9}),preset('三個零',{values:'0,0,0',target:0}),preset('空集合也算一種',{values:'',target:0})],
    run(input){
      const values=numbers(input.values,10),target=integer(input.target,-1000,1000,'目標'),middle=Math.floor(values.length/2),left=[0],right=[0],matches=[],frames=[];
      let count=0;
      const snap=(title,message)=>frame(title,message,[row('左半總和',left),row('右半總和',right)],{'目標':target,'累積答案':count},{table:{columns:['左和 a','需要 target−a','右側次數','累積'],rows:matches}});
      frames.push(snap('兩邊先放空集合的 0','任何一個完整子集合，都能唯一拆成一組左半選法跟一組右半選法。'));
      for(const [name,part,sums] of [['左',values.slice(0,middle),left],['右',values.slice(middle),right]]){
        for(const value of part){
          const added=sums.map(sum=>sum+value);sums.push(...added);
          frames.push(snap(name+'半加入 '+value,'原本的總和代表不選，加上 '+value+' 代表選這個位置；重複的總和也要各自保留。'));
        }
      }
      const frequency=new Map();for(const sum of right)frequency.set(sum,(frequency.get(sum)||0)+1);
      for(const a of left){
        const needed=target-a,times=frequency.get(needed)||0;count+=times;matches.push([a,needed,times,count]);
        frames.push(snap('左和 '+a+' 尋找 '+needed,'右半有 '+times+' 個子集合可配成目標。'));
      }
      frames.at(-1).result={count,left:[...left],right:[...right]};return frames;
    }
  };

  models['fcfs-simulation'] = {
    title:'單台機器依到達順序處理',
    inputs:[field('jobs','工作（到達:處理時間，以逗號分隔）','0:3,1:2,8:1')],
    presets:[preset('忙碌與空檔',{jobs:'0:3,1:2,8:1'}),preset('同時抵達',{jobs:'4:3,4:1'}),preset('輸入未排序',{jobs:'8:1,0:3,1:2'})],
    run(input){
      const raw=String(input.jobs??'').trim(),jobs=raw?raw.split(',').map((part,id)=>{const pair=part.trim().split(':');if(pair.length!==2)fail('請使用 0:3 的工作格式。');return {id,arrival:integer(pair[0],0,50,'到達時間'),duration:integer(pair[1],1,12,'處理時間')};}):[];
      if(jobs.length>8)fail('最多輸入 8 筆工作。');
      jobs.sort((a,b)=>a.arrival-b.arrival||a.id-b.id);
      const result=[],frames=[];let now=0;
      const snap=(title,message,active=null)=>frame(title,message,[row('處理順序',jobs.map(j=>marked('工作 '+j.id+' @'+j.arrival,j.id===active?'active':result.some(r=>r[0]===j.id)?'done':'muted')))],{'目前時間':now},{table:{columns:['工作','開始','完成','等待'],rows:result}});
      frames.push(snap('按到達時間排列','同一時間到的工作，按照原本輸入的先後順序排隊處理。'));
      for(const job of jobs){
        if(now<job.arrival){const from=now;now=job.arrival;frames.push(snap('空閒 '+from+' → '+now,'這段空檔沒有其他工作進來，直接把模擬時間快轉到下一筆工作抵達的時刻。',job.id));}
        const start=now,finish=start+job.duration,wait=start-job.arrival;
        frames.push(snap('工作 '+job.id+' 開始','開始於 '+start+'，已等待 '+wait+'；預計 '+finish+' 完成。',job.id));
        now=finish;result.push([job.id,start,finish,wait]);
        frames.push(snap('工作 '+job.id+' 完成','機器在 '+finish+' 釋放，接著看下一筆工作。',job.id));
      }
      frames.at(-1).result={jobs:result,finish:now,totalWait:result.reduce((sum,r)=>sum+r[3],0)};return frames;
    }
  };
  return models;
});

/* Pure, input-driven traces for foundational categories. */
(function(root,factory){const models=factory();if(typeof module==='object'&&module.exports)module.exports=models;else root.TopicModels=Object.assign(root.TopicModels||{},models);})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const models={};
const copy=x=>JSON.parse(JSON.stringify(x));
const num=(v,min,max,label)=>{if(String(v).trim()===''||!Number.isInteger(Number(v))||Number(v)<min||Number(v)>max)throw Error(label+'請填 '+min+'–'+max+' 的整數。');return Number(v);};
const nums=(v,minLength=0,maxLength=12)=>{const s=String(v??'').trim(),a=s?s.split(',').map(x=>num(x,-999,999,'陣列元素')):[];if(a.length<minLength||a.length>maxLength)throw Error('請填 '+minLength+'–'+maxLength+' 個整數，以逗號分隔。');return a;};
const input=(name,label,value,type='text')=>({name,label,value,type});
const row=(label,a,active=-1)=>({label,cells:a.map((v,i)=>({text:String(v),state:i===active?'active':''}))});
const frame=(title,explanation,rows,vars={},extra={})=>({title,explanation,rows,vars,...extra});
models['prefix-sum']={title:'兩道前綴之間的總和',inputs:[input('array','整數（最多 12 個）','3, -2, 5, 1, 4'),input('left','起點 left','1','number'),input('right','終點 right（不含）','4','number')],presets:[{label:'含負數',values:{array:'3, -2, 5, 1, 4',left:1,right:4}},{label:'空區間',values:{array:'3, -2, 5',left:2,right:2}},{label:'空陣列',values:{array:'',left:0,right:0}}],run(p){
 const a=nums(p.array),l=num(p.left,0,a.length,'left'),r=num(p.right,l,a.length,'right'),prefix=[0],f=[];
 f.push(frame('保留空前綴','prefix[0] = 0，代表還沒讀入任何元素。',[row('資料',a),row('prefix',prefix)],{left:l,right:r}));
 for(let i=0;i<a.length;i++){prefix.push(prefix.at(-1)+a[i]);f.push(frame('累積到位置 '+(i+1),'prefix['+(i+1)+'] = '+prefix[i]+' + '+a[i]+' = '+prefix[i+1]+'。',[row('資料',a,i),row('prefix',prefix,i+1)],{已處理:i+1}));}
 const sum=prefix[r]-prefix[l];f.push(frame('扣掉左邊那一段','prefix['+r+'] − prefix['+l+'] = '+prefix[r]+' − '+prefix[l]+' = '+sum+'。',[row('資料',a),row('prefix',prefix)],{left:l,right:r,區間和:sum},{result:sum}));return f;
}};
models['frequency-count']={title:'相同數值可以配出幾對',inputs:[input('array','整數（最多 12 個）','2, 1, 2, 2, 1')],presets:[{label:'三個 2',values:{array:'2, 1, 2, 2, 1'}},{label:'全部不同',values:{array:'1, 2, 3'}},{label:'空輸入',values:{array:''}}],run(p){
 const a=nums(p.array),counts={},f=[],rows=i=>[row('資料',a,i)];
 let pairs=0;f.push(frame('先查表，再把次數加一','每讀到一個新元素，只跟前面已經出現過的相同數值配對。',rows(-1),{配對數:0}));
 for(let i=0;i<a.length;i++){const old=counts[a[i]]||0;pairs+=old;counts[a[i]]=old+1;f.push(frame('讀到 '+a[i],'先前有 '+old+' 個 '+a[i]+'，新增 '+old+' 對，再把次數加一。',rows(i),{配對數:pairs},{table:{columns:['數值','次數'],rows:Object.entries(counts)},result:{counts:copy(counts),pairs}}));}
 f.push(frame('計數完成','每一對都在右邊那個元素登場時剛好算到一次。',rows(-1),{配對數:pairs},{table:{columns:['數值','次數'],rows:Object.entries(counts)},result:{counts,pairs}}));return f;
}};
models['matrix-cost']={title:'從上方與左方挑成本較小的一條',inputs:[input('grid','矩陣：逗號分欄、分號換列，x 是障礙（最多 4×5）','1,3,1;1,x,1;4,2,1')],presets:[{label:'中間有障礙',values:{grid:'1,3,1;1,x,1;4,2,1'}},{label:'路線封住',values:{grid:'1,x; x,2'}},{label:'單格',values:{grid:'7'}},{label:'負成本與障礙',values:{grid:'1,-5,2;2,x,-4'}}],run(p){
 const parts=String(p.grid??'').trim().split(';'),grid=parts.map(r=>r.split(',').map(v=>v.trim().toLowerCase()==='x'?null:num(v,-9,99,'格子成本')));
 const m=grid.length,n=grid[0].length;if(m>4||n>5||grid.some(r=>r.length!==n))throw Error('請填列長一致、最多 4×5 的矩陣。');const dp=Array.from({length:m},()=>Array(n).fill(Infinity)),f=[];
 const table=()=>({columns:['row / col',...Array.from({length:n},(_,i)=>String(i))],rows:dp.map((r,i)=>[i,...r.map((v,j)=>grid[i][j]===null?'障礙':v===Infinity?'∞':v)])});
 f.push(frame('從左上開始','只能往右或往下走，起點本身也要計入成本。',[],{},{table:table()}));
 for(let r=0;r<m;r++)for(let c=0;c<n;c++){const cost=grid[r][c],above=r?dp[r-1][c]:Infinity,left=c?dp[r][c-1]:Infinity;if(cost!==null)dp[r][c]=r===0&&c===0?cost:Math.min(above,left)+cost;f.push(frame('處理 ('+r+', '+c+')',cost===null?'障礙格維持 ∞，之後的格子不能從這裡走過來。':r===0&&c===0?'起點先填入自己的成本 '+cost+'。':'min('+(above===Infinity?'∞':above)+', '+(left===Infinity?'∞':left)+') + '+cost+' = '+(dp[r][c]===Infinity?'∞':dp[r][c])+'。',[row('這一列成本',grid[r].map(v=>v===null?'x':v),c)],{row:r,col:c},{table:table()}));}
 const result=dp[m-1][n-1]===Infinity?null:dp[m-1][n-1];f.push(frame('查看終點右下角',result===null?'右下角還是 ∞，代表沒有走得通的路徑。':'右下角的最小總成本是 '+result+'。',[],{答案:result===null?'無路可走':result},{table:table(),result}));return f;
}};
models['monotonic-queue']={title:'視窗最大值的候選隊伍',inputs:[input('array','整數（1–12 個）','1, 3, -1, -3, 5, 3, 6, 7'),input('k','視窗長度 k',3,'number')],presets:[{label:'起伏',values:{array:'1, 3, -1, -3, 5, 3, 6, 7',k:3}},{label:'相同數值',values:{array:'2, 2, 2, 2',k:2}},{label:'遞減',values:{array:'9, 7, 5, 3',k:2}}],run(p){
 const a=nums(p.array,1),k=num(p.k,1,a.length,'k'),q=[],answer=[],f=[],show=(title,explanation,i)=>f.push(frame(title,explanation,[row('資料',a,i),row('候選索引',q),row('候選值',q.map(j=>a[j])),row('各窗最大值',answer)],{right:i,left:Math.max(0,i-k+1)}));
 show('準備候選佇列','佇列前端放的是目前最早進來、也是最大的候選。',-1);
 for(let i=0;i<a.length;i++){while(q.length&&q[0]<=i-k){const j=q.shift();show('移除過期索引 '+j,'索引 '+j+' 已經滑出視窗左界了。',i);}while(q.length&&a[q.at(-1)]<=a[i]){const j=q.pop();show('佇列尾端的候選 '+j+' 退場','新進來的 '+a[i]+' 沒有比較小，而且比較晚過期，前面那格再也用不到了。',i);}q.push(i);show('加入索引 '+i,'佇列裡的值維持由大到小，索引則由小到大排列。',i);if(i>=k-1){answer.push(a[q[0]]);show('記下這個視窗的答案','佇列前端 '+q[0]+' 對應的值 '+a[q[0]]+' 就是這個視窗的最大值。',i);}}
 f.push(frame('所有視窗完成','每個索引最多進佇列一次、出佇列一次，整體時間複雜度是 O(n)。',[row('最大值',answer)],{k},{result:answer}));return f;
}};
models['bitmask-set']={title:'用一排位元保存集合',inputs:[input('mask','mask（0–63）',10,'number'),input('bit','位置（0–5）',2,'number'),input('operation','操作 set、clear 或 toggle','set')],presets:[{label:'加入位置 2',values:{mask:10,bit:2,operation:'set'}},{label:'移除位置 3',values:{mask:10,bit:3,operation:'clear'}},{label:'切換位置 1',values:{mask:10,bit:1,operation:'toggle'}}],run(p){
 const m=num(p.mask,0,63,'mask'),bit=num(p.bit,0,5,'位置'),op=String(p.operation).trim().toLowerCase();if(!['set','clear','toggle'].includes(op))throw Error('操作請填 set、clear 或 toggle。');
 const bits=x=>Array.from({length:6},(_,i)=>({text:String((x>>(5-i))&1),state:5-i===bit?'active':''})),flag=1<<bit,value=op==='set'?m|flag:op==='clear'?m&~flag:m^flag;
 return [frame('讀取集合','最右邊是第 0 位，值為 1 代表該元素在集合裡。',[row('位置',[5,4,3,2,1,0]),{label:'mask',cells:bits(m)}],{mask:m}),frame('建立單一位置','1 << '+bit+' = '+flag+'，只有第 '+bit+' 位是 1。',[{label:'mask',cells:bits(m)},{label:'旗標',cells:bits(flag)}],{原本存在:Boolean(m&flag)?'是':'否'}),frame('套用 '+op,op==='set'?'用 OR 把指定位元設成 1。':op==='clear'?'先把旗標位元反轉再做 AND，就能把指定位元清成 0。':'用 XOR 翻轉指定位元，其他位置維持原樣。',[{label:'原值',cells:bits(m)},{label:'結果',cells:bits(value)}],{結果:value},{result:{mask:value,members:Array.from({length:6},(_,i)=>i).filter(i=>value&(1<<i))}})];
}};

function treePicture(a,current=-1,done=[]){
 const depth=Math.max(1,Math.floor(Math.log2(Math.max(1,a.length)))+1);
 const nodes=a.flatMap((v,i)=>v===null?[]:[{id:String(i),label:String(v),x:(i-(2**Math.floor(Math.log2(i+1))-1)+.5)*600/2**Math.floor(Math.log2(i+1)),y:30+Math.floor(Math.log2(i+1))*220/Math.max(1,depth-1),state:i===current?'active':done.includes(i)?'done':''}]);
 return {nodes,edges:nodes.filter(n=>n.id!=='0').map(n=>({from:String(Math.floor((Number(n.id)-1)/2)),to:n.id,directed:true}))};
}
models['tree-dfs']={title:'同一棵樹，三種輸出時機',inputs:[input('tree','依陣列位置填樹（最多 15 格，null 是空節點）','5, 3, 8, 1, 4, null, 9'),input('order','順序 pre、in 或 post','in')],presets:[{label:'中序',values:{tree:'5, 3, 8, 1, 4, null, 9',order:'in'}},{label:'前序',values:{tree:'5, 3, 8, 1, 4, null, 9',order:'pre'}},{label:'後序',values:{tree:'5, 3, 8, 1, 4, null, 9',order:'post'}},{label:'空樹',values:{tree:'',order:'in'}},{label:'稀疏右枝',values:{tree:'1,null,2,null,null,3,4',order:'in'}}],run(p){
 const s=String(p.tree??'').trim(),a=s?s.split(',').map(v=>v.trim().toLowerCase()==='null'?null:num(v,-999,999,'節點')):[],order=String(p.order).trim().toLowerCase();
 if(a.length>15)throw Error('樹最多填 15 格。');if(!['pre','in','post'].includes(order))throw Error('順序請填 pre、in 或 post。');
 a.forEach((v,i)=>{if(v!==null&&i>0&&a[Math.floor((i-1)/2)]===null)throw Error('有值的節點上方也需要有父節點。');});
 const stack=[],output=[],done=[],f=[],show=(t,e,i)=>f.push(frame(t,e,[row('呼叫堆疊',stack.map(j=>a[j])),row('輸出',output)],{順序:order},{graph:treePicture(a,i,done)}));
 const emit=i=>{output.push(a[i]);done.push(i);show('輸出 '+a[i],'這一步在'+({pre:'走左子樹之前',in:'走完左子樹、進右子樹之前',post:'左右子樹都走完之後'})[order]+'記下節點值。',i);};
 function visit(i){if(i>=a.length||a[i]===null)return;stack.push(i);show('進入 '+a[i],'先把這層放進呼叫堆疊，等下走完子樹才能回到父節點繼續。',i);if(order==='pre')emit(i);visit(2*i+1);if(order==='in')emit(i);visit(2*i+2);if(order==='post')emit(i);stack.pop();show('回到上一層','這個節點的左右分支都走完了，從呼叫堆疊彈出。',i);}
 show('從根節點開始','位置 i 的左右子節點在 2i+1 與 2i+2；null 表示沒有節點。',-1);visit(0);f.push(frame('走訪完成','每個非空節點只會進入一次，時間 O(n)，呼叫堆疊最深為樹高 O(h)。',[row('輸出',output)],{節點數:output.length},{graph:treePicture(a,-1,done),result:output}));return f;
}};
models['bst-search']={title:'BST 每走一步，排除一側',inputs:[input('array','插入順序（最多 10 個不同整數）','8, 3, 10, 1, 6, 9'),input('target','目標值',6,'number')],presets:[{label:'有找到',values:{array:'8, 3, 10, 1, 6, 9',target:6}},{label:'不存在',values:{array:'8, 3, 10, 1, 6, 9',target:7}},{label:'偏斜樹',values:{array:'1, 2, 3, 4, 5',target:5}}],run(p){
 const a=nums(p.array,0,10);if(new Set(a).size!==a.length)throw Error('這個 BST 範例不能有重複整數，請換一組數字。');const target=num(p.target,-999,999,'target'),nodes=[];
 for(const value of a){const n={id:nodes.length,value,left:null,right:null};if(!nodes.length){nodes.push(n);continue;}let at=0;while(true){const side=value<nodes[at].value?'left':'right';if(nodes[at][side]===null){nodes[at][side]=n.id;break;}at=nodes[at][side];}nodes.push(n);}
 const sorted=[...a].sort((x,y)=>x-y),depths={};function depth(i,d){if(i===null)return;depths[i]=d;depth(nodes[i].left,d+1);depth(nodes[i].right,d+1);}if(nodes.length)depth(0,0);
 const maxDepth=Math.max(1,...Object.values(depths)),seen=[],f=[];
 const graph=current=>({nodes:nodes.map(n=>({id:String(n.id),label:String(n.value),x:35+(sorted.indexOf(n.value)+.5)*530/Math.max(1,sorted.length),y:30+depths[n.id]*235/maxDepth,state:n.id===current?'active':seen.includes(n.id)?'done':''})),edges:nodes.flatMap(n=>[n.left,n.right].filter(x=>x!==null).map(x=>({from:String(n.id),to:String(x),directed:true})))});
 let at=nodes.length?0:null,found=false;f.push(frame('沿著大小關係找','每個節點的左子樹都比它小，右子樹都比它大。',[],{target},{graph:graph(null)}));
 while(at!==null){const n=nodes[at];seen.push(at);if(n.value===target){found=true;f.push(frame('找到 '+target,'剛好命中這個節點。',[row('走過的值',seen.map(i=>nodes[i].value))],{target},{graph:graph(at)}));break;}const side=target<n.value?'left':'right';f.push(frame('往'+(side==='left'?'左':'右')+'走',target+(side==='left'?' < ':' > ')+n.value+'，另一邊的子樹可以直接排除。',[row('走過的值',seen.map(i=>nodes[i].value))],{target},{graph:graph(at)}));at=n[side];}
 f.push(frame(found?'搜尋完成':'走到空連結',found?'找到目標。':'已經走到空指標，整棵樹都確定沒有這個目標值。',[row('走過的值',seen.map(i=>nodes[i].value))],{找到:found?'是':'否',比較次數:seen.length},{graph:graph(null),result:{found,path:seen.map(i=>nodes[i].value)}}));return f;
}};
models['topological-sort']={title:'先做沒有前置工作的項目',inputs:[input('edges','A–F 的相依邊，例如 A-B 表示 A 先做','A-C, B-C, C-D, C-E, E-F')],presets:[{label:'有相依',values:{edges:'A-C, B-C, C-D, C-E, E-F'}},{label:'成環',values:{edges:'A-B, B-C, C-A, D-E'}},{label:'互相獨立',values:{edges:''}}],run(p){
 const names=['A','B','C','D','E','F'],edges=[],seen=new Set();
 if(String(p.edges??'').trim())for(const token of String(p.edges).split(',')){const m=/^([A-F])\s*-\s*([A-F])$/.exec(token.trim().toUpperCase());if(!m)throw Error('相依邊請用 A-B，節點限 A–F。');if(!seen.has(m[1]+m[2])){edges.push([m[1],m[2]]);seen.add(m[1]+m[2]);}}
 const degree=Object.fromEntries(names.map(n=>[n,0]));edges.forEach(([,b])=>degree[b]++);const q=names.filter(n=>degree[n]===0),order=[],f=[];
 const show=(title,explanation,current)=>f.push(frame(title,explanation,[row('待辦佇列',q),row('完成順序',order)],{}, {table:{columns:['工作','剩餘前置數'],rows:names.map(n=>[n,degree[n]])},graph:{nodes:names.map((id,i)=>({id,label:id,x:300+230*Math.cos(i*Math.PI/3),y:150+110*Math.sin(i*Math.PI/3),state:id===current?'active':order.includes(id)?'done':''})),edges:edges.map(([from,to])=>({from,to,directed:true}))}}));
 show('找入度為 0 的工作','入度代表還剩幾項前置工作沒做完。');
 while(q.length){const v=q.shift();order.push(v);show('完成 '+v,'從待辦佇列取出 '+v+'。',v);for(const [a,b]of edges)if(a===v){degree[b]--;if(degree[b]===0)q.push(b);show('解除 '+b+' 的一項前置',b+' 剩下 '+degree[b]+' 項前置工作。',b);}}
 const cycle=order.length<names.length;f.push(frame(cycle?'剩下的工作卡在相依環':'相依工作全部完成',cycle?'待辦佇列空了，卻還有工作的入度大於 0，代表它們卡在循環相依的環裡。':'每條相依邊的起點都已經排在終點的前面。',[row('完成順序',order)],{有環:cycle?'是':'否'},{result:{order,cycle,blocked:names.filter(n=>degree[n]>0)}}));return f;
}};
models['trie-prefix']={title:'沿共同字首前進',inputs:[input('words','單字（最多 6 個，每個 1–6 個英文字母）','tea, ten, to, in, inn'),input('query','查詢字首或單字','te')],presets:[{label:'共同字首',values:{words:'tea, ten, to, in, inn',query:'te'}},{label:'完整單字',values:{words:'tea, ten, to, in, inn',query:'ten'}},{label:'路徑中斷',values:{words:'tea, ten, to',query:'team'}}],run(p){
 const words=String(p.words??'').trim()?String(p.words).split(',').map(w=>w.trim().toLowerCase()):[],query=String(p.query??'').trim().toLowerCase();
 if(words.length>6||words.some(w=>!/^[a-z]{1,6}$/.test(w))||!/^[a-z]{0,6}$/.test(query))throw Error('單字限 1–6 個英文字母、最多 6 個；查詢可留空。');
 const root={children:{},end:false},all=[['',root]],f=[];
 const show=(t,e,path)=>f.push(frame(t,e,[row('目前字首',[path||'∅'])],{}, {table:{columns:['字首','下一個字元','完整單字'],rows:all.map(([s,n])=>[s||'∅',Object.keys(n.children).join(', ')||'—',n.end?'是':'否'])}}));
 show('從空字首開始','每條邊代表一個字元，節點本身另外標記有沒有單字在這裡結尾。','');
 for(const word of words){let node=root,path='';for(const ch of word){path+=ch;if(!node.children[ch]){node.children[ch]={children:{},end:false};all.push([path,node.children[ch]]);}node=node.children[ch];show('加入 '+word,'沿著字元 '+ch+'，走到字首 '+path+'。',path);}node.end=true;show('標記單字結尾',word+' 在這個節點結束。',word);}
 let node=root,path='',prefix=true;for(const ch of query){path+=ch;if(!node.children[ch]){prefix=false;show('沒有 '+ch+' 這條邊','字首 '+path+' 的路徑中斷。',path);break;}node=node.children[ch];show('查詢走到 '+path,'沿著既有的 '+ch+' 邊前進。',path);}
 const exact=prefix&&node.end;f.push(frame('查詢完成',prefix?(exact?'查詢同時符合字首與完整單字。':'這條路徑有走到，但終點還沒標記成完整單字。'):'字首路徑不存在。',[row('查詢',[query||'∅'])],{字首存在:prefix?'是':'否',完整單字:exact?'是':'否'},{result:{prefix,exact}}));return f;
}};

models['recursion-sum']={title:'分成兩半，總和往上合',inputs:[input('array','整數（最多 8 個）','7, -2, 5, 4')],presets:[{label:'兩半各自求和',values:{array:'7, -2, 5, 4'}},{label:'一個值',values:{array:'7'}},{label:'空輸入',values:{array:''}}],run(p){
 const a=nums(p.array,0,8),stack=[],f=[];const show=(title,explanation,l,r,value)=>f.push(frame(title,explanation,[row('資料',a),row('這層區間',a.slice(l,r)),row('呼叫堆疊',stack)],{lo:l,hi:r,回傳值:value===undefined?'等待子呼叫':value}));
 function sum(lo,hi){stack.push('['+lo+','+hi+')');show('呼叫 total('+lo+', '+hi+')','這層處理半開區間 ['+lo+', '+hi+')。',lo,hi);if(hi-lo<=1){const value=lo===hi?0:a[lo];show('碰到基底',lo===hi?'空區間回傳 0。':'單一元素回傳 '+value+'。',lo,hi,value);stack.pop();return value;}const mid=Math.floor((lo+hi)/2),left=sum(lo,mid),right=sum(mid,hi),value=left+right;show('合併左右答案',left+' + '+right+' = '+value+'。',lo,hi,value);stack.pop();return value;}
 const result=sum(0,a.length);f.push(frame('最外層收到答案','每層只傳索引邊界進來，各自等左右兩半回傳總和再相加；最大呼叫深度 O(log n)。',[row('資料',a)],{總和:result},{result}));return f;
}};
models['memo-coins']={title:'相同剩餘金額，只展開一次',inputs:[input('coins','正整數面額（最多 5 種）','1, 3, 4'),input('amount','金額（0–14）',6,'number')],presets:[{label:'重複子問題',values:{coins:'1, 3, 4',amount:6}},{label:'湊不出來',values:{coins:'2, 4',amount:7}},{label:'零元',values:{coins:'2, 3',amount:0}}],run(p){
 const values=[...new Set(nums(p.coins,1,5))].sort((a,b)=>a-b);if(values.some(c=>c<=0))throw Error('面額請填正整數。');const amount=num(p.amount,0,14,'金額'),memo={},stack=[],f=[];let calls=0,hits=0;
 const display=v=>v===Infinity?'∞':v,show=(title,explanation)=>f.push(frame(title,explanation,[row('呼叫堆疊',stack.map(x=>'best('+x+')'))],{呼叫數:calls,快取命中:hits},{table:{columns:['剩餘金額','最少硬幣數'],rows:Object.entries(memo).map(([k,v])=>[k,display(v)])}}));
 function best(remain){calls++;stack.push(remain);if(Object.hasOwn(memo,remain)){hits++;show('取回 best('+remain+')','這個剩餘金額算過了，答案是 '+display(memo[remain])+'。');stack.pop();return memo[remain];}show('求 best('+remain+')',remain===0?'零元需要 0 枚硬幣。':'試用每一種不超過剩餘金額的面額。');let answer=remain===0?0:Infinity;for(const coin of values){if(coin>remain)break;const sub=best(remain-coin);answer=Math.min(answer,1+sub);show('試用面額 '+coin,'1 + best('+(remain-coin)+') = '+display(1+sub)+'，目前最少 '+display(answer)+' 枚。');}memo[remain]=answer;show('記下 best('+remain+')','把 '+display(answer)+' 存進快取；∞ 代表這個金額湊不出來。');stack.pop();return answer;}
 const value=best(amount),result=value===Infinity?-1:value;f.push(frame('計算完成','每個剩餘金額最多只會展開計算一次，每次輪流試用所有面額。',[row('面額',values)],{金額:amount,答案:result,快取命中:hits},{result:{value:result,calls,hits,memo:Object.fromEntries(Object.entries(memo).map(([k,v])=>[k,v===Infinity?null:v]))}}));return f;
}};

models['unique-string']={title:'重複字元出現，左界跳到哪裡',inputs:[input('text','字串（最多 18 個 Unicode 碼位）','abcaacbb')],presets:[{label:'左界跳躍',values:{text:'abcaacbb'}},{label:'重複在視窗外',values:{text:'abba'}},{label:'中文與表情符號',values:{text:'你🙂好🙂你'}},{label:'空字串',values:{text:''}}],run(p){
 const a=Array.from(String(p.text??''));if(a.length>18)throw Error('請填最多 18 個 Unicode 字元。');const last=new Map(),f=[];let left=0,best=[0,0];
 f.push(frame('先保留空視窗','last 用來記住每個字元最近一次出現的索引。',[row('字元',a)],{left:0,right:0,最長長度:0}));
 for(let right=0;right<a.length;right++){const ch=a[right],previous=last.get(ch);if(previous!==undefined)left=Math.max(left,previous+1);last.set(ch,right);if(right-left+1>best[1]-best[0])best=[left,right+1];f.push(frame('讀到「'+ch+'」',previous===undefined?'這個字元還沒在前面看過，視窗直接向右拉長。':'上一次出現在索引 '+previous+'；為了不往回退，left 取原本位置跟 '+(previous+1)+' 當中較大的那個。',[row('字元',a,right),row('目前視窗',a.slice(left,right+1)),row('目前最長',a.slice(...best))],{left,right,最長長度:best[1]-best[0]},{table:{columns:['字元','最近位置'],rows:[...last]}}));}
 f.push(frame('最長的不重複片段','長度依 Unicode code point 計算，每個字元只會進出視窗一次。',[row('答案',a.slice(...best))],{長度:best[1]-best[0]},{result:{length:best[1]-best[0],text:a.slice(...best).join(''),left:best[0],right:best[1]}}));return f;
}};

return models;
});

(function (root, factory) {
  const models = factory();
  if (typeof module === 'object' && module.exports) module.exports = models;
  else root.TopicModels = Object.assign(root.TopicModels || {}, models);
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  const models = {};
  const field = (name, label, value, type = 'text') => ({name, label, value, type});
  const preset = (label, values) => ({label, values});
  function integer(value, label, min, max) {
    const x = Number(value);
    if (String(value).trim() === '' || !Number.isInteger(x) || x < min || x > max) throw new Error(label + '請填 ' + min + '～' + max + ' 的整數。');
    return x;
  }
  function numbers(text, empty = true) {
    if (!String(text).trim() && empty) return [];
    const a = String(text).split(',').map(x => integer(x.trim(), '數值', -99, 99));
    if (a.length > 12) throw new Error('一次最多輸入 12 個數值。');
    return a;
  }
  const cells = (values, active = [], done = []) => values.map((value, i) => ({text:String(value), state:active.includes(i) ? 'active' : done.includes(i) ? 'done' : ''}));
  const row = (label, values, active, done) => ({label, cells: cells(values, active, done)});
  const frame = (title, explanation, rows = [], vars = {}, extra = {}) => ({title, explanation, rows, vars, ...extra});
  const snapshot = value => JSON.parse(JSON.stringify(value));
  const pretty = value => value === Infinity ? '∞' : String(value);
  function graphInput(input, weighted = false, directed = false) {
    const n = integer(input.n, '節點數', 1, 8);
    const entries = String(input.edges).trim() ? String(input.edges).split(',') : [];
    if (entries.length > 18) throw new Error('一次最多輸入 18 條邊。');
    const expression = weighted ? /^(\d+)\s*(?:>|-)\s*(\d+)\s*:\s*(-?\d+)$/ : /^(\d+)\s*(?:>|-)\s*(\d+)$/;
    const edges = entries.map((entry, id) => {
      const match = entry.trim().match(expression);
      if (!match) throw new Error(weighted ? '邊請寫成 0>1:3，用逗號分隔。' : '邊請寫成 0-1，用逗號分隔。');
      const a = integer(match[1], '端點', 0, n - 1), b = integer(match[2], '端點', 0, n - 1);
      return {a, b, w:weighted ? integer(match[3], '權重', -20, 20) : 1, id};
    });
    return {n, edges, directed};
  }
  function graphView(g, activeNodes = [], chosen = [], currentEdge = null, labels = {}) {
    return {
      nodes:Array.from({length:g.n}, (_, i) => ({id:String(i), label:labels[i] || String(i), x:300 + 210 * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / g.n), y:150 + 110 * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / g.n), state:activeNodes.includes(i) ? 'active' : ''})),
      edges:g.edges.map(e => ({from:String(e.a), to:String(e.b), label:g.weighted ? String(e.w) : '#' + e.id, directed:g.directed, state:e.id === currentEdge ? 'active' : chosen.includes(e.id) ? 'done' : ''}))
    };
  }

  models['segment-tree'] = {
    title:'區間加總與單點修改',
    inputs:[field('array', '數列（1–8 項）', '2, 1, 5, 3, 4, 6'), field('index', '修改索引', 2, 'number'), field('value', '改成', 9, 'number'), field('left', '查詢左端', 1, 'number'), field('right', '查詢右端（不含）', 5, 'number')],
    presets:[preset('修改後查詢', {array:'2,1,5,3,4,6',index:2,value:9,left:1,right:5}), preset('負數與空區間', {array:'-3,2,-5',index:0,value:-4,left:1,right:1})],
    run(input) {
      const a = numbers(input.array, false), index = integer(input.index, '修改索引', 0, a.length - 1), value = integer(input.value, '新數值', -99, 99);
      if (a.length > 8) throw new Error('線段樹圖一次顯示 1～8 個數值。');
      let left = integer(input.left, '左端', 0, a.length), right = integer(input.right, '右端', left, a.length), size = 1;
      while (size < a.length) size *= 2;
      const tree = Array(2 * size).fill(0), frames = [], selected = [];
      a.forEach((x, i) => tree[size + i] = x);
      for (let p = size - 1; p; p--) tree[p] = tree[2 * p] + tree[2 * p + 1];
      function view(active = []) {
        const nodes = [], edges = [];
        for (let p = 1; p < 2 * size; p++) {
          const depth = Math.floor(Math.log2(p)), slot = p - 2 ** depth;
          nodes.push({id:String(p), label:String(tree[p]), x:(slot + .5) * 600 / 2 ** depth, y:25 + depth * 60, state:active.includes(p) ? 'active' : selected.includes(p) ? 'done' : ''});
          if (p > 1) edges.push({from:String(p >> 1), to:String(p)});
        }
        return {nodes, edges};
      }
      const push = (title, text, active, vars) => frames.push(frame(title, text, [row('原數列', a)], vars, {graph:view(active), tree:tree.slice()}));
      push('每個父節點保存兩個孩子的總和', '葉節點依序填入數列的值，補齊 2 的冪次的空位填 0。', [], {size});
      let p = size + index;
      a[index] = value; tree[p] = value;
      push('修改葉節點 ' + index, '只需沿著這片葉子的祖先一路往上重算總和。', [p], {p, value});
      while (p > 1) { p >>= 1; tree[p] = tree[2*p] + tree[2*p+1]; push('更新父節點 ' + p, tree[2*p] + ' + ' + tree[2*p+1] + ' = ' + tree[p], [p,2*p,2*p+1], {p}); }
      left += size; right += size;
      let answer = 0;
      push('把查詢邊界移到葉子層', '半開區間的右端指向第一個不被納入的葉子。', [left, right], {left, right, answer});
      while (left < right) {
        if (left & 1) { answer += tree[left]; selected.push(left); push('收下左側獨立節點', 'left 是右子節點，左兄弟落在查詢範圍外，只好把這格單獨收下。', [left], {left,right,answer}); left++; }
        if (right & 1) { right--; answer += tree[right]; selected.push(right); push('收下右側獨立節點', 'right 退一格後變成左子節點，代表這整片子樹都落在查詢範圍內。', [right], {left,right,answer}); }
        left >>= 1; right >>= 1;
        push('兩側一起升一層', '剩下的範圍交給上一層更大的完整子樹處理。', [], {left,right,answer});
      }
      frames.push(frame('區間總和：' + answer, '收下來的子樹彼此不重疊，合起來剛好覆蓋整個查詢區間。', [row('修改後', a),row('選取節點', selected)], {answer}, {graph:view(),result:answer}));
      return frames;
    }
  };

  models['fenwick-tree'] = {
    title:'沿著 lowbit 更新與查詢',
    inputs:[field('array','數列','2, 1, 5, 3, 4, 6'),field('index','增加的索引',2,'number'),field('delta','增加多少',4,'number'),field('end','查詢前幾項',5,'number')],
    presets:[preset('一路往上加',{array:'2,1,5,3,4,6',index:2,delta:4,end:5}),preset('前綴長度為零',{array:'5,-2,3',index:1,delta:-4,end:0})],
    run(input) {
      const a=numbers(input.array,false), n=a.length, index=integer(input.index,'索引',0,n-1), delta=integer(input.delta,'增量',-99,99), end=integer(input.end,'前綴長度',0,n);
      const bit=[0,...a], frames=[];
      for(let i=1;i<=n;i++){const p=i+(i&-i);if(p<=n)bit[p]+=bit[i];}
      const push=(title,text,i,answer)=>frames.push(frame(title,text,[row('數列',a),row('BIT 索引',Array.from({length:n},(_,j)=>j+1)),row('BIT 總和',bit.slice(1),i?[i-1]:[])],{i,lowbit:i?(i&-i):0,累積:answer},{table:{columns:['索引','涵蓋原數列 [l,r)'],rows:Array.from({length:n},(_,j)=>[j+1,'['+(j+1-((j+1)&-(j+1)))+','+(j+1)+')'])}}));
      push('BIT 第 i 格涵蓋 lowbit(i) 項','BIT 內部索引從 1 開始算，原數列索引一樣從 0 開始。',0,0);
      a[index]+=delta;
      for(let i=index+1;i<=n;i+=i&-i){bit[i]+=delta;push('更新 BIT['+i+']','這個區間有蓋到原索引 '+index+'，順著往上一併加上 '+delta+'。',i,0);}
      let answer=0;
      for(let i=end;i>0;i-=i&-i){answer+=bit[i];push('讀取 BIT['+i+']','收下右端區塊的總和，再把索引最低位的 1 清掉往左跳。',i,answer);}
      frames.push(frame('前 '+end+' 項總和：'+answer,'把一段段區塊從右往左接起來，直到前綴長度變成 0。',[row('修改後',a),row('BIT',bit.slice(1))],{answer},{result:answer}));
      return frames;
    }
  };

  models['ordered-set'] = {
    title:'AVL 有序集合與下一個候選',
    inputs:[field('array','依序插入','30, 10, 20, 40, 50'),field('remove','移除鍵',30,'number'),field('query','找第一個 ≥ 此值的鍵',21,'number')],
    presets:[preset('雙旋轉',{array:'30,10,20,40,50',remove:30,query:21}),preset('重複與無候選',{array:'4,4,2,6',remove:4,query:9})],
    run(input) {
      const values=numbers(input.array), remove=integer(input.remove,'移除鍵',-99,99), query=integer(input.query,'查詢鍵',-99,99), frames=[];
      let root=null, rotations=[];
      const h=n=>n?n.h:0, fix=n=>(n.h=1+Math.max(h(n.left),h(n.right)),n);
      const rotR=n=>{const x=n.left;n.left=x.right;x.right=fix(n);rotations.push('右旋 '+n.key+' → '+x.key);return fix(x);};
      const rotL=n=>{const x=n.right;n.right=x.left;x.left=fix(n);rotations.push('左旋 '+n.key+' → '+x.key);return fix(x);};
      function balance(n){fix(n);if(h(n.left)-h(n.right)>1){if(h(n.left.left)<h(n.left.right))n.left=rotL(n.left);return rotR(n);}if(h(n.right)-h(n.left)>1){if(h(n.right.right)<h(n.right.left))n.right=rotR(n.right);return rotL(n);}return n;}
      function add(n,x){if(!n)return {key:x,left:null,right:null,h:1};if(x<n.key)n.left=add(n.left,x);else if(x>n.key)n.right=add(n.right,x);return balance(n);}
      function discard(n,x){if(!n)return null;if(x<n.key)n.left=discard(n.left,x);else if(x>n.key)n.right=discard(n.right,x);else if(!n.left)return n.right;else if(!n.right)return n.left;else{let s=n.right;while(s.left)s=s.left;n.key=s.key;n.right=discard(n.right,s.key);}return balance(n);}
      function ordered(n){return n?[...ordered(n.left),n.key,...ordered(n.right)]:[];}
      function push(title,text,active=null,vars={}){const nodes=[],edges=[];function visit(n,x,y,span){if(!n)return;nodes.push({id:String(n.key),label:n.key+' · h'+n.h,x,y,state:n.key===active?'active':''});for(const [child,sign]of[[n.left,-1],[n.right,1]])if(child){edges.push({from:String(n.key),to:String(child.key)});visit(child,x+sign*span,y+62,span/2);}}visit(root,300,30,145);frames.push(frame(title,text,[row('中序走訪',ordered(root))],vars,{graph:{nodes,edges},tree:snapshot(root)}));}
      push('空集合','每個鍵只保留一份，搜尋沿左右大小關係走。');
      for(const x of values){rotations=[];root=add(root,x);push('插入 '+x,rotations.length?rotations.join('；')+'。旋轉後依然維持中序的大小順序。':'從插入點一路往上更新高度，每個節點的左右子樹高度差最多只差 1。',x);}
      rotations=[];root=discard(root,remove);push('移除 '+remove,rotations.length?rotations.join('；'):'把剩下的子樹接回去；兩邊都有子節點時，拿右子樹最小的鍵來頂替。');
      let node=root, answer=null;
      while(node){const key=node.key;if(key>=query){answer=key;node=node.left;push(key+' 已符合，再往左找','先把 '+key+' 記成候選答案，繼續往左找有沒有更小但一樣達標的鍵。',key,{候選:answer});}else{node=node.right;push(key+' 太小，往右找','左子樹所有鍵都太小了，符合條件的只會在右邊。',key,{候選:answer===null?'無':answer});}}
      push('查詢完成',answer===null?'集合裡所有鍵都小於 '+query+'。':'第一個大於或等於 '+query+' 的鍵是 '+answer+'。');
      frames[frames.length-1].result={values:ordered(root),lowerBound:answer};
      return frames;
    }
  };

  models.kruskal = {
    title:'用最少總成本連起各群組',
    inputs:[field('n','節點數',5,'number'),field('edges','無向邊與權重','0-1:4,0-2:1,1-2:2,1-3:1,2-3:5,3-4:3')],
    presets:[preset('跨群組的便宜邊',{n:5,edges:'0-1:4,0-2:1,1-2:2,1-3:1,2-3:5,3-4:3'}),preset('兩個群組與負權重',{n:5,edges:'0-1:-2,1-2:3,0-2:4,3-4:1'})],
    run(input){
      const g=graphInput(input,true);g.weighted=true;
      const parent=Array.from({length:g.n},(_,i)=>i),size=Array(g.n).fill(1),chosen=[],frames=[];let cost=0;
      const find=x=>{while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x];}return x;};
      const push=(title,text,id=null)=>frames.push(frame(title,text,[row('各節點所屬根',parent.map((_,i)=>find(i))),row('已選邊編號',chosen)],{總成本:cost,群組數:new Set(parent.map((_,i)=>find(i))).size},{graph:graphView(g,[],chosen,id)}));
      push('依邊權重排序','先把所有邊照權重從小到大排好，只要能接起不同群組就選進來。');
      for(const e of [...g.edges].sort((a,b)=>a.w-b.w||a.id-b.id)){
        let a=find(e.a),b=find(e.b);
        if(a===b){push('略過 #'+e.id+'：兩端已相連','這兩端原本就能相通，再加這條邊只會多繞出一個環。',e.id);continue;}
        if(size[a]<size[b])[a,b]=[b,a];parent[b]=a;size[a]+=size[b];chosen.push(e.id);cost+=e.w;
        push('選 #'+e.id+'：'+e.a+'—'+e.b,'這條是目前成本最低的跨群組邊，選進來把兩棵樹合併。',e.id);
      }
      push('最小生成森林完成','每個連通分量最後都各自連成一棵總成本最小的生成樹。');
      frames.at(-1).result={cost,edges:chosen.slice(),components:new Set(parent.map((_,i)=>find(i))).size};return frames;
    }
  };

  models['euler-circuit'] = {
    title:'每條邊走一次，再接回起點',
    inputs:[field('n','節點數',5,'number'),field('edges','無向邊（可重複）','0-1,1-2,2-0,0-3,3-4,4-0')],
    presets:[preset('兩個環接起來',{n:5,edges:'0-1,1-2,2-0,0-3,3-4,4-0'}),preset('奇數度數',{n:3,edges:'0-1,1-2'}),preset('分離的環',{n:6,edges:'0-1,1-2,2-0,3-4,4-5,5-3'}),preset('平行邊',{n:2,edges:'0-1,0-1'})],
    run(input){
      const g=graphInput(input),adj=Array.from({length:g.n},()=>[]),used=Array(g.edges.length).fill(false),frames=[],circuit=[];
      g.edges.forEach(e=>{adj[e.a].push([e.b,e.id]);adj[e.b].push([e.a,e.id]);});
      const degree=adj.map(x=>x.length),start=degree.findIndex(d=>d>0),stack=[start<0?0:start];
      const push=(title,text,id=null)=>frames.push(frame(title,text,[row('目前路徑堆疊',stack),row('退回順序',circuit),row('各節點度數',degree)],{已用邊:used.filter(Boolean).length,總邊數:g.edges.length},{graph:graphView(g,stack.slice(-1),used.flatMap((x,i)=>x?[i]:[]),id)}));
      push('每次進入節點，都要有邊離開','閉合路線裡每個節點（包含起點）進出必須成對，所以度數都得是偶數。');
      if(degree.some(d=>d%2)){push('有奇數度數，閉合路線不存在','有奇數度數的節點就繞不回起點；可以改試「平行邊」，同端點的兩條邊也各有獨立編號。');frames.at(-1).result=null;return frames;}
      while(stack.length){const v=stack.at(-1);while(adj[v].length&&used[adj[v].at(-1)[1]])adj[v].pop();if(adj[v].length){const [w,id]=adj[v].pop();used[id]=true;stack.push(w);push('走過 #'+id+'：'+v+' → '+w,'無向邊在兩端鄰接表各存一份，靠邊編號標記走過，避免重複行走。',id);}else{circuit.push(stack.pop());push('從 '+v+' 退回，放進答案','這個節點已經沒有未走的邊，退回並把節點接到完成的尾端。');}}
      if(circuit.length!==g.edges.length+1){push('尚有另一個帶邊的群組','圖上還有其他從起點走不到的邊，沒辦法用一條閉合路線走完所有邊。');frames.at(-1).result=null;return frames;}
      const result=[...circuit].reverse();push('反轉退回順序，得到路線',result.join(' → '));frames.at(-1).result=result;return frames;
    }
  };

  models['tarjan-scc'] = {
    title:'從 DFS 堆疊收出互相可達的群組',
    inputs:[field('n','節點數',6,'number'),field('edges','有向邊','0>1,1>2,2>0,2>3,3>4,4>3,4>5')],
    presets:[preset('三個強連通群組',{n:6,edges:'0>1,1>2,2>0,2>3,3>4,4>3,4>5'}),preset('指向已完成群組',{n:4,edges:'0>1,1>0,2>0,2>3,3>2'}),preset('孤立節點',{n:3,edges:''})],
    run(input){
      const g=graphInput(input,false,true),adj=Array.from({length:g.n},()=>[]),disc=Array(g.n).fill(-1),low=Array(g.n).fill(-1),on=Array(g.n).fill(false),stack=[],components=[],frames=[];let time=0;
      g.edges.forEach(e=>adj[e.a].push(e));
      const push=(title,text,node=null,id=null)=>frames.push(frame(title,text,[row('尚未歸組的堆疊',stack),row('已完成群組',components.map(x=>'{'+x.join(',')+'}'))],{}, {graph:graphView(g,node===null?[]:[node],[],id),table:{columns:['節點','disc','low','在堆疊內'],rows:disc.map((d,i)=>[i,d<0?'—':d,low[i]<0?'—':low[i],on[i]?'是':'否'])}}));
      function visit(v){disc[v]=low[v]=time++;stack.push(v);on[v]=true;push('進入 '+v,'給它一個新的發現時間，同時放進還沒歸組的堆疊裡。',v);for(const e of adj[v]){if(disc[e.b]<0){visit(e.b);low[v]=Math.min(low[v],low[e.b]);push('從 '+e.b+' 回到 '+v,'子節點能繞回更早發現的地方，就把較小的 low 值往上傳給父節點。',v,e.id);}else if(on[e.b]){low[v]=Math.min(low[v],disc[e.b]);push('遇到仍在堆疊的 '+e.b,'對方還在堆疊裡，用它的發現時間更新目前的 low。',v,e.id);}else push('略過已歸組的 '+e.b,'對方已經收進完成的群組了，這條跨群組的單向邊直接略過。',v,e.id);}if(low[v]===disc[v]){const group=[];let w;do{w=stack.pop();on[w]=false;group.push(w);}while(w!==v);components.push(group);push('收出一個強連通群組','從堆疊頂端一路彈出到 '+v+'，這批節點可以互相抵達。',v);}}
      for(let v=0;v<g.n;v++)if(disc[v]<0)visit(v);
      push('完成 '+components.length+' 個群組','每個強連通群組縮成一點後，群組之間的邊會構成 DAG。');frames.at(-1).result=components.map(x=>x.slice());return frames;
    }
  };

  models.biconnected = {
    title:'用回邊找出割點、橋與雙連通區塊',
    inputs:[field('n','節點數',6,'number'),field('edges','無向邊（端點不同）','0-1,1-2,2-0,1-3,3-4,4-5,5-3')],
    presets:[preset('兩個環與一座橋',{n:6,edges:'0-1,1-2,2-0,1-3,3-4,4-5,5-3'}),preset('平行邊不是橋',{n:3,edges:'0-1,0-1,1-2'}),preset('DFS 根有兩個孩子',{n:3,edges:'0-1,0-2'})],
    run(input){
      const g=graphInput(input),adj=Array.from({length:g.n},()=>[]),disc=Array(g.n).fill(-1),low=Array(g.n).fill(-1),stack=[],blocks=[],cuts=new Set(),bridges=[],frames=[];let time=0;
      g.edges.forEach(e=>{if(e.a===e.b)throw new Error('這個實驗不支援自環，端點需不同；如果要測平行邊，重複輸入即可。');adj[e.a].push([e.b,e.id]);adj[e.b].push([e.a,e.id]);});
      const push=(title,text,v=null,id=null)=>frames.push(frame(title,text,[row('邊堆疊',stack.map(i=>'#'+i)),row('割點',[...cuts]),row('橋',bridges.map(i=>'#'+i)),row('已收區塊',blocks.map(x=>x.map(i=>'#'+i).join(' ')))],{}, {graph:graphView(g,v===null?[]:[v],bridges,id),table:{columns:['節點','disc','low'],rows:disc.map((d,i)=>[i,d<0?'—':d,low[i]<0?'—':low[i]])}}));
      function visit(v,parent=-1){disc[v]=low[v]=time++;let children=0;push('進入 '+v,'low 表示子樹可藉由回邊抵達的最早發現時間。',v);for(const [w,id]of adj[v]){if(id===parent)continue;if(disc[w]<0){children++;stack.push(id);visit(w,id);low[v]=Math.min(low[v],low[w]);if(low[w]>disc[v])bridges.push(id);if(low[w]>=disc[v]){if(parent!==-1||children>1)cuts.add(v);const group=[];let e;do{e=stack.pop();group.push(e);}while(e!==id);blocks.push(group);push('孩子 '+w+' 的區塊在此結束','low['+w+'] = '+low[w]+'，繞不回比 '+v+' 更早的祖先；把邊堆疊彈出到 #'+id+' 收成一個區塊。',v,id);}else push('孩子仍有路繞回祖先','子樹有路能繞回更早的祖先，把 low 往上傳，這些邊繼續留在同一區塊。',v,id);}else if(disc[w]<disc[v]){stack.push(id);low[v]=Math.min(low[v],disc[w]);push('回邊 #'+id+' 連到 '+w,'我們只用邊編號略過走進來的那一條邊，所以若有另一條平行邊連回父節點，一樣會把 low 降下去。',v,id);}}}
      for(let v=0;v<g.n;v++)if(disc[v]<0)visit(v);
      push('區塊完成','割點可能同時跨在好幾個區塊上，但圖上每條邊都剛好只屬於一個區塊。');frames.at(-1).result={blocks:snapshot(blocks),cuts:[...cuts].sort((a,b)=>a-b),bridges:bridges.slice()};return frames;
    }
  };

  models['bellman-ford'] = {
    title:'讓負權重路徑逐輪傳遞',
    inputs:[field('n','節點數',4,'number'),field('edges','有向邊與權重','0>1:4,0>2:5,2>1:-3,1>3:2'),field('start','起點',0,'number')],
    presets:[preset('負邊帶來更短路徑',{n:4,edges:'0>1:4,0>2:5,2>1:-3,1>3:2',start:0}),preset('可達負環',{n:3,edges:'0>1:0,1>2:-1,2>1:0',start:0}),preset('負環在另一群',{n:3,edges:'1>2:-1,2>1:-1',start:0})],
    run(input){
      const g=graphInput(input,true,true);g.weighted=true;const start=integer(input.start,'起點',0,g.n-1),distance=Array(g.n).fill(Infinity),frames=[];distance[start]=0;
      const push=(title,text,round,id=null)=>frames.push(frame(title,text,[row('距離',distance.map(pretty))],{輪數:round},{graph:graphView(g,[],[],id)}));
      push('起點距離為 0','其他節點距離先設成 ∞，之後只讓從起點走得到的邊把距離更新往外傳。',0);
      for(let r=1;r<g.n;r++){let changed=false;for(const e of g.edges){if(distance[e.a]!==Infinity&&distance[e.a]+e.w<distance[e.b]){const old=distance[e.b];distance[e.b]=distance[e.a]+e.w;changed=true;push('改善 '+e.b+'：'+pretty(old)+' → '+distance[e.b],'從 '+e.a+' 接上權重 '+e.w+' 的邊。',r,e.id);}}push('第 '+r+' 輪完成',changed?'這一輪剛更新的值可能會串連影響後面的邊，下一輪再重新掃全部邊。':'這一輪沒有任何變動，可以提早結束。',r);if(!changed)break;}
      const edge=g.edges.find(e=>distance[e.a]!==Infinity&&distance[e.a]+e.w<distance[e.b]);
      if(edge){push('仍可改善：起點可達負環','跑完至多 V−1 輪後竟然還能降價，代表起點能走到一個繞越多圈成本越低的負環。',g.n,edge.id);frames.at(-1).result={negativeCycle:true,distance:null};}
      else{push('距離穩定','多檢查一輪全部邊，已沒有任何可達邊能縮短距離。',g.n);frames.at(-1).result={negativeCycle:false,distance:distance.map(x=>x===Infinity?null:x)};}
      return frames;
    }
  };

  models['zero-one-bfs'] = {
    title:'免費邊放前端，付費邊放後端',
    inputs:[field('n','節點數',5,'number'),field('edges','有向邊，權重為 0 或 1','0>1:1,0>2:0,2>1:0,1>3:1,2>4:1,4>3:0'),field('start','起點',0,'number')],
    presets:[preset('免費繞路更便宜',{n:5,edges:'0>1:1,0>2:0,2>1:0,1>3:1,2>4:1,4>3:0',start:0}),preset('零權重環',{n:3,edges:'0>1:0,1>0:0,1>2:1',start:0})],
    run(input){
      const g=graphInput(input,true,true);g.weighted=true;const start=integer(input.start,'起點',0,g.n-1),adj=Array.from({length:g.n},()=>[]),distance=Array(g.n).fill(Infinity),queue=[[start,0]],frames=[];distance[start]=0;
      g.edges.forEach(e=>{if(e.w!==0&&e.w!==1)throw new Error('0–1 BFS 的邊權重請填 0 或 1。');adj[e.a].push(e);});
      const push=(title,text,v=null,id=null)=>frames.push(frame(title,text,[row('deque：前 → 後',queue.map(([x,d])=>x+'（'+d+'）')),row('距離',distance.map(pretty))],{}, {graph:graphView(g,v===null?[]:[v],[],id)}));
      push('起點放進 deque','括號裡是入列時的距離。');
      while(queue.length){const [v,known]=queue.shift();if(known!==distance[v]){push('略過 '+v+' 的舊候選','之前已經找到更便宜的距離 '+distance[v]+' 了，這筆 '+known+' 的舊紀錄直接丟掉。',v);continue;}push('取出 '+v,'目前最小距離在 deque 前端。',v);for(const e of adj[v])if(known+e.w<distance[e.b]){distance[e.b]=known+e.w;if(e.w===0)queue.unshift([e.b,distance[e.b]]);else queue.push([e.b,distance[e.b]]);push(e.w===0?'走免費邊，放到前端':'走成本 1 的邊，放到後端','距離 '+e.b+' 更新為 '+distance[e.b]+'。',e.b,e.id);}}
      push('所有候選都已處理','實際寫程式時使用雙端佇列（deque），前後兩端加入與取出都只需 O(1)。');frames.at(-1).result=distance.map(x=>x===Infinity?null:x);return frames;
    }
  };

  models['convex-hull'] = {
    title:'把向內凹的轉彎彈掉',
    inputs:[field('points','整數座標 x:y','0:0,1:1,2:0,2:2,0:2,1:0')],
    presets:[preset('內點與邊上的點',{points:'0:0,1:1,2:0,2:2,0:2,1:0'}),preset('全部共線',{points:'-2:-2,0:0,1:1,2:2,0:0'}),preset('單一座標',{points:'1:1,1:1'})],
    run(input){
      const entries=String(input.points).trim()?String(input.points).split(','):[];
      if(entries.length>12)throw new Error('一次最多輸入 12 個點。');
      const unique=new Map();for(const entry of entries){const match=entry.trim().match(/^(-?\d+)\s*:\s*(-?\d+)$/);if(!match)throw new Error('座標請寫成 x:y，用逗號分隔。');const x=integer(match[1],'x',-9,9),y=integer(match[2],'y',-9,9);unique.set(x+','+y,[x,y]);}
      const points=[...unique.values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),frames=[],lower=[],upper=[];
      const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
      const minX=Math.min(0,...points.map(p=>p[0])),maxX=Math.max(1,...points.map(p=>p[0])),minY=Math.min(0,...points.map(p=>p[1])),maxY=Math.max(1,...points.map(p=>p[1]));
      function push(title,text,current=null,turn='—',closed=false){const edges=[],chain=closed?[...lower.slice(0,-1),...upper.slice(0,-1)]:null;for(const list of chain?[chain]:[lower,upper]){for(let i=1;i<list.length;i++)edges.push({from:String(points.indexOf(list[i-1])),to:String(points.indexOf(list[i])),state:'done'});if(closed&&list.length>2)edges.push({from:String(points.indexOf(list.at(-1))),to:String(points.indexOf(list[0])),state:'done'});}frames.push(frame(title,text,[row('下凸殼',lower.map(p=>'('+p.join(',')+')')),row('上凸殼',upper.map(p=>'('+p.join(',')+')'))],{叉積:turn},{graph:{nodes:points.map((p,i)=>({id:String(i),label:'('+p.join(',')+')',x:55+(p[0]-minX)*490/(maxX-minX),y:250-(p[1]-minY)*200/(maxY-minY),state:p===current?'active':''})),edges}}));}
      push('先依 x、再依 y 排序','相同座標合併成一個點，外框只保留最外圍的角點。');
      if(points.length<=1){push('凸包完成','只有零個或一個不重複座標，直接回傳自己就是凸包。');frames.at(-1).result=snapshot(points);return frames;}
      for(const [name,chain,order]of[['下凸殼',lower,points],['上凸殼',upper,[...points].reverse()]])for(const point of order){while(chain.length>=2&&cross(chain.at(-2),chain.at(-1),point)<=0){const turn=cross(chain.at(-2),chain.at(-1),point),removed=chain.pop();push(name+'：彈出 ('+removed.join(',')+')','叉積小於等於 0，代表這個點害路線往右彎或共線卡在中間，不是外框角點。',point,turn);}chain.push(point);push(name+'：加入 ('+point.join(',')+')','留下來的轉彎都維持朝左轉，每個點最多只會加入與彈出各一次。',point);}
      const result=[...lower.slice(0,-1),...upper.slice(0,-1)];push('接起上下兩條鏈','上下兩條鏈各去掉頭尾重複的端點再接起來，就是逆時針外框（共線時只留兩端）。',null,'—',true);frames.at(-1).result=snapshot(result);return frames;
    }
  };

  models['sweep-line'] = {
    title:'只在端點更新目前重疊數',
    inputs:[field('intervals','半開區間 left:right','1:4,2:5,5:7,3:3')],
    presets:[preset('相接與重疊',{intervals:'1:4,2:5,5:7,3:3'}),preset('同時開始與結束',{intervals:'0:2,0:2,2:4,2:3'}),preset('分離與負座標',{intervals:'-4:-2,1:3,5:5'})],
    run(input){
      const entries=String(input.intervals).trim()?String(input.intervals).split(','):[];
      if(entries.length>10)throw new Error('一次最多輸入 10 段區間。');
      const intervals=entries.map(entry=>{const m=entry.trim().match(/^(-?\d+)\s*:\s*(-?\d+)$/);if(!m)throw new Error('區間請寫成 left:right，用逗號分隔。');const a=integer(m[1],'左端',-20,20),b=integer(m[2],'右端',a,20);return[a,b];});
      const events=new Map();for(const [a,b]of intervals){if(a===b)continue;events.set(a,(events.get(a)||0)+1);events.set(b,(events.get(b)||0)-1);}
      const xs=[...events.keys()].sort((a,b)=>a-b),frames=[];let active=0,length=0,peak=0,previous=null;
      const min=Math.min(0,...xs),max=Math.max(1,...xs);
      function push(title,text,x=null,coveredAt=x){const nodes=[],edges=[];intervals.forEach(([a,b],i)=>{nodes.push({id:'a'+i,label:String(a),x:40+(a-min)*520/(max-min),y:25+i*25,state:coveredAt!==null&&a<=coveredAt&&coveredAt<b?'active':''},{id:'b'+i,label:String(b),x:40+(b-min)*520/(max-min),y:25+i*25});edges.push({from:'a'+i,to:'b'+i,state:coveredAt!==null&&a<=coveredAt&&coveredAt<b?'active':''});});frames.push(frame(title,text,[row('事件座標',xs,x===null?[]:[xs.indexOf(x)]),row('淨變化',xs.map(p=>(events.get(p)>=0?'+':'')+events.get(p)))],{目前重疊數:active,覆蓋總長:length,最高重疊數:peak},{graph:{nodes,edges}}));}
      push('同一座標的開始與結束合併','[left, right) 是左閉右開區間；起終點相同的零長度區間直接略過。');
      for(const x of xs){const width=previous===null?0:x-previous;if(active>0)length+=width;push('掃到 '+x,'剛跨過長度為 '+width+' 的這一段，這期間重疊數是 '+active+'，'+(active>0?'把這段長度加進覆蓋總長。':'沒有區間蓋到，直接略過。'),x,previous===null?x-1:(previous+x)/2);active+=events.get(x);peak=Math.max(peak,active);push('套用 '+x+' 的淨變化 '+events.get(x),'更新後的重疊數會一路維持到下一個事件座標。',x);previous=x;}
      push('掃描完成','覆蓋總長 '+length+'，最高同時重疊 '+peak+' 段。');frames.at(-1).result={length,peak};return frames;
    }
  };
  return models;
});
