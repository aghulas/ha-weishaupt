var Et=globalThis,At=Et.ShadowRoot&&(Et.ShadyCSS===void 0||Et.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Yt=Symbol(),or=new WeakMap,Xe=class{constructor(r,e,t){if(this._$cssResult$=!0,t!==Yt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=r,this.t=e}get styleSheet(){let r=this.o,e=this.t;if(At&&r===void 0){let t=e!==void 0&&e.length===1;t&&(r=or.get(e)),r===void 0&&((this.o=r=new CSSStyleSheet).replaceSync(this.cssText),t&&or.set(e,r))}return r}toString(){return this.cssText}},et=i=>new Xe(typeof i=="string"?i:i+"",void 0,Yt),pe=(i,...r)=>{let e=i.length===1?i[0]:r.reduce((t,n,s)=>t+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+i[s+1],i[0]);return new Xe(e,i,Yt)},lr=(i,r)=>{if(At)i.adoptedStyleSheets=r.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of r){let t=document.createElement("style"),n=Et.litNonce;n!==void 0&&t.setAttribute("nonce",n),t.textContent=e.cssText,i.appendChild(t)}},Xt=At?i=>i:i=>i instanceof CSSStyleSheet?(r=>{let e="";for(let t of r.cssRules)e+=t.cssText;return et(e)})(i):i;var{is:$i,defineProperty:xi,getOwnPropertyDescriptor:Si,getOwnPropertyNames:zi,getOwnPropertySymbols:Ti,getPrototypeOf:Ri}=Object,jt=globalThis,dr=jt.trustedTypes,Ei=dr?dr.emptyScript:"",Ai=jt.reactiveElementPolyfillSupport,tt=(i,r)=>i,en={toAttribute(i,r){switch(r){case Boolean:i=i?Ei:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,r){let e=i;switch(r){case Boolean:e=i!==null;break;case Number:e=i===null?null:Number(i);break;case Object:case Array:try{e=JSON.parse(i)}catch{e=null}}return e}},ur=(i,r)=>!$i(i,r),cr={attribute:!0,type:String,converter:en,reflect:!1,useDefault:!1,hasChanged:ur};Symbol.metadata??=Symbol("metadata"),jt.litPropertyMetadata??=new WeakMap;var ve=class extends HTMLElement{static addInitializer(r){this._$Ei(),(this.l??=[]).push(r)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(r,e=cr){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(r)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(r,e),!e.noAccessor){let t=Symbol(),n=this.getPropertyDescriptor(r,t,e);n!==void 0&&xi(this.prototype,r,n)}}static getPropertyDescriptor(r,e,t){let{get:n,set:s}=Si(this.prototype,r)??{get(){return this[e]},set(a){this[e]=a}};return{get:n,set(a){let l=n?.call(this);s?.call(this,a),this.requestUpdate(r,l,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(r){return this.elementProperties.get(r)??cr}static _$Ei(){if(this.hasOwnProperty(tt("elementProperties")))return;let r=Ri(this);r.finalize(),r.l!==void 0&&(this.l=[...r.l]),this.elementProperties=new Map(r.elementProperties)}static finalize(){if(this.hasOwnProperty(tt("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(tt("properties"))){let e=this.properties,t=[...zi(e),...Ti(e)];for(let n of t)this.createProperty(n,e[n])}let r=this[Symbol.metadata];if(r!==null){let e=litPropertyMetadata.get(r);if(e!==void 0)for(let[t,n]of e)this.elementProperties.set(t,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(r){let e=[];if(Array.isArray(r)){let t=new Set(r.flat(1/0).reverse());for(let n of t)e.unshift(Xt(n))}else r!==void 0&&e.push(Xt(r));return e}static _$Eu(r,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof r=="string"?r.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(r=>this.enableUpdating=r),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(r=>r(this))}addController(r){(this._$EO??=new Set).add(r),this.renderRoot!==void 0&&this.isConnected&&r.hostConnected?.()}removeController(r){this._$EO?.delete(r)}_$E_(){let r=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(r.set(t,this[t]),delete this[t]);r.size>0&&(this._$Ep=r)}createRenderRoot(){let r=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return lr(r,this.constructor.elementStyles),r}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(r=>r.hostConnected?.())}enableUpdating(r){}disconnectedCallback(){this._$EO?.forEach(r=>r.hostDisconnected?.())}attributeChangedCallback(r,e,t){this._$AK(r,t)}_$ET(r,e){let t=this.constructor.elementProperties.get(r),n=this.constructor._$Eu(r,t);if(n!==void 0&&t.reflect===!0){let s=(t.converter?.toAttribute!==void 0?t.converter:en).toAttribute(e,t.type);this._$Em=r,s==null?this.removeAttribute(n):this.setAttribute(n,s),this._$Em=null}}_$AK(r,e){let t=this.constructor,n=t._$Eh.get(r);if(n!==void 0&&this._$Em!==n){let s=t.getPropertyOptions(n),a=typeof s.converter=="function"?{fromAttribute:s.converter}:s.converter?.fromAttribute!==void 0?s.converter:en;this._$Em=n;let l=a.fromAttribute(e,s.type);this[n]=l??this._$Ej?.get(n)??l,this._$Em=null}}requestUpdate(r,e,t,n=!1,s){if(r!==void 0){let a=this.constructor;if(n===!1&&(s=this[r]),t??=a.getPropertyOptions(r),!((t.hasChanged??ur)(s,e)||t.useDefault&&t.reflect&&s===this._$Ej?.get(r)&&!this.hasAttribute(a._$Eu(r,t))))return;this.C(r,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(r,e,{useDefault:t,reflect:n,wrapped:s},a){t&&!(this._$Ej??=new Map).has(r)&&(this._$Ej.set(r,a??e??this[r]),s!==!0||a!==void 0)||(this._$AL.has(r)||(this.hasUpdated||t||(e=void 0),this._$AL.set(r,e)),n===!0&&this._$Em!==r&&(this._$Eq??=new Set).add(r))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let r=this.scheduleUpdate();return r!=null&&await r,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,s]of this._$Ep)this[n]=s;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[n,s]of t){let{wrapped:a}=s,l=this[n];a!==!0||this._$AL.has(n)||l===void 0||this.C(n,void 0,s,l)}}let r=!1,e=this._$AL;try{r=this.shouldUpdate(e),r?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw r=!1,this._$EM(),t}r&&this._$AE(e)}willUpdate(r){}_$AE(r){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(r)),this.updated(r)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(r){return!0}update(r){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(r){}firstUpdated(r){}};ve.elementStyles=[],ve.shadowRootOptions={mode:"open"},ve[tt("elementProperties")]=new Map,ve[tt("finalized")]=new Map,Ai?.({ReactiveElement:ve}),(jt.reactiveElementVersions??=[]).push("2.1.2");var ln=globalThis,hr=i=>i,Dt=ln.trustedTypes,pr=Dt?Dt.createPolicy("lit-html",{createHTML:i=>i}):void 0,wr="$lit$",xe=`lit$${Math.random().toFixed(9).slice(2)}$`,vr="?"+xe,ji=`<${vr}>`,Ce=document,rt=()=>Ce.createComment(""),st=i=>i===null||typeof i!="object"&&typeof i!="function",dn=Array.isArray,Di=i=>dn(i)||typeof i?.[Symbol.iterator]=="function",tn=`[ 	
\f\r]`,nt=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,_r=/-->/g,gr=/>/g,je=RegExp(`>|${tn}(?:([^\\s"'>=/]+)(${tn}*=${tn}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),mr=/'/g,fr=/"/g,yr=/^(?:script|style|textarea|title)$/i,cn=i=>(r,...e)=>({_$litType$:i,strings:r,values:e}),c=cn(1),F=cn(2),Ea=cn(3),Me=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),br=new WeakMap,De=Ce.createTreeWalker(Ce,129);function kr(i,r){if(!dn(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return pr!==void 0?pr.createHTML(r):r}var Ci=(i,r)=>{let e=i.length-1,t=[],n,s=r===2?"<svg>":r===3?"<math>":"",a=nt;for(let l=0;l<e;l++){let u=i[l],d,h,_=-1,g=0;for(;g<u.length&&(a.lastIndex=g,h=a.exec(u),h!==null);)g=a.lastIndex,a===nt?h[1]==="!--"?a=_r:h[1]!==void 0?a=gr:h[2]!==void 0?(yr.test(h[2])&&(n=RegExp("</"+h[2],"g")),a=je):h[3]!==void 0&&(a=je):a===je?h[0]===">"?(a=n??nt,_=-1):h[1]===void 0?_=-2:(_=a.lastIndex-h[2].length,d=h[1],a=h[3]===void 0?je:h[3]==='"'?fr:mr):a===fr||a===mr?a=je:a===_r||a===gr?a=nt:(a=je,n=void 0);let f=a===je&&i[l+1].startsWith("/>")?" ":"";s+=a===nt?u+ji:_>=0?(t.push(d),u.slice(0,_)+wr+u.slice(_)+xe+f):u+xe+(_===-2?l:f)}return[kr(i,s+(i[e]||"<?>")+(r===2?"</svg>":r===3?"</math>":"")),t]},it=class i{constructor({strings:r,_$litType$:e},t){let n;this.parts=[];let s=0,a=0,l=r.length-1,u=this.parts,[d,h]=Ci(r,e);if(this.el=i.createElement(d,t),De.currentNode=this.el.content,e===2||e===3){let _=this.el.content.firstChild;_.replaceWith(..._.childNodes)}for(;(n=De.nextNode())!==null&&u.length<l;){if(n.nodeType===1){if(n.hasAttributes())for(let _ of n.getAttributeNames())if(_.endsWith(wr)){let g=h[a++],f=n.getAttribute(_).split(xe),v=/([.?@])?(.*)/.exec(g);u.push({type:1,index:s,name:v[2],strings:f,ctor:v[1]==="."?rn:v[1]==="?"?sn:v[1]==="@"?an:Be}),n.removeAttribute(_)}else _.startsWith(xe)&&(u.push({type:6,index:s}),n.removeAttribute(_));if(yr.test(n.tagName)){let _=n.textContent.split(xe),g=_.length-1;if(g>0){n.textContent=Dt?Dt.emptyScript:"";for(let f=0;f<g;f++)n.append(_[f],rt()),De.nextNode(),u.push({type:2,index:++s});n.append(_[g],rt())}}}else if(n.nodeType===8)if(n.data===vr)u.push({type:2,index:s});else{let _=-1;for(;(_=n.data.indexOf(xe,_+1))!==-1;)u.push({type:7,index:s}),_+=xe.length-1}s++}}static createElement(r,e){let t=Ce.createElement("template");return t.innerHTML=r,t}};function Ve(i,r,e=i,t){if(r===Me)return r;let n=t!==void 0?e._$Co?.[t]:e._$Cl,s=st(r)?void 0:r._$litDirective$;return n?.constructor!==s&&(n?._$AO?.(!1),s===void 0?n=void 0:(n=new s(i),n._$AT(i,e,t)),t!==void 0?(e._$Co??=[])[t]=n:e._$Cl=n),n!==void 0&&(r=Ve(i,n._$AS(i,r.values),n,t)),r}var nn=class{constructor(r,e){this._$AV=[],this._$AN=void 0,this._$AD=r,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(r){let{el:{content:e},parts:t}=this._$AD,n=(r?.creationScope??Ce).importNode(e,!0);De.currentNode=n;let s=De.nextNode(),a=0,l=0,u=t[0];for(;u!==void 0;){if(a===u.index){let d;u.type===2?d=new at(s,s.nextSibling,this,r):u.type===1?d=new u.ctor(s,u.name,u.strings,this,r):u.type===6&&(d=new on(s,this,r)),this._$AV.push(d),u=t[++l]}a!==u?.index&&(s=De.nextNode(),a++)}return De.currentNode=Ce,n}p(r){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(r,t,e),e+=t.strings.length-2):t._$AI(r[e])),e++}},at=class i{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(r,e,t,n){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=r,this._$AB=e,this._$AM=t,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let r=this._$AA.parentNode,e=this._$AM;return e!==void 0&&r?.nodeType===11&&(r=e.parentNode),r}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(r,e=this){r=Ve(this,r,e),st(r)?r===p||r==null||r===""?(this._$AH!==p&&this._$AR(),this._$AH=p):r!==this._$AH&&r!==Me&&this._(r):r._$litType$!==void 0?this.$(r):r.nodeType!==void 0?this.T(r):Di(r)?this.k(r):this._(r)}O(r){return this._$AA.parentNode.insertBefore(r,this._$AB)}T(r){this._$AH!==r&&(this._$AR(),this._$AH=this.O(r))}_(r){this._$AH!==p&&st(this._$AH)?this._$AA.nextSibling.data=r:this.T(Ce.createTextNode(r)),this._$AH=r}$(r){let{values:e,_$litType$:t}=r,n=typeof t=="number"?this._$AC(r):(t.el===void 0&&(t.el=it.createElement(kr(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===n)this._$AH.p(e);else{let s=new nn(n,this),a=s.u(this.options);s.p(e),this.T(a),this._$AH=s}}_$AC(r){let e=br.get(r.strings);return e===void 0&&br.set(r.strings,e=new it(r)),e}k(r){dn(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,n=0;for(let s of r)n===e.length?e.push(t=new i(this.O(rt()),this.O(rt()),this,this.options)):t=e[n],t._$AI(s),n++;n<e.length&&(this._$AR(t&&t._$AB.nextSibling,n),e.length=n)}_$AR(r=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);r!==this._$AB;){let t=hr(r).nextSibling;hr(r).remove(),r=t}}setConnected(r){this._$AM===void 0&&(this._$Cv=r,this._$AP?.(r))}},Be=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(r,e,t,n,s){this.type=1,this._$AH=p,this._$AN=void 0,this.element=r,this.name=e,this._$AM=n,this.options=s,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=p}_$AI(r,e=this,t,n){let s=this.strings,a=!1;if(s===void 0)r=Ve(this,r,e,0),a=!st(r)||r!==this._$AH&&r!==Me,a&&(this._$AH=r);else{let l=r,u,d;for(r=s[0],u=0;u<s.length-1;u++)d=Ve(this,l[t+u],e,u),d===Me&&(d=this._$AH[u]),a||=!st(d)||d!==this._$AH[u],d===p?r=p:r!==p&&(r+=(d??"")+s[u+1]),this._$AH[u]=d}a&&!n&&this.j(r)}j(r){r===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,r??"")}},rn=class extends Be{constructor(){super(...arguments),this.type=3}j(r){this.element[this.name]=r===p?void 0:r}},sn=class extends Be{constructor(){super(...arguments),this.type=4}j(r){this.element.toggleAttribute(this.name,!!r&&r!==p)}},an=class extends Be{constructor(r,e,t,n,s){super(r,e,t,n,s),this.type=5}_$AI(r,e=this){if((r=Ve(this,r,e,0)??p)===Me)return;let t=this._$AH,n=r===p&&t!==p||r.capture!==t.capture||r.once!==t.once||r.passive!==t.passive,s=r!==p&&(t===p||n);n&&this.element.removeEventListener(this.name,this,t),s&&this.element.addEventListener(this.name,this,r),this._$AH=r}handleEvent(r){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,r):this._$AH.handleEvent(r)}},on=class{constructor(r,e,t){this.element=r,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(r){Ve(this,r)}};var Mi=ln.litHtmlPolyfillSupport;Mi?.(it,at),(ln.litHtmlVersions??=[]).push("3.3.3");var $r=(i,r,e)=>{let t=e?.renderBefore??r,n=t._$litPart$;if(n===void 0){let s=e?.renderBefore??null;t._$litPart$=n=new at(r.insertBefore(rt(),s),s,void 0,e??{})}return n._$AI(i),n};var un=globalThis,J=class extends ve{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let r=super.createRenderRoot();return this.renderOptions.renderBefore??=r.firstChild,r}update(r){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(r),this._$Do=$r(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Me}};J._$litElement$=!0,J.finalized=!0,un.litElementHydrateSupport?.({LitElement:J});var Li=un.litElementPolyfillSupport;Li?.({LitElement:J});(un.litElementVersions??=[]).push("4.2.2");var te={en:{checks:"Checks",checks_hint:"Compare a value with the display of your heating system. Type what the display shows first: the value read appears afterwards. Nothing is changed on the heating system.",check_device:"Device",check_value:"Value",check_choose:"Choose\u2026",check_open:"To be confirmed",check_known:"Already established",check_installer:"Also values of the heating engineer's menus",check_display:"What does the display show?",check_read:"Read and compare",check_reading:"Reading, up to a minute\u2026",check_not_shown_button:"I cannot find it",check_results:"Results",check_pair:"Display: {typed}. Read: {read}.",check_is_same:"Same value",check_is_different:"Different",check_is_moved:"The value moved during the read: try again",check_is_not_comparable:"To be compared by hand",check_by_hand:"The display and the read value do not use the same words or numbers, so the page cannot decide. The text holds both.",check_is_no_answer:"The device did not answer",check_is_not_shown:"Not found on the display",check_weak_zero:"A zero proves little: check again when the value is no longer zero.",check_weak_no_value:"The device has no value here: this proves little.",check_weak_one_state:"One state seen: check again when it has changed.",check_remove:"Remove",check_send_hint:"Nothing has been sent. To help the project, open the issue on GitHub, read it and submit it yourself, or copy the text into a thread that is already open.",check_issue:"Open the issue on GitHub",check_copy:"Copy the text",check_copied:"Copied",check_copy_failed:"This browser cannot copy here: copy the text selected below.",check_text:"The text",check_no_experimental:"The values still to be confirmed need the experimental reads of the Weishaupt2MQTT add-on (option experimental_reads). Without them, the established values can be compared.",check_bridge_too_old:"Update the Weishaupt2MQTT add-on: this version cannot read for the checks.",check_busy:"Another read or a write is under way: try again in a few minutes.",check_not_readable:"This value cannot be read on request here.",check_no_answer:"No answer: nothing was compared. Try again.",check_questions:"Questions for your devices",check_question_of:"Question {n} of {m}",check_several:"Leave empty what you cannot find.",check_later:"Later",check_again:"You answered this one before, with a value that proves little or could not be compared. Has it changed?",check_pause:"Thank you, that is enough for one visit. Questions left if you like to go on: {n}.",check_more:"Go on",check_none_now:"No other question for now. Those put off, or answered by a value that proves little, come back on your next visit.",check_none_left:"No question left for your devices. Thank you!",check_other:"Choose another value yourself",check_earlier:"Answers of earlier visits ({n})",check_ask_again:"Ask again",check_not_kept:"The answer could not be kept: the question will come back. Your result is below.",check_divided:"The display shows this value divided by {n}, without decimals.",check_stepped:"This value is read in steps of {n}: the display may be a little higher.",ba_title:"Find where a setting is kept",ba_hint:"You change a setting at the unit itself, the page shows which values moved, then you put it back. Home Assistant writes nothing.",ba_limits:"Room units and heating modules only, no setting of a boiler. A value that the definitions do not read cannot be found. The weekly programs and the clock are left out.",ba_duration:"{count} values to read: about {n} min before the change, as long after it, less at the end.",ba_what:"What will you change?",ba_first:"Value to put back: {first}",ba_first_value:"Value shown now",ba_next_value:"Value you will set",ba_effect:"Is it one of these settings?",ba_effect_none:"No, another one",ba_effect_operating_mode:"The operating mode",ba_effect_circuit_type:"The type of the heating circuit",ba_told_operating_mode:"Going to Standby and back clears the two years of the holiday period. Note the period first, or choose another mode than Standby.",ba_told_circuit_type:"Not possible here: changing the type resets the heating curve and can change the maximum flow temperature.",ba_start:"Read before the change",ba_wait_before:"Do not change anything yet.",ba_wait_after:"Leave the changed value as it is for now.",ba_wait_back:"Leave the value you put back.",ba_progress:"Reading: {done} of {total} values, about {n} min in all.",ba_close:"You may close this page: the read goes on.",ba_stop:"Stop",ba_again:"Start again",ba_change:"Now change the value at the unit, from {first} to {next}. Then come back here.",ba_changed:"It is changed: read",ba_give_up:"Give up: the display shows {first}",ba_put_back:"Now put {first} back at the unit, then have it read a last time.",ba_not_back:"The last read still shows values that differ from the first ones, above. Look at them on the unit and put them back.",ba_is_back:"It is put back: read (about {n} min)",ba_confirm:"The display shows {first} again: finish",ba_reread:"{next} is still set: read again",ba_is_candidate:"Moved and came back: candidates",ba_is_unread:"Moved with your change",ba_is_moved:"Moved and did not come back",ba_is_later:"Moved only when you put the value back",ba_is_own:"Move by themselves ({n})",ba_candidates:"A candidate moved at the same time as your setting. That does not yet prove that it is this setting.",ba_nothing:"Nothing moved: no value read here changed with this setting.",ba_silent:"{n} values got no answer and are not compared.",ba_done:"Finished: the last read shows the changed setting back at its first value.",ba_done_by_hand:"Finished: you confirmed that the display shows {first} again.",ba_forget:"Delete and start another",ba_error_interrupted:"The read was interrupted by a restart: start it again.",ba_error_no_answer:"The device did not answer: start the read again.",ba_error_definitions_changed:"The definitions changed since the first read, so the values can no longer be compared. Put the first value back, then finish or give up.",ba_error_trial_open:"Another trial is open: put its first value back before you start a new one.",ba_error_write_trial_open:"A write trial is open below: its value has to be read again first.",wt_title:"Try a write",wt_hint:"Home Assistant changes one setting by one step, reads it again after a minute, then puts the first value back. This shows whether your device takes the write and keeps it.",wt_limits:"Three settings only: the normal and the setback room temperature, and the hot water setpoint, which is only ever lowered. No setting of a boiler.",wt_closed:"Writes are off. A trial needs them: they are opened in the options of the integration and with the switch Writes.",wt_setting:"Setting",wt_shared:"This value is shared: the trial changes it for {devices}.",wt_duration:"First about {n} min of reading, nothing is written. You then see the values and decide. The trial itself takes about {m} min, then {n} min of reading again.",wt_prepare:"Read first, without writing",wt_held:"Value now: {first}",wt_next:"Value written for about a minute: {next}",wt_by_hand:"Note this value: {first}. If the trial stops halfway, set it yourself, at the unit or on the page of this setting.",wt_leave:"Do not touch this setting during the trial, and leave the vendor's service tool unplugged.",wt_confirm:"Write {next}, then put {first} back",wt_cancel:"Do not try",wt_wait_before:"Reading the device. Nothing is written.",wt_wait_write:"Writing {next}.",wt_wait_held:"{next} is written. Look at the display of the unit now: does it show {next}? The first value goes back in about a minute.",wt_wait_back:"Putting {first} back, then reading it again after a minute.",wt_wait_others:"The setting is back at its first value. Reading the other settings of the device, to compare them.",wt_wait_again:"Reading the setting.",wt_close:"You may close this page: the trial goes on.",wt_is_put_back:"Taken and put back: the device took {next}, kept it for a minute, and holds {first} again.",wt_is_not_taken:"Not taken: the device still holds {first}.",wt_is_changed_again:"Taken, then changed again: the device took {next}, and holds {first} again without Home Assistant.",wt_is_refused:"Nothing was written.",wt_is_not_put_back:"Not put back: the device still holds {next}. Set {first} yourself.",wt_is_other_value:"The device holds {held}, which is neither the first value nor that of the trial. Someone may have set it, so Home Assistant did not write over it.",wt_is_unread:"The device can no longer be read. It may still hold {next}: set {first} yourself.",wt_is_interrupted:"The trial was interrupted. The device may still hold {next}, and Home Assistant writes nothing more: set {first} yourself.",wt_by_owner:"The first value {first} was read again afterwards.",wt_kept:"You kept the value {held}.",wt_replaced:"{held} had been set just before: Home Assistant replaced it with {first}.",wt_why:"Reason: {text}",wt_reason_value_changed:"the value changed after you saw it",wt_reason_trial_unread:"the device did not answer the last read before the write",wt_reason_not_offered:"this setting can no longer be written here",wt_reason_writes_disabled:"writes are off",wt_reason_not_stored:"Home Assistant could not store the first value (disk full?)",wt_read:"It is set: read it again",wt_keep:"Keep {held}",wt_others_same:"The {n} other settings compared did not change.",wt_others_changed:"Other settings changed during the trial: look at them, and set them back yourself if you did not change them.",wt_others_none:"The other settings were not compared.",wt_display:"During the trial, did the display show {next}?",wt_display_none:"I did not look",wt_display_yes:"Yes",wt_display_no:"No",wt_error_write_trial_open:"A trial is still open: its first value has to be read again before you start another one.",wt_error_trial_open:"The trial above is still open: put its first value back first.",wt_error_writes_off:"Writes are off: nothing was written.",wt_error_not_offered:"No trial can be made on this setting.",wt_error_no_writes_left:"The hourly limit leaves no room for the write and its way back. Try again later.",wt_error_expired:"The values were read too long ago: nothing was written. Start again.",wt_error_no_trial:"The trial is no longer in the state shown: look at the page again.",wt_error_no_room:"No trial: this value is already at the end of its range.",wt_error_first_not_writable:"No trial: Home Assistant could not write the present value back, it is outside the range or between two steps.",wt_error_value_unread:"The device gave no steady value for this setting.",wt_error_bound_unread:"No trial: the other room temperature, which limits this one, could not be read.",title:"Weishaupt",menu:"Menu",installation:"Installation",devices:"Devices",more_actions:"More actions",nav_boilers:"Boilers",nav_circuits:"Heating circuits",nav_installation:"Installation",nav_fault_one:"1 fault",nav_faults:"{n} faults",definitions:"Definitions",programs:"Weekly programs",loading:"Loading\u2026",no_installation:"No Weishaupt installation is loaded.",unavailable:"ebusd does not answer: the values shown are the last ones read.",bridge_offline:"The Weishaupt2MQTT bridge is offline: the values shown are the last ones received.",broker_unavailable:"Home Assistant is not connected to the MQTT broker: the values shown are the last ones received.",value:"Value",name:"Name",age:"Read",range:"Range",write:"Write",entity:"Entity",open:"Open",comfort:"comfort",regulation:"regulation",read_only:"read only",not_loaded:"not available: see Definitions",not_listened:"not read",rows_unread:"{n} values not read",waiting:"waiting for the first reading",not_available:"not available",seconds_ago:"{n} s ago",minutes_ago:"{n} min ago",hours_ago:"{n} h ago",days_ago:"{n} d ago",passive:"sent by the device",experimental:"experimental: meaning not verified",clock_offset:"Clock master",clock_line:"{label}: {text}",clock_ahead:"{n} s ahead",clock_behind:"{n} s behind",clock_on_time:"on time",software:"Software",hardware:"Hardware",address:"Bus address",in_use:"In use",source_bundled:"shipped with the integration",source_file:"file beside the configuration: {file}",refused:"Files not used",mismatches:"Differences with ebusd",named_from_metadata:"Entities named from the definitions",not_named:"Entities waiting for a name",messages:"Messages",usable:"{usable} of {messages} loaded by ebusd as described",writes:"Writes",writes_off:"disabled in the options",switch_on:"switch on",switch_off:"switch off",capability:"run-time checksum: {value}",cap_present:"present",cap_absent:"absent",cap_unknown:"unknown",cap_not_checked:"not checked",mode_follow:"follows the running ebusd ({n} known)",mode_pinned:"pinned ({n} known)",per_hour:"{n} of {max} this hour",ebusd:"ebusd",unknown_addresses:"Addresses answering that no definition knows",none:"none",day_unread:"not read yet",day_none:"no range",editable:"can be changed",not_editable:"read only: not proven writable on this device",module_here:"A heating module answers at this address, not a room unit: nothing is written here. Make the change on the heating circuit of the module.",module_not_editable:"read only: a heating module answers here",boiler_never_written:"not written: a setting of a boiler",boiler:"Boiler setting",boiler_writes_disabled:"boiler writes are off in the bridge",boiler_writes_blocked:"the bridge writes to no boiler: see Settings \u2192 Repairs",boiler_note:"Setting of the boiler, a write not tried on a real one by this project: the bridge writes it only while the burner is off (refused otherwise) and checks it, about three minutes. You confirm the change first.",boiler_note_tried:"Setting of the boiler, written on one real boiler and put back: the bridge writes it only while the burner is off (refused otherwise) and checks it, about three minutes. You confirm the change first.",boiler_note_family:"Setting of the boiler, never written on a real one, but others of the same model were and were put back: the bridge writes it only while the burner is off (refused otherwise) and checks it, about three minutes. You confirm the change first.",writing_boiler:"Writing to the boiler: about three minutes. You can leave this page; the journal shows the result.",confirm_boiler:"Write to the boiler",module_reason:"a heating module answers at this address, not a room unit",not_read_program:"not available: see Definitions",program_not_listened:"read once: follow it to keep it up to date",write_hint:"Change writes a new value, once the writes switch is on. Comfort: written at once; regulation: after a confirmation.",description:"Description",no_sensor:"no sensor",setting_off:"off",kept:"kept from before the reload, read again soon",through:"through {circuit}",read_now:"Read now",read_program:"Read ({s} s)",read_cost:"about {s} s, read once",read_queued:"{n} requests queued; the grid fills in as they are answered",readable:"{usable} of {readable} readable messages loaded by ebusd as described",not_usable:"Messages not read",reason_write_only:"write only",reason_device_absent:"device not on the bus",absent_circuit:"{circuit}: {n} messages, device not on the bus",reason_mismatch:"not loaded as described",reason_superseded:"decoded by the device's own message",reason_not_established:"manager and boiler on one bus: not established",reason_experimental:"experimental read: only when the bridge's experimental reads are on",reason_other:"not read",disabled:"disabled",reloading:"The integration was reloaded: loading again\u2026",read_only_settings:"Settings left read-only",edit:"Change",write_now:"Write",cancel:"Cancel",confirm:"Write to the controller",confirm_clock:"Send the time",confirm_title:"Confirm: {setting} \u2014 {device}",current:"Current value",new_value:"New value",allowed:"Allowed",path:"Written to bus address {address}, register {register}, from source address {source} ({source_text}). Read back right after.",path_short:"bus address {address}, register {register}, from {source}",technical:"Technical details",regulation_note:"This setting changes how the heating is regulated: it is written after your confirmation.",comfort_note:"Comfort setting: written at once and read back.",writing:"Writing\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Not written: {message}",not_offered_writes_disabled:"writes are not enabled in the options",not_offered:"not offered on this installation: {reason}",not_offered_here:"not offered on this installation",switch_off_hint:"The writes switch is off: turn it on to write.",edit_days:"Edit",write_days:"Write the changed days",discard:"Discard changes",leave_unwritten:"Changes not written will be lost: {programs}. Leave anyway?",copy_to:"Copy to",copy:"Copy",cost:"{days} days changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",cost_one:"1 day changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",interrupted:"no answer from Home Assistant (connection interrupted): the write may or may not have been sent; check the value read back",drag_hint:"Type the ranges, or drag on the bar to add one in quarters of an hour; a click on a range removes it.",day_format:"use HH:MM-HH:MM, up to three ranges, or -",day_quarter:"times must be quarters of an hour, from 00:00 to 24:00",day_order:"a range must end after it starts",day_too_many:"at most three ranges",day_overlap:"ranges must not overlap",set_clock:"Set the clock",options:"Options",clock_confirm:"Will send Home Assistant's time at second 00 of the minute ({send_at}), to bus address fe from source address 31. If less than about {lead} s are left when you confirm, the minute after is used. If the bus is not free within {late} s of second 00, nothing is sent.",clock_sent:"Sent {requested} ({frame}): {result}",clock_current:"Clock master now: {current}",col_device:"Device",col_menu:"Menu",col_label:"Setting",col_value:"Value",col_unit:"Unit",col_range:"Range (step) or choices",col_writable:"Writable",col_code:"Vendor code",col_scheme:"Code scheme",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Sort by vendor code",report_codes:"Vendor codes: {schemes}.",report:"Printable report",export_csv:"Export CSV",report_title:"Settings of the installation",report_subtitle:"{date} \xB7 definitions {version} \xB7 read by the Weishaupt integration of Home Assistant",report_no_factory:"Factory values: the definitions do not carry them yet. An empty value was not read when the report was made.",report_blocked:"The browser blocked the report window: allow pop-ups for Home Assistant and try again.",faults:"Faults",fault_history:"Fault history",fault_counters:"Fault counters",fault_log:"Fault log of the system manager (selected entry)",fault_code:"Code",fault_text:"Text",fault_slot:"Slot",fault_values:"Values stored with it",fault_number:"Fault",fault_count:"Count",fault_none:"no fault stored",fault_unordered:"Order unknown: the pointer to the last entry is not read.",fault_no_time:"The boiler stores no time with an entry.",fault_log_fields:"Entry {id}: code {code}, type {type}, origin {device}, {time}",fault_log_hint:"The operating unit of the system manager selects the entry shown; selecting another one is a write, which the panel does not do.",faults_unread:"{n} of these values are not read yet.",faults_read_once:"Read once: not kept up to date.",read_nothing:"Nothing to read: these values are already followed or on their way.",card_name:"Weishaupt weekly program",card_description:"The week grid of one weekly program of a Weishaupt controller.",card_no_entity:"Choose a program sensor of the Weishaupt integration in the card's settings.",card_missing:"{entity} does not exist, or is disabled: enable it in Settings \u2192 Entities (program sensors are created disabled).",card_unavailable:"{entity} is unavailable: ebusd or the controller does not answer.",card_unread:"not read yet",card_editor_entity:"Program sensor",card_editor_title:"Title (optional)",card_editor_today:"Mark today",card_editor_hint:"Program sensors are created disabled: a program not listed here is enabled in Settings \u2192 Entities.",card_edit:"Edit",card_edited_on:"Read from the store of {device}: change this program there.",edited_on_program:"Read from the store of {device}: change {program} of {device}; a change sent here would be acknowledged and lost.",edited_on_setting:"kept by {device}: changed there",shared_setting:"shared with {device}",shared_setting_note:"This setting is the one of {device}: it is written there, and both circuits change.",stored_only_badge:"stored only",stored_only_note:"Stored in this device only: not followed by the installation (hot water follows the system manager).",card_type_hint:"Type up to three ranges a day, HH:MM-HH:MM, or - for none; only changed days are written.",card_edit_admin:"Days are changed by administrators, here or in the Weishaupt panel.",card_not_writable:"This program is not proven writable on its device: read only.",card_writing_day:"{day}: writing\u2026",card_written_day:"{day}: written and read back",card_failed_day:"{day}: not written: {message}",card_no_switch:"Writes are not enabled in the options of the integration.",read_queued_one:"1 reading requested (about {s} s).",read_queued_n:"{n} readings requested (about {s} s).",read_after_first_pass:"They come after the first pass that follows a start: {n} reads still due, {wait}.",read_after_queue:"They come after {n} reads already due, {wait}.",about_s:"about {n} s",about_min:"about {n} min",read_scope_menu:"Read this menu once",read_scope_device:"Read this device once",read_scope_all:"Read everything once",read_scope_hint:"Reads the values that are not followed once, after those read regularly.",read_price_one:"1 reading, {time}.",read_price_n:"{n} readings, {time}.",read_start:"Start",read_stop:"Stop",dismiss:"Close",job_running:"Reading: {done} of {total} asked, {read} with a value.",job_done:"Read once: {read} of {total} with a value. Not kept up to date: follow a row to keep it.",job_stopped:"Stopped: {done} of {total} asked, {stopped} withdrawn.",job_reload:"The integration reloaded: the reads not yet asked were dropped.",bridge_scope_hint:"Reads all these values now, followed or not, one after another.",bridge_job_done:"Read now by the bridge: {read} of {total} with a value.",bridge_no_answer:"The bridge did not answer in time for {n} of them.",bridge_not_read:"Not read by the bridge:",bridge_unexplained:"{n} not read: this bridge does not say why (weishaupt2mqtt before 0.2.0).",bridge_reason_read_failed:"no valid value from the device",bridge_reason_unknown_message:"not a message of the bridge's definitions",bridge_reason_invalid_payload:"not a message name the bridge takes",read_once:"read once",follow:"Follow",follow_all:"Follow all",follow_none:"Follow none",follow_blocked:"disabled by its device",follow_pending:"{n} changes to apply: {enable} to follow, {disable} to stop following.",follow_reload:"Home Assistant reloads the integration about {s} s later: the panel reloads too, and reads under way stop.",follow_defaults_off:"{n} of them are followed by default (live values, states, counters): disabled, they are no longer read, their history stops, and dashboards or automations that use them no longer find them.",follow_apply:"Apply",follow_discard:"Discard",follow_done:"{enabled} enabled, {disabled} disabled.",follow_reload_soon:"Home Assistant reloads the integration in about {s} s.",follow_refused:"{n} not changed: disabled by their device or config entry, or not this integration's.",writes_pill_on:"Writes: on ({n}/{max})",writes_pill_off:"Writes: locked",open_switch:"Open writes switch",items_count:"{n} items",items_count_one:"1 item",fault_hide_zero:"Hide zero counters ({n})",fault_all_zero:"All read counters are at 0.",copy_all:"every day",copy_weekdays:"Monday \u2013 Friday",copy_weekend:"Saturday, Sunday",search_placeholder:"Search settings, sensors, codes, keys\u2026",search:"Search",search_clear:"Clear",filter_all:"All",filter_writable:"Writable",filter_followed:"Followed",filter_unread:"Unread",search_results:"{n} matching rows",search_results_one:"1 matching row",search_empty:"No row matches this search.",bar_remove_hint:"{range} \u2014 click to remove",clear_day:"Clear",follow_details:"Show details ({n})",overview:"Overview",ov_title:"Installation overview",ov_boiler:"Boiler {n}",ov_oil_boiler:"Oil boiler",ov_system:"System",ov_running:"running",ov_stopped:"off",ov_running_of:"{n} of {total} running",ov_silent:"({n} not read)",ov_outside:"Outside",ov_flow:"Flow",ov_set:"setpoint {value}",ov_state:"State",ov_output:"Output",ov_room_temp:"Room",ov_flow_set:"Flow setpoint",ov_pump:"Pump",ov_hot_water:"Hot water",ov_circuit:"Heating circuit",ov_room:"Room unit",ov_empty:"Nothing to show yet: open a device and tick Follow on the values to see here.",ov_faults:"Faults pending",ov_fault_unknown:"Not known: no value that tells a fault is read at the moment.",ov_fault_bit:"fault reported",ov_fault_code:"fault {code}",ov_faults_last:"(last known: {n})",ov_last_faults:"Last known faults",ov_last_faults_note:"They may be over: received before the connection was lost.",fault_banner:"Fault on {device}: {fault}",fault_banner_more:"and {n} more",fault_banner_open:"Fault tables",fault_banner_value:"Show the value",inst_card_name:"Weishaupt installation",inst_card_description:"The boilers, the system, hot water, circuits and faults pending at a glance, read only.",inst_card_empty:"No value of the Weishaupt integration is shown: its entities are disabled or not loaded.",inst_card_gone:"The installation chosen for this card no longer exists: choose another one in the card's editor.",inst_card_unavailable:"The installation does not answer at the moment: its values come back by themselves.",inst_card_sections:"Boxes shown",inst_card_every:"All installations",inst_card_faults:"Faults pending",flow_card_name:"Weishaupt flow chart",flow_card_description:"The installation as a hydraulic diagram with its live values on it: boilers, separation, circuits, hot water. Read only.",flow_card_editor_note:"The drawing is worked out from the devices and sensors the installation has. What the bus cannot tell is said below; it changes the drawing only, nothing is sent to the installation.",flow_boilers:"Boilers:",flow_supply:"flow",flow_return:"return",flow_primary:"primary",flow_secondary:"secondary",flow_plate_exchanger:"Plate heat exchanger",flow_low_loss_header:"Low-loss header",flow_circuit:"Circuit {n}",flow_direct:"direct",flow_mixed:"mixing valve",flow_valve_opening:"valve opening",flow_valve_closing:"valve closing",flow_valve_idle:"valve idle",flow_legend_idle:"not running: faded",flow_circulation:"Circulation",flow_none:"None",flow_ed_corrected:"set by hand",flow_ed_separation:"Hydraulic separation",flow_ed_detected:"Detected: {value}",flow_ed_circuits:"Circuits and hot water",flow_ed_name:"Name",flow_ed_emitter:"Heats",flow_emitter_unknown:"Not said",flow_emitter_radiator:"Radiators",flow_emitter_floor:"Underfloor heating",flow_ed_hidden:"Do not draw (not connected)",flow_ed_outputs:"Other outputs of the system manager",flow_ed_outputs_note:"The bus tells what an output is set to, not what is wired to it: an output is drawn once its place is given.",flow_ed_set_to:"Set to: {value}",flow_ed_place:"Place",flow_place_none:"Not drawn",flow_place_boilers_flow:"Boilers' side, flow",flow_place_boilers_return:"Boilers' side, return",flow_place_circuits_flow:"Circuits' side, flow",flow_place_circuits_return:"Circuits' side, return",flow_place_hot_water:"Hot-water circulation",journal:"Write journal",journal_hint:"Each change asked from Home Assistant, kept across restarts (the newest {n}).",journal_empty:"No change written yet.",journal_time:"Time",journal_user:"User",journal_what:"Setting",journal_change:"Before \u2192 after",journal_read_back:"Read back",journal_result:"Result",journal_frames:"Frames",journal_refresh:"Refresh",copy_program:"Copy to another program",copy_program_to:"Copy this week to",copy_before:"Now",copy_after:"After the copy",copy_same:"unchanged",copy_nothing:"The two programs are already the same: nothing to write.",copy_over_limit:"This copy may need {writes} writes and {left} of {max} are left this hour: nothing is written. Try again later, or copy fewer days by editing the program.",copy_write:"Write {n} days",copy_write_one:"Write 1 day",snapshots:"Settings snapshots",logger:"Data logger",logger_intro:"The values of a device over time, from Home Assistant's history. They are read every 5 minutes by default: this shows trends, not an ignition sequence.",logger_device:"Device",logger_presets:"Presets",preset_gas_boiler:"Gas boiler",preset_oil_boiler:"Oil boiler WTC-OB",preset_heating_circuit:"Heating circuit",logger_series:"Values",logger_onoff:"On / off",logger_clear:"None",logger_period:"Period",logger_1h:"1 h",logger_6h:"6 h",logger_24h:"24 h",logger_7d:"7 days",logger_custom:"Custom",logger_from:"From",logger_to:"To",logger_custom_invalid:"Choose a start and an end after it.",logger_refresh:"Refresh",logger_csv:"Export CSV",logger_choose:"Choose a preset or some values to plot.",logger_no_channels:"No device has a followed sensor with a history yet: follow some in the device tables.",logger_no_recorder:"Home Assistant's history does not answer (no recorder?): there is nothing to plot.",logger_no_data:"No history in this period for: {names}.",logger_gap:"no data",logger_hourly:"Over more than two days, numbers are the hourly means of Home Assistant's long-term statistics where it keeps them; on/off states and sensors without statistics come from the history.",logger_hide_hint:"Click a value in the legend to hide or show it.",logger_time:"Time",logger_onoff_unit:"on = 1",logger_hourly_mean:"hourly mean",logger_on:"on",logger_off:"off",snapshots_hint:"A snapshot keeps the settings as read now ({read} of {total} read), to compare them later with the installation or another snapshot. A setting not read is not in it: read the devices once first for a complete snapshot.",snapshot_name:"Name",snapshot_take:"Take a snapshot of {n} settings",snapshots_empty:"No snapshot yet.",snapshot_count:"Settings",snapshot_actions:"Actions",snapshot_compare:"Compare",snapshot_delete:"Delete",snapshot_delete_confirm:"Delete for good",snapshot_comparing:"{name} compared with",snapshot_with:"Compared with",snapshot_now:"now",snapshot_now_column:"Now",snapshot_now_hint:"Now: the values the panel has read, as shown in its tables.",snapshot_differences:"{n} settings differ.",snapshot_differences_one:"1 setting differs.",snapshot_same:"No setting differs among those read in both.",snapshot_absent:"not in it",snapshot_too_many:"{max} snapshots are kept: delete one before taking another.",snapshot_not_found:"This snapshot no longer exists: it was deleted meanwhile.",spark_title:"Last 24 hours: {min} to {max}. Open the history.",curve_status_proposed:"proposed",curve_status_accepted:"accepted",curve_slope_chart:"Slope {slope} is outside the slopes the bus established ({low} to {high}): this curve rests on the vendor's chart.",curve_slope_beyond_chart:"Slope {slope} is outside the slopes the bus established ({low} to {high}) and outside those the vendor's chart draws ({chartLow} to {chartHigh}): only the range of outside temperatures the bus read is drawn, with the formula carried over (dotted).",curve_preview_of:"Preview: {name}",curve_title:"Heating curve",curve_intro:"Flow setpoint against the mixed outside temperature, from the formula the definitions give ({status}). The formula is empirical: compare it with what the unit publishes.",curve_established:"established by readings of the bus",curve_chart_only:"from the vendor's chart only",curve_now:"Now",curve_point:"Now: {outside} outside, the unit publishes {published}.",curve_gap:"The formula gives {computed} at the room setpoint in force ({room}), {difference} K from what the unit publishes.",curve_agrees:"The formula gives {computed}: within 0.5 K of what the unit publishes.",curve_missing:"Not read yet: {inputs}.",curve_none:"No part of this curve is covered by the formula's ranges (slope {slope}): nothing is drawn.",curve_preview_line:"Preview, nothing written: at {outside} outside the formula gives {before} now and {after} with this value.",curve_preview_drawn:"The preview is drawn in the heating curve above.",curve_step:"Across slope 10 the vendor's chart shows a step of about 7 K; whether the unit makes it is not established.",curve_not_clamped:"Not limited to the flow minimum (dotted line): the unit publishes setpoints under it.",curve_assumed:"assumed: the formula carried over, neither read on the bus nor in the vendor's chart",curve_unestablished_area:"hatched: not established (see below)",curve_ne_title:"What the formula does not establish ({n})",curve_ne_x_beyond_established:"Outside temperatures beyond those read on the bus: the dashed parts follow the vendor's chart, read at about \xB11 K.",curve_ne_slope_scaling:"Gradients other than {low} to {high}: how the curve changes with the gradient rests on the vendor's chart, so such a curve is never drawn solid.",curve_ne_jump_slope_9_5_to_10:"The step of about 7 K between gradients 9.5 and 10 is in the vendor's chart, but no circuit was read under 10: for a gradient up to 10 the curve may lie anywhere in the hatched band.",curve_ne_circuit_type:"Circuit types other than radiator 60 and radiator 70 (underfloor, convector, universal) were not seen.",curve_ne_changeover:"The summer/winter changeover was never reached: whether and how the unit stops heating above it (hatched, warmer side) is not known.",curve_ne_flow_max:"Whether the published setpoint is limited to the flow maximum (hatched above it): the setpoints seen stayed under it.",curve_ne_room_influence:"The effect of room influence: it was off on every unit read.",curve_ne_module_and_manager_curves:"The own curves of the heating modules and the system manager: with a room unit fitted, they follow its setpoint.",curve_ne_mixing_ratio:"How the current and the averaged outside temperatures are mixed into the mixed outside temperature, for each building type."},fr:{checks:"V\xE9rifications",checks_hint:"Comparez une valeur avec l'\xE9cran de votre chauffage. Tapez d'abord ce que l'\xE9cran affiche : la valeur lue appara\xEEt ensuite. Rien n'est modifi\xE9 sur le chauffage.",check_device:"Appareil",check_value:"Valeur",check_choose:"Choisir\u2026",check_open:"\xC0 confirmer",check_known:"D\xE9j\xE0 \xE9tablies",check_installer:"Aussi les valeurs des menus du chauffagiste",check_display:"Que montre l'\xE9cran ?",check_read:"Lire et comparer",check_reading:"Lecture, jusqu'\xE0 une minute\u2026",check_not_shown_button:"Je ne la trouve pas",check_results:"R\xE9sultats",check_pair:"\xC9cran : {typed}. Lu : {read}.",check_is_same:"M\xEAme valeur",check_is_different:"Diff\xE9rent",check_is_moved:"La valeur a boug\xE9 pendant la lecture : recommencez",check_is_not_comparable:"\xC0 comparer \xE0 la main",check_by_hand:"L'\xE9cran et la valeur lue n'emploient pas les m\xEAmes mots ou nombres : la page ne peut pas trancher. Le texte contient les deux.",check_is_no_answer:"L'appareil n'a pas r\xE9pondu",check_is_not_shown:"Pas trouv\xE9e \xE0 l'\xE9cran",check_weak_zero:"Un z\xE9ro prouve peu : rev\xE9rifiez quand la valeur ne sera plus \xE0 z\xE9ro.",check_weak_no_value:"L'appareil n'a pas de valeur ici : cela prouve peu.",check_weak_one_state:"Un seul \xE9tat vu : rev\xE9rifiez quand il aura chang\xE9.",check_remove:"Retirer",check_send_hint:"Rien n'a \xE9t\xE9 envoy\xE9. Pour aider le projet, ouvrez le ticket sur GitHub, relisez-le et publiez-le vous-m\xEAme, ou copiez le texte dans une discussion d\xE9j\xE0 ouverte.",check_issue:"Ouvrir le ticket sur GitHub",check_copy:"Copier le texte",check_copied:"Copi\xE9",check_copy_failed:"Copie impossible ici : copiez le texte s\xE9lectionn\xE9 ci-dessous.",check_text:"Le texte",check_no_experimental:"Les valeurs encore \xE0 confirmer demandent les lectures exp\xE9rimentales du module Weishaupt2MQTT (option experimental_reads). Sans elles, les valeurs d\xE9j\xE0 \xE9tablies peuvent \xEAtre compar\xE9es.",check_bridge_too_old:"Mettez \xE0 jour le module Weishaupt2MQTT : cette version ne sait pas lire pour les v\xE9rifications.",check_busy:"Une autre lecture ou une \xE9criture est en cours : r\xE9essayez dans quelques minutes.",check_not_readable:"Cette valeur ne peut pas \xEAtre lue \xE0 la demande ici.",check_no_answer:"Pas de r\xE9ponse : rien n'a \xE9t\xE9 compar\xE9. R\xE9essayez.",check_questions:"Questions pour vos appareils",check_question_of:"Question {n} sur {m}",check_several:"Laissez vide ce que vous ne trouvez pas.",check_later:"Plus tard",check_again:"Vous avez d\xE9j\xE0 r\xE9pondu \xE0 celle-ci, avec une valeur qui prouve peu ou que la page n'a pas pu comparer. A-t-elle chang\xE9 ?",check_pause:"Merci, c'est assez pour une visite. Questions restantes si vous voulez continuer : {n}.",check_more:"Continuer",check_none_now:"Pas d'autre question pour l'instant. Celles remises \xE0 plus tard, ou dont la r\xE9ponse prouve peu, reviendront \xE0 votre prochaine visite.",check_none_left:"Plus aucune question pour vos appareils. Merci !",check_other:"Choisir vous-m\xEAme une autre valeur",check_earlier:"R\xE9ponses des visites pr\xE9c\xE9dentes ({n})",check_ask_again:"Reposer la question",check_not_kept:"La r\xE9ponse n'a pas pu \xEAtre gard\xE9e : la question reviendra. Votre r\xE9sultat est ci-dessous.",check_divided:"L'\xE9cran montre cette valeur divis\xE9e par {n}, sans d\xE9cimales.",check_stepped:"Cette valeur est lue par pas de {n} : l'\xE9cran peut \xEAtre un peu au-dessus.",ba_title:"Trouver o\xF9 un r\xE9glage est enregistr\xE9",ba_hint:"Vous changez un r\xE9glage sur l'appareil lui-m\xEAme, la page montre quelles valeurs ont boug\xE9, puis vous le remettez. Home Assistant n'\xE9crit rien.",ba_limits:"T\xE9l\xE9commandes et modules de chauffage seulement, aucun r\xE9glage de chaudi\xE8re. Une valeur que les d\xE9finitions ne lisent pas ne peut pas \xEAtre trouv\xE9e. Les programmes horaires et l'horloge sont laiss\xE9s de c\xF4t\xE9.",ba_duration:"{count} valeurs \xE0 lire : environ {n} min avant le changement, autant apr\xE8s, moins \xE0 la fin.",ba_what:"Que voulez-vous changer ?",ba_first:"Valeur \xE0 remettre : {first}",ba_first_value:"Valeur affich\xE9e maintenant",ba_next_value:"Valeur que vous mettrez",ba_effect:"Est-ce un de ces r\xE9glages ?",ba_effect_none:"Non, un autre",ba_effect_operating_mode:"Le mode de fonctionnement",ba_effect_circuit_type:"Le type de circuit de chauffage",ba_told_operating_mode:"Passer en Standby puis en revenir efface les deux ann\xE9es de la p\xE9riode de vacances. Notez d'abord cette p\xE9riode, ou choisissez un autre mode que Standby.",ba_told_circuit_type:"Pas possible ici : changer le type r\xE9initialise la courbe de chauffe et peut changer la temp\xE9rature de d\xE9part maximale.",ba_start:"Lire avant le changement",ba_wait_before:"Ne changez encore rien.",ba_wait_after:"Laissez pour l'instant la valeur chang\xE9e.",ba_wait_back:"Laissez la valeur que vous avez remise.",ba_progress:"Lecture : {done} valeurs sur {total}, environ {n} min en tout.",ba_close:"Vous pouvez fermer cette page : la lecture continue.",ba_stop:"Arr\xEAter",ba_again:"Recommencer",ba_change:"Changez maintenant la valeur sur l'appareil, de {first} \xE0 {next}. Revenez ensuite ici.",ba_changed:"C'est chang\xE9 : lire",ba_give_up:"Abandonner : l'\xE9cran montre {first}",ba_put_back:"Remettez maintenant {first} sur l'appareil, puis lancez la derni\xE8re lecture.",ba_not_back:"La derni\xE8re lecture montre encore des valeurs diff\xE9rentes des premi\xE8res, ci-dessus. Regardez-les sur l'appareil et remettez-les.",ba_is_back:"C'est remis : lire (environ {n} min)",ba_confirm:"L'\xE9cran montre de nouveau {first} : terminer",ba_reread:"{next} est encore r\xE9gl\xE9 : relire",ba_is_candidate:"Ont boug\xE9 puis sont revenues : candidates",ba_is_unread:"Ont boug\xE9 avec votre changement",ba_is_moved:"Ont boug\xE9 et ne sont pas revenues",ba_is_later:"N'ont boug\xE9 qu'\xE0 la remise de la valeur",ba_is_own:"Bougent toutes seules ({n})",ba_candidates:"Une candidate a boug\xE9 en m\xEAme temps que votre r\xE9glage. Cela ne prouve pas encore que c'est lui.",ba_nothing:"Rien n'a boug\xE9 : aucune valeur lue ici n'a chang\xE9 avec ce r\xE9glage.",ba_silent:"{n} valeurs sont rest\xE9es sans r\xE9ponse et ne sont pas compar\xE9es.",ba_done:"Termin\xE9 : la derni\xE8re lecture montre le r\xE9glage chang\xE9 revenu \xE0 sa premi\xE8re valeur.",ba_done_by_hand:"Termin\xE9 : vous avez confirm\xE9 que l'\xE9cran montre de nouveau {first}.",ba_forget:"Effacer et en commencer un autre",ba_error_interrupted:"La lecture a \xE9t\xE9 interrompue par un red\xE9marrage : relancez-la.",ba_error_no_answer:"L'appareil n'a pas r\xE9pondu : relancez la lecture.",ba_error_definitions_changed:"Les d\xE9finitions ont chang\xE9 depuis la premi\xE8re lecture : les valeurs ne sont plus comparables. Remettez la premi\xE8re valeur, puis terminez ou abandonnez.",ba_error_trial_open:"Un autre essai est en cours : remettez sa premi\xE8re valeur avant d'en commencer un nouveau.",ba_error_write_trial_open:"Un essai d'\xE9criture est ouvert plus bas : sa valeur doit d'abord \xEAtre relue.",wt_title:"Essayer une \xE9criture",wt_hint:"Home Assistant change un seul r\xE9glage, d'un seul pas, le relit au bout d'une minute, puis remet la premi\xE8re valeur. Cela montre si votre appareil accepte l'\xE9criture et la garde.",wt_limits:"Trois r\xE9glages seulement : la temp\xE9rature ambiante normale, la temp\xE9rature ambiante r\xE9duite, et la consigne d'eau chaude, qui n'est jamais augment\xE9e. Aucun r\xE9glage de chaudi\xE8re.",wt_closed:"Les \xE9critures sont ferm\xE9es. Un essai en a besoin : elles s'ouvrent dans les options de l'int\xE9gration et avec l'interrupteur \xC9critures.",wt_setting:"R\xE9glage",wt_shared:"Cette valeur est partag\xE9e : l'essai la change pour {devices}.",wt_duration:"D'abord environ {n} min de lecture, rien n'est \xE9crit. Vous voyez ensuite les valeurs et vous d\xE9cidez. L'essai lui-m\xEAme dure environ {m} min, puis encore {n} min de lecture.",wt_prepare:"Lire d'abord, sans rien \xE9crire",wt_held:"Valeur actuelle : {first}",wt_next:"Valeur \xE9crite pendant une minute environ : {next}",wt_by_hand:"Notez cette valeur : {first}. Si l'essai s'arr\xEAte en route, remettez-la vous-m\xEAme, sur l'appareil ou dans la page de ce r\xE9glage.",wt_leave:"Ne touchez pas \xE0 ce r\xE9glage pendant l'essai, et laissez l'outil de service du fabricant d\xE9branch\xE9.",wt_confirm:"\xC9crire {next}, puis remettre {first}",wt_cancel:"Ne pas essayer",wt_wait_before:"Lecture de l'appareil. Rien n'est \xE9crit.",wt_wait_write:"\xC9criture de {next}.",wt_wait_held:"{next} est \xE9crit. Regardez maintenant l'\xE9cran de l'appareil : montre-t-il {next} ? La premi\xE8re valeur sera remise dans une minute environ.",wt_wait_back:"Remise de {first}, puis relecture au bout d'une minute.",wt_wait_others:"Le r\xE9glage est revenu \xE0 sa premi\xE8re valeur. Lecture des autres r\xE9glages de l'appareil, pour les comparer.",wt_wait_again:"Lecture du r\xE9glage.",wt_close:"Vous pouvez fermer cette page : l'essai continue.",wt_is_put_back:"Accept\xE9 puis remis : l'appareil a pris {next}, l'a gard\xE9 une minute, et il est revenu \xE0 {first}.",wt_is_not_taken:"Non accept\xE9 : l'appareil est rest\xE9 \xE0 {first}.",wt_is_changed_again:"Accept\xE9, puis chang\xE9 de nouveau : l'appareil a pris {next}, puis il est revenu \xE0 {first} sans Home Assistant.",wt_is_refused:"Rien n'a \xE9t\xE9 \xE9crit.",wt_is_not_put_back:"Pas remis : l'appareil est encore \xE0 {next}. Remettez {first} vous-m\xEAme.",wt_is_other_value:"L'appareil est \xE0 {held} : ce n'est ni la premi\xE8re valeur, ni celle de l'essai. Quelqu'un l'a peut-\xEAtre r\xE9gl\xE9, donc Home Assistant n'a pas \xE9crit par-dessus.",wt_is_unread:"L'appareil ne peut plus \xEAtre lu. Il est peut-\xEAtre encore \xE0 {next} : remettez {first} vous-m\xEAme.",wt_is_interrupted:"L'essai a \xE9t\xE9 interrompu. L'appareil est peut-\xEAtre encore \xE0 {next}, et Home Assistant n'\xE9crit plus rien : remettez {first} vous-m\xEAme.",wt_by_owner:"La premi\xE8re valeur {first} a \xE9t\xE9 relue ensuite.",wt_kept:"Vous avez gard\xE9 la valeur {held}.",wt_replaced:"{held} venait d'\xEAtre r\xE9gl\xE9 : Home Assistant l'a remplac\xE9 par {first}.",wt_why:"Raison : {text}",wt_reason_value_changed:"la valeur a chang\xE9 apr\xE8s que vous l'avez vue",wt_reason_trial_unread:"l'appareil n'a pas r\xE9pondu \xE0 la derni\xE8re lecture avant l'\xE9criture",wt_reason_not_offered:"ce r\xE9glage ne peut plus \xEAtre \xE9crit ici",wt_reason_writes_disabled:"les \xE9critures sont ferm\xE9es",wt_reason_not_stored:"Home Assistant n'a pas pu enregistrer la premi\xE8re valeur (disque plein ?)",wt_read:"C'est remis : relire",wt_keep:"Garder {held}",wt_others_same:"Les {n} autres r\xE9glages compar\xE9s n'ont pas chang\xE9.",wt_others_changed:"D'autres r\xE9glages ont chang\xE9 pendant l'essai : regardez-les, et remettez-les vous-m\xEAme si ce n'est pas vous qui les avez chang\xE9s.",wt_others_none:"Les autres r\xE9glages n'ont pas \xE9t\xE9 compar\xE9s.",wt_display:"Pendant l'essai, l'\xE9cran montrait-il {next} ?",wt_display_none:"Je n'ai pas regard\xE9",wt_display_yes:"Oui",wt_display_no:"Non",wt_error_write_trial_open:"Un essai est encore ouvert : sa premi\xE8re valeur doit \xEAtre relue avant d'en commencer un autre.",wt_error_trial_open:"L'essai du dessus est encore ouvert : remettez d'abord sa premi\xE8re valeur.",wt_error_writes_off:"Les \xE9critures sont ferm\xE9es : rien n'a \xE9t\xE9 \xE9crit.",wt_error_not_offered:"Aucun essai n'est possible sur ce r\xE9glage.",wt_error_no_writes_left:"La limite d'\xE9critures par heure ne laisse pas la place pour l'\xE9criture et son retour. R\xE9essayez plus tard.",wt_error_expired:"Les valeurs ont \xE9t\xE9 lues il y a trop longtemps : rien n'a \xE9t\xE9 \xE9crit. Recommencez.",wt_error_no_trial:"L'essai n'est plus dans l'\xE9tat affich\xE9 : regardez de nouveau la page.",wt_error_no_room:"Pas d'essai : cette valeur est d\xE9j\xE0 au bout de sa plage.",wt_error_first_not_writable:"Pas d'essai : Home Assistant ne pourrait pas remettre la valeur actuelle, elle est hors de la plage ou entre deux pas.",wt_error_value_unread:"L'appareil n'a pas donn\xE9 de valeur stable pour ce r\xE9glage.",wt_error_bound_unread:"Pas d'essai : l'autre temp\xE9rature ambiante, qui limite celle-ci, n'a pas pu \xEAtre lue.",title:"Weishaupt",menu:"Menu",installation:"Installation",devices:"Appareils",more_actions:"Plus d'actions",nav_boilers:"Chaudi\xE8res",nav_circuits:"Circuits de chauffage",nav_installation:"Installation",nav_fault_one:"1 d\xE9faut",nav_faults:"{n} d\xE9fauts",definitions:"D\xE9finitions",programs:"Programmes hebdomadaires",loading:"Chargement\u2026",no_installation:"Aucune installation Weishaupt n'est charg\xE9e.",unavailable:"ebusd ne r\xE9pond pas : les valeurs affich\xE9es sont les derni\xE8res lues.",bridge_offline:"Le pont Weishaupt2MQTT est hors ligne : les valeurs affich\xE9es sont les derni\xE8res re\xE7ues.",broker_unavailable:"Home Assistant n'est pas connect\xE9 au broker MQTT : les valeurs affich\xE9es sont les derni\xE8res re\xE7ues.",value:"Valeur",name:"Nom",age:"Lu",range:"Plage",write:"\xC9criture",entity:"Entit\xE9",open:"Ouvrir",comfort:"confort",regulation:"r\xE9gulation",read_only:"lecture seule",not_loaded:"non disponible : voir D\xE9finitions",not_listened:"non lu",rows_unread:"{n} valeurs non lues",waiting:"en attente de la premi\xE8re lecture",not_available:"non disponible",seconds_ago:"il y a {n} s",minutes_ago:"il y a {n} min",hours_ago:"il y a {n} h",days_ago:"il y a {n} j",passive:"envoy\xE9 par l'appareil",experimental:"exp\xE9rimental : sens \xE0 v\xE9rifier",clock_offset:"Horloge ma\xEEtresse",clock_line:"{label} : {text}",clock_ahead:"{n} s d'avance",clock_behind:"{n} s de retard",clock_on_time:"\xE0 l'heure",software:"Logiciel",hardware:"Mat\xE9riel",address:"Adresse de bus",in_use:"Utilis\xE9es",source_bundled:"livr\xE9es avec l'int\xE9gration",source_file:"fichier \xE0 c\xF4t\xE9 de la configuration : {file}",refused:"Fichiers non utilis\xE9s",mismatches:"\xC9carts avec ebusd",named_from_metadata:"Entit\xE9s nomm\xE9es par les d\xE9finitions",not_named:"Entit\xE9s en attente d'un nom",messages:"Messages",usable:"{usable} sur {messages} charg\xE9s par ebusd comme d\xE9crits",writes:"\xC9critures",writes_off:"d\xE9sactiv\xE9es dans les options",switch_on:"interrupteur allum\xE9",switch_off:"interrupteur \xE9teint",capability:"checksum \xE0 l'ex\xE9cution : {value}",cap_present:"pr\xE9sent",cap_absent:"absent",cap_unknown:"inconnu",cap_not_checked:"non v\xE9rifi\xE9",mode_follow:"suit l'ebusd en marche ({n} connus)",mode_pinned:"fix\xE9 ({n} connus)",per_hour:"{n} sur {max} cette heure",ebusd:"ebusd",unknown_addresses:"Adresses qui r\xE9pondent sans d\xE9finition",none:"aucun",day_unread:"pas encore lu",day_none:"aucune plage",editable:"modifiable",not_editable:"lecture seule : \xE9criture non prouv\xE9e sur cet appareil",module_here:"Un module d'extension r\xE9pond \xE0 cette adresse, pas une commande \xE0 distance : rien n'est \xE9crit ici. Faites la modification sur le circuit de chauffage du module.",module_not_editable:"lecture seule : un module d'extension r\xE9pond ici",boiler_never_written:"non \xE9crit : r\xE9glage d'une chaudi\xE8re",boiler:"R\xE9glage de chaudi\xE8re",boiler_writes_disabled:"les \xE9critures vers les chaudi\xE8res sont d\xE9sactiv\xE9es dans le pont",boiler_writes_blocked:"le pont n'\xE9crit plus vers aucune chaudi\xE8re : voir Param\xE8tres \u2192 R\xE9parations",boiler_note:"R\xE9glage de la chaudi\xE8re, \xE9criture non essay\xE9e par ce projet sur une vraie chaudi\xE8re : le pont ne l'\xE9crit que si le br\xFBleur est \xE9teint (sinon refus), puis le contr\xF4le, environ trois minutes. Vous confirmez d'abord le changement.",boiler_note_tried:"R\xE9glage de la chaudi\xE8re, essay\xE9 sur une vraie chaudi\xE8re puis remis : le pont ne l'\xE9crit que si le br\xFBleur est \xE9teint (sinon refus), puis le contr\xF4le, environ trois minutes. Vous confirmez d'abord le changement.",boiler_note_family:"R\xE9glage de la chaudi\xE8re, jamais essay\xE9 sur une vraie chaudi\xE8re ; d'autres r\xE9glages du m\xEAme mod\xE8le l'ont \xE9t\xE9 puis remis : le pont ne l'\xE9crit que si le br\xFBleur est \xE9teint (sinon refus), puis le contr\xF4le, environ trois minutes. Vous confirmez d'abord le changement.",writing_boiler:"\xC9criture vers la chaudi\xE8re : environ trois minutes. Vous pouvez quitter cette page ; le journal donne le r\xE9sultat.",confirm_boiler:"\xC9crire dans la chaudi\xE8re",module_reason:"un module d'extension r\xE9pond \xE0 cette adresse, pas une commande \xE0 distance",not_read_program:"non disponible : voir D\xE9finitions",program_not_listened:"lu une seule fois : suivez-le pour le tenir \xE0 jour",write_hint:"Modifier \xE9crit une nouvelle valeur, si l'interrupteur d'\xE9criture est allum\xE9. Confort : \xE9crit aussit\xF4t ; r\xE9gulation : apr\xE8s une confirmation.",description:"Description",no_sensor:"pas de sonde",setting_off:"arr\xEAt",kept:"conserv\xE9e d'avant le rechargement, relue bient\xF4t",through:"par {circuit}",read_now:"Lire maintenant",read_program:"Lire ({s} s)",read_cost:"environ {s} s, lu une seule fois",read_queued:"{n} requ\xEAtes en file ; la grille se remplit au fil des r\xE9ponses",readable:"{usable} sur {readable} messages lisibles charg\xE9s par ebusd comme d\xE9crits",not_usable:"Messages non lus",reason_write_only:"\xE9criture seule",reason_device_absent:"appareil absent du bus",absent_circuit:"{circuit} : {n} messages, appareil absent du bus",reason_mismatch:"non charg\xE9 comme d\xE9crit",reason_superseded:"d\xE9cod\xE9 par le message propre \xE0 l'appareil",reason_not_established:"manager et chaudi\xE8re sur un bus : non \xE9tabli",reason_experimental:"lecture exp\xE9rimentale : seulement avec les lectures exp\xE9rimentales du pont",reason_other:"non lu",disabled:"d\xE9sactiv\xE9e",reloading:"L'int\xE9gration a \xE9t\xE9 recharg\xE9e : nouveau chargement\u2026",read_only_settings:"R\xE9glages laiss\xE9s en lecture seule",edit:"Modifier",write_now:"\xC9crire",cancel:"Annuler",confirm:"\xC9crire dans le r\xE9gulateur",confirm_clock:"Envoyer l'heure",confirm_title:"Confirmer : {setting} \u2014 {device}",current:"Valeur actuelle",new_value:"Nouvelle valeur",allowed:"Valeurs autoris\xE9es",path:"\xC9crit \xE0 l'adresse de bus {address}, registre {register}, depuis l'adresse source {source} ({source_text}). Relu juste apr\xE8s.",path_short:"adresse de bus {address}, registre {register}, depuis {source}",technical:"D\xE9tails techniques",regulation_note:"Ce r\xE9glage modifie la r\xE9gulation du chauffage : il est \xE9crit apr\xE8s votre confirmation.",comfort_note:"R\xE9glage de confort : \xE9crit aussit\xF4t et relu.",writing:"\xC9criture\u2026",written_line:"{before} \u2192 {after}{frame} : {result}",not_written:"Non \xE9crit : {message}",not_offered_writes_disabled:"l'\xE9criture n'est pas activ\xE9e dans les options",not_offered:"non propos\xE9 sur cette installation : {reason}",not_offered_here:"non propos\xE9 sur cette installation",switch_off_hint:"L'interrupteur d'\xE9criture est \xE9teint : allumez-le pour \xE9crire.",edit_days:"Modifier",write_days:"\xC9crire les jours modifi\xE9s",discard:"Abandonner les modifications",leave_unwritten:"Des modifications non \xE9crites seront perdues : {programs}. Quitter quand m\xEAme ?",copy_to:"Copier vers",copy:"Copier",cost:"{days} jours modifi\xE9s : jusqu'\xE0 {writes} \xE9critures (seuls les cr\xE9neaux chang\xE9s sont \xE9crits) ; {used} sur {max} cette heure",cost_one:"1 jour modifi\xE9 : jusqu'\xE0 {writes} \xE9critures (seuls les cr\xE9neaux chang\xE9s sont \xE9crits) ; {used} sur {max} cette heure",interrupted:"pas de r\xE9ponse de Home Assistant (connexion interrompue) : l'\xE9criture a pu partir ou non ; v\xE9rifiez la valeur relue",drag_hint:"Saisissez les plages, ou glissez sur la barre pour en ajouter une au quart d'heure ; un clic sur une plage la retire.",day_format:"\xE9crivez HH:MM-HH:MM, trois plages au plus, ou -",day_quarter:"les heures doivent \xEAtre des quarts d'heure, de 00:00 \xE0 24:00",day_order:"une plage doit finir apr\xE8s son d\xE9but",day_too_many:"trois plages au plus",day_overlap:"les plages ne doivent pas se chevaucher",set_clock:"Mettre \xE0 l'heure",options:"Options",clock_confirm:"Enverra l'heure de Home Assistant \xE0 la seconde 00 de la minute ({send_at}), \xE0 l'adresse de bus fe depuis l'adresse source 31. S'il reste moins de {lead} s environ quand vous confirmez, c'est la minute suivante qui est utilis\xE9e. Si le bus n'est pas libre dans les {late} s apr\xE8s la seconde 00, rien n'est envoy\xE9.",clock_sent:"Envoy\xE9 {requested} ({frame}) : {result}",clock_current:"Horloge ma\xEEtresse maintenant : {current}",col_device:"Appareil",col_menu:"Menu",col_label:"R\xE9glage",col_value:"Valeur",col_unit:"Unit\xE9",col_range:"Plage (pas) ou choix",col_writable:"Inscriptible",col_code:"Code constructeur",col_scheme:"Num\xE9rotation du code",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Trier par code constructeur",report_codes:"Codes constructeur : {schemes}.",report:"Rapport imprimable",export_csv:"Exporter en CSV",report_title:"R\xE9glages de l'installation",report_subtitle:"{date} \xB7 d\xE9finitions {version} \xB7 lus par l'int\xE9gration Weishaupt de Home Assistant",report_no_factory:"Valeurs d'usine : les d\xE9finitions ne les donnent pas encore. Une valeur vide n'\xE9tait pas lue au moment du rapport.",report_blocked:"Le navigateur a bloqu\xE9 la fen\xEAtre du rapport : autorisez les fen\xEAtres pour Home Assistant et r\xE9essayez.",faults:"D\xE9fauts",fault_history:"M\xE9moire de d\xE9fauts",fault_counters:"Compteurs de d\xE9fauts",fault_log:"Journal de d\xE9fauts du manager de cascade (entr\xE9e s\xE9lectionn\xE9e)",fault_code:"Code",fault_text:"Texte",fault_slot:"Emplacement",fault_values:"Valeurs enregistr\xE9es avec lui",fault_number:"D\xE9faut",fault_count:"Nombre",fault_none:"aucun d\xE9faut enregistr\xE9",fault_unordered:"Ordre inconnu : le pointeur de la derni\xE8re entr\xE9e n'est pas lu.",fault_no_time:"La chaudi\xE8re n'enregistre pas d'heure avec une entr\xE9e.",fault_log_fields:"Entr\xE9e {id} : code {code}, type {type}, origine {device}, {time}",fault_log_hint:"Le tableau de commande du manager de cascade choisit l'entr\xE9e affich\xE9e ; en choisir une autre est une \xE9criture, que le panneau ne fait pas.",faults_unread:"{n} de ces valeurs ne sont pas encore lues.",faults_read_once:"Lues une seule fois : pas tenues \xE0 jour.",read_nothing:"Rien \xE0 lire : ces valeurs sont d\xE9j\xE0 suivies ou en attente.",card_name:"Programme hebdomadaire Weishaupt",card_description:"La grille de la semaine d'un programme hebdomadaire d'un r\xE9gulateur Weishaupt.",card_no_entity:"Choisissez un capteur de programme de l'int\xE9gration Weishaupt dans les r\xE9glages de la carte.",card_missing:"{entity} n'existe pas ou est d\xE9sactiv\xE9 : activez-le dans Param\xE8tres \u2192 Entit\xE9s (les capteurs de programme sont cr\xE9\xE9s d\xE9sactiv\xE9s).",card_unavailable:"{entity} est indisponible : ebusd ou le r\xE9gulateur ne r\xE9pond pas.",card_unread:"pas encore lu",card_editor_entity:"Capteur de programme",card_editor_title:"Titre (facultatif)",card_editor_today:"Marquer aujourd'hui",card_editor_hint:"Les capteurs de programme sont cr\xE9\xE9s d\xE9sactiv\xE9s : un programme absent de la liste s'active dans Param\xE8tres \u2192 Entit\xE9s.",card_edit:"Modifier",card_edited_on:"Lu dans la m\xE9moire de {device} : modifiez ce programme l\xE0-bas.",edited_on_program:"Lu dans la m\xE9moire de {device} : modifiez {program} de {device} ; une modification envoy\xE9e ici serait acquitt\xE9e puis perdue.",edited_on_setting:"tenu par {device} : \xE0 modifier l\xE0-bas",shared_setting:"partag\xE9 avec {device}",shared_setting_note:"Ce r\xE9glage est celui de {device} : il est \xE9crit l\xE0-bas, et les deux circuits changent.",stored_only_badge:"m\xE9moris\xE9 uniquement",stored_only_note:"M\xE9moris\xE9 dans cet appareil uniquement : non suivi par l'installation (l'ECS suit le manager de cascade).",card_type_hint:"Saisissez jusqu'\xE0 trois plages par jour, HH:MM-HH:MM, ou - pour aucune ; seuls les jours modifi\xE9s sont \xE9crits.",card_edit_admin:"Les jours sont modifi\xE9s par les administrateurs, ici ou dans le panneau Weishaupt.",card_not_writable:"Ce programme n'est pas prouv\xE9 inscriptible sur son appareil : lecture seule.",card_writing_day:"{day} : \xE9criture\u2026",card_written_day:"{day} : \xE9crit et relu",card_failed_day:"{day} : non \xE9crit : {message}",card_no_switch:"L'\xE9criture n'est pas activ\xE9e dans les options de l'int\xE9gration.",read_queued_one:"1 lecture demand\xE9e (environ {s} s).",read_queued_n:"{n} lectures demand\xE9es (environ {s} s).",read_after_first_pass:"Elles passent apr\xE8s la premi\xE8re lecture qui suit un d\xE9marrage : {n} lectures encore dues, {wait}.",read_after_queue:"Elles passent apr\xE8s {n} lectures d\xE9j\xE0 dues, {wait}.",about_s:"environ {n} s",about_min:"environ {n} min",read_scope_menu:"Lire ce menu une fois",read_scope_device:"Lire cet appareil une fois",read_scope_all:"Tout lire une fois",read_scope_hint:"Lit une seule fois les valeurs qui ne sont pas suivies, apr\xE8s celles lues r\xE9guli\xE8rement.",read_price_one:"1 lecture, {time}.",read_price_n:"{n} lectures, {time}.",read_start:"D\xE9marrer",read_stop:"Arr\xEAter",dismiss:"Fermer",job_running:"Lecture : {done} sur {total} demand\xE9es, {read} avec une valeur.",job_done:"Lu une fois : {read} sur {total} avec une valeur. Pas tenu \xE0 jour : suivez une ligne pour la garder \xE0 jour.",job_stopped:"Arr\xEAt\xE9 : {done} sur {total} demand\xE9es, {stopped} retir\xE9es.",job_reload:"L'int\xE9gration a \xE9t\xE9 recharg\xE9e : les lectures pas encore demand\xE9es ont \xE9t\xE9 abandonn\xE9es.",bridge_scope_hint:"Lit maintenant toutes ces valeurs, suivies ou non, l'une apr\xE8s l'autre.",bridge_job_done:"Lu maintenant par le pont : {read} sur {total} avec une valeur.",bridge_no_answer:"Le pont n'a pas r\xE9pondu \xE0 temps pour {n} d'entre eux.",bridge_not_read:"Non lus par le pont :",bridge_unexplained:"{n} non lus : ce pont ne dit pas pourquoi (weishaupt2mqtt avant 0.2.0).",bridge_reason_read_failed:"aucune valeur valide de l'appareil",bridge_reason_unknown_message:"pas un message des d\xE9finitions du pont",bridge_reason_invalid_payload:"pas un nom de message que le pont accepte",read_once:"lu une fois",follow:"Suivre",follow_all:"Tout suivre",follow_none:"Ne rien suivre",follow_blocked:"d\xE9sactiv\xE9e par son appareil",follow_pending:"{n} changements \xE0 appliquer : {enable} \xE0 suivre, {disable} \xE0 ne plus suivre.",follow_reload:"Home Assistant recharge l'int\xE9gration environ {s} s apr\xE8s : le panneau se recharge aussi, et les lectures en cours s'arr\xEAtent.",follow_defaults_off:"{n} d'entre elles sont suivies par d\xE9faut (valeurs instantan\xE9es, \xE9tats, compteurs) : d\xE9sactiv\xE9es, elles ne sont plus lues, leur historique s'arr\xEAte, et les tableaux de bord ou automatisations qui les utilisent ne les trouvent plus.",follow_apply:"Appliquer",follow_discard:"Annuler",follow_done:"{enabled} activ\xE9es, {disabled} d\xE9sactiv\xE9es.",follow_reload_soon:"Home Assistant recharge l'int\xE9gration dans environ {s} s.",follow_refused:"{n} non modifi\xE9es : d\xE9sactiv\xE9es par leur appareil ou leur entr\xE9e, ou pas de cette int\xE9gration.",writes_pill_on:"\xC9critures : actives ({n}/{max})",writes_pill_off:"\xC9critures : verrouill\xE9es",open_switch:"Ouvrir l'interrupteur",items_count:"{n} \xE9l\xE9ments",items_count_one:"1 \xE9l\xE9ment",fault_hide_zero:"Masquer les compteurs \xE0 0 ({n})",fault_all_zero:"Tous les compteurs lus sont \xE0 0.",copy_all:"tous les jours",copy_weekdays:"lundi \u2013 vendredi",copy_weekend:"samedi, dimanche",search_placeholder:"Rechercher r\xE9glage, sonde, code, cl\xE9\u2026",search:"Rechercher",search_clear:"Effacer",filter_all:"Tout",filter_writable:"Modifiables",filter_followed:"Suivis",filter_unread:"Non lus",search_results:"{n} lignes correspondantes",search_results_one:"1 ligne correspondante",search_empty:"Aucune ligne ne correspond \xE0 cette recherche.",bar_remove_hint:"{range} \u2014 cliquer pour retirer",clear_day:"Vider",follow_details:"Voir le d\xE9tail ({n})",overview:"Vue d'ensemble",ov_title:"Vue d'ensemble de l'installation",ov_boiler:"Chaudi\xE8re {n}",ov_oil_boiler:"Chaudi\xE8re fioul",ov_system:"Syst\xE8me",ov_running:"en marche",ov_stopped:"\xE0 l'arr\xEAt",ov_running_of:"{n} sur {total} en marche",ov_silent:"({n} sans valeur)",ov_outside:"Ext\xE9rieur",ov_flow:"D\xE9part",ov_set:"consigne {value}",ov_state:"\xC9tat",ov_output:"Puissance",ov_room_temp:"Ambiance",ov_flow_set:"Consigne de d\xE9part",ov_pump:"Pompe",ov_hot_water:"Eau chaude sanitaire",ov_circuit:"Circuit de chauffage",ov_room:"Commande \xE0 distance",ov_empty:"Rien \xE0 afficher pour l'instant : ouvrez un appareil et cochez Suivre sur les valeurs \xE0 voir ici.",ov_faults:"D\xE9fauts en cours",ov_fault_unknown:"Inconnu : aucune valeur signalant un d\xE9faut n'est lue en ce moment.",ov_fault_bit:"d\xE9faut signal\xE9",ov_fault_code:"d\xE9faut {code}",ov_faults_last:"(derniers connus : {n})",ov_last_faults:"Derniers d\xE9fauts connus",ov_last_faults_note:"Pas forc\xE9ment actuels : re\xE7us avant la perte de la liaison.",fault_banner:"D\xE9faut sur {device} : {fault}",fault_banner_more:"et {n} de plus",fault_banner_open:"Tables de d\xE9fauts",fault_banner_value:"Voir la valeur",inst_card_name:"Installation Weishaupt",inst_card_description:"Les chaudi\xE8res, le syst\xE8me, l'eau chaude, les circuits et les d\xE9fauts en cours d'un coup d'\u0153il, en lecture seule.",inst_card_empty:"Aucune valeur de l'int\xE9gration Weishaupt n'est affich\xE9e : ses entit\xE9s sont d\xE9sactiv\xE9es ou pas charg\xE9es.",inst_card_gone:"L'installation choisie pour cette carte n'existe plus : choisissez-en une autre dans l'\xE9diteur de la carte.",inst_card_unavailable:"L'installation ne r\xE9pond pas pour le moment : ses valeurs reviendront d'elles-m\xEAmes.",inst_card_sections:"Cadres affich\xE9s",inst_card_every:"Toutes les installations",inst_card_faults:"D\xE9fauts en cours",flow_card_name:"Synoptique Weishaupt",flow_card_description:"L'installation en sch\xE9ma hydraulique avec ses valeurs en direct : chaudi\xE8res, s\xE9paration, circuits, eau chaude. Lecture seule.",flow_card_editor_note:"Le dessin est d\xE9duit des appareils et des sondes de l'installation. Ce que le bus ne dit pas se pr\xE9cise ci-dessous ; seul le dessin change, rien n'est envoy\xE9 \xE0 l'installation.",flow_boilers:"Chaudi\xE8res :",flow_supply:"d\xE9part",flow_return:"retour",flow_primary:"primaire",flow_secondary:"secondaire",flow_plate_exchanger:"\xC9changeur \xE0 plaques",flow_low_loss_header:"Bouteille de d\xE9couplage",flow_circuit:"Circuit {n}",flow_direct:"direct",flow_mixed:"vanne m\xE9langeuse",flow_valve_opening:"vanne : ouvre",flow_valve_closing:"vanne : ferme",flow_valve_idle:"vanne : repos",flow_legend_idle:"\xE0 l'arr\xEAt : estomp\xE9",flow_circulation:"Bouclage",flow_none:"Aucune",flow_ed_corrected:"r\xE9gl\xE9 \xE0 la main",flow_ed_separation:"S\xE9paration hydraulique",flow_ed_detected:"D\xE9tect\xE9 : {value}",flow_ed_circuits:"Circuits et eau chaude",flow_ed_name:"Nom",flow_ed_emitter:"Chauffe",flow_emitter_unknown:"Non pr\xE9cis\xE9",flow_emitter_radiator:"Radiateurs",flow_emitter_floor:"Plancher chauffant",flow_ed_hidden:"Ne pas dessiner (non raccord\xE9)",flow_ed_outputs:"Autres sorties du gestionnaire",flow_ed_outputs_note:"Le bus dit \xE0 quoi une sortie est r\xE9gl\xE9e, pas ce qui y est raccord\xE9 : une sortie est dessin\xE9e une fois sa place indiqu\xE9e.",flow_ed_set_to:"R\xE9gl\xE9e sur : {value}",flow_ed_place:"Place",flow_place_none:"Non dessin\xE9e",flow_place_boilers_flow:"C\xF4t\xE9 chaudi\xE8res, d\xE9part",flow_place_boilers_return:"C\xF4t\xE9 chaudi\xE8res, retour",flow_place_circuits_flow:"C\xF4t\xE9 circuits, d\xE9part",flow_place_circuits_return:"C\xF4t\xE9 circuits, retour",flow_place_hot_water:"Bouclage d'eau chaude",journal:"Journal des \xE9critures",journal_hint:"Chaque changement demand\xE9 depuis Home Assistant, conserv\xE9 apr\xE8s un red\xE9marrage (les {n} plus r\xE9cents).",journal_empty:"Aucun changement \xE9crit pour l'instant.",journal_time:"Heure",journal_user:"Utilisateur",journal_what:"R\xE9glage",journal_change:"Avant \u2192 apr\xE8s",journal_read_back:"Relu",journal_result:"R\xE9sultat",journal_frames:"Trames",journal_refresh:"Actualiser",copy_program:"Copier vers un autre programme",copy_program_to:"Copier cette semaine vers",copy_before:"Actuellement",copy_after:"Apr\xE8s la copie",copy_same:"inchang\xE9",copy_nothing:"Les deux programmes sont d\xE9j\xE0 identiques : rien \xE0 \xE9crire.",copy_over_limit:"Cette copie peut demander {writes} \xE9critures et il en reste {left} sur {max} cette heure : rien n'est \xE9crit. R\xE9essayez plus tard, ou copiez moins de jours en modifiant le programme.",copy_write:"\xC9crire {n} jours",copy_write_one:"\xC9crire 1 jour",snapshots:"Instantan\xE9s des r\xE9glages",logger:"Enregistreur",logger_intro:"Les valeurs d'un appareil dans le temps, tir\xE9es de l'historique de Home Assistant. Elles sont lues toutes les 5 minutes par d\xE9faut : on y voit des tendances, pas une s\xE9quence d'allumage.",logger_device:"Appareil",logger_presets:"Pr\xE9r\xE9glages",preset_gas_boiler:"Chaudi\xE8re gaz",preset_oil_boiler:"Chaudi\xE8re fioul WTC-OB",preset_heating_circuit:"Circuit de chauffage",logger_series:"Valeurs",logger_onoff:"Marche / arr\xEAt",logger_clear:"Aucune",logger_period:"P\xE9riode",logger_1h:"1 h",logger_6h:"6 h",logger_24h:"24 h",logger_7d:"7 jours",logger_custom:"Personnalis\xE9e",logger_from:"Du",logger_to:"Au",logger_custom_invalid:"Choisissez un d\xE9but et une fin post\xE9rieure.",logger_refresh:"Actualiser",logger_csv:"Exporter en CSV",logger_choose:"Choisissez un pr\xE9r\xE9glage ou des valeurs \xE0 tracer.",logger_no_channels:"Aucun appareil n'a encore de capteur suivi avec un historique : suivez-en dans les tableaux des appareils.",logger_no_recorder:"L'historique de Home Assistant ne r\xE9pond pas (pas d'enregistreur ?) : rien \xE0 tracer.",logger_no_data:"Pas d'historique sur cette p\xE9riode pour : {names}.",logger_gap:"pas de donn\xE9es",logger_hourly:"Au-del\xE0 de deux jours, les nombres sont les moyennes horaires des statistiques long terme de Home Assistant, quand il en garde ; les \xE9tats marche / arr\xEAt et les capteurs sans statistiques viennent de l'historique.",logger_hide_hint:"Cliquez une valeur de la l\xE9gende pour la masquer ou l'afficher.",logger_time:"Heure",logger_onoff_unit:"marche = 1",logger_hourly_mean:"moyenne horaire",logger_on:"marche",logger_off:"arr\xEAt",snapshots_hint:"Un instantan\xE9 garde les r\xE9glages tels qu'ils sont lus maintenant ({read} sur {total} lus), pour les comparer plus tard avec l'installation ou un autre instantan\xE9. Un r\xE9glage non lu n'y figure pas : lisez d'abord les appareils une fois pour un instantan\xE9 complet.",snapshot_name:"Nom",snapshot_take:"Prendre un instantan\xE9 de {n} r\xE9glages",snapshots_empty:"Aucun instantan\xE9 pour l'instant.",snapshot_count:"R\xE9glages",snapshot_actions:"Actions",snapshot_compare:"Comparer",snapshot_delete:"Supprimer",snapshot_delete_confirm:"Supprimer d\xE9finitivement",snapshot_comparing:"{name} compar\xE9 \xE0",snapshot_with:"Compar\xE9 \xE0",snapshot_now:"maintenant",snapshot_now_column:"Maintenant",snapshot_now_hint:"Maintenant : les valeurs lues par le panneau, telles que ses tableaux les montrent.",snapshot_differences:"{n} r\xE9glages diff\xE8rent.",snapshot_differences_one:"1 r\xE9glage diff\xE8re.",snapshot_same:"Aucun r\xE9glage ne diff\xE8re parmi ceux lus des deux c\xF4t\xE9s.",snapshot_absent:"absent",snapshot_too_many:"{max} instantan\xE9s sont gard\xE9s : supprimez-en un avant d'en prendre un autre.",snapshot_not_found:"Cet instantan\xE9 n'existe plus : il a \xE9t\xE9 supprim\xE9 entre-temps.",spark_title:"Derni\xE8res 24 heures : de {min} \xE0 {max}. Ouvrir l'historique.",curve_status_proposed:"propos\xE9e",curve_status_accepted:"accept\xE9e",curve_slope_chart:"La pente {slope} est hors des pentes \xE9tablies sur le bus (de {low} \xE0 {high}) : cette courbe repose sur le diagramme du fabricant.",curve_slope_beyond_chart:"La pente {slope} est hors des pentes \xE9tablies sur le bus (de {low} \xE0 {high}) et hors de celles que trace le diagramme du fabricant (de {chartLow} \xE0 {chartHigh}) : seule la plage de temp\xE9ratures ext\xE9rieures lue sur le bus est trac\xE9e, avec la formule prolong\xE9e (pointill\xE9s).",curve_preview_of:"Aper\xE7u : {name}",curve_title:"Courbe de chauffe",curve_intro:"Consigne de temp\xE9rature d\xE9part selon la temp\xE9rature ext\xE9rieure m\xE9lang\xE9e, d'apr\xE8s la formule que donnent les d\xE9finitions ({status}). La formule est empirique : comparez-la avec ce que publie la commande \xE0 distance.",curve_established:"\xE9tablie par des lectures du bus",curve_chart_only:"d'apr\xE8s le seul diagramme du fabricant",curve_now:"Maintenant",curve_point:"Maintenant : {outside} \xE0 l'ext\xE9rieur, la commande \xE0 distance publie {published}.",curve_gap:"La formule donne {computed} \xE0 la consigne d'ambiance en vigueur ({room}), soit {difference} K d'\xE9cart avec ce que publie la commande \xE0 distance.",curve_agrees:"La formule donne {computed} : \xE0 0,5 K pr\xE8s de ce que publie la commande \xE0 distance.",curve_missing:"Pas encore lu : {inputs}.",curve_none:"Aucune partie de cette courbe n'est couverte par les plages de la formule (pente {slope}) : rien n'est trac\xE9.",curve_preview_line:"Aper\xE7u, rien n'est \xE9crit : \xE0 {outside} \xE0 l'ext\xE9rieur la formule donne {before} maintenant et {after} avec cette valeur.",curve_preview_drawn:"L'aper\xE7u est trac\xE9 dans la courbe de chauffe ci-dessus.",curve_step:"Au passage de la pente 10, le diagramme du fabricant montre un saut d'environ 7 K ; que la commande \xE0 distance le fasse n'est pas \xE9tabli.",curve_not_clamped:"Non limit\xE9e \xE0 la temp\xE9rature d\xE9part minimale (pointill\xE9s) : la commande \xE0 distance publie des consignes en dessous.",curve_assumed:"suppos\xE9e : la formule prolong\xE9e, ni lue sur le bus ni dans le diagramme du fabricant",curve_unestablished_area:"hachur\xE9 : non \xE9tabli (voir plus bas)",curve_ne_title:"Ce que la formule n'\xE9tablit pas ({n})",curve_ne_x_beyond_established:"Les temp\xE9ratures ext\xE9rieures au-del\xE0 de celles lues sur le bus : les parties en tirets suivent le diagramme du fabricant, lu \xE0 environ \xB11 K.",curve_ne_slope_scaling:"Les pentes autres que {low} \xE0 {high} : la fa\xE7on dont la courbe varie avec la pente repose sur le diagramme du fabricant ; une telle courbe n'est donc jamais trac\xE9e en trait plein.",curve_ne_jump_slope_9_5_to_10:"Le saut d'environ 7 K entre les pentes 9,5 et 10 figure dans le diagramme du fabricant, mais aucun circuit n'a \xE9t\xE9 lu sous 10 : pour une pente jusqu'\xE0 10, la courbe peut se trouver n'importe o\xF9 dans la bande hachur\xE9e.",curve_ne_circuit_type:"Les types de circuit autres que radiateur 60 et radiateur 70 (plancher, convecteur, universel) n'ont pas \xE9t\xE9 vus.",curve_ne_changeover:"La commutation \xE9t\xE9/hiver n'a jamais \xE9t\xE9 atteinte : si et comment la commande \xE0 distance cesse de chauffer au-dessus (hachur\xE9, c\xF4t\xE9 chaud) n'est pas connu.",curve_ne_flow_max:"Si la consigne publi\xE9e est limit\xE9e \xE0 la temp\xE9rature d\xE9part maximale (hachur\xE9 au-dessus) : les consignes vues sont rest\xE9es en dessous.",curve_ne_room_influence:"L'effet de l'influence d'ambiance : elle \xE9tait d\xE9sactiv\xE9e sur toutes les commandes \xE0 distance lues.",curve_ne_module_and_manager_curves:"Les courbes propres des modules d'extension et du manager de cascade : avec une commande \xE0 distance, ils suivent sa consigne.",curve_ne_mixing_ratio:"Comment les temp\xE9ratures ext\xE9rieures actuelle et moyenn\xE9e sont combin\xE9es en temp\xE9rature ext\xE9rieure m\xE9lang\xE9e, selon le type de b\xE2timent."},de:{checks:"Pr\xFCfungen",checks_hint:"Vergleichen Sie einen Wert mit der Anzeige Ihrer Heizung. Geben Sie zuerst ein, was die Anzeige zeigt: der gelesene Wert erscheint danach. An der Heizung wird nichts ge\xE4ndert.",check_device:"Ger\xE4t",check_value:"Wert",check_choose:"Ausw\xE4hlen\u2026",check_open:"Zu best\xE4tigen",check_known:"Bereits belegt",check_installer:"Auch Werte der Fachmann-Men\xFCs",check_display:"Was zeigt die Anzeige?",check_read:"Lesen und vergleichen",check_reading:"Wird gelesen, bis zu einer Minute\u2026",check_not_shown_button:"Ich finde ihn nicht",check_results:"Ergebnisse",check_pair:"Anzeige: {typed}. Gelesen: {read}.",check_is_same:"Gleicher Wert",check_is_different:"Unterschiedlich",check_is_moved:"Der Wert hat sich beim Lesen ge\xE4ndert: bitte wiederholen",check_is_not_comparable:"Von Hand zu vergleichen",check_by_hand:"Die Anzeige und der gelesene Wert verwenden nicht dieselben W\xF6rter oder Zahlen: die Seite kann nicht entscheiden. Der Text enth\xE4lt beides.",check_is_no_answer:"Das Ger\xE4t hat nicht geantwortet",check_is_not_shown:"Nicht auf der Anzeige gefunden",check_weak_zero:"Eine Null beweist wenig: pr\xFCfen Sie erneut, wenn der Wert nicht mehr null ist.",check_weak_no_value:"Das Ger\xE4t hat hier keinen Wert: das beweist wenig.",check_weak_one_state:"Nur ein Zustand gesehen: pr\xFCfen Sie erneut, wenn er sich ge\xE4ndert hat.",check_remove:"Entfernen",check_send_hint:"Es wurde nichts gesendet. Um dem Projekt zu helfen, \xF6ffnen Sie das Issue auf GitHub, lesen Sie es durch und senden Sie es selbst ab, oder kopieren Sie den Text in eine bereits offene Diskussion.",check_issue:"Issue auf GitHub \xF6ffnen",check_copy:"Text kopieren",check_copied:"Kopiert",check_copy_failed:"Kopieren ist hier nicht m\xF6glich: kopieren Sie den unten markierten Text.",check_text:"Der Text",check_no_experimental:"Die noch zu best\xE4tigenden Werte ben\xF6tigen die experimentellen Lesungen des Add-ons Weishaupt2MQTT (Option experimental_reads). Ohne sie k\xF6nnen die belegten Werte verglichen werden.",check_bridge_too_old:"Aktualisieren Sie das Add-on Weishaupt2MQTT: diese Version kann f\xFCr die Pr\xFCfungen nicht lesen.",check_busy:"Ein anderer Lese- oder Schreibvorgang l\xE4uft: versuchen Sie es in einigen Minuten erneut.",check_not_readable:"Dieser Wert kann hier nicht auf Anfrage gelesen werden.",check_no_answer:"Keine Antwort: es wurde nichts verglichen. Versuchen Sie es erneut.",check_questions:"Fragen zu Ihren Ger\xE4ten",check_question_of:"Frage {n} von {m}",check_several:"Lassen Sie leer, was Sie nicht finden.",check_later:"Sp\xE4ter",check_again:"Sie haben diese Frage schon beantwortet, mit einem Wert, der wenig beweist oder nicht verglichen werden konnte. Hat er sich ge\xE4ndert?",check_pause:"Danke, das gen\xFCgt f\xFCr einen Besuch. Verbleibende Fragen, wenn Sie weitermachen m\xF6chten: {n}.",check_more:"Weiter",check_none_now:"Im Moment keine weitere Frage. Verschobene Fragen und solche, deren Antwort wenig beweist, kommen beim n\xE4chsten Besuch wieder.",check_none_left:"Keine Frage mehr zu Ihren Ger\xE4ten. Danke!",check_other:"Selbst einen anderen Wert w\xE4hlen",check_earlier:"Antworten fr\xFCherer Besuche ({n})",check_ask_again:"Erneut fragen",check_not_kept:"Die Antwort konnte nicht gespeichert werden: die Frage kommt wieder. Ihr Ergebnis steht unten.",check_divided:"Die Anzeige zeigt diesen Wert geteilt durch {n}, ohne Nachkommastellen.",check_stepped:"Dieser Wert wird in Schritten von {n} gelesen: die Anzeige kann etwas h\xF6her sein.",ba_title:"Finden, wo eine Einstellung gespeichert ist",ba_hint:"Sie \xE4ndern eine Einstellung am Ger\xE4t selbst, die Seite zeigt, welche Werte sich ge\xE4ndert haben, dann stellen Sie sie zur\xFCck. Home Assistant schreibt nichts.",ba_limits:"Nur Fernbedienstationen und Heizungsmodule, keine Einstellung eines Kessels. Ein Wert, den die Definitionen nicht lesen, kann nicht gefunden werden. Wochenprogramme und Uhr bleiben au\xDFen vor.",ba_duration:"{count} Werte zu lesen: etwa {n} min vor der \xC4nderung, ebenso lange danach, am Ende weniger.",ba_what:"Was m\xF6chten Sie \xE4ndern?",ba_first:"Zur\xFCckzustellender Wert: {first}",ba_first_value:"Jetzt angezeigter Wert",ba_next_value:"Wert, den Sie einstellen",ba_effect:"Ist es eine dieser Einstellungen?",ba_effect_none:"Nein, eine andere",ba_effect_operating_mode:"Die Betriebsart",ba_effect_circuit_type:"Der Typ des Heizkreises",ba_told_operating_mode:"Standby und zur\xFCck l\xF6scht die beiden Jahre des Urlaubszeitraums. Notieren Sie den Zeitraum vorher oder w\xE4hlen Sie eine andere Betriebsart als Standby.",ba_told_circuit_type:"Hier nicht m\xF6glich: Eine \xC4nderung des Typs setzt die Heizkennlinie zur\xFCck und kann die maximale Vorlauftemperatur \xE4ndern.",ba_start:"Vor der \xC4nderung lesen",ba_wait_before:"\xC4ndern Sie noch nichts.",ba_wait_after:"Lassen Sie den ge\xE4nderten Wert vorerst stehen.",ba_wait_back:"Lassen Sie den zur\xFCckgestellten Wert stehen.",ba_progress:"Lesen: {done} von {total} Werten, insgesamt etwa {n} min.",ba_close:"Sie k\xF6nnen diese Seite schlie\xDFen: Das Lesen l\xE4uft weiter.",ba_stop:"Abbrechen",ba_again:"Neu beginnen",ba_change:"\xC4ndern Sie jetzt den Wert am Ger\xE4t, von {first} auf {next}. Kommen Sie dann hierher zur\xFCck.",ba_changed:"Ge\xE4ndert: lesen",ba_give_up:"Aufgeben: die Anzeige zeigt {first}",ba_put_back:"Stellen Sie jetzt am Ger\xE4t {first} wieder ein und starten Sie dann die letzte Lesung.",ba_not_back:"Die letzte Lesung zeigt noch Werte, die von den ersten abweichen, siehe oben. Sehen Sie am Ger\xE4t nach und stellen Sie sie zur\xFCck.",ba_is_back:"Zur\xFCckgestellt: lesen (etwa {n} min)",ba_confirm:"Die Anzeige zeigt wieder {first}: beenden",ba_reread:"{next} ist noch eingestellt: erneut lesen",ba_is_candidate:"Ge\xE4ndert und zur\xFCckgekehrt: Kandidaten",ba_is_unread:"Mit Ihrer \xC4nderung ge\xE4ndert",ba_is_moved:"Ge\xE4ndert und nicht zur\xFCckgekehrt",ba_is_later:"Erst beim Zur\xFCckstellen ge\xE4ndert",ba_is_own:"\xC4ndern sich von selbst ({n})",ba_candidates:"Ein Kandidat hat sich gleichzeitig mit Ihrer Einstellung ge\xE4ndert. Das beweist noch nicht, dass er es ist.",ba_nothing:"Nichts hat sich ge\xE4ndert: Kein hier gelesener Wert h\xE4ngt an dieser Einstellung.",ba_silent:"{n} Werte blieben ohne Antwort und werden nicht verglichen.",ba_done:"Fertig: Die letzte Lesung zeigt die ge\xE4nderte Einstellung wieder auf ihrem ersten Wert.",ba_done_by_hand:"Fertig: Sie haben best\xE4tigt, dass die Anzeige wieder {first} zeigt.",ba_forget:"L\xF6schen und neu beginnen",ba_error_interrupted:"Die Lesung wurde durch einen Neustart unterbrochen: Starten Sie sie erneut.",ba_error_no_answer:"Das Ger\xE4t hat nicht geantwortet: Starten Sie die Lesung erneut.",ba_error_definitions_changed:"Die Definitionen haben sich seit der ersten Lesung ge\xE4ndert, die Werte sind nicht mehr vergleichbar. Stellen Sie den ersten Wert zur\xFCck und beenden Sie dann den Versuch oder geben Sie auf.",ba_error_trial_open:"Ein anderer Versuch ist offen: Stellen Sie dessen ersten Wert zur\xFCck, bevor Sie einen neuen beginnen.",ba_error_write_trial_open:"Unten ist ein Schreibversuch offen: Dessen Wert muss zuerst wieder gelesen werden.",wt_title:"Einen Schreibzugriff ausprobieren",wt_hint:"Home Assistant \xE4ndert eine einzige Einstellung um einen Schritt, liest sie nach einer Minute wieder und stellt dann den ersten Wert zur\xFCck. Das zeigt, ob Ihr Ger\xE4t den Schreibzugriff annimmt und beh\xE4lt.",wt_limits:"Nur drei Einstellungen: die normale und die abgesenkte Raumtemperatur sowie der Warmwasser-Sollwert, der nie erh\xF6ht wird. Keine Einstellung eines Kessels.",wt_closed:"Schreibzugriffe sind ausgeschaltet. Ein Versuch braucht sie: Sie werden in den Optionen der Integration und mit dem Schalter Schreiben ge\xF6ffnet.",wt_setting:"Einstellung",wt_shared:"Dieser Wert wird gemeinsam verwendet: Der Versuch \xE4ndert ihn f\xFCr {devices}.",wt_duration:"Zuerst etwa {n} min Lesen, es wird nichts geschrieben. Dann sehen Sie die Werte und entscheiden. Der Versuch selbst dauert etwa {m} min, danach wird noch {n} min gelesen.",wt_prepare:"Zuerst lesen, ohne zu schreiben",wt_held:"Jetziger Wert: {first}",wt_next:"Etwa eine Minute lang geschriebener Wert: {next}",wt_by_hand:"Notieren Sie diesen Wert: {first}. Wenn der Versuch unterwegs abbricht, stellen Sie ihn selbst ein, am Ger\xE4t oder auf der Seite dieser Einstellung.",wt_leave:"\xC4ndern Sie diese Einstellung w\xE4hrend des Versuchs nicht und lassen Sie das Service-Werkzeug des Herstellers abgezogen.",wt_confirm:"{next} schreiben, dann {first} zur\xFCckstellen",wt_cancel:"Nicht versuchen",wt_wait_before:"Das Ger\xE4t wird gelesen. Es wird nichts geschrieben.",wt_wait_write:"{next} wird geschrieben.",wt_wait_held:"{next} ist geschrieben. Sehen Sie jetzt auf die Anzeige des Ger\xE4ts: Zeigt sie {next}? Der erste Wert wird in etwa einer Minute zur\xFCckgestellt.",wt_wait_back:"{first} wird zur\xFCckgestellt und nach einer Minute wieder gelesen.",wt_wait_others:"Die Einstellung hat wieder ihren ersten Wert. Die anderen Einstellungen des Ger\xE4ts werden zum Vergleich gelesen.",wt_wait_again:"Die Einstellung wird gelesen.",wt_close:"Sie k\xF6nnen diese Seite schlie\xDFen: Der Versuch l\xE4uft weiter.",wt_is_put_back:"Angenommen und zur\xFCckgestellt: Das Ger\xE4t hat {next} angenommen, eine Minute behalten und hat wieder {first}.",wt_is_not_taken:"Nicht angenommen: Das Ger\xE4t hat weiterhin {first}.",wt_is_changed_again:"Angenommen, dann wieder ge\xE4ndert: Das Ger\xE4t hat {next} angenommen und hat ohne Home Assistant wieder {first}.",wt_is_refused:"Es wurde nichts geschrieben.",wt_is_not_put_back:"Nicht zur\xFCckgestellt: Das Ger\xE4t hat noch {next}. Stellen Sie {first} selbst ein.",wt_is_other_value:"Das Ger\xE4t hat {held}: weder den ersten Wert noch den des Versuchs. Vielleicht hat ihn jemand eingestellt, daher hat Home Assistant ihn nicht \xFCberschrieben.",wt_is_unread:"Das Ger\xE4t kann nicht mehr gelesen werden. Vielleicht hat es noch {next}: Stellen Sie {first} selbst ein.",wt_is_interrupted:"Der Versuch wurde unterbrochen. Vielleicht hat das Ger\xE4t noch {next}, und Home Assistant schreibt nichts mehr: Stellen Sie {first} selbst ein.",wt_by_owner:"Der erste Wert {first} wurde danach wieder gelesen.",wt_kept:"Sie haben den Wert {held} behalten.",wt_replaced:"{held} war kurz zuvor eingestellt worden: Home Assistant hat es durch {first} ersetzt.",wt_why:"Grund: {text}",wt_reason_value_changed:"der Wert hat sich ge\xE4ndert, nachdem Sie ihn gesehen haben",wt_reason_trial_unread:"das Ger\xE4t hat auf das letzte Lesen vor dem Schreiben nicht geantwortet",wt_reason_not_offered:"diese Einstellung kann hier nicht mehr geschrieben werden",wt_reason_writes_disabled:"das Schreiben ist ausgeschaltet",wt_reason_not_stored:"Home Assistant konnte den ersten Wert nicht speichern (Datentr\xE4ger voll?)",wt_read:"Eingestellt: wieder lesen",wt_keep:"{held} behalten",wt_others_same:"Die {n} anderen verglichenen Einstellungen haben sich nicht ge\xE4ndert.",wt_others_changed:"Andere Einstellungen haben sich w\xE4hrend des Versuchs ge\xE4ndert: Pr\xFCfen Sie sie und stellen Sie sie selbst zur\xFCck, wenn Sie sie nicht ge\xE4ndert haben.",wt_others_none:"Die anderen Einstellungen wurden nicht verglichen.",wt_display:"Zeigte die Anzeige w\xE4hrend des Versuchs {next}?",wt_display_none:"Ich habe nicht nachgesehen",wt_display_yes:"Ja",wt_display_no:"Nein",wt_error_write_trial_open:"Ein Versuch ist noch offen: Sein erster Wert muss wieder gelesen werden, bevor Sie einen neuen beginnen.",wt_error_trial_open:"Der Versuch oben ist noch offen: Stellen Sie zuerst dessen ersten Wert zur\xFCck.",wt_error_writes_off:"Schreibzugriffe sind ausgeschaltet: Es wurde nichts geschrieben.",wt_error_not_offered:"Mit dieser Einstellung ist kein Versuch m\xF6glich.",wt_error_no_writes_left:"Das Stundenlimit l\xE4sst keinen Platz f\xFCr den Schreibzugriff und das Zur\xFCckstellen. Versuchen Sie es sp\xE4ter noch einmal.",wt_error_expired:"Die Werte wurden vor zu langer Zeit gelesen: Es wurde nichts geschrieben. Beginnen Sie neu.",wt_error_no_trial:"Der Versuch ist nicht mehr im angezeigten Zustand: Sehen Sie sich die Seite noch einmal an.",wt_error_no_room:"Kein Versuch: Dieser Wert liegt bereits am Ende seines Bereichs.",wt_error_first_not_writable:"Kein Versuch: Home Assistant k\xF6nnte den jetzigen Wert nicht zur\xFCckschreiben, er liegt au\xDFerhalb des Bereichs oder zwischen zwei Schritten.",wt_error_value_unread:"Das Ger\xE4t hat f\xFCr diese Einstellung keinen stabilen Wert geliefert.",wt_error_bound_unread:"Kein Versuch: Die andere Raumtemperatur, die diese begrenzt, konnte nicht gelesen werden.",title:"Weishaupt",menu:"Men\xFC",installation:"Anlage",devices:"Ger\xE4te",more_actions:"Weitere Aktionen",nav_boilers:"Kessel",nav_circuits:"Heizkreise",nav_installation:"Anlage",nav_fault_one:"1 Fehler",nav_faults:"{n} Fehler",definitions:"Definitionen",programs:"Zeitprogramme",loading:"Wird geladen\u2026",no_installation:"Es ist keine Weishaupt-Anlage geladen.",unavailable:"ebusd antwortet nicht: Die angezeigten Werte sind die zuletzt gelesenen.",bridge_offline:"Die Weishaupt2MQTT-Bridge ist offline: Die angezeigten Werte sind die zuletzt empfangenen.",broker_unavailable:"Home Assistant ist nicht mit dem MQTT-Broker verbunden: Die angezeigten Werte sind die zuletzt empfangenen.",value:"Wert",name:"Name",age:"Gelesen",range:"Bereich",write:"Schreiben",entity:"Entit\xE4t",open:"\xD6ffnen",comfort:"Komfort",regulation:"Regelung",read_only:"nur lesbar",not_loaded:"nicht verf\xFCgbar: siehe Definitionen",not_listened:"nicht gelesen",rows_unread:"{n} nicht gelesene Werte",waiting:"wartet auf den ersten Lesevorgang",not_available:"nicht verf\xFCgbar",seconds_ago:"vor {n} s",minutes_ago:"vor {n} min",hours_ago:"vor {n} h",days_ago:"vor {n} Tg.",passive:"vom Ger\xE4t gesendet",experimental:"experimentell: Bedeutung ungepr\xFCft",clock_offset:"Uhrzeit-Master",clock_line:"{label}: {text}",clock_ahead:"{n} s vor",clock_behind:"{n} s nach",clock_on_time:"geht richtig",software:"Software",hardware:"Hardware",address:"Busadresse",in_use:"Genutzt",source_bundled:"mit der Integration geliefert",source_file:"Datei neben der Konfiguration: {file}",refused:"Nicht genutzte Dateien",mismatches:"Abweichungen gegen\xFCber ebusd",named_from_metadata:"Nach den Definitionen benannte Entit\xE4ten",not_named:"Entit\xE4ten, die auf einen Namen warten",messages:"Nachrichten",usable:"{usable} von {messages} von ebusd wie beschrieben geladen",writes:"Schreiben",writes_off:"in den Optionen deaktiviert",switch_on:"Schalter ein",switch_off:"Schalter aus",capability:"Laufzeit-Pr\xFCfsumme: {value}",cap_present:"vorhanden",cap_absent:"nicht vorhanden",cap_unknown:"unbekannt",cap_not_checked:"nicht gepr\xFCft",mode_follow:"folgt dem laufenden ebusd ({n} bekannt)",mode_pinned:"fest gew\xE4hlt ({n} bekannt)",per_hour:"{n} von {max} in dieser Stunde",ebusd:"ebusd",unknown_addresses:"Antwortende Adressen, die keine Definition kennt",none:"keine",day_unread:"noch nicht gelesen",day_none:"kein Zeitbereich",editable:"\xE4nderbar",not_editable:"nur lesbar: auf diesem Ger\xE4t nicht als beschreibbar nachgewiesen",module_here:"An dieser Adresse antwortet ein Erweiterungsmodul, keine Fernbedienstation: Hier wird nichts geschrieben. Nehmen Sie die \xC4nderung am Heizkreis des Moduls vor.",module_not_editable:"nur lesbar: hier antwortet ein Erweiterungsmodul",boiler_never_written:"nicht geschrieben: Einstellung eines Kessels",boiler:"Kesseleinstellung",boiler_writes_disabled:"das Schreiben an Kessel ist in der Bridge aus",boiler_writes_blocked:"die Bridge schreibt an keinen Kessel: siehe Einstellungen \u2192 Reparaturen",boiler_note:"Einstellung des Kessels, von diesem Projekt an keinem echten Kessel erprobt: Die Bridge schreibt sie nur bei ausgeschaltetem Brenner (sonst Ablehnung) und pr\xFCft sie, etwa drei Minuten. Sie best\xE4tigen die \xC4nderung zuerst.",boiler_note_tried:"Einstellung des Kessels, an einem echten Kessel erprobt und zur\xFCckgesetzt: Die Bridge schreibt sie nur bei ausgeschaltetem Brenner (sonst Ablehnung) und pr\xFCft sie, etwa drei Minuten. Sie best\xE4tigen die \xC4nderung zuerst.",boiler_note_family:"Einstellung des Kessels, nie an einem echten Kessel erprobt; andere dieses Typs wurden es und sind zur\xFCckgesetzt: Die Bridge schreibt sie nur bei ausgeschaltetem Brenner (sonst Ablehnung) und pr\xFCft sie, etwa drei Minuten. Sie best\xE4tigen die \xC4nderung zuerst.",writing_boiler:"Der Kessel wird beschrieben: etwa drei Minuten. Sie k\xF6nnen diese Seite verlassen; das Protokoll zeigt das Ergebnis.",confirm_boiler:"An den Kessel schreiben",module_reason:"an dieser Adresse antwortet ein Erweiterungsmodul, keine Fernbedienstation",not_read_program:"nicht verf\xFCgbar: siehe Definitionen",program_not_listened:"einmal gelesen: Mitlesen h\xE4lt es aktuell",write_hint:"\xC4ndern schreibt einen neuen Wert, wenn der Schreibschalter eingeschaltet ist. Komfort: sofort geschrieben; Regelung: nach einer Best\xE4tigung.",description:"Beschreibung",no_sensor:"kein F\xFChler",setting_off:"aus",kept:"von vor dem Neuladen \xFCbernommen, wird bald neu gelesen",through:"\xFCber {circuit}",read_now:"Jetzt lesen",read_program:"Lesen ({s} s)",read_cost:"etwa {s} s, einmal gelesen",read_queued:"{n} Anfragen in der Warteschlange; das Raster f\xFCllt sich, sobald sie beantwortet werden",readable:"{usable} von {readable} lesbaren Nachrichten von ebusd wie beschrieben geladen",not_usable:"Nicht gelesene Nachrichten",reason_write_only:"nur schreibbar",reason_device_absent:"Ger\xE4t nicht auf dem Bus",absent_circuit:"{circuit}: {n} Nachrichten, Ger\xE4t nicht auf dem Bus",reason_mismatch:"nicht wie beschrieben geladen",reason_superseded:"durch die ger\xE4teeigene Nachricht dekodiert",reason_not_established:"Manager und Kessel an einem Bus: nicht gesichert",reason_experimental:"experimentelle Lesung: nur mit den experimentellen Lesungen der Bridge",reason_other:"nicht gelesen",disabled:"deaktiviert",reloading:"Die Integration wurde neu geladen: wird erneut geladen\u2026",read_only_settings:"Nur lesbar belassene Einstellungen",edit:"\xC4ndern",write_now:"Schreiben",cancel:"Abbrechen",confirm:"In den Regler schreiben",confirm_clock:"Uhrzeit senden",confirm_title:"Best\xE4tigen: {setting} \u2014 {device}",current:"Aktueller Wert",new_value:"Neuer Wert",allowed:"Zul\xE4ssig",path:"Geschrieben an Busadresse {address}, Register {register}, von Quelladresse {source} ({source_text}). Direkt danach zur\xFCckgelesen.",path_short:"Busadresse {address}, Register {register}, von {source}",technical:"Technische Details",regulation_note:"Diese Einstellung \xE4ndert, wie die Heizung geregelt wird: Sie wird nach Ihrer Best\xE4tigung geschrieben.",comfort_note:"Komforteinstellung: sofort geschrieben und zur\xFCckgelesen.",writing:"Wird geschrieben\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Nicht geschrieben: {message}",not_offered_writes_disabled:"das Schreiben ist in den Optionen nicht aktiviert",not_offered:"auf dieser Anlage nicht angeboten: {reason}",not_offered_here:"auf dieser Anlage nicht angeboten",switch_off_hint:"Der Schreibschalter ist aus: Schalten Sie ihn ein, um zu schreiben.",edit_days:"Bearbeiten",write_days:"Ge\xE4nderte Tage schreiben",discard:"\xC4nderungen verwerfen",leave_unwritten:"Nicht geschriebene \xC4nderungen gehen verloren: {programs}. Trotzdem verlassen?",copy_to:"Kopieren nach",copy:"Kopieren",cost:"{days} Tage ge\xE4ndert: bis zu {writes} Schreibvorg\xE4nge (nur ge\xE4nderte Heizphasen bzw. Zeitfenster werden geschrieben); {used} von {max} in dieser Stunde",cost_one:"1 Tag ge\xE4ndert: bis zu {writes} Schreibvorg\xE4nge (nur ge\xE4nderte Heizphasen bzw. Zeitfenster werden geschrieben); {used} von {max} in dieser Stunde",interrupted:"keine Antwort von Home Assistant (Verbindung unterbrochen): Der Schreibvorgang wurde m\xF6glicherweise gesendet oder nicht; pr\xFCfen Sie den zur\xFCckgelesenen Wert",drag_hint:"Geben Sie die Zeitbereiche ein, oder ziehen Sie auf dem Balken, um einen in Viertelstunden hinzuzuf\xFCgen; ein Klick auf einen Zeitbereich entfernt ihn.",day_format:"HH:MM-HH:MM verwenden, bis zu drei Zeitbereiche, oder -",day_quarter:"Zeiten m\xFCssen Viertelstunden sein, von 00:00 bis 24:00",day_order:"ein Zeitbereich muss nach seinem Beginn enden",day_too_many:"h\xF6chstens drei Zeitbereiche",day_overlap:"Zeitbereiche d\xFCrfen sich nicht \xFCberschneiden",set_clock:"Uhr stellen",options:"Optionen",clock_confirm:"Sendet die Uhrzeit von Home Assistant bei Sekunde 00 der Minute ({send_at}) an Busadresse fe von Quelladresse 31. Bleiben bei der Best\xE4tigung weniger als etwa {lead} s, wird die folgende Minute verwendet. Ist der Bus nicht innerhalb von {late} s nach Sekunde 00 frei, wird nichts gesendet.",clock_sent:"{requested} gesendet ({frame}): {result}",clock_current:"Uhrzeit-Master jetzt: {current}",col_device:"Ger\xE4t",col_menu:"Men\xFC",col_label:"Einstellung",col_value:"Wert",col_unit:"Einheit",col_range:"Bereich (Schrittweite) oder Auswahl",col_writable:"Beschreibbar",col_code:"Herstellercode",col_scheme:"Code-Schema",code:"Code",code_title:"{scheme}, Dokument {document}",sort_by_code:"Nach Herstellercode sortieren",report_codes:"Herstellercodes: {schemes}.",report:"Druckbarer Bericht",export_csv:"CSV exportieren",report_title:"Einstellungen der Anlage",report_subtitle:"{date} \xB7 Definitionen {version} \xB7 gelesen von der Weishaupt-Integration von Home Assistant",report_no_factory:"Werkseinstellungen: Die Definitionen enthalten sie noch nicht. Ein leerer Wert wurde beim Erstellen des Berichts nicht gelesen.",report_blocked:"Der Browser hat das Berichtsfenster blockiert: Erlauben Sie Pop-ups f\xFCr Home Assistant und versuchen Sie es erneut.",faults:"Fehler",fault_history:"Fehlerspeicher",fault_counters:"Fehlerz\xE4hler",fault_log:"Fehlerhistorie des Kaskadenmanagers (ausgew\xE4hlter Eintrag)",fault_code:"Code",fault_text:"Text",fault_slot:"Speicherplatz",fault_values:"Mit ihm gespeicherte Werte",fault_number:"Fehlernummer",fault_count:"Anzahl",fault_none:"kein Fehler gespeichert",fault_unordered:"Reihenfolge unbekannt: Der Zeiger auf den letzten Eintrag wird nicht gelesen.",fault_no_time:"Der Kessel speichert zu einem Eintrag keine Uhrzeit.",fault_log_fields:"Eintrag {id}: Code {code}, Fehlerart {type}, Fehlerquelle {device}, {time}",fault_log_hint:"Die Bedieneinheit des Kaskadenmanagers w\xE4hlt den angezeigten Eintrag aus; einen anderen auszuw\xE4hlen ist ein Schreibvorgang, den das Panel nicht ausf\xFChrt.",faults_unread:"{n} dieser Werte sind noch nicht gelesen.",faults_read_once:"Einmal gelesen: nicht aktuell gehalten.",read_nothing:"Nichts zu lesen: Diese Werte werden bereits mitgelesen oder sind angefordert.",card_name:"Weishaupt-Zeitprogramm",card_description:"Das Wochenraster eines Zeitprogramms eines Weishaupt-Reglers.",card_no_entity:"W\xE4hlen Sie in den Einstellungen der Karte einen Programmsensor der Weishaupt-Integration.",card_missing:"{entity} existiert nicht oder ist deaktiviert: Aktivieren Sie sie unter Einstellungen \u2192 Entit\xE4ten (Programmsensoren werden deaktiviert angelegt).",card_unavailable:"{entity} ist nicht verf\xFCgbar: ebusd oder der Regler antwortet nicht.",card_unread:"noch nicht gelesen",card_editor_entity:"Programmsensor",card_editor_title:"Titel (optional)",card_editor_today:"Heute markieren",card_editor_hint:"Programmsensoren werden deaktiviert angelegt: Ein hier nicht aufgef\xFChrtes Programm wird unter Einstellungen \u2192 Entit\xE4ten aktiviert.",card_edit:"Bearbeiten",card_edited_on:"Aus dem Speicher von {device} gelesen: \xC4ndern Sie dieses Programm dort.",edited_on_program:"Aus dem Speicher von {device} gelesen: \xC4ndern Sie {program} von {device}; eine hier gesendete \xC4nderung w\xFCrde quittiert und ginge verloren.",edited_on_setting:"von {device} gef\xFChrt: dort zu \xE4ndern",shared_setting:"gemeinsam mit {device}",shared_setting_note:"Diese Einstellung ist die von {device}: Sie wird dort geschrieben, und beide Heizkreise \xE4ndern sich.",stored_only_badge:"nur gespeichert",stored_only_note:"Nur in diesem Ger\xE4t gespeichert: von der Anlage nicht befolgt (Warmwasser folgt dem Kaskadenmanager).",card_type_hint:"Geben Sie bis zu drei Zeitbereiche pro Tag ein, HH:MM-HH:MM, oder - f\xFCr keinen; nur ge\xE4nderte Tage werden geschrieben.",card_edit_admin:"Tage werden von Administratoren ge\xE4ndert, hier oder im Weishaupt-Panel.",card_not_writable:"Dieses Programm ist auf seinem Ger\xE4t nicht als beschreibbar nachgewiesen: nur lesbar.",card_writing_day:"{day}: wird geschrieben\u2026",card_written_day:"{day}: geschrieben und zur\xFCckgelesen",card_failed_day:"{day}: nicht geschrieben: {message}",card_no_switch:"Das Schreiben ist in den Optionen der Integration nicht aktiviert.",read_queued_one:"1 Lesevorgang angefordert (etwa {s} s).",read_queued_n:"{n} Lesevorg\xE4nge angefordert (etwa {s} s).",read_after_first_pass:"Sie kommen nach dem ersten Durchlauf, der auf einen Start folgt: {n} Lesevorg\xE4nge noch ausstehend, {wait}.",read_after_queue:"Sie kommen nach {n} bereits ausstehenden Lesevorg\xE4ngen, {wait}.",about_s:"etwa {n} s",about_min:"etwa {n} min",read_scope_menu:"Dieses Men\xFC einmal lesen",read_scope_device:"Dieses Ger\xE4t einmal lesen",read_scope_all:"Alles einmal lesen",read_scope_hint:"Liest die nicht mitgelesenen Werte einmal, nach den regelm\xE4\xDFig gelesenen.",read_price_one:"1 Lesevorgang, {time}.",read_price_n:"{n} Lesevorg\xE4nge, {time}.",read_start:"Starten",read_stop:"Stoppen",dismiss:"Schlie\xDFen",job_running:"Lesen: {done} von {total} angefragt, {read} mit Wert.",job_done:"Einmal gelesen: {read} von {total} mit Wert. Nicht aktuell gehalten: Lesen Sie eine Zeile mit, um sie aktuell zu halten.",job_stopped:"Gestoppt: {done} von {total} angefragt, {stopped} zur\xFCckgezogen.",job_reload:"Die Integration wurde neu geladen: Die noch nicht angefragten Lesevorg\xE4nge wurden verworfen.",bridge_scope_hint:"Liest jetzt alle diese Werte, mitgelesen oder nicht, nacheinander.",bridge_job_done:"Jetzt von der Bridge gelesen: {read} von {total} mit einem Wert.",bridge_no_answer:"Die Bridge hat f\xFCr {n} davon nicht rechtzeitig geantwortet.",bridge_not_read:"Von der Bridge nicht gelesen:",bridge_unexplained:"{n} nicht gelesen: Diese Bridge sagt nicht, warum (weishaupt2mqtt vor 0.2.0).",bridge_reason_read_failed:"kein g\xFCltiger Wert vom Ger\xE4t",bridge_reason_unknown_message:"keine Nachricht der Definitionen der Bridge",bridge_reason_invalid_payload:"kein Nachrichtenname, den die Bridge annimmt",read_once:"einmal gelesen",follow:"Mitlesen",follow_all:"Alle mitlesen",follow_none:"Keine mitlesen",follow_blocked:"von ihrem Ger\xE4t deaktiviert",follow_pending:"{n} \xC4nderungen anzuwenden: {enable} mitlesen, {disable} nicht mehr mitlesen.",follow_reload:"Home Assistant l\xE4dt die Integration etwa {s} s sp\xE4ter neu: Das Panel l\xE4dt ebenfalls neu, und laufende Lesevorg\xE4nge werden gestoppt.",follow_defaults_off:"{n} davon werden standardm\xE4\xDFig mitgelesen (Live-Werte, Zust\xE4nde, Z\xE4hler): Deaktiviert werden sie nicht mehr gelesen, ihr Verlauf endet, und Dashboards oder Automationen, die sie verwenden, finden sie nicht mehr.",follow_apply:"Anwenden",follow_discard:"Verwerfen",follow_done:"{enabled} aktiviert, {disabled} deaktiviert.",follow_reload_soon:"Home Assistant l\xE4dt die Integration in etwa {s} s neu.",follow_refused:"{n} nicht ge\xE4ndert: von ihrem Ger\xE4t oder Konfigurationseintrag deaktiviert oder nicht von dieser Integration.",writes_pill_on:"Schreiben: ein ({n}/{max})",writes_pill_off:"Schreiben: gesperrt",open_switch:"Schreibschalter \xF6ffnen",items_count:"{n} Elemente",items_count_one:"1 Element",fault_hide_zero:"Nullz\xE4hler ausblenden ({n})",fault_all_zero:"Alle gelesenen Z\xE4hler stehen auf 0.",copy_all:"jeden Tag",copy_weekdays:"Montag \u2013 Freitag",copy_weekend:"Samstag, Sonntag",search_placeholder:"Einstellung, Sensor, Code, Schl\xFCssel\u2026",search:"Suchen",search_clear:"Leeren",filter_all:"Alle",filter_writable:"Beschreibbar",filter_followed:"Mitgelesen",filter_unread:"Ungelesen",search_results:"{n} passende Zeilen",search_results_one:"1 passende Zeile",search_empty:"Keine Zeile passt zu dieser Suche.",bar_remove_hint:"{range} \u2014 zum Entfernen klicken",clear_day:"Leeren",follow_details:"Details anzeigen ({n})",overview:"\xDCbersicht",ov_title:"Anlagen\xFCbersicht",ov_boiler:"Kessel {n}",ov_oil_boiler:"\xD6l-Brennwertkessel",ov_system:"System",ov_running:"in Betrieb",ov_stopped:"aus",ov_running_of:"{n} von {total} in Betrieb",ov_silent:"({n} nicht gelesen)",ov_outside:"Au\xDFen",ov_flow:"Vorlauf",ov_set:"Sollwert {value}",ov_state:"Zustand",ov_output:"Leistung",ov_room_temp:"Raum",ov_flow_set:"Vorlauf-Sollwert",ov_pump:"Pumpe",ov_hot_water:"Warmwasser",ov_circuit:"Heizkreis",ov_room:"Fernbedienstation",ov_empty:"Noch nichts anzuzeigen: \xD6ffnen Sie ein Ger\xE4t und w\xE4hlen Sie Mitlesen bei den Werten, die hier erscheinen sollen.",ov_faults:"Anstehende Fehler",ov_fault_unknown:"Nicht bekannt: Derzeit wird kein Wert gelesen, der einen Fehler meldet.",ov_fault_bit:"Fehler gemeldet",ov_fault_code:"Fehler {code}",ov_faults_last:"(zuletzt bekannt: {n})",ov_last_faults:"Zuletzt bekannte Fehler",ov_last_faults_note:"Nicht unbedingt aktuell: vor dem Verlust der Verbindung empfangen.",fault_banner:"Fehler an {device}: {fault}",fault_banner_more:"und {n} weitere",fault_banner_open:"Fehlertabellen",fault_banner_value:"Wert anzeigen",inst_card_name:"Weishaupt-Anlage",inst_card_description:"Die Kessel, das System, Warmwasser, Heizkreise und anstehende Fehler auf einen Blick, nur lesend.",inst_card_empty:"Es wird kein Wert der Weishaupt-Integration angezeigt: Ihre Entit\xE4ten sind deaktiviert oder nicht geladen.",inst_card_gone:"Die f\xFCr diese Karte gew\xE4hlte Anlage gibt es nicht mehr: Im Editor der Karte eine andere w\xE4hlen.",inst_card_unavailable:"Die Anlage antwortet im Moment nicht: Ihre Werte kommen von selbst zur\xFCck.",inst_card_sections:"Angezeigte Felder",inst_card_every:"Alle Anlagen",inst_card_faults:"Anstehende Fehler",flow_card_name:"Weishaupt-Anlagenschema",flow_card_description:"Die Anlage als Hydraulikschema mit ihren aktuellen Werten: Kessel, Trennung, Heizkreise, Warmwasser. Nur lesend.",flow_card_editor_note:"Die Zeichnung ergibt sich aus den Ger\xE4ten und F\xFChlern der Anlage. Was der Bus nicht verr\xE4t, wird unten angegeben; es \xE4ndert nur die Zeichnung, an die Anlage wird nichts gesendet.",flow_boilers:"Kessel:",flow_supply:"Vorlauf",flow_return:"R\xFCcklauf",flow_primary:"prim\xE4r",flow_secondary:"sekund\xE4r",flow_plate_exchanger:"Plattenw\xE4rmetauscher",flow_low_loss_header:"Hydraulische Weiche",flow_circuit:"Heizkreis {n}",flow_direct:"direkt",flow_mixed:"Mischer",flow_valve_opening:"Mischer \xF6ffnet",flow_valve_closing:"Mischer schlie\xDFt",flow_valve_idle:"Mischer steht",flow_legend_idle:"au\xDFer Betrieb: blass",flow_circulation:"Zirkulation",flow_none:"Keine",flow_ed_corrected:"von Hand eingestellt",flow_ed_separation:"Hydraulische Trennung",flow_ed_detected:"Erkannt: {value}",flow_ed_circuits:"Heizkreise und Warmwasser",flow_ed_name:"Name",flow_ed_emitter:"Beheizt",flow_emitter_unknown:"Nicht angegeben",flow_emitter_radiator:"Heizk\xF6rper",flow_emitter_floor:"Fu\xDFbodenheizung",flow_ed_hidden:"Nicht zeichnen (nicht angeschlossen)",flow_ed_outputs:"Weitere Ausg\xE4nge des Systemmanagers",flow_ed_outputs_note:"Der Bus verr\xE4t, worauf ein Ausgang eingestellt ist, nicht was daran angeschlossen ist: Ein Ausgang wird gezeichnet, sobald sein Platz angegeben ist.",flow_ed_set_to:"Eingestellt auf: {value}",flow_ed_place:"Platz",flow_place_none:"Nicht gezeichnet",flow_place_boilers_flow:"Kesselseite, Vorlauf",flow_place_boilers_return:"Kesselseite, R\xFCcklauf",flow_place_circuits_flow:"Heizkreisseite, Vorlauf",flow_place_circuits_return:"Heizkreisseite, R\xFCcklauf",flow_place_hot_water:"Warmwasser-Zirkulation",journal:"Schreibjournal",journal_hint:"Jede von Home Assistant angeforderte \xC4nderung, \xFCber Neustarts hinweg aufbewahrt (die neuesten {n}).",journal_empty:"Noch keine \xC4nderung geschrieben.",journal_time:"Zeit",journal_user:"Benutzer",journal_what:"Einstellung",journal_change:"Vorher \u2192 nachher",journal_read_back:"Zur\xFCckgelesen",journal_result:"Ergebnis",journal_frames:"Telegramme",journal_refresh:"Aktualisieren",copy_program:"In ein anderes Programm kopieren",copy_program_to:"Diese Woche kopieren nach",copy_before:"Jetzt",copy_after:"Nach dem Kopieren",copy_same:"unver\xE4ndert",copy_nothing:"Die beiden Programme sind bereits gleich: nichts zu schreiben.",copy_over_limit:"Dieses Kopieren kann {writes} Schreibvorg\xE4nge erfordern, und {left} von {max} sind in dieser Stunde \xFCbrig: Es wird nichts geschrieben. Versuchen Sie es sp\xE4ter erneut, oder kopieren Sie weniger Tage, indem Sie das Programm bearbeiten.",copy_write:"{n} Tage schreiben",copy_write_one:"1 Tag schreiben",snapshots:"Momentaufnahmen der Einstellungen",logger:"Datenlogger",logger_intro:"Die Werte eines Ger\xE4ts \xFCber die Zeit, aus dem Verlauf von Home Assistant. Sie werden standardm\xE4\xDFig alle 5 Minuten gelesen: Das zeigt Verl\xE4ufe, keine Z\xFCndsequenz.",logger_device:"Ger\xE4t",logger_presets:"Vorlagen",preset_gas_boiler:"Gaskessel",preset_oil_boiler:"\xD6l-Brennwertkessel WTC-OB",preset_heating_circuit:"Heizkreis",logger_series:"Werte",logger_onoff:"Ein / Aus",logger_clear:"Keine",logger_period:"Zeitraum",logger_1h:"1 h",logger_6h:"6 h",logger_24h:"24 h",logger_7d:"7 Tage",logger_custom:"Benutzerdefiniert",logger_from:"Von",logger_to:"Bis",logger_custom_invalid:"W\xE4hlen Sie einen Beginn und ein sp\xE4teres Ende.",logger_refresh:"Aktualisieren",logger_csv:"Als CSV exportieren",logger_choose:"W\xE4hlen Sie eine Vorlage oder Werte zum Darstellen.",logger_no_channels:"Noch kein Ger\xE4t hat einen mitgelesenen Sensor mit Verlauf: W\xE4hlen Sie in den Ger\xE4tetabellen bei einigen Werten Mitlesen.",logger_no_recorder:"Der Verlauf von Home Assistant antwortet nicht (kein Recorder?): nichts darzustellen.",logger_no_data:"Kein Verlauf in diesem Zeitraum f\xFCr: {names}.",logger_gap:"keine Daten",logger_hourly:"\xDCber mehr als zwei Tage sind Zahlen die Stundenmittel der Langzeitstatistik von Home Assistant, wo sie gef\xFChrt wird; Ein/Aus-Zust\xE4nde und Sensoren ohne Statistik kommen aus dem Verlauf.",logger_hide_hint:"Klicken Sie einen Wert in der Legende an, um ihn aus- oder einzublenden.",logger_time:"Zeit",logger_onoff_unit:"ein = 1",logger_hourly_mean:"Stundenmittel",logger_on:"ein",logger_off:"aus",snapshots_hint:"Eine Momentaufnahme bewahrt die Einstellungen wie jetzt gelesen ({read} von {total} gelesen), um sie sp\xE4ter mit der Anlage oder einer anderen Momentaufnahme zu vergleichen. Eine nicht gelesene Einstellung ist nicht darin enthalten: Lesen Sie die Ger\xE4te zuerst einmal f\xFCr eine vollst\xE4ndige Momentaufnahme.",snapshot_name:"Name",snapshot_take:"Momentaufnahme von {n} Einstellungen erstellen",snapshots_empty:"Noch keine Momentaufnahme.",snapshot_count:"Einstellungen",snapshot_actions:"Aktionen",snapshot_compare:"Vergleichen",snapshot_delete:"L\xF6schen",snapshot_delete_confirm:"Endg\xFCltig l\xF6schen",snapshot_comparing:"{name} verglichen mit",snapshot_with:"Verglichen mit",snapshot_now:"jetzt",snapshot_now_column:"Jetzt",snapshot_now_hint:"Jetzt: die Werte, die das Panel gelesen hat, wie in seinen Tabellen angezeigt.",snapshot_differences:"{n} Einstellungen weichen ab.",snapshot_differences_one:"1 Einstellung weicht ab.",snapshot_same:"Keine Einstellung weicht ab unter denen, die in beiden gelesen wurden.",snapshot_absent:"nicht enthalten",snapshot_too_many:"Es werden {max} Momentaufnahmen aufbewahrt: L\xF6schen Sie eine, bevor Sie eine weitere erstellen.",snapshot_not_found:"Diese Momentaufnahme existiert nicht mehr: Sie wurde inzwischen gel\xF6scht.",spark_title:"Letzte 24 Stunden: {min} bis {max}. Verlauf \xF6ffnen.",curve_status_proposed:"vorgeschlagen",curve_status_accepted:"angenommen",curve_slope_chart:"Die Steilheit {slope} liegt au\xDFerhalb der am Bus belegten Steilheiten ({low} bis {high}): Diese Kennlinie beruht auf dem Diagramm des Herstellers.",curve_slope_beyond_chart:"Die Steilheit {slope} liegt au\xDFerhalb der am Bus belegten Steilheiten ({low} bis {high}) und au\xDFerhalb derer, die das Diagramm des Herstellers zeichnet ({chartLow} bis {chartHigh}): Gezeichnet wird nur der am Bus gelesene Bereich der Au\xDFentemperaturen, mit der fortgesetzten Formel (gepunktet).",curve_preview_of:"Vorschau: {name}",curve_title:"Heizkennlinie",curve_intro:"Vorlaufsollwert \xFCber der Au\xDFentemperatur gemischt, nach der Formel der Definitionen ({status}). Die Formel ist empirisch: Vergleichen Sie sie mit dem, was die Fernbedienstation sendet.",curve_established:"durch Ablesungen am Bus belegt",curve_chart_only:"nur aus dem Diagramm des Herstellers",curve_now:"Jetzt",curve_point:"Jetzt: {outside} au\xDFen, die Fernbedienstation sendet {published}.",curve_gap:"Die Formel ergibt {computed} bei der aktuellen Raumsolltemperatur ({room}), {difference} K Abweichung von dem, was die Fernbedienstation sendet.",curve_agrees:"Die Formel ergibt {computed}: h\xF6chstens 0,5 K Abweichung von dem, was die Fernbedienstation sendet.",curve_missing:"Noch nicht gelesen: {inputs}.",curve_none:"Kein Teil dieser Kennlinie liegt in den Bereichen der Formel (Steilheit {slope}): Es wird nichts gezeichnet.",curve_preview_line:"Vorschau, nichts geschrieben: Bei {outside} au\xDFen ergibt die Formel jetzt {before} und mit diesem Wert {after}.",curve_preview_drawn:"Die Vorschau ist in der Heizkennlinie oben gezeichnet.",curve_step:"Beim \xDCbergang \xFCber die Steilheit 10 zeigt das Diagramm des Herstellers einen Sprung von etwa 7 K; ob die Fernbedienstation ihn macht, ist nicht belegt.",curve_not_clamped:"Nicht auf die minimale Vorlauftemperatur begrenzt (gepunktete Linie): Die Fernbedienstation sendet Sollwerte darunter.",curve_assumed:"angenommen: die Formel fortgesetzt, weder am Bus gelesen noch im Diagramm des Herstellers",curve_unestablished_area:"schraffiert: nicht belegt (siehe unten)",curve_ne_title:"Was die Formel nicht belegt ({n})",curve_ne_x_beyond_established:"Au\xDFentemperaturen jenseits der am Bus gelesenen: Die gestrichelten Teile folgen dem Diagramm des Herstellers, auf etwa \xB11 K abgelesen.",curve_ne_slope_scaling:"Andere Steilheiten als {low} bis {high}: Wie sich die Kennlinie mit der Steilheit \xE4ndert, beruht auf dem Diagramm des Herstellers; eine solche Kennlinie wird daher nie durchgezogen gezeichnet.",curve_ne_jump_slope_9_5_to_10:"Der Sprung von etwa 7 K zwischen den Steilheiten 9,5 und 10 steht im Diagramm des Herstellers, aber kein Heizkreis wurde unter 10 gelesen: Bei einer Steilheit bis 10 kann die Kennlinie irgendwo im schraffierten Band liegen.",curve_ne_circuit_type:"Andere Heizkreistypen als Radiator 60 und Radiator 70 (Fu\xDFboden, Konvektor, universell) wurden nicht gesehen.",curve_ne_changeover:"Die Sommer-/Winter-Umschaltung wurde nie erreicht: Ob und wie die Fernbedienstation dar\xFCber das Heizen beendet (schraffiert, w\xE4rmere Seite), ist nicht bekannt.",curve_ne_flow_max:"Ob der gesendete Sollwert auf die maximale Vorlauftemperatur begrenzt wird (dar\xFCber schraffiert): Die gesehenen Sollwerte blieben darunter.",curve_ne_room_influence:"Die Wirkung des Raumeinflusses: Er war an allen gelesenen Fernbedienstationen ausgeschaltet.",curve_ne_module_and_manager_curves:"Die eigenen Kennlinien der Erweiterungsmodule und des Kaskadenmanagers: Mit einer Fernbedienstation folgen sie deren Sollwert.",curve_ne_mixing_ratio:"Wie die aktuelle und die gemittelte Au\xDFentemperatur je nach Geb\xE4udeart zum Wert \u201EAu\xDFentemperatur gemischt\u201C zusammengef\xFChrt werden."},nl:{checks:"Controles",checks_hint:"Vergelijk een waarde met het scherm van uw verwarming. Typ eerst wat het scherm toont: de gelezen waarde verschijnt daarna. Aan de verwarming wordt niets gewijzigd.",check_device:"Apparaat",check_value:"Waarde",check_choose:"Kiezen\u2026",check_open:"Te bevestigen",check_known:"Al vastgesteld",check_installer:"Ook waarden uit de installateursmenu's",check_display:"Wat toont het scherm?",check_read:"Lezen en vergelijken",check_reading:"Bezig met lezen, tot een minuut\u2026",check_not_shown_button:"Ik vind hem niet",check_results:"Resultaten",check_pair:"Scherm: {typed}. Gelezen: {read}.",check_is_same:"Zelfde waarde",check_is_different:"Verschillend",check_is_moved:"De waarde veranderde tijdens het lezen: probeer opnieuw",check_is_not_comparable:"Met de hand te vergelijken",check_by_hand:"Het display en de gelezen waarde gebruiken niet dezelfde woorden of getallen: de pagina kan niet beslissen. De tekst bevat beide.",check_is_no_answer:"Het apparaat antwoordde niet",check_is_not_shown:"Niet op het scherm gevonden",check_weak_zero:"Een nul bewijst weinig: controleer opnieuw wanneer de waarde niet meer nul is.",check_weak_no_value:"Het apparaat heeft hier geen waarde: dit bewijst weinig.",check_weak_one_state:"E\xE9n toestand gezien: controleer opnieuw wanneer die veranderd is.",check_remove:"Verwijderen",check_send_hint:"Er is niets verzonden. Om het project te helpen opent u het issue op GitHub, leest u het na en verstuurt u het zelf, of kopieert u de tekst naar een al lopende discussie.",check_issue:"Issue openen op GitHub",check_copy:"Tekst kopi\xEBren",check_copied:"Gekopieerd",check_copy_failed:"Kopi\xEBren kan hier niet: kopieer de hieronder geselecteerde tekst.",check_text:"De tekst",check_no_experimental:"De nog te bevestigen waarden vereisen de experimentele uitlezingen van de add-on Weishaupt2MQTT (optie experimental_reads). Zonder die optie kunnen de vastgestelde waarden worden vergeleken.",check_bridge_too_old:"Werk de add-on Weishaupt2MQTT bij: deze versie kan niet lezen voor de controles.",check_busy:"Er is al een andere lees- of schrijfactie bezig: probeer het over enkele minuten opnieuw.",check_not_readable:"Deze waarde kan hier niet op verzoek worden gelezen.",check_no_answer:"Geen antwoord: er is niets vergeleken. Probeer het opnieuw.",check_questions:"Vragen over uw apparaten",check_question_of:"Vraag {n} van {m}",check_several:"Laat leeg wat u niet vindt.",check_later:"Later",check_again:"U hebt deze vraag al beantwoord, met een waarde die weinig bewijst of niet kon worden vergeleken. Is ze veranderd?",check_pause:"Bedankt, dat is genoeg voor \xE9\xE9n bezoek. Resterende vragen als u wilt doorgaan: {n}.",check_more:"Doorgaan",check_none_now:"Nu geen andere vraag. Uitgestelde vragen, en vragen waarvan het antwoord weinig bewijst, komen bij uw volgende bezoek terug.",check_none_left:"Geen vragen meer over uw apparaten. Bedankt!",check_other:"Zelf een andere waarde kiezen",check_earlier:"Antwoorden van eerdere bezoeken ({n})",check_ask_again:"Opnieuw vragen",check_not_kept:"Het antwoord kon niet worden bewaard: de vraag komt terug. Uw resultaat staat hieronder.",check_divided:"Het display toont deze waarde gedeeld door {n}, zonder decimalen.",check_stepped:"Deze waarde wordt gelezen in stappen van {n}: het display kan iets hoger zijn.",ba_title:"Vinden waar een instelling wordt bewaard",ba_hint:"U wijzigt een instelling op het apparaat zelf, de pagina toont welke waarden zijn veranderd, en daarna zet u ze terug. Home Assistant schrijft niets.",ba_limits:"Alleen afstandsbedieningseenheden en verwarmingsmodules, geen instelling van een ketel. Een waarde die de definities niet lezen, kan niet worden gevonden. De weekprogramma's en de klok blijven buiten beschouwing.",ba_duration:"{count} waarden te lezen: ongeveer {n} min v\xF3\xF3r de wijziging, even lang erna, minder aan het einde.",ba_what:"Wat wilt u wijzigen?",ba_first:"Terug te zetten waarde: {first}",ba_first_value:"Waarde die nu wordt getoond",ba_next_value:"Waarde die u instelt",ba_effect:"Is het een van deze instellingen?",ba_effect_none:"Nee, een andere",ba_effect_operating_mode:"De bedrijfsmodus",ba_effect_circuit_type:"Het type stookkring",ba_told_operating_mode:"Standby en terug wist de twee jaren van de vakantieperiode. Noteer de periode eerst, of kies een andere modus dan Standby.",ba_told_circuit_type:"Hier niet mogelijk: een wijziging van het type zet de stookcurve terug en kan de maximale vertrektemperatuur wijzigen.",ba_start:"Lezen v\xF3\xF3r de wijziging",ba_wait_before:"Wijzig nog niets.",ba_wait_after:"Laat de gewijzigde waarde voorlopig staan.",ba_wait_back:"Laat de teruggezette waarde staan.",ba_progress:"Lezen: {done} van {total} waarden, in totaal ongeveer {n} min.",ba_close:"U kunt deze pagina sluiten: het lezen gaat door.",ba_stop:"Stoppen",ba_again:"Opnieuw beginnen",ba_change:"Wijzig nu de waarde op het apparaat, van {first} naar {next}. Kom daarna hier terug.",ba_changed:"Gewijzigd: lezen",ba_give_up:"Opgeven: het display toont {first}",ba_put_back:"Zet nu {first} terug op het apparaat en start daarna de laatste lezing.",ba_not_back:"De laatste lezing toont nog waarden die van de eerste afwijken, zie hierboven. Bekijk ze op het apparaat en zet ze terug.",ba_is_back:"Teruggezet: lezen (ongeveer {n} min)",ba_confirm:"Het display toont weer {first}: afronden",ba_reread:"{next} staat nog ingesteld: opnieuw lezen",ba_is_candidate:"Veranderd en teruggekomen: kandidaten",ba_is_unread:"Veranderd met uw wijziging",ba_is_moved:"Veranderd en niet teruggekomen",ba_is_later:"Pas bij het terugzetten veranderd",ba_is_own:"Veranderen vanzelf ({n})",ba_candidates:"Een kandidaat veranderde tegelijk met uw instelling. Dat bewijst nog niet dat hij het is.",ba_nothing:"Niets veranderd: geen hier gelezen waarde wijzigde met deze instelling.",ba_silent:"{n} waarden kregen geen antwoord en worden niet vergeleken.",ba_done:"Klaar: de laatste lezing toont de gewijzigde instelling weer op haar eerste waarde.",ba_done_by_hand:"Klaar: u hebt bevestigd dat het display weer {first} toont.",ba_forget:"Verwijderen en opnieuw beginnen",ba_error_interrupted:"De lezing werd door een herstart onderbroken: start ze opnieuw.",ba_error_no_answer:"Het apparaat gaf geen antwoord: start de lezing opnieuw.",ba_error_definitions_changed:"De definities zijn sinds de eerste lezing gewijzigd: de waarden zijn niet meer te vergelijken. Zet de eerste waarde terug en rond daarna af of geef op.",ba_error_trial_open:"Er staat nog een proef open: zet de eerste waarde daarvan terug voordat u een nieuwe begint.",ba_error_write_trial_open:"Hieronder staat een schrijfproef open: die waarde moet eerst opnieuw worden gelezen.",wt_title:"Een schrijfactie proberen",wt_hint:"Home Assistant wijzigt \xE9\xE9n instelling met \xE9\xE9n stap, leest die na een minuut opnieuw en zet daarna de eerste waarde terug. Dat toont of uw apparaat de schrijfactie aanneemt en bewaart.",wt_limits:"Slechts drie instellingen: de normale en de verlaagde ruimtetemperatuur, en de warmwaterinstelling, die nooit wordt verhoogd. Geen instelling van een ketel.",wt_closed:"Schrijven staat uit. Een proef heeft het nodig: het wordt geopend in de opties van de integratie en met de schakelaar Schrijven.",wt_setting:"Instelling",wt_shared:"Deze waarde wordt gedeeld: de proef wijzigt die voor {devices}.",wt_duration:"Eerst ongeveer {n} min lezen, er wordt niets geschreven. Daarna ziet u de waarden en beslist u. De proef zelf duurt ongeveer {m} min, daarna wordt nog {n} min gelezen.",wt_prepare:"Eerst lezen, zonder te schrijven",wt_held:"Huidige waarde: {first}",wt_next:"Waarde die ongeveer een minuut wordt geschreven: {next}",wt_by_hand:"Noteer deze waarde: {first}. Als de proef halverwege stopt, stelt u die zelf in, op het apparaat of op de pagina van deze instelling.",wt_leave:"Kom tijdens de proef niet aan deze instelling en laat de servicetool van de fabrikant losgekoppeld.",wt_confirm:"{next} schrijven, daarna {first} terugzetten",wt_cancel:"Niet proberen",wt_wait_before:"Het apparaat wordt gelezen. Er wordt niets geschreven.",wt_wait_write:"{next} wordt geschreven.",wt_wait_held:"{next} is geschreven. Kijk nu op het display van het apparaat: toont het {next}? De eerste waarde wordt over ongeveer een minuut teruggezet.",wt_wait_back:"{first} wordt teruggezet en na een minuut opnieuw gelezen.",wt_wait_others:"De instelling heeft weer de eerste waarde. De andere instellingen van het apparaat worden gelezen om ze te vergelijken.",wt_wait_again:"De instelling wordt gelezen.",wt_close:"U kunt deze pagina sluiten: de proef gaat door.",wt_is_put_back:"Aangenomen en teruggezet: het apparaat heeft {next} aangenomen, een minuut bewaard en heeft weer {first}.",wt_is_not_taken:"Niet aangenomen: het apparaat heeft nog steeds {first}.",wt_is_changed_again:"Aangenomen en daarna weer gewijzigd: het apparaat heeft {next} aangenomen en heeft zonder Home Assistant weer {first}.",wt_is_refused:"Er is niets geschreven.",wt_is_not_put_back:"Niet teruggezet: het apparaat heeft nog {next}. Stel {first} zelf in.",wt_is_other_value:"Het apparaat heeft {held}: niet de eerste waarde en ook niet die van de proef. Misschien heeft iemand die ingesteld, daarom heeft Home Assistant die niet overschreven.",wt_is_unread:"Het apparaat kan niet meer worden gelezen. Misschien heeft het nog {next}: stel {first} zelf in.",wt_is_interrupted:"De proef is onderbroken. Misschien heeft het apparaat nog {next}, en Home Assistant schrijft niets meer: stel {first} zelf in.",wt_by_owner:"De eerste waarde {first} is daarna opnieuw gelezen.",wt_kept:"U hebt de waarde {held} behouden.",wt_replaced:"{held} was net ervoor ingesteld: Home Assistant heeft het vervangen door {first}.",wt_why:"Reden: {text}",wt_reason_value_changed:"de waarde is gewijzigd nadat u die hebt gezien",wt_reason_trial_unread:"het apparaat heeft niet geantwoord op de laatste lezing v\xF3\xF3r het schrijven",wt_reason_not_offered:"deze instelling kan hier niet meer worden geschreven",wt_reason_writes_disabled:"schrijven staat uit",wt_reason_not_stored:"Home Assistant kon de eerste waarde niet opslaan (schijf vol?)",wt_read:"Ingesteld: opnieuw lezen",wt_keep:"{held} behouden",wt_others_same:"De {n} andere vergeleken instellingen zijn niet gewijzigd.",wt_others_changed:"Andere instellingen zijn tijdens de proef gewijzigd: bekijk ze en zet ze zelf terug als u ze niet hebt gewijzigd.",wt_others_none:"De andere instellingen zijn niet vergeleken.",wt_display:"Toonde het display tijdens de proef {next}?",wt_display_none:"Ik heb niet gekeken",wt_display_yes:"Ja",wt_display_no:"Nee",wt_error_write_trial_open:"Er staat nog een proef open: de eerste waarde moet opnieuw worden gelezen voordat u een nieuwe begint.",wt_error_trial_open:"De proef hierboven staat nog open: zet eerst de eerste waarde daarvan terug.",wt_error_writes_off:"Schrijven staat uit: er is niets geschreven.",wt_error_not_offered:"Met deze instelling is geen proef mogelijk.",wt_error_no_writes_left:"De limiet per uur laat geen ruimte voor de schrijfactie en het terugzetten. Probeer het later opnieuw.",wt_error_expired:"De waarden zijn te lang geleden gelezen: er is niets geschreven. Begin opnieuw.",wt_error_no_trial:"De proef is niet meer in de getoonde toestand: bekijk de pagina opnieuw.",wt_error_no_room:"Geen proef: deze waarde ligt al aan het einde van het bereik.",wt_error_first_not_writable:"Geen proef: Home Assistant zou de huidige waarde niet kunnen terugschrijven, die ligt buiten het bereik of tussen twee stappen.",wt_error_value_unread:"Het apparaat gaf geen stabiele waarde voor deze instelling.",wt_error_bound_unread:"Geen proef: de andere ruimtetemperatuur, die deze begrenst, kon niet worden gelezen.",title:"Weishaupt",menu:"Menu",installation:"Installatie",devices:"Apparaten",more_actions:"Meer acties",nav_boilers:"Ketels",nav_circuits:"Stookkringen",nav_installation:"Installatie",nav_fault_one:"1 fout",nav_faults:"{n} fouten",definitions:"Definities",programs:"Tijdprogramma's",loading:"Laden\u2026",no_installation:"Er is geen Weishaupt-installatie geladen.",unavailable:"ebusd antwoordt niet: de getoonde waarden zijn de laatst gelezen waarden.",bridge_offline:"De Weishaupt2MQTT-bridge is offline: de getoonde waarden zijn de laatst ontvangen waarden.",broker_unavailable:"Home Assistant is niet verbonden met de MQTT-broker: de getoonde waarden zijn de laatst ontvangen waarden.",value:"Waarde",name:"Naam",age:"Gelezen",range:"Bereik",write:"Schrijven",entity:"Entiteit",open:"Openen",comfort:"comfort",regulation:"regeling",read_only:"alleen lezen",not_loaded:"niet beschikbaar: zie Definities",not_listened:"niet gelezen",rows_unread:"{n} niet gelezen waarden",waiting:"wacht op de eerste lezing",not_available:"niet beschikbaar",seconds_ago:"{n} s geleden",minutes_ago:"{n} min geleden",hours_ago:"{n} u geleden",days_ago:"{n} d geleden",passive:"verzonden door het apparaat",experimental:"experimenteel: betekenis niet geverifieerd",clock_offset:"Klokmaster",clock_line:"{label}: {text}",clock_ahead:"{n} s voor",clock_behind:"{n} s achter",clock_on_time:"loopt gelijk",software:"Software",hardware:"Hardware",address:"Busadres",in_use:"In gebruik",source_bundled:"meegeleverd met de integratie",source_file:"bestand naast de configuratie: {file}",refused:"Niet gebruikte bestanden",mismatches:"Verschillen met ebusd",named_from_metadata:"Entiteiten benoemd volgens de definities",not_named:"Entiteiten die op een naam wachten",messages:"Berichten",usable:"{usable} van {messages} door ebusd geladen zoals beschreven",writes:"Schrijven",writes_off:"uitgeschakeld in de opties",switch_on:"schakelaar aan",switch_off:"schakelaar uit",capability:"runtime-checksum: {value}",cap_present:"aanwezig",cap_absent:"afwezig",cap_unknown:"onbekend",cap_not_checked:"niet gecontroleerd",mode_follow:"volgt de draaiende ebusd ({n} bekend)",mode_pinned:"vastgezet ({n} bekend)",per_hour:"{n} van {max} dit uur",ebusd:"ebusd",unknown_addresses:"Antwoordende adressen die geen enkele definitie kent",none:"geen",day_unread:"nog niet gelezen",day_none:"geen tijdvak",editable:"te wijzigen",not_editable:"alleen lezen: niet bewezen beschrijfbaar op dit apparaat",module_here:"Op dit adres antwoordt een uitbreidingsmodule, geen afstandsbedieningseenheid: hier wordt niets geschreven. Wijzig het op de stookkring van de module.",module_not_editable:"alleen lezen: hier antwoordt een uitbreidingsmodule",boiler_never_written:"niet geschreven: instelling van een ketel",boiler:"Ketelinstelling",boiler_writes_disabled:"schrijven naar ketels staat uit in de bridge",boiler_writes_blocked:"de bridge schrijft naar geen enkele ketel: zie Instellingen \u2192 Reparaties",boiler_note:"Instelling van de ketel, door dit project niet op een echte ketel geprobeerd: de bridge schrijft die alleen als de brander uit is (anders geweigerd) en controleert die, ongeveer drie minuten. U bevestigt de wijziging eerst.",boiler_note_tried:"Instelling van de ketel, op \xE9\xE9n echte ketel geprobeerd en teruggezet: de bridge schrijft die alleen als de brander uit is (anders geweigerd) en controleert die, ongeveer drie minuten. U bevestigt de wijziging eerst.",boiler_note_family:"Instelling van de ketel, nooit op een echte ketel geprobeerd; andere van dit type wel, en teruggezet: de bridge schrijft die alleen als de brander uit is (anders geweigerd) en controleert die, ongeveer drie minuten. U bevestigt de wijziging eerst.",writing_boiler:"Er wordt naar de ketel geschreven: ongeveer drie minuten. U kunt deze pagina verlaten; het logboek toont het resultaat.",confirm_boiler:"Naar de ketel schrijven",module_reason:"op dit adres antwoordt een uitbreidingsmodule, geen afstandsbedieningseenheid",not_read_program:"niet beschikbaar: zie Definities",program_not_listened:"\xE9\xE9n keer gelezen: volg het om het actueel te houden",write_hint:"Wijzigen schrijft een nieuwe waarde, als de schrijfschakelaar aan staat. Comfort: meteen geschreven; regeling: na een bevestiging.",description:"Beschrijving",no_sensor:"geen voeler",setting_off:"uit",kept:"behouden van v\xF3\xF3r de herlading, wordt binnenkort opnieuw gelezen",through:"via {circuit}",read_now:"Nu lezen",read_program:"Lezen ({s} s)",read_cost:"ongeveer {s} s, \xE9\xE9n keer gelezen",read_queued:"{n} aanvragen in de wachtrij; het raster vult zich naarmate ze beantwoord worden",readable:"{usable} van {readable} leesbare berichten door ebusd geladen zoals beschreven",not_usable:"Niet gelezen berichten",reason_write_only:"alleen schrijven",reason_device_absent:"apparaat niet op de bus",absent_circuit:"{circuit}: {n} berichten, apparaat niet op de bus",reason_mismatch:"niet geladen zoals beschreven",reason_superseded:"gedecodeerd door het eigen bericht van het apparaat",reason_not_established:"manager en ketel op \xE9\xE9n bus: niet vastgesteld",reason_experimental:"experimentele uitlezing: alleen met de experimentele uitlezingen van de bridge",reason_other:"niet gelezen",disabled:"uitgeschakeld",reloading:"De integratie werd herladen: opnieuw laden\u2026",read_only_settings:"Instellingen die alleen leesbaar blijven",edit:"Wijzigen",write_now:"Schrijven",cancel:"Annuleren",confirm:"Naar de regelaar schrijven",confirm_clock:"De tijd versturen",confirm_title:"Bevestigen: {setting} \u2014 {device}",current:"Huidige waarde",new_value:"Nieuwe waarde",allowed:"Toegelaten",path:"Geschreven naar busadres {address}, register {register}, vanaf bronadres {source} ({source_text}). Direct daarna teruggelezen.",path_short:"busadres {address}, register {register}, vanaf {source}",technical:"Technische details",regulation_note:"Deze instelling wijzigt hoe de verwarming geregeld wordt: ze wordt geschreven na uw bevestiging.",comfort_note:"Comfortinstelling: meteen geschreven en teruggelezen.",writing:"Schrijven\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Niet geschreven: {message}",not_offered_writes_disabled:"schrijven is niet ingeschakeld in de opties",not_offered:"niet aangeboden op deze installatie: {reason}",not_offered_here:"niet aangeboden op deze installatie",switch_off_hint:"De schrijfschakelaar staat uit: zet hem aan om te schrijven.",edit_days:"Bewerken",write_days:"De gewijzigde dagen schrijven",discard:"Wijzigingen verwerpen",leave_unwritten:"Niet geschreven wijzigingen gaan verloren: {programs}. Toch verlaten?",copy_to:"Kopi\xEBren naar",copy:"Kopi\xEBren",cost:"{days} dagen gewijzigd: tot {writes} schrijfbewerkingen (alleen gewijzigde tijdvensters worden geschreven); {used} van {max} dit uur",cost_one:"1 dag gewijzigd: tot {writes} schrijfbewerkingen (alleen gewijzigde tijdvensters worden geschreven); {used} van {max} dit uur",interrupted:"geen antwoord van Home Assistant (verbinding onderbroken): de schrijfbewerking is misschien wel, misschien niet verstuurd; controleer de teruggelezen waarde",drag_hint:"Typ de tijdvakken, of sleep over de balk om er een toe te voegen in kwartieren; een klik op een tijdvak verwijdert het.",day_format:"gebruik HH:MM-HH:MM, tot drie tijdvakken, of -",day_quarter:"tijden moeten kwartieren zijn, van 00:00 tot 24:00",day_order:"een tijdvak moet na zijn begin eindigen",day_too_many:"hoogstens drie tijdvakken",day_overlap:"tijdvakken mogen niet overlappen",set_clock:"De klok instellen",options:"Opties",clock_confirm:"Zal de tijd van Home Assistant versturen op seconde 00 van de minuut ({send_at}), naar busadres fe vanaf bronadres 31. Als er bij het bevestigen minder dan ongeveer {lead} s over is, wordt de minuut erna gebruikt. Als de bus niet binnen {late} s na seconde 00 vrij is, wordt er niets verstuurd.",clock_sent:"{requested} verstuurd ({frame}): {result}",clock_current:"Klokmaster nu: {current}",col_device:"Apparaat",col_menu:"Menu",col_label:"Instelling",col_value:"Waarde",col_unit:"Eenheid",col_range:"Bereik (stap) of keuzes",col_writable:"Beschrijfbaar",col_code:"Fabrikantcode",col_scheme:"Codeschema",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Sorteren op fabrikantcode",report_codes:"Fabrikantcodes: {schemes}.",report:"Afdrukbaar rapport",export_csv:"CSV exporteren",report_title:"Instellingen van de installatie",report_subtitle:"{date} \xB7 definities {version} \xB7 gelezen door de Weishaupt-integratie van Home Assistant",report_no_factory:"Fabriekswaarden: de definities bevatten ze nog niet. Een lege waarde werd niet gelezen toen het rapport werd opgesteld.",report_blocked:"De browser heeft het rapportvenster geblokkeerd: sta pop-ups toe voor Home Assistant en probeer het opnieuw.",faults:"Fouten",fault_history:"Foutgeheugen",fault_counters:"Foutentellers",fault_log:"Foutenhistoriek van de cascademanager (geselecteerde vermelding)",fault_code:"Code",fault_text:"Tekst",fault_slot:"Plaats",fault_values:"Waarden die ermee opgeslagen zijn",fault_number:"Fout",fault_count:"Aantal",fault_none:"geen fout opgeslagen",fault_unordered:"Volgorde onbekend: de schrijfwijzer naar de laatste vermelding wordt niet gelezen.",fault_no_time:"De ketel slaat bij een vermelding geen tijd op.",fault_log_fields:"Vermelding {id}: code {code}, type {type}, foutbron {device}, {time}",fault_log_hint:"De bedieningseenheid van de cascademanager selecteert de getoonde vermelding; een andere selecteren is een schrijfbewerking, die het paneel niet uitvoert.",faults_unread:"{n} van deze waarden zijn nog niet gelezen.",faults_read_once:"E\xE9n keer gelezen: niet actueel gehouden.",read_nothing:"Niets te lezen: deze waarden worden al gevolgd of zijn onderweg.",card_name:"Weishaupt-tijdprogramma",card_description:"Het weekraster van \xE9\xE9n tijdprogramma van een Weishaupt-regelaar.",card_no_entity:"Kies een programmasensor van de Weishaupt-integratie in de instellingen van de kaart.",card_missing:"{entity} bestaat niet, of is uitgeschakeld: schakel deze in via Instellingen \u2192 Entiteiten (programmasensoren worden uitgeschakeld aangemaakt).",card_unavailable:"{entity} is niet beschikbaar: ebusd of de regelaar antwoordt niet.",card_unread:"nog niet gelezen",card_editor_entity:"Programmasensor",card_editor_title:"Titel (optioneel)",card_editor_today:"Vandaag markeren",card_editor_hint:"Programmasensoren worden uitgeschakeld aangemaakt: een programma dat hier niet vermeld staat, schakelt u in via Instellingen \u2192 Entiteiten.",card_edit:"Bewerken",card_edited_on:"Gelezen uit het geheugen van {device}: wijzig dit programma daar.",edited_on_program:"Gelezen uit het geheugen van {device}: wijzig {program} van {device}; een wijziging die hierheen gestuurd wordt, zou bevestigd worden en verloren gaan.",edited_on_setting:"bijgehouden door {device}: daar wijzigen",shared_setting:"gedeeld met {device}",shared_setting_note:"Deze instelling is die van {device}: ze wordt daar geschreven, en beide circuits veranderen.",stored_only_badge:"alleen opgeslagen",stored_only_note:"Alleen in dit apparaat opgeslagen: niet gevolgd door de installatie (warm water volgt de cascademanager).",card_type_hint:"Typ tot drie tijdvakken per dag, HH:MM-HH:MM, of - voor geen; alleen gewijzigde dagen worden geschreven.",card_edit_admin:"Dagen worden gewijzigd door beheerders, hier of in het Weishaupt-paneel.",card_not_writable:"Dit programma is op zijn apparaat niet bewezen beschrijfbaar: alleen lezen.",card_writing_day:"{day}: schrijven\u2026",card_written_day:"{day}: geschreven en teruggelezen",card_failed_day:"{day}: niet geschreven: {message}",card_no_switch:"Schrijven is niet ingeschakeld in de opties van de integratie.",read_queued_one:"1 lezing gevraagd (ongeveer {s} s).",read_queued_n:"{n} lezingen gevraagd (ongeveer {s} s).",read_after_first_pass:"Ze komen na de eerste ronde die op een start volgt: nog {n} lezingen te gaan, {wait}.",read_after_queue:"Ze komen na {n} lezingen die al te gaan zijn, {wait}.",about_s:"ongeveer {n} s",about_min:"ongeveer {n} min",read_scope_menu:"Dit menu \xE9\xE9n keer lezen",read_scope_device:"Dit apparaat \xE9\xE9n keer lezen",read_scope_all:"Alles \xE9\xE9n keer lezen",read_scope_hint:"Leest de waarden die niet gevolgd worden \xE9\xE9n keer, na de regelmatig gelezen waarden.",read_price_one:"1 lezing, {time}.",read_price_n:"{n} lezingen, {time}.",read_start:"Starten",read_stop:"Stoppen",dismiss:"Sluiten",job_running:"Bezig met lezen: {done} van {total} aangevraagd, {read} met een waarde.",job_done:"E\xE9n keer gelezen: {read} van {total} met een waarde. Niet actueel gehouden: volg een rij om ze bij te houden.",job_stopped:"Gestopt: {done} van {total} aangevraagd, {stopped} ingetrokken.",job_reload:"De integratie werd herladen: de nog niet aangevraagde lezingen zijn vervallen.",bridge_scope_hint:"Leest nu al deze waarden, gevolgd of niet, na elkaar.",bridge_job_done:"Nu door de bridge gelezen: {read} van {total} met een waarde.",bridge_no_answer:"De bridge antwoordde niet op tijd voor {n} ervan.",bridge_not_read:"Niet gelezen door de bridge:",bridge_unexplained:"{n} niet gelezen: deze bridge zegt niet waarom (weishaupt2mqtt v\xF3\xF3r 0.2.0).",bridge_reason_read_failed:"geen geldige waarde van het apparaat",bridge_reason_unknown_message:"geen bericht van de definities van de bridge",bridge_reason_invalid_payload:"geen berichtnaam die de bridge aanneemt",read_once:"\xE9\xE9n keer gelezen",follow:"Volgen",follow_all:"Alles volgen",follow_none:"Niets volgen",follow_blocked:"uitgeschakeld door zijn apparaat",follow_pending:"{n} wijzigingen toe te passen: {enable} te volgen, {disable} niet meer te volgen.",follow_reload:"Home Assistant herlaadt de integratie ongeveer {s} s later: het paneel herlaadt mee, en lopende lezingen stoppen.",follow_defaults_off:"{n} ervan worden standaard gevolgd (actuele waarden, toestanden, tellers): uitgeschakeld worden ze niet meer gelezen, stopt hun geschiedenis, en vinden dashboards of automatiseringen die ze gebruiken ze niet meer.",follow_apply:"Toepassen",follow_discard:"Verwerpen",follow_done:"{enabled} ingeschakeld, {disabled} uitgeschakeld.",follow_reload_soon:"Home Assistant herlaadt de integratie over ongeveer {s} s.",follow_refused:"{n} niet gewijzigd: uitgeschakeld door hun apparaat of configuratie-item, of niet van deze integratie.",writes_pill_on:"Schrijven: aan ({n}/{max})",writes_pill_off:"Schrijven: vergrendeld",open_switch:"Schrijfschakelaar openen",items_count:"{n} items",items_count_one:"1 item",fault_hide_zero:"Tellers op nul verbergen ({n})",fault_all_zero:"Alle gelezen tellers staan op 0.",copy_all:"elke dag",copy_weekdays:"maandag \u2013 vrijdag",copy_weekend:"zaterdag, zondag",search_placeholder:"Instelling, sensor, code, sleutel zoeken\u2026",search:"Zoeken",search_clear:"Wissen",filter_all:"Alle",filter_writable:"Beschrijfbaar",filter_followed:"Gevolgd",filter_unread:"Niet gelezen",search_results:"{n} overeenkomende rijen",search_results_one:"1 overeenkomende rij",search_empty:"Geen enkele rij komt overeen met deze zoekopdracht.",bar_remove_hint:"{range} \u2014 klik om te verwijderen",clear_day:"Wissen",follow_details:"Details tonen ({n})",overview:"Overzicht",ov_title:"Overzicht van de installatie",ov_boiler:"Ketel {n}",ov_oil_boiler:"Stookoliecondensatieketel",ov_system:"Systeem",ov_running:"in bedrijf",ov_stopped:"uit",ov_running_of:"{n} van {total} in bedrijf",ov_silent:"({n} niet gelezen)",ov_outside:"Buiten",ov_flow:"Vertrek",ov_set:"gewenst {value}",ov_state:"Toestand",ov_output:"Vermogen",ov_room_temp:"Ruimte",ov_flow_set:"Gewenst vertrek",ov_pump:"Pomp",ov_hot_water:"Warm water",ov_circuit:"Stookkring",ov_room:"Afstandsbedieningseenheid",ov_empty:"Nog niets te tonen: open een apparaat en vink Volgen aan bij de waarden die hier moeten staan.",ov_faults:"Actieve fouten",ov_fault_unknown:"Onbekend: er wordt op dit moment geen waarde gelezen die een fout meldt.",ov_fault_bit:"fout gemeld",ov_fault_code:"fout {code}",ov_faults_last:"(laatst bekend: {n})",ov_last_faults:"Laatst bekende fouten",ov_last_faults_note:"Niet per se actueel: ontvangen voordat de verbinding wegviel.",fault_banner:"Fout op {device}: {fault}",fault_banner_more:"en nog {n}",fault_banner_open:"Fouttabellen",fault_banner_value:"De waarde tonen",inst_card_name:"Weishaupt-installatie",inst_card_description:"De ketels, het systeem, warm water, stookkringen en actieve fouten in \xE9\xE9n oogopslag, alleen lezen.",inst_card_empty:"Er wordt geen waarde van de Weishaupt-integratie getoond: haar entiteiten zijn uitgeschakeld of niet geladen.",inst_card_gone:"De voor deze kaart gekozen installatie bestaat niet meer: kies een andere in de editor van de kaart.",inst_card_unavailable:"De installatie antwoordt momenteel niet: haar waarden komen vanzelf terug.",inst_card_sections:"Getoonde vakken",inst_card_every:"Alle installaties",inst_card_faults:"Actieve fouten",flow_card_name:"Weishaupt-installatieschema",flow_card_description:"De installatie als hydraulisch schema met de actuele waarden: ketels, scheiding, verwarmingskringen, warm water. Alleen lezen.",flow_card_editor_note:"De tekening volgt uit de apparaten en voelers van de installatie. Wat de bus niet vertelt, wordt hieronder aangegeven; alleen de tekening verandert, er wordt niets naar de installatie gestuurd.",flow_boilers:"Ketels:",flow_supply:"aanvoer",flow_return:"retour",flow_primary:"primair",flow_secondary:"secundair",flow_plate_exchanger:"Platenwisselaar",flow_low_loss_header:"Open verdeler",flow_circuit:"Kring {n}",flow_direct:"direct",flow_mixed:"mengklep",flow_valve_opening:"mengklep opent",flow_valve_closing:"mengklep sluit",flow_valve_idle:"mengklep in rust",flow_legend_idle:"niet in bedrijf: vervaagd",flow_circulation:"Circulatie",flow_none:"Geen",flow_ed_corrected:"met de hand ingesteld",flow_ed_separation:"Hydraulische scheiding",flow_ed_detected:"Gedetecteerd: {value}",flow_ed_circuits:"Verwarmingskringen en warm water",flow_ed_name:"Naam",flow_ed_emitter:"Verwarmt",flow_emitter_unknown:"Niet aangegeven",flow_emitter_radiator:"Radiatoren",flow_emitter_floor:"Vloerverwarming",flow_ed_hidden:"Niet tekenen (niet aangesloten)",flow_ed_outputs:"Andere uitgangen van de systeemmanager",flow_ed_outputs_note:"De bus vertelt waarop een uitgang is ingesteld, niet wat erop is aangesloten: een uitgang wordt getekend zodra zijn plaats is aangegeven.",flow_ed_set_to:"Ingesteld op: {value}",flow_ed_place:"Plaats",flow_place_none:"Niet getekend",flow_place_boilers_flow:"Ketelzijde, aanvoer",flow_place_boilers_return:"Ketelzijde, retour",flow_place_circuits_flow:"Kringzijde, aanvoer",flow_place_circuits_return:"Kringzijde, retour",flow_place_hot_water:"Warmwatercirculatie",journal:"Schrijflogboek",journal_hint:"Elke wijziging die vanuit Home Assistant gevraagd werd, bewaard over herstarts heen (de {n} nieuwste).",journal_empty:"Nog geen wijziging geschreven.",journal_time:"Tijd",journal_user:"Gebruiker",journal_what:"Instelling",journal_change:"Voor \u2192 na",journal_read_back:"Teruggelezen",journal_result:"Resultaat",journal_frames:"Telegrammen",journal_refresh:"Vernieuwen",copy_program:"Naar een ander programma kopi\xEBren",copy_program_to:"Deze week kopi\xEBren naar",copy_before:"Nu",copy_after:"Na het kopi\xEBren",copy_same:"ongewijzigd",copy_nothing:"De twee programma's zijn al gelijk: niets te schrijven.",copy_over_limit:"Deze kopie kan {writes} schrijfbewerkingen vergen en er blijven er {left} van {max} over dit uur: er wordt niets geschreven. Probeer het later opnieuw, of kopieer minder dagen door het programma te bewerken.",copy_write:"{n} dagen schrijven",copy_write_one:"1 dag schrijven",snapshots:"Momentopnamen van de instellingen",logger:"Datalogger",logger_intro:"De waarden van een apparaat in de tijd, uit de geschiedenis van Home Assistant. Ze worden standaard elke 5 minuten gelezen: dit toont trends, geen ontstekingsvolgorde.",logger_device:"Apparaat",logger_presets:"Voorinstellingen",preset_gas_boiler:"Gasketel",preset_oil_boiler:"Stookoliecondensatieketel WTC-OB",preset_heating_circuit:"Stookkring",logger_series:"Waarden",logger_onoff:"Aan / uit",logger_clear:"Geen",logger_period:"Periode",logger_1h:"1 u",logger_6h:"6 u",logger_24h:"24 u",logger_7d:"7 dagen",logger_custom:"Aangepast",logger_from:"Van",logger_to:"Tot",logger_custom_invalid:"Kies een begin en een later einde.",logger_refresh:"Vernieuwen",logger_csv:"Exporteren als CSV",logger_choose:"Kies een voorinstelling of waarden om te tekenen.",logger_no_channels:"Nog geen apparaat heeft een gevolgde sensor met geschiedenis: volg er enkele in de tabellen van de apparaten.",logger_no_recorder:"De geschiedenis van Home Assistant antwoordt niet (geen recorder?): er is niets te tekenen.",logger_no_data:"Geen geschiedenis in deze periode voor: {names}.",logger_gap:"geen gegevens",logger_hourly:"Over meer dan twee dagen zijn getallen de uurgemiddelden van de langetermijnstatistieken van Home Assistant, waar die worden bijgehouden; aan/uit-toestanden en sensoren zonder statistieken komen uit de geschiedenis.",logger_hide_hint:"Klik op een waarde in de legenda om ze te verbergen of te tonen.",logger_time:"Tijd",logger_onoff_unit:"aan = 1",logger_hourly_mean:"uurgemiddelde",logger_on:"aan",logger_off:"uit",snapshots_hint:"Een momentopname bewaart de instellingen zoals ze nu gelezen zijn ({read} van {total} gelezen), om ze later te vergelijken met de installatie of een andere momentopname. Een niet gelezen instelling zit er niet in: lees de apparaten eerst \xE9\xE9n keer voor een volledige momentopname.",snapshot_name:"Naam",snapshot_take:"Een momentopname van {n} instellingen maken",snapshots_empty:"Nog geen momentopname.",snapshot_count:"Instellingen",snapshot_actions:"Acties",snapshot_compare:"Vergelijken",snapshot_delete:"Verwijderen",snapshot_delete_confirm:"Definitief verwijderen",snapshot_comparing:"{name} vergeleken met",snapshot_with:"Vergeleken met",snapshot_now:"nu",snapshot_now_column:"Nu",snapshot_now_hint:"Nu: de waarden die het paneel gelezen heeft, zoals getoond in zijn tabellen.",snapshot_differences:"{n} instellingen verschillen.",snapshot_differences_one:"1 instelling verschilt.",snapshot_same:"Geen enkele instelling verschilt onder die welke in beide gelezen zijn.",snapshot_absent:"zit er niet in",snapshot_too_many:"Er worden {max} momentopnamen bewaard: verwijder er een voordat u een nieuwe maakt.",snapshot_not_found:"Deze momentopname bestaat niet meer: ze werd intussen verwijderd.",spark_title:"Laatste 24 uur: {min} tot {max}. De geschiedenis openen.",curve_status_proposed:"voorgesteld",curve_status_accepted:"aanvaard",curve_slope_chart:"Steilheid {slope} ligt buiten de op de bus vastgestelde steilheden ({low} tot {high}): deze curve steunt op het diagram van de fabrikant.",curve_slope_beyond_chart:"Steilheid {slope} ligt buiten de op de bus vastgestelde steilheden ({low} tot {high}) en buiten die welke het diagram van de fabrikant tekent ({chartLow} tot {chartHigh}): alleen het op de bus gelezen bereik van buitentemperaturen wordt getekend, met de doorgetrokken formule (gestippeld).",curve_preview_of:"Voorbeeld: {name}",curve_title:"Stookcurve",curve_intro:"Gewenste vertrektemperatuur tegenover de buitentemperatuur gemengd, volgens de formule van de definities ({status}). De formule is empirisch: vergelijk ze met wat de afstandsbedieningseenheid verzendt.",curve_established:"vastgesteld met uitlezingen van de bus",curve_chart_only:"alleen uit het diagram van de fabrikant",curve_now:"Nu",curve_point:"Nu: {outside} buiten, de afstandsbedieningseenheid verzendt {published}.",curve_gap:"De formule geeft {computed} bij de actuele gewenste ruimtetemperatuur ({room}), {difference} K verschil met wat de afstandsbedieningseenheid verzendt.",curve_agrees:"De formule geeft {computed}: hoogstens 0,5 K verschil met wat de afstandsbedieningseenheid verzendt.",curve_missing:"Nog niet gelezen: {inputs}.",curve_none:"Geen deel van deze curve valt binnen de bereiken van de formule (steilheid {slope}): er wordt niets getekend.",curve_preview_line:"Voorbeeld, er wordt niets geschreven: bij {outside} buiten geeft de formule nu {before} en met deze waarde {after}.",curve_preview_drawn:"Het voorbeeld is getekend in de stookcurve hierboven.",curve_step:"Bij de overgang over steilheid 10 toont het diagram van de fabrikant een sprong van ongeveer 7 K; of de afstandsbedieningseenheid die maakt, is niet vastgesteld.",curve_not_clamped:"Niet begrensd op de minimale vertrektemperatuur (stippellijn): de afstandsbedieningseenheid verzendt gewenste waarden eronder.",curve_assumed:"aangenomen: de formule doorgetrokken, noch op de bus gelezen noch in het diagram van de fabrikant",curve_unestablished_area:"gearceerd: niet vastgesteld (zie hieronder)",curve_ne_title:"Wat de formule niet vaststelt ({n})",curve_ne_x_beyond_established:"Buitentemperaturen voorbij die op de bus gelezen: de gestreepte delen volgen het diagram van de fabrikant, afgelezen op ongeveer \xB11 K.",curve_ne_slope_scaling:"Andere steilheden dan {low} tot {high}: hoe de curve met de steilheid verandert, steunt op het diagram van de fabrikant; zo'n curve wordt dus nooit doorgetrokken getekend.",curve_ne_jump_slope_9_5_to_10:"De sprong van ongeveer 7 K tussen steilheid 9,5 en 10 staat in het diagram van de fabrikant, maar geen stookkring werd onder 10 gelezen: bij een steilheid tot 10 kan de curve overal in de gearceerde band liggen.",curve_ne_circuit_type:"Andere stookkringtypes dan radiator 60 en radiator 70 (vloer, convector, universeel) werden niet gezien.",curve_ne_changeover:"De zomer-/winteromschakeling werd nooit bereikt: of en hoe de afstandsbedieningseenheid erboven stopt met verwarmen (gearceerd, warmere kant), is niet bekend.",curve_ne_flow_max:"Of de verzonden gewenste waarde begrensd wordt op de maximale vertrektemperatuur (erboven gearceerd): de geziene waarden bleven eronder.",curve_ne_room_influence:"Het effect van de ruimte-invloed: die stond uit op elke gelezen afstandsbedieningseenheid.",curve_ne_module_and_manager_curves:"De eigen curves van de uitbreidingsmodules en de cascademanager: met een afstandsbedieningseenheid volgen ze haar gewenste waarde.",curve_ne_mixing_ratio:"Hoe de actuele en de gemiddelde buitentemperatuur per gebouwtype samengevoegd worden tot de waarde \u201Cbuitentemperatuur gemengd\u201D."}},ie={en:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],fr:["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"],de:["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],nl:["Maandag","Dinsdag","Woensdag","Donderdag","Vrijdag","Zaterdag","Zondag"],pl:["Poniedzia\u0142ek","Wtorek","\u015Aroda","Czwartek","Pi\u0105tek","Sobota","Niedziela"],it:["Luned\xEC","Marted\xEC","Mercoled\xEC","Gioved\xEC","Venerd\xEC","Sabato","Domenica"]},xr={en:"en-GB",fr:"fr-FR",de:"de-DE",nl:"nl-NL",pl:"pl-PL",it:"it-IT"},Sr=["pl","it"];function ye(i){return xr[i]??xr.en}function Le(i){let r=(i??"en").split("-")[0];return r in te||Sr.includes(r)?r:"en"}function o(i,r,e={}){return(te[i]?.[r]??te.en[r]??r).replace(/\{(\w+)\}/g,(n,s)=>String(e[s]??`{${s}}`))}function T(i,r){return i?i[r]??i.en??Object.values(i)[0]??"":""}var ze="-";var Hi=["write_failed","write_unknown","no_read_back","boiler_doubtful","boiler_state_unreadable","boiler_write_running","boiler_busy","boiler_fault","boiler_dhw","boiler_status_unknown","boiler_check_byte","boiler_store_differs","boiler_damper"];function Er(i,r,e,t){return r&&Hi.includes(r)?t?`${t}: ${e}`:e:t?o(i,"card_failed_day",{day:t,message:e}):o(i,"not_written",{message:e})}function Te(i,r){let e=Number(r);return r===""||!Number.isFinite(e)?!1:i.absent!==null&&i.absent!==void 0&&e===i.absent?!0:i.absent_below!==null&&i.absent_below!==void 0&&e<i.absent_below}function Ne(i,r){let e=Number(r);return r!==""&&Number.isFinite(e)&&i.off!==null&&i.off!==void 0&&e===i.off}function lt(i,r){return/^-?\d+\.\d+$/.test(i)&&r!=="en"?i.replace(".",","):i}function _e(i,r){return r==="en"||!/^-?\d+\.\d+(?![\d.])/.test(i)?i:i.replace(/(^|[^\d.])(\d+)\.(\d+)(?![\d.])/g,"$1$2,$3")}function Re(i,r,e){if(!r)return null;let t=r.values[i.index];if(t===void 0)return null;if(t===ze)return o(e,"not_available");if(Te(i,t))return o(e,"no_sensor");if(Ne(i,t))return o(e,"setting_off");if(i.values){let s=i.values[t];return s?T(s,e):r.fault?.index===i.index?r.fault.text:t}let n=lt(t,e);return i.unit?`${n} ${i.unit}`:n}function Ar(i,r){let e=t=>t.split(" (")[0].trim().toLowerCase();return!i||e(i)===e(r)}function de(i,r){for(let e of i.messages??[i.message]){let t=r[e];if(t)return t}return null}function jr(i,r){let e=new Map,t=[];for(let n of i)if(n.reason==="device_absent"){let s=n.key.split("/")[0];e.set(s,(e.get(s)??0)+1)}else t.push(`${n.key}: ${o(r,`reason_${n.reason}`)}`);for(let[n,s]of e)t.push(o(r,"absent_circuit",{circuit:n,n:s}));return t}function gn(i,r){let e=r?.values[i.index];if(e===void 0||e===""||e===ze||Ne(i,e))return"";let t=i.writable?.options;if(t){let n=t.find(s=>s.name===e);return n?String(n.raw):""}return Number.isNaN(Number(e))?"":e}function dt(i){return i.read?!i.entity_id&&!i.passive?"not_listened":"waiting":"not_loaded"}var Ni=3;function Dr(i,r,e=()=>!1){let t=s=>de(s,r)===null&&dt(s)!=="waiting"&&!s.writable?.offered&&!e(s),n=i.filter(t);return n.length<Ni||n.length===i.length?{shown:i,folded:[]}:{shown:i.filter(s=>!t(s)),folded:n}}function Cr(i,r){let e=Math.max(0,Math.round(i));return e<90?o(r,"seconds_ago",{n:e}):e<90*60?o(r,"minutes_ago",{n:Math.round(e/60)}):e<36*3600?o(r,"hours_ago",{n:Math.round(e/3600)}):o(r,"days_ago",{n:Math.round(e/86400)})}function re(i,r){return new Intl.NumberFormat(ye(r),{maximumFractionDigits:3,useGrouping:!1}).format(i).replace("-","\u2212")}function Mr(i,r,e){if(!i||i.min==null&&i.max==null)return"";let t=s=>s==null?"\u2026":re(s,e),n=`${t(i.min)} \u2026 ${t(i.max)}${r?` ${r}`:""}`;return i.step?`${n} (${re(i.step,e)})`:n}function mn(i,r="en"){return i.values||i.writable?.options?"":Mr(i.range,i.unit,r)}var Lr=3,hn=15;function Ie(i){let r=i.trim();if(r===""||r==="-")return{ranges:[]};let e=[];for(let t of r.split(",")){let n=/^\s*(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\s*$/.exec(t);if(!n)return{error:"day_format"};let[s,a,l,u]=n.slice(1).map(Number),d=s*60+a,h=l*60+u;if([a,u].some(_=>_%hn)||d>1440||h>1440||a>45||u>45)return{error:"day_quarter"};if(d>=h)return{error:"day_order"};e.push([d,h])}if(e.length>Lr)return{error:"day_too_many"};e.sort((t,n)=>t[0]-n[0]);for(let t=1;t<e.length;t++)if(e[t][0]<e[t-1][1])return{error:"day_overlap"};return{ranges:e}}function He(i){let r=Math.floor(i/60),e=i%60;return`${String(r).padStart(2,"0")}:${String(e).padStart(2,"0")}`}function Pe(i){return i.length?i.map(([r,e])=>`${He(r)}-${He(e)}`).join(", "):"-"}function Ct(i,r){let e=s=>Math.round(Math.min(1,Math.max(0,s))*1440/hn)*hn,t=Math.min(e(i),e(r)),n=Math.max(e(i),e(r));return n===t&&(n=Math.min(1440,t+60)),[t,n]}function Hr(i,r,e){let[t,n]=Ct(r,e),s=[];for(let[l,u]of i)l<=n&&u>=t?(t=Math.min(t,l),n=Math.max(n,u)):s.push([l,u]);let a=[...s,[t,n]].sort((l,u)=>l[0]-u[0]);return a.length>Lr?null:a}function zr(i){let[r,e]=i.split(":").map(t=>Number(t));return r*60+(e||0)}function Nr(i){return i.map(([r,e])=>{let t=zr(r),n=zr(e);return{left:t/1440*100,width:Math.max(0,n-t)/1440*100,text:`${r}-${e}`}})}function Mt(i){let r=[],e=(t,n)=>{for(let s of i.filter(a=>a.parent===t))r.push([s,n]),e(s.id,n+1)};e("",0);for(let t of i)r.some(([n])=>n.id===t.id)||r.push([t,0]);return r}function ct(i,r,e){let t=[];for(let n of i.devices){let s=new Map(n.menus.map(d=>[d.id,d])),a=d=>{let h=[];for(let _=s.get(d);_;_=s.get(_.parent))h.unshift(T(_.label,e));return h.join(" \u203A ")},l=new Map(Mt(n.menus).map(([d],h)=>[d.id,h])),u=n.rows.filter(d=>d.kind==="setting").sort((d,h)=>(l.get(d.menu)??999)-(l.get(h.menu)??999));for(let d of u){let h=de(d,r),_=h?.values[d.index],g,f=d.values?"":d.unit??"";_!==void 0&&(Te(d,_)||Ne(d,_))?(g=Re(d,h,e),f=""):_===void 0?g=o(e,dt(d)):_===ze?g=o(e,"not_available"):g=d.values&&T(d.values[_],e)||_;let v=d.values||d.writable?.options,S=d.writable?.minimum!=null?{min:d.writable.minimum,max:d.writable.maximum,step:d.writable.step}:d.range,w=(d.writable?.options??[]).map(D=>T(D.label,e)),j=w.length?d.type==="TTQ"?`${w[0]} \u2026 ${w[w.length-1]}`:w.join(", "):d.values?Object.values(d.values).map(D=>T(D,e)).join(", "):"";t.push({key:d.key,raw:_===void 0||_===ze?null:_,device:T(n.label,e),menu:a(d.menu),label:T(d.label,e),value:g,unit:f,range:v?j:Mr(S,null,e),writable:d.writable?o(e,d.writable.risk):o(e,"read_only"),code:vn(d),scheme:[...new Set((d.vendor_codes??[]).map(D=>_n(D,e)))].join(", ")})}}return t}var Pr=["device","menu","label","value","unit","range","writable","code","scheme"],Tr=["menu","label","code","value","unit","range","writable"];function Pi(i){return Pr.map(r=>o(i,`col_${r}`))}function Or(i,r){return fn([Pi(r),...i.map(e=>Pr.map(t=>e[t]))],r)}function fn(i,r){let e=r==="en"?",":";",t=n=>n.includes(e)||/["\n\r]/.test(n)?`"${n.replace(/"/g,'""')}"`:n;return"\uFEFF"+i.map(n=>n.map(t).join(e)).join(`\r
`)+`\r
`}function Se(i){return i.replace(/[&<>"']/g,r=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[r])}function Fr(i,r,e){let t=[...new Set(i.map(a=>a.device))],n=Tr.map(a=>o(r,`col_${a}`)),s=t.map(a=>{let l=i.filter(h=>h.device===a),u=[...new Set(l.flatMap(h=>h.scheme?h.scheme.split(", "):[]))],d=u.length?`<p>${Se(o(r,"report_codes",{schemes:u.join(", ")}))}</p>`:"";return`<section><h2>${Se(a)}</h2><table><thead><tr>${n.map(h=>`<th>${Se(h)}</th>`).join("")}</tr></thead><tbody>${l.map(h=>`<tr>${Tr.map(_=>`<td>${Se(h[_])}</td>`).join("")}</tr>`).join("")}</tbody></table>${d}</section>`});return`<!doctype html><html lang="${r}"><head><meta charset="utf-8"><title>${Se(e.title)}</title>
<style>
@page{size:A4;margin:15mm 12mm}
body{font:10pt system-ui,sans-serif;margin:16px;color:#000;background:#fff}
h1{font-size:15pt;margin:0 0 4px}h2{font-size:12pt;margin:16px 0 6px}p{margin:0 0 8px;color:#333}
table{border-collapse:collapse;width:100%;table-layout:auto}
th,td{border:1px solid #999;padding:4px 7px;text-align:left;vertical-align:top;overflow-wrap:anywhere}
th{background:#eee}thead{display:table-header-group}tfoot{display:table-footer-group}
tr,td,th{break-inside:avoid;page-break-inside:avoid}
@media print{body{margin:0}h2{break-after:avoid;page-break-after:avoid}th{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body><h1>${Se(e.title)}</h1><p>${Se(e.subtitle)}</p>${s.join("")}
<p>${Se(o(r,"report_no_factory"))}</p></body></html>`}function Lt(i,r){if(i.queued===0)return o(r,"read_nothing");let e=o(r,i.queued===1?"read_queued_one":"read_queued_n",{n:i.queued,s:i.seconds});if(i.ahead===0)return e;let t=i.wait>=90?Math.round(i.wait/60):0,n=t?o(r,"about_min",{n:t}):o(r,"about_s",{n:i.wait});return`${e} ${o(r,i.first_pass?"read_after_first_pass":"read_after_queue",{n:i.ahead,wait:n})}`}function Wr(i){return i.getHours()*60+i.getMinutes()}function qr(i){return(i.getDay()+6)%7+1}function Rr(i,r){return i>=90?o(r,"about_min",{n:Math.round(i/60)}):o(r,"about_s",{n:i})}function Vr(i,r){if(i.queued===0)return o(r,"read_nothing");let e=o(r,i.queued===1?"read_price_one":"read_price_n",{n:i.queued,time:Rr(i.seconds,r)});return i.ahead===0?e:`${e} ${o(r,i.first_pass?"read_after_first_pass":"read_after_queue",{n:i.ahead,wait:Rr(i.wait,r)})}`}function bn(i,r){let e=i.not_read!==void 0,t=i.stopped?o(r,"job_stopped",{done:i.done,total:i.total,stopped:i.stopped}):i.ended?o(r,e?"bridge_job_done":"job_done",{read:i.read,total:i.total}):o(r,"job_running",{done:i.done,total:i.total,read:i.read});return i.no_answer&&(t+=` ${o(r,"bridge_no_answer",{n:i.no_answer})}`),t}function Br(i,r,e){if(i.not_read===void 0)return[];if(i.not_read===null){let t=i.done-i.read-(i.no_answer??0);return i.ended&&t>0?[o(e,"bridge_unexplained",{n:t})]:[]}return i.not_read.map(t=>{let n=`bridge_reason_${t.reason}`,s=te.en[n]?o(e,n):[t.reason,t.detail].filter(Boolean).join(": ");return`${r(t.key)??t.key}: ${s}`})}function wn(i,r){let e=new Map(r.filter(a=>!!a&&!a.blocked).map(a=>[a.entity_id,a])),t=[],n=[],s=0;for(let[a,l]of Object.entries(i)){let u=e.get(a);!u||u.enabled===l||(l?t.push(a):(n.push(a),u.default&&(s+=1)))}return{enable:t.sort(),disable:n.sort(),defaultsOff:s}}function Ht(i,r,e){let t={...i};for(let n of r)!n||n.blocked||(n.enabled===e?delete t[n.entity_id]:t[n.entity_id]=e);return t}function ot(i){return i.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function pn(i){return i.replace(/\s+/g,"").toLowerCase()}function Ir(i,r,e){if(i==null)return"-";if(!r)return String(i);let t=T(r.label,e);return r.codes===String(i)?`${i} \u2013 ${t}`:`${i} (${r.codes} \u2013 ${t})`}function vn(i){return(i.vendor_codes??[]).map(r=>r.code).join(", ")}function _n(i,r){let e=T(i.scheme_label,r)||i.scheme;return i.document?o(r,"code_title",{scheme:e,document:i.document}):e}function Ur(i,r){let e=i.vendor_codes??[],t=[...new Set(e.map(n=>_n(n,r)))];return t.length===1?t[0]:e.map(n=>`${n.code}: ${_n(n,r)}`).join(`
`)}function yn(i,r){if(!r)return i;let e=n=>pn(n.vendor_codes?.[0]?.code??""),t=r==="asc"?1:-1;return i.map((n,s)=>({row:n,i:s,k:e(n)})).sort((n,s)=>!n.k||!s.k?(n.k?0:1)-(s.k?0:1)||n.i-s.i:t*n.k.localeCompare(s.k,"en",{numeric:!0})||n.i-s.i).map(n=>n.row)}var Oi=/^[a-z]{1,2}\s*\d+$/;function Kr(i,r,e,t,n){if(e==="writable"&&(!i.writable||i.edited_on&&!i.writable.offered)||e==="followed"&&!i.listened&&!i.follow?.enabled||e==="unread"&&de(i,t)!==null)return!1;let s=ot(r).trim().split(/\s+/).filter(Boolean);if(!s.length)return!0;let a=(i.vendor_codes??[]).map(d=>pn(ot(d.code))),l=pn(ot(r));if(Oi.test(ot(r).trim()))return a.includes(l);if(a.some(d=>d.includes(l)))return!0;let u=ot([T(i.label,n),T(i.description,n),i.key,i.message,i.writable?.register??"",...(i.vendor_codes??[]).map(d=>d.code)].join(" "));return s.every(d=>u.includes(d))}function Gr(i,r){let e=T(i.label,r)||i.key,t=T(i.device,r),n=i.day?` \u2014 ${(ie[r]??ie.en)[i.day-1]??i.day}`:"";return{what:`${t?`${t} \u2014 `:""}${e}${n}`,change:i.before===null?_e(i.after,r):`${_e(i.before,r)} \u2192 ${_e(i.after,r)}`,read_back:_e(i.read_back??"\u2014",r),result:i.result_text,frames:i.frames.join(", ")||"\u2014",user:i.user??"\u2014"}}function ce(i,r){let e=()=>{window.customElements.get(i)||window.customElements.define(i,r)},t=window.customElements.whenDefined?.("home-assistant");e(),t?.then(e).catch(()=>{})}var ut=class extends J{constructor(){super(),this.language="en",this.unread="",this.today=0,this.now=-1,this.caption=""}render(){let r=this.language,e=ie[r]??ie.en,t=this.now>=0?this.now:(()=>{let s=new Date;return s.getHours()*60+s.getMinutes()})(),n=Math.min(100,Math.max(0,t/1440*100));return c`<table>
      ${this.caption?c`<caption class="visually-hidden">${this.caption}</caption>`:p}
      <thead>
        <tr>
          <th scope="col"><span class="visually-hidden">${o(r,"programs")}</span></th>
          <td class="scale" aria-hidden="true">
            ${[0,6,12,18,24].map(s=>c`<span style="left:${s/24*100}%">${s}</span>`)}
          </td>
        </tr>
      </thead>
      <tbody>
        ${e.map((s,a)=>{let l=this.days?.[String(a+1)],u=l==null?this.unread||o(r,"day_unread"):l.length?l.map(([d,h])=>`${d}-${h}`).join(", "):o(r,"day_none");return c`<tr class=${this.today===a+1?"today":""}>
            <th scope="row">${s}</th>
            <td>
              <div class="day" aria-hidden="true">
                ${(l??[]).length?Nr(l).map(d=>c`<span class="bar" style="left:${d.left}%;width:${d.width}%"></span>`):p}
                ${this.today===a+1?c`<span class="now-line" style="left:${n}%"></span>`:p}
              </div>
              <div class="day-text">${u}</div>
            </td>
          </tr>`})}
      </tbody>
    </table>`}};ut.properties={days:{attribute:!1},language:{type:String},unread:{type:String},today:{type:Number},now:{type:Number},caption:{type:String}},ut.styles=pe`
    :host {
      display: block;
    }
    table {
      border-collapse: collapse;
      width: 100%;
    }
    th,
    td {
      text-align: start;
      vertical-align: top;
      padding: 6px 8px;
      border-bottom: 1px solid var(--divider-color);
    }
    tbody th {
      font-weight: 400;
      width: 8em;
    }
    tr.today th {
      font-weight: 500;
      color: var(--primary-color);
    }
    .scale {
      position: relative;
      height: 1.4em;
    }
    .scale span {
      position: absolute;
      transform: translateX(-50%);
      color: var(--secondary-text-color);
      font-size: 0.8em;
    }
    .scale span:first-child {
      transform: none;
    }
    .scale span:last-child {
      transform: translateX(-100%);
    }
    .day {
      position: relative;
      height: 14px;
      background-color: var(--secondary-background-color);
      background-image: linear-gradient(
        to right,
        transparent calc(25% - 0.5px),
        var(--divider-color) 25%,
        transparent calc(25% + 0.5px),
        transparent calc(50% - 0.5px),
        var(--divider-color) 50%,
        transparent calc(50% + 0.5px),
        transparent calc(75% - 0.5px),
        var(--divider-color) 75%,
        transparent calc(75% + 0.5px)
      );
      border-radius: 4px;
    }
    .bar {
      position: absolute;
      top: 0;
      bottom: 0;
      background: var(--primary-color);
      border-radius: 4px;
    }
    .now-line {
      position: absolute;
      top: -2px;
      bottom: -2px;
      width: 2px;
      margin-left: -1px;
      background: var(--error-color);
      border-radius: 1px;
      pointer-events: none;
    }
    .day-text {
      font-size: 0.85em;
      color: var(--secondary-text-color);
      margin-top: 2px;
    }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
  `;ce("weishaupt-week-grid",ut);var Zr=["boiler","oil_boiler","system","hot_water","circuit","room"],Jr=[{kind:"boiler",slot:"phase",key:/^manager_boiler(\d+)status_operatingphase$/,per:"number"},{kind:"boiler",slot:"flame",key:/^manager_boiler(\d+)status_flame$/,per:"number"},{kind:"boiler",slot:"load",key:/^manager_boiler(\d+)power_currentload$/,per:"number"},{kind:"boiler",slot:"load",key:/^manager_boiler(\d+)status_load$/,per:"number"},{kind:"boiler",slot:"supply",key:/^manager_boiler(\d+)status_supplytemp$/,per:"number"},{kind:"boiler",slot:"load",key:/^boiler_operation_load$/,per:"place"},{kind:"boiler",slot:"supply",key:/^boiler_supplytemp$/,per:"place"},{kind:"boiler",slot:"phase",key:/^gas_boiler_a_status_operatingphase$/,per:"device"},{kind:"boiler",slot:"flame",key:/^gas_boiler_a_status_flame$/,per:"device"},{kind:"boiler",slot:"load",key:/^gas_boiler_a_status_load$/,per:"device"},{kind:"boiler",slot:"supply",key:/^gas_boiler_a_status_supplytemp$/,per:"device"},{kind:"oil_boiler",slot:"phase",key:/^oil_boiler_status_operatingphase$/,per:"one"},{kind:"oil_boiler",slot:"phase",key:/^oil_boiler_operatingphaseregister$/,per:"one"},{kind:"oil_boiler",slot:"flame",key:/^oil_boiler_status_flame$/,per:"one"},{kind:"oil_boiler",slot:"flame",key:/^oil_boiler_flamesignal$/,per:"one"},{kind:"oil_boiler",slot:"load",key:/^oil_boiler_load$/,per:"one"},{kind:"oil_boiler",slot:"load",key:/^oil_boiler_status_load$/,per:"one"},{kind:"oil_boiler",slot:"supply",key:/^oil_boiler_supplytemp$/,per:"one"},{kind:"oil_boiler",slot:"supply",key:/^oil_boiler_status_supplytemp$/,per:"one"},{kind:"system",slot:"outside",key:/^manager_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^manager_status_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^system_kastatus_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^gas_boiler_a_status_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^oil_boiler_outsidetemp$/,per:"one",fitted:!0},{kind:"system",slot:"outside",key:/^oil_boiler_status_outsidetemp$/,per:"one",fitted:!0},{kind:"system",slot:"phase",key:/^manager_status_operatingphase$/,per:"one"},{kind:"system",slot:"phase",key:/^system_kastatus_operatingphase$/,per:"one"},{kind:"system",slot:"demand",key:/^manager_status_boilerdemand$/,per:"one"},{kind:"system",slot:"demand",key:/^system_kastatus_flame$/,per:"one"},{kind:"system",slot:"load",key:/^manager_status_load$/,per:"one"},{kind:"system",slot:"load",key:/^system_kastatus_load$/,per:"one"},{kind:"system",slot:"supply",key:/^manager_decoupletemp$/,per:"one"},{kind:"system",slot:"supply",key:/^manager_status_decoupletemp$/,per:"one"},{kind:"system",slot:"supply",key:/^system_kastatus_supplytemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^manager_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^manager_status_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^system_kastatus_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^oil_boiler_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^gas_boiler_a_status_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw_set",key:/^manager_dhwsetvalue$/,per:"one"},{kind:"circuit",slot:"supply",key:/^module_supplyhctemp$/,per:"device"},{kind:"circuit",slot:"supply_set",key:/^module_supplyhcsettemp$/,per:"device"},{kind:"circuit",slot:"pump",key:/^module_mixerpump$/,per:"device"},{kind:"room",slot:"room",key:/^room_roomtemp$/,per:"device"},{kind:"room",slot:"supply_set",key:/^room_supplyhcsettemp$/,per:"device"}],Ee=new Set(["unknown","unavailable",""]);function ue(i){let r=/^(?:boiler(\d+)|(?:oil-boiler|gas-boiler-a(?:-early)?)(?:-(\d+))?)$/.exec(i??"");return r?Number(r[1]??r[2]??1):null}function Ue(i,r){let e=r?i.devices?.[r]?.identifiers?.find(([t])=>t==="weishaupt"):void 0;return e?e[1].slice(e[1].indexOf("_")+1):null}function Yr(i,r){let e=r?i.devices?.[r]?.identifiers?.find(([t])=>t==="weishaupt"):void 0;return e?e[1].split("_")[0]:null}function Nt(i){let r=new Map;for(let[e,t]of Object.entries(i.devices??{})){let n=Yr(i,e);if(!n)continue;let s=t.identifiers?.some(([a,l])=>a==="weishaupt"&&l===n);(s||!r.has(n))&&r.set(n,s?t.name_by_user??t.name??n:n)}return[...r].map(([e,t])=>({entry_id:e,name:t})).sort((e,t)=>e.name.localeCompare(t.name)||e.entry_id.localeCompare(t.entry_id))}function kn(i,r){return new Set(Object.values(i.entities??{}).filter(e=>e.platform==="weishaupt"&&Yr(i,e.device_id)===r).map(e=>e.entity_id))}function Fi(i,r){return Object.values(i.entities??{}).filter(e=>e.platform==="weishaupt"&&e.translation_key&&i.states[e.entity_id]).filter(e=>!r||r.has(e.entity_id)).sort((e,t)=>e.entity_id.localeCompare(t.entity_id)).map(e=>[e,i.states[e.entity_id]])}function Xr(i,r,e,t){let n=new Map,s={...i.states};for(let a of r){let l=de(a,e),u=l?.values[a.index];if(!(u===void 0||u===""||u===ze||Te(a,u)))for(let d of new Set([a.entity_id,a.follow?.entity_id])){if(!d||s[d]?.state!=="unavailable")continue;let h=l.fault?.index===a.index?{fault_code:l.fault.code,fault:l.fault.text}:{};s[d]={state:u,attributes:{...s[d].attributes,...h}},n.set(d,Re(a,l,t))}}return{hass:{...i,states:s},last:n}}function ht(i,r){let e=new Map,t=new Map,n=Fi(i,r);for(let[h,_]of n)Jr.forEach((g,f)=>{let v=g.key.exec(h.translation_key);if(!v||g.fitted&&_.state==="unknown")return;let S=g.kind==="oil_boiler"||g.kind==="boiler"&&g.per!=="number"?ue(Ue(i,h.device_id)):null;if(g.per==="place"&&S===null)return;let w=g.per==="number"?v[1]:S!==null&&(S>1||g.per==="place")?String(S):null,j=w!==null?`boiler${w}`:g.per==="device"?h.device_id??h.entity_id:g.kind,D=e.get(j)??{kind:w!==null?"boiler":g.kind,id:j,n:w,device_id:w!==null?null:h.device_id??null,facts:[]};e.set(j,D);let H=`${j}|${g.slot}`,K=t.get(H),N=D.facts.find(y=>y.slot===g.slot),P=!Ee.has(_.state),x=N!==void 0&&!Ee.has(N.state.state);(K===void 0||(f<K?P||!x:P&&!x))&&(t.set(H,f),D.facts=[...D.facts.filter(y=>y.slot!==g.slot),{slot:g.slot,entity_id:h.entity_id,state:_}])});let s=(h,_)=>Jr.findIndex(g=>g.kind===h.kind&&g.slot===_),a=h=>{let _=h.n===null&&h.device_id?i.devices?.[h.device_id]:void 0;return _?.name_by_user??_?.name??""},l=(h,_)=>h.localeCompare(_,void 0,{numeric:!0}),u=[...e.values()].map(h=>({...h,facts:[...h.facts].sort((_,g)=>s(h,_.slot)-s(h,g.slot))})).sort((h,_)=>Zr.indexOf(h.kind)-Zr.indexOf(_.kind)||l(a(h),a(_))||l(h.id,_.id)),d=Bi(n,i);return{units:u,faults:d,faults_known:d.length>0||n.some(([h,_])=>Vi(h)&&!Ee.has(_.state))}}var Qr={manager_errorstatus:"manager",oil_boiler_errorstatus:"oil-boiler",room_errorstatus:null},Wi=/^(manager_errorstatus|oil_boiler_errorstatus|room_errorstatus|manager_boiler\d+status_error|manager_status_error|system_kastatus_error)$/,qi=/^(?:manager_boiler(\d+)|manager|system_ka|gas_boiler_a|oil_boiler)_?status_operatingphase$/;function Vi(i){return Wi.test(i.translation_key)}function Bi(i,r){let e=[];for(let[l,u]of i){let d=l.translation_key,h={entity_id:l.entity_id,device_id:l.device_id??null},_=u.attributes.fault??null;if(d in Qr){if(Ee.has(u.state)||Number(u.state)===0)continue;let v=u.attributes.fault_code??u.state,w=(d==="oil_boiler_errorstatus"&&r?Ue(r,l.device_id):null)??Qr[d];e.push({fault:{...h,device:w,code:v,text:_},about:ue(w)??w,from:"code",echo:!1});continue}let g=qi.exec(d);if(g){let v=u.attributes.fault_code;if(!v)continue;let S=d==="manager_status_operatingphase"||d==="system_kastatus_operatingphase",w=g[1]?`boiler${g[1]}`:d==="manager_status_operatingphase"?"manager":S?null:(r?Ue(r,l.device_id):null)??(d.startsWith("oil")?"oil-boiler":"gas-boiler-a");e.push({fault:{...h,device:w,code:v,text:_},about:ue(w)??w??"broadcast",from:"phase",echo:S});continue}let f=/^manager_boiler(\d+)status_error$/.exec(d);if(f&&u.state==="on")e.push({fault:{...h,device:`boiler${f[1]}`,code:null,text:null},about:Number(f[1]),from:"bit",echo:!1});else if((d==="manager_status_error"||d==="system_kastatus_error")&&u.state==="on"){let v=d==="manager_status_error"?"manager":null;e.push({fault:{...h,device:v,code:null,text:null},about:v??"broadcast",from:"bit",echo:!0})}}let t=new Set(e.filter(l=>l.from!=="bit"&&l.about!==null).map(l=>l.about)),n=l=>/\d+/.exec(l.code??"")?.[0],s=new Set(e.filter(l=>typeof l.about=="number").map(l=>n(l.fault)).filter(Boolean)),a=l=>typeof l.about!="number"&&s.has(n(l.fault));return e.filter(l=>l.from==="code"?!a(l):l.from==="bit"?!t.has(l.about):!e.some(u=>u!==l&&n(u.fault)===n(l.fault)&&(u.from==="code"?l.echo||u.about===l.about:u.from==="phase"&&l.echo&&!u.echo))).map(l=>l.fault)}function es(i,r){let e=r.filter(t=>ue(t.device)===Number(i.n??1));return e.find(t=>t.code!==null)??e[0]}function he(i,r){if(!r||Ee.has(r.state))return"\u2014";let e=i.formatEntityState?.(r);if(e)return e;let t=r.attributes.unit_of_measurement;return t?`${r.state} ${t}`:r.state}function Fe(i,r){let e=r.state.attributes.friendly_name??r.entity_id,t=i.entities?.[r.entity_id],n=t?.device_id?i.devices?.[t.device_id]:void 0,s=n?n.name_by_user??n.name??"":"",l=(s&&e.startsWith(`${s} `)?e.slice(s.length+1):e).split(" \u2013 ");return l[l.length-1]}function Pt(i,r,e){let t=r.find(u=>u.rows.some(d=>d.entity_id===i.entity_id)),n=ue(i.device),a=r.find(u=>u.id===i.device)??(n===null?void 0:r.find(u=>ue(u.id)===n))??t;if(!a)return null;if(e.some(u=>u.device===a.id))return{device:a.id,faults:!0,menu:null};let l=a.rows.find(u=>u.entity_id===i.entity_id);return{device:a.id,faults:!1,menu:l?.menu??a.menus[0]?.id??null}}function Ot(i,r,e){if(r.kind==="boiler"&&r.n===null){let t=r.device_id?i.devices?.[r.device_id]:void 0;return t?.name_by_user??t?.name??o(e,"ov_boiler",{n:""}).trim()}if(r.kind==="boiler")return o(e,"ov_boiler",{n:r.n??""});if(r.kind==="circuit"||r.kind==="room"){let t=r.device_id?i.devices?.[r.device_id]:void 0;return t?.name_by_user??t?.name??o(e,r.kind==="circuit"?"ov_circuit":"ov_room")}return o(e,`ov_${r.kind}`)}var $n=i=>i!==null&&!Ee.has(i.state.state),Oe=(i,r)=>i?.facts.find(e=>e.slot===r)??null;function Ii(i){let r=Oe(i,"flame")?.state.state;if(r!==void 0&&!Ee.has(r))return r==="on"||r==="1";let e=Oe(i,"load")?.state.state;return e===void 0||Ee.has(e)||!Number.isFinite(Number(e))?null:Number(e)>0}function Ft(i,r){let e=d=>{let h=/^(module|room)(\d+)$/.exec(Ue(i,d.device_id)??"");return h?Number(h[2])*2+(h[1]==="module"?1:0):1/0},t=(d,h)=>d===h?0:d-h,n=r.find(d=>d.kind==="system"),s=r.find(d=>d.kind==="hot_water"),a=r.filter(d=>d.kind==="boiler"||d.kind==="oil_boiler").sort((d,h)=>t(Number(d.n??1),Number(h.n??1))).map(d=>({unit:d,running:Ii(d)})),l=[Oe(n,"supply"),a.length===1?Oe(a[0].unit,"supply"):null],u=l.find($n)??l.find(d=>d!==null)??null;return{boilers:a,circuits:r.filter(d=>d.kind==="circuit"||d.kind==="room").sort((d,h)=>t(e(d),e(h))),outside:Oe(n,"outside"),supply:u,dhw:Oe(s,"dhw"),dhw_set:Oe(s,"dhw_set"),rest:(n?.facts??[]).filter(d=>d.slot!=="outside"&&d.slot!=="supply")}}var pt=["none","low_loss_header","plate_exchanger"],Sn=["radiator","floor"],zn=["boilers_flow","boilers_return","circuits_flow","circuits_return","hot_water"],xn=new Set(["unknown","unavailable",""]);function ge(i){if(!i||xn.has(i.state.state))return null;let r=i.state.state;return r==="on"||r==="off"?r==="on":Number.isFinite(Number(r))?Number(r)>0:null}function Tn(i,r){let e=Object.values(i.entities??{}).filter(x=>x.platform==="weishaupt"&&x.translation_key&&i.states[x.entity_id]).filter(x=>!r||r.has(x.entity_id)).sort((x,z)=>x.entity_id.localeCompare(z.entity_id)).map(x=>[x,i.states[x.entity_id]]),t=new Map,n=x=>{let z=x.device_id??"";return t.has(z)||t.set(z,Ue(i,x.device_id)),t.get(z)??null},s=(x,z)=>{let y=null;for(let C of x)for(let[B,G]of e){if(B.translation_key!==C||z&&!z(n(B)))continue;let I={slot:C,entity_id:B.entity_id,state:G};if(!xn.has(G.state))return I;y=y??I}return y},a=x=>x&&x.state.state!=="unknown"?x:null,l=ht(i,r),u=Ft(i,l.units),d=(x,z)=>x.facts.find(y=>y.slot===z)??null,h=u.boilers.map(({unit:x,running:z})=>{let y=Number(x.n??1),C=B=>ue(B)===y;return{unit:x,place:y,running:z,phase:d(x,"phase"),load:d(x,"load"),supply:d(x,"supply"),ret:a(s(["boiler_returntemp","boiler_temperatures_returntemp","oil_boiler_returntemp"],C)),pump:s(["boiler_operation_pumpspeed"],C)??s([`manager_boiler${y}status_pump`])??s(["gas_boiler_a_status_pump"],C)}}),_=new Map;for(let[x]of e){let z=/^(module|room)(\d+)$/.exec(n(x)??"");if(!z||!x.device_id)continue;let y=_.get(Number(z[2]))??{};_.set(Number(z[2]),{...y,[z[1]]:y[z[1]]??x.device_id})}let g=e.some(([x])=>x.translation_key.startsWith("manager_hcmode_"));g&&!_.get(1)?.module&&_.set(1,{..._.get(1)});let f=[..._].sort(([x],[z])=>x-z).map(([x,z])=>{let y=I=>b=>I?C(I,b):null,C=(I,b)=>{let R=null;for(let $ of b){let M=e.find(([A])=>A.translation_key===$&&A.device_id===I);if(!M)continue;let E={slot:$,entity_id:M[0].entity_id,state:M[1]};if(!xn.has(M[1].state))return E;R=R??E}return R},B=y(z.module),G=y(z.room);if(z.module){let I=a(B(["module_supplyhctemp","module_hcmode_supplyhctemp"]));return{n:x,by:"module",device_id:z.module,mixed:I!==null,supply:I,pump:B(["module_hcmode_pump","module_mixerpump"]),opening:B(["module_mixeropening","module_hcmode_valveopening"]),closing:B(["module_mixerclosing","module_hcmode_valveclosing"]),supply_set:B(["module_supplyhcsettemp","module_hcmode_supplyhcsettemp"]),room:a(B(["module_hcmode_roomtemp"]))}}if(x===1&&g){let I=a(s(["manager_hcmode_supplyhctemp"]));return{n:x,by:"manager",device_id:null,mixed:I!==null,supply:I,pump:s(["manager_hcmode_pump"]),opening:I?s(["manager_hcmode_valveopening"]):null,closing:I?s(["manager_hcmode_valveclosing"]):null,supply_set:s(["manager_hcmode_supplyhcsettemp"])??G(["room_supplyhcsettemp"]),room:a(s(["manager_hcmode_roomtemp"]))??a(G(["room_roomtemp"]))}}return{n:x,by:"room",device_id:z.room??null,mixed:!1,supply:null,pump:null,opening:null,closing:null,supply_set:G(["room_supplyhcsettemp"]),room:a(G(["room_roomtemp"]))}}),v=s(["boiler_installerparameters8_pumpcontrolmode"])?.state.state,S=a(s(["manager_plateexchangerprimarytemp"])),w=a(s(["manager_decoupletemp","manager_status_decoupletemp"]))??a(s(["boiler_hydraulicseparatortemp"])),j=v==="plate_heat_exchanger"?"plate_exchanger":v==="low_loss_header"?"low_loss_header":S?"plate_exchanger":w?"low_loss_header":"none",H=(x=>s([x])?.state.state)("manager_outputvafunction")==="dhwpump",K=u.dhw&&u.dhw.state.state!=="unknown"?{temp:u.dhw,set:u.dhw_set,pump:(H?s(["manager_outputvastate"]):null)??s(["manager_status_dhwload","system_kastatus_dhwpump"])}:null,N=(x,z,y)=>{let C=s(z);return C?{key:x,state:C,use:y?s([y]):null,place:null}:null},P=[N("mfa1",["manager_outputmfa1state"],"manager_outputmfa1function"),N("mfa2",["manager_outputmfa2state"],"manager_outputmfa2function"),H&&K?null:N("va",["manager_outputvastate"],"manager_outputvafunction"),N("circulation",["manager_status_circpump","system_kastatus_circpump"])].filter(x=>x!==null);return{boilers:h,separation:j,outputs:P,sensors:{primary:S,header:w},primary:j==="plate_exchanger"?S:null,secondary:j==="none"?null:w,circuits:f,water:K,outside:u.outside,demand:s(["manager_heatdemandtemp","manager_status_heatdemandtemp"]),faults:l.faults,away:l.units.length>0&&l.units.every(x=>x.facts.every(z=>z.state.state==="unavailable"))}}function ts(i){let r=ge(i.opening),e=ge(i.closing);return r===null&&e===null?null:r?"opening":e?"closing":"idle"}function ns(i,r={}){let e=pt.includes(r.separation)?r.separation:i.separation,t=i.circuits.flatMap(a=>{let l=r.circuits?.[String(a.n)];if(!l||typeof l!="object")return[a];if(l.hidden===!0)return[];let u=typeof l.name=="string"&&l.name.trim()?l.name.trim():void 0;return[{...a,name:u,emitter:Sn.includes(l.emitter)?l.emitter:void 0}]}),n=r.hot_water?.hidden===!0?null:i.water,s=i.outputs.map(a=>{let l=r.outputs?.[a.key];if(!l||typeof l!="object")return a;let u=zn.includes(l.place)&&(l.place!=="hot_water"||n)?l.place:null;return{...a,place:u,name:typeof l.name=="string"&&l.name.trim()?l.name.trim():void 0}});return{...i,separation:e,circuits:t,water:n,outputs:s,primary:e==="plate_exchanger"?i.sensors.primary:null,secondary:e==="none"?null:i.sensors.header}}var Ge="weishaupt-flow-card",ss="weishaupt-flow-card-editor",W=300,Ui=96,Ki={mfa1:"MFA 1",mfa2:"MFA 2",va:"VA",circulation:""},Ke=(i,r)=>i.outputs.filter(e=>e.place===`${r}_flow`||e.place===`${r}_return`),Rn=i=>{let r=i.filter(e=>e.place.endsWith("_flow")).length;return Math.max(r,i.length-r)},is=i=>!["unknown","unavailable",""].includes(i.state.state),En=i=>i.water?i.outputs.filter(r=>r.place==="hot_water"):[];function rs(i,r){let e=r?196:158,t=i.boilers.length,n=i.circuits.length+(i.water?1:0),s=i.separation==="none"?0:Ui,a=64,l=r?136:62,u=a+t*e-e/2+(s?r?34:10:0),d=r&&s?44:0,h=Rn(Ke(i,"boilers")),_=Rn(Ke(i,"circuits")),g=u+(h?h*l-d:0)+s/2,f=s?g+s/2+(r?10:44):g,v=_?_*l-d:0,S=f+v+e/2,w=En(i).length?r?80:44:0,j=S+Math.max(n-1,0)*e+(n?(r?176:156)+w:t?0:60)+(n?0:v),D=r?78:44,H=D+W+(r?60:34);return{step:e,gap:s,first:a,slot:l,spare:d,sourceEnd:u,userStart:f,separation:g,firstUser:S,end:j,top:D,width:r?j:H,height:r?H:j}}var _t=class extends J{setConfig(r){if(!r||typeof r!="object")throw new Error("Invalid configuration");if(r.installation!=null&&typeof r.installation!="string")throw new Error("installation: an entry id");if(r.separation!=null&&!pt.includes(r.separation))throw new Error(`separation: ${pt.join(", ")}`);for(let e of["hot_water","circuits","outputs"])if(r[e]!=null&&(typeof r[e]!="object"||Array.isArray(r[e])))throw new Error(`${e}: a mapping`);this._config={...r}}getCardSize(){return 8}getGridOptions(){return{columns:"full",min_columns:6}}static getStubConfig(){return{type:`custom:${Ge}`}}static getConfigElement(){return document.createElement(ss)}connectedCallback(){super.connectedCallback(),!(typeof ResizeObserver>"u")&&(this._observer=new ResizeObserver(r=>{let e=Math.round(r[0].contentRect.width);e!==this._width&&(this._width=e)}),this._observer.observe(this))}disconnectedCallback(){super.disconnectedCallback(),this._observer?.disconnect()}_open(r){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:r},bubbles:!0,composed:!0}))}render(){let r=Le(this.hass?.language),e=this._config??{type:Ge},t=e.title||o(r,"flow_card_name");if(!this.hass)return this.embedded?c``:c`<div class="card"><h2>${t}</h2></div>`;let n=ns(Tn(this.hass,this.only??(e.installation?kn(this.hass,e.installation):void 0)),e),s=!n.boilers.length&&!n.circuits.length&&!n.water,a=!!e.installation&&!Nt(this.hass).some(h=>h.entry_id===e.installation),l=Ke(n,"boilers").length+Ke(n,"circuits").length+En(n).length,u=(this._width??0)>=rs(n,!0).width*(l?.75:.8),d=h=>{let _=this.hass.entities?.[h],g=_?.device_id?this.hass.devices?.[_.device_id]:void 0;return g?.name_by_user??g?.name??h};if(this.embedded&&(s||n.away))return c``;if(this.embedded){let h=this._unfolded??!0;return c`<details class="embedded" ?open=${h}>
        <summary @click=${g=>{g.preventDefault(),this._unfolded=!h}}>${t}</summary>
        ${h?this._body(n,u,r):p}
      </details>`}return c`<div class="card">
      <h2>${t}</h2>
      ${n.faults.length?c`<div class="faults" role="alert">
            ${n.faults.map(h=>c`<button class="fault" @click=${()=>this._open(h.entity_id)}>
                ${o(r,"fault_banner",{device:d(h.entity_id),fault:h.text??h.code??o(r,"ov_fault_bit")})}
              </button>`)}
          </div>`:p}
      ${n.away?c`<p class="message away" role="status">${o(r,"inst_card_unavailable")}</p>`:p}
      ${s?c`<p class="message">${o(r,a?"inst_card_gone":"inst_card_empty")}</p>`:this._body(n,u,r)}
    </div>`}_body(r,e,t){let n=r.boilers.filter(a=>a.running).length,s=(a,l)=>l?c`<span>${a} <button class="value" @click=${()=>this._open(l.entity_id)}>${he(this.hass,l.state)}</button></span>`:p;return c`<p class="mode">
          ${r.boilers.length>1&&!this.embedded?c`<span>${o(t,"flow_boilers")} <b>${o(t,"ov_running_of",{n,total:r.boilers.length})}</b></span>`:p}
          ${s(o(t,"ov_flow_set"),r.demand)} ${e||this.embedded?p:s(o(t,"ov_outside"),r.outside)}
        </p>
        ${this._drawing(r,e,t)}
        <p class="legend">
          <span><i class="supply"></i>${o(t,"flow_supply")}</span> <span><i class="return"></i>${o(t,"flow_return")}</span>
          ${r.water?c`<span><i class="dhw"></i>${o(t,"ov_hot_water")}</span>`:p}
          <span><i class="idle"></i>${o(t,"flow_legend_idle")}</span>
        </p>`}_drawing(r,e,t){let n=rs(r,e),s=(b,R)=>e?[b,n.top+R]:[n.top+R,b],a=[],l=[],u=[],d=b=>"M"+b.map(([R,$])=>s(R,$).join(" ")).join(" L"),h=(b,R,$)=>{a.push(F`<path d=${d(b)} class="pipe ${R} ${$===!1?"idle":""}"></path>`),$&&a.push(F`<path d=${d(b)} class="moving"></path>`)},_=(b,R,$,M,E="start")=>{u.push(F`<text x=${b} y=${R} class=${M} text-anchor=${E}>${$}</text>`)},g=(b,R,$,M="start",E)=>{if(!$)return;let A=E??he(this.hass,$.state),q=V=>{V.key!=="Enter"&&V.key!==" "||(V.preventDefault(),this._open($.entity_id))};u.push(F`<text x=${b} y=${R} class="v" text-anchor=${M} tabindex="0" role="button"
        aria-label="${Fe(this.hass,$)}: ${A}" @click=${()=>this._open($.entity_id)} @keydown=${q}>${A}</text>`)},f=(b,R,$,M="above")=>{let[E,A]=s(b,R),q=$.filter(V=>V.note!==void 0||V.fact);q.forEach((V,m)=>{let L=e?17:0,U=e?5+m*17:M==="below"?26+m*16:-21-(q.length-1-m)*16;V.note!==void 0?_(E+L,A+U,V.note,"s",e?"start":"middle"):g(E+L,A+U,V.fact,e?"start":"middle",V.words)})},v=(b,R=18)=>b.length>R?`${b.slice(0,R-1)}\u2026`:b,S=(b,R,$,M,E=!1)=>{let[A,q]=s(b,R),L=e===E?M?0:180:M?90:-90;l.push(F`<g transform="translate(${A} ${q}) rotate(${L})" class=${$?"":"idle"}>
        <circle r="13" class="sym"></circle><path d="M-6 -8 L9 0 L-6 8 Z" class="line ${$?"on":""}"></path></g>`)},w=(b,R,$)=>{let[M,E]=s(b,R);l.push(F`<g transform="translate(${M} ${E}) rotate(${e?0:90})">
        <path d="M-9 -12 L9 -12 L0 0 Z M-9 12 L9 12 L0 0 Z M12 -9 L12 9 L0 0 Z" class="sym"></path>
        <circle cx="-17" cy="0" r="6.5" class="sym ${$==="opening"||$==="closing"?"on":""}"></circle>
        <path d="M-10.5 0 L0 0" class="line"></path></g>`)},j=(b,R)=>{let[$,M]=s(b,R);l.push(F`<circle cx=${$} cy=${M} r="4.5" class="dot"></circle>`)},D=r.boilers.some(b=>b.running),H=ge(r.water?.pump??null),K=r.circuits.some(b=>ge(b.pump))||!!H,N=r.circuits.length+(r.water?1:0),P=n.first+(r.boilers.length-1)*n.step,x=n.firstUser+(N-1)*n.step,z=Ke(r,"boilers"),y=Ke(r,"circuits"),C=N?x:n.userStart+Rn(y)*n.slot,B=(b,R,$)=>{h([[b,0],[R,0]],"supply",$),h([[b,W],[R,W]],"return",$)};n.gap?((r.boilers.length||z.length)&&B(n.first,n.separation-n.gap/2,D),(N||y.length)&&B(n.separation+n.gap/2,C,K)):N||y.length?B(n.first,C,D||K):(r.boilers.length>1||z.length)&&B(n.first,z.length?n.separation:P,D);let G=b=>v(b.name||(b.use&&is(b.use)?he(this.hass,b.use.state):"")||(b.key==="circulation"?o(t,"flow_circulation"):Ki[b.key]),17),I=(b,R)=>{let $=b.place.endsWith("_flow"),M=$?0:W;S(R,M,ge(b.state),$,!0);let[E,A]=s(R,M);e?(_(E,A+($?35:-42),G(b),"n","middle"),g(E,A+($?53:-24),b.state,"middle")):(_(E+($?22:-22),A-3,G(b),"n",$?"start":"end"),g(E+($?22:-22),A+15,b.state,$?"start":"end"))};for(let[b,R]of[[z,n.sourceEnd-n.spare],[y,n.userStart]])for(let $ of["_flow","_return"])b.filter(M=>M.place.endsWith($)).forEach((M,E)=>I(M,R+(E+.5)*n.slot));if(n.gap){let[b,R]=s(n.separation-30,-22),[$,M]=s(n.separation+30,W+22),E=Math.min(b,$),A=Math.min(R,M),q=Math.abs($-b),V=Math.abs(M-R);if(l.push(F`<rect x=${E} y=${A} width=${q} height=${V} rx="5" class="sym"></rect>`),r.separation==="plate_exchanger"){l.push(F`<path d=${e?`M${E+q} ${A} L${E} ${A+V}`:`M${E} ${A} L${E+q} ${A+V}`} class="line"></path>`);for(let we=1;we<16;we++){let qe=we/16;l.push(F`<path class="thin" d=${e?`M${E} ${A+V*qe} h${q*(1-qe)}`:`M${E+q*qe} ${A} v${V*qe}`}></path>`)}}let m=o(t,r.separation==="plate_exchanger"?"flow_plate_exchanger":"flow_low_loss_header"),L=n.separation-n.gap/2-6,U=n.separation+n.gap/2+6,[Z,se]=s(L,0),[ae,fe]=s(U,0);r.primary&&j(L,0),r.secondary&&j(U,0);let be=r.primary?o(t,"flow_secondary"):"";e?(g(Z+4,se-30,r.primary,"end"),r.primary&&_(Z+4,se-14,o(t,"flow_primary"),"s","end"),g(ae-4,fe-30,r.secondary),r.secondary&&be&&_(ae-4,fe-14,be,"s"),_(s(n.separation,0)[0],s(0,W+44)[1],m,"n","middle")):(g(Z+16,se-12,r.primary),r.primary&&_(Z+16,se+4,o(t,"flow_primary"),"s"),g(ae+16,fe+12,r.secondary),r.secondary&&be&&_(ae+16,fe+28,be,"s"),_(s(0,W/2)[0],s(n.separation,0)[1]+5,m,"n halo","middle"))}if(r.boilers.forEach((b,R)=>{let $=n.first+R*n.step,M=b.running;h([[$,W],[$,W*.4]],"return",M),h([[$,W*.4],[$,0]],"supply",M);let[E,A]=s($,W*.5);l.push(F`<rect x=${E-34} y=${A-32} width="68" height="64" rx="7" class="sym"></rect>
        <path d="M${E-20} ${A+18} h40" class="line"></path>
        <path d="M${E} ${A-20} c9 10 12 14 12 21 a12 12 0 0 1 -24 0 c0 -5 3 -8 6 -11 c1 5 3 6 5 6 c2 -4 1 -10 1 -16 z"
          class=${M?"fire":"line"}></path>`),f($,W*.14,[{fact:b.supply},{note:b.supply?o(t,"flow_supply"):void 0}]);let q=v(Ot(this.hass,b.unit,t)),V=b.phase?v(he(this.hass,b.phase.state),21):"";e?(_(E+42,A-16,q,"n"),g(E+42,A+3,b.load),V&&_(E+42,A+19,V,"s")):(_(E,A-42,q,"n","middle"),g(E,A+50,b.load,"middle"),V&&_(E,A+65,V,"s","middle")),b.pump&&(S($,W*.76,ge(b.pump),!1),f($,W*.76,[{fact:b.pump}])),f($,e?W*.89:W*.87,[{fact:b.ret},{note:b.ret?o(t,"flow_return"):void 0}],"below")}),r.circuits.forEach((b,R)=>{let $=n.firstUser+R*n.step,M=ge(b.pump);h([[$,0],[$,W*.62]],"supply",M),h([[$,W*.62],[$,W]],"return",M);let E=ts(b);b.mixed&&w($,W*.13,E),b.pump&&S($,W*.29,M,!0),b.supply&&j($,W*.43);let[A,q]=s($,W*.67);l.push(F`<rect x=${A-24} y=${q-16} width="48" height="32" rx="4" class="sym"></rect>
        ${b.emitter==="floor"?F`<path d="M${A-17} ${q-9} h34 v6 h-34 v6 h34 v6 h-34" class="thin"></path>`:[-2,-1,0,1,2].map(ae=>F`<path d="M${A+ae*8} ${q-10} v20" class="thin"></path>`)}`);let V=b.device_id?this.hass.devices?.[b.device_id]:void 0,m=v(b.name??V?.name_by_user??o(t,"flow_circuit",{n:b.n})),L=o(t,b.mixed?"flow_mixed":"flow_direct"),U={fact:b.supply_set,words:b.supply_set?o(t,"ov_set",{value:he(this.hass,b.supply_set.state)}):void 0},Z=b.room?`${o(t,"ov_room_temp")} ${he(this.hass,b.room.state)}`:void 0,se={fact:E?b.opening??b.closing:null,words:E?o(t,`flow_valve_${E}`):void 0};if(b.mixed&&e&&f($,W*.13,[se]),f($,W*.29,[{fact:b.pump}],"below"),f($,e?W*.43:W*.45,[{fact:b.supply},U]),e)_(A+32,q-6,m,"n"),_(A+32,q+10,L,"s"),g(A+32,q+28,b.room,"start",Z);else{let[ae]=s($,14);se.fact?(_(ae,q-54,`${m} \xB7`,"n"),g(ae+(m.length+2)*7.2,q-54,se.fact,"start",se.words)):_(ae,q-54,`${m} \xB7 ${L}`,"n"),g(A,q+34,b.room,"middle",Z)}}),r.water){let b=n.firstUser+r.circuits.length*n.step;h([[b,0],[b,W*.62]],"dhw",H),h([[b,W*.62],[b,W]],"return",H),r.water.pump&&(S(b,W*.22,H,!0),f(b,W*.22,[{fact:r.water.pump}],"below"));let[R,$]=s(b,W*.62);l.push(F`<rect x=${R-36} y=${$-42} width="72" height="84" rx="26" class="sym tank"></rect>
        <path d="M${R-36} ${$-2} h72" class="thin"></path>`),g(R,$-12,r.water.temp,"middle"),g(R,$+16,r.water.set,"middle");let M=En(r)[0];if(M){let E=b+(e?36:42),A=b+(e?96:84);h([[E,W*.52],[A,W*.52],[A,W*.72],[E,W*.72]],"dhw",ge(M.state)),S(A,W*.62,ge(M.state),!0),f(A,W*.62,[{note:G(M)},{fact:M.state}],"below")}e&&!M?_(R+45,$-6,o(t,"ov_hot_water"),"n"):e?_(R+12,$-50,o(t,"ov_hot_water"),"n"):_(R,$-50,o(t,"ov_hot_water"),"n","middle")}if(e&&r.outside){let b=n.width-150,R=22;l.push(F`<path d="M${b} ${R+4} l12 -11 l12 11 M${b+3} ${R+2} v12 h18 v-12" class="line"></path>`),g(b+32,R+6,r.outside),_(b+32,R+21,o(t,"ov_outside"),"s")}return c`<svg viewBox="0 0 ${n.width} ${n.height}" role="group" aria-label=${o(t,"flow_card_name")}
      style="max-width:${e?Math.round(n.width*1.15):520}px">${a}${l}${u}</svg>`}};_t.properties={hass:{attribute:!1},only:{attribute:!1},embedded:{type:Boolean},_config:{state:!0},_width:{state:!0},_unfolded:{state:!0}},_t.styles=pe`
    :host {
      display: block;
      --flow-supply: var(--weishaupt-flow-supply-color, #d9532f);
      --flow-return: var(--weishaupt-flow-return-color, #3a7bd5);
      --flow-dhw: var(--weishaupt-flow-hot-water-color, #c9a227);
    }
    .card {
      background: var(--ha-card-background, var(--card-background-color));
      color: var(--primary-text-color);
      border-radius: var(--ha-card-border-radius, 12px);
      border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color));
      box-shadow: var(--ha-card-box-shadow, none);
      padding: 12px 16px 16px;
    }
    .embedded summary {
      cursor: pointer;
      font-weight: 500;
      padding: 4px 0;
    }
    h2 {
      font-size: var(--ha-card-header-font-size, 20px);
      font-weight: 400;
      margin: 0 0 8px;
    }
    .message {
      color: var(--secondary-text-color);
      margin: 0;
    }
    .message.away {
      border-left: 4px solid var(--warning-color);
      padding-left: 8px;
      margin-bottom: 10px;
      color: var(--primary-text-color);
    }
    .faults {
      display: grid;
      gap: 4px;
      margin-bottom: 8px;
    }
    .fault {
      text-align: left;
      font: inherit;
      color: var(--error-color);
      background: none;
      border: 1px solid var(--error-color);
      border-radius: 6px;
      padding: 4px 8px;
      cursor: pointer;
    }
    .mode {
      display: flex;
      flex-wrap: wrap;
      gap: 2px 20px;
      margin: 0 0 6px;
      color: var(--secondary-text-color);
    }
    .mode b {
      color: var(--primary-text-color);
      font-weight: 500;
    }
    .value {
      font: inherit;
      font-weight: 500;
      color: var(--primary-text-color);
      background: none;
      border: none;
      padding: 0;
      cursor: pointer;
    }
    svg {
      display: block;
      width: 100%;
      height: auto;
      margin: 0 auto;
    }
    .pipe {
      fill: none;
      stroke-width: 7;
      stroke-linecap: square;
    }
    .pipe.supply { stroke: var(--flow-supply); }
    .pipe.return { stroke: var(--flow-return); }
    .pipe.dhw { stroke: var(--flow-dhw); }
    .idle { opacity: 0.38; }
    .moving {
      fill: none;
      stroke: var(--ha-card-background, var(--card-background-color, #fff));
      stroke-width: 2;
      stroke-dasharray: 6 12;
      animation: flowing 1.2s linear infinite;
    }
    @keyframes flowing {
      to { stroke-dashoffset: -18; }
    }
    @media (prefers-reduced-motion: reduce) {
      .moving { animation: none; }
    }
    .sym {
      fill: var(--ha-card-background, var(--card-background-color, #fff));
      stroke: var(--primary-text-color);
      stroke-width: 2;
    }
    .line {
      fill: none;
      stroke: var(--primary-text-color);
      stroke-width: 2;
      stroke-linejoin: round;
      stroke-linecap: round;
    }
    .line.on, .sym.on { fill: var(--success-color, #43a047); }
    .thin {
      fill: none;
      stroke: var(--primary-text-color);
      stroke-width: 1;
    }
    .fire {
      fill: var(--warning-color, #f5a623);
      stroke: var(--warning-color, #f5a623);
      stroke-width: 1;
      stroke-linejoin: round;
    }
    .dot {
      fill: var(--primary-text-color);
      stroke: var(--ha-card-background, var(--card-background-color, #fff));
      stroke-width: 1.5;
    }
    text {
      fill: var(--primary-text-color);
      font-family: inherit;
    }
    text.n { font-size: 13px; font-weight: 600; }
    text.s { font-size: 11px; fill: var(--secondary-text-color); }
    text.v {
      font-size: 15px;
      fill: var(--primary-color);
      cursor: pointer;
    }
    text.v:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    .halo {
      paint-order: stroke;
      stroke: var(--ha-card-background, var(--card-background-color, #fff));
      stroke-width: 6px;
      stroke-linejoin: round;
    }
    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 16px;
      margin: 8px 0 0;
      font-size: 0.85em;
      color: var(--secondary-text-color);
    }
    .legend i {
      display: inline-block;
      width: 22px;
      height: 5px;
      border-radius: 3px;
      margin-right: 6px;
      vertical-align: middle;
    }
    .legend .supply { background: var(--flow-supply); }
    .legend .return { background: var(--flow-return); }
    .legend .dhw { background: var(--flow-dhw); }
    .legend .idle { background: var(--secondary-text-color); }
  `;var gt=class extends J{setConfig(r){this._config=r}willUpdate(){this._titles||!this.hass||Nt(this.hass).length<2||(this._titles={},this.hass.callWS({type:"config_entries/get",domain:"weishaupt"}).then(r=>{this._titles=Object.fromEntries(r.map(e=>[e.entry_id,e.title]))}).catch(()=>{}))}_change(r){let e={...this._config,...r};for(let t of Object.keys(e))e[t]===void 0&&delete e[t];this._config=e,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this._config},bubbles:!0,composed:!0}))}_fix(r,e,t){let n={...this._config[r]??{}},s={...n[e]??{},...t};for(let a of Object.keys(s))(s[a]===void 0||s[a]===""||s[a]===!1)&&delete s[a];Object.keys(s).length?n[e]=s:delete n[e],this._change({[r]:Object.keys(n).length?n:void 0})}render(){let r=Le(this.hass?.language),e=this._config??{type:`custom:${Ge}`},t=Nt(this.hass??{devices:{}}),n=this.hass?Tn(this.hass,e.installation?kn(this.hass,e.installation):void 0):null,s=d=>d.target.value,a=d=>o(r,d==="plate_exchanger"?"flow_plate_exchanger":d==="low_loss_header"?"flow_low_loss_header":"flow_none"),l=d=>d?c` <span class="fixed">${o(r,"flow_ed_corrected")}</span>`:p,u=!!n?.water&&e.hot_water?.hidden!==!0;return c`<div class="editor">
      <label
        >${o(r,"card_editor_title")}
        <input type="text" .value=${e.title??""}
          @input=${d=>this._change({title:s(d)||void 0})} />
      </label>
      ${t.length>1||e.installation?c`<label
            >${o(r,"installation")}
            <select @change=${d=>this._change({installation:s(d)||void 0})}>
              <option value="" ?selected=${!e.installation}>${o(r,"inst_card_every")}</option>
              ${t.map(d=>c`<option value=${d.entry_id} ?selected=${d.entry_id===e.installation}>
                ${this._titles?.[d.entry_id]??d.name}</option>`)}
              ${e.installation&&!t.some(d=>d.entry_id===e.installation)?c`<option value=${e.installation} selected>${e.installation}</option>`:p}
            </select></label
          >`:p}
      <p>${o(r,"flow_card_editor_note")}</p>
      ${n?c`<label
              ><span>${o(r,"flow_ed_separation")}${l(!!e.separation)}</span>
              <select class="separation" @change=${d=>this._change({separation:s(d)||void 0})}>
                <option value="" ?selected=${!e.separation}>${o(r,"flow_ed_detected",{value:a(n.separation)})}</option>
                ${pt.map(d=>c`<option value=${d} ?selected=${d===e.separation}>${a(d)}</option>`)}
              </select></label
            >
            ${n.circuits.length||n.water?c`<fieldset>
                  <legend>${o(r,"flow_ed_circuits")}</legend>
                  ${n.circuits.map(d=>{let h=String(d.n),_=e.circuits?.[h]??{},g=d.device_id?this.hass.devices?.[d.device_id]:void 0;return c`<div class="item">
                      <b>${o(r,"flow_circuit",{n:d.n})} · ${o(r,d.mixed?"flow_mixed":"flow_direct")}${l(Object.keys(_).length>0)}</b>
                      <label
                        >${o(r,"flow_ed_name")}
                        <input type="text" .value=${_.name??""} placeholder=${g?.name_by_user??o(r,"flow_circuit",{n:d.n})}
                          @input=${f=>this._fix("circuits",h,{name:s(f)})} />
                      </label>
                      <label
                        >${o(r,"flow_ed_emitter")}
                        <select @change=${f=>this._fix("circuits",h,{emitter:s(f)})}>
                          <option value="" ?selected=${!_.emitter}>${o(r,"flow_emitter_unknown")}</option>
                          ${Sn.map(f=>c`<option value=${f} ?selected=${f===_.emitter}>${o(r,`flow_emitter_${f}`)}</option>`)}
                        </select>
                      </label>
                      <label class="check"
                        ><input type="checkbox" .checked=${_.hidden===!0}
                          @change=${f=>this._fix("circuits",h,{hidden:f.target.checked})} />
                        ${o(r,"flow_ed_hidden")}</label
                      >
                    </div>`})}
                  ${n.water?c`<div class="item">
                        <b>${o(r,"ov_hot_water")}${l(e.hot_water?.hidden===!0)}</b>
                        <label class="check"
                          ><input type="checkbox" .checked=${e.hot_water?.hidden===!0}
                            @change=${d=>this._change({hot_water:d.target.checked?{hidden:!0}:void 0})} />
                          ${o(r,"flow_ed_hidden")}</label
                        >
                      </div>`:p}
                </fieldset>`:p}
            ${n.outputs.length?c`<fieldset>
                  <legend>${o(r,"flow_ed_outputs")}</legend>
                  <p>${o(r,"flow_ed_outputs_note")}</p>
                  ${n.outputs.map(d=>{let h=e.outputs?.[d.key]??{},_=d.use&&is(d.use)?he(this.hass,d.use.state):"";return c`<div class="item">
                      <b>${Fe(this.hass,d.state)}${l(!!h.place)}</b>
                      ${_?c`<span class="hint">${o(r,"flow_ed_set_to",{value:_})}</span>`:p}
                      <label
                        >${o(r,"flow_ed_place")}
                        <select @change=${g=>this._fix("outputs",d.key,{place:s(g)})}>
                          <option value="" ?selected=${!h.place}>${o(r,"flow_place_none")}</option>
                          ${zn.filter(g=>g!=="hot_water"||u||h.place===g).map(g=>c`<option value=${g} ?selected=${g===h.place}>${o(r,`flow_place_${g}`)}</option>`)}
                        </select>
                      </label>
                      <label
                        >${o(r,"flow_ed_name")}
                        <input type="text" .value=${h.name??""} placeholder=${_}
                          @input=${g=>this._fix("outputs",d.key,{name:s(g)})} />
                      </label>
                    </div>`})}
                </fieldset>`:p}`:p}
    </div>`}};gt.properties={hass:{attribute:!1},_config:{state:!0},_titles:{state:!0}},gt.styles=pe`
    .editor {
      display: grid;
      gap: 12px;
    }
    label {
      display: grid;
      gap: 4px;
      color: var(--secondary-text-color);
    }
    label.check {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    p {
      margin: 0;
      color: var(--secondary-text-color);
    }
    fieldset {
      display: grid;
      gap: 12px;
      margin: 0;
      padding: 8px 12px 12px;
      border: 1px solid var(--divider-color);
      border-radius: 8px;
    }
    legend {
      padding: 0 6px;
      color: var(--primary-text-color);
    }
    .item {
      display: grid;
      gap: 6px;
    }
    .item + .item {
      border-top: 1px solid var(--divider-color);
      padding-top: 10px;
    }
    .item b {
      font-weight: 500;
      color: var(--primary-text-color);
    }
    .hint {
      font-size: 0.9em;
      color: var(--secondary-text-color);
    }
    .fixed {
      font-size: 0.8em;
      font-weight: 400;
      color: var(--primary-color);
      border: 1px solid var(--primary-color);
      border-radius: 10px;
      padding: 0 6px;
      margin-left: 6px;
      white-space: nowrap;
    }
    select,
    input[type="text"] {
      font: inherit;
      padding: 6px;
      color: var(--primary-text-color);
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 6px;
    }
  `;ce(Ge,_t);ce(ss,gt);var Wt=window;Wt.customCards=Wt.customCards??[];if(!Wt.customCards.some(i=>i.type===Ge)){let i=Le(navigator.language);Wt.customCards.push({type:Ge,name:o(i,"flow_card_name"),description:o(i,"flow_card_description")})}var Gi="https://github.com/aghulas/weishaupt-ebus/issues/new",Zi="field-check.yml",ds=5,An=6e3;function jn(i,r,e){return r.filter(t=>t.level==="display"||t.level==="user"||e&&t.level==="installer").flatMap(t=>{let n=i.devices.find(a=>a.id===t.device),s=t.rows.map(a=>n?.rows.find(l=>l.key===a));return n&&s.length&&s.every(a=>a)?[{question:t,device:n,rows:s}]:[]})}var Ji=i=>i.key.slice(i.key.lastIndexOf("/")+1);function cs(i,r,e){let{question:t,device:n,rows:s}=i;return s.map((a,l)=>{let u={row:a,device:T(n.label,"en"),typed:(r[l]??"").trim(),question:t.id};if(!e||!u.typed)return{...u,answer:null,verdict:"not_shown",weak:null};let d=Ji(a),h={divide:t.divide[d],step:t.step[d]},_=e.reads.map(g=>({...g,raw:g.raws?.[d]??null}));return{...u,answer:{...e,key:a.key,reads:_},verdict:Cn(a,u.typed,_,h),weak:Mn(a,_,h.divide),scale:h}})}function us(i){return i.some(r=>r.verdict==="moved"||r.verdict==="no_answer")?"retry":i.some(r=>r.verdict==="not_comparable"||r.weak&&r.verdict==="same")?"weak":"done"}function Dn(i,r){let e=i.rows.filter(n=>n.read&&!n.passive),t=n=>{let s=n.compare?.level;return s==="display"||s==="user"||r&&s==="installer"};return[...e.filter(n=>n.experimental&&t(n)),...e.filter(n=>!n.experimental)]}function Qi(i){let r=/^\s*([+\-\u2212]?\s*\d+)(?:[.,](\d+))?\s*(?:[^\d\s.,:/-][^\d]*)?$/.exec(i);if(!r)return null;let e=r[1].replace(/\s/g,"").replace("\u2212","-");return{value:Number(r[2]?`${e}.${r[2]}`:e),decimals:r[2]?.length??0}}var as=i=>i.trim().toLowerCase().replace(/\s+/g," ");function os(i){let r=/^\s*(\d{1,2})[:.h](\d{2})(?::\d{2})?\s*$/.exec(i);return r?Number(r[1])*60+Number(r[2]):null}function ls(i,r,e){return[r,...Object.values(i.values?.[r]??{})].some(n=>n!==void 0&&as(n)===as(e))}function Cn(i,r,e,t={}){let n=e.map(v=>v.raw);if(n.length===0||n.some(v=>v===null))return"no_answer";let s=n;if(!t.divide&&s.some(v=>ls(i,v,r)))return"same";let a=s.every(v=>v===s[0])?"different":"moved";if(i.values)return Object.keys(i.values).some(v=>ls(i,v,r))?a:"not_comparable";let[l,u]=[os(r),s.map(os)];if(s.some(v=>v.includes(":")))return l===null||u.some(v=>v===null)?"not_comparable":u.includes(l)?"same":a;let d=s.map(v=>t.divide?Math.floor(Number(v)/t.divide):Number(v)),h=Qi(r);if(!h||s.some(v=>v.trim()==="")||d.some(v=>!Number.isFinite(v)))return"not_comparable";let _=10**-h.decimals,g=t.step?t.step-1:0;return h.value>Math.min(...d)-_+1e-9&&h.value<Math.max(...d)+g+_-1e-9?"same":a}function Mn(i,r,e=1){let t=r.map(n=>n.raw).filter(n=>n!==null);return t.length===0?null:t.every(n=>n===ze||Te(i,n)||Ne(i,n))?"no_value":i.values?"one_state":t.every(n=>n.trim()!==""&&(e>1?Math.floor(Number(n)/e):Number(n))===0)?"zero":null}function ke(i,r,e){if(r.raw===null)return"\u2014";let t=[];return t[i.index]=r.raw,Re(i,{values:t},e)??lt(r.raw,e)}function me(i,r){let e=T(i.label,r),t=i.vendor_codes?.map(s=>s.code)??[],n=[...new Set(t.length?t:i.compare?.code?[i.compare.code]:[])].filter(s=>{let a=s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");return!new RegExp(`(?:^|[^\\w.])${a}(?!\\w|[.]\\w)`,"i").test(e)});return n.length?`${e} (${n.join(", ")})`:e}var Q=i=>i.replace(/[`|\r\n]+/g," ").trim();function Yi(i){let{row:r,answer:e}=i,n=`- ${[i.question,r.experimental].filter(Boolean).map(h=>`${h} `).join("")}\`${r.key}\` ${Q(me(r,"en"))}, ${Q(i.device)}`;if(i.verdict==="not_shown")return[`${n}: not found on the display`];let s=(e?.reads??[]).map(h=>h.raw===null?"failed":`${Q(ke(r,h,"en"))}${h.answer?` [${h.answer}]`:""}`),{divide:a,step:l}=i.scale??{},u=`${a?`, shown divided by ${a}`:""}${l?`, read in steps of ${l}`:""}`,d=i.weak&&i.verdict!=="not_comparable"?`, weak: ${{zero:"zero",no_value:"no value",one_state:"one state seen"}[i.weak]}`:"";return[`${n}: display \`${Q(i.typed)}\`, read ${s.join(" then ")||"-"}${u}: **${i.verdict.replace("_"," ")}**${d}`,...e?.telegram?[`  request \`${e.telegram}\`, ${e.reads[0]?.at??"?"}`]:[]]}function Xi({answer:i}){if(!i)return[];let r=i.device,e=Object.entries(i.versions).map(([t,n])=>`${t.replace("_"," ")} ${n}`).join(", ");return[...r?[`- ${i.address} ${r.manufacturer??"?"} "${r.ident??""}" SW ${r.software??"?"} HW ${r.hardware??"?"}`]:[],...e?[`- ${e}`]:[]]}function Ln(i){return{device:[...new Set(i.map(r=>r.device))].join(", "),lines:i.flatMap(Yi),about:[...new Set(i.flatMap(Xi))]}}function hs(i){let r=[...new Set(i.flatMap(t=>t.about))],e=t=>/ SW \S+ HW /.test(t);return[...r.filter(e),...r.filter(t=>!e(t))].join(`
`)}var ps=i=>i.flatMap(r=>r.lines).join(`
`);function _s(i){return[ps(i),hs(i)].filter(Boolean).join(`

`)}function mt(i){let r=n=>`${Gi}?${new URLSearchParams({template:Zi,title:`Field check: ${[...new Set(n.map(s=>s.device))].join(", ").slice(0,120)}`,devices:hs(n),results:ps(n)})}`,e=[],t=[];for(let n of i)t.length&&r([...t,n]).length>An&&(e.push(r(t)),t=[]),t.push(n);return t.length?[...e,r(t)]:e}var Nn=["before","after","back"];var Ae=i=>Math.max(1,Math.ceil(i/60));function qt(i,r){let e=i.devices.flatMap(t=>t.rows);return e.find(t=>t.key===r.key)??e.find(t=>t.message===r.key)}var Hn=i=>i.key.split("/").length===2;function Ze(i,r,e){let t=qt(i,r);return t?me(t,e):r.key}function ft(i,r,e,t){let n=qt(i,r),s=(r.reads[e]??[]).map(a=>Hn(r)||!n?a.answer??a.raw??"\u2014":ke(n,a,t));return[...new Set(s)].join(" / ")||"\u2014"}function ea(i,r){let e=qt(i,r);return Nn.filter(t=>r.reads[t]).map(t=>{let n=(r.reads[t]??[]).map(a=>a.raw===null&&!(Hn(r)&&a.answer)?"failed":`${Hn(r)?"":e?Q(ke(e,a,"en")):Q(a.raw??"")}${a.answer?` [${a.answer}]`:""}`.trim()),s=n.length>1&&n.every(a=>a===n[0]);return`${t} ${s?`${n[0]} twice`:n.join(" then ")||"not read"}`}).join("; ")}var ta={candidate:"**moved and came back**",unread:"**moved**, not read since",moved:"**moved**, did not come back",later:"moved only when the value was put back"};function gs(i,r){let e=r.result??{},t=["candidate","unread","moved","later"].flatMap(u=>(e[u]??[]).flatMap(d=>{let h=qt(i,d),_=h?` ${Q(me(h,"en"))}`:"";return[`- ${h?.experimental?`${h.experimental} `:""}\`${d.key}\`${_}: ${ta[u]}: ${ea(i,d)}`,...d.telegram?[`  request \`${d.telegram}\``]:[]]})),n=r.phase!=="done"?"not put back yet":r.by_hand?"put back, on the word of the owner":"put back, read again",s=(e.own??[]).map(u=>`\`${u.key}\``),a=r.about?.device,l=Object.entries(r.about?.versions??{}).map(([u,d])=>`${u.replace("_"," ")} ${d}`).join(", ");return{device:T(r.label,"en"),lines:[`Before and after, ${Q(T(r.label,"en"))}: \`${Q(r.what)}\` changed at the unit from \`${Q(r.first)}\` to \`${Q(r.next)}\`; ${n}`,...t.length?t:["- nothing moved"],`- ${e.compared??0} messages compared, ${e.silent??0} without an answer`,...s.length?[`- moving by themselves: ${s.join(", ")}`]:[]],about:[...a?[`- ${r.about?.address} ${a.manufacturer??"?"} "${a.ident??""}" SW ${a.software??"?"} HW ${a.hardware??"?"}`]:[],...l?[`- ${l}`]:[]]}}function Vt(i){let{lines:r}=i,e=mt([i]);for(;e[0].length>An&&r.length>1;)r=r.slice(0,-1),e=mt([{...i,lines:[...r,`- ${i.lines.length-r.length} more lines: paste the text copied from the page`]}]);return e}var Je=pe`
  :host { display: block; max-width: 760px; }
  h2 { font-size: 20px; font-weight: 500; margin: 0 0 8px; }
  h3 { font-size: 16px; font-weight: 500; margin: 24px 0 8px; }
  label { display: block; margin: 12px 0; }
  label.tick { display: flex; gap: 8px; align-items: center; }
  select, input[type="text"] { display: block; box-sizing: border-box; width: 100%; margin-top: 4px; padding: 10px; font: inherit;
    color: var(--primary-text-color); background: var(--card-background-color); border: 1px solid var(--divider-color); border-radius: 4px; }
  form { display: flex; flex-wrap: wrap; gap: 8px; align-items: end; }
  form label { flex: 1 1 200px; margin: 0; }
  form .wide { flex: 1 0 100%; margin: 0; }
  section { margin: 16px 0; }
  details.free, details.earlier { margin: 24px 0; }
  summary { cursor: pointer; min-height: 32px; }
  form span { padding-bottom: 10px; }
  button, a.primary { min-height: 40px; padding: 8px 14px; font: inherit; cursor: pointer; border-radius: 4px; box-sizing: border-box;
    border: 1px solid var(--divider-color); background: none; color: var(--primary-text-color); text-decoration: none; display: inline-block; }
  button.primary, a.primary { background: var(--primary-color); border-color: var(--primary-color); color: var(--text-primary-color, #fff); }
  button:disabled { opacity: 0.5; cursor: default; }
  button.link { border: 0; padding: 4px 0; min-height: 0; color: var(--primary-color); }
  .actions { display: flex; flex-wrap: wrap; gap: 8px; }
  .where { padding: 8px 12px; border-left: 3px solid var(--primary-color); }
  .secondary { color: var(--secondary-text-color); }
  .error, .different { color: var(--error-color); }
  .same { color: var(--success-color, #2e7d32); }
  .verdict { font-weight: 500; }
  ul { list-style: none; margin: 0; padding: 0; }
  li { padding: 10px 0; border-bottom: 1px solid var(--divider-color); }
  pre { white-space: pre-wrap; overflow-wrap: anywhere; }
`;var na=3e3,bt=class extends J{constructor(){super(),this.language="en",this._busy=!1,this._form={device:"",what:"",first:"",next:"",effect:""}}willUpdate(r){r.has("tree")&&(r.get("tree")?.entry_id!==this.tree.entry_id&&(this._state=this._error=void 0,this._form={device:"",what:"",first:"",next:"",effect:""}),this._ask())}connectedCallback(){super.connectedCallback(),this.tree&&this._state&&this._ask()}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._timer)}async _ask(r="",e={}){let t=this.tree.entry_id;clearTimeout(this._timer),r&&(this._busy=!0,this._error=void 0);try{let n=await this.hass.callWS({type:`weishaupt/panel/before_after${r}`,entry_id:t,...e});t===this.tree.entry_id&&(this._state=n)}catch(n){r&&(this._error=n?.code??"no_answer",this._ask())}finally{r&&(this._busy=!1)}clearTimeout(this._timer),this._state?.trial?.reading&&this.isConnected&&(this._timer=setTimeout(()=>void this._ask(),na))}_why(r){let e=[`ba_error_${r}`,`check_${r}`].find(t=>t in te.en)??"check_no_answer";return o(this.language,e)}_start(r){r.preventDefault(),this._ready()&&this._ask("_start",{...this._form})}_ready(){let{device:r,what:e,first:t,next:n,effect:s}=this._form;return!this._busy&&!!r&&!!s&&s!=="circuit_type"&&[e,t,n].every(a=>a.trim())}_new(){let r=this.language,e=s=>{this._form={...this._form,...s},this._error=void 0},t=this._state?.devices.find(s=>s.id===this._form.device),n=(s,a)=>c`<label>${o(r,s==="what"?"ba_what":`ba_${s}_value`)}
      <input type="text" maxlength=${a} autocomplete="off" .value=${this._form[s]} ?disabled=${this._busy}
        @input=${l=>e({[s]:l.target.value})} /></label>`;return c`<p>${o(r,"ba_hint")}</p><p class="secondary">${o(r,"ba_limits")}</p>
      <label>${o(r,"check_device")}
        <select ?disabled=${this._busy} @change=${s=>e({device:s.target.value,effect:""})}>
          <option value="" ?selected=${!t}>${o(r,"check_choose")}</option>
          ${this._state.devices.map(s=>c`<option value=${s.id} ?selected=${s.id===this._form.device}
            >${T(this.tree.devices.find(a=>a.id===s.id)?.label??{en:s.id},r)}</option>`)}
        </select></label>
      ${t?c`<p class="secondary">${o(r,"ba_duration",{n:Ae(t.seconds),count:t.messages})}</p>
        <form @submit=${s=>this._start(s)}>
          <div class="wide">${n("what",100)}
            <label>${o(r,"ba_effect")}
              <select ?disabled=${this._busy} @change=${s=>e({effect:s.target.value})}>
                <option value="" ?selected=${!this._form.effect}>${o(r,"check_choose")}</option>
                ${["none",...t.effects].map(s=>c`<option value=${s} ?selected=${s===this._form.effect}>${o(r,`ba_effect_${s}`)}</option>`)}
              </select></label>
            ${this._form.effect&&this._form.effect!=="none"?c`<p class="where">${o(r,`ba_told_${this._form.effect}`)}</p>`:p}
          </div>
          ${n("first",60)}${n("next",60)}
          <button class="primary" type="submit" ?disabled=${!this._ready()}>${o(r,"ba_start")}</button>
        </form>`:p}`}_moved(r){let e=this.language,t=r.result;if(!t)return p;let n=a=>c`<ul>${(t[a]??[]).map(l=>c`<li><strong>${Ze(this.tree,l,e)}</strong>
      <div>${Nn.filter(u=>l.reads[u]).map(u=>ft(this.tree,l,u,e)).join(" \u2192 ")}</div></li>`)}</ul>`,s=["candidate","unread","moved","later"].filter(a=>t[a]?.length);return c`${s.map(a=>c`<h4>${o(e,`ba_is_${a}`)}</h4>${n(a)}`)}
      ${s.length?p:c`<p>${o(e,"ba_nothing")}</p>`}
      ${t.candidate?.length?c`<p class="secondary">${o(e,"ba_candidates")}</p>`:p}
      ${t.silent?c`<p class="secondary">${o(e,"ba_silent",{n:t.silent})}</p>`:p}
      ${t.own?.length?c`<details><summary>${o(e,"ba_is_own",{n:t.own.length})}</summary>${n("own")}</details>`:p}`}_running(r){let e=this.language,{step:t,done:n,total:s,seconds:a}=r.reading;return c`<p class="where">${o(e,`ba_wait_${t}`)}</p>
      <p role="status">${o(e,"ba_progress",{done:n,total:s,n:Ae(a)})}</p>
      <p class="secondary">${o(e,"ba_close")}</p>
      ${t==="before"?c`<button type="button" ?disabled=${this._busy} @click=${()=>this._ask("_end")}>${o(e,"ba_stop")}</button>`:p}`}_button(r,e,t={},n=!1,s={}){return c`<button type="button" class=${n?"primary":""} ?disabled=${this._busy} @click=${()=>this._ask(e,t)}
      >${o(this.language,r,s)}</button>`}_open(r){let e=this.language,{first:t,next:n,phase:s}=r,a=s==="change"||s==="put_back",l=r.result?gs(this.tree,r):null;return c`<p><strong>${T(r.label,e)}</strong> · ${r.what} : ${t} → ${n}</p>
      ${a?c`<p class="where"><strong>${o(e,"ba_first",{first:t})}</strong></p>`:p}
      ${r.reading?this._running(r):c`
        ${r.error?c`<p class="error" role="alert">${this._why(r.error)}</p>`:p}
        ${s==="before"?this._button("ba_again","_end",{},!0):p}
        ${s==="change"?c`<p>${o(e,"ba_change",{first:t,next:n})}</p>
          ${r.effect==="operating_mode"?c`<p>${o(e,"ba_told_operating_mode")}</p>`:p}
          <p class="actions">${this._button("ba_changed","_read",{step:"after"},!0)}
            ${this._button("ba_give_up","_end",{},!1,{first:t})}</p>`:p}
        ${s==="put_back"?c`${this._moved(r)}
          <p>${o(e,"ba_put_back",{first:t})}</p>
          ${r.result?.moved?.length||r.result?.later?.length?c`<p>${o(e,"ba_not_back")}</p>`:p}
          <p class="actions">${this._button("ba_is_back","_read",{step:"back"},!0,{n:Ae(r.back_seconds??60)})}
            ${this._button("ba_confirm","_end",{},!1,{first:t})}
            ${this._button("ba_reread","_read",{step:"after"},!1,{next:n})}</p>`:p}
        ${s==="done"?c`<p class="same">${o(e,r.by_hand?"ba_done_by_hand":"ba_done",{first:t})}</p>${this._moved(r)}`:p}
        ${l&&s==="done"?this.send([l],Vt(l)):p}
        ${s==="done"?this._button("ba_forget","_end"):p}`}`}render(){let r=this._state;return!r||!r.devices.length&&!r.trial?p:c`<details class="free" ?open=${!!r.trial}><summary>${o(this.language,"ba_title")}</summary>
      ${this._error?c`<p class="error" role="alert">${this._why(this._error)}</p>`:p}
      ${r.trial?this._open(r.trial):this._new()}</details>`}};bt.properties={hass:{attribute:!1},tree:{attribute:!1},language:{type:String},send:{attribute:!1},_state:{state:!0},_busy:{state:!0},_error:{state:!0},_form:{state:!0}},bt.styles=Je;ce("weishaupt-before-after",bt);var wt=(i,r)=>i.devices.flatMap(e=>e.rows).find(e=>e.message===r);function Pn(i,r,e,t){let n=wt(i,r);return n?ke(n,{at:null,raw:e===null?null:String(e),answer:null,error:null},t):`${e??"\u2014"}`}var ra={put_back:"**taken and put back**",not_taken:"**not taken**",changed_again:"**taken, changed again** without a write",refused:"nothing written",not_put_back:"**not put back**",other_value:"**another value found**, not written over",unread:"**no longer read** after the write",interrupted:"**interrupted**"},sa=(i,r,e)=>{let t=Object.values(e.raws)[0];if(t===void 0)return"failed";let n=wt(i,r);return`${Q(n?ke(n,{at:null,raw:t,answer:null,error:null},"en"):t)}${e.answer?` [${e.answer}]`:""}`},ia=i=>i.length>1&&i.every(r=>r===i[0])?`${i[0]} twice`:i.join(" then ");function ms(i,r,e){let t=wt(i,r.key),n=h=>`\`${Q(Pn(i,r.key,h,"en"))}\``,s=r.labels.map(h=>Q(T(h,"en"))),a=r.outcome??"interrupted",l=r.about?.device,u=Object.entries(r.about?.versions??{}).map(([h,_])=>`${h.replace("_"," ")} ${_}`).join(", "),d=h=>Q(h?.[h.length-1]?.raw??"\u2014");return{device:s[0],lines:[`Write trial, ${s[0]}: \`${r.key}\`${t?` ${Q(me(t,"en"))}`:""} from ${n(r.first)} to ${n(r.next)}: ${ra[a]}`,...s.length>1?[`- shared with ${s.slice(1).join(", ")}`]:[],...r.reason?[`- reason \`${r.reason.code}\``]:[],...r.first_changed?["- the first value was changed by someone just before the write"]:[],...r.replaced!==null&&r.replaced!==void 0?[`- ${n(r.replaced)}, set just before the way back, was replaced`]:[],...(r.reads??[]).map(h=>`- ${h.when.replaceAll("_"," ")}: ${ia(h.reads.map(_=>sa(i,r.key,_)))}`),...r.telegram?[`- request \`${r.telegram}\``]:[],...r.stopped?["- interrupted: Home Assistant or the integration stopped during the trial"]:[],...r.by_hand?["- first value read again later, on the request of the owner"]:[],...r.kept?[`- the owner kept ${n(r.held)}`]:[],...a==="refused"?[]:[`- display during the trial: ${{none:"not looked at",yes:"showed the value written",no:"**did not show the value written**"}[e]}`],...r.others?[`- ${r.others.compared} other settings compared, ${r.others.silent} without an answer`,...r.others.changed.map(h=>`- **changed too**: \`${h.key}\` ${Q(Ze(i,h,"en"))}: \`${d(h.reads.before)}\` to \`${d(h.reads.after)}\``)]:a==="refused"?[]:["- other settings not compared"]],about:[...l?[`- ${r.about?.address} ${l.manufacturer??"?"} "${l.ident??""}" SW ${l.software??"?"} HW ${l.hardware??"?"}`]:[],...u?[`- ${u}`]:[]]}}var aa=3e3,vt=class extends J{constructor(){super(),this.language="en",this._busy=!1,this._key="",this._display="none"}willUpdate(r){r.has("tree")&&(r.get("tree")?.entry_id!==this.tree.entry_id&&(this._state=this._error=void 0,this._key="",this._display="none"),this._ask())}connectedCallback(){super.connectedCallback(),this.tree&&this._state&&this._ask()}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._timer)}async _ask(r="",e={}){let t=this.tree.entry_id;clearTimeout(this._timer),r&&(this._busy=!0,this._error=void 0);try{let n=await this.hass.callWS({type:`weishaupt/panel/write_trial${r}`,entry_id:t,language:this.language,...e});t===this.tree.entry_id&&(this._state=n)}catch(n){if(r){let{code:s,message:a}=n??{};this._error=s==="write_refused"&&a?a:this._why(s??"no_answer"),this._ask()}}finally{r&&(this._busy=!1)}clearTimeout(this._timer),this._state?.trial?.reading&&this.isConnected&&(this._timer=setTimeout(()=>void this._ask(),aa))}_why(r){return o(this.language,[`wt_error_${r}`,`check_${r}`].find(e=>e in te.en)??"check_no_answer")}_devices(r){return r.map(e=>T(this.tree.devices.find(t=>t.id===e)?.label??{en:e},this.language)).join(", ")}_name(r){let e=wt(this.tree,r);return e?me(e,this.language):r}_button(r,e,t={},n=!1,s={}){return c`<button type="button" class=${n?"primary":""} ?disabled=${this._busy} @click=${()=>this._ask(e,t)}
      >${o(this.language,r,s)}</button>`}_new(){let r=this.language,{settings:e,closed:t}=this._state,n=e.find(s=>s.key===this._key);return c`<p>${o(r,"wt_hint")}</p><p class="secondary">${o(r,"wt_limits")}</p>
      ${t?c`<p class="where">${o(r,"wt_closed")}</p>`:c`
        <label>${o(r,"wt_setting")}
          <select ?disabled=${this._busy} @change=${s=>{this._key=s.target.value,this._error=void 0}}>
            <option value="" ?selected=${!n}>${o(r,"check_choose")}</option>
            ${e.map(s=>c`<option value=${s.key} ?selected=${s.key===this._key}>${this._devices(s.devices.slice(0,1))} · ${this._name(s.key)}</option>`)}
          </select></label>
        ${n?c`${n.devices.length>1?c`<p class="where">${o(r,"wt_shared",{devices:this._devices(n.devices)})}</p>`:p}
          <p class="secondary">${o(r,"wt_duration",{n:Ae(n.seconds.before),m:Ae(n.seconds.write)})}</p>
          ${this._button("wt_prepare","_start",{key:n.key},!0)}`:p}`}`}_running(r,e){let t=this.language,{step:n,done:s,total:a,seconds:l}=r.reading;return c`<p role="status"><strong>${o(t,`wt_wait_${n}`,e)}</strong></p>
      ${a>1?c`<p>${o(t,"ba_progress",{done:s,total:a,n:Ae(l)})}</p>`:p}
      <p class="secondary">${o(t,n==="before"?"ba_close":"wt_close")}</p>
      ${n==="before"?this._button("ba_stop","_end"):p}`}_others(r){let e=this.language;return r.others?r.others.changed.length?c`<p class="error">${o(e,"wt_others_changed")}</p>
      <ul>${r.others.changed.map(t=>c`<li><strong>${Ze(this.tree,t,e)}</strong>
        <div>${ft(this.tree,t,"before",e)} → ${ft(this.tree,t,"after",e)}</div></li>`)}</ul>`:c`<p>${o(e,"wt_others_same",{n:r.others.compared})}</p>`:c`<p class="secondary">${o(e,"wt_others_none")}</p>`}_open(r){let e=this.language,t=f=>Pn(this.tree,r.key,f,e),n={first:t(r.first),next:t(r.next),held:t(r.held)},s=r.interrupted||!r.outcome?"interrupted":r.outcome,a=r.reason&&(`wt_reason_${r.reason.code}`in te.en?o(e,`wt_reason_${r.reason.code}`):r.reason.message),l=c`<p><strong>${r.labels.map(f=>T(f,e)).join(", ")}</strong> · ${this._name(r.key)}</p>`,u=c`<p class="where"><strong>${o(e,"wt_by_hand",n)}</strong></p>`;if(r.reading)return c`${l}${r.phase==="open"||r.phase==="ready"?u:p}${this._running(r,n)}`;if(r.phase==="prepare")return c`${l}<p class="error" role="alert">${this._why(r.error??"no_answer")}</p>${this._button("ba_again","_end",{},!0)}`;if(r.phase==="ready")return c`${l}<p>${o(e,"wt_held",n)}<br />${o(e,"wt_next",n)}</p>${u}
        ${r.devices.length>1?c`<p>${o(e,"wt_shared",{devices:this._devices(r.devices)})}</p>`:p}
        <p>${o(e,"wt_leave")}</p>
        <p class="actions">${this._button("wt_confirm","_confirm",{first:r.first,next:r.next},!0,n)}
          ${this._button("wt_cancel","_end")}</p>`;let d=r.phase==="done"&&(s==="put_back"||s==="changed_again"),h=c`<p class=${d?"same":r.phase==="open"?"error":""} role="status"><strong>${o(e,`wt_is_${s}`,n)}</strong></p>
      ${a?c`<p>${o(e,"wt_why",{text:a})}</p>`:p}
      ${r.replaced!==null&&r.replaced!==void 0?c`<p class="error">${o(e,"wt_replaced",{...n,held:t(r.replaced)})}</p>`:p}`;if(r.phase==="open")return c`${l}${h}<p class="where"><strong>${o(e,"ba_first",n)}</strong></p>
        ${r.error?c`<p class="error" role="alert">${this._why(r.error)}</p>`:p}
        <p class="actions">${this._button("wt_read","_read",{},!0)}
          ${r.other?this._button("wt_keep","_keep",{value:r.held},!1,n):p}</p>`;let _=ms(this.tree,r,this._display),g=s!=="refused";return c`${l}${r.by_hand||r.kept?p:h}
      ${r.by_hand?c`<p class="same">${o(e,"wt_by_owner",n)}</p>`:r.kept?c`<p>${o(e,"wt_kept",n)}</p>`:p}
      ${g?c`${r.kept?p:this._others(r)}
        <label>${o(e,"wt_display",n)}
          <select @change=${f=>{this._display=f.target.value}}>
            ${["none","yes","no"].map(f=>c`<option value=${f} ?selected=${f===this._display}>${o(e,`wt_display_${f}`)}</option>`)}
          </select></label>
        ${this.send([_],Vt(_))}`:p}
      ${this._button("ba_forget","_end")}`}render(){let r=this._state;return!r||!r.settings.length&&!r.closed&&!r.trial?p:c`<details class="free" ?open=${!!r.trial}><summary>${o(this.language,"wt_title")}</summary>
      ${this._error?c`<p class="error" role="alert">${this._error}</p>`:p}
      ${r.trial?this._open(r.trial):this._new()}</details>`}};vt.properties={hass:{attribute:!1},tree:{attribute:!1},language:{type:String},send:{attribute:!1},_state:{state:!0},_busy:{state:!0},_error:{state:!0},_key:{state:!0},_display:{state:!0}},vt.styles=Je;ce("weishaupt-write-trial",vt);var fs=new Map,yt=class extends J{constructor(){super();this._passed=new Set;this.language="en",this._device=this._key=this._typed="",this._installer=this._busy=!1,this._results=[],this._reset()}_reset(){this._questions={open:[],answered:[]},this._batch=this._answers=[],this._at=0,this._passed.clear()}willUpdate(e){e.has("tree")&&(e.get("tree")?.entry_id!==this.tree.entry_id&&(this._results=fs.get(this.tree.entry_id)??[],this._device=this._key=this._typed="",this._reset()),this._load("questions"))}async _load(e,t={}){let n=this.tree.entry_id;try{let s=await this.hass.callWS({type:`weishaupt/panel/${e}`,entry_id:n,...t});return n!==this.tree.entry_id||(this._questions=s,this._batch.length||this._more()),!0}catch{return!1}}_left(){return jn(this.tree,this._questions.open,this._installer).filter(e=>!this._passed.has(e.question.id))}_more(){this._batch=this._left().slice(0,ds).map(e=>e.question.id),this._at=0,this._answers=[]}_next(e){this._passed.add(e),this._at+=1,this._answers=[]}async _answer(e,t){if(this._busy||t&&!this._answers.some(u=>u?.trim()))return;let{id:n}=e.question,s=t?await this._ask(e.rows[0].key):null;if(t&&!s)return;let a=cs(e,this._answers,s);this._keep([...this._results.filter(u=>u.question!==n),...a]);let l=us(a);if(l==="retry"){this._answers=[];return}this._next(n),await this._load("question_answered",{question_id:n,weak:l==="weak",...Ln(a)})||(this._error=o(this.language,"check_not_kept"))}_forget(e){this._keep(this._results.filter(t=>t.question!==e)),this._passed.delete(e),this._load("question_forget",{question_id:e})}_keep(e){this._results=e,this._copied=void 0,fs.set(this.tree.entry_id,e)}_add(e,t,n){let s={row:e,device:T(t.label,"en"),typed:this._typed.trim(),answer:n,verdict:n?Cn(e,this._typed,n.reads):"not_shown",weak:n?Mn(e,n.reads):null};this._keep([...this._results,s]),this._typed=""}async _read(e,t){if(this._busy||!this._typed.trim())return;let n=await this._ask(e.key);n&&this._add(e,t,n)}async _ask(e){this._busy=!0,this._error=void 0;try{return await this.hass.callWS({type:"weishaupt/panel/check",entry_id:this.tree.entry_id,key:e})}catch(t){let n=`check_${t?.code}`;return this._error=o(this.language,n in te.en?n:"check_no_answer"),null}finally{this._busy=!1}}async _copy(e,t){try{await navigator.clipboard.writeText(e),this._copied=e,this._uncopied=void 0}catch{this._copied=void 0,this._uncopied=e;let n=t.closest(".send")?.querySelector("details"),s=n?.querySelector("pre");n?.setAttribute("open",""),s&&window.getSelection()?.setBaseAndExtent(s,0,s,s.childNodes.length)}}_name(e){return me(e,this.language)}_where(e){let{what:t,menu:n}=e.compare??{};return t||n?c`<p class="where" lang="en">${t??""}${n?c` <span class="secondary">${n}</span>`:p}</p>`:p}_ofDefinitions(){let e=this.language,t=jn(this.tree,this._questions.open,this._installer),n=t.find(d=>d.question.id===this._batch[this._at]);if(!n){let d=this._left().length;return!d&&!this._questions.answered.length&&!this._passed.size?p:c`<section><h3>${o(e,"check_questions")}</h3>
        ${d?c`<p>${o(e,"check_pause",{n:d})}</p>
            <button type="button" @click=${()=>this._more()}>${o(e,"check_more")}</button>`:c`<p>${o(e,t.length?"check_none_now":"check_none_left")}</p>`}</section>`}let{question:s,device:a,rows:l}=n,u=l.length>1;return c`<section><h3>${o(e,"check_questions")}</h3>
      <p class="secondary">${o(e,"check_question_of",{n:this._at+1,m:this._batch.length})} · ${T(a.label,e)}</p>
      <p class="where">${T(s.ask,e)}</p>
      ${s.again?c`<p class="secondary">${o(e,"check_again")}</p>`:p}
      <form @submit=${d=>{d.preventDefault(),this._answer(n,!0)}}>
        ${l.map((d,h)=>c`<label>${u?T(d.label,e):o(e,"check_display")}
          <input type="text" maxlength="60" autocomplete="off" .value=${this._answers[h]??""} ?disabled=${this._busy}
            @input=${_=>{let g=[...this._answers];g[h]=_.target.value,this._answers=g}} />
        </label>`)}
        ${u?c`<p class="secondary wide">${o(e,"check_several")}</p>`:p}
        <button class="primary" type="submit" ?disabled=${this._busy||!this._answers.some(d=>d?.trim())}
          >${o(e,this._busy?"check_reading":"check_read")}</button>
        <button type="button" ?disabled=${this._busy} @click=${()=>this._answer(n,!1)}>${o(e,"check_not_shown_button")}</button>
        <button type="button" ?disabled=${this._busy} @click=${()=>{this._error=void 0,this._next(s.id)}}>${o(e,"check_later")}</button>
      </form></section>`}_question(e,t){let n=this.language,s=t.find(d=>d.key===this._key),a=d=>c`<option value=${d.key} ?selected=${d.key===this._key}>${this._name(d)}</option>`,[l,u]=[t.filter(d=>d.experimental),t.filter(d=>!d.experimental)];return c`<label>${o(n,"check_value")}
        <select ?disabled=${this._busy} @change=${d=>{this._key=d.target.value,this._typed="",this._error=void 0}}>
          <option value="" ?selected=${!s}>${o(n,"check_choose")}</option>
          ${l.length?c`<optgroup label=${o(n,"check_open")}>${l.map(a)}</optgroup>`:p}
          ${u.length?c`<optgroup label=${o(n,"check_known")}>${u.map(a)}</optgroup>`:p}
        </select></label>
      ${s?c`${this._where(s)}
        <form @submit=${d=>{d.preventDefault(),this._read(s,e)}}>
          <label>${o(n,"check_display")}
            <input type="text" maxlength="60" autocomplete="off" .value=${this._typed} ?disabled=${this._busy}
              @input=${d=>this._typed=d.target.value} />
          </label>
          <span>${s.unit??""}</span>
          <button class="primary" type="submit" ?disabled=${this._busy||!this._typed.trim()}>${o(n,this._busy?"check_reading":"check_read")}</button>
          <button type="button" ?disabled=${this._busy} @click=${()=>this._add(s,e,null)}>${o(n,"check_not_shown_button")}</button>
        </form>`:p}`}_list(){let e=this.language,t=[];for(let n of this._results){let s=t[t.length-1];s&&n.question&&s[0].question===n.question?s.push(n):t.push([n])}return c`<h3>${o(e,"check_results")}</h3>
      <ul aria-live="polite">${t.map(n=>c`<li>
        ${n.map(s=>c`<strong>${this._name(s.row)}</strong>
        ${s.answer?c`<div>${o(e,"check_pair",{typed:s.typed,read:s.answer.reads.map(a=>ke(s.row,a,e)).join(" \u2192 ")})}</div>
          ${s.scale?.divide?c`<div class="secondary">${o(e,"check_divided",{n:s.scale.divide})}</div>`:p}
          ${s.scale?.step?c`<div class="secondary">${o(e,"check_stepped",{n:s.scale.step})}</div>`:p}`:p}
        <div class=${`verdict ${s.verdict}`}>${o(e,`check_is_${s.verdict}`)}</div>
        ${s.verdict==="not_comparable"?c`<div class="secondary">${o(e,"check_by_hand")}</div>`:p}
        ${s.weak&&s.verdict==="same"?c`<div class="secondary">${o(e,`check_weak_${s.weak}`)}</div>`:p}`)}
        <button class="link" ?disabled=${this._busy} @click=${()=>n[0].question?this._forget(n[0].question):this._keep(this._results.filter(s=>s!==n[0]))}>${o(e,"check_remove")}</button>
      </li>`)}</ul>
      ${this._send(t.map(Ln))}`}_earlier(){let e=this.language,t=new Set(this._results.map(s=>s.question)),n=this._questions.answered.filter(s=>!t.has(s.id));return n.length?c`<details class="earlier"><summary>${o(e,"check_earlier",{n:n.length})}</summary>
      <ul>${n.map(s=>c`<li>${s.ask?c`<div>${T(s.ask,e)}</div>`:p}<pre>${s.lines.join(`
`)}</pre>
        ${s.ask?c`<button class="link" ?disabled=${this._busy} @click=${()=>this._forget(s.id)}>${o(e,"check_ask_again")}</button>`:p}</li>`)}</ul>
      ${this._send(n)}</details>`:p}_send(e,t=mt(e)){let n=this.language,s=_s(e);return c`<div class="send"><p class="secondary">${o(n,"check_send_hint")}</p>
      <p class="actions">
        ${t.map((a,l)=>c`<a class="primary" href=${a} target="_blank" rel="noopener noreferrer"
          >${o(n,"check_issue")}${t.length>1?` ${l+1}/${t.length}`:""}</a>`)}
        <button type="button" @click=${a=>this._copy(s,a.currentTarget)}>${o(n,this._copied===s?"check_copied":"check_copy")}</button>
      </p>
      <p class="error" role="status">${this._uncopied===s?o(n,"check_copy_failed"):p}</p>
      <details><summary>${o(n,"check_text")}</summary><pre>${s}</pre></details></div>`}render(){let e=this.language,t=this.tree.devices.find(d=>d.id===this._device),n=this.tree.devices.filter(d=>Dn(d,!0).length),s=this.tree.devices.some(d=>d.rows.some(h=>h.experimental)),a=s||this._questions.open.some(d=>d.level==="installer"),l=c`<label>${o(e,"check_device")}
            <select ?disabled=${this._busy} @change=${d=>{this._device=d.target.value,this._key=this._typed="",this._error=void 0}}>
              <option value="" ?selected=${!t}>${o(e,"check_choose")}</option>
              ${n.map(d=>c`<option value=${d.id} ?selected=${d.id===this._device}>${T(d.label,e)}</option>`)}
            </select></label>
          ${t?this._question(t,Dn(t,this._installer)):p}`,u=this._ofDefinitions();return c`<h2>${o(e,"checks")}</h2>
      <p>${o(e,"checks_hint")}</p>
      ${this.tree.field_checks?c`${s?p:c`<p class="secondary">${o(e,"check_no_experimental")}</p>`}
          ${a?c`<label class="tick"><input type="checkbox" .checked=${this._installer} ?disabled=${this._busy}
            @change=${d=>{this._installer=d.target.checked,this._key="",this._more()}} />${o(e,"check_installer")}</label>`:p}
          ${u}
          ${this._error?c`<p class="error" role="alert">${this._error}</p>`:p}
          ${u===p?l:c`<details class="free"><summary>${o(e,"check_other")}</summary>${l}</details>`}`:c`<p class="error">${o(e,"check_bridge_too_old")}</p>`}
      ${this._results.length?this._list():p}
      ${this._earlier()}
      ${this.tree.field_checks?c`<weishaupt-before-after .hass=${this.hass} .tree=${this.tree} .language=${e}
        .send=${(d,h)=>this._send(d,h)}></weishaupt-before-after>
        <weishaupt-write-trial .hass=${this.hass} .tree=${this.tree} .language=${e}
          .send=${(d,h)=>this._send(d,h)}></weishaupt-write-trial>`:p}`}};yt.properties={hass:{attribute:!1},tree:{attribute:!1},language:{type:String},_device:{state:!0},_key:{state:!0},_typed:{state:!0},_installer:{state:!0},_busy:{state:!0},_error:{state:!0},_copied:{state:!0},_uncopied:{state:!0},_results:{state:!0},_questions:{state:!0},_batch:{state:!0},_at:{state:!0},_answers:{state:!0}},yt.styles=Je;ce("weishaupt-checks",yt);var bs=`
  dl.facts {
    display: grid;
    grid-template-columns: minmax(0, 1fr); /* one row per fact, whatever a host's own dl rule says */
    gap: 2px;
    margin: 0;
  }
  dl.facts .fact {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 12px;
  }
  dl.facts dt {
    flex: 1 1 8em;
    min-width: min-content;
    color: var(--secondary-text-color);
    overflow-wrap: break-word;
  }
  dl.facts dd {
    flex: 0 1 auto;
    min-width: 0;
    margin: 0 0 0 auto;
    text-align: right;
    overflow-wrap: break-word;
  }
  dl.facts dd button {
    max-width: 100%;
    text-align: inherit;
    white-space: normal;
    overflow-wrap: inherit;
  }
`;var ws=`
      table.settings,
      table.settings tbody,
      table.settings thead,
      table.settings .edit-row,
      table.settings .edit-row td {
        display: block;
      }
      table.settings thead tr {
        display: flex;
        justify-content: flex-end;
      }
      table.settings thead th {
        border: 0;
        padding: 2px 0;
      }
      table.settings thead th:not(.sorting) {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        white-space: nowrap;
      }
      table.settings tbody tr:not(.edit-row) {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        row-gap: 4px;
      }
      table.settings tbody tr {
        padding: 10px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      table.settings tbody tr.edit-row {
        padding: 0 8px 10px;
      }
      table.settings tbody th,
      table.settings td {
        box-sizing: border-box;
        min-width: 0;
        max-width: 100%;
        padding: 0;
        border: 0;
        overflow-wrap: anywhere;
        white-space: normal;
      }
      table.settings tbody th {
        flex: 0 0 60%;
        padding-inline-end: 8px;
        hyphens: auto;
      }
      table.settings .fold-row td {
        flex: 1 1 100%;
        padding: 0 8px;
      }
      table.settings td.value {
        flex: 0 0 40%;
        font-weight: 500;
        text-align: end;
      }
      table.settings td.value .secondary {
        font-weight: 400;
      }
      table.settings td:not(.value) {
        order: 1; /* the value beside the name, the rest under them */
      }
      table.settings td[data-label] {
        margin-inline-end: 14px;
        color: var(--secondary-text-color);
        font-size: 0.9em;
      }
      table.settings td.write {
        flex: 1 1 auto;
      }
      table.settings td.write button.link {
        margin-inline-start: 8px;
      }
      table.settings td.follow-cell {
        margin-inline-end: 0;
        text-align: start;
      }
      table.settings td button:not(.sort),
      table.settings td label {
        min-height: 32px;
      }
      table.settings td[data-label]::before,
      table.settings th[data-label]::before {
        content: attr(data-label) "\xA0: ";
        color: var(--secondary-text-color);
        font-size: 0.9em;
        font-weight: 400;
      }
      table.settings td.follow-cell::before {
        content: attr(data-label) " ";
      }
`,vs=`
      .scroll th,
      .scroll td {
        padding: 6px 4px;
        overflow-wrap: anywhere;
        hyphens: auto;
      }
      .scroll thead th {
        overflow-wrap: break-word;
        hyphens: manual;
      }
      table.stack,
      table.stack tbody,
      table.stack tr,
      table.stack tbody th,
      table.stack td {
        display: block;
      }
      table.stack thead {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        white-space: nowrap;
      }
      table.stack tbody tr {
        padding: 10px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      table.stack tbody th,
      table.stack td {
        box-sizing: border-box;
        min-width: 0;
        max-width: 100%;
        padding: 0;
        border: 0;
        overflow-wrap: anywhere;
        white-space: normal;
      }
      table.stack td[data-label]::before,
      table.stack th[data-label]::before,
      table.units td[data-label]::before {
        content: attr(data-label) "\xA0: ";
        color: var(--secondary-text-color);
        font-size: 0.9em;
        font-weight: 400;
      }
      table.stack td {
        margin-top: 3px;
      }
      table.units,
      table.units tbody {
        display: block;
      }
      table.units thead {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        white-space: nowrap;
      }
      table.units tbody tr {
        display: flex;
        flex-wrap: wrap;
        gap: 2px 14px;
        padding: 8px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      table.units tbody th,
      table.units td {
        padding: 0;
        border: 0;
      }
      table.units tbody th {
        flex: 1 1 100%;
      }
      table.units td.empty {
        display: none;
      }
`,ys=`
    .read-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin: 4px 0;
    }
    .read-bar.not-read {
      display: block;
    }
    .read-bar.not-read ul {
      margin: 2px 0 0;
      padding-left: 20px;
    }
    .top-tools {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px 16px;
      padding: 8px 16px 0;
    }
    .search-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px 8px;
      flex: 1 1 320px;
    }
    .search-bar input[type="search"] {
      flex: 1 1 200px;
      max-width: 340px;
      min-width: 0;
    }
    .filters {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    .filter-pill {
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--secondary-text-color);
      border-radius: 12px;
      padding: 2px 10px;
      font-size: 0.85em;
      cursor: pointer;
    }
    .filter-pill.active {
      border-color: var(--primary-color);
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .read-bar progress {
      width: 160px;
    }
    .table-tools {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }
    .table-tools > span:last-child {
      margin-inline-start: auto;
    }
    .follow {
      white-space: nowrap;
      font-weight: normal;
      font-size: 0.9em;
    }
    .follow.changed {
      font-style: italic;
    }
    .follow-bar {
      position: sticky;
      top: 0;
      z-index: 2;
      background: var(--card-background-color, var(--primary-background-color));
      border-bottom: 1px solid var(--divider-color);
      border-inline-start: 4px solid var(--primary-color);
    }
    .follow-bar p {
      margin: 0 0 6px;
    }
    .follow-details {
      margin: 0 0 8px;
      font-size: 0.9em;
    }
    .follow-details ul {
      margin: 4px 0 0;
      padding-inline-start: 18px;
      max-height: 160px;
      overflow-y: auto;
    }
    .writes-pill {
      border-radius: 12px;
      padding: 2px 10px;
      font-size: 0.9em;
      border: 1px solid currentColor;
      background: none;
      cursor: pointer;
    }
    .writes-pill.on {
      color: var(--success-color, var(--primary-color));
    }
    .writes-pill.off {
      color: var(--secondary-text-color);
    }
    dl.tiles {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(150px, 100%), 1fr));
      gap: 10px;
      margin: 0 0 12px;
    }
    .tile {
      min-width: 0;
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      padding: 8px 12px;
    }
    .tile dt {
      font-size: 0.9em;
    }
    .tile dd {
      margin-top: 2px;
      font-size: 1.3em;
      overflow-wrap: break-word;
    }
    .tile small {
      display: inline-block;
      white-space: nowrap;
      font-size: 0.7em;
      color: var(--secondary-text-color);
    }
    .tile.fault {
      border-color: var(--error-color);
    }
    .tile.fault dd {
      color: var(--error-color);
    }
    button.fact-value {
      padding: 0;
      border: 0;
      background: none;
      text-align: start;
      cursor: pointer;
    }
    button.fact-value:hover {
      text-decoration: underline;
    }
    table.units td.on {
      font-weight: 500;
      color: var(--primary-color);
    }
    table.units td.fault {
      font-weight: 500;
      color: var(--error-color);
    }
    table.units td.on::after {
      content: " \\25cf";
    }
    .fault-banner {
      display: grid;
      gap: 4px;
    }
    .ov-faults {
      padding-left: 1.2em;
    }
    .nav-sep {
      border-top: 1px solid var(--divider-color);
      margin: 10px 0;
    }
    .num {
      font-variant-numeric: tabular-nums;
    }
    td.code abbr {
      text-decoration: underline dotted;
      cursor: help;
    }
    th button.sort {
      background: none;
      border: none;
      padding: 0;
      font: inherit;
      color: inherit;
      cursor: pointer;
      white-space: nowrap;
    }
    th button.sort:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    .snapshot-take {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: end;
      margin: 8px 0 12px;
    }
    .snapshot-take input {
      margin-left: 6px;
    }
    .comparison h3 {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .copy-box {
      border: 1px solid var(--divider-color, #e0e0e0);
      border-radius: 8px;
      padding: 8px 12px;
      margin: 8px 0;
    }
    .copy-preview {
      margin: 8px 0;
    }
    .copy-preview td,
    .copy-preview th {
      padding: 2px 12px 2px 0;
      text-align: left;
    }
    .copy-preview tr.changed td {
      font-weight: 500;
    }
    .logger-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px 16px;
      margin: 8px 0;
    }
    .logger-group {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px;
    }
    .filter-pill:disabled {
      opacity: 0.5;
      cursor: default;
    }
    details.logger-series {
      margin: 4px 0 8px;
    }
    details.logger-series .checks {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 2px 12px;
      margin: 4px 0;
    }
    details.logger-series p {
      margin: 6px 0 0;
    }
    .logger-chart {
      position: relative;
      max-width: 1100px;
      touch-action: pan-y;
    }
    .logger-chart svg {
      width: 100%;
      height: auto;
      display: block;
    }
    .logger-chart text {
      fill: var(--secondary-text-color);
      font-size: 14px;
    }
    .logger-chart text.lane-name {
      font-size: 12px;
    }
    .logger-chart .grid line,
    .logger-chart .time line {
      stroke: var(--divider-color);
      stroke-width: 1;
    }
    .logger-chart rect.frame {
      fill: none;
      stroke: var(--divider-color);
    }
    .logger-chart path.series {
      fill: none;
      stroke-width: 2;
      stroke-linejoin: round;
    }
    .logger-chart .lane line.base {
      stroke: var(--divider-color);
    }
    .logger-chart pattern line {
      stroke: var(--secondary-text-color);
      stroke-width: 1;
      opacity: 0.45;
    }
    .logger-chart line.cursor {
      stroke: var(--primary-text-color);
      stroke-width: 1;
      stroke-dasharray: 3 3;
      pointer-events: none;
    }
    .logger-tip {
      position: absolute;
      top: 8px;
      margin: 0 8px;
      padding: 6px 8px;
      max-width: 320px;
      background: var(--card-background-color, var(--primary-background-color));
      border: 1px solid var(--divider-color);
      border-radius: 6px;
      font-size: 0.85em;
      pointer-events: none;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
    }
    .logger-tip .when {
      font-weight: 500;
      margin-bottom: 2px;
    }
    .logger-tip .swatch,
    .logger-legend .swatch {
      display: inline-block;
      width: 10px;
      height: 10px;
      border-radius: 2px;
      margin-inline-end: 6px;
      vertical-align: middle;
    }
    .logger-legend .swatch.gap {
      background: repeating-linear-gradient(45deg, var(--secondary-text-color) 0 1px, transparent 1px 4px);
      opacity: 0.6;
    }
    ul.logger-legend {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 12px;
      list-style: none;
      padding: 0;
      margin: 6px 0;
      font-size: 0.9em;
    }
    .logger-legend button {
      background: none;
      border: none;
      padding: 2px 0;
      cursor: pointer;
    }
    .logger-legend button.off {
      opacity: 0.45;
      text-decoration: line-through;
    }
    section.curve {
      margin: 8px 0 16px;
      max-width: 720px;
    }
    section.curve svg {
      width: 100%;
      height: auto;
      display: block;
    }
    .curve .grid line {
      stroke: var(--divider-color);
      stroke-width: 1;
    }
    .curve text {
      fill: var(--secondary-text-color);
      font-size: 11px;
    }
    .curve .reference line {
      stroke: var(--secondary-text-color);
      stroke-width: 1;
      stroke-dasharray: 1 3;
    }
    .curve path.line {
      fill: none;
      stroke-width: 2;
      stroke-linecap: round;
    }
    .curve path.normal {
      stroke: var(--primary-color);
    }
    .curve path.setback {
      stroke: var(--secondary-text-color);
    }
    .curve path.frost {
      stroke: var(--purple-color, #926bc7);
    }
    .curve path.preview {
      stroke: var(--accent-color, var(--primary-color));
      stroke-width: 2.5;
    }
    .curve path.chart {
      stroke-dasharray: 6 4;
    }
    .curve path.assumed {
      stroke-dasharray: 1 5;
    }
    .curve pattern line {
      stroke: var(--secondary-text-color);
      stroke-width: 1;
      opacity: 0.45;
    }
    .curve circle.now {
      fill: var(--primary-text-color);
      stroke: var(--card-background-color, var(--primary-background-color));
      stroke-width: 2;
    }
    .curve ul.legend {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 16px;
      list-style: none;
      padding: 0;
      margin: 4px 0;
      font-size: 0.9em;
    }
    .curve .swatch {
      display: inline-block;
      width: 22px;
      height: 0;
      border-top: 2px solid;
      vertical-align: middle;
      margin-inline-end: 6px;
    }
    .curve .swatch.normal {
      border-color: var(--primary-color);
    }
    .curve .swatch.setback {
      border-color: var(--secondary-text-color);
    }
    .curve .swatch.frost {
      border-color: var(--purple-color, #926bc7);
    }
    .curve .swatch.preview {
      border-color: var(--accent-color, var(--primary-color));
    }
    .curve .swatch.style {
      border-color: var(--primary-text-color);
    }
    .curve .swatch.chart {
      border-top-style: dashed;
    }
    .curve .swatch.assumed {
      border-top-style: dotted;
    }
    .curve .swatch.hatch {
      width: 16px;
      height: 12px;
      border: none;
      background: repeating-linear-gradient(45deg, transparent 0 3px, var(--secondary-text-color) 3px 4px);
      opacity: 0.6;
    }
    .curve details.unestablished ul {
      margin: 4px 0;
      padding-inline-start: 20px;
    }
    .curve .swatch.dot {
      width: 10px;
      height: 10px;
      border: none;
      border-radius: 50%;
      background: var(--primary-text-color);
    }
    a.spark {
      display: block;
      margin-top: 2px;
      line-height: 0;
    }
    a.spark svg {
      overflow: visible;
    }
    a.spark path {
      fill: none;
      stroke: var(--primary-color, #03a9f4);
      stroke-width: 1.5;
      vector-effect: non-scaling-stroke;
    }
    a.spark:hover path,
    a.spark:focus-visible path {
      stroke-width: 2.5;
    }
    .follow-cell {
      text-align: center;
    }
    .inline-check {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin: 0 0 8px;
      cursor: pointer;
    }
    details.technical {
      margin: 4px 0;
      color: var(--secondary-text-color);
      font-size: 0.9em;
    }
    form.edit details.technical {
      flex-basis: 100%;
    }
    details summary {
      cursor: pointer;
      color: var(--primary-color);
    }
    details[open] summary {
      margin-bottom: 4px;
    }
    :host {
      display: block;
      min-height: 100vh;
      background: var(--primary-background-color);
      color: var(--primary-text-color);
      font-family: var(--paper-font-body1_-_font-family, inherit);
    }
    header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px 24px;
      padding: 12px 16px;
      background: var(--app-header-background-color, var(--card-background-color));
      color: var(--app-header-text-color, var(--primary-text-color));
      border-bottom: 1px solid var(--divider-color);
    }
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 4; /* over the follow bar, under a dialog */
      display: flex;
      align-items: center;
      gap: 8px;
      box-sizing: border-box;
      height: calc(var(--header-height, 56px) + var(--safe-area-inset-top, 0px));
      padding: var(--safe-area-inset-top, 0px) 12px 0 4px;
      background: var(--app-header-background-color, var(--card-background-color));
      color: var(--app-header-text-color, var(--primary-text-color));
    }
    .toolbar h1 {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .toolbar ~ .follow-bar {
      top: calc(var(--header-height, 56px) + var(--safe-area-inset-top, 0px));
    }
    .menu-button {
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      width: 48px;
      height: 48px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: none;
      cursor: pointer;
    }
    h1 {
      font-size: 20px;
      font-weight: 400;
      margin: 0;
    }
    h2 {
      font-size: 18px;
      font-weight: 500;
      margin: 0 0 8px;
    }
    h3 {
      font-size: 16px;
      font-weight: 500;
      margin: 16px 0 4px;
    }
    .layout {
      display: grid;
      grid-template-columns: minmax(200px, 260px) 1fr;
      gap: 16px;
      padding: 16px;
    }
    .layout.narrow {
      grid-template-columns: 1fr;
    }
    nav,
    main {
      background: var(--card-background-color);
      border-radius: var(--ha-card-border-radius, 12px);
      border: 1px solid var(--divider-color);
      padding: 12px;
      min-width: 0;
    }
    nav ul {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    button.choose {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      width: 100%;
      min-height: 40px;
      padding: 6px 10px;
      border: 1px solid var(--divider-color);
      border-radius: 6px;
      background: none;
      color: var(--primary-color);
      text-align: start;
      overflow-wrap: anywhere;
      cursor: pointer;
    }
    .layout.narrow #nav-tree {
      margin-top: 8px;
    }
    .layout.narrow #nav-tree button {
      min-height: 40px; /* a finger */
    }
    .chevron {
      flex: none;
      width: 6px;
      height: 6px;
      margin: 0 3px;
      border: solid currentColor;
      border-width: 0 2px 2px 0;
      transform: rotate(-45deg);
    }
    [aria-expanded="true"] > .chevron,
    button.choose > .chevron {
      transform: rotate(45deg);
    }
    button.choose[aria-expanded="true"] > .chevron {
      transform: rotate(-135deg);
    }
    select {
      font: inherit;
      padding: 6px;
      color: var(--primary-text-color);
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 6px;
    }
    .nav-group {
      display: block;
      margin: 14px 0 2px;
      padding: 0 4px;
      color: var(--secondary-text-color);
      font-size: 0.85em;
    }
    button.device {
      display: flex;
      align-items: center;
      gap: 6px;
      width: 100%;
      margin: 4px 0 2px;
      padding: 6px 4px;
      border: 0;
      border-radius: 6px;
      background: none;
      font-weight: 500;
      text-align: start;
      cursor: pointer;
    }
    button.device[aria-disabled="true"] {
      cursor: default;
    }
    .device-name {
      flex: 1;
      min-width: 0;
      overflow-wrap: break-word;
    }
    button {
      font: inherit;
      color: inherit;
    }
    button.menu {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      width: 100%;
      text-align: start;
      border: 0;
      background: none;
      padding: 6px 8px;
      border-radius: 6px;
      cursor: pointer;
    }
    .nav-badge {
      font-size: 0.78em;
      padding: 0 6px;
      border-radius: 10px;
      background: var(--secondary-background-color);
      color: var(--primary-color);
      font-weight: 500;
    }
    .nav-badge.fault {
      flex: none;
      background: none;
      border: 1px solid currentColor;
      color: var(--error-color);
    }
    .device + ul button.menu {
      padding-inline-start: 22px; /* under the name of the device */
    }
    .device + ul button.menu.depth1 {
      padding-inline-start: 38px;
    }
    .device + ul button.menu.depth2 {
      padding-inline-start: 54px;
    }
    button.menu[aria-current="page"] {
      background: var(--secondary-background-color);
      color: var(--primary-color);
      font-weight: 500;
    }
    button:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    button.menu-button:focus-visible {
      outline-color: currentColor; /* the bar may have the primary colour */
      outline-offset: -4px;
    }
    .options {
      margin-inline-start: auto;
      display: inline-flex;
      align-items: baseline;
      gap: 8px;
    }
    a.link {
      border: 1px solid var(--divider-color);
      border-radius: 6px;
      padding: 2px 8px;
      color: var(--primary-color);
      text-decoration: none;
    }
    button.link {
      border: 1px solid var(--divider-color);
      background: none;
      border-radius: 6px;
      padding: 2px 8px;
      cursor: pointer;
      color: var(--primary-color);
    }
    button.ghost {
      border: 0;
      background: none;
      border-radius: 6px;
      padding: 2px 6px;
      cursor: pointer;
      color: var(--primary-color);
    }
    button.ghost:hover:not(:disabled) {
      background: var(--secondary-background-color);
    }
    .nowrap {
      white-space: nowrap;
    }
    .scroll {
      overflow-x: auto;
      container-type: inline-size; /* the tables follow the width they have */
    }
    table {
      border-collapse: collapse;
      width: 100%;
    }
    th,
    td {
      text-align: start;
      vertical-align: top;
      padding: 6px 8px;
      border-bottom: 1px solid var(--divider-color);
    }
    thead th {
      font-weight: 500;
      color: var(--secondary-text-color);
    }
    tbody th {
      font-weight: 400;
      min-width: 12em;
    }
    tbody tr:hover {
      background: var(--secondary-background-color);
    }
    .fold-row td {
      padding: 10px 8px;
    }
    .fold-row div {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px 16px;
    }
    .fold-row .read-bar {
      margin: 0;
    }
    .fold-row button.link {
      background: var(--card-background-color); /* on the grey of the row its text would lose contrast */
    }
    td.value .reason {
      display: inline-block; /* why there is no value: on two lines rather than a wider table */
      min-width: 14ch;
      white-space: normal;
    }
    button.fold {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 4px;
      border: 0;
      background: none;
      font-weight: 500;
      cursor: pointer;
    }
    tr.fold-row,
    tr.fold-row:hover,
    tr.edit-row,
    tr.edit-row:hover {
      background: var(--secondary-background-color);
    }
    .description,
    .secondary {
      color: var(--secondary-text-color);
      font-size: 0.9em;
    }
    .kept {
      font-style: italic;
    }
    .badge {
      white-space: nowrap;
      border-radius: 10px;
      padding: 1px 8px;
      border: 1px solid currentColor;
    }
    .badge.comfort {
      color: var(--success-color, var(--primary-color));
    }
    .badge.regulation,
    .badge.boiler {
      color: var(--primary-text-color);
      border-color: var(--warning-color, var(--primary-color));
    }
    .message {
      padding: 16px;
    }
    .message.error {
      color: var(--error-color);
    }
    /* the warning colour of the default theme is too light for text: it marks the edge, the text keeps its own */
    .message.warning,
    .follow-bar .warning {
      color: var(--primary-text-color);
      border-left: 4px solid var(--warning-color);
    }
    .follow-bar .warning {
      padding-left: 8px;
    }
    .program.unread {
      border-top: 1px solid var(--divider-color);
      padding: 10px 0;
    }
    .program + .program.unread {
      margin-top: 12px;
    }
    .program.unread + .program.unread {
      margin-top: 0;
    }
    .program.unread p {
      margin: 4px 0 0;
    }
    .program-line,
    .program-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px 12px;
    }
    .program-line .badge {
      font-size: 0.8em;
    }
    .program-line h3 {
      flex: 1 1 200px;
      margin: 0;
    }
    table.week th {
      width: 8em;
    }
    .scale {
      position: relative;
      height: 1.4em;
    }
    .scale span {
      position: absolute;
      transform: translateX(-50%);
      color: var(--secondary-text-color);
      font-size: 0.8em;
    }
    .scale span:first-child {
      transform: none;
    }
    .scale span:last-child {
      transform: translateX(-100%);
    }
    .day {
      position: relative;
      height: 14px;
      background-color: var(--secondary-background-color);
      background-image: linear-gradient(
        to right,
        transparent calc(25% - 0.5px),
        var(--divider-color) 25%,
        transparent calc(25% + 0.5px),
        transparent calc(50% - 0.5px),
        var(--divider-color) 50%,
        transparent calc(50% + 0.5px),
        transparent calc(75% - 0.5px),
        var(--divider-color) 75%,
        transparent calc(75% + 0.5px)
      );
      border-radius: 4px;
    }
    .bar {
      position: absolute;
      top: 0;
      bottom: 0;
      background: var(--primary-color);
      border-radius: 4px;
    }
    .day-text {
      font-size: 0.85em;
      color: var(--secondary-text-color);
      margin-top: 2px;
    }
    dl {
      display: grid;
      grid-template-columns: minmax(0, max-content) minmax(0, 1fr);
      gap: 6px 16px;
    }
    dt {
      color: var(--secondary-text-color);
    }
    dd {
      margin: 0;
      min-width: 0; /* a long entity id wraps inside its column instead of widening the page */
      overflow-wrap: anywhere;
    }
    code {
      overflow-wrap: anywhere;
    }
    dd ul {
      margin: 0;
      padding-inline-start: 16px;
    }
    .error {
      color: var(--error-color);
    }
    button.primary {
      border: 0;
      border-radius: 6px;
      padding: 4px 12px;
      cursor: pointer;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    button:disabled {
      opacity: 0.5;
      cursor: default;
    }
    form.edit {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px 8px;
      margin-top: 6px;
    }
    form.edit div {
      flex-basis: 100%;
    }
    input {
      font: inherit;
      padding: 4px 6px;
      color: var(--primary-text-color);
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 6px;
    }
    input[type="number"] {
      width: 6em;
    }
    input[aria-invalid="true"] {
      border-color: var(--error-color);
    }
    .day.editable {
      cursor: crosshair;
      height: 22px;
      touch-action: none;
    }
    .day.editable .bar {
      cursor: pointer;
    }
    .day.editable .bar:hover {
      background: var(--error-color);
    }
    .bar.preview {
      opacity: 0.45;
      pointer-events: none;
    }
    .drag-label {
      position: absolute;
      top: -22px;
      transform: translateX(-50%);
      padding: 1px 6px;
      border-radius: 4px;
      font-size: 0.78em;
      white-space: nowrap;
      background: var(--primary-text-color);
      color: var(--card-background-color);
      pointer-events: none;
      z-index: 3;
    }
    .day-edit {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 12px;
      margin-top: 4px;
      align-items: center;
    }
    .day-edit input {
      flex: 1 1 14em;
      min-width: 0;
    }
    tr.changed th {
      font-weight: 500;
      color: var(--primary-color);
    }
    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 8px;
    }
    .backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 10;
    }
    .dialog {
      background: var(--card-background-color);
      color: var(--primary-text-color);
      border-radius: var(--ha-card-border-radius, 12px);
      padding: 16px 20px;
      max-width: 560px;
      width: 100%;
      max-height: 90vh;
      overflow: auto;
    }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
    .bar-tools {
      display: inline-flex;
      flex: none;
      align-items: center;
      gap: 2px;
      margin-inline-start: auto;
    }
    .bar-tools .writes-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      min-height: 28px;
      margin-inline-end: 4px;
      color: inherit; /* on the bar's own colour, which may be the primary one */
    }
    button.icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: none;
      cursor: pointer;
    }
    .bar-tools button:focus-visible {
      outline-color: currentColor;
      outline-offset: -2px;
    }
    .more-actions:not([hidden]) {
      display: flex;
      flex-wrap: wrap;
      flex-basis: 100%;
      gap: 8px;
    }
    .more-actions .options {
      margin: 0;
    }
    @media (max-width: 600px) {
      dl {
        grid-template-columns: 1fr;
      }
    }
    @media (max-width: 640px) {
      .layout {
        gap: 10px;
        padding: 10px;
      }
      tbody th {
        min-width: 0;
      }
      select,
      .logger-controls > * {
        min-width: 0;
        max-width: 100%;
      }
      dl.tiles {
        grid-template-columns: 1fr 1fr;
      }
      table.week,
      table.week thead,
      table.week tbody,
      table.week tr,
      table.week th,
      table.week td {
        display: block;
      }
      table.week .scale {
        margin: 0 8px; /* over the bars of the days */
        padding: 0;
        border: 0;
      }
      table.week th {
        width: auto;
        padding-bottom: 0;
        border: 0;
      }
    }
    /* A line per setting instead of a table that scrolls sideways, by the width the table has and not that of the
     * screen: beside the two menus a tablet or a small window leaves less than a phone on its side. The settings
     * have eight columns, up to 940 px in the longest language; the other tables hold in far less. The roles
     * written on the tables keep them tables for a screen reader. */
    @container (max-width: 1100px) {
      table.settings td.value {
        white-space: normal; /* a long choice, before the table gives way to lines */
      }
    }
    @container (max-width: 940px) {
${ws}    }
    @container (max-width: 600px) {
${vs}    }
    /* A browser from before container queries (Safari 16, Chrome 105, Firefox 110): the lines on a phone, by the
     * width of the screen; on a tablet its tables scroll sideways. */
    @supports not (container-type: inline-size) {
      @media (max-width: 640px) {
${ws}${vs}      }
    }
`;function ks(i,r,e,t,n){return c`<h2>${o(i,"journal")}</h2>
    <p class="secondary">
      ${o(i,"journal_hint",{n:e})}
      <button class="link" @click=${t}>${o(i,"journal_refresh")}</button>
    </p>
    ${n?c`<p class="error" role="alert">${n}</p>`:p}
    ${r===void 0?n?p:c`<p class="secondary">${o(i,"loading")}</p>`:r.length===0?c`<p class="secondary">${o(i,"journal_empty")}</p>`:c`<div class="scroll">
            <table class="stack" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  ${["journal_time","journal_user","journal_what","journal_change","journal_read_back","journal_result","journal_frames"].map(s=>c`<th scope="col" role="columnheader">${o(i,s)}</th>`)}
                </tr>
              </thead>
              <tbody role="rowgroup">
                ${r.map(s=>{let a=Gr(s,i);return c`<tr role="row">
                    <td class="nowrap" role="cell" data-label=${o(i,"journal_time")}>${new Date(s.time*1e3).toLocaleString(ye(i))}</td>
                    <td role="cell" data-label=${o(i,"journal_user")}>${a.user}</td>
                    <td role="cell" data-label=${o(i,"journal_what")}>${a.what}</td>
                    <td role="cell" data-label=${o(i,"journal_change")}>${a.change}</td>
                    <td role="cell" data-label=${o(i,"journal_read_back")}>${a.read_back}</td>
                    <td role="cell" data-label=${o(i,"journal_result")}>${a.result}</td>
                    <td role="cell" data-label=${o(i,"journal_frames")}><code>${a.frames}</code></td>
                  </tr>`})}
              </tbody>
            </table>
          </div>`}`}function $s(i,r,e){let t=i.definitions,n=l=>{if(!l.length)return c`${o(r,"none")}`;let u=c`<ul>${l.map(h=>c`<li><code>${h}</code></li>`)}</ul>`;if(l.length<=5)return u;let d=o(r,l.length===1?"items_count_one":"items_count",{n:l.length});return c`<details><summary>${d}</summary>${u}</details>`},s=i.writes,a=l=>{let u=`cap_${l.replace(/ /g,"_")}`;return o(r,"capability",{value:u in te.en?o(r,u):l})};return c`<h2>${o(r,"definitions")}</h2>
    <dl>
      <dt>${o(r,"in_use")}</dt>
      <dd>
        ${t.version}${t.commit?c` <code>${t.commit.slice(0,7)}</code>`:p} —
        ${t.source==="bundled"?o(r,"source_bundled"):o(r,"source_file",{file:t.source})}
      </dd>
      <dt>${o(r,"ebusd")}</dt>
      <dd>
        ${i.ebusd.endpoint??"?"} · ${i.ebusd.version??"?"}${i.ebusd.own_address?` (${i.ebusd.own_address})`:""} ·
        ${a(i.ebusd.capability)} ·
        ${o(r,i.ebusd.mode==="follow"?"mode_follow":"mode_pinned",{n:i.ebusd.endpoints.length})}
      </dd>
      <dt>${o(r,"writes")}</dt>
      <dd>
        ${s?c`${o(r,e?"switch_on":"switch_off")} ·
            ${a(s.capability)} ·
            ${o(r,"per_hour",{n:s.writes_last_hour,max:s.max_per_hour})}`:o(r,"writes_off")}
      </dd>
      <dt>${o(r,"messages")}</dt>
      <dd>
        ${o(r,"readable",{usable:t.usable,readable:t.usable+t.not_usable.filter(l=>l.reason==="mismatch"||l.reason==="other").length})}
      </dd>
      <dt>${o(r,"not_usable")}</dt>
      <dd>${n(jr(t.not_usable,r))}</dd>
      <dt>${o(r,"refused")}</dt>
      <dd>${n(Object.entries(t.refused).map(([l,u])=>`${l}: ${u}`))}</dd>
      <dt>${o(r,"mismatches")}</dt>
      <dd>${n(t.mismatches.map(l=>`${l.key}: ${l.reason}${l.detail?` (${l.detail})`:""}`))}</dd>
      <dt>${o(r,"unknown_addresses")}</dt>
      <dd>${n(i.unknown_addresses)}</dd>
      <dt>${o(r,"named_from_metadata")}</dt>
      <dd>
        ${n(t.named_from_metadata.map(l=>l.disabled?`${l.entity_id} (${o(r,"disabled")})`:l.entity_id))}
      </dd>
      <dt>${o(r,"not_named")}</dt>
      <dd>${n(t.not_named)}</dd>
      ${s?c`<dt>${o(r,"read_only_settings")}</dt>
            <dd>${n(s.read_only.map(l=>`${l.key}: ${l.reason}`))}</dd>`:p}
    </dl>`}function xs(){return{_compare:void 0,_snapshots:void 0,_snapshotCache:{},_snapshotError:void 0,_deleting:void 0,_copy:void 0,_journal:void 0,_journalError:void 0,_faults:void 0,_editing:void 0,_draft:"",_rowResult:{},_weekDraft:{},_weekBase:{},_weekResult:{},_reads:{},_pending:{},_followNote:void 0,_dragPreview:void 0,_dragError:{},_logger:void 0,_loggerData:void 0,_loggerHover:void 0,_navOpen:!1,_unreadOpen:{}}}var oa=3;function Ss(i,r){let e=i?.[r];return e==null?null:Pe(e.map(([t,n])=>[zs(t),zs(n)]))}function zs(i){let[r,e]=i.split(":").map(Number);return r*60+(e||0)}function Ts(i){return(i.split("/")[1]??i).replace(/_stored$/,"").replace(/\d+$/,"")}function On(i,r){let e=[];for(let t of i.devices)for(let n of t.programs)n.key===r.key||!n.writable||n.stored_only||n.edited_on||n.slots!==r.slots||Ts(n.key)!==Ts(r.key)||e.push({device:t.label,program:n});return e}function Bt(i,r){let e=[];for(let n=1;n<=7;n++){let s=String(n),a=Ss(i,s);if(a===null)return null;let l=Ss(r,s);e.push({day:s,before:l,after:a,changed:l!==a})}let t=e.filter(n=>n.changed).map(n=>n.day);return{days:e,changed:t,writes:t.length*oa}}function Rs(i,r,e){return i.writes<=Math.max(0,e-r)}function Fn(i){let r={};for(let e of i)e.raw!==null&&(r[e.key]={raw:e.raw,value:e.value,unit:e.unit});return r}function Es(i){return i?`${i.value}${i.unit?` ${i.unit}`:""}`:null}function As(i,r,e){let t=new Map(e.map(a=>[a.key,a])),n=[...e.map(a=>a.key),...Object.keys(i).sort(),...Object.keys(r).sort()],s=[];for(let a of new Set(n)){let l=i[a],u=r[a];if(!l&&!u||l&&u&&l.raw===u.raw)continue;let d=t.get(a);s.push({key:a,device:d?.device??"",menu:d?.menu??"",label:d?.label??a,before:Es(l),after:Es(u)})}return s}var js=["established","chart","assumed"],la=(i,r)=>js.indexOf(i)>js.indexOf(r)?i:r;function kt(i,r,e,t){let n=e-t,s=r<10?i.c0_below:i.c0_from;return e+s+r*(i.a*n+i.b*n*n+i.c*n*n*n)}var It=(i,[r,e])=>i>=r-1e-9&&i<=e+1e-9;function Ds(i,r,e,t){if(i.chart.flow_max!=null&&t>i.chart.flow_max+1e-9)return null;let n=It(r,i.chart.slope)&&It(e,i.chart.x);return It(e,i.established.x)?Wn(i,r)?n?"chart":"assumed":"established":n?"chart":null}function Wn(i,r){return!It(r,i.established.slope)}function qn(i,r,e,t=.25){let n=Math.min(i.established.x[0],i.chart.x[0]),s=Math.max(i.established.x[1],i.chart.x[1]),a=[],l=null,u=Math.ceil((s-n)/t);for(let d=0;d<=u;d++){let h=Math.min(n+d*t,s),_=kt(i,r,e,e-h),g={x:h,flow:_,support:Ds(i,r,h,_)};if(l?.support&&g.support){let f=la(l.support,g.support),v=a[a.length-1],S=[e-l.x,l.flow],w=[e-h,_];v&&v.support===f&&v.points[v.points.length-1][0]===S[0]?v.points.push(w):a.push({support:f,points:[S,w]})}l=g}return a}function Cs(i,r,e=.5){let t=i-r;return Math.abs(t)>e?t:null}function Ms(i,r){return i<10!=r<10}function Vn(i,r){let e=Math.floor(Math.min(...i)/r)*r,t=Math.ceil(Math.max(...i)/r)*r;t===e&&(t=e+r);let n=[];for(let s=e;s<=t+1e-9;s+=r)n.push(Math.round(s*10)/10);return{min:e,max:t,ticks:n}}function Ls(i,r){let e=[],t=[];for(let n of["room_normal","room_setback","room_frost"]){if(!i.includes(n))continue;let s=r[n]??null;s===null?t.push(n):e.push([n,s])}return!e.some(([n])=>n!=="room_frost")&&r.room!=null&&e.unshift(["room",r.room]),{rooms:e,unread:t}}function Hs(i){let r=i.some(e=>e!=="room_frost");return e=>!r||e!=="room_frost"}function Ns(i,r,e){let t=i.points.filter(([n])=>n>=r-1e-9&&n<=e+1e-9);return t.length>1?{support:i.support,points:t}:null}var da=10;function Ps(i,r,e,t=.25){if(!(i.not_established??[]).includes("jump_slope_9_5_to_10")||r>da+1e-9)return null;let n=(d,h)=>e+d+r*(i.a*h+i.b*h*h+i.c*h*h*h),s=Math.min(i.established.x[0],i.chart.x[0]),a=Math.max(i.established.x[1],i.chart.x[1]),l=[],u=Math.ceil((a-s)/t);for(let d=0;d<=u;d++){let h=Math.min(s+d*t,a),_=n(Math.min(i.c0_below,i.c0_from),h),g=n(Math.max(i.c0_below,i.c0_from),h);Ds(i,r,h,g)!==null&&l.push([e-h,_,g])}return l.length>1?l:null}var Bn=["x_beyond_established","slope_scaling","jump_slope_9_5_to_10","changeover","flow_max"];function Os(i,r){let e=`curve_ne_${i}`;return r(e)?e:null}function Fs(i,r){return`/config/integrations/integration/${encodeURIComponent(i)}?config_entry=${encodeURIComponent(r)}`}function Ws(i,r){return!i||i.kioskMode||i.auth?.external?.config?.hasSidebar?!1:r===!0||i.dockedSidebar==="always_hidden"}var ca=6,ua=["boilers","circuits","installation"];function qs(i){return i>ca}function ha(i){return/boiler/.test(i)?"boilers":/^(module|room)\d+$/.test(i)?"circuits":"installation"}function Vs(i){if(!qs(i.length))return[{group:null,devices:i}];let r=(e,t)=>(ue(e.id)??0)-(ue(t.id)??0)||e.id.localeCompare(t.id,"en",{numeric:!0});return ua.map(e=>{let t=i.filter(n=>ha(n.id)===e);return{group:e,devices:e==="installation"?t:t.sort(r)}}).filter(e=>e.devices.length)}function Bs(i,r,e,t){return r===e||(i[r]??!qs(t))}var Is=i=>`weishaupt-nav:${i}`;function In(i,r){try{let e=JSON.parse(i?.getItem(Is(r))??"null");return!e||typeof e!="object"||Array.isArray(e)?{}:Object.fromEntries(Object.entries(e).filter(([,t])=>typeof t=="boolean"))}catch{return{}}}function Us(i,r,e,t){try{i?.setItem(Is(r),JSON.stringify({...In(i,r),[e]:t}))}catch{}}function Ks(i){let r=[];for(let e of i??[]){let t=e.lu??e.lc,n=Number(e.s);t===void 0||e.s===""||!Number.isFinite(n)||r.push([t,n])}return r.sort((e,t)=>e[0]-t[0])}function Gs(i,r,e,t,n){if(!i.length||e<=r)return null;let s=i.map(([,f])=>f),a=Math.min(...s),l=Math.max(...s),u=1,d=f=>(Math.min(Math.max(f,r),e)-r)/(e-r)*t,h=f=>l===a?n/2:u+(1-(f-a)/(l-a))*(n-2*u),_=f=>Math.round(f*10)/10,g=`M${_(d(i[0][0]))},${_(h(i[0][1]))}`;for(let f=1;f<i.length;f++)g+=`H${_(d(i[f][0]))}V${_(h(i[f][1]))}`;return g+=`H${_(t)}`,{d:g,min:a,max:l}}function Zs(i,r){return`/history?entity_id=${encodeURIComponent(i.join(","))}&start_date=${encodeURIComponent(r.toISOString())}`}function pa(i){return i.follow?i.follow.enabled&&!i.follow.blocked?i.follow.entity_id:null:i.entity_id}function _a(i,r){let e=r.split(".")[0];if(e==="binary_sensor"||e==="switch")return!0;let t=Object.keys(i.values??{}).sort();return t.length===2&&t[0]==="off"&&t[1]==="on"}function Qs(i,r){let e=[],t=new Set;for(let n of i.rows){let s=pa(n);if(!s||t.has(s))continue;let a=_a(n,s);if(!a&&n.values||!a&&n.type.startsWith("HEX"))continue;t.add(s);let l=r?.states[s]?.attributes.unit_of_measurement;e.push({key:n.key,device:i.id,entity_id:s,label:n.label,unit:a?null:typeof l=="string"&&l?l:n.unit,onoff:a,absent:n.absent,absent_below:n.absent_below??null})}return e}var Y=(...i)=>({any:i}),Kn=[{id:"gas_boiler",types:["boiler"],picks:[Y("Temperatures/supplytemp"),Y("Temperatures/returntemp"),Y("Temperatures/fluegastemp"),Y("Temperatures/outsidetemp"),Y("Operation/load"),Y("Operation/ionisation"),Y("Operation/pumpspeed"),Y("FanOperation/fanspeedset"),Y("FanOperation/fanspeedactual")]},{id:"oil_boiler",types:["oil_boiler"],picks:[Y("SensorValues/supplytemp"),Y("SensorValues/returntemp"),Y("SensorValues/fluegastemp"),Y("SensorValues/combustionairtemp"),Y("SensorValues/waterpressure"),Y("SensorValues/combustionchamberpressure"),Y("PumpLoad/value"),Y("Status/load","Load/value"),...["flame","solenoidvalve1","solenoidvalve2","cutoff","heatingrelease","diverterheating","diverterdhw"].map(i=>({any:[`Status/${i}`],onoff:!0})),{any:["PumpStatus/value"],onoff:!0}]},{id:"heating_circuit",types:null,picks:[Y("SupplyHCTemp/value"),Y("SupplyHCSetTemp/value"),{any:["OutsideTemp/value"],elsewhere:!0},{any:["MixerPump/value"],onoff:!0}]}],Js=i=>i.split("/").slice(1).join("/"),Un=["manager","system","room"];function Gn(i,r,e,t,n=()=>!0){let s=r.devices.find(d=>d.id===e);if(!s||i.types&&!i.types.includes(s.type))return[];let a=t(s),l=[],u=0;for(let d of i.picks){let h=g=>d.any.includes(Js(g.key))&&(!d.onoff||g.onoff),_=d.any.map(g=>a.find(f=>h(f)&&Js(f.key)===g)).find(Boolean);if(_&&!d.elsewhere)u+=1;else if(!_&&d.elsewhere){let g=v=>(Un.indexOf(v.type)+Un.length+1)%(Un.length+1),f=r.devices.filter(v=>v.id!==e).sort((v,S)=>g(v)-g(S));for(let v of f)if(_=t(v).find(S=>h(S)&&n(S)),_)break}_&&!l.includes(_.key)&&l.push(_.key)}return u?l:[]}var ga=4;function Ut(i,r,e,t=()=>!0){for(let l of Kn){let u=Gn(l,i,r,e,t);if(u.length)return u}let n=i.devices.find(l=>l.id===r),s=(n?e(n):[]).filter(l=>!l.onoff&&t(l)),a=s.filter(l=>Zn.has(l.unit??""));return(a.length?a:s).slice(0,ga).map(l=>l.key)}function Ys(i,r,e,t,n=()=>!0){let s=Ut(r,i.device,t,n);return i.keys.length>0&&!Kt(i.keys,s)?i.keys:Ut(r,e,t,n)}var Kt=(i,r)=>i.length===r.length&&i.every(e=>r.includes(e)),Zn=new Set(["\xB0C","\xB0F","K"]),ma=new Set(["bar","mbar","Pa","hPa","kPa","psi"]);function fa(i,r){if(i.onoff)return{band:"lane"};let e=i.unit??"";return ma.has(e)?{band:"pressure",unit:e}:Zn.has(e)?{band:"main",side:"left"}:{band:"main",side:r?"right":"left"}}function Xs(i){let r=i.some(n=>!n.onoff&&Zn.has(n.unit??"")),e={},t=[];for(let n of i){let s=fa(n,r);e[n.key]=s,s.band==="pressure"&&!t.includes(s.unit)&&t.push(s.unit)}return{places:e,pressures:t}}function Jn(i,r,e=5){if(!Number.isFinite(i)||!Number.isFinite(r))return{min:0,max:1,ticks:[0,1]};if(r<i&&([i,r]=[r,i]),r===i){let d=Math.abs(i)>1?Math.abs(i)*.1:1;i-=d,r+=d}let t=(r-i)/Math.max(1,e),n=10**Math.floor(Math.log10(t)),s=[1,2,2.5,5,10].map(d=>d*n).find(d=>d>=t)??10*n,a=Math.floor(i/s)*s,l=Math.ceil(r/s)*s,u=[];for(let d=a;d<=l+s/1e6;d+=s)u.push(Number(d.toFixed(10)));return{min:a,max:l,ticks:u}}function ei(i,r){return r.absent!==null&&Math.abs(i-r.absent)<.05?!0:r.absent_below!==null&&i<r.absent_below}function Qn(i,r){let e=[];for(let t of i??[]){let n=t.lu??t.lc;if(n===void 0)continue;let s=null;if(r.onoff)s=t.s==="on"?1:t.s==="off"?0:null;else if(t.s!==""){let a=Number(t.s);s=Number.isFinite(a)&&!ei(a,r)?a:null}e.push([n,s])}return Yn(e)}function ti(i,r,e=3600){let t=[],n;for(let s of i??[]){let a=(typeof s.start=="number"?s.start:Date.parse(s.start))/1e3;if(!Number.isFinite(a))continue;n!==void 0&&a-n>e*1.5&&t.push([n+e,null]);let l=s.mean??s.state??null,u=l===null||!Number.isFinite(l)||ei(l,r)?null:Math.round(l*1e3)/1e3;t.push([a,u]),n=a}return n!==void 0&&t.push([n+e,null]),Yn(t)}function ni(i,r,e){if(!r.length)return i;let t=i.filter(([s])=>s<e),n=$t(r,e);return Yn([...t,...n===null&&!r.some(([s])=>s<=e)?[]:[[e,n]],...r.filter(([s])=>s>e)])}function Yn(i){let r=i.map((t,n)=>[t,n]).sort((t,n)=>t[0][0]-n[0][0]||t[1]-n[1]),e=[];for(let[t]of r)if(e.length&&e[e.length-1][0]===t[0])e[e.length-1]=t;else{if(e.length&&t[1]===null&&e[e.length-1][1]===null)continue;e.push(t)}return e}function $t(i,r){let e=0,t=i.length-1,n=-1;for(;e<=t;){let s=e+t>>1;i[s][0]<=r?(n=s,e=s+1):t=s-1}return n<0?null:i[n][1]}function Xn(i,r,e){let t=[],n=r;for(let[s,a]of i){if(s>=e)break;a===null?n===null&&(n=Math.max(s,r)):n!==null&&(s>n&&t.push([n,s]),n=null)}return n!==null&&e>n&&t.push([n,e]),t}function ri(i,r,e){let t=[],n=null;for(let[s,a]of i){let l=Math.min(Math.max(s,r),e);a===1&&n===null?n=l:a!==1&&n!==null&&(l>n&&t.push([n,l]),n=null)}return n!==null&&e>n&&t.push([n,e]),t}function si(i,r,e,t,n){if(e<=r)return"";let s=S=>(Math.min(Math.max(S,r),e)-r)/(e-r)*t,a=S=>Math.round(S*10)/10,l=i.findIndex(([S])=>S>r),u=l<0?[]:i.slice(l).filter(([S])=>S<e),d=l===0?void 0:i[(l<0?i.length:l)-1],h=d?[[r,d[1]],...u]:u,_=h.length>t*2?ba(h,r,e,t):h,g="",f=!1,v=0;for(let[S,w]of _){if(w===null){f&&(g+=`H${a(s(S))}`),f=!1;continue}let j=a(n(w));f?g+=`H${a(s(S))}${j===v?"":`V${j}`}`:g+=`M${a(s(S))},${j}`,f=!0,v=j}return f&&(g+=`H${a(t)}`),g}function ba(i,r,e,t){let n=(e-r)/t,s=[],a=-1,l=[],u=()=>{if(!l.length)return;let d=l.filter(h=>h[1]!==null);if(d.length===l.length&&d.length>4){let h=d.reduce((f,v)=>v[1]<f[1]?v:f),_=d.reduce((f,v)=>v[1]>f[1]?v:f),g=new Set([d[0],h,_,d[d.length-1]]);s.push(...l.filter(f=>g.has(f)))}else s.push(...l);l=[]};for(let d of i){let h=Math.floor((d[0]-r)/n);h!==a&&(u(),a=h),l.push(d)}return u(),s}function ii(i,r,e){let t=1/0,n=-1/0,s=$t(i,r);s!==null&&(t=n=s);for(let[a,l]of i)a<=r||a>=e||l===null||(l<t&&(t=l),l>n&&(n=l));return t<=n?[t,n]:null}function ai(i){if(!i.length)return[];let r=i[0];for(let e of i.slice(1)){let t=[];for(let[n,s]of r)for(let[a,l]of e){let u=Math.max(n,a),d=Math.min(s,l);d>u&&t.push([u,d])}r=t}return r}function oi(i,r,e=8,t=0){let n=[60,300,600,900,1800,3600,7200,10800,21600,43200,86400,172800,604800],s=n.find(u=>(r-i)/u<=e)??n[n.length-1],a=[],l=typeof t=="number"?()=>t:t;for(let u=Math.floor((i+l(i))/s)*s;;u+=s){let d=u-l(u-l(i)),h=u-l(d);if(h>r)break;h>=i&&h!==a[a.length-1]&&a.push(h)}return{ticks:a,step:s}}var er=["1h","6h","24h","7d","custom"],wa={"1h":1,"6h":6,"24h":24,"7d":168},li=2*86400;function tr(i,r,e,t){if(i!=="custom")return[r-wa[i]*3600,r];if(e===void 0||t===void 0||!Number.isFinite(e)||!Number.isFinite(t))return null;let n=Math.min(t,r);return n>e?[e,n]:null}var di=i=>`weishaupt-logger:${i}`;function ci(i,r){try{let e=JSON.parse(i?.getItem(di(r))??"null");if(!e||typeof e.device!="string"||!Array.isArray(e.keys))return;let t=a=>Array.isArray(a)?a.filter(l=>typeof l=="string"):[],n=er.includes(e.period)?e.period:"24h",s=a=>typeof a=="number"&&Number.isFinite(a)?a:void 0;return{device:e.device,keys:t(e.keys),hidden:t(e.hidden),period:n,from:s(e.from),to:s(e.to)}}catch{return}}function ui(i,r,e){try{i?.setItem(di(r),JSON.stringify(e))}catch{}}function hi(i,r,e){let t=r.devices.filter(l=>e(l).length),n=t.find(l=>l.id===i?.device)??t[0];if(!n)return{device:"",keys:[],hidden:[],period:i?.period??"24h"};let s=new Set(r.devices.flatMap(l=>e(l).map(u=>u.key))),a=n.id===i?.device?i.keys.filter(l=>s.has(l)):[];return{device:n.id,keys:a,hidden:(i?.hidden??[]).filter(l=>a.includes(l)),period:i?.period??"24h",from:i?.from,to:i?.to}}function nr(i){let r=new Date(i*1e3),e=t=>String(t).padStart(2,"0");return`${r.getFullYear()}-${e(r.getMonth()+1)}-${e(r.getDate())} ${e(r.getHours())}:${e(r.getMinutes())}:${e(r.getSeconds())}`}function pi(i,r,e,t,n=nr){let s=new Set([r]);for(let d of i)for(let[h]of d.points)h>r&&h<=e&&s.add(h);let a=[...s].sort((d,h)=>d-h),l=[o(t,"logger_time"),...i.map(d=>{let h=d.onoff?o(t,"logger_onoff_unit"):d.unit??"",_=d.hourly?`, ${o(t,"logger_hourly_mean")}`:"";return h||_?`${d.label} (${h}${h?_:_.slice(2)})`:d.label})],u=a.map(d=>[n(d),...i.map(h=>{let _=$t(h.points,d);return _===null?"":String(_)})]);return fn([l,...u],t)}function _i(i,r,e,t){let n=T(i.label,t);if(i.device===e)return n;let s=r.devices.find(a=>a.id===i.device);return s?`${T(s.label,t)}: ${n}`:n}var Qe=1e3,ne=76,va=56,$e=Qe-ne-va,Gt=24,gi=280,mi=80,We=20,fi=28,ya=22;function ka(i,r,e){let{places:t,pressures:n}=Xs(i),s=_=>{if(!_.length)return;let g=_.map(v=>ii(v.points,r,e)).filter(v=>v!==null);return{scale:g.length?Jn(Math.min(...g.map(v=>v[0])),Math.max(...g.map(v=>v[1]))):Jn(0,1),units:[...new Set(_.map(v=>v.unit??""))].filter(Boolean),series:_}},a=_=>t[_.key],l=[],u=Gt,d=i.filter(_=>a(_).band==="main");d.length&&(l.push({kind:"main",top:u,height:gi,left:s(d.filter(_=>a(_).side==="left")),right:s(d.filter(_=>a(_).side==="right"))}),u+=gi+fi);for(let _ of n){let g=i.filter(f=>{let v=a(f);return v.band==="pressure"&&v.unit===_});l.push({kind:"pressure",unit:_,top:u,height:mi,left:s(g)}),u+=mi+fi}let h=i.filter(_=>a(_).band==="lane").map((_,g)=>({series:_,top:u+g*We}));return u+=h.length*We,h.length&&(u+=4),{bands:l,lanes:h,axisTop:u,height:u+ya}}var xt=(i,r,e)=>ne+(Math.min(Math.max(i,r),e)-r)/(e-r)*$e;function bi(i){let{shown:r,start:e,end:t}=i,n=ka(r,e,t),{bands:s,lanes:a,axisTop:l,height:u}=n,d=w=>xt(w,e,t),{ticks:h,step:_}=oi(e,t,8,i.offset),g=(w,j,D,H)=>F`<rect class="gap" x=${d(w)} y=${D} width=${Math.max(.5,d(j)-d(w))} height=${H}
      fill="url(#logger-gap)"><title>${i.gapText}</title></rect>`,f=w=>{let j=z=>y=>w.top+w.height-(y-z.min)/(z.max-z.min||1)*w.height,D=[...w.left?.series??[],...w.right?.series??[]],H=ai(D.map(z=>Xn(z.points,e,t))),K=w.left??w.right,N=j(K.scale),P=(z,y)=>{let C=j(z.scale),B=y?"start":"end",G=y?ne+$e+6:ne-6;return F`${z.scale.ticks.map(I=>F`<text x=${G} y=${C(I)+4} text-anchor=${B}>${i.valueText(I)}</text>`)}
        <text class="unit" x=${y?Qe-2:ne-6} y=${w.top-8} text-anchor="end">${z.units.join(", ")}</text>`},x=z=>z?z.series.map(y=>{let C=si(y.points,e,t,$e,j(z.scale));return C?F`<path class="series" transform=${`translate(${ne},0)`} d=${C} stroke=${y.color}></path>`:p}):p;return F`<g class="band">
      <g class="grid">${K.scale.ticks.map(z=>F`<line x1=${ne} x2=${ne+$e} y1=${N(z)} y2=${N(z)}></line>`)}</g>
      ${H.map(([z,y])=>g(z,y,w.top,w.height))}
      ${w.left?P(w.left,!1):p}
      ${w.right?P(w.right,!0):p}
      ${x(w.left)}${x(w.right)}
      <rect class="frame" x=${ne} y=${w.top} width=${$e} height=${w.height}></rect>
    </g>`},v=({series:w,top:j})=>F`<g class="lane">
    <text class="lane-name" x=${ne-6} y=${j+We/2+4} text-anchor="end">${w.name.length>10?`${w.name.slice(0,9)}\u2026`:w.name}<title>${w.name}</title></text>
    <line class="base" x1=${ne} x2=${ne+$e} y1=${j+We-3} y2=${j+We-3}></line>
    ${Xn(w.points,e,t).map(([D,H])=>g(D,H,j+2,We-4))}
    ${ri(w.points,e,t).map(([D,H])=>F`<rect class="on" x=${d(D)} y=${j+3}
      width=${Math.max(1,d(H)-d(D))} height=${We-6} fill=${w.color}><title>${w.name}: ${i.onText}</title></rect>`)}
  </g>`;return{body:F`
    <defs><pattern id="logger-gap" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="6"></line></pattern></defs>
    ${s.map(f)}
    ${a.map(v)}
    <g class="time">
      ${h.map(w=>F`<line x1=${d(w)} x2=${d(w)} y1=${Gt} y2=${l}></line>
        <text x=${d(w)} y=${l+15} text-anchor="middle">${i.tickText(w,_)}</text>`)}
    </g>`,height:u,axisTop:l}}var rr="__all__",Zt="__definitions__",Ye="__overview__",St="__journal__",zt="__snapshots__",Jt="__checks__",$a=20,oe="__now__",xa=500,Qt="__faults__",Tt="__logger__",vi=["#4e79a7","#f28e2b","#e15759","#76b7b2","#59a14f","#edc948","#b07aa1","#ff9da7","#9c755f","#86bcb6","#d37295","#a0cbe8"];function sr(i,r,e){let t=i.find(n=>n.id===r)?.parent??"";for(;t;){if(t===e)return!0;t=i.find(n=>n.id===t)?.parent??""}return!1}var ir="programs",Rt=class extends J{constructor(){super();this._historyAt={};this._loggerRequest=0;this._snapshotCache={};this._weekBase={};this._subscription=0;this._offset=0;this._beforeUnload=e=>{this._unwritten().length&&e.preventDefault()};this._beforeLink=e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey)return;let t=e.composedPath().find(n=>n.tagName==="A");!t?.href||t.target&&t.target!=="_self"||t.hasAttribute("download")||this._mayLeave()||(e.preventDefault(),e.stopImmediatePropagation())};this._of=e=>Qs(e,this.hass);this._usable=e=>{let t=this.hass.states[e.entity_id]?.state;if(e.onoff)return t==="on"||t==="off";let n=Number(t);return t!==void 0&&t!==""&&Number.isFinite(n)&&!(e.absent!==null&&Math.abs(n-e.absent)<.05)&&!(e.absent_below!==null&&n<e.absent_below)};this._readings={},this._history={},this._snapshotName="",this._programs={},this._available=!0,this._tick=0,this._queued={},this._reloading=!1,this._draft="",this._rowResult={},this._busy=!1,this._weekDraft={},this._weekResult={},this._reads={},this._pending={},this._hideZeroFaults=!0,this._query="",this._filter="all",this._codeSort="",this._dragError={},this._folds={},this._navOpen=!1,this._moreOpen=!1,this._unreadOpen={},this._searchOpen=!1}get _lang(){return Le(this.hass?.language)}connectedCallback(){super.connectedCallback(),window.addEventListener("beforeunload",this._beforeUnload),window.addEventListener("click",this._beforeLink,!0),this._timer=window.setInterval(()=>{this._tick+=1,this.hass&&this._loadInstallations()},3e4),this._entryId&&this._subscribe(this._entryId).catch(()=>this._retry(this._entryId))}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("beforeunload",this._beforeUnload),window.removeEventListener("click",this._beforeLink,!0),window.clearInterval(this._timer),this._stopLive()}willUpdate(e){e.has("hass")&&this.hass&&this._installations===void 0&&!this._loading&&(this._loading="installations",this._loadInstallations());let t=this._pageDevice();(e.has("_device")||e.has("_menu"))&&t&&!this._folds[t]&&(this._folds={...this._folds,[t]:!0})}_pageDevice(){return this._menu&&![Ye,St,zt,Jt,Tt,Zt].includes(this._menu)?this._device:void 0}async _loadInstallations(){try{let e=await this.hass.callWS({type:"weishaupt/panel/installations"}),t=this._installations?.find(n=>n.entry_id===this._entryId);t&&!e.some(n=>n.entry_id===t.entry_id)&&e.push(t),JSON.stringify(e)!==JSON.stringify(this._installations)&&(this._installations=e),this._error=void 0,!this._entryId&&e.length&&this._select(e[0].entry_id)}catch(e){this._installations===void 0&&(this._error=e.message)}}updated(e){(e.has("_menu")||e.has("_tree"))&&this._menu===St&&this._loadJournal(),e.has("_menu")&&this._menu===zt&&this._loadSnapshots(),(e.has("_menu")||e.has("_device")||e.has("_tree"))&&this._loadHistory(),this._menu===Tt&&this._tree&&["_menu","_logger","_tree","_tick"].some(t=>e.has(t))&&this._loadLogger(),e.has("_dialog")&&this._dialog?this.renderRoot.querySelector(".dialog button.cancel")?.focus():e.has("_editing")&&this._editing&&this.renderRoot.querySelector("form.edit input, form.edit select")?.focus(),this._returnFocus(e)}_returnFocus(e){if(this._editing||this._dialog){this._focusBack=void 0;return}let t=e.get("_dialog");if(this._focusBack=t?.target??e.get("_editing")??this._focusBack,!this._focusBack)return;if(this.renderRoot.activeElement){this._focusBack=void 0;return}let n=Array.from(this.renderRoot.querySelectorAll("button[data-edit]")).find(s=>s.dataset.edit===this._focusBack);n?.disabled||(n?.focus(),this._focusBack=void 0)}async _select(e,t=!1){this._entryId=e,t||(this._reloading=!1,this._tree=void 0,this._device=void 0,this._menu=void 0,Object.assign(this,xs()),this._folds=In(this._storage(),e)),this._readings={},this._history={},this._historyAt={},this._programs={},this._queued={};try{let n=await this.hass.callWS({type:"weishaupt/panel/tree",entry_id:e});if(this._entryId!==e)return;this._tree=n,this._loadFaults(0),n.devices.some(s=>s.id===this._device)||(this._device=n.devices[0]?.id,this._menu=n.devices[0]?.menus[0]?.id),t||(this._menu=Ye),await this._subscribe(e)}catch(n){if(this._entryId!==e)return;if(t)throw n;this._retry(e)}}_retry(e,t=0){this._reloading=!0,window.setTimeout(()=>{this._entryId!==e||!this.isConnected||this._select(e,!0).then(()=>{this._entryId===e&&(this._reloading=!1)},()=>this._retry(e,t+1))},t<15?2e3:1e4)}_loadFaults(e){window.clearTimeout(this._faultTimer),this._faultTimer=window.setTimeout(async()=>{let t=this._entryId;if(t)try{let n=await this.hass.callWS({type:"weishaupt/panel/faults",entry_id:t});this._entryId===t&&(this._faults=n)}catch{}},e)}async _readFaults(e){let t=await this.hass.callWS({type:"weishaupt/panel/read_faults",entry_id:this._entryId,device:e});this._queued={...this._queued,[`faults:${e}`]:t}}_report(){let e=this._tree,t=this._lang,n=ct(e,this._readings,t),s=new Date().toLocaleString(ye(t)),a=Fr(n,t,{title:o(t,"report_title"),subtitle:o(t,"report_subtitle",{date:s,version:e.definitions.version})}),l=window.open("","_blank");if(!l){this._rowResult={...this._rowResult,__report__:{text:o(t,"report_blocked"),error:!0}};return}l.document.open(),l.document.write(a),l.document.close(),l.focus(),l.print()}_csv(){let e=this._tree,t=this._lang,n=new Blob([Or(ct(e,this._readings,t),t)],{type:"text/csv;charset=utf-8"}),s=document.createElement("a");s.href=URL.createObjectURL(n),s.download=`weishaupt-settings-${new Date().toISOString().slice(0,10)}.csv`,s.click(),window.setTimeout(()=>URL.revokeObjectURL(s.href),1e3)}_faultsView(e){let t=this._lang,n=this._queued[`faults:${e.device}`],s=a=>a==null?"-":String(a);return c`<h2>${T(e.label,t)} — ${o(t,"faults")}</h2>
      ${e.not_listened?c`<p class="secondary">${o(t,"faults_unread",{n:e.not_listened})}</p>
            ${n?.job?c`<p class="secondary" role="status">${bn(n.job,t)}</p>
                  ${this._notRead(n.job)}`:n!==void 0?c`<p class="secondary" role="status">${Lt(n,t)}</p>`:e.to_read===0||e.unread===0?c`<p class="secondary">${o(t,"faults_read_once")}</p>`:c`<p>
                    <button class="link" @click=${()=>this._readFaults(e.device)}>${o(t,"read_now")}</button>
                    <span class="secondary"
                      >${o(t,"read_cost",{n:e.to_read,s:Math.round(e.to_read*2.2)})}</span
                    >
                  </p>`}`:p}
      ${e.history?c`<h3>${o(t,"fault_history")}</h3>
            ${e.history.entries===null?c`<p class="secondary">${o(t,"day_unread")}</p>`:e.history.entries.length===0?c`<p class="secondary">${o(t,"fault_none")}</p>`:c`${e.history.ordered?p:c`<p class="secondary">${o(t,"fault_unordered")}</p>`}
                    <div class="scroll">
                      <table class="stack" role="table">
                        <thead role="rowgroup">
                          <tr role="row">
                            <th scope="col" role="columnheader">${o(t,"fault_code")}</th>
                            <th scope="col" role="columnheader">${o(t,"fault_text")}</th>
                            <th scope="col" role="columnheader">${o(t,"fault_values")}</th>
                            <th scope="col" role="columnheader">${o(t,"fault_slot")}</th>
                          </tr>
                        </thead>
                        <tbody role="rowgroup">
                          ${e.history.entries.map(a=>c`<tr role="row">
                              <th role="rowheader" scope="row" class="nowrap" data-label=${o(t,"fault_code")}>${a.code}</th>
                              <td role="cell" data-label=${o(t,"fault_text")}>${T(a.text,t)||"-"}</td>
                              <td role="cell" class="secondary" data-label=${o(t,"fault_values")}>
                                ${a.values.map(l=>`${T(l.label,t)} ${l.value_labels?T(l.value_labels,t):l.value===null?"-":`${lt(l.value,t)}${l.unit?` ${l.unit}`:""}`}`).join(" \xB7 ")}
                              </td>
                              <td role="cell" data-label=${o(t,"fault_slot")}>${a.slot}</td>
                            </tr>`)}
                        </tbody>
                      </table>
                    </div>
                    <p class="secondary">${o(t,"fault_no_time")}</p>`}`:p}
      ${e.counters?(()=>{let a=e.counters.filter(u=>u.count===0).length,l=this._hideZeroFaults?e.counters.filter(u=>u.count!==0):e.counters;return e.counters.length&&e.counters.every(u=>u.count===null)?c`<h3>${o(t,"fault_counters")}</h3><p class="secondary">${o(t,"day_unread")}</p>`:c`<h3>${o(t,"fault_counters")}</h3>
              ${a>0?c`<label class="inline-check secondary">
                    <input
                      type="checkbox"
                      .checked=${this._hideZeroFaults}
                      @change=${u=>this._hideZeroFaults=u.target.checked}
                    />
                    ${o(t,"fault_hide_zero",{n:a})}
                  </label>`:p}
              ${l.length===0?c`<p class="secondary">${o(t,"fault_all_zero")}</p>`:c`<div class="scroll">
                    <table>
                      <thead>
                        <tr>
                          <th scope="col">${o(t,"fault_number")}</th>
                          <th scope="col">${o(t,"fault_count")}</th>
                          <th scope="col">${o(t,"fault_text")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${l.map(u=>c`<tr>
                            <th scope="row">${u.number}</th>
                            <td class=${u.count?"num":"secondary num"}>
                              ${u.count===null?o(t,"day_unread"):u.count}
                            </td>
                            <td>${T(u.text,t)||"-"}</td>
                          </tr>`)}
                      </tbody>
                    </table>
                  </div>`}`})():p}
      ${e.log?c`<h3>${o(t,"fault_log")}</h3>
            <p>
              ${e.log.entry?o(t,"fault_log_fields",{id:s(e.log.entry.id),code:Ir(e.log.entry.code,e.log.entry.fault,t),type:s(e.log.entry.type),device:s(e.log.entry.device),time:s(e.log.entry.time)}):o(t,"day_unread")}
            </p>
            <p class="secondary">${o(t,"fault_log_hint")}</p>`:p}`}async _readProgram(e){if(!this._entryId)return;let t=await this.hass.callWS({type:"weishaupt/panel/read_program",entry_id:this._entryId,program:e});this._queued={...this._queued,[e]:t}}async _subscribe(e){this._stopLive();let t=this._subscription,n=await this.hass.connection.subscribeMessage(s=>{t===this._subscription&&this._live(s)},{type:"weishaupt/panel/subscribe",entry_id:e});t===this._subscription?this._unsubscribe=n:n()}_stopLive(){this._subscription+=1,this._unsubscribe?.(),this._unsubscribe=void 0}_live(e){if(this._offset=Date.now()/1e3-e.now,e.reloaded){this._unsubscribe=void 0,this._reads=Object.fromEntries(Object.entries(this._reads).map(([t,n])=>[t,n.job&&!n.job.ended?{...n,reloaded:!0}:n])),this._entryId&&this._retry(this._entryId);return}if(e.available!==void 0&&(this._available=e.available,this._away=e.away),e.readings){this._readings={...this._readings,...e.readings};let t=new Set((this._faults??[]).flatMap(n=>n.keys));Object.keys(e.readings).some(n=>t.has(n))&&this._loadFaults(1e3)}if(e.programs){for(let[t,n]of Object.entries(e.programs))this._weekReceived(t,n);this._programs={...this._programs,...e.programs}}if(e.jobs){let t=e.jobs;this._reads=Object.fromEntries(Object.entries(this._reads).map(([n,s])=>[n,s.job&&t[s.job.id]?{...s,job:t[s.job.id]}:s])),this._queued=Object.fromEntries(Object.entries(this._queued).map(([n,s])=>[n,s.job&&t[s.job.id]?{...s,job:t[s.job.id]}:s]))}}_scope(e,t){return e?t?`${e}|${t}`:e:rr}async _readCall(e,t){let n=this._reads[e]??{},s={type:"weishaupt/panel/read_rows",entry_id:this._entryId,start:t};n.device&&(s.device=n.device),n.menu&&(s.menu=n.menu);try{let a=await this.hass.callWS(s);this._reads={...this._reads,[e]:t?{...n,price:void 0,job:a.job}:{...n,price:a}}}catch(a){this._reads={...this._reads,[e]:{...n,error:a.message}}}}_price(e,t){let n=this._scope(e,t);this._reads={...this._reads,[n]:{device:e,menu:t}},this._readCall(n,!1)}async _stopRead(e){let t=this._reads[e];if(t?.job)try{let n=await this.hass.callWS({type:"weishaupt/panel/stop_read",entry_id:this._entryId,job:t.job.id});this._reads={...this._reads,[e]:{...t,job:n}}}catch(n){this._reads={...this._reads,[e]:{...t,error:n.message}}}}_notRead(e){let t=Br(e,n=>this._rowLabel(n),this._lang);return t.length?c`<div class="read-bar not-read" role="status">
      ${e.not_read?c`<strong>${o(this._lang,"bridge_not_read")}</strong>`:p}
      <ul>${t.map(n=>c`<li>${n}</li>`)}</ul>
    </div>`:p}_rowLabel(e){for(let t of this._tree?.devices??[]){let n=t.rows.find(s=>s.messages.includes(e));if(n)return`${T(t.label,this._lang)} \u2014 ${T(n.label,this._lang)}`}}_dismissRead(e){let t={...this._reads};delete t[e],this._reads=t}_readBar(e,t){let n=this._lang,s=this._scope(e,t),a=this._reads[s],l=o(n,e?t?"read_scope_menu":"read_scope_device":"read_scope_all");if(!a)return c`<p class="read-bar"><button class="link" @click=${()=>this._price(e,t)}>${l}</button></p>`;let u=c`<button class="link" @click=${()=>this._dismissRead(s)}>${o(n,"dismiss")}</button>`;if(a.error)return c`<p class="read-bar error" role="alert">${a.error} ${u}</p>`;if(a.job){let d=!a.job.ended&&!a.reloaded;return c`<p class="read-bar" role="status">
          ${a.reloaded?o(n,"job_reload"):bn(a.job,n)}
          ${d&&a.job.total?c`<progress max=${a.job.total} value=${a.job.done}></progress>`:p}
          ${d?c`<button class="link" @click=${()=>this._stopRead(s)}>${o(n,"read_stop")}</button>`:u}
        </p>
        ${a.reloaded?p:this._notRead(a.job)}`}return a.price?c`<p class="read-bar">
      <strong>${l}</strong> ${Vr(a.price,n)}
      <span class="secondary">${o(n,this._tree?.ebusd.bridge?"bridge_scope_hint":"read_scope_hint")}</span>
      ${a.price.queued?c`<button class="primary" @click=${()=>this._readCall(s,!0)}>${o(n,"read_start")}</button>`:p}
      ${u}
    </p>`:c`<p class="read-bar secondary">${o(n,"loading")}</p>`}_follows(){return(this._tree?.devices??[]).flatMap(e=>[...e.rows.map(t=>t.follow),...e.programs.map(t=>t.follow)]).filter(e=>!!e)}_followed(e){return this._pending[e.entity_id]??e.enabled}_toggle(e,t){this._pending=Ht(this._pending,[e],t),this._followNote=void 0}_followCell(e,t=!0,n=""){let s=this._lang;if(!e)return p;if(e.blocked)return c`<span class="secondary">${o(s,"follow_blocked")}</span>`;let a=this._pending[e.entity_id]!==void 0,l=n?`${o(s,"follow")} \u2014 ${n}`:o(s,"follow");return c`<label class=${a?"follow changed":"follow"}>
      <input type="checkbox" aria-label=${l} .checked=${this._followed(e)}
        @change=${u=>this._toggle(e,u.target.checked)} />
      ${t?o(s,"follow"):p}
    </label>`}_followBar(){let e=this._lang,t=wn(this._pending,this._follows()),n=t.enable.length+t.disable.length;return n?c`<div class="message follow-bar" role="status">
      <p>${o(e,"follow_pending",{n,enable:t.enable.length,disable:t.disable.length})}</p>
      ${t.enable.length?c`<p class="secondary">${o(e,"follow_reload",{s:30})}</p>`:p}
      ${t.defaultsOff?c`<p class="warning">${o(e,"follow_defaults_off",{n:t.defaultsOff})}</p>`:p}
      <details class="follow-details">
        <summary>${o(e,"follow_details",{n})}</summary>
        <ul>
          ${t.enable.map(s=>c`<li><code>+ ${s}</code></li>`)}
          ${t.disable.map(s=>c`<li><code>− ${s}</code></li>`)}
        </ul>
      </details>
      <button class="primary" ?disabled=${this._busy} @click=${()=>this._applyFollow()}>${o(e,"follow_apply")}</button>
      <button class="link" @click=${()=>this._pending={}}>${o(e,"follow_discard")}</button>
    </div>`:this._followNote?c`<div class=${this._followNote.error?"message error":"message"} role="status">
            ${this._followNote.text}
            <button class="ghost" type="button" aria-label=${o(e,"dismiss")} @click=${()=>this._followNote=void 0}>
              ×
            </button>
          </div>`:p}async _applyFollow(){let e=this._lang,t=wn(this._pending,this._follows());this._busy=!0;try{let n=await this.hass.callWS({type:"weishaupt/panel/follow",entry_id:this._entryId,enable:t.enable,disable:t.disable});this._pending={};let s=[o(e,"follow_done",{enabled:n.enabled.length,disabled:n.disabled.length})];n.refused.length&&s.push(o(e,"follow_refused",{n:n.refused.length})),n.reload&&s.push(o(e,"follow_reload_soon",{s:n.reload_after})),this._followNote={text:s.join(" "),error:n.refused.length>0},this._entryId&&await this._select(this._entryId,!0)}catch(n){this._followNote={text:n.message,error:!0}}finally{this._busy=!1}}_open(e){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}_age(e){return Cr(Date.now()/1e3-this._offset-e.when,this._lang)}render(){let e=Ws(this.hass,this.narrow);return c`${e?this._toolbar():p}${this._content(!e)}`}_toolbar(){return c`<div class="toolbar">
      <button type="button" class="menu-button" aria-label=${o(this._lang,"menu")} @click=${()=>this._toggleMenu()}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path fill="currentColor" d="M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z" />
        </svg>
      </button>
      <h1>${o(this._lang,"title")}</h1>
      ${this.narrow&&this._installations?.length&&!this._error?this._narrowTools():p}
    </div>`}_toggleMenu(){this.dispatchEvent(new CustomEvent("hass-toggle-menu",{detail:{},bubbles:!0,composed:!0}))}_content(e){let t=this._lang;if(this._error)return c`<div class="message error" role="alert">${this._error}</div>`;if(this._installations===void 0)return c`<div class="message">${o(t,"loading")}</div>`;if(!this._installations.length)return c`<div class="message">${o(t,"no_installation")}</div>`;let n=this._installations.length>1?c`<label
          >${o(t,"installation")}
          <select @change=${d=>{let h=d.target;this._mayLeave()?this._select(h.value):h.value=this._entryId??""}}>
            ${this._installations.map(d=>c`<option value=${d.entry_id} ?selected=${d.entry_id===this._entryId}>${d.title}</option>`)}
          </select></label
        >`:p,s=["__report__","__clock__"].filter(d=>this._rowResult[d]).map(d=>{let h=this._rowResult[d];return c`<span class=${h.error?"error":"secondary"} role=${d==="__report__"?"alert":"status"}>
        ${h.text}
        <button class="ghost" type="button" aria-label=${o(t,"dismiss")} @click=${()=>this._dismissRowResult(d)}>×</button>
      </span>`}),a=this.narrow?e||n!==p||s.length||this._moreOpen?c`<header>
            ${e?c`<h1>${o(t,"title")}</h1>${this._narrowTools()}`:p}
            ${n}
            <div id="more-actions" class="more-actions" ?hidden=${!this._moreOpen}
              @keydown=${d=>{d.key==="Escape"&&(this._moreOpen=!1,this.renderRoot.querySelector("button.more")?.focus())}}>${this._actions()}</div>
            ${s}
          </header>`:p:c`<header>
          ${e?c`<h1>${o(t,"title")}</h1>`:p}
          ${n} ${this._clock()} ${this._writesPill()} ${this._actions()} ${s} ${this._optionsLink()}
        </header>`,l=!this.narrow||this._searchOpen||this._searchActive(),u=!this.narrow||this._reads[rr]!==void 0;return c`
      ${a}
      ${this._tree?this._faultBanner(this._tree):p}
      ${this._available?p:c`<div class="message warning" role="status">${o(t,this._tree?.ebusd.bridge?this._away==="broker_unavailable"?"broker_unavailable":"bridge_offline":"unavailable")}</div>`}
      ${this._reloading?c`<div class="message" role="status">${o(t,"reloading")}</div>`:p}
      ${this._tree&&(l||u)?c`<div class="top-tools">${l?this._searchBar():p}${u?this._readBar():p}</div>`:p}
      ${this._followBar()}
      ${this._tree?this._body(this._tree):c`<div class="message">${o(t,"loading")}</div>`}
      ${this._dialog?this._confirmDialog(this._dialog.answer,this._dialog.boiler):p}
    `}_actions(){let e=this._lang;return c`${this._tree?c`<button class="link" @click=${()=>this._report()}>${o(e,"report")}</button>
            <button class="link" @click=${()=>this._csv()}>${o(e,"export_csv")}</button>`:p}
      ${this._tree?.writes?.clock_writable?c`<button class="link" data-edit="__clock__" ?disabled=${this._busy} @click=${()=>this._setClock()}>
            ${o(e,"set_clock")}
          </button>`:p}
      ${this.narrow?c`${this._tree&&!this._reads[rr]?c`<button class="link" @click=${()=>{this._moreOpen=!1,this._price()}}>${o(e,"read_scope_all")}</button>`:p}${this._clock()}${this._optionsLink()}`:p}`}_narrowTools(){let e=this._lang,t=this._searchOpen||this._searchActive();return c`<span class="bar-tools">
      ${this._writesPill()}
      ${this._tree?c`<button type="button" class="icon search" aria-label=${o(e,"search")} title=${o(e,"search")}
            aria-expanded=${t?"true":"false"} @click=${()=>this._toggleSearch(!t)}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path fill="currentColor" d="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z" />
            </svg>
          </button>`:p}
      <button type="button" class="icon more" aria-label=${o(e,"more_actions")} title=${o(e,"more_actions")}
        aria-expanded=${this._moreOpen?"true":"false"}
        @click=${()=>this._moreOpen=!this._moreOpen}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path fill="currentColor" d="M12,16A2,2 0 1,1 12,20A2,2 0 1,1 12,16M12,10A2,2 0 1,1 12,14A2,2 0 1,1 12,10M12,4A2,2 0 1,1 12,8A2,2 0 1,1 12,4Z" />
        </svg>
      </button>
    </span>`}async _toggleSearch(e){if(this._searchOpen=e,!e){this._clearSearch();return}this._moreOpen=!1,await this.updateComplete,window.scrollTo?.({top:0}),this.renderRoot?.querySelector('input[type="search"]')?.focus()}async _call(e){this._busy=!0;try{let t=await this.hass.callWS({...e,entry_id:this._entryId,language:this._lang});return t.guard&&this._tree?.writes&&(this._tree={...this._tree,writes:{...this._tree.writes,...t.guard}}),t}catch(t){let n=t,s=!n?.code||n.code==="connection_lost"||/connection/i.test(n.message??"");return{status:"refused",code:s?"interrupted":n.code,message:s?o(this._lang,"interrupted"):n.message||n.code}}finally{this._busy=!1}}_switchOn(){let e=this._tree?.writes;if(!e)return!1;let t=e.switch_entity_id?this.hass.states[e.switch_entity_id]:void 0;return t?t.state==="on":e.switch}_writesPill(){let e=this._tree?.writes;if(!e)return p;let t=this._lang,n=this._switchOn(),s=e.switch_entity_id?this.hass.states[e.switch_entity_id]:void 0,a=typeof s?.attributes.writes_last_hour=="number"?s.attributes.writes_last_hour:e.writes_last_hour,l=typeof s?.attributes.max_writes_per_hour=="number"?s.attributes.max_writes_per_hour:e.max_per_hour,u=n?o(t,"writes_pill_on",{n:a,max:l}):o(t,"writes_pill_off"),d=this.narrow?c`<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path fill="currentColor" d=${n?"M18,20V10H6V20H18M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6C4.89,22 4,21.1 4,20V10A2,2 0 0,1 6,8H15V6A3,3 0 0,0 12,3A3,3 0 0,0 9,6H7A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18Z":"M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z"} />
        </svg><span aria-hidden="true">${n?`${a}/${l}`:o(t,"writes")}</span><span class="visually-hidden">${u}</span>`:u;return e.switch_entity_id?c`<button class="writes-pill ${n?"on":"off"}" title=${u} @click=${()=>this._open(e.switch_entity_id)}>
        ${d}
      </button>`:c`<span class="writes-pill ${n?"on":"off"}" title=${u}>${d}</span>`}_switchOffHint(){let e=this._lang,t=this._tree?.writes?.switch_entity_id;return c`<div class="error">
      ${o(e,"switch_off_hint")}
      ${t?c` <button class="link" type="button" @click=${()=>this._open(t)}>${o(e,"open_switch")}</button>`:p}
    </div>`}_resultText(e){let t=this._lang;return e.status==="refused"?{text:Er(t,e.code,e.message??""),error:!0}:e.kind==="clock"||e.requested!==void 0?{text:o(t,"clock_sent",{requested:e.requested??"",frame:e.frame??"",result:e.result_text??e.result??""}),error:e.result!=="sent"}:{text:o(t,"written_line",{before:_e(e.before??"-",t),after:_e(e.after??"",t),frame:e.frame?` (${e.frame})`:"",result:e.result_text??e.result??""}),error:e.result!=="ok"&&e.result!=="unchanged"}}_writing(e,t=!1){this._rowResult={...this._rowResult,[e]:{text:o(this._lang,t?"writing_boiler":"writing"),error:!1}}}async _writeRow(e){let t=e.writable,n=Number(this._draft);this._writing(e.key);let s=await this._call({type:"weishaupt/panel/write",key:t.key,value:n});this._handle(s,e.key),s.status!=="refused"&&(this._editing=void 0)}_handle(e,t){if(e.status==="confirm"){this._dismissRowResult(t);let n=this._rowByKey(t)?.writable?.risk==="boiler";this._dialog={answer:e,target:t,boiler:n};return}this._rowResult={...this._rowResult,[t]:this._resultText(e)}}async _setClock(){this._writing("__clock__"),this._handle(await this._call({type:"weishaupt/panel/clock"}),"__clock__")}async _confirmed(){let e=this._dialog;this._dialog=void 0,this._writing(e.target,e.boiler);let t=await this._call({type:"weishaupt/panel/confirm",pending_id:e.answer.pending_id});this._rowResult={...this._rowResult,[e.target]:this._resultText(t)}}async _withdrawn(){let e=this._dialog;this._dialog=void 0,await this._call({type:"weishaupt/panel/cancel",pending_id:e.answer.pending_id})}_dialogKeydown(e){if(e.key==="Escape"){this._withdrawn();return}if(e.key!=="Tab")return;let t=e.currentTarget,n=Array.from(t.querySelectorAll("summary, button:not([disabled]), [href], input, select, [tabindex]:not([tabindex='-1'])"));if(!n.length)return;let s=n[0],a=n[n.length-1],l=this.renderRoot instanceof ShadowRoot?this.renderRoot.activeElement:document.activeElement;e.shiftKey&&l===s?(e.preventDefault(),a.focus()):!e.shiftKey&&l===a&&(e.preventDefault(),s.focus())}_confirmDialog(e,t=!1){let n=this._lang,s=e.placeholders??{},a=e.kind==="clock";return c`<div
      class="backdrop"
      @click=${l=>l.target===l.currentTarget&&void this._withdrawn()}
    >
      <div
        class="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        @keydown=${l=>this._dialogKeydown(l)}
      >
        <h2 id="confirm-title">${o(n,"confirm_title",{setting:s.setting??"",device:s.device??""})}</h2>
        ${a?c`<p>${o(n,"clock_current",{current:s.current??"-"})}</p>
              <p>${o(n,"clock_confirm",{send_at:s.send_at??"",late:s.late??"",lead:s.lead??""})}</p>`:c`<dl>
                <dt>${o(n,"current")}</dt>
                <dd>${_e(s.current??"",n)}</dd>
                <dt>${o(n,"new_value")}</dt>
                <dd><strong>${_e(s.requested??"",n)}</strong></dd>
                <dt>${o(n,"allowed")}</dt>
                <dd>${_e(s.allowed??"",n)}</dd>
              </dl>
              ${s.about?c`<p>${s.about}</p>`:p}
              ${s.note?c`<p class="message warning">${s.note}</p>`:p}
              ${t?p:c`<p class="secondary">${o(n,"regulation_note")}</p>`}
              ${this._technical(o(n,"path",s))}`}
        <div class="actions">
          <button class="link cancel" @click=${()=>this._withdrawn()}>${o(n,"cancel")}</button>
          <button class="primary" @click=${()=>this._confirmed()}>
            ${o(n,a?"confirm_clock":t?"confirm_boiler":"confirm")}
          </button>
        </div>
      </div>
    </div>`}_dismissRowResult(e){let t={...this._rowResult};delete t[e],this._rowResult=t}_dismissWeekResult(e){let t={...this._weekResult};delete t[e],this._weekResult=t}_writeCell(e){let t=this._lang,n=e.writable;if(e.edited_on&&!n?.offered)return c`<span class="secondary">${o(t,"edited_on_setting",{device:T(e.edited_on.device,t)})}</span>`;if(!n)return c`<span class="secondary">${o(t,"read_only")}</span>`;let s=this._rowResult[e.key],a=c`<span class="badge ${n.risk}">${o(t,n.risk)}</span>${e.edited_on?c`<div class="secondary">${o(t,"shared_setting",{device:T(e.edited_on.device,t)})}</div>`:n.through?c`<div class="secondary">${o(t,"through",{circuit:n.through})}</div>`:p}`,l=p;return n.offered?this._editing===e.key?l=p:l=c`<button class="link" data-edit=${e.key} @click=${()=>this._startEdit(e)}>${o(t,"edit")}</button>`:l=c`<div class="secondary">
        ${n.why_not==="writes_disabled"?o(t,"not_offered_writes_disabled"):n.why_not==="boiler"?o(t,"boiler_never_written"):n.why_not==="boiler_writes_disabled"||n.why_not==="boiler_writes_blocked"?o(t,"not_offered",{reason:o(t,n.why_not)}):n.why_not==="heating_module"?o(t,"not_offered",{reason:o(t,"module_reason")}):n.why_not&&n.why_not!=="not_offered"?o(t,"not_offered",{reason:n.why_not}):o(t,"not_offered_here")}
      </div>`,c`${a}${l}${s?c`<div class=${s.error?"error":"secondary"} role="status">
          ${s.text}
          <button class="ghost" type="button" aria-label=${o(t,"dismiss")} @click=${()=>this._dismissRowResult(e.key)}>×</button>
        </div>`:p}`}_technical(e){return c`<details class="technical"><summary>${o(this._lang,"technical")}</summary>${e}</details>`}_editForm(e){let t=this._lang,n=e.writable,s=de(e,this._readings),a=gn(e,s),l=a!==""&&this._draft===a,u=this._switchOn(),d=mn(e,t);return c`<form
        class="edit"
        @keydown=${h=>h.key==="Escape"&&(this._editing=void 0)}
        @submit=${h=>{h.preventDefault(),this._writeRow(e)}}
      >
        ${n.options?c`<select aria-label=${o(t,"new_value")}
              @change=${h=>this._draft=h.target.value}>
              <option value="" ?selected=${this._draft===""} disabled>…</option>
              ${n.options.map(h=>c`<option value=${h.raw} ?selected=${String(h.raw)===this._draft}>${T(h.label,t)}</option>`)}
            </select>`:c`<input type="number" aria-label=${o(t,"new_value")} .value=${this._draft}
              min=${n.minimum??""} max=${n.maximum??""} step=${n.step??"any"}
              @input=${h=>this._draft=h.target.value} />${e.unit?c` ${e.unit}`:p}${d?c` <span class="secondary">(${d})</span>`:p}`}
        <button class="primary" type="submit" ?disabled=${this._busy||this._draft===""||l||!u}>
          ${o(t,"write_now")}
        </button>
        <button class="link" type="button" @click=${()=>this._editing=void 0}>${o(t,"cancel")}</button>
        <div class="secondary">
          ${o(t,"current")}${t==="fr"?" ":""}: ${Re(e,s,t)??"-"}
        </div>
        ${this._curvePreviewLine(e)}
        ${e.edited_on?c`<div class="message warning" data-shared>${o(t,"shared_setting_note",{device:T(e.edited_on.device,t)})}</div>`:p}
        <div class="secondary">${o(t,n.risk==="comfort"?"comfort_note":n.risk==="boiler"?n.proof==="change-observed"?"boiler_note_tried":n.proof==="family"?"boiler_note_family":"boiler_note":"regulation_note")}</div>
        ${this._technical(o(t,"path_short",{address:n.address??"",register:n.register??"",source:n.source}))}
        ${this._tree?.writes&&!u?this._switchOffHint():p}
      </form>`}_rowByKey(e){if(e)for(let t of this._tree?.devices??[]){let n=t.rows.find(s=>s.key===e);if(n)return n}}_curveValue(e,t){let n=this._rowByKey(e.inputs[t]);if(!n)return null;let s=de(n,this._readings)?.values[n.index];if(s===void 0||s==="")return null;let a=Number(s);return Number.isFinite(a)&&!Te(n,s)?a:null}_curveDraft(e){let t=["slope","room_normal","room_setback"].find(a=>e.inputs[a]&&e.inputs[a]===this._editing);if(!t||this._draft.trim()==="")return null;let n=Number(this._draft),s=this._rowByKey(e.inputs[t])?.writable;return!Number.isFinite(n)||!s||s.minimum!=null&&n<s.minimum||s.maximum!=null&&n>s.maximum?null:{role:t,value:n}}_roomAfter(e,t,n){return n.role==="slope"?t:this._curveValue(e,n.role)===t?n.value:t}_degrees(e,t="\xB0C"){return`${re(Math.round(e*10)/10,this._lang)} ${t}`}_curvePreviewLine(e){let t=this._lang,n=this._tree?.devices.flatMap(h=>h.curves??[]).find(h=>["slope","room_normal","room_setback"].some(_=>h.inputs[_]===e.key));if(!n)return p;let s=this._curveDraft(n),a=this._curveValue(n,"slope"),l=this._curveValue(n,"room"),u=this._curveValue(n,"outside");if(!s||a===null||l===null||u===null)return p;let d=kt(n.formula,s.role==="slope"?s.value:a,this._roomAfter(n,l,s),u);return c`<div class="secondary">
      ${o(t,"curve_preview_line",{outside:this._degrees(u),before:this._degrees(kt(n.formula,a,l,u)),after:this._degrees(d)})}
      ${o(t,"curve_preview_drawn")}
      ${s.role==="slope"&&Ms(a,s.value)?c`<div>${o(t,"curve_step")}</div>`:p}
    </div>`}_curveView(e){let t=this._lang,n=e.formula,s=k=>this._curveValue(e,k),a=k=>T(this._rowByKey(e.inputs[k])?.label,t),l=s("slope"),u=s("outside"),d=s("computed"),h=s("room"),_=["slope","room","outside","computed"].filter(k=>s(k)===null).map(a),g=c`<p class="secondary">${o(t,"curve_intro",{status:["proposed","accepted"].includes(n.status)?o(t,`curve_status_${n.status}`):n.status||n.id})}</p>`,f=n.label?.en?T(n.label,t):o(t,"curve_title"),v=c`<h3>${f}</h3>`;if(l===null)return c`<section class="curve">${v}${g}<p>${o(t,"curve_missing",{inputs:_.join(", ")})}</p></section>`;let S=this._curveDraft(e),w=[],{rooms:j,unread:D}=Ls(Object.keys(e.inputs),{room:h,room_normal:s("room_normal"),room_setback:s("room_setback"),room_frost:s("room_frost")});if(_.push(...D.map(a)),!j.length)return c`<section class="curve">${v}${g}<p>${o(t,"curve_missing",{inputs:_.join(", ")})}</p></section>`;for(let[k,O]of j){let X=k==="room_setback"?"setback":k==="room_frost"?"frost":"normal";if(w.push({role:k,kind:X,title:`${a(k)} ${this._degrees(O)}`,slope:l,room:O,segments:qn(n,l,O)}),k!=="room_frost"&&S&&(S.role==="slope"||S.role===k||k==="room"&&this._roomAfter(e,O,S)!==O)){let ee=S.role==="slope"?O:S.role===k?S.value:this._roomAfter(e,O,S),le=S.role==="slope"?S.value:l;w.push({role:k,kind:"preview",title:o(t,"curve_preview_of",{name:`${a(k)} ${this._degrees(ee)}`}),slope:le,room:ee,segments:qn(n,le,ee)})}}let H=Hs(w.map(k=>k.role)),K=w.filter(k=>H(k.role)).flatMap(k=>k.segments.flatMap(O=>O.points));if(!K.length)return c`<section class="curve">${v}${g}
        <p>${o(t,"curve_none",{slope:re(l,t)})}</p></section>`;let N=s("flow_min"),P=s("flow_max"),x=this._rowByKey(e.inputs.changeover),z=x&&Ne(x,de(x,this._readings)?.values[x.index]??"")?null:s("changeover"),y=u!==null&&d!==null?[u,d]:null,C=Vn([...K.map(k=>k[0]),...y?[y[0]]:[]],5);for(let k of w)H(k.role)||(k.segments=k.segments.map(O=>Ns(O,C.min,C.max)).filter(O=>O!==null));let B=n.not_established??[],G=w.flatMap(k=>{let O=Ps(n,k.slope,k.room)?.filter(([X])=>X>=C.min-1e-9&&X<=C.max+1e-9);return O&&O.length>1?[{title:k.title,band:O}]:[]}),I=Vn([...w.flatMap(k=>k.segments.flatMap(O=>O.points)).map(k=>k[1]),...G.flatMap(k=>k.band.flatMap(([,O,X])=>[O,X])),...y?[y[1]]:[],...[N,P].filter(k=>k!==null)],10),b=640,R=300,$=44,M=16,E=12,A=34,q=k=>$+(C.max-k)/(C.max-C.min)*(b-$-M),V=k=>E+(I.max-k)/(I.max-I.min)*(R-E-A),m=k=>Math.round(k*10)/10,L=k=>k.points.map(([O,X],ee)=>`${ee?"L":"M"}${m(q(O))},${m(V(X))}`).join(""),U=(k,O,X)=>{if(k===null)return p;let ee=`${a(O)} ${this._degrees(k)}`;if(X)return F`<g class="reference"><title>${ee}</title>
          <line x1=${$} x2=${b-M} y1=${m(V(k))} y2=${m(V(k))}></line>
          <text x=${b-M-2} y=${m(V(k))-3} text-anchor="end">${ee}</text></g>`;if(k>C.max||k<C.min)return p;let le=q(k)>($+b-M)/2;return F`<g class="reference"><title>${ee}</title>
        <line x1=${m(q(k))} x2=${m(q(k))} y1=${E} y2=${R-A}></line>
        <text x=${m(q(k))+(le?-3:3)} y=${E+10} text-anchor=${le?"end":"start"}>${ee}</text></g>`},Z=y&&h!==null?kt(n,l,h,y[0]):null,se=Z!==null&&d!==null?Cs(Z,d):null,ae=Wn(n,l),fe=`curve-hatch-${e.circuit}`,be=k=>{let O=Os(k,X=>X in te.en);return O?o(t,O,{low:re(n.established.slope[0],t),high:re(n.established.slope[1],t)}):k},we=[];for(let{title:k,band:O}of G){let X=[...O.map(([ee,,le])=>[ee,le]),...O.map(([ee,le])=>[ee,le]).reverse()];we.push(F`<path class="unestablished" fill="url(#${fe})" d=${X.map(([ee,le],ki)=>`${ki?"L":"M"}${m(q(ee))},${m(V(le))}`).join("")+"Z"}><title>${k} — ${be("jump_slope_9_5_to_10")}</title></path>`)}B.includes("flow_max")&&P!==null&&P<I.max&&we.push(F`<rect class="unestablished" fill="url(#${fe})" x=${$} width=${b-M-$} y=${E}
        height=${m(V(P)-E)}><title>${be("flow_max")}</title></rect>`),B.includes("changeover")&&z!==null&&z>C.min&&z<C.max&&we.push(F`<rect class="unestablished" fill="url(#${fe})" x=${$} width=${m(q(z)-$)} y=${E}
        height=${R-A-E}><title>${be("changeover")}</title></rect>`);let qe=["established","chart","assumed"].filter(k=>w.some(O=>O.segments.some(X=>X.support===k))),ar=k=>o(t,k==="established"?"curve_established":k==="chart"?"curve_chart_only":"curve_assumed");return c`<section class="curve">
      ${v}${g}
      <svg viewBox="0 0 ${b} ${R}" role="img" aria-label=${f}>
        <defs><pattern id=${fe} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6"></line></pattern></defs>
        ${we}
        <g class="grid">
          ${I.ticks.map(k=>F`<line x1=${$} x2=${b-M} y1=${m(V(k))} y2=${m(V(k))}></line>
            <text x=${$-6} y=${m(V(k))+4} text-anchor="end">${re(k,t)}</text>`)}
          ${C.ticks.map(k=>F`<text x=${m(q(k))} y=${R-A+16} text-anchor="middle">${re(k,t)}</text>`)}
          <text x=${(b+$)/2} y=${R-2} text-anchor="middle">${a("outside")} (°C)</text>
          <text x="10" y=${E+(R-E-A)/2} text-anchor="middle"
            transform="rotate(-90 10 ${E+(R-E-A)/2})">${a("computed")} (°C)</text>
        </g>
        ${U(N,"flow_min",!0)}${U(P,"flow_max",!0)}
        ${U(z,"changeover",!1)}
        ${w.map(k=>k.segments.map(O=>F`<path class="line ${k.kind} ${O.support}" d=${L(O)}>
          <title>${k.title} — ${ar(O.support)}</title></path>`))}
        ${y?F`<circle class="now" cx=${m(q(y[0]))} cy=${m(V(y[1]))} r="5">
              <title>${o(t,"curve_point",{outside:this._degrees(y[0]),published:this._degrees(y[1])})}</title>
            </circle>`:p}
      </svg>
      <ul class="legend">
        ${w.map(k=>c`<li><span class="swatch ${k.kind}"></span>${k.title}</li>`)}
        ${qe.map(k=>c`<li><span class="swatch style ${k}"></span>${ar(k)}</li>`)}
        ${we.length?c`<li><span class="swatch hatch"></span>${o(t,"curve_unestablished_area")}</li>`:p}
        ${y?c`<li><span class="swatch dot"></span>${o(t,"curve_now")}</li>`:p}
      </ul>
      ${y?c`<p>${o(t,"curve_point",{outside:this._degrees(y[0]),published:this._degrees(y[1])})}
            ${Z!==null?se!==null?c`<strong>${o(t,"curve_gap",{computed:this._degrees(Z),room:this._degrees(h),difference:re(Math.round(se*10)/10,t)})}</strong>`:o(t,"curve_agrees",{computed:this._degrees(Z)}):p}</p>`:p}
      ${_.length?c`<p class="secondary">${o(t,"curve_missing",{inputs:_.join(", ")})}</p>`:p}
      ${ae?c`<p>${o(t,l>=n.chart.slope[0]-1e-9&&l<=n.chart.slope[1]+1e-9?"curve_slope_chart":"curve_slope_beyond_chart",{slope:re(l,t),low:re(n.established.slope[0],t),high:re(n.established.slope[1],t),chartLow:re(n.chart.slope[0],t),chartHigh:re(n.chart.slope[1],t)})}</p>`:p}
      <p class="secondary">${o(t,"curve_not_clamped")}</p>
      ${B.length?c`<details class="unestablished"><summary>${o(t,"curve_ne_title",{n:B.length})}</summary>
            <ul>${[...B].sort((k,O)=>+!Bn.includes(k)-+!Bn.includes(O)).map(k=>c`<li>${be(k)}</li>`)}</ul></details>`:p}
    </section>`}_startEdit(e){this._draft=gn(e,de(e,this._readings)),this._editing=e.key}_dayText(e,t){let n=e?.[t];return n==null?null:Pe(n.map(([s,a])=>[yi(s),yi(a)]))}_startWeek(e){let t=this._programs[e.key],n={};for(let s=1;s<=7;s++)n[String(s)]=this._dayText(t,String(s))??"";this._weekDraft={...this._weekDraft,[e.key]:n},this._weekBase={...this._weekBase,[e.key]:{...t}},this._weekResult={...this._weekResult,[e.key]:void 0}}_weekReceived(e,t){let n=this._weekDraft[e];if(!n)return;let s={...this._weekBase[e]},a={...n};for(let l of Object.keys(n)){let u=this._dayText(t,l);u!==null&&(this._dayText(s,l)===null&&n[l].trim()===""&&(a[l]=u),s[l]=t[l])}this._weekBase={...this._weekBase,[e]:s},this._weekDraft={...this._weekDraft,[e]:a}}_setDay(e,t,n){this._weekDraft={...this._weekDraft,[e]:{...this._weekDraft[e],[t]:n}};let s=`${e}|${t}`;if(this._dragError[s]){let a={...this._dragError};delete a[s],this._dragError=a}}_changed(e){let t=this._weekDraft[e.key]??{},n=this._programs[e.key];return Object.keys(t).filter(s=>{let a=this._dayText(n,s)??this._dayText(this._weekBase[e.key],s);if(a===null&&t[s].trim()==="")return!1;let l=Ie(t[s]);return("ranges"in l?Pe(l.ranges):t[s])!==a})}_unwritten(){return(this._tree?.devices??[]).flatMap(e=>e.programs.map(t=>({device:e,program:t}))).filter(({program:e})=>this._weekDraft[e.key]!==void 0&&this._changed(e).length>0)}_mayLeave(){let e=this._unwritten();if(!e.length)return!0;let t=e.map(n=>`${T(n.device.label,this._lang)} \u2014 ${T(n.program.label,this._lang)}`).join(", ");return window.confirm(o(this._lang,"leave_unwritten",{programs:t}))}async _writeWeek(e){let t=this._weekDraft[e.key],n={};for(let u of this._changed(e))n[u]=t[u];this._weekResult={...this._weekResult,[e.key]:{text:o(this._lang,"writing"),error:!1}};let s=await this._call({type:"weishaupt/panel/write_days",program:e.key,days:n}),a=this._lang;if(s.status==="refused"){this._weekResult={...this._weekResult,[e.key]:this._resultText(s)};return}this._weekResult={...this._weekResult,[e.key]:{text:this._daysWritten(s),error:!1}};let l={...this._weekDraft};delete l[e.key],this._weekDraft=l}_daysWritten(e){let t=this._lang,n=ie[t]??ie.en;return Object.entries(e.days??{}).map(([s,a])=>o(t,"written_line",{before:`${n[Number(s)-1]} ${a.before??"-"}`,after:a.after??"",frame:a.frames?.length?` (${a.frames.join(", ")})`:"",result:a.result_text??a.result??""})).join(" \xB7 ")}async _writeCopy(e){let t=this._copy;if(!t?.to)return;let n=Bt(this._programs[e.key],this._programs[t.to]);if(!n||!n.changed.length)return;let s=Object.fromEntries(n.days.filter(l=>l.changed).map(l=>[l.day,l.after]));this._copy={...t,result:{text:o(this._lang,"writing"),error:!1}};let a=await this._call({type:"weishaupt/panel/write_days",program:t.to,days:s});this._copy={...t,result:a.status==="refused"?this._resultText(a):{text:this._daysWritten(a),error:!1}}}_copyBox(e){let t=this._lang,n=this._copy,s=this._tree?.writes;if(!n||n.from!==e.key||!this._tree||!s)return p;let a=On(this._tree,e),l=a.find(g=>g.program.key===n.to),u=l?Bt(this._programs[e.key],this._programs[l.program.key]):null,d=ie[t]??ie.en,h=u?Rs(u,s.writes_last_hour,s.max_per_hour):!1,_=()=>this._copy=void 0;return c`<div class="copy-box" role="group" aria-label=${o(t,"copy_program")}>
      <label>${o(t,"copy_program_to")}
        <select @change=${g=>this._copy={from:e.key,to:g.target.value}}>
          <option value="" ?selected=${!n.to}>…</option>
          ${a.map(g=>c`<option value=${g.program.key} ?selected=${g.program.key===n.to}>
            ${T(g.device,t)} — ${T(g.program.label,t)}</option>`)}
        </select>
      </label>
      ${l&&u?c`<table class="copy-preview">
              <thead><tr>
                <th scope="col"><span class="visually-hidden">${o(t,"programs")}</span></th>
                <th scope="col">${o(t,"copy_before")}</th>
                <th scope="col">${o(t,"copy_after")}</th>
              </tr></thead>
              <tbody>
                ${u.days.map(g=>c`<tr class=${g.changed?"changed":""}>
                  <th scope="row">${d[Number(g.day)-1]}</th>
                  <td>${g.before??c`<span class="secondary">${o(t,"day_unread")}</span>`}</td>
                  <td>${g.changed?g.after:c`<span class="secondary">${o(t,"copy_same")}</span>`}</td>
                </tr>`)}
              </tbody>
            </table>
            <p class="secondary">
              ${u.changed.length?o(t,u.changed.length===1?"cost_one":"cost",{days:u.changed.length,writes:u.writes,used:s.writes_last_hour,max:s.max_per_hour}):o(t,"copy_nothing")}
            </p>
            ${u.changed.length&&!h?c`<p class="error" role="alert">${o(t,"copy_over_limit",{writes:u.writes,left:Math.max(0,s.max_per_hour-s.writes_last_hour),max:s.max_per_hour})}</p>`:p}
            ${this._switchOn()?p:this._switchOffHint()}`:p}
      <div class="actions">
        <button class="link" @click=${_}>${o(t,"cancel")}</button>
        <button class="primary"
          ?disabled=${this._busy||!u||!u.changed.length||!h||!this._switchOn()}
          @click=${()=>this._writeCopy(e)}>
          ${o(t,u?.changed.length===1?"copy_write_one":"copy_write",{n:u?.changed.length??0})}</button>
      </div>
      ${n.result?c`<p class=${n.result.error?"error":"secondary"} role="status">${n.result.text}</p>`:p}
    </div>`}_copyDay(e,t,n){let s=this._weekDraft[e][t],a=n==="all"?["1","2","3","4","5","6","7"]:n==="weekdays"?["1","2","3","4","5"]:n==="weekend"?["6","7"]:[n],l={...this._weekDraft[e]};for(let u of a)u!==t&&(l[u]=s);this._weekDraft={...this._weekDraft,[e]:l}}_dragStart(e,t,n){let s=e.currentTarget;if(e.target.classList.contains("bar"))return;let a=s.getBoundingClientRect(),l=(e.clientX-a.left)/a.width;this._drag={program:t,day:n,from:l,element:s};let[u,d]=Ct(l,l);this._dragPreview={program:t,day:n,start:u,end:d},s.setPointerCapture(e.pointerId)}_dragMove(e){let t=this._drag;if(!t)return;let n=t.element.getBoundingClientRect(),[s,a]=Ct(t.from,(e.clientX-n.left)/n.width);this._dragPreview={program:t.program,day:t.day,start:s,end:a}}_dragCancel(){this._drag=void 0,this._dragPreview=void 0}_dragEnd(e){let t=this._drag;if(this._drag=void 0,this._dragPreview=void 0,!t)return;let n=t.element.getBoundingClientRect(),s=Ie(this._weekDraft[t.program][t.day]);if(!("ranges"in s))return;let a=Hr(s.ranges,t.from,(e.clientX-n.left)/n.width);a?this._setDay(t.program,t.day,Pe(a)):this._dragError={...this._dragError,[`${t.program}|${t.day}`]:"day_too_many"}}_removeRange(e,t,n){let s=Ie(this._weekDraft[e][t]);"ranges"in s&&this._setDay(e,t,Pe(s.ranges.filter((a,l)=>l!==n)))}_clock(){let e=this._tree?.clock.entity_id,t=e?this.hass.states[e]:void 0;if(!e||!t||Number.isNaN(Number(t.state)))return p;let n=this._lang,s=Math.round(Number(t.state)),a=s===0?o(n,"clock_on_time"):o(n,s>0?"clock_ahead":"clock_behind",{n:Math.abs(s)});return c`<button class="clock link" @click=${()=>this._open(e)}>
      ${o(n,"clock_line",{label:o(n,"clock_offset"),text:a})}
    </button>`}_searchActive(){return this._query.trim()!==""||this._filter!=="all"}_clearSearch(){this._query="",this._filter="all"}_searchBar(){let e=this._lang,t=[["all",o(e,"filter_all")],["writable",o(e,"filter_writable")],["followed",o(e,"filter_followed")],["unread",o(e,"filter_unread")]];return c`<div class="search-bar" role="search">
      <input
        type="search"
        .value=${this._query}
        placeholder=${o(e,"search_placeholder")}
        aria-label=${o(e,"search_placeholder")}
        @input=${n=>this._query=n.target.value}
        @keydown=${n=>n.key==="Escape"&&this._clearSearch()}
      />
      <div class="filters" role="group">
        ${t.map(([n,s])=>c`<button
            type="button"
            class="filter-pill ${this._filter===n?"active":""}"
            aria-pressed=${this._filter===n?"true":"false"}
            @click=${()=>this._filter=n}
          >
            ${s}
          </button>`)}
      </div>
      ${this._searchActive()?c`<button type="button" class="link" @click=${()=>this._clearSearch()}>${o(e,"search_clear")}</button>`:p}
    </div>`}_searchView(e){let t=this._lang,n=e.devices.map(a=>({device:a,rows:a.rows.filter(l=>Kr(l,this._query,this._filter,this._readings,t))})).filter(a=>a.rows.length>0),s=n.reduce((a,l)=>a+l.rows.length,0);return c`<h2>${o(t,s===1?"search_results_one":"search_results",{n:s})}</h2>
      ${s===0?c`<p class="secondary">${o(t,"search_empty")}</p>`:n.map(({device:a,rows:l})=>c`<h3>${T(a.label,t)} (${l.length})</h3>
              ${this._table(l)}`)}`}_body(e){let t=e.devices.find(n=>n.id===this._device);return c`<div class=${this.narrow?"layout narrow":"layout"}>
      <nav aria-label=${o(this._lang,"devices")}>${this._nav(e)}</nav>
      <main>
        ${this._searchActive()?this._searchView(e):this._menu===Ye?this._overview(e):this._menu===St?this._journalView():this._menu===zt?this._snapshotsView(e):this._menu===Jt?c`<weishaupt-checks .hass=${this.hass} .tree=${e} .language=${this._lang}></weishaupt-checks>`:this._menu===Tt?this._loggerView(e):this._menu===Zt?this._definitions(e):this._menu===Qt?(()=>{let n=this._faults?.find(s=>s.device===this._device);return n?this._faultsView(n):c`<p class="secondary">${o(this._lang,"loading")}</p>`})():t?this._device_view(t):p}
      </main>
    </div>`}_faultBadge(e){let t=this._faults?.find(s=>s.device===e);if(!t)return 0;let n=t.history?.entries?.length??0;return n>0?n:(t.counters??[]).filter(s=>(s.count??0)>0).length}_menuPendingCount(e,t){let n=e.rows.filter(a=>(a.menu===t||sr(e.menus,a.menu,t))&&a.follow&&this._pending[a.follow.entity_id]!==void 0).length,s=t===ir?e.programs.filter(a=>a.follow&&this._pending[a.follow.entity_id]!==void 0).length:0;return n+s}_toggleFold(e,t){e!==this._pageDevice()&&(this._folds={...this._folds,[e]:t},this._entryId&&Us(this._storage(),this._entryId,e,t))}_nav(e){if(!this.narrow)return this._navTree(e);let t=()=>{this._navOpen=!1,this.renderRoot.querySelector("button.choose")?.focus()};return c`<div @keydown=${n=>n.key==="Escape"&&this._navOpen&&t()}>
      <button type="button" class="choose" aria-expanded=${this._navOpen?"true":"false"} aria-controls="nav-tree"
        @click=${()=>this._navOpen=!this._navOpen}>
        <span>${this._pageName(e)}</span><span class="chevron" aria-hidden="true"></span>
      </button>
      <div id="nav-tree" ?hidden=${!this._navOpen}>${this._navTree(e,t)}</div>
    </div>`}_pageName(e){let t=this._lang;if(this._searchActive())return o(t,"devices");let n={[Ye]:"overview",[St]:"journal",[zt]:"snapshots",[Jt]:"checks",[Tt]:"logger",[Zt]:"definitions"};if(this._menu&&n[this._menu])return o(t,n[this._menu]);let s=e.devices.find(l=>l.id===this._device);if(!s)return o(t,"devices");let a=this._menu===Qt?o(t,"faults"):T(s.menus.find(l=>l.id===this._menu)?.label,t);return[T(s.label,t),a].filter(Boolean).join(" \u203A ")}_navTree(e,t){let n=this._lang,s=this._pageDevice(),a=this._pendingFaults(e),l=(g,f,v,S,w="")=>{let j=!this._searchActive()&&this._device===g&&this._menu===f;return c`<li>
        <button
          class="menu depth${S}"
          aria-current=${j?"page":"false"}
          @click=${()=>{this._device=g,this._menu=f,this._searchActive()&&this._clearSearch(),t?.()}}
        >
          <span>${v}</span>
          ${w?c`<span class="nav-badge">${w}</span>`:p}
        </button>
      </li>`},u=g=>{let f=Bs(this._folds,g.id,s,e.devices.length),v=this._faultBadge(g.id),S=a[g.id]??0,w=g.programs.some(H=>this._weekDraft[H.key]!==void 0),j=f?0:[...g.rows,...g.programs].filter(H=>H.follow&&this._pending[H.follow.entity_id]!==void 0).length,D=f?"":j?String(j):w?"\u2022":"";return c`<li>
        <button type="button" class="device" aria-expanded=${f?"true":"false"} aria-controls=${`nav-${g.id}`}
          aria-disabled=${g.id===s?"true":"false"} @click=${()=>this._toggleFold(g.id,!f)}>
          <span class="chevron" aria-hidden="true"></span>
          <span class="device-name">${T(g.label,n)}</span>
          ${D?c`<span class="nav-badge">${D}</span>`:p}
          ${S?c`<span class="nav-badge fault">${o(n,S===1?"nav_fault_one":"nav_faults",{n:S})}</span>`:p}
        </button>
        <ul id=${`nav-${g.id}`} ?hidden=${!f}>
          ${Mt(g.menus).map(([H,K])=>{let N=this._menuPendingCount(g,H.id),P=H.id===ir&&w?"\u2022":N>0?String(N):"";return l(g.id,H.id,T(H.label,n),K,P)})}
          ${this._faults?.some(H=>H.device===g.id)?l(g.id,Qt,o(n,"faults"),0,v>0?String(v):""):p}
        </ul>
      </li>`},d=this._device??"",h=c`${l(d,St,o(n,"journal"),0)}
      ${l(d,zt,o(n,"snapshots"),0)}
      ${l(d,Jt,o(n,"checks"),0)}
      ${l(d,Tt,o(n,"logger"),0)}
      ${l(d,Zt,o(n,"definitions"),0)}`,_=Vs(e.devices);return c`<ul>
      ${l(d,Ye,o(n,"overview"),0)}
      <li class="nav-sep" aria-hidden="true"></li>
      ${_.map(({group:g,devices:f})=>g===null?f.map(u):c`<li>
            <span class="nav-group" id=${`nav-group-${g}`}>${o(n,`nav_${g}`)}</span>
            <ul aria-labelledby=${`nav-group-${g}`}>${f.map(u)}</ul>
          </li>`)}
      <li class="nav-sep" aria-hidden="true"></li>
      ${h}
    </ul>`}_device_view(e){let t=this._lang,n=e.menus.find(l=>l.id===this._menu),s=[e.addresses.length?`${o(t,"address")} ${e.addresses.join(", ")}`:"",e.software?`${o(t,"software")} ${e.software}`:"",e.hardware?`${o(t,"hardware")} ${e.hardware}`:""].filter(Boolean),a=Mt(e.menus).filter(([l])=>l.id===this._menu||sr(e.menus,l.id,this._menu??"")).map(([l])=>[l,e.rows.filter(u=>u.menu===l.id)]).filter(([,l])=>l.length);return c`<h2>${T(e.label,t)}${n?c` — ${T(n.label,t)}`:p}</h2>
      ${s.length?this._technical(s.join(" \xB7 ")):p}
      ${e.heating_module?c`<p>${o(t,"module_here")}</p>`:p}
      ${e.rows.some(l=>!l.listened&&l.read&&!l.passive)?this._readBar(e.id):p}
      ${this._menu===ir?this._programs_view(e):p}
      ${(e.curves??[]).filter(l=>a.some(([,u])=>u.some(d=>d.key===l.inputs.slope))).map(l=>this._curveView(l))}
      ${a.some(([,l])=>l.some(u=>u.writable?.offered))?c`<p class="secondary">${o(t,"write_hint")}</p>`:p}
      ${a.map(([l,u])=>{let{shown:d,folded:h}=Dr(u,this._readings,g=>this._editing===g.key||this._rowResult[g.key]!==void 0||g.follow!==null&&this._pending[g.follow.entity_id]!==void 0),_=u.some(g=>!g.listened&&g.read&&!g.passive)?this._readBar(e.id,l.id):p;return c`${l.id!==this._menu?c`<h3>${T(l.label,t)}</h3>`:p}
          <div class="table-tools">
            ${h.length?p:_}
            ${u.some(g=>g.follow&&!g.follow.blocked)?c`<span>
                  <button class="ghost" @click=${()=>this._pending=Ht(this._pending,u.map(g=>g.follow),!0)}>
                    ${o(t,"follow_all")}</button>
                  <button class="ghost" @click=${()=>this._pending=Ht(this._pending,u.map(g=>g.follow),!1)}>
                    ${o(t,"follow_none")}</button>
                </span>`:p}
          </div>
          ${this._table(d,h.length?{rows:h,id:`${e.id}|${l.id}`,tools:_}:void 0)}`})}`}_foldLine(e,t){return c`<tr role="row" class="fold-row"><td role="cell" colspan="8"><div>
      <button type="button" class="fold" data-fold=${e.id} aria-expanded=${t?"true":"false"}
        @click=${()=>this._unreadOpen={...this._unreadOpen,[e.id]:!t}}>
        <span class="chevron" aria-hidden="true"></span>${o(this._lang,"rows_unread",{n:e.rows.length})}
      </button>
      ${e.tools}
    </div></td></tr>`}_codeHeader(){let e=this._lang,t={"":"asc",asc:"desc",desc:""},n=this._codeSort;return c`<th scope="col" role="columnheader" class="sorting" aria-sort=${n==="asc"?"ascending":n==="desc"?"descending":"none"}>
      <button type="button" class="sort" title=${o(e,"sort_by_code")} @click=${()=>this._codeSort=t[n]}>
        ${o(e,"code")}<span aria-hidden="true">${n==="asc"?" \u25B2":n==="desc"?" \u25BC":" \u2195"}</span>
      </button>
    </th>`}_codeCell(e){let t=vn(e);if(!t)return c`<td role="cell"></td>`;let n=Ur(e,this._lang);return c`<td role="cell" class="nowrap code" data-label=${o(this._lang,"code")}><abbr title=${n} aria-label=${`${t} (${n})`}>${t}</abbr></td>`}_table(e,t){let n=this._lang;this._tick;let s=t!==void 0&&this._unreadOpen[t.id]===!0;return c`<div class="scroll">
        <table class="settings" role="table">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">${o(n,"name")}</th>
              ${this._codeHeader()}
              <th scope="col" role="columnheader">${o(n,"value")}</th>
              <th scope="col" role="columnheader">${o(n,"age")}</th>
              <th scope="col" role="columnheader">${o(n,"range")}</th>
              <th scope="col" role="columnheader">${o(n,"write")}</th>
              <th scope="col" role="columnheader">${o(n,"entity")}</th>
              <th scope="col" role="columnheader">${o(n,"follow")}</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            ${yn(e,this._codeSort).map(a=>this._row(a))}
            ${t?this._foldLine(t,s):p}
            ${t&&s?yn(t.rows,this._codeSort).map(a=>this._row(a)):p}
          </tbody>
        </table>
      </div>`}_row(e){let t=this._lang,n=de(e,this._readings),s=Re(e,n,t),a=Ar(T(e.description,t),T(e.label,t))?"":T(e.description,t),l=n||e.passive||e.experimental,u=mn(e,t);return c`<tr role="row">
      <th scope="row" role="rowheader">
        ${T(e.label,t)}
        ${a?c`<div class="description">${a}</div>`:p}
      </th>
      ${this._codeCell(e)}
      <td role="cell" class="nowrap num value">${s??c`<span class="secondary ${dt(e)==="not_listened"?"":"reason"}">${o(t,dt(e))}</span>`}${this._spark(e)}</td>
      <td role="cell" class="secondary nowrap" data-label=${l?o(t,"age"):p}>
        ${n?this._age(n):""}${n?.kept?c`<div class="kept">${o(t,"kept")}</div>`:p}${e.passive?c`<div>${o(t,"passive")}</div>`:p}${e.experimental?c`<div class="kept">${e.experimental} — ${o(t,"experimental")}</div>`:p}${n?.once&&!e.passive?c`<div class="kept">${o(t,"read_once")}</div>`:p}
      </td>
      <td role="cell" class="nowrap num" data-label=${u?o(t,"range"):p}>${u}</td>
      <td role="cell" class="write">${this._writeCell(e)}</td>
      <td role="cell">
        ${e.entity_id?c`<button class="ghost" @click=${()=>this._open(e.entity_id)}>${o(t,"open")}</button>`:p}
      </td>
      <td role="cell" class="follow-cell" data-label=${e.follow?o(t,"follow"):p}>${this._followCell(e.follow,!1,T(e.label,t))}</td>
    </tr>${this._editing===e.key?c`<tr role="row" class="edit-row"><td role="cell" colspan="8">${this._editForm(e)}</td></tr>`:p}`}_unreadProgram(e,t){let n=this._lang,s=this._queued[e.key],a=this._weekResult[e.key],l=e.edited_on||!e.read?t:s!==void 0?Lt(s,n):o(n,e.listened?"waiting":"day_unread"),u=Math.round(e.to_read*2.2);return c`<section class="program unread">
      <div class="program-line">
        <h3>
          ${T(e.label,n)}
          ${e.stored_only?c`<span class="badge">${o(n,"stored_only_badge")}</span>`:p}
        </h3>
        <span class="secondary" role="status">${l}</span>
        <span class="program-actions">
          ${e.read&&!e.listened&&e.to_read>0&&s===void 0?c`<button class="link" title=${o(n,"read_cost",{n:e.to_read,s:u})}
                @click=${()=>this._readProgram(e.key)}>${o(n,"read_program",{s:u})}</button>`:p}
          ${e.writable&&this._tree?.writes?c`<button class="link" @click=${()=>this._startWeek(e)}>${o(n,"edit_days")}</button>`:p}
          ${e.entity_id?c`<button class="link" @click=${()=>this._open(e.entity_id)}>${o(n,"open")}</button>`:p}
          ${this._followCell(e.follow)}
        </span>
      </div>
      ${e.stored_only?c`<p class="secondary">${o(n,"stored_only_note")}</p>`:p}
      ${a?c`<p class=${a.error?"error":"secondary"} role="status">
            ${a.text}
            <button class="ghost" type="button" aria-label=${o(n,"dismiss")} @click=${()=>this._dismissWeekResult(e.key)}>×</button>
          </p>`:p}
    </section>`}_programs_view(e){let t=this._lang,n=ie[t]??ie.en,s=this._tree?.writes;return c`${e.programs.map(a=>{let l=this._programs[a.key],u=this._weekDraft[a.key],d=u!==void 0,h=d?this._changed(a):[],_=d?Object.fromEntries(Object.entries(u).map(([w,j])=>{let D=Ie(j);return[w,"error"in D?D.error:null]})):{},g=Object.values(_).some(Boolean),f=Object.values(l??{}).some(w=>w!=null),v=a.edited_on?o(t,"edited_on_program",{program:T(a.edited_on.label,t),device:T(a.edited_on.device,t)}):a.read?a.listened?a.writable?o(t,"editable"):o(t,e.heating_module?"module_not_editable":"not_editable"):o(t,f?"program_not_listened":"day_unread"):o(t,"not_read_program"),S=this._weekResult[a.key];return!d&&!f?this._unreadProgram(a,v):c`<section class="program">
        <h3>
          ${T(a.label,t)}
          ${a.stored_only?c`<span class="badge">${o(t,"stored_only_badge")}</span>`:p}
          ${a.entity_id?c`<button class="link" @click=${()=>this._open(a.entity_id)}>${o(t,"open")}</button>`:p}
          ${a.writable&&s&&!d?c`<button class="link" @click=${()=>this._startWeek(a)}>${o(t,"edit_days")}</button>`:p}
          ${s&&!d&&!e.heating_module&&this._tree&&Bt(l,void 0)&&On(this._tree,a).length?c`<button class="link" aria-expanded=${this._copy?.from===a.key?"true":"false"}
                @click=${()=>this._copy=this._copy?.from===a.key?void 0:{from:a.key,to:""}}>
                ${o(t,"copy_program")}</button>`:p}
          ${this._followCell(a.follow)}
        </h3>
        <p class="secondary">${v}</p>
        ${this._copyBox(a)}
        ${a.stored_only?c`<p class="secondary">${o(t,"stored_only_note")}</p>`:p}
        ${a.read&&!a.listened&&(a.to_read>0||this._queued[a.key]!==void 0)?this._queued[a.key]!==void 0?c`<p class="secondary" role="status">${Lt(this._queued[a.key],t)}</p>`:c`<p>
                <button class="link" @click=${()=>this._readProgram(a.key)}>${o(t,"read_now")}</button>
                <span class="secondary"
                  >${o(t,"read_cost",{n:a.to_read,s:Math.round(a.to_read*2.2)})}</span
                >
              </p>`:p}
        ${d?c`<p class="secondary">${o(t,"drag_hint")}</p>`:p}
        ${d?c`<table class="week">
          <caption class="visually-hidden">${T(a.label,t)}</caption>
          <thead>
            <tr>
              <th scope="col"><span class="visually-hidden">${o(t,"programs")}</span></th>
              <td class="scale" aria-hidden="true">
                ${[0,6,12,18,24].map(w=>c`<span style="left:${w/24*100}%">${w}</span>`)}
              </td>
            </tr>
          </thead>
          <tbody>
            ${n.map((w,j)=>{let D=String(j+1);if(d){let H=Ie(u[D]),K="ranges"in H?H.ranges:[],N=_[D]??this._dragError[`${a.key}|${D}`]??null,P=this._dragPreview?.program===a.key&&this._dragPreview.day===D?this._dragPreview:void 0;return c`<tr class=${h.includes(D)?"changed":""}>
                  <th scope="row">${w}</th>
                  <td>
                    <div
                      class="day editable"
                      aria-hidden="true"
                      @pointerdown=${x=>this._dragStart(x,a.key,D)}
                      @pointermove=${x=>this._dragMove(x)}
                      @pointerup=${x=>this._dragEnd(x)}
                      @pointercancel=${()=>this._dragCancel()}
                    >
                      ${K.map(([x,z],y)=>c`<span
                          class="bar"
                          title=${o(t,"bar_remove_hint",{range:`${He(x)}-${He(z)}`})}
                          style="left:${x/1440*100}%;width:${(z-x)/1440*100}%"
                          @click=${()=>this._removeRange(a.key,D,y)}
                        ></span>`)}
                      ${P?c`<span
                              class="bar preview"
                              style="left:${P.start/1440*100}%;width:${(P.end-P.start)/1440*100}%"
                            ></span>
                            <span
                              class="drag-label"
                              style="left:${(P.start+P.end)/2880*100}%"
                            >${He(P.start)}–${He(P.end)}</span>`:p}
                    </div>
                    <div class="day-edit">
                      <input
                        type="text"
                        aria-label=${w}
                        aria-invalid=${N?"true":"false"}
                        placeholder=${l?.[D]==null?o(t,"day_unread"):""}
                        .value=${u[D]}
                        @input=${x=>this._setDay(a.key,D,x.target.value)}
                      />
                      <button
                        class="ghost"
                        type="button"
                        ?disabled=${u[D].trim()===""||u[D].trim()==="-"}
                        @click=${()=>this._setDay(a.key,D,"-")}
                      >
                        ${o(t,"clear_day")}
                      </button>
                      <label class="secondary"
                        >${o(t,"copy_to")}
                        <select
                          @change=${x=>{let z=x.target;z.value&&this._copyDay(a.key,D,z.value),z.value=""}}
                        >
                          <option value="">…</option>
                          <option value="all">${o(t,"copy_all")}</option>
                          <option value="weekdays">${o(t,"copy_weekdays")}</option>
                          <option value="weekend">${o(t,"copy_weekend")}</option>
                          ${n.map((x,z)=>z===j?p:c`<option value=${String(z+1)}>${x}</option>`)}
                        </select></label
                      >
                    </div>
                    ${N?c`<div class="error" role="alert">${o(t,N)}</div>`:p}
                  </td>
                </tr>`}return p})}
          </tbody>
        </table>`:c`<weishaupt-week-grid
              .days=${l}
              language=${t}
              unread=${o(t,a.listened?"day_unread":"not_listened")}
              caption=${T(a.label,t)}
              today=${qr(new Date)}
              now=${Wr(new Date)}
            ></weishaupt-week-grid>`}
        ${d&&s?c`<p class="secondary">
                ${o(t,h.length===1?"cost_one":"cost",{days:h.length,writes:h.length*3,used:s.writes_last_hour,max:s.max_per_hour})}
              </p>
              ${this._switchOn()?p:this._switchOffHint()}
              <div class="actions">
                <button class="link" @click=${()=>{let w={...this._weekDraft};delete w[a.key],this._weekDraft=w}}>${o(t,"discard")}</button>
                <button class="primary" ?disabled=${this._busy||g||!h.length||!this._switchOn()}
                  @click=${()=>this._writeWeek(a)}>${o(t,"write_days")}</button>
              </div>`:p}
        ${S?c`<p class=${S.error?"error":"secondary"} role="status">
              ${S.text}
              <button class="ghost" type="button" aria-label=${o(t,"dismiss")} @click=${()=>this._dismissWeekResult(a.key)}>×</button>
            </p>`:p}
      </section>`})}`}_sparkIds(){let e=this._tree?.devices.find(s=>s.id===this._device);if(!e||!this._menu)return[];let t=new Set(e.menus.filter(s=>s.id===this._menu||sr(e.menus,s.id,this._menu)).map(s=>s.id)),n=e.rows.filter(s=>t.has(s.menu)&&s.follow?.enabled&&!s.follow.blocked).map(s=>s.follow.entity_id).filter(s=>{let a=this.hass.states[s]?.state;return a!==void 0&&a!==""&&Number.isFinite(Number(a))});return[...new Set(n)].slice(0,60)}async _loadHistory(){let e=Date.now(),t=this._sparkIds().filter(n=>e-(this._historyAt[n]??0)>5*6e4);if(t.length){for(let n of t)this._historyAt[n]=e;try{let n=await this.hass.callWS({type:"history/history_during_period",start_time:new Date(e-24*36e5).toISOString(),entity_ids:t,minimal_response:!0,no_attributes:!0,significant_changes_only:!0});this._history={...this._history,...Object.fromEntries(t.map(s=>[s,Ks(n[s])]))}}catch{}}}_spark(e){let t=e.follow?.entity_id,n=t?this._history?.[t]:void 0;if(!t||!n?.length)return p;let s=Date.now()/1e3,a=s-24*3600,l=Gs(n,a,s,80,18);if(!l)return p;let u=e.unit?` ${e.unit}`:"",d=Zs([t],new Date(a*1e3)),h=g=>`${g.toLocaleString(ye(this._lang),{maximumFractionDigits:2})}${u}`,_=o(this._lang,"spark_title",{min:h(l.min),max:h(l.max)});return c`<a class="spark" href=${d} title=${_} aria-label=${_}
      @click=${g=>this._navigate(g,d)}>
      <svg viewBox="0 0 80 18" width="80" height="18" aria-hidden="true"><path d=${l.d}></path></svg>
    </a>`}_optionsLink(){if(!this._entryId)return p;let e=this._lang,t=Fs("weishaupt",this._entryId);return c`<span class="options">
      <a class="link" href=${t} @click=${n=>this._navigate(n,t)}>${o(e,"options")}</a>
    </span>`}_navigate(e,t){e.ctrlKey||e.metaKey||e.shiftKey||e.button!==0||(e.preventDefault(),history.pushState(null,"",t),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}})))}_storage(){try{return window.localStorage}catch{return}}_setLogger(e){!this._logger||!this._entryId||(this._logger={...this._logger,...e},this._loggerHover=void 0,ui(this._storage(),this._entryId,this._logger))}async _loadLogger(){let e=this._tree;if(!e||!this._entryId)return;if(!this._logger){let y=ci(this._storage(),this._entryId),C=hi(y,e,this._of);this._logger=y?.device===C.device?C:{...C,keys:Ut(e,C.device,this._of,this._usable)};return}let t=this._logger,n=new Map(e.devices.flatMap(this._of).map(y=>[y.key,y])),s=t.keys.map(y=>n.get(y)).filter(y=>y!==void 0),a=Date.now()/1e3,l=tr(t.period,a,t.from,t.to),u=JSON.stringify([this._entryId,s.map(y=>y.entity_id),t.period,t.from,t.to]),d=this._loggerData,h=d!==void 0&&!d.loading&&t.period!=="custom"&&Date.now()-d.at>5*6e4;if(d?.sig===u&&!h)return;if(!s.length||!l){this._loggerData=void 0;return}let _=++this._loggerRequest,[g,f]=l;this._loggerData={...d?.sig===u?d:{points:{},hourly:[]},sig:u,start:g,end:f,loading:!0,at:Date.now()};let v=new Date(g*1e3).toISOString(),S=new Date(f*1e3).toISOString(),w={},j=s.filter(y=>!y.onoff);if(f-g>li&&j.length)try{w=await this.hass.callWS({type:"recorder/statistics_during_period",start_time:new Date(Math.floor(g/3600)*36e5).toISOString(),end_time:S,statistic_ids:j.map(y=>y.entity_id),period:"hour",types:["mean","state"]})}catch{w={}}let D=s.filter(y=>!w[y.entity_id]?.length),H=async(y,C)=>this.hass.callWS({type:"history/history_during_period",start_time:new Date(C*1e3).toISOString(),end_time:S,entity_ids:y,minimal_response:!0,no_attributes:!0,significant_changes_only:!1}),K={},N=!1;if(D.length)try{K=await H(D.map(y=>y.entity_id),g)}catch{N=!0}let P={},x=[],z=[];for(let y of s){let C=w[y.entity_id];if(C?.length){P[y.key]=ti(C,y),x.push(y.key);let B=P[y.key][P[y.key].length-1][0];B<f&&z.push({channel:y,from:B})}else P[y.key]=Qn(K[y.entity_id],y)}if(z.length)try{let y=await H(z.map(C=>C.channel.entity_id),Math.min(...z.map(C=>C.from)));for(let{channel:C,from:B}of z)P[C.key]=ni(P[C.key],Qn(y[C.entity_id],C),B)}catch{}_===this._loggerRequest&&(this._loggerData={sig:u,start:g,end:f,points:P,hourly:x,error:N,loading:!1,at:Date.now()})}_loggerView(e){let t=this._lang,n=ye(t),s=c`<h2>${o(t,"logger")}</h2><p class="secondary">${o(t,"logger_intro")}</p>`,a=this._logger;if(!a)return c`${s}<p class="secondary">${o(t,"loading")}</p>`;let l=e.devices.filter(m=>this._of(m).length),u=l.find(m=>m.id===a.device);if(!u)return c`${s}<p class="secondary">${o(t,"logger_no_channels")}</p>`;let d=new Map(e.devices.flatMap(this._of).map(m=>[m.key,m])),h=this._of(u),_=a.keys.map(m=>d.get(m)).filter(m=>m!==void 0),g=_.filter(m=>m.device!==u.id),f=Kn.map(m=>[m.id,Gn(m,e,u.id,this._of,this._usable)]).filter(([,m])=>m.length),v=m=>vi[Math.max(0,a.keys.indexOf(m))%vi.length],S=m=>_i(m,e,u.id,t),w=m=>this._setLogger(a.keys.includes(m)?{keys:a.keys.filter(L=>L!==m),hidden:a.hidden.filter(L=>L!==m)}:{keys:[...a.keys,m]}),j=m=>c`<label class="check">
      <input type="checkbox" .checked=${a.keys.includes(m.key)} @change=${()=>w(m.key)} />
      ${S(m)}${m.unit?c` <span class="secondary">(${m.unit})</span>`:p}
    </label>`,D=m=>{if(m===void 0)return"";let L=new Date(m*1e3);return new Date(L.getTime()-L.getTimezoneOffset()*6e4).toISOString().slice(0,16)},H=m=>m?new Date(m).getTime()/1e3:void 0,K=m=>{let L=Math.floor(Date.now()/1e3);this._setLogger(m==="custom"&&(a.from===void 0||a.to===void 0)?{period:m,from:L-86400,to:L}:{period:m})},N=this._loggerData,P=_.filter(m=>!a.hidden.includes(m.key)),x=N&&!N.loading&&!N.error?P.filter(m=>!(N.points[m.key]??[]).some(([,L])=>L!==null)):[],z=a.period==="custom"&&!tr("custom",Date.now()/1e3,a.from,a.to),y=c`<div class="logger-controls">
        <label>${o(t,"logger_device")}
          <select @change=${m=>{let L=m.target.value,U=Ys(a,e,L,this._of,this._usable);this._setLogger({device:L,keys:U,hidden:a.hidden.filter(Z=>U.includes(Z))})}}>
            ${l.map(m=>c`<option value=${m.id} ?selected=${m.id===u.id}>${T(m.label,t)}</option>`)}
          </select>
        </label>
        ${f.length?c`<span class="logger-group" role="group" aria-label=${o(t,"logger_presets")}>
              <span class="secondary">${o(t,"logger_presets")}</span>
              ${f.map(([m,L])=>c`<button type="button" class="filter-pill ${Kt(L,a.keys)?"active":""}"
                aria-pressed=${Kt(L,a.keys)?"true":"false"}
                @click=${()=>this._setLogger({keys:[...L],hidden:[]})}>${o(t,`preset_${m}`)}</button>`)}
            </span>`:p}
        <span class="logger-group" role="group" aria-label=${o(t,"logger_period")}>
          <span class="secondary">${o(t,"logger_period")}</span>
          ${er.map(m=>c`<button type="button" class="filter-pill ${a.period===m?"active":""}"
            aria-pressed=${a.period===m?"true":"false"} @click=${()=>K(m)}>${o(t,`logger_${m}`)}</button>`)}
        </span>
        ${a.period==="custom"?c`<span class="logger-group">
              <label>${o(t,"logger_from")} <input type="datetime-local" .value=${D(a.from)}
                @change=${m=>this._setLogger({from:H(m.target.value)})} /></label>
              <label>${o(t,"logger_to")} <input type="datetime-local" .value=${D(a.to)}
                @change=${m=>this._setLogger({to:H(m.target.value)})} /></label>
            </span>`:p}
        <span class="logger-group">
          <button type="button" class="filter-pill" ?disabled=${!_.length||z}
            @click=${()=>{this._loggerData=void 0,this._loadLogger()}}>${o(t,"logger_refresh")}</button>
          <button type="button" class="filter-pill" ?disabled=${!N||N.loading||!P.length}
            @click=${()=>this._loggerCsv(P,S)}>${o(t,"logger_csv")}</button>
        </span>
      </div>
      <details class="logger-series" ?open=${!_.length}>
        <summary>${o(t,"logger_series")} (${_.length})</summary>
        <div class="checks">${h.filter(m=>!m.onoff).map(j)}</div>
        ${h.some(m=>m.onoff)?c`<p class="secondary">${o(t,"logger_onoff")}</p><div class="checks">${h.filter(m=>m.onoff).map(j)}</div>`:p}
        ${g.length?c`<div class="checks">${g.map(j)}</div>`:p}
        ${_.length?c`<button type="button" class="link" @click=${()=>this._setLogger({keys:[],hidden:[]})}>${o(t,"logger_clear")}</button>`:p}
      </details>`;if(z)return c`${s}${y}<p class="secondary">${o(t,"logger_custom_invalid")}</p>`;if(!_.length)return c`${s}${y}<p class="secondary">${o(t,"logger_choose")}</p>`;if(!N)return c`${s}${y}<p class="secondary">${o(t,"loading")}</p>`;if(N.error)return c`${s}${y}<p class="error" role="status">${o(t,"logger_no_recorder")}</p>`;let{start:C,end:B}=N,G=P.map(m=>({key:m.key,name:S(m),unit:m.unit,onoff:m.onoff,color:v(m.key),points:N.points[m.key]??[]})),I=B-C,b=new Intl.DateTimeFormat(n,{hour:"2-digit",minute:"2-digit"}),R=new Intl.DateTimeFormat(n,{day:"numeric",month:"short"}),$=m=>m.toLocaleString(n,{maximumFractionDigits:2}),M=[N,a.keys,a.hidden,t],E=this._loggerChart&&this._loggerChart.key.every((m,L)=>m===M[L])?this._loggerChart.result:bi({shown:G,start:C,end:B,offset:m=>-new Date(m*1e3).getTimezoneOffset()*60,tickText:(m,L)=>L>=86400?R.format(m*1e3):I>86400?`${R.format(m*1e3)} ${b.format(m*1e3)}`:b.format(m*1e3),valueText:$,gapText:o(t,"logger_gap"),onText:o(t,"logger_on")});this._loggerChart={key:M,result:E};let A=this._loggerHover,q=A===void 0||!G.length?p:(()=>{let m=xt(A,C,B)/Qe*100,L=m>60?`right:${100-m}%`:`left:${m}%`;return c`<div class="logger-tip" style=${L} role="status">
        <div class="when">${new Date(A*1e3).toLocaleString(n)}</div>
        ${G.map(U=>{let Z=$t(U.points,A),se=Z===null?o(t,"logger_gap"):U.onoff?o(t,Z?"logger_on":"logger_off"):`${$(Z)}${U.unit?` ${U.unit}`:""}`;return c`<div><span class="swatch" style=${`background:${U.color}`}></span>${U.name}: <b>${se}</b></div>`})}
      </div>`})(),V=m=>{let L=m.currentTarget.querySelector("svg")?.getBoundingClientRect();if(!L||!L.width)return;let U=(m.clientX-L.left)/L.width*Qe;this._loggerHover=U<ne||U>ne+$e?void 0:C+(U-ne)/$e*I};return c`${s}${y}
      ${N.loading?c`<p class="secondary">${o(t,"loading")}</p>`:p}
      <div class="logger-chart" @pointermove=${V} @pointerleave=${()=>this._loggerHover=void 0}>
        <svg viewBox=${`0 0 ${Qe} ${E.height}`} role="img" aria-label=${o(t,"logger")}>
          ${E.body}
          ${A!==void 0?F`<line class="cursor" x1=${xt(A,C,B)} x2=${xt(A,C,B)} y1=${Gt} y2=${E.axisTop}></line>`:p}
        </svg>
        ${q}
      </div>
      <ul class="logger-legend">
        ${_.map(m=>{let L=a.hidden.includes(m.key);return c`<li><button type="button" class=${L?"off":""} aria-pressed=${L?"false":"true"}
            @click=${()=>this._setLogger({hidden:L?a.hidden.filter(U=>U!==m.key):[...a.hidden,m.key]})}>
            <span class="swatch" style=${`background:${v(m.key)}`}></span>${S(m)}${m.unit?` (${m.unit})`:""}
          </button></li>`})}
        <li class="secondary"><span class="swatch gap"></span>${o(t,"logger_gap")}</li>
      </ul>
      <p class="secondary">${o(t,"logger_hide_hint")}</p>
      ${x.length?c`<p class="secondary">${o(t,"logger_no_data",{names:x.map(S).join(", ")})}</p>`:p}
      ${N.hourly.length?c`<p class="secondary">${o(t,"logger_hourly")}</p>`:p}`}_loggerCsv(e,t){let n=this._loggerData;if(!n)return;let s=pi(e.map(d=>({label:t(d),unit:d.unit,onoff:d.onoff,hourly:n.hourly.includes(d.key),points:n.points[d.key]??[]})),n.start,n.end,this._lang),a=new Blob([s],{type:"text/csv;charset=utf-8"}),l=document.createElement("a");l.href=URL.createObjectURL(a);let u=nr(n.start).slice(0,16).replace(" ","T").replace(":","");l.download=`weishaupt-logger-${this._logger?.device??""}-${u}.csv`,l.click(),window.setTimeout(()=>URL.revokeObjectURL(l.href),1e3)}async _snapshotCall(e){try{return this._snapshotError=void 0,await this.hass.callWS({...e,entry_id:this._entryId})}catch(t){let n=t;this._snapshotError=n?.code==="too_many"?o(this._lang,"snapshot_too_many",{max:$a}):n?.code==="not_found"?o(this._lang,"snapshot_not_found"):n?.message??String(t);return}}async _loadSnapshots(){this._entryId&&(this._snapshots=await this._snapshotCall({type:"weishaupt/panel/snapshots"})??[])}async _takeSnapshot(e){let t=Fn(ct(e,this._readings,this._lang));await this._snapshotCall({type:"weishaupt/panel/snapshot_save",name:this._snapshotName,rows:t})&&(this._snapshotName="",await this._loadSnapshots())}async _snapshot(e){if(!this._snapshotCache[e]){let t=await this._snapshotCall({type:"weishaupt/panel/snapshot",snapshot_id:e});t&&(this._snapshotCache[e]=t)}return this._snapshotCache[e]}async _startCompare(e,t=oe){let n=await this._snapshot(e),s=t===oe?oe:await this._snapshot(t);n&&s&&(this._compare={a:n,b:s})}async _deleteSnapshot(e){if(this._deleting!==e){this._deleting=e;return}this._deleting=void 0,await this._snapshotCall({type:"weishaupt/panel/snapshot_delete",snapshot_id:e}),delete this._snapshotCache[e],this._compare&&(this._compare.a.id===e||this._compare.b!==oe&&this._compare.b.id===e)&&(this._compare=void 0),await this._loadSnapshots()}_snapshotsView(e){let t=this._lang,n=ct(e,this._readings,t),s=n.filter(d=>d.raw!==null).length,a=this._snapshots,l=d=>new Date(d*1e3).toLocaleString(ye(t)),u=d=>d.name||l(d.time);return c`<h2>${o(t,"snapshots")}</h2>
      <p class="secondary">${o(t,"snapshots_hint",{read:s,total:n.length})}</p>
      <form class="snapshot-take" @submit=${d=>{d.preventDefault(),this._takeSnapshot(e)}}>
        <label>${o(t,"snapshot_name")}
          <input type="text" maxlength="80" .value=${this._snapshotName}
            @input=${d=>this._snapshotName=d.target.value} />
        </label>
        <button class="primary" type="submit" ?disabled=${!s}>${o(t,"snapshot_take",{n:s})}</button>
      </form>
      ${this._snapshotError?c`<p class="error" role="alert">${this._snapshotError}</p>`:p}
      ${a===void 0?c`<p class="secondary">${o(t,"loading")}</p>`:a.length===0?c`<p class="secondary">${o(t,"snapshots_empty")}</p>`:c`<div class="scroll"><table class="stack" role="table">
              <thead role="rowgroup"><tr role="row">
                <th scope="col" role="columnheader">${o(t,"journal_time")}</th>
                <th scope="col" role="columnheader">${o(t,"snapshot_name")}</th>
                <th scope="col" role="columnheader">${o(t,"journal_user")}</th>
                <th scope="col" role="columnheader">${o(t,"snapshot_count")}</th>
                <th scope="col" role="columnheader">${o(t,"definitions")}</th>
                <th scope="col" role="columnheader"><span class="visually-hidden">${o(t,"snapshot_actions")}</span></th>
              </tr></thead>
              <tbody role="rowgroup">${a.map(d=>c`<tr role="row">
                <td role="cell" class="nowrap" data-label=${o(t,"journal_time")}>${l(d.time)}</td>
                <td role="cell" data-label=${o(t,"snapshot_name")}>${d.name}</td>
                <td role="cell" data-label=${o(t,"journal_user")}>${d.user??"\u2014"}</td>
                <td role="cell" class="num" data-label=${o(t,"snapshot_count")}>${d.count}</td>
                <td role="cell" data-label=${o(t,"definitions")}>${d.definitions??"\u2014"}</td>
                <td role="cell" class="nowrap">
                  <button class="link" @click=${()=>this._startCompare(d.id)}>${o(t,"snapshot_compare")}</button>
                  <button class=${this._deleting===d.id?"primary":"ghost"} @click=${()=>this._deleteSnapshot(d.id)}>
                    ${o(t,this._deleting===d.id?"snapshot_delete_confirm":"snapshot_delete")}</button>
                </td>
              </tr>`)}</tbody>
            </table></div>`}
      ${this._compare&&a?this._comparison(this._compare,a,n,u):p}`}_comparison(e,t,n,s){let a=this._lang,{a:l,b:u}=e,d=u===oe?Fn(n):u.rows,h=As(l.rows,d,n),_=u===oe?oe:u.id;return c`<section class="comparison">
      <h3>${o(a,"snapshot_comparing",{name:s(l)})}
        <select aria-label=${o(a,"snapshot_with")}
          @change=${g=>this._startCompare(l.id,g.target.value)}>
          <option value=${oe} ?selected=${_===oe}>${o(a,"snapshot_now")}</option>
          ${t.filter(g=>g.id!==l.id).map(g=>c`<option value=${g.id} ?selected=${_===g.id}>
            ${s(g)}</option>`)}
        </select>
        <button class="ghost" type="button" aria-label=${o(a,"dismiss")} @click=${()=>this._compare=void 0}>×</button>
      </h3>
      <p class="secondary">
        ${h.length?o(a,h.length===1?"snapshot_differences_one":"snapshot_differences",{n:h.length}):o(a,"snapshot_same")}
        ${u===oe?o(a,"snapshot_now_hint"):p}
      </p>
      ${h.length?c`<div class="scroll"><table class="stack" role="table">
            <thead role="rowgroup"><tr role="row">
              <th scope="col" role="columnheader">${o(a,"col_device")}</th>
              <th scope="col" role="columnheader">${o(a,"col_menu")}</th>
              <th scope="col" role="columnheader">${o(a,"col_label")}</th>
              <th scope="col" role="columnheader">${s(l)}</th>
              <th scope="col" role="columnheader">${u===oe?o(a,"snapshot_now_column"):s(u)}</th>
            </tr></thead>
            <tbody role="rowgroup">${h.map(g=>c`<tr role="row">
              <td role="cell" data-label=${o(a,"col_device")}>${g.device}</td><td role="cell" data-label=${o(a,"col_menu")}>${g.menu}</td><td role="cell" data-label=${o(a,"col_label")}>${g.label}</td>
              <td role="cell" data-label=${s(l)}>${g.before??c`<span class="secondary">${o(a,"snapshot_absent")}</span>`}</td>
              <td role="cell" data-label=${u===oe?o(a,"snapshot_now_column"):s(u)}>${g.after??c`<span class="secondary">${o(a,"snapshot_absent")}</span>`}</td>
            </tr>`)}</tbody>
          </table></div>`:p}
    </section>`}async _loadJournal(){let e=this._entryId;if(e)try{let t=await this.hass.callWS({type:"weishaupt/panel/journal",entry_id:e,language:this._lang});if(this._entryId!==e)return;this._journal=t,this._journalError=void 0}catch(t){this._entryId===e&&(this._journalError=t.message)}}_journalView(){return ks(this._lang,this._journal,xa,()=>this._loadJournal(),this._journalError)}_entryEntities(e){let t=new Set;for(let n of e.devices)for(let s of n.rows)s.entity_id&&t.add(s.entity_id),s.follow&&t.add(s.follow.entity_id);return t}_view(e){let t=this._available?null:this._readings;if(this._glance?.hass!==this.hass||this._glance.tree!==e||this._glance.readings!==t){let n=this._entryEntities(e),s=ht(this.hass,n),a=new Map;if(t){let l=Xr(this.hass,e.devices.flatMap(d=>d.rows),t,this._lang),u=ht(l.hass,n);s.units=u.units,s.last_faults=u.faults,a=l.last}this._glance={hass:this.hass,tree:e,readings:t,view:s,last:a}}return this._glance.view}_pendingFaults(e){let t={};for(let n of this._view(e).faults){let s=Pt(n,e.devices,this._faults??[])?.device;s&&(t[s]=(t[s]??0)+1)}return t}_faultDevice(e,t){let n=Pt(t,e.devices,this._faults??[]),s=e.devices.find(l=>l.id===n?.device);if(s)return T(s.label,this._lang);let a=this.hass.states[t.entity_id];return a?Fe(this.hass,{slot:"",entity_id:t.entity_id,state:a}):t.entity_id}_faultLink(e,t){let n=this._lang,s=Pt(t,e.devices,this._faults??[]);return s?c`<button
      class="link"
      @click=${()=>{this._device=s.device,this._menu=s.faults?Qt:s.menu??void 0,this._searchActive()&&this._clearSearch()}}
    >
      ${o(n,s.faults?"fault_banner_open":"fault_banner_value")}
    </button>`:c`<button class="link" @click=${()=>this._open(t.entity_id)}>${o(n,"fault_banner_value")}</button>`}_faultBanner(e){let t=this._lang,n=this._view(e).faults;if(!n.length)return p;let s=n.slice(0,3);return c`<div class="message error fault-banner" role="alert">
      ${s.map(a=>c`<div>
          ${o(t,"fault_banner",{device:this._faultDevice(e,a),fault:a.text??a.code??o(t,"ov_fault_bit")})}
          ${this._faultLink(e,a)}
        </div>`)}
      ${n.length>s.length?c`<div>
            <button class="link" @click=${()=>this._menu=Ye}>${o(t,"fault_banner_more",{n:n.length-s.length})}</button>
          </div>`:p}
    </div>`}_factButton(e){return c`<button class="fact-value" title=${Fe(this.hass,e)} @click=${()=>this._open(e.entity_id)}>${this._factText(e)}</button>`}_factText(e){return this._glance?.last.get(e.entity_id)??he(this.hass,e.state)}_tiles(e,t){let n=this._lang,s=t.boilers.filter(h=>h.running!==null),a=s.filter(h=>h.running).length,l=s.length?t.boilers.length===1?o(n,a?"ov_running":"ov_stopped"):o(n,"ov_running_of",{n:a,total:t.boilers.length}):"\u2014",u=t.boilers.length-s.length,d=(h,_,g=p,f="")=>c`<div class="tile ${f}"><dt>${h}</dt><dd>${_}${g}</dd></div>`;return c`<dl class="tiles">
      ${d(o(n,"faults"),e.faults.length||o(n,e.faults_known?"none":"cap_unknown"),e.last_faults?.length?c` <small>${o(n,"ov_faults_last",{n:e.last_faults.length})}</small>`:p,e.faults.length?"fault":"")}
      ${t.boilers.length?d(o(n,t.boilers.length===1?"ov_boiler":"nav_boilers",{n:""}).trim(),l,s.length&&u?c` <small>${o(n,"ov_silent",{n:u})}</small>`:p):p}
      ${t.outside?d(o(n,"ov_outside"),this._factButton(t.outside)):p}
      ${t.supply?d(o(n,"ov_flow"),this._factButton(t.supply)):p}
      ${t.dhw||t.dhw_set?d(o(n,"ov_hot_water"),t.dhw?this._factButton(t.dhw):"\u2014",t.dhw_set?c` <small>${o(n,"ov_set",{value:this._factText(t.dhw_set)})}</small>`:p):p}
    </dl>`}_unitTable(e,t,n,s,a=()=>{}){let l=this._lang,u=_=>c`<button class="fact-value" title=${_.text??""}
      @click=${()=>this._open(_.entity_id)}>${_.code===null?o(l,"ov_fault_bit"):/^\d/.test(_.code)?o(l,"ov_fault_code",{code:_.code}):_.code}</button>`,d=(_,g)=>{let f=g.flatMap(v=>_.facts.filter(S=>S.slot===v));return f.find($n)??f[0]},h=n.filter(([_],g)=>t.some(f=>d(f,_)||g===0&&a(f)));return c`<h3>${e}</h3>
      <div class="scroll"><table class="units" role="table">
        <thead role="rowgroup"><tr role="row">
          <th scope="col" role="columnheader">${o(l,"name")}</th>
          ${h.map(([,_])=>c`<th scope="col" role="columnheader">${o(l,_)}</th>`)}
        </tr></thead>
        <tbody role="rowgroup">
          ${t.map(_=>c`<tr role="row">
            <th scope="row" role="rowheader">${Ot(this.hass,_,l)}</th>
            ${h.map(([g,f],v)=>{let S=d(_,g),j=g===n[0][0]?a(_):void 0,D=v===0&&s(_);return c`<td role="cell" class="num ${S||j?"":"empty"} ${D?"on":""} ${j?"fault":""}" data-label=${o(l,f)}>${j?u(j):S?this._factButton(S):"\u2014"}</td>`})}
          </tr>`)}
        </tbody>
      </table></div>`}_faultList(e,t){return c`<ul class="ov-faults">
      ${t.map(n=>c`<li>
          <strong>${this._faultDevice(e,n)}</strong>
          — ${n.text??n.code??o(this._lang,"ov_fault_bit")} ${this._faultLink(e,n)}
        </li>`)}
    </ul>`}_overview(e){let t=this._lang,n=this._view(e),s=Ft(this.hass,n.units),a=new Set(s.boilers.filter(l=>l.running).map(l=>l.unit));return c`<h2>${o(t,"ov_title")}</h2>
      ${n.units.length||n.faults_known||n.faults.length?this._tiles(n,s):p}
      ${n.units.length?c`<weishaupt-flow-card class="flow" embedded .hass=${this.hass} .only=${this._entryEntities(e)}></weishaupt-flow-card>`:p}
      ${n.faults.length?c`<h3>${o(t,"ov_faults")}</h3>${this._faultList(e,n.faults)}`:n.last_faults?.length?c`<h3>${o(t,"ov_last_faults")}</h3><p class="secondary">${o(t,"ov_last_faults_note")}</p>${this._faultList(e,n.last_faults)}`:n.faults_known?p:c`<p class="secondary">${o(t,"ov_fault_unknown")}</p>`}
      ${n.units.length?p:c`<p class="secondary">${o(t,"ov_empty")}</p>`}
      ${s.boilers.length?this._unitTable(o(t,"nav_boilers"),s.boilers.map(l=>l.unit),[[["phase","flame"],"ov_state"],[["load"],"ov_output"],[["supply"],"ov_flow"]],l=>a.has(l),l=>es(l,n.last_faults??n.faults)):p}
      ${s.circuits.length?this._unitTable(o(t,"nav_circuits"),s.circuits,[[["room"],"ov_room_temp"],[["supply"],"ov_flow"],[["supply_set"],"ov_flow_set"],[["pump"],"ov_pump"]],()=>!1):p}
      ${s.rest.length?c`<h3>${o(t,"ov_system")}</h3><div class="overview">
            <dl class="facts">
              ${s.rest.map(l=>c`<div class="fact">
                  <dt>${Fe(this.hass,l)}</dt>
                  <dd><button class="link" @click=${()=>this._open(l.entity_id)}>${this._glance?.last.get(l.entity_id)??he(this.hass,l.state)}</button></dd>
                </div>`)}
            </dl>
          </div>`:p}`}_definitions(e){return $s(e,this._lang,this._switchOn())}};Rt.properties={hass:{attribute:!1},narrow:{type:Boolean},_installations:{state:!0},_entryId:{state:!0},_tree:{state:!0},_readings:{state:!0},_programs:{state:!0},_available:{state:!0},_device:{state:!0},_menu:{state:!0},_error:{state:!0},_tick:{state:!0},_queued:{state:!0},_reloading:{state:!0},_editing:{state:!0},_draft:{state:!0},_rowResult:{state:!0},_busy:{state:!0},_dialog:{state:!0},_weekDraft:{state:!0},_weekResult:{state:!0},_faults:{state:!0},_reads:{state:!0},_pending:{state:!0},_followNote:{state:!0},_hideZeroFaults:{state:!0},_query:{state:!0},_filter:{state:!0},_codeSort:{state:!0},_dragPreview:{state:!0},_dragError:{state:!0},_journal:{state:!0},_journalError:{state:!0},_history:{state:!0},_copy:{state:!0},_snapshots:{state:!0},_snapshotName:{state:!0},_compare:{state:!0},_snapshotError:{state:!0},_deleting:{state:!0},_logger:{state:!0},_loggerData:{state:!0},_loggerHover:{state:!0},_folds:{state:!0},_navOpen:{state:!0},_moreOpen:{state:!0},_unreadOpen:{state:!0},_searchOpen:{state:!0}},Rt.styles=[et(bs),pe`
    .flow {
      margin: 12px 0 4px;
    }
    .overview {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr));
      gap: 12px;
    }
  `,et(ys)];customElements.get("weishaupt-panel")||customElements.define("weishaupt-panel",Rt);function yi(i){let[r,e]=i.split(":").map(Number);return r*60+(e||0)}export{Rt as WeishauptPanel};
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/lit-html.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
