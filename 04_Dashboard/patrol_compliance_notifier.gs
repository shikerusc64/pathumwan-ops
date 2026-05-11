// ═══════════════════════════════════════════════════════════════════════════
// patrol_compliance_notifier.gs — Phase & Daily Compliance Notifier
// สน.ปทุมวัน | เพิ่มลงใน GAS Project แล้วตั้ง Time Trigger: runEvery5Min
//
// Script Properties (Project Settings > Script properties):
//   LINE_TOKEN       = LINE Channel Access Token
//   FIREBASE_SECRET  = Firebase Database Secret
//
// Trigger ที่ต้องตั้ง:
//   Function: runEvery5Min | Time-driven | Minutes timer | Every 5 minutes
// ═══════════════════════════════════════════════════════════════════════════

var FIREBASE_DB_URL  = 'https://pathumwan-ops-default-rtdb.asia-southeast1.firebasedatabase.app';
var SEASON_START_MS  = new Date('2026-05-04T00:00:00+07:00').getTime();

// ── Phase end times in minutes-from-midnight (BKK) ─────────────────────────
// Format: { phIdx: index into PHASES[], endMin: hour*60 }
var PHASE_ENDS = [
  {phIdx:0, endMin:12*60},   // PH.1 → notify 12:05
  {phIdx:1, endMin:17*60},   // PH.2 → notify 17:05
  {phIdx:2, endMin:22*60},   // PH.3 → notify 22:05
  {phIdx:3, endMin:24*60},   // PH.4 → notify 00:05 (+1)
  {phIdx:4, endMin:3*60},    // PH.5 → notify 03:05
  {phIdx:5, endMin:8*60},    // PH.6 → notify 08:05 + daily summary
];

var LOCS = {
  'PCT-01': {lat:13.7463,              lng:100.5307,             r:200},
  'PCT-02': {lat:13.7508,              lng:100.5216,             r:400},
  'PCT-00': {lat:13.74801781508335,    lng:100.53127197638834,   r:200},
  'UTHEN':  {lat:13.741943896048978,   lng:100.53064983632568,   r:300},
};

var ZONE_MAP = [
  {zone:'ร้านค้าทอง MBK',            kw:['mbk','เอ็มบีเค','เอมบีเค','ทองมบก','ทอง mbk','mbk gold']},
  {zone:'ร้านค้าทอง โลตัส พระราม 1', kw:['โลตัส','lotus','โลตัสพระราม','ทองโลตัส']},
  {zone:'โซนห้างสรรพสินค้า',          kw:['สยาม','siam','พารากอน','paragon','เซ็นทรัลเวิลด์','central world','cwt','สยามเซ็นเตอร์','สยามพารากอน','สยามสแควร์']},
  {zone:'ถนนบรรทัดทอง',               kw:['บรรทัดทอง','banthat','บรรทัด ทอง','ถ.บรรทัด']},
  {zone:'แขวงรองเมือง',               kw:['รองเมือง','ร้องเมือง','รองเมื่อง','ถ.รองเมือง','ถนนรองเมือง',
                                           'รองเมือง ซ','รองเมืองซ','ซ.รองเมือง','ร.6 ซ.15','ร6 ซ15',
                                           'พระราม 6 ซ','ถ.พระราม 6','อังรีดูนังค์','angri',
                                           'วัดบรมนิวาส','บรมนิวาส','ถ.พญาไท','พญาไท']},
  {zone:'มทร.อุเทนถวาย',              kw:['อุเทน','อุเทนถวาย','uthen','มทร','ราชมงคล']},
  {zone:'PCT-01 สกายวอล์ค',           kw:['สกายวอล์ค','skywalk','skyway','bts siam','หน้า bts']},
];

