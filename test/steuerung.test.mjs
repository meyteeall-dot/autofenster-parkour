import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../steuerung/index.html',import.meta.url),'utf8');
const makeGame=new Function(html.match(/<script id="rules">([\s\S]*?)<\/script>/)[1]+';return makeGame')();
const TEMPI=[130,155,180];
// Spielt per Autopilot, bis der Spot auf diesem Schlag das nächste Ziel ist
const upTo=(G,beat,pick=(e,d)=>d[0])=>{while((G.hold||G.tgt).b!==beat){const e=G.hold||G.tgt;G.step(G.hold?e.t+e.len:e.t,pick)}return G.tgt};

test('Zeitfenster: perfekt 60 ms, okay 150 ms, davor Luft, danach verpasst',()=>{
  for(const[d,perf,okay]of[[.059,1,0],[-.059,1,0],[.061,0,1],[-.149,0,1]]){const G=makeGame(130);assert.equal(G.press(G.tgt.t+d),'land');assert.deepEqual([G.perf,G.okay],[perf,okay])}
  const G=makeGame(130);G.step(G.tgt.t+.151);assert.equal(G.miss,1);assert.ok(G.tgt,'Lauf geht weiter')});

test('Etwas zu früh getippt oder gewischt wird gemerkt und zählt als okay',()=>{
  let G=makeGame(130),e=G.tgt;assert.equal(G.press(e.t-.2),'air');G.step(e.t-.16);assert.equal(G.okay,0);G.step(e.t-.149);assert.equal(G.okay,1);assert.equal(G.offs.length,0);
  G=makeGame(130);e=upTo(G,8);G.press(e.t-.22);G.swipe(e.t-.18,'up');G.step(e.t-.14);assert.equal(G.miss,0);assert.equal(G.tgt.lane,2);
  G=makeGame(130);e=G.tgt;G.press(e.t-.3);G.step(e.t-.1);assert.equal(G.okay,0,'viel zu früh zählt nicht')});

test('Schiene: früh gehalten greift, früh wieder losgelassen nicht',()=>{
  let G=makeGame(130),e=upTo(G,16);G.press(e.t-.2);G.step(e.t-.14);assert.equal(G.hold,e);
  G=makeGame(130);e=upTo(G,16);G.press(e.t-.2);G.lift();G.step(e.t-.14);assert.equal(G.hold,null)});

test('Figur steht nie in der Luft still und springt nie, egal wie ungenau getippt wird',()=>{
  let sd=11;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,h=1/240;
  for(const bpm of TEMPI)for(let r=0;r<40;r++){const G=makeGame(bpm);let plan=null,sw=null,y0=0,z0=0;
    for(let t=0;t<74*G.B&&(G.hold||G.tgt);t+=h){const e=G.hold||G.tgt,end=G.hold?e.t+e.len:e.t;
      if(plan?.e!==e||plan.end!==end)plan={e,end,at:end+(rnd()-.5)*.34,d:G.dirs(e)[Math.floor(rnd()*G.dirs(e).length)]??0};
      if(sw&&t>=sw.at){G.steer(t,sw.d);sw=null}
      if(!plan.done&&t>=plan.at){plan.done=true;if(G.hold)G.release(t,plan.d);else{G.press(t);if(plan.d)sw={at:t+.1,d:plan.d}}}
      G.step(t);const y=G.figY(t),z=G.figZ(t),v=Math.hypot(y-y0,z-z0)/h;
      if(t>1)assert.ok(v<50,`Sprung bei ${t}: ${v} m/s`);
      if(t>1&&G.cur(t).m==='jump'&&y>.3)assert.ok(v>0,`steht still bei ${t}`);y0=y;z0=z}}});

test('Zu früh und zu spät sind unterscheidbar, perfekt ist sauber',()=>{
  for(const[d,slop]of[[-.1,-1],[.1,1],[.03,0]]){let G=makeGame(130);G.press(G.tgt.t+d,0);assert.equal(G.fig.slop,slop);
    G=makeGame(130);const e=upTo(G,16);G.press(e.t+d);assert.equal(G.fig.slop,slop);G.release(e.t+e.len+d,0);assert.equal(G.fig.slop,slop)}});

test('Wischen kurz nach dem Tippen lenkt um, die Figur springt dabei nicht',()=>{
  const G=makeGame(130),e=upTo(G,8);assert.deepEqual(G.dirs(e),[1]);
  G.press(e.t);const now=e.t+.09,y=G.figY(now),z=G.figZ(now);G.steer(now,1);
  assert.equal(G.tgt.lane,2);assert.equal(G.miss,0);assert.ok(Math.abs(G.figY(now)-y)<1e-9&&Math.abs(G.figZ(now)-z)<1e-9)});

test('Pflicht-Wischer: nur tippen oder falsch wischen ist ein Sturz',()=>{
  let G=makeGame(130),e=upTo(G,8);G.press(e.t);G.step(e.t+.3);assert.equal(G.miss,1);
  G=makeGame(130);e=upTo(G,8);G.press(e.t);G.steer(e.t+.05,-1);assert.equal(G.miss,1);assert.equal(G.pend,null)});

