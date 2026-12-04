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
  function setScope(scope) {
    if (scope!=='all' && !(scope in regions)) return;
    currentScope=scope;
    $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scope===scope)));
    const selected=events.filter(e=>scope==='all'||e.region===scope);
    $('#result-count').textContent=(scope==='all'?'三个方向':regions[scope].name)+' · '+selected.length+' 条记录';
    $('#event-list').innerHTML=selected.map(e=>'<details class="record"><summary><time datetime="2026-'+e.date.replace('.','-')+'">'+e.date+'</time><span class="sea">'+regions[e.region].name+'</span><span class="record-title">'+e.title+'</span><span class="kind">'+e.kind+'</span><span class="plus" aria-hidden="true"></span></summary><div class="record-detail"><p>'+e.text+'</p>'+references(e.refs)+(e.detail?'<button class="text-action" data-dialog="photo">查看原图与日期</button>':'')+'</div></details>').join('');
  }
  function showSources() {
    const sourceRows=Object.entries(sources).map(([id,s])=>'<li><div><small>'+s[0]+(s[2]?' · '+s[2]:'')+'</small>'+link(id,s[1])+'</div></li>').join('');
    return '<h2 id="reader-title">资料索引</h2><p class="dialog-lead">小组引用的通报、数据和照片。选择标题可前往发布机构的原文。</p><ul class="source-list">'+sourceRows+'</ul>';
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
    if(button.dataset.scope){setScope(button.dataset.scope);return;}
    if(button.dataset.dialog){openReader(button.dataset.dialog);return;}
    if(button.dataset.follow){setScope(button.dataset.follow);location.hash='timeline';$('#timeline').scrollIntoView({block:'start'});return;}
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
  window.addEventListener('hashchange',routeHash);routeHash();
})();
