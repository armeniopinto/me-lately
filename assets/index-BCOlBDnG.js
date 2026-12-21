(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e={version:1,prompt:{status:`draft`,a:`How much did this affect your day?`,b:`How much did this get in your way?`},scale:{version:1,status:`draft`,levels:[{value:0,label:`None`,meaning:`No impact`},{value:1,label:`A little`,meaning:`Noticeable, little interruption`},{value:2,label:`Some`,meaning:`Changed part of my day`},{value:3,label:`A lot`,meaning:`Disrupted much of my day`}]},experiences:[{id:`sleep`,label:`Sleep disruption`,short:`Sleep`,lower:`sleep`,hint:`Think about the night that ended this morning.`,starter:!0,status:`draft`},{id:`hot-flushes`,label:`Hot flushes`,short:`Hot flushes`,lower:`hot flushes`,starter:!0,status:`draft`},{id:`concentration`,label:`Difficulty concentrating`,short:`Concentration`,lower:`concentration`,starter:!0,status:`draft`},{id:`night-sweats`,label:`Night sweats`,short:`Night sweats`,lower:`night sweats`,hint:`Think about the night that ended this morning.`,status:`draft`},{id:`tiredness`,label:`Tiredness`,short:`Tiredness`,lower:`tiredness`,status:`draft`},{id:`memory`,label:`Memory difficulties`,short:`Memory`,lower:`memory`,status:`draft`},{id:`low-mood`,label:`Low mood`,short:`Low mood`,lower:`low mood`,status:`draft`},{id:`anxiety`,label:`Anxiety`,short:`Anxiety`,lower:`anxiety`,status:`draft`},{id:`irritability`,label:`Irritability`,short:`Irritability`,lower:`irritability`,status:`draft`},{id:`headaches`,label:`Headaches`,short:`Headaches`,lower:`headaches`,status:`draft`},{id:`joints`,label:`Joint discomfort`,short:`Joint discomfort`,lower:`joint discomfort`,status:`draft`},{id:`vaginal-dryness`,label:`Vaginal dryness`,short:`Vaginal dryness`,lower:`vaginal dryness`,sensitive:!0,status:`draft`},{id:`urinary`,label:`Urinary symptoms`,short:`Urinary symptoms`,lower:`urinary symptoms`,sensitive:!0,status:`draft`}],questionPrompts:[`What else could explain these changes?`,`What options could we discuss?`,`What would be useful to record before we meet again?`]},t=e.experiences,n=new Map(t.map(e=>[e.id,e])),r=t.filter(e=>e.starter&&!e.sensitive).map(e=>e.id);function i(t){return e.scale.levels.find(e=>e.value===t)?.label??String(t)}function a(t){return e.prompt[t]}var o=/^(\d{4})-(\d{2})-(\d{2})$/,s=864e5;function c(e){let t=o.exec(e);if(!t)throw Error(`Invalid day: ${e}`);return[Number(t[1]),Number(t[2]),Number(t[3])]}function l(e){if(typeof e!=`string`)return!1;let t=o.exec(e);if(!t)return!1;let[n,r,i]=[Number(t[1]),Number(t[2]),Number(t[3])],a=new Date(Date.UTC(n,r-1,i));return a.getUTCFullYear()===n&&a.getUTCMonth()===r-1&&a.getUTCDate()===i}function u(e,t){var n;let[r,i,a]=c(e);return n=new Date(Date.UTC(r,i-1,a+t)),`${n.getUTCFullYear()}-${String(n.getUTCMonth()+1).padStart(2,`0`)}-${String(n.getUTCDate()).padStart(2,`0`)}`}function d(e,t){let[n,r,i]=c(e),[a,o,l]=c(t);return Math.round((Date.UTC(a,o-1,l)-Date.UTC(n,r-1,i))/s)}function f(e){return d(e.start,e.end)+1}function ee(e){let t=[],n=f(e);for(let r=0;r<n;r++)t.push(u(e.start,r));return t}function p(e,t){return e>=t.start&&e<=t.end}function m(e,t){return{start:u(e,-(t-1)),end:e}}function h(e=new Date){return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`}function te(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||`unknown`}catch{return`unknown`}}function g(e){let[t,n,r]=c(e);return new Date(Date.UTC(t,n-1,r))}var _=e=>new Intl.DateTimeFormat(`en-GB`,{...e,timeZone:`UTC`}),ne=_({weekday:`long`,day:`numeric`,month:`long`}),re=_({day:`numeric`,month:`long`}),ie=_({day:`numeric`,month:`long`,year:`numeric`}),v=_({weekday:`short`});_({weekday:`narrow`});var y=e=>ne.format(g(e)).replace(`,`,``),b=e=>re.format(g(e)),x=e=>ie.format(g(e)),ae=e=>v.format(g(e)),oe=e=>c(e)[2];function S(e){let[t,n]=c(e.start),[r,i]=c(e.end);return e.start===e.end?x(e.start):t===r?n===i?`${c(e.start)[2]}–${x(e.end)}`:`${b(e.start)} – ${x(e.end)}`:`${x(e.start)} – ${x(e.end)}`}function C(e,t,n){let r=new Map;for(let i of e){if(!p(i.day,n))continue;let e=i.ratings[t];e!==void 0&&r.set(i.day,e)}return r}function w(e,t,n){let r=C(e,t,n),i=0,a=0;for(let e of r.values())e>=1&&i++,e>=2&&a++;return{days:f(n),rated:r.size,affected:i,someOrALot:a}}var se=[`Zero`,`One`,`Two`,`Three`,`Four`,`Five`,`Six`,`Seven`,`Eight`,`Nine`,`Ten`];function T(e,t,n){return e===1?t:n}function ce(e,t,n,r){return e.rated===0?[`No ${t.lower} ratings in this period.`]:e.rated===1&&r?[`You rated ${t.lower} once in this period: ${n(r.value)} on ${b(r.day)}.`]:[`${t.short} affected you on ${e.affected} of the ${e.rated} days you rated it.`,`You chose Some or A lot on ${e.someOrALot} ${T(e.someOrALot,`day`,`days`)}.`]}function le(e,t,n,r){if(e.rated===0)return[`I didn't rate ${t.lower} in this period.`];let i=e.days-e.rated,a=i===0?`I rated every day.`:`${se[i]??String(i)} ${T(i,`day was`,`days were`)} unrated.`;return e.rated===1&&r?[`I rated ${t.lower} once: ${n(r.value)} on ${b(r.day)}.`,a]:[`${t.short} affected me on ${e.affected} of ${e.rated} rated days. I chose Some or A lot on ${e.someOrALot}.`,a]}function ue(e,t,n,r,i){let a=new Map(n.map(e=>[e.id,e])),o=[];for(let n of t.experienceIds){let i=a.get(n);if(!i)continue;let s=w(e.rows,n,t.range),c=C(e.rows,n,t.range).entries().next().value,l=s.rated===1&&c?{day:c[0],value:c[1]}:void 0;o.push(Object.freeze({id:n,label:i.label,counts:Object.freeze(s),lines:Object.freeze(le(s,i,r,l))}))}let s=e.agenda.concern.trim(),c=t.includeConcern&&s?s:null,l=new Set(t.questionIds),u=e.agenda.questions.filter(e=>l.has(e.id)&&e.text.trim()).map(e=>Object.freeze({id:e.id,text:e.text.trim()}));return Object.freeze({rangeLabel:S(t.range),concern:c,experiences:Object.freeze(o),questions:Object.freeze(u),footer:`Self-reported daily impact · None / A little / Some / A lot. Unrated days are unknown. Prepared ${x(i)}.`,sourceRevision:e.revision,isEmpty:!c&&o.length===0&&u.length===0})}var de=[0,1,2,3];function E(e){return e===0||e===1||e===2||e===3}var D=`me-lately:v1`,O=class extends Error{constructor(e){super(`This entry hasn't been saved`),this.name=`SaveError`,this.cause=e}},k=class extends Error{constructor(){super(`This day changed somewhere else. Reload it to see the latest version.`),this.name=`StaleError`}},A=class extends Error{name=`ValidationError`},et=()=>({schema:1,revision:0,prefs:{setupDone:!1,pinned:[],wording:`a`},days:{},agenda:{concern:``,questions:[]}});function tt(e){if(!e||typeof e!=`object`)return null;let t=e;if(!l(t.day)||!t.ratings||typeof t.ratings!=`object`)return null;let n={};for(let[e,r]of Object.entries(t.ratings))E(r)&&(n[e]=r);return Object.keys(n).length===0?null:{day:t.day,timeZone:typeof t.timeZone==`string`?t.timeZone:`unknown`,scaleVersion:typeof t.scaleVersion==`number`?t.scaleVersion:1,ratings:n,revision:typeof t.revision==`number`?t.revision:1,createdAt:typeof t.createdAt==`string`?t.createdAt:``,updatedAt:typeof t.updatedAt==`string`?t.updatedAt:``}}var nt=class{store;clock;timeZone;constructor(e,t=()=>new Date,n=te){this.store=e,this.clock=t,this.timeZone=n}read(){let e=this.store.getItem(D),t;if(!e)return et();try{t=JSON.parse(e)}catch{throw Error(`Saved data could not be read.`)}let n=t;if(typeof n.schema!=`number`||n.schema>1)throw Error(`Saved data is from a newer version of Me, Lately.`);let r=et(),i={};for(let e of Object.values(n.days??{})){let t=tt(e);t&&(i[t.day]=t)}let a=n.prefs??r.prefs,o=n.agenda??r.agenda;return{schema:1,revision:typeof n.revision==`number`?n.revision:0,prefs:{setupDone:!!a.setupDone,pinned:Array.isArray(a.pinned)?a.pinned.filter(e=>typeof e==`string`).slice(0,5):[],wording:a.wording===`b`?`b`:`a`},days:i,agenda:{concern:typeof o.concern==`string`?o.concern:``,questions:Array.isArray(o.questions)?o.questions.filter(e=>!!e&&typeof e.id==`string`&&typeof e.text==`string`):[]}}}write(e){e.revision+=1;try{this.store.setItem(D,JSON.stringify(e))}catch(e){throw new O(e)}}now(){return this.clock().toISOString()}revision(){return String(this.read().revision)}load(e){return this.read().days[e]??null}list(e){let t=Object.values(this.read().days);return(e?t.filter(t=>p(t.day,e)):t).sort((e,t)=>e.day<t.day?-1:1)}save(e,t,n){if(!l(e.day))throw new A(`Invalid date.`);if(e.day>n)throw new A(`You can't record a day that hasn't happened yet.`);let r={};for(let[t,n]of Object.entries(e.ratings)){if(!E(n))throw new A(`Invalid rating.`);r[t]=n}if(Object.keys(r).length===0)throw new A(`Nothing to save.`);let i=this.read(),a=i.days[e.day]??null;if(t===null?a!==null:a?.revision!==t)throw new k;let o=this.now(),s={day:e.day,timeZone:a?.timeZone??this.timeZone(),scaleVersion:1,ratings:r,revision:(a?.revision??0)+1,createdAt:a?.createdAt??o,updatedAt:o};return i.days[e.day]=s,this.write(i),s}remove(e,t){let n=this.read(),r=n.days[e];if(r){if(r.revision!==t)throw new k;delete n.days[e],this.write(n)}}prefs(){return this.read().prefs}setPrefs(e){let t=this.read(),n={...t.prefs,...e};if(n.pinned.length>5)throw new A(`Choose up to 5.`);return t.prefs=n,this.write(t),n}agenda(){return this.read().agenda}setConcern(e){let t=this.read();return t.agenda={...t.agenda,concern:e.slice(0,600)},this.write(t),t.agenda}addQuestion(e){let t=e.trim().slice(0,500);if(!t)throw new A(`Type a question first.`);let n=this.read(),r=`q${Date.now().toString(36)}${Math.random().toString(36).slice(2,6)}`;return n.agenda={...n.agenda,questions:[...n.agenda.questions,{id:r,text:t}]},this.write(n),n.agenda}updateQuestion(e,t){let n=t.trim().slice(0,500),r=this.read();return r.agenda={...r.agenda,questions:n?r.agenda.questions.map(t=>t.id===e?{id:e,text:n}:t):r.agenda.questions.filter(t=>t.id!==e)},this.write(r),r.agenda}removeQuestion(e){return this.updateQuestion(e,``)}eraseAll(){try{this.store.removeItem(D)}catch(e){throw new O(e)}}hasAnyData(){return this.store.getItem(D)!==null}};function j(e){return String(e).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}var M={today:`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/></svg>`,patterns:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10M9.3 20V5M14.6 20v-7M20 20V8"/></svg>`,appointment:`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.2V3h6v1.2M8.5 10h7M8.5 14h7M8.5 18h4"/></svg>`,settings:`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>`,back:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`,check:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,comma:`<svg viewBox="0 0 40 64" aria-hidden="true"><path d="M21.5 4.5c8.6-.6 14.4 6.7 13.3 15.6-1.4 11.8-10.3 25.6-24.6 39.4-1.3 1.2-3.2-.3-2.3-1.8 5.7-9.3 9.4-17.4 10.2-23.6-7.6-.4-13.1-6-12.6-13.4.5-8.4 7.3-15.6 16-16.2z"/></svg>`},N=new nt(window.localStorage),P=document.getElementById(`app`),F=()=>h();function I(){let[e=``,t=``]=location.hash.replace(/^#\/?/,``).split(`?`),[n=``,r=``]=e.split(`/`);return{name:n||`today`,param:decodeURIComponent(r),query:new URLSearchParams(t)}}function L(e){location.hash===e?Q():location.hash=e}var R=null;function z(){if(!R)return!1;let e=N.load(R.day)?.ratings??{},t=Object.entries(R.ratings).sort(),n=Object.entries(e).sort();return JSON.stringify(t)!==JSON.stringify(n)}var B=null,V=null,H=``,U=!1;function W(e,t={}){if(t.bare)return e;let n=t.nav===void 0?null:t.nav,r=(e,t,r)=>`<a href="#/${e===`today`?``:e}" class="tab" ${n===e?`aria-current="page"`:``}>${r}<span>${t}</span></a>`;return`
    <header class="top">
      <a href="#/" class="wordmark" aria-label="Me, Lately, go to Today">Me<span class="comma">${M.comma}</span><span class="sr-only">,</span> Lately</a>
      <a href="#/settings" class="icon-btn" aria-label="Settings">${M.settings}</a>
    </header>
    <div class="toast" role="status" aria-live="polite">${H?`<p>${j(H)}</p>`:``}</div>
    <main id="main" tabindex="-1">${e}</main>
    <nav class="tabs" aria-label="Main">
      ${r(`today`,`Today`,M.today)}
      ${r(`patterns`,`Patterns`,M.patterns)}
      ${r(`appointment`,`Appointment`,M.appointment)}
    </nav>`}function G(e,t){return`<a href="${e}" class="back">${M.back}<span>${j(t)}</span></a>`}function K(e){return e===null?`<span class="pips none" aria-hidden="true"></span>`:`<span class="pips v${e}" aria-hidden="true"><i></i><i></i><i></i></span>`}function q(e=[]){let t=[...N.prefs().pinned];for(let n of e)t.includes(n)||t.push(n);return t.map(e=>n.get(e)).filter(e=>!!e)}function J(){let e=new Set(N.prefs().pinned);for(let t of N.list())for(let n of Object.keys(t.ratings))e.add(n);return[...e].filter(e=>n.has(e))}function rt(){return W(`<section class="hero">
      <div class="hero-comma" aria-hidden="true">${M.comma}</div>
      <p class="eyebrow">A perimenopause and menopause journal</p>
      <h1>What have you noticed lately?</h1>
      <p class="lede">Note how things affected your day, in a few seconds. Over time it becomes a record you can bring to your GP.</p>
      <div class="actions">
        <a class="btn primary" href="#/setup?next=day">Record today</a>
        <a class="btn secondary" href="#/setup?next=appointment">Prepare for an appointment</a>
      </div>
    </section>`,{nav:`today`})}function it(e){let n=N.prefs(),i=!n.setupDone,a=new Set(n.pinned.length?n.pinned:r),o=e=>`
    <label class="choice">
      <input type="checkbox" name="pin" value="${j(e.id)}" ${a.has(e.id)?`checked`:``}>
      <span class="box" aria-hidden="true">${M.check}</span>
      <span>${j(e.label)}</span>
    </label>`,s=t.filter(e=>!e.sensitive),c=t.filter(e=>e.sensitive);return W(`${i?``:G(`#/settings`,`Settings`)}
    ${i?`<section class="card privacy">
            <h1>Before you start</h1>
            <ul class="points">
              <li>Your entries stay in this browser, on this device. Nothing is sent to us or anyone else.</li>
              <li>Anyone who can open this browser on your phone could see them.</li>
              <li>Clearing your browser data deletes them. On iPhone, Safari can also remove them if you don't open Me, Lately for a week.</li>
              <li>You can erase everything at any time in Settings.</li>
              <li>Me, Lately doesn't monitor your entries or assess symptoms. If something worries you, contact your GP practice or NHS 111.</li>
            </ul>
          </section>`:``}
    <form class="setup" data-form="setup" data-next="${j(e.query.get(`next`)??``)}">
      <h${i?2:1}>What would you like to keep track of?</h${i?2:1}>
      <p class="muted">Choose up to 5. You can change this whenever you like. ${i?``:`Unticking something keeps the days you have already recorded.`}</p>
      <fieldset class="choices"><legend class="sr-only">Experiences</legend>${s.map(o).join(``)}</fieldset>
      <h3 class="subhead">More personal</h3>
      <fieldset class="choices"><legend class="sr-only">More personal experiences</legend>${c.map(o).join(``)}</fieldset>
      <p class="count" data-pin-count aria-live="polite"></p>
      <p class="error" data-error role="alert"></p>
      <button class="btn primary wide" type="submit">${i?`Start`:`Save`}</button>
    </form>`,{nav:i?null:`today`})}function at(){if(!N.prefs().setupDone)return rt();let e=F(),t=N.load(e),n=N.list(),r=n.filter(t=>t.day!==e).slice(-5).reverse(),a;if(t){let n=q(Object.keys(t.ratings)).filter(e=>t.ratings[e.id]!==void 0).map(e=>{let n=t.ratings[e.id];return`<li><span class="exp">${j(e.label)}</span><span class="val">${K(n)}${j(i(n))}</span></li>`}).join(``);a=`<section>
      <p class="eyebrow">${j(y(e))}</p>
      <h1>Today</h1>
      <ul class="entry-list card">${n}</ul>
      <div class="actions">
        <a class="btn primary" href="#/day/${e}">Edit today</a>
        <a class="btn secondary" href="#/appointment?add=1">Add a question for my GP</a>
      </div>
    </section>`}else{let t=n[n.length-1],r=t?d(t.day,e):0,i=t?r>7?`Welcome back.`:`How are you today?`:`What have you noticed lately?`,o=t?r>7?`Start with today, or choose another date.`:`One rating is enough.`:`One rating is enough. Skip anything you like.`;a=`<section class="hero small">
      <div class="hero-comma" aria-hidden="true">${M.comma}</div>
      <p class="eyebrow">${j(y(e))}</p>
      <h1>${i}</h1>
      <p class="lede">${o}</p>
      <div class="actions">
        <a class="btn primary" href="#/day/${e}">Record today</a>
        <a class="btn secondary" href="#/appointment">Prepare for an appointment</a>
      </div>
    </section>`}return W(`${a}
    <form class="other-day" data-form="other-day">
      <label for="other-day">Record another day</label>
      <div class="row">
        <input type="date" id="other-day" name="day" max="${e}" required>
        <button class="btn quiet" type="submit">Open</button>
      </div>
    </form>
    ${r.length?`<section><h2 class="subhead">Recent days</h2><ul class="day-list">${r.map(ot).join(``)}</ul></section>`:``}`,{nav:`today`})}function ot(e){let t=Object.entries(e.ratings).map(([e,t])=>`${n.get(e)?.short??e}: ${i(t)}`).join(` · `);return`<li><a href="#/day/${e.day}"><span class="date">${j(y(e.day))}</span><span class="muted">${j(t)}</span></a></li>`}function st(t){let n=F(),r=t.param;if(!l(r))return W(`${G(`#/`,`Today`)}<h1>That date isn't valid.</h1>`,{nav:`today`});if(r>n)return W(`${G(`#/`,`Today`)}<h1>${j(y(r))}</h1><p>You can't record a day that hasn't happened yet.</p>`,{nav:`today`});if(!N.prefs().setupDone)return L(`#/setup?next=day`),``;let o=N.load(r);R&&R.day===r||(R={day:r,ratings:{...o?.ratings??{}},baseRevision:o?.revision??null,saving:!1});let s=a(N.prefs().wording),c=q(Object.keys(o?.ratings??{}));return W(`${G(`#/`,`Today`)}
    <form class="checkin" data-form="checkin">
      <p class="eyebrow">${r===n?`Today`:o?`Editing`:`Recording`}</p>
      <h1>${j(y(r))}</h1>
      <div class="row date-row">
        <label for="change-day" class="muted">Change date</label>
        <input type="date" id="change-day" value="${r}" max="${n}" data-action="change-day">
      </div>
      ${c.length?c.map(t=>{let n=R.ratings[t.id];return`<fieldset class="rate" data-exp="${j(t.id)}">
      <legend><span class="exp-name">${j(t.label)}</span><span class="prompt">${j(s)}</span></legend>
      ${t.hint?`<p class="hint">${j(t.hint)}</p>`:``}
      <div class="levels">
        ${de.map(r=>`<label class="level">
            <input type="radio" name="r-${j(t.id)}" value="${r}" ${n===r?`checked`:``}>
            <span class="pill">${K(r)}<span class="lbl">${j(i(r))}</span></span>
            <span class="sr-only">, ${j(function(t){return e.scale.levels.find(e=>e.value===t)?.meaning??``}(r))}</span>
          </label>`).join(``)}
      </div>
      <button type="button" class="link clear" data-action="clear" data-exp="${j(t.id)}" ${n===void 0?`hidden`:``}>Clear ${j(t.short.toLowerCase())}</button>
    </fieldset>`}).join(``):`<p>You are not tracking anything yet.</p>`}
      <p class="muted small"><a href="#/setup">Change what you track</a></p>
      <div class="savebar">
        <p class="error" data-error role="alert"></p>
        <div class="row">
          <button type="submit" class="btn primary wide" data-save></button>
        </div>
        ${o?`<button type="button" class="link danger" data-action="delete-day">Delete this day</button>`:``}
      </div>
    </form>`,{nav:`today`})}function Y(){if(!R)return;let e=P.querySelector(`[data-save]`);if(!e)return;let t=Object.keys(R.ratings).length===0,n=R.baseRevision!==null,r=z();t&&n?(e.textContent=`Delete this day`,e.classList.add(`danger`),e.disabled=R.saving):(e.textContent=R.saving?`Saving…`:`Save`,e.classList.remove(`danger`),e.disabled=R.saving||t||n&&!r);for(let e of P.querySelectorAll(`fieldset.rate`)){let t=e.dataset.exp,n=e.querySelector(`[data-action="clear"]`);n&&(n.hidden=R.ratings[t]===void 0)}}function ct(e){if(!N.prefs().setupDone)return rt();let t=F(),r=J(),a=n.get(e.query.get(`e`)??``)??n.get(r[0]??``),o=[7,28,90].includes(Number(e.query.get(`n`)))?Number(e.query.get(`n`)):7;if(!a)return W(`<h1>Patterns</h1><p>Choose what to track first.</p><a class="btn primary" href="#/setup">Choose</a>`,{nav:`patterns`});let s=N.list(),c=m(t,o),l=w(s,a.id,c),d=function(e,t,n){let r=C(e,t,n);return ee(n).map(e=>({day:e,value:r.get(e)??null}))}(s,a.id,c),f=d.filter(e=>e.value!==null),p=ce(l,a,i,l.rated===1&&f[0]?{day:f[0].day,value:f[0].value}:void 0),h=function(e,t,n,r){let i=m(n,r),a=m(u(i.start,-1),r),o=w(e,t,i),s=w(e,t,a),c=function(e){return Math.max(5,Math.ceil(e/2))}(r);return{current:{range:i,counts:o,ongoing:!0},previous:{range:a,counts:s,ongoing:!1},show:o.rated>=c&&s.rated>=c,needed:c}}(s,a.id,t,o),te=e=>`#/patterns?${new URLSearchParams({e:a.id,n:String(o),...e})}`,g=r.map(e=>n.get(e)).map(e=>`<a class="chip" href="${te({e:e.id})}" ${e.id===a.id?`aria-current="true"`:``}>${j(e.short)}</a>`).join(``),_=[7,28,90].map(e=>`<a class="chip" href="${te({n:String(e)})}" ${e===o?`aria-current="true"`:``}>${e} days</a>`).join(``),ne=d.map(e=>{let t=e.value===null?`not rated`:i(e.value);return`<a class="cell ${e.value===null?`missing`:``}" href="#/day/${e.day}" aria-label="${j(y(e.day))}: ${j(t)}">
        <span class="wd" aria-hidden="true">${j(ae(e.day).slice(0,o>7?1:3))}</span>
        ${K(e.value)}
        <span class="dm" aria-hidden="true">${oe(e.day)}</span>
      </a>`}).join(``),re=`${S(h.current.range)} (ongoing)`,ie=h.show?`<p>You chose Some or A lot on <strong>${h.current.counts.someOrALot} of ${h.current.counts.rated}</strong> rated days in ${j(re)}, and <strong>${h.previous.counts.someOrALot} of ${h.previous.counts.rated}</strong> in ${j(S(h.previous.range))}.</p>
       <p class="muted small">People tend to record more on difficult days, so treat this as a rough guide.</p>`:`<p class="muted">Comparison with ${j(S(h.previous.range))} is hidden. It needs at least ${h.needed} rated days in each period. So far there are ${h.current.counts.rated} and ${h.previous.counts.rated}.</p>`,v=s.slice().reverse();return W(`<h1>Patterns</h1>
    <div class="chips" role="group" aria-label="Experience">${g}</div>
    <div class="chips" role="group" aria-label="Period">${_}</div>
    <section class="card summary">
      <p class="eyebrow">${j(a.label)} · ${j(S(c))}</p>
      <p class="big">${j(p[0]??``)}</p>
      ${p[1]?`<p>${j(p[1])}</p>`:``}
      <p class="muted small">${j(`Rated on ${l.rated} of ${l.days} ${T(l.days,`day`,`days`)}.`)}</p>
      <div class="grid ${o>7?`dense`:``}">${ne}</div>
      <div class="legend" aria-hidden="true">
        <span>${K(0)} None</span><span>${K(1)} A little</span><span>${K(2)} Some</span><span>${K(3)} A lot</span><span>${K(null)} Not rated</span>
      </div>
      <details class="how">
        <summary>How we worked this out</summary>
        <ul class="facts">
          <li>Period: ${j(S(c))}, ${l.days} days.</li>
          <li>Days you rated ${j(a.lower)}: ${l.rated}. Days without a rating are unknown, not "none".</li>
          <li>Affected (A little, Some or A lot): ${l.affected}.</li>
          <li>Some or A lot: ${l.someOrALot}.</li>
        </ul>
        <ol class="daylist">${d.map(e=>`<li><a href="#/day/${e.day}">${j(y(e.day))}</a> — ${e.value===null?`Not rated`:j(i(e.value))}</li>`).join(``)}</ol>
        <p class="muted small">Something wrong? Tap a day to correct it. Calculation version 1.</p>
      </details>
    </section>
    <section class="card">
      <h2 class="subhead">Compared with the ${o} days before</h2>
      ${ie}
    </section>
    ${v.length?`<section><h2 class="subhead">All your days</h2><ul class="day-list">${v.map(ot).join(``)}</ul></section>`:``}`,{nav:`patterns`})}function lt(t){if(!N.prefs().setupDone)return L(`#/setup?next=appointment`),``;let n=N.agenda(),r=e.questionPrompts.filter(e=>!n.questions.some(t=>t.text===e));return W(`<h1>Your appointment</h1>
    <p class="lede">Write down what matters, so you don't go blank on the day.</p>
    <section class="card">
      <label class="q-label" for="concern">What would you most like help with?</label>
      <textarea id="concern" data-action="concern" maxlength="600" rows="4" placeholder="For example: I'm struggling to concentrate at work after broken sleep.">${j(n.concern)}</textarea>
      <p class="muted small" data-concern-status aria-live="polite"></p>
    </section>
    <section class="card">
      <h2 class="q-label">My questions</h2>
      ${n.questions.length?`<ol class="questions">${n.questions.map((e,t)=>`<li>
                  <label class="sr-only" for="q-${j(e.id)}">Question ${t+1}</label>
                  <textarea id="q-${j(e.id)}" rows="2" maxlength="500" data-action="edit-question" data-id="${j(e.id)}">${j(e.text)}</textarea>
                  <button type="button" class="link danger" data-action="remove-question" data-id="${j(e.id)}">Remove<span class="sr-only"> question ${t+1}</span></button>
                </li>`).join(``)}</ol>`:`<p class="muted">No questions yet.</p>`}
      <form data-form="add-question" class="add-q">
        <label for="new-q" class="sr-only">New question</label>
        <textarea id="new-q" name="q" rows="2" maxlength="500" placeholder="Type a question"></textarea>
        <button class="btn secondary" type="submit">Add question</button>
      </form>
      ${r.length?`<p class="muted small">Ideas you can add:</p><div class="chips">${r.map(e=>`<button type="button" class="chip add" data-action="add-prompt" data-text="${j(e)}">+ ${j(e)}</button>`).join(``)}</div>`:``}
    </section>
    <a class="btn primary wide" href="#/summary">Prepare my summary</a>`,{nav:`appointment`})}function X(){let e=B;return ue({rows:N.list(),agenda:N.agenda(),revision:N.revision()},{range:m(F(),e.length),experienceIds:J().filter(t=>e.experienceIds.has(t)),includeConcern:e.includeConcern,questionIds:[...e.questionIds]},t,i,F())}function ut(e,t){let n=(e,n=``)=>t?`<button type="button" class="link remove" data-action="report-remove" data-kind="${e}" data-id="${j(n)}">Remove</button>`:``;return`<article class="report" aria-label="Summary preview">
    ${e.concern?`<section><div class="rh"><h3>What I'd like to discuss</h3>${n(`concern`)}</div><p>${j(e.concern)}</p></section>`:``}
    ${e.experiences.length?`<section><h3>My record · ${j(e.rangeLabel)}</h3>${e.experiences.map(e=>`<div class="rx"><p>${e.lines.map(j).join(` `)}</p>${n(`exp`,e.id)}</div>`).join(``)}</section>`:``}
    ${e.questions.length?`<section><h3>My questions</h3><ol>${e.questions.map(e=>`<li><span>${j(e.text)}</span>${n(`question`,e.id)}</li>`).join(``)}</ol></section>`:``}
    ${e.isEmpty?`<p class="muted">Nothing selected yet. Choose what to include above.</p>`:`<footer>${j(e.footer)}</footer>`}
  </article>`}function dt(e){if(!N.prefs().setupDone)return L(`#/setup?next=appointment`),``;B&&e.query.get(`keep`)===`1`||(B={length:28,experienceIds:new Set,includeConcern:!1,questionIds:new Set});let t=B,r=N.agenda(),i=m(F(),t.length),a=N.list(),o=J(),s=X();V=s;let c=(e,t,n,r=``,i=!1)=>`
    <label class="choice ${i?`disabled`:``}">
      <input type="checkbox" ${e} ${t?`checked`:``} ${i?`disabled`:``}>
      <span class="box" aria-hidden="true">${M.check}</span>
      <span>${n}${r?`<span class="muted small block">${r}</span>`:``}</span>
    </label>`;return W(`${G(`#/appointment`,`Appointment`)}
    <h1>Your summary</h1>
    <p class="lede">Only the items you choose will appear in your summary.</p>
    <section class="card">
      <h2 class="subhead">Period</h2>
      <div class="chips" role="group" aria-label="Period">${[7,28,90].map(e=>`<button type="button" class="chip" data-action="sel-length" data-n="${e}" ${e===t.length?`aria-pressed="true"`:`aria-pressed="false"`}>${e} days</button>`).join(``)}</div>
      <p class="muted small">${j(S(i))}</p>
      <h2 class="subhead">Include</h2>
      <fieldset class="choices">
        <legend class="sr-only">What to include</legend>
        ${c(`data-sel="concern"`,t.includeConcern,`What I'd like to discuss`,r.concern.trim()?``:`Nothing written yet`,!r.concern.trim())}
        ${o.map(e=>{let r=n.get(e),o=w(a,e,i);return c(`data-sel="exp" value="${j(e)}"`,t.experienceIds.has(e),j(r.label),`Rated on ${o.rated} ${T(o.rated,`day`,`days`)}${r.sensitive?` · personal`:``}`)}).join(``)}
        ${r.questions.map(e=>c(`data-sel="question" value="${j(e.id)}"`,t.questionIds.has(e.id),j(e.text))).join(``)}
      </fieldset>
    </section>
    <h2 class="subhead">Preview</h2>
    <div data-preview>${ut(s,!0)}</div>
    <button type="button" class="btn primary wide" data-action="show" ${s.isEmpty?`disabled`:``}>Show on screen</button>
    <p class="muted small center">Saving as PDF is coming next.</p>`,{nav:`appointment`})}function en(){let e=V;return!e||!B||e.sourceRevision!==N.revision()?(H=`Something changed, so check your summary again.`,L(`#/summary?keep=1`),``):W(`<div class="show">
      <div class="show-bar"><button type="button" class="btn secondary" data-action="show-done">Done</button></div>
      <p class="eyebrow">Prepared by me</p>
      ${ut(e,!1)}
    </div>`,{bare:!0})}function tn(){let t=N.prefs();return W(`<h1>Settings</h1>
    <section class="card">
      <h2 class="subhead">What you track</h2>
      <p>${q().map(e=>j(e.label)).join(`, `)||`Nothing yet`}</p>
      <a class="btn secondary" href="#/setup">Change</a>
    </section>
    <section class="card">
      <h2 class="subhead">Your data</h2>
      <p>Your entries are stored only in this browser on this device. They aren't encrypted or backed up. Clearing browser data deletes them, and on iPhone Safari can remove them after a week without a visit.</p>
      ${U?`<div class="confirm" role="alertdialog" aria-labelledby="erase-q">
              <p id="erase-q"><strong>Erase everything?</strong> This deletes all your days, questions and settings from this browser. It can't be undone.</p>
              <div class="row"><button type="button" class="btn danger" data-action="erase-confirm">Erase everything</button><button type="button" class="btn quiet" data-action="erase-cancel">Cancel</button></div>
            </div>`:`<button type="button" class="btn danger-outline" data-action="erase">Erase everything</button>`}
    </section>
    <section class="card">
      <h2 class="subhead">Getting help</h2>
      <p>Me, Lately doesn't monitor your entries and can't tell how urgent something is. If you're worried about a symptom, contact your GP practice. For urgent advice, call 111 or visit <a href="https://111.nhs.uk/" target="_blank" rel="noopener noreferrer">111.nhs.uk</a> (opens in your browser). In an emergency, call 999.</p>
    </section>
    <section class="card">
      <h2 class="subhead">For testing</h2>
      <fieldset class="choices">
        <legend>Question under each experience</legend>
        ${[`a`,`b`].map(e=>`<label class="choice radio"><input type="radio" name="wording" value="${e}" data-action="wording" ${t.wording===e?`checked`:``}><span class="box" aria-hidden="true">${M.check}</span><span>“${j(a(e))}”</span></label>`).join(``)}
      </fieldset>
    </section>
    <p class="muted small center">Me, Lately · early test version · catalogue v${e.version} · scale v${e.scale.version}<br>Not clinically reviewed yet. Not a medical device.</p>`,{nav:null})}var nn=location.hash,Z=I();function Q(){let e=I(),t;Z=e,e.name!==`day`&&(R=null),e.name!==`settings`&&(U=!1);try{switch(e.name){case`setup`:t=it(e);break;case`day`:t=st(e);break;case`patterns`:t=ct(e);break;case`appointment`:t=lt(e);break;case`summary`:t=dt(e);break;case`show`:t=en();break;case`settings`:t=tn();break;default:t=at()}}catch(e){t=W(`<h1>Something went wrong</h1><p>${j(e instanceof Error?e.message:String(e))}</p>`)}t&&(P.innerHTML=t,document.body.classList.toggle(`showing`,e.name===`show`),H=``,function(e){e.name===`day`&&Y(),e.name===`setup`&&rn(),e.name===`appointment`&&e.query.get(`add`)&&document.getElementById(`new-q`)?.focus()}(e))}window.addEventListener(`hashchange`,()=>{if(Z.name===`day`&&z()){let e=I();if((e.name!==`day`||e.param!==R?.day)&&!confirm(`Discard your unsaved changes?`)){history.replaceState(null,``,nn||`#/`);return}R=null}nn=location.hash,Q(),function(){let e=P.querySelector(`h1`);e&&(e.setAttribute(`tabindex`,`-1`),e.focus({preventScroll:!0})),window.scrollTo(0,0)}()}),window.addEventListener(`beforeunload`,e=>{Z.name===`day`&&z()&&e.preventDefault()}),document.addEventListener(`visibilitychange`,()=>{document.visibilityState===`visible`&&[`today`,`patterns`].includes(Z.name)&&Q()});function $(e){let t=P.querySelector(`[data-error]`);t&&(t.textContent=e)}function rn(){let e=[...P.querySelectorAll(`input[name="pin"]`)],t=e.filter(e=>e.checked).length;for(let n of e)n.disabled=!n.checked&&t>=5;let n=P.querySelector(`[data-pin-count]`);n&&(n.textContent=`${t} of 5 chosen`)}function an(){if(!R||R.saving)return;let e=R,t=Object.keys(e.ratings).length===0;e.saving=!0,Y();try{if(t&&e.baseRevision!==null){if(!confirm(`Delete ${x(e.day)}? This removes every rating for that day.`))return;N.remove(e.day,e.baseRevision),H=`Deleted ${x(e.day)}.`}else N.save({day:e.day,ratings:e.ratings},e.baseRevision,F()),H=`Saved.`;R=null,L(`#/`)}catch(e){e instanceof k?$(e.message):e instanceof O?$(`This entry hasn't been saved. Please try again.`):e instanceof A?$(e.message):$(`This entry hasn't been saved. Please try again.`)}finally{R===e&&(e.saving=!1,Y())}}P.addEventListener(`submit`,e=>{let t=e.target;switch(e.preventDefault(),t.dataset.form){case`setup`:{let e=[...t.querySelectorAll(`input[name="pin"]:checked`)].map(e=>e.value);if(e.length===0)return $(`Choose at least one thing to track.`);try{let n=!N.prefs().setupDone;N.setPrefs({pinned:e,setupDone:!0});let r=t.dataset.next;n||(H=`Saved.`),L(r===`appointment`?`#/appointment`:r===`day`?`#/day/${F()}`:n?`#/`:`#/settings`)}catch(e){$(e instanceof Error?e.message:`Could not save.`)}return}case`checkin`:return an();case`other-day`:{let e=t.elements.namedItem(`day`).value;l(e)&&e<=F()&&L(`#/day/${e}`);return}case`add-question`:{let e=t.elements.namedItem(`q`);try{N.addQuestion(e.value),Q(),document.getElementById(`new-q`)?.focus()}catch(e){e instanceof A||alert(`Your question has not been saved. Please try again.`)}}}}),P.addEventListener(`change`,e=>{let t=e.target;if(t.name===`pin`)return rn();if(t.type===`radio`&&t.name.startsWith(`r-`)&&R){let e=t.name.slice(2),n=Number(t.value);return E(n)&&(R.ratings[e]=n),$(``),Y()}if(t.dataset.action===`change-day`)l(t.value)&&t.value<=F()&&L(`#/day/${t.value}`);else if(t.dataset.action===`wording`)N.setPrefs({wording:t.value===`b`?`b`:`a`});else if(t.dataset.action===`edit-question`)try{N.updateQuestion(t.dataset.id,t.value),t.value.trim()||Q()}catch{alert(`Your question has not been saved. Please try again.`)}else t.dataset.sel&&B&&(t.dataset.sel===`concern`&&(B.includeConcern=t.checked),t.dataset.sel===`exp`&&sn(B.experienceIds,t.value,t.checked),t.dataset.sel===`question`&&sn(B.questionIds,t.value,t.checked),cn())});function on(){let e=window.scrollY;history.replaceState(null,``,`#/summary?keep=1`),nn=location.hash,Q(),window.scrollTo(0,e)}function sn(e,t,n){n?e.add(t):e.delete(t)}function cn(){let e=X();V=e;let t=P.querySelector(`[data-preview]`);t&&(t.innerHTML=ut(e,!0));let n=P.querySelector(`[data-action="show"]`);n&&(n.disabled=e.isEmpty)}var ln;P.addEventListener(`input`,e=>{let t=e.target;if(t.dataset.action!==`concern`)return;let n=P.querySelector(`[data-concern-status]`);n&&(n.textContent=``),window.clearTimeout(ln),ln=window.setTimeout(()=>{try{N.setConcern(t.value),n&&(n.textContent=`Saved`)}catch{n&&(n.textContent=`This hasn't been saved. Keep this page open and try again.`)}},500)}),P.addEventListener(`click`,e=>{let t=e.target.closest(`[data-action]`);if(t)switch(t.dataset.action){case`clear`:{if(!R)return;let e=t.dataset.exp;delete R.ratings[e];for(let t of P.querySelectorAll(`input[name="r-${CSS.escape(e)}"]`))t.checked=!1;Y();return}case`delete-day`:if(!R||R.baseRevision===null||!confirm(`Delete ${x(R.day)}? This removes every rating for that day.`))return;try{N.remove(R.day,R.baseRevision),H=`Deleted ${x(R.day)}.`,R=null,L(`#/`)}catch(e){$(e instanceof k?e.message:`This day hasn't been deleted. Please try again.`)}return;case`remove-question`:try{N.removeQuestion(t.dataset.id),Q()}catch{alert(`Could not remove the question. Please try again.`)}return;case`add-prompt`:try{N.addQuestion(t.dataset.text??``),Q()}catch{alert(`Your question has not been saved. Please try again.`)}return;case`sel-length`:B&&(B.length=Number(t.dataset.n)||28,on());return;case`report-remove`:if(!B)return;t.dataset.kind===`concern`&&(B.includeConcern=!1),t.dataset.kind===`exp`&&B.experienceIds.delete(t.dataset.id),t.dataset.kind===`question`&&B.questionIds.delete(t.dataset.id),on();return;case`show`:{let e=X();if(e.isEmpty)return;V=e,L(`#/show`);return}case`show-done`:L(`#/summary?keep=1`);return;case`erase`:U=!0,Q(),P.querySelector(`[data-action="erase-cancel"]`)?.focus();return;case`erase-cancel`:U=!1,Q();return;case`erase-confirm`:try{N.eraseAll(),U=!1,V=B=R=null,H=`Everything has been erased from this browser.`,L(`#/`)}catch{alert(`Could not erase. Please try again.`)}}}),Q();