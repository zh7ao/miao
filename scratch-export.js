(function(){
function createDomShim(doc){
  var d=doc||document;
  var clicks=[];
  var elemEvts=[];
  var elemRefs=[];
  function detachElemEvts(){
    for(var i=0;i<elemRefs.length;i++){
      try{elemRefs[i].el.removeEventListener(elemRefs[i].typ,elemRefs[i].fn);}catch(e){}
    }
    elemRefs=[];
  }
  function attachElemEvts(){
    detachElemEvts();
    if(!d.body)return;
    for(var ei=0;ei<elemEvts.length;ei++){
      var h=elemEvts[ei];
      try{
        var nodes=d.querySelectorAll(h.sel);
        for(var j=0;j<nodes.length;j++){
          (function(el,type,userFn){
            var wrapped=function(e){
              try{
                var r=userFn.call(el,e);
                if(r&&typeof r.then==='function')r.catch(function(err){console.error('[DomShim]',type,err);});
              }catch(err){console.error('[DomShim]',type,err);}
            };
            el.addEventListener(type,wrapped);
            elemRefs.push({el:el,typ:type,fn:wrapped});
          })(nodes[j],h.type,h.fn);
        }
      }catch(err){console.error('[DomShim] attach',h.sel,h.type,err);}
    }
  }
  function reattach(){
    if(!d.body)return;
    d.body.addEventListener('click',function(ev){
      for(var i=0;i<clicks.length;i++){
        try{
          var sel=clicks[i].sel, fn=clicks[i].fn, t=ev.target;
          if(t&&t.closest&&t.closest(sel)) Promise.resolve(fn.call(t,ev));
        }catch(e){console.error(e);}
      }
    },true);
    attachElemEvts();
  }
  return{
    loadHtmlString:function(html){
      try{var t=d.createElement('template');t.innerHTML=String(html);
        t.content.querySelectorAll('script').forEach(function(s){s.remove();});
        d.body.innerHTML=t.innerHTML;reattach();}catch(e){console.error(e);}
    },
    clearPreview:function(){try{d.body.innerHTML='';reattach();}catch(e){}},
    clearScriptRegistrations:function(){clicks=[];elemEvts=[];detachElemEvts();},
    queryFirst:function(sel){try{return d.querySelector(sel)||null;}catch(e){return null;}},
    queryAll:function(sel){try{return Array.prototype.slice.call(d.querySelectorAll(sel));}catch(e){return[];}},
    getElementById:function(id){try{return d.getElementById(String(id));}catch(e){return null;}},
    queryExists:function(sel){return this.queryFirst(sel)!=null;},
    setStyle:function(sel,prop,val){try{d.querySelectorAll(sel).forEach(function(el){el.style[prop]=String(val);});}catch(e){}},
    setStyleOnElement:function(el,prop,val){try{if(el&&el.style)el.style[String(prop)]=String(val);}catch(e){}},
    getBoundingRectProperty:function(el,prop){try{if(!el||!el.getBoundingClientRect)return 0;var r=el.getBoundingClientRect();var v=r[String(prop)];return (typeof v==='number'&&isFinite(v))?v:0;}catch(e){return 0;}},
    getEventProperty:function(ev,prop){try{var v=ev&&ev[String(prop)];return (typeof v==='number'&&isFinite(v))?v:0;}catch(e){return 0;}},
    setText:function(sel,t){var el=this.queryFirst(sel);if(el)el.textContent=String(t);},
    addClass:function(sel,c){try{d.querySelectorAll(sel).forEach(function(el){el.classList.add.apply(el.classList,String(c).split(/\s+/).filter(Boolean));});}catch(e){}},
    removeClass:function(sel,c){try{d.querySelectorAll(sel).forEach(function(el){el.classList.remove.apply(el.classList,String(c).split(/\s+/).filter(Boolean));});}catch(e){}},
    toggleClass:function(sel,c){try{d.querySelectorAll(sel).forEach(function(el){el.classList.toggle(String(c));});}catch(e){}},
    setAttribute:function(sel,a,v){try{d.querySelectorAll(sel).forEach(function(el){el.setAttribute(String(a),String(v));});}catch(e){}},
    setAttributeOnElement:function(el,a,v){try{if(el&&el.setAttribute)el.setAttribute(String(a),String(v));}catch(e){}},
    onElementEvent:function(sel,type,fn){elemEvts.push({sel:String(sel),type:String(type),fn:fn});attachElemEvts();},
    removeElementEvent:function(sel,type){
      sel=String(sel);type=String(type);
      elemEvts=elemEvts.filter(function(h){return !(h.sel===sel&&h.type===type);});
      attachElemEvts();
    },
    onElementClick:function(sel,fn){clicks.push({sel:String(sel),fn:fn});reattach();}
  };
}
var __dom;
window.getDomRuntime=function(){
  if(!__dom)__dom=createDomShim(document);
  return __dom;
};
})();
(function(){
var __srInst=null;
function makeScratch(){
  var handlers=[];
  var api={
    onGreenFlag:function(fn){handlers.push(fn);},
    clearGreenFlagHandlers:function(){handlers.length=0;},
    runGreenFlag:async function(){for(var i=0;i<handlers.length;i++)await handlers[i]();},
    stopAll:function(){},
    waitSeconds:async function(s){await new Promise(function(r){setTimeout(r,(Number(s)||0)*1000);});},
    runForSprite:function(_,fn){try{fn&&fn();}catch(e){console.error(e);}},
    runForSpriteAsync:async function(_,fn){try{await fn&&fn();}catch(e){console.error(e);}},
    setMonitorContainer:function(){},
    moveSteps:function(){},turnRight:function(){},turnLeft:function(){},
    goToXY:function(){},goToMouse:function(){},goToRandom:function(){},
    startSound:function(){},nextBackdrop:function(){},nextCostume:function(){},
  };
  return new Proxy(api,{get:function(t,k){if(k in t)return t[k];return function(){};}});
}
window.getScratchRuntime=function(){
  if(!__srInst)__srInst=makeScratch();
  return __srInst;
};
window.initScratchRuntime=function(){/* 独立网页无完整舞台时可留空 */};
})();
void (async function () {
  try {
(function(){
  'use strict';

  /* ============================================================
     开场视频：点击后才加载并播放
     ============================================================ */
  var introVideo = document.getElementById('introVideo');
  var videoPlay = document.getElementById('videoPlay');
  var videoLoaded = false;

  function loadAndPlayVideo(){
    if(!introVideo) return;

    var src = introVideo.getAttribute('data-src') || '';
    if(!src) return;

    if(!videoLoaded){
      introVideo.setAttribute('src', src);
      introVideo.load();
      videoLoaded = true;
    }

    if(videoPlay) videoPlay.classList.add('hide');

    var p = introVideo.play();
    if(p && p.catch){
      p.catch(function(){
        /* 自动播放被拦截时，保留原生 controls，让用户手动点视频播放 */
      });
    }
  }

  if(videoPlay && introVideo){
    videoPlay.addEventListener('click', function(e){
      e.stopPropagation();
      loadAndPlayVideo();
    });

    introVideo.addEventListener('error', function(){
      if(videoPlay){
        videoPlay.classList.remove('hide');
        var txt = videoPlay.querySelector('.play-text');
        if(txt) txt.textContent = '视频加载失败';
      }
    });
  }

  /* ============================================================
     背景音乐：循环播放 + 首次交互启动 + 左下角开关
     ============================================================ */
  var bgm = document.getElementById('bgm');
  var musicBtn = document.getElementById('musicBtn');
  var musicText = musicBtn ? musicBtn.querySelector('.music-text') : null;
  var musicHasStarted = false;
  var userPausedMusic = false;

  if(bgm){
    bgm.volume = 0.45;
  }

  function syncMusicUI(playing){
    if(!musicBtn) return;
    musicBtn.classList.toggle('playing', playing);
    musicBtn.classList.toggle('paused', !playing);
    if(musicText) musicText.textContent = playing ? '音乐播放中' : '音乐已暂停';
  }

  function tryPlayBgm(){
    if(!bgm || userPausedMusic) return;
    bgm.play().then(function(){
      musicHasStarted = true;
      syncMusicUI(true);
    }).catch(function(){
      syncMusicUI(false);
    });
  }

  function firstGestureStart(){
    if(userPausedMusic || musicHasStarted) return;
    tryPlayBgm();
  }
  window.addEventListener('pointerdown', firstGestureStart, { passive:true });
  window.addEventListener('touchstart', firstGestureStart, { passive:true });
  window.addEventListener('keydown', firstGestureStart, { passive:true });

  window.addEventListener('load', function(){
    if(!userPausedMusic) tryPlayBgm();
  });

  if(musicBtn && bgm){
    musicBtn.addEventListener('click', function(e){
      e.stopPropagation();
      if(bgm.paused){
        userPausedMusic = false;
        bgm.play().then(function(){
          musicHasStarted = true;
          syncMusicUI(true);
        }).catch(function(){
          syncMusicUI(false);
        });
      }else{
        userPausedMusic = true;
        bgm.pause();
        syncMusicUI(false);
      }
    });

    bgm.addEventListener('play', function(){ syncMusicUI(true); });
    bgm.addEventListener('pause', function(){ syncMusicUI(false); });
    bgm.addEventListener('error', function(){
      if(musicBtn){
        musicBtn.style.opacity = '.45';
        musicBtn.title = '未找到音频文件：请放入 audio/bgm.mp3';
        if(musicText) musicText.textContent = '未找到音乐';
      }
    });
  }
  syncMusicUI(false);

  /* ============================================================
     “下一关”按钮：始终可点击，任务完成时加 ready 视觉提示
     ============================================================ */
  function updateNextBtn(sceneId, done){
    var scene = document.getElementById(sceneId);
    if(!scene) return;
    var btn = scene.querySelector('.next-btn');
    if(!btn) return;
    btn.disabled = false;
    btn.classList.toggle('ready', !!done);
  }

  Array.prototype.forEach.call(document.querySelectorAll('.next-btn'), function(btn){
    btn.addEventListener('click', function(){
      var target = document.getElementById(btn.dataset.next);
      if(target) target.scrollIntoView({ behavior:'smooth', block:'start' });
    });
  });

  /* ============================================================
     图片路径 & 数据
     ============================================================ */
  var IMG = {
    crown: 'images/crown.png',
    sword: 'images/sword.png',
    boat:  'images/boat.png',
    ram:   'images/ram.png'
  };

  var RELICS = [
    { id:'crown', name:'隋萧后钿钗礼冠', sub:'礼制秩序', img:IMG.crown },
    { id:'sword', name:'镇水铁剑',       sub:'治水管理', img:IMG.sword },
    { id:'boat',  name:'白玉渔家乐船形摆件', sub:'民生生计', img:IMG.boat  },
    { id:'ram',   name:'掐丝珐琅缠枝花卉鎏金羊型尊', sub:'工艺网络', img:IMG.ram   }
  ];

  var ERAS = [
    { id:'sui',      label:'A · 隋（萧后，断代待核实）' },
    { id:'kangxi',   label:'B · 清康熙丁酉（1717）' },
    { id:'qing',     label:'C · 清（无明确纪年）' },
    { id:'qianlong', label:'D · 清乾隆（年制款）' }
  ];

  function relicById(id){
    for(var i=0;i<RELICS.length;i++) if(RELICS[i].id===id) return RELICS[i];
    return null;
  }

  function thumbHTML(r){
    return '<img class="' + r.id + '-photo" src="' + r.img + '" alt="' + r.name + '" onerror="this.style.opacity=.2">';
  }

  function markPhotoContainers(){
    Array.prototype.forEach.call(
      document.querySelectorAll('.boat-photo, .crown-photo, .ram-photo, .sword-photo'),
      function(img){
        var p = img.parentElement;
        if(!p) return;
        if(img.classList.contains('boat-photo')) p.classList.add('is-boat');
        if(img.classList.contains('crown-photo')) p.classList.add('is-crown');
        if(img.classList.contains('ram-photo')) p.classList.add('is-ram');
        if(img.classList.contains('sword-photo')) p.classList.add('is-sword');
      }
    );
  }

  var homeLayer = document.getElementById('homeLayer');
  if(homeLayer && !homeLayer.children.length){
    homeLayer.innerHTML = RELICS.map(function(r){
      return '<div class="relic">' +
        '<div class="glow">' + thumbHTML(r) + '</div>' +
        '<div class="rname">' + r.name + '</div>' +
      '</div>';
    }).join('');
  }
  markPhotoContainers();

  var home = document.getElementById('home');
  function lightUp(e){
    var r = home.getBoundingClientRect();
    home.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    home.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }
  home.addEventListener('pointermove', lightUp, { passive:true });
  home.addEventListener('pointerdown', lightUp, { passive:true });

  var progress = document.getElementById('progress');
  var navCount = document.getElementById('navCount');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('#navLinks a'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));

  function updateProgress(){
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var p = max > 0 ? h.scrollTop / max : 0;
    progress.style.width = (p * 100) + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive:true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){
          var idx = sections.indexOf(en.target);
          navLinks.forEach(function(a,i){ a.classList.toggle('on', i === idx); });
          navCount.textContent =
            String(idx + 1).padStart(2,'0') + ' / ' +
            String(sections.length).padStart(2,'0');
        }
      });
    }, { rootMargin:'-45% 0px -50% 0px' });
    sections.forEach(function(s){ io.observe(s); });
  }

  /* ============================================================
     SCENE 01 · 年代连线
     ============================================================ */
  var eraPool = document.getElementById('eraPool');
  var artifactRow = document.getElementById('artifactRow');
  var selectedEra = null;
  var eraLinks = {};

  eraPool.innerHTML = ERAS.map(function(e){
    return '<button class="era-chip" data-era="' + e.id + '">' + e.label + '</button>';
  }).join('');

  if(artifactRow && !artifactRow.children.length){
    artifactRow.innerHTML = RELICS.map(function(r){
      return '<button class="artifact" data-art="' + r.id + '">' +
        '<span class="era-badge"></span>' +
        '<div class="thumb">' + thumbHTML(r) + '</div>' +
        '<div class="nm">' + r.name + '</div>' +
        '<div class="role">' + r.sub + '</div>' +
      '</button>';
    }).join('');
  }
  markPhotoContainers();

  function renderEraUI(){
    var n = Object.keys(eraLinks).length;
    document.getElementById('s1Count').textContent = '已连 ' + n + ' / 4';

    Array.prototype.forEach.call(artifactRow.querySelectorAll('.artifact'), function(card){
      var id = card.dataset.art;
      var eraId = eraLinks[id];
      var era = null;
      for(var i=0;i<ERAS.length;i++) if(ERAS[i].id===eraId) era = ERAS[i];
      card.classList.toggle('linked', !!era);
      card.querySelector('.era-badge').textContent =
        era ? era.label.split('·')[0].trim() : '';
    });

    Array.prototype.forEach.call(eraPool.querySelectorAll('.era-chip'), function(chip){
      var used = Object.keys(eraLinks).some(function(k){ return eraLinks[k] === chip.dataset.era; });
      chip.classList.toggle('used', used);
      if(used) chip.classList.remove('sel');
    });

    updateNextBtn('s1', n >= 4);
    renderEraSummary();
  }

  eraPool.addEventListener('click', function(e){
    var chip = e.target.closest('.era-chip');
    if(!chip || chip.classList.contains('used')) return;
    if(selectedEra === chip.dataset.era){
      chip.classList.remove('sel');
      selectedEra = null;
      return;
    }
    Array.prototype.forEach.call(eraPool.querySelectorAll('.era-chip'), function(c){
      c.classList.remove('sel');
    });
    chip.classList.add('sel');
    selectedEra = chip.dataset.era;
  });

  artifactRow.addEventListener('click', function(e){
    var card = e.target.closest('.artifact');
    if(!card) return;
    var id = card.dataset.art;

    if(eraLinks[id]){
      delete eraLinks[id];
      renderEraUI();
      return;
    }

    if(!selectedEra) return;

    eraLinks[id] = selectedEra;
    var chip = eraPool.querySelector('[data-era="' + selectedEra + '"]');
    if(chip){
      chip.classList.remove('sel');
      chip.classList.add('used');
    }
    selectedEra = null;
    renderEraUI();
  });

  /* ============================================================
     SCENE 02 · 铁剑水位
     ============================================================ */
  var swordSlider = document.getElementById('swordSlider');
  var waterMask = document.getElementById('waterMask');
  var swordReadout = document.getElementById('swordReadout');
  var swordQA = document.getElementById('swordQA');
  var s2Count = document.getElementById('s2Count');
  var swordTriggered = false;

  function updateSword(){
    var level = +swordSlider.value;
    waterMask.style.height = level + '%';

    var exposed = (100 - level) / 100 * 7.5;
    swordReadout.textContent = exposed.toFixed(1);

    var show = exposed < 2.6;
    swordQA.classList.toggle('show', show);

    if(show && !swordTriggered){
      swordTriggered = true;
      s2Count.textContent = '水情问句已触发';
    } else if(!show){
      s2Count.textContent = '继续下降水位';
    }
    updateNextBtn('s2', swordTriggered);
  }
  swordSlider.addEventListener('input', updateSword);
  updateSword();

  /* ============================================================
     SCENE 03 · 玉船热点
     ============================================================ */
  var boatDetail = document.getElementById('boatDetail');
  var boatCollect = document.getElementById('boatCollect');
  var boatHotData = [
    { q:'船尾掌橹的人', body:'船尾一人掌橹——橹是水乡最日常的推进工具。玉雕把“力气活”刻进了文人的案头清供里。' },
    { q:'船头蹲踞的人', body:'船头一人蹲踞——他可能在收网、系缆，或者只是在等。一个动作，就是一段水上的生计。' },
    { q:'船篷上的动物', body:'船篷上趴着一只小动物。馆方描述为“犬”，但究竟是犬、鱼鹰，或两者并存，仍需馆方正式描述确认——这是“细节放大”环节的关键事实。' },
    { q:'底座镂雕波浪', body:'紫檀木镂雕波浪作底座——把“水”从船下托起来。渔家乐题材进入玉雕，本身是水乡生活进入文人与宫廷审美视野的证据。' }
  ];
  var discovered = {};

  document.getElementById('boatStage').addEventListener('click', function(e){
    var hs = e.target.closest('.hotspot');
    if(!hs) return;
    var i = +hs.dataset.hot;
    discovered[i] = true;
    hs.classList.add('done');

    var d = boatHotData[i];
    boatDetail.innerHTML =
      '<p class="q">如果这是你在船上的一天，这个细节在告诉你什么？</p>' +
      '<p class="body"><b>' + d.q + '</b><br>' + d.body + '</p>';

    Array.prototype.forEach.call(boatCollect.querySelectorAll('.collect-dot'), function(dot, idx){
      dot.classList.toggle('on', !!discovered[idx]);
    });

    var n = Object.keys(discovered).length;
    document.getElementById('s3Count').textContent = '已发现 ' + n + ' / 4';
    updateNextBtn('s3', n >= 4);
  });

  /* ============================================================
     SCENE 04 · 礼冠部件
     ============================================================ */
  var crownList = document.getElementById('crownList');
  var crownInfo = document.getElementById('crownInfo');
  var crownHots = Array.prototype.slice.call(document.querySelectorAll('.crown-hot'));
  var crownSet = {};

  function toggleCrown(part){
    if(crownSet[part]) delete crownSet[part];
    else crownSet[part] = true;

    Array.prototype.forEach.call(crownList.querySelectorAll('.crown-item'), function(it){
      it.classList.toggle('active', !!crownSet[it.dataset.part]);
    });
    crownHots.forEach(function(h){
      h.classList.toggle('active', !!crownSet[h.dataset.part]);
    });

    var n = Object.keys(crownSet).length;
    crownInfo.classList.toggle('show', n >= 3);
    document.getElementById('s4Count').textContent = '已点亮 ' + n + ' / 3';
    updateNextBtn('s4', n >= 3);
  }

  crownList.addEventListener('click', function(e){
    var it = e.target.closest('.crown-item');
    if(it) toggleCrown(it.dataset.part);
  });
  crownHots.forEach(function(h){
    h.addEventListener('click', function(){ toggleCrown(h.dataset.part); });
  });

  /* ============================================================
     SCENE 05 · 羊尊图层
     ============================================================ */
  var ramList = document.getElementById('ramList');
  var ramFinal = document.getElementById('ramFinal');
  var ramHots = Array.prototype.slice.call(document.querySelectorAll('.ram-hot'));
  var ramSet = {};

  function toggleRam(layer){
    if(ramSet[layer]) delete ramSet[layer];
    else ramSet[layer] = true;

    Array.prototype.forEach.call(ramList.querySelectorAll('.ram-item'), function(it){
      it.classList.toggle('active', !!ramSet[it.dataset.layer]);
    });
    ramHots.forEach(function(h){
      h.classList.toggle('active', !!ramSet[h.dataset.layer]);
    });

    var n = Object.keys(ramSet).length;
    ramFinal.classList.toggle('show', n >= 3);
    document.getElementById('s5Count').textContent = '已解码 ' + n + ' / 3';
    updateNextBtn('s5', n >= 3);
  }

  ramList.addEventListener('click', function(e){
    var it = e.target.closest('.ram-item');
    if(it) toggleRam(it.dataset.layer);
  });
  ramHots.forEach(function(h){
    h.addEventListener('click', function(){ toggleRam(h.dataset.layer); });
  });

  /* ============================================================
     SCENE 06 · 关系合成
     ============================================================ */
  var eraSummary = document.getElementById('eraSummary');
  var relArtifacts = document.getElementById('relArtifacts');
  var relPopup = document.getElementById('relPopup');
  var relTags = document.getElementById('relTags');
  var relLog = document.getElementById('relLog');
  var relSel = [];
  var relations = [];

  function renderEraSummary(){
    eraSummary.innerHTML = RELICS.map(function(r){
      var eraId = eraLinks[r.id];
      var era = null;
      for(var i=0;i<ERAS.length;i++) if(ERAS[i].id===eraId) era = ERAS[i];
      var short = era ? era.label.replace(/^[A-D]\s*·\s*/,'') : null;
      return '<div class="sum-item">' +
        '<div class="k">' + r.name + '</div>' +
        '<div class="v ' + (short ? '' : 'none') + '">' + (short || '尚未连线') + '</div>' +
      '</div>';
    }).join('');
  }

  if(relArtifacts && !relArtifacts.children.length){
    relArtifacts.innerHTML = RELICS.map(function(r){
      return '<button class="rel-art" data-art="' + r.id + '" title="' + r.name + '">' +
        thumbHTML(r) +
      '</button>';
    }).join('');
  }
  markPhotoContainers();

  relArtifacts.addEventListener('click', function(e){
    var btn = e.target.closest('.rel-art');
    if(!btn) return;
    var id = btn.dataset.art;

    if(relSel.indexOf(id) > -1){
      relSel = relSel.filter(function(x){ return x !== id; });
    } else {
      relSel.push(id);
      if(relSel.length > 2) relSel.shift();
    }

    Array.prototype.forEach.call(relArtifacts.querySelectorAll('.rel-art'), function(b){
      b.classList.toggle('sel', relSel.indexOf(b.dataset.art) > -1);
    });

    relPopup.classList.toggle('show', relSel.length === 2);
  });

  relTags.addEventListener('click', function(e){
    var btn = e.target.closest('button');
    if(!btn || relSel.length !== 2) return;

    var a = relSel[0], b = relSel[1];
    var tag = btn.dataset.tag;
    var key = [a,b].sort().join('|') + '|' + tag;

    for(var i=0;i<relations.length;i++){
      if(relations[i].key === key) return;
    }
    relations.push({ a:a, b:b, tag:tag, key:key });

    var ra = relicById(a), rb = relicById(b);
    var chip = document.createElement('span');
    chip.className = 'log-chip';
    chip.textContent = ra.name + ' ↔ ' + rb.name + ' · ' + tag;
    relLog.appendChild(chip);

    document.getElementById('s6Count').textContent = '已合成 ' + relations.length + ' 条';
    updateNextBtn('s6', relations.length >= 1);

    relSel = [];
    Array.prototype.forEach.call(relArtifacts.querySelectorAll('.rel-art'), function(b){
      b.classList.remove('sel');
    });
    relPopup.classList.remove('show');
  });

  /* ============================================================
     SCENE 07 · 剖面拖放
     ============================================================ */
  var tray = document.getElementById('tray');
  var profile = document.getElementById('profile');
  var placed = {};

  if(tray && !tray.children.length){
    tray.innerHTML = RELICS.map(function(r){
      return '<div class="tray-item" data-art="' + r.id + '">' +
        '<div class="t-thumb">' + thumbHTML(r) + '</div>' +
        '<div class="t-name">' + r.name + '</div>' +
      '</div>';
    }).join('');
  }
  markPhotoContainers();

  var zoneTexts = {
    riverbed: function(r){ return '<b>' + r.name + '</b>它重约 1500 公斤，剑柄有康熙丁酉铭文，功能是镇水，不是武器。'; },
    surface:  function(r){ return '<b>' + r.name + '</b>船尾有人掌橹，船头有人蹲踞，底座是镂雕波浪。'; },
    rite:     function(r){ return '<b>' + r.name + '</b>冠上有 12 株花树、12 枚钿花，符合《隋书》对皇后等级钿钗冠的描述。'; },
    court:    function(r){ return '<b>' + r.name + '</b>羊形尊有乾隆年制款，天蓝釉地，掐丝缠枝花卉，鎏金羊形。'; }
  };

  function placeArtifact(artId, zoneId){
    if(placed[artId]) return false;
    var slot = document.getElementById('slot-' + zoneId);
    if(!slot || slot.classList.contains('filled')) return false;

    placed[artId] = zoneId;
    var r = relicById(artId);
    slot.classList.add('filled');
    slot.innerHTML = zoneTexts[zoneId](r);

    var item = tray.querySelector('[data-art="' + artId + '"]');
    if(item) item.classList.add('placed');

    var count = Object.keys(placed).length;
    document.getElementById('s7Count').textContent = '已放置 ' + count + ' / 4';
    updateNextBtn('s7', count >= 2);
    return true;
  }

  var dragState = null;
  var selectedTray = null;

  tray.addEventListener('pointerdown', function(e){
    var item = e.target.closest('.tray-item');
    if(!item || item.classList.contains('placed')) return;
    e.preventDefault();

    var rect = item.getBoundingClientRect();
    var ghost = item.cloneNode(true);
    ghost.classList.add('drag-ghost');
    ghost.style.width = rect.width + 'px';
    ghost.style.height = rect.height + 'px';
    ghost.style.left = rect.left + 'px';
    ghost.style.top = rect.top + 'px';
    document.body.appendChild(ghost);

    dragState = {
      artId: item.dataset.art,
      ghost: ghost,
      dx: e.clientX - rect.left,
      dy: e.clientY - rect.top,
      startX: e.clientX,
      startY: e.clientY,
      moved: false
    };

    document.addEventListener('pointermove', onDragMove);
    document.addEventListener('pointerup', onDragUp);
  });

  function onDragMove(e){
    if(!dragState) return;
    var g = dragState.ghost;
    if(Math.abs(e.clientX - dragState.startX) > 6 ||
       Math.abs(e.clientY - dragState.startY) > 6){
      dragState.moved = true;
    }
    g.style.left = (e.clientX - dragState.dx) + 'px';
    g.style.top = (e.clientY - dragState.dy) + 'px';

    var el = document.elementFromPoint(e.clientX, e.clientY);
    var zone = el && el.closest('[data-zone]');
    Array.prototype.forEach.call(document.querySelectorAll('.zone'), function(z){
      z.classList.toggle('over', z === zone);
    });
  }

  function onDragUp(e){
    if(!dragState) return;
    var artId = dragState.artId;
    var moved = dragState.moved;

    dragState.ghost.remove();
    Array.prototype.forEach.call(document.querySelectorAll('.zone'), function(z){
      z.classList.remove('over');
    });
    document.removeEventListener('pointermove', onDragMove);
    document.removeEventListener('pointerup', onDragUp);

    if(!moved){
      selectedTray = artId;
      Array.prototype.forEach.call(tray.querySelectorAll('.tray-item'), function(it){
        it.classList.toggle('sel', it.dataset.art === artId);
      });
      document.getElementById('s7Count').textContent = '点击剖面区域放置';
      dragState = null;
      return;
    }

    var el = document.elementFromPoint(e.clientX, e.clientY);
    var zone = el && el.closest('[data-zone]');
    if(zone) placeArtifact(artId, zone.dataset.zone);

    dragState = null;
  }

  profile.addEventListener('click', function(e){
    var zone = e.target.closest('[data-zone]');
    if(!zone || !selectedTray) return;
    if(placeArtifact(selectedTray, zone.dataset.zone)){
      selectedTray = null;
      Array.prototype.forEach.call(tray.querySelectorAll('.tray-item'), function(it){
        it.classList.remove('sel');
      });
    }
  });

  /* ============================================================
     SCENE 08 · 终章入场动画
     ============================================================ */
  var epilogue = document.getElementById('s8');
  if(epilogue && 'IntersectionObserver' in window){
    var revealIo = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting) epilogue.classList.add('visible');
      });
    }, { threshold: 0.15 });
    revealIo.observe(epilogue);
  } else if(epilogue){
    epilogue.classList.add('visible');
  }

  var toTop = document.getElementById('toTop');
  if(toTop){
    toTop.addEventListener('click', function(){
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

})();
    if (typeof initScratchRuntime === 'function') {
      var c = document.getElementById('stageCanvas');
      if (c) initScratchRuntime(c);
    }
    var rt = typeof getScratchRuntime === 'function' ? getScratchRuntime() : null;
    if (rt && rt.setMonitorContainer) {
      var m = document.getElementById('monitorStrip');
      if (m) rt.setMonitorContainer(m);
    }
    if (rt && rt.runGreenFlag) await rt.runGreenFlag();
  } catch (e) {
    console.error(e);
  }
})();