(() => {
  'use strict';
  const {regions, events, sources} = ARCHIVE;
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const reader = $('#reader');
  const panel = $('#region-panel');
  let currentRegion = 'yellow';
  let currentScope = 'all';
  let previousFocus;

  // All templates below use the project's fixed, reviewed archive data.
  function link(id, label) {
    const [publisher,title,,url] = sources[id];
    return '<a class="ref" href="'+url.replaceAll('&','&amp;')+'" target="_blank" rel="noopener noreferrer" title="'+title+'（新窗口）">'+(label || publisher)+'</a>';
  }
  function references(ids) {
    return '<div class="citations"><span>依据</span>'+ids.map(id=>link(id)).join('')+'</div>';
  }
  function regionMaterials(key) {
    const region = regions[key];
    const dates = events.filter(event => event.region === key).map(event =>
      '<li><time>' + event.date + '</time>' + link(event.refs[0], event.title) + '</li>'
    ).join('');
    return '<aside class="region-materials"><h3>' + region.name + '事件记录</h3><ol>' +
      dates + '</ol><p>' + region.credit + ' ' + link(region.photoSource, '查看发布方现场照片') + '</p></aside>';
  }
  function setRegion(key) {
    const r = regions[key];
    if (!r) return;
    currentRegion = key;
    $$('.tabs button').forEach(b => {
      const active=b.dataset.region === key;
      b.setAttribute('aria-selected',String(active)); b.tabIndex=active?0:-1;
    });
    panel.setAttribute('aria-labelledby',key);
    const extra=key==='east'?'<button class="text-action" data-dialog="table">核对日表：97 艘次中含 6 艘次</button>':'';
    panel.innerHTML='<div class="region-feature">'+regionMaterials(key)+'<article><h3>'+r.title+'</h3><p>'+r.evidence+'</p><h4>判断范围</h4><p>'+r.limit+'</p><h4>中方公开立场与做法</h4><p>'+r.stance+'</p>'+extra+'</article></div>'+references(r.refs)+'<button class="region-follow" type="button" data-follow="'+key+'">查看'+r.name+'事件时间线</button>';
  }
  let mode = location.protocol === 'file:' && !window.OFFLINE_FEED ? 'archive' : 'live';
  let feed = window.OFFLINE_FEED || null;
  let loading = false;
  let readFailed = false;
  let visibleCount = 20;
  const requestKey = 'three-seas.manual-request.v1';
  let pendingAt = 0;
  let submitting = false;
  let requestMessage = '';
  let watchTimer;
  try { pendingAt = Number(localStorage.getItem(requestKey)) || 0; } catch { /* Private browser storage is optional. */ }
  const allowedHosts = new Set(['www.mfa.gov.cn', 'www.ccg.gov.cn']);
  const timeFormat = new Intl.DateTimeFormat('zh-CN', {timeZone:'Asia/Shanghai', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hour12:false});

  function safeText(value) {
    return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
  }
  function officialLink(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password && allowedHosts.has(url.hostname);
    } catch { return false; }
  }
  function stamp(value) { return timeFormat.format(new Date(value)); }
  function channelNames() { return new Map((feed?.channels || []).map(c => [c.id, c.name])); }

  function renderTimeline() {
    const list = $('#event-list');
    const open = new Set([...list.querySelectorAll('details[open]')].map(d => d.dataset.id));
    const active = document.activeElement;
    const focusId = active?.tagName === 'SUMMARY' ? active.parentElement.dataset.id : null;
    const moreFocused = active?.id === 'more-records';
    const isLive = mode === 'live';
    const names = channelNames();
    const rows = isLive
      ? (feed?.items || []).filter(e => currentScope === 'all' || e.regions.includes(currentScope))
      : [...events].reverse().filter(e => currentScope === 'all' || e.region === currentScope);
    const group = currentScope === 'all' ? '全部海域' : regions[currentScope].name;
    $('#result-count').textContent = group + ' · ' + rows.length + (isLive ? ' 篇通报，按发布日期倒序' : ' 条历史事件，按发生日倒序');
    list.innerHTML = rows.slice(0, visibleCount).map(e => {
      const ids = isLive ? e.regions : [e.region];
      const id = isLive ? e.url : e.refs[0];
      const day = isLive ? e.date : '2026-' + e.date.replace('.', '-');
      const seas = ids.map(k => regions[k].name).join('、');
      const title = isLive && e.channel === 'mfa-brief' ? '外交部例行记者会涉及' + seas + '议题' : e.title;
      const kind = isLive ? names.get(e.channel).split(' · ')[0] : e.kind;
      const detail = isLive
        ? '<p>' + safeText(names.get(e.channel)) + '于' + safeText(day) + '发布。' +
          (e.channel === 'mfa-brief' ? '本场记者会答问涉及' + safeText(seas) + '。' : '') +
          '</p><a class="ref" href="' + safeText(e.url) + '" target="_blank" rel="noopener noreferrer">' + safeText(e.title) + ' ↗</a>'
        : '<p>' + safeText(e.text) + '</p>' + references(e.refs) + (e.detail ? '<button class="text-action" data-dialog="photo">查看原图与日期</button>' : '');
      return '<details class="record" data-id="' + safeText(id) + '"' + (open.has(id) ? ' open' : '') +
        '><summary><time datetime="' + day + '">' + day + '</time><span class="sea">' + seas +
        '</span><span class="record-title">' + safeText(title) + '</span><span class="kind">' + safeText(kind) +
        '</span><span class="plus" aria-hidden="true"></span></summary><div class="record-detail">' + detail + '</div></details>';
    }).join('');
    if (!rows.length) list.textContent = isLive && !feed ? '可切换到历史事件，查阅已整理的记录。' : '当前筛选下暂无记录。';
    if (rows.length > visibleCount) list.insertAdjacentHTML('beforeend','<button class="region-follow" id="more-records" type="button">显示更多通报</button>');
    if (focusId) [...list.querySelectorAll('details')].find(d=>d.dataset.id===focusId)?.querySelector('summary').focus({preventScroll:true});
    if (moreFocused) (list.querySelector('#more-records') || list.querySelector('details:last-of-type summary'))?.focus({preventScroll:true});
  }
  function renderStatus() {
    const isLive = mode === 'live';
    $$('.feed-modes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    $('#refresh-feed').hidden = !isLive || location.protocol === 'file:';
    $('#refresh-feed').disabled = loading;
    $('.feed-actions').hidden = !isLive || location.protocol === 'file:';
    displayRequest(isLive);
    let message = '2026.10.27—11.26 · 历史专题按事件发生日收录。';
    if (isLive) {
      if (!feed) message = readFailed ? '暂时无法读取通报，稍后可重试。' : '正在读取公开通报…';
      else {
        const partial = feed.channels.filter(c => c.status !== 'ok').length;
        const age = Date.now() - Date.parse(feed.checkedAt);
        message = '上次检查 ' + stamp(feed.checkedAt) + '（北京时间）';
        if (location.protocol === 'file:') message += ' · 离线快照';
        else if (readFailed) message += ' · 连接失败，显示已载入记录';
        else if (age > 12 * 3600000) message += ' · 暂无近期检查结果';
        if (partial) message += ' · ' + partial + ' 个栏目未完整读取，已有记录保留';
        if (!partial && !readFailed && location.protocol !== 'file:') message += ' · 每 6 小时检查';
      }
    }
    $('#feed-status').textContent = message;
  }
  function rememberRequest(value) {
    pendingAt = value;
    try {
      if (value) localStorage.setItem(requestKey, String(value));
      else localStorage.removeItem(requestKey);
    } catch { /* The current tab still tracks the request. */ }
  }
  function displayRequest(isLive) {
    if (pendingAt && feed) {
      const collected = Date.parse(feed.checkedAt) >= (pendingAt + 1) * 1000;
      const acknowledged = Number(feed.lastManualRun?.publicRequestedThrough || 0) >= pendingAt;
      if (collected || acknowledged) {
        const ok = feed.channels.filter(channel => channel.status === 'ok').length;
        requestMessage = '本次请求已有新结果 · ' + stamp(feed.checkedAt) + '（北京时间），' +
          ok + '/' + feed.channels.length + ' 个栏目完整读取。';
        rememberRequest(0);
        clearInterval(watchTimer); watchTimer = undefined;
      }
    }
    if (pendingAt && Date.now() - pendingAt * 1000 > 12 * 3600000) {
      rememberRequest(0);
      clearInterval(watchTimer); watchTimer = undefined;
      requestMessage = '请求等待时间过长，可再次提交。';
    }
    const button = $('#manual-grab');
    button.disabled = submitting || Boolean(pendingAt);
    button.textContent = submitting ? '正在提交…' : pendingAt ? '已排队' : '手动抓取';
    const status = $('#grab-status');
    status.textContent = pendingAt
      ? '请求已收到。云端约每 5 分钟检查队列，同批请求合并抓取；发布后本页自动显示结果。'
      : requestMessage;
    status.hidden = !isLive || !status.textContent;
  }
  function watchRequest() {
    if (watchTimer || !pendingAt) return;
    watchTimer = setInterval(() => {
      if (!document.hidden && pendingAt) refreshFeed();
    }, 20000);
  }
  async function requestCollection() {
    if (submitting || pendingAt) return;
    submitting = true;
    requestMessage = '';
    renderStatus();
    const controller = new AbortController();
    const deadline = setTimeout(() => controller.abort(), 15000);
    try {
      const config = await fetch('data/request-channel.json', {signal: controller.signal});
      if (!config.ok) throw Error('config');
      const {topic, signal} = await config.json();
      if (!/^three-seas-observatory-[a-z0-9]+$/.test(topic) || signal !== 'refresh-official-releases-v1') throw Error('config');
      const response = await fetch('https://ntfy.sh/' + topic, {
        method: 'POST', body: signal, credentials: 'omit', referrerPolicy: 'no-referrer',
        signal: controller.signal
      });
      if (response.status === 429) throw Error('rate-limit');
      if (!response.ok) throw Error('network');
      const receipt = await response.json();
      if (receipt.event !== 'message' || receipt.topic !== topic || receipt.message !== signal ||
          !Number.isSafeInteger(receipt.time) || receipt.time <= 0) throw Error('receipt');
      rememberRequest(receipt.time);
      watchRequest();
    } catch (error) {
      requestMessage = error.message === 'rate-limit' ? '当前请求较多，请稍后再试。' : '未收到队列回执，请稍后再试。';
    } finally {
      clearTimeout(deadline); submitting = false; renderStatus();
    }
  }
  function setScope(scope) {
    if (scope !== 'all' && !Object.hasOwn(regions, scope)) return;
    currentScope = scope; visibleCount = 20;
    $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scope===scope)));
    renderTimeline(); renderStatus();
  }
  function validateFeed(data) {
    if (data?.version !== 1 || !Number.isFinite(Date.parse(data.checkedAt)) || !Array.isArray(data.channels) || !Array.isArray(data.items)) throw Error('Invalid feed');
    const keys = new Set();
    for (const c of data.channels) {
      if (!officialLink(c.url) || typeof c.name !== 'string' || !['ok','partial','unavailable'].includes(c.status)) throw Error('Invalid channel');
      keys.add(c.id);
    }
    for (const i of data.items) {
      if (!officialLink(i.url) || !keys.has(i.channel) || !/^\d{4}-\d{2}-\d{2}$/.test(i.date) || typeof i.title !== 'string' || !Array.isArray(i.regions) || !i.regions.length || !i.regions.every(k=>Object.hasOwn(regions,k))) throw Error('Invalid record');
    }
  }
  async function refreshFeed() {
    if (loading || location.protocol === 'file:') return;
    loading = true; renderStatus();
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),16000);
    try {
      const response = await fetch('data/timeline.json',{cache:'no-store',signal:controller.signal});
      if (!response.ok) throw Error('Unavailable');
      const data = await response.json(); validateFeed(data);
      const changed = !feed || feed.checkedAt !== data.checkedAt;
      feed = data; readFailed = false;
      if (changed && mode === 'live') renderTimeline();
    } catch {readFailed = true;}
    finally {clearTimeout(timeout); loading = false; renderStatus();}
  }


  function showSources() {
    const sourceRows=Object.entries(sources).map(([id,s])=>'<li><div><small>'+s[0]+(s[2]?' · '+s[2]:'')+'</small>'+link(id,s[1])+'</div></li>').join('');
    const channels = (feed?.channels || []).map(c => '<li><div><a class="ref" href="' +
      safeText(c.url) + '" target="_blank" rel="noopener noreferrer">' + safeText(c.name) +
      '</a><small>' + (c.status === 'ok' ? '读取成功' : c.status === 'partial' ? '部分内容未读取' : '暂时无法访问') +
      (c.lastSuccess ? ' · 上次完整读取 ' + stamp(c.lastSuccess) : '') + '</small></div></li>').join('');
    return '<h2 id="reader-title">来源与收录口径</h2><p>定时检查中国海警局和外交部的公开栏目。按明确的地名和涉海议题筛选标题，外交部例行记者会同时检查答问正文。通报数量不能直接衡量海上摩擦次数。</p>' +
      '<ul class="source-list">' + channels + '</ul><h3>历史观察资料</h3><p>2026 年 10 月 27 日至 11 月 26 日专题引用的通报、数据和照片。</p><ul class="source-list">' + sourceRows + '</ul>';
  }
  function showPhoto() {
    return '<h2 id="reader-title">一张照片，两个日期</h2>' +
      '<p class="source-author">黄岩岛海域 · 新华社发，杨泽亮摄</p>' +
      '<dl class="two-dates"><div><dt>现场拍摄</dt><dd>10 月 27 日</dd></div><div><dt>图集刊发</dt><dd>11 月 4 日</dd></div></dl>' +
      '<p>图注记载，中国海警舰船在10月27日跟踪监视菲律宾海警公务船和渔船。时间线按现场发生日记录一次。打开原始图集后，可按“杨泽亮”查找这张无人机照片。</p>' +
      link('photo', '前往新华社查看原图和图注');
  }
  function showTable() {
    // 日方 11 月 26 日留存版。第二个类别在当日总数内。
    const counts = [8,4,4,4,4,4,4,4,4,2,4,4,4,4,2,4,3,4,4,4,2,2,2,4,4,4];
    const included = {9: 4, 26: 2};
    const rows = counts.map((count, index) => {
      const day = index + 1;
      return '<tr><th scope="row">11月' + day + '日</th><td>' + count + '</td><td>' +
        (included[day] || '—') + '</td></tr>';
    }).join('');
    return '<h2 id="reader-title">钓鱼岛附近的船舶活动记录</h2>' +
      '<p>按日本海上保安厅11月26日版日表，11月1日至26日合计 <strong>97 艘次</strong>，其中含日方另列的 <strong>6 艘次</strong>。同一船只可以跨日重复计入。日方口径不代表中方立场。</p>' +
      link('jtable','打开日方滚动更新的原表') +
      '<table class="daily-counts"><caption>截至11月26日的逐日记录（艘次）</caption><thead><tr><th scope="col">日期</th><th scope="col">日方所称毗连区</th><th scope="col">其中：日方另列类别</th></tr></thead><tbody>' +
      rows + '</tbody><tfoot><tr><th scope="row">合计</th><td>97</td><td>6</td></tr></tfoot></table>';
  }
  function openReader(key) {
    const content={photo:showPhoto,table:showTable,sources:showSources}[key];
    if (!content) return;
    previousFocus=document.activeElement;
    $('#reader-content').innerHTML=content();
    reader.showModal(); reader.scrollTop=0;
    document.body.classList.add('reading');
    $('#close-reader').focus({preventScroll:true});
  }
  reader.addEventListener('close',()=>{document.body.classList.remove('reading');previousFocus?.focus({preventScroll:true});});
  $('#close-reader').addEventListener('click',()=>reader.close());
  reader.addEventListener('click',e=>{
    if(e.target!==reader)return;
    const b=reader.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)reader.close();
  });
  function regionRoute(key,scroll) {
    setRegion(key);
    if(scroll) $('#regions').scrollIntoView({block:'start'});
  }
  function routeHash() {
    const key=location.hash.slice(1);
    if(Object.hasOwn(regions,key))regionRoute(key,true);
    if(key==='photo'||key==='table'||key==='sources')openReader(key);
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('button,a');
    if(!button)return;
    if(button.dataset.region){setRegion(button.dataset.region);history.replaceState(null,'','#'+currentRegion);return;}
    if(button.id==='refresh-feed'){refreshFeed();return;}
    if(button.id==='manual-grab'){requestCollection();return;}
    if(button.id==='more-records'){visibleCount+=20;renderTimeline();return;}
    if(button.dataset.mode){mode=button.dataset.mode;setScope(currentScope);return;}
    if(button.dataset.scope){setScope(button.dataset.scope);return;}
    if(button.dataset.dialog){openReader(button.dataset.dialog);return;}
    if(button.dataset.follow){mode='archive';setScope(button.dataset.follow);location.hash='timeline';$('#timeline').scrollIntoView({block:'start'});return;}
    if(button.matches('.o-entry')) {
      e.preventDefault();const key=button.hash.slice(1);
      if(location.hash!==button.hash)location.hash=key;else regionRoute(key,true);
    }
  });
  $('.tabs').addEventListener('keydown',e=>{
    const keys=Object.keys(regions);
    let index=keys.indexOf(currentRegion);
    if(e.key==='ArrowRight')index=(index+1)%keys.length;
    else if(e.key==='ArrowLeft')index=(index+keys.length-1)%keys.length;
    else if(e.key==='Home')index=0;
    else if(e.key==='End')index=keys.length-1;else return;
    e.preventDefault();$('#'+keys[index]).click();$('#'+keys[index]).focus();
  });
  setRegion(currentRegion); setScope(currentScope);
  watchRequest();
  refreshFeed();
  setInterval(()=>{if(!document.hidden)refreshFeed();}, 5 * 60 * 1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshFeed();});
  window.addEventListener('hashchange',routeHash);routeHash();
})();
