import{$ as Lt$3,$n as fs,$r as ro$1,$t as Vd,A as Fr,An as an$3,Ar as m_,At as Rf,Bt as Sn$1,C as Ea,Ci as yy,Cn as _n$1,Cr as kn$1,Ct as Qt$3,D as F$3,Dn as aT,Dr as lt$3,Dt as Rb,E as En$1,Er as lo$1,Et as RD,F as HN,Fn as bn$1,Gn as di$1,Gr as po$1,Gt as Tw,H as Ib,Hn as dC,Hr as oo$1,I as Hd,In as bv,Ir as no$1,It as SG,J as K$4,Jn as dy,Jr as qy,K as Jn,Kr as ps,Kt as Ty,L as Hl,Lr as nv,Lt as SM,M as Fy,Mn as bN,Mt as Rw,N as Gb,Nr as nT,Nt as Ry,Or as mC,Ot as Rc,P as HD,Pn as bT,Pr as nW,Pt as S$1,Q as Ld,Qn as fi$1,Qr as ri$1,R as Ht$4,Rn as cT,Rt as ST,S as EU,Si as yv,Sn as _f,Sr as kd,St as Q3,Tn as _y,Tr as li$1,Tt as R$2,U as In$2,Ur as ot$5,Ut as Tc,V as IT,Vn as cv,Vr as oe$1,W as J$4,Wn as de$4,Wr as ox,Wt as Ts,X as Kt$3,Xn as fC,Xr as rT,Xt as Ut$3,Y as K_,Yn as eD,Yt as Ue$3,Zn as fe$5,Zr as rW,Zt as VD,_i as y$1,_r as je$3,_t as On$2,an as X8,b as ED,bi as yU,bn as _T,ci as vS,cr as hn$1,ct as N$2,d as CD,dn as Ys,dr as ic,dt as Nc,en as Vv,et as Ly,f as Ct$4,fi as wT,fr as io$1,g as DU,gi as xy,h as DM,hi as ww,hn as Zb,hr as jD,ht as Oe$1,i as $e$3,in as Wt$3,ir as hT,j as Ft$3,jn as ax,jr as mt$2,jt as Rn$3,k as Fc,kn as ah,kr as mU,kt as Re$1,l as BD,li as vU,ln as YC,lr as hr$1,lt as ND,m as Cy,mi as wt$5,mn as ZM,mr as j$3,mt as Oc,n as $$,ni as si$1,nr as gy,o as AD,oi as v,on as XD,or as hc,ot as Md,p as Cv,pn as Z$4,pr as it$4,pt as OD,qn as dt$2,ri as so$1,rn as WT,rr as h$1,rt as ME,sr as hi$1,t as $$2,tn as W$3,tt as M$2,u as Bm,ui as vo$1,un as Yd,v as Dn$1,vi as yC,vr as jy,w as Ee$2,wi as z$,wr as lG,xi as ye$2,xn as _e$2,xr as ka,xt as Py,y as Do$1,yi as yS,yr as k$3,yt as Pc,z as Hy,zn as ch,zr as oD}from"./chunk-DlaVPsDe.js";import{t as l$1}from"./chunk-LfwDVzMI.js";import{d as se$3,i as ae$2,l as p,o as ce$5,p as u$1,t as M$3}from"./chunk-DA05kK25.js";var B=`feedme`;var J$3=s=>s.slice(0,24);function X$3(s){let e=/^FEEDME1\/([0-9A-F]{64})\/(\d{2,5})\/(\d+(?:\.\d+){3}(?:\+\d+(?:\.\d+){3})*)\/([0-9A-F]{32})$/i.exec(s.trim());if(!e)return null;let[,t,r,n,i]=e;return{fingerprint:t.toLowerCase(),port:Number(r),hosts:n.split(`+`),code:i.toLowerCase()}}function L$3(s){return[...new Set(s.map(t=>t.slice(0,t.lastIndexOf(`.`))))].flatMap(t=>Array.from({length:254},(r,n)=>`${t}.${n+1}`))}function N$1({fingerprint:s,port:e,hosts:t}){return[`v=0`,`o=- 1 1 IN IP4 0.0.0.0`,`s=-`,`t=0 0`,`a=group:BUNDLE 0`,`a=ice-lite`,`m=application 9 UDP/DTLS/SCTP webrtc-datachannel`,`c=IN IP4 0.0.0.0`,`a=mid:0`,`a=ice-ufrag:${B}`,`a=ice-pwd:${J$3(s)}`,`a=fingerprint:sha-256 ${s.toUpperCase().match(/../g).join(`:`)}`,`a=setup:passive`,`a=sctp-port:5000`,`a=max-message-size:65536`,...t.map((n,i)=>`a=candidate:${i+1} 1 udp ${2113937151-i*256} ${n} ${e} typ host`),`a=end-of-candidates`].join(`\r
`)+`\r
`}var a$3=class extends Error{reason;constructor(e){super(e),this.name=`Refused`,this.reason=e}};var S=16e3;var D$1=1;var K$3=0;var G$2=64e6;var Y$3=2e4;var g$1=class{send;answer;waiting=new Map;nextId=1;parts=[];received=0;closed=!1;constructor(e,t){this.send=e,this.answer=t}ask(e,t={},r=Y$3){return new Promise((n,i)=>{if(this.closed)return i(new a$3(`lost`));let o=this.nextId++,l=setTimeout(()=>{this.waiting.delete(o),i(new a$3(`timeout`))},r);this.waiting.set(o,{resolve:n,reject:i,timer:l}),this.write({ask:o,type:e,body:t})})}receive(e){if(this.received+=e.length,this.received>G$2)throw new Error(`The message is too long.`);if(this.parts.push(e.subarray(1)),e[0]===D$1)return;let t=JSON.parse(new TextDecoder().decode(z$4(this.parts)));this.parts=[],this.received=0,t.ask?this.reply(t):this.settle(t)}close(){this.closed=!0;for(let{reject:e,timer:t}of this.waiting.values())clearTimeout(t),e(new a$3(`lost`));this.waiting.clear()}async reply(e){try{let t=await this.answer(e.type,e.body)??{};this.write({to:e.ask,body:t})}catch(t){t instanceof a$3||console.error(t),this.write({to:e.ask,refused:t instanceof a$3?t.reason:`failed`})}}settle(e){let t=this.waiting.get(e.to);t&&(this.waiting.delete(e.to),clearTimeout(t.timer),e.refused?t.reject(new a$3(e.refused)):t.resolve(e.body))}write(e){if(this.closed)return;let t=new TextEncoder().encode(JSON.stringify(e));for(let r=0;r<t.length;r+=S){let n=t.subarray(r,r+S),i=new Uint8Array(n.length+1);i[0]=r+S<t.length?D$1:K$3,i.set(n,1),this.send(i)}}};function z$4(s){let e=new Uint8Array(s.reduce((r,n)=>r+n.length,0)),t=0;for(let r of s)e.set(r,t),t+=r.length;return e}var O=4e6;async function $$1(s,e,t,r){let n=new RTCPeerConnection,i=n.createDataChannel(`feedme`);i.binaryType=`arraybuffer`;let o=[],l=()=>{for(;o.length&&i.readyState===`open`&&i.bufferedAmount<O;)i.send(o.shift())};i.bufferedAmountLowThreshold=O/4,i.onbufferedamountlow=l;let h=new g$1(c=>{o.push(c),l()},t),f=!1,u=!1,d=()=>{f||(f=!0,h.close(),n.close(),u&&r())},p=new Promise((c,v)=>{let T=setTimeout(()=>v(new a$3(`unreachable`)),e);i.onopen=()=>{clearTimeout(T),c()};let P=()=>{clearTimeout(T),v(new a$3(`unreachable`)),d()};i.onclose=P,n.onconnectionstatechange=()=>{[`failed`,`disconnected`,`closed`].includes(n.connectionState)&&P()}});i.onmessage=({data:c})=>{try{h.receive(new Uint8Array(c))}catch(v){console.error(v),d()}};try{return await n.setLocalDescription(await n.createOffer()),await n.setRemoteDescription({type:`answer`,sdp:N$1(s)}),await p,u=!0,{wire:h,close:d}}catch(c){throw p.catch(()=>{}),d(),c}}var k$2=`feedme.mac`;var q$2=4e3;var W$2=5e3;var j$2=2e4;var H$1=class s{store=h$1(M$3);account=h$1(l$1);document=h$1(k$3);paired=Lt$3(V$3());current=Lt$3(`searching`);mac=this.paired.asReadonly();state=this.current.asReadonly();open=null;calling=null;timer;started=!1;start(){this.started||(this.started=!0,this.document.addEventListener(`visibilitychange`,()=>{this.onScreen()?this.keepTrying(0):this.hangUp()}),this.keepTrying(0))}async pair(n,r){var i=n,{code:e}=i,t=eD(i,[`code`]);let o=this.paired(),l=o?.fingerprint===t.fingerprint,h=o?.device??F$2(16),f=l?o.key:F$2(32),u=this.account.record;this.hangUp();let d=null;try{d=await this.dial(t,t.hosts,W$2*2);let p={code:e,device:h,key:f,name:r,account:u,join:!u},c=await d.wire.ask(`pair`,p);return this.welcomed(c,J$4(M$2({},t),{device:h,key:f,listedAs:r,lastSync:l?o.lastSync:null})),this.connected(d),{signedIn:!!c.signedIn,newPassword:!!u&&!!c.account}}catch(p){throw d?.close(),this.keepTrying(0),p}}reconnect(){this.hangUp(),this.keepTrying(0)}async export(){let{wire:e}=this.open??await this.reach(!0),{want:t}=await e.ask(`index`,await this.store.look(se$3)),r=await this.store.look(i=>ae$2(i,t)),{saved:n}=await e.ask(`records`,r,j$2*3);return this.synced(),n}unpair(){this.hangUp(),this.save(null)}keepTrying(e){clearTimeout(this.timer),this.timer=setTimeout(async()=>{this.open||!this.wanted()||(await this.reach(!1).catch(()=>{}),!this.open&&this.wanted()&&this.keepTrying(q$2))},e)}wanted(){return this.started&&this.onScreen()&&!!this.paired()&&this.current()!==`removed`}async reach(e){let t=this.calling;if(t){let r=await t.catch(()=>null);if(r||!e)return r??Promise.reject(new a$3(`unreachable`))}return this.calling=this.reachNow(e).finally(()=>this.calling=null),this.calling}async reachNow(e){let t=this.paired();if(!t)throw new a$3(`unreachable`);let r;try{r=await this.dial(t,t.hosts,W$2)}catch(n){if(!e)throw n;r=await this.dial(t,L$3(t.hosts),j$2)}try{let{device:n,key:i}=t,o={device:n,key:i,account:this.account.record};return this.welcomed(await r.wire.ask(`hello`,o),t),this.connected(r),r}catch(n){throw r.close(),n instanceof a$3&&n.reason===`unknown`&&this.current.set(`removed`),n}}dial(e,t,r){return $$1(J$4(M$2({},e),{hosts:t}),r,(n,i)=>this.answer(n,i),()=>{this.open=null,this.current()===`connected`&&this.current.set(`searching`),this.wanted()&&this.keepTrying(q$2)})}welcomed({name:e,hosts:t,account:r},n){r&&this.account.adopt(r),this.save(J$4(M$2({},n),{name:e,hosts:t}))}connected(e){this.open=e,this.current.set(`connected`)}hangUp(){clearTimeout(this.timer);let e=this.open;this.open=null,this.current.set(`searching`),e?.close()}async answer(e,t){if(e===`your-index`)return await this.store.look(se$3);if(e===`exchange`){let{give:r,want:n}=t,i=await this.store.look(l=>ae$2(l,n)),o=await this.store.receive(ce$5(r,u$1));return this.synced(),{records:i,saved:o}}throw new a$3(`unsupported`)}synced(){let e=this.paired();e&&this.save(J$4(M$2({},e),{lastSync:Date.now()}))}onScreen(){return this.document.visibilityState===`visible`}save(e){this.paired.set(e),e?localStorage.setItem(k$2,JSON.stringify(e)):localStorage.removeItem(k$2)}static ɵfac=function(t){return new(t||s)};static ɵprov=F$3({token:s,factory:s.ɵfac})};function V$3(){try{return JSON.parse(localStorage.getItem(k$2)??`null`)}catch{return null}}function F$2(s){return Array.from(crypto.getRandomValues(new Uint8Array(s)),e=>e.toString(16).padStart(2,`0`)).join(``)}function s$1(){return/iPhone/.test(navigator.userAgent)?`iPhone`:/iPad/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1?`iPad`:`Telefon`}var r={expired:`Ez a QR-kód már nem érvényes. Kérj újat a Macen.`,unreachable:`Nem találom a Macet. Ugyanazon a Wi-Fin van a két készülék, és be van kapcsolva a Mac?`,unknown:`Ezt a készüléket eltávolították a Macen. Kapcsold össze újra.`,taken:`Ilyen nevű felhasználó már van a Macen. Lépj be ott a jelszavaddal, és a Szinkron oldalon kérj QR-kódot.`,"other-user":`A Macen más felhasználó van belépve. Lépj ki ott, és a „Belépés telefonnal” QR-kódját olvasd be.`,"no-user":`A Macen még senki nincs belépve. Lépj be ott, és a Szinkron oldalon kérj QR-kódot.`,timeout:`A Mac nem válaszolt időben. Próbáld újra.`,lost:`Megszakadt a kapcsolat a Mackel. Próbáld újra.`};function k$1(e){return e instanceof a$3?r[e.reason]??`Nem sikerült. Próbáld újra.`:(console.error(e),`Nem sikerült. Próbáld újra.`)}function c$2(e,a){return new Date(e).toDateString()===new Date().toDateString()?`ma ${Vv(e,`H:mm`,a)}`:Vv(e,`MMM d. H:mm`,a)}var d$2=[`*`];var m$3=(()=>{class i{labelPosition=`after`;static ɵfac=function(n){return new(n||i)};static ɵcmp=it$4({type:i,selectors:[[``,`mat-internal-form-field`,``]],hostAttrs:[1,`mdc-form-field`,`mat-internal-form-field`],hostVars:2,hostBindings:function(n,t){n&2&&In$2(`mdc-form-field--align-end`,t.labelPosition===`before`)},inputs:{labelPosition:`labelPosition`},ngContentSelectors:d$2,decls:1,vars:0,template:function(n,t){n&1&&(hi$1(),Ht$4(0))},styles:[`.mat-internal-form-field {
  -moz-osx-font-smoothing: grayscale;
  -webkit-font-smoothing: antialiased;
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
}
.mat-internal-form-field > label, .mat-internal-form-field > .mat-internal-form-field-label {
  margin-left: 0;
  margin-right: auto;
  padding-left: 4px;
  padding-right: 0;
  order: 0;
}
[dir=rtl] .mat-internal-form-field > label, [dir=rtl] .mat-internal-form-field > .mat-internal-form-field-label {
  margin-left: auto;
  margin-right: 0;
  padding-left: 0;
  padding-right: 4px;
}

.mdc-form-field--align-end > label, .mdc-form-field--align-end > .mat-internal-form-field-label {
  margin-left: auto;
  margin-right: 0;
  padding-left: 0;
  padding-right: 4px;
  order: -1;
}
[dir=rtl] .mdc-form-field--align-end .mdc-form-field--align-end label, [dir=rtl] .mdc-form-field--align-end .mdc-form-field--align-end .mat-internal-form-field-label {
  margin-left: 0;
  margin-right: auto;
  padding-left: 4px;
  padding-right: 0;
}
`],encapsulation:2})}return i})();var f$1=`primary`;var Fe$1=Symbol(`RouteTitle`);var Wt$2=class{params;constructor(n){this.params=n||{}}has(n){return Object.hasOwn(this.params,n)}get(n){if(this.has(n)){let e=this.params[n];return Array.isArray(e)?e[0]:e}return null}getAll(n){if(this.has(n)){let e=this.params[n];return Array.isArray(e)?e:[e]}return[]}get keys(){return Object.keys(this.params)}};function oe(t){return new Wt$2(t)}function Ht$3(t,n,e){for(let r=0;r<t.length;r++){let i=t[r],o=n[r];if(i[0]===`:`)e[i.substring(1)]=o;else if(i!==o.path)return!1}return!0}function an$2(t,n,e){let r=e.path.split(`/`),i=r.indexOf(`**`);if(i===-1){if(r.length>t.length||e.pathMatch===`full`&&(n.hasChildren()||r.length<t.length))return null;let a={},u=t.slice(0,r.length);return Ht$3(r,u,a)?{consumed:u,posParams:a}:null}if(i!==r.lastIndexOf(`**`))return null;let o=r.slice(0,i),s=r.slice(i+1);if(o.length+s.length>t.length||e.pathMatch===`full`&&n.hasChildren()&&e.path!==`**`)return null;let c={};return!Ht$3(o,t.slice(0,o.length),c)||!Ht$3(s,t.slice(t.length-s.length),c)?null:{consumed:t,posParams:c}}function ct$1(t){return new Promise((n,e)=>{t.pipe(jD()).subscribe({next:r=>n(r),error:r=>e(r)})})}function ei(t,n){if(t.length!==n.length)return!1;for(let e=0;e<t.length;++e)if(!F$1(t[e],n[e]))return!1;return!0}function F$1(t,n){let e=t?Qt$2(t):void 0,r=n?Qt$2(n):void 0;if(!e||!r||e.length!=r.length)return!1;let i;for(let o=0;o<e.length;o++)if(i=e[o],!cn(t[i],n[i]))return!1;return!0}function Qt$2(t){return[...Object.keys(t),...Object.getOwnPropertySymbols(t)]}function cn(t,n){if(Array.isArray(t)&&Array.isArray(n)){if(t.length!==n.length)return!1;let e=[...t].sort(),r=[...n].sort();return e.every((i,o)=>r[o]===i)}else return t===n}function ti(t){return t.length>0?t[t.length-1]:null}function ae$1(t){return ND(t)?t:ka(t)?lt$3(Promise.resolve(t)):po$1(t)}function un(t){return ND(t)?ct$1(t):Promise.resolve(t)}var ri={exact:dn,subset:hn};var ln$2={exact:ni,subset:ii,ignored:()=>!0};var ur={paths:`exact`,fragment:`ignored`,matrixParams:`ignored`,queryParams:`exact`};var ge$2={paths:`subset`,fragment:`ignored`,matrixParams:`ignored`,queryParams:`subset`};function lr(t,n,e){let r=t instanceof E$1?t:n.parseUrl(t);return mC(()=>Kt$2(n.lastSuccessfulNavigation()?.finalUrl??new E$1,r,M$2(M$2({},ge$2),e)))}function Kt$2(t,n,e){return ri[e.paths](t.root,n.root,e.matrixParams)&&ln$2[e.queryParams](t.queryParams,n.queryParams)&&!(e.fragment===`exact`&&t.fragment!==n.fragment)}function ni(t,n){return F$1(t,n)}function dn(t,n,e){if(!ie(t.segments,n.segments)||!ot$4(t.segments,n.segments,e)||t.numberOfChildren!==n.numberOfChildren)return!1;for(let r in n.children)if(!t.children[r]||!dn(t.children[r],n.children[r],e))return!1;return!0}function ii(t,n){return Object.keys(n).length<=Object.keys(t).length&&Object.keys(n).every(e=>cn(t[e],n[e]))}function hn(t,n,e){return fn(t,n,n.segments,e)}function fn(t,n,e,r){if(t.segments.length>e.length){let i=t.segments.slice(0,e.length);return!(!ie(i,e)||n.hasChildren()||!ot$4(i,e,r))}else if(t.segments.length===e.length){if(!ie(t.segments,e)||!ot$4(t.segments,e,r))return!1;for(let i in n.children)if(!t.children[i]||!hn(t.children[i],n.children[i],r))return!1;return!0}else{let i=e.slice(0,t.segments.length),o=e.slice(t.segments.length);return!ie(t.segments,i)||!ot$4(t.segments,i,r)||!t.children[f$1]?!1:fn(t.children[f$1],n,o,r)}}function ot$4(t,n,e){return n.every((r,i)=>ln$2[e](t[i].parameters,r.parameters))}var E$1=class{root;queryParams;fragment;_queryParamMap;constructor(n=new m$2([],{}),e={},r=null){this.root=n,this.queryParams=e,this.fragment=r}get queryParamMap(){return this._queryParamMap??=oe(this.queryParams),this._queryParamMap}toString(){return ai.serialize(this)}};var m$2=class{segments;children;parent=null;constructor(n,e){this.segments=n,this.children=e,Object.values(e).forEach(r=>r.parent=this)}hasChildren(){return this.numberOfChildren>0}get numberOfChildren(){return Object.keys(this.children).length}toString(){return st$1(this)}};var K$2=class{path;parameters;_parameterMap;constructor(n,e){this.path=n,this.parameters=e}get parameterMap(){return this._parameterMap??=oe(this.parameters),this._parameterMap}toString(){return gn(this)}};function oi(t,n){return ie(t,n)&&t.every((e,r)=>F$1(e.parameters,n[r].parameters))}function ie(t,n){return t.length!==n.length?!1:t.every((e,r)=>e.path===n[r].path)}function si(t,n){let e=[];return Object.entries(t.children).forEach(([r,i])=>{r===f$1&&(e=e.concat(n(i,r)))}),Object.entries(t.children).forEach(([r,i])=>{r!==f$1&&(e=e.concat(n(i,r)))}),e}var ce$4=(()=>{class t{static ɵfac=function(r){return new(r||t)};static ɵprov=F$3({token:t,factory:()=>new Y$2})}return t})();var Y$2=class{parse(n){let e=new Zt$2(n);return new E$1(e.parseRootSegment(),e.parseQueryParams(),e.parseFragment())}serialize(n){return`${`/${_e$1(n.root,!0)}`}${li(n.queryParams)}${typeof n.fragment==`string`?`#${ci(n.fragment)}`:``}`}};var ai=new Y$2;function st$1(t){return t.segments.map(n=>gn(n)).join(`/`)}function _e$1(t,n){if(!t.hasChildren())return st$1(t);if(n){let e=t.children[f$1]?_e$1(t.children[f$1],!1):``,r=[];return Object.entries(t.children).forEach(([i,o])=>{i!==f$1&&r.push(`${i}:${_e$1(o,!1)}`)}),r.length>0?`${e}(${r.join(`//`)})`:e}else{let e=si(t,(r,i)=>i===f$1?[_e$1(t.children[f$1],!1)]:[`${i}:${_e$1(r,!1)}`]);return Object.keys(t.children).length===1&&t.children[f$1]!=null?`${st$1(t)}/${e[0]}`:`${st$1(t)}/(${e.join(`//`)})`}}function pn(t){return encodeURIComponent(t).replace(/%40/g,`@`).replace(/%3A/gi,`:`).replace(/%24/g,`$`).replace(/%2C/gi,`,`)}function nt$3(t){return pn(t).replace(/%3B/gi,`;`)}function ci(t){return encodeURI(t)}function Yt$2(t){return pn(t).replace(/\(/g,`%28`).replace(/\)/g,`%29`).replace(/%26/gi,`&`)}function at$2(t){return decodeURIComponent(t)}function en$2(t){return at$2(t.replace(/\+/g,`%20`))}function gn(t){return`${Yt$2(t.path)}${ui(t.parameters)}`}function ui(t){return Object.entries(t).map(([n,e])=>`;${Yt$2(n)}=${Yt$2(e)}`).join(``)}function li(t){let n=Object.entries(t).map(([e,r])=>Array.isArray(r)?r.map(i=>`${nt$3(e)}=${nt$3(i)}`).join(`&`):`${nt$3(e)}=${nt$3(r)}`).filter(e=>e);return n.length?`?${n.join(`&`)}`:``}var di=/^[^\/()?;#]+/;function Bt$3(t){let n=t.match(di);return n?n[0]:``}var hi=/^[^\/()?;=#]+/;function fi(t){let n=t.match(hi);return n?n[0]:``}var pi=/^[^=?&#]+/;function gi(t){let n=t.match(pi);return n?n[0]:``}var vi=/^[^&#]+/;function mi(t){let n=t.match(vi);return n?n[0]:``}var Zt$2=class{url;remaining;constructor(n){this.url=n,this.remaining=n}parseRootSegment(){for(;this.consumeOptional(`/`););return this.remaining===``||this.peekStartsWith(`?`)||this.peekStartsWith(`#`)?new m$2([],{}):new m$2([],this.parseChildren())}parseQueryParams(){let n={};if(this.consumeOptional(`?`))do this.parseQueryParam(n);while(this.consumeOptional(`&`));return n}parseFragment(){return this.consumeOptional(`#`)?decodeURIComponent(this.remaining):null}parseChildren(n=0){if(n>50)throw new y$1(4010,!1);if(this.remaining===``)return{};this.consumeOptional(`/`);let e=[];for(this.peekStartsWith(`(`)||e.push(this.parseSegment());this.peekStartsWith(`/`)&&!this.peekStartsWith(`//`)&&!this.peekStartsWith(`/(`);)this.capture(`/`),e.push(this.parseSegment());let r={};this.peekStartsWith(`/(`)&&(this.capture(`/`),r=this.parseParens(!0,n));let i={};return this.peekStartsWith(`(`)&&(i=this.parseParens(!1,n)),(e.length>0||Object.keys(r).length>0)&&(i[f$1]=new m$2(e,r)),i}parseSegment(){let n=Bt$3(this.remaining);if(n===``&&this.peekStartsWith(`;`))throw new y$1(4009,!1);return this.capture(n),new K$2(at$2(n),this.parseMatrixParams())}parseMatrixParams(){let n={};for(;this.consumeOptional(`;`);)this.parseParam(n);return n}parseParam(n){let e=fi(this.remaining);if(!e)return;this.capture(e);let r=``;if(this.consumeOptional(`=`)){let i=Bt$3(this.remaining);i&&(r=i,this.capture(r))}n[at$2(e)]=at$2(r)}parseQueryParam(n){let e=gi(this.remaining);if(!e)return;this.capture(e);let r=``;if(this.consumeOptional(`=`)){let s=mi(this.remaining);s&&(r=s,this.capture(r))}let i=en$2(e),o=en$2(r);if(Object.hasOwn(n,i)){let s=n[i];Array.isArray(s)||(s=[s],n[i]=s),s.push(o)}else n[i]=o}parseParens(n,e){let r=Object.create(null);for(this.capture(`(`);!this.consumeOptional(`)`)&&this.remaining.length>0;){let i=Bt$3(this.remaining),o=this.remaining[i.length];if(o!==`/`&&o!==`)`&&o!==`;`)throw new y$1(4010,!1);let s;i.indexOf(`:`)>-1?(s=i.slice(0,i.indexOf(`:`)),this.capture(s),this.capture(`:`)):n&&(s=f$1);let c=this.parseChildren(e+1);r[s??f$1]=Object.keys(c).length===1&&c[f$1]?c[f$1]:new m$2([],c),this.consumeOptional(`//`)}return r}peekStartsWith(n){return this.remaining.startsWith(n)}consumeOptional(n){return this.peekStartsWith(n)?(this.remaining=this.remaining.substring(n.length),!0):!1}capture(n){if(!this.consumeOptional(n))throw new y$1(4011,!1)}};function vn(t){return t.segments.length>0?new m$2([],{[f$1]:t}):t}function mn(t){let n=Object.create(null);for(let[r,i]of Object.entries(t.children)){let o=mn(i);if(r===f$1&&o.segments.length===0&&o.hasChildren())for(let[s,c]of Object.entries(o.children))n[s]=c;else(o.segments.length>0||o.hasChildren())&&(n[r]=o)}return yi(new m$2(t.segments,n))}function yi(t){if(t.numberOfChildren===1&&t.children[f$1]){let n=t.children[f$1];return new m$2(t.segments.concat(n.segments),n.children)}return t}function Z$3(t){return t instanceof E$1}function yn(t,n,e=null,r=null,i=new Y$2){return Sn(Rn$2(t),n,e,r,i)}function Rn$2(t){let n;function e(o){let s={};for(let a of o.children){let u=e(a);s[a.outlet]=u}let c=new m$2(o.url,s);return o===t&&(n=c),c}let i=vn(e(t.root));return n??i}function Sn(t,n,e,r,i){let o=t;for(;o.parent;)o=o.parent;if(n.length===0)return Vt$3(o,o,o,e,r,i);let s=Ri(n);if(s.toRoot())return Vt$3(o,o,new m$2([],{}),e,r,i);let c=Si(s,o,t),a=c.processChildren?Oe(c.segmentGroup,c.index,s.commands):wn(c.segmentGroup,c.index,s.commands);return Vt$3(o,c.segmentGroup,a,e,r,i)}function ut$2(t){return typeof t==`object`&&t!=null&&!t.outlets&&!t.segmentPath}function Le$1(t){return typeof t==`object`&&t!=null&&t.outlets}function tn$2(t,n,e){t||=`ɵ`;let r=new E$1;return r.queryParams={[t]:n},e.parse(e.serialize(r)).queryParams[t]}function Vt$3(t,n,e,r,i,o){let s={};for(let[u,l]of Object.entries(r??{}))s[u]=Array.isArray(l)?l.map(v=>tn$2(u,v,o)):tn$2(u,l,o);let c;t===n?c=e:c=Cn(t,n,e);return new E$1(vn(mn(c)),s,i)}function Cn(t,n,e){let r=Object.create(null);return Object.entries(t.children).forEach(([i,o])=>{o===n?r[i]=e:r[i]=Cn(o,n,e)}),new m$2(t.segments,r)}var lt$2=class{isAbsolute;numberOfDoubleDots;commands;constructor(n,e,r){if(this.isAbsolute=n,this.numberOfDoubleDots=e,this.commands=r,n&&r.length>0&&ut$2(r[0]))throw new y$1(4003,!1);let i=r.find(Le$1);if(i&&i!==ti(r))throw new y$1(4004,!1)}toRoot(){return this.isAbsolute&&this.commands.length===1&&this.commands[0]==`/`}};function Ri(t){if(typeof t[0]==`string`&&t.length===1&&t[0]===`/`)return new lt$2(!0,0,t);let n=0,e=!1,r=t.reduce((i,o,s)=>{if(typeof o==`object`&&o!=null){if(o.outlets){let c={};return Object.entries(o.outlets).forEach(([a,u])=>{c[a]=typeof u==`string`?u.split(`/`):u}),[...i,{outlets:c}]}if(o.segmentPath)return[...i,o.segmentPath]}return typeof o!=`string`?[...i,o]:s===0?(o.split(`/`).forEach((c,a)=>{a==0&&c===`.`||(a==0&&c===``?e=!0:c===`..`?n++:c!=``&&i.push(c))}),i):[...i,o]},[]);return new lt$2(e,n,r)}var he$2=class{segmentGroup;processChildren;index;constructor(n,e,r){this.segmentGroup=n,this.processChildren=e,this.index=r}};function Si(t,n,e){if(t.isAbsolute)return new he$2(n,!0,0);if(!e)return new he$2(n,!1,NaN);if(e.parent===null)return new he$2(e,!0,0);let r=ut$2(t.commands[0])?0:1;return Ci(e,e.segments.length-1+r,t.numberOfDoubleDots)}function Ci(t,n,e){let r=t,i=n,o=e;for(;o>i;){if(o-=i,r=r.parent,!r)throw new y$1(4005,!1);i=r.segments.length}return new he$2(r,!1,i-o)}function wi(t){return Le$1(t[0])?t[0].outlets:{[f$1]:t}}function wn(t,n,e){if(t??=new m$2([],{}),t.segments.length===0&&t.hasChildren())return Oe(t,n,e);let r=bi(t,n,e),i=e.slice(r.commandIndex);if(r.match&&r.pathIndex<t.segments.length){let o=new m$2(t.segments.slice(0,r.pathIndex),{});return o.children[f$1]=new m$2(t.segments.slice(r.pathIndex),t.children),Oe(o,0,i)}else return r.match&&i.length===0?new m$2(t.segments,{}):r.match&&!t.hasChildren()?Jt$2(t,n,e):r.match?Oe(t,0,i):Jt$2(t,n,e)}function Oe(t,n,e){if(e.length===0)return new m$2(t.segments,{});{let r=wi(e),i=Object.create(null);if(Object.keys(r).some(o=>o!==f$1)&&t.children[f$1]&&t.numberOfChildren===1&&t.children[f$1].segments.length===0){let o=Oe(t.children[f$1],n,e);return new m$2(t.segments,o.children)}return Object.entries(r).forEach(([o,s])=>{typeof s==`string`&&(s=[s]),s!==null&&(i[o]=wn(t.children[o],n,s))}),Object.entries(t.children).forEach(([o,s])=>{r[o]===void 0&&(i[o]=s)}),new m$2(t.segments,i)}}function bi(t,n,e){let r=0,i=n,o={match:!1,pathIndex:0,commandIndex:0};for(;i<t.segments.length;){if(r>=e.length)return o;let s=t.segments[i],c=e[r];if(Le$1(c))break;let a=`${c}`,u=r<e.length-1?e[r+1]:null;if(i>0&&a===void 0)break;if(a&&u&&typeof u==`object`&&u.outlets===void 0){if(!nn$2(a,u,s))return o;r+=2}else{if(!nn$2(a,{},s))return o;r++}i++}return{match:!0,pathIndex:i,commandIndex:r}}function Jt$2(t,n,e){let r=t.segments.slice(0,n),i=0;for(;i<e.length;){let o=e[i];if(Le$1(o))return new m$2(r,Ii(o.outlets));if(i===0&&ut$2(e[0])){let a=t.segments[n];r.push(new K$2(a.path,rn$2(e[0]))),i++;continue}let s=Le$1(o)?o.outlets[f$1]:`${o}`,c=i<e.length-1?e[i+1]:null;s&&c&&ut$2(c)?(r.push(new K$2(s,rn$2(c))),i+=2):(r.push(new K$2(s,{})),i++)}return new m$2(r,{})}function Ii(t){let n={};return Object.entries(t).forEach(([e,r])=>{typeof r==`string`&&(r=[r]),r!==null&&(n[e]=Jt$2(new m$2([],{}),0,r))}),n}function rn$2(t){let n={};return Object.entries(t).forEach(([e,r])=>n[e]=`${r}`),n}function nn$2(t,n,e){return t==e.path&&F$1(n,e.parameters)}var fe$4=`imperative`;var R$1=(function(t){return t[t.NavigationStart=0]=`NavigationStart`,t[t.NavigationEnd=1]=`NavigationEnd`,t[t.NavigationCancel=2]=`NavigationCancel`,t[t.NavigationError=3]=`NavigationError`,t[t.RoutesRecognized=4]=`RoutesRecognized`,t[t.ResolveStart=5]=`ResolveStart`,t[t.ResolveEnd=6]=`ResolveEnd`,t[t.GuardsCheckStart=7]=`GuardsCheckStart`,t[t.GuardsCheckEnd=8]=`GuardsCheckEnd`,t[t.RouteConfigLoadStart=9]=`RouteConfigLoadStart`,t[t.RouteConfigLoadEnd=10]=`RouteConfigLoadEnd`,t[t.ChildActivationStart=11]=`ChildActivationStart`,t[t.ChildActivationEnd=12]=`ChildActivationEnd`,t[t.ActivationStart=13]=`ActivationStart`,t[t.ActivationEnd=14]=`ActivationEnd`,t[t.Scroll=15]=`Scroll`,t[t.NavigationSkipped=16]=`NavigationSkipped`,t})(R$1||{});var U=class{id;url;constructor(n,e){this.id=n,this.url=e}};var J$2=class extends U{type=R$1.NavigationStart;navigationTrigger;restoredState;constructor(n,e,r=`imperative`,i=null){super(n,e),this.navigationTrigger=r,this.restoredState=i}toString(){return`NavigationStart(id: ${this.id}, url: '${this.url}')`}};var j$1=class extends U{urlAfterRedirects;type=R$1.NavigationEnd;constructor(n,e,r){super(n,e),this.urlAfterRedirects=r}toString(){return`NavigationEnd(id: ${this.id}, url: '${this.url}', urlAfterRedirects: '${this.urlAfterRedirects}')`}};var b=(function(t){return t[t.Redirect=0]=`Redirect`,t[t.SupersededByNewNavigation=1]=`SupersededByNewNavigation`,t[t.NoDataFromResolver=2]=`NoDataFromResolver`,t[t.GuardRejected=3]=`GuardRejected`,t[t.Aborted=4]=`Aborted`,t})(b||{});var ve$2=(function(t){return t[t.IgnoredSameUrlNavigation=0]=`IgnoredSameUrlNavigation`,t[t.IgnoredByUrlHandlingStrategy=1]=`IgnoredByUrlHandlingStrategy`,t})(ve$2||{});var L$2=class extends U{reason;code;type=R$1.NavigationCancel;constructor(n,e,r,i){super(n,e),this.reason=r,this.code=i}toString(){return`NavigationCancel(id: ${this.id}, url: '${this.url}')`}};function bn(t){return t instanceof L$2&&(t.code===b.Redirect||t.code===b.SupersededByNewNavigation)}var H=class extends U{reason;code;type=R$1.NavigationSkipped;constructor(n,e,r,i){super(n,e),this.reason=r,this.code=i}};var se$2=class extends U{error;target;type=R$1.NavigationError;constructor(n,e,r,i){super(n,e),this.error=r,this.target=i}toString(){return`NavigationError(id: ${this.id}, url: '${this.url}', error: ${this.error})`}};var je$2=class extends U{urlAfterRedirects;state;type=R$1.RoutesRecognized;constructor(n,e,r,i){super(n,e),this.urlAfterRedirects=r,this.state=i}toString(){return`RoutesRecognized(id: ${this.id}, url: '${this.url}', urlAfterRedirects: '${this.urlAfterRedirects}', state: ${this.state})`}};var dt$1=class extends U{urlAfterRedirects;state;type=R$1.GuardsCheckStart;constructor(n,e,r,i){super(n,e),this.urlAfterRedirects=r,this.state=i}toString(){return`GuardsCheckStart(id: ${this.id}, url: '${this.url}', urlAfterRedirects: '${this.urlAfterRedirects}', state: ${this.state})`}};var ht$3=class extends U{urlAfterRedirects;state;shouldActivate;type=R$1.GuardsCheckEnd;constructor(n,e,r,i,o){super(n,e),this.urlAfterRedirects=r,this.state=i,this.shouldActivate=o}toString(){return`GuardsCheckEnd(id: ${this.id}, url: '${this.url}', urlAfterRedirects: '${this.urlAfterRedirects}', state: ${this.state}, shouldActivate: ${this.shouldActivate})`}};var ft$1=class extends U{urlAfterRedirects;state;type=R$1.ResolveStart;constructor(n,e,r,i){super(n,e),this.urlAfterRedirects=r,this.state=i}toString(){return`ResolveStart(id: ${this.id}, url: '${this.url}', urlAfterRedirects: '${this.urlAfterRedirects}', state: ${this.state})`}};var pt$2=class extends U{urlAfterRedirects;state;type=R$1.ResolveEnd;constructor(n,e,r,i){super(n,e),this.urlAfterRedirects=r,this.state=i}toString(){return`ResolveEnd(id: ${this.id}, url: '${this.url}', urlAfterRedirects: '${this.urlAfterRedirects}', state: ${this.state})`}};var gt$2=class{route;type=R$1.RouteConfigLoadStart;constructor(n){this.route=n}toString(){return`RouteConfigLoadStart(path: ${this.route.path})`}};var vt$2=class{route;type=R$1.RouteConfigLoadEnd;constructor(n){this.route=n}toString(){return`RouteConfigLoadEnd(path: ${this.route.path})`}};var mt$1=class{snapshot;type=R$1.ChildActivationStart;constructor(n){this.snapshot=n}toString(){return`ChildActivationStart(path: '${this.snapshot.routeConfig&&this.snapshot.routeConfig.path||``}')`}};var yt$3=class{snapshot;type=R$1.ChildActivationEnd;constructor(n){this.snapshot=n}toString(){return`ChildActivationEnd(path: '${this.snapshot.routeConfig&&this.snapshot.routeConfig.path||``}')`}};var Rt$3=class{snapshot;type=R$1.ActivationStart;constructor(n){this.snapshot=n}toString(){return`ActivationStart(path: '${this.snapshot.routeConfig&&this.snapshot.routeConfig.path||``}')`}};var St$3=class{snapshot;type=R$1.ActivationEnd;constructor(n){this.snapshot=n}toString(){return`ActivationEnd(path: '${this.snapshot.routeConfig&&this.snapshot.routeConfig.path||``}')`}};var me$3=class{routerEvent;position;anchor;scrollBehavior;type=R$1.Scroll;constructor(n,e,r,i){this.routerEvent=n,this.position=e,this.anchor=r,this.scrollBehavior=i}toString(){let n=this.position?`${this.position[0]}, ${this.position[1]}`:null;return`Scroll(anchor: '${this.anchor}', position: '${n}')`}};var ye$1=class{};var xe$2=class{};var Re=class{url;navigationBehaviorOptions;constructor(n,e){this.url=n,this.navigationBehaviorOptions=e}};function Ei(t){return!(t instanceof ye$1)&&!(t instanceof Re)&&!(t instanceof xe$2)}var Ct$3=class{rootInjector;outlet=null;route=null;children;attachRef=null;get injector(){return this.route?.snapshot._environmentInjector??this.rootInjector}constructor(n){this.rootInjector=n,this.children=new be$2(this.rootInjector)}};var be$2=(()=>{class t{rootInjector;contexts=new Map;constructor(e){this.rootInjector=e}onChildOutletCreated(e,r){let i=this.getOrCreateContext(e);i.outlet=r,this.contexts.set(e,i)}onChildOutletDestroyed(e){let r=this.getContext(e);r&&(r.outlet=null,r.attachRef=null)}onOutletDeactivated(){let e=this.contexts;return this.contexts=new Map,e}onOutletReAttached(e){this.contexts=e}getOrCreateContext(e){let r=this.getContext(e);return r||(r=new Ct$3(this.rootInjector),this.contexts.set(e,r)),r}getContext(e){return this.contexts.get(e)||null}static ɵfac=function(r){return new(r||t)(S$1(de$4))};static ɵprov=R$2({token:t,factory:t.ɵfac,providedIn:`root`})}return t})();var wt$4=class{_root;constructor(n){this._root=n}get root(){return this._root.value}parent(n){let e=this.pathFromRoot(n);return e.length>1?e[e.length-2]:null}children(n){let e=Xt$2(n,this._root);return e?e.children.map(r=>r.value):[]}firstChild(n){let e=Xt$2(n,this._root);return e&&e.children.length>0?e.children[0].value:null}siblings(n){let e=er(n,this._root);return e.length<2?[]:e[e.length-2].children.map(i=>i.value).filter(i=>i!==n)}pathFromRoot(n){return er(n,this._root).map(e=>e.value)}};function Xt$2(t,n){if(t===n.value)return n;for(let e of n.children){let r=Xt$2(t,e);if(r)return r}return null}function er(t,n){if(t===n.value)return[n];for(let e of n.children){let r=er(t,e);if(r.length)return r.unshift(n),r}return[]}var _=class{value;children;constructor(n,e){this.value=n,this.children=e}toString(){return`TreeNode(${this.value})`}};function de$3(t){let n={};return t&&t.children.forEach(e=>n[e.value.outlet]=e),n}var ke$1=class extends wt$4{snapshot;constructor(n,e){super(n),this.snapshot=e,hr(this,n)}toString(){return this.snapshot.toString()}};function In$1(t,n){let e=Ai(t,n),r=new Rn$3([new K$2(``,{})]),i=new Rn$3({}),o=new Rn$3({}),a=new G$1(r,i,new Rn$3({}),new Rn$3(``),o,f$1,t,e.root);return a.snapshot=e.root,new ke$1(new _(a,[]),e)}function Ai(t,n){return new $e$2(``,new _(new Se([],{},{},``,{},f$1,t,null,{},n),[]))}var G$1=class{urlSubject;paramsSubject;queryParamsSubject;fragmentSubject;dataSubject;outlet;component;snapshot;_futureSnapshot;_routerState;_paramMap;_queryParamMap;title;url;params;queryParams;fragment;data;resources;_localInjector;pending;paramsSignal;queryParamsSignal;paramMapSignal;queryParamMapSignal;fragmentSignal;dataSignal;constructor(n,e,r,i,o,s,c,a){this.urlSubject=n,this.paramsSubject=e,this.queryParamsSubject=r,this.fragmentSubject=i,this.dataSubject=o,this.outlet=s,this.component=c,this._futureSnapshot=a,this.title=this.dataSubject?.pipe(oe$1(u=>u[Fe$1]))??po$1(void 0),this.url=n,this.params=e,this.queryParams=r,this.fragment=i,this.data=o}get routeConfig(){return this._futureSnapshot.routeConfig}get root(){return this._routerState.root}get parent(){return this._routerState.parent(this)}get firstChild(){return this._routerState.firstChild(this)}get children(){return this._routerState.children(this)}get pathFromRoot(){return this._routerState.pathFromRoot(this)}get paramMap(){return this._paramMap??=this.params.pipe(oe$1(n=>oe(n))),this._paramMap}get queryParamMap(){return this._queryParamMap??=this.queryParams.pipe(oe$1(n=>oe(n))),this._queryParamMap}toString(){return this.snapshot?this.snapshot.toString():`Future(${this._futureSnapshot})`}_setPending(n){this._futureSnapshot=n,this.pending?.set(!0)}};var Mi=`always`;function dr(t,n,e){let r,{routeConfig:i}=t;return n!==null&&(e===`always`||i?.path===``||!n.component&&!n.routeConfig?.loadComponent)?r={params:M$2(M$2({},n.params),t.params),data:M$2(M$2({},n.data),t.data),resolve:M$2(M$2(M$2(M$2({},t.data),n.data),i?.data),t._resolvedData)}:r={params:M$2({},t.params),data:M$2({},t.data),resolve:M$2(M$2({},t.data),t._resolvedData??{})},i&&An(i)&&(r.resolve[Fe$1]=i.title),r}var Se=class{url;params;queryParams;fragment;data;outlet;component;routeConfig;_resolve;_resolvedData;_routerState;_paramMap;_queryParamMap;_environmentInjector;resources;get title(){return this.data?.[Fe$1]}constructor(n,e,r,i,o,s,c,a,u,l){this.url=n,this.params=e,this.queryParams=r,this.fragment=i,this.data=o,this.outlet=s,this.component=c,this.routeConfig=a,this._resolve=u,this._environmentInjector=l}get root(){return this._routerState.root}get parent(){return this._routerState.parent(this)}get firstChild(){return this._routerState.firstChild(this)}get children(){return this._routerState.children(this)}get pathFromRoot(){return this._routerState.pathFromRoot(this)}get paramMap(){return this._paramMap??=oe(this.params),this._paramMap}get queryParamMap(){return this._queryParamMap??=oe(this.queryParams),this._queryParamMap}toString(){return`Route(url:'${this.url.map(r=>r.toString()).join(`/`)}', path:'${this.routeConfig?this.routeConfig.path:``}')`}};var $e$2=class extends wt$4{url;constructor(n,e){super(e),this.url=n,hr(this,e)}toString(){return En(this._root)}};function hr(t,n){n.value._routerState=t,n.children.forEach(e=>hr(t,e))}function En(t){let n=t.children.length>0?` { ${t.children.map(En).join(`, `)} } `:``;return`${t.value}${n}`}function Gt$3(t){if(t.snapshot){let n=t.snapshot,e=t._futureSnapshot;t.snapshot=e,F$1(n.queryParams,e.queryParams)||t.queryParamsSubject.next(e.queryParams),n.fragment!==e.fragment&&t.fragmentSubject.next(e.fragment),F$1(n.params,e.params)||t.paramsSubject.next(e.params),ei(n.url,e.url)||t.urlSubject.next(e.url),F$1(n.data,e.data)||t.dataSubject.next(e.data)}else t.snapshot=t._futureSnapshot,t.dataSubject.next(t._futureSnapshot.data)}function tr(t,n){let e=F$1(t.params,n.params)&&oi(t.url,n.url),r=!t.parent!=!n.parent;return e&&!r&&(!t.parent||tr(t.parent,n.parent))}function An(t){return typeof t.title==`string`||t.title===null}var Mn=new v(``);var fr=(()=>{class t{activated=null;get activatedComponentRef(){return this.activated}_activatedRoute=null;name=f$1;activateEvents=new je$3;deactivateEvents=new je$3;attachEvents=new je$3;detachEvents=new je$3;routerOutletData=yv();parentContexts=h$1(be$2);location=h$1(no$1);changeDetector=h$1(bv);inputBinder=h$1(At$3,{optional:!0});supportsBindingToComponentInputs=!0;ngOnChanges(e){if(e.name){let{firstChange:r,previousValue:i}=e.name;if(r)return;this.isTrackedInParentContexts(i)&&(this.deactivate(),this.parentContexts.onChildOutletDestroyed(i)),this.initializeOutletWithName()}}ngOnDestroy(){this.isTrackedInParentContexts(this.name)&&this.parentContexts.onChildOutletDestroyed(this.name),this.inputBinder?.unsubscribeFromRouteData(this)}isTrackedInParentContexts(e){return this.parentContexts.getContext(e)?.outlet===this}ngOnInit(){this.initializeOutletWithName()}initializeOutletWithName(){if(this.parentContexts.onChildOutletCreated(this.name,this),this.activated)return;let e=this.parentContexts.getContext(this.name);e?.route&&(e.attachRef?this.attach(e.attachRef,e.route):this.activateWith(e.route,e.injector))}get isActivated(){return!!this.activated}get component(){if(!this.activated)throw new y$1(4012,!1);return this.activated.instance}get activatedRoute(){if(!this.activated)throw new y$1(4012,!1);return this._activatedRoute}get activatedRouteData(){return this._activatedRoute?this._activatedRoute.snapshot.data:{}}detach(){if(!this.activated)throw new y$1(4012,!1);this.location.detach();let e=this.activated;return this.activated=null,this._activatedRoute=null,this.detachEvents.emit(e.instance),e}attach(e,r){this.activated=e,this._activatedRoute=r,this.location.insert(e.hostView),this.inputBinder?.bindActivatedRouteToOutletComponent(this,this.location.injector),this.attachEvents.emit(e.instance)}deactivate(){if(this.activated){let e=this.component;this.activated.destroy(),this.activated=null,this._activatedRoute=null,this.deactivateEvents.emit(e)}}activateWith(e,r){if(this.isActivated)throw new y$1(4013,!1);this._activatedRoute=e;let i=this.location,s=e.snapshot.component,c=this.parentContexts.getOrCreateContext(this.name).children,a=new rr(e,c,i.injector,this.routerOutletData);this.activated=i.createComponent(s,{index:i.length,injector:a,environmentInjector:r}),this.changeDetector.markForCheck(),this.inputBinder?.bindActivatedRouteToOutletComponent(this,this.location.injector),this.activateEvents.emit(this.activated.instance)}static ɵfac=function(r){return new(r||t)};static ɵdir=Oe$1({type:t,selectors:[[`router-outlet`]],inputs:{name:`name`,routerOutletData:[1,`routerOutletData`]},outputs:{activateEvents:`activate`,deactivateEvents:`deactivate`,attachEvents:`attach`,detachEvents:`detach`},exportAs:[`outlet`],features:[ri$1]})}return t})();var rr=class{route;childContexts;parent;outletData;constructor(n,e,r,i){this.route=n,this.childContexts=e,this.parent=r,this.outletData=i}get(n,e){return n===G$1?this.route:n===be$2?this.childContexts:n===Mn?this.outletData:this.parent.get(n,e)}};var At$3=new v(``);var pr=(()=>{class t{static ɵfac=function(r){return new(r||t)};static ɵcmp=it$4({type:t,selectors:[[`ng-component`]],exportAs:[`emptyRouterOutlet`],decls:1,vars:0,template:function(r,i){r&1&&Cy(0,`router-outlet`)},dependencies:[fr],encapsulation:2,changeDetection:1})}return t})();function gr(t){let n=t.children&&t.children.map(gr),e=n?J$4(M$2({},t),{children:n}):M$2({},t);return!e.component&&!e.loadComponent&&(n||e.loadChildren)&&e.outlet&&e.outlet!==f$1&&(e.component=pr),e}function Ti(t,n,e){let r=new Set;return{newlyCreatedRoutes:r,state:new ke$1(ze$1(t,n._root,e?e._root:void 0,r),n)}}function ze$1(t,n,e,r){if(e&&t.shouldReuseRoute(n.value,e.value.snapshot)){let i=e.value;i._setPending(n.value);return new _(i,Ni(t,n,e,r))}else{if(t.shouldAttach(n.value)){let s=t.retrieve(n.value);if(s!==null){let c=s.route;return c.value._setPending(n.value),c.children=n.children.map(a=>ze$1(t,a,void 0,r)),c}}let i=Di(n.value);i._setPending(n.value),r.add(i);return new _(i,n.children.map(s=>ze$1(t,s,void 0,r)))}}function Ni(t,n,e,r){return n.children.map(i=>{for(let o of e.children)if(t.shouldReuseRoute(i.value,o.value.snapshot))return ze$1(t,i,o,r);return ze$1(t,i,void 0,r)})}function Di(t){return new G$1(new Rn$3(t.url),new Rn$3(t.params),new Rn$3(t.queryParams),new Rn$3(t.fragment),new Rn$3(t.data),t.outlet,t.component,t)}var Ce$2=class{redirectTo;navigationBehaviorOptions;constructor(n,e){this.redirectTo=n,this.navigationBehaviorOptions=e}};var Tn$1=`ngNavigationCancelingError`;function bt$2(t,n){let{redirectTo:e,navigationBehaviorOptions:r}=Z$3(n)?{redirectTo:n,navigationBehaviorOptions:void 0}:n,i=Nn$1(!1,b.Redirect);return i.url=e,i.navigationBehaviorOptions=r,i}function Nn$1(t,n){let e=new Error(`NavigationCancelingError: ${t||``}`);return e[Tn$1]=!0,e.cancellationCode=n,e}function _i(t){return Dn(t)&&Z$3(t.url)}function Dn(t){return!!t&&t[Tn$1]}var nr=class{routeReuseStrategy;futureState;currState;forwardEvent;inputBindingEnabled;constructor(n,e,r,i,o){this.routeReuseStrategy=n,this.futureState=e,this.currState=r,this.forwardEvent=i,this.inputBindingEnabled=o}activate(n){let e=this.futureState._root,r=this.currState?this.currState._root:null;this.deactivateChildRoutes(e,r,n),Gt$3(this.futureState.root),this.activateChildRoutes(e,r,n)}deactivateChildRoutes(n,e,r){let i=de$3(e);n.children.forEach(o=>{let s=o.value.outlet;this.deactivateRoutes(o,i[s],r),delete i[s]}),Object.values(i).forEach(o=>{this.deactivateRouteAndItsChildren(o,r)})}deactivateRoutes(n,e,r){let i=n.value,o=e?e.value:null;if(i===o)if(i.component){let s=r.getContext(i.outlet);s&&this.deactivateChildRoutes(n,e,s.children)}else this.deactivateChildRoutes(n,e,r);else o&&this.deactivateRouteAndItsChildren(e,r)}deactivateRouteAndItsChildren(n,e){n.value.component&&this.routeReuseStrategy.shouldDetach(n.value.snapshot)?this.detachAndStoreRouteSubtree(n,e):this.deactivateRouteAndOutlet(n,e)}detachAndStoreRouteSubtree(n,e){let r=e.getContext(n.value.outlet),i=r&&n.value.component?r.children:e,o=de$3(n);for(let s of Object.values(o))this.deactivateRouteAndItsChildren(s,i);if(r&&r.outlet){let s=r.outlet.detach(),c=r.children.onOutletDeactivated();this.routeReuseStrategy.store(n.value.snapshot,{componentRef:s,route:n,contexts:c})}}deactivateRouteAndOutlet(n,e){let r=e.getContext(n.value.outlet),i=r&&n.value.component?r.children:e,o=de$3(n);for(let s of Object.values(o))this.deactivateRouteAndItsChildren(s,i);r&&(r.outlet&&(r.outlet.deactivate(),r.children.onOutletDeactivated()),r.attachRef=null,r.route=null),n.value._localInjector?.destroy()}activateChildRoutes(n,e,r){let i=de$3(e);n.children.forEach(o=>{this.activateRoutes(o,i[o.value.outlet],r),this.forwardEvent(new St$3(o.value.snapshot))}),n.children.length&&this.forwardEvent(new yt$3(n.value.snapshot))}activateRoutes(n,e,r){let i=n.value,o=e?e.value:null;if(Gt$3(i),i===o)if(i.component){let s=r.getOrCreateContext(i.outlet);this.activateChildRoutes(n,e,s.children)}else this.activateChildRoutes(n,e,r);else if(i.component){let s=r.getOrCreateContext(i.outlet);if(this.routeReuseStrategy.shouldAttach(i.snapshot)){let c=this.routeReuseStrategy.retrieve(i.snapshot);this.routeReuseStrategy.store(i.snapshot,null),s.children.onOutletReAttached(c.contexts),s.attachRef=c.componentRef,s.route=c.route.value,s.outlet&&s.outlet.attach(c.componentRef,c.route.value),Gt$3(c.route.value),this.activateChildRoutes(n,null,s.children)}else s.attachRef=null,s.route=i,s.outlet&&s.outlet.activateWith(i,s.injector),this.activateChildRoutes(n,null,s.children)}else this.activateChildRoutes(n,null,r)}};var It$3=class{path;route;constructor(n){this.path=n,this.route=this.path[this.path.length-1]}};var pe$3=class{component;route;constructor(n,e){this.component=n,this.route=e}};function Ui(t,n,e){let r=t._root;return Ue$2(r,n?n._root:null,e,[r.value])}function Oi(t){let n=t.routeConfig?t.routeConfig.canActivateChild:null;return!n||n.length===0?null:{node:t,guards:n}}function Ie(t,n){let e=Symbol(),r=n.get(t,e);return r===e?typeof t==`function`&&!XD(t)?t:n.get(t):r}function Ue$2(t,n,e,r,i={canDeactivateChecks:[],canActivateChecks:[]}){let o=de$3(n);return t.children.forEach(s=>{Pi(s,o[s.value.outlet],e,r.concat([s.value]),i),delete o[s.value.outlet]}),Object.entries(o).forEach(([s,c])=>Pe$1(c,e.getContext(s),e,i)),i}function Pi(t,n,e,r,i={canDeactivateChecks:[],canActivateChecks:[]}){let o=t.value,s=n?n.value:null,c=e?e.getContext(t.value.outlet):null;if(s&&o.routeConfig===s.routeConfig){let a=Li(s,o,o.routeConfig.runGuardsAndResolvers);a?i.canActivateChecks.push(new It$3(r)):(o.data=s.data,o._resolvedData=s._resolvedData),o.component?Ue$2(t,n,c?c.children:null,r,i):Ue$2(t,n,e,r,i),a&&c&&c.outlet&&c.outlet.isActivated&&i.canDeactivateChecks.push(new pe$3(c.outlet.component,s))}else s&&Pe$1(n,c,e,i),i.canActivateChecks.push(new It$3(r)),o.component?Ue$2(t,null,c?c.children:null,r,i):Ue$2(t,null,e,r,i);return i}function Li(t,n,e){if(typeof e==`function`)return Fr(n._environmentInjector,()=>e(t,n));switch(e){case`pathParamsChange`:return!ie(t.url,n.url);case`pathParamsOrQueryParamsChange`:return!ie(t.url,n.url)||!F$1(t.queryParams,n.queryParams);case`always`:return!0;case`paramsOrQueryParamsChange`:return!tr(t,n)||!F$1(t.queryParams,n.queryParams);default:return!tr(t,n)}}function Pe$1(t,n,e,r){let i=de$3(t),o=t.value;Object.entries(i).forEach(([s,c])=>{o.component?n?Pe$1(c,n.children.getContext(s),n.children,r):Pe$1(c,null,null,r):Pe$1(c,e?e.getContext(s):null,e,r)}),o.component?n&&n.outlet&&n.outlet.isActivated?r.canDeactivateChecks.push(new pe$3(n.outlet.component,o)):r.canDeactivateChecks.push(new pe$3(null,o)):r.canDeactivateChecks.push(new pe$3(null,o))}function He$1(t){return typeof t==`function`}function ji(t){return typeof t==`boolean`}function xi(t){return t&&He$1(t.canLoad)}function ki(t){return t&&He$1(t.canActivate)}function $i(t){return t&&He$1(t.canActivateChild)}function zi(t){return t&&He$1(t.canDeactivate)}function qi(t){return t&&He$1(t.canMatch)}function _n(t){return t instanceof kn$1||t?.name===`EmptyError`}var it$3=Symbol(`INITIAL_VALUE`);function we$1(){return Nc(t=>Rc(t.map(n=>n.pipe(Qt$3(1),fs(it$3)))).pipe(oe$1(n=>{for(let e of n)if(e!==!0){if(e===it$3)return it$3;if(e===!1||Fi(e))return e}return!0}),dt$2(n=>n!==it$3),Qt$3(1)))}function Fi(t){return Z$3(t)||t instanceof Ce$2}function Un(t){return t.aborted?po$1(void 0).pipe(Qt$3(1)):new N$2(n=>{let e=()=>{n.next(),n.complete()};return t.addEventListener(`abort`,e),()=>t.removeEventListener(`abort`,e)})}function On$1(t){return Do$1(Un(t))}function Hi(t){return Ct$4(n=>{let{targetSnapshot:e,currentSnapshot:r,guards:{canActivateChecks:i,canDeactivateChecks:o}}=n;return o.length===0&&i.length===0?po$1(J$4(M$2({},n),{guardsResult:!0})):Bi(o,e,r).pipe(Ct$4(s=>s&&ji(s)?Vi(e,i,t):po$1(s)),oe$1(s=>J$4(M$2({},n),{guardsResult:s})))})}function Bi(t,n,e){return lt$3(t).pipe(Ct$4(r=>Yi(r.component,r.route,e,n)),jD(r=>r!==!0,!0))}function Vi(t,n,e){return lt$3(n).pipe(Oc(r=>Kt$3(Wi(r.route.parent,e),Gi(r.route,e),Ki(t,r.path),Qi(t,r.route))),jD(r=>r!==!0,!0))}function Gi(t,n){return t!==null&&n&&n(new Rt$3(t)),po$1(!0)}function Wi(t,n){return t!==null&&n&&n(new mt$1(t)),po$1(!0)}function Qi(t,n){let e=n.routeConfig?n.routeConfig.canActivate:null;if(!e||e.length===0)return po$1(!0);return po$1(e.map(i=>AD(()=>{let o=n._environmentInjector,s=Ie(i,o);return ae$1(ki(s)?s.canActivate(n,t):Fr(o,()=>s(n,t))).pipe(jD())}))).pipe(we$1())}function Ki(t,n){let e=n[n.length-1];return po$1(n.slice(0,n.length-1).reverse().map(o=>Oi(o)).filter(o=>o!==null).map(o=>AD(()=>{return po$1(o.guards.map(c=>{let a=o.node._environmentInjector,u=Ie(c,a);return ae$1($i(u)?u.canActivateChild(e,t):Fr(a,()=>u(e,t))).pipe(jD())})).pipe(we$1())}))).pipe(we$1())}function Yi(t,n,e,r){let i=n&&n.routeConfig?n.routeConfig.canDeactivate:null;if(!i||i.length===0)return po$1(!0);return po$1(i.map(s=>{let c=n._environmentInjector,a=Ie(s,c);return ae$1(zi(a)?a.canDeactivate(t,n,e,r):Fr(c,()=>a(t,n,e,r))).pipe(jD())})).pipe(we$1())}function Zi(t,n,e,r,i){let o=n.canLoad;if(o===void 0||o.length===0)return po$1(!0);return po$1(o.map(c=>{let a=Ie(c,t),l=ae$1(xi(a)?a.canLoad(n,e):Fr(t,()=>a(n,e)));return i?l.pipe(On$1(i)):l})).pipe(we$1(),Pn$1(r))}function Pn$1(t){return oD(ps(n=>{if(typeof n!=`boolean`)throw bt$2(t,n)}),oe$1(n=>n===!0))}function Ji(t,n,e,r,i,o){let s=n.canMatch;if(!s||s.length===0)return po$1(!0);return po$1(s.map(a=>{let u=Ie(a,t);return ae$1(qi(u)?u.canMatch(n,e,i):Fr(t,()=>u(n,e,i))).pipe(On$1(o))})).pipe(we$1(),Pn$1(r))}var V$2=class t extends Error{segmentGroup;constructor(n){super(),this.segmentGroup=n||null,Object.setPrototypeOf(this,t.prototype)}};var qe$2=class t extends Error{urlTree;constructor(n){super(),this.urlTree=n,Object.setPrototypeOf(this,t.prototype)}};function Xi(t){throw new y$1(4e3,!1)}function eo(t){throw Nn$1(!1,b.GuardRejected)}var ir=class{urlSerializer;urlTree;constructor(n,e){this.urlSerializer=n,this.urlTree=e}async lineralizeSegments(n,e){let r=[],i=e.root;for(;;){if(r=r.concat(i.segments),i.numberOfChildren===0)return r;if(i.numberOfChildren>1||!i.children[f$1])throw Xi(`${n.redirectTo}`);i=i.children[f$1]}}async applyRedirectCommands(n,e,r,i,o){let s=await to(e,i,o);if(s instanceof E$1)throw new qe$2(s);let c=this.applyRedirectCreateUrlTree(s,this.urlSerializer.parse(s),n,r);if(s[0]===`/`)throw new qe$2(c);return c}applyRedirectCreateUrlTree(n,e,r,i){return new E$1(this.createSegmentGroup(n,e.root,r,i),this.createQueryParams(e.queryParams,this.urlTree.queryParams),e.fragment)}createQueryParams(n,e){let r={};return Object.entries(n).forEach(([i,o])=>{if(typeof o==`string`&&o[0]===`:`){let c=o.substring(1);r[i]=e[c]}else r[i]=o}),r}createSegmentGroup(n,e,r,i){let o=this.createSegments(n,e.segments,r,i),s=Object.create(null);return Object.entries(e.children).forEach(([c,a])=>{s[c]=this.createSegmentGroup(n,a,r,i)}),new m$2(o,s)}createSegments(n,e,r,i){return e.map(o=>o.path[0]===`:`?this.findPosParam(n,o,i):this.findOrReturn(o,r))}findPosParam(n,e,r){let i=r[e.path.substring(1)];if(!i)throw new y$1(4001,!1);return i}findOrReturn(n,e){let r=0;for(let i of e){if(i.path===n.path)return e.splice(r),i;r++}return n}};function to(t,n,e){if(typeof t==`string`)return Promise.resolve(t);let r=t;return ct$1(ae$1(Fr(e,()=>r(n))))}function ro(t,n){return t.providers&&!t._injector&&(t._injector=Md(t.providers,n,`Route: ${t.path}`)),t._injector??n}function z$3(t){return t.outlet||f$1}function no(t,n){let e=t.filter(r=>z$3(r)===n);return e.push(...t.filter(r=>z$3(r)!==n)),e}var or={matched:!1,consumedSegments:[],remainingSegments:[],parameters:{},positionalParamSegments:{}};function Ln(t){return{routeConfig:t.routeConfig,url:t.url,params:t.params,queryParams:t.queryParams,fragment:t.fragment,data:t.data,outlet:t.outlet,title:t.title,paramMap:t.paramMap,queryParamMap:t.queryParamMap}}function io(t,n,e,r,i,o,s){let c=jn(t,n,e);if(!c.matched)return po$1(c);let a=Ln(o(c));return r=ro(n,r),Ji(r,n,e,i,a,s).pipe(oe$1(u=>u===!0?c:M$2({},or)))}function jn(t,n,e){if(n.path===``)return n.pathMatch===`full`&&(t.hasChildren()||e.length>0)?M$2({},or):{matched:!0,consumedSegments:[],remainingSegments:e,parameters:{},positionalParamSegments:{}};let i=(n.matcher||an$2)(e,t,n);if(!i)return M$2({},or);let o={};Object.entries(i.posParams??{}).forEach(([c,a])=>{o[c]=a.path});let s=i.consumed.length>0?M$2(M$2({},o),i.consumed[i.consumed.length-1].parameters):o;return{matched:!0,consumedSegments:i.consumed,remainingSegments:e.slice(i.consumed.length),parameters:s,positionalParamSegments:i.posParams??{}}}function on$2(t,n,e,r,i){return e.length>0&&ao(t,e,r,i)?{segmentGroup:new m$2(n,so(r,new m$2(e,t.children))),slicedSegments:[]}:e.length===0&&co(t,e,r)?{segmentGroup:new m$2(t.segments,oo(t,e,r,t.children)),slicedSegments:e}:{segmentGroup:new m$2(t.segments,t.children),slicedSegments:e}}function oo(t,n,e,r){let i={};for(let o of e)if(Mt$3(t,n,o)&&!r[z$3(o)]){let s=new m$2([],{});i[z$3(o)]=s}return M$2(M$2({},r),i)}function so(t,n){let e={};e[f$1]=n;for(let r of t)if(r.path===``&&z$3(r)!==f$1){let i=new m$2([],{});e[z$3(r)]=i}return e}function ao(t,n,e,r){return e.some(i=>!Mt$3(t,n,i)||!(z$3(i)!==f$1)?!1:!(r!==void 0&&z$3(i)===r))}function co(t,n,e){return e.some(r=>Mt$3(t,n,r))}function Mt$3(t,n,e){return(t.hasChildren()||n.length>0)&&e.pathMatch===`full`?!1:e.path===``}function uo(t,n,e){return n.length===0&&!t.children[e]}var sr=class{};async function lo(t,n,e,r,i,o,s,c){return new ar(t,n,e,r,i,s,o,c).recognize()}var ho=31;var ar=class{injector;configLoader;rootComponentType;config;urlTree;paramsInheritanceStrategy;urlSerializer;abortSignal;applyRedirects;absoluteRedirectCount=0;allowRedirects=!0;constructor(n,e,r,i,o,s,c,a){this.injector=n,this.configLoader=e,this.rootComponentType=r,this.config=i,this.urlTree=o,this.paramsInheritanceStrategy=s,this.urlSerializer=c,this.abortSignal=a,this.applyRedirects=new ir(this.urlSerializer,this.urlTree)}noMatchError(n){return new y$1(4002,`'${n.segmentGroup}'`)}async recognize(){let n=on$2(this.urlTree.root,[],[],this.config).segmentGroup,{children:e,rootSnapshot:r}=await this.match(n),o=new $e$2(``,new _(r,e)),s=yn(r,[],this.urlTree.queryParams,this.urlTree.fragment);return s.queryParams=this.urlTree.queryParams,o.url=this.urlSerializer.serialize(s),{state:o,tree:s}}async match(n){let e=new Se([],Object.freeze({}),Object.freeze(M$2({},this.urlTree.queryParams)),this.urlTree.fragment,Object.freeze({}),f$1,this.rootComponentType,null,{},this.injector);try{return{children:await this.processSegmentGroup(this.injector,this.config,n,f$1,e),rootSnapshot:e}}catch(r){if(r instanceof qe$2)return this.urlTree=r.urlTree,this.match(r.urlTree.root);throw r instanceof V$2?this.noMatchError(r):r}}async processSegmentGroup(n,e,r,i,o){if(r.segments.length===0&&r.hasChildren())return this.processChildren(n,e,r,o);let s=await this.processSegment(n,e,r,r.segments,i,!0,o);return s instanceof _?[s]:[]}async processChildren(n,e,r,i){let o=[];for(let a of Object.keys(r.children))a===`primary`?o.unshift(a):o.push(a);let s=[];for(let a of o){let u=r.children[a],l=no(e,a),v=await this.processSegmentGroup(n,l,u,a,i);s.push(...v)}let c=xn$1(s);return fo(c),c}async processSegment(n,e,r,i,o,s,c){for(let a of e)try{return await this.processSegmentAgainstRoute(a._injector??n,e,a,r,i,o,s,c)}catch(u){if(u instanceof V$2||_n(u))continue;throw u}if(uo(r,i,o))return new sr;throw new V$2(r)}async processSegmentAgainstRoute(n,e,r,i,o,s,c,a){if(z$3(r)!==s&&(s===f$1||!Mt$3(i,o,r)))throw new V$2(i);if(r.redirectTo===void 0)return this.matchSegmentAgainstRoute(n,i,r,o,s,a);if(this.allowRedirects&&c)return this.expandSegmentAgainstRouteUsingRedirect(n,i,e,r,o,s,a);throw new V$2(i)}async expandSegmentAgainstRouteUsingRedirect(n,e,r,i,o,s,c){let{matched:a,parameters:u,consumedSegments:l,positionalParamSegments:v,remainingSegments:g}=jn(e,i,o);if(!a)throw new V$2(e);typeof i.redirectTo==`string`&&i.redirectTo[0]===`/`&&(this.absoluteRedirectCount++,this.absoluteRedirectCount>ho&&(this.allowRedirects=!1));let w=this.createSnapshot(n,i,o,u,c);if(this.abortSignal.aborted)throw new Error(this.abortSignal.reason);let x=await this.applyRedirects.applyRedirectCommands(l,i.redirectTo,v,Ln(w),n),X=await this.applyRedirects.lineralizeSegments(i,x);return this.processSegment(n,r,e,X.concat(g),s,!1,c)}createSnapshot(n,e,r,i,o){let s=new Se(r,i,Object.freeze(M$2({},this.urlTree.queryParams)),this.urlTree.fragment,go(e),z$3(e),e.component??e._loadedComponent??null,e,vo(e),n),c=dr(s,o,this.paramsInheritanceStrategy);return s.params=Object.freeze(c.params),s.data=Object.freeze(c.data),s}async matchSegmentAgainstRoute(n,e,r,i,o,s){if(this.abortSignal.aborted)throw new Error(this.abortSignal.reason);let c=ee=>this.createSnapshot(n,r,ee.consumedSegments,ee.parameters,s),a=await ct$1(io(e,r,i,n,this.urlSerializer,c,this.abortSignal));if(r.path===`**`&&(e.children={}),!a?.matched)throw new V$2(e);n=r._injector??n;let{routes:u}=await this.getChildConfig(n,r,i),l=r._loadedInjector??n,{parameters:v,consumedSegments:g,remainingSegments:w}=a,x=this.createSnapshot(n,r,g,v,s),{segmentGroup:X,slicedSegments:Ae}=on$2(e,g,w,u,o);if(Ae.length===0&&X.hasChildren())return new _(x,await this.processChildren(l,u,X,x));if(u.length===0&&Ae.length===0)return new _(x,[]);let _t=z$3(r)===o,Ve=await this.processSegment(l,u,X,Ae,_t?f$1:o,!0,x);return new _(x,Ve instanceof _?[Ve]:[])}async getChildConfig(n,e,r){if(e.children)return{routes:e.children,injector:n};if(e.loadChildren){if(e._loadedRoutes!==void 0){let o=e._loadedNgModuleFactory;return o&&!e._loadedInjector&&(e._loadedInjector=o.create(n).injector),{routes:e._loadedRoutes,injector:e._loadedInjector}}if(this.abortSignal.aborted)throw new Error(this.abortSignal.reason);if(await ct$1(Zi(n,e,r,this.urlSerializer,this.abortSignal))){let o=await this.configLoader.loadChildren(n,e);return e._loadedRoutes=o.routes,e._loadedInjector=o.injector,e._loadedNgModuleFactory=o.factory,o}throw eo(e)}return{routes:[],injector:n}}};function fo(t){t.sort((n,e)=>n.value.outlet===f$1?-1:e.value.outlet===f$1?1:n.value.outlet.localeCompare(e.value.outlet))}function po(t){let n=t.value.routeConfig;return n&&n.path===``}function xn$1(t){let n=[],e=new Set;for(let r of t){if(!po(r)){n.push(r);continue}let i=n.find(o=>r.value.routeConfig===o.value.routeConfig);i!==void 0?(i.children.push(...r.children),e.add(i)):n.push(r)}for(let r of e){let i=xn$1(r.children);n.push(new _(r.value,i))}return n.filter(r=>!e.has(r))}function go(t){return t.data||{}}function vo(t){return t.resolve||{}}function mo(t,n,e,r,i,o,s){return Ct$4(async c=>{let{state:a,tree:u}=await lo(t,n,e,r,c.extractedUrl,i,o,s);return J$4(M$2({},c),{targetSnapshot:a,urlAfterRedirects:u})})}function yo(t){return Ct$4(n=>{let{targetSnapshot:e,guards:{canActivateChecks:r}}=n;if(!r.length)return po$1(n);let i=new Set(r.map(c=>c.route)),o=new Set;for(let c of i)if(!o.has(c))for(let a of kn(c))o.add(a);let s=0;return lt$3(o).pipe(Oc(c=>i.has(c)?Ro(c,e,t):(c.data=dr(c,c.parent,t).resolve,po$1(void 0))),ps(()=>s++),BD(1),Ct$4(c=>s===o.size?po$1(n):On$2))})}function kn(t){return[t,...t.children.map(e=>kn(e)).flat()]}function Ro(t,n,e){let r=t.routeConfig,i=t._resolve;return r?.title!==void 0&&!An(r)&&(i[Fe$1]=r.title),AD(()=>(t.data=dr(t,t.parent,e).resolve,So(i,t,n).pipe(oe$1(o=>(t._resolvedData=o,t.data=M$2(M$2({},t.data),o),null)))))}function So(t,n,e){let r=Qt$2(t);if(r.length===0)return po$1({});let i={};return lt$3(r).pipe(Ct$4(o=>Co(t[o],n,e).pipe(jD(),ps(s=>{if(s instanceof Ce$2)throw bt$2(new Y$2,s);i[o]=s}))),BD(1),oe$1(()=>i),Tc(o=>_n(o)?On$2:CD(o)))}function Co(t,n,e){let r=n._environmentInjector,i=Ie(t,r);return ae$1(i.resolve?i.resolve(n,e):Fr(r,()=>i(n,e)))}var $n=new v(``);function cr(t){return Nc(n=>{let e=t(n);return e?lt$3(e).pipe(oe$1(()=>n)):po$1(n)})}var vr=(()=>{class t{buildTitle(e){let r,i=e.root;for(;i!==void 0;)r=this.getResolvedTitleForRoute(i)??r,i=i.children.find(o=>o.outlet===f$1);return r}getResolvedTitleForRoute(e){return e.data[Fe$1]}static ɵfac=function(r){return new(r||t)};static ɵprov=F$3({token:t,factory:()=>h$1(zn)})}return t})();var zn=(()=>{class t extends vr{title;constructor(e){super(),this.title=e}updateTitle(e){let r=this.buildTitle(e);r!==void 0&&this.title.setTitle(r)}static ɵfac=function(r){return new(r||t)(S$1(X8))};static ɵprov=R$2({token:t,factory:t.ɵfac,providedIn:`root`})}return t})();var Ee$1=new v(``,{factory:()=>({})});var Be$1=new v(``);var qn=(()=>{class t{componentLoaders=new WeakMap;childrenLoaders=new WeakMap;onLoadStartListener;onLoadEndListener;compiler=h$1(fC);async loadComponent(e,r){if(this.componentLoaders.get(r))return this.componentLoaders.get(r);if(r._loadedComponent)return Promise.resolve(r._loadedComponent);this.onLoadStartListener&&this.onLoadStartListener(r);let i=(async()=>{try{let s=await Hn(mU(await un(Fr(e,()=>r.loadComponent()))));return this.onLoadEndListener&&this.onLoadEndListener(r),r._loadedComponent=s,s}finally{this.componentLoaders.delete(r)}})();return this.componentLoaders.set(r,i),i}loadChildren(e,r){if(this.childrenLoaders.get(r))return this.childrenLoaders.get(r);if(r._loadedRoutes)return Promise.resolve({routes:r._loadedRoutes,injector:r._loadedInjector});this.onLoadStartListener&&this.onLoadStartListener(r);let i=(async()=>{try{let o=await Fn(r,this.compiler,e,this.onLoadEndListener);return r._loadedRoutes=o.routes,r._loadedInjector=o.injector,r._loadedNgModuleFactory=o.factory,o}finally{this.childrenLoaders.delete(r)}})();return this.childrenLoaders.set(r,i),i}static ɵfac=function(r){return new(r||t)};static ɵprov=F$3({token:t,factory:t.ɵfac})}return t})();async function Fn(t,n,e,r){let o=await Hn(mU(await un(Fr(e,()=>t.loadChildren())))),s;o instanceof dy||Array.isArray(o)?s=o:s=await n.compileModuleAsync(o),r&&r(t);let c,a,l;return Array.isArray(s)?a=s:(c=s.create(e).injector,l=s,a=c.get(Be$1,[],{optional:!0,self:!0}).flat()),{routes:a.map(gr),injector:c,factory:l}}async function Hn(t){return t}var Tt$2=(()=>{class t{static ɵfac=function(r){return new(r||t)};static ɵprov=F$3({token:t,factory:()=>h$1(wo)})}return t})();var wo=(()=>{class t{shouldProcessUrl(e){return!0}extract(e){return e}merge(e,r){return e}static ɵfac=function(r){return new(r||t)};static ɵprov=F$3({token:t,factory:t.ɵfac})}return t})();var Bn=new v(``);var bo=()=>{};var Vn=new v(``);var mr=(()=>{class t{currentNavigation=Lt$3(null,{equal:()=>!1});currentTransition=null;lastSuccessfulNavigation=Lt$3(null);events=new $$2;transitionAbortWithErrorSubject=new $$2;configLoader=h$1(qn);environmentInjector=h$1(de$4);destroyRef=h$1(Ee$2);urlSerializer=h$1(ce$4);rootContexts=h$1(be$2);location=h$1(Cv);inputBindingEnabled=h$1(At$3,{optional:!0})!==null;titleStrategy=h$1(vr);options=h$1(Ee$1,{optional:!0})||{};paramsInheritanceStrategy=this.options.paramsInheritanceStrategy||Mi;urlHandlingStrategy=h$1(Tt$2);createViewTransition=h$1(Bn,{optional:!0});navigationErrorHandler=h$1(Vn,{optional:!0});routerResourcesFeature=h$1($n,{optional:!0});navigationId=0;get hasRequestedNavigation(){return this.navigationId!==0}transitions;afterPreactivation=()=>po$1(void 0);rootComponentType=null;destroyed=!1;constructor(){let e=i=>this.events.next(new gt$2(i)),r=i=>this.events.next(new vt$2(i));this.configLoader.onLoadEndListener=r,this.configLoader.onLoadStartListener=e,this.destroyRef.onDestroy(()=>{this.destroyed=!0})}complete(){this.transitions?.complete()}handleNavigationRequest(e){let r=++this.navigationId;io$1(()=>{this.transitions?.next(J$4(M$2({},e),{extractedUrl:this.urlHandlingStrategy.extract(e.rawUrl),targetSnapshot:null,targetRouterState:null,guards:{canActivateChecks:[],canDeactivateChecks:[]},guardsResult:null,id:r,routesRecognizeHandler:{},beforeActivateHandler:{}}))})}setupNavigations(e){return this.transitions=new Rn$3(null),this.transitions.pipe(dt$2(r=>r!==null),Nc(r=>{let i=!0,o=!1,s=new AbortController,c=()=>!o&&this.currentTransition?.id===r.id;return po$1(r).pipe(Nc(a=>{if(this.navigationId>r.id)return this.cancelNavigationTransition(r,``,b.SupersededByNewNavigation),On$2;this.currentTransition=r;let u=this.lastSuccessfulNavigation();this.currentNavigation.set({id:a.id,initialUrl:a.rawUrl,extractedUrl:a.extractedUrl,targetBrowserUrl:typeof a.extras.browserUrl==`string`?this.urlSerializer.parse(a.extras.browserUrl):a.extras.browserUrl,trigger:a.source,extras:a.extras,previousNavigation:u?J$4(M$2({},u),{previousNavigation:null}):null,abort:()=>s.abort(),routesRecognizeHandler:a.routesRecognizeHandler,beforeActivateHandler:a.beforeActivateHandler});let l=!e.navigated||this.isUpdatingInternalState()||this.isUpdatedBrowserUrl(),v=a.extras.onSameUrlNavigation??e.onSameUrlNavigation;if(!l&&v!==`reload`)return this.events.next(new H(a.id,this.urlSerializer.serialize(a.rawUrl),``,ve$2.IgnoredSameUrlNavigation)),a.resolve(!1),On$2;if(this.urlHandlingStrategy.shouldProcessUrl(a.rawUrl))return po$1(a).pipe(Nc(g=>(this.events.next(new J$2(g.id,this.urlSerializer.serialize(g.extractedUrl),g.source,g.restoredState)),g.id!==this.navigationId?On$2:Promise.resolve(g))),mo(this.environmentInjector,this.configLoader,this.rootComponentType,e.config,this.urlSerializer,this.paramsInheritanceStrategy,s.signal),ps(g=>{r.targetSnapshot=g.targetSnapshot,r.urlAfterRedirects=g.urlAfterRedirects,this.currentNavigation.update(w=>(w.finalUrl=g.urlAfterRedirects,w)),this.events.next(new xe$2)}),Nc(g=>lt$3(r.routesRecognizeHandler.deferredHandle??po$1(void 0)).pipe(oe$1(()=>g))),ps(()=>{let g=new je$2(a.id,this.urlSerializer.serialize(a.extractedUrl),this.urlSerializer.serialize(a.urlAfterRedirects),a.targetSnapshot);this.events.next(g)}));if(l&&this.urlHandlingStrategy.shouldProcessUrl(a.currentRawUrl)){let{id:g,extractedUrl:w,source:x,restoredState:X,extras:Ae}=a,_t=new J$2(g,this.urlSerializer.serialize(w),x,X);this.events.next(_t);let Ve=In$1(this.rootComponentType,this.environmentInjector).snapshot;return this.currentTransition=r=J$4(M$2({},a),{targetSnapshot:Ve,urlAfterRedirects:w,extras:J$4(M$2({},Ae),{skipLocationChange:!1,replaceUrl:!1})}),this.currentNavigation.update(ee=>(ee.finalUrl=w,ee)),po$1(r)}else return this.events.next(new H(a.id,this.urlSerializer.serialize(a.extractedUrl),``,ve$2.IgnoredByUrlHandlingStrategy)),a.resolve(!1),On$2}),oe$1(a=>{let u=new dt$1(a.id,this.urlSerializer.serialize(a.extractedUrl),this.urlSerializer.serialize(a.urlAfterRedirects),a.targetSnapshot);return this.events.next(u),this.currentTransition=r=J$4(M$2({},a),{guards:Ui(a.targetSnapshot,a.currentSnapshot,this.rootContexts)}),r}),Hi(a=>this.events.next(a)),Nc(a=>{if(r.guardsResult=a.guardsResult,a.guardsResult&&typeof a.guardsResult!=`boolean`)throw bt$2(this.urlSerializer,a.guardsResult);let u=new ht$3(a.id,this.urlSerializer.serialize(a.extractedUrl),this.urlSerializer.serialize(a.urlAfterRedirects),a.targetSnapshot,!!a.guardsResult);if(this.events.next(u),!c())return On$2;if(!a.guardsResult)return this.cancelNavigationTransition(a,``,b.GuardRejected),On$2;if(a.guards.canActivateChecks.length===0)return po$1(a);let l=new ft$1(a.id,this.urlSerializer.serialize(a.extractedUrl),this.urlSerializer.serialize(a.urlAfterRedirects),a.targetSnapshot);if(this.events.next(l),!c())return On$2;let v=!1;return po$1(a).pipe(yo(this.paramsInheritanceStrategy),ps({next:()=>{v=!0;let g=new pt$2(a.id,this.urlSerializer.serialize(a.extractedUrl),this.urlSerializer.serialize(a.urlAfterRedirects),a.targetSnapshot);this.events.next(g)},complete:()=>{v||this.cancelNavigationTransition(a,``,b.NoDataFromResolver)}}))}),cr(a=>{let u=v=>{let g=[];if(v.routeConfig?._loadedComponent)v.component=v.routeConfig?._loadedComponent;else if(v.routeConfig?.loadComponent){let w=v._environmentInjector;g.push(this.configLoader.loadComponent(w,v.routeConfig).then(x=>{v.component=x}))}for(let w of v.children)g.push(...u(w));return g},l=u(a.targetSnapshot.root);return l.length===0?po$1(a):lt$3(Promise.all(l).then(()=>a))}),Nc(a=>{let{newlyCreatedRoutes:u,state:l}=Ti(e.routeReuseStrategy,a.targetSnapshot,a.currentRouterState);return this.currentTransition=r=a=J$4(M$2({},a),{targetRouterState:l,newlyCreatedRoutes:u}),this.currentNavigation.update(v=>(v.targetRouterState=l,v)),po$1(a)}),this.routerResourcesFeature?.setupAndRunResources(s.signal)??(a=>a),cr(()=>this.afterPreactivation()),Nc(()=>{let{currentSnapshot:a,targetSnapshot:u}=r,l=this.createViewTransition?.(this.environmentInjector,a.root,u.root,r.hasUAVisualTransition);return l?lt$3(l).pipe(oe$1(()=>r)):po$1(r)}),Qt$3(1),Nc(a=>{i=!1,this.events.next(new ye$1);let u=r.beforeActivateHandler.deferredHandle;return u?lt$3(u.then(()=>a)):po$1(a)}),ps(a=>{new nr(e.routeReuseStrategy,r.targetRouterState,r.currentRouterState,u=>this.events.next(u),this.inputBindingEnabled).activate(this.rootContexts),a.newlyCreatedRoutes?.clear(),c()&&(Gn(a.targetRouterState),o=!0,this.currentNavigation.update(u=>(u.abort=bo,u)),this.lastSuccessfulNavigation.set(io$1(this.currentNavigation)),this.events.next(new j$1(a.id,this.urlSerializer.serialize(a.extractedUrl),this.urlSerializer.serialize(a.urlAfterRedirects))),this.titleStrategy?.updateTitle(a.targetRouterState.snapshot),a.resolve(!0))}),Do$1(Un(s.signal).pipe(dt$2(()=>!o&&i),ps(()=>{this.cancelNavigationTransition(r,s.signal.reason+``,b.Aborted)}))),ps({complete:()=>{o=!0}}),Do$1(this.transitionAbortWithErrorSubject.pipe(ps(a=>{throw a}))),Fc(()=>{s.abort(),o||this.cancelNavigationTransition(r,``,b.SupersededByNewNavigation),this.currentTransition?.id===r.id&&(this.currentNavigation.set(null),this.currentTransition=null)}),Tc(a=>{if(o=!0,sn$2(r),this.destroyed)return r.resolve(!1),On$2;if(Dn(a))this.events.next(new L$2(r.id,this.urlSerializer.serialize(r.extractedUrl),a.message,a.cancellationCode)),_i(a)?this.events.next(new Re(a.url,a.navigationBehaviorOptions)):r.resolve(!1);else{let u=new se$2(r.id,this.urlSerializer.serialize(r.extractedUrl),a,r.targetSnapshot??void 0);try{let l=Fr(this.environmentInjector,()=>this.navigationErrorHandler?.(u));if(l instanceof Ce$2){let{message:v,cancellationCode:g}=bt$2(this.urlSerializer,l);this.events.next(new L$2(r.id,this.urlSerializer.serialize(r.extractedUrl),v,g)),this.events.next(new Re(l.redirectTo,l.navigationBehaviorOptions))}else throw this.events.next(u),a}catch(l){this.options.resolveNavigationPromiseOnError?r.resolve(!1):r.reject(l)}}return On$2}))}))}cancelNavigationTransition(e,r,i){sn$2(e);let o=new L$2(e.id,this.urlSerializer.serialize(e.extractedUrl),r,i);this.events.next(o),e.resolve(!1)}isUpdatingInternalState(){return this.currentTransition?.extractedUrl.toString()!==this.currentTransition?.currentUrlTree.toString()}isUpdatedBrowserUrl(){let e=this.urlHandlingStrategy.extract(this.urlSerializer.parse(this.location.path(!0))),r=io$1(this.currentNavigation),i=r?.targetBrowserUrl??r?.extractedUrl;return e.toString()!==i?.toString()&&!r?.extras.skipLocationChange}static ɵfac=function(r){return new(r||t)};static ɵprov=F$3({token:t,factory:t.ɵfac})}return t})();function Io(t){return t!==fe$4}function sn$2(t){for(let n of t.newlyCreatedRoutes??[])n._localInjector?.destroy(),n._localInjector=void 0;Gn(t.targetRouterState)}function Gn(t){if(!t)return;let n=e=>{e.value.pending?.set(!1),e.children.forEach(n)};n(t._root)}var Wn=new v(``);var Qn=(()=>{class t{static ɵfac=function(r){return new(r||t)};static ɵprov=F$3({token:t,factory:()=>h$1(Eo)})}return t})();var Et$3=class{shouldDetach(n){return!1}store(n,e){}shouldAttach(n){return!1}retrieve(n){return null}shouldReuseRoute(n,e){return n.routeConfig===e.routeConfig}shouldDestroyInjector(n){return!0}};var Eo=(()=>{class t extends Et$3{static ɵfac=function(r){return new(r||t)};static ɵprov=F$3({token:t,factory:t.ɵfac})}return t})();var Nt$3=(()=>{class t{urlSerializer=h$1(ce$4);options=h$1(Ee$1,{optional:!0})||{};canceledNavigationResolution=this.options.canceledNavigationResolution||`replace`;location=h$1(Cv);urlHandlingStrategy=h$1(Tt$2);urlUpdateStrategy=this.options.urlUpdateStrategy||`deferred`;currentUrlTree=new E$1;getCurrentUrlTree(){return this.currentUrlTree}rawUrlTree=this.currentUrlTree;getRawUrlTree(){return this.rawUrlTree}createBrowserPath({finalUrl:e,initialUrl:r,targetBrowserUrl:i}){let o=e!==void 0?this.urlHandlingStrategy.merge(e,r):r,s=i??o;return s instanceof E$1?this.urlSerializer.serialize(s):s}routerUrlState(e){return e?.targetBrowserUrl===void 0||e?.finalUrl===void 0?{}:{ɵrouterUrl:this.urlSerializer.serialize(e.finalUrl)}}commitTransition({targetRouterState:e,finalUrl:r,initialUrl:i}){r&&e?(this.currentUrlTree=r,this.rawUrlTree=this.urlHandlingStrategy.merge(r,i),this.routerState=e):this.rawUrlTree=i}routerState=In$1(null,h$1(de$4));getRouterState(){return this.routerState}_stateMemento=this.createStateMemento();get stateMemento(){return this._stateMemento}updateStateMemento(){this._stateMemento=this.createStateMemento()}createStateMemento(){return{rawUrlTree:this.rawUrlTree,currentUrlTree:this.currentUrlTree,routerState:this.routerState}}restoredState(){return this.location.getState()}static ɵfac=function(r){return new(r||t)};static ɵprov=F$3({token:t,factory:()=>h$1(Ao)})}return t})();var Ao=(()=>{class t extends Nt$3{currentPageId=0;lastSuccessfulId=-1;get browserPageId(){return this.canceledNavigationResolution!==`computed`?this.currentPageId:this.restoredState()?.ɵrouterPageId??this.currentPageId}registerNonRouterCurrentEntryChangeListener(e){return this.location.subscribe(r=>{r.type===`popstate`&&setTimeout(()=>{e(r.url,r.state,`popstate`,{replaceUrl:!0},r.hasUAVisualTransition)})})}handleRouterEvent(e,r){e instanceof J$2?this.updateStateMemento():e instanceof H?this.commitTransition(r):e instanceof je$2?this.urlUpdateStrategy===`eager`&&(r.extras.skipLocationChange||this.setBrowserUrl(this.createBrowserPath(r),r)):e instanceof ye$1?(this.commitTransition(r),this.urlUpdateStrategy===`deferred`&&!r.extras.skipLocationChange&&this.setBrowserUrl(this.createBrowserPath(r),r)):e instanceof L$2&&!bn(e)?this.restoreHistory(r):e instanceof se$2?this.restoreHistory(r,!0):e instanceof j$1&&(this.lastSuccessfulId=e.id,this.currentPageId=this.browserPageId)}setBrowserUrl(e,r){let{extras:i,id:o}=r,{replaceUrl:s,state:c}=i;if(this.location.isCurrentPathEqualTo(e)||s){let a=this.browserPageId,u=M$2(M$2({},c),this.generateNgRouterState(o,a,r));this.location.replaceState(e,``,u)}else{let a=M$2(M$2({},c),this.generateNgRouterState(o,this.browserPageId+1,r));this.location.go(e,``,a)}}restoreHistory(e,r=!1){if(this.canceledNavigationResolution===`computed`){let i=this.browserPageId,o=this.currentPageId-i;o!==0?this.location.historyGo(o):this.getCurrentUrlTree()===e.finalUrl&&o===0&&(this.resetInternalState(e),this.resetUrlToCurrentUrlTree())}else this.canceledNavigationResolution===`replace`&&(r&&this.resetInternalState(e),this.resetUrlToCurrentUrlTree())}resetInternalState({finalUrl:e}){this.routerState=this.stateMemento.routerState,this.currentUrlTree=this.stateMemento.currentUrlTree,this.rawUrlTree=this.urlHandlingStrategy.merge(this.currentUrlTree,e??this.rawUrlTree)}resetUrlToCurrentUrlTree(){this.location.replaceState(this.urlSerializer.serialize(this.getRawUrlTree()),``,this.generateNgRouterState(this.lastSuccessfulId,this.currentPageId))}generateNgRouterState(e,r,i){return this.canceledNavigationResolution===`computed`?M$2({navigationId:e,ɵrouterPageId:r},this.routerUrlState(i)):M$2({navigationId:e},this.routerUrlState(i))}static ɵfac=function(r){return new(r||t)};static ɵprov=F$3({token:t,factory:t.ɵfac})}return t})();function yr(t,n){t.events.pipe(dt$2(e=>e instanceof j$1||e instanceof L$2||e instanceof se$2||e instanceof H),oe$1(e=>e instanceof j$1||e instanceof H?0:(e instanceof L$2?e.code===b.Redirect||e.code===b.SupersededByNewNavigation:!1)?2:1),dt$2(e=>e!==2),Qt$3(1)).subscribe(()=>{n()})}var ue$2=(()=>{class t{get currentUrlTree(){return this.stateManager.getCurrentUrlTree()}get rawUrlTree(){return this.stateManager.getRawUrlTree()}disposed=!1;nonRouterCurrentEntryChangeSubscription;console=h$1(_y);stateManager=h$1(Nt$3);options=h$1(Ee$1,{optional:!0})||{};pendingTasks=h$1(Jn);urlUpdateStrategy=this.options.urlUpdateStrategy||`deferred`;navigationTransitions=h$1(mr);urlSerializer=h$1(ce$4);location=h$1(Cv);urlHandlingStrategy=h$1(Tt$2);injector=h$1(de$4);_events=new $$2;get events(){return this._events}get routerState(){return this.stateManager.getRouterState()}navigated=!1;routeReuseStrategy=h$1(Qn);injectorCleanup=h$1(Wn,{optional:!0});onSameUrlNavigation=this.options.onSameUrlNavigation||`ignore`;config=h$1(Be$1,{optional:!0})?.flat()??[];componentInputBindingEnabled=!!h$1(At$3,{optional:!0});currentNavigation=this.navigationTransitions.currentNavigation.asReadonly();constructor(){this.resetConfig(this.config),this.navigationTransitions.setupNavigations(this).subscribe({error:e=>{}}),this.subscribeToNavigationEvents()}eventsSubscription=new Z$4;subscribeToNavigationEvents(){let e=this.navigationTransitions.events.subscribe(r=>{try{let i=this.navigationTransitions.currentTransition,o=io$1(this.navigationTransitions.currentNavigation);if(i!==null&&o!==null){if(this.stateManager.handleRouterEvent(r,o),r instanceof L$2&&r.code!==b.Redirect&&r.code!==b.SupersededByNewNavigation)this.navigated=!0;else if(r instanceof j$1)this.navigated=!0,this.injectorCleanup?.(this.routeReuseStrategy,this.routerState,this.config);else if(r instanceof Re){let s=r.navigationBehaviorOptions,c=this.urlHandlingStrategy.merge(r.url,i.currentRawUrl),a=M$2({scroll:i.extras.scroll,browserUrl:i.extras.browserUrl,info:i.extras.info,skipLocationChange:i.extras.skipLocationChange,replaceUrl:i.extras.replaceUrl||this.urlUpdateStrategy===`eager`||Io(i.source)},s);this.scheduleNavigation(c,fe$4,null,a,i.hasUAVisualTransition,{resolve:i.resolve,reject:i.reject,promise:i.promise})}}Ei(r)&&this._events.next(r)}catch(i){this.navigationTransitions.transitionAbortWithErrorSubject.next(i)}});this.eventsSubscription.add(e)}resetRootComponentType(e){this.routerState.root.component=e,this.navigationTransitions.rootComponentType=e}initialNavigation(){this.setUpLocationChangeListener(),this.navigationTransitions.hasRequestedNavigation||this.navigateToSyncWithBrowser(this.location.path(!0),fe$4,this.stateManager.restoredState(),{replaceUrl:!0})}setUpLocationChangeListener(){this.nonRouterCurrentEntryChangeSubscription??=this.stateManager.registerNonRouterCurrentEntryChangeListener((e,r,i,o,s)=>{this.navigateToSyncWithBrowser(e,i,r,o,s)})}navigateToSyncWithBrowser(e,r,i,o,s){let c=i?.navigationId?i:null,a=i?.ɵrouterUrl??e;if(i?.ɵrouterUrl&&(o=J$4(M$2({},o),{browserUrl:e})),i){let l=M$2({},i);delete l.navigationId,delete l.ɵrouterPageId,delete l.ɵrouterUrl,Object.keys(l).length!==0&&(o.state=l)}let u=this.parseUrl(a);this.scheduleNavigation(u,r,c,o,s).catch(l=>{this.disposed||this.injector.get(Ft$3)(l)})}get url(){return this.serializeUrl(this.currentUrlTree)}getCurrentNavigation(){return io$1(this.navigationTransitions.currentNavigation)}get lastSuccessfulNavigation(){return this.navigationTransitions.lastSuccessfulNavigation}resetConfig(e){this.config=e.map(gr),this.navigated=!1}ngOnDestroy(){this.dispose()}dispose(){this._events.unsubscribe(),this.navigationTransitions.complete(),this.nonRouterCurrentEntryChangeSubscription?.unsubscribe(),this.nonRouterCurrentEntryChangeSubscription=void 0,this.disposed=!0,this.eventsSubscription.unsubscribe()}createUrlTree(e,r={}){let{relativeTo:i,queryParams:o,fragment:s,queryParamsHandling:c,preserveFragment:a}=r,u=a?this.currentUrlTree.fragment:s,l=null;switch(c??this.options.defaultQueryParamsHandling){case`merge`:l=M$2(M$2({},this.currentUrlTree.queryParams),o);break;case`preserve`:l=this.currentUrlTree.queryParams;break;default:l=o||null}l!==null&&(l=this.removeEmptyProps(l));let v;try{v=Rn$2(i?i.snapshot:this.routerState.snapshot.root)}catch{(typeof e[0]!=`string`||e[0][0]!==`/`)&&(e=[]),v=this.currentUrlTree.root}return Sn(v,e,l,u??null,this.urlSerializer)}navigateByUrl(e,r={skipLocationChange:!1}){let i=Z$3(e)?e:this.parseUrl(e),o=this.urlHandlingStrategy.merge(i,this.rawUrlTree);return this.scheduleNavigation(o,fe$4,null,r)}navigate(e,r={skipLocationChange:!1}){return Mo(e),this.navigateByUrl(this.createUrlTree(e,r),r)}serializeUrl(e){return this.urlSerializer.serialize(e)}parseUrl(e){try{return this.urlSerializer.parse(e)}catch{return this.console.warn(mt$2(4018,!1)),this.urlSerializer.parse(`/`)}}isActive(e,r){let i;if(r===!0?i=M$2({},ur):r===!1?i=M$2({},ge$2):i=M$2(M$2({},ge$2),r),Z$3(e))return Kt$2(this.currentUrlTree,e,i);let o=this.parseUrl(e);return Kt$2(this.currentUrlTree,o,i)}removeEmptyProps(e){return Object.entries(e).reduce((r,[i,o])=>(o!=null&&(r[i]=o),r),{})}scheduleNavigation(e,r,i,o,s,c){if(this.disposed)return Promise.resolve(!1);let a,u,l;c?(a=c.resolve,u=c.reject,l=c.promise):l=new Promise((g,w)=>{a=g,u=w});let v=this.pendingTasks.add();return yr(this,()=>{queueMicrotask(()=>this.pendingTasks.remove(v))}),this.navigationTransitions.handleNavigationRequest({source:r,restoredState:i,currentUrlTree:this.currentUrlTree,currentRawUrl:this.currentUrlTree,rawUrl:e,extras:o,hasUAVisualTransition:s,resolve:a,reject:u,promise:l,currentSnapshot:this.routerState.snapshot,currentRouterState:this.routerState}),l.catch(Promise.reject.bind(Promise))}static ɵfac=function(r){return new(r||t)};static ɵprov=F$3({token:t,factory:t.ɵfac})}return t})();function Mo(t){for(let n=0;n<t.length;n++)if(t[n]==null)throw new y$1(4008,!1)}var To=(()=>{class t{router=h$1(ue$2);stateManager=h$1(Nt$3);fragment=Lt$3(``);queryParams=Lt$3({});path=Lt$3(``);serializer=h$1(ce$4);constructor(){this.updateState(),this.router.events?.subscribe(e=>{e instanceof j$1&&this.updateState()})}updateState(){let{fragment:e,root:r,queryParams:i}=this.stateManager.getCurrentUrlTree();this.fragment.set(e),this.queryParams.set(i),this.path.set(this.serializer.serialize(new E$1(r)))}static ɵfac=function(r){return new(r||t)};static ɵprov=F$3({token:t,factory:t.ɵfac})}return t})();var Dt$2=(()=>{class t{router;route;tabIndexAttribute;renderer;el;locationStrategy;hrefAttributeValue=h$1(new cv(`href`),{optional:!0});reactiveHref=yC(()=>this.isAnchorElement?this.computeHref(this._urlTree()):this.hrefAttributeValue);get href(){return io$1(this.reactiveHref)}set href(e){this.reactiveHref.set(e)}set target(e){this._target.set(e)}get target(){return io$1(this._target)}_target=Lt$3(void 0);set queryParams(e){this._queryParams.set(e)}get queryParams(){return io$1(this._queryParams)}_queryParams=Lt$3(void 0,{equal:()=>!1});set fragment(e){this._fragment.set(e)}get fragment(){return io$1(this._fragment)}_fragment=Lt$3(void 0);set queryParamsHandling(e){this._queryParamsHandling.set(e)}get queryParamsHandling(){return io$1(this._queryParamsHandling)}_queryParamsHandling=Lt$3(void 0);set state(e){this._state.set(e)}get state(){return io$1(this._state)}_state=Lt$3(void 0,{equal:()=>!1});set info(e){this._info.set(e)}get info(){return io$1(this._info)}_info=Lt$3(void 0,{equal:()=>!1});set relativeTo(e){this._relativeTo.set(e)}get relativeTo(){return io$1(this._relativeTo)}_relativeTo=Lt$3(void 0);set preserveFragment(e){this._preserveFragment.set(e)}get preserveFragment(){return io$1(this._preserveFragment)}_preserveFragment=Lt$3(!1);set skipLocationChange(e){this._skipLocationChange.set(e)}get skipLocationChange(){return io$1(this._skipLocationChange)}_skipLocationChange=Lt$3(!1);set replaceUrl(e){this._replaceUrl.set(e)}get replaceUrl(){return io$1(this._replaceUrl)}_replaceUrl=Lt$3(!1);browserUrl=yv(void 0);isAnchorElement;onChanges=new $$2;applicationErrorHandler=h$1(Ft$3);options=h$1(Ee$1,{optional:!0});reactiveRouterState=h$1(To);constructor(e,r,i,o,s,c){this.router=e,this.route=r,this.tabIndexAttribute=i,this.renderer=o,this.el=s,this.locationStrategy=c;let a=s.nativeElement.tagName?.toLowerCase();this.isAnchorElement=a===`a`||a===`area`||!!(typeof customElements==`object`&&customElements.get(a)?.observedAttributes?.includes?.(`href`))}setTabIndexIfNotOnNativeEl(e){this.tabIndexAttribute!=null||this.isAnchorElement||this.applyAttributeValue(`tabindex`,e)}ngOnChanges(e){this.onChanges.next(this)}routerLinkInput=Lt$3(null);set routerLink(e){e==null?(this.routerLinkInput.set(null),this.setTabIndexIfNotOnNativeEl(null)):(Z$3(e)?this.routerLinkInput.set(e):this.routerLinkInput.set(Array.isArray(e)?e:[e]),this.setTabIndexIfNotOnNativeEl(`0`))}onClick(e,r,i,o,s){let c=this._urlTree();if(c===null||this.isAnchorElement&&(e!==0||r||i||o||s||typeof this.target==`string`&&this.target!=`_self`))return!0;let a=this.browserUrl(),u=M$2({skipLocationChange:this.skipLocationChange,replaceUrl:this.replaceUrl,state:this.state,info:this.info},a!==void 0&&{browserUrl:a});return this.router.navigateByUrl(c,u)?.catch(l=>{this.applicationErrorHandler(l)}),!this.isAnchorElement}ngOnDestroy(){}applyAttributeValue(e,r){let i=this.renderer,o=this.el.nativeElement;r!==null?i.setAttribute(o,e,r):i.removeAttribute(o,e)}_urlTree=mC(()=>{this.reactiveRouterState.path(),this._preserveFragment()&&this.reactiveRouterState.fragment();let e=i=>i===`preserve`||i===`merge`;(e(this._queryParamsHandling())||e(this.options?.defaultQueryParamsHandling))&&this.reactiveRouterState.queryParams();let r=this.routerLinkInput();return r===null||!this.router.createUrlTree?null:Z$3(r)?r:this.router.createUrlTree(r,{relativeTo:this._relativeTo()!==void 0?this._relativeTo():this.route,queryParams:this._queryParams(),fragment:this._fragment(),queryParamsHandling:this._queryParamsHandling(),preserveFragment:this._preserveFragment()})},{equal:(e,r)=>this.computeHref(e)===this.computeHref(r)});get urlTree(){return io$1(this._urlTree)}computeHref(e){return e!==null&&this.locationStrategy?this.locationStrategy?.prepareExternalUrl(this.router.serializeUrl(e))??``:null}static ɵfac=function(r){return new(r||t)(Ue$3(ue$2),Ue$3(G$1),Hl(`tabindex`),Ue$3(bn$1),Ue$3(fe$5),Ue$3(so$1))};static ɵdir=Oe$1({type:t,selectors:[[``,`routerLink`,``]],hostVars:2,hostBindings:function(r,i){r&1&&Ry(`click`,function(s){return i.onClick(s.button,s.ctrlKey,s.shiftKey,s.altKey,s.metaKey)}),r&2&&li$1(`href`,i.reactiveHref(),K_)(`target`,i._target())},inputs:{target:`target`,queryParams:`queryParams`,fragment:`fragment`,queryParamsHandling:`queryParamsHandling`,state:`state`,info:`info`,relativeTo:`relativeTo`,preserveFragment:[2,`preserveFragment`,`preserveFragment`,wt$5],skipLocationChange:[2,`skipLocationChange`,`skipLocationChange`,wt$5],replaceUrl:[2,`replaceUrl`,`replaceUrl`,wt$5],browserUrl:[1,`browserUrl`],routerLink:`routerLink`},features:[ri$1]})}return t})();var No=(()=>{class t{router;element;renderer;cdr;links;classes=[];routerEventsSubscription;linkInputChangesSubscription;_isActive=!1;get isActive(){return this._isActive}routerLinkActiveOptions={exact:!1};ariaCurrentWhenActive;isActiveChange=new je$3;link=h$1(Dt$2,{optional:!0});constructor(e,r,i,o){this.router=e,this.element=r,this.renderer=i,this.cdr=o,this.routerEventsSubscription=e.events.subscribe(s=>{s instanceof j$1&&this.update()})}ngAfterContentInit(){po$1(this.links.changes,po$1(null)).pipe(vo$1()).subscribe(e=>{this.update(),this.subscribeToEachLinkOnChanges()})}subscribeToEachLinkOnChanges(){this.linkInputChangesSubscription?.unsubscribe();let e=[...this.links.toArray(),this.link].filter(r=>!!r).map(r=>r.onChanges);this.linkInputChangesSubscription=lt$3(e).pipe(vo$1()).subscribe(r=>{this._isActive!==this.isLinkActive(this.router)(r)&&this.update()})}set routerLinkActive(e){if(e==null){this.classes=[];return}let r=Array.isArray(e)?e:e.split(` `);this.classes=r.filter(i=>!!i)}ngOnChanges(e){this.update()}ngOnDestroy(){this.routerEventsSubscription.unsubscribe(),this.linkInputChangesSubscription?.unsubscribe()}update(){!this.links||!this.router.navigated||this.routerLinkActiveOptions===null&&!this._isActive||queueMicrotask(()=>{let e=this.hasActiveLinks();this.classes.forEach(r=>{e?this.renderer.addClass(this.element.nativeElement,r):this.renderer.removeClass(this.element.nativeElement,r)}),e&&this.ariaCurrentWhenActive!==void 0?this.renderer.setAttribute(this.element.nativeElement,`aria-current`,this.ariaCurrentWhenActive.toString()):this.renderer.removeAttribute(this.element.nativeElement,`aria-current`),this._isActive!==e&&(this._isActive=e,this.cdr.markForCheck(),this.isActiveChange.emit(e))})}isLinkActive(e){let r=this.routerLinkActiveOptions;if(r===null)return()=>!1;let i;return r===void 0?i=M$2({},ge$2):Do(r)?i=r:r.exact??!1?i=M$2({},ur):i=M$2({},ge$2),o=>{let s=o.urlTree;return s?io$1(lr(s,e,i)):!1}}hasActiveLinks(){let e=this.isLinkActive(this.router);return this.link&&e(this.link)||this.links.some(e)}static ɵfac=function(r){return new(r||t)(Ue$3(ue$2),Ue$3(fe$5),Ue$3(bn$1),Ue$3(bv))};static ɵdir=Oe$1({type:t,selectors:[[``,`routerLinkActive`,``]],contentQueries:function(r,i,o){if(r&1&&Fy(o,Dt$2,5),r&2){let s;_T(s=IT())&&(i.links=s)}},inputs:{routerLinkActiveOptions:`routerLinkActiveOptions`,ariaCurrentWhenActive:`ariaCurrentWhenActive`,routerLinkActive:`routerLinkActive`},outputs:{isActiveChange:`isActiveChange`},exportAs:[`routerLinkActive`],features:[ri$1]})}return t})();function Do(t){let n=t;return!!(n.paths||n.matrixParams||n.queryParams||n.fragment)}var Kn=new v(``);var _o=(()=>{class t{options;routerEventsSubscription;scrollEventsSubscription;lastId=0;lastSource=fe$4;restoredId=0;store={};isHydrating=h$1(m_,{optional:!0})??!1;urlSerializer=h$1(ce$4);zone=h$1(j$3);viewportScroller=h$1(z$);transitions=h$1(mr);constructor(e){this.options=e,this.options.scrollPositionRestoration||=`disabled`,this.options.anchorScrolling||=`disabled`,this.isHydrating&&h$1(hr$1).whenStable().then(()=>{this.isHydrating=!1})}init(){this.options.scrollPositionRestoration!==`disabled`&&this.viewportScroller.setHistoryScrollRestoration(`manual`),this.routerEventsSubscription=this.createScrollEvents(),this.scrollEventsSubscription=this.consumeScrollEvents()}createScrollEvents(){return this.transitions.events.subscribe(e=>{e instanceof J$2?(this.store[this.lastId]=this.viewportScroller.getScrollPosition(),this.lastSource=e.navigationTrigger,this.restoredId=e.restoredState?e.restoredState.navigationId:0):e instanceof j$1?(this.lastId=e.id,this.scheduleScrollEvent(e,this.urlSerializer.parse(e.urlAfterRedirects).fragment)):e instanceof H&&e.code===ve$2.IgnoredSameUrlNavigation&&(this.lastSource=void 0,this.restoredId=0,this.scheduleScrollEvent(e,this.urlSerializer.parse(e.url).fragment))})}consumeScrollEvents(){return this.transitions.events.subscribe(e=>{if(!(e instanceof me$3)||e.scrollBehavior===`manual`)return;let r={behavior:`instant`};e.position?this.options.scrollPositionRestoration===`top`?this.viewportScroller.scrollToPosition([0,0],r):this.options.scrollPositionRestoration===`enabled`&&this.viewportScroller.scrollToPosition(e.position,r):e.anchor&&this.options.anchorScrolling===`enabled`?this.viewportScroller.scrollToAnchor(e.anchor):this.options.scrollPositionRestoration!==`disabled`&&this.viewportScroller.scrollToPosition([0,0])})}scheduleScrollEvent(e,r){if(this.isHydrating)return;let i=io$1(this.transitions.currentNavigation)?.extras.scroll;this.zone.runOutsideAngular(async()=>{await new Promise(o=>{setTimeout(o),typeof requestAnimationFrame<`u`&&requestAnimationFrame(o)}),this.zone.run(()=>{this.transitions.events.next(new me$3(e,this.lastSource===`popstate`?this.store[this.restoredId]:null,r,i))})})}ngOnDestroy(){this.routerEventsSubscription?.unsubscribe(),this.scrollEventsSubscription?.unsubscribe()}static ɵfac=function(r){Rw()};static ɵprov=R$2({token:t,factory:t.ɵfac})}return t})();function Uo(t,...n){return an$3([{provide:Be$1,multi:!0,useValue:t},{provide:G$1,useFactory:Oo},{provide:kd,multi:!0,useFactory:Lo},n.map(e=>e.ɵproviders)])}function Oo(){return h$1(ue$2).routerState.root}function Yn(t,n){return{ɵkind:t,ɵproviders:n}}function Po(t={}){return Yn(4,[{provide:Kn,useFactory:()=>new _o(t)}])}function Lo(){let t=h$1(K$4);return n=>{let e=t.get(hr$1);if(n!==e.components[0])return;let r=t.get(ue$2),i=t.get(jo);t.get(xo)===1&&r.initialNavigation(),t.get(ko,null,{optional:!0})?.setUpPreloading(),t.get(Kn,null,{optional:!0})?.init(),r.resetRootComponentType(e.componentTypes[0]),i.closed||(i.next(),i.complete(),i.unsubscribe())}}var jo=new v(``,{factory:()=>new $$2});var xo=new v(``,{factory:()=>1});var ko=new v(``);function $o(){return Yn(6,[{provide:so$1,useClass:YC}])}var t=6;function o$1({value:r}){return r&&r.length<t?{short:!0}:null}function n(r){return r.value===r.parent?.get(`password`)?.value?null:{different:!0}}var m$1=new v(`MAT_DATE_LOCALE`,{providedIn:`root`,factory:()=>h$1(oo$1)});var a$2=`Method not implemented`;var l=class{locale;_localeChanges=new $$2;localeChanges=this._localeChanges;setTime(t,e,r,i){throw new Error(a$2)}getHours(t){throw new Error(a$2)}getMinutes(t){throw new Error(a$2)}getSeconds(t){throw new Error(a$2)}parseTime(t,e){throw new Error(a$2)}addSeconds(t,e){throw new Error(a$2)}getValidDateOrNull(t){return this.isDateInstance(t)&&this.isValid(t)?t:null}deserialize(t){return t==null||this.isDateInstance(t)&&this.isValid(t)?t:this.invalid()}setLocale(t){this.locale=t,this._localeChanges.next()}compareDate(t,e){return this.getYear(t)-this.getYear(e)||this.getMonth(t)-this.getMonth(e)||this.getDate(t)-this.getDate(e)}compareTime(t,e){return this.getHours(t)-this.getHours(e)||this.getMinutes(t)-this.getMinutes(e)||this.getSeconds(t)-this.getSeconds(e)}sameDate(t,e){if(t&&e){let r=this.isValid(t),i=this.isValid(e);return r&&i?!this.compareDate(t,e):r==i}return t==e}sameTime(t,e){if(t&&e){let r=this.isValid(t),i=this.isValid(e);return r&&i?!this.compareTime(t,e):r==i}return t==e}clampDate(t,e,r){return e&&this.compareDate(t,e)<0?e:r&&this.compareDate(t,r)>0?r:t}};var d$1=new v(`mat-date-formats`);var ae=(()=>{class t{_animationsDisabled=lo$1();state=`unchecked`;disabled=!1;appearance=`full`;static ɵfac=function(o){return new(o||t)};static ɵcmp=it$4({type:t,selectors:[[`mat-pseudo-checkbox`]],hostAttrs:[1,`mat-pseudo-checkbox`],hostVars:12,hostBindings:function(o,n){o&2&&In$2(`mat-pseudo-checkbox-indeterminate`,n.state===`indeterminate`)(`mat-pseudo-checkbox-checked`,n.state===`checked`)(`mat-pseudo-checkbox-disabled`,n.disabled)(`mat-pseudo-checkbox-minimal`,n.appearance===`minimal`)(`mat-pseudo-checkbox-full`,n.appearance===`full`)(`_mat-animation-noopable`,n._animationsDisabled)},inputs:{state:`state`,disabled:`disabled`,appearance:`appearance`},decls:0,vars:0,template:function(o,n){},styles:[`.mat-pseudo-checkbox {
  border-radius: 2px;
  cursor: pointer;
  display: inline-block;
  vertical-align: middle;
  box-sizing: border-box;
  position: relative;
  flex-shrink: 0;
  transition: border-color 90ms cubic-bezier(0, 0, 0.2, 0.1), background-color 90ms cubic-bezier(0, 0, 0.2, 0.1);
}
.mat-pseudo-checkbox::after {
  position: absolute;
  opacity: 0;
  content: "";
  border-bottom: 2px solid currentColor;
  transition: opacity 90ms cubic-bezier(0, 0, 0.2, 0.1);
}
.mat-pseudo-checkbox._mat-animation-noopable {
  transition: none !important;
  animation: none !important;
}
.mat-pseudo-checkbox._mat-animation-noopable::after {
  transition: none;
}

.mat-pseudo-checkbox-disabled {
  cursor: default;
}

.mat-pseudo-checkbox-indeterminate::after {
  left: 1px;
  opacity: 1;
  border-radius: 2px;
}

.mat-pseudo-checkbox-checked::after {
  left: 1px;
  border-left: 2px solid currentColor;
  transform: rotate(-45deg);
  opacity: 1;
  box-sizing: content-box;
}

.mat-pseudo-checkbox-minimal.mat-pseudo-checkbox-checked::after, .mat-pseudo-checkbox-minimal.mat-pseudo-checkbox-indeterminate::after {
  color: var(--%NS%mat-pseudo-checkbox-minimal-selected-checkmark-color, var(--%NS%mat-sys-primary));
}
.mat-pseudo-checkbox-minimal.mat-pseudo-checkbox-checked.mat-pseudo-checkbox-disabled::after, .mat-pseudo-checkbox-minimal.mat-pseudo-checkbox-indeterminate.mat-pseudo-checkbox-disabled::after {
  color: var(--%NS%mat-pseudo-checkbox-minimal-disabled-selected-checkmark-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));
}

.mat-pseudo-checkbox-full {
  border-color: var(--%NS%mat-pseudo-checkbox-full-unselected-icon-color, var(--%NS%mat-sys-on-surface-variant));
  border-width: 2px;
  border-style: solid;
}
.mat-pseudo-checkbox-full.mat-pseudo-checkbox-disabled {
  border-color: var(--%NS%mat-pseudo-checkbox-full-disabled-unselected-icon-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));
}
.mat-pseudo-checkbox-full.mat-pseudo-checkbox-checked, .mat-pseudo-checkbox-full.mat-pseudo-checkbox-indeterminate {
  background-color: var(--%NS%mat-pseudo-checkbox-full-selected-icon-color, var(--%NS%mat-sys-primary));
  border-color: transparent;
}
.mat-pseudo-checkbox-full.mat-pseudo-checkbox-checked::after, .mat-pseudo-checkbox-full.mat-pseudo-checkbox-indeterminate::after {
  color: var(--%NS%mat-pseudo-checkbox-full-selected-checkmark-color, var(--%NS%mat-sys-on-primary));
}
.mat-pseudo-checkbox-full.mat-pseudo-checkbox-checked.mat-pseudo-checkbox-disabled, .mat-pseudo-checkbox-full.mat-pseudo-checkbox-indeterminate.mat-pseudo-checkbox-disabled {
  background-color: var(--%NS%mat-pseudo-checkbox-full-disabled-selected-icon-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));
}
.mat-pseudo-checkbox-full.mat-pseudo-checkbox-checked.mat-pseudo-checkbox-disabled::after, .mat-pseudo-checkbox-full.mat-pseudo-checkbox-indeterminate.mat-pseudo-checkbox-disabled::after {
  color: var(--%NS%mat-pseudo-checkbox-full-disabled-selected-checkmark-color, var(--%NS%mat-sys-surface));
}

.mat-pseudo-checkbox {
  width: 18px;
  height: 18px;
}

.mat-pseudo-checkbox-minimal.mat-pseudo-checkbox-checked::after {
  width: 14px;
  height: 6px;
  transform-origin: center;
  top: -4.2426406871px;
  left: 0;
  bottom: 0;
  right: 0;
  margin: auto;
}
.mat-pseudo-checkbox-minimal.mat-pseudo-checkbox-indeterminate::after {
  top: 8px;
  width: 16px;
}

.mat-pseudo-checkbox-full.mat-pseudo-checkbox-checked::after {
  width: 10px;
  height: 4px;
  transform-origin: center;
  top: -2.8284271247px;
  left: 0;
  bottom: 0;
  right: 0;
  margin: auto;
}
.mat-pseudo-checkbox-full.mat-pseudo-checkbox-indeterminate::after {
  top: 6px;
  width: 12px;
}
`],encapsulation:2})}return t})();var pe$2=[`*`,[[`mat-option`],[`ng-container`]]];var ue$1=[`*`,`mat-option, ng-container`];var he$1=[`text`];var be$1=[[[`mat-icon`]],`*`];var fe$3=[`mat-icon`,`*`];function ge$1(t,i){if(t&1&&Cy(0,`mat-pseudo-checkbox`,1),t&2){let e=bT();Ty(`disabled`,e.disabled)(`state`,e.selected?`checked`:`unchecked`)}}function xe$1(t,i){if(t&1&&Cy(0,`mat-pseudo-checkbox`,3),t&2)Ty(`disabled`,bT().disabled)}function ve$1(t,i){if(t&1&&(Ea(0,`span`,4),WT(1),Ld()),t&2){let e=bT();si$1(),Hd(`(`,e.group.label,`)`)}}var re=new v(`MAT_OPTION_PARENT_COMPONENT`);var se$1=new v(`MatOptgroup`);var Pe=(()=>{class t{label;disabled=!1;_labelId=h$1(Rf).getId(`mat-optgroup-label-`);_inert;constructor(){let e=h$1(re,{optional:!0});this._inert=e?.inertGroups??!1}static ɵfac=function(o){return new(o||t)};static ɵcmp=it$4({type:t,selectors:[[`mat-optgroup`]],hostAttrs:[1,`mat-mdc-optgroup`],hostVars:3,hostBindings:function(o,n){o&2&&li$1(`role`,n._inert?null:`group`)(`aria-disabled`,n._inert?null:n.disabled.toString())(`aria-labelledby`,n._inert?null:n._labelId)},inputs:{label:`label`,disabled:[2,`disabled`,`disabled`,wt$5]},exportAs:[`matOptgroup`],features:[nv([{provide:se$1,useExisting:t}])],ngContentSelectors:ue$1,decls:5,vars:4,consts:[[`role`,`presentation`,1,`mat-mdc-optgroup-label`,3,`id`],[1,`mdc-list-item__primary-text`]],template:function(o,n){o&1&&(hi$1(pe$2),Dn$1(0,`span`,0)(1,`span`,1),WT(2),Ht$4(3),En$1()(),Ht$4(4,1)),o&2&&(In$2(`mdc-list-item--disabled`,n.disabled),xy(`id`,n._labelId),si$1(2),Hd(``,n.label,` `))},styles:[`.mat-mdc-optgroup {
  color: var(--%NS%mat-optgroup-label-text-color, var(--%NS%mat-sys-on-surface-variant));
  font-family: var(--%NS%mat-optgroup-label-text-font, var(--%NS%mat-sys-title-small-font));
  line-height: var(--%NS%mat-optgroup-label-text-line-height, var(--%NS%mat-sys-title-small-line-height));
  font-size: var(--%NS%mat-optgroup-label-text-size, var(--%NS%mat-sys-title-small-size));
  letter-spacing: var(--%NS%mat-optgroup-label-text-tracking, var(--%NS%mat-sys-title-small-tracking));
  font-weight: var(--%NS%mat-optgroup-label-text-weight, var(--%NS%mat-sys-title-small-weight));
}

.mat-mdc-optgroup-label {
  display: flex;
  position: relative;
  align-items: center;
  justify-content: flex-start;
  overflow: hidden;
  min-height: 48px;
  padding: 0 16px;
  outline: none;
}
.mat-mdc-optgroup-label.mdc-list-item--disabled {
  opacity: 0.38;
}
.mat-mdc-optgroup-label .mdc-list-item__primary-text {
  font-size: inherit;
  font-weight: inherit;
  letter-spacing: inherit;
  line-height: inherit;
  font-family: inherit;
  text-decoration: inherit;
  text-transform: inherit;
  white-space: normal;
  color: inherit;
}
`],encapsulation:2})}return t})();var V$1=class{source;isUserInput;constructor(i,e=!1){this.source=i,this.isUserInput=e}};var ce$3=(()=>{class t{_element=h$1(fe$5);_changeDetectorRef=h$1(bv);_parent=h$1(re,{optional:!0});group=h$1(se$1,{optional:!0});_signalDisableRipple=!1;_selected=!1;_active=!1;_mostRecentViewValue=``;get multiple(){return this._parent&&this._parent.multiple}get selected(){return this._selected}value;id=h$1(Rf).getId(`mat-option-`);get disabled(){return this.group&&this.group.disabled||this._disabled()}set disabled(e){this._disabled.set(e)}_disabled=Lt$3(!1);get disableRipple(){return this._signalDisableRipple?this._parent.disableRipple():!!this._parent?.disableRipple}get hideSingleSelectionIndicator(){return!!(this._parent&&this._parent.hideSingleSelectionIndicator)}onSelectionChange=new je$3;_text;_stateChanges=new $$2;constructor(){let e=h$1(Wt$3);e.load(Gb),e.load(ic),this._signalDisableRipple=!!this._parent&&hn$1(this._parent.disableRipple)}get active(){return this._active}get viewValue(){return(this._text?.nativeElement.textContent||``).trim()}select(e=!0){this._selected||(this._selected=!0,this._changeDetectorRef.markForCheck(),e&&this._emitSelectionChangeEvent())}deselect(e=!0){this._selected&&(this._selected=!1,this._changeDetectorRef.markForCheck(),e&&this._emitSelectionChangeEvent())}focus(e,o){let n=this._getHostElement();typeof n.focus==`function`&&n.focus(o)}setActiveStyles(){this._active||(this._active=!0,this._changeDetectorRef.markForCheck())}setInactiveStyles(){this._active&&(this._active=!1,this._changeDetectorRef.markForCheck())}getLabel(){return this.viewValue}_handleKeydown(e){(e.keyCode===13||e.keyCode===32)&&!Rb(e)&&(this._selectViaInteraction(),e.preventDefault())}_selectViaInteraction(){this.disabled||(this._selected=this.multiple?!this._selected:!0,this._changeDetectorRef.markForCheck(),this._emitSelectionChangeEvent(!0))}_getTabIndex(){return this.disabled?`-1`:`0`}_getHostElement(){return this._element.nativeElement}ngAfterViewChecked(){if(this._selected){let e=this.viewValue;e!==this._mostRecentViewValue&&(this._mostRecentViewValue&&this._stateChanges.next(),this._mostRecentViewValue=e)}}ngOnDestroy(){this._stateChanges.complete()}_emitSelectionChangeEvent(e=!1){this.onSelectionChange.emit(new V$1(this,e))}static ɵfac=function(o){return new(o||t)};static ɵcmp=it$4({type:t,selectors:[[`mat-option`]],viewQuery:function(o,n){if(o&1&&Ly(he$1,7),o&2){let a;_T(a=IT())&&(n._text=a.first)}},hostAttrs:[`role`,`option`,1,`mat-mdc-option`,`mdc-list-item`],hostVars:11,hostBindings:function(o,n){o&1&&Ry(`click`,function(){return n._selectViaInteraction()})(`keydown`,function(s){return n._handleKeydown(s)}),o&2&&(xy(`id`,n.id),li$1(`aria-selected`,n.selected)(`aria-disabled`,n.disabled.toString()),In$2(`mdc-list-item--selected`,n.selected)(`mat-mdc-option-multiple`,n.multiple)(`mat-mdc-option-active`,n.active)(`mdc-list-item--disabled`,n.disabled))},inputs:{value:`value`,id:`id`,disabled:[2,`disabled`,`disabled`,wt$5]},outputs:{onSelectionChange:`onSelectionChange`},exportAs:[`matOption`],ngContentSelectors:fe$3,decls:8,vars:5,consts:[[`text`,``],[`aria-hidden`,`true`,1,`mat-mdc-option-pseudo-checkbox`,3,`disabled`,`state`],[1,`mdc-list-item__primary-text`],[`state`,`checked`,`aria-hidden`,`true`,`appearance`,`minimal`,1,`mat-mdc-option-pseudo-checkbox`,3,`disabled`],[1,`cdk-visually-hidden`],[`aria-hidden`,`true`,`mat-ripple`,``,1,`mat-mdc-option-ripple`,`mat-focus-indicator`,3,`matRippleTrigger`,`matRippleDisabled`]],template:function(o,n){o&1&&(hi$1(be$1),di$1(0,ge$1,1,2,`mat-pseudo-checkbox`,1),Ht$4(1),Ea(2,`span`,2,0),Ht$4(4,1),Ld(),di$1(5,xe$1,1,1,`mat-pseudo-checkbox`,3),di$1(6,ve$1,2,1,`span`,4),Cy(7,`div`,5)),o&2&&(fi$1(n.multiple?0:-1),si$1(5),fi$1(!n.multiple&&n.selected&&!n.hideSingleSelectionIndicator?5:-1),si$1(),fi$1(n.group&&n.group._inert?6:-1),si$1(),Ty(`matRippleTrigger`,n._getHostElement())(`matRippleDisabled`,n.disabled||n.disableRipple))},dependencies:[ae,SG],styles:[`.mat-mdc-option {
  -webkit-user-select: none;
  user-select: none;
  -moz-osx-font-smoothing: grayscale;
  -webkit-font-smoothing: antialiased;
  display: flex;
  position: relative;
  align-items: center;
  justify-content: flex-start;
  overflow: hidden;
  min-height: 48px;
  padding: 0 16px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  color: var(--%NS%mat-option-label-text-color, var(--%NS%mat-sys-on-surface));
  font-family: var(--%NS%mat-option-label-text-font, var(--%NS%mat-sys-label-large-font));
  line-height: var(--%NS%mat-option-label-text-line-height, var(--%NS%mat-sys-label-large-line-height));
  font-size: var(--%NS%mat-option-label-text-size, var(--%NS%mat-sys-body-large-size));
  letter-spacing: var(--%NS%mat-option-label-text-tracking, var(--%NS%mat-sys-label-large-tracking));
  font-weight: var(--%NS%mat-option-label-text-weight, var(--%NS%mat-sys-body-large-weight));
}
.mat-mdc-option:hover:not(.mdc-list-item--disabled) {
  background-color: var(--%NS%mat-option-hover-state-layer-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) calc(var(--%NS%mat-sys-hover-state-layer-opacity) * 100%), transparent));
}
.mat-mdc-option:focus.mdc-list-item, .mat-mdc-option.mat-mdc-option-active.mdc-list-item {
  background-color: var(--%NS%mat-option-focus-state-layer-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) calc(var(--%NS%mat-sys-focus-state-layer-opacity) * 100%), transparent));
  outline: 0;
}
.mat-mdc-option.mdc-list-item--%NS%selected:not(.mdc-list-item--disabled):not(.mat-mdc-option-active, .mat-mdc-option-multiple, :focus, :hover) {
  background-color: var(--%NS%mat-option-selected-state-layer-color, var(--%NS%mat-sys-secondary-container));
}
.mat-mdc-option.mdc-list-item--%NS%selected:not(.mdc-list-item--disabled):not(.mat-mdc-option-active, .mat-mdc-option-multiple, :focus, :hover) .mdc-list-item__primary-text {
  color: var(--%NS%mat-option-selected-state-label-text-color, var(--%NS%mat-sys-on-secondary-container));
}
.mat-mdc-option .mat-pseudo-checkbox {
  --%NS%mat-pseudo-checkbox-minimal-selected-checkmark-color: var(--%NS%mat-option-selected-state-label-text-color, var(--%NS%mat-sys-on-secondary-container));
}
.mat-mdc-option.mdc-list-item {
  align-items: center;
  background: transparent;
}
.mat-mdc-option.mdc-list-item--disabled {
  cursor: default;
  pointer-events: none;
}
.mat-mdc-option.mdc-list-item--disabled .mat-mdc-option-pseudo-checkbox, .mat-mdc-option.mdc-list-item--disabled .mdc-list-item__primary-text, .mat-mdc-option.mdc-list-item--disabled > mat-icon {
  opacity: 0.38;
}
.mat-mdc-optgroup .mat-mdc-option:not(.mat-mdc-option-multiple) {
  padding-left: 32px;
}
[dir=rtl] .mat-mdc-optgroup .mat-mdc-option:not(.mat-mdc-option-multiple) {
  padding-left: 16px;
  padding-right: 32px;
}
.mat-mdc-option .mat-icon,
.mat-mdc-option .mat-pseudo-checkbox-full {
  margin-right: 16px;
  flex-shrink: 0;
}
[dir=rtl] .mat-mdc-option .mat-icon,
[dir=rtl] .mat-mdc-option .mat-pseudo-checkbox-full {
  margin-right: 0;
  margin-left: 16px;
}
.mat-mdc-option .mat-pseudo-checkbox-minimal {
  margin-left: 16px;
  flex-shrink: 0;
}
[dir=rtl] .mat-mdc-option .mat-pseudo-checkbox-minimal {
  margin-right: 16px;
  margin-left: 0;
}
.mat-mdc-option .mat-mdc-option-ripple {
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  position: absolute;
  pointer-events: none;
}
.mat-mdc-option .mdc-list-item__primary-text {
  white-space: normal;
  font-size: inherit;
  font-weight: inherit;
  letter-spacing: inherit;
  line-height: inherit;
  font-family: inherit;
  text-decoration: inherit;
  text-transform: inherit;
  margin-right: auto;
}
[dir=rtl] .mat-mdc-option .mdc-list-item__primary-text {
  margin-right: 0;
  margin-left: auto;
}
@media (forced-colors: active) {
  .mat-mdc-option.mdc-list-item--%NS%selected:not(:has(.mat-mdc-option-pseudo-checkbox))::after {
    content: "";
    position: absolute;
    top: 50%;
    right: 16px;
    transform: translateY(-50%);
    width: 10px;
    height: 0;
    border-bottom: solid 10px;
    border-radius: 10px;
  }
  [dir=rtl] .mat-mdc-option.mdc-list-item--%NS%selected:not(:has(.mat-mdc-option-pseudo-checkbox))::after {
    right: auto;
    left: 16px;
  }
}

.mat-mdc-option-multiple {
  --%NS%mat-list-list-item-selected-container-color: var(--%NS%mat-list-list-item-container-color, transparent);
}

.mat-mdc-option-active .mat-focus-indicator::before {
  content: "";
}
`],encapsulation:2})}return t})();function Ae$1(t,i,e){if(e.length){let o=i.toArray(),n=e.toArray(),a=0;for(let s=0;s<t+1;s++)o[s].group&&o[s].group===n[a]&&a++;return a}return 0}function Fe(t,i,e,o){return t<e?t:t+i>e+o?Math.max(0,t-o+i):e}function ot$3(t){t||(t=h$1(Ee$2));let i=new N$2(e=>{if(t.destroyed){e.next();return}return t.onDestroy(e.next.bind(e))});return e=>e.pipe(Do$1(i))}function it$2(t,i){let o=!i?.manualCleanup?i?.injector?.get(Ee$2)??h$1(Ee$2):null,n=ke(i?.equal),a;i?.requireSync?a=Lt$3({kind:0},{equal:n}):a=Lt$3({kind:1,value:i?.initialValue},{equal:n});let s,P=t.subscribe({next:c=>a.set({kind:1,value:c}),error:c=>{a.set({kind:2,error:c}),s?.()},complete:()=>{s?.()}});if(i?.requireSync&&a().kind===0)throw new y$1(601,!1);return s=o?.onDestroy(P.unsubscribe.bind(P)),mC(()=>{let c=a();switch(c.kind){case 1:return c.value;case 2:throw c.error;case 0:throw new y$1(601,!1)}},{equal:i?.equal})}function ke(t=Object.is){return(i,e)=>i.kind===1&&e.kind===1&&t(i.value,e.value)}var le$2=(()=>{class t{static ɵfac=function(o){return new(o||t)};static ɵmod=Re$1({type:t});static ɵinj=_e$2({imports:[hc]})}return t})();var ht$2=(()=>{class t{static ɵfac=function(o){return new(o||t)};static ɵmod=Re$1({type:t});static ɵinj=_e$2({imports:[Zb,le$2,ce$3,hc]})}return t})();function a$1(t){return`${t.getFullYear()}-${`${t.getMonth()+1}`.padStart(2,`0`)}-${`${t.getDate()}`.padStart(2,`0`)}`}function D(t){return new Date(`${t}T00:00:00`)}function g(){return a$1(new Date)}function s(t){let n=new Date(t),e=(n.getDay()+6)%7;return n.setDate(n.getDate()-e),n}function i(t){return new Date(t.getFullYear(),t.getMonth(),1)}function c$1(t){return new Date(t.getFullYear(),t.getMonth()+1,0).getDate()}function f(t){let n=o(s(t),3),e=o(s(new Date(n.getFullYear(),0,4)),3);return Math.round((n.getTime()-e.getTime())/u)+1}var u=10080*60*1e3;function o(t,n){let e=new Date(t);return e.setDate(e.getDate()+n),e}function d(t,n){let e=new Date(t.getFullYear(),t.getMonth()+n,1),r=new Date(e.getFullYear(),e.getMonth()+1,0).getDate();return e.setDate(Math.min(t.getDate(),r)),e}function h(t,n){let e=[];for(let r=D(t);a$1(r)<=n;r=o(r,1))e.push(a$1(r));return e}function z$2(n,d){n&1&&_n$1(0,`div`,2)}var A$1=new v(`MAT_PROGRESS_BAR_DEFAULT_OPTIONS`);var L$1=(()=>{class n{_elementRef=h$1(fe$5);_ngZone=h$1(j$3);_changeDetectorRef=h$1(bv);_renderer=h$1(bn$1);_cleanupTransitionEnd;constructor(){let r=ZM(),e=h$1(A$1,{optional:!0});this._isNoopAnimation=r===`di-disabled`,r===`reduced-motion`&&this._elementRef.nativeElement.classList.add(`mat-progress-bar-reduced-motion`),e&&(e.color&&(this.color=this._defaultColor=e.color),this.mode=e.mode||this.mode)}_isNoopAnimation;get color(){return this._color||this._defaultColor}set color(r){this._color=r}_color;_defaultColor=`primary`;get value(){return this._value}set value(r){this._value=M$1(r||0),this._changeDetectorRef.markForCheck()}_value=0;get bufferValue(){return this._bufferValue||0}set bufferValue(r){this._bufferValue=M$1(r||0),this._changeDetectorRef.markForCheck()}_bufferValue=0;animationEnd=new je$3;get mode(){return this._mode}set mode(r){this._mode=r,this._changeDetectorRef.markForCheck()}_mode=`determinate`;ngAfterViewInit(){this._ngZone.runOutsideAngular(()=>{this._cleanupTransitionEnd=this._renderer.listen(this._elementRef.nativeElement,`transitionend`,this._transitionendHandler)})}ngOnDestroy(){this._cleanupTransitionEnd?.()}_getPrimaryBarTransform(){return`scaleX(${this._isIndeterminate()?1:this.value/100})`}_getBufferBarFlexBasis(){return`${this.mode===`buffer`?this.bufferValue:100}%`}_isIndeterminate(){return this.mode===`indeterminate`||this.mode===`query`}_transitionendHandler=r=>{this.animationEnd.observers.length===0||!r.target||!r.target.classList.contains(`mdc-linear-progress__primary-bar`)||(this.mode===`determinate`||this.mode===`buffer`)&&this._ngZone.run(()=>this.animationEnd.next({value:this.value}))};static ɵfac=function(e){return new(e||n)};static ɵcmp=it$4({type:n,selectors:[[`mat-progress-bar`]],hostAttrs:[`role`,`progressbar`,`aria-valuemin`,`0`,`aria-valuemax`,`100`,`tabindex`,`-1`,1,`mat-mdc-progress-bar`,`mdc-linear-progress`],hostVars:10,hostBindings:function(e,a){e&2&&(li$1(`aria-valuenow`,a._isIndeterminate()?null:a.value)(`mode`,a.mode),Vd(`mat-`+a.color),In$2(`_mat-animation-noopable`,a._isNoopAnimation)(`mdc-linear-progress--animation-ready`,!a._isNoopAnimation)(`mdc-linear-progress--indeterminate`,a._isIndeterminate()))},inputs:{color:`color`,value:[2,`value`,`value`,Yd],bufferValue:[2,`bufferValue`,`bufferValue`,Yd],mode:`mode`},outputs:{animationEnd:`animationEnd`},exportAs:[`matProgressBar`],decls:7,vars:5,consts:[[`aria-hidden`,`true`,1,`mdc-linear-progress__buffer`],[1,`mdc-linear-progress__buffer-bar`],[1,`mdc-linear-progress__buffer-dots`],[`aria-hidden`,`true`,1,`mdc-linear-progress__bar`,`mdc-linear-progress__primary-bar`],[1,`mdc-linear-progress__bar-inner`],[`aria-hidden`,`true`,1,`mdc-linear-progress__bar`,`mdc-linear-progress__secondary-bar`]],template:function(e,a){e&1&&(Dn$1(0,`div`,0),_n$1(1,`div`,1),di$1(2,z$2,1,0,`div`,2),En$1(),Dn$1(3,`div`,3),_n$1(4,`span`,4),En$1(),Dn$1(5,`div`,5),_n$1(6,`span`,4),En$1()),e&2&&(si$1(),Hy(`flex-basis`,a._getBufferBarFlexBasis()),si$1(),fi$1(a.mode===`buffer`?2:-1),si$1(),Hy(`transform`,a._getPrimaryBarTransform()))},styles:[`.mat-mdc-progress-bar {
  --%NS%mat-progress-bar-animation-multiplier: 1;
  display: block;
  text-align: start;
}
.mat-mdc-progress-bar[mode=query] {
  transform: scaleX(-1);
}
.mat-mdc-progress-bar._mat-animation-noopable .mdc-linear-progress__buffer-dots,
.mat-mdc-progress-bar._mat-animation-noopable .mdc-linear-progress__primary-bar,
.mat-mdc-progress-bar._mat-animation-noopable .mdc-linear-progress__secondary-bar,
.mat-mdc-progress-bar._mat-animation-noopable .mdc-linear-progress__bar-inner.mdc-linear-progress__bar-inner {
  animation: none;
}
.mat-mdc-progress-bar._mat-animation-noopable .mdc-linear-progress__primary-bar,
.mat-mdc-progress-bar._mat-animation-noopable .mdc-linear-progress__buffer-bar {
  transition: transform 1ms;
}

.mat-progress-bar-reduced-motion {
  --%NS%mat-progress-bar-animation-multiplier: 2;
}

.mdc-linear-progress {
  position: relative;
  width: 100%;
  transform: translateZ(0);
  outline: 1px solid transparent;
  overflow-x: hidden;
  transition: opacity 250ms 0ms cubic-bezier(0.4, 0, 0.6, 1);
  height: max(var(--%NS%mat-progress-bar-track-height, 4px), var(--%NS%mat-progress-bar-active-indicator-height, 4px));
}
@media (forced-colors: active) {
  .mdc-linear-progress {
    outline-color: CanvasText;
  }
}

.mdc-linear-progress__bar {
  position: absolute;
  top: 0;
  bottom: 0;
  margin: auto 0;
  width: 100%;
  animation: none;
  transform-origin: top left;
  transition: transform 250ms 0ms cubic-bezier(0.4, 0, 0.6, 1);
  height: var(--%NS%mat-progress-bar-active-indicator-height, 4px);
}
.mdc-linear-progress--indeterminate .mdc-linear-progress__bar {
  transition: none;
}
[dir=rtl] .mdc-linear-progress__bar {
  right: 0;
  transform-origin: center right;
}

.mdc-linear-progress__bar-inner {
  display: inline-block;
  position: absolute;
  width: 100%;
  animation: none;
  border-top-style: solid;
  border-color: var(--%NS%mat-progress-bar-active-indicator-color, var(--%NS%mat-sys-primary));
  border-top-width: var(--%NS%mat-progress-bar-active-indicator-height, 4px);
}

.mdc-linear-progress__buffer {
  display: flex;
  position: absolute;
  top: 0;
  bottom: 0;
  margin: auto 0;
  width: 100%;
  overflow: hidden;
  height: var(--%NS%mat-progress-bar-track-height, 4px);
  border-radius: var(--%NS%mat-progress-bar-track-shape, var(--%NS%mat-sys-corner-none));
}

.mdc-linear-progress__buffer-dots {
  background-image: radial-gradient(circle, var(--%NS%mat-progress-bar-track-color, var(--%NS%mat-sys-surface-variant)) calc(var(--%NS%mat-progress-bar-track-height, 4px) / 2), transparent 0);
  background-repeat: repeat-x;
  background-size: calc(calc(var(--%NS%mat-progress-bar-track-height, 4px) / 2) * 5);
  background-position: left;
  flex: auto;
  transform: rotate(180deg);
  animation: mdc-linear-progress-buffering calc(250ms * var(--%NS%mat-progress-bar-animation-multiplier)) infinite linear;
}
@media (forced-colors: active) {
  .mdc-linear-progress__buffer-dots {
    background-color: ButtonBorder;
  }
}
[dir=rtl] .mdc-linear-progress__buffer-dots {
  animation: mdc-linear-progress-buffering-reverse calc(250ms * var(--%NS%mat-progress-bar-animation-multiplier)) infinite linear;
  transform: rotate(0);
}

.mdc-linear-progress__buffer-bar {
  flex: 0 1 100%;
  transition: flex-basis 250ms 0ms cubic-bezier(0.4, 0, 0.6, 1);
  background-color: var(--%NS%mat-progress-bar-track-color, var(--%NS%mat-sys-surface-variant));
}

.mdc-linear-progress__primary-bar {
  transform: scaleX(0);
}
.mdc-linear-progress--indeterminate .mdc-linear-progress__primary-bar {
  left: -145.166611%;
}
.mdc-linear-progress--indeterminate.mdc-linear-progress--animation-ready .mdc-linear-progress__primary-bar {
  animation: mdc-linear-progress-primary-indeterminate-translate calc(2s * var(--%NS%mat-progress-bar-animation-multiplier)) infinite linear;
}
.mdc-linear-progress--indeterminate.mdc-linear-progress--animation-ready .mdc-linear-progress__primary-bar > .mdc-linear-progress__bar-inner {
  animation: mdc-linear-progress-primary-indeterminate-scale calc(2s * var(--%NS%mat-progress-bar-animation-multiplier)) infinite linear;
}
[dir=rtl] .mdc-linear-progress.mdc-linear-progress--animation-ready .mdc-linear-progress__primary-bar {
  animation-name: mdc-linear-progress-primary-indeterminate-translate-reverse;
}
[dir=rtl] .mdc-linear-progress.mdc-linear-progress--indeterminate .mdc-linear-progress__primary-bar {
  right: -145.166611%;
  left: auto;
}

.mdc-linear-progress__secondary-bar {
  display: none;
}
.mdc-linear-progress--indeterminate .mdc-linear-progress__secondary-bar {
  left: -54.888891%;
  display: block;
}
.mdc-linear-progress--indeterminate.mdc-linear-progress--animation-ready .mdc-linear-progress__secondary-bar {
  animation: mdc-linear-progress-secondary-indeterminate-translate calc(2s * var(--%NS%mat-progress-bar-animation-multiplier)) infinite linear;
}
.mdc-linear-progress--indeterminate.mdc-linear-progress--animation-ready .mdc-linear-progress__secondary-bar > .mdc-linear-progress__bar-inner {
  animation: mdc-linear-progress-secondary-indeterminate-scale calc(2s * var(--%NS%mat-progress-bar-animation-multiplier)) infinite linear;
}
[dir=rtl] .mdc-linear-progress.mdc-linear-progress--animation-ready .mdc-linear-progress__secondary-bar {
  animation-name: mdc-linear-progress-secondary-indeterminate-translate-reverse;
}
[dir=rtl] .mdc-linear-progress.mdc-linear-progress--indeterminate .mdc-linear-progress__secondary-bar {
  right: -54.888891%;
  left: auto;
}

@keyframes mdc-linear-progress-buffering {
  from {
    transform: rotate(180deg) translateX(calc(var(--%NS%mat-progress-bar-track-height, 4px) * -2.5));
  }
}
@keyframes mdc-linear-progress-primary-indeterminate-translate {
  0% {
    transform: translateX(0);
  }
  20% {
    animation-timing-function: cubic-bezier(0.5, 0, 0.701732, 0.495819);
    transform: translateX(0);
  }
  59.15% {
    animation-timing-function: cubic-bezier(0.302435, 0.381352, 0.55, 0.956352);
    transform: translateX(83.67142%);
  }
  100% {
    transform: translateX(200.611057%);
  }
}
@keyframes mdc-linear-progress-primary-indeterminate-scale {
  0% {
    transform: scaleX(0.08);
  }
  36.65% {
    animation-timing-function: cubic-bezier(0.334731, 0.12482, 0.785844, 1);
    transform: scaleX(0.08);
  }
  69.15% {
    animation-timing-function: cubic-bezier(0.06, 0.11, 0.6, 1);
    transform: scaleX(0.661479);
  }
  100% {
    transform: scaleX(0.08);
  }
}
@keyframes mdc-linear-progress-secondary-indeterminate-translate {
  0% {
    animation-timing-function: cubic-bezier(0.15, 0, 0.515058, 0.409685);
    transform: translateX(0);
  }
  25% {
    animation-timing-function: cubic-bezier(0.31033, 0.284058, 0.8, 0.733712);
    transform: translateX(37.651913%);
  }
  48.35% {
    animation-timing-function: cubic-bezier(0.4, 0.627035, 0.6, 0.902026);
    transform: translateX(84.386165%);
  }
  100% {
    transform: translateX(160.277782%);
  }
}
@keyframes mdc-linear-progress-secondary-indeterminate-scale {
  0% {
    animation-timing-function: cubic-bezier(0.205028, 0.057051, 0.57661, 0.453971);
    transform: scaleX(0.08);
  }
  19.15% {
    animation-timing-function: cubic-bezier(0.152313, 0.196432, 0.648374, 1.004315);
    transform: scaleX(0.457104);
  }
  44.15% {
    animation-timing-function: cubic-bezier(0.257759, -0.003163, 0.211762, 1.38179);
    transform: scaleX(0.72796);
  }
  100% {
    transform: scaleX(0.08);
  }
}
@keyframes mdc-linear-progress-primary-indeterminate-translate-reverse {
  0% {
    transform: translateX(0);
  }
  20% {
    animation-timing-function: cubic-bezier(0.5, 0, 0.701732, 0.495819);
    transform: translateX(0);
  }
  59.15% {
    animation-timing-function: cubic-bezier(0.302435, 0.381352, 0.55, 0.956352);
    transform: translateX(-83.67142%);
  }
  100% {
    transform: translateX(-200.611057%);
  }
}
@keyframes mdc-linear-progress-secondary-indeterminate-translate-reverse {
  0% {
    animation-timing-function: cubic-bezier(0.15, 0, 0.515058, 0.409685);
    transform: translateX(0);
  }
  25% {
    animation-timing-function: cubic-bezier(0.31033, 0.284058, 0.8, 0.733712);
    transform: translateX(-37.651913%);
  }
  48.35% {
    animation-timing-function: cubic-bezier(0.4, 0.627035, 0.6, 0.902026);
    transform: translateX(-84.386165%);
  }
  100% {
    transform: translateX(-160.277782%);
  }
}
@keyframes mdc-linear-progress-buffering-reverse {
  from {
    transform: translateX(-10px);
  }
}
`],encapsulation:2})}return n})();function M$1(n,d=0,r=100){return Math.max(d,Math.min(r,n))}var Z$2=(()=>{class n{static ɵfac=function(e){return new(e||n)};static ɵmod=Re$1({type:n});static ɵinj=_e$2({imports:[hc]})}return n})();function V(i){return Error(`Unable to find icon with the name "${i}"`)}function X$2(){return Error(`Could not find HttpClient for use with Angular Material icons. Please add provideHttpClient() to your providers.`)}function q$1(i){return Error(`The URL provided to MatIconRegistry was not trusted as a resource URL via Angular's DomSanitizer. Attempted URL was "${i}".`)}function Y$1(i){return Error(`The literal provided to MatIconRegistry was not trusted as safe HTML by Angular's DomSanitizer. Attempted literal was "${i}".`)}var a=class{url;svgText;options;svgElement=null;constructor(l,t,e){this.url=l,this.svgText=t,this.options=e}};var K$1=(()=>{class i{_httpClient;_sanitizer;_errorHandler;_document;_svgIconConfigs=new Map;_iconSetConfigs=new Map;_cachedIconsByUrl=new Map;_inProgressUrlFetches=new Map;_fontCssClassesByAlias=new Map;_resolvers=[];_defaultFontSetClass=[`material-icons`,`mat-ligature-font`];constructor(t,e,n,o){this._httpClient=t,this._sanitizer=e,this._errorHandler=o,this._document=n}addSvgIcon(t,e,n){return this.addSvgIconInNamespace(``,t,e,n)}addSvgIconLiteral(t,e,n){return this.addSvgIconLiteralInNamespace(``,t,e,n)}addSvgIconInNamespace(t,e,n,o){return this._addSvgIconConfig(t,e,new a(n,null,o))}addSvgIconResolver(t){return this._resolvers.push(t),this}addSvgIconLiteralInNamespace(t,e,n,o){let r=this._sanitizer.sanitize(W$3.HTML,n);if(!r)throw Y$1(n);let s=SM(r);return this._addSvgIconConfig(t,e,new a(``,s,o))}addSvgIconSet(t,e){return this.addSvgIconSetInNamespace(``,t,e)}addSvgIconSetLiteral(t,e){return this.addSvgIconSetLiteralInNamespace(``,t,e)}addSvgIconSetInNamespace(t,e,n){return this._addSvgIconSetConfig(t,new a(e,null,n))}addSvgIconSetLiteralInNamespace(t,e,n){let o=this._sanitizer.sanitize(W$3.HTML,e);if(!o)throw Y$1(e);let r=SM(o);return this._addSvgIconSetConfig(t,new a(``,r,n))}registerFontClassAlias(t,e=t){return this._fontCssClassesByAlias.set(t,e),this}classNameForFontAlias(t){return this._fontCssClassesByAlias.get(t)||t}setDefaultFontSetClass(...t){return this._defaultFontSetClass=t,this}getDefaultFontSetClass(){return this._defaultFontSetClass}getSvgIconFromUrl(t){let e=this._sanitizer.sanitize(W$3.RESOURCE_URL,t);if(!e)throw q$1(t);let n=this._cachedIconsByUrl.get(e);return n?po$1(C$1(n)):this._loadSvgIconFromConfig(new a(t,null)).pipe(ps(o=>this._cachedIconsByUrl.set(e,o)),oe$1(o=>C$1(o)))}getNamedSvgIcon(t,e=``){let n=J$1(e,t),o=this._svgIconConfigs.get(n);if(o)return this._getSvgFromConfig(o);if(o=this._getIconConfigFromResolvers(e,t),o)return this._svgIconConfigs.set(n,o),this._getSvgFromConfig(o);let r=this._iconSetConfigs.get(e);return r?this._getSvgFromIconSetConfigs(t,r):CD(V(n))}ngOnDestroy(){this._resolvers=[],this._svgIconConfigs.clear(),this._iconSetConfigs.clear(),this._cachedIconsByUrl.clear()}_getSvgFromConfig(t){return t.svgText?po$1(C$1(this._svgElementFromConfig(t))):this._loadSvgIconFromConfig(t).pipe(oe$1(e=>C$1(e)))}_getSvgFromIconSetConfigs(t,e){let n=this._extractIconWithNameFromAnySet(t,e);if(n)return po$1(n);return ED(e.filter(r=>!r.svgText).map(r=>this._loadSvgIconSetFromConfig(r).pipe(Tc(s=>{let f=`Loading icon set URL: ${this._sanitizer.sanitize(W$3.RESOURCE_URL,r.url)} failed: ${s.message}`;return this._errorHandler.handleError(new Error(f)),po$1(null)})))).pipe(oe$1(()=>{let r=this._extractIconWithNameFromAnySet(t,e);if(!r)throw V(t);return r}))}_extractIconWithNameFromAnySet(t,e){for(let n=e.length-1;n>=0;n--){let o=e[n];if(o.svgText&&o.svgText.toString().indexOf(t)>-1){let r=this._svgElementFromConfig(o),s=this._extractSvgIconFromSet(r,t,o.options);if(s)return s}}return null}_loadSvgIconFromConfig(t){return this._fetchIcon(t).pipe(ps(e=>t.svgText=e),oe$1(()=>this._svgElementFromConfig(t)))}_loadSvgIconSetFromConfig(t){return t.svgText?po$1(null):this._fetchIcon(t).pipe(ps(e=>t.svgText=e))}_extractSvgIconFromSet(t,e,n){let o=t.querySelector(`[id="${e}"]`);if(!o)return null;let r=o.cloneNode(!0);if(r.removeAttribute(`id`),r.nodeName.toLowerCase()===`svg`)return this._setSvgAttributes(r,n);if(r.nodeName.toLowerCase()===`symbol`)return this._setSvgAttributes(this._toSvgElement(r),n);let s=this._svgElementFromString(SM(`<svg></svg>`));return s.appendChild(r),this._setSvgAttributes(s,n)}_svgElementFromString(t){let e=this._document.createElement(`DIV`);e.innerHTML=t;let n=e.querySelector(`svg`);if(!n)throw Error(`<svg> tag not found`);return n}_toSvgElement(t){let e=this._svgElementFromString(SM(`<svg></svg>`)),n=t.attributes;for(let o=0;o<n.length;o++){let{name:r,value:s}=n[o];r!==`id`&&e.setAttribute(r,s)}for(let o=0;o<t.childNodes.length;o++)t.childNodes[o].nodeType===this._document.ELEMENT_NODE&&e.appendChild(t.childNodes[o].cloneNode(!0));return e}_setSvgAttributes(t,e){return t.setAttribute(`fit`,``),t.setAttribute(`height`,`100%`),t.setAttribute(`width`,`100%`),t.setAttribute(`preserveAspectRatio`,`xMidYMid meet`),t.setAttribute(`focusable`,`false`),e&&e.viewBox&&t.setAttribute(`viewBox`,e.viewBox),t}_fetchIcon(t){let{url:e,options:n}=t,o=n?.withCredentials??!1;if(!this._httpClient)throw X$2();if(e==null)throw Error(`Cannot fetch icon from URL "${e}".`);let r=this._sanitizer.sanitize(W$3.RESOURCE_URL,e);if(!r)throw q$1(e);let s=this._inProgressUrlFetches.get(r);if(s)return s;let h=this._httpClient.get(r,{responseType:`text`,withCredentials:o}).pipe(oe$1(f=>SM(f)),Fc(()=>this._inProgressUrlFetches.delete(r)),Pc());return this._inProgressUrlFetches.set(r,h),h}_addSvgIconConfig(t,e,n){return this._svgIconConfigs.set(J$1(t,e),n),this}_addSvgIconSetConfig(t,e){let n=this._iconSetConfigs.get(t);return n?n.push(e):this._iconSetConfigs.set(t,[e]),this}_svgElementFromConfig(t){if(!t.svgElement){let e=this._svgElementFromString(t.svgText);this._setSvgAttributes(e,t.options),t.svgElement=e}return t.svgElement}_getIconConfigFromResolvers(t,e){for(let n=0;n<this._resolvers.length;n++){let o=this._resolvers[n](e,t);if(o)return Z$1(o)?new a(o.url,null,o.options):new a(o,null)}}static ɵfac=function(e){return new(e||i)(S$1(DM,8),S$1(_f),S$1(k$3,8),S$1($e$3))};static ɵprov=R$2({token:i,factory:i.ɵfac,providedIn:`root`})}return i})();function C$1(i){return i.cloneNode(!0)}function J$1(i,l){return i+`:`+l}function Z$1(i){return!!(i.url&&i.options)}var tt$2=[`*`];var et$2=new v(`MAT_ICON_DEFAULT_OPTIONS`);var nt$2=new v(`mat-icon-location`,{providedIn:`root`,factory:()=>{let i=h$1(k$3),l=i?i.location:null;return{getPathname:()=>l?l.pathname+l.search:``}}});var G=[`clip-path`,`color-profile`,`src`,`cursor`,`fill`,`filter`,`marker`,`marker-start`,`marker-mid`,`marker-end`,`mask`,`stroke`];var ot$2=G.map(i=>`[${i}]`).join(`, `);var rt$2=/^url\(['"]?#(.*?)['"]?\)$/;var wt$3=(()=>{class i{_elementRef=h$1(fe$5);_iconRegistry=h$1(K$1);_location=h$1(nt$2);_errorHandler=h$1($e$3);_defaultColor;get color(){return this._color||this._defaultColor}set color(t){this._color=t}_color;inline=!1;get svgIcon(){return this._svgIcon}set svgIcon(t){t!==this._svgIcon&&(t?this._updateSvgIcon(t):this._svgIcon&&this._clearSvgElement(),this._svgIcon=t)}_svgIcon;get fontSet(){return this._fontSet}set fontSet(t){let e=this._cleanupFontValue(t);e!==this._fontSet&&(this._fontSet=e,this._updateFontIconClasses())}_fontSet;get fontIcon(){return this._fontIcon}set fontIcon(t){let e=this._cleanupFontValue(t);e!==this._fontIcon&&(this._fontIcon=e,this._updateFontIconClasses())}_fontIcon;_previousFontSetClass=[];_previousFontIconClass;_svgName=null;_svgNamespace=null;_previousPath;_elementsWithExternalReferences;_currentIconFetch=Z$4.EMPTY;constructor(){let t=h$1(new cv(`aria-hidden`),{optional:!0}),e=h$1(et$2,{optional:!0});e&&(e.color&&(this.color=this._defaultColor=e.color),e.fontSet&&(this.fontSet=e.fontSet)),t||this._elementRef.nativeElement.setAttribute(`aria-hidden`,`true`)}_splitIconName(t){if(!t)return[``,``];let e=t.split(`:`);switch(e.length){case 1:return[``,e[0]];case 2:return e;default:throw Error(`Invalid icon name: "${t}"`)}}ngOnInit(){this._updateFontIconClasses()}ngAfterViewChecked(){let t=this._elementsWithExternalReferences;if(t&&t.size){let e=this._location.getPathname();e!==this._previousPath&&(this._previousPath=e,this._prependPathToReferences(e))}}ngOnDestroy(){this._currentIconFetch.unsubscribe(),this._elementsWithExternalReferences&&this._elementsWithExternalReferences.clear()}_usingFontIcon(){return!this.svgIcon}_setSvgElement(t){this._clearSvgElement();let e=this._location.getPathname();this._previousPath=e,this._cacheChildrenWithExternalReferences(t),this._prependPathToReferences(e),this._elementRef.nativeElement.appendChild(t)}_clearSvgElement(){let t=this._elementRef.nativeElement,e=t.childNodes.length;for(this._elementsWithExternalReferences&&this._elementsWithExternalReferences.clear();e--;){let n=t.childNodes[e];(n.nodeType!==1||n.nodeName.toLowerCase()===`svg`)&&n.remove()}}_updateFontIconClasses(){if(!this._usingFontIcon())return;let t=this._elementRef.nativeElement,e=(this.fontSet?this._iconRegistry.classNameForFontAlias(this.fontSet).split(/ +/):this._iconRegistry.getDefaultFontSetClass()).filter(n=>n.length>0);this._previousFontSetClass.forEach(n=>t.classList.remove(n)),e.forEach(n=>t.classList.add(n)),this._previousFontSetClass=e,this.fontIcon!==this._previousFontIconClass&&!e.includes(`mat-ligature-font`)&&(this._previousFontIconClass&&t.classList.remove(this._previousFontIconClass),this.fontIcon&&t.classList.add(this.fontIcon),this._previousFontIconClass=this.fontIcon)}_cleanupFontValue(t){return typeof t==`string`?t.trim().split(` `)[0]:t}_prependPathToReferences(t){let e=this._elementsWithExternalReferences;e&&e.forEach((n,o)=>{n.forEach(r=>{o.setAttribute(r.name,`url('${t}#${r.value}')`)})})}_cacheChildrenWithExternalReferences(t){let e=t.querySelectorAll(ot$2),n=this._elementsWithExternalReferences=this._elementsWithExternalReferences||new Map;for(let o=0;o<e.length;o++)G.forEach(r=>{let s=e[o],h=s.getAttribute(r),f=h?h.match(rt$2):null;if(f){let p=n.get(s);p||(p=[],n.set(s,p)),p.push({name:r,value:f[1]})}})}_updateSvgIcon(t){if(this._svgNamespace=null,this._svgName=null,this._currentIconFetch.unsubscribe(),t){let[e,n]=this._splitIconName(t);e&&(this._svgNamespace=e),n&&(this._svgName=n),this._currentIconFetch=this._iconRegistry.getNamedSvgIcon(n,e).pipe(Qt$3(1)).subscribe(o=>this._setSvgElement(o),o=>{let r=`Error retrieving icon ${e}:${n}! ${o.message}`;this._errorHandler.handleError(new Error(r))})}}static ɵfac=function(e){return new(e||i)};static ɵcmp=it$4({type:i,selectors:[[`mat-icon`]],hostAttrs:[`role`,`img`,1,`mat-icon`,`notranslate`],hostVars:10,hostBindings:function(e,n){e&2&&(li$1(`data-mat-icon-type`,n._usingFontIcon()?`font`:`svg`)(`data-mat-icon-name`,n._svgName||n.fontIcon)(`data-mat-icon-namespace`,n._svgNamespace||n.fontSet)(`fontIcon`,n._usingFontIcon()?n.fontIcon:null),Vd(n.color?`mat-`+n.color:``),In$2(`mat-icon-inline`,n.inline)(`mat-icon-no-color`,n.color!==`primary`&&n.color!==`accent`&&n.color!==`warn`))},inputs:{color:`color`,inline:[2,`inline`,`inline`,wt$5],svgIcon:`svgIcon`,fontSet:`fontSet`,fontIcon:`fontIcon`},exportAs:[`matIcon`],ngContentSelectors:tt$2,decls:1,vars:0,template:function(e,n){e&1&&(hi$1(),Ht$4(0))},styles:[`mat-icon, mat-icon.mat-primary, mat-icon.mat-accent, mat-icon.mat-warn {
  color: var(--%NS%mat-icon-color, inherit);
}

.mat-icon {
  -webkit-user-select: none;
  user-select: none;
  background-repeat: no-repeat;
  display: inline-block;
  fill: currentColor;
  height: 24px;
  width: 24px;
  overflow: hidden;
}
.mat-icon.mat-icon-inline {
  font-size: inherit;
  height: inherit;
  line-height: inherit;
  width: inherit;
}
.mat-icon.mat-ligature-font[fontIcon]::before {
  content: attr(fontIcon);
}

[dir=rtl] .mat-icon-rtl-mirror {
  transform: scale(-1, 1);
}

.mat-form-field:not(.mat-form-field-appearance-legacy) .mat-form-field-prefix .mat-icon,
.mat-form-field:not(.mat-form-field-appearance-legacy) .mat-form-field-suffix .mat-icon {
  display: block;
}
.mat-form-field:not(.mat-form-field-appearance-legacy) .mat-form-field-prefix .mat-icon-button .mat-icon,
.mat-form-field:not(.mat-form-field-appearance-legacy) .mat-form-field-suffix .mat-icon-button .mat-icon {
  margin: auto;
}
`],encapsulation:2})}return i})();var yt$2=(()=>{class i{static ɵfac=function(e){return new(e||i)};static ɵmod=Re$1({type:i});static ɵinj=_e$2({imports:[hc]})}return i})();var Le=(()=>{class n{_renderer;_elementRef;onChange=e=>{};onTouched=()=>{};constructor(e,i){this._renderer=e,this._elementRef=i}setProperty(e,i){this._renderer.setProperty(this._elementRef.nativeElement,e,i)}registerOnTouched(e){this.onTouched=e}registerOnChange(e){this.onChange=e}setDisabledState(e){this.setProperty(`disabled`,e)}static ɵfac=function(i){return new(i||n)(Ue$3(bn$1),Ue$3(fe$5))};static ɵdir=Oe$1({type:n})}return n})();var We$1=(()=>{class n extends Le{static ɵfac=(()=>{let e;return function(r){return(e||(e=Bm(n)))(r||n)}})();static ɵdir=Oe$1({type:n,features:[ro$1]})}return n})();var ee=new v(``);var Ct$2={provide:ee,useExisting:Ts(()=>$e$1),multi:!0};function Vt$2(){let n=Ut$3()?Ut$3().getUserAgent():``;return/android (\d+)/.test(n.toLowerCase())}var Dt$1=new v(``);var $e$1=(()=>{class n extends Le{_compositionMode;_composing=!1;constructor(e,i,r){super(e,i),this._compositionMode=r,this._compositionMode??=!Vt$2()}writeValue(e){let i=e??``;this.setProperty(`value`,i)}_handleInput(e){(!this._compositionMode||this._compositionMode&&!this._composing)&&this.onChange(e)}_compositionStart(){this._composing=!0}_compositionEnd(e){this._composing=!1,this._compositionMode&&this.onChange(e)}static ɵfac=function(i){return new(i||n)(Ue$3(bn$1),Ue$3(fe$5),Ue$3(Dt$1,8))};static ɵdir=Oe$1({type:n,selectors:[[`input`,`formControlName`,``,3,`type`,`checkbox`,3,`ngNoCva`,``],[`textarea`,`formControlName`,``,3,`ngNoCva`,``],[`input`,`formControl`,``,3,`type`,`checkbox`,3,`ngNoCva`,``],[`textarea`,`formControl`,``,3,`ngNoCva`,``],[`input`,`ngModel`,``,3,`type`,`checkbox`,3,`ngNoCva`,``],[`textarea`,`ngModel`,``,3,`ngNoCva`,``],[``,`ngDefaultControl`,``]],hostBindings:function(i,r){i&1&&Ry(`input`,function(a){return r._handleInput(a.target.value)})(`blur`,function(){return r.onTouched()})(`compositionstart`,function(){return r._compositionStart()})(`compositionend`,function(a){return r._compositionEnd(a.target.value)})},standalone:!1,features:[nv([Ct$2]),ro$1]})}return n})();function pe$1(n){return n==null||me$2(n)===0}function me$2(n){return n==null?null:Array.isArray(n)||typeof n==`string`?n.length:n instanceof Set?n.size:null}var m=new v(``);var N=new v(``);var bt$1=/^(?=.{1,254}$)(?=.{1,64}@)[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;var de$2=class{static min(t){return qe$1(t)}static max(t){return ze(t)}static required(t){return Ze$1(t)}static requiredTrue(t){return At$2(t)}static email(t){return Mt$2(t)}static minLength(t){return Et$2(t)}static maxLength(t){return Ft$2(t)}static pattern(t){return wt$2(t)}static nullValidator(t){return $()}static compose(t){return et$1(t)}static composeAsync(t){return tt$1(t)}};function qe$1(n){return t=>{if(t.value==null||n==null)return null;let e=parseFloat(t.value);return!isNaN(e)&&e<n?{min:{min:n,actual:t.value}}:null}}function ze(n){return t=>{if(t.value==null||n==null)return null;let e=parseFloat(t.value);return!isNaN(e)&&e>n?{max:{max:n,actual:t.value}}:null}}function Ze$1(n){return pe$1(n.value)?{required:!0}:null}function At$2(n){return n.value===!0?null:{required:!0}}function Mt$2(n){return pe$1(n.value)||bt$1.test(n.value)?null:{email:!0}}function Et$2(n){return t=>{let e=t.value?.length??me$2(t.value);return e===null||e===0?null:e<n?{minlength:{requiredLength:n,actualLength:e}}:null}}function Ft$2(n){return t=>{let e=t.value?.length??me$2(t.value);return e!==null&&e>n?{maxlength:{requiredLength:n,actualLength:e}}:null}}function wt$2(n){if(!n)return $;let t,e;return typeof n==`string`?(e=``,n.charAt(0)!==`^`&&(e+=`^`),e+=n,n.charAt(n.length-1)!==`$`&&(e+=`$`),t=new RegExp(e)):(e=n.toString(),t=n),i=>{if(pe$1(i.value))return null;let r=i.value;return t.test(r)?null:{pattern:{requiredPattern:e,actualValue:r}}}}function $(n){return null}function Xe$1(n){return n!=null}function Ye$1(n){return ka(n)?lt$3(n):n}function Ke$1(n){let t={};return n.forEach(e=>{t=e!=null?M$2(M$2({},t),e):t}),Object.keys(t).length===0?null:t}function Je$1(n,t){return t.map(e=>e(n))}function Nt$2(n){return!n.validate}function Qe$1(n){return n.map(t=>Nt$2(t)?t:e=>t.validate(e))}function et$1(n){if(!n)return null;let t=n.filter(Xe$1);return t.length==0?null:function(e){return Ke$1(Je$1(e,t))}}function ve(n){return n!=null?et$1(Qe$1(n)):null}function tt$1(n){if(!n)return null;let t=n.filter(Xe$1);return t.length==0?null:function(e){return ED(Je$1(e,t).map(Ye$1)).pipe(oe$1(Ke$1))}}function _e(n){return n!=null?tt$1(Qe$1(n)):null}function je$1(n,t){return n===null?[t]:Array.isArray(n)?[...n,t]:[n,t]}function nt$1(n){return n._rawValidators}function it$1(n){return n._rawAsyncValidators}function ce$2(n){return n?Array.isArray(n)?n:[n]:[]}function q(n,t){return Array.isArray(n)?n.includes(t):n===t}function Te(n,t){let e=ce$2(t);return ce$2(n).forEach(r=>{q(e,r)||e.push(r)}),e}function Ge$1(n,t){return ce$2(t).filter(e=>!q(n,e))}var z$1=class{get value(){return this.control?this.control.value:null}get valid(){return this.control?this.control.valid:null}get invalid(){return this.control?this.control.invalid:null}get pending(){return this.control?this.control.pending:null}get disabled(){return this.control?this.control.disabled:null}get enabled(){return this.control?this.control.enabled:null}get errors(){return this.control?this.control.errors:null}get pristine(){return this.control?this.control.pristine:null}get dirty(){return this.control?this.control.dirty:null}get touched(){return this.control?this.control.touched:null}get status(){return this.control?this.control.status:null}get untouched(){return this.control?this.control.untouched:null}get statusChanges(){return this.control?this.control.statusChanges:null}get valueChanges(){return this.control?this.control.valueChanges:null}get path(){return null}_composedValidatorFn;_composedAsyncValidatorFn;_rawValidators=[];_rawAsyncValidators=[];_setValidators(t){this._rawValidators=t||[],this._composedValidatorFn=ve(this._rawValidators)}_setAsyncValidators(t){this._rawAsyncValidators=t||[],this._composedAsyncValidatorFn=_e(this._rawAsyncValidators)}get validator(){return this._composedValidatorFn||null}get asyncValidator(){return this._composedAsyncValidatorFn||null}_onDestroyCallbacks=[];_registerOnDestroy(t){this._onDestroyCallbacks.push(t)}_invokeOnDestroyCallbacks(){this._onDestroyCallbacks.forEach(t=>t()),this._onDestroyCallbacks=[]}reset(t=void 0){this.control?.reset(t)}hasError(t,e){return this.control?this.control.hasError(t,e):!1}getError(t,e){return this.control?this.control.getError(t,e):null}};var c=class extends z$1{name;get formDirective(){return null}get path(){return null}};var x=`VALID`;var L=`INVALID`;var M=`PENDING`;var R=`DISABLED`;var y=class{};var Z=class extends y{value;source;constructor(t,e){super(),this.value=t,this.source=e}};var k=class extends y{pristine;source;constructor(t,e){super(),this.pristine=t,this.source=e}};var j=class extends y{touched;source;constructor(t,e){super(),this.touched=t,this.source=e}};var E=class extends y{status;source;constructor(t,e){super(),this.status=t,this.source=e}};var X$1=class extends y{source;constructor(t){super(),this.source=t}};var A=class extends y{source;constructor(t){super(),this.source=t}};function ye(n){return(te(n)?n.validators:n)||null}function It$2(n){return Array.isArray(n)?ve(n):n||null}function Ce$1(n,t){return(te(t)?t.asyncValidators:n)||null}function St$2(n){return Array.isArray(n)?_e(n):n||null}function te(n){return n!=null&&!Array.isArray(n)&&typeof n==`object`}function rt$1(n,t,e){let i=n.controls;if(!(t?Object.keys(i):i).length)throw new y$1(1e3,``);if(!st(i,e))throw new y$1(1001,``)}function ot$1(n,t,e){n._forEachChild((i,r)=>{if(e[r]===void 0)throw new y$1(-1002,``)})}var F=class{_pendingDirty=!1;_hasOwnPendingAsyncValidator=null;_pendingTouched=!1;_onCollectionChange=()=>{};_updateOn;_hasRequired=Lt$3(!1);_parent=null;_asyncValidationSubscription;_composedValidatorFn;_composedAsyncValidatorFn;_rawValidators;_rawAsyncValidators;value;constructor(t,e){this._assignValidators(t),this._assignAsyncValidators(e)}get validator(){return this._composedValidatorFn}set validator(t){this._rawValidators=this._composedValidatorFn=t,this._updateHasRequiredValidator()}get asyncValidator(){return this._composedAsyncValidatorFn}set asyncValidator(t){this._rawAsyncValidators=this._composedAsyncValidatorFn=t}get parent(){return this._parent}get status(){return io$1(this.statusReactive)}set status(t){io$1(()=>this.statusReactive.set(t))}_status=mC(()=>this.statusReactive());statusReactive=Lt$3(void 0);get valid(){return this.status===x}get invalid(){return this.status===L}get pending(){return this.status===M}get disabled(){return this.status===R}get enabled(){return this.status!==R}errors;get pristine(){return io$1(this.pristineReactive)}set pristine(t){io$1(()=>this.pristineReactive.set(t))}_pristine=mC(()=>this.pristineReactive());pristineReactive=Lt$3(!0);get dirty(){return!this.pristine}get touched(){return io$1(this.touchedReactive)}set touched(t){io$1(()=>this.touchedReactive.set(t))}_touched=mC(()=>this.touchedReactive());touchedReactive=Lt$3(!1);get untouched(){return!this.touched}_events=new $$2;events=this._events.asObservable();valueChanges;statusChanges;get updateOn(){return this._updateOn?this._updateOn:this.parent?this.parent.updateOn:`change`}setValidators(t){this._assignValidators(t)}setAsyncValidators(t){this._assignAsyncValidators(t)}addValidators(t){this.setValidators(Te(t,this._rawValidators))}addAsyncValidators(t){this.setAsyncValidators(Te(t,this._rawAsyncValidators))}removeValidators(t){this.setValidators(Ge$1(t,this._rawValidators))}removeAsyncValidators(t){this.setAsyncValidators(Ge$1(t,this._rawAsyncValidators))}hasValidator(t){return q(this._rawValidators,t)}hasAsyncValidator(t){return q(this._rawAsyncValidators,t)}clearValidators(){this.validator=null}clearAsyncValidators(){this.asyncValidator=null}markAsTouched(t={}){let e=this.touched===!1;this.touched=!0;let i=t.sourceControl??this;t.onlySelf||this._parent?.markAsTouched(J$4(M$2({},t),{sourceControl:i})),e&&t.emitEvent!==!1&&this._events.next(new j(!0,i))}markAllAsDirty(t={}){this.markAsDirty({onlySelf:!0,emitEvent:t.emitEvent,sourceControl:this}),this._forEachChild(e=>e.markAllAsDirty(t))}markAllAsTouched(t={}){this.markAsTouched({onlySelf:!0,emitEvent:t.emitEvent,sourceControl:this}),this._forEachChild(e=>e.markAllAsTouched(t))}markAsUntouched(t={}){let e=this.touched===!0;this.touched=!1,this._pendingTouched=!1;let i=t.sourceControl??this;this._forEachChild(r=>{r.markAsUntouched({onlySelf:!0,emitEvent:t.emitEvent,sourceControl:i})}),t.onlySelf||this._parent?._updateTouched(t,i),e&&t.emitEvent!==!1&&this._events.next(new j(!1,i))}markAsDirty(t={}){let e=this.pristine===!0;this.pristine=!1;let i=t.sourceControl??this;t.onlySelf||this._parent?.markAsDirty(J$4(M$2({},t),{sourceControl:i})),e&&t.emitEvent!==!1&&this._events.next(new k(!1,i))}markAsPristine(t={}){let e=this.pristine===!1;this.pristine=!0,this._pendingDirty=!1;let i=t.sourceControl??this;this._forEachChild(r=>{r.markAsPristine({onlySelf:!0,emitEvent:t.emitEvent})}),t.onlySelf||this._parent?._updatePristine(t,i),e&&t.emitEvent!==!1&&this._events.next(new k(!0,i))}markAsPending(t={}){this.status=M;let e=t.sourceControl??this;t.emitEvent!==!1&&(this._events.next(new E(this.status,e)),this.statusChanges.emit(this.status)),t.onlySelf||this._parent?.markAsPending(J$4(M$2({},t),{sourceControl:e}))}disable(t={}){let e=this._parentMarkedDirty(t.onlySelf);this.status=R,this.errors=null,this._forEachChild(r=>{r.disable(J$4(M$2({},t),{onlySelf:!0}))}),this._updateValue();let i=t.sourceControl??this;t.emitEvent!==!1&&(this._events.next(new Z(this.value,i)),this._events.next(new E(this.status,i)),this.valueChanges.emit(this.value),this.statusChanges.emit(this.status)),this._updateAncestors(J$4(M$2({},t),{skipPristineCheck:e}),this),this._onDisabledChange.forEach(r=>r(!0))}enable(t={}){let e=this._parentMarkedDirty(t.onlySelf);this.status=x,this._forEachChild(i=>{i.enable(J$4(M$2({},t),{onlySelf:!0}))}),this.updateValueAndValidity({onlySelf:!0,emitEvent:t.emitEvent}),this._updateAncestors(J$4(M$2({},t),{skipPristineCheck:e}),this),this._onDisabledChange.forEach(i=>i(!1))}_updateAncestors(t,e){t.onlySelf||(this._parent?.updateValueAndValidity(t),t.skipPristineCheck||this._parent?._updatePristine({},e),this._parent?._updateTouched({},e))}setParent(t){this._parent=t}getRawValue(){return this.value}updateValueAndValidity(t={}){if(this._setInitialStatus(),this._updateValue(),this.enabled){let i=this._cancelExistingSubscription();this.errors=this._runValidator(),this.status=this._calculateStatus(),(this.status===x||this.status===M)&&this._runAsyncValidator(i,t.emitEvent)}let e=t.sourceControl??this;t.emitEvent!==!1&&(this._events.next(new Z(this.value,e)),this._events.next(new E(this.status,e)),this.valueChanges.emit(this.value),this.statusChanges.emit(this.status)),t.onlySelf||this._parent?.updateValueAndValidity(J$4(M$2({},t),{sourceControl:e}))}_updateTreeValidity(t={emitEvent:!0}){this._forEachChild(e=>e._updateTreeValidity(t)),this.updateValueAndValidity({onlySelf:!0,emitEvent:t.emitEvent})}_setInitialStatus(){this.status=this._allControlsDisabled()?R:x}_runValidator(){return this.validator?this.validator(this):null}_runAsyncValidator(t,e){if(this.asyncValidator){this.status=M,this._hasOwnPendingAsyncValidator={emitEvent:e!==!1,shouldHaveEmitted:t!==!1};let i=Ye$1(this.asyncValidator(this));this._asyncValidationSubscription=i.subscribe(r=>{this._hasOwnPendingAsyncValidator=null,this.setErrors(r,{emitEvent:e,shouldHaveEmitted:t})})}}_cancelExistingSubscription(){if(this._asyncValidationSubscription){this._asyncValidationSubscription.unsubscribe();let t=(this._hasOwnPendingAsyncValidator?.emitEvent||this._hasOwnPendingAsyncValidator?.shouldHaveEmitted)??!1;return this._hasOwnPendingAsyncValidator=null,t}return!1}setErrors(t,e={}){this.errors=t,this._updateControlsErrors(e.emitEvent!==!1,this,e.shouldHaveEmitted)}get(t){let e=t;return e==null||(Array.isArray(e)||(e=e.split(`.`)),e.length===0)?null:e.reduce((i,r)=>i&&i._find(r),this)}getError(t,e){let i=e?this.get(e):this;return i?.errors?i.errors[t]:null}hasError(t,e){return!!this.getError(t,e)}get root(){let t=this;for(;t._parent;)t=t._parent;return t}_updateControlsErrors(t,e,i){this.status=this._calculateStatus(),t&&this.statusChanges.emit(this.status),(t||i)&&this._events.next(new E(this.status,e)),this._parent&&this._parent._updateControlsErrors(t,e,i)}_initObservables(){this.valueChanges=new je$3,this.statusChanges=new je$3}_calculateStatus(){return this._allControlsDisabled()?R:this.errors?L:this._hasOwnPendingAsyncValidator||this._anyControlsHaveStatus(M)?M:this._anyControlsHaveStatus(L)?L:x}_anyControlsHaveStatus(t){return this._anyControls(e=>e.status===t)}_anyControlsDirty(){return this._anyControls(t=>t.dirty)}_anyControlsTouched(){return this._anyControls(t=>t.touched)}_updatePristine(t,e){let i=!this._anyControlsDirty(),r=this.pristine!==i;this.pristine=i,t.onlySelf||this._parent?._updatePristine(t,e),r&&this._events.next(new k(this.pristine,e))}_updateTouched(t={},e){this.touched=this._anyControlsTouched(),this._events.next(new j(this.touched,e)),t.onlySelf||this._parent?._updateTouched(t,e)}_onDisabledChange=[];_registerOnCollectionChange(t){this._onCollectionChange=t}_setUpdateStrategy(t){te(t)&&t.updateOn!=null&&(this._updateOn=t.updateOn)}_parentMarkedDirty(t){return!t&&!!this._parent?.dirty&&!this._parent._anyControlsDirty()}_find(t){return null}_assignValidators(t){this._rawValidators=Array.isArray(t)?t.slice():t,this._composedValidatorFn=It$2(this._rawValidators),this._updateHasRequiredValidator()}_assignAsyncValidators(t){this._rawAsyncValidators=Array.isArray(t)?t.slice():t,this._composedAsyncValidatorFn=St$2(this._rawAsyncValidators)}_updateHasRequiredValidator(){io$1(()=>this._hasRequired.set(this.hasValidator(de$2.required)))}};function st(n,t){return Object.hasOwn(n,t)}function Ot$1(n){return n.tagName===`INPUT`||n.tagName===`SELECT`||n.tagName===`TEXTAREA`}function xt$2(n,t,e,i){switch(e){case`name`:n.setAttribute(t,e,i);break;case`disabled`:case`readonly`:case`required`:i?n.setAttribute(t,e,``):n.removeAttribute(t,e);break;case`max`:case`min`:case`minLength`:case`maxLength`:i!==void 0?n.setAttribute(t,e,i.toString()):n.removeAttribute(t,e);break}}var he=class{kind;context;control;message;constructor({kind:t,context:e,control:i}){this.kind=t,this.context=e,this.control=i}};function at$1(n){return typeof n==`number`?n:parseFloat(n)}var Ve=(()=>{class n{_validator=$;_onChange;_enabled;ngOnChanges(e){if(this.inputName in e){let i=this.normalizeInput(e[this.inputName].currentValue);this._enabled=this.enabled(i),this._validator=this._enabled?this.createValidator(i):$,this._onChange?.()}}validate(e){return this._validator(e)}registerOnValidatorChange(e){this._onChange=e}enabled(e){return e!=null}static ɵfac=function(i){return new(i||n)};static ɵdir=Oe$1({type:n,features:[ri$1]})}return n})();var Rt$2={provide:m,useExisting:Ts(()=>Pt$2),multi:!0};var Pt$2=(()=>{class n extends Ve{max;inputName=`max`;normalizeInput=e=>at$1(e);createValidator=e=>ze(e);static ɵfac=(()=>{let e;return function(r){return(e||(e=Bm(n)))(r||n)}})();static ɵdir=Oe$1({type:n,selectors:[[`input`,`type`,`number`,`max`,``,`formControlName`,``],[`input`,`type`,`number`,`max`,``,`formControl`,``],[`input`,`type`,`number`,`max`,``,`ngModel`,``]],hostVars:1,hostBindings:function(i,r){i&2&&li$1(`max`,r._enabled?r.max:null)},inputs:{max:`max`},standalone:!1,features:[nv([Rt$2]),ro$1]})}return n})();var kt$2={provide:m,useExisting:Ts(()=>jt$2),multi:!0};var jt$2=(()=>{class n extends Ve{min;inputName=`min`;normalizeInput=e=>at$1(e);createValidator=e=>qe$1(e);static ɵfac=(()=>{let e;return function(r){return(e||(e=Bm(n)))(r||n)}})();static ɵdir=Oe$1({type:n,selectors:[[`input`,`type`,`number`,`min`,``,`formControlName`,``],[`input`,`type`,`number`,`min`,``,`formControl`,``],[`input`,`type`,`number`,`min`,``,`ngModel`,``]],hostVars:1,hostBindings:function(i,r){i&2&&li$1(`min`,r._enabled?r.min:null)},inputs:{min:`min`},standalone:!1,features:[nv([kt$2]),ro$1]})}return n})();var Tt$1={provide:m,useExisting:Ts(()=>lt$1),multi:!0};var lt$1=(()=>{class n extends Ve{required;inputName=`required`;normalizeInput=wt$5;createValidator=e=>Ze$1;enabled(e){return e}static ɵfac=(()=>{let e;return function(r){return(e||(e=Bm(n)))(r||n)}})();static ɵdir=Oe$1({type:n,selectors:[[``,`required`,``,`formControlName`,``,3,`type`,`checkbox`],[``,`required`,``,`formControl`,``,3,`type`,`checkbox`],[``,`required`,``,`ngModel`,``,3,`type`,`checkbox`]],hostVars:1,hostBindings:function(i,r){i&2&&li$1(`required`,r._enabled?``:null)},inputs:{required:`required`},standalone:!1,features:[nv([Tt$1]),ro$1]})}return n})();var Gt$2=new v(``);var T=new v(``,{factory:()=>ne});var ne=`always`;function De(n,t){return[...t.path,n]}function ut$1(n,t,e=ne){be(n,t),t.valueAccessor.writeValue(n.value),(n.disabled||e===`always`)&&t.valueAccessor.setDisabledState?.(n.disabled),Ut$2(n,t),Lt$2(n,t),Ht$2(n,t),Bt$2(n,t)}function Y(n,t,e=!0){let i=()=>{};t?.valueAccessor?.registerOnChange(i),t?.valueAccessor?.registerOnTouched(i),J(n,t),n&&(t._invokeOnDestroyCallbacks(),n._registerOnCollectionChange(()=>{}))}function K(n,t){n.forEach(e=>{e.registerOnValidatorChange&&e.registerOnValidatorChange(t)})}function Bt$2(n,t){if(t.valueAccessor.setDisabledState){let e=i=>{t.valueAccessor.setDisabledState(i)};n.registerOnDisabledChange(e),t._registerOnDestroy(()=>{n._unregisterOnDisabledChange(e)})}}function be(n,t){let e=nt$1(n);t.validator!==null?n.setValidators(je$1(e,t.validator)):typeof e==`function`&&n.setValidators([e]);let i=it$1(n);t.asyncValidator!==null?n.setAsyncValidators(je$1(i,t.asyncValidator)):typeof i==`function`&&n.setAsyncValidators([i]);let r=()=>n.updateValueAndValidity();K(t._rawValidators,r),K(t._rawAsyncValidators,r)}function J(n,t){let e=!1;if(n!==null){if(t.validator!==null){let r=nt$1(n);if(Array.isArray(r)&&r.length>0){let o=r.filter(a=>a!==t.validator);o.length!==r.length&&(e=!0,n.setValidators(o))}}if(t.asyncValidator!==null){let r=it$1(n);if(Array.isArray(r)&&r.length>0){let o=r.filter(a=>a!==t.asyncValidator);o.length!==r.length&&(e=!0,n.setAsyncValidators(o))}}}let i=()=>{};return K(t._rawValidators,i),K(t._rawAsyncValidators,i),e}function Ut$2(n,t){t.valueAccessor.registerOnChange(e=>{n._pendingValue=e,n._pendingChange=!0,n._pendingDirty=!0,n.updateOn===`change`&&dt(n,t)})}function Ht$2(n,t){t.valueAccessor.registerOnTouched(()=>{n._pendingTouched=!0,n.updateOn===`blur`&&n._pendingChange&&dt(n,t),n.updateOn!==`submit`&&n.markAsTouched()})}function dt(n,t){n._pendingDirty&&n.markAsDirty(),n.setValue(n._pendingValue,{emitModelToViewChange:!1}),t.viewToModelUpdate(n._pendingValue),n._pendingChange=!1}function Lt$2(n,t){let e=(i,r)=>{t.valueAccessor.writeValue(i),r&&t.viewToModelUpdate(i)};n.registerOnChange(e),t._registerOnDestroy(()=>{n._unregisterOnChange(e)})}function ct(n,t){be(n,t)}function Wt$1(n,t){return J(n,t)}function ht$1(n,t){if(!Object.hasOwn(n,`model`))return!1;let e=n.model;return e.isFirstChange()?!0:!Object.is(t,e.currentValue)}function $t$1(n){return Object.getPrototypeOf(n.constructor)===We$1}function ft(n,t){n._syncPendingControls(),t.forEach(e=>{let i=e.control;i.updateOn===`submit`&&i._pendingChange&&(e.viewToModelUpdate(i._pendingValue),i._pendingChange=!1)})}function qt$2(n,t){if(!t)return null;let e,i,r;return t.forEach(o=>{o.constructor===$e$1?e=o:$t$1(o)?i=o:r=o}),r||i||e||null}function zt$2(n,t){let e=n.indexOf(t);e>-1&&n.splice(e,1)}var gt$1={provide:Gt$2,useFactory:()=>{let n=h$1(C,{self:!0});return{setParseErrors:t=>{n.setParseErrorSource(t)},set onReset(t){n.onReset=t}}}};var C=class extends z$1{_parent=null;name=null;valueAccessor=null;isCustomControlBased=!1;userOnReset;resetSubscription;set onReset(t){this.userOnReset=t,this.resetSubscription?.unsubscribe(),this.resetSubscription=void 0,this.control&&(this.resetSubscription=this.control.events.subscribe(e=>{e instanceof A&&this.control&&this.userOnReset?.(this.control.value)}),this.subscription?.add(this.resetSubscription))}isNativeFormElement=!1;rawValueAccessors;_selectedValueAccessor=null;get selectedValueAccessor(){return this._selectedValueAccessor??=qt$2(this,this.rawValueAccessors)}parseErrorsValidator=null;renderer;injector;requiredValidatorViaDi;subscription;customControlBindings=null;constructor(t,e,i){super(),this.injector=t,this.renderer=e,this.rawValueAccessors=i,this.injector?.get(Ee$2)?.onDestroy(()=>{this.removeParseErrorsValidator(this.control),this.subscription?.unsubscribe()})}setupCustomControl(){this.subscription?.unsubscribe();let t=this.injector?.get(bv);if(!this.control||!t)return;let e=t.markForCheck.bind(t);this.subscription=new Z$4,this.subscription.add(this.control.valueChanges.subscribe(e)),this.subscription.add(this.control.statusChanges.subscribe(e)),this.resetSubscription?.unsubscribe(),this.resetSubscription=void 0,this.userOnReset&&(this.resetSubscription=this.control.events.subscribe(i=>{i instanceof A&&this.control&&this.userOnReset?.(this.control.value)}),this.subscription.add(this.resetSubscription)),this.parseErrorsValidator&&this.control.addValidators(this.parseErrorsValidator)}ngControlCreate(t){!t.nativeElement.hasAttribute?.(`ngNoCva`)&&(this.rawValueAccessors&&this.rawValueAccessors.length>0||this.valueAccessor!==null)||!t.customControl||(this.isCustomControlBased=!0,t.listenToCustomControlModel(r=>{this.control?.setValue(r,{emitModelToViewChange:!1}),this.control?.markAsDirty(),this.viewToModelUpdate(r)}),t.listenToCustomControlOutput(`touch`,()=>{this.control?.markAsTouched()}),this.customControlBindings={},this.isNativeFormElement=Ot$1(t.nativeElement),this.requiredValidatorViaDi=this._rawValidators.find(r=>r instanceof lt$1))}ngControlUpdate(t,e){if(!this.isCustomControlBased)return;let i=this.control,r=this.customControlBindings;Object.is(r.value,i.value)||(r.value=i.value,t.setCustomControlModelInput(i.value)),this.bindControlProperty(t,r,`touched`,i.touched),this.bindControlProperty(t,r,`dirty`,i.dirty),this.bindControlProperty(t,r,`valid`,i.valid),this.bindControlProperty(t,r,`invalid`,i.invalid),this.bindControlProperty(t,r,`pending`,i.pending),this.bindControlProperty(t,r,`disabled`,i.disabled),this.shouldBindRequired&&this.bindControlProperty(t,r,`required`,this.isRequired);let o=i.errors;if(r.errors!==o){r.errors=o;let a=this._convertErrors(o);t.setInputOnDirectives(`errors`,a)}}get isRequired(){return(this.requiredValidatorViaDi?._enabled||this.control?._hasRequired())??!1}get shouldBindRequired(){return!0}bindControlProperty(t,e,i,r){if(e[i]===r)return;e[i]=r;let o=t.setInputOnDirectives(i,r);this.isNativeFormElement&&!o&&(i===`disabled`||i===`required`)&&this.renderer&&xt$2(this.renderer,t.nativeElement,i,r)}_convertErrors(t){if(t===null)return[];let e=this.control;return Object.entries(t).map(([i,r])=>new he({context:r,kind:i,control:e}))}setParseErrorSource(t){if(t===void 0)return;let e=null,i=mC(()=>{let r=t();return r.length===0?null:r.reduce((o,a)=>(o[a.kind]=a,o),{})});this.parseErrorsValidator=(()=>e).bind(this),Ys(()=>{e=i(),this.control?.updateValueAndValidity({emitEvent:!1})},{injector:this.injector})}removeParseErrorsValidator(t){this.parseErrorsValidator&&(t?.removeValidators(this.parseErrorsValidator),t?.updateValueAndValidity({emitEvent:!1}))}};var Q$1=class{_cd;constructor(t){this._cd=t}get isTouched(){return this._cd?.control?._touched?.(),!!this._cd?.control?.touched}get isUntouched(){return!!this._cd?.control?.untouched}get isPristine(){return this._cd?.control?._pristine?.(),!!this._cd?.control?.pristine}get isDirty(){return!!this._cd?.control?.dirty}get isValid(){return this._cd?.control?._status?.(),!!this._cd?.control?.valid}get isInvalid(){return!!this._cd?.control?.invalid}get isPending(){return!!this._cd?.control?.pending}get isSubmitted(){return this._cd?._submitted?.(),!!this._cd?.submitted}};var Nn=(()=>{class n extends Q$1{constructor(e){super(e)}static ɵfac=function(i){return new(i||n)(Ue$3(C,2))};static ɵdir=Oe$1({type:n,selectors:[[``,`formControlName`,``],[``,`ngModel`,``],[``,`formControl`,``]],hostVars:14,hostBindings:function(i,r){i&2&&In$2(`ng-untouched`,r.isUntouched)(`ng-touched`,r.isTouched)(`ng-pristine`,r.isPristine)(`ng-dirty`,r.isDirty)(`ng-valid`,r.isValid)(`ng-invalid`,r.isInvalid)(`ng-pending`,r.isPending)},standalone:!1,features:[ro$1]})}return n})();var In=(()=>{class n extends Q$1{constructor(e){super(e)}static ɵfac=function(i){return new(i||n)(Ue$3(c,10))};static ɵdir=Oe$1({type:n,selectors:[[``,`formGroupName`,``],[``,`formArrayName`,``],[``,`ngModelGroup`,``],[``,`formGroup`,``],[``,`formArray`,``],[`form`,3,`ngNoForm`,``],[``,`ngForm`,``]],hostVars:16,hostBindings:function(i,r){i&2&&In$2(`ng-untouched`,r.isUntouched)(`ng-touched`,r.isTouched)(`ng-pristine`,r.isPristine)(`ng-dirty`,r.isDirty)(`ng-valid`,r.isValid)(`ng-invalid`,r.isInvalid)(`ng-pending`,r.isPending)(`ng-submitted`,r.isSubmitted)},standalone:!1,features:[ro$1]})}return n})();var w=class extends F{constructor(t,e,i){super(ye(e),Ce$1(i,e)),this.controls=t,this._initObservables(),this._setUpdateStrategy(e),this._setUpControls(),this.updateValueAndValidity({onlySelf:!0,emitEvent:!!this.asyncValidator})}controls;registerControl(t,e){return this._find(t)||(this.controls[t]=e,e.setParent(this),e._registerOnCollectionChange(this._onCollectionChange),e)}addControl(t,e,i={}){this.registerControl(t,e),this.updateValueAndValidity({emitEvent:i.emitEvent}),this._onCollectionChange()}removeControl(t,e={}){let i=this._find(t);i&&i._registerOnCollectionChange(()=>{}),delete this.controls[t],this.updateValueAndValidity({emitEvent:e.emitEvent}),this._onCollectionChange()}setControl(t,e,i={}){let r=this._find(t);r&&r._registerOnCollectionChange(()=>{}),delete this.controls[t],e&&this.registerControl(t,e),this.updateValueAndValidity({emitEvent:i.emitEvent}),this._onCollectionChange()}contains(t){return this._find(t)?.enabled===!0}setValue(t,e={}){io$1(()=>{ot$1(this,!0,t),Object.keys(t).forEach(i=>{rt$1(this,!0,i),this.controls[i].setValue(t[i],{onlySelf:!0,emitEvent:e.emitEvent})}),this.updateValueAndValidity(e)})}patchValue(t,e={}){t!=null&&(Object.keys(t).forEach(i=>{let r=this._find(i);r&&r.patchValue(t[i],{onlySelf:!0,emitEvent:e.emitEvent})}),this.updateValueAndValidity(e))}reset(t={},e={}){this._forEachChild((i,r)=>{i.reset(t?t[r]:null,J$4(M$2({},e),{onlySelf:!0}))}),this._updatePristine(e,this),this._updateTouched(e,this),this.updateValueAndValidity(e),e?.emitEvent!==!1&&this._events.next(new A(this))}getRawValue(){return this._reduceChildren({},(t,e,i)=>(t[i]=e.getRawValue(),t))}_syncPendingControls(){let t=this._reduceChildren(!1,(e,i)=>i._syncPendingControls()?!0:e);return t&&this.updateValueAndValidity({onlySelf:!0}),t}_forEachChild(t){Object.keys(this.controls).forEach(e=>{let i=this.controls[e];i&&t(i,e)})}_setUpControls(){this._forEachChild(t=>{t.setParent(this),t._registerOnCollectionChange(this._onCollectionChange)})}_updateValue(){this.value=this._reduceValue()}_anyControls(t){for(let[e,i]of Object.entries(this.controls))if(this.contains(e)&&t(i))return!0;return!1}_reduceValue(){return this._reduceChildren({},(e,i,r)=>((i.enabled||this.disabled)&&(e[r]=i.value),e))}_reduceChildren(t,e){let i=t;return this._forEachChild((r,o)=>{i=e(i,r,o)}),i}_allControlsDisabled(){for(let t of Object.keys(this.controls))if(this.controls[t].enabled)return!1;return Object.keys(this.controls).length>0||this.disabled}_find(t){return st(this.controls,t)?this.controls[t]:null}};var fe$2=class extends w{};var Zt$1={provide:c,useExisting:Ts(()=>Xt$1)};var P=Promise.resolve();var Xt$1=(()=>{class n extends c{callSetDisabledState;get submitted(){return io$1(this.submittedReactive)}_submitted=mC(()=>this.submittedReactive());submittedReactive=Lt$3(!1);_directives=new Set;form;ngSubmit=new je$3;options;constructor(e,i,r){super(),this.callSetDisabledState=r,this.form=new w({},ve(e),_e(i))}ngAfterViewInit(){this._setUpdateStrategy()}get formDirective(){return this}get control(){return this.form}get path(){return[]}get controls(){return this.form.controls}addControl(e){P.then(()=>{e.control=this._findContainer(e.path).registerControl(e.name,e.control),e._setupWithForm(this.callSetDisabledState),e.control.updateValueAndValidity({emitEvent:!1}),this._directives.add(e)})}getControl(e){return this.form.get(e.path)}removeControl(e){P.then(()=>{this._findContainer(e.path)?.removeControl(e.name),this._directives.delete(e)})}addFormGroup(e){P.then(()=>{let i=this._findContainer(e.path),r=new w({});ct(r,e),i.registerControl(e.name,r),r.updateValueAndValidity({emitEvent:!1})})}removeFormGroup(e){P.then(()=>{this._findContainer(e.path)?.removeControl?.(e.name)})}getFormGroup(e){return this.form.get(e.path)}updateModel(e,i){P.then(()=>{this.form.get(e.path).setValue(i)})}setValue(e){this.control.setValue(e)}onSubmit(e){return this.submittedReactive.set(!0),ft(this.form,this._directives),this.ngSubmit.emit(e),this.form._events.next(new X$1(this.control)),e?.target?.method===`dialog`}onReset(){this.resetForm()}resetForm(e=void 0){this.form.reset(e),this.submittedReactive.set(!1)}_setUpdateStrategy(){this.options&&this.options.updateOn!=null&&(this.form._updateOn=this.options.updateOn)}_findContainer(e){return e.pop(),e.length?this.form.get(e):this.form}static ɵfac=function(i){return new(i||n)(Ue$3(m,10),Ue$3(N,10),Ue$3(T,8))};static ɵdir=Oe$1({type:n,selectors:[[`form`,3,`ngNoForm`,``,3,`formGroup`,``,3,`formArray`,``],[`ng-form`],[``,`ngForm`,``]],hostBindings:function(i,r){i&1&&Ry(`submit`,function(a){return r.onSubmit(a)})(`reset`,function(){return r.onReset()})},inputs:{options:[0,`ngFormOptions`,`options`]},outputs:{ngSubmit:`ngSubmit`},exportAs:[`ngForm`],standalone:!1,features:[nv([Zt$1]),ro$1]})}return n})();function Be(n,t){let e=n.indexOf(t);e>-1&&n.splice(e,1)}function Ue$1(n){return typeof n==`object`&&n!==null&&Object.keys(n).length===2&&`value`in n&&`disabled`in n}var W$1=class extends F{defaultValue=null;_onChange=[];_pendingValue;_pendingChange=!1;constructor(t=null,e,i){super(ye(e),Ce$1(i,e)),this._applyFormState(t),this._setUpdateStrategy(e),this._initObservables(),this.updateValueAndValidity({onlySelf:!0,emitEvent:!!this.asyncValidator}),te(e)&&(e.nonNullable||e.initialValueIsDefault)&&(Ue$1(t)?this.defaultValue=t.value:this.defaultValue=t)}setValue(t,e={}){io$1(()=>{this.value=this._pendingValue=t,this._onChange.length&&e.emitModelToViewChange!==!1&&this._onChange.forEach(i=>i(this.value,e.emitViewToModelChange!==!1)),this.updateValueAndValidity(e)})}patchValue(t,e={}){this.setValue(t,e)}reset(t=this.defaultValue,e={}){this._applyFormState(t),this.markAsPristine(e),this.markAsUntouched(e),this.setValue(this.value,e),e.overwriteDefaultValue&&(this.defaultValue=this.value),this._pendingChange=!1,e?.emitEvent!==!1&&this._events.next(new A(this))}_updateValue(){}_anyControls(t){return!1}_allControlsDisabled(){return this.disabled}registerOnChange(t){this._onChange.push(t)}_unregisterOnChange(t){Be(this._onChange,t)}registerOnDisabledChange(t){this._onDisabledChange.push(t)}_unregisterOnDisabledChange(t){Be(this._onDisabledChange,t)}_forEachChild(t){}_syncPendingControls(){return this.updateOn===`submit`&&(this._pendingDirty&&this.markAsDirty(),this._pendingTouched&&this.markAsTouched(),this._pendingChange)?(this.setValue(this._pendingValue,{onlySelf:!0,emitModelToViewChange:!1}),!0):!1}_applyFormState(t){Ue$1(t)?(this.value=this._pendingValue=t.value,t.disabled?this.disable({onlySelf:!0,emitEvent:!1}):this.enable({onlySelf:!0,emitEvent:!1})):this.value=this._pendingValue=t}};var Yt$1=n=>n instanceof W$1;var Kt$1=(()=>{class n extends c{_parent;ngOnInit(){this._checkParentType(),this.formDirective.addFormGroup(this)}ngOnDestroy(){this.formDirective?.removeFormGroup(this)}get control(){return this.formDirective.getFormGroup(this)}get path(){return De(this.name==null?this.name:this.name.toString(),this._parent)}get formDirective(){return this._parent?this._parent.formDirective:null}_checkParentType(){}static ɵfac=(()=>{let e;return function(r){return(e||(e=Bm(n)))(r||n)}})();static ɵdir=Oe$1({type:n,standalone:!1,features:[ro$1]})}return n})();var pt$1=(()=>{class n extends c{callSetDisabledState;get submitted(){return io$1(this._submittedReactive)}set submitted(e){this._submittedReactive.set(e)}_submitted=mC(()=>this._submittedReactive());_submittedReactive=Lt$3(!1);_oldForm;_onCollectionChange=()=>this._updateDomValue();directives=[];constructor(e,i,r){super(),this.callSetDisabledState=r,this._setValidators(e),this._setAsyncValidators(i)}ngOnChanges(e){this.onChanges(e)}ngOnDestroy(){this.onDestroy()}onChanges(e){this._checkFormPresent(),Object.hasOwn(e,`form`)&&(this._updateValidators(),this._updateDomValue(),this._updateRegistrations(),this._oldForm=this.form)}onDestroy(){this.form&&(J(this.form,this),this.form._onCollectionChange===this._onCollectionChange&&this.form._registerOnCollectionChange(()=>{}))}get formDirective(){return this}get path(){return[]}addControl(e){let i=this.form.get(e.path);return e._setupWithForm(i,this.callSetDisabledState),i.updateValueAndValidity({emitEvent:!1}),this.directives.push(e),i}getControl(e){return this.form.get(e.path)}removeControl(e){Y(e.control||null,e,!1),zt$2(this.directives,e)}addFormGroup(e){this._setUpFormContainer(e)}removeFormGroup(e){this._cleanUpFormContainer(e)}getFormGroup(e){return this.form.get(e.path)}getFormArray(e){return this.form.get(e.path)}addFormArray(e){this._setUpFormContainer(e)}removeFormArray(e){this._cleanUpFormContainer(e)}updateModel(e,i){this.form.get(e.path).setValue(i)}onReset(){this.resetForm()}resetForm(e=void 0,i={}){this.form.reset(e,i),this._submittedReactive.set(!1)}onSubmit(e){return this.submitted=!0,ft(this.form,this.directives),this.ngSubmit.emit(e),this.form._events.next(new X$1(this.control)),e?.target?.method===`dialog`}_updateDomValue(){this.directives.forEach(e=>{let i=e.control,r=this.form.get(e.path);i!==r&&(Y(i||null,e),Yt$1(r)&&e._setupWithForm(r,this.callSetDisabledState))}),this.form._updateTreeValidity({emitEvent:!1})}_setUpFormContainer(e){let i=this.form.get(e.path);ct(i,e),i.updateValueAndValidity({emitEvent:!1})}_cleanUpFormContainer(e){let i=this.form?.get(e.path);i&&Wt$1(i,e)&&i.updateValueAndValidity({emitEvent:!1})}_updateRegistrations(){this.form._registerOnCollectionChange(this._onCollectionChange),this._oldForm?._registerOnCollectionChange(()=>{})}_updateValidators(){be(this.form,this),this._oldForm&&J(this._oldForm,this)}_checkFormPresent(){this.form}static ɵfac=function(i){return new(i||n)(Ue$3(m,10),Ue$3(N,10),Ue$3(T,8))};static ɵdir=Oe$1({type:n,features:[ro$1,ri$1]})}return n})();var Jt$1={provide:c,useExisting:Ts(()=>Qt$1)};var Qt$1=(()=>{class n extends pt$1{form=null;ngSubmit=new je$3;get control(){return this.form}static ɵfac=(()=>{let e;return function(r){return(e||(e=Bm(n)))(r||n)}})();static ɵdir=Oe$1({type:n,selectors:[[``,`formGroup`,``]],hostBindings:function(i,r){i&1&&Ry(`submit`,function(a){return r.onSubmit(a)})(`reset`,function(){return r.onReset()})},inputs:{form:[0,`formGroup`,`form`]},outputs:{ngSubmit:`ngSubmit`},exportAs:[`ngForm`],standalone:!1,features:[nv([Jt$1]),ro$1]})}return n})();var On=(()=>{class n{static ɵfac=function(i){return new(i||n)};static ɵdir=Oe$1({type:n,selectors:[[`form`,3,`ngNoForm`,``,3,`ngNativeValidate`,``]],hostAttrs:[`novalidate`,``],standalone:!1})}return n})();var en$1={provide:ee,useExisting:Ts(()=>tn$1),multi:!0};var tn$1=(()=>{class n extends We$1{writeValue(e){let i=e??``;this.setProperty(`value`,i)}registerOnChange(e){this.onChange=i=>{e(i==``?null:parseFloat(i))}}static ɵfac=(()=>{let e;return function(r){return(e||(e=Bm(n)))(r||n)}})();static ɵdir=Oe$1({type:n,selectors:[[`input`,`type`,`number`,`formControlName`,``,3,`ngNoCva`,``],[`input`,`type`,`number`,`formControl`,``,3,`ngNoCva`,``],[`input`,`type`,`number`,`ngModel`,``,3,`ngNoCva`,``]],hostBindings:function(i,r){i&1&&Ry(`input`,function(a){return r.onChange(a.target.value)})(`blur`,function(){return r.onTouched()})},standalone:!1,features:[nv([en$1]),ro$1]})}return n})();var ge=class extends F{constructor(t,e,i){super(ye(e),Ce$1(i,e)),this.controls=t,this._initObservables(),this._setUpdateStrategy(e),this._setUpControls(),this.updateValueAndValidity({onlySelf:!0,emitEvent:!!this.asyncValidator})}controls;at(t){return this.controls[this._adjustIndex(t)]}push(t,e={}){Array.isArray(t)?t.forEach(i=>{this.controls.push(i),this._registerControl(i)}):(this.controls.push(t),this._registerControl(t)),this.updateValueAndValidity({emitEvent:e.emitEvent}),this._onCollectionChange()}insert(t,e,i={}){this.controls.splice(t,0,e),this._registerControl(e),this.updateValueAndValidity({emitEvent:i.emitEvent})}removeAt(t,e={}){let i=this._adjustIndex(t);i<0&&(i=0),this.controls[i]&&this.controls[i]._registerOnCollectionChange(()=>{}),this.controls.splice(i,1),this.updateValueAndValidity({emitEvent:e.emitEvent})}setControl(t,e,i={}){let r=this._adjustIndex(t);r<0&&(r=0),this.controls[r]&&this.controls[r]._registerOnCollectionChange(()=>{}),this.controls.splice(r,1),e&&(this.controls.splice(r,0,e),this._registerControl(e)),this.updateValueAndValidity({emitEvent:i.emitEvent}),this._onCollectionChange()}get length(){return this.controls.length}setValue(t,e={}){io$1(()=>{ot$1(this,!1,t),t.forEach((i,r)=>{rt$1(this,!1,r),this.at(r).setValue(i,{onlySelf:!0,emitEvent:e.emitEvent})}),this.updateValueAndValidity(e)})}patchValue(t,e={}){t!=null&&(t.forEach((i,r)=>{this.at(r)&&this.at(r).patchValue(i,{onlySelf:!0,emitEvent:e.emitEvent})}),this.updateValueAndValidity(e))}reset(t=[],e={}){this._forEachChild((i,r)=>{i.reset(t[r],J$4(M$2({},e),{onlySelf:!0}))}),this._updatePristine(e,this),this._updateTouched(e,this),this.updateValueAndValidity(e),e?.emitEvent!==!1&&this._events.next(new A(this))}getRawValue(){return this.controls.map(t=>t.getRawValue())}clear(t={}){this.controls.length<1||(this._forEachChild(e=>e._registerOnCollectionChange(()=>{})),this.controls.splice(0),this.updateValueAndValidity({emitEvent:t.emitEvent}))}_adjustIndex(t){return t<0?t+this.length:t}_syncPendingControls(){let t=this.controls.reduce((e,i)=>i._syncPendingControls()?!0:e,!1);return t&&this.updateValueAndValidity({onlySelf:!0}),t}_forEachChild(t){this.controls.forEach((e,i)=>{t(e,i)})}_updateValue(){this.value=this.controls.filter(t=>t.enabled||this.disabled).map(t=>t.value)}_anyControls(t){return this.controls.some(e=>e.enabled&&t(e))}_setUpControls(){this._forEachChild(t=>this._registerControl(t))}_allControlsDisabled(){for(let t of this.controls)if(t.enabled)return!1;return this.controls.length>0||this.disabled}_registerControl(t){t.setParent(this),t._registerOnCollectionChange(this._onCollectionChange)}_find(t){return this.at(t)??null}};var Ae=new v(``);var nn$1={provide:C,useExisting:Ts(()=>rn$1)};var rn$1=(()=>{class n extends C{_ngModelWarningConfig;callSetDisabledState;viewModel;form;set isDisabled(e){}model;update=new je$3;static _ngModelWarningSentOnce=!1;_ngModelWarningSent=!1;constructor(e,i,r,o,a,ie,re){super(re,ie,r),this._ngModelWarningConfig=o,this.callSetDisabledState=a,this._setValidators(e),this._setAsyncValidators(i)}ngOnChanges(e){if(this._isControlChanged(e)){let i=e.form.previousValue;i&&(Y(i,this,!1),this.removeParseErrorsValidator(i)),this.isCustomControlBased?this.setupCustomControl():(this.valueAccessor??=this.selectedValueAccessor,ut$1(this.form,this,this.callSetDisabledState)),this.form.updateValueAndValidity({emitEvent:!1})}ht$1(e,this.viewModel)&&(this.form.setValue(this.model),this.viewModel=this.model)}ngOnDestroy(){this.form&&Y(this.form,this,!1)}get path(){return[]}get control(){return this.form}viewToModelUpdate(e){this.viewModel=e,this.update.emit(e)}_isControlChanged(e){return Object.hasOwn(e,`form`)}ɵngControlCreate(e){super.ngControlCreate(e)}ɵngControlUpdate(e){super.ngControlUpdate(e,!0)}static ɵfac=function(i){return new(i||n)(Ue$3(m,10),Ue$3(N,10),Ue$3(ee,10),Ue$3(Ae,8),Ue$3(T,8),Ue$3(bn$1,8),Ue$3(K$4,8))};static ɵdir=Oe$1({type:n,selectors:[[``,`formControl`,``]],inputs:{form:[0,`formControl`,`form`],isDisabled:[0,`disabled`,`isDisabled`],model:[0,`ngModel`,`model`]},outputs:{update:`ngModelChange`},exportAs:[`ngForm`],standalone:!1,features:[nv([nn$1,gt$1]),ro$1,ri$1,vS(null)]})}return n})();var on$1={provide:c,useExisting:Ts(()=>mt)};var mt=(()=>{class n extends Kt$1{name=null;constructor(e,i,r){super(),this._parent=e,this._setValidators(i),this._setAsyncValidators(r)}_checkParentType(){_t$2(this._parent)}static ɵfac=function(i){return new(i||n)(Ue$3(c,13),Ue$3(m,10),Ue$3(N,10))};static ɵdir=Oe$1({type:n,selectors:[[``,`formGroupName`,``]],inputs:{name:[0,`formGroupName`,`name`]},standalone:!1,features:[nv([on$1]),ro$1]})}return n})();var sn$1={provide:c,useExisting:Ts(()=>vt$1)};var vt$1=(()=>{class n extends c{_parent;name=null;constructor(e,i,r){super(),this._parent=e,this._setValidators(i),this._setAsyncValidators(r)}ngOnInit(){_t$2(this._parent),this.formDirective.addFormArray(this)}ngOnDestroy(){this.formDirective?.removeFormArray(this)}get control(){return this.formDirective.getFormArray(this)}get formDirective(){return this._parent?this._parent.formDirective:null}get path(){return De(this.name==null?this.name:this.name.toString(),this._parent)}static ɵfac=function(i){return new(i||n)(Ue$3(c,13),Ue$3(m,10),Ue$3(N,10))};static ɵdir=Oe$1({type:n,selectors:[[``,`formArrayName`,``]],inputs:{name:[0,`formArrayName`,`name`]},standalone:!1,features:[nv([sn$1]),ro$1]})}return n})();function _t$2(n){return!(n instanceof mt)&&!(n instanceof pt$1)&&!(n instanceof vt$1)}var an$1={provide:C,useExisting:Ts(()=>ln$1)};var ln$1=(()=>{class n extends C{_ngModelWarningConfig;_added=!1;viewModel;control;name=null;set isDisabled(e){}model;update=new je$3;static _ngModelWarningSentOnce=!1;_ngModelWarningSent=!1;constructor(e,i,r,o,a,ie,re){super(re,ie,o),this._ngModelWarningConfig=a,this._parent=e,this._setValidators(i),this._setAsyncValidators(r)}_setupWithForm(e,i){this.control=e,this.isCustomControlBased?this.setupCustomControl():(this.valueAccessor??=this.selectedValueAccessor,ut$1(e,this,i))}ngOnChanges(e){this._added||this._setUpControl(),ht$1(e,this.viewModel)&&(this.viewModel=this.model,this.formDirective.updateModel(this,this.model))}ngOnDestroy(){this.formDirective?.removeControl(this)}viewToModelUpdate(e){this.viewModel=e,this.update.emit(e)}get path(){return De(this.name==null?this.name:this.name.toString(),this._parent)}get formDirective(){return this._parent?this._parent.formDirective:null}_setUpControl(){this.control=this.formDirective.addControl(this),this._added=!0}ɵngControlCreate(e){super.ngControlCreate(e)}ɵngControlUpdate(e){this.isCustomControlBased&&(this._added||this._setUpControl(),super.ngControlUpdate(e,!0))}static ɵfac=function(i){return new(i||n)(Ue$3(c,13),Ue$3(m,10),Ue$3(N,10),Ue$3(ee,10),Ue$3(Ae,8),Ue$3(bn$1,8),Ue$3(K$4,8))};static ɵdir=Oe$1({type:n,selectors:[[``,`formControlName`,``]],inputs:{name:[0,`formControlName`,`name`],isDisabled:[0,`disabled`,`isDisabled`],model:[0,`ngModel`,`model`]},outputs:{update:`ngModelChange`},standalone:!1,features:[nv([an$1,gt$1]),ro$1,ri$1,vS(null)]})}return n})();var yt$1=(()=>{class n{static ɵfac=function(i){return new(i||n)};static ɵmod=Re$1({type:n});static ɵinj=_e$2({})}return n})();function He(n){return!!n&&(n.asyncValidators!==void 0||n.validators!==void 0||n.updateOn!==void 0)}var xn=(()=>{class n{useNonNullable=!1;get nonNullable(){let e=new n;return e.useNonNullable=!0,e}group(e,i=null){let r=this._reduceControls(e),o={};return He(i)?o=i:i!==null&&(o.validators=i.validator,o.asyncValidators=i.asyncValidator),new w(r,o)}record(e,i=null){return new fe$2(this._reduceControls(e),i)}control(e,i,r){let o={};return this.useNonNullable?(He(i)?o=i:(o.validators=i,o.asyncValidators=r),new W$1(e,J$4(M$2({},o),{nonNullable:!0}))):new W$1(e,i,r)}array(e,i,r){return new ge(e.map(a=>this._createControl(a)),i,r)}_reduceControls(e){let i={};return Object.keys(e).forEach(r=>{i[r]=this._createControl(e[r])}),i}_createControl(e){if(e instanceof W$1)return e;if(e instanceof F)return e;if(Array.isArray(e)){let i=e[0],r=e.length>1?e[1]:null,o=e.length>2?e[2]:null;return this.control(i,r,o)}else return this.control(e)}static ɵfac=function(i){return new(i||n)};static ɵprov=F$3({token:n,factory:n.ɵfac})}return n})();var Rn$1=(()=>{class n{static withConfig(e){return{ngModule:n,providers:[{provide:T,useValue:e.callSetDisabledState??ne}]}}static ɵfac=function(i){return new(i||n)};static ɵmod=Re$1({type:n});static ɵinj=_e$2({imports:[yt$1]})}return n})();var Pn=(()=>{class n{static withConfig(e){return{ngModule:n,providers:[{provide:Ae,useValue:e.warnOnNgModelWithFormControl??`always`},{provide:T,useValue:e.callSetDisabledState??ne}]}}static ɵfac=function(i){return new(i||n)};static ɵmod=Re$1({type:n});static ɵinj=_e$2({imports:[yt$1]})}return n})();var le$1=class{_box;_destroyed=new $$2;_resizeSubject=new $$2;_resizeObserver;_elementObservables=new Map;constructor(a){this._box=a,typeof ResizeObserver<`u`&&(this._resizeObserver=new ResizeObserver(e=>this._resizeSubject.next(e)))}observe(a){return this._elementObservables.has(a)||this._elementObservables.set(a,new N$2(e=>{let t=this._resizeSubject.subscribe(e);return this._resizeObserver?.observe(a,{box:this._box}),()=>{this._resizeObserver?.unobserve(a),t.unsubscribe(),this._elementObservables.delete(a)}}).pipe(dt$2(e=>e.some(t=>t.target===a)),HD({bufferSize:1,refCount:!0}),Do$1(this._destroyed))),this._elementObservables.get(a)}destroy(){this._destroyed.next(),this._destroyed.complete(),this._resizeSubject.complete(),this._elementObservables.clear()}};var je=(()=>{class i{_cleanupErrorListener;_observers=new Map;_ngZone=h$1(j$3);constructor(){}ngOnDestroy(){for(let[,e]of this._observers)e.destroy();this._observers.clear(),this._cleanupErrorListener?.()}observe(e,t){let n=t?.box||`content-box`;return this._observers.has(n)||this._observers.set(n,new le$1(n)),this._observers.get(n).observe(e)}static ɵfac=function(t){return new(t||i)};static ɵprov=F$3({token:i,factory:i.ɵfac})}return i})();var ut=[`notch`];var ht=[`*`];var qe=[`iconPrefixContainer`];var Ue=[`textPrefixContainer`];var Ge=[`iconSuffixContainer`];var We=[`textSuffixContainer`];var pt=[`textField`];var _t$1=[`*`,[[`mat-label`]],[[``,`matPrefix`,``],[``,`matIconPrefix`,``]],[[``,`matTextPrefix`,``]],[[``,`matTextSuffix`,``]],[[``,`matSuffix`,``],[``,`matIconSuffix`,``]],[[`mat-error`],[``,`matError`,``]],[[`mat-hint`,3,`align`,`end`]],[[`mat-hint`,`align`,`end`]]];var gt=[`*`,`mat-label`,`[matPrefix], [matIconPrefix]`,`[matTextPrefix]`,`[matTextSuffix]`,`[matSuffix], [matIconSuffix]`,`mat-error, [matError]`,`mat-hint:not([align='end'])`,`mat-hint[align='end']`];function bt(i,a){i&1&&Cy(0,`span`,21)}function vt(i,a){if(i&1&&(Ea(0,`label`,20),Ht$4(1,1),di$1(2,bt,1,0,`span`,21),Ld()),i&2){let e=bT(2);Ty(`floating`,e._shouldLabelFloat())(`monitorResize`,e._hasOutline())(`id`,e._labelId),li$1(`for`,e._control.disableAutomaticLabeling?null:e._control.id),si$1(2),fi$1(!e.hideRequiredMarker&&e._control.required?2:-1)}}function xt$1(i,a){if(i&1&&di$1(0,vt,3,5,`label`,20),i&2)fi$1(bT()._hasFloatingLabel()?0:-1)}function yt(i,a){i&1&&Cy(0,`div`,7)}function St$1(i,a){}function Nt$1(i,a){if(i&1&&gy(0,St$1,0,0,`ng-template`,13),i&2){bT(2);Ty(`ngTemplateOutlet`,ST(1))}}function Ft$1(i,a){if(i&1&&(Ea(0,`div`,9),di$1(1,Nt$1,1,1,null,13),Ld()),i&2){let e=bT();Ty(`matFormFieldNotchedOutlineOpen`,e._shouldLabelFloat()),si$1(),fi$1(e._forceDisplayInfixLabel()?-1:1)}}function Ct$1(i,a){i&1&&(Ea(0,`div`,10,2),Ht$4(2,2),Ld())}function wt$1(i,a){i&1&&(Ea(0,`div`,11,3),Ht$4(2,3),Ld())}function Et$1(i,a){}function Mt$1(i,a){if(i&1&&gy(0,Et$1,0,0,`ng-template`,13),i&2){bT();Ty(`ngTemplateOutlet`,ST(1))}}function Tt(i,a){i&1&&(Ea(0,`div`,14,4),Ht$4(2,4),Ld())}function Rt$1(i,a){i&1&&(Ea(0,`div`,15,5),Ht$4(2,5),Ld())}function Dt(i,a){i&1&&Cy(0,`div`,16)}function At$1(i,a){i&1&&(Ea(0,`div`,18),Ht$4(1,6),Ld())}function It$1(i,a){if(i&1&&(Ea(0,`mat-hint`,22),WT(1),Ld()),i&2){let e=bT(2);Ty(`id`,e._hintLabelId),si$1(),qy(e.hintLabel)}}function Lt$1(i,a){if(i&1&&(Ea(0,`div`,19),di$1(1,It$1,2,2,`mat-hint`,22),Ht$4(2,7),Cy(3,`div`,23),Ht$4(4,8),Ld()),i&2){let e=bT();si$1(),fi$1(e.hintLabel?1:-1)}}var de$1=(()=>{class i{static ɵfac=function(t){return new(t||i)};static ɵdir=Oe$1({type:i,selectors:[[`mat-label`]]})}return i})();var Je=new v(`MatError`);var kt$1=(()=>{class i{id=h$1(Rf).getId(`mat-mdc-error-`);static ɵfac=function(t){return new(t||i)};static ɵdir=Oe$1({type:i,selectors:[[`mat-error`],[``,`matError`,``]],hostAttrs:[1,`mat-mdc-form-field-error`,`mat-mdc-form-field-bottom-align`],hostVars:1,hostBindings:function(t,n){t&2&&xy(`id`,n.id)},inputs:{id:`id`},features:[nv([{provide:Je,useExisting:i}])]})}return i})();var se=(()=>{class i{align=`start`;id=h$1(Rf).getId(`mat-mdc-hint-`);static ɵfac=function(t){return new(t||i)};static ɵdir=Oe$1({type:i,selectors:[[`mat-hint`]],hostAttrs:[1,`mat-mdc-form-field-hint`,`mat-mdc-form-field-bottom-align`],hostVars:4,hostBindings:function(t,n){t&2&&(xy(`id`,n.id),li$1(`align`,null),In$2(`mat-mdc-form-field-hint-end`,n.align===`end`))},inputs:{align:`align`,id:`id`}})}return i})();var Ot=new v(`MatPrefix`);var et=new v(`MatSuffix`);var zt$1=(()=>{class i{set _isTextSelector(e){this._isText=!0}_isText=!1;static ɵfac=function(t){return new(t||i)};static ɵdir=Oe$1({type:i,selectors:[[``,`matSuffix`,``],[``,`matIconSuffix`,``],[``,`matTextSuffix`,``]],inputs:{_isTextSelector:[0,`matTextSuffix`,`_isTextSelector`]},features:[nv([{provide:et,useExisting:i}])]})}return i})();var tt=new v(`FloatingLabelParent`);var $e=(()=>{class i{_elementRef=h$1(fe$5);get floating(){return this._floating}set floating(e){this._floating=e,this.monitorResize&&this._handleResize()}_floating=!1;get monitorResize(){return this._monitorResize}set monitorResize(e){this._monitorResize=e,this._monitorResize?this._subscribeToResize():this._resizeSubscription.unsubscribe()}_monitorResize=!1;_resizeObserver=h$1(je);_ngZone=h$1(j$3);_parent=h$1(tt);_resizeSubscription=new Z$4;ngOnDestroy(){this._resizeSubscription.unsubscribe()}getWidth(){return Pt$1(this._elementRef.nativeElement)}get element(){return this._elementRef.nativeElement}_handleResize(){setTimeout(()=>this._parent._handleLabelResized())}_subscribeToResize(){this._resizeSubscription.unsubscribe(),this._ngZone.runOutsideAngular(()=>{this._resizeSubscription=this._resizeObserver.observe(this._elementRef.nativeElement,{box:`border-box`}).subscribe(()=>this._handleResize())})}static ɵfac=function(t){return new(t||i)};static ɵdir=Oe$1({type:i,selectors:[[`label`,`matFormFieldFloatingLabel`,``]],hostAttrs:[1,`mdc-floating-label`,`mat-mdc-floating-label`],hostVars:2,hostBindings:function(t,n){t&2&&In$2(`mdc-floating-label--float-above`,n.floating)},inputs:{floating:`floating`,monitorResize:`monitorResize`}})}return i})();function Pt$1(i){let a=i;if(a.offsetParent!==null)return a.scrollWidth;let e=a.cloneNode(!0);e.style.setProperty(`position`,`absolute`),e.style.setProperty(`transform`,`translate(-9999px, -9999px)`),document.documentElement.appendChild(e);let t=e.scrollWidth;return e.remove(),t}var Ze=`mdc-line-ripple--active`;var Q=`mdc-line-ripple--deactivating`;var Qe=(()=>{class i{_elementRef=h$1(fe$5);_cleanupTransitionEnd;constructor(){let e=h$1(j$3),t=h$1(bn$1);e.runOutsideAngular(()=>{this._cleanupTransitionEnd=t.listen(this._elementRef.nativeElement,`transitionend`,this._handleTransitionEnd)})}activate(){let e=this._elementRef.nativeElement.classList;e.remove(Q),e.add(Ze)}deactivate(){this._elementRef.nativeElement.classList.add(Q)}_handleTransitionEnd=e=>{let t=this._elementRef.nativeElement.classList,n=t.contains(Q);e.propertyName===`opacity`&&n&&t.remove(Ze,Q)};ngOnDestroy(){this._cleanupTransitionEnd()}static ɵfac=function(t){return new(t||i)};static ɵdir=Oe$1({type:i,selectors:[[`div`,`matFormFieldLineRipple`,``]],hostAttrs:[1,`mdc-line-ripple`]})}return i})();var Xe=(()=>{class i{_elementRef=h$1(fe$5);_ngZone=h$1(j$3);open=!1;_notch;ngAfterViewInit(){let e=this._elementRef.nativeElement,t=e.querySelector(`.mdc-floating-label`);t?(e.classList.add(`mdc-notched-outline--upgraded`),typeof requestAnimationFrame==`function`&&(t.style.transitionDuration=`0s`,this._ngZone.runOutsideAngular(()=>{requestAnimationFrame(()=>t.style.transitionDuration=``)}))):e.classList.add(`mdc-notched-outline--no-label`)}_setNotchWidth(e){let t=this._notch.nativeElement;!this.open||!e?t.style.width=``:t.style.width=`calc(${e}px * var(--mat-mdc-form-field-floating-label-scale, 0.75) + 9px)`}_setMaxWidth(e){this._notch.nativeElement.style.setProperty(`--mat-form-field-notch-max-width`,`calc(100% - ${e}px)`)}static ɵfac=function(t){return new(t||i)};static ɵcmp=it$4({type:i,selectors:[[`div`,`matFormFieldNotchedOutline`,``]],viewQuery:function(t,n){if(t&1&&Ly(ut,5),t&2){let r;_T(r=IT())&&(n._notch=r.first)}},hostAttrs:[1,`mdc-notched-outline`],hostVars:2,hostBindings:function(t,n){t&2&&In$2(`mdc-notched-outline--notched`,n.open)},inputs:{open:[0,`matFormFieldNotchedOutlineOpen`,`open`]},ngContentSelectors:ht,decls:5,vars:0,consts:[[`notch`,``],[1,`mat-mdc-notch-piece`,`mdc-notched-outline__leading`],[1,`mat-mdc-notch-piece`,`mdc-notched-outline__notch`],[1,`mat-mdc-notch-piece`,`mdc-notched-outline__trailing`]],template:function(t,n){t&1&&(hi$1(),_n$1(0,`div`,1),Dn$1(1,`div`,2,0),Ht$4(3),En$1(),_n$1(4,`div`,3))},encapsulation:2})}return i})();var ce$1=(()=>{class i{value=null;stateChanges;id;placeholder;ngControl=null;focused=!1;empty=!1;shouldLabelFloat=!1;required=!1;disabled=!1;errorState=!1;controlType;autofilled;userAriaDescribedBy;disableAutomaticLabeling;describedByIds;static ɵfac=function(t){return new(t||i)};static ɵdir=Oe$1({type:i})}return i})();var fe$1=new v(`MatFormField`);var Vt$1=new v(`MAT_FORM_FIELD_DEFAULT_OPTIONS`);var Ye=`fill`;var Bt$1=`auto`;var Ke=`fixed`;var Ht$1=`translateY(-50%)`;var it=(()=>{class i{_elementRef=h$1(fe$5);_changeDetectorRef=h$1(bv);_platform=h$1(ye$2);_idGenerator=h$1(Rf);_ngZone=h$1(j$3);_defaults=h$1(Vt$1,{optional:!0});_currentDirection;_textField;_iconPrefixContainer;_textPrefixContainer;_iconSuffixContainer;_textSuffixContainer;_floatingLabel;_notchedOutline;_lineRipple;_iconPrefixContainerSignal=yU(`iconPrefixContainer`);_textPrefixContainerSignal=yU(`textPrefixContainer`);_iconSuffixContainerSignal=yU(`iconSuffixContainer`);_textSuffixContainerSignal=yU(`textSuffixContainer`);_prefixSuffixContainers=mC(()=>[this._iconPrefixContainerSignal(),this._textPrefixContainerSignal(),this._iconSuffixContainerSignal(),this._textSuffixContainerSignal()].map(e=>e?.nativeElement).filter(e=>e!==void 0));_formFieldControl;_prefixChildren;_suffixChildren;_errorChildren;_hintChildren;_labelChild=vU(de$1);get hideRequiredMarker(){return this._hideRequiredMarker}set hideRequiredMarker(e){this._hideRequiredMarker=lG(e)}_hideRequiredMarker=!1;color=`primary`;get floatLabel(){return this._floatLabel||this._defaults?.floatLabel||Bt$1}set floatLabel(e){e!==this._floatLabel&&(this._floatLabel=e,this._changeDetectorRef.markForCheck())}_floatLabel;get appearance(){return this._appearanceSignal()}set appearance(e){let t=e||this._defaults?.appearance||Ye;this._appearanceSignal.set(t)}_appearanceSignal=Lt$3(Ye);get subscriptSizing(){return this._subscriptSizing||this._defaults?.subscriptSizing||Ke}set subscriptSizing(e){this._subscriptSizing=e||this._defaults?.subscriptSizing||Ke}_subscriptSizing=null;get hintLabel(){return this._hintLabel}set hintLabel(e){this._hintLabel=e,this._processHints()}_hintLabel=``;_hasIconPrefix=!1;_hasTextPrefix=!1;_hasIconSuffix=!1;_hasTextSuffix=!1;_labelId=this._idGenerator.getId(`mat-mdc-form-field-label-`);_hintLabelId=this._idGenerator.getId(`mat-mdc-hint-`);_describedByIds;get _control(){return this._explicitFormFieldControl||this._formFieldControl}set _control(e){this._explicitFormFieldControl=e}_destroyed=new $$2;_isFocused=null;_explicitFormFieldControl;_previousControl=null;_previousControlValidatorFn=null;_stateChanges;_valueChanges;_describedByChanges;_outlineLabelOffsetResizeObserver=null;_animationsDisabled=lo$1();constructor(){let e=this._defaults,t=h$1(ax);e&&(e.appearance&&(this.appearance=e.appearance),this._hideRequiredMarker=!!e?.hideRequiredMarker,e.color&&(this.color=e.color)),Ys(()=>this._currentDirection=t.valueSignal()),this._syncOutlineLabelOffset()}ngAfterViewInit(){this._updateFocusState(),this._animationsDisabled||this._ngZone.runOutsideAngular(()=>{setTimeout(()=>{this._elementRef.nativeElement.classList.add(`mat-form-field-animations-enabled`)},300)}),this._changeDetectorRef.detectChanges()}ngAfterContentInit(){this._assertFormFieldControl(),this._initializeSubscript(),this._initializePrefixAndSuffix()}ngAfterContentChecked(){this._assertFormFieldControl(),this._control!==this._previousControl&&(this._initializeControl(this._previousControl),this._control.ngControl&&this._control.ngControl.control&&(this._previousControlValidatorFn=this._control.ngControl.control.validator),this._previousControl=this._control,this._changeDetectorRef.markForCheck()),this._control.ngControl&&this._control.ngControl.control&&this._control.ngControl.control.validator!==this._previousControlValidatorFn&&this._changeDetectorRef.markForCheck()}ngOnDestroy(){this._outlineLabelOffsetResizeObserver?.disconnect(),this._stateChanges?.unsubscribe(),this._valueChanges?.unsubscribe(),this._describedByChanges?.unsubscribe(),this._destroyed.next(),this._destroyed.complete()}getLabelId=mC(()=>this._hasFloatingLabel()?this._labelId:null);getConnectedOverlayOrigin(){return this._textField||this._elementRef}_animateAndLockLabel(){this._hasFloatingLabel()&&(this.floatLabel=`always`)}_initializeControl(e){let t=this._control,n=`mat-mdc-form-field-type-`;e&&this._elementRef.nativeElement.classList.remove(n+e.controlType),t.controlType&&this._elementRef.nativeElement.classList.add(n+t.controlType),this._stateChanges?.unsubscribe(),this._stateChanges=t.stateChanges.subscribe(()=>{this._updateFocusState(),this._changeDetectorRef.markForCheck()}),this._describedByChanges?.unsubscribe(),this._describedByChanges=t.stateChanges.pipe(fs([void 0,void 0]),oe$1(()=>[t.errorState,t.userAriaDescribedBy]),VD(),dt$2(([[r,l],[s,N]])=>r!==s||l!==N)).subscribe(()=>this._syncDescribedByIds()),this._valueChanges?.unsubscribe(),t.ngControl&&t.ngControl.valueChanges&&(this._valueChanges=t.ngControl.valueChanges.pipe(Do$1(this._destroyed)).subscribe(()=>this._changeDetectorRef.markForCheck()))}_checkPrefixAndSuffixTypes(){this._hasIconPrefix=!!this._prefixChildren.find(e=>!e._isText),this._hasTextPrefix=!!this._prefixChildren.find(e=>e._isText),this._hasIconSuffix=!!this._suffixChildren.find(e=>!e._isText),this._hasTextSuffix=!!this._suffixChildren.find(e=>e._isText)}_initializePrefixAndSuffix(){this._checkPrefixAndSuffixTypes(),RD(this._prefixChildren.changes,this._suffixChildren.changes).subscribe(()=>{this._checkPrefixAndSuffixTypes(),this._changeDetectorRef.markForCheck()})}_initializeSubscript(){this._hintChildren.changes.subscribe(()=>{this._processHints(),this._changeDetectorRef.markForCheck()}),this._errorChildren.changes.subscribe(()=>{this._syncDescribedByIds(),this._changeDetectorRef.markForCheck()}),this._validateHints(),this._syncDescribedByIds()}_assertFormFieldControl(){this._control}_updateFocusState(){let e=this._control.focused;e&&!this._isFocused?(this._isFocused=!0,this._lineRipple?.activate()):!e&&(this._isFocused||this._isFocused===null)&&(this._isFocused=!1,this._lineRipple?.deactivate()),this._elementRef.nativeElement.classList.toggle(`mat-focused`,e),this._textField?.nativeElement.classList.toggle(`mdc-text-field--focused`,e)}_syncOutlineLabelOffset(){DU({earlyRead:()=>{if(this._appearanceSignal()!==`outline`)return this._outlineLabelOffsetResizeObserver?.disconnect(),null;if(globalThis.ResizeObserver){this._outlineLabelOffsetResizeObserver||=new globalThis.ResizeObserver(()=>{this._writeOutlinedLabelStyles(this._getOutlinedLabelOffset())});for(let e of this._prefixSuffixContainers())this._outlineLabelOffsetResizeObserver.observe(e,{box:`border-box`})}return this._getOutlinedLabelOffset()},write:e=>this._writeOutlinedLabelStyles(e())})}_shouldAlwaysFloat(){return this.floatLabel===`always`}_hasOutline(){return this.appearance===`outline`}_forceDisplayInfixLabel(){return!this._platform.isBrowser&&this._prefixChildren.length&&!this._shouldLabelFloat()}_hasFloatingLabel=mC(()=>!!this._labelChild());_shouldLabelFloat(){return this._hasFloatingLabel()?this._control.shouldLabelFloat||this._shouldAlwaysFloat():!1}_shouldForward(e){let t=this._control?this._control.ngControl:null;return t&&t[e]}_getSubscriptMessageType(){return this._errorChildren&&this._errorChildren.length>0&&this._control.errorState?`error`:`hint`}_handleLabelResized(){this._refreshOutlineNotchWidth()}_refreshOutlineNotchWidth(){!this._hasOutline()||!this._floatingLabel||!this._shouldLabelFloat()?this._notchedOutline?._setNotchWidth(0):this._notchedOutline?._setNotchWidth(this._floatingLabel.getWidth())}_processHints(){this._validateHints(),this._syncDescribedByIds()}_validateHints(){this._hintChildren}_syncDescribedByIds(){if(this._control){let e=[];if(this._control.userAriaDescribedBy&&typeof this._control.userAriaDescribedBy==`string`&&e.push(...this._control.userAriaDescribedBy.split(` `)),this._getSubscriptMessageType()===`hint`){let r=this._hintChildren?this._hintChildren.find(s=>s.align===`start`):null,l=this._hintChildren?this._hintChildren.find(s=>s.align===`end`):null;r?e.push(r.id):this._hintLabel&&e.push(this._hintLabelId),l&&e.push(l.id)}else this._errorChildren&&e.push(...this._errorChildren.map(r=>r.id));let t=this._control.describedByIds,n;if(t){let r=this._describedByIds||e;n=e.concat(t.filter(l=>l&&!r.includes(l)))}else n=e;this._control.setDescribedByIds(n),this._describedByIds=e}}_getOutlinedLabelOffset(){if(!this._hasOutline()||!this._floatingLabel)return null;if(!this._iconPrefixContainer&&!this._textPrefixContainer)return[``,null];if(!this._isAttachedToDom())return null;let e=this._iconPrefixContainer?.nativeElement,t=this._textPrefixContainer?.nativeElement,n=this._iconSuffixContainer?.nativeElement,r=this._textSuffixContainer?.nativeElement,l=e?.getBoundingClientRect().width??0,s=t?.getBoundingClientRect().width??0,N=n?.getBoundingClientRect().width??0,C=r?.getBoundingClientRect().width??0;return[`var(--mat-mdc-form-field-label-transform, ${Ht$1} translateX(${`calc(${this._currentDirection===`rtl`?`-1`:`1`} * (${`${l+s}px`} + var(--mat-mdc-form-field-label-offset-x, 0px)))`}))`,l+s+N+C]}_writeOutlinedLabelStyles(e){if(e!==null){let[t,n]=e;this._floatingLabel&&(this._floatingLabel.element.style.transform=t),n!==null&&this._notchedOutline?._setMaxWidth(n)}}_isAttachedToDom(){let e=this._elementRef.nativeElement;if(e.getRootNode){let t=e.getRootNode();return t&&t!==e}return document.documentElement.contains(e)}static ɵfac=function(t){return new(t||i)};static ɵcmp=it$4({type:i,selectors:[[`mat-form-field`]],contentQueries:function(t,n,r){if(t&1&&(Py(r,n._labelChild,de$1,5),Fy(r,ce$1,5)(r,Ot,5)(r,et,5)(r,Je,5)(r,se,5)),t&2){wT();let l;_T(l=IT())&&(n._formFieldControl=l.first),_T(l=IT())&&(n._prefixChildren=l),_T(l=IT())&&(n._suffixChildren=l),_T(l=IT())&&(n._errorChildren=l),_T(l=IT())&&(n._hintChildren=l)}},viewQuery:function(t,n){if(t&1&&(jy(n._iconPrefixContainerSignal,qe,5)(n._textPrefixContainerSignal,Ue,5)(n._iconSuffixContainerSignal,Ge,5)(n._textSuffixContainerSignal,We,5),Ly(pt,5)(qe,5)(Ue,5)(Ge,5)(We,5)($e,5)(Xe,5)(Qe,5)),t&2){wT(4);let r;_T(r=IT())&&(n._textField=r.first),_T(r=IT())&&(n._iconPrefixContainer=r.first),_T(r=IT())&&(n._textPrefixContainer=r.first),_T(r=IT())&&(n._iconSuffixContainer=r.first),_T(r=IT())&&(n._textSuffixContainer=r.first),_T(r=IT())&&(n._floatingLabel=r.first),_T(r=IT())&&(n._notchedOutline=r.first),_T(r=IT())&&(n._lineRipple=r.first)}},hostAttrs:[1,`mat-mdc-form-field`],hostVars:38,hostBindings:function(t,n){t&2&&In$2(`mat-mdc-form-field-label-always-float`,n._shouldAlwaysFloat())(`mat-mdc-form-field-has-icon-prefix`,n._hasIconPrefix)(`mat-mdc-form-field-has-icon-suffix`,n._hasIconSuffix)(`mat-form-field-invalid`,n._control.errorState)(`mat-form-field-disabled`,n._control.disabled)(`mat-form-field-autofilled`,n._control.autofilled)(`mat-form-field-appearance-fill`,n.appearance==`fill`)(`mat-form-field-appearance-outline`,n.appearance==`outline`)(`mat-form-field-hide-placeholder`,n._hasFloatingLabel()&&!n._shouldLabelFloat())(`mat-primary`,n.color!==`accent`&&n.color!==`warn`)(`mat-accent`,n.color===`accent`)(`mat-warn`,n.color===`warn`)(`ng-untouched`,n._shouldForward(`untouched`))(`ng-touched`,n._shouldForward(`touched`))(`ng-pristine`,n._shouldForward(`pristine`))(`ng-dirty`,n._shouldForward(`dirty`))(`ng-valid`,n._shouldForward(`valid`))(`ng-invalid`,n._shouldForward(`invalid`))(`ng-pending`,n._shouldForward(`pending`))},inputs:{hideRequiredMarker:`hideRequiredMarker`,color:`color`,floatLabel:`floatLabel`,appearance:`appearance`,subscriptSizing:`subscriptSizing`,hintLabel:`hintLabel`},exportAs:[`matFormField`],features:[nv([{provide:fe$1,useExisting:i},{provide:tt,useExisting:i}])],ngContentSelectors:gt,decls:18,vars:21,consts:[[`labelTemplate`,``],[`textField`,``],[`iconPrefixContainer`,``],[`textPrefixContainer`,``],[`textSuffixContainer`,``],[`iconSuffixContainer`,``],[1,`mat-mdc-text-field-wrapper`,`mdc-text-field`,3,`click`],[1,`mat-mdc-form-field-focus-overlay`],[1,`mat-mdc-form-field-flex`],[`matFormFieldNotchedOutline`,``,3,`matFormFieldNotchedOutlineOpen`],[1,`mat-mdc-form-field-icon-prefix`],[1,`mat-mdc-form-field-text-prefix`],[1,`mat-mdc-form-field-infix`],[3,`ngTemplateOutlet`],[1,`mat-mdc-form-field-text-suffix`],[1,`mat-mdc-form-field-icon-suffix`],[`matFormFieldLineRipple`,``],[`aria-atomic`,`true`,`aria-live`,`polite`,1,`mat-mdc-form-field-subscript-wrapper`,`mat-mdc-form-field-bottom-align`],[1,`mat-mdc-form-field-error-wrapper`],[1,`mat-mdc-form-field-hint-wrapper`],[`matFormFieldFloatingLabel`,``,3,`floating`,`monitorResize`,`id`],[`aria-hidden`,`true`,1,`mat-mdc-form-field-required-marker`,`mdc-floating-label--required`],[3,`id`],[1,`mat-mdc-form-field-hint-spacer`]],template:function(t,n){if(t&1&&(hi$1(_t$1),gy(0,xt$1,1,1,`ng-template`,null,0,dC),Ea(2,`div`,6,1),Ry(`click`,function(l){return n._control.onContainerClick(l)}),di$1(4,yt,1,0,`div`,7),Ea(5,`div`,8),di$1(6,Ft$1,2,2,`div`,9),di$1(7,Ct$1,3,0,`div`,10),di$1(8,wt$1,3,0,`div`,11),Ea(9,`div`,12),di$1(10,Mt$1,1,1,null,13),Ht$4(11),Ld(),di$1(12,Tt,3,0,`div`,14),di$1(13,Rt$1,3,0,`div`,15),Ld(),di$1(14,Dt,1,0,`div`,16),Ld(),Ea(15,`div`,17),di$1(16,At$1,2,0,`div`,18)(17,Lt$1,5,1,`div`,19),Ld()),t&2){let r;si$1(2),In$2(`mdc-text-field--filled`,!n._hasOutline())(`mdc-text-field--outlined`,n._hasOutline())(`mdc-text-field--no-label`,!n._hasFloatingLabel())(`mdc-text-field--disabled`,n._control.disabled)(`mdc-text-field--invalid`,n._control.errorState),si$1(2),fi$1(!n._hasOutline()&&!n._control.disabled?4:-1),si$1(2),fi$1(n._hasOutline()?6:-1),si$1(),fi$1(n._hasIconPrefix?7:-1),si$1(),fi$1(n._hasTextPrefix?8:-1),si$1(2),fi$1(!n._hasOutline()||n._forceDisplayInfixLabel()?10:-1),si$1(2),fi$1(n._hasTextSuffix?12:-1),si$1(),fi$1(n._hasIconSuffix?13:-1),si$1(),fi$1(n._hasOutline()?-1:14),si$1(),In$2(`mat-mdc-form-field-subscript-dynamic-size`,n.subscriptSizing===`dynamic`);let l=n._getSubscriptMessageType();si$1(),fi$1((r=l)===`error`?16:r===`hint`?17:-1)}},dependencies:[$e,Xe,bN,Qe,se],styles:[`.mdc-text-field {
  display: inline-flex;
  align-items: baseline;
  padding: 0 16px;
  position: relative;
  box-sizing: border-box;
  overflow: hidden;
  will-change: opacity, transform, color;
  border-top-left-radius: 4px;
  border-top-right-radius: 4px;
  border-bottom-right-radius: 0;
  border-bottom-left-radius: 0;
}

.mdc-text-field__input {
  width: 100%;
  min-width: 0;
  border: none;
  border-radius: 0;
  background: none;
  padding: 0;
  -moz-appearance: none;
  -webkit-appearance: none;
  height: 28px;
}
.mdc-text-field__input::-webkit-calendar-picker-indicator, .mdc-text-field__input::-webkit-search-cancel-button {
  display: none;
}
.mdc-text-field__input::-ms-clear {
  display: none;
}
.mdc-text-field__input:focus {
  outline: none;
}
.mdc-text-field__input:invalid {
  box-shadow: none;
}
.mdc-text-field__input::placeholder {
  opacity: 0;
}
.mdc-text-field__input::-moz-placeholder {
  opacity: 0;
}
.mdc-text-field__input::-webkit-input-placeholder {
  opacity: 0;
}
.mdc-text-field__input:-ms-input-placeholder {
  opacity: 0;
}
.mdc-text-field--no-label .mdc-text-field__input::placeholder, .mdc-text-field--focused .mdc-text-field__input::placeholder {
  opacity: 1;
}
.mdc-text-field--no-label .mdc-text-field__input::-moz-placeholder, .mdc-text-field--focused .mdc-text-field__input::-moz-placeholder {
  opacity: 1;
}
.mdc-text-field--no-label .mdc-text-field__input::-webkit-input-placeholder, .mdc-text-field--focused .mdc-text-field__input::-webkit-input-placeholder {
  opacity: 1;
}
.mdc-text-field--no-label .mdc-text-field__input:-ms-input-placeholder, .mdc-text-field--focused .mdc-text-field__input:-ms-input-placeholder {
  opacity: 1;
}
.mdc-text-field--%NS%disabled:not(.mdc-text-field--no-label) .mdc-text-field__input.mat-mdc-input-disabled-interactive::placeholder {
  opacity: 0;
}
.mdc-text-field--%NS%disabled:not(.mdc-text-field--no-label) .mdc-text-field__input.mat-mdc-input-disabled-interactive::-moz-placeholder {
  opacity: 0;
}
.mdc-text-field--%NS%disabled:not(.mdc-text-field--no-label) .mdc-text-field__input.mat-mdc-input-disabled-interactive::-webkit-input-placeholder {
  opacity: 0;
}
.mdc-text-field--%NS%disabled:not(.mdc-text-field--no-label) .mdc-text-field__input.mat-mdc-input-disabled-interactive:-ms-input-placeholder {
  opacity: 0;
}
.mdc-text-field--outlined .mdc-text-field__input, .mdc-text-field--filled.mdc-text-field--no-label .mdc-text-field__input {
  height: 100%;
}
.mdc-text-field--outlined .mdc-text-field__input {
  display: flex;
  border: none !important;
  background-color: transparent;
}
.mdc-text-field--disabled .mdc-text-field__input {
  pointer-events: auto;
}
.mdc-text-field--%NS%filled:not(.mdc-text-field--disabled) .mdc-text-field__input {
  color: var(--%NS%mat-form-field-filled-input-text-color, var(--%NS%mat-sys-on-surface));
  caret-color: var(--%NS%mat-form-field-filled-caret-color, var(--%NS%mat-sys-primary));
}
.mdc-text-field--%NS%filled:not(.mdc-text-field--disabled) .mdc-text-field__input::placeholder {
  color: var(--%NS%mat-form-field-filled-input-text-placeholder-color, var(--%NS%mat-sys-on-surface-variant));
}
.mdc-text-field--%NS%filled:not(.mdc-text-field--disabled) .mdc-text-field__input::-moz-placeholder {
  color: var(--%NS%mat-form-field-filled-input-text-placeholder-color, var(--%NS%mat-sys-on-surface-variant));
}
.mdc-text-field--%NS%filled:not(.mdc-text-field--disabled) .mdc-text-field__input::-webkit-input-placeholder {
  color: var(--%NS%mat-form-field-filled-input-text-placeholder-color, var(--%NS%mat-sys-on-surface-variant));
}
.mdc-text-field--%NS%filled:not(.mdc-text-field--disabled) .mdc-text-field__input:-ms-input-placeholder {
  color: var(--%NS%mat-form-field-filled-input-text-placeholder-color, var(--%NS%mat-sys-on-surface-variant));
}
.mdc-text-field--%NS%outlined:not(.mdc-text-field--disabled) .mdc-text-field__input {
  color: var(--%NS%mat-form-field-outlined-input-text-color, var(--%NS%mat-sys-on-surface));
  caret-color: var(--%NS%mat-form-field-outlined-caret-color, var(--%NS%mat-sys-primary));
}
.mdc-text-field--%NS%outlined:not(.mdc-text-field--disabled) .mdc-text-field__input::placeholder {
  color: var(--%NS%mat-form-field-outlined-input-text-placeholder-color, var(--%NS%mat-sys-on-surface-variant));
}
.mdc-text-field--%NS%outlined:not(.mdc-text-field--disabled) .mdc-text-field__input::-moz-placeholder {
  color: var(--%NS%mat-form-field-outlined-input-text-placeholder-color, var(--%NS%mat-sys-on-surface-variant));
}
.mdc-text-field--%NS%outlined:not(.mdc-text-field--disabled) .mdc-text-field__input::-webkit-input-placeholder {
  color: var(--%NS%mat-form-field-outlined-input-text-placeholder-color, var(--%NS%mat-sys-on-surface-variant));
}
.mdc-text-field--%NS%outlined:not(.mdc-text-field--disabled) .mdc-text-field__input:-ms-input-placeholder {
  color: var(--%NS%mat-form-field-outlined-input-text-placeholder-color, var(--%NS%mat-sys-on-surface-variant));
}
.mdc-text-field--filled.mdc-text-field--%NS%invalid:not(.mdc-text-field--disabled) .mdc-text-field__input {
  caret-color: var(--%NS%mat-form-field-filled-error-caret-color, var(--%NS%mat-sys-error));
}
.mdc-text-field--outlined.mdc-text-field--%NS%invalid:not(.mdc-text-field--disabled) .mdc-text-field__input {
  caret-color: var(--%NS%mat-form-field-outlined-error-caret-color, var(--%NS%mat-sys-error));
}
.mdc-text-field--filled.mdc-text-field--disabled .mdc-text-field__input {
  color: var(--%NS%mat-form-field-filled-disabled-input-text-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));
}
.mdc-text-field--outlined.mdc-text-field--disabled .mdc-text-field__input {
  color: var(--%NS%mat-form-field-outlined-disabled-input-text-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));
}
@media (forced-colors: active) {
  .mdc-text-field--disabled .mdc-text-field__input {
    background-color: Window;
  }
}

.mdc-text-field--filled {
  height: 56px;
  border-bottom-right-radius: 0;
  border-bottom-left-radius: 0;
  border-top-left-radius: var(--%NS%mat-form-field-filled-container-shape, var(--%NS%mat-sys-corner-extra-small));
  border-top-right-radius: var(--%NS%mat-form-field-filled-container-shape, var(--%NS%mat-sys-corner-extra-small));
}
.mdc-text-field--%NS%filled:not(.mdc-text-field--disabled) {
  background-color: var(--%NS%mat-form-field-filled-container-color, var(--%NS%mat-sys-surface-variant));
}
.mdc-text-field--filled.mdc-text-field--disabled {
  background-color: var(--%NS%mat-form-field-filled-disabled-container-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 4%, transparent));
}

.mdc-text-field--outlined {
  height: 56px;
  overflow: visible;
  padding-right: max(16px, var(--%NS%mat-form-field-outlined-container-shape, var(--%NS%mat-sys-corner-extra-small)));
  padding-left: max(16px, var(--%NS%mat-form-field-outlined-container-shape, var(--%NS%mat-sys-corner-extra-small)) + 4px);
}
[dir=rtl] .mdc-text-field--outlined {
  padding-right: max(16px, var(--%NS%mat-form-field-outlined-container-shape, var(--%NS%mat-sys-corner-extra-small)) + 4px);
  padding-left: max(16px, var(--%NS%mat-form-field-outlined-container-shape, var(--%NS%mat-sys-corner-extra-small)));
}

.mdc-floating-label {
  position: absolute;
  left: 0;
  transform-origin: left top;
  line-height: 1.15rem;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: text;
  overflow: hidden;
  will-change: transform;
}
[dir=rtl] .mdc-floating-label {
  right: 0;
  left: auto;
  transform-origin: right top;
  text-align: right;
}
.mdc-text-field .mdc-floating-label {
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
}
.mdc-notched-outline .mdc-floating-label {
  display: inline-block;
  position: relative;
  max-width: 100%;
}
.mdc-text-field--outlined .mdc-floating-label {
  left: 4px;
  right: auto;
}
[dir=rtl] .mdc-text-field--outlined .mdc-floating-label {
  left: auto;
  right: 4px;
}
.mdc-text-field--filled .mdc-floating-label {
  left: 16px;
  right: auto;
}
[dir=rtl] .mdc-text-field--filled .mdc-floating-label {
  left: auto;
  right: 16px;
}
.mdc-text-field--disabled .mdc-floating-label {
  cursor: default;
}
@media (forced-colors: active) {
  .mdc-text-field--disabled .mdc-floating-label {
    z-index: 1;
  }
}
.mdc-text-field--filled.mdc-text-field--no-label .mdc-floating-label {
  display: none;
}
.mdc-text-field--%NS%filled:not(.mdc-text-field--disabled) .mdc-floating-label {
  color: var(--%NS%mat-form-field-filled-label-text-color, var(--%NS%mat-sys-on-surface-variant));
}
.mdc-text-field--%NS%filled:not(.mdc-text-field--disabled).mdc-text-field--focused .mdc-floating-label {
  color: var(--%NS%mat-form-field-filled-focus-label-text-color, var(--%NS%mat-sys-primary));
}
.mdc-text-field--%NS%filled:not(.mdc-text-field--disabled):not(.mdc-text-field--focused):hover .mdc-floating-label {
  color: var(--%NS%mat-form-field-filled-hover-label-text-color, var(--%NS%mat-sys-on-surface-variant));
}
.mdc-text-field--filled.mdc-text-field--disabled .mdc-floating-label {
  color: var(--%NS%mat-form-field-filled-disabled-label-text-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));
}
.mdc-text-field--%NS%filled:not(.mdc-text-field--disabled).mdc-text-field--invalid .mdc-floating-label {
  color: var(--%NS%mat-form-field-filled-error-label-text-color, var(--%NS%mat-sys-error));
}
.mdc-text-field--%NS%filled:not(.mdc-text-field--disabled).mdc-text-field--invalid.mdc-text-field--focused .mdc-floating-label {
  color: var(--%NS%mat-form-field-filled-error-focus-label-text-color, var(--%NS%mat-sys-error));
}
.mdc-text-field--%NS%filled:not(.mdc-text-field--disabled).mdc-text-field--%NS%invalid:not(.mdc-text-field--disabled):hover .mdc-floating-label {
  color: var(--%NS%mat-form-field-filled-error-hover-label-text-color, var(--%NS%mat-sys-on-error-container));
}
.mdc-text-field--filled .mdc-floating-label {
  font-family: var(--%NS%mat-form-field-filled-label-text-font, var(--%NS%mat-sys-body-large-font));
  font-size: var(--%NS%mat-form-field-filled-label-text-size, var(--%NS%mat-sys-body-large-size));
  font-weight: var(--%NS%mat-form-field-filled-label-text-weight, var(--%NS%mat-sys-body-large-weight));
  letter-spacing: var(--%NS%mat-form-field-filled-label-text-tracking, var(--%NS%mat-sys-body-large-tracking));
}
.mdc-text-field--%NS%outlined:not(.mdc-text-field--disabled) .mdc-floating-label {
  color: var(--%NS%mat-form-field-outlined-label-text-color, var(--%NS%mat-sys-on-surface-variant));
}
.mdc-text-field--%NS%outlined:not(.mdc-text-field--disabled).mdc-text-field--focused .mdc-floating-label {
  color: var(--%NS%mat-form-field-outlined-focus-label-text-color, var(--%NS%mat-sys-primary));
}
.mdc-text-field--%NS%outlined:not(.mdc-text-field--disabled):not(.mdc-text-field--focused):hover .mdc-floating-label {
  color: var(--%NS%mat-form-field-outlined-hover-label-text-color, var(--%NS%mat-sys-on-surface));
}
.mdc-text-field--outlined.mdc-text-field--disabled .mdc-floating-label {
  color: var(--%NS%mat-form-field-outlined-disabled-label-text-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));
}
.mdc-text-field--%NS%outlined:not(.mdc-text-field--disabled).mdc-text-field--invalid .mdc-floating-label {
  color: var(--%NS%mat-form-field-outlined-error-label-text-color, var(--%NS%mat-sys-error));
}
.mdc-text-field--%NS%outlined:not(.mdc-text-field--disabled).mdc-text-field--invalid.mdc-text-field--focused .mdc-floating-label {
  color: var(--%NS%mat-form-field-outlined-error-focus-label-text-color, var(--%NS%mat-sys-error));
}
.mdc-text-field--%NS%outlined:not(.mdc-text-field--disabled).mdc-text-field--%NS%invalid:not(.mdc-text-field--disabled):hover .mdc-floating-label {
  color: var(--%NS%mat-form-field-outlined-error-hover-label-text-color, var(--%NS%mat-sys-on-error-container));
}
.mdc-text-field--outlined .mdc-floating-label {
  font-family: var(--%NS%mat-form-field-outlined-label-text-font, var(--%NS%mat-sys-body-large-font));
  font-size: var(--%NS%mat-form-field-outlined-label-text-size, var(--%NS%mat-sys-body-large-size));
  font-weight: var(--%NS%mat-form-field-outlined-label-text-weight, var(--%NS%mat-sys-body-large-weight));
  letter-spacing: var(--%NS%mat-form-field-outlined-label-text-tracking, var(--%NS%mat-sys-body-large-tracking));
}

.mdc-floating-label--float-above {
  cursor: auto;
  transform: translateY(-106%) scale(0.75);
}
.mdc-text-field--filled .mdc-floating-label--float-above {
  transform: translateY(-106%) scale(0.75);
}
.mdc-text-field--outlined .mdc-floating-label--float-above {
  transform: translateY(-37.25px) scale(1);
  font-size: 0.75rem;
}
.mdc-notched-outline .mdc-floating-label--float-above {
  text-overflow: clip;
}
.mdc-notched-outline--upgraded .mdc-floating-label--float-above {
  max-width: 133.3333333333%;
}
.mdc-text-field--outlined.mdc-notched-outline--upgraded .mdc-floating-label--float-above, .mdc-text-field--outlined .mdc-notched-outline--upgraded .mdc-floating-label--float-above {
  transform: translateY(-34.75px) scale(0.75);
}
.mdc-text-field--outlined.mdc-notched-outline--upgraded .mdc-floating-label--float-above, .mdc-text-field--outlined .mdc-notched-outline--upgraded .mdc-floating-label--float-above {
  font-size: 1rem;
}

.mdc-floating-label--%NS%required:not(.mdc-floating-label--hide-required-marker)::after {
  margin-left: 1px;
  margin-right: 0;
  content: "*";
}
[dir=rtl] .mdc-floating-label--%NS%required:not(.mdc-floating-label--hide-required-marker)::after {
  margin-left: 0;
  margin-right: 1px;
}

.mdc-notched-outline {
  display: flex;
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  height: 100%;
  text-align: left;
  pointer-events: none;
}
[dir=rtl] .mdc-notched-outline {
  text-align: right;
}
.mdc-text-field--outlined .mdc-notched-outline {
  z-index: 1;
}

.mat-mdc-notch-piece {
  box-sizing: border-box;
  height: 100%;
  pointer-events: none;
  border: none;
  border-top: 1px solid;
  border-bottom: 1px solid;
}
.mdc-text-field--focused .mat-mdc-notch-piece {
  border-width: 2px;
}
.mdc-text-field--%NS%outlined:not(.mdc-text-field--disabled) .mat-mdc-notch-piece {
  border-color: var(--%NS%mat-form-field-outlined-outline-color, var(--%NS%mat-sys-outline));
  border-width: var(--%NS%mat-form-field-outlined-outline-width, 1px);
}
.mdc-text-field--%NS%outlined:not(.mdc-text-field--disabled):not(.mdc-text-field--focused):hover .mat-mdc-notch-piece {
  border-color: var(--%NS%mat-form-field-outlined-hover-outline-color, var(--%NS%mat-sys-on-surface));
}
.mdc-text-field--%NS%outlined:not(.mdc-text-field--disabled).mdc-text-field--focused .mat-mdc-notch-piece {
  border-color: var(--%NS%mat-form-field-outlined-focus-outline-color, var(--%NS%mat-sys-primary));
}
.mdc-text-field--outlined.mdc-text-field--disabled .mat-mdc-notch-piece {
  border-color: var(--%NS%mat-form-field-outlined-disabled-outline-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 12%, transparent));
}
.mdc-text-field--%NS%outlined:not(.mdc-text-field--disabled).mdc-text-field--invalid .mat-mdc-notch-piece {
  border-color: var(--%NS%mat-form-field-outlined-error-outline-color, var(--%NS%mat-sys-error));
}
.mdc-text-field--%NS%outlined:not(.mdc-text-field--disabled).mdc-text-field--%NS%invalid:not(.mdc-text-field--focused):hover .mdc-notched-outline .mat-mdc-notch-piece {
  border-color: var(--%NS%mat-form-field-outlined-error-hover-outline-color, var(--%NS%mat-sys-on-error-container));
}
.mdc-text-field--%NS%outlined:not(.mdc-text-field--disabled).mdc-text-field--invalid.mdc-text-field--focused .mat-mdc-notch-piece {
  border-color: var(--%NS%mat-form-field-outlined-error-focus-outline-color, var(--%NS%mat-sys-error));
}
.mdc-text-field--%NS%outlined:not(.mdc-text-field--disabled).mdc-text-field--focused .mdc-notched-outline .mat-mdc-notch-piece {
  border-width: var(--%NS%mat-form-field-outlined-focus-outline-width, 2px);
}

.mdc-notched-outline__leading {
  border-left: 1px solid;
  border-right: none;
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
  border-top-left-radius: var(--%NS%mat-form-field-outlined-container-shape, var(--%NS%mat-sys-corner-extra-small));
  border-bottom-left-radius: var(--%NS%mat-form-field-outlined-container-shape, var(--%NS%mat-sys-corner-extra-small));
}
.mdc-text-field--outlined .mdc-notched-outline .mdc-notched-outline__leading {
  width: max(12px, var(--%NS%mat-form-field-outlined-container-shape, var(--%NS%mat-sys-corner-extra-small)));
}
[dir=rtl] .mdc-notched-outline__leading {
  border-left: none;
  border-right: 1px solid;
  border-bottom-left-radius: 0;
  border-top-left-radius: 0;
  border-top-right-radius: var(--%NS%mat-form-field-outlined-container-shape, var(--%NS%mat-sys-corner-extra-small));
  border-bottom-right-radius: var(--%NS%mat-form-field-outlined-container-shape, var(--%NS%mat-sys-corner-extra-small));
}

.mdc-notched-outline__trailing {
  flex-grow: 1;
  border-left: none;
  border-right: 1px solid;
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
  border-top-right-radius: var(--%NS%mat-form-field-outlined-container-shape, var(--%NS%mat-sys-corner-extra-small));
  border-bottom-right-radius: var(--%NS%mat-form-field-outlined-container-shape, var(--%NS%mat-sys-corner-extra-small));
}
[dir=rtl] .mdc-notched-outline__trailing {
  border-left: 1px solid;
  border-right: none;
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
  border-top-left-radius: var(--%NS%mat-form-field-outlined-container-shape, var(--%NS%mat-sys-corner-extra-small));
  border-bottom-left-radius: var(--%NS%mat-form-field-outlined-container-shape, var(--%NS%mat-sys-corner-extra-small));
}

.mdc-notched-outline__notch {
  flex: 0 0 auto;
  width: auto;
}
.mdc-text-field--outlined .mdc-notched-outline .mdc-notched-outline__notch {
  max-width: min(var(--%NS%mat-form-field-notch-max-width, 100%), calc(100% - max(12px, var(--%NS%mat-form-field-outlined-container-shape, var(--%NS%mat-sys-corner-extra-small))) * 2));
}
.mdc-text-field--outlined .mdc-notched-outline--notched .mdc-notched-outline__notch {
  max-width: min(100%, calc(100% - max(12px, var(--%NS%mat-form-field-outlined-container-shape, var(--%NS%mat-sys-corner-extra-small))) * 2));
}
.mdc-text-field--outlined .mdc-notched-outline--notched .mdc-notched-outline__notch {
  padding-top: 1px;
}
.mdc-text-field--focused.mdc-text-field--outlined .mdc-notched-outline--notched .mdc-notched-outline__notch {
  padding-top: 2px;
}
.mdc-notched-outline--notched .mdc-notched-outline__notch {
  padding-left: 0;
  padding-right: 8px;
  border-top: none;
}
[dir=rtl] .mdc-notched-outline--notched .mdc-notched-outline__notch {
  padding-left: 8px;
  padding-right: 0;
}
.mdc-notched-outline--no-label .mdc-notched-outline__notch {
  display: none;
}

.mdc-line-ripple::before, .mdc-line-ripple::after {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  border-bottom-style: solid;
  content: "";
}
.mdc-line-ripple::before {
  z-index: 1;
  border-bottom-width: var(--%NS%mat-form-field-filled-active-indicator-height, 1px);
}
.mdc-text-field--%NS%filled:not(.mdc-text-field--disabled) .mdc-line-ripple::before {
  border-bottom-color: var(--%NS%mat-form-field-filled-active-indicator-color, var(--%NS%mat-sys-on-surface-variant));
}
.mdc-text-field--%NS%filled:not(.mdc-text-field--disabled):not(.mdc-text-field--focused):hover .mdc-line-ripple::before {
  border-bottom-color: var(--%NS%mat-form-field-filled-hover-active-indicator-color, var(--%NS%mat-sys-on-surface));
}
.mdc-text-field--filled.mdc-text-field--disabled .mdc-line-ripple::before {
  border-bottom-color: var(--%NS%mat-form-field-filled-disabled-active-indicator-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));
}
.mdc-text-field--%NS%filled:not(.mdc-text-field--disabled).mdc-text-field--invalid .mdc-line-ripple::before {
  border-bottom-color: var(--%NS%mat-form-field-filled-error-active-indicator-color, var(--%NS%mat-sys-error));
}
.mdc-text-field--%NS%filled:not(.mdc-text-field--disabled).mdc-text-field--%NS%invalid:not(.mdc-text-field--focused):hover .mdc-line-ripple::before {
  border-bottom-color: var(--%NS%mat-form-field-filled-error-hover-active-indicator-color, var(--%NS%mat-sys-on-error-container));
}
.mdc-line-ripple::after {
  transform: scaleX(0);
  opacity: 0;
  z-index: 2;
}
.mdc-text-field--filled .mdc-line-ripple::after {
  border-bottom-width: var(--%NS%mat-form-field-filled-focus-active-indicator-height, 2px);
}
.mdc-text-field--%NS%filled:not(.mdc-text-field--disabled) .mdc-line-ripple::after {
  border-bottom-color: var(--%NS%mat-form-field-filled-focus-active-indicator-color, var(--%NS%mat-sys-primary));
}
.mdc-text-field--filled.mdc-text-field--%NS%invalid:not(.mdc-text-field--disabled) .mdc-line-ripple::after {
  border-bottom-color: var(--%NS%mat-form-field-filled-error-focus-active-indicator-color, var(--%NS%mat-sys-error));
}

.mdc-line-ripple--%NS%active::after {
  transform: scaleX(1);
  opacity: 1;
}

.mdc-line-ripple--%NS%deactivating::after {
  opacity: 0;
}

.mdc-text-field--disabled {
  pointer-events: none;
}

.mat-mdc-form-field-textarea-control {
  vertical-align: middle;
  resize: vertical;
  box-sizing: border-box;
  height: auto;
  margin: 0;
  padding: 0;
  border: none;
  overflow: auto;
}

.mat-mdc-form-field-input-control.mat-mdc-form-field-input-control {
  -moz-osx-font-smoothing: grayscale;
  -webkit-font-smoothing: antialiased;
  font: inherit;
  letter-spacing: inherit;
  text-decoration: inherit;
  text-transform: inherit;
  border: none;
}

.mat-mdc-form-field .mat-mdc-floating-label.mdc-floating-label {
  -moz-osx-font-smoothing: grayscale;
  -webkit-font-smoothing: antialiased;
  line-height: normal;
  pointer-events: all;
  will-change: auto;
}

.mat-mdc-form-field:not(.mat-form-field-disabled) .mat-mdc-floating-label.mdc-floating-label {
  cursor: inherit;
}

.mdc-text-field--%NS%no-label:not(.mdc-text-field--textarea) .mat-mdc-form-field-input-control.mdc-text-field__input,
.mat-mdc-text-field-wrapper .mat-mdc-form-field-input-control {
  height: auto;
}

.mat-mdc-text-field-wrapper .mat-mdc-form-field-input-control.mdc-text-field__input[type=color] {
  height: 23px;
}

.mat-mdc-text-field-wrapper {
  height: auto;
  flex: auto;
  will-change: auto;
}

.mat-mdc-form-field-has-icon-prefix .mat-mdc-text-field-wrapper {
  padding-left: 0;
  --%NS%mat-mdc-form-field-label-offset-x: -16px;
}

.mat-mdc-form-field-has-icon-suffix .mat-mdc-text-field-wrapper {
  padding-right: 0;
}

[dir=rtl] .mat-mdc-text-field-wrapper {
  padding-left: 16px;
  padding-right: 16px;
}
[dir=rtl] .mat-mdc-form-field-has-icon-suffix .mat-mdc-text-field-wrapper {
  padding-left: 0;
}
[dir=rtl] .mat-mdc-form-field-has-icon-prefix .mat-mdc-text-field-wrapper {
  padding-right: 0;
}

.mat-form-field-disabled .mdc-text-field__input::placeholder {
  color: var(--%NS%mat-form-field-disabled-input-text-placeholder-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));
}
.mat-form-field-disabled .mdc-text-field__input::-moz-placeholder {
  color: var(--%NS%mat-form-field-disabled-input-text-placeholder-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));
}
.mat-form-field-disabled .mdc-text-field__input::-webkit-input-placeholder {
  color: var(--%NS%mat-form-field-disabled-input-text-placeholder-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));
}
.mat-form-field-disabled .mdc-text-field__input:-ms-input-placeholder {
  color: var(--%NS%mat-form-field-disabled-input-text-placeholder-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));
}

.mat-mdc-form-field-label-always-float .mdc-text-field__input::placeholder {
  transition-delay: 40ms;
  transition-duration: 110ms;
  opacity: 1;
}

.mat-mdc-text-field-wrapper .mat-mdc-form-field-infix .mat-mdc-floating-label {
  left: auto;
  right: auto;
}

.mat-mdc-text-field-wrapper.mdc-text-field--outlined .mdc-text-field__input {
  display: inline-block;
}

.mat-mdc-form-field .mat-mdc-text-field-wrapper.mdc-text-field .mdc-notched-outline__notch {
  padding-top: 0;
}

.mat-mdc-form-field.mat-mdc-form-field.mat-mdc-form-field.mat-mdc-form-field.mat-mdc-form-field.mat-mdc-form-field .mdc-notched-outline__notch {
  border-left: 1px solid transparent;
}

[dir=rtl] .mat-mdc-form-field.mat-mdc-form-field.mat-mdc-form-field.mat-mdc-form-field.mat-mdc-form-field.mat-mdc-form-field .mdc-notched-outline__notch {
  border-left: none;
  border-right: 1px solid transparent;
}

.mat-mdc-form-field-infix {
  min-height: var(--%NS%mat-form-field-container-height, 56px);
  padding-top: var(--%NS%mat-form-field-filled-with-label-container-padding-top, 24px);
  padding-bottom: var(--%NS%mat-form-field-filled-with-label-container-padding-bottom, 8px);
}
.mdc-text-field--outlined .mat-mdc-form-field-infix, .mdc-text-field--no-label .mat-mdc-form-field-infix {
  padding-top: var(--%NS%mat-form-field-container-vertical-padding, 16px);
  padding-bottom: var(--%NS%mat-form-field-container-vertical-padding, 16px);
}

.mat-mdc-text-field-wrapper .mat-mdc-form-field-flex .mat-mdc-floating-label {
  top: calc(var(--%NS%mat-form-field-container-height, 56px) / 2);
}

.mdc-text-field--filled .mat-mdc-floating-label {
  display: var(--%NS%mat-form-field-filled-label-display, block);
}

.mat-mdc-text-field-wrapper.mdc-text-field--outlined .mdc-notched-outline--upgraded .mdc-floating-label--float-above {
  --%NS%mat-mdc-form-field-label-transform: translateY(calc(calc(6.75px + var(--%NS%mat-form-field-container-height, 56px) / 2) * -1))
    scale(var(--%NS%mat-mdc-form-field-floating-label-scale, 0.75));
  transform: var(--%NS%mat-mdc-form-field-label-transform);
}

@keyframes _mat-form-field-subscript-animation {
  from {
    opacity: 0;
    transform: translateY(-5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.mat-mdc-form-field-subscript-wrapper {
  box-sizing: border-box;
  width: 100%;
  position: relative;
}

.mat-mdc-form-field-hint-wrapper,
.mat-mdc-form-field-error-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding: 0 16px;
  opacity: 1;
  transform: translateY(0);
  animation: _mat-form-field-subscript-animation 0ms cubic-bezier(0.55, 0, 0.55, 0.2);
}

.mat-mdc-form-field-subscript-dynamic-size .mat-mdc-form-field-hint-wrapper,
.mat-mdc-form-field-subscript-dynamic-size .mat-mdc-form-field-error-wrapper {
  position: static;
}

.mat-mdc-form-field-bottom-align::before {
  content: "";
  display: inline-block;
  height: 16px;
}

.mat-mdc-form-field-bottom-align.mat-mdc-form-field-subscript-dynamic-size::before {
  content: unset;
}

.mat-mdc-form-field-hint-end {
  order: 1;
}

.mat-mdc-form-field-hint-wrapper {
  display: flex;
}

.mat-mdc-form-field-hint-spacer {
  flex: 1 0 1em;
}

.mat-mdc-form-field-error {
  display: block;
  color: var(--%NS%mat-form-field-error-text-color, var(--%NS%mat-sys-error));
}

.mat-mdc-form-field-subscript-wrapper,
.mat-mdc-form-field-bottom-align::before {
  -moz-osx-font-smoothing: grayscale;
  -webkit-font-smoothing: antialiased;
  font-family: var(--%NS%mat-form-field-subscript-text-font, var(--%NS%mat-sys-body-small-font));
  line-height: var(--%NS%mat-form-field-subscript-text-line-height, var(--%NS%mat-sys-body-small-line-height));
  font-size: var(--%NS%mat-form-field-subscript-text-size, var(--%NS%mat-sys-body-small-size));
  letter-spacing: var(--%NS%mat-form-field-subscript-text-tracking, var(--%NS%mat-sys-body-small-tracking));
  font-weight: var(--%NS%mat-form-field-subscript-text-weight, var(--%NS%mat-sys-body-small-weight));
}

.mat-mdc-form-field-focus-overlay {
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  position: absolute;
  opacity: 0;
  pointer-events: none;
  background-color: var(--%NS%mat-form-field-state-layer-color, var(--%NS%mat-sys-on-surface));
}
.mat-mdc-text-field-wrapper:hover .mat-mdc-form-field-focus-overlay {
  opacity: var(--%NS%mat-form-field-hover-state-layer-opacity, var(--%NS%mat-sys-hover-state-layer-opacity));
}
.mat-mdc-form-field.mat-focused .mat-mdc-form-field-focus-overlay {
  opacity: var(--%NS%mat-form-field-focus-state-layer-opacity, 0);
}

select.mat-mdc-form-field-input-control {
  -moz-appearance: none;
  -webkit-appearance: none;
  background-color: transparent;
  display: inline-flex;
  box-sizing: border-box;
}
select.mat-mdc-form-field-input-control:not(:disabled) {
  cursor: pointer;
}
select.mat-mdc-form-field-input-control:not(.mat-mdc-native-select-inline) option {
  color: var(--%NS%mat-form-field-select-option-text-color, var(--%NS%mat-sys-neutral10));
}
select.mat-mdc-form-field-input-control:not(.mat-mdc-native-select-inline) option:disabled {
  color: var(--%NS%mat-form-field-select-disabled-option-text-color, color-mix(in srgb, var(--%NS%mat-sys-neutral10) 38%, transparent));
}

.mat-mdc-form-field-type-mat-native-select .mat-mdc-form-field-infix::after {
  content: "";
  width: 0;
  height: 0;
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  border-top: 5px solid;
  position: absolute;
  right: 0;
  top: 50%;
  margin-top: -2.5px;
  pointer-events: none;
  color: var(--%NS%mat-form-field-enabled-select-arrow-color, var(--%NS%mat-sys-on-surface-variant));
}
[dir=rtl] .mat-mdc-form-field-type-mat-native-select .mat-mdc-form-field-infix::after {
  right: auto;
  left: 0;
}
.mat-mdc-form-field-type-mat-native-select.mat-focused .mat-mdc-form-field-infix::after {
  color: var(--%NS%mat-form-field-focus-select-arrow-color, var(--%NS%mat-sys-primary));
}
.mat-mdc-form-field-type-mat-native-select.mat-form-field-disabled .mat-mdc-form-field-infix::after {
  color: var(--%NS%mat-form-field-disabled-select-arrow-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));
}
.mat-mdc-form-field-type-mat-native-select .mat-mdc-form-field-input-control {
  padding-right: 15px;
}
[dir=rtl] .mat-mdc-form-field-type-mat-native-select .mat-mdc-form-field-input-control {
  padding-right: 0;
  padding-left: 15px;
}

@media (forced-colors: active) {
  .mat-form-field-appearance-fill .mat-mdc-text-field-wrapper {
    outline: solid 1px;
  }
}
@media (forced-colors: active) {
  .mat-form-field-appearance-fill.mat-form-field-disabled .mat-mdc-text-field-wrapper {
    outline-color: GrayText;
  }
}

@media (forced-colors: active) {
  .mat-form-field-appearance-fill.mat-focused .mat-mdc-text-field-wrapper {
    outline: dashed 3px;
  }
}

@media (forced-colors: active) {
  .mat-mdc-form-field.mat-focused .mdc-notched-outline {
    border: dashed 3px;
  }
}

.mat-mdc-form-field-input-control[type=date], .mat-mdc-form-field-input-control[type=datetime], .mat-mdc-form-field-input-control[type=datetime-local], .mat-mdc-form-field-input-control[type=month], .mat-mdc-form-field-input-control[type=week], .mat-mdc-form-field-input-control[type=time] {
  line-height: 1;
}
.mat-mdc-form-field-input-control::-webkit-datetime-edit {
  line-height: 1;
  padding: 0;
  margin-bottom: -2px;
}

.mat-mdc-form-field {
  --%NS%mat-mdc-form-field-floating-label-scale: 0.75;
  display: inline-flex;
  flex-direction: column;
  min-width: 0;
  text-align: left;
  -moz-osx-font-smoothing: grayscale;
  -webkit-font-smoothing: antialiased;
  font-family: var(--%NS%mat-form-field-container-text-font, var(--%NS%mat-sys-body-large-font));
  line-height: var(--%NS%mat-form-field-container-text-line-height, var(--%NS%mat-sys-body-large-line-height));
  font-size: var(--%NS%mat-form-field-container-text-size, var(--%NS%mat-sys-body-large-size));
  letter-spacing: var(--%NS%mat-form-field-container-text-tracking, var(--%NS%mat-sys-body-large-tracking));
  font-weight: var(--%NS%mat-form-field-container-text-weight, var(--%NS%mat-sys-body-large-weight));
}
.mat-mdc-form-field .mdc-text-field--outlined .mdc-floating-label--float-above {
  font-size: calc(var(--%NS%mat-form-field-outlined-label-text-populated-size) * var(--%NS%mat-mdc-form-field-floating-label-scale));
}
.mat-mdc-form-field .mdc-text-field--outlined .mdc-notched-outline--upgraded .mdc-floating-label--float-above {
  font-size: var(--%NS%mat-form-field-outlined-label-text-populated-size);
}
[dir=rtl] .mat-mdc-form-field {
  text-align: right;
}

.mat-mdc-form-field-flex {
  display: inline-flex;
  align-items: baseline;
  box-sizing: border-box;
  width: 100%;
}

.mat-mdc-text-field-wrapper {
  width: 100%;
  z-index: 0;
}

.mat-mdc-form-field-icon-prefix,
.mat-mdc-form-field-icon-suffix {
  align-self: center;
  line-height: 0;
  pointer-events: auto;
  position: relative;
  z-index: 1;
}
.mat-mdc-form-field-icon-prefix > .mat-icon,
.mat-mdc-form-field-icon-suffix > .mat-icon {
  padding: 0 12px;
  box-sizing: content-box;
}

.mat-mdc-form-field-icon-prefix {
  color: var(--%NS%mat-form-field-leading-icon-color, var(--%NS%mat-sys-on-surface-variant));
}
.mat-form-field-disabled .mat-mdc-form-field-icon-prefix {
  color: var(--%NS%mat-form-field-disabled-leading-icon-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));
}

.mat-mdc-form-field-icon-suffix {
  color: var(--%NS%mat-form-field-trailing-icon-color, var(--%NS%mat-sys-on-surface-variant));
}
.mat-form-field-disabled .mat-mdc-form-field-icon-suffix {
  color: var(--%NS%mat-form-field-disabled-trailing-icon-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));
}
.mat-form-field-invalid .mat-mdc-form-field-icon-suffix {
  color: var(--%NS%mat-form-field-error-trailing-icon-color, var(--%NS%mat-sys-error));
}
.mat-form-field-invalid:not(.mat-focused):not(.mat-form-field-disabled) .mat-mdc-text-field-wrapper:hover .mat-mdc-form-field-icon-suffix {
  color: var(--%NS%mat-form-field-error-hover-trailing-icon-color, var(--%NS%mat-sys-on-error-container));
}
.mat-form-field-invalid.mat-focused .mat-mdc-text-field-wrapper .mat-mdc-form-field-icon-suffix {
  color: var(--%NS%mat-form-field-error-focus-trailing-icon-color, var(--%NS%mat-sys-error));
}

.mat-mdc-form-field-icon-prefix,
[dir=rtl] .mat-mdc-form-field-icon-suffix {
  padding: 0 4px 0 0;
}

.mat-mdc-form-field-icon-suffix,
[dir=rtl] .mat-mdc-form-field-icon-prefix {
  padding: 0 0 0 4px;
}

.mat-mdc-form-field-subscript-wrapper .mat-icon,
.mat-mdc-form-field label .mat-icon {
  width: 1em;
  height: 1em;
  font-size: inherit;
}

.mat-mdc-form-field-infix {
  flex: auto;
  min-width: 0;
  width: 180px;
  position: relative;
  box-sizing: border-box;
}
.mat-mdc-form-field-infix:has(textarea[cols]) {
  width: auto;
}

.mat-mdc-form-field .mdc-notched-outline__notch {
  margin-left: -1px;
  -webkit-clip-path: inset(-9em -999em -9em 1px);
  clip-path: inset(-9em -999em -9em 1px);
}
[dir=rtl] .mat-mdc-form-field .mdc-notched-outline__notch {
  margin-left: 0;
  margin-right: -1px;
  -webkit-clip-path: inset(-9em 1px -9em -999em);
  clip-path: inset(-9em 1px -9em -999em);
}

.mat-mdc-form-field.mat-form-field-animations-enabled .mdc-floating-label {
  transition: transform 150ms cubic-bezier(0.4, 0, 0.2, 1), color 150ms cubic-bezier(0.4, 0, 0.2, 1);
}
.mat-mdc-form-field.mat-form-field-animations-enabled .mdc-text-field__input {
  transition: opacity 150ms cubic-bezier(0.4, 0, 0.2, 1);
}
.mat-mdc-form-field.mat-form-field-animations-enabled .mdc-text-field__input::placeholder {
  transition: opacity 67ms cubic-bezier(0.4, 0, 0.2, 1);
}
.mat-mdc-form-field.mat-form-field-animations-enabled .mdc-text-field__input::-moz-placeholder {
  transition: opacity 67ms cubic-bezier(0.4, 0, 0.2, 1);
}
.mat-mdc-form-field.mat-form-field-animations-enabled .mdc-text-field__input::-webkit-input-placeholder {
  transition: opacity 67ms cubic-bezier(0.4, 0, 0.2, 1);
}
.mat-mdc-form-field.mat-form-field-animations-enabled .mdc-text-field__input:-ms-input-placeholder {
  transition: opacity 67ms cubic-bezier(0.4, 0, 0.2, 1);
}
.mat-mdc-form-field.mat-form-field-animations-enabled.mdc-text-field--no-label .mdc-text-field__input::placeholder, .mat-mdc-form-field.mat-form-field-animations-enabled.mdc-text-field--focused .mdc-text-field__input::placeholder {
  transition-delay: 40ms;
  transition-duration: 110ms;
}
.mat-mdc-form-field.mat-form-field-animations-enabled.mdc-text-field--no-label .mdc-text-field__input::-moz-placeholder, .mat-mdc-form-field.mat-form-field-animations-enabled.mdc-text-field--focused .mdc-text-field__input::-moz-placeholder {
  transition-delay: 40ms;
  transition-duration: 110ms;
}
.mat-mdc-form-field.mat-form-field-animations-enabled.mdc-text-field--no-label .mdc-text-field__input::-webkit-input-placeholder, .mat-mdc-form-field.mat-form-field-animations-enabled.mdc-text-field--focused .mdc-text-field__input::-webkit-input-placeholder {
  transition-delay: 40ms;
  transition-duration: 110ms;
}
.mat-mdc-form-field.mat-form-field-animations-enabled.mdc-text-field--no-label .mdc-text-field__input:-ms-input-placeholder, .mat-mdc-form-field.mat-form-field-animations-enabled.mdc-text-field--focused .mdc-text-field__input:-ms-input-placeholder {
  transition-delay: 40ms;
  transition-duration: 110ms;
}
.mat-mdc-form-field.mat-form-field-animations-enabled .mdc-text-field--%NS%filled:not(.mdc-ripple-upgraded):focus .mdc-text-field__ripple::before {
  transition-duration: 75ms;
}
.mat-mdc-form-field.mat-form-field-animations-enabled .mdc-line-ripple::after {
  transition: transform 180ms cubic-bezier(0.4, 0, 0.2, 1), opacity 180ms cubic-bezier(0.4, 0, 0.2, 1);
}
.mat-mdc-form-field.mat-form-field-animations-enabled .mat-mdc-form-field-hint-wrapper,
.mat-mdc-form-field.mat-form-field-animations-enabled .mat-mdc-form-field-error-wrapper {
  animation-duration: 300ms;
}

.mdc-notched-outline .mdc-floating-label {
  max-width: calc(100% + 1px);
}

.mdc-notched-outline--upgraded .mdc-floating-label--float-above {
  max-width: calc(133.3333333333% + 1px);
}
`],encapsulation:2})}return i})();var me$1=(()=>{class i{static ɵfac=function(t){return new(t||i)};static ɵmod=Re$1({type:i});static ɵinj=_e$2({imports:[Ib,it,hc]})}return i})();var jt$1=(()=>{class i{static ɵfac=function(t){return new(t||i)};static ɵcmp=it$4({type:i,selectors:[[`ng-component`]],hostAttrs:[`cdk-text-field-style-loader`,``],decls:0,vars:0,template:function(t,n){},styles:[`textarea.cdk-textarea-autosize {
  resize: none;
}

textarea.cdk-textarea-autosize-measuring {
  padding: 2px 0 !important;
  box-sizing: content-box !important;
  height: auto !important;
  overflow: hidden !important;
}

textarea.cdk-textarea-autosize-measuring-firefox {
  padding: 2px 0 !important;
  box-sizing: content-box !important;
  height: 0 !important;
}

@keyframes cdk-text-field-autofill-start { /*!*/ }
@keyframes cdk-text-field-autofill-end { /*!*/ }
.cdk-text-field-autofill-monitored:-webkit-autofill {
  animation: cdk-text-field-autofill-start 0s 1ms;
}

.cdk-text-field-autofill-monitored:not(:-webkit-autofill) {
  animation: cdk-text-field-autofill-end 0s 1ms;
}
`],encapsulation:2})}return i})();var qt$1={passive:!0};var nt=(()=>{class i{_platform=h$1(ye$2);_ngZone=h$1(j$3);_renderer=h$1(ot$5).createRenderer(null,null);_styleLoader=h$1(Wt$3);_monitoredElements=new Map;monitor(e){if(!this._platform.isBrowser)return On$2;this._styleLoader.load(jt$1);let t=Sn$1(e),n=this._monitoredElements.get(t);if(n)return n.subject;let r=new $$2,l=`cdk-text-field-autofilled`,s=C=>{C.animationName===`cdk-text-field-autofill-start`&&!t.classList.contains(l)?(t.classList.add(l),this._ngZone.run(()=>r.next({target:C.target,isAutofilled:!0}))):C.animationName===`cdk-text-field-autofill-end`&&t.classList.contains(l)&&(t.classList.remove(l),this._ngZone.run(()=>r.next({target:C.target,isAutofilled:!1})))},N=this._ngZone.runOutsideAngular(()=>(t.classList.add(`cdk-text-field-autofill-monitored`),this._renderer.listen(t,`animationstart`,s,qt$1)));return this._monitoredElements.set(t,{subject:r,unlisten:N}),r}stopMonitoring(e){let t=Sn$1(e),n=this._monitoredElements.get(t);n&&(n.unlisten(),n.subject.complete(),t.classList.remove(`cdk-text-field-autofill-monitored`),t.classList.remove(`cdk-text-field-autofilled`),this._monitoredElements.delete(t))}ngOnDestroy(){this._monitoredElements.forEach((e,t)=>this.stopMonitoring(t))}static ɵfac=function(t){return new(t||i)};static ɵprov=F$3({token:i,factory:i.ɵfac})}return i})();var rt=(()=>{class i{static ɵfac=function(t){return new(t||i)};static ɵmod=Re$1({type:i});static ɵinj=_e$2({})}return i})();var ot=new v(``);var at=new v(`MAT_INPUT_VALUE_ACCESSOR`);var lt=(()=>{class i{isErrorState(e,t){return!!(e&&e.invalid&&(e.touched||t&&t.submitted))}isSignalErrorState(e){if(!e)return!1;let t=e().invalid(),n=e().touched();return t&&n}static ɵfac=function(t){return new(t||i)};static ɵprov=F$3({token:i,factory:i.ɵfac})}return i})();var X=class{_defaultMatcher;_parentFormGroup;_parentForm;_stateChanges;errorState=!1;matcher;ngControl;formField;constructor(a,e,t,n,r){this._defaultMatcher=a,this._parentFormGroup=t,this._parentForm=n,this._stateChanges=r,e?hn$1(e.field)&&!e.updateValueAndValidity?(this.formField=e,this.ngControl=null):(this.formField=null,this.ngControl=e):this.ngControl=this.formField=null}updateErrorState(){let a=this.errorState,e=this._getCurrentErrorState(this.matcher||this._defaultMatcher);e!==a&&(this.errorState=e,this._stateChanges.next())}_getCurrentErrorState(a){if(this.formField&&a?.isSignalErrorState)return a.isSignalErrorState(this.formField.field())??!1;let e=this._parentFormGroup||this._parentForm,t=this.ngControl?this.ngControl.control:null;return a?.isErrorState(t,e)??!1}};var Ut$1=[`button`,`checkbox`,`file`,`hidden`,`image`,`radio`,`range`,`reset`,`submit`];var Gt$1=new v(`MAT_INPUT_CONFIG`);var Tn=(()=>{class i{_elementRef=h$1(fe$5);_platform=h$1(ye$2);ngControl=h$1(C,{optional:!0,self:!0});_autofillMonitor=h$1(nt);_ngZone=h$1(j$3);_formField=h$1(fe$1,{optional:!0});_renderer=h$1(bn$1);_uid=h$1(Rf).getId(`mat-input-`);_previousNativeValue;_inputValueAccessor;_signalBasedValueAccessor;_previousPlaceholder=null;_errorStateTracker;_config=h$1(Gt$1,{optional:!0});_cleanupIosKeyup;_cleanupWebkitWheel;_isServer=!1;_isNativeSelect=!1;_isTextarea=!1;_isInFormField=!1;focused=!1;stateChanges=new $$2;controlType=`mat-input`;autofilled=!1;get disabled(){return this._disabled}set disabled(e){this._disabled=lG(e),this.focused&&(this.focused=!1,this.stateChanges.next())}_disabled=!1;get id(){return this._id}set id(e){this._id=e||this._uid}_id;placeholder;name;get required(){return this._required??this.ngControl?.control?.hasValidator(de$2.required)??!1}set required(e){this._required=lG(e)}_required;get type(){return this._type}set type(e){this._type=e||`text`,this._validateType(),!this._isTextarea&&Q3().has(this._type)&&(this._elementRef.nativeElement.type=this._type)}_type=`text`;get errorStateMatcher(){return this._errorStateTracker.matcher}set errorStateMatcher(e){this._errorStateTracker.matcher=e}userAriaDescribedBy;get value(){return this._signalBasedValueAccessor?this._signalBasedValueAccessor.value():this._inputValueAccessor.value}set value(e){e!==this.value&&(this._signalBasedValueAccessor?this._signalBasedValueAccessor.value.set(e):this._inputValueAccessor.value=e,this.stateChanges.next())}get readonly(){return this._readonly}set readonly(e){this._readonly=lG(e)}_readonly=!1;disabledInteractive;get errorState(){return this._errorStateTracker.errorState}set errorState(e){this._errorStateTracker.errorState=e}_neverEmptyInputTypes=[`date`,`datetime`,`datetime-local`,`month`,`time`,`week`].filter(e=>Q3().has(e));constructor(){let e=h$1(Xt$1,{optional:!0}),t=h$1(Qt$1,{optional:!0}),n=h$1(lt),r=h$1(at,{optional:!0,self:!0}),l=h$1(ot,{optional:!0,self:!0}),s=this._elementRef.nativeElement,N=s.nodeName.toLowerCase();r?hn$1(r.value)?this._signalBasedValueAccessor=r:this._inputValueAccessor=r:this._inputValueAccessor=s,this._previousNativeValue=this.value,this.id=this.id,this._platform.IOS&&this._ngZone.runOutsideAngular(()=>{this._cleanupIosKeyup=this._renderer.listen(s,`keyup`,this._iOSKeyupListener)}),this._errorStateTracker=new X(n,l||this.ngControl,t,e,this.stateChanges),this._isServer=!this._platform.isBrowser,this._isNativeSelect=N===`select`,this._isTextarea=N===`textarea`,this._isInFormField=!!this._formField,this.disabledInteractive=this._config?.disabledInteractive||!1,this._isNativeSelect&&(this.controlType=s.multiple?`mat-native-select-multiple`:`mat-native-select`),this._signalBasedValueAccessor&&Ys(()=>{this._signalBasedValueAccessor.value(),this.stateChanges.next()})}ngAfterViewInit(){this._platform.isBrowser&&this._autofillMonitor.monitor(this._elementRef.nativeElement).subscribe(e=>{this.autofilled=e.isAutofilled,this.stateChanges.next()})}ngOnChanges(){this.stateChanges.next()}ngOnDestroy(){this.stateChanges.complete(),this._platform.isBrowser&&this._autofillMonitor.stopMonitoring(this._elementRef.nativeElement),this._cleanupIosKeyup?.(),this._cleanupWebkitWheel?.()}ngDoCheck(){this.ngControl&&(this.updateErrorState(),this.ngControl.disabled!==null&&this.ngControl.disabled!==this.disabled&&(this.disabled=this.ngControl.disabled,this.stateChanges.next())),this._dirtyCheckNativeValue(),this._dirtyCheckPlaceholder()}focus(e){this._elementRef.nativeElement.focus(e)}updateErrorState(){this._errorStateTracker.updateErrorState()}_focusChanged(e){if(e!==this.focused){if(!this._isNativeSelect&&e&&this.disabled&&this.disabledInteractive){let t=this._elementRef.nativeElement;t.type===`number`?(t.type=`text`,t.setSelectionRange(0,0),t.type=`number`):t.setSelectionRange(0,0)}this.focused=e,this.stateChanges.next()}}_onInput(){}_dirtyCheckNativeValue(){let e=this._elementRef.nativeElement.value;this._previousNativeValue!==e&&(this._previousNativeValue=e,this.stateChanges.next())}_dirtyCheckPlaceholder(){let e=this._getPlaceholder();if(e!==this._previousPlaceholder){let t=this._elementRef.nativeElement;this._previousPlaceholder=e,e?t.setAttribute(`placeholder`,e):t.removeAttribute(`placeholder`)}}_getPlaceholder(){return this.placeholder||null}_validateType(){Ut$1.indexOf(this._type)}_isNeverEmpty(){return this._neverEmptyInputTypes.indexOf(this._type)>-1}_isBadInput(){let e=this._elementRef.nativeElement.validity;return e&&e.badInput}get empty(){return!this._isNeverEmpty()&&!this._elementRef.nativeElement.value&&!this._isBadInput()&&!this.autofilled}get shouldLabelFloat(){if(this._isNativeSelect){let e=this._elementRef.nativeElement,t=e.options[0];return this.focused||e.multiple||!this.empty||!!(e.selectedIndex>-1&&t&&t.label)}else return this.focused&&!this.disabled||!this.empty}get describedByIds(){return this._elementRef.nativeElement.getAttribute(`aria-describedby`)?.split(` `)||[]}setDescribedByIds(e){let t=this._elementRef.nativeElement;e.length?t.setAttribute(`aria-describedby`,e.join(` `)):t.removeAttribute(`aria-describedby`)}onContainerClick(){this.focused||this.focus()}_isInlineSelect(){let e=this._elementRef.nativeElement;return this._isNativeSelect&&(e.multiple||e.size>1)}_iOSKeyupListener=e=>{let t=e.target;!t.value&&t.selectionStart===0&&t.selectionEnd===0&&(t.setSelectionRange(1,1),t.setSelectionRange(0,0))};_getReadonlyAttribute(){return this._isNativeSelect?null:this.readonly||this.disabled&&this.disabledInteractive?`true`:null}static ɵfac=function(t){return new(t||i)};static ɵdir=Oe$1({type:i,selectors:[[`input`,`matInput`,``],[`textarea`,`matInput`,``],[`select`,`matNativeControl`,``],[`input`,`matNativeControl`,``],[`textarea`,`matNativeControl`,``]],hostAttrs:[1,`mat-mdc-input-element`],hostVars:21,hostBindings:function(t,n){t&1&&Ry(`focus`,function(){return n._focusChanged(!0)})(`blur`,function(){return n._focusChanged(!1)})(`input`,function(){return n._onInput()}),t&2&&(xy(`id`,n.id)(`disabled`,n.disabled&&!n.disabledInteractive)(`required`,n.required),li$1(`name`,n.name||null)(`readonly`,n._getReadonlyAttribute())(`aria-disabled`,n.disabled&&n.disabledInteractive?`true`:null)(`aria-invalid`,n.empty&&n.required?null:n.errorState)(`aria-required`,n.required)(`id`,n.id),In$2(`mat-input-server`,n._isServer)(`mat-mdc-form-field-textarea-control`,n._isInFormField&&n._isTextarea)(`mat-mdc-form-field-input-control`,n._isInFormField)(`mat-mdc-input-disabled-interactive`,n.disabledInteractive)(`mdc-text-field__input`,n._isInFormField)(`mat-mdc-native-select-inline`,n._isInlineSelect()))},inputs:{disabled:`disabled`,id:`id`,placeholder:`placeholder`,name:`name`,required:`required`,type:`type`,errorStateMatcher:`errorStateMatcher`,userAriaDescribedBy:[0,`aria-describedby`,`userAriaDescribedBy`],value:`value`,readonly:`readonly`,disabledInteractive:[2,`disabledInteractive`,`disabledInteractive`,wt$5]},exportAs:[`matInput`],features:[nv([{provide:ce$1,useExisting:i}]),ri$1]})}return i})();var Rn=(()=>{class i{static ɵfac=function(t){return new(t||i)};static ɵmod=Re$1({type:i});static ɵinj=_e$2({imports:[me$1,me$1,rt,hc]})}return i})();function kt(t){return t===1?1:5}var _t=[`hu`,[[`de.`,`du.`]],void 0,[[`V`,`H`,`K`,`Sz`,`Cs`,`P`,`Sz`],[`V`,`H`,`K`,`Sze`,`Cs`,`P`,`Szo`],[`vasárnap`,`hétfő`,`kedd`,`szerda`,`csütörtök`,`péntek`,`szombat`],[`V`,`H`,`K`,`Sze`,`Cs`,`P`,`Szo`]],void 0,[[`J`,`F`,`M`,`Á`,`M`,`J`,`J`,`A`,`Sz`,`O`,`N`,`D`],[`jan.`,`febr.`,`márc.`,`ápr.`,`máj.`,`jún.`,`júl.`,`aug.`,`szept.`,`okt.`,`nov.`,`dec.`],[`január`,`február`,`március`,`április`,`május`,`június`,`július`,`augusztus`,`szeptember`,`október`,`november`,`december`]],void 0,[[`ie.`,`isz.`],[`i. e.`,`i. sz.`],[`Krisztus előtt`,`időszámításunk szerint`]],1,[6,0],[`y. MM. dd.`,`y. MMM d.`,`y. MMMM d.`,`y. MMMM d., EEEE`],[`H:mm`,`H:mm:ss`,`H:mm:ss z`,`H:mm:ss zzzz`],[`{1} {0}`,void 0,void 0,void 0],[`,`,`\xA0`,`;`,`%`,`+`,`-`,`E`,`×`,`‰`,`∞`,`NaN`,`:`],[`#,##0.###`,`#,##0%`,`#,##0.00\xA0¤`,`#E0`],`HUF`,`Ft`,`magyar forint`,{AUD:[void 0,`$`],BRL:[void 0,`R$`],BYN:[void 0,`р.`],CAD:[void 0,`$`],CNY:[void 0,`¥`],EUR:[void 0,`€`],GBP:[void 0,`£`],HKD:[void 0,`$`],HUF:[`Ft`],ILS:[void 0,`₪`],INR:[void 0,`₹`],KRW:[void 0,`₩`],MXN:[void 0,`$`],NZD:[void 0,`$`],PHP:[void 0,`₱`],TWD:[void 0,`NT$`],USD:[void 0,`$`],VND:[void 0,`₫`],XCD:[void 0,`$`]},`ltr`,kt];var Pt=/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|(?:(?:\+|-)\d{2}:\d{2}))?)?$/;var It=/^(\d?\d)[:.](\d?\d)(?:[:.](\d?\d))?\s*(AM|PM)?$/i;function xe(t,r){let e=Array(t);for(let n=0;n<t;n++)e[n]=r(n);return e}var Ft=(()=>{class t extends l{_matDateLocale=h$1(m$1,{optional:!0});constructor(){super();let e=h$1(m$1,{optional:!0});e!==void 0&&(this._matDateLocale=e),super.setLocale(this._matDateLocale)}getYear(e){return e.getFullYear()}getMonth(e){return e.getMonth()}getDate(e){return e.getDate()}getDayOfWeek(e){return e.getDay()}getMonthNames(e){let n=new Intl.DateTimeFormat(this.locale,{month:e,timeZone:`utc`});return xe(12,i=>this._format(n,new Date(2017,i,1)))}getDateNames(){let e=new Intl.DateTimeFormat(this.locale,{day:`numeric`,timeZone:`utc`});return xe(31,n=>this._format(e,new Date(2017,0,n+1)))}getDayOfWeekNames(e){let n=new Intl.DateTimeFormat(this.locale,{weekday:e,timeZone:`utc`});return xe(7,i=>this._format(n,new Date(2017,0,i+1)))}getYearName(e){let n=new Intl.DateTimeFormat(this.locale,{year:`numeric`,timeZone:`utc`});return this._format(n,e)}getFirstDayOfWeek(){if(typeof Intl<`u`&&Intl.Locale){let e=new Intl.Locale(this.locale),n=(e.getWeekInfo?.()||e.weekInfo)?.firstDay??0;return n===7?0:n}return 0}getNumDaysInMonth(e){return this.getDate(this._createDateWithOverflow(this.getYear(e),this.getMonth(e)+1,0))}clone(e){return new Date(e.getTime())}createDate(e,n,i){let s=this._createDateWithOverflow(e,n,i);return s.getMonth(),s}today(){return new Date}parse(e,n){return typeof e==`number`?new Date(e):e?new Date(Date.parse(e)):null}format(e,n){if(!this.isValid(e))throw Error(`NativeDateAdapter: Cannot format invalid date.`);let i=new Intl.DateTimeFormat(this.locale,J$4(M$2({},n),{timeZone:`utc`}));return this._format(i,e)}addCalendarYears(e,n){return this.addCalendarMonths(e,n*12)}addCalendarMonths(e,n){let i=this._createDateWithOverflow(this.getYear(e),this.getMonth(e)+n,this.getDate(e));return this.getMonth(i)!=((this.getMonth(e)+n)%12+12)%12&&(i=this._createDateWithOverflow(this.getYear(i),this.getMonth(i),0)),i}addCalendarDays(e,n){return this._createDateWithOverflow(this.getYear(e),this.getMonth(e),this.getDate(e)+n)}toIso8601(e){return[e.getUTCFullYear(),this._2digit(e.getUTCMonth()+1),this._2digit(e.getUTCDate())].join(`-`)}deserialize(e){if(typeof e==`string`){if(!e)return null;if(Pt.test(e)){let n=new Date(e);if(this.isValid(n))return n}}return super.deserialize(e)}isDateInstance(e){return e instanceof Date}isValid(e){return!isNaN(e.getTime())}invalid(){return new Date(NaN)}setTime(e,n,i,s){let p=this.clone(e);return p.setHours(n,i,s,0),p}getHours(e){return e.getHours()}getMinutes(e){return e.getMinutes()}getSeconds(e){return e.getSeconds()}parseTime(e,n){if(typeof e!=`string`)return e instanceof Date?new Date(e.getTime()):null;let i=e.trim();if(i.length===0)return null;let s=this._parseTimeString(i);if(s===null){let p=i.replace(/[^0-9:(AM|PM)]/gi,``).trim();p.length>0&&(s=this._parseTimeString(p))}return s||this.invalid()}addSeconds(e,n){return new Date(e.getTime()+n*1e3)}_createDateWithOverflow(e,n,i){let s=new Date;return s.setFullYear(e,n,i),s.setHours(0,0,0,0),s}_2digit(e){return(`00`+e).slice(-2)}_format(e,n){let i=new Date;return i.setUTCFullYear(n.getFullYear(),n.getMonth(),n.getDate()),i.setUTCHours(n.getHours(),n.getMinutes(),n.getSeconds(),n.getMilliseconds()),e.format(i)}_parseTimeString(e){let n=e.toUpperCase().match(It);if(n){let i=parseInt(n[1]),s=parseInt(n[2]),p=n[3]==null?void 0:parseInt(n[3]),y=n[4];if(i===12?i=y===`AM`?0:i:y===`PM`&&(i+=12),Ce(i,0,23)&&Ce(s,0,59)&&(p==null||Ce(p,0,59)))return this.setTime(this.today(),i,s,p||0)}return null}static ɵfac=function(n){return new(n||t)};static ɵprov=F$3({token:t,factory:t.ɵfac,autoProvided:!1})}return t})();function Ce(t,r,e){return!isNaN(t)&&t>=r&&t<=e}var At={parse:{dateInput:null,timeInput:null},display:{dateInput:{year:`numeric`,month:`numeric`,day:`numeric`},timeInput:{hour:`numeric`,minute:`numeric`},monthYearLabel:{year:`numeric`,month:`short`},dateA11yLabel:{year:`numeric`,month:`long`,day:`numeric`},monthYearA11yLabel:{year:`numeric`,month:`long`},timeOptionLabel:{hour:`numeric`,minute:`numeric`}}};function Mt(t=At){return[{provide:l,useClass:Ft},{provide:d$1,useValue:t}]}var we=`Service workers are disabled or not supported by this browser`;var z=class{serviceWorker;worker;registration;events;constructor(r,e){if(this.serviceWorker=r,!r)this.worker=this.events=this.registration=new N$2(n=>n.error(new y$1(5601,!1)));else{let n=null,i=new $$2;this.worker=new N$2(_=>(n!==null&&_.next(n),i.subscribe(H=>_.next(H))));let s=()=>{let{controller:_}=r;_!==null&&(n=_,i.next(n))};r.addEventListener(`controllerchange`,s),s(),this.registration=this.worker.pipe(Nc(()=>r.getRegistration().then(_=>{if(!_)throw new y$1(5601,!1);return _})));let p=new $$2;this.events=p.asObservable();let y=_=>{let{data:H}=_;H?.type&&p.next(H)};r.addEventListener(`message`,y),e?.get(hr$1,null,{optional:!0})?.onDestroy(()=>{r.removeEventListener(`controllerchange`,s),r.removeEventListener(`message`,y)})}}postMessage(r,e){return new Promise(n=>{this.worker.pipe(Qt$3(1)).subscribe(i=>{i.postMessage(M$2({action:r},e)),n()})})}postMessageWithOperation(r,e,n){let i=this.waitForOperationCompleted(n),s=this.postMessage(r,e);return Promise.all([s,i]).then(([,p])=>p)}generateNonce(){return Math.round(Math.random()*1e7)}eventsOfType(r){let e;return typeof r==`string`?e=n=>n.type===r:e=n=>r.includes(n.type),this.events.pipe(dt$2(e))}nextEventOfType(r){return this.eventsOfType(r).pipe(Qt$3(1))}waitForOperationCompleted(r){return new Promise((e,n)=>{this.eventsOfType(`OPERATION_COMPLETED`).pipe(dt$2(i=>i.nonce===r),Qt$3(1),oe$1(i=>{if(i.result!==void 0)return i.result;throw new Error(i.error)})).subscribe({next:e,error:n})})}get isEnabled(){return!!this.serviceWorker}};var zt=(()=>{class t{sw;messages;notificationClicks;notificationCloses;pushSubscriptionChanges;subscription;get isEnabled(){return this.sw.isEnabled}pushManager=null;subscriptionChanges=new $$2;constructor(e){if(this.sw=e,!e.isEnabled){this.messages=OD,this.notificationClicks=OD,this.notificationCloses=OD,this.pushSubscriptionChanges=OD,this.subscription=OD;return}this.messages=this.sw.eventsOfType(`PUSH`).pipe(oe$1(i=>i.data)),this.notificationClicks=this.sw.eventsOfType(`NOTIFICATION_CLICK`).pipe(oe$1(i=>i.data)),this.notificationCloses=this.sw.eventsOfType(`NOTIFICATION_CLOSE`).pipe(oe$1(i=>i.data)),this.pushSubscriptionChanges=this.sw.eventsOfType(`PUSH_SUBSCRIPTION_CHANGE`).pipe(oe$1(i=>i.data)),this.pushManager=this.sw.registration.pipe(oe$1(i=>i.pushManager));let n=this.pushManager.pipe(Nc(i=>i.getSubscription()));this.subscription=new N$2(i=>{let s=n.subscribe(i),p=this.subscriptionChanges.subscribe(i);return()=>{s.unsubscribe(),p.unsubscribe()}})}requestSubscription(e){if(!this.sw.isEnabled||this.pushManager===null)return Promise.reject(new Error(we));let n={userVisibleOnly:!0},i=this.decodeBase64(e.serverPublicKey.replace(/_/g,`/`).replace(/-/g,`+`)),s=new Uint8Array(new ArrayBuffer(i.length));for(let p=0;p<i.length;p++)s[p]=i.charCodeAt(p);return n.applicationServerKey=s,new Promise((p,y)=>{this.pushManager.pipe(Nc(L=>L.subscribe(n)),Qt$3(1)).subscribe({next:L=>{this.subscriptionChanges.next(L),p(L)},error:y})})}unsubscribe(){if(!this.sw.isEnabled)return Promise.reject(new Error(we));let e=n=>{if(n===null)throw new y$1(5602,!1);return n.unsubscribe().then(i=>{if(!i)throw new y$1(5603,!1);this.subscriptionChanges.next(null)})};return new Promise((n,i)=>{this.subscription.pipe(Qt$3(1),Nc(e)).subscribe({next:n,error:i})})}decodeBase64(e){return atob(e)}static ɵfac=function(n){return new(n||t)(S$1(z))};static ɵprov=R$2({token:t,factory:t.ɵfac})}return t})();var Ee=(()=>{class t{sw;versionUpdates;unrecoverable;get isEnabled(){return this.sw.isEnabled}ongoingCheckForUpdate=null;constructor(e){if(this.sw=e,!e.isEnabled){this.versionUpdates=OD,this.unrecoverable=OD;return}this.versionUpdates=this.sw.eventsOfType([`VERSION_DETECTED`,`VERSION_INSTALLATION_FAILED`,`VERSION_READY`,`NO_NEW_VERSION_DETECTED`]),this.unrecoverable=this.sw.eventsOfType(`UNRECOVERABLE_STATE`)}checkForUpdate(){if(!this.sw.isEnabled)return Promise.reject(new Error(we));if(this.ongoingCheckForUpdate)return this.ongoingCheckForUpdate;let e=this.sw.generateNonce();return this.ongoingCheckForUpdate=this.sw.postMessageWithOperation(`CHECK_FOR_UPDATES`,{nonce:e},e).finally(()=>{this.ongoingCheckForUpdate=null}),this.ongoingCheckForUpdate}activateUpdate(){if(!this.sw.isEnabled)return Promise.reject(new y$1(5601,!1));let e=this.sw.generateNonce();return this.sw.postMessageWithOperation(`ACTIVATE_UPDATE`,{nonce:e},e)}static ɵfac=function(n){return new(n||t)(S$1(z))};static ɵprov=R$2({token:t,factory:t.ɵfac})}return t})();var Ct=new v(``);function Rt(){let t=h$1(W);if(!(`serviceWorker`in navigator&&t.enabled!==!1))return;let r=h$1(Ct),e=h$1(j$3),n=h$1(hr$1);e.runOutsideAngular(()=>{let i=navigator.serviceWorker,s=()=>i.controller?.postMessage({action:`INITIALIZE`});i.addEventListener(`controllerchange`,s),n.onDestroy(()=>{i.removeEventListener(`controllerchange`,s)})}),e.runOutsideAngular(()=>{let i,{registrationStrategy:s}=t;if(typeof s==`function`)i=new Promise(p=>s().subscribe(()=>p()));else{let[p,...y]=(s||`registerWhenStable:30000`).split(`:`);switch(p){case`registerImmediately`:i=Promise.resolve();break;case`registerWithDelay`:i=xt(+y[0]||0);break;case`registerWhenStable`:i=Promise.race([n.whenStable(),xt(+y[0])]);break;default:throw new y$1(5600,!1)}}i.then(()=>{n.destroyed||navigator.serviceWorker.register(r,{scope:t.scope,updateViaCache:t.updateViaCache,type:t.type}).catch(p=>console.error(mt$2(5604,!1)))})})}function xt(t){return new Promise(r=>setTimeout(r,t))}function Lt(){let t=h$1(W),r=h$1(K$4);return new z(t.enabled!==!1?navigator.serviceWorker:void 0,r)}var W=class{enabled;updateViaCache;type;scope;registrationStrategy};function wt(t,r={}){return an$3([zt,Ee,{provide:Ct,useValue:t},{provide:W,useValue:r},{provide:z,useFactory:Lt},yS(Rt)])}var Et=[{path:``,pathMatch:`full`,redirectTo:`naplo`},{path:`naplo`,title:`Napló | FeedMe`,loadComponent:()=>import(`./chunk-C_i2nNq-.js`).then(t=>t.Diary)},{path:`osszesito-naplo`,title:`Összesítő napló | FeedMe`,loadComponent:()=>import(`./chunk-CPqk8p3O.js`).then(t=>t.Overview)},{path:`etelek`,title:`Ételek | FeedMe`,loadComponent:()=>import(`./chunk-BUy2TFVj.js`).then(t=>t.Foods)},{path:`fozes`,title:`Főzés | FeedMe`,loadComponent:()=>import(`./chunk-Cudk9k_0.js`).then(t=>t.Cooking)},{path:`bevasarlas`,title:`Bevásárlólista | FeedMe`,loadComponent:()=>import(`./chunk-BUMaO2IW.js`).then(t=>t.Shopping)},{path:`beallitasok`,title:`Beállítások | FeedMe`,loadComponent:()=>import(`./chunk-BwHcipoW.js`).then(t=>t.Profile)},{path:`szinkron`,title:`Szinkron | FeedMe`,loadComponent:()=>import(`./chunk-D2-dftTB.js`).then(t=>t.Sync)},{path:`korabbi-fozesek`,title:`Korábbi főzések | FeedMe`,loadComponent:()=>import(`./chunk-C2kgsTH0.js`).then(t=>t.CookingLog)},{path:`**`,redirectTo:`naplo`}];$$(_t);var St={providers:[ME(),Uo(Et,$o(),Po({scrollPositionRestoration:`top`})),wt(`ngsw-worker.js`,{enabled:!EU()}),Mt(),{provide:oo$1,useValue:`hu`},{provide:m$1,useValue:`hu-HU`}]};var jt=()=>[import(`./chunk-BWEaLiez.js`).then(t=>t.QrScanner)];function Vt(t,r){if(t&1){let e=hT();Ea(0,`fm-qr-scanner`,4),Ry(`found`,function(i){ah(e);return ch(bT(2).read(i))})(`cancelled`,function(){ah(e);return ch(bT(2).join(!1))}),Ld()}}function Bt(t,r){t&1&&(Ea(0,`p`,3),WT(1,` A Macen lépj be a FeedMe-be, és a Szinkron oldalon nyomd meg az „Új készülék összekapcsolása” gombot. Az ott megjelenő kódot olvasd be. `),Ld(),yy(2,Vt,1,0),nT(3,2,jt),rT())}function Ut(t,r){t&1&&(Ea(0,`p`,3),WT(1,`Válassz nevet és jelszót a belépéshez.`),Ld())}function Wt(t,r){t&1&&(Ea(0,`mat-error`),WT(1,`Add meg a felhasználóneved.`),Ld())}function Ht(t,r){t&1&&(Ea(0,`mat-error`),WT(1,`Add meg a jelszavad.`),Ld())}function $t(t,r){t&1&&(Ea(0,`mat-error`),WT(1,`Legalább 6 karakter legyen.`),Ld())}function Yt(t,r){t&1&&(Ea(0,`mat-error`),WT(1,`Nem egyezik a két jelszó.`),Ld())}function Gt(t,r){if(t&1&&(Ea(0,`mat-form-field`)(1,`mat-label`),WT(2,`Jelszó még egyszer`),Ld(),Cy(3,`input`,13),ww(),di$1(4,Yt,2,0,`mat-error`),Ld(),Ea(5,`p`,14),WT(6,`Elfelejtett jelszót nem lehet visszaállítani, ezért jegyezd fel.`),Ld()),t&2){let e=bT(2);si$1(3),Ty(`type`,e.hidePassword()?`password`:`text`),Tw(),si$1(),fi$1(e.form.controls.again.hasError(`different`)?4:-1)}}function Kt(t,r){t&1&&(Ea(0,`p`,9),WT(1),Ld()),t&2&&(si$1(),qy(r))}function Zt(t,r){t&1&&Cy(0,`mat-progress-bar`,11)}function qt(t,r){if(t&1){let e=hT();Ea(0,`button`,15),Ry(`click`,function(){ah(e);return ch(bT(2).join(!0))}),WT(1,` Van már fiókom `),Ld()}if(t&2)Ty(`disabled`,bT(2).submitting())}function Xt(t,r){if(t&1){let e=hT();di$1(0,Ut,2,0,`p`,3),Ea(1,`form`,5),Ry(`ngSubmit`,function(){ah(e);return ch(bT().submit())}),Ea(2,`mat-form-field`)(3,`mat-label`),WT(4,`Felhasználónév`),Ld(),Cy(5,`input`,6),ww(),di$1(6,Wt,2,0,`mat-error`),Ld(),Ea(7,`mat-form-field`)(8,`mat-label`),WT(9,`Jelszó`),Ld(),Cy(10,`input`,7),ww(),Ea(11,`button`,8),Ry(`click`,function(){ah(e);let i=bT();return ch(i.hidePassword.set(!i.hidePassword()))}),Ea(12,`mat-icon`),WT(13),Ld()(),di$1(14,Ht,2,0,`mat-error`)(15,$t,2,0,`mat-error`),Ld(),di$1(16,Gt,7,2),di$1(17,Kt,2,1,`p`,9),Ea(18,`button`,10),WT(19),Ld()(),di$1(20,Zt,1,0,`mat-progress-bar`,11),di$1(21,qt,2,1,`button`,12)}if(t&2){let e,n=bT();fi$1(n.isNew()?0:-1),si$1(),Ty(`formGroup`,n.form),si$1(4),Tw(),si$1(),fi$1(n.form.controls.username.hasError(`required`)?6:-1),si$1(4),Ty(`type`,n.hidePassword()?`password`:`text`),li$1(`autocomplete`,n.isNew()?`new-password`:`current-password`),Tw(),si$1(),li$1(`aria-label`,n.hidePassword()?`Jelszó megjelenítése`:`Jelszó elrejtése`),si$1(2),qy(n.hidePassword()?`visibility_off`:`visibility`),si$1(),fi$1(n.form.controls.password.hasError(`required`)?14:n.form.controls.password.hasError(`short`)?15:-1),si$1(2),fi$1(n.isNew()?16:-1),si$1(),fi$1((e=n.error())?17:-1,e),si$1(),Ty(`disabled`,n.submitting()),si$1(),Hd(` `,n.isNew()?`Létrehozás és belépés`:`Belépés`,` `),si$1(),fi$1(n.submitting()?20:-1),si$1(),fi$1(n.isNew()?21:-1)}}var le=class t{fb=h$1(xn);account=h$1(l$1);link=h$1(H$1);router=h$1(ue$2);isNew=mC(()=>this.account.state()===`none`);joining=Lt$3(!1);submitting=Lt$3(!1);error=Lt$3(null);hidePassword=Lt$3(!0);form=this.fb.nonNullable.group({username:[this.account.username()??``,[de$2.required,de$2.maxLength(64)]],password:[``,[de$2.required,de$2.maxLength(256),this.whenNew(o$1)]],again:[``,[this.whenNew(n)]]});async submit(){if(this.form.controls.again.updateValueAndValidity(),this.form.markAllAsTouched(),this.form.invalid||this.submitting())return;let{username:r,password:e}=this.form.getRawValue();this.submitting.set(!0),this.error.set(null);try{this.isNew()?await this.account.create(r,e):await this.account.signIn(r,e)||this.error.set(`Hibás felhasználónév vagy jelszó.`)}catch(n){this.error.set(n instanceof Error?n.message:`A belépés nem sikerült.`)}finally{this.submitting.set(!1)}}join(r){this.joining.set(r),this.error.set(null)}async read(r){this.joining.set(!1);let e=X$3(r);if(!e){this.error.set(`Ez nem a FeedMe QR-kódja. Azt olvasd be, amit a Mac mutat.`);return}this.submitting.set(!0),this.error.set(null);try{await this.link.pair(e,s$1()),await this.router.navigateByUrl(`/szinkron`)}catch(n){this.error.set(k$1(n))}finally{this.submitting.set(!1)}}whenNew(r){return e=>this.isNew()?r(e):null}static ɵfac=function(e){return new(e||t)};static ɵcmp=it$4({type:t,selectors:[[`fm-sign-in`]],decls:8,vars:1,consts:[[1,`page`],[1,`card`],[1,`brand`],[1,`lead`],[3,`found`,`cancelled`],[3,`ngSubmit`,`formGroup`],[`matInput`,``,`type`,`text`,`formControlName`,`username`,`autocomplete`,`username`,`autocapitalize`,`none`,`autocorrect`,`off`,`spellcheck`,`false`],[`matInput`,``,`formControlName`,`password`,3,`type`],[`matIconButton`,``,`matSuffix`,``,`type`,`button`,3,`click`],[`role`,`alert`,1,`error`],[`matButton`,`filled`,`type`,`submit`,3,`disabled`],[`mode`,`indeterminate`],[`matButton`,``,`type`,`button`,1,`join`,3,`disabled`],[`matInput`,``,`formControlName`,`again`,`autocomplete`,`new-password`,3,`type`],[1,`note`],[`matButton`,``,`type`,`button`,1,`join`,3,`click`,`disabled`]],template:function(e,n){e&1&&(Ea(0,`main`,0)(1,`section`,1)(2,`h1`,2),WT(3,`Feed`),Ea(4,`span`),WT(5,`Me`),Ld()(),di$1(6,Bt,5,0)(7,Xt,22,14),Ld()()),e&2&&(si$1(6),fi$1(n.joining()?6:7))},dependencies:[Pn,On,$e$1,Nn,In,Qt$1,ln$1,rW,nW,ox,me$1,it,de$1,kt$1,zt$1,yt$2,wt$3,Rn,Tn,Z$2,L$1],styles:[`[_nghost-%COMP%]{flex:1;display:flex}.page[_ngcontent-%COMP%]{flex:1;display:grid;place-items:center;padding:calc(24px + env(safe-area-inset-top)) 16px calc(24px + env(safe-area-inset-bottom))}.card[_ngcontent-%COMP%]{width:100%;max-width:380px;padding:24px}.brand[_ngcontent-%COMP%]{margin:0 0 16px;font:var(--%NS%mat-sys-headline-medium);font-weight:600}.brand[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]{color:var(--%NS%fm-accent)}.lead[_ngcontent-%COMP%]{margin:0 0 16px;color:var(--%NS%fm-text-muted)}form[_ngcontent-%COMP%]{display:flex;flex-direction:column;gap:8px}.note[_ngcontent-%COMP%]{margin:0;color:var(--%NS%fm-text-muted);font:var(--%NS%mat-sys-body-small)}.error[_ngcontent-%COMP%]{margin:0;color:var(--%NS%mat-sys-error)}button[type=submit][_ngcontent-%COMP%]{margin-top:8px}.join[_ngcontent-%COMP%]{width:100%;margin-top:8px}`]})};var ce=class t{static ɵfac=function(e){return new(e||t)};static ɵcmp=it$4({type:t,selectors:[[`fm-content-wrapper`]],decls:2,vars:0,consts:[[1,`content`]],template:function(e,n){e&1&&(Ea(0,`main`,0),Cy(1,`router-outlet`),Ld())},dependencies:[fr],styles:[`[_nghost-%COMP%]{flex:1;display:flex}.content[_ngcontent-%COMP%]{flex:1;min-width:0;width:100%;max-width:var(--%NS%fm-content-max);margin:0 auto;padding:24px calc(var(--%NS%fm-gap) + env(safe-area-inset-right)) calc(24px + env(safe-area-inset-bottom)) calc(var(--%NS%fm-gap) + env(safe-area-inset-left))}@media(max-width:640px){.content[_ngcontent-%COMP%]{padding:12px 10px calc(20px + var(--%NS%fm-tab-bar) + env(safe-area-inset-bottom))}}`]})};var Jt=`feedme.theme`;var Qt=300;var de=class t{document=h$1(k$3);current=Lt$3(this.document.documentElement.getAttribute(`data-theme`)===`light`?`light`:`dark`);theme=this.current.asReadonly();toggle(){this.set(this.current()===`dark`?`light`:`dark`)}set(r){let e=this.document.documentElement;e.classList.add(`fm-theme-switching`),e.setAttribute(`data-theme`,r),setTimeout(()=>e.classList.remove(`fm-theme-switching`),Qt),this.current.set(r);try{localStorage.setItem(Jt,r)}catch{}}static ɵfac=function(e){return new(e||t)};static ɵprov=F$3({token:t,factory:t.ɵfac})};var pe=class t{theme=h$1(de);isDark=mC(()=>this.theme.theme()===`dark`);toggleTheme(){this.theme.toggle()}static ɵfac=function(e){return new(e||t)};static ɵcmp=it$4({type:t,selectors:[[`fm-header`]],decls:19,vars:3,consts:[[1,`header`],[1,`inner`],[`routerLink`,`/naplo`,1,`brand`],[1,`mark`],[1,`name`],[1,`name-accent`],[1,`right`],[`type`,`button`,1,`round-button`,3,`click`],[`routerLink`,`/szinkron`,`aria-label`,`Szinkron`,`title`,`Szinkron`,1,`round-button`],[`routerLink`,`/beallitasok`,`aria-label`,`Beállítások`,`title`,`Beállítások`,1,`round-button`]],template:function(e,n){e&1&&(Ea(0,`header`,0)(1,`div`,1)(2,`a`,2)(3,`span`,3),WT(4,`FM`),Ld(),Ea(5,`span`,4),WT(6,`Feed`),Ea(7,`span`,5),WT(8,`Me`),Ld()()(),Ea(9,`div`,6)(10,`button`,7),Ry(`click`,function(){return n.toggleTheme()}),Ea(11,`mat-icon`),WT(12),Ld()(),Ea(13,`a`,8)(14,`mat-icon`),WT(15,`sync`),Ld()(),Ea(16,`a`,9)(17,`mat-icon`),WT(18,`settings`),Ld()()()()()),e&2&&(si$1(10),li$1(`aria-label`,n.isDark()?`Világos téma`:`Sötét téma`)(`title`,n.isDark()?`Világos téma`:`Sötét téma`),si$1(2),qy(n.isDark()?`light_mode`:`dark_mode`))},dependencies:[yt$2,wt$3,Dt$2],styles:[`.header[_ngcontent-%COMP%]{position:relative;background:var(--%NS%fm-header-bg);color:var(--%NS%fm-header-text);box-shadow:0 2px 12px #00000059}.header[_ngcontent-%COMP%]:after{content:"";position:absolute;inset:auto 0 0;height:2px;background:linear-gradient(90deg,transparent,#ff8a1f 20%,#ffb35c 50%,#ff8a1f 80%,transparent);box-shadow:0 0 10px #ff8a1f99}.inner[_ngcontent-%COMP%]{max-width:var(--%NS%fm-content-max);margin:0 auto;padding:12px var(--%NS%fm-gap);padding-top:calc(12px + env(safe-area-inset-top));display:flex;align-items:center;justify-content:space-between;gap:var(--%NS%fm-gap)}.right[_ngcontent-%COMP%]{display:flex;align-items:center;gap:8px}.brand[_ngcontent-%COMP%]{flex:0 0 auto;display:flex;align-items:center;gap:10px;text-decoration:none;color:inherit}.mark[_ngcontent-%COMP%]{display:grid;place-items:center;width:34px;height:34px;border-radius:var(--%NS%fm-radius);background:linear-gradient(180deg,rgba(255,255,255,.4),rgba(255,255,255,.08) 48%,transparent 52%,rgba(0,0,0,.18)),linear-gradient(135deg,#ffa53d,#f06b00);box-shadow:inset 0 1px #ffffff80,0 0 14px #ff8a1f73;color:#1c0b00;font-weight:800;font-size:13px;letter-spacing:.5px}.name[_ngcontent-%COMP%]{font-size:19px;font-weight:600;letter-spacing:.2px}.name-accent[_ngcontent-%COMP%]{color:#ff8a1f}.round-button[_ngcontent-%COMP%]{display:grid;place-items:center;width:36px;height:36px;padding:0;border:1px solid rgba(255,255,255,.1);border-radius:999px;background:linear-gradient(180deg,#ffffff1a,#ffffff05);color:#ffb35c;text-decoration:none;cursor:pointer;transition:background .2s ease,box-shadow .2s ease,transform .3s ease}.round-button[_ngcontent-%COMP%]:hover{background:linear-gradient(180deg,#ff8a1f40,#ff8a1f14);box-shadow:0 0 12px #ff8a1f66;transform:rotate(20deg)}.round-button[_ngcontent-%COMP%]:focus-visible{outline:2px solid var(--%NS%fm-accent);outline-offset:2px}@media(prefers-reduced-motion:reduce){.round-button[_ngcontent-%COMP%]:hover{transform:none}}@media(pointer:coarse){.round-button[_ngcontent-%COMP%]{width:44px;height:44px}.inner[_ngcontent-%COMP%]{padding-bottom:8px;padding-top:calc(8px + env(safe-area-inset-top))}}`]})};var en=(t,r)=>r.path;function tn(t,r){if(t&1&&(Ea(0,`li`)(1,`a`,3)(2,`mat-icon`,4),WT(3),Ld(),Ea(4,`span`,5),WT(5),Ld(),Ea(6,`span`,6),WT(7),Ld()()()),t&2){let e=r.$implicit;In$2(`wide-only`,e.wideOnly),si$1(),Ty(`routerLink`,e.path),li$1(`data-page`,e.path),si$1(2),qy(e.icon),si$1(2),qy(e.label),si$1(2),qy(e.shortLabel)}}var me=class t{items=[{label:`Napló`,shortLabel:`Napló`,icon:`menu_book`,path:`/naplo`},{label:`Összesítő napló`,shortLabel:`Összesítő`,icon:`calendar_month`,path:`/osszesito-naplo`},{label:`Bevásárlás`,shortLabel:`Bevásárlás`,icon:`shopping_cart`,path:`/bevasarlas`},{label:`Ételek`,shortLabel:`Ételek`,icon:`restaurant`,path:`/etelek`},{label:`Főzés`,shortLabel:`Főzés`,icon:`soup_kitchen`,path:`/fozes`},{label:`Korábbi főzések`,shortLabel:`Korábbiak`,icon:`history`,path:`/korabbi-fozesek`,wideOnly:!0}];static ɵfac=function(e){return new(e||t)};static ɵcmp=it$4({type:t,selectors:[[`fm-nav-bar`]],decls:4,vars:0,consts:[[`aria-label`,`Oldalak`,1,`nav-bar`],[1,`inner`],[3,`wide-only`],[`routerLinkActive`,`active`,`ariaCurrentWhenActive`,`page`,3,`routerLink`],[`aria-hidden`,`true`],[1,`long`],[1,`short`]],template:function(e,n){e&1&&(Ea(0,`nav`,0)(1,`ul`,1),aT(2,tn,8,7,`li`,2,en),Ld()()),e&2&&(si$1(2),cT(n.items))},dependencies:[yt$2,wt$3,Dt$2,No],styles:[`.nav-bar[_ngcontent-%COMP%]{background:var(--%NS%fm-sheen),var(--%NS%fm-surface);border-bottom:1px solid var(--%NS%fm-border)}.inner[_ngcontent-%COMP%]{max-width:var(--%NS%fm-content-max);margin:0 auto;padding:0 calc(var(--%NS%fm-gap) + env(safe-area-inset-right)) 0 calc(var(--%NS%fm-gap) + env(safe-area-inset-left));display:flex;gap:4px;list-style:none;overflow-x:auto}a[_ngcontent-%COMP%]{position:relative;display:block;padding:13px 16px;text-decoration:none;white-space:nowrap;color:var(--%NS%fm-text-muted);font-weight:500;transition:color .15s ease}a[_ngcontent-%COMP%]:after{content:"";position:absolute;left:12px;right:12px;bottom:0;height:3px;border-radius:3px 3px 0 0;background:linear-gradient(90deg,#ffa53d,var(--%NS%fm-accent));box-shadow:0 0 10px var(--%NS%fm-accent-glow);transform:scaleX(0);transition:transform .2s ease}a[_ngcontent-%COMP%]:hover{color:var(--%NS%fm-text)}a[_ngcontent-%COMP%]:hover:after{transform:scaleX(.4);opacity:.5}a.active[_ngcontent-%COMP%]{color:var(--%NS%fm-accent)}a.active[_ngcontent-%COMP%]:after{transform:scaleX(1);opacity:1}mat-icon[_ngcontent-%COMP%], .short[_ngcontent-%COMP%]{display:none}@media(max-width:640px){.nav-bar[_ngcontent-%COMP%]{position:fixed;inset:auto 0 0;z-index:900;padding-bottom:env(safe-area-inset-bottom);border-top:1px solid var(--%NS%fm-border);border-bottom:none}.inner[_ngcontent-%COMP%]{gap:0;padding:0 4px;overflow:visible}li[_ngcontent-%COMP%]{flex:1 1 0;min-width:0}li.wide-only[_ngcontent-%COMP%]{display:none}a[_ngcontent-%COMP%]{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;height:var(--%NS%fm-tab-bar);padding:0;font-size:11px}a[_ngcontent-%COMP%]:after{top:0;bottom:auto;border-radius:0 0 3px 3px}mat-icon[_ngcontent-%COMP%], .short[_ngcontent-%COMP%]{display:block}.long[_ngcontent-%COMP%]{display:none}.inner[_ngcontent-%COMP%]:has([data-page="/korabbi-fozesek"].active)   [data-page="/fozes"][_ngcontent-%COMP%]{color:var(--%NS%fm-accent)}.inner[_ngcontent-%COMP%]:has([data-page="/korabbi-fozesek"].active)   [data-page="/fozes"][_ngcontent-%COMP%]:after{transform:scaleX(1)}}`]})};function Nt(){let t=h$1(k$3),r=g(),e=()=>{t.visibilityState!==`visible`||g()===r||(t.location.hash=t.location.hash.split(`?`)[0],t.location.reload())};t.addEventListener(`visibilitychange`,e),h$1(Ee$2).onDestroy(()=>t.removeEventListener(`visibilitychange`,e))}function nn(t,r){if(t&1){let e=hT();Ea(0,`div`,0)(1,`span`),WT(2,`Elkészült az app új verziója.`),Ld(),Ea(3,`button`,1),Ry(`click`,function(){ah(e);return ch(bT().reload())}),WT(4,`Frissítés`),Ld()()}}var ue=class t{updates=h$1(Ee);document=h$1(k$3);ready=Lt$3(!1);constructor(){if(!this.updates.isEnabled)return;this.updates.versionUpdates.pipe(dt$2(e=>e.type===`VERSION_READY`),ot$3()).subscribe(()=>this.ready.set(!0)),this.updates.unrecoverable.pipe(ot$3()).subscribe(()=>this.reload());let r=()=>{this.document.visibilityState===`visible`&&this.updates.checkForUpdate().catch(()=>{})};this.document.addEventListener(`visibilitychange`,r),h$1(Ee$2).onDestroy(()=>this.document.removeEventListener(`visibilitychange`,r))}reload(){this.document.location.reload()}static ɵfac=function(e){return new(e||t)};static ɵcmp=it$4({type:t,selectors:[[`fm-update-bar`]],decls:1,vars:1,consts:[[`role`,`status`,1,`bar`],[`matButton`,`filled`,`type`,`button`,3,`click`]],template:function(e,n){e&1&&di$1(0,nn,5,0,`div`,0),e&2&&fi$1(n.ready()?0:-1)},dependencies:[rW,nW],styles:[`[_nghost-%COMP%]{position:sticky;top:env(safe-area-inset-top);z-index:800}.bar[_ngcontent-%COMP%]{display:flex;align-items:center;justify-content:center;gap:16px;padding:10px var(--%NS%fm-gap);background:var(--%NS%mat-sys-primary-container);color:var(--%NS%mat-sys-on-primary-container)}`]})};var rn=(t,r)=>r.id;function on(t,r){if(t&1){let e=hT();Ea(0,`div`,2)(1,`mat-icon`,3),WT(2),Ld(),Ea(3,`span`,4),WT(4),Ld(),Ea(5,`button`,5),Ry(`click`,function(){let i=ah(e).$implicit;return ch(bT(2).dismiss(i.id))}),Ea(6,`mat-icon`),WT(7,`close`),Ld()()()}if(t&2){let e=r.$implicit;In$2(`leaving`,e.leaving)(`success`,e.kind===`success`),si$1(2),Hd(` `,e.kind===`success`?`check_circle_outline`:`error_outline`,` `),si$1(2),qy(e.message)}}function an(t,r){if(t&1&&(Ea(0,`div`,0),aT(1,on,8,6,`div`,1,rn),Ld()),t&2){let e=bT();si$1(),cT(e.notices())}}var fe=class t{notifications=h$1(p);notices=this.notifications.notices;dismiss(r){this.notifications.dismiss(r)}static ɵfac=function(e){return new(e||t)};static ɵcmp=it$4({type:t,selectors:[[`fm-notification-bar`]],decls:1,vars:1,consts:[[`role`,`alert`,`aria-live`,`assertive`,1,`bars`],[1,`bar`,3,`leaving`,`success`],[1,`bar`],[1,`sign`],[1,`text`],[`matIconButton`,``,`type`,`button`,`aria-label`,`Bezárás`,1,`close`,3,`click`]],template:function(e,n){e&1&&di$1(0,an,3,0,`div`,0),e&2&&fi$1(n.notices().length?0:-1)},dependencies:[rW,ox,yt$2,wt$3],styles:[`.bars[_ngcontent-%COMP%]{position:fixed;inset:env(safe-area-inset-top) 0 auto;z-index:1000;display:flex;flex-direction:column}.bar[_ngcontent-%COMP%]{display:flex;align-items:center;gap:10px;padding:10px var(--%NS%fm-gap);background:#c62828;color:#fff;box-shadow:0 2px 8px #00000040;opacity:1;transition:opacity .4s ease,transform .4s ease}.bar.success[_ngcontent-%COMP%]{background:#2e7d32}.bar.leaving[_ngcontent-%COMP%]{opacity:0;transform:translateY(-8px)}.text[_ngcontent-%COMP%]{flex:1 1 auto;min-width:0;font-size:14px;line-height:1.35;overflow-wrap:anywhere}.sign[_ngcontent-%COMP%]{flex:0 0 auto}.close[_ngcontent-%COMP%]{flex:0 0 auto;color:inherit}@media(prefers-reduced-motion:reduce){.bar[_ngcontent-%COMP%]{transition:opacity .4s ease}.bar.leaving[_ngcontent-%COMP%]{transform:none}}`]})};function sn(t,r){t&1&&Cy(0,`fm-header`)(1,`fm-update-bar`)(2,`fm-nav-bar`)(3,`fm-content-wrapper`)}function ln(t,r){t&1&&Cy(0,`fm-update-bar`)(1,`fm-sign-in`)}HN(class t{account=h$1(l$1);constructor(){Nt();let r=h$1(H$1);Ys(()=>{this.account.state()===`signed-in`&&io$1(()=>r.start())})}static ɵfac=function(e){return new(e||t)};static ɵcmp=it$4({type:t,selectors:[[`fm-root`]],decls:3,vars:1,template:function(e,n){if(e&1&&(Cy(0,`fm-notification-bar`),di$1(1,sn,4,0)(2,ln,2,0)),e&2)si$1(),fi$1(n.account.state()===`signed-in`?1:2)},dependencies:[pe,me,ce,fe,le,ue],styles:[`[_nghost-%COMP%]{display:flex;flex-direction:column;min-height:100dvh}`]})},St).catch(t=>console.error(t));export{V$1 as $,m as A,D as B,Rn$1 as C,ee as D,de$2 as E,xn as F,g as G,c$1 as H,wt$3 as I,o as J,h as K,yt$2 as L,rn$1 as M,tn$1 as N,jt$2 as O,vt$1 as P,Pe as Q,L$1 as R,Qt$1 as S,Xt$1 as T,d as U,a$1 as V,f as W,Ae$1 as X,s as Y,Fe as Z,In as _,ce$1 as a,d$1 as at,Pn as b,it as c,o$1 as ct,me$1 as d,m$3 as dt,ce$3 as et,ot as f,c$2 as ft,C as g,X$3 as gt,$e$1 as h,H$1 as ht,at as i,se$1 as it,mt as j,ln$1 as k,kt$1 as l,Dt$2 as lt,zt$1 as m,s$1 as mt,Tn as n,it$2 as nt,de$1 as o,l as ot,se as p,k$1 as pt,i as q,X as r,re as rt,fe$1 as s,n as st,Rn as t,ht$2 as tt,lt as u,G$1 as ut,Nn as v,W$1 as w,Pt$2 as x,On as y,Z$2 as z};