var PHASES = [
  {id:'ph1', name:'PH.1 LOW→BUILD',     startH:8,  endH:12, tasks:[
    {id:'freq', type:'freq', desc:'รายงาน ≥1/ชม.',        w:3},
    {id:'p01',  type:'pct',  desc:'PCT-01 สกายวอล์ค',    w:3, loc:'PCT-01'},
  ]},
  {id:'ph2', name:'PH.2 BUILD UP',      startH:12, endH:17, tasks:[
    {id:'freq', type:'freq', desc:'รายงาน ≥1/ชม.',        w:3},
    {id:'p01',  type:'pct',  desc:'PCT-01 สกายวอล์ค',    w:2, loc:'PCT-01'},
    {id:'mall', type:'zone', desc:'โซนห้าง ≥1 รายงาน',   w:2, zone:'โซนห้างสรรพสินค้า'},
  ]},
  {id:'ph3', name:'PH.3 ⚠ RED ZONE',   startH:15, endH:22, tasks:[
    {id:'freq', type:'freq', desc:'รายงาน ≥1/ชม.',        w:3},
    {id:'p01',  type:'pct',  desc:'PCT-01 สกายวอล์ค',    w:2, loc:'PCT-01'},
    {id:'mall', type:'zone', desc:'โซนห้าง ≥2 รายงาน',   w:2, zone:'โซนห้างสรรพสินค้า', min:2},
    {id:'gmbk', type:'zone', desc:'ทอง MBK',              w:1, zone:'ร้านค้าทอง MBK'},
    {id:'glot', type:'zone', desc:'ทองโลตัส',             w:1, zone:'ร้านค้าทอง โลตัส พระราม 1'},
  ]},
  {id:'ph4', name:'PH.4 HIGH FRICTION', startH:21, endH:24, tasks:[
    {id:'freq', type:'freq', desc:'รายงาน ≥1/ชม.',        w:3},
    {id:'p01',  type:'pct',  desc:'PCT-01 สกายวอล์ค',    w:2, loc:'PCT-01'},
    {id:'p02',  type:'pct',  desc:'PCT-02 ร.6 ซ.15',     w:2, loc:'PCT-02'},
    {id:'bant', type:'zone', desc:'ถ.บรรทัดทอง',          w:1, zone:'ถนนบรรทัดทอง'},
  ]},
  {id:'ph5', name:'PH.5 TARGETED RISK', startH:0,  endH:3,  nextDay:true, tasks:[
    {id:'freq', type:'freq', desc:'รายงาน ≥1/ชม.',        w:3},
    {id:'p02',  type:'pct',  desc:'PCT-02 ร.6 ซ.15',     w:3, loc:'PCT-02'},
    {id:'rong', type:'zone', desc:'แขวงรองเมือง',          w:2, zone:'แขวงรองเมือง'},
  ]},
  {id:'ph6', name:'PH.6 STABILIZE',     startH:2,  endH:8,  nextDay:true, tasks:[
    {id:'freq', type:'freq', desc:'รายงาน ≥1/ชม.',        w:3},
    {id:'p02',  type:'pct',  desc:'PCT-02 (02–05น.)',     w:2, loc:'PCT-02', subEndH:5},
    {id:'rong', type:'zone', desc:'แขวงรองเมือง',          w:2, zone:'แขวงรองเมือง'},
    {id:'p01m', type:'pct',  desc:'PCT-01 กลับ (05–08น.)',w:1, loc:'PCT-01', subStartH:5},
  ]},
];

// ── Haversine distance (metres) ────────────────────────────────────────────
function hav(a, b, c, d) {
  var R = 6371000, r = function(x){ return x * Math.PI / 180; };
  var dA = Math.pow(Math.sin(r(c-a)/2), 2) +
           Math.cos(r(a)) * Math.cos(r(c)) * Math.pow(Math.sin(r(d-b)/2), 2);
  return R * 2 * Math.atan2(Math.sqrt(dA), Math.sqrt(1-dA));
}