test('Wisch-Stelle: Wertung kommt erst mit dem Wischer, nie "Perfekt" vor dem Sturz',()=>{
  const play=()=>{const log=[],G=makeGame(130,(t,a)=>t!=='touch'&&log.push(t==='judge'?a?'perfekt':'okay':t)),e=upTo(G,8);log.length=0;return{log,G,e}};
  let{log,G,e}=play();G.press(e.t);assert.deepEqual(log,[]);G.settle(e.t+.06);assert.deepEqual(log,['fail']); // getippt und losgelassen: sofort Sturz
  ({log,G,e}=play());G.press(e.t);G.steer(e.t+.06,1);assert.deepEqual(log,['perfekt','steer']);assert.equal(G.fig.flip,true);
  ({log,G,e}=play());G.press(e.t+.1);G.steer(e.t+.15,1);assert.deepEqual(log,['okay','steer']);assert.equal(G.fig.slop,1);
  ({log,G,e}=play());G.press(e.t);G.steer(e.t+.06,-1);assert.deepEqual(log,['fail']);
  // Trick davor zählt erst mit dem Wischer
  ({log,G,e}=play());const n=G.tricks;G.doTrick(G.fig.t+.15,'up');G.press(e.t);assert.equal(G.tricks,n);G.steer(e.t+.05,1);assert.equal(G.tricks,n+1)});

test('Nie Lob direkt vor einem Sturz, auch nicht auf Schienen und mit Tasten',()=>{
  const at=(beat)=>{const log=[],G=makeGame(130,t=>log.push(t)),e=upTo(G,beat);log.length=0;return{log,G,e}};
  let{log,G,e}=at(16);G.press(e.t);G.step(e.t+.09);G.release(e.t+.09);assert.ok(!log.includes('judge'));assert.equal(G.miss,1);
  ({log,G,e}=at(16));G.press(e.t);G.step(e.t+.17);assert.ok(log.includes('judge'));assert.equal(G.combo>0,true);
  for(const dir of[0,-1]){({log,G,e}=at(8));G.press(e.t,dir);assert.ok(!log.includes('judge'));assert.equal(G.miss,1)}});

test('Falsch getippt: kein Sprung ins Leere, dann ein durchgehender Fall bis zum Boden',()=>{
  const G=makeGame(130),e=upTo(G,8);G.press(e.t);
  for(let u=0;u<.1;u+=.01)assert.ok(G.figY(e.t+u)<e.h+.2,'springt nicht los, bevor die Richtung da ist');
  G.settle(e.t+.1);const f=G.fig;let y=G.figY(f.t+.05);
  for(let u=.06;u<f.T;u+=.01){const n=G.figY(f.t+u);assert.ok(n<y,'fällt ohne Stocken');y=n}
  assert.ok(G.figY(f.t+f.T)<.05);assert.ok(G.tgt.t>f.t+f.T+.5,'Zeit zum Aufrappeln')});

test('Halten: Loslassen bis 180 ms, sonst Sturz; Wegwischen wechselt die Ebene',()=>{
  const run=(d,dir)=>{const G=makeGame(130),e=upTo(G,16);G.press(e.t);assert.equal(G.hold,e);G.release(e.t+e.len+d,dir);return G};
  assert.equal(run(-.17).miss,0);assert.equal(run(-.19).miss,1);assert.equal(run(0,0).tgt.lane,0);assert.equal(run(0,1).tgt.lane,1);
  const G=makeGame(130),e=upTo(G,16);G.press(e.t);G.step(e.t+e.len+.181);assert.equal(G.miss,1);assert.equal(G.hold,null)});

test('Tricks: fertig gelandet zählt, unfertig gibt Asphalt',()=>{
  const start=()=>{const G=makeGame(130);G.press(G.tgt.t,0);return G};
  let G=start();G.doTrick(G.fig.t+.2,'up');G.press(G.tgt.t,0);assert.equal(G.tricks,1);
  G=start();G.doTrick(G.tgt.t-.2,'up');G.press(G.tgt.t,0);assert.equal(G.tricks,0);assert.equal(G.miss,1)});

test('Drei Herzen: zwei Stürze gehen weiter, der dritte ist das Ende',()=>{
  const log=[],G=makeGame(130,t=>log.push(t));
  for(let left=2;left>=0;left--){assert.equal(G.dead,false);G.step(G.tgt.t+.16);assert.equal(G.hearts,left)}
  assert.equal(G.dead,true);assert.equal(log.filter(t=>t==='dead').length,1);
  assert.equal(G.press(30),null);G.step(40);assert.equal(G.miss,3)});