// ── Bangkok time helpers ────────────────────────────────────────────────────
function bkkH(ts) {
  if (!ts) return { h: 0, date: '1970-01-01' };
  var ms = new Date(ts).getTime();
  if (isNaN(ms)) return { h: 0, date: '1970-01-01' };
  var d = new Date(ms + 7*3600000);
  return { h: d.getUTCHours(), date: d.toISOString().slice(0,10) };
}

function bkkNow() {
  var ms = new Date().getTime();
  var bkk = new Date(ms + 7*3600000);
  return {
    h:    bkk.getUTCHours(),
    m:    bkk.getUTCMinutes(),
    min:  bkk.getUTCHours()*60 + bkk.getUTCMinutes(),
    date: bkk.toISOString().slice(0,10),
    prev: new Date(ms - 24*3600000 + 7*3600000).toISOString().slice(0,10),
    next: new Date(ms + 24*3600000 + 7*3600000).toISOString().slice(0,10),
  };
}

// ── Zone normalizer ─────────────────────────────────────────────────────────
function normZone(raw) {
  if (!raw) return '';
  var s = raw.toLowerCase();
  for (var i=0; i<ZONE_MAP.length; i++) {
    for (var j=0; j<ZONE_MAP[i].kw.length; j++) {
      if (s.indexOf(ZONE_MAP[i].kw[j]) !== -1) return ZONE_MAP[i].zone;
    }
  }
  return raw;
}

function inPCT(p, locId, ssH, seH) {
  var loc = LOCS[locId]; if (!loc) return false;
  var h = bkkH(p.ts).h;
  if (ssH !== undefined && h < ssH) return false;
  if (seH !== undefined && h >= seH) return false;
  if (p.lat && p.lng && p.lat !== 0 && p.lng !== 0 &&
      hav(p.lat, p.lng, loc.lat, loc.lng) <= loc.r) return true;
  var nz = normZone(p.zone);
  if (locId === 'PCT-02') return nz === 'แขวงรองเมือง' || nz === 'มทร.อุเทนถวาย';
  if (locId === 'PCT-01') return nz === 'PCT-01 สกายวอล์ค';
  if (locId === 'UTHEN')  return nz === 'มทร.อุเทนถวาย';
  return false;
}

function inZone(p, zone, ssH, seH) {
  var h = bkkH(p.ts).h;
  if (ssH !== undefined && h < ssH) return false;
  if (seH !== undefined && h >= seH) return false;
  return normZone(p.zone) === zone;
}

// ── Phase evaluator (mirrors compliance_demo.html evalPhase) ───────────────
function evalPhase(phase, reports) {
  var startH = phase.startH, endH = phase.endH;
  var phR = reports.filter(function(p) {
    var h = bkkH(p.ts).h;
    return h >= startH && h < (endH === 24 ? 24 : endH);
  });
  var results = [];
  for (var i=0; i<phase.tasks.length; i++) {
    var t = phase.tasks[i];
    var pass = false, detail = '';
    if (t.type === 'freq') {
      var hrs = [];
      for (var h=startH; h<(endH===24?24:endH); h++) hrs.push(h);
      var cov = {};
      phR.forEach(function(p){ cov[bkkH(p.ts).h] = true; });
      var got = hrs.filter(function(h){ return cov[h]; }).length;
      pass = (got === hrs.length);
      detail = got+'/'+hrs.length+' ชม.';
    } else if (t.type === 'pct') {
      var m = phR.filter(function(p){ return inPCT(p, t.loc, t.subStartH, t.subEndH); });
      pass = m.length > 0;
      detail = m.length+' รายงาน';
    } else if (t.type === 'zone') {
      var mn = t.min || 1;
      var zm = phR.filter(function(p){ return inZone(p, t.zone, t.subStartH, t.subEndH); });
      pass = zm.length >= mn;
      detail = zm.length+'/'+mn;
    } else {
      pass = null; detail = 'MANUAL';
    }
    results.push({ task:t, pass:pass, detail:detail });
  }
  var sc    = results.filter(function(r){ return r.pass !== null; });
  var score = sc.reduce(function(a,r){ return a+(r.pass?r.task.w:0); }, 0);
  var maxW  = sc.reduce(function(a,r){ return a+r.task.w; }, 0);
  var pct   = maxW > 0 ? Math.round(score/maxW*100) : 0;
  return { pct:pct, passed:pct>=80, n:phR.length, score:score, max:maxW, results:results };
}

// ── Crew number from shift date ─────────────────────────────────────────────
function getCrewNum(dateStr) {
  var CREW_ROT = [
    ['ถวายความปลอดภัย','สายตรวจ','พัก/ฝึกอบรม'],
    ['สายตรวจ','พัก/ฝึกอบรม','ถวายความปลอดภัย'],
    ['พัก/ฝึกอบรม','ถวายความปลอดภัย','สายตรวจ'],
  ];
  var d = new Date(dateStr+'T00:00:00+07:00');
  var wk = Math.floor((d.getTime() - SEASON_START_MS) / (7*86400000));
  var w3 = ((wk % 3) + 3) % 3;
  return CREW_ROT[w3].indexOf('สายตรวจ') + 1;
}

// ── Firebase REST ───────────────────────────────────────────────────────────
function fbRead(path) {
  var sec = PropertiesService.getScriptProperties().getProperty('FIREBASE_SECRET');
  try {
    var res = UrlFetchApp.fetch(
      FIREBASE_DB_URL+'/'+path+'.json?auth='+sec,
      {muteHttpExceptions:true}
    );
    if (res.getResponseCode() !== 200) return null;
    var d = JSON.parse(res.getContentText());
    return d;
  } catch(e) {
    Logger.log('fbRead error: '+e);
    return null;
  }
}

function fbWrite(path, data) {
  var sec = PropertiesService.getScriptProperties().getProperty('FIREBASE_SECRET');
  if (!sec) return;
  try {
    UrlFetchApp.fetch(
      FIREBASE_DB_URL+'/'+path+'.json?auth='+sec,
      {
        method: 'put',
        contentType: 'application/json',
        payload: JSON.stringify(data),
        muteHttpExceptions: true
      }
    );
  } catch(e) {
    Logger.log('fbWrite error: '+e);
  }
}

function getPatrolsForDate(dateStr) {
  // Query by key range — PTW_YYYYMMDD prefix (ดึงเฉพาะวันนั้น ไม่โหลดทั้งหมด)
  var keyPrefix = 'PTW_' + dateStr.replace(/-/g, '');
  var sec = PropertiesService.getScriptProperties().getProperty('FIREBASE_SECRET');
  try {
    var url = FIREBASE_DB_URL + '/sn_pathumwan/patrols.json'
      + '?auth=' + encodeURIComponent(sec)
      + '&orderBy=%22%24key%22'
      + '&startAt=%22' + keyPrefix + '%22'
      + '&endAt=%22' + keyPrefix + '~%22';
    var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) {
      Logger.log('getPatrolsForDate HTTP ' + res.getResponseCode() + ': ' + res.getContentText().slice(0,200));
      return [];
    }
    var d = JSON.parse(res.getContentText());
    if (!d || typeof d !== 'object') return [];
    return Object.keys(d).map(function(k){ return d[k]; }).filter(function(p){ return p && p.ts; });
  } catch(e) {
    Logger.log('getPatrolsForDate error: ' + e);
    return [];
  }
}