test('Drei Tricks ohne Sturz bringen genau ein Herz zurück, ein Sturz setzt den Zähler zurück',()=>{
  const G=makeGame(130),trickTo=()=>{while(!G.hold&&G.tgt.t-G.fig.t<1.9*G.B||G.fig.m!=='jump'||G.hold)hop();const n=G.tricks;G.doTrick(G.fig.t+.15,'up');hop();if(G.hold)G.step(G.hold.t+.17);assert.equal(G.tricks,n+1)};
  const hop=()=>{const e=G.hold||G.tgt,d=G.dirs(e)[0]??0;G.hold?G.release(e.t+e.len,d):G.press(e.t,d)};
  trickTo();assert.equal(G.hearts,3);assert.equal(G.heal,0);
  const fall=()=>G.step((G.hold?G.hold.t+G.hold.len+.2:G.tgt.t+.16));
  fall();assert.equal(G.hearts,2);trickTo();trickTo();assert.equal(G.heal,2);
  fall();assert.equal(G.hearts,1);assert.equal(G.heal,0);
  trickTo();trickTo();assert.equal(G.hearts,1);trickTo();assert.equal(G.hearts,2);assert.equal(G.heal,0)});

test('Jeder Spot außer dem letzten hat einen Weg nach vorn',()=>{
  const G=makeGame(130);for(const s of G.spots)if(s.k!=='stop')assert.ok(G.dirs(s).length,`Sackgasse bei Schlag ${s.b}, Ebene ${s.lane}`)});

test('Autopilot schafft zufällige Wege bei jedem Tempo fehlerfrei und kommt an jeden Spot',()=>{
  let sd=1;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
  for(const bpm of TEMPI){const seen=new Set();
    for(let i=0;i<300;i++){const G=makeGame(bpm);let last;for(let t=0;t<76*G.B;t+=1/60){if(G.tgt)last=G.tgt;const h=G.hold||G.tgt;if(h)seen.add(h);G.step(t,(e,d)=>d[Math.floor(rnd()*d.length)]);assert.ok(Number.isFinite(G.figY(t))&&Number.isFinite(G.figZ(t)))}
      assert.equal(G.miss,0);assert.equal(last.k,'stop');for(const s of G.spots)if(seen.has(s))seen.add(s.b+'/'+s.lane)}
    for(const s of makeGame(bpm).spots)assert.ok(seen.has(s.b+'/'+s.lane),`nie erreicht: ${s.b}/${s.lane}`)}});

test('Vor dem Start steht die Figur am Boden',()=>{const G=makeGame(130);for(const t of[-9,-.2,0])assert.equal(G.figY(t),0)});

test('Wildes Tippen: der Lauf endet immer sauber und nie unter null Herzen',()=>{
  let sd=5;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
  for(const bpm of TEMPI)for(let i=0;i<200;i++){const G=makeGame(bpm);for(let t=0;t<76*G.B;t+=1/60){const r=rnd();
    if(r<.04)G.press(t);else if(r<.06)G.steer(t,rnd()<.5?1:-1);else if(r<.1)G.release(t,Math.floor(rnd()*3)-1);else if(r<.12)G.doTrick(t,'up');else if(r<.13)G.swipe(t,'down');else if(r<.14)G.lift();
    G.step(t);assert.ok(Number.isFinite(G.figY(t))&&Number.isFinite(G.figZ(t)))}
    assert.equal(G.tgt,null);assert.equal(G.hold,null);assert.ok(G.hearts>=0);assert.equal(G.dead,!G.hearts)}});

test('Die Gelato-Fassung spielt nach denselben Regeln',()=>{
  const rules=f=>readFileSync(new URL(`../${f}/index.html`,import.meta.url),'utf8').match(/<script id="rules">([\s\S]*?)<\/script>/)[1];
  assert.equal(rules('gelato'),rules('steuerung'))});

test('Zufallsspieler: unsinnige Eingaben bringen Figur und Zähler nie durcheinander',()=>{
  let seed=7;const R=()=>(seed=seed*48271%2147483647)/2147483647,any=l=>l[R()*l.length|0];
  for(let g=0;g<150;g++){const G=makeGame(TEMPI[g%3]);let y0,z0;
    for(let now=0;now<74*G.B+2&&!G.dead;now+=1/60){const e=G.hold||G.tgt,k=R();
      if(g%2&&e){if(G.hold?now>=e.t+e.len:now>=e.t-.04+R()*.08)G.hold?G.release(now,any([0,1,-1])):G.press(now,any([...G.dirs(e),0]))}
      else if(k<.04)G.press(now,any([undefined,0,1,-1]));else if(k<.08)G.swipe(now,any(['up','down','left','right']));else if(k<.1)G.release(now,any([0,1,-1]));else if(k<.12)G.lift();
      G.step(now);const y=G.figY(now),z=G.figZ(now);
      assert.ok(y>=0&&y<14&&z<-3.5&&z>-14,`Spiel ${g}: Figur bei ${y}, ${z}`);
      assert.ok(y0===undefined||Math.abs(y-y0)<1&&Math.abs(z-z0)<1.25,`Spiel ${g}: Figur springt bei ${now}`);
      assert.ok(G.hearts>=0&&G.hearts<=3&&G.best>=G.combo);y0=y;z0=z}
    assert.ok(G.dead||!G.tgt&&!G.hold,'Spiel hängt')}});