// ── LINE Push ───────────────────────────────────────────────────────────────
function linePush(text) {
  var token   = PropertiesService.getScriptProperties().getProperty('LINE_TOKEN');
  var groupId = fbRead('sn_pathumwan/config/line_group_id');
  if (!token || !groupId) {
    Logger.log('LINE not configured: token='+(token?'OK':'MISSING')+' groupId='+(groupId?'OK':'MISSING'));
    fbWrite('sn_pathumwan/gas_log/line_last_push', { ts: new Date().toISOString(), code: 0, error: 'not_configured', token: token?'present':'missing', groupId: groupId?'present':'missing' });
    return;
  }
  var res = UrlFetchApp.fetch('https://api.line.me/v2/bot/message/push', {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer '+token },
    payload: JSON.stringify({ to: groupId, messages: [{ type:'text', text:text }] }),
    muteHttpExceptions: true
  });
  var code = res.getResponseCode();
  var body = res.getContentText();
  Logger.log('LINE push: '+code+' body='+body);
  fbWrite('sn_pathumwan/gas_log/line_last_push', { ts: new Date().toISOString(), code: code, body: body });
}

// ── Message: per-phase ──────────────────────────────────────────────────────
function buildPhaseMsg(phase, ev, shiftDate, nextDate, crewNum) {
  var icon  = ev.pct >= 80 ? '✅' : (ev.pct >= 60 ? '⚠️' : '❌');
  var bar   = '';
  var f     = Math.round(ev.pct/10);
  for (var i=0; i<10; i++) bar += i < f ? '█' : '░';

  // Ph.5/Ph.6 ปฏิบัติจริงในเช้าวันถัดไป → แสดงวันที่จริง
  var displayDate = phase.nextDay ? nextDate : shiftDate;

  var tasks = ev.results.map(function(r) {
    var s = r.pass === null ? '○' : (r.pass ? '✓' : '✗');
    return '  '+s+' '+r.task.desc+' ('+r.detail+')';
  }).join('\n');

  var close = ev.pct >= 90 ? '🏆 ยอดเยี่ยม — คุ้มครองครบถ้วน' :
              ev.pct >= 80 ? '💪 ผ่านเกณฑ์ — ทีมปทุมวันทำได้' :
              ev.pct >= 60 ? '⚡ ใกล้เป้า — ยังทำให้ดีขึ้นได้' :
                             '🔴 ต้องปรับปรุง — ตรวจจุดที่พลาด';

  return [
    icon+' '+phase.name+' // สน.ปทุมวัน',
    '📅 '+displayDate+' | เวร '+shiftDate+' | ชุด '+crewNum+' | '+ev.n+' รายงาน',
    '──────────────────',
    tasks,
    '──────────────────',
    '['+bar+'] '+ev.pct+'%  '+close,
  ].join('\n');
}

// ── Message: daily summary ──────────────────────────────────────────────────
function buildDailyMsg(allEvals, shiftDate, nextDate, crewNum) {
  var lines = [
    '📊 สรุปผลปฏิบัติการประจำวัน',
    '📍 สน.ปทุมวัน | เวร '+shiftDate+' 08:00 → '+nextDate+' 08:00 | ชุด '+crewNum,
    '══════════════════',
  ];
  var passCount = 0, sumPct = 0, count = 0;
  allEvals.forEach(function(ae) {
    if (ae.ev.n === 0) return; // skip phases with no data
    count++;
    sumPct += ae.ev.pct;
    if (ae.ev.passed) passCount++;
    var icon = ae.ev.pct >= 80 ? '✅' : (ae.ev.pct >= 60 ? '⚠️' : '❌');
    var h1   = ('0'+ae.phase.startH).slice(-2)+':00';
    var h2   = ae.phase.endH === 24 ? '00:00' : ('0'+ae.phase.endH).slice(-2)+':00';
    var dayTag = ae.phase.nextDay ? ' ('+nextDate+')' : ' ('+shiftDate+')';
    lines.push(icon+' '+ae.phase.name);
    lines.push('     '+h1+'–'+h2+dayTag+'  →  '+ae.ev.pct+'%  ('+ae.ev.n+' รายงาน)');
  });
  var avgPct = count > 0 ? Math.round(sumPct/count) : 0;
  var close  = avgPct >= 90 ? '🏆 OUTSTANDING — ยอดเยี่ยม' :
               avgPct >= 80 ? '▶ MISSION COMPLETE — ทีมปทุมวันทำได้' :
                              '⚠️ ต้องปรับปรุงในวันถัดไป';
  lines.push('══════════════════');
  lines.push('📈 เฉลี่ย '+avgPct+'% | '+passCount+'/'+count+' เฟสผ่าน');
  lines.push(close);
  return lines.join('\n');
}

// ── MAIN: runs every 5 minutes ──────────────────────────────────────────────
function runEvery5Min() {
  fbWrite('sn_pathumwan/gas_log/last_run', {
    ts: new Date().toISOString(), ok: true
  });
  try {
    _runEvery5MinCore();
  } catch(e) {
    Logger.log('runEvery5Min ERROR: '+e+'\n'+(e.stack||''));
    fbWrite('sn_pathumwan/gas_log/last_error', {
      ts: new Date().toISOString(),
      msg: e.toString(),
      stack: e.stack || ''
    });
  }
}

function _runEvery5MinCore() {
  var props  = PropertiesService.getScriptProperties();
  var t      = bkkNow();

  // Shift date: patrol starts 08:00 — if before 08:00 we're still in yesterday's shift
  var shiftDate = (t.h >= 8) ? t.date : t.prev;
  var crewNum   = getCrewNum(shiftDate);

  // Fetch reports for shift date AND next calendar date (for Ph.5/Ph.6 crossing midnight)
  var shiftReports = getPatrolsForDate(shiftDate);
  var nextDate     = new Date(
    new Date(shiftDate+'T00:00:00+07:00').getTime() + 24*3600000 + 7*3600000
  ).toISOString().slice(0,10);
  var nextReports  = getPatrolsForDate(nextDate);
  var allReports   = shiftReports.concat(nextReports);

  for (var i=0; i<PHASE_ENDS.length; i++) {
    var pe    = PHASE_ENDS[i];
    var phase = PHASES[pe.phIdx];

    // Minutes elapsed since phase ended (wraps at midnight correctly)
    var minsSince = (t.min - pe.endMin + 1440) % 1440;
    if (minsSince > 10) continue; // only within 10-minute window

    var key = 'n_'+phase.id+'_'+shiftDate;
    if (props.getProperty(key)) continue; // already sent

    var ev = evalPhase(phase, allReports);
    if (ev.n === 0) {
      Logger.log('No reports for '+phase.id+', skipping');
      continue;
    }

    props.setProperty(key, '1');

    // PH.6 = จบเวร → รวม phase report + daily summary เป็น 1 push (ประหยัด quota)
    if (phase.id === 'ph6') {
      var dKey = 'daily_'+shiftDate;
      if (!props.getProperty(dKey)) {
        props.setProperty(dKey, '1');
        var summary = PHASES.map(function(ph) {
          return { phase:ph, ev:evalPhase(ph, allReports) };
        });
        var combined = buildPhaseMsg(phase, ev, shiftDate, nextDate, crewNum)
          + '\n\n'
          + buildDailyMsg(summary, shiftDate, nextDate, crewNum);
        linePush(combined);
      } else {
        linePush(buildPhaseMsg(phase, ev, shiftDate, nextDate, crewNum));
      }
    } else {
      linePush(buildPhaseMsg(phase, ev, shiftDate, nextDate, crewNum));
    }
    Logger.log('Sent: '+phase.id+' '+ev.pct+'%');
  }

  // Cleanup: remove property keys older than 8 days to avoid overflow
  var cutoff = new Date(
    new Date().getTime() - 8*24*3600000 + 7*3600000
  ).toISOString().slice(0,10);
  var all = props.getProperties();
  Object.keys(all).forEach(function(k) {
    var parts = k.split('_');
    var datePart = parts[parts.length-1];
    if (/^\d{4}-\d{2}-\d{2}$/.test(datePart) && datePart < cutoff) {
      props.deleteProperty(k);
    }
  });
}

