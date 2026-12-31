var bt=globalThis,vt=bt.ShadowRoot&&(bt.ShadyCSS===void 0||bt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ft=Symbol(),Kn=new WeakMap,Ke=class{constructor(r,e,t){if(this._$cssResult$=!0,t!==Ft)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=r,this.t=e}get styleSheet(){let r=this.o,e=this.t;if(vt&&r===void 0){let t=e!==void 0&&e.length===1;t&&(r=Kn.get(e)),r===void 0&&((this.o=r=new CSSStyleSheet).replaceSync(this.cssText),t&&Kn.set(e,r))}return r}toString(){return this.cssText}},Ge=s=>new Ke(typeof s=="string"?s:s+"",void 0,Ft),ue=(s,...r)=>{let e=s.length===1?s[0]:r.reduce((t,n,i)=>t+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+s[i+1],s[0]);return new Ke(e,s,Ft)},Gn=(s,r)=>{if(vt)s.adoptedStyleSheets=r.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of r){let t=document.createElement("style"),n=bt.litNonce;n!==void 0&&t.setAttribute("nonce",n),t.textContent=e.cssText,s.appendChild(t)}},Wt=vt?s=>s:s=>s instanceof CSSStyleSheet?(r=>{let e="";for(let t of r.cssRules)e+=t.cssText;return Ge(e)})(s):s;var{is:li,defineProperty:di,getOwnPropertyDescriptor:ci,getOwnPropertyNames:ui,getOwnPropertySymbols:hi,getPrototypeOf:pi}=Object,wt=globalThis,Zn=wt.trustedTypes,_i=Zn?Zn.emptyScript:"",gi=wt.reactiveElementPolyfillSupport,Ze=(s,r)=>s,qt={toAttribute(s,r){switch(r){case Boolean:s=s?_i:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,r){let e=s;switch(r){case Boolean:e=s!==null;break;case Number:e=s===null?null:Number(s);break;case Object:case Array:try{e=JSON.parse(s)}catch{e=null}}return e}},Qn=(s,r)=>!li(s,r),Jn={attribute:!0,type:String,converter:qt,reflect:!1,useDefault:!1,hasChanged:Qn};Symbol.metadata??=Symbol("metadata"),wt.litPropertyMetadata??=new WeakMap;var fe=class extends HTMLElement{static addInitializer(r){this._$Ei(),(this.l??=[]).push(r)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(r,e=Jn){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(r)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(r,e),!e.noAccessor){let t=Symbol(),n=this.getPropertyDescriptor(r,t,e);n!==void 0&&di(this.prototype,r,n)}}static getPropertyDescriptor(r,e,t){let{get:n,set:i}=ci(this.prototype,r)??{get(){return this[e]},set(o){this[e]=o}};return{get:n,set(o){let l=n?.call(this);i?.call(this,o),this.requestUpdate(r,l,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(r){return this.elementProperties.get(r)??Jn}static _$Ei(){if(this.hasOwnProperty(Ze("elementProperties")))return;let r=pi(this);r.finalize(),r.l!==void 0&&(this.l=[...r.l]),this.elementProperties=new Map(r.elementProperties)}static finalize(){if(this.hasOwnProperty(Ze("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Ze("properties"))){let e=this.properties,t=[...ui(e),...hi(e)];for(let n of t)this.createProperty(n,e[n])}let r=this[Symbol.metadata];if(r!==null){let e=litPropertyMetadata.get(r);if(e!==void 0)for(let[t,n]of e)this.elementProperties.set(t,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(r){let e=[];if(Array.isArray(r)){let t=new Set(r.flat(1/0).reverse());for(let n of t)e.unshift(Wt(n))}else r!==void 0&&e.push(Wt(r));return e}static _$Eu(r,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof r=="string"?r.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(r=>this.enableUpdating=r),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(r=>r(this))}addController(r){(this._$EO??=new Set).add(r),this.renderRoot!==void 0&&this.isConnected&&r.hostConnected?.()}removeController(r){this._$EO?.delete(r)}_$E_(){let r=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(r.set(t,this[t]),delete this[t]);r.size>0&&(this._$Ep=r)}createRenderRoot(){let r=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Gn(r,this.constructor.elementStyles),r}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(r=>r.hostConnected?.())}enableUpdating(r){}disconnectedCallback(){this._$EO?.forEach(r=>r.hostDisconnected?.())}attributeChangedCallback(r,e,t){this._$AK(r,t)}_$ET(r,e){let t=this.constructor.elementProperties.get(r),n=this.constructor._$Eu(r,t);if(n!==void 0&&t.reflect===!0){let i=(t.converter?.toAttribute!==void 0?t.converter:qt).toAttribute(e,t.type);this._$Em=r,i==null?this.removeAttribute(n):this.setAttribute(n,i),this._$Em=null}}_$AK(r,e){let t=this.constructor,n=t._$Eh.get(r);if(n!==void 0&&this._$Em!==n){let i=t.getPropertyOptions(n),o=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:qt;this._$Em=n;let l=o.fromAttribute(e,i.type);this[n]=l??this._$Ej?.get(n)??l,this._$Em=null}}requestUpdate(r,e,t,n=!1,i){if(r!==void 0){let o=this.constructor;if(n===!1&&(i=this[r]),t??=o.getPropertyOptions(r),!((t.hasChanged??Qn)(i,e)||t.useDefault&&t.reflect&&i===this._$Ej?.get(r)&&!this.hasAttribute(o._$Eu(r,t))))return;this.C(r,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(r,e,{useDefault:t,reflect:n,wrapped:i},o){t&&!(this._$Ej??=new Map).has(r)&&(this._$Ej.set(r,o??e??this[r]),i!==!0||o!==void 0)||(this._$AL.has(r)||(this.hasUpdated||t||(e=void 0),this._$AL.set(r,e)),n===!0&&this._$Em!==r&&(this._$Eq??=new Set).add(r))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let r=this.scheduleUpdate();return r!=null&&await r,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,i]of this._$Ep)this[n]=i;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[n,i]of t){let{wrapped:o}=i,l=this[n];o!==!0||this._$AL.has(n)||l===void 0||this.C(n,void 0,i,l)}}let r=!1,e=this._$AL;try{r=this.shouldUpdate(e),r?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw r=!1,this._$EM(),t}r&&this._$AE(e)}willUpdate(r){}_$AE(r){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(r)),this.updated(r)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(r){return!0}update(r){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(r){}firstUpdated(r){}};fe.elementStyles=[],fe.shadowRootOptions={mode:"open"},fe[Ze("elementProperties")]=new Map,fe[Ze("finalized")]=new Map,gi?.({ReactiveElement:fe}),(wt.reactiveElementVersions??=[]).push("2.1.2");var Zt=globalThis,Yn=s=>s,yt=Zt.trustedTypes,Xn=yt?yt.createPolicy("lit-html",{createHTML:s=>s}):void 0,ir="$lit$",we=`lit$${Math.random().toFixed(9).slice(2)}$`,or="?"+we,mi=`<${or}>`,Ee=document,Qe=()=>Ee.createComment(""),Ye=s=>s===null||typeof s!="object"&&typeof s!="function",Jt=Array.isArray,fi=s=>Jt(s)||typeof s?.[Symbol.iterator]=="function",Bt=`[ 	
\f\r]`,Je=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,er=/-->/g,tr=/>/g,Re=RegExp(`>|${Bt}(?:([^\\s"'>=/]+)(${Bt}*=${Bt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),nr=/'/g,rr=/"/g,ar=/^(?:script|style|textarea|title)$/i,Qt=s=>(r,...e)=>({_$litType$:s,strings:r,values:e}),c=Qt(1),F=Qt(2),lo=Qt(3),ze=Symbol.for("lit-noChange"),g=Symbol.for("lit-nothing"),sr=new WeakMap,Te=Ee.createTreeWalker(Ee,129);function lr(s,r){if(!Jt(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return Xn!==void 0?Xn.createHTML(r):r}var bi=(s,r)=>{let e=s.length-1,t=[],n,i=r===2?"<svg>":r===3?"<math>":"",o=Je;for(let l=0;l<e;l++){let u=s[l],d,h,p=-1,_=0;for(;_<u.length&&(o.lastIndex=_,h=o.exec(u),h!==null);)_=o.lastIndex,o===Je?h[1]==="!--"?o=er:h[1]!==void 0?o=tr:h[2]!==void 0?(ar.test(h[2])&&(n=RegExp("</"+h[2],"g")),o=Re):h[3]!==void 0&&(o=Re):o===Re?h[0]===">"?(o=n??Je,p=-1):h[1]===void 0?p=-2:(p=o.lastIndex-h[2].length,d=h[1],o=h[3]===void 0?Re:h[3]==='"'?rr:nr):o===rr||o===nr?o=Re:o===er||o===tr?o=Je:(o=Re,n=void 0);let f=o===Re&&s[l+1].startsWith("/>")?" ":"";i+=o===Je?u+mi:p>=0?(t.push(d),u.slice(0,p)+ir+u.slice(p)+we+f):u+we+(p===-2?l:f)}return[lr(s,i+(s[e]||"<?>")+(r===2?"</svg>":r===3?"</math>":"")),t]},Xe=class s{constructor({strings:r,_$litType$:e},t){let n;this.parts=[];let i=0,o=0,l=r.length-1,u=this.parts,[d,h]=bi(r,e);if(this.el=s.createElement(d,t),Te.currentNode=this.el.content,e===2||e===3){let p=this.el.content.firstChild;p.replaceWith(...p.childNodes)}for(;(n=Te.nextNode())!==null&&u.length<l;){if(n.nodeType===1){if(n.hasAttributes())for(let p of n.getAttributeNames())if(p.endsWith(ir)){let _=h[o++],f=n.getAttribute(p).split(we),w=/([.?@])?(.*)/.exec(_);u.push({type:1,index:i,name:w[2],strings:f,ctor:w[1]==="."?Vt:w[1]==="?"?Ut:w[1]==="@"?Kt:Fe}),n.removeAttribute(p)}else p.startsWith(we)&&(u.push({type:6,index:i}),n.removeAttribute(p));if(ar.test(n.tagName)){let p=n.textContent.split(we),_=p.length-1;if(_>0){n.textContent=yt?yt.emptyScript:"";for(let f=0;f<_;f++)n.append(p[f],Qe()),Te.nextNode(),u.push({type:2,index:++i});n.append(p[_],Qe())}}}else if(n.nodeType===8)if(n.data===or)u.push({type:2,index:i});else{let p=-1;for(;(p=n.data.indexOf(we,p+1))!==-1;)u.push({type:7,index:i}),p+=we.length-1}i++}}static createElement(r,e){let t=Ee.createElement("template");return t.innerHTML=r,t}};function Ne(s,r,e=s,t){if(r===ze)return r;let n=t!==void 0?e._$Co?.[t]:e._$Cl,i=Ye(r)?void 0:r._$litDirective$;return n?.constructor!==i&&(n?._$AO?.(!1),i===void 0?n=void 0:(n=new i(s),n._$AT(s,e,t)),t!==void 0?(e._$Co??=[])[t]=n:e._$Cl=n),n!==void 0&&(r=Ne(s,n._$AS(s,r.values),n,t)),r}var It=class{constructor(r,e){this._$AV=[],this._$AN=void 0,this._$AD=r,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(r){let{el:{content:e},parts:t}=this._$AD,n=(r?.creationScope??Ee).importNode(e,!0);Te.currentNode=n;let i=Te.nextNode(),o=0,l=0,u=t[0];for(;u!==void 0;){if(o===u.index){let d;u.type===2?d=new et(i,i.nextSibling,this,r):u.type===1?d=new u.ctor(i,u.name,u.strings,this,r):u.type===6&&(d=new Gt(i,this,r)),this._$AV.push(d),u=t[++l]}o!==u?.index&&(i=Te.nextNode(),o++)}return Te.currentNode=Ee,n}p(r){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(r,t,e),e+=t.strings.length-2):t._$AI(r[e])),e++}},et=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(r,e,t,n){this.type=2,this._$AH=g,this._$AN=void 0,this._$AA=r,this._$AB=e,this._$AM=t,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let r=this._$AA.parentNode,e=this._$AM;return e!==void 0&&r?.nodeType===11&&(r=e.parentNode),r}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(r,e=this){r=Ne(this,r,e),Ye(r)?r===g||r==null||r===""?(this._$AH!==g&&this._$AR(),this._$AH=g):r!==this._$AH&&r!==ze&&this._(r):r._$litType$!==void 0?this.$(r):r.nodeType!==void 0?this.T(r):fi(r)?this.k(r):this._(r)}O(r){return this._$AA.parentNode.insertBefore(r,this._$AB)}T(r){this._$AH!==r&&(this._$AR(),this._$AH=this.O(r))}_(r){this._$AH!==g&&Ye(this._$AH)?this._$AA.nextSibling.data=r:this.T(Ee.createTextNode(r)),this._$AH=r}$(r){let{values:e,_$litType$:t}=r,n=typeof t=="number"?this._$AC(r):(t.el===void 0&&(t.el=Xe.createElement(lr(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===n)this._$AH.p(e);else{let i=new It(n,this),o=i.u(this.options);i.p(e),this.T(o),this._$AH=i}}_$AC(r){let e=sr.get(r.strings);return e===void 0&&sr.set(r.strings,e=new Xe(r)),e}k(r){Jt(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,n=0;for(let i of r)n===e.length?e.push(t=new s(this.O(Qe()),this.O(Qe()),this,this.options)):t=e[n],t._$AI(i),n++;n<e.length&&(this._$AR(t&&t._$AB.nextSibling,n),e.length=n)}_$AR(r=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);r!==this._$AB;){let t=Yn(r).nextSibling;Yn(r).remove(),r=t}}setConnected(r){this._$AM===void 0&&(this._$Cv=r,this._$AP?.(r))}},Fe=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(r,e,t,n,i){this.type=1,this._$AH=g,this._$AN=void 0,this.element=r,this.name=e,this._$AM=n,this.options=i,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=g}_$AI(r,e=this,t,n){let i=this.strings,o=!1;if(i===void 0)r=Ne(this,r,e,0),o=!Ye(r)||r!==this._$AH&&r!==ze,o&&(this._$AH=r);else{let l=r,u,d;for(r=i[0],u=0;u<i.length-1;u++)d=Ne(this,l[t+u],e,u),d===ze&&(d=this._$AH[u]),o||=!Ye(d)||d!==this._$AH[u],d===g?r=g:r!==g&&(r+=(d??"")+i[u+1]),this._$AH[u]=d}o&&!n&&this.j(r)}j(r){r===g?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,r??"")}},Vt=class extends Fe{constructor(){super(...arguments),this.type=3}j(r){this.element[this.name]=r===g?void 0:r}},Ut=class extends Fe{constructor(){super(...arguments),this.type=4}j(r){this.element.toggleAttribute(this.name,!!r&&r!==g)}},Kt=class extends Fe{constructor(r,e,t,n,i){super(r,e,t,n,i),this.type=5}_$AI(r,e=this){if((r=Ne(this,r,e,0)??g)===ze)return;let t=this._$AH,n=r===g&&t!==g||r.capture!==t.capture||r.once!==t.once||r.passive!==t.passive,i=r!==g&&(t===g||n);n&&this.element.removeEventListener(this.name,this,t),i&&this.element.addEventListener(this.name,this,r),this._$AH=r}handleEvent(r){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,r):this._$AH.handleEvent(r)}},Gt=class{constructor(r,e,t){this.element=r,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(r){Ne(this,r)}};var vi=Zt.litHtmlPolyfillSupport;vi?.(Xe,et),(Zt.litHtmlVersions??=[]).push("3.3.3");var dr=(s,r,e)=>{let t=e?.renderBefore??r,n=t._$litPart$;if(n===void 0){let i=e?.renderBefore??null;t._$litPart$=n=new et(r.insertBefore(Qe(),i),i,void 0,e??{})}return n._$AI(s),n};var Yt=globalThis,ee=class extends fe{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let r=super.createRenderRoot();return this.renderOptions.renderBefore??=r.firstChild,r}update(r){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(r),this._$Do=dr(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return ze}};ee._$litElement$=!0,ee.finalized=!0,Yt.litElementHydrateSupport?.({LitElement:ee});var wi=Yt.litElementPolyfillSupport;wi?.({LitElement:ee});(Yt.litElementVersions??=[]).push("4.2.2");var ae={en:{checks:"Checks",checks_hint:"Compare a value with the display of your heating system. Type what the display shows first: the value read appears afterwards. Nothing is changed on the heating system.",check_device:"Device",check_value:"Value",check_choose:"Choose\u2026",check_open:"To be confirmed",check_known:"Already established",check_installer:"Also values of the heating engineer's menus",check_display:"What does the display show?",check_read:"Read and compare",check_reading:"Reading, up to a minute\u2026",check_not_shown_button:"I cannot find it",check_results:"Results",check_pair:"Display: {typed}. Read: {read}.",check_is_same:"Same value",check_is_different:"Different",check_is_moved:"The value moved during the read: try again",check_is_not_comparable:"To be compared by hand",check_by_hand:"The display and the read value do not use the same words or numbers, so the page cannot decide. The text holds both.",check_is_no_answer:"The device did not answer",check_is_not_shown:"Not found on the display",check_weak_zero:"A zero proves little: check again when the value is no longer zero.",check_weak_no_value:"The device has no value here: this proves little.",check_weak_one_state:"One state seen: check again when it has changed.",check_remove:"Remove",check_send_hint:"Nothing has been sent. To help the project, open the issue on GitHub, read it and submit it yourself, or copy the text into a thread that is already open.",check_issue:"Open the issue on GitHub",check_copy:"Copy the text",check_copied:"Copied",check_copy_failed:"This browser cannot copy here: copy the text selected below.",check_text:"The text",check_no_experimental:"The values still to be confirmed need the experimental reads of the Weishaupt2MQTT add-on (option experimental_reads). Without them, the established values can be compared.",check_bridge_too_old:"Update the Weishaupt2MQTT add-on: this version cannot read for the checks.",check_busy:"Another read or a write is under way: try again in a few minutes.",check_not_readable:"This value cannot be read on request here.",check_no_answer:"No answer: nothing was compared. Try again.",check_questions:"Questions for your devices",check_question_of:"Question {n} of {m}",check_several:"Leave empty what you cannot find.",check_later:"Later",check_again:"You answered this one before, with a value that proves little or could not be compared. Has it changed?",check_pause:"Thank you, that is enough for one visit. Questions left if you like to go on: {n}.",check_more:"Go on",check_none_now:"No other question for now. Those put off, or answered by a value that proves little, come back on your next visit.",check_none_left:"No question left for your devices. Thank you!",check_other:"Choose another value yourself",check_earlier:"Answers of earlier visits ({n})",check_ask_again:"Ask again",check_not_kept:"The answer could not be kept: the question will come back. Your result is below.",check_divided:"The display shows this value divided by {n}, without decimals.",check_stepped:"This value is read in steps of {n}: the display may be a little higher.",title:"Weishaupt",menu:"Menu",installation:"Installation",devices:"Devices",more_actions:"More actions",nav_boilers:"Boilers",nav_circuits:"Heating circuits",nav_installation:"Installation",nav_fault_one:"1 fault",nav_faults:"{n} faults",definitions:"Definitions",programs:"Weekly programs",loading:"Loading\u2026",no_installation:"No Weishaupt installation is loaded.",unavailable:"ebusd does not answer: the values shown are the last ones read.",bridge_offline:"The Weishaupt2MQTT bridge is offline: the values shown are the last ones received.",broker_unavailable:"Home Assistant is not connected to the MQTT broker: the values shown are the last ones received.",value:"Value",name:"Name",age:"Read",range:"Range",write:"Write",entity:"Entity",open:"Open",comfort:"comfort",regulation:"regulation",read_only:"read only",not_loaded:"not available: see Definitions",not_listened:"not read",rows_unread:"{n} values not read",waiting:"waiting for the first reading",not_available:"not available",seconds_ago:"{n} s ago",minutes_ago:"{n} min ago",hours_ago:"{n} h ago",days_ago:"{n} d ago",passive:"sent by the device",experimental:"experimental: meaning not verified",clock_offset:"Clock master",clock_line:"{label}: {text}",clock_ahead:"{n} s ahead",clock_behind:"{n} s behind",clock_on_time:"on time",software:"Software",hardware:"Hardware",address:"Bus address",in_use:"In use",source_bundled:"shipped with the integration",source_file:"file beside the configuration: {file}",refused:"Files not used",mismatches:"Differences with ebusd",named_from_metadata:"Entities named from the definitions",not_named:"Entities waiting for a name",messages:"Messages",usable:"{usable} of {messages} loaded by ebusd as described",writes:"Writes",writes_off:"disabled in the options",switch_on:"switch on",switch_off:"switch off",capability:"run-time checksum: {value}",cap_present:"present",cap_absent:"absent",cap_unknown:"unknown",cap_not_checked:"not checked",mode_follow:"follows the running ebusd ({n} known)",mode_pinned:"pinned ({n} known)",per_hour:"{n} of {max} this hour",ebusd:"ebusd",unknown_addresses:"Addresses answering that no definition knows",none:"none",day_unread:"not read yet",day_none:"no range",editable:"can be changed",not_editable:"read only: not proven writable on this device",module_here:"A heating module answers at this address, not a room unit: nothing is written here. Make the change on the heating circuit of the module.",module_not_editable:"read only: a heating module answers here",boiler_never_written:"not written: a setting of a boiler",boiler:"Boiler setting",boiler_writes_disabled:"boiler writes are off in the bridge",boiler_writes_blocked:"the bridge writes to no boiler: see Settings \u2192 Repairs",boiler_note:"Setting of the boiler, a write not tried on a real one by this project: the bridge writes it only while the burner is off (refused otherwise) and checks it, about three minutes. You confirm the change first.",writing_boiler:"Writing to the boiler: about three minutes. You can leave this page; the journal shows the result.",confirm_boiler:"Write to the boiler",module_reason:"a heating module answers at this address, not a room unit",not_read_program:"not available: see Definitions",program_not_listened:"read once: follow it to keep it up to date",write_hint:"Change writes a new value, once the writes switch is on. Comfort: written at once; regulation: after a confirmation.",description:"Description",no_sensor:"no sensor",setting_off:"off",kept:"kept from before the reload, read again soon",through:"through {circuit}",read_now:"Read now",read_program:"Read ({s} s)",read_cost:"about {s} s, read once",read_queued:"{n} requests queued; the grid fills in as they are answered",readable:"{usable} of {readable} readable messages loaded by ebusd as described",not_usable:"Messages not read",reason_write_only:"write only",reason_device_absent:"device not on the bus",absent_circuit:"{circuit}: {n} messages, device not on the bus",reason_mismatch:"not loaded as described",reason_superseded:"decoded by the device's own message",reason_not_established:"manager and boiler on one bus: not established",reason_experimental:"experimental read: only when the bridge's experimental reads are on",reason_other:"not read",disabled:"disabled",reloading:"The integration was reloaded: loading again\u2026",read_only_settings:"Settings left read-only",edit:"Change",write_now:"Write",cancel:"Cancel",confirm:"Write to the controller",confirm_clock:"Send the time",confirm_title:"Confirm: {setting} \u2014 {device}",current:"Current value",new_value:"New value",allowed:"Allowed",path:"Written to bus address {address}, register {register}, from source address {source} ({source_text}). Read back right after.",path_short:"bus address {address}, register {register}, from {source}",technical:"Technical details",regulation_note:"This setting changes how the heating is regulated: it is written after your confirmation.",comfort_note:"Comfort setting: written at once and read back.",writing:"Writing\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Not written: {message}",not_offered_writes_disabled:"writes are not enabled in the options",not_offered:"not offered on this installation: {reason}",not_offered_here:"not offered on this installation",switch_off_hint:"The writes switch is off: turn it on to write.",edit_days:"Edit",write_days:"Write the changed days",discard:"Discard changes",leave_unwritten:"Changes not written will be lost: {programs}. Leave anyway?",copy_to:"Copy to",copy:"Copy",cost:"{days} days changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",cost_one:"1 day changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",interrupted:"no answer from Home Assistant (connection interrupted): the write may or may not have been sent; check the value read back",drag_hint:"Type the ranges, or drag on the bar to add one in quarters of an hour; a click on a range removes it.",day_format:"use HH:MM-HH:MM, up to three ranges, or -",day_quarter:"times must be quarters of an hour, from 00:00 to 24:00",day_order:"a range must end after it starts",day_too_many:"at most three ranges",day_overlap:"ranges must not overlap",set_clock:"Set the clock",options:"Options",clock_confirm:"Will send Home Assistant's time at second 00 of the minute ({send_at}), to bus address fe from source address 31. If less than about {lead} s are left when you confirm, the minute after is used. If the bus is not free within {late} s of second 00, nothing is sent.",clock_sent:"Sent {requested} ({frame}): {result}",clock_current:"Clock master now: {current}",col_device:"Device",col_menu:"Menu",col_label:"Setting",col_value:"Value",col_unit:"Unit",col_range:"Range (step) or choices",col_writable:"Writable",col_code:"Vendor code",col_scheme:"Code scheme",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Sort by vendor code",report_codes:"Vendor codes: {schemes}.",report:"Printable report",export_csv:"Export CSV",report_title:"Settings of the installation",report_subtitle:"{date} \xB7 definitions {version} \xB7 read by the Weishaupt integration of Home Assistant",report_no_factory:"Factory values: the definitions do not carry them yet. An empty value was not read when the report was made.",report_blocked:"The browser blocked the report window: allow pop-ups for Home Assistant and try again.",faults:"Faults",fault_history:"Fault history",fault_counters:"Fault counters",fault_log:"Fault log of the system manager (selected entry)",fault_code:"Code",fault_text:"Text",fault_slot:"Slot",fault_values:"Values stored with it",fault_number:"Fault",fault_count:"Count",fault_none:"no fault stored",fault_unordered:"Order unknown: the pointer to the last entry is not read.",fault_no_time:"The boiler stores no time with an entry.",fault_log_fields:"Entry {id}: code {code}, type {type}, origin {device}, {time}",fault_log_hint:"The operating unit of the system manager selects the entry shown; selecting another one is a write, which the panel does not do.",faults_unread:"{n} of these values are not read yet.",faults_read_once:"Read once: not kept up to date.",read_nothing:"Nothing to read: these values are already followed or on their way.",card_name:"Weishaupt weekly program",card_description:"The week grid of one weekly program of a Weishaupt controller.",card_no_entity:"Choose a program sensor of the Weishaupt integration in the card's settings.",card_missing:"{entity} does not exist, or is disabled: enable it in Settings \u2192 Entities (program sensors are created disabled).",card_unavailable:"{entity} is unavailable: ebusd or the controller does not answer.",card_unread:"not read yet",card_editor_entity:"Program sensor",card_editor_title:"Title (optional)",card_editor_today:"Mark today",card_editor_hint:"Program sensors are created disabled: a program not listed here is enabled in Settings \u2192 Entities.",card_edit:"Edit",card_edited_on:"Read from the store of {device}: change this program there.",edited_on_program:"Read from the store of {device}: change {program} of {device}; a change sent here would be acknowledged and lost.",edited_on_setting:"kept by {device}: changed there",stored_only_badge:"stored only",stored_only_note:"Stored in this device only: not followed by the installation (hot water follows the system manager).",card_type_hint:"Type up to three ranges a day, HH:MM-HH:MM, or - for none; only changed days are written.",card_edit_admin:"Days are changed by administrators, here or in the Weishaupt panel.",card_not_writable:"This program is not proven writable on its device: read only.",card_writing_day:"{day}: writing\u2026",card_written_day:"{day}: written and read back",card_failed_day:"{day}: not written: {message}",card_no_switch:"Writes are not enabled in the options of the integration.",read_queued_one:"1 reading requested (about {s} s).",read_queued_n:"{n} readings requested (about {s} s).",read_after_first_pass:"They come after the first pass that follows a start: {n} reads still due, {wait}.",read_after_queue:"They come after {n} reads already due, {wait}.",about_s:"about {n} s",about_min:"about {n} min",read_scope_menu:"Read this menu once",read_scope_device:"Read this device once",read_scope_all:"Read everything once",read_scope_hint:"Reads the values that are not followed once, after those read regularly.",read_price_one:"1 reading, {time}.",read_price_n:"{n} readings, {time}.",read_start:"Start",read_stop:"Stop",dismiss:"Close",job_running:"Reading: {done} of {total} asked, {read} with a value.",job_done:"Read once: {read} of {total} with a value. Not kept up to date: follow a row to keep it.",job_stopped:"Stopped: {done} of {total} asked, {stopped} withdrawn.",job_reload:"The integration reloaded: the reads not yet asked were dropped.",bridge_scope_hint:"Reads all these values now, followed or not, one after another.",bridge_job_done:"Read now by the bridge: {read} of {total} with a value.",bridge_no_answer:"The bridge did not answer in time for {n} of them.",bridge_not_read:"Not read by the bridge:",bridge_unexplained:"{n} not read: this bridge does not say why (weishaupt2mqtt before 0.2.0).",bridge_reason_read_failed:"no valid value from the device",bridge_reason_unknown_message:"not a message of the bridge's definitions",bridge_reason_invalid_payload:"not a message name the bridge takes",read_once:"read once",follow:"Follow",follow_all:"Follow all",follow_none:"Follow none",follow_blocked:"disabled by its device",follow_pending:"{n} changes to apply: {enable} to follow, {disable} to stop following.",follow_reload:"Home Assistant reloads the integration about {s} s later: the panel reloads too, and reads under way stop.",follow_defaults_off:"{n} of them are followed by default (live values, states, counters): disabled, they are no longer read, their history stops, and dashboards or automations that use them no longer find them.",follow_apply:"Apply",follow_discard:"Discard",follow_done:"{enabled} enabled, {disabled} disabled.",follow_reload_soon:"Home Assistant reloads the integration in about {s} s.",follow_refused:"{n} not changed: disabled by their device or config entry, or not this integration's.",writes_pill_on:"Writes: on ({n}/{max})",writes_pill_off:"Writes: locked",open_switch:"Open writes switch",items_count:"{n} items",items_count_one:"1 item",fault_hide_zero:"Hide zero counters ({n})",fault_all_zero:"All read counters are at 0.",copy_all:"every day",copy_weekdays:"Monday \u2013 Friday",copy_weekend:"Saturday, Sunday",search_placeholder:"Search settings, sensors, codes, keys\u2026",search:"Search",search_clear:"Clear",filter_all:"All",filter_writable:"Writable",filter_followed:"Followed",filter_unread:"Unread",search_results:"{n} matching rows",search_results_one:"1 matching row",search_empty:"No row matches this search.",bar_remove_hint:"{range} \u2014 click to remove",clear_day:"Clear",follow_details:"Show details ({n})",overview:"Overview",ov_title:"Installation overview",ov_boiler:"Boiler {n}",ov_oil_boiler:"Oil boiler",ov_system:"System",ov_running:"running",ov_stopped:"off",ov_running_of:"{n} of {total} running",ov_silent:"({n} not read)",ov_outside:"Outside",ov_flow:"Flow",ov_set:"setpoint {value}",ov_state:"State",ov_output:"Output",ov_room_temp:"Room",ov_flow_set:"Flow setpoint",ov_pump:"Pump",ov_hot_water:"Hot water",ov_circuit:"Heating circuit",ov_room:"Room unit",ov_empty:"Nothing to show yet: open a device and tick Follow on the values to see here.",ov_faults:"Faults pending",ov_fault_unknown:"Not known: no value that tells a fault is read at the moment.",ov_fault_bit:"fault reported",ov_fault_code:"fault {code}",ov_faults_last:"(last known: {n})",ov_last_faults:"Last known faults",ov_last_faults_note:"They may be over: received before the connection was lost.",fault_banner:"Fault on {device}: {fault}",fault_banner_more:"and {n} more",fault_banner_open:"Fault tables",fault_banner_value:"Show the value",inst_card_name:"Weishaupt installation",inst_card_description:"The boilers, the system, hot water, circuits and faults pending at a glance, read only.",inst_card_empty:"No value of the Weishaupt integration is shown: its entities are disabled or not loaded.",inst_card_gone:"The installation chosen for this card no longer exists: choose another one in the card's editor.",inst_card_unavailable:"The installation does not answer at the moment: its values come back by themselves.",inst_card_sections:"Boxes shown",inst_card_every:"All installations",inst_card_faults:"Faults pending",flow_card_name:"Weishaupt flow chart",flow_card_description:"The installation as a hydraulic diagram with its live values on it: boilers, separation, circuits, hot water. Read only.",flow_card_editor_note:"The drawing is worked out from the devices and sensors the installation has. What the bus cannot tell is said below; it changes the drawing only, nothing is sent to the installation.",flow_boilers:"Boilers:",flow_supply:"flow",flow_return:"return",flow_primary:"primary",flow_secondary:"secondary",flow_plate_exchanger:"Plate heat exchanger",flow_low_loss_header:"Low-loss header",flow_circuit:"Circuit {n}",flow_direct:"direct",flow_mixed:"mixing valve",flow_valve_opening:"valve opening",flow_valve_closing:"valve closing",flow_valve_idle:"valve idle",flow_legend_idle:"not running: faded",flow_circulation:"Circulation",flow_none:"None",flow_ed_corrected:"set by hand",flow_ed_separation:"Hydraulic separation",flow_ed_detected:"Detected: {value}",flow_ed_circuits:"Circuits and hot water",flow_ed_name:"Name",flow_ed_emitter:"Heats",flow_emitter_unknown:"Not said",flow_emitter_radiator:"Radiators",flow_emitter_floor:"Underfloor heating",flow_ed_hidden:"Do not draw (not connected)",flow_ed_outputs:"Other outputs of the system manager",flow_ed_outputs_note:"The bus tells what an output is set to, not what is wired to it: an output is drawn once its place is given.",flow_ed_set_to:"Set to: {value}",flow_ed_place:"Place",flow_place_none:"Not drawn",flow_place_boilers_flow:"Boilers' side, flow",flow_place_boilers_return:"Boilers' side, return",flow_place_circuits_flow:"Circuits' side, flow",flow_place_circuits_return:"Circuits' side, return",flow_place_hot_water:"Hot-water circulation",journal:"Write journal",journal_hint:"Each change asked from Home Assistant, kept across restarts (the newest {n}).",journal_empty:"No change written yet.",journal_time:"Time",journal_user:"User",journal_what:"Setting",journal_change:"Before \u2192 after",journal_read_back:"Read back",journal_result:"Result",journal_frames:"Frames",journal_refresh:"Refresh",copy_program:"Copy to another program",copy_program_to:"Copy this week to",copy_before:"Now",copy_after:"After the copy",copy_same:"unchanged",copy_nothing:"The two programs are already the same: nothing to write.",copy_over_limit:"This copy may need {writes} writes and {left} of {max} are left this hour: nothing is written. Try again later, or copy fewer days by editing the program.",copy_write:"Write {n} days",copy_write_one:"Write 1 day",snapshots:"Settings snapshots",logger:"Data logger",logger_intro:"The values of a device over time, from Home Assistant's history. They are read every 5 minutes by default: this shows trends, not an ignition sequence.",logger_device:"Device",logger_presets:"Presets",preset_gas_boiler:"Gas boiler",preset_oil_boiler:"Oil boiler WTC-OB",preset_heating_circuit:"Heating circuit",logger_series:"Values",logger_onoff:"On / off",logger_clear:"None",logger_period:"Period",logger_1h:"1 h",logger_6h:"6 h",logger_24h:"24 h",logger_7d:"7 days",logger_custom:"Custom",logger_from:"From",logger_to:"To",logger_custom_invalid:"Choose a start and an end after it.",logger_refresh:"Refresh",logger_csv:"Export CSV",logger_choose:"Choose a preset or some values to plot.",logger_no_channels:"No device has a followed sensor with a history yet: follow some in the device tables.",logger_no_recorder:"Home Assistant's history does not answer (no recorder?): there is nothing to plot.",logger_no_data:"No history in this period for: {names}.",logger_gap:"no data",logger_hourly:"Over more than two days, numbers are the hourly means of Home Assistant's long-term statistics where it keeps them; on/off states and sensors without statistics come from the history.",logger_hide_hint:"Click a value in the legend to hide or show it.",logger_time:"Time",logger_onoff_unit:"on = 1",logger_hourly_mean:"hourly mean",logger_on:"on",logger_off:"off",snapshots_hint:"A snapshot keeps the settings as read now ({read} of {total} read), to compare them later with the installation or another snapshot. A setting not read is not in it: read the devices once first for a complete snapshot.",snapshot_name:"Name",snapshot_take:"Take a snapshot of {n} settings",snapshots_empty:"No snapshot yet.",snapshot_count:"Settings",snapshot_actions:"Actions",snapshot_compare:"Compare",snapshot_delete:"Delete",snapshot_delete_confirm:"Delete for good",snapshot_comparing:"{name} compared with",snapshot_with:"Compared with",snapshot_now:"now",snapshot_now_column:"Now",snapshot_now_hint:"Now: the values the panel has read, as shown in its tables.",snapshot_differences:"{n} settings differ.",snapshot_differences_one:"1 setting differs.",snapshot_same:"No setting differs among those read in both.",snapshot_absent:"not in it",snapshot_too_many:"{max} snapshots are kept: delete one before taking another.",snapshot_not_found:"This snapshot no longer exists: it was deleted meanwhile.",spark_title:"Last 24 hours: {min} to {max}. Open the history.",curve_status_proposed:"proposed",curve_status_accepted:"accepted",curve_slope_chart:"Slope {slope} is outside the slopes the bus established ({low} to {high}): this curve rests on the vendor's chart.",curve_slope_beyond_chart:"Slope {slope} is outside the slopes the bus established ({low} to {high}) and outside those the vendor's chart draws ({chartLow} to {chartHigh}): only the range of outside temperatures the bus read is drawn, with the formula carried over (dotted).",curve_preview_of:"Preview: {name}",curve_title:"Heating curve",curve_intro:"Flow setpoint against the mixed outside temperature, from the formula the definitions give ({status}). The formula is empirical: compare it with what the unit publishes.",curve_established:"established by readings of the bus",curve_chart_only:"from the vendor's chart only",curve_now:"Now",curve_point:"Now: {outside} outside, the unit publishes {published}.",curve_gap:"The formula gives {computed} at the room setpoint in force ({room}), {difference} K from what the unit publishes.",curve_agrees:"The formula gives {computed}: within 0.5 K of what the unit publishes.",curve_missing:"Not read yet: {inputs}.",curve_none:"No part of this curve is covered by the formula's ranges (slope {slope}): nothing is drawn.",curve_preview_line:"Preview, nothing written: at {outside} outside the formula gives {before} now and {after} with this value.",curve_preview_drawn:"The preview is drawn in the heating curve above.",curve_step:"Across slope 10 the vendor's chart shows a step of about 7 K; whether the unit makes it is not established.",curve_not_clamped:"Not limited to the flow minimum (dotted line): the unit publishes setpoints under it.",curve_assumed:"assumed: the formula carried over, neither read on the bus nor in the vendor's chart",curve_unestablished_area:"hatched: not established (see below)",curve_ne_title:"What the formula does not establish ({n})",curve_ne_x_beyond_established:"Outside temperatures beyond those read on the bus: the dashed parts follow the vendor's chart, read at about \xB11 K.",curve_ne_slope_scaling:"Gradients other than {low} to {high}: how the curve changes with the gradient rests on the vendor's chart, so such a curve is never drawn solid.",curve_ne_jump_slope_9_5_to_10:"The step of about 7 K between gradients 9.5 and 10 is in the vendor's chart, but no circuit was read under 10: for a gradient up to 10 the curve may lie anywhere in the hatched band.",curve_ne_circuit_type:"Circuit types other than radiator 60 and radiator 70 (underfloor, convector, universal) were not seen.",curve_ne_changeover:"The summer/winter changeover was never reached: whether and how the unit stops heating above it (hatched, warmer side) is not known.",curve_ne_flow_max:"Whether the published setpoint is limited to the flow maximum (hatched above it): the setpoints seen stayed under it.",curve_ne_room_influence:"The effect of room influence: it was off on every unit read.",curve_ne_module_and_manager_curves:"The own curves of the heating modules and the system manager: with a room unit fitted, they follow its setpoint.",curve_ne_mixing_ratio:"How the current and the averaged outside temperatures are mixed into the mixed outside temperature, for each building type."},fr:{checks:"V\xE9rifications",checks_hint:"Comparez une valeur avec l'\xE9cran de votre chauffage. Tapez d'abord ce que l'\xE9cran affiche : la valeur lue appara\xEEt ensuite. Rien n'est modifi\xE9 sur le chauffage.",check_device:"Appareil",check_value:"Valeur",check_choose:"Choisir\u2026",check_open:"\xC0 confirmer",check_known:"D\xE9j\xE0 \xE9tablies",check_installer:"Aussi les valeurs des menus du chauffagiste",check_display:"Que montre l'\xE9cran ?",check_read:"Lire et comparer",check_reading:"Lecture, jusqu'\xE0 une minute\u2026",check_not_shown_button:"Je ne la trouve pas",check_results:"R\xE9sultats",check_pair:"\xC9cran : {typed}. Lu : {read}.",check_is_same:"M\xEAme valeur",check_is_different:"Diff\xE9rent",check_is_moved:"La valeur a boug\xE9 pendant la lecture : recommencez",check_is_not_comparable:"\xC0 comparer \xE0 la main",check_by_hand:"L'\xE9cran et la valeur lue n'emploient pas les m\xEAmes mots ou nombres : la page ne peut pas trancher. Le texte contient les deux.",check_is_no_answer:"L'appareil n'a pas r\xE9pondu",check_is_not_shown:"Pas trouv\xE9e \xE0 l'\xE9cran",check_weak_zero:"Un z\xE9ro prouve peu : rev\xE9rifiez quand la valeur ne sera plus \xE0 z\xE9ro.",check_weak_no_value:"L'appareil n'a pas de valeur ici : cela prouve peu.",check_weak_one_state:"Un seul \xE9tat vu : rev\xE9rifiez quand il aura chang\xE9.",check_remove:"Retirer",check_send_hint:"Rien n'a \xE9t\xE9 envoy\xE9. Pour aider le projet, ouvrez le ticket sur GitHub, relisez-le et publiez-le vous-m\xEAme, ou copiez le texte dans une discussion d\xE9j\xE0 ouverte.",check_issue:"Ouvrir le ticket sur GitHub",check_copy:"Copier le texte",check_copied:"Copi\xE9",check_copy_failed:"Copie impossible ici : copiez le texte s\xE9lectionn\xE9 ci-dessous.",check_text:"Le texte",check_no_experimental:"Les valeurs encore \xE0 confirmer demandent les lectures exp\xE9rimentales du module Weishaupt2MQTT (option experimental_reads). Sans elles, les valeurs d\xE9j\xE0 \xE9tablies peuvent \xEAtre compar\xE9es.",check_bridge_too_old:"Mettez \xE0 jour le module Weishaupt2MQTT : cette version ne sait pas lire pour les v\xE9rifications.",check_busy:"Une autre lecture ou une \xE9criture est en cours : r\xE9essayez dans quelques minutes.",check_not_readable:"Cette valeur ne peut pas \xEAtre lue \xE0 la demande ici.",check_no_answer:"Pas de r\xE9ponse : rien n'a \xE9t\xE9 compar\xE9. R\xE9essayez.",check_questions:"Questions pour vos appareils",check_question_of:"Question {n} sur {m}",check_several:"Laissez vide ce que vous ne trouvez pas.",check_later:"Plus tard",check_again:"Vous avez d\xE9j\xE0 r\xE9pondu \xE0 celle-ci, avec une valeur qui prouve peu ou que la page n'a pas pu comparer. A-t-elle chang\xE9 ?",check_pause:"Merci, c'est assez pour une visite. Questions restantes si vous voulez continuer : {n}.",check_more:"Continuer",check_none_now:"Pas d'autre question pour l'instant. Celles remises \xE0 plus tard, ou dont la r\xE9ponse prouve peu, reviendront \xE0 votre prochaine visite.",check_none_left:"Plus aucune question pour vos appareils. Merci !",check_other:"Choisir vous-m\xEAme une autre valeur",check_earlier:"R\xE9ponses des visites pr\xE9c\xE9dentes ({n})",check_ask_again:"Reposer la question",check_not_kept:"La r\xE9ponse n'a pas pu \xEAtre gard\xE9e : la question reviendra. Votre r\xE9sultat est ci-dessous.",check_divided:"L'\xE9cran montre cette valeur divis\xE9e par {n}, sans d\xE9cimales.",check_stepped:"Cette valeur est lue par pas de {n} : l'\xE9cran peut \xEAtre un peu au-dessus.",title:"Weishaupt",menu:"Menu",installation:"Installation",devices:"Appareils",more_actions:"Plus d'actions",nav_boilers:"Chaudi\xE8res",nav_circuits:"Circuits de chauffage",nav_installation:"Installation",nav_fault_one:"1 d\xE9faut",nav_faults:"{n} d\xE9fauts",definitions:"D\xE9finitions",programs:"Programmes hebdomadaires",loading:"Chargement\u2026",no_installation:"Aucune installation Weishaupt n'est charg\xE9e.",unavailable:"ebusd ne r\xE9pond pas : les valeurs affich\xE9es sont les derni\xE8res lues.",bridge_offline:"Le pont Weishaupt2MQTT est hors ligne : les valeurs affich\xE9es sont les derni\xE8res re\xE7ues.",broker_unavailable:"Home Assistant n'est pas connect\xE9 au broker MQTT : les valeurs affich\xE9es sont les derni\xE8res re\xE7ues.",value:"Valeur",name:"Nom",age:"Lu",range:"Plage",write:"\xC9criture",entity:"Entit\xE9",open:"Ouvrir",comfort:"confort",regulation:"r\xE9gulation",read_only:"lecture seule",not_loaded:"non disponible : voir D\xE9finitions",not_listened:"non lu",rows_unread:"{n} valeurs non lues",waiting:"en attente de la premi\xE8re lecture",not_available:"non disponible",seconds_ago:"il y a {n} s",minutes_ago:"il y a {n} min",hours_ago:"il y a {n} h",days_ago:"il y a {n} j",passive:"envoy\xE9 par l'appareil",experimental:"exp\xE9rimental : sens \xE0 v\xE9rifier",clock_offset:"Horloge ma\xEEtresse",clock_line:"{label} : {text}",clock_ahead:"{n} s d'avance",clock_behind:"{n} s de retard",clock_on_time:"\xE0 l'heure",software:"Logiciel",hardware:"Mat\xE9riel",address:"Adresse de bus",in_use:"Utilis\xE9es",source_bundled:"livr\xE9es avec l'int\xE9gration",source_file:"fichier \xE0 c\xF4t\xE9 de la configuration : {file}",refused:"Fichiers non utilis\xE9s",mismatches:"\xC9carts avec ebusd",named_from_metadata:"Entit\xE9s nomm\xE9es par les d\xE9finitions",not_named:"Entit\xE9s en attente d'un nom",messages:"Messages",usable:"{usable} sur {messages} charg\xE9s par ebusd comme d\xE9crits",writes:"\xC9critures",writes_off:"d\xE9sactiv\xE9es dans les options",switch_on:"interrupteur allum\xE9",switch_off:"interrupteur \xE9teint",capability:"checksum \xE0 l'ex\xE9cution : {value}",cap_present:"pr\xE9sent",cap_absent:"absent",cap_unknown:"inconnu",cap_not_checked:"non v\xE9rifi\xE9",mode_follow:"suit l'ebusd en marche ({n} connus)",mode_pinned:"fix\xE9 ({n} connus)",per_hour:"{n} sur {max} cette heure",ebusd:"ebusd",unknown_addresses:"Adresses qui r\xE9pondent sans d\xE9finition",none:"aucun",day_unread:"pas encore lu",day_none:"aucune plage",editable:"modifiable",not_editable:"lecture seule : \xE9criture non prouv\xE9e sur cet appareil",module_here:"Un module d'extension r\xE9pond \xE0 cette adresse, pas une commande \xE0 distance : rien n'est \xE9crit ici. Faites la modification sur le circuit de chauffage du module.",module_not_editable:"lecture seule : un module d'extension r\xE9pond ici",boiler_never_written:"non \xE9crit : r\xE9glage d'une chaudi\xE8re",boiler:"R\xE9glage de chaudi\xE8re",boiler_writes_disabled:"les \xE9critures vers les chaudi\xE8res sont d\xE9sactiv\xE9es dans le pont",boiler_writes_blocked:"le pont n'\xE9crit plus vers aucune chaudi\xE8re : voir Param\xE8tres \u2192 R\xE9parations",boiler_note:"R\xE9glage de la chaudi\xE8re, \xE9criture non essay\xE9e par ce projet sur une vraie chaudi\xE8re : le pont ne l'\xE9crit que si le br\xFBleur est \xE9teint (sinon refus), puis le contr\xF4le, environ trois minutes. Vous confirmez d'abord le changement.",writing_boiler:"\xC9criture vers la chaudi\xE8re : environ trois minutes. Vous pouvez quitter cette page ; le journal donne le r\xE9sultat.",confirm_boiler:"\xC9crire dans la chaudi\xE8re",module_reason:"un module d'extension r\xE9pond \xE0 cette adresse, pas une commande \xE0 distance",not_read_program:"non disponible : voir D\xE9finitions",program_not_listened:"lu une seule fois : suivez-le pour le tenir \xE0 jour",write_hint:"Modifier \xE9crit une nouvelle valeur, si l'interrupteur d'\xE9criture est allum\xE9. Confort : \xE9crit aussit\xF4t ; r\xE9gulation : apr\xE8s une confirmation.",description:"Description",no_sensor:"pas de sonde",setting_off:"arr\xEAt",kept:"conserv\xE9e d'avant le rechargement, relue bient\xF4t",through:"par {circuit}",read_now:"Lire maintenant",read_program:"Lire ({s} s)",read_cost:"environ {s} s, lu une seule fois",read_queued:"{n} requ\xEAtes en file ; la grille se remplit au fil des r\xE9ponses",readable:"{usable} sur {readable} messages lisibles charg\xE9s par ebusd comme d\xE9crits",not_usable:"Messages non lus",reason_write_only:"\xE9criture seule",reason_device_absent:"appareil absent du bus",absent_circuit:"{circuit} : {n} messages, appareil absent du bus",reason_mismatch:"non charg\xE9 comme d\xE9crit",reason_superseded:"d\xE9cod\xE9 par le message propre \xE0 l'appareil",reason_not_established:"manager et chaudi\xE8re sur un bus : non \xE9tabli",reason_experimental:"lecture exp\xE9rimentale : seulement avec les lectures exp\xE9rimentales du pont",reason_other:"non lu",disabled:"d\xE9sactiv\xE9e",reloading:"L'int\xE9gration a \xE9t\xE9 recharg\xE9e : nouveau chargement\u2026",read_only_settings:"R\xE9glages laiss\xE9s en lecture seule",edit:"Modifier",write_now:"\xC9crire",cancel:"Annuler",confirm:"\xC9crire dans le r\xE9gulateur",confirm_clock:"Envoyer l'heure",confirm_title:"Confirmer : {setting} \u2014 {device}",current:"Valeur actuelle",new_value:"Nouvelle valeur",allowed:"Valeurs autoris\xE9es",path:"\xC9crit \xE0 l'adresse de bus {address}, registre {register}, depuis l'adresse source {source} ({source_text}). Relu juste apr\xE8s.",path_short:"adresse de bus {address}, registre {register}, depuis {source}",technical:"D\xE9tails techniques",regulation_note:"Ce r\xE9glage modifie la r\xE9gulation du chauffage : il est \xE9crit apr\xE8s votre confirmation.",comfort_note:"R\xE9glage de confort : \xE9crit aussit\xF4t et relu.",writing:"\xC9criture\u2026",written_line:"{before} \u2192 {after}{frame} : {result}",not_written:"Non \xE9crit : {message}",not_offered_writes_disabled:"l'\xE9criture n'est pas activ\xE9e dans les options",not_offered:"non propos\xE9 sur cette installation : {reason}",not_offered_here:"non propos\xE9 sur cette installation",switch_off_hint:"L'interrupteur d'\xE9criture est \xE9teint : allumez-le pour \xE9crire.",edit_days:"Modifier",write_days:"\xC9crire les jours modifi\xE9s",discard:"Abandonner les modifications",leave_unwritten:"Des modifications non \xE9crites seront perdues : {programs}. Quitter quand m\xEAme ?",copy_to:"Copier vers",copy:"Copier",cost:"{days} jours modifi\xE9s : jusqu'\xE0 {writes} \xE9critures (seuls les cr\xE9neaux chang\xE9s sont \xE9crits) ; {used} sur {max} cette heure",cost_one:"1 jour modifi\xE9 : jusqu'\xE0 {writes} \xE9critures (seuls les cr\xE9neaux chang\xE9s sont \xE9crits) ; {used} sur {max} cette heure",interrupted:"pas de r\xE9ponse de Home Assistant (connexion interrompue) : l'\xE9criture a pu partir ou non ; v\xE9rifiez la valeur relue",drag_hint:"Saisissez les plages, ou glissez sur la barre pour en ajouter une au quart d'heure ; un clic sur une plage la retire.",day_format:"\xE9crivez HH:MM-HH:MM, trois plages au plus, ou -",day_quarter:"les heures doivent \xEAtre des quarts d'heure, de 00:00 \xE0 24:00",day_order:"une plage doit finir apr\xE8s son d\xE9but",day_too_many:"trois plages au plus",day_overlap:"les plages ne doivent pas se chevaucher",set_clock:"Mettre \xE0 l'heure",options:"Options",clock_confirm:"Enverra l'heure de Home Assistant \xE0 la seconde 00 de la minute ({send_at}), \xE0 l'adresse de bus fe depuis l'adresse source 31. S'il reste moins de {lead} s environ quand vous confirmez, c'est la minute suivante qui est utilis\xE9e. Si le bus n'est pas libre dans les {late} s apr\xE8s la seconde 00, rien n'est envoy\xE9.",clock_sent:"Envoy\xE9 {requested} ({frame}) : {result}",clock_current:"Horloge ma\xEEtresse maintenant : {current}",col_device:"Appareil",col_menu:"Menu",col_label:"R\xE9glage",col_value:"Valeur",col_unit:"Unit\xE9",col_range:"Plage (pas) ou choix",col_writable:"Inscriptible",col_code:"Code constructeur",col_scheme:"Num\xE9rotation du code",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Trier par code constructeur",report_codes:"Codes constructeur : {schemes}.",report:"Rapport imprimable",export_csv:"Exporter en CSV",report_title:"R\xE9glages de l'installation",report_subtitle:"{date} \xB7 d\xE9finitions {version} \xB7 lus par l'int\xE9gration Weishaupt de Home Assistant",report_no_factory:"Valeurs d'usine : les d\xE9finitions ne les donnent pas encore. Une valeur vide n'\xE9tait pas lue au moment du rapport.",report_blocked:"Le navigateur a bloqu\xE9 la fen\xEAtre du rapport : autorisez les fen\xEAtres pour Home Assistant et r\xE9essayez.",faults:"D\xE9fauts",fault_history:"M\xE9moire de d\xE9fauts",fault_counters:"Compteurs de d\xE9fauts",fault_log:"Journal de d\xE9fauts du manager de cascade (entr\xE9e s\xE9lectionn\xE9e)",fault_code:"Code",fault_text:"Texte",fault_slot:"Emplacement",fault_values:"Valeurs enregistr\xE9es avec lui",fault_number:"D\xE9faut",fault_count:"Nombre",fault_none:"aucun d\xE9faut enregistr\xE9",fault_unordered:"Ordre inconnu : le pointeur de la derni\xE8re entr\xE9e n'est pas lu.",fault_no_time:"La chaudi\xE8re n'enregistre pas d'heure avec une entr\xE9e.",fault_log_fields:"Entr\xE9e {id} : code {code}, type {type}, origine {device}, {time}",fault_log_hint:"Le tableau de commande du manager de cascade choisit l'entr\xE9e affich\xE9e ; en choisir une autre est une \xE9criture, que le panneau ne fait pas.",faults_unread:"{n} de ces valeurs ne sont pas encore lues.",faults_read_once:"Lues une seule fois : pas tenues \xE0 jour.",read_nothing:"Rien \xE0 lire : ces valeurs sont d\xE9j\xE0 suivies ou en attente.",card_name:"Programme hebdomadaire Weishaupt",card_description:"La grille de la semaine d'un programme hebdomadaire d'un r\xE9gulateur Weishaupt.",card_no_entity:"Choisissez un capteur de programme de l'int\xE9gration Weishaupt dans les r\xE9glages de la carte.",card_missing:"{entity} n'existe pas ou est d\xE9sactiv\xE9 : activez-le dans Param\xE8tres \u2192 Entit\xE9s (les capteurs de programme sont cr\xE9\xE9s d\xE9sactiv\xE9s).",card_unavailable:"{entity} est indisponible : ebusd ou le r\xE9gulateur ne r\xE9pond pas.",card_unread:"pas encore lu",card_editor_entity:"Capteur de programme",card_editor_title:"Titre (facultatif)",card_editor_today:"Marquer aujourd'hui",card_editor_hint:"Les capteurs de programme sont cr\xE9\xE9s d\xE9sactiv\xE9s : un programme absent de la liste s'active dans Param\xE8tres \u2192 Entit\xE9s.",card_edit:"Modifier",card_edited_on:"Lu dans la m\xE9moire de {device} : modifiez ce programme l\xE0-bas.",edited_on_program:"Lu dans la m\xE9moire de {device} : modifiez {program} de {device} ; une modification envoy\xE9e ici serait acquitt\xE9e puis perdue.",edited_on_setting:"tenu par {device} : \xE0 modifier l\xE0-bas",stored_only_badge:"m\xE9moris\xE9 uniquement",stored_only_note:"M\xE9moris\xE9 dans cet appareil uniquement : non suivi par l'installation (l'ECS suit le manager de cascade).",card_type_hint:"Saisissez jusqu'\xE0 trois plages par jour, HH:MM-HH:MM, ou - pour aucune ; seuls les jours modifi\xE9s sont \xE9crits.",card_edit_admin:"Les jours sont modifi\xE9s par les administrateurs, ici ou dans le panneau Weishaupt.",card_not_writable:"Ce programme n'est pas prouv\xE9 inscriptible sur son appareil : lecture seule.",card_writing_day:"{day} : \xE9criture\u2026",card_written_day:"{day} : \xE9crit et relu",card_failed_day:"{day} : non \xE9crit : {message}",card_no_switch:"L'\xE9criture n'est pas activ\xE9e dans les options de l'int\xE9gration.",read_queued_one:"1 lecture demand\xE9e (environ {s} s).",read_queued_n:"{n} lectures demand\xE9es (environ {s} s).",read_after_first_pass:"Elles passent apr\xE8s la premi\xE8re lecture qui suit un d\xE9marrage : {n} lectures encore dues, {wait}.",read_after_queue:"Elles passent apr\xE8s {n} lectures d\xE9j\xE0 dues, {wait}.",about_s:"environ {n} s",about_min:"environ {n} min",read_scope_menu:"Lire ce menu une fois",read_scope_device:"Lire cet appareil une fois",read_scope_all:"Tout lire une fois",read_scope_hint:"Lit une seule fois les valeurs qui ne sont pas suivies, apr\xE8s celles lues r\xE9guli\xE8rement.",read_price_one:"1 lecture, {time}.",read_price_n:"{n} lectures, {time}.",read_start:"D\xE9marrer",read_stop:"Arr\xEAter",dismiss:"Fermer",job_running:"Lecture : {done} sur {total} demand\xE9es, {read} avec une valeur.",job_done:"Lu une fois : {read} sur {total} avec une valeur. Pas tenu \xE0 jour : suivez une ligne pour la garder \xE0 jour.",job_stopped:"Arr\xEAt\xE9 : {done} sur {total} demand\xE9es, {stopped} retir\xE9es.",job_reload:"L'int\xE9gration a \xE9t\xE9 recharg\xE9e : les lectures pas encore demand\xE9es ont \xE9t\xE9 abandonn\xE9es.",bridge_scope_hint:"Lit maintenant toutes ces valeurs, suivies ou non, l'une apr\xE8s l'autre.",bridge_job_done:"Lu maintenant par le pont : {read} sur {total} avec une valeur.",bridge_no_answer:"Le pont n'a pas r\xE9pondu \xE0 temps pour {n} d'entre eux.",bridge_not_read:"Non lus par le pont :",bridge_unexplained:"{n} non lus : ce pont ne dit pas pourquoi (weishaupt2mqtt avant 0.2.0).",bridge_reason_read_failed:"aucune valeur valide de l'appareil",bridge_reason_unknown_message:"pas un message des d\xE9finitions du pont",bridge_reason_invalid_payload:"pas un nom de message que le pont accepte",read_once:"lu une fois",follow:"Suivre",follow_all:"Tout suivre",follow_none:"Ne rien suivre",follow_blocked:"d\xE9sactiv\xE9e par son appareil",follow_pending:"{n} changements \xE0 appliquer : {enable} \xE0 suivre, {disable} \xE0 ne plus suivre.",follow_reload:"Home Assistant recharge l'int\xE9gration environ {s} s apr\xE8s : le panneau se recharge aussi, et les lectures en cours s'arr\xEAtent.",follow_defaults_off:"{n} d'entre elles sont suivies par d\xE9faut (valeurs instantan\xE9es, \xE9tats, compteurs) : d\xE9sactiv\xE9es, elles ne sont plus lues, leur historique s'arr\xEAte, et les tableaux de bord ou automatisations qui les utilisent ne les trouvent plus.",follow_apply:"Appliquer",follow_discard:"Annuler",follow_done:"{enabled} activ\xE9es, {disabled} d\xE9sactiv\xE9es.",follow_reload_soon:"Home Assistant recharge l'int\xE9gration dans environ {s} s.",follow_refused:"{n} non modifi\xE9es : d\xE9sactiv\xE9es par leur appareil ou leur entr\xE9e, ou pas de cette int\xE9gration.",writes_pill_on:"\xC9critures : actives ({n}/{max})",writes_pill_off:"\xC9critures : verrouill\xE9es",open_switch:"Ouvrir l'interrupteur",items_count:"{n} \xE9l\xE9ments",items_count_one:"1 \xE9l\xE9ment",fault_hide_zero:"Masquer les compteurs \xE0 0 ({n})",fault_all_zero:"Tous les compteurs lus sont \xE0 0.",copy_all:"tous les jours",copy_weekdays:"lundi \u2013 vendredi",copy_weekend:"samedi, dimanche",search_placeholder:"Rechercher r\xE9glage, sonde, code, cl\xE9\u2026",search:"Rechercher",search_clear:"Effacer",filter_all:"Tout",filter_writable:"Modifiables",filter_followed:"Suivis",filter_unread:"Non lus",search_results:"{n} lignes correspondantes",search_results_one:"1 ligne correspondante",search_empty:"Aucune ligne ne correspond \xE0 cette recherche.",bar_remove_hint:"{range} \u2014 cliquer pour retirer",clear_day:"Vider",follow_details:"Voir le d\xE9tail ({n})",overview:"Vue d'ensemble",ov_title:"Vue d'ensemble de l'installation",ov_boiler:"Chaudi\xE8re {n}",ov_oil_boiler:"Chaudi\xE8re fioul",ov_system:"Syst\xE8me",ov_running:"en marche",ov_stopped:"\xE0 l'arr\xEAt",ov_running_of:"{n} sur {total} en marche",ov_silent:"({n} sans valeur)",ov_outside:"Ext\xE9rieur",ov_flow:"D\xE9part",ov_set:"consigne {value}",ov_state:"\xC9tat",ov_output:"Puissance",ov_room_temp:"Ambiance",ov_flow_set:"Consigne de d\xE9part",ov_pump:"Pompe",ov_hot_water:"Eau chaude sanitaire",ov_circuit:"Circuit de chauffage",ov_room:"Commande \xE0 distance",ov_empty:"Rien \xE0 afficher pour l'instant : ouvrez un appareil et cochez Suivre sur les valeurs \xE0 voir ici.",ov_faults:"D\xE9fauts en cours",ov_fault_unknown:"Inconnu : aucune valeur signalant un d\xE9faut n'est lue en ce moment.",ov_fault_bit:"d\xE9faut signal\xE9",ov_fault_code:"d\xE9faut {code}",ov_faults_last:"(derniers connus : {n})",ov_last_faults:"Derniers d\xE9fauts connus",ov_last_faults_note:"Pas forc\xE9ment actuels : re\xE7us avant la perte de la liaison.",fault_banner:"D\xE9faut sur {device} : {fault}",fault_banner_more:"et {n} de plus",fault_banner_open:"Tables de d\xE9fauts",fault_banner_value:"Voir la valeur",inst_card_name:"Installation Weishaupt",inst_card_description:"Les chaudi\xE8res, le syst\xE8me, l'eau chaude, les circuits et les d\xE9fauts en cours d'un coup d'\u0153il, en lecture seule.",inst_card_empty:"Aucune valeur de l'int\xE9gration Weishaupt n'est affich\xE9e : ses entit\xE9s sont d\xE9sactiv\xE9es ou pas charg\xE9es.",inst_card_gone:"L'installation choisie pour cette carte n'existe plus : choisissez-en une autre dans l'\xE9diteur de la carte.",inst_card_unavailable:"L'installation ne r\xE9pond pas pour le moment : ses valeurs reviendront d'elles-m\xEAmes.",inst_card_sections:"Cadres affich\xE9s",inst_card_every:"Toutes les installations",inst_card_faults:"D\xE9fauts en cours",flow_card_name:"Synoptique Weishaupt",flow_card_description:"L'installation en sch\xE9ma hydraulique avec ses valeurs en direct : chaudi\xE8res, s\xE9paration, circuits, eau chaude. Lecture seule.",flow_card_editor_note:"Le dessin est d\xE9duit des appareils et des sondes de l'installation. Ce que le bus ne dit pas se pr\xE9cise ci-dessous ; seul le dessin change, rien n'est envoy\xE9 \xE0 l'installation.",flow_boilers:"Chaudi\xE8res :",flow_supply:"d\xE9part",flow_return:"retour",flow_primary:"primaire",flow_secondary:"secondaire",flow_plate_exchanger:"\xC9changeur \xE0 plaques",flow_low_loss_header:"Bouteille de d\xE9couplage",flow_circuit:"Circuit {n}",flow_direct:"direct",flow_mixed:"vanne m\xE9langeuse",flow_valve_opening:"vanne : ouvre",flow_valve_closing:"vanne : ferme",flow_valve_idle:"vanne : repos",flow_legend_idle:"\xE0 l'arr\xEAt : estomp\xE9",flow_circulation:"Bouclage",flow_none:"Aucune",flow_ed_corrected:"r\xE9gl\xE9 \xE0 la main",flow_ed_separation:"S\xE9paration hydraulique",flow_ed_detected:"D\xE9tect\xE9 : {value}",flow_ed_circuits:"Circuits et eau chaude",flow_ed_name:"Nom",flow_ed_emitter:"Chauffe",flow_emitter_unknown:"Non pr\xE9cis\xE9",flow_emitter_radiator:"Radiateurs",flow_emitter_floor:"Plancher chauffant",flow_ed_hidden:"Ne pas dessiner (non raccord\xE9)",flow_ed_outputs:"Autres sorties du gestionnaire",flow_ed_outputs_note:"Le bus dit \xE0 quoi une sortie est r\xE9gl\xE9e, pas ce qui y est raccord\xE9 : une sortie est dessin\xE9e une fois sa place indiqu\xE9e.",flow_ed_set_to:"R\xE9gl\xE9e sur : {value}",flow_ed_place:"Place",flow_place_none:"Non dessin\xE9e",flow_place_boilers_flow:"C\xF4t\xE9 chaudi\xE8res, d\xE9part",flow_place_boilers_return:"C\xF4t\xE9 chaudi\xE8res, retour",flow_place_circuits_flow:"C\xF4t\xE9 circuits, d\xE9part",flow_place_circuits_return:"C\xF4t\xE9 circuits, retour",flow_place_hot_water:"Bouclage d'eau chaude",journal:"Journal des \xE9critures",journal_hint:"Chaque changement demand\xE9 depuis Home Assistant, conserv\xE9 apr\xE8s un red\xE9marrage (les {n} plus r\xE9cents).",journal_empty:"Aucun changement \xE9crit pour l'instant.",journal_time:"Heure",journal_user:"Utilisateur",journal_what:"R\xE9glage",journal_change:"Avant \u2192 apr\xE8s",journal_read_back:"Relu",journal_result:"R\xE9sultat",journal_frames:"Trames",journal_refresh:"Actualiser",copy_program:"Copier vers un autre programme",copy_program_to:"Copier cette semaine vers",copy_before:"Actuellement",copy_after:"Apr\xE8s la copie",copy_same:"inchang\xE9",copy_nothing:"Les deux programmes sont d\xE9j\xE0 identiques : rien \xE0 \xE9crire.",copy_over_limit:"Cette copie peut demander {writes} \xE9critures et il en reste {left} sur {max} cette heure : rien n'est \xE9crit. R\xE9essayez plus tard, ou copiez moins de jours en modifiant le programme.",copy_write:"\xC9crire {n} jours",copy_write_one:"\xC9crire 1 jour",snapshots:"Instantan\xE9s des r\xE9glages",logger:"Enregistreur",logger_intro:"Les valeurs d'un appareil dans le temps, tir\xE9es de l'historique de Home Assistant. Elles sont lues toutes les 5 minutes par d\xE9faut : on y voit des tendances, pas une s\xE9quence d'allumage.",logger_device:"Appareil",logger_presets:"Pr\xE9r\xE9glages",preset_gas_boiler:"Chaudi\xE8re gaz",preset_oil_boiler:"Chaudi\xE8re fioul WTC-OB",preset_heating_circuit:"Circuit de chauffage",logger_series:"Valeurs",logger_onoff:"Marche / arr\xEAt",logger_clear:"Aucune",logger_period:"P\xE9riode",logger_1h:"1 h",logger_6h:"6 h",logger_24h:"24 h",logger_7d:"7 jours",logger_custom:"Personnalis\xE9e",logger_from:"Du",logger_to:"Au",logger_custom_invalid:"Choisissez un d\xE9but et une fin post\xE9rieure.",logger_refresh:"Actualiser",logger_csv:"Exporter en CSV",logger_choose:"Choisissez un pr\xE9r\xE9glage ou des valeurs \xE0 tracer.",logger_no_channels:"Aucun appareil n'a encore de capteur suivi avec un historique : suivez-en dans les tableaux des appareils.",logger_no_recorder:"L'historique de Home Assistant ne r\xE9pond pas (pas d'enregistreur ?) : rien \xE0 tracer.",logger_no_data:"Pas d'historique sur cette p\xE9riode pour : {names}.",logger_gap:"pas de donn\xE9es",logger_hourly:"Au-del\xE0 de deux jours, les nombres sont les moyennes horaires des statistiques long terme de Home Assistant, quand il en garde ; les \xE9tats marche / arr\xEAt et les capteurs sans statistiques viennent de l'historique.",logger_hide_hint:"Cliquez une valeur de la l\xE9gende pour la masquer ou l'afficher.",logger_time:"Heure",logger_onoff_unit:"marche = 1",logger_hourly_mean:"moyenne horaire",logger_on:"marche",logger_off:"arr\xEAt",snapshots_hint:"Un instantan\xE9 garde les r\xE9glages tels qu'ils sont lus maintenant ({read} sur {total} lus), pour les comparer plus tard avec l'installation ou un autre instantan\xE9. Un r\xE9glage non lu n'y figure pas : lisez d'abord les appareils une fois pour un instantan\xE9 complet.",snapshot_name:"Nom",snapshot_take:"Prendre un instantan\xE9 de {n} r\xE9glages",snapshots_empty:"Aucun instantan\xE9 pour l'instant.",snapshot_count:"R\xE9glages",snapshot_actions:"Actions",snapshot_compare:"Comparer",snapshot_delete:"Supprimer",snapshot_delete_confirm:"Supprimer d\xE9finitivement",snapshot_comparing:"{name} compar\xE9 \xE0",snapshot_with:"Compar\xE9 \xE0",snapshot_now:"maintenant",snapshot_now_column:"Maintenant",snapshot_now_hint:"Maintenant : les valeurs lues par le panneau, telles que ses tableaux les montrent.",snapshot_differences:"{n} r\xE9glages diff\xE8rent.",snapshot_differences_one:"1 r\xE9glage diff\xE8re.",snapshot_same:"Aucun r\xE9glage ne diff\xE8re parmi ceux lus des deux c\xF4t\xE9s.",snapshot_absent:"absent",snapshot_too_many:"{max} instantan\xE9s sont gard\xE9s : supprimez-en un avant d'en prendre un autre.",snapshot_not_found:"Cet instantan\xE9 n'existe plus : il a \xE9t\xE9 supprim\xE9 entre-temps.",spark_title:"Derni\xE8res 24 heures : de {min} \xE0 {max}. Ouvrir l'historique.",curve_status_proposed:"propos\xE9e",curve_status_accepted:"accept\xE9e",curve_slope_chart:"La pente {slope} est hors des pentes \xE9tablies sur le bus (de {low} \xE0 {high}) : cette courbe repose sur le diagramme du fabricant.",curve_slope_beyond_chart:"La pente {slope} est hors des pentes \xE9tablies sur le bus (de {low} \xE0 {high}) et hors de celles que trace le diagramme du fabricant (de {chartLow} \xE0 {chartHigh}) : seule la plage de temp\xE9ratures ext\xE9rieures lue sur le bus est trac\xE9e, avec la formule prolong\xE9e (pointill\xE9s).",curve_preview_of:"Aper\xE7u : {name}",curve_title:"Courbe de chauffe",curve_intro:"Consigne de temp\xE9rature d\xE9part selon la temp\xE9rature ext\xE9rieure m\xE9lang\xE9e, d'apr\xE8s la formule que donnent les d\xE9finitions ({status}). La formule est empirique : comparez-la avec ce que publie la commande \xE0 distance.",curve_established:"\xE9tablie par des lectures du bus",curve_chart_only:"d'apr\xE8s le seul diagramme du fabricant",curve_now:"Maintenant",curve_point:"Maintenant : {outside} \xE0 l'ext\xE9rieur, la commande \xE0 distance publie {published}.",curve_gap:"La formule donne {computed} \xE0 la consigne d'ambiance en vigueur ({room}), soit {difference} K d'\xE9cart avec ce que publie la commande \xE0 distance.",curve_agrees:"La formule donne {computed} : \xE0 0,5 K pr\xE8s de ce que publie la commande \xE0 distance.",curve_missing:"Pas encore lu : {inputs}.",curve_none:"Aucune partie de cette courbe n'est couverte par les plages de la formule (pente {slope}) : rien n'est trac\xE9.",curve_preview_line:"Aper\xE7u, rien n'est \xE9crit : \xE0 {outside} \xE0 l'ext\xE9rieur la formule donne {before} maintenant et {after} avec cette valeur.",curve_preview_drawn:"L'aper\xE7u est trac\xE9 dans la courbe de chauffe ci-dessus.",curve_step:"Au passage de la pente 10, le diagramme du fabricant montre un saut d'environ 7 K ; que la commande \xE0 distance le fasse n'est pas \xE9tabli.",curve_not_clamped:"Non limit\xE9e \xE0 la temp\xE9rature d\xE9part minimale (pointill\xE9s) : la commande \xE0 distance publie des consignes en dessous.",curve_assumed:"suppos\xE9e : la formule prolong\xE9e, ni lue sur le bus ni dans le diagramme du fabricant",curve_unestablished_area:"hachur\xE9 : non \xE9tabli (voir plus bas)",curve_ne_title:"Ce que la formule n'\xE9tablit pas ({n})",curve_ne_x_beyond_established:"Les temp\xE9ratures ext\xE9rieures au-del\xE0 de celles lues sur le bus : les parties en tirets suivent le diagramme du fabricant, lu \xE0 environ \xB11 K.",curve_ne_slope_scaling:"Les pentes autres que {low} \xE0 {high} : la fa\xE7on dont la courbe varie avec la pente repose sur le diagramme du fabricant ; une telle courbe n'est donc jamais trac\xE9e en trait plein.",curve_ne_jump_slope_9_5_to_10:"Le saut d'environ 7 K entre les pentes 9,5 et 10 figure dans le diagramme du fabricant, mais aucun circuit n'a \xE9t\xE9 lu sous 10 : pour une pente jusqu'\xE0 10, la courbe peut se trouver n'importe o\xF9 dans la bande hachur\xE9e.",curve_ne_circuit_type:"Les types de circuit autres que radiateur 60 et radiateur 70 (plancher, convecteur, universel) n'ont pas \xE9t\xE9 vus.",curve_ne_changeover:"La commutation \xE9t\xE9/hiver n'a jamais \xE9t\xE9 atteinte : si et comment la commande \xE0 distance cesse de chauffer au-dessus (hachur\xE9, c\xF4t\xE9 chaud) n'est pas connu.",curve_ne_flow_max:"Si la consigne publi\xE9e est limit\xE9e \xE0 la temp\xE9rature d\xE9part maximale (hachur\xE9 au-dessus) : les consignes vues sont rest\xE9es en dessous.",curve_ne_room_influence:"L'effet de l'influence d'ambiance : elle \xE9tait d\xE9sactiv\xE9e sur toutes les commandes \xE0 distance lues.",curve_ne_module_and_manager_curves:"Les courbes propres des modules d'extension et du manager de cascade : avec une commande \xE0 distance, ils suivent sa consigne.",curve_ne_mixing_ratio:"Comment les temp\xE9ratures ext\xE9rieures actuelle et moyenn\xE9e sont combin\xE9es en temp\xE9rature ext\xE9rieure m\xE9lang\xE9e, selon le type de b\xE2timent."},de:{checks:"Pr\xFCfungen",checks_hint:"Vergleichen Sie einen Wert mit der Anzeige Ihrer Heizung. Geben Sie zuerst ein, was die Anzeige zeigt: der gelesene Wert erscheint danach. An der Heizung wird nichts ge\xE4ndert.",check_device:"Ger\xE4t",check_value:"Wert",check_choose:"Ausw\xE4hlen\u2026",check_open:"Zu best\xE4tigen",check_known:"Bereits belegt",check_installer:"Auch Werte der Fachmann-Men\xFCs",check_display:"Was zeigt die Anzeige?",check_read:"Lesen und vergleichen",check_reading:"Wird gelesen, bis zu einer Minute\u2026",check_not_shown_button:"Ich finde ihn nicht",check_results:"Ergebnisse",check_pair:"Anzeige: {typed}. Gelesen: {read}.",check_is_same:"Gleicher Wert",check_is_different:"Unterschiedlich",check_is_moved:"Der Wert hat sich beim Lesen ge\xE4ndert: bitte wiederholen",check_is_not_comparable:"Von Hand zu vergleichen",check_by_hand:"Die Anzeige und der gelesene Wert verwenden nicht dieselben W\xF6rter oder Zahlen: die Seite kann nicht entscheiden. Der Text enth\xE4lt beides.",check_is_no_answer:"Das Ger\xE4t hat nicht geantwortet",check_is_not_shown:"Nicht auf der Anzeige gefunden",check_weak_zero:"Eine Null beweist wenig: pr\xFCfen Sie erneut, wenn der Wert nicht mehr null ist.",check_weak_no_value:"Das Ger\xE4t hat hier keinen Wert: das beweist wenig.",check_weak_one_state:"Nur ein Zustand gesehen: pr\xFCfen Sie erneut, wenn er sich ge\xE4ndert hat.",check_remove:"Entfernen",check_send_hint:"Es wurde nichts gesendet. Um dem Projekt zu helfen, \xF6ffnen Sie das Issue auf GitHub, lesen Sie es durch und senden Sie es selbst ab, oder kopieren Sie den Text in eine bereits offene Diskussion.",check_issue:"Issue auf GitHub \xF6ffnen",check_copy:"Text kopieren",check_copied:"Kopiert",check_copy_failed:"Kopieren ist hier nicht m\xF6glich: kopieren Sie den unten markierten Text.",check_text:"Der Text",check_no_experimental:"Die noch zu best\xE4tigenden Werte ben\xF6tigen die experimentellen Lesungen des Add-ons Weishaupt2MQTT (Option experimental_reads). Ohne sie k\xF6nnen die belegten Werte verglichen werden.",check_bridge_too_old:"Aktualisieren Sie das Add-on Weishaupt2MQTT: diese Version kann f\xFCr die Pr\xFCfungen nicht lesen.",check_busy:"Ein anderer Lese- oder Schreibvorgang l\xE4uft: versuchen Sie es in einigen Minuten erneut.",check_not_readable:"Dieser Wert kann hier nicht auf Anfrage gelesen werden.",check_no_answer:"Keine Antwort: es wurde nichts verglichen. Versuchen Sie es erneut.",check_questions:"Fragen zu Ihren Ger\xE4ten",check_question_of:"Frage {n} von {m}",check_several:"Lassen Sie leer, was Sie nicht finden.",check_later:"Sp\xE4ter",check_again:"Sie haben diese Frage schon beantwortet, mit einem Wert, der wenig beweist oder nicht verglichen werden konnte. Hat er sich ge\xE4ndert?",check_pause:"Danke, das gen\xFCgt f\xFCr einen Besuch. Verbleibende Fragen, wenn Sie weitermachen m\xF6chten: {n}.",check_more:"Weiter",check_none_now:"Im Moment keine weitere Frage. Verschobene Fragen und solche, deren Antwort wenig beweist, kommen beim n\xE4chsten Besuch wieder.",check_none_left:"Keine Frage mehr zu Ihren Ger\xE4ten. Danke!",check_other:"Selbst einen anderen Wert w\xE4hlen",check_earlier:"Antworten fr\xFCherer Besuche ({n})",check_ask_again:"Erneut fragen",check_not_kept:"Die Antwort konnte nicht gespeichert werden: die Frage kommt wieder. Ihr Ergebnis steht unten.",check_divided:"Die Anzeige zeigt diesen Wert geteilt durch {n}, ohne Nachkommastellen.",check_stepped:"Dieser Wert wird in Schritten von {n} gelesen: die Anzeige kann etwas h\xF6her sein.",title:"Weishaupt",menu:"Men\xFC",installation:"Anlage",devices:"Ger\xE4te",more_actions:"Weitere Aktionen",nav_boilers:"Kessel",nav_circuits:"Heizkreise",nav_installation:"Anlage",nav_fault_one:"1 Fehler",nav_faults:"{n} Fehler",definitions:"Definitionen",programs:"Zeitprogramme",loading:"Wird geladen\u2026",no_installation:"Es ist keine Weishaupt-Anlage geladen.",unavailable:"ebusd antwortet nicht: Die angezeigten Werte sind die zuletzt gelesenen.",bridge_offline:"Die Weishaupt2MQTT-Bridge ist offline: Die angezeigten Werte sind die zuletzt empfangenen.",broker_unavailable:"Home Assistant ist nicht mit dem MQTT-Broker verbunden: Die angezeigten Werte sind die zuletzt empfangenen.",value:"Wert",name:"Name",age:"Gelesen",range:"Bereich",write:"Schreiben",entity:"Entit\xE4t",open:"\xD6ffnen",comfort:"Komfort",regulation:"Regelung",read_only:"nur lesbar",not_loaded:"nicht verf\xFCgbar: siehe Definitionen",not_listened:"nicht gelesen",rows_unread:"{n} nicht gelesene Werte",waiting:"wartet auf den ersten Lesevorgang",not_available:"nicht verf\xFCgbar",seconds_ago:"vor {n} s",minutes_ago:"vor {n} min",hours_ago:"vor {n} h",days_ago:"vor {n} Tg.",passive:"vom Ger\xE4t gesendet",experimental:"experimentell: Bedeutung ungepr\xFCft",clock_offset:"Uhrzeit-Master",clock_line:"{label}: {text}",clock_ahead:"{n} s vor",clock_behind:"{n} s nach",clock_on_time:"geht richtig",software:"Software",hardware:"Hardware",address:"Busadresse",in_use:"Genutzt",source_bundled:"mit der Integration geliefert",source_file:"Datei neben der Konfiguration: {file}",refused:"Nicht genutzte Dateien",mismatches:"Abweichungen gegen\xFCber ebusd",named_from_metadata:"Nach den Definitionen benannte Entit\xE4ten",not_named:"Entit\xE4ten, die auf einen Namen warten",messages:"Nachrichten",usable:"{usable} von {messages} von ebusd wie beschrieben geladen",writes:"Schreiben",writes_off:"in den Optionen deaktiviert",switch_on:"Schalter ein",switch_off:"Schalter aus",capability:"Laufzeit-Pr\xFCfsumme: {value}",cap_present:"vorhanden",cap_absent:"nicht vorhanden",cap_unknown:"unbekannt",cap_not_checked:"nicht gepr\xFCft",mode_follow:"folgt dem laufenden ebusd ({n} bekannt)",mode_pinned:"fest gew\xE4hlt ({n} bekannt)",per_hour:"{n} von {max} in dieser Stunde",ebusd:"ebusd",unknown_addresses:"Antwortende Adressen, die keine Definition kennt",none:"keine",day_unread:"noch nicht gelesen",day_none:"kein Zeitbereich",editable:"\xE4nderbar",not_editable:"nur lesbar: auf diesem Ger\xE4t nicht als beschreibbar nachgewiesen",module_here:"An dieser Adresse antwortet ein Erweiterungsmodul, keine Fernbedienstation: Hier wird nichts geschrieben. Nehmen Sie die \xC4nderung am Heizkreis des Moduls vor.",module_not_editable:"nur lesbar: hier antwortet ein Erweiterungsmodul",boiler_never_written:"nicht geschrieben: Einstellung eines Kessels",boiler:"Kesseleinstellung",boiler_writes_disabled:"das Schreiben an Kessel ist in der Bridge aus",boiler_writes_blocked:"die Bridge schreibt an keinen Kessel: siehe Einstellungen \u2192 Reparaturen",boiler_note:"Einstellung des Kessels, von diesem Projekt an keinem echten Kessel erprobt: Die Bridge schreibt sie nur bei ausgeschaltetem Brenner (sonst Ablehnung) und pr\xFCft sie, etwa drei Minuten. Sie best\xE4tigen die \xC4nderung zuerst.",writing_boiler:"Der Kessel wird beschrieben: etwa drei Minuten. Sie k\xF6nnen diese Seite verlassen; das Protokoll zeigt das Ergebnis.",confirm_boiler:"An den Kessel schreiben",module_reason:"an dieser Adresse antwortet ein Erweiterungsmodul, keine Fernbedienstation",not_read_program:"nicht verf\xFCgbar: siehe Definitionen",program_not_listened:"einmal gelesen: Mitlesen h\xE4lt es aktuell",write_hint:"\xC4ndern schreibt einen neuen Wert, wenn der Schreibschalter eingeschaltet ist. Komfort: sofort geschrieben; Regelung: nach einer Best\xE4tigung.",description:"Beschreibung",no_sensor:"kein F\xFChler",setting_off:"aus",kept:"von vor dem Neuladen \xFCbernommen, wird bald neu gelesen",through:"\xFCber {circuit}",read_now:"Jetzt lesen",read_program:"Lesen ({s} s)",read_cost:"etwa {s} s, einmal gelesen",read_queued:"{n} Anfragen in der Warteschlange; das Raster f\xFCllt sich, sobald sie beantwortet werden",readable:"{usable} von {readable} lesbaren Nachrichten von ebusd wie beschrieben geladen",not_usable:"Nicht gelesene Nachrichten",reason_write_only:"nur schreibbar",reason_device_absent:"Ger\xE4t nicht auf dem Bus",absent_circuit:"{circuit}: {n} Nachrichten, Ger\xE4t nicht auf dem Bus",reason_mismatch:"nicht wie beschrieben geladen",reason_superseded:"durch die ger\xE4teeigene Nachricht dekodiert",reason_not_established:"Manager und Kessel an einem Bus: nicht gesichert",reason_experimental:"experimentelle Lesung: nur mit den experimentellen Lesungen der Bridge",reason_other:"nicht gelesen",disabled:"deaktiviert",reloading:"Die Integration wurde neu geladen: wird erneut geladen\u2026",read_only_settings:"Nur lesbar belassene Einstellungen",edit:"\xC4ndern",write_now:"Schreiben",cancel:"Abbrechen",confirm:"In den Regler schreiben",confirm_clock:"Uhrzeit senden",confirm_title:"Best\xE4tigen: {setting} \u2014 {device}",current:"Aktueller Wert",new_value:"Neuer Wert",allowed:"Zul\xE4ssig",path:"Geschrieben an Busadresse {address}, Register {register}, von Quelladresse {source} ({source_text}). Direkt danach zur\xFCckgelesen.",path_short:"Busadresse {address}, Register {register}, von {source}",technical:"Technische Details",regulation_note:"Diese Einstellung \xE4ndert, wie die Heizung geregelt wird: Sie wird nach Ihrer Best\xE4tigung geschrieben.",comfort_note:"Komforteinstellung: sofort geschrieben und zur\xFCckgelesen.",writing:"Wird geschrieben\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Nicht geschrieben: {message}",not_offered_writes_disabled:"das Schreiben ist in den Optionen nicht aktiviert",not_offered:"auf dieser Anlage nicht angeboten: {reason}",not_offered_here:"auf dieser Anlage nicht angeboten",switch_off_hint:"Der Schreibschalter ist aus: Schalten Sie ihn ein, um zu schreiben.",edit_days:"Bearbeiten",write_days:"Ge\xE4nderte Tage schreiben",discard:"\xC4nderungen verwerfen",leave_unwritten:"Nicht geschriebene \xC4nderungen gehen verloren: {programs}. Trotzdem verlassen?",copy_to:"Kopieren nach",copy:"Kopieren",cost:"{days} Tage ge\xE4ndert: bis zu {writes} Schreibvorg\xE4nge (nur ge\xE4nderte Heizphasen bzw. Zeitfenster werden geschrieben); {used} von {max} in dieser Stunde",cost_one:"1 Tag ge\xE4ndert: bis zu {writes} Schreibvorg\xE4nge (nur ge\xE4nderte Heizphasen bzw. Zeitfenster werden geschrieben); {used} von {max} in dieser Stunde",interrupted:"keine Antwort von Home Assistant (Verbindung unterbrochen): Der Schreibvorgang wurde m\xF6glicherweise gesendet oder nicht; pr\xFCfen Sie den zur\xFCckgelesenen Wert",drag_hint:"Geben Sie die Zeitbereiche ein, oder ziehen Sie auf dem Balken, um einen in Viertelstunden hinzuzuf\xFCgen; ein Klick auf einen Zeitbereich entfernt ihn.",day_format:"HH:MM-HH:MM verwenden, bis zu drei Zeitbereiche, oder -",day_quarter:"Zeiten m\xFCssen Viertelstunden sein, von 00:00 bis 24:00",day_order:"ein Zeitbereich muss nach seinem Beginn enden",day_too_many:"h\xF6chstens drei Zeitbereiche",day_overlap:"Zeitbereiche d\xFCrfen sich nicht \xFCberschneiden",set_clock:"Uhr stellen",options:"Optionen",clock_confirm:"Sendet die Uhrzeit von Home Assistant bei Sekunde 00 der Minute ({send_at}) an Busadresse fe von Quelladresse 31. Bleiben bei der Best\xE4tigung weniger als etwa {lead} s, wird die folgende Minute verwendet. Ist der Bus nicht innerhalb von {late} s nach Sekunde 00 frei, wird nichts gesendet.",clock_sent:"{requested} gesendet ({frame}): {result}",clock_current:"Uhrzeit-Master jetzt: {current}",col_device:"Ger\xE4t",col_menu:"Men\xFC",col_label:"Einstellung",col_value:"Wert",col_unit:"Einheit",col_range:"Bereich (Schrittweite) oder Auswahl",col_writable:"Beschreibbar",col_code:"Herstellercode",col_scheme:"Code-Schema",code:"Code",code_title:"{scheme}, Dokument {document}",sort_by_code:"Nach Herstellercode sortieren",report_codes:"Herstellercodes: {schemes}.",report:"Druckbarer Bericht",export_csv:"CSV exportieren",report_title:"Einstellungen der Anlage",report_subtitle:"{date} \xB7 Definitionen {version} \xB7 gelesen von der Weishaupt-Integration von Home Assistant",report_no_factory:"Werkseinstellungen: Die Definitionen enthalten sie noch nicht. Ein leerer Wert wurde beim Erstellen des Berichts nicht gelesen.",report_blocked:"Der Browser hat das Berichtsfenster blockiert: Erlauben Sie Pop-ups f\xFCr Home Assistant und versuchen Sie es erneut.",faults:"Fehler",fault_history:"Fehlerspeicher",fault_counters:"Fehlerz\xE4hler",fault_log:"Fehlerhistorie des Kaskadenmanagers (ausgew\xE4hlter Eintrag)",fault_code:"Code",fault_text:"Text",fault_slot:"Speicherplatz",fault_values:"Mit ihm gespeicherte Werte",fault_number:"Fehlernummer",fault_count:"Anzahl",fault_none:"kein Fehler gespeichert",fault_unordered:"Reihenfolge unbekannt: Der Zeiger auf den letzten Eintrag wird nicht gelesen.",fault_no_time:"Der Kessel speichert zu einem Eintrag keine Uhrzeit.",fault_log_fields:"Eintrag {id}: Code {code}, Fehlerart {type}, Fehlerquelle {device}, {time}",fault_log_hint:"Die Bedieneinheit des Kaskadenmanagers w\xE4hlt den angezeigten Eintrag aus; einen anderen auszuw\xE4hlen ist ein Schreibvorgang, den das Panel nicht ausf\xFChrt.",faults_unread:"{n} dieser Werte sind noch nicht gelesen.",faults_read_once:"Einmal gelesen: nicht aktuell gehalten.",read_nothing:"Nichts zu lesen: Diese Werte werden bereits mitgelesen oder sind angefordert.",card_name:"Weishaupt-Zeitprogramm",card_description:"Das Wochenraster eines Zeitprogramms eines Weishaupt-Reglers.",card_no_entity:"W\xE4hlen Sie in den Einstellungen der Karte einen Programmsensor der Weishaupt-Integration.",card_missing:"{entity} existiert nicht oder ist deaktiviert: Aktivieren Sie sie unter Einstellungen \u2192 Entit\xE4ten (Programmsensoren werden deaktiviert angelegt).",card_unavailable:"{entity} ist nicht verf\xFCgbar: ebusd oder der Regler antwortet nicht.",card_unread:"noch nicht gelesen",card_editor_entity:"Programmsensor",card_editor_title:"Titel (optional)",card_editor_today:"Heute markieren",card_editor_hint:"Programmsensoren werden deaktiviert angelegt: Ein hier nicht aufgef\xFChrtes Programm wird unter Einstellungen \u2192 Entit\xE4ten aktiviert.",card_edit:"Bearbeiten",card_edited_on:"Aus dem Speicher von {device} gelesen: \xC4ndern Sie dieses Programm dort.",edited_on_program:"Aus dem Speicher von {device} gelesen: \xC4ndern Sie {program} von {device}; eine hier gesendete \xC4nderung w\xFCrde quittiert und ginge verloren.",edited_on_setting:"von {device} gef\xFChrt: dort zu \xE4ndern",stored_only_badge:"nur gespeichert",stored_only_note:"Nur in diesem Ger\xE4t gespeichert: von der Anlage nicht befolgt (Warmwasser folgt dem Kaskadenmanager).",card_type_hint:"Geben Sie bis zu drei Zeitbereiche pro Tag ein, HH:MM-HH:MM, oder - f\xFCr keinen; nur ge\xE4nderte Tage werden geschrieben.",card_edit_admin:"Tage werden von Administratoren ge\xE4ndert, hier oder im Weishaupt-Panel.",card_not_writable:"Dieses Programm ist auf seinem Ger\xE4t nicht als beschreibbar nachgewiesen: nur lesbar.",card_writing_day:"{day}: wird geschrieben\u2026",card_written_day:"{day}: geschrieben und zur\xFCckgelesen",card_failed_day:"{day}: nicht geschrieben: {message}",card_no_switch:"Das Schreiben ist in den Optionen der Integration nicht aktiviert.",read_queued_one:"1 Lesevorgang angefordert (etwa {s} s).",read_queued_n:"{n} Lesevorg\xE4nge angefordert (etwa {s} s).",read_after_first_pass:"Sie kommen nach dem ersten Durchlauf, der auf einen Start folgt: {n} Lesevorg\xE4nge noch ausstehend, {wait}.",read_after_queue:"Sie kommen nach {n} bereits ausstehenden Lesevorg\xE4ngen, {wait}.",about_s:"etwa {n} s",about_min:"etwa {n} min",read_scope_menu:"Dieses Men\xFC einmal lesen",read_scope_device:"Dieses Ger\xE4t einmal lesen",read_scope_all:"Alles einmal lesen",read_scope_hint:"Liest die nicht mitgelesenen Werte einmal, nach den regelm\xE4\xDFig gelesenen.",read_price_one:"1 Lesevorgang, {time}.",read_price_n:"{n} Lesevorg\xE4nge, {time}.",read_start:"Starten",read_stop:"Stoppen",dismiss:"Schlie\xDFen",job_running:"Lesen: {done} von {total} angefragt, {read} mit Wert.",job_done:"Einmal gelesen: {read} von {total} mit Wert. Nicht aktuell gehalten: Lesen Sie eine Zeile mit, um sie aktuell zu halten.",job_stopped:"Gestoppt: {done} von {total} angefragt, {stopped} zur\xFCckgezogen.",job_reload:"Die Integration wurde neu geladen: Die noch nicht angefragten Lesevorg\xE4nge wurden verworfen.",bridge_scope_hint:"Liest jetzt alle diese Werte, mitgelesen oder nicht, nacheinander.",bridge_job_done:"Jetzt von der Bridge gelesen: {read} von {total} mit einem Wert.",bridge_no_answer:"Die Bridge hat f\xFCr {n} davon nicht rechtzeitig geantwortet.",bridge_not_read:"Von der Bridge nicht gelesen:",bridge_unexplained:"{n} nicht gelesen: Diese Bridge sagt nicht, warum (weishaupt2mqtt vor 0.2.0).",bridge_reason_read_failed:"kein g\xFCltiger Wert vom Ger\xE4t",bridge_reason_unknown_message:"keine Nachricht der Definitionen der Bridge",bridge_reason_invalid_payload:"kein Nachrichtenname, den die Bridge annimmt",read_once:"einmal gelesen",follow:"Mitlesen",follow_all:"Alle mitlesen",follow_none:"Keine mitlesen",follow_blocked:"von ihrem Ger\xE4t deaktiviert",follow_pending:"{n} \xC4nderungen anzuwenden: {enable} mitlesen, {disable} nicht mehr mitlesen.",follow_reload:"Home Assistant l\xE4dt die Integration etwa {s} s sp\xE4ter neu: Das Panel l\xE4dt ebenfalls neu, und laufende Lesevorg\xE4nge werden gestoppt.",follow_defaults_off:"{n} davon werden standardm\xE4\xDFig mitgelesen (Live-Werte, Zust\xE4nde, Z\xE4hler): Deaktiviert werden sie nicht mehr gelesen, ihr Verlauf endet, und Dashboards oder Automationen, die sie verwenden, finden sie nicht mehr.",follow_apply:"Anwenden",follow_discard:"Verwerfen",follow_done:"{enabled} aktiviert, {disabled} deaktiviert.",follow_reload_soon:"Home Assistant l\xE4dt die Integration in etwa {s} s neu.",follow_refused:"{n} nicht ge\xE4ndert: von ihrem Ger\xE4t oder Konfigurationseintrag deaktiviert oder nicht von dieser Integration.",writes_pill_on:"Schreiben: ein ({n}/{max})",writes_pill_off:"Schreiben: gesperrt",open_switch:"Schreibschalter \xF6ffnen",items_count:"{n} Elemente",items_count_one:"1 Element",fault_hide_zero:"Nullz\xE4hler ausblenden ({n})",fault_all_zero:"Alle gelesenen Z\xE4hler stehen auf 0.",copy_all:"jeden Tag",copy_weekdays:"Montag \u2013 Freitag",copy_weekend:"Samstag, Sonntag",search_placeholder:"Einstellung, Sensor, Code, Schl\xFCssel\u2026",search:"Suchen",search_clear:"Leeren",filter_all:"Alle",filter_writable:"Beschreibbar",filter_followed:"Mitgelesen",filter_unread:"Ungelesen",search_results:"{n} passende Zeilen",search_results_one:"1 passende Zeile",search_empty:"Keine Zeile passt zu dieser Suche.",bar_remove_hint:"{range} \u2014 zum Entfernen klicken",clear_day:"Leeren",follow_details:"Details anzeigen ({n})",overview:"\xDCbersicht",ov_title:"Anlagen\xFCbersicht",ov_boiler:"Kessel {n}",ov_oil_boiler:"\xD6l-Brennwertkessel",ov_system:"System",ov_running:"in Betrieb",ov_stopped:"aus",ov_running_of:"{n} von {total} in Betrieb",ov_silent:"({n} nicht gelesen)",ov_outside:"Au\xDFen",ov_flow:"Vorlauf",ov_set:"Sollwert {value}",ov_state:"Zustand",ov_output:"Leistung",ov_room_temp:"Raum",ov_flow_set:"Vorlauf-Sollwert",ov_pump:"Pumpe",ov_hot_water:"Warmwasser",ov_circuit:"Heizkreis",ov_room:"Fernbedienstation",ov_empty:"Noch nichts anzuzeigen: \xD6ffnen Sie ein Ger\xE4t und w\xE4hlen Sie Mitlesen bei den Werten, die hier erscheinen sollen.",ov_faults:"Anstehende Fehler",ov_fault_unknown:"Nicht bekannt: Derzeit wird kein Wert gelesen, der einen Fehler meldet.",ov_fault_bit:"Fehler gemeldet",ov_fault_code:"Fehler {code}",ov_faults_last:"(zuletzt bekannt: {n})",ov_last_faults:"Zuletzt bekannte Fehler",ov_last_faults_note:"Nicht unbedingt aktuell: vor dem Verlust der Verbindung empfangen.",fault_banner:"Fehler an {device}: {fault}",fault_banner_more:"und {n} weitere",fault_banner_open:"Fehlertabellen",fault_banner_value:"Wert anzeigen",inst_card_name:"Weishaupt-Anlage",inst_card_description:"Die Kessel, das System, Warmwasser, Heizkreise und anstehende Fehler auf einen Blick, nur lesend.",inst_card_empty:"Es wird kein Wert der Weishaupt-Integration angezeigt: Ihre Entit\xE4ten sind deaktiviert oder nicht geladen.",inst_card_gone:"Die f\xFCr diese Karte gew\xE4hlte Anlage gibt es nicht mehr: Im Editor der Karte eine andere w\xE4hlen.",inst_card_unavailable:"Die Anlage antwortet im Moment nicht: Ihre Werte kommen von selbst zur\xFCck.",inst_card_sections:"Angezeigte Felder",inst_card_every:"Alle Anlagen",inst_card_faults:"Anstehende Fehler",flow_card_name:"Weishaupt-Anlagenschema",flow_card_description:"Die Anlage als Hydraulikschema mit ihren aktuellen Werten: Kessel, Trennung, Heizkreise, Warmwasser. Nur lesend.",flow_card_editor_note:"Die Zeichnung ergibt sich aus den Ger\xE4ten und F\xFChlern der Anlage. Was der Bus nicht verr\xE4t, wird unten angegeben; es \xE4ndert nur die Zeichnung, an die Anlage wird nichts gesendet.",flow_boilers:"Kessel:",flow_supply:"Vorlauf",flow_return:"R\xFCcklauf",flow_primary:"prim\xE4r",flow_secondary:"sekund\xE4r",flow_plate_exchanger:"Plattenw\xE4rmetauscher",flow_low_loss_header:"Hydraulische Weiche",flow_circuit:"Heizkreis {n}",flow_direct:"direkt",flow_mixed:"Mischer",flow_valve_opening:"Mischer \xF6ffnet",flow_valve_closing:"Mischer schlie\xDFt",flow_valve_idle:"Mischer steht",flow_legend_idle:"au\xDFer Betrieb: blass",flow_circulation:"Zirkulation",flow_none:"Keine",flow_ed_corrected:"von Hand eingestellt",flow_ed_separation:"Hydraulische Trennung",flow_ed_detected:"Erkannt: {value}",flow_ed_circuits:"Heizkreise und Warmwasser",flow_ed_name:"Name",flow_ed_emitter:"Beheizt",flow_emitter_unknown:"Nicht angegeben",flow_emitter_radiator:"Heizk\xF6rper",flow_emitter_floor:"Fu\xDFbodenheizung",flow_ed_hidden:"Nicht zeichnen (nicht angeschlossen)",flow_ed_outputs:"Weitere Ausg\xE4nge des Systemmanagers",flow_ed_outputs_note:"Der Bus verr\xE4t, worauf ein Ausgang eingestellt ist, nicht was daran angeschlossen ist: Ein Ausgang wird gezeichnet, sobald sein Platz angegeben ist.",flow_ed_set_to:"Eingestellt auf: {value}",flow_ed_place:"Platz",flow_place_none:"Nicht gezeichnet",flow_place_boilers_flow:"Kesselseite, Vorlauf",flow_place_boilers_return:"Kesselseite, R\xFCcklauf",flow_place_circuits_flow:"Heizkreisseite, Vorlauf",flow_place_circuits_return:"Heizkreisseite, R\xFCcklauf",flow_place_hot_water:"Warmwasser-Zirkulation",journal:"Schreibjournal",journal_hint:"Jede von Home Assistant angeforderte \xC4nderung, \xFCber Neustarts hinweg aufbewahrt (die neuesten {n}).",journal_empty:"Noch keine \xC4nderung geschrieben.",journal_time:"Zeit",journal_user:"Benutzer",journal_what:"Einstellung",journal_change:"Vorher \u2192 nachher",journal_read_back:"Zur\xFCckgelesen",journal_result:"Ergebnis",journal_frames:"Telegramme",journal_refresh:"Aktualisieren",copy_program:"In ein anderes Programm kopieren",copy_program_to:"Diese Woche kopieren nach",copy_before:"Jetzt",copy_after:"Nach dem Kopieren",copy_same:"unver\xE4ndert",copy_nothing:"Die beiden Programme sind bereits gleich: nichts zu schreiben.",copy_over_limit:"Dieses Kopieren kann {writes} Schreibvorg\xE4nge erfordern, und {left} von {max} sind in dieser Stunde \xFCbrig: Es wird nichts geschrieben. Versuchen Sie es sp\xE4ter erneut, oder kopieren Sie weniger Tage, indem Sie das Programm bearbeiten.",copy_write:"{n} Tage schreiben",copy_write_one:"1 Tag schreiben",snapshots:"Momentaufnahmen der Einstellungen",logger:"Datenlogger",logger_intro:"Die Werte eines Ger\xE4ts \xFCber die Zeit, aus dem Verlauf von Home Assistant. Sie werden standardm\xE4\xDFig alle 5 Minuten gelesen: Das zeigt Verl\xE4ufe, keine Z\xFCndsequenz.",logger_device:"Ger\xE4t",logger_presets:"Vorlagen",preset_gas_boiler:"Gaskessel",preset_oil_boiler:"\xD6l-Brennwertkessel WTC-OB",preset_heating_circuit:"Heizkreis",logger_series:"Werte",logger_onoff:"Ein / Aus",logger_clear:"Keine",logger_period:"Zeitraum",logger_1h:"1 h",logger_6h:"6 h",logger_24h:"24 h",logger_7d:"7 Tage",logger_custom:"Benutzerdefiniert",logger_from:"Von",logger_to:"Bis",logger_custom_invalid:"W\xE4hlen Sie einen Beginn und ein sp\xE4teres Ende.",logger_refresh:"Aktualisieren",logger_csv:"Als CSV exportieren",logger_choose:"W\xE4hlen Sie eine Vorlage oder Werte zum Darstellen.",logger_no_channels:"Noch kein Ger\xE4t hat einen mitgelesenen Sensor mit Verlauf: W\xE4hlen Sie in den Ger\xE4tetabellen bei einigen Werten Mitlesen.",logger_no_recorder:"Der Verlauf von Home Assistant antwortet nicht (kein Recorder?): nichts darzustellen.",logger_no_data:"Kein Verlauf in diesem Zeitraum f\xFCr: {names}.",logger_gap:"keine Daten",logger_hourly:"\xDCber mehr als zwei Tage sind Zahlen die Stundenmittel der Langzeitstatistik von Home Assistant, wo sie gef\xFChrt wird; Ein/Aus-Zust\xE4nde und Sensoren ohne Statistik kommen aus dem Verlauf.",logger_hide_hint:"Klicken Sie einen Wert in der Legende an, um ihn aus- oder einzublenden.",logger_time:"Zeit",logger_onoff_unit:"ein = 1",logger_hourly_mean:"Stundenmittel",logger_on:"ein",logger_off:"aus",snapshots_hint:"Eine Momentaufnahme bewahrt die Einstellungen wie jetzt gelesen ({read} von {total} gelesen), um sie sp\xE4ter mit der Anlage oder einer anderen Momentaufnahme zu vergleichen. Eine nicht gelesene Einstellung ist nicht darin enthalten: Lesen Sie die Ger\xE4te zuerst einmal f\xFCr eine vollst\xE4ndige Momentaufnahme.",snapshot_name:"Name",snapshot_take:"Momentaufnahme von {n} Einstellungen erstellen",snapshots_empty:"Noch keine Momentaufnahme.",snapshot_count:"Einstellungen",snapshot_actions:"Aktionen",snapshot_compare:"Vergleichen",snapshot_delete:"L\xF6schen",snapshot_delete_confirm:"Endg\xFCltig l\xF6schen",snapshot_comparing:"{name} verglichen mit",snapshot_with:"Verglichen mit",snapshot_now:"jetzt",snapshot_now_column:"Jetzt",snapshot_now_hint:"Jetzt: die Werte, die das Panel gelesen hat, wie in seinen Tabellen angezeigt.",snapshot_differences:"{n} Einstellungen weichen ab.",snapshot_differences_one:"1 Einstellung weicht ab.",snapshot_same:"Keine Einstellung weicht ab unter denen, die in beiden gelesen wurden.",snapshot_absent:"nicht enthalten",snapshot_too_many:"Es werden {max} Momentaufnahmen aufbewahrt: L\xF6schen Sie eine, bevor Sie eine weitere erstellen.",snapshot_not_found:"Diese Momentaufnahme existiert nicht mehr: Sie wurde inzwischen gel\xF6scht.",spark_title:"Letzte 24 Stunden: {min} bis {max}. Verlauf \xF6ffnen.",curve_status_proposed:"vorgeschlagen",curve_status_accepted:"angenommen",curve_slope_chart:"Die Steilheit {slope} liegt au\xDFerhalb der am Bus belegten Steilheiten ({low} bis {high}): Diese Kennlinie beruht auf dem Diagramm des Herstellers.",curve_slope_beyond_chart:"Die Steilheit {slope} liegt au\xDFerhalb der am Bus belegten Steilheiten ({low} bis {high}) und au\xDFerhalb derer, die das Diagramm des Herstellers zeichnet ({chartLow} bis {chartHigh}): Gezeichnet wird nur der am Bus gelesene Bereich der Au\xDFentemperaturen, mit der fortgesetzten Formel (gepunktet).",curve_preview_of:"Vorschau: {name}",curve_title:"Heizkennlinie",curve_intro:"Vorlaufsollwert \xFCber der Au\xDFentemperatur gemischt, nach der Formel der Definitionen ({status}). Die Formel ist empirisch: Vergleichen Sie sie mit dem, was die Fernbedienstation sendet.",curve_established:"durch Ablesungen am Bus belegt",curve_chart_only:"nur aus dem Diagramm des Herstellers",curve_now:"Jetzt",curve_point:"Jetzt: {outside} au\xDFen, die Fernbedienstation sendet {published}.",curve_gap:"Die Formel ergibt {computed} bei der aktuellen Raumsolltemperatur ({room}), {difference} K Abweichung von dem, was die Fernbedienstation sendet.",curve_agrees:"Die Formel ergibt {computed}: h\xF6chstens 0,5 K Abweichung von dem, was die Fernbedienstation sendet.",curve_missing:"Noch nicht gelesen: {inputs}.",curve_none:"Kein Teil dieser Kennlinie liegt in den Bereichen der Formel (Steilheit {slope}): Es wird nichts gezeichnet.",curve_preview_line:"Vorschau, nichts geschrieben: Bei {outside} au\xDFen ergibt die Formel jetzt {before} und mit diesem Wert {after}.",curve_preview_drawn:"Die Vorschau ist in der Heizkennlinie oben gezeichnet.",curve_step:"Beim \xDCbergang \xFCber die Steilheit 10 zeigt das Diagramm des Herstellers einen Sprung von etwa 7 K; ob die Fernbedienstation ihn macht, ist nicht belegt.",curve_not_clamped:"Nicht auf die minimale Vorlauftemperatur begrenzt (gepunktete Linie): Die Fernbedienstation sendet Sollwerte darunter.",curve_assumed:"angenommen: die Formel fortgesetzt, weder am Bus gelesen noch im Diagramm des Herstellers",curve_unestablished_area:"schraffiert: nicht belegt (siehe unten)",curve_ne_title:"Was die Formel nicht belegt ({n})",curve_ne_x_beyond_established:"Au\xDFentemperaturen jenseits der am Bus gelesenen: Die gestrichelten Teile folgen dem Diagramm des Herstellers, auf etwa \xB11 K abgelesen.",curve_ne_slope_scaling:"Andere Steilheiten als {low} bis {high}: Wie sich die Kennlinie mit der Steilheit \xE4ndert, beruht auf dem Diagramm des Herstellers; eine solche Kennlinie wird daher nie durchgezogen gezeichnet.",curve_ne_jump_slope_9_5_to_10:"Der Sprung von etwa 7 K zwischen den Steilheiten 9,5 und 10 steht im Diagramm des Herstellers, aber kein Heizkreis wurde unter 10 gelesen: Bei einer Steilheit bis 10 kann die Kennlinie irgendwo im schraffierten Band liegen.",curve_ne_circuit_type:"Andere Heizkreistypen als Radiator 60 und Radiator 70 (Fu\xDFboden, Konvektor, universell) wurden nicht gesehen.",curve_ne_changeover:"Die Sommer-/Winter-Umschaltung wurde nie erreicht: Ob und wie die Fernbedienstation dar\xFCber das Heizen beendet (schraffiert, w\xE4rmere Seite), ist nicht bekannt.",curve_ne_flow_max:"Ob der gesendete Sollwert auf die maximale Vorlauftemperatur begrenzt wird (dar\xFCber schraffiert): Die gesehenen Sollwerte blieben darunter.",curve_ne_room_influence:"Die Wirkung des Raumeinflusses: Er war an allen gelesenen Fernbedienstationen ausgeschaltet.",curve_ne_module_and_manager_curves:"Die eigenen Kennlinien der Erweiterungsmodule und des Kaskadenmanagers: Mit einer Fernbedienstation folgen sie deren Sollwert.",curve_ne_mixing_ratio:"Wie die aktuelle und die gemittelte Au\xDFentemperatur je nach Geb\xE4udeart zum Wert \u201EAu\xDFentemperatur gemischt\u201C zusammengef\xFChrt werden."},nl:{checks:"Controles",checks_hint:"Vergelijk een waarde met het scherm van uw verwarming. Typ eerst wat het scherm toont: de gelezen waarde verschijnt daarna. Aan de verwarming wordt niets gewijzigd.",check_device:"Apparaat",check_value:"Waarde",check_choose:"Kiezen\u2026",check_open:"Te bevestigen",check_known:"Al vastgesteld",check_installer:"Ook waarden uit de installateursmenu's",check_display:"Wat toont het scherm?",check_read:"Lezen en vergelijken",check_reading:"Bezig met lezen, tot een minuut\u2026",check_not_shown_button:"Ik vind hem niet",check_results:"Resultaten",check_pair:"Scherm: {typed}. Gelezen: {read}.",check_is_same:"Zelfde waarde",check_is_different:"Verschillend",check_is_moved:"De waarde veranderde tijdens het lezen: probeer opnieuw",check_is_not_comparable:"Met de hand te vergelijken",check_by_hand:"Het display en de gelezen waarde gebruiken niet dezelfde woorden of getallen: de pagina kan niet beslissen. De tekst bevat beide.",check_is_no_answer:"Het apparaat antwoordde niet",check_is_not_shown:"Niet op het scherm gevonden",check_weak_zero:"Een nul bewijst weinig: controleer opnieuw wanneer de waarde niet meer nul is.",check_weak_no_value:"Het apparaat heeft hier geen waarde: dit bewijst weinig.",check_weak_one_state:"E\xE9n toestand gezien: controleer opnieuw wanneer die veranderd is.",check_remove:"Verwijderen",check_send_hint:"Er is niets verzonden. Om het project te helpen opent u het issue op GitHub, leest u het na en verstuurt u het zelf, of kopieert u de tekst naar een al lopende discussie.",check_issue:"Issue openen op GitHub",check_copy:"Tekst kopi\xEBren",check_copied:"Gekopieerd",check_copy_failed:"Kopi\xEBren kan hier niet: kopieer de hieronder geselecteerde tekst.",check_text:"De tekst",check_no_experimental:"De nog te bevestigen waarden vereisen de experimentele uitlezingen van de add-on Weishaupt2MQTT (optie experimental_reads). Zonder die optie kunnen de vastgestelde waarden worden vergeleken.",check_bridge_too_old:"Werk de add-on Weishaupt2MQTT bij: deze versie kan niet lezen voor de controles.",check_busy:"Er is al een andere lees- of schrijfactie bezig: probeer het over enkele minuten opnieuw.",check_not_readable:"Deze waarde kan hier niet op verzoek worden gelezen.",check_no_answer:"Geen antwoord: er is niets vergeleken. Probeer het opnieuw.",check_questions:"Vragen over uw apparaten",check_question_of:"Vraag {n} van {m}",check_several:"Laat leeg wat u niet vindt.",check_later:"Later",check_again:"U hebt deze vraag al beantwoord, met een waarde die weinig bewijst of niet kon worden vergeleken. Is ze veranderd?",check_pause:"Bedankt, dat is genoeg voor \xE9\xE9n bezoek. Resterende vragen als u wilt doorgaan: {n}.",check_more:"Doorgaan",check_none_now:"Nu geen andere vraag. Uitgestelde vragen, en vragen waarvan het antwoord weinig bewijst, komen bij uw volgende bezoek terug.",check_none_left:"Geen vragen meer over uw apparaten. Bedankt!",check_other:"Zelf een andere waarde kiezen",check_earlier:"Antwoorden van eerdere bezoeken ({n})",check_ask_again:"Opnieuw vragen",check_not_kept:"Het antwoord kon niet worden bewaard: de vraag komt terug. Uw resultaat staat hieronder.",check_divided:"Het display toont deze waarde gedeeld door {n}, zonder decimalen.",check_stepped:"Deze waarde wordt gelezen in stappen van {n}: het display kan iets hoger zijn.",title:"Weishaupt",menu:"Menu",installation:"Installatie",devices:"Apparaten",more_actions:"Meer acties",nav_boilers:"Ketels",nav_circuits:"Stookkringen",nav_installation:"Installatie",nav_fault_one:"1 fout",nav_faults:"{n} fouten",definitions:"Definities",programs:"Tijdprogramma's",loading:"Laden\u2026",no_installation:"Er is geen Weishaupt-installatie geladen.",unavailable:"ebusd antwoordt niet: de getoonde waarden zijn de laatst gelezen waarden.",bridge_offline:"De Weishaupt2MQTT-bridge is offline: de getoonde waarden zijn de laatst ontvangen waarden.",broker_unavailable:"Home Assistant is niet verbonden met de MQTT-broker: de getoonde waarden zijn de laatst ontvangen waarden.",value:"Waarde",name:"Naam",age:"Gelezen",range:"Bereik",write:"Schrijven",entity:"Entiteit",open:"Openen",comfort:"comfort",regulation:"regeling",read_only:"alleen lezen",not_loaded:"niet beschikbaar: zie Definities",not_listened:"niet gelezen",rows_unread:"{n} niet gelezen waarden",waiting:"wacht op de eerste lezing",not_available:"niet beschikbaar",seconds_ago:"{n} s geleden",minutes_ago:"{n} min geleden",hours_ago:"{n} u geleden",days_ago:"{n} d geleden",passive:"verzonden door het apparaat",experimental:"experimenteel: betekenis niet geverifieerd",clock_offset:"Klokmaster",clock_line:"{label}: {text}",clock_ahead:"{n} s voor",clock_behind:"{n} s achter",clock_on_time:"loopt gelijk",software:"Software",hardware:"Hardware",address:"Busadres",in_use:"In gebruik",source_bundled:"meegeleverd met de integratie",source_file:"bestand naast de configuratie: {file}",refused:"Niet gebruikte bestanden",mismatches:"Verschillen met ebusd",named_from_metadata:"Entiteiten benoemd volgens de definities",not_named:"Entiteiten die op een naam wachten",messages:"Berichten",usable:"{usable} van {messages} door ebusd geladen zoals beschreven",writes:"Schrijven",writes_off:"uitgeschakeld in de opties",switch_on:"schakelaar aan",switch_off:"schakelaar uit",capability:"runtime-checksum: {value}",cap_present:"aanwezig",cap_absent:"afwezig",cap_unknown:"onbekend",cap_not_checked:"niet gecontroleerd",mode_follow:"volgt de draaiende ebusd ({n} bekend)",mode_pinned:"vastgezet ({n} bekend)",per_hour:"{n} van {max} dit uur",ebusd:"ebusd",unknown_addresses:"Antwoordende adressen die geen enkele definitie kent",none:"geen",day_unread:"nog niet gelezen",day_none:"geen tijdvak",editable:"te wijzigen",not_editable:"alleen lezen: niet bewezen beschrijfbaar op dit apparaat",module_here:"Op dit adres antwoordt een uitbreidingsmodule, geen afstandsbedieningseenheid: hier wordt niets geschreven. Wijzig het op de stookkring van de module.",module_not_editable:"alleen lezen: hier antwoordt een uitbreidingsmodule",boiler_never_written:"niet geschreven: instelling van een ketel",boiler:"Ketelinstelling",boiler_writes_disabled:"schrijven naar ketels staat uit in de bridge",boiler_writes_blocked:"de bridge schrijft naar geen enkele ketel: zie Instellingen \u2192 Reparaties",boiler_note:"Instelling van de ketel, door dit project niet op een echte ketel geprobeerd: de bridge schrijft die alleen als de brander uit is (anders geweigerd) en controleert die, ongeveer drie minuten. U bevestigt de wijziging eerst.",writing_boiler:"Er wordt naar de ketel geschreven: ongeveer drie minuten. U kunt deze pagina verlaten; het logboek toont het resultaat.",confirm_boiler:"Naar de ketel schrijven",module_reason:"op dit adres antwoordt een uitbreidingsmodule, geen afstandsbedieningseenheid",not_read_program:"niet beschikbaar: zie Definities",program_not_listened:"\xE9\xE9n keer gelezen: volg het om het actueel te houden",write_hint:"Wijzigen schrijft een nieuwe waarde, als de schrijfschakelaar aan staat. Comfort: meteen geschreven; regeling: na een bevestiging.",description:"Beschrijving",no_sensor:"geen voeler",setting_off:"uit",kept:"behouden van v\xF3\xF3r de herlading, wordt binnenkort opnieuw gelezen",through:"via {circuit}",read_now:"Nu lezen",read_program:"Lezen ({s} s)",read_cost:"ongeveer {s} s, \xE9\xE9n keer gelezen",read_queued:"{n} aanvragen in de wachtrij; het raster vult zich naarmate ze beantwoord worden",readable:"{usable} van {readable} leesbare berichten door ebusd geladen zoals beschreven",not_usable:"Niet gelezen berichten",reason_write_only:"alleen schrijven",reason_device_absent:"apparaat niet op de bus",absent_circuit:"{circuit}: {n} berichten, apparaat niet op de bus",reason_mismatch:"niet geladen zoals beschreven",reason_superseded:"gedecodeerd door het eigen bericht van het apparaat",reason_not_established:"manager en ketel op \xE9\xE9n bus: niet vastgesteld",reason_experimental:"experimentele uitlezing: alleen met de experimentele uitlezingen van de bridge",reason_other:"niet gelezen",disabled:"uitgeschakeld",reloading:"De integratie werd herladen: opnieuw laden\u2026",read_only_settings:"Instellingen die alleen leesbaar blijven",edit:"Wijzigen",write_now:"Schrijven",cancel:"Annuleren",confirm:"Naar de regelaar schrijven",confirm_clock:"De tijd versturen",confirm_title:"Bevestigen: {setting} \u2014 {device}",current:"Huidige waarde",new_value:"Nieuwe waarde",allowed:"Toegelaten",path:"Geschreven naar busadres {address}, register {register}, vanaf bronadres {source} ({source_text}). Direct daarna teruggelezen.",path_short:"busadres {address}, register {register}, vanaf {source}",technical:"Technische details",regulation_note:"Deze instelling wijzigt hoe de verwarming geregeld wordt: ze wordt geschreven na uw bevestiging.",comfort_note:"Comfortinstelling: meteen geschreven en teruggelezen.",writing:"Schrijven\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Niet geschreven: {message}",not_offered_writes_disabled:"schrijven is niet ingeschakeld in de opties",not_offered:"niet aangeboden op deze installatie: {reason}",not_offered_here:"niet aangeboden op deze installatie",switch_off_hint:"De schrijfschakelaar staat uit: zet hem aan om te schrijven.",edit_days:"Bewerken",write_days:"De gewijzigde dagen schrijven",discard:"Wijzigingen verwerpen",leave_unwritten:"Niet geschreven wijzigingen gaan verloren: {programs}. Toch verlaten?",copy_to:"Kopi\xEBren naar",copy:"Kopi\xEBren",cost:"{days} dagen gewijzigd: tot {writes} schrijfbewerkingen (alleen gewijzigde tijdvensters worden geschreven); {used} van {max} dit uur",cost_one:"1 dag gewijzigd: tot {writes} schrijfbewerkingen (alleen gewijzigde tijdvensters worden geschreven); {used} van {max} dit uur",interrupted:"geen antwoord van Home Assistant (verbinding onderbroken): de schrijfbewerking is misschien wel, misschien niet verstuurd; controleer de teruggelezen waarde",drag_hint:"Typ de tijdvakken, of sleep over de balk om er een toe te voegen in kwartieren; een klik op een tijdvak verwijdert het.",day_format:"gebruik HH:MM-HH:MM, tot drie tijdvakken, of -",day_quarter:"tijden moeten kwartieren zijn, van 00:00 tot 24:00",day_order:"een tijdvak moet na zijn begin eindigen",day_too_many:"hoogstens drie tijdvakken",day_overlap:"tijdvakken mogen niet overlappen",set_clock:"De klok instellen",options:"Opties",clock_confirm:"Zal de tijd van Home Assistant versturen op seconde 00 van de minuut ({send_at}), naar busadres fe vanaf bronadres 31. Als er bij het bevestigen minder dan ongeveer {lead} s over is, wordt de minuut erna gebruikt. Als de bus niet binnen {late} s na seconde 00 vrij is, wordt er niets verstuurd.",clock_sent:"{requested} verstuurd ({frame}): {result}",clock_current:"Klokmaster nu: {current}",col_device:"Apparaat",col_menu:"Menu",col_label:"Instelling",col_value:"Waarde",col_unit:"Eenheid",col_range:"Bereik (stap) of keuzes",col_writable:"Beschrijfbaar",col_code:"Fabrikantcode",col_scheme:"Codeschema",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Sorteren op fabrikantcode",report_codes:"Fabrikantcodes: {schemes}.",report:"Afdrukbaar rapport",export_csv:"CSV exporteren",report_title:"Instellingen van de installatie",report_subtitle:"{date} \xB7 definities {version} \xB7 gelezen door de Weishaupt-integratie van Home Assistant",report_no_factory:"Fabriekswaarden: de definities bevatten ze nog niet. Een lege waarde werd niet gelezen toen het rapport werd opgesteld.",report_blocked:"De browser heeft het rapportvenster geblokkeerd: sta pop-ups toe voor Home Assistant en probeer het opnieuw.",faults:"Fouten",fault_history:"Foutgeheugen",fault_counters:"Foutentellers",fault_log:"Foutenhistoriek van de cascademanager (geselecteerde vermelding)",fault_code:"Code",fault_text:"Tekst",fault_slot:"Plaats",fault_values:"Waarden die ermee opgeslagen zijn",fault_number:"Fout",fault_count:"Aantal",fault_none:"geen fout opgeslagen",fault_unordered:"Volgorde onbekend: de schrijfwijzer naar de laatste vermelding wordt niet gelezen.",fault_no_time:"De ketel slaat bij een vermelding geen tijd op.",fault_log_fields:"Vermelding {id}: code {code}, type {type}, foutbron {device}, {time}",fault_log_hint:"De bedieningseenheid van de cascademanager selecteert de getoonde vermelding; een andere selecteren is een schrijfbewerking, die het paneel niet uitvoert.",faults_unread:"{n} van deze waarden zijn nog niet gelezen.",faults_read_once:"E\xE9n keer gelezen: niet actueel gehouden.",read_nothing:"Niets te lezen: deze waarden worden al gevolgd of zijn onderweg.",card_name:"Weishaupt-tijdprogramma",card_description:"Het weekraster van \xE9\xE9n tijdprogramma van een Weishaupt-regelaar.",card_no_entity:"Kies een programmasensor van de Weishaupt-integratie in de instellingen van de kaart.",card_missing:"{entity} bestaat niet, of is uitgeschakeld: schakel deze in via Instellingen \u2192 Entiteiten (programmasensoren worden uitgeschakeld aangemaakt).",card_unavailable:"{entity} is niet beschikbaar: ebusd of de regelaar antwoordt niet.",card_unread:"nog niet gelezen",card_editor_entity:"Programmasensor",card_editor_title:"Titel (optioneel)",card_editor_today:"Vandaag markeren",card_editor_hint:"Programmasensoren worden uitgeschakeld aangemaakt: een programma dat hier niet vermeld staat, schakelt u in via Instellingen \u2192 Entiteiten.",card_edit:"Bewerken",card_edited_on:"Gelezen uit het geheugen van {device}: wijzig dit programma daar.",edited_on_program:"Gelezen uit het geheugen van {device}: wijzig {program} van {device}; een wijziging die hierheen gestuurd wordt, zou bevestigd worden en verloren gaan.",edited_on_setting:"bijgehouden door {device}: daar wijzigen",stored_only_badge:"alleen opgeslagen",stored_only_note:"Alleen in dit apparaat opgeslagen: niet gevolgd door de installatie (warm water volgt de cascademanager).",card_type_hint:"Typ tot drie tijdvakken per dag, HH:MM-HH:MM, of - voor geen; alleen gewijzigde dagen worden geschreven.",card_edit_admin:"Dagen worden gewijzigd door beheerders, hier of in het Weishaupt-paneel.",card_not_writable:"Dit programma is op zijn apparaat niet bewezen beschrijfbaar: alleen lezen.",card_writing_day:"{day}: schrijven\u2026",card_written_day:"{day}: geschreven en teruggelezen",card_failed_day:"{day}: niet geschreven: {message}",card_no_switch:"Schrijven is niet ingeschakeld in de opties van de integratie.",read_queued_one:"1 lezing gevraagd (ongeveer {s} s).",read_queued_n:"{n} lezingen gevraagd (ongeveer {s} s).",read_after_first_pass:"Ze komen na de eerste ronde die op een start volgt: nog {n} lezingen te gaan, {wait}.",read_after_queue:"Ze komen na {n} lezingen die al te gaan zijn, {wait}.",about_s:"ongeveer {n} s",about_min:"ongeveer {n} min",read_scope_menu:"Dit menu \xE9\xE9n keer lezen",read_scope_device:"Dit apparaat \xE9\xE9n keer lezen",read_scope_all:"Alles \xE9\xE9n keer lezen",read_scope_hint:"Leest de waarden die niet gevolgd worden \xE9\xE9n keer, na de regelmatig gelezen waarden.",read_price_one:"1 lezing, {time}.",read_price_n:"{n} lezingen, {time}.",read_start:"Starten",read_stop:"Stoppen",dismiss:"Sluiten",job_running:"Bezig met lezen: {done} van {total} aangevraagd, {read} met een waarde.",job_done:"E\xE9n keer gelezen: {read} van {total} met een waarde. Niet actueel gehouden: volg een rij om ze bij te houden.",job_stopped:"Gestopt: {done} van {total} aangevraagd, {stopped} ingetrokken.",job_reload:"De integratie werd herladen: de nog niet aangevraagde lezingen zijn vervallen.",bridge_scope_hint:"Leest nu al deze waarden, gevolgd of niet, na elkaar.",bridge_job_done:"Nu door de bridge gelezen: {read} van {total} met een waarde.",bridge_no_answer:"De bridge antwoordde niet op tijd voor {n} ervan.",bridge_not_read:"Niet gelezen door de bridge:",bridge_unexplained:"{n} niet gelezen: deze bridge zegt niet waarom (weishaupt2mqtt v\xF3\xF3r 0.2.0).",bridge_reason_read_failed:"geen geldige waarde van het apparaat",bridge_reason_unknown_message:"geen bericht van de definities van de bridge",bridge_reason_invalid_payload:"geen berichtnaam die de bridge aanneemt",read_once:"\xE9\xE9n keer gelezen",follow:"Volgen",follow_all:"Alles volgen",follow_none:"Niets volgen",follow_blocked:"uitgeschakeld door zijn apparaat",follow_pending:"{n} wijzigingen toe te passen: {enable} te volgen, {disable} niet meer te volgen.",follow_reload:"Home Assistant herlaadt de integratie ongeveer {s} s later: het paneel herlaadt mee, en lopende lezingen stoppen.",follow_defaults_off:"{n} ervan worden standaard gevolgd (actuele waarden, toestanden, tellers): uitgeschakeld worden ze niet meer gelezen, stopt hun geschiedenis, en vinden dashboards of automatiseringen die ze gebruiken ze niet meer.",follow_apply:"Toepassen",follow_discard:"Verwerpen",follow_done:"{enabled} ingeschakeld, {disabled} uitgeschakeld.",follow_reload_soon:"Home Assistant herlaadt de integratie over ongeveer {s} s.",follow_refused:"{n} niet gewijzigd: uitgeschakeld door hun apparaat of configuratie-item, of niet van deze integratie.",writes_pill_on:"Schrijven: aan ({n}/{max})",writes_pill_off:"Schrijven: vergrendeld",open_switch:"Schrijfschakelaar openen",items_count:"{n} items",items_count_one:"1 item",fault_hide_zero:"Tellers op nul verbergen ({n})",fault_all_zero:"Alle gelezen tellers staan op 0.",copy_all:"elke dag",copy_weekdays:"maandag \u2013 vrijdag",copy_weekend:"zaterdag, zondag",search_placeholder:"Instelling, sensor, code, sleutel zoeken\u2026",search:"Zoeken",search_clear:"Wissen",filter_all:"Alle",filter_writable:"Beschrijfbaar",filter_followed:"Gevolgd",filter_unread:"Niet gelezen",search_results:"{n} overeenkomende rijen",search_results_one:"1 overeenkomende rij",search_empty:"Geen enkele rij komt overeen met deze zoekopdracht.",bar_remove_hint:"{range} \u2014 klik om te verwijderen",clear_day:"Wissen",follow_details:"Details tonen ({n})",overview:"Overzicht",ov_title:"Overzicht van de installatie",ov_boiler:"Ketel {n}",ov_oil_boiler:"Stookoliecondensatieketel",ov_system:"Systeem",ov_running:"in bedrijf",ov_stopped:"uit",ov_running_of:"{n} van {total} in bedrijf",ov_silent:"({n} niet gelezen)",ov_outside:"Buiten",ov_flow:"Vertrek",ov_set:"gewenst {value}",ov_state:"Toestand",ov_output:"Vermogen",ov_room_temp:"Ruimte",ov_flow_set:"Gewenst vertrek",ov_pump:"Pomp",ov_hot_water:"Warm water",ov_circuit:"Stookkring",ov_room:"Afstandsbedieningseenheid",ov_empty:"Nog niets te tonen: open een apparaat en vink Volgen aan bij de waarden die hier moeten staan.",ov_faults:"Actieve fouten",ov_fault_unknown:"Onbekend: er wordt op dit moment geen waarde gelezen die een fout meldt.",ov_fault_bit:"fout gemeld",ov_fault_code:"fout {code}",ov_faults_last:"(laatst bekend: {n})",ov_last_faults:"Laatst bekende fouten",ov_last_faults_note:"Niet per se actueel: ontvangen voordat de verbinding wegviel.",fault_banner:"Fout op {device}: {fault}",fault_banner_more:"en nog {n}",fault_banner_open:"Fouttabellen",fault_banner_value:"De waarde tonen",inst_card_name:"Weishaupt-installatie",inst_card_description:"De ketels, het systeem, warm water, stookkringen en actieve fouten in \xE9\xE9n oogopslag, alleen lezen.",inst_card_empty:"Er wordt geen waarde van de Weishaupt-integratie getoond: haar entiteiten zijn uitgeschakeld of niet geladen.",inst_card_gone:"De voor deze kaart gekozen installatie bestaat niet meer: kies een andere in de editor van de kaart.",inst_card_unavailable:"De installatie antwoordt momenteel niet: haar waarden komen vanzelf terug.",inst_card_sections:"Getoonde vakken",inst_card_every:"Alle installaties",inst_card_faults:"Actieve fouten",flow_card_name:"Weishaupt-installatieschema",flow_card_description:"De installatie als hydraulisch schema met de actuele waarden: ketels, scheiding, verwarmingskringen, warm water. Alleen lezen.",flow_card_editor_note:"De tekening volgt uit de apparaten en voelers van de installatie. Wat de bus niet vertelt, wordt hieronder aangegeven; alleen de tekening verandert, er wordt niets naar de installatie gestuurd.",flow_boilers:"Ketels:",flow_supply:"aanvoer",flow_return:"retour",flow_primary:"primair",flow_secondary:"secundair",flow_plate_exchanger:"Platenwisselaar",flow_low_loss_header:"Open verdeler",flow_circuit:"Kring {n}",flow_direct:"direct",flow_mixed:"mengklep",flow_valve_opening:"mengklep opent",flow_valve_closing:"mengklep sluit",flow_valve_idle:"mengklep in rust",flow_legend_idle:"niet in bedrijf: vervaagd",flow_circulation:"Circulatie",flow_none:"Geen",flow_ed_corrected:"met de hand ingesteld",flow_ed_separation:"Hydraulische scheiding",flow_ed_detected:"Gedetecteerd: {value}",flow_ed_circuits:"Verwarmingskringen en warm water",flow_ed_name:"Naam",flow_ed_emitter:"Verwarmt",flow_emitter_unknown:"Niet aangegeven",flow_emitter_radiator:"Radiatoren",flow_emitter_floor:"Vloerverwarming",flow_ed_hidden:"Niet tekenen (niet aangesloten)",flow_ed_outputs:"Andere uitgangen van de systeemmanager",flow_ed_outputs_note:"De bus vertelt waarop een uitgang is ingesteld, niet wat erop is aangesloten: een uitgang wordt getekend zodra zijn plaats is aangegeven.",flow_ed_set_to:"Ingesteld op: {value}",flow_ed_place:"Plaats",flow_place_none:"Niet getekend",flow_place_boilers_flow:"Ketelzijde, aanvoer",flow_place_boilers_return:"Ketelzijde, retour",flow_place_circuits_flow:"Kringzijde, aanvoer",flow_place_circuits_return:"Kringzijde, retour",flow_place_hot_water:"Warmwatercirculatie",journal:"Schrijflogboek",journal_hint:"Elke wijziging die vanuit Home Assistant gevraagd werd, bewaard over herstarts heen (de {n} nieuwste).",journal_empty:"Nog geen wijziging geschreven.",journal_time:"Tijd",journal_user:"Gebruiker",journal_what:"Instelling",journal_change:"Voor \u2192 na",journal_read_back:"Teruggelezen",journal_result:"Resultaat",journal_frames:"Telegrammen",journal_refresh:"Vernieuwen",copy_program:"Naar een ander programma kopi\xEBren",copy_program_to:"Deze week kopi\xEBren naar",copy_before:"Nu",copy_after:"Na het kopi\xEBren",copy_same:"ongewijzigd",copy_nothing:"De twee programma's zijn al gelijk: niets te schrijven.",copy_over_limit:"Deze kopie kan {writes} schrijfbewerkingen vergen en er blijven er {left} van {max} over dit uur: er wordt niets geschreven. Probeer het later opnieuw, of kopieer minder dagen door het programma te bewerken.",copy_write:"{n} dagen schrijven",copy_write_one:"1 dag schrijven",snapshots:"Momentopnamen van de instellingen",logger:"Datalogger",logger_intro:"De waarden van een apparaat in de tijd, uit de geschiedenis van Home Assistant. Ze worden standaard elke 5 minuten gelezen: dit toont trends, geen ontstekingsvolgorde.",logger_device:"Apparaat",logger_presets:"Voorinstellingen",preset_gas_boiler:"Gasketel",preset_oil_boiler:"Stookoliecondensatieketel WTC-OB",preset_heating_circuit:"Stookkring",logger_series:"Waarden",logger_onoff:"Aan / uit",logger_clear:"Geen",logger_period:"Periode",logger_1h:"1 u",logger_6h:"6 u",logger_24h:"24 u",logger_7d:"7 dagen",logger_custom:"Aangepast",logger_from:"Van",logger_to:"Tot",logger_custom_invalid:"Kies een begin en een later einde.",logger_refresh:"Vernieuwen",logger_csv:"Exporteren als CSV",logger_choose:"Kies een voorinstelling of waarden om te tekenen.",logger_no_channels:"Nog geen apparaat heeft een gevolgde sensor met geschiedenis: volg er enkele in de tabellen van de apparaten.",logger_no_recorder:"De geschiedenis van Home Assistant antwoordt niet (geen recorder?): er is niets te tekenen.",logger_no_data:"Geen geschiedenis in deze periode voor: {names}.",logger_gap:"geen gegevens",logger_hourly:"Over meer dan twee dagen zijn getallen de uurgemiddelden van de langetermijnstatistieken van Home Assistant, waar die worden bijgehouden; aan/uit-toestanden en sensoren zonder statistieken komen uit de geschiedenis.",logger_hide_hint:"Klik op een waarde in de legenda om ze te verbergen of te tonen.",logger_time:"Tijd",logger_onoff_unit:"aan = 1",logger_hourly_mean:"uurgemiddelde",logger_on:"aan",logger_off:"uit",snapshots_hint:"Een momentopname bewaart de instellingen zoals ze nu gelezen zijn ({read} van {total} gelezen), om ze later te vergelijken met de installatie of een andere momentopname. Een niet gelezen instelling zit er niet in: lees de apparaten eerst \xE9\xE9n keer voor een volledige momentopname.",snapshot_name:"Naam",snapshot_take:"Een momentopname van {n} instellingen maken",snapshots_empty:"Nog geen momentopname.",snapshot_count:"Instellingen",snapshot_actions:"Acties",snapshot_compare:"Vergelijken",snapshot_delete:"Verwijderen",snapshot_delete_confirm:"Definitief verwijderen",snapshot_comparing:"{name} vergeleken met",snapshot_with:"Vergeleken met",snapshot_now:"nu",snapshot_now_column:"Nu",snapshot_now_hint:"Nu: de waarden die het paneel gelezen heeft, zoals getoond in zijn tabellen.",snapshot_differences:"{n} instellingen verschillen.",snapshot_differences_one:"1 instelling verschilt.",snapshot_same:"Geen enkele instelling verschilt onder die welke in beide gelezen zijn.",snapshot_absent:"zit er niet in",snapshot_too_many:"Er worden {max} momentopnamen bewaard: verwijder er een voordat u een nieuwe maakt.",snapshot_not_found:"Deze momentopname bestaat niet meer: ze werd intussen verwijderd.",spark_title:"Laatste 24 uur: {min} tot {max}. De geschiedenis openen.",curve_status_proposed:"voorgesteld",curve_status_accepted:"aanvaard",curve_slope_chart:"Steilheid {slope} ligt buiten de op de bus vastgestelde steilheden ({low} tot {high}): deze curve steunt op het diagram van de fabrikant.",curve_slope_beyond_chart:"Steilheid {slope} ligt buiten de op de bus vastgestelde steilheden ({low} tot {high}) en buiten die welke het diagram van de fabrikant tekent ({chartLow} tot {chartHigh}): alleen het op de bus gelezen bereik van buitentemperaturen wordt getekend, met de doorgetrokken formule (gestippeld).",curve_preview_of:"Voorbeeld: {name}",curve_title:"Stookcurve",curve_intro:"Gewenste vertrektemperatuur tegenover de buitentemperatuur gemengd, volgens de formule van de definities ({status}). De formule is empirisch: vergelijk ze met wat de afstandsbedieningseenheid verzendt.",curve_established:"vastgesteld met uitlezingen van de bus",curve_chart_only:"alleen uit het diagram van de fabrikant",curve_now:"Nu",curve_point:"Nu: {outside} buiten, de afstandsbedieningseenheid verzendt {published}.",curve_gap:"De formule geeft {computed} bij de actuele gewenste ruimtetemperatuur ({room}), {difference} K verschil met wat de afstandsbedieningseenheid verzendt.",curve_agrees:"De formule geeft {computed}: hoogstens 0,5 K verschil met wat de afstandsbedieningseenheid verzendt.",curve_missing:"Nog niet gelezen: {inputs}.",curve_none:"Geen deel van deze curve valt binnen de bereiken van de formule (steilheid {slope}): er wordt niets getekend.",curve_preview_line:"Voorbeeld, er wordt niets geschreven: bij {outside} buiten geeft de formule nu {before} en met deze waarde {after}.",curve_preview_drawn:"Het voorbeeld is getekend in de stookcurve hierboven.",curve_step:"Bij de overgang over steilheid 10 toont het diagram van de fabrikant een sprong van ongeveer 7 K; of de afstandsbedieningseenheid die maakt, is niet vastgesteld.",curve_not_clamped:"Niet begrensd op de minimale vertrektemperatuur (stippellijn): de afstandsbedieningseenheid verzendt gewenste waarden eronder.",curve_assumed:"aangenomen: de formule doorgetrokken, noch op de bus gelezen noch in het diagram van de fabrikant",curve_unestablished_area:"gearceerd: niet vastgesteld (zie hieronder)",curve_ne_title:"Wat de formule niet vaststelt ({n})",curve_ne_x_beyond_established:"Buitentemperaturen voorbij die op de bus gelezen: de gestreepte delen volgen het diagram van de fabrikant, afgelezen op ongeveer \xB11 K.",curve_ne_slope_scaling:"Andere steilheden dan {low} tot {high}: hoe de curve met de steilheid verandert, steunt op het diagram van de fabrikant; zo'n curve wordt dus nooit doorgetrokken getekend.",curve_ne_jump_slope_9_5_to_10:"De sprong van ongeveer 7 K tussen steilheid 9,5 en 10 staat in het diagram van de fabrikant, maar geen stookkring werd onder 10 gelezen: bij een steilheid tot 10 kan de curve overal in de gearceerde band liggen.",curve_ne_circuit_type:"Andere stookkringtypes dan radiator 60 en radiator 70 (vloer, convector, universeel) werden niet gezien.",curve_ne_changeover:"De zomer-/winteromschakeling werd nooit bereikt: of en hoe de afstandsbedieningseenheid erboven stopt met verwarmen (gearceerd, warmere kant), is niet bekend.",curve_ne_flow_max:"Of de verzonden gewenste waarde begrensd wordt op de maximale vertrektemperatuur (erboven gearceerd): de geziene waarden bleven eronder.",curve_ne_room_influence:"Het effect van de ruimte-invloed: die stond uit op elke gelezen afstandsbedieningseenheid.",curve_ne_module_and_manager_curves:"De eigen curves van de uitbreidingsmodules en de cascademanager: met een afstandsbedieningseenheid volgen ze haar gewenste waarde.",curve_ne_mixing_ratio:"Hoe de actuele en de gemiddelde buitentemperatuur per gebouwtype samengevoegd worden tot de waarde \u201Cbuitentemperatuur gemengd\u201D."}},re={en:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],fr:["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"],de:["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],nl:["Maandag","Dinsdag","Woensdag","Donderdag","Vrijdag","Zaterdag","Zondag"],pl:["Poniedzia\u0142ek","Wtorek","\u015Aroda","Czwartek","Pi\u0105tek","Sobota","Niedziela"],it:["Luned\xEC","Marted\xEC","Mercoled\xEC","Gioved\xEC","Venerd\xEC","Sabato","Domenica"]},cr={en:"en-GB",fr:"fr-FR",de:"de-DE",nl:"nl-NL",pl:"pl-PL",it:"it-IT"},ur=["pl","it"];function be(s){return cr[s]??cr.en}function Ae(s){let r=(s??"en").split("-")[0];return r in ae||ur.includes(r)?r:"en"}function a(s,r,e={}){return(ae[s]?.[r]??ae.en[r]??r).replace(/\{(\w+)\}/g,(n,i)=>String(e[i]??`{${i}}`))}function z(s,r){return s?s[r]??s.en??Object.values(s)[0]??"":""}var ke="-";var yi=["write_failed","write_unknown","no_read_back","boiler_doubtful","boiler_state_unreadable","boiler_write_running","boiler_busy","boiler_fault","boiler_dhw","boiler_status_unknown","boiler_check_byte","boiler_store_differs"];function gr(s,r,e,t){return r&&yi.includes(r)?t?`${t}: ${e}`:e:t?a(s,"card_failed_day",{day:t,message:e}):a(s,"not_written",{message:e})}function $e(s,r){let e=Number(r);return r===""||!Number.isFinite(e)?!1:s.absent!==null&&s.absent!==void 0&&e===s.absent?!0:s.absent_below!==null&&s.absent_below!==void 0&&e<s.absent_below}function Ce(s,r){let e=Number(r);return r!==""&&Number.isFinite(e)&&s.off!==null&&s.off!==void 0&&e===s.off}function nt(s,r){return/^-?\d+\.\d+$/.test(s)&&r!=="en"?s.replace(".",","):s}function he(s,r){return r==="en"||!/^-?\d+\.\d+(?![\d.])/.test(s)?s:s.replace(/(^|[^\d.])(\d+)\.(\d+)(?![\d.])/g,"$1$2,$3")}function xe(s,r,e){if(!r)return null;let t=r.values[s.index];if(t===void 0)return null;if(t===ke)return a(e,"not_available");if($e(s,t))return a(e,"no_sensor");if(Ce(s,t))return a(e,"setting_off");if(s.values){let i=s.values[t];return i?z(i,e):r.fault?.index===s.index?r.fault.text:t}let n=nt(t,e);return s.unit?`${n} ${s.unit}`:n}function mr(s,r){let e=t=>t.split(" (")[0].trim().toLowerCase();return!s||e(s)===e(r)}function le(s,r){for(let e of s.messages??[s.message]){let t=r[e];if(t)return t}return null}function fr(s,r){let e=new Map,t=[];for(let n of s)if(n.reason==="device_absent"){let i=n.key.split("/")[0];e.set(i,(e.get(i)??0)+1)}else t.push(`${n.key}: ${a(r,`reason_${n.reason}`)}`);for(let[n,i]of e)t.push(a(r,"absent_circuit",{circuit:n,n:i}));return t}function nn(s,r){let e=r?.values[s.index];if(e===void 0||e===""||e===ke||Ce(s,e))return"";let t=s.writable?.options;if(t){let n=t.find(i=>i.name===e);return n?String(n.raw):""}return Number.isNaN(Number(e))?"":e}function rt(s){return s.read?!s.entity_id&&!s.passive?"not_listened":"waiting":"not_loaded"}var ki=3;function br(s,r,e=()=>!1){let t=i=>le(i,r)===null&&rt(i)!=="waiting"&&!(i.writable?.offered&&!i.edited_on)&&!e(i),n=s.filter(t);return n.length<ki||n.length===s.length?{shown:s,folded:[]}:{shown:s.filter(i=>!t(i)),folded:n}}function vr(s,r){let e=Math.max(0,Math.round(s));return e<90?a(r,"seconds_ago",{n:e}):e<90*60?a(r,"minutes_ago",{n:Math.round(e/60)}):e<36*3600?a(r,"hours_ago",{n:Math.round(e/3600)}):a(r,"days_ago",{n:Math.round(e/86400)})}function te(s,r){return new Intl.NumberFormat(be(r),{maximumFractionDigits:3,useGrouping:!1}).format(s).replace("-","\u2212")}function wr(s,r,e){if(!s||s.min==null&&s.max==null)return"";let t=i=>i==null?"\u2026":te(i,e),n=`${t(s.min)} \u2026 ${t(s.max)}${r?` ${r}`:""}`;return s.step?`${n} (${te(s.step,e)})`:n}function rn(s,r="en"){return s.values||s.writable?.options?"":wr(s.range,s.unit,r)}var yr=3,Xt=15;function We(s){let r=s.trim();if(r===""||r==="-")return{ranges:[]};let e=[];for(let t of r.split(",")){let n=/^\s*(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\s*$/.exec(t);if(!n)return{error:"day_format"};let[i,o,l,u]=n.slice(1).map(Number),d=i*60+o,h=l*60+u;if([o,u].some(p=>p%Xt)||d>1440||h>1440||o>45||u>45)return{error:"day_quarter"};if(d>=h)return{error:"day_order"};e.push([d,h])}if(e.length>yr)return{error:"day_too_many"};e.sort((t,n)=>t[0]-n[0]);for(let t=1;t<e.length;t++)if(e[t][0]<e[t-1][1])return{error:"day_overlap"};return{ranges:e}}function je(s){let r=Math.floor(s/60),e=s%60;return`${String(r).padStart(2,"0")}:${String(e).padStart(2,"0")}`}function Me(s){return s.length?s.map(([r,e])=>`${je(r)}-${je(e)}`).join(", "):"-"}function kt(s,r){let e=i=>Math.round(Math.min(1,Math.max(0,i))*1440/Xt)*Xt,t=Math.min(e(s),e(r)),n=Math.max(e(s),e(r));return n===t&&(n=Math.min(1440,t+60)),[t,n]}function kr(s,r,e){let[t,n]=kt(r,e),i=[];for(let[l,u]of s)l<=n&&u>=t?(t=Math.min(t,l),n=Math.max(n,u)):i.push([l,u]);let o=[...i,[t,n]].sort((l,u)=>l[0]-u[0]);return o.length>yr?null:o}function hr(s){let[r,e]=s.split(":").map(t=>Number(t));return r*60+(e||0)}function $r(s){return s.map(([r,e])=>{let t=hr(r),n=hr(e);return{left:t/1440*100,width:Math.max(0,n-t)/1440*100,text:`${r}-${e}`}})}function $t(s){let r=[],e=(t,n)=>{for(let i of s.filter(o=>o.parent===t))r.push([i,n]),e(i.id,n+1)};e("",0);for(let t of s)r.some(([n])=>n.id===t.id)||r.push([t,0]);return r}function st(s,r,e){let t=[];for(let n of s.devices){let i=new Map(n.menus.map(d=>[d.id,d])),o=d=>{let h=[];for(let p=i.get(d);p;p=i.get(p.parent))h.unshift(z(p.label,e));return h.join(" \u203A ")},l=new Map($t(n.menus).map(([d],h)=>[d.id,h])),u=n.rows.filter(d=>d.kind==="setting").sort((d,h)=>(l.get(d.menu)??999)-(l.get(h.menu)??999));for(let d of u){let h=le(d,r),p=h?.values[d.index],_,f=d.values?"":d.unit??"";p!==void 0&&($e(d,p)||Ce(d,p))?(_=xe(d,h,e),f=""):p===void 0?_=a(e,rt(d)):p===ke?_=a(e,"not_available"):_=d.values&&z(d.values[p],e)||p;let w=d.values||d.writable?.options,S=d.writable?.minimum!=null?{min:d.writable.minimum,max:d.writable.maximum,step:d.writable.step}:d.range,v=(d.writable?.options??[]).map(C=>z(C.label,e)),j=v.length?d.type==="TTQ"?`${v[0]} \u2026 ${v[v.length-1]}`:v.join(", "):d.values?Object.values(d.values).map(C=>z(C,e)).join(", "):"";t.push({key:d.key,raw:p===void 0||p===ke?null:p,device:z(n.label,e),menu:o(d.menu),label:z(d.label,e),value:_,unit:f,range:w?j:wr(S,null,e),writable:d.writable?a(e,d.writable.risk):a(e,"read_only"),code:ln(d),scheme:[...new Set((d.vendor_codes??[]).map(C=>tn(C,e)))].join(", ")})}}return t}var xr=["device","menu","label","value","unit","range","writable","code","scheme"],pr=["menu","label","code","value","unit","range","writable"];function $i(s){return xr.map(r=>a(s,`col_${r}`))}function Sr(s,r){return sn([$i(r),...s.map(e=>xr.map(t=>e[t]))],r)}function sn(s,r){let e=r==="en"?",":";",t=n=>n.includes(e)||/["\n\r]/.test(n)?`"${n.replace(/"/g,'""')}"`:n;return"\uFEFF"+s.map(n=>n.map(t).join(e)).join(`\r
`)+`\r
`}function ye(s){return s.replace(/[&<>"']/g,r=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[r])}function Rr(s,r,e){let t=[...new Set(s.map(o=>o.device))],n=pr.map(o=>a(r,`col_${o}`)),i=t.map(o=>{let l=s.filter(h=>h.device===o),u=[...new Set(l.flatMap(h=>h.scheme?h.scheme.split(", "):[]))],d=u.length?`<p>${ye(a(r,"report_codes",{schemes:u.join(", ")}))}</p>`:"";return`<section><h2>${ye(o)}</h2><table><thead><tr>${n.map(h=>`<th>${ye(h)}</th>`).join("")}</tr></thead><tbody>${l.map(h=>`<tr>${pr.map(p=>`<td>${ye(h[p])}</td>`).join("")}</tr>`).join("")}</tbody></table>${d}</section>`});return`<!doctype html><html lang="${r}"><head><meta charset="utf-8"><title>${ye(e.title)}</title>
<style>
@page{size:A4;margin:15mm 12mm}
body{font:10pt system-ui,sans-serif;margin:16px;color:#000;background:#fff}
h1{font-size:15pt;margin:0 0 4px}h2{font-size:12pt;margin:16px 0 6px}p{margin:0 0 8px;color:#333}
table{border-collapse:collapse;width:100%;table-layout:auto}
th,td{border:1px solid #999;padding:4px 7px;text-align:left;vertical-align:top;overflow-wrap:anywhere}
th{background:#eee}thead{display:table-header-group}tfoot{display:table-footer-group}
tr,td,th{break-inside:avoid;page-break-inside:avoid}
@media print{body{margin:0}h2{break-after:avoid;page-break-after:avoid}th{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body><h1>${ye(e.title)}</h1><p>${ye(e.subtitle)}</p>${i.join("")}
<p>${ye(a(r,"report_no_factory"))}</p></body></html>`}function xt(s,r){if(s.queued===0)return a(r,"read_nothing");let e=a(r,s.queued===1?"read_queued_one":"read_queued_n",{n:s.queued,s:s.seconds});if(s.ahead===0)return e;let t=s.wait>=90?Math.round(s.wait/60):0,n=t?a(r,"about_min",{n:t}):a(r,"about_s",{n:s.wait});return`${e} ${a(r,s.first_pass?"read_after_first_pass":"read_after_queue",{n:s.ahead,wait:n})}`}function Tr(s){return s.getHours()*60+s.getMinutes()}function Er(s){return(s.getDay()+6)%7+1}function _r(s,r){return s>=90?a(r,"about_min",{n:Math.round(s/60)}):a(r,"about_s",{n:s})}function zr(s,r){if(s.queued===0)return a(r,"read_nothing");let e=a(r,s.queued===1?"read_price_one":"read_price_n",{n:s.queued,time:_r(s.seconds,r)});return s.ahead===0?e:`${e} ${a(r,s.first_pass?"read_after_first_pass":"read_after_queue",{n:s.ahead,wait:_r(s.wait,r)})}`}function on(s,r){let e=s.not_read!==void 0,t=s.stopped?a(r,"job_stopped",{done:s.done,total:s.total,stopped:s.stopped}):s.ended?a(r,e?"bridge_job_done":"job_done",{read:s.read,total:s.total}):a(r,"job_running",{done:s.done,total:s.total,read:s.read});return s.no_answer&&(t+=` ${a(r,"bridge_no_answer",{n:s.no_answer})}`),t}function Ar(s,r,e){if(s.not_read===void 0)return[];if(s.not_read===null){let t=s.done-s.read-(s.no_answer??0);return s.ended&&t>0?[a(e,"bridge_unexplained",{n:t})]:[]}return s.not_read.map(t=>{let n=`bridge_reason_${t.reason}`,i=ae.en[n]?a(e,n):[t.reason,t.detail].filter(Boolean).join(": ");return`${r(t.key)??t.key}: ${i}`})}function an(s,r){let e=new Map(r.filter(o=>!!o&&!o.blocked).map(o=>[o.entity_id,o])),t=[],n=[],i=0;for(let[o,l]of Object.entries(s)){let u=e.get(o);!u||u.enabled===l||(l?t.push(o):(n.push(o),u.default&&(i+=1)))}return{enable:t.sort(),disable:n.sort(),defaultsOff:i}}function St(s,r,e){let t={...s};for(let n of r)!n||n.blocked||(n.enabled===e?delete t[n.entity_id]:t[n.entity_id]=e);return t}function tt(s){return s.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function en(s){return s.replace(/\s+/g,"").toLowerCase()}function jr(s,r,e){if(s==null)return"-";if(!r)return String(s);let t=z(r.label,e);return r.codes===String(s)?`${s} \u2013 ${t}`:`${s} (${r.codes} \u2013 ${t})`}function ln(s){return(s.vendor_codes??[]).map(r=>r.code).join(", ")}function tn(s,r){let e=z(s.scheme_label,r)||s.scheme;return s.document?a(r,"code_title",{scheme:e,document:s.document}):e}function Cr(s,r){let e=s.vendor_codes??[],t=[...new Set(e.map(n=>tn(n,r)))];return t.length===1?t[0]:e.map(n=>`${n.code}: ${tn(n,r)}`).join(`
`)}function dn(s,r){if(!r)return s;let e=n=>en(n.vendor_codes?.[0]?.code??""),t=r==="asc"?1:-1;return s.map((n,i)=>({row:n,i,k:e(n)})).sort((n,i)=>!n.k||!i.k?(n.k?0:1)-(i.k?0:1)||n.i-i.i:t*n.k.localeCompare(i.k,"en",{numeric:!0})||n.i-i.i).map(n=>n.row)}var xi=/^[a-z]{1,2}\s*\d+$/;function Mr(s,r,e,t,n){if(e==="writable"&&(!s.writable||s.edited_on)||e==="followed"&&!s.listened&&!s.follow?.enabled||e==="unread"&&le(s,t)!==null)return!1;let i=tt(r).trim().split(/\s+/).filter(Boolean);if(!i.length)return!0;let o=(s.vendor_codes??[]).map(d=>en(tt(d.code))),l=en(tt(r));if(xi.test(tt(r).trim()))return o.includes(l);if(o.some(d=>d.includes(l)))return!0;let u=tt([z(s.label,n),z(s.description,n),s.key,s.message,s.writable?.register??"",...(s.vendor_codes??[]).map(d=>d.code)].join(" "));return i.every(d=>u.includes(d))}function Dr(s,r){let e=z(s.label,r)||s.key,t=z(s.device,r),n=s.day?` \u2014 ${(re[r]??re.en)[s.day-1]??s.day}`:"";return{what:`${t?`${t} \u2014 `:""}${e}${n}`,change:s.before===null?he(s.after,r):`${he(s.before,r)} \u2192 ${he(s.after,r)}`,read_back:he(s.read_back??"\u2014",r),result:s.result_text,frames:s.frames.join(", ")||"\u2014",user:s.user??"\u2014"}}function De(s,r){let e=()=>{window.customElements.get(s)||window.customElements.define(s,r)},t=window.customElements.whenDefined?.("home-assistant");e(),t?.then(e).catch(()=>{})}var it=class extends ee{constructor(){super(),this.language="en",this.unread="",this.today=0,this.now=-1,this.caption=""}render(){let r=this.language,e=re[r]??re.en,t=this.now>=0?this.now:(()=>{let i=new Date;return i.getHours()*60+i.getMinutes()})(),n=Math.min(100,Math.max(0,t/1440*100));return c`<table>
      ${this.caption?c`<caption class="visually-hidden">${this.caption}</caption>`:g}
      <thead>
        <tr>
          <th scope="col"><span class="visually-hidden">${a(r,"programs")}</span></th>
          <td class="scale" aria-hidden="true">
            ${[0,6,12,18,24].map(i=>c`<span style="left:${i/24*100}%">${i}</span>`)}
          </td>
        </tr>
      </thead>
      <tbody>
        ${e.map((i,o)=>{let l=this.days?.[String(o+1)],u=l==null?this.unread||a(r,"day_unread"):l.length?l.map(([d,h])=>`${d}-${h}`).join(", "):a(r,"day_none");return c`<tr class=${this.today===o+1?"today":""}>
            <th scope="row">${i}</th>
            <td>
              <div class="day" aria-hidden="true">
                ${(l??[]).length?$r(l).map(d=>c`<span class="bar" style="left:${d.left}%;width:${d.width}%"></span>`):g}
                ${this.today===o+1?c`<span class="now-line" style="left:${n}%"></span>`:g}
              </div>
              <div class="day-text">${u}</div>
            </td>
          </tr>`})}
      </tbody>
    </table>`}};it.properties={days:{attribute:!1},language:{type:String},unread:{type:String},today:{type:Number},now:{type:Number},caption:{type:String}},it.styles=ue`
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
  `;De("weishaupt-week-grid",it);var Lr=["boiler","oil_boiler","system","hot_water","circuit","room"],Pr=[{kind:"boiler",slot:"phase",key:/^manager_boiler(\d+)status_operatingphase$/,per:"number"},{kind:"boiler",slot:"flame",key:/^manager_boiler(\d+)status_flame$/,per:"number"},{kind:"boiler",slot:"load",key:/^manager_boiler(\d+)power_currentload$/,per:"number"},{kind:"boiler",slot:"load",key:/^manager_boiler(\d+)status_load$/,per:"number"},{kind:"boiler",slot:"supply",key:/^manager_boiler(\d+)status_supplytemp$/,per:"number"},{kind:"boiler",slot:"load",key:/^boiler_operation_load$/,per:"place"},{kind:"boiler",slot:"supply",key:/^boiler_supplytemp$/,per:"place"},{kind:"boiler",slot:"phase",key:/^gas_boiler_a_status_operatingphase$/,per:"device"},{kind:"boiler",slot:"flame",key:/^gas_boiler_a_status_flame$/,per:"device"},{kind:"boiler",slot:"load",key:/^gas_boiler_a_status_load$/,per:"device"},{kind:"boiler",slot:"supply",key:/^gas_boiler_a_status_supplytemp$/,per:"device"},{kind:"oil_boiler",slot:"phase",key:/^oil_boiler_status_operatingphase$/,per:"one"},{kind:"oil_boiler",slot:"phase",key:/^oil_boiler_operatingphaseregister$/,per:"one"},{kind:"oil_boiler",slot:"flame",key:/^oil_boiler_status_flame$/,per:"one"},{kind:"oil_boiler",slot:"flame",key:/^oil_boiler_flamesignal$/,per:"one"},{kind:"oil_boiler",slot:"load",key:/^oil_boiler_load$/,per:"one"},{kind:"oil_boiler",slot:"load",key:/^oil_boiler_status_load$/,per:"one"},{kind:"oil_boiler",slot:"supply",key:/^oil_boiler_supplytemp$/,per:"one"},{kind:"oil_boiler",slot:"supply",key:/^oil_boiler_status_supplytemp$/,per:"one"},{kind:"system",slot:"outside",key:/^manager_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^manager_status_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^system_kastatus_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^gas_boiler_a_status_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^oil_boiler_outsidetemp$/,per:"one",fitted:!0},{kind:"system",slot:"outside",key:/^oil_boiler_status_outsidetemp$/,per:"one",fitted:!0},{kind:"system",slot:"phase",key:/^manager_status_operatingphase$/,per:"one"},{kind:"system",slot:"phase",key:/^system_kastatus_operatingphase$/,per:"one"},{kind:"system",slot:"demand",key:/^manager_status_boilerdemand$/,per:"one"},{kind:"system",slot:"demand",key:/^system_kastatus_flame$/,per:"one"},{kind:"system",slot:"load",key:/^manager_status_load$/,per:"one"},{kind:"system",slot:"load",key:/^system_kastatus_load$/,per:"one"},{kind:"system",slot:"supply",key:/^manager_decoupletemp$/,per:"one"},{kind:"system",slot:"supply",key:/^manager_status_decoupletemp$/,per:"one"},{kind:"system",slot:"supply",key:/^system_kastatus_supplytemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^manager_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^manager_status_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^system_kastatus_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^oil_boiler_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^gas_boiler_a_status_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw_set",key:/^manager_dhwsetvalue$/,per:"one"},{kind:"circuit",slot:"supply",key:/^module_supplyhctemp$/,per:"device"},{kind:"circuit",slot:"supply_set",key:/^module_supplyhcsettemp$/,per:"device"},{kind:"circuit",slot:"pump",key:/^module_mixerpump$/,per:"device"},{kind:"room",slot:"room",key:/^room_roomtemp$/,per:"device"},{kind:"room",slot:"supply_set",key:/^room_supplyhcsettemp$/,per:"device"}],Se=new Set(["unknown","unavailable",""]);function de(s){let r=/^(?:boiler(\d+)|(?:oil-boiler|gas-boiler-a(?:-early)?)(?:-(\d+))?)$/.exec(s??"");return r?Number(r[1]??r[2]??1):null}function qe(s,r){let e=r?s.devices?.[r]?.identifiers?.find(([t])=>t==="weishaupt"):void 0;return e?e[1].slice(e[1].indexOf("_")+1):null}function Or(s,r){let e=r?s.devices?.[r]?.identifiers?.find(([t])=>t==="weishaupt"):void 0;return e?e[1].split("_")[0]:null}function Rt(s){let r=new Map;for(let[e,t]of Object.entries(s.devices??{})){let n=Or(s,e);if(!n)continue;let i=t.identifiers?.some(([o,l])=>o==="weishaupt"&&l===n);(i||!r.has(n))&&r.set(n,i?t.name_by_user??t.name??n:n)}return[...r].map(([e,t])=>({entry_id:e,name:t})).sort((e,t)=>e.name.localeCompare(t.name)||e.entry_id.localeCompare(t.entry_id))}function cn(s,r){return new Set(Object.values(s.entities??{}).filter(e=>e.platform==="weishaupt"&&Or(s,e.device_id)===r).map(e=>e.entity_id))}function Si(s,r){return Object.values(s.entities??{}).filter(e=>e.platform==="weishaupt"&&e.translation_key&&s.states[e.entity_id]).filter(e=>!r||r.has(e.entity_id)).sort((e,t)=>e.entity_id.localeCompare(t.entity_id)).map(e=>[e,s.states[e.entity_id]])}function Nr(s,r,e,t){let n=new Map,i={...s.states};for(let o of r){let l=le(o,e),u=l?.values[o.index];if(!(u===void 0||u===""||u===ke||$e(o,u)))for(let d of new Set([o.entity_id,o.follow?.entity_id])){if(!d||i[d]?.state!=="unavailable")continue;let h=l.fault?.index===o.index?{fault_code:l.fault.code,fault:l.fault.text}:{};i[d]={state:u,attributes:{...i[d].attributes,...h}},n.set(d,xe(o,l,t))}}return{hass:{...s,states:i},last:n}}function ot(s,r){let e=new Map,t=new Map,n=Si(s,r);for(let[h,p]of n)Pr.forEach((_,f)=>{let w=_.key.exec(h.translation_key);if(!w||_.fitted&&p.state==="unknown")return;let S=_.kind==="oil_boiler"||_.kind==="boiler"&&_.per!=="number"?de(qe(s,h.device_id)):null;if(_.per==="place"&&S===null)return;let v=_.per==="number"?w[1]:S!==null&&(S>1||_.per==="place")?String(S):null,j=v!==null?`boiler${v}`:_.per==="device"?h.device_id??h.entity_id:_.kind,C=e.get(j)??{kind:v!==null?"boiler":_.kind,id:j,n:v,device_id:v!==null?null:h.device_id??null,facts:[]};e.set(j,C);let P=`${j}|${_.slot}`,K=t.get(P),H=C.facts.find(y=>y.slot===_.slot),O=!Se.has(p.state),x=H!==void 0&&!Se.has(H.state.state);(K===void 0||(f<K?O||!x:O&&!x))&&(t.set(P,f),C.facts=[...C.facts.filter(y=>y.slot!==_.slot),{slot:_.slot,entity_id:h.entity_id,state:p}])});let i=(h,p)=>Pr.findIndex(_=>_.kind===h.kind&&_.slot===p),o=h=>{let p=h.n===null&&h.device_id?s.devices?.[h.device_id]:void 0;return p?.name_by_user??p?.name??""},l=(h,p)=>h.localeCompare(p,void 0,{numeric:!0}),u=[...e.values()].map(h=>({...h,facts:[...h.facts].sort((p,_)=>i(h,p.slot)-i(h,_.slot))})).sort((h,p)=>Lr.indexOf(h.kind)-Lr.indexOf(p.kind)||l(o(h),o(p))||l(h.id,p.id)),d=zi(n,s);return{units:u,faults:d,faults_known:d.length>0||n.some(([h,p])=>Ei(h)&&!Se.has(p.state))}}var Hr={manager_errorstatus:"manager",oil_boiler_errorstatus:"oil-boiler",room_errorstatus:null},Ri=/^(manager_errorstatus|oil_boiler_errorstatus|room_errorstatus|manager_boiler\d+status_error|manager_status_error|system_kastatus_error)$/,Ti=/^(?:manager_boiler(\d+)|manager|system_ka|gas_boiler_a|oil_boiler)_?status_operatingphase$/;function Ei(s){return Ri.test(s.translation_key)}function zi(s,r){let e=[];for(let[l,u]of s){let d=l.translation_key,h={entity_id:l.entity_id,device_id:l.device_id??null},p=u.attributes.fault??null;if(d in Hr){if(Se.has(u.state)||Number(u.state)===0)continue;let w=u.attributes.fault_code??u.state,v=(d==="oil_boiler_errorstatus"&&r?qe(r,l.device_id):null)??Hr[d];e.push({fault:{...h,device:v,code:w,text:p},about:de(v)??v,from:"code",echo:!1});continue}let _=Ti.exec(d);if(_){let w=u.attributes.fault_code;if(!w)continue;let S=d==="manager_status_operatingphase"||d==="system_kastatus_operatingphase",v=_[1]?`boiler${_[1]}`:d==="manager_status_operatingphase"?"manager":S?null:(r?qe(r,l.device_id):null)??(d.startsWith("oil")?"oil-boiler":"gas-boiler-a");e.push({fault:{...h,device:v,code:w,text:p},about:de(v)??v??"broadcast",from:"phase",echo:S});continue}let f=/^manager_boiler(\d+)status_error$/.exec(d);if(f&&u.state==="on")e.push({fault:{...h,device:`boiler${f[1]}`,code:null,text:null},about:Number(f[1]),from:"bit",echo:!1});else if((d==="manager_status_error"||d==="system_kastatus_error")&&u.state==="on"){let w=d==="manager_status_error"?"manager":null;e.push({fault:{...h,device:w,code:null,text:null},about:w??"broadcast",from:"bit",echo:!0})}}let t=new Set(e.filter(l=>l.from!=="bit"&&l.about!==null).map(l=>l.about)),n=l=>/\d+/.exec(l.code??"")?.[0],i=new Set(e.filter(l=>typeof l.about=="number").map(l=>n(l.fault)).filter(Boolean)),o=l=>typeof l.about!="number"&&i.has(n(l.fault));return e.filter(l=>l.from==="code"?!o(l):l.from==="bit"?!t.has(l.about):!e.some(u=>u!==l&&n(u.fault)===n(l.fault)&&(u.from==="code"?l.echo||u.about===l.about:u.from==="phase"&&l.echo&&!u.echo))).map(l=>l.fault)}function Fr(s,r){let e=r.filter(t=>de(t.device)===Number(s.n??1));return e.find(t=>t.code!==null)??e[0]}function ce(s,r){if(!r||Se.has(r.state))return"\u2014";let e=s.formatEntityState?.(r);if(e)return e;let t=r.attributes.unit_of_measurement;return t?`${r.state} ${t}`:r.state}function Pe(s,r){let e=r.state.attributes.friendly_name??r.entity_id,t=s.entities?.[r.entity_id],n=t?.device_id?s.devices?.[t.device_id]:void 0,i=n?n.name_by_user??n.name??"":"",l=(i&&e.startsWith(`${i} `)?e.slice(i.length+1):e).split(" \u2013 ");return l[l.length-1]}function Tt(s,r,e){let t=r.find(u=>u.rows.some(d=>d.entity_id===s.entity_id)),n=de(s.device),o=r.find(u=>u.id===s.device)??(n===null?void 0:r.find(u=>de(u.id)===n))??t;if(!o)return null;if(e.some(u=>u.device===o.id))return{device:o.id,faults:!0,menu:null};let l=o.rows.find(u=>u.entity_id===s.entity_id);return{device:o.id,faults:!1,menu:l?.menu??o.menus[0]?.id??null}}function Et(s,r,e){if(r.kind==="boiler"&&r.n===null){let t=r.device_id?s.devices?.[r.device_id]:void 0;return t?.name_by_user??t?.name??a(e,"ov_boiler",{n:""}).trim()}if(r.kind==="boiler")return a(e,"ov_boiler",{n:r.n??""});if(r.kind==="circuit"||r.kind==="room"){let t=r.device_id?s.devices?.[r.device_id]:void 0;return t?.name_by_user??t?.name??a(e,r.kind==="circuit"?"ov_circuit":"ov_room")}return a(e,`ov_${r.kind}`)}var un=s=>s!==null&&!Se.has(s.state.state),Le=(s,r)=>s?.facts.find(e=>e.slot===r)??null;function Ai(s){let r=Le(s,"flame")?.state.state;if(r!==void 0&&!Se.has(r))return r==="on"||r==="1";let e=Le(s,"load")?.state.state;return e===void 0||Se.has(e)||!Number.isFinite(Number(e))?null:Number(e)>0}function zt(s,r){let e=d=>{let h=/^(module|room)(\d+)$/.exec(qe(s,d.device_id)??"");return h?Number(h[2])*2+(h[1]==="module"?1:0):1/0},t=(d,h)=>d===h?0:d-h,n=r.find(d=>d.kind==="system"),i=r.find(d=>d.kind==="hot_water"),o=r.filter(d=>d.kind==="boiler"||d.kind==="oil_boiler").sort((d,h)=>t(Number(d.n??1),Number(h.n??1))).map(d=>({unit:d,running:Ai(d)})),l=[Le(n,"supply"),o.length===1?Le(o[0].unit,"supply"):null],u=l.find(un)??l.find(d=>d!==null)??null;return{boilers:o,circuits:r.filter(d=>d.kind==="circuit"||d.kind==="room").sort((d,h)=>t(e(d),e(h))),outside:Le(n,"outside"),supply:u,dhw:Le(i,"dhw"),dhw_set:Le(i,"dhw_set"),rest:(n?.facts??[]).filter(d=>d.slot!=="outside"&&d.slot!=="supply")}}var at=["none","low_loss_header","plate_exchanger"],pn=["radiator","floor"],_n=["boilers_flow","boilers_return","circuits_flow","circuits_return","hot_water"],hn=new Set(["unknown","unavailable",""]);function pe(s){if(!s||hn.has(s.state.state))return null;let r=s.state.state;return r==="on"||r==="off"?r==="on":Number.isFinite(Number(r))?Number(r)>0:null}function gn(s,r){let e=Object.values(s.entities??{}).filter(x=>x.platform==="weishaupt"&&x.translation_key&&s.states[x.entity_id]).filter(x=>!r||r.has(x.entity_id)).sort((x,R)=>x.entity_id.localeCompare(R.entity_id)).map(x=>[x,s.states[x.entity_id]]),t=new Map,n=x=>{let R=x.device_id??"";return t.has(R)||t.set(R,qe(s,x.device_id)),t.get(R)??null},i=(x,R)=>{let y=null;for(let M of x)for(let[I,G]of e){if(I.translation_key!==M||R&&!R(n(I)))continue;let V={slot:M,entity_id:I.entity_id,state:G};if(!hn.has(G.state))return V;y=y??V}return y},o=x=>x&&x.state.state!=="unknown"?x:null,l=ot(s,r),u=zt(s,l.units),d=(x,R)=>x.facts.find(y=>y.slot===R)??null,h=u.boilers.map(({unit:x,running:R})=>{let y=Number(x.n??1),M=I=>de(I)===y;return{unit:x,place:y,running:R,phase:d(x,"phase"),load:d(x,"load"),supply:d(x,"supply"),ret:o(i(["boiler_returntemp","boiler_temperatures_returntemp","oil_boiler_returntemp"],M)),pump:i(["boiler_operation_pumpspeed"],M)??i([`manager_boiler${y}status_pump`])??i(["gas_boiler_a_status_pump"],M)}}),p=new Map;for(let[x]of e){let R=/^(module|room)(\d+)$/.exec(n(x)??"");if(!R||!x.device_id)continue;let y=p.get(Number(R[2]))??{};p.set(Number(R[2]),{...y,[R[1]]:y[R[1]]??x.device_id})}let _=e.some(([x])=>x.translation_key.startsWith("manager_hcmode_"));_&&!p.get(1)?.module&&p.set(1,{...p.get(1)});let f=[...p].sort(([x],[R])=>x-R).map(([x,R])=>{let y=V=>b=>V?M(V,b):null,M=(V,b)=>{let T=null;for(let $ of b){let D=e.find(([A])=>A.translation_key===$&&A.device_id===V);if(!D)continue;let E={slot:$,entity_id:D[0].entity_id,state:D[1]};if(!hn.has(D[1].state))return E;T=T??E}return T},I=y(R.module),G=y(R.room);if(R.module){let V=o(I(["module_supplyhctemp","module_hcmode_supplyhctemp"]));return{n:x,by:"module",device_id:R.module,mixed:V!==null,supply:V,pump:I(["module_hcmode_pump","module_mixerpump"]),opening:I(["module_mixeropening","module_hcmode_valveopening"]),closing:I(["module_mixerclosing","module_hcmode_valveclosing"]),supply_set:I(["module_supplyhcsettemp","module_hcmode_supplyhcsettemp"]),room:o(I(["module_hcmode_roomtemp"]))}}if(x===1&&_){let V=o(i(["manager_hcmode_supplyhctemp"]));return{n:x,by:"manager",device_id:null,mixed:V!==null,supply:V,pump:i(["manager_hcmode_pump"]),opening:V?i(["manager_hcmode_valveopening"]):null,closing:V?i(["manager_hcmode_valveclosing"]):null,supply_set:i(["manager_hcmode_supplyhcsettemp"])??G(["room_supplyhcsettemp"]),room:o(i(["manager_hcmode_roomtemp"]))??o(G(["room_roomtemp"]))}}return{n:x,by:"room",device_id:R.room??null,mixed:!1,supply:null,pump:null,opening:null,closing:null,supply_set:G(["room_supplyhcsettemp"]),room:o(G(["room_roomtemp"]))}}),w=i(["boiler_installerparameters8_pumpcontrolmode"])?.state.state,S=o(i(["manager_plateexchangerprimarytemp"])),v=o(i(["manager_decoupletemp","manager_status_decoupletemp"]))??o(i(["boiler_hydraulicseparatortemp"])),j=w==="plate_heat_exchanger"?"plate_exchanger":w==="low_loss_header"?"low_loss_header":S?"plate_exchanger":v?"low_loss_header":"none",P=(x=>i([x])?.state.state)("manager_outputvafunction")==="dhwpump",K=u.dhw&&u.dhw.state.state!=="unknown"?{temp:u.dhw,set:u.dhw_set,pump:(P?i(["manager_outputvastate"]):null)??i(["manager_status_dhwload","system_kastatus_dhwpump"])}:null,H=(x,R,y)=>{let M=i(R);return M?{key:x,state:M,use:y?i([y]):null,place:null}:null},O=[H("mfa1",["manager_outputmfa1state"],"manager_outputmfa1function"),H("mfa2",["manager_outputmfa2state"],"manager_outputmfa2function"),P&&K?null:H("va",["manager_outputvastate"],"manager_outputvafunction"),H("circulation",["manager_status_circpump","system_kastatus_circpump"])].filter(x=>x!==null);return{boilers:h,separation:j,outputs:O,sensors:{primary:S,header:v},primary:j==="plate_exchanger"?S:null,secondary:j==="none"?null:v,circuits:f,water:K,outside:u.outside,demand:i(["manager_heatdemandtemp","manager_status_heatdemandtemp"]),faults:l.faults,away:l.units.length>0&&l.units.every(x=>x.facts.every(R=>R.state.state==="unavailable"))}}function Wr(s){let r=pe(s.opening),e=pe(s.closing);return r===null&&e===null?null:r?"opening":e?"closing":"idle"}function qr(s,r={}){let e=at.includes(r.separation)?r.separation:s.separation,t=s.circuits.flatMap(o=>{let l=r.circuits?.[String(o.n)];if(!l||typeof l!="object")return[o];if(l.hidden===!0)return[];let u=typeof l.name=="string"&&l.name.trim()?l.name.trim():void 0;return[{...o,name:u,emitter:pn.includes(l.emitter)?l.emitter:void 0}]}),n=r.hot_water?.hidden===!0?null:s.water,i=s.outputs.map(o=>{let l=r.outputs?.[o.key];if(!l||typeof l!="object")return o;let u=_n.includes(l.place)&&(l.place!=="hot_water"||n)?l.place:null;return{...o,place:u,name:typeof l.name=="string"&&l.name.trim()?l.name.trim():void 0}});return{...s,separation:e,circuits:t,water:n,outputs:i,primary:e==="plate_exchanger"?s.sensors.primary:null,secondary:e==="none"?null:s.sensors.header}}var Ie="weishaupt-flow-card",Ir="weishaupt-flow-card-editor",W=300,ji=96,Ci={mfa1:"MFA 1",mfa2:"MFA 2",va:"VA",circulation:""},Be=(s,r)=>s.outputs.filter(e=>e.place===`${r}_flow`||e.place===`${r}_return`),mn=s=>{let r=s.filter(e=>e.place.endsWith("_flow")).length;return Math.max(r,s.length-r)},Vr=s=>!["unknown","unavailable",""].includes(s.state.state),fn=s=>s.water?s.outputs.filter(r=>r.place==="hot_water"):[];function Br(s,r){let e=r?196:158,t=s.boilers.length,n=s.circuits.length+(s.water?1:0),i=s.separation==="none"?0:ji,o=64,l=r?136:62,u=o+t*e-e/2+(i?r?34:10:0),d=r&&i?44:0,h=mn(Be(s,"boilers")),p=mn(Be(s,"circuits")),_=u+(h?h*l-d:0)+i/2,f=i?_+i/2+(r?10:44):_,w=p?p*l-d:0,S=f+w+e/2,v=fn(s).length?r?80:44:0,j=S+Math.max(n-1,0)*e+(n?(r?176:156)+v:t?0:60)+(n?0:w),C=r?78:44,P=C+W+(r?60:34);return{step:e,gap:i,first:o,slot:l,spare:d,sourceEnd:u,userStart:f,separation:_,firstUser:S,end:j,top:C,width:r?j:P,height:r?P:j}}var lt=class extends ee{setConfig(r){if(!r||typeof r!="object")throw new Error("Invalid configuration");if(r.installation!=null&&typeof r.installation!="string")throw new Error("installation: an entry id");if(r.separation!=null&&!at.includes(r.separation))throw new Error(`separation: ${at.join(", ")}`);for(let e of["hot_water","circuits","outputs"])if(r[e]!=null&&(typeof r[e]!="object"||Array.isArray(r[e])))throw new Error(`${e}: a mapping`);this._config={...r}}getCardSize(){return 8}getGridOptions(){return{columns:"full",min_columns:6}}static getStubConfig(){return{type:`custom:${Ie}`}}static getConfigElement(){return document.createElement(Ir)}connectedCallback(){super.connectedCallback(),!(typeof ResizeObserver>"u")&&(this._observer=new ResizeObserver(r=>{let e=Math.round(r[0].contentRect.width);e!==this._width&&(this._width=e)}),this._observer.observe(this))}disconnectedCallback(){super.disconnectedCallback(),this._observer?.disconnect()}_open(r){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:r},bubbles:!0,composed:!0}))}render(){let r=Ae(this.hass?.language),e=this._config??{type:Ie},t=e.title||a(r,"flow_card_name");if(!this.hass)return this.embedded?c``:c`<div class="card"><h2>${t}</h2></div>`;let n=qr(gn(this.hass,this.only??(e.installation?cn(this.hass,e.installation):void 0)),e),i=!n.boilers.length&&!n.circuits.length&&!n.water,o=!!e.installation&&!Rt(this.hass).some(h=>h.entry_id===e.installation),l=Be(n,"boilers").length+Be(n,"circuits").length+fn(n).length,u=(this._width??0)>=Br(n,!0).width*(l?.75:.8),d=h=>{let p=this.hass.entities?.[h],_=p?.device_id?this.hass.devices?.[p.device_id]:void 0;return _?.name_by_user??_?.name??h};if(this.embedded&&(i||n.away))return c``;if(this.embedded){let h=this._unfolded??u;return c`<details class="embedded" ?open=${h}>
        <summary @click=${_=>{_.preventDefault(),this._unfolded=!h}}>${t}</summary>
        ${h?this._body(n,u,r):g}
      </details>`}return c`<div class="card">
      <h2>${t}</h2>
      ${n.faults.length?c`<div class="faults" role="alert">
            ${n.faults.map(h=>c`<button class="fault" @click=${()=>this._open(h.entity_id)}>
                ${a(r,"fault_banner",{device:d(h.entity_id),fault:h.text??h.code??a(r,"ov_fault_bit")})}
              </button>`)}
          </div>`:g}
      ${n.away?c`<p class="message away" role="status">${a(r,"inst_card_unavailable")}</p>`:g}
      ${i?c`<p class="message">${a(r,o?"inst_card_gone":"inst_card_empty")}</p>`:this._body(n,u,r)}
    </div>`}_body(r,e,t){let n=r.boilers.filter(o=>o.running).length,i=(o,l)=>l?c`<span>${o} <button class="value" @click=${()=>this._open(l.entity_id)}>${ce(this.hass,l.state)}</button></span>`:g;return c`<p class="mode">
          ${r.boilers.length>1&&!this.embedded?c`<span>${a(t,"flow_boilers")} <b>${a(t,"ov_running_of",{n,total:r.boilers.length})}</b></span>`:g}
          ${i(a(t,"ov_flow_set"),r.demand)} ${e||this.embedded?g:i(a(t,"ov_outside"),r.outside)}
        </p>
        ${this._drawing(r,e,t)}
        <p class="legend">
          <span><i class="supply"></i>${a(t,"flow_supply")}</span> <span><i class="return"></i>${a(t,"flow_return")}</span>
          ${r.water?c`<span><i class="dhw"></i>${a(t,"ov_hot_water")}</span>`:g}
          <span><i class="idle"></i>${a(t,"flow_legend_idle")}</span>
        </p>`}_drawing(r,e,t){let n=Br(r,e),i=(b,T)=>e?[b,n.top+T]:[n.top+T,b],o=[],l=[],u=[],d=b=>"M"+b.map(([T,$])=>i(T,$).join(" ")).join(" L"),h=(b,T,$)=>{o.push(F`<path d=${d(b)} class="pipe ${T} ${$===!1?"idle":""}"></path>`),$&&o.push(F`<path d=${d(b)} class="moving"></path>`)},p=(b,T,$,D,E="start")=>{u.push(F`<text x=${b} y=${T} class=${D} text-anchor=${E}>${$}</text>`)},_=(b,T,$,D="start",E)=>{if(!$)return;let A=E??ce(this.hass,$.state),q=B=>{B.key!=="Enter"&&B.key!==" "||(B.preventDefault(),this._open($.entity_id))};u.push(F`<text x=${b} y=${T} class="v" text-anchor=${D} tabindex="0" role="button"
        aria-label="${Pe(this.hass,$)}: ${A}" @click=${()=>this._open($.entity_id)} @keydown=${q}>${A}</text>`)},f=(b,T,$,D="above")=>{let[E,A]=i(b,T),q=$.filter(B=>B.note!==void 0||B.fact);q.forEach((B,m)=>{let L=e?17:0,U=e?5+m*17:D==="below"?26+m*16:-21-(q.length-1-m)*16;B.note!==void 0?p(E+L,A+U,B.note,"s",e?"start":"middle"):_(E+L,A+U,B.fact,e?"start":"middle",B.words)})},w=(b,T=18)=>b.length>T?`${b.slice(0,T-1)}\u2026`:b,S=(b,T,$,D,E=!1)=>{let[A,q]=i(b,T),L=e===E?D?0:180:D?90:-90;l.push(F`<g transform="translate(${A} ${q}) rotate(${L})" class=${$?"":"idle"}>
        <circle r="13" class="sym"></circle><path d="M-6 -8 L9 0 L-6 8 Z" class="line ${$?"on":""}"></path></g>`)},v=(b,T,$)=>{let[D,E]=i(b,T);l.push(F`<g transform="translate(${D} ${E}) rotate(${e?0:90})">
        <path d="M-9 -12 L9 -12 L0 0 Z M-9 12 L9 12 L0 0 Z M12 -9 L12 9 L0 0 Z" class="sym"></path>
        <circle cx="-17" cy="0" r="6.5" class="sym ${$==="opening"||$==="closing"?"on":""}"></circle>
        <path d="M-10.5 0 L0 0" class="line"></path></g>`)},j=(b,T)=>{let[$,D]=i(b,T);l.push(F`<circle cx=${$} cy=${D} r="4.5" class="dot"></circle>`)},C=r.boilers.some(b=>b.running),P=pe(r.water?.pump??null),K=r.circuits.some(b=>pe(b.pump))||!!P,H=r.circuits.length+(r.water?1:0),O=n.first+(r.boilers.length-1)*n.step,x=n.firstUser+(H-1)*n.step,R=Be(r,"boilers"),y=Be(r,"circuits"),M=H?x:n.userStart+mn(y)*n.slot,I=(b,T,$)=>{h([[b,0],[T,0]],"supply",$),h([[b,W],[T,W]],"return",$)};n.gap?((r.boilers.length||R.length)&&I(n.first,n.separation-n.gap/2,C),(H||y.length)&&I(n.separation+n.gap/2,M,K)):H||y.length?I(n.first,M,C||K):(r.boilers.length>1||R.length)&&I(n.first,R.length?n.separation:O,C);let G=b=>w(b.name||(b.use&&Vr(b.use)?ce(this.hass,b.use.state):"")||(b.key==="circulation"?a(t,"flow_circulation"):Ci[b.key]),17),V=(b,T)=>{let $=b.place.endsWith("_flow"),D=$?0:W;S(T,D,pe(b.state),$,!0);let[E,A]=i(T,D);e?(p(E,A+($?35:-42),G(b),"n","middle"),_(E,A+($?53:-24),b.state,"middle")):(p(E+($?22:-22),A-3,G(b),"n",$?"start":"end"),_(E+($?22:-22),A+15,b.state,$?"start":"end"))};for(let[b,T]of[[R,n.sourceEnd-n.spare],[y,n.userStart]])for(let $ of["_flow","_return"])b.filter(D=>D.place.endsWith($)).forEach((D,E)=>V(D,T+(E+.5)*n.slot));if(n.gap){let[b,T]=i(n.separation-30,-22),[$,D]=i(n.separation+30,W+22),E=Math.min(b,$),A=Math.min(T,D),q=Math.abs($-b),B=Math.abs(D-T);if(l.push(F`<rect x=${E} y=${A} width=${q} height=${B} rx="5" class="sym"></rect>`),r.separation==="plate_exchanger"){l.push(F`<path d=${e?`M${E+q} ${A} L${E} ${A+B}`:`M${E} ${A} L${E+q} ${A+B}`} class="line"></path>`);for(let me=1;me<16;me++){let Oe=me/16;l.push(F`<path class="thin" d=${e?`M${E} ${A+B*Oe} h${q*(1-Oe)}`:`M${E+q*Oe} ${A} v${B*Oe}`}></path>`)}}let m=a(t,r.separation==="plate_exchanger"?"flow_plate_exchanger":"flow_low_loss_header"),L=n.separation-n.gap/2-6,U=n.separation+n.gap/2+6,[Z,ne]=i(L,0),[se,_e]=i(U,0);r.primary&&j(L,0),r.secondary&&j(U,0);let ge=r.primary?a(t,"flow_secondary"):"";e?(_(Z+4,ne-30,r.primary,"end"),r.primary&&p(Z+4,ne-14,a(t,"flow_primary"),"s","end"),_(se-4,_e-30,r.secondary),r.secondary&&ge&&p(se-4,_e-14,ge,"s"),p(i(n.separation,0)[0],i(0,W+44)[1],m,"n","middle")):(_(Z+16,ne-12,r.primary),r.primary&&p(Z+16,ne+4,a(t,"flow_primary"),"s"),_(se+16,_e+12,r.secondary),r.secondary&&ge&&p(se+16,_e+28,ge,"s"),p(i(0,W/2)[0],i(n.separation,0)[1]+5,m,"n halo","middle"))}if(r.boilers.forEach((b,T)=>{let $=n.first+T*n.step,D=b.running;h([[$,W],[$,W*.4]],"return",D),h([[$,W*.4],[$,0]],"supply",D);let[E,A]=i($,W*.5);l.push(F`<rect x=${E-34} y=${A-32} width="68" height="64" rx="7" class="sym"></rect>
        <path d="M${E-20} ${A+18} h40" class="line"></path>
        <path d="M${E} ${A-20} c9 10 12 14 12 21 a12 12 0 0 1 -24 0 c0 -5 3 -8 6 -11 c1 5 3 6 5 6 c2 -4 1 -10 1 -16 z"
          class=${D?"fire":"line"}></path>`),f($,W*.14,[{fact:b.supply},{note:b.supply?a(t,"flow_supply"):void 0}]);let q=w(Et(this.hass,b.unit,t)),B=b.phase?w(ce(this.hass,b.phase.state),21):"";e?(p(E+42,A-16,q,"n"),_(E+42,A+3,b.load),B&&p(E+42,A+19,B,"s")):(p(E,A-42,q,"n","middle"),_(E,A+50,b.load,"middle"),B&&p(E,A+65,B,"s","middle")),b.pump&&(S($,W*.76,pe(b.pump),!1),f($,W*.76,[{fact:b.pump}])),f($,e?W*.89:W*.87,[{fact:b.ret},{note:b.ret?a(t,"flow_return"):void 0}],"below")}),r.circuits.forEach((b,T)=>{let $=n.firstUser+T*n.step,D=pe(b.pump);h([[$,0],[$,W*.62]],"supply",D),h([[$,W*.62],[$,W]],"return",D);let E=Wr(b);b.mixed&&v($,W*.13,E),b.pump&&S($,W*.29,D,!0),b.supply&&j($,W*.43);let[A,q]=i($,W*.67);l.push(F`<rect x=${A-24} y=${q-16} width="48" height="32" rx="4" class="sym"></rect>
        ${b.emitter==="floor"?F`<path d="M${A-17} ${q-9} h34 v6 h-34 v6 h34 v6 h-34" class="thin"></path>`:[-2,-1,0,1,2].map(se=>F`<path d="M${A+se*8} ${q-10} v20" class="thin"></path>`)}`);let B=b.device_id?this.hass.devices?.[b.device_id]:void 0,m=w(b.name??B?.name_by_user??a(t,"flow_circuit",{n:b.n})),L=a(t,b.mixed?"flow_mixed":"flow_direct"),U={fact:b.supply_set,words:b.supply_set?a(t,"ov_set",{value:ce(this.hass,b.supply_set.state)}):void 0},Z=b.room?`${a(t,"ov_room_temp")} ${ce(this.hass,b.room.state)}`:void 0,ne={fact:E?b.opening??b.closing:null,words:E?a(t,`flow_valve_${E}`):void 0};if(b.mixed&&e&&f($,W*.13,[ne]),f($,W*.29,[{fact:b.pump}],"below"),f($,e?W*.43:W*.45,[{fact:b.supply},U]),e)p(A+32,q-6,m,"n"),p(A+32,q+10,L,"s"),_(A+32,q+28,b.room,"start",Z);else{let[se]=i($,14);ne.fact?(p(se,q-54,`${m} \xB7`,"n"),_(se+(m.length+2)*7.2,q-54,ne.fact,"start",ne.words)):p(se,q-54,`${m} \xB7 ${L}`,"n"),_(A,q+34,b.room,"middle",Z)}}),r.water){let b=n.firstUser+r.circuits.length*n.step;h([[b,0],[b,W*.62]],"dhw",P),h([[b,W*.62],[b,W]],"return",P),r.water.pump&&(S(b,W*.22,P,!0),f(b,W*.22,[{fact:r.water.pump}],"below"));let[T,$]=i(b,W*.62);l.push(F`<rect x=${T-36} y=${$-42} width="72" height="84" rx="26" class="sym tank"></rect>
        <path d="M${T-36} ${$-2} h72" class="thin"></path>`),_(T,$-12,r.water.temp,"middle"),_(T,$+16,r.water.set,"middle");let D=fn(r)[0];if(D){let E=b+(e?36:42),A=b+(e?96:84);h([[E,W*.52],[A,W*.52],[A,W*.72],[E,W*.72]],"dhw",pe(D.state)),S(A,W*.62,pe(D.state),!0),f(A,W*.62,[{note:G(D)},{fact:D.state}],"below")}e&&!D?p(T+45,$-6,a(t,"ov_hot_water"),"n"):e?p(T+12,$-50,a(t,"ov_hot_water"),"n"):p(T,$-50,a(t,"ov_hot_water"),"n","middle")}if(e&&r.outside){let b=n.width-150,T=22;l.push(F`<path d="M${b} ${T+4} l12 -11 l12 11 M${b+3} ${T+2} v12 h18 v-12" class="line"></path>`),_(b+32,T+6,r.outside),p(b+32,T+21,a(t,"ov_outside"),"s")}return c`<svg viewBox="0 0 ${n.width} ${n.height}" role="group" aria-label=${a(t,"flow_card_name")}
      style="max-width:${e?Math.round(n.width*1.15):520}px">${o}${l}${u}</svg>`}};lt.properties={hass:{attribute:!1},only:{attribute:!1},embedded:{type:Boolean},_config:{state:!0},_width:{state:!0},_unfolded:{state:!0}},lt.styles=ue`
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
  `;var dt=class extends ee{setConfig(r){this._config=r}willUpdate(){this._titles||!this.hass||Rt(this.hass).length<2||(this._titles={},this.hass.callWS({type:"config_entries/get",domain:"weishaupt"}).then(r=>{this._titles=Object.fromEntries(r.map(e=>[e.entry_id,e.title]))}).catch(()=>{}))}_change(r){let e={...this._config,...r};for(let t of Object.keys(e))e[t]===void 0&&delete e[t];this._config=e,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this._config},bubbles:!0,composed:!0}))}_fix(r,e,t){let n={...this._config[r]??{}},i={...n[e]??{},...t};for(let o of Object.keys(i))(i[o]===void 0||i[o]===""||i[o]===!1)&&delete i[o];Object.keys(i).length?n[e]=i:delete n[e],this._change({[r]:Object.keys(n).length?n:void 0})}render(){let r=Ae(this.hass?.language),e=this._config??{type:`custom:${Ie}`},t=Rt(this.hass??{devices:{}}),n=this.hass?gn(this.hass,e.installation?cn(this.hass,e.installation):void 0):null,i=d=>d.target.value,o=d=>a(r,d==="plate_exchanger"?"flow_plate_exchanger":d==="low_loss_header"?"flow_low_loss_header":"flow_none"),l=d=>d?c` <span class="fixed">${a(r,"flow_ed_corrected")}</span>`:g,u=!!n?.water&&e.hot_water?.hidden!==!0;return c`<div class="editor">
      <label
        >${a(r,"card_editor_title")}
        <input type="text" .value=${e.title??""}
          @input=${d=>this._change({title:i(d)||void 0})} />
      </label>
      ${t.length>1||e.installation?c`<label
            >${a(r,"installation")}
            <select @change=${d=>this._change({installation:i(d)||void 0})}>
              <option value="" ?selected=${!e.installation}>${a(r,"inst_card_every")}</option>
              ${t.map(d=>c`<option value=${d.entry_id} ?selected=${d.entry_id===e.installation}>
                ${this._titles?.[d.entry_id]??d.name}</option>`)}
              ${e.installation&&!t.some(d=>d.entry_id===e.installation)?c`<option value=${e.installation} selected>${e.installation}</option>`:g}
            </select></label
          >`:g}
      <p>${a(r,"flow_card_editor_note")}</p>
      ${n?c`<label
              ><span>${a(r,"flow_ed_separation")}${l(!!e.separation)}</span>
              <select class="separation" @change=${d=>this._change({separation:i(d)||void 0})}>
                <option value="" ?selected=${!e.separation}>${a(r,"flow_ed_detected",{value:o(n.separation)})}</option>
                ${at.map(d=>c`<option value=${d} ?selected=${d===e.separation}>${o(d)}</option>`)}
              </select></label
            >
            ${n.circuits.length||n.water?c`<fieldset>
                  <legend>${a(r,"flow_ed_circuits")}</legend>
                  ${n.circuits.map(d=>{let h=String(d.n),p=e.circuits?.[h]??{},_=d.device_id?this.hass.devices?.[d.device_id]:void 0;return c`<div class="item">
                      <b>${a(r,"flow_circuit",{n:d.n})} · ${a(r,d.mixed?"flow_mixed":"flow_direct")}${l(Object.keys(p).length>0)}</b>
                      <label
                        >${a(r,"flow_ed_name")}
                        <input type="text" .value=${p.name??""} placeholder=${_?.name_by_user??a(r,"flow_circuit",{n:d.n})}
                          @input=${f=>this._fix("circuits",h,{name:i(f)})} />
                      </label>
                      <label
                        >${a(r,"flow_ed_emitter")}
                        <select @change=${f=>this._fix("circuits",h,{emitter:i(f)})}>
                          <option value="" ?selected=${!p.emitter}>${a(r,"flow_emitter_unknown")}</option>
                          ${pn.map(f=>c`<option value=${f} ?selected=${f===p.emitter}>${a(r,`flow_emitter_${f}`)}</option>`)}
                        </select>
                      </label>
                      <label class="check"
                        ><input type="checkbox" .checked=${p.hidden===!0}
                          @change=${f=>this._fix("circuits",h,{hidden:f.target.checked})} />
                        ${a(r,"flow_ed_hidden")}</label
                      >
                    </div>`})}
                  ${n.water?c`<div class="item">
                        <b>${a(r,"ov_hot_water")}${l(e.hot_water?.hidden===!0)}</b>
                        <label class="check"
                          ><input type="checkbox" .checked=${e.hot_water?.hidden===!0}
                            @change=${d=>this._change({hot_water:d.target.checked?{hidden:!0}:void 0})} />
                          ${a(r,"flow_ed_hidden")}</label
                        >
                      </div>`:g}
                </fieldset>`:g}
            ${n.outputs.length?c`<fieldset>
                  <legend>${a(r,"flow_ed_outputs")}</legend>
                  <p>${a(r,"flow_ed_outputs_note")}</p>
                  ${n.outputs.map(d=>{let h=e.outputs?.[d.key]??{},p=d.use&&Vr(d.use)?ce(this.hass,d.use.state):"";return c`<div class="item">
                      <b>${Pe(this.hass,d.state)}${l(!!h.place)}</b>
                      ${p?c`<span class="hint">${a(r,"flow_ed_set_to",{value:p})}</span>`:g}
                      <label
                        >${a(r,"flow_ed_place")}
                        <select @change=${_=>this._fix("outputs",d.key,{place:i(_)})}>
                          <option value="" ?selected=${!h.place}>${a(r,"flow_place_none")}</option>
                          ${_n.filter(_=>_!=="hot_water"||u||h.place===_).map(_=>c`<option value=${_} ?selected=${_===h.place}>${a(r,`flow_place_${_}`)}</option>`)}
                        </select>
                      </label>
                      <label
                        >${a(r,"flow_ed_name")}
                        <input type="text" .value=${h.name??""} placeholder=${p}
                          @input=${_=>this._fix("outputs",d.key,{name:i(_)})} />
                      </label>
                    </div>`})}
                </fieldset>`:g}`:g}
    </div>`}};dt.properties={hass:{attribute:!1},_config:{state:!0},_titles:{state:!0}},dt.styles=ue`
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
  `;De(Ie,lt);De(Ir,dt);var At=window;At.customCards=At.customCards??[];if(!At.customCards.some(s=>s.type===Ie)){let s=Ae(navigator.language);At.customCards.push({type:Ie,name:a(s,"flow_card_name"),description:a(s,"flow_card_description")})}var Mi="https://github.com/aghulas/weishaupt-ebus/issues/new",Di="field-check.yml",Zr=5,Li=6e3;function bn(s,r,e){return r.filter(t=>t.level==="display"||t.level==="user"||e&&t.level==="installer").flatMap(t=>{let n=s.devices.find(o=>o.id===t.device),i=t.rows.map(o=>n?.rows.find(l=>l.key===o));return n&&i.length&&i.every(o=>o)?[{question:t,device:n,rows:i}]:[]})}var Pi=s=>s.key.slice(s.key.lastIndexOf("/")+1);function Jr(s,r,e){let{question:t,device:n,rows:i}=s;return i.map((o,l)=>{let u={row:o,device:z(n.label,"en"),typed:(r[l]??"").trim(),question:t.id};if(!e||!u.typed)return{...u,answer:null,verdict:"not_shown",weak:null};let d=Pi(o),h={divide:t.divide[d],step:t.step[d]},p=e.reads.map(_=>({..._,raw:_.raws?.[d]??null}));return{...u,answer:{...e,key:o.key,reads:p},verdict:wn(o,u.typed,p,h),weak:yn(o,p,h.divide),scale:h}})}function Qr(s){return s.some(r=>r.verdict==="moved"||r.verdict==="no_answer")?"retry":s.some(r=>r.verdict==="not_comparable"||r.weak&&r.verdict==="same")?"weak":"done"}function vn(s,r){let e=s.rows.filter(n=>n.read&&!n.passive),t=n=>{let i=n.compare?.level;return i==="display"||i==="user"||r&&i==="installer"};return[...e.filter(n=>n.experimental&&t(n)),...e.filter(n=>!n.experimental)]}function Hi(s){let r=/^\s*([+\-\u2212]?\s*\d+)(?:[.,](\d+))?\s*(?:[^\d\s.,:/-][^\d]*)?$/.exec(s);if(!r)return null;let e=r[1].replace(/\s/g,"").replace("\u2212","-");return{value:Number(r[2]?`${e}.${r[2]}`:e),decimals:r[2]?.length??0}}var Ur=s=>s.trim().toLowerCase().replace(/\s+/g," ");function Kr(s){let r=/^\s*(\d{1,2})[:.h](\d{2})(?::\d{2})?\s*$/.exec(s);return r?Number(r[1])*60+Number(r[2]):null}function Gr(s,r,e){return[r,...Object.values(s.values?.[r]??{})].some(n=>n!==void 0&&Ur(n)===Ur(e))}function wn(s,r,e,t={}){let n=e.map(w=>w.raw);if(n.length===0||n.some(w=>w===null))return"no_answer";let i=n;if(!t.divide&&i.some(w=>Gr(s,w,r)))return"same";let o=i.every(w=>w===i[0])?"different":"moved";if(s.values)return Object.keys(s.values).some(w=>Gr(s,w,r))?o:"not_comparable";let[l,u]=[Kr(r),i.map(Kr)];if(i.some(w=>w.includes(":")))return l===null||u.some(w=>w===null)?"not_comparable":u.includes(l)?"same":o;let d=i.map(w=>t.divide?Math.floor(Number(w)/t.divide):Number(w)),h=Hi(r);if(!h||i.some(w=>w.trim()==="")||d.some(w=>!Number.isFinite(w)))return"not_comparable";let p=10**-h.decimals,_=t.step?t.step-1:0;return h.value>Math.min(...d)-p+1e-9&&h.value<Math.max(...d)+_+p-1e-9?"same":o}function yn(s,r,e=1){let t=r.map(n=>n.raw).filter(n=>n!==null);return t.length===0?null:t.every(n=>n===ke||$e(s,n)||Ce(s,n))?"no_value":s.values?"one_state":t.every(n=>n.trim()!==""&&(e>1?Math.floor(Number(n)/e):Number(n))===0)?"zero":null}function kn(s,r,e){if(r.raw===null)return"\u2014";let t=[];return t[s.index]=r.raw,xe(s,{values:t},e)??nt(r.raw,e)}function $n(s,r){let e=z(s.label,r),t=s.vendor_codes?.map(i=>i.code)??[],n=[...new Set(t.length?t:s.compare?.code?[s.compare.code]:[])].filter(i=>{let o=i.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");return!new RegExp(`(?:^|[^\\w.])${o}(?!\\w|[.]\\w)`,"i").test(e)});return n.length?`${e} (${n.join(", ")})`:e}var jt=s=>s.replace(/[`|\r\n]+/g," ").trim();function Oi(s){let{row:r,answer:e}=s,n=`- ${[s.question,r.experimental].filter(Boolean).map(h=>`${h} `).join("")}\`${r.key}\` ${jt($n(r,"en"))}, ${jt(s.device)}`;if(s.verdict==="not_shown")return[`${n}: not found on the display`];let i=(e?.reads??[]).map(h=>h.raw===null?"failed":`${jt(kn(r,h,"en"))}${h.answer?` [${h.answer}]`:""}`),{divide:o,step:l}=s.scale??{},u=`${o?`, shown divided by ${o}`:""}${l?`, read in steps of ${l}`:""}`,d=s.weak&&s.verdict!=="not_comparable"?`, weak: ${{zero:"zero",no_value:"no value",one_state:"one state seen"}[s.weak]}`:"";return[`${n}: display \`${jt(s.typed)}\`, read ${i.join(" then ")||"-"}${u}: **${s.verdict.replace("_"," ")}**${d}`,...e?.telegram?[`  request \`${e.telegram}\`, ${e.reads[0]?.at??"?"}`]:[]]}function Ni({answer:s}){if(!s)return[];let r=s.device,e=Object.entries(s.versions).map(([t,n])=>`${t.replace("_"," ")} ${n}`).join(", ");return[...r?[`- ${s.address} ${r.manufacturer??"?"} "${r.ident??""}" SW ${r.software??"?"} HW ${r.hardware??"?"}`]:[],...e?[`- ${e}`]:[]]}function xn(s){return{device:[...new Set(s.map(r=>r.device))].join(", "),lines:s.flatMap(Oi),about:[...new Set(s.flatMap(Ni))]}}function Yr(s){let r=[...new Set(s.flatMap(t=>t.about))],e=t=>/ SW \S+ HW /.test(t);return[...r.filter(e),...r.filter(t=>!e(t))].join(`
`)}var Xr=s=>s.flatMap(r=>r.lines).join(`
`);function es(s){return[Xr(s),Yr(s)].filter(Boolean).join(`

`)}function ts(s){let r=n=>`${Mi}?${new URLSearchParams({template:Di,title:`Field check: ${[...new Set(n.map(i=>i.device))].join(", ").slice(0,120)}`,devices:Yr(n),results:Xr(n)})}`,e=[],t=[];for(let n of s)t.length&&r([...t,n]).length>Li&&(e.push(r(t)),t=[]),t.push(n);return t.length?[...e,r(t)]:e}var ns=new Map,ct=class extends ee{constructor(){super();this._passed=new Set;this.language="en",this._device=this._key=this._typed="",this._installer=this._busy=!1,this._results=[],this._reset()}_reset(){this._questions={open:[],answered:[]},this._batch=this._answers=[],this._at=0,this._passed.clear()}willUpdate(e){e.has("tree")&&(e.get("tree")?.entry_id!==this.tree.entry_id&&(this._results=ns.get(this.tree.entry_id)??[],this._device=this._key=this._typed="",this._reset()),this._load("questions"))}async _load(e,t={}){let n=this.tree.entry_id;try{let i=await this.hass.callWS({type:`weishaupt/panel/${e}`,entry_id:n,...t});return n!==this.tree.entry_id||(this._questions=i,this._batch.length||this._more()),!0}catch{return!1}}_left(){return bn(this.tree,this._questions.open,this._installer).filter(e=>!this._passed.has(e.question.id))}_more(){this._batch=this._left().slice(0,Zr).map(e=>e.question.id),this._at=0,this._answers=[]}_next(e){this._passed.add(e),this._at+=1,this._answers=[]}async _answer(e,t){if(this._busy||t&&!this._answers.some(u=>u?.trim()))return;let{id:n}=e.question,i=t?await this._ask(e.rows[0].key):null;if(t&&!i)return;let o=Jr(e,this._answers,i);this._keep([...this._results.filter(u=>u.question!==n),...o]);let l=Qr(o);if(l==="retry"){this._answers=[];return}this._next(n),await this._load("question_answered",{question_id:n,weak:l==="weak",...xn(o)})||(this._error=a(this.language,"check_not_kept"))}_forget(e){this._keep(this._results.filter(t=>t.question!==e)),this._passed.delete(e),this._load("question_forget",{question_id:e})}_keep(e){this._results=e,this._copied=void 0,ns.set(this.tree.entry_id,e)}_add(e,t,n){let i={row:e,device:z(t.label,"en"),typed:this._typed.trim(),answer:n,verdict:n?wn(e,this._typed,n.reads):"not_shown",weak:n?yn(e,n.reads):null};this._keep([...this._results,i]),this._typed=""}async _read(e,t){if(this._busy||!this._typed.trim())return;let n=await this._ask(e.key);n&&this._add(e,t,n)}async _ask(e){this._busy=!0,this._error=void 0;try{return await this.hass.callWS({type:"weishaupt/panel/check",entry_id:this.tree.entry_id,key:e})}catch(t){let n=`check_${t?.code}`;return this._error=a(this.language,n in ae.en?n:"check_no_answer"),null}finally{this._busy=!1}}async _copy(e,t){try{await navigator.clipboard.writeText(e),this._copied=e,this._uncopied=void 0}catch{this._copied=void 0,this._uncopied=e;let n=t.closest(".send")?.querySelector("details"),i=n?.querySelector("pre");n?.setAttribute("open",""),i&&window.getSelection()?.setBaseAndExtent(i,0,i,i.childNodes.length)}}_name(e){return $n(e,this.language)}_where(e){let{what:t,menu:n}=e.compare??{};return t||n?c`<p class="where" lang="en">${t??""}${n?c` <span class="secondary">${n}</span>`:g}</p>`:g}_ofDefinitions(){let e=this.language,t=bn(this.tree,this._questions.open,this._installer),n=t.find(d=>d.question.id===this._batch[this._at]);if(!n){let d=this._left().length;return!d&&!this._questions.answered.length&&!this._passed.size?g:c`<section><h3>${a(e,"check_questions")}</h3>
        ${d?c`<p>${a(e,"check_pause",{n:d})}</p>
            <button type="button" @click=${()=>this._more()}>${a(e,"check_more")}</button>`:c`<p>${a(e,t.length?"check_none_now":"check_none_left")}</p>`}</section>`}let{question:i,device:o,rows:l}=n,u=l.length>1;return c`<section><h3>${a(e,"check_questions")}</h3>
      <p class="secondary">${a(e,"check_question_of",{n:this._at+1,m:this._batch.length})} · ${z(o.label,e)}</p>
      <p class="where">${z(i.ask,e)}</p>
      ${i.again?c`<p class="secondary">${a(e,"check_again")}</p>`:g}
      <form @submit=${d=>{d.preventDefault(),this._answer(n,!0)}}>
        ${l.map((d,h)=>c`<label>${u?z(d.label,e):a(e,"check_display")}
          <input type="text" maxlength="60" autocomplete="off" .value=${this._answers[h]??""} ?disabled=${this._busy}
            @input=${p=>{let _=[...this._answers];_[h]=p.target.value,this._answers=_}} />
        </label>`)}
        ${u?c`<p class="secondary wide">${a(e,"check_several")}</p>`:g}
        <button class="primary" type="submit" ?disabled=${this._busy||!this._answers.some(d=>d?.trim())}
          >${a(e,this._busy?"check_reading":"check_read")}</button>
        <button type="button" ?disabled=${this._busy} @click=${()=>this._answer(n,!1)}>${a(e,"check_not_shown_button")}</button>
        <button type="button" ?disabled=${this._busy} @click=${()=>{this._error=void 0,this._next(i.id)}}>${a(e,"check_later")}</button>
      </form></section>`}_question(e,t){let n=this.language,i=t.find(d=>d.key===this._key),o=d=>c`<option value=${d.key} ?selected=${d.key===this._key}>${this._name(d)}</option>`,[l,u]=[t.filter(d=>d.experimental),t.filter(d=>!d.experimental)];return c`<label>${a(n,"check_value")}
        <select ?disabled=${this._busy} @change=${d=>{this._key=d.target.value,this._typed="",this._error=void 0}}>
          <option value="" ?selected=${!i}>${a(n,"check_choose")}</option>
          ${l.length?c`<optgroup label=${a(n,"check_open")}>${l.map(o)}</optgroup>`:g}
          ${u.length?c`<optgroup label=${a(n,"check_known")}>${u.map(o)}</optgroup>`:g}
        </select></label>
      ${i?c`${this._where(i)}
        <form @submit=${d=>{d.preventDefault(),this._read(i,e)}}>
          <label>${a(n,"check_display")}
            <input type="text" maxlength="60" autocomplete="off" .value=${this._typed} ?disabled=${this._busy}
              @input=${d=>this._typed=d.target.value} />
          </label>
          <span>${i.unit??""}</span>
          <button class="primary" type="submit" ?disabled=${this._busy||!this._typed.trim()}>${a(n,this._busy?"check_reading":"check_read")}</button>
          <button type="button" ?disabled=${this._busy} @click=${()=>this._add(i,e,null)}>${a(n,"check_not_shown_button")}</button>
        </form>`:g}`}_list(){let e=this.language,t=[];for(let n of this._results){let i=t[t.length-1];i&&n.question&&i[0].question===n.question?i.push(n):t.push([n])}return c`<h3>${a(e,"check_results")}</h3>
      <ul aria-live="polite">${t.map(n=>c`<li>
        ${n.map(i=>c`<strong>${this._name(i.row)}</strong>
        ${i.answer?c`<div>${a(e,"check_pair",{typed:i.typed,read:i.answer.reads.map(o=>kn(i.row,o,e)).join(" \u2192 ")})}</div>
          ${i.scale?.divide?c`<div class="secondary">${a(e,"check_divided",{n:i.scale.divide})}</div>`:g}
          ${i.scale?.step?c`<div class="secondary">${a(e,"check_stepped",{n:i.scale.step})}</div>`:g}`:g}
        <div class=${`verdict ${i.verdict}`}>${a(e,`check_is_${i.verdict}`)}</div>
        ${i.verdict==="not_comparable"?c`<div class="secondary">${a(e,"check_by_hand")}</div>`:g}
        ${i.weak&&i.verdict==="same"?c`<div class="secondary">${a(e,`check_weak_${i.weak}`)}</div>`:g}`)}
        <button class="link" ?disabled=${this._busy} @click=${()=>n[0].question?this._forget(n[0].question):this._keep(this._results.filter(i=>i!==n[0]))}>${a(e,"check_remove")}</button>
      </li>`)}</ul>
      ${this._send(t.map(xn))}`}_earlier(){let e=this.language,t=new Set(this._results.map(i=>i.question)),n=this._questions.answered.filter(i=>!t.has(i.id));return n.length?c`<details class="earlier"><summary>${a(e,"check_earlier",{n:n.length})}</summary>
      <ul>${n.map(i=>c`<li>${i.ask?c`<div>${z(i.ask,e)}</div>`:g}<pre>${i.lines.join(`
`)}</pre>
        ${i.ask?c`<button class="link" ?disabled=${this._busy} @click=${()=>this._forget(i.id)}>${a(e,"check_ask_again")}</button>`:g}</li>`)}</ul>
      ${this._send(n)}</details>`:g}_send(e){let t=this.language,n=ts(e),i=es(e);return c`<div class="send"><p class="secondary">${a(t,"check_send_hint")}</p>
      <p class="actions">
        ${n.map((o,l)=>c`<a class="primary" href=${o} target="_blank" rel="noopener noreferrer"
          >${a(t,"check_issue")}${n.length>1?` ${l+1}/${n.length}`:""}</a>`)}
        <button type="button" @click=${o=>this._copy(i,o.currentTarget)}>${a(t,this._copied===i?"check_copied":"check_copy")}</button>
      </p>
      <p class="error" role="status">${this._uncopied===i?a(t,"check_copy_failed"):g}</p>
      <details><summary>${a(t,"check_text")}</summary><pre>${i}</pre></details></div>`}render(){let e=this.language,t=this.tree.devices.find(d=>d.id===this._device),n=this.tree.devices.filter(d=>vn(d,!0).length),i=this.tree.devices.some(d=>d.rows.some(h=>h.experimental)),o=i||this._questions.open.some(d=>d.level==="installer"),l=c`<label>${a(e,"check_device")}
            <select ?disabled=${this._busy} @change=${d=>{this._device=d.target.value,this._key=this._typed="",this._error=void 0}}>
              <option value="" ?selected=${!t}>${a(e,"check_choose")}</option>
              ${n.map(d=>c`<option value=${d.id} ?selected=${d.id===this._device}>${z(d.label,e)}</option>`)}
            </select></label>
          ${t?this._question(t,vn(t,this._installer)):g}`,u=this._ofDefinitions();return c`<h2>${a(e,"checks")}</h2>
      <p>${a(e,"checks_hint")}</p>
      ${this.tree.field_checks?c`${i?g:c`<p class="secondary">${a(e,"check_no_experimental")}</p>`}
          ${o?c`<label class="tick"><input type="checkbox" .checked=${this._installer} ?disabled=${this._busy}
            @change=${d=>{this._installer=d.target.checked,this._key="",this._more()}} />${a(e,"check_installer")}</label>`:g}
          ${u}
          ${this._error?c`<p class="error" role="alert">${this._error}</p>`:g}
          ${u===g?l:c`<details class="free"><summary>${a(e,"check_other")}</summary>${l}</details>`}`:c`<p class="error">${a(e,"check_bridge_too_old")}</p>`}
      ${this._results.length?this._list():g}
      ${this._earlier()}`}};ct.properties={hass:{attribute:!1},tree:{attribute:!1},language:{type:String},_device:{state:!0},_key:{state:!0},_typed:{state:!0},_installer:{state:!0},_busy:{state:!0},_error:{state:!0},_copied:{state:!0},_uncopied:{state:!0},_results:{state:!0},_questions:{state:!0},_batch:{state:!0},_at:{state:!0},_answers:{state:!0}},ct.styles=ue`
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
  `;De("weishaupt-checks",ct);var rs=`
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
`;var ss=`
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
`,is=`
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
`,os=`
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
${ss}    }
    @container (max-width: 600px) {
${is}    }
    /* A browser from before container queries (Safari 16, Chrome 105, Firefox 110): the lines on a phone, by the
     * width of the screen; on a tablet its tables scroll sideways. */
    @supports not (container-type: inline-size) {
      @media (max-width: 640px) {
${ss}${is}      }
    }
`;function as(s,r,e,t,n){return c`<h2>${a(s,"journal")}</h2>
    <p class="secondary">
      ${a(s,"journal_hint",{n:e})}
      <button class="link" @click=${t}>${a(s,"journal_refresh")}</button>
    </p>
    ${n?c`<p class="error" role="alert">${n}</p>`:g}
    ${r===void 0?n?g:c`<p class="secondary">${a(s,"loading")}</p>`:r.length===0?c`<p class="secondary">${a(s,"journal_empty")}</p>`:c`<div class="scroll">
            <table class="stack" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  ${["journal_time","journal_user","journal_what","journal_change","journal_read_back","journal_result","journal_frames"].map(i=>c`<th scope="col" role="columnheader">${a(s,i)}</th>`)}
                </tr>
              </thead>
              <tbody role="rowgroup">
                ${r.map(i=>{let o=Dr(i,s);return c`<tr role="row">
                    <td class="nowrap" role="cell" data-label=${a(s,"journal_time")}>${new Date(i.time*1e3).toLocaleString(be(s))}</td>
                    <td role="cell" data-label=${a(s,"journal_user")}>${o.user}</td>
                    <td role="cell" data-label=${a(s,"journal_what")}>${o.what}</td>
                    <td role="cell" data-label=${a(s,"journal_change")}>${o.change}</td>
                    <td role="cell" data-label=${a(s,"journal_read_back")}>${o.read_back}</td>
                    <td role="cell" data-label=${a(s,"journal_result")}>${o.result}</td>
                    <td role="cell" data-label=${a(s,"journal_frames")}><code>${o.frames}</code></td>
                  </tr>`})}
              </tbody>
            </table>
          </div>`}`}function ls(s,r,e){let t=s.definitions,n=l=>{if(!l.length)return c`${a(r,"none")}`;let u=c`<ul>${l.map(h=>c`<li><code>${h}</code></li>`)}</ul>`;if(l.length<=5)return u;let d=a(r,l.length===1?"items_count_one":"items_count",{n:l.length});return c`<details><summary>${d}</summary>${u}</details>`},i=s.writes,o=l=>{let u=`cap_${l.replace(/ /g,"_")}`;return a(r,"capability",{value:u in ae.en?a(r,u):l})};return c`<h2>${a(r,"definitions")}</h2>
    <dl>
      <dt>${a(r,"in_use")}</dt>
      <dd>
        ${t.version}${t.commit?c` <code>${t.commit.slice(0,7)}</code>`:g} —
        ${t.source==="bundled"?a(r,"source_bundled"):a(r,"source_file",{file:t.source})}
      </dd>
      <dt>${a(r,"ebusd")}</dt>
      <dd>
        ${s.ebusd.endpoint??"?"} · ${s.ebusd.version??"?"}${s.ebusd.own_address?` (${s.ebusd.own_address})`:""} ·
        ${o(s.ebusd.capability)} ·
        ${a(r,s.ebusd.mode==="follow"?"mode_follow":"mode_pinned",{n:s.ebusd.endpoints.length})}
      </dd>
      <dt>${a(r,"writes")}</dt>
      <dd>
        ${i?c`${a(r,e?"switch_on":"switch_off")} ·
            ${o(i.capability)} ·
            ${a(r,"per_hour",{n:i.writes_last_hour,max:i.max_per_hour})}`:a(r,"writes_off")}
      </dd>
      <dt>${a(r,"messages")}</dt>
      <dd>
        ${a(r,"readable",{usable:t.usable,readable:t.usable+t.not_usable.filter(l=>l.reason==="mismatch"||l.reason==="other").length})}
      </dd>
      <dt>${a(r,"not_usable")}</dt>
      <dd>${n(fr(t.not_usable,r))}</dd>
      <dt>${a(r,"refused")}</dt>
      <dd>${n(Object.entries(t.refused).map(([l,u])=>`${l}: ${u}`))}</dd>
      <dt>${a(r,"mismatches")}</dt>
      <dd>${n(t.mismatches.map(l=>`${l.key}: ${l.reason}${l.detail?` (${l.detail})`:""}`))}</dd>
      <dt>${a(r,"unknown_addresses")}</dt>
      <dd>${n(s.unknown_addresses)}</dd>
      <dt>${a(r,"named_from_metadata")}</dt>
      <dd>
        ${n(t.named_from_metadata.map(l=>l.disabled?`${l.entity_id} (${a(r,"disabled")})`:l.entity_id))}
      </dd>
      <dt>${a(r,"not_named")}</dt>
      <dd>${n(t.not_named)}</dd>
      ${i?c`<dt>${a(r,"read_only_settings")}</dt>
            <dd>${n(i.read_only.map(l=>`${l.key}: ${l.reason}`))}</dd>`:g}
    </dl>`}function ds(){return{_compare:void 0,_snapshots:void 0,_snapshotCache:{},_snapshotError:void 0,_deleting:void 0,_copy:void 0,_journal:void 0,_journalError:void 0,_faults:void 0,_editing:void 0,_draft:"",_rowResult:{},_weekDraft:{},_weekBase:{},_weekResult:{},_reads:{},_pending:{},_followNote:void 0,_dragPreview:void 0,_dragError:{},_logger:void 0,_loggerData:void 0,_loggerHover:void 0,_navOpen:!1,_unreadOpen:{}}}var Fi=3;function cs(s,r){let e=s?.[r];return e==null?null:Me(e.map(([t,n])=>[us(t),us(n)]))}function us(s){let[r,e]=s.split(":").map(Number);return r*60+(e||0)}function hs(s){return(s.split("/")[1]??s).replace(/_stored$/,"").replace(/\d+$/,"")}function Sn(s,r){let e=[];for(let t of s.devices)for(let n of t.programs)n.key===r.key||!n.writable||n.stored_only||n.edited_on||n.slots!==r.slots||hs(n.key)!==hs(r.key)||e.push({device:t.label,program:n});return e}function Ct(s,r){let e=[];for(let n=1;n<=7;n++){let i=String(n),o=cs(s,i);if(o===null)return null;let l=cs(r,i);e.push({day:i,before:l,after:o,changed:l!==o})}let t=e.filter(n=>n.changed).map(n=>n.day);return{days:e,changed:t,writes:t.length*Fi}}function ps(s,r,e){return s.writes<=Math.max(0,e-r)}function Rn(s){let r={};for(let e of s)e.raw!==null&&(r[e.key]={raw:e.raw,value:e.value,unit:e.unit});return r}function _s(s){return s?`${s.value}${s.unit?` ${s.unit}`:""}`:null}function gs(s,r,e){let t=new Map(e.map(o=>[o.key,o])),n=[...e.map(o=>o.key),...Object.keys(s).sort(),...Object.keys(r).sort()],i=[];for(let o of new Set(n)){let l=s[o],u=r[o];if(!l&&!u||l&&u&&l.raw===u.raw)continue;let d=t.get(o);i.push({key:o,device:d?.device??"",menu:d?.menu??"",label:d?.label??o,before:_s(l),after:_s(u)})}return i}var ms=["established","chart","assumed"],Wi=(s,r)=>ms.indexOf(s)>ms.indexOf(r)?s:r;function ut(s,r,e,t){let n=e-t,i=r<10?s.c0_below:s.c0_from;return e+i+r*(s.a*n+s.b*n*n+s.c*n*n*n)}var Mt=(s,[r,e])=>s>=r-1e-9&&s<=e+1e-9;function fs(s,r,e,t){if(s.chart.flow_max!=null&&t>s.chart.flow_max+1e-9)return null;let n=Mt(r,s.chart.slope)&&Mt(e,s.chart.x);return Mt(e,s.established.x)?Tn(s,r)?n?"chart":"assumed":"established":n?"chart":null}function Tn(s,r){return!Mt(r,s.established.slope)}function En(s,r,e,t=.25){let n=Math.min(s.established.x[0],s.chart.x[0]),i=Math.max(s.established.x[1],s.chart.x[1]),o=[],l=null,u=Math.ceil((i-n)/t);for(let d=0;d<=u;d++){let h=Math.min(n+d*t,i),p=ut(s,r,e,e-h),_={x:h,flow:p,support:fs(s,r,h,p)};if(l?.support&&_.support){let f=Wi(l.support,_.support),w=o[o.length-1],S=[e-l.x,l.flow],v=[e-h,p];w&&w.support===f&&w.points[w.points.length-1][0]===S[0]?w.points.push(v):o.push({support:f,points:[S,v]})}l=_}return o}function bs(s,r,e=.5){let t=s-r;return Math.abs(t)>e?t:null}function vs(s,r){return s<10!=r<10}function zn(s,r){let e=Math.floor(Math.min(...s)/r)*r,t=Math.ceil(Math.max(...s)/r)*r;t===e&&(t=e+r);let n=[];for(let i=e;i<=t+1e-9;i+=r)n.push(Math.round(i*10)/10);return{min:e,max:t,ticks:n}}function ws(s,r){let e=[],t=[];for(let n of["room_normal","room_setback","room_frost"]){if(!s.includes(n))continue;let i=r[n]??null;i===null?t.push(n):e.push([n,i])}return!e.some(([n])=>n!=="room_frost")&&r.room!=null&&e.unshift(["room",r.room]),{rooms:e,unread:t}}function ys(s){let r=s.some(e=>e!=="room_frost");return e=>!r||e!=="room_frost"}function ks(s,r,e){let t=s.points.filter(([n])=>n>=r-1e-9&&n<=e+1e-9);return t.length>1?{support:s.support,points:t}:null}var qi=10;function $s(s,r,e,t=.25){if(!(s.not_established??[]).includes("jump_slope_9_5_to_10")||r>qi+1e-9)return null;let n=(d,h)=>e+d+r*(s.a*h+s.b*h*h+s.c*h*h*h),i=Math.min(s.established.x[0],s.chart.x[0]),o=Math.max(s.established.x[1],s.chart.x[1]),l=[],u=Math.ceil((o-i)/t);for(let d=0;d<=u;d++){let h=Math.min(i+d*t,o),p=n(Math.min(s.c0_below,s.c0_from),h),_=n(Math.max(s.c0_below,s.c0_from),h);fs(s,r,h,_)!==null&&l.push([e-h,p,_])}return l.length>1?l:null}var An=["x_beyond_established","slope_scaling","jump_slope_9_5_to_10","changeover","flow_max"];function xs(s,r){let e=`curve_ne_${s}`;return r(e)?e:null}function Ss(s,r){return`/config/integrations/integration/${encodeURIComponent(s)}?config_entry=${encodeURIComponent(r)}`}function Rs(s,r){return!s||s.kioskMode||s.auth?.external?.config?.hasSidebar?!1:r===!0||s.dockedSidebar==="always_hidden"}var Bi=6,Ii=["boilers","circuits","installation"];function Ts(s){return s>Bi}function Vi(s){return/boiler/.test(s)?"boilers":/^(module|room)\d+$/.test(s)?"circuits":"installation"}function Es(s){if(!Ts(s.length))return[{group:null,devices:s}];let r=(e,t)=>(de(e.id)??0)-(de(t.id)??0)||e.id.localeCompare(t.id,"en",{numeric:!0});return Ii.map(e=>{let t=s.filter(n=>Vi(n.id)===e);return{group:e,devices:e==="installation"?t:t.sort(r)}}).filter(e=>e.devices.length)}function zs(s,r,e,t){return r===e||(s[r]??!Ts(t))}var As=s=>`weishaupt-nav:${s}`;function jn(s,r){try{let e=JSON.parse(s?.getItem(As(r))??"null");return!e||typeof e!="object"||Array.isArray(e)?{}:Object.fromEntries(Object.entries(e).filter(([,t])=>typeof t=="boolean"))}catch{return{}}}function js(s,r,e,t){try{s?.setItem(As(r),JSON.stringify({...jn(s,r),[e]:t}))}catch{}}function Cs(s){let r=[];for(let e of s??[]){let t=e.lu??e.lc,n=Number(e.s);t===void 0||e.s===""||!Number.isFinite(n)||r.push([t,n])}return r.sort((e,t)=>e[0]-t[0])}function Ms(s,r,e,t,n){if(!s.length||e<=r)return null;let i=s.map(([,f])=>f),o=Math.min(...i),l=Math.max(...i),u=1,d=f=>(Math.min(Math.max(f,r),e)-r)/(e-r)*t,h=f=>l===o?n/2:u+(1-(f-o)/(l-o))*(n-2*u),p=f=>Math.round(f*10)/10,_=`M${p(d(s[0][0]))},${p(h(s[0][1]))}`;for(let f=1;f<s.length;f++)_+=`H${p(d(s[f][0]))}V${p(h(s[f][1]))}`;return _+=`H${p(t)}`,{d:_,min:o,max:l}}function Ds(s,r){return`/history?entity_id=${encodeURIComponent(s.join(","))}&start_date=${encodeURIComponent(r.toISOString())}`}function Ui(s){return s.follow?s.follow.enabled&&!s.follow.blocked?s.follow.entity_id:null:s.entity_id}function Ki(s,r){let e=r.split(".")[0];if(e==="binary_sensor"||e==="switch")return!0;let t=Object.keys(s.values??{}).sort();return t.length===2&&t[0]==="off"&&t[1]==="on"}function Ps(s,r){let e=[],t=new Set;for(let n of s.rows){let i=Ui(n);if(!i||t.has(i))continue;let o=Ki(n,i);if(!o&&n.values||!o&&n.type.startsWith("HEX"))continue;t.add(i);let l=r?.states[i]?.attributes.unit_of_measurement;e.push({key:n.key,device:s.id,entity_id:i,label:n.label,unit:o?null:typeof l=="string"&&l?l:n.unit,onoff:o,absent:n.absent,absent_below:n.absent_below??null})}return e}var J=(...s)=>({any:s}),Mn=[{id:"gas_boiler",types:["boiler"],picks:[J("Temperatures/supplytemp"),J("Temperatures/returntemp"),J("Temperatures/fluegastemp"),J("Temperatures/outsidetemp"),J("Operation/load"),J("Operation/ionisation"),J("Operation/pumpspeed"),J("FanOperation/fanspeedset"),J("FanOperation/fanspeedactual")]},{id:"oil_boiler",types:["oil_boiler"],picks:[J("SensorValues/supplytemp"),J("SensorValues/returntemp"),J("SensorValues/fluegastemp"),J("SensorValues/combustionairtemp"),J("SensorValues/waterpressure"),J("SensorValues/combustionchamberpressure"),J("PumpLoad/value"),J("Status/load","Load/value"),...["flame","solenoidvalve1","solenoidvalve2","cutoff","heatingrelease","diverterheating","diverterdhw"].map(s=>({any:[`Status/${s}`],onoff:!0})),{any:["PumpStatus/value"],onoff:!0}]},{id:"heating_circuit",types:null,picks:[J("SupplyHCTemp/value"),J("SupplyHCSetTemp/value"),{any:["OutsideTemp/value"],elsewhere:!0},{any:["MixerPump/value"],onoff:!0}]}],Ls=s=>s.split("/").slice(1).join("/"),Cn=["manager","system","room"];function Dn(s,r,e,t,n=()=>!0){let i=r.devices.find(d=>d.id===e);if(!i||s.types&&!s.types.includes(i.type))return[];let o=t(i),l=[],u=0;for(let d of s.picks){let h=_=>d.any.includes(Ls(_.key))&&(!d.onoff||_.onoff),p=d.any.map(_=>o.find(f=>h(f)&&Ls(f.key)===_)).find(Boolean);if(p&&!d.elsewhere)u+=1;else if(!p&&d.elsewhere){let _=w=>(Cn.indexOf(w.type)+Cn.length+1)%(Cn.length+1),f=r.devices.filter(w=>w.id!==e).sort((w,S)=>_(w)-_(S));for(let w of f)if(p=t(w).find(S=>h(S)&&n(S)),p)break}p&&!l.includes(p.key)&&l.push(p.key)}return u?l:[]}var Gi=4;function Dt(s,r,e,t=()=>!0){for(let l of Mn){let u=Dn(l,s,r,e,t);if(u.length)return u}let n=s.devices.find(l=>l.id===r),i=(n?e(n):[]).filter(l=>!l.onoff&&t(l)),o=i.filter(l=>Ln.has(l.unit??""));return(o.length?o:i).slice(0,Gi).map(l=>l.key)}function Hs(s,r,e,t,n=()=>!0){let i=Dt(r,s.device,t,n);return s.keys.length>0&&!Lt(s.keys,i)?s.keys:Dt(r,e,t,n)}var Lt=(s,r)=>s.length===r.length&&s.every(e=>r.includes(e)),Ln=new Set(["\xB0C","\xB0F","K"]),Zi=new Set(["bar","mbar","Pa","hPa","kPa","psi"]);function Ji(s,r){if(s.onoff)return{band:"lane"};let e=s.unit??"";return Zi.has(e)?{band:"pressure",unit:e}:Ln.has(e)?{band:"main",side:"left"}:{band:"main",side:r?"right":"left"}}function Os(s){let r=s.some(n=>!n.onoff&&Ln.has(n.unit??"")),e={},t=[];for(let n of s){let i=Ji(n,r);e[n.key]=i,i.band==="pressure"&&!t.includes(i.unit)&&t.push(i.unit)}return{places:e,pressures:t}}function Pn(s,r,e=5){if(!Number.isFinite(s)||!Number.isFinite(r))return{min:0,max:1,ticks:[0,1]};if(r<s&&([s,r]=[r,s]),r===s){let d=Math.abs(s)>1?Math.abs(s)*.1:1;s-=d,r+=d}let t=(r-s)/Math.max(1,e),n=10**Math.floor(Math.log10(t)),i=[1,2,2.5,5,10].map(d=>d*n).find(d=>d>=t)??10*n,o=Math.floor(s/i)*i,l=Math.ceil(r/i)*i,u=[];for(let d=o;d<=l+i/1e6;d+=i)u.push(Number(d.toFixed(10)));return{min:o,max:l,ticks:u}}function Ns(s,r){return r.absent!==null&&Math.abs(s-r.absent)<.05?!0:r.absent_below!==null&&s<r.absent_below}function Hn(s,r){let e=[];for(let t of s??[]){let n=t.lu??t.lc;if(n===void 0)continue;let i=null;if(r.onoff)i=t.s==="on"?1:t.s==="off"?0:null;else if(t.s!==""){let o=Number(t.s);i=Number.isFinite(o)&&!Ns(o,r)?o:null}e.push([n,i])}return On(e)}function Fs(s,r,e=3600){let t=[],n;for(let i of s??[]){let o=(typeof i.start=="number"?i.start:Date.parse(i.start))/1e3;if(!Number.isFinite(o))continue;n!==void 0&&o-n>e*1.5&&t.push([n+e,null]);let l=i.mean??i.state??null,u=l===null||!Number.isFinite(l)||Ns(l,r)?null:Math.round(l*1e3)/1e3;t.push([o,u]),n=o}return n!==void 0&&t.push([n+e,null]),On(t)}function Ws(s,r,e){if(!r.length)return s;let t=s.filter(([i])=>i<e),n=ht(r,e);return On([...t,...n===null&&!r.some(([i])=>i<=e)?[]:[[e,n]],...r.filter(([i])=>i>e)])}function On(s){let r=s.map((t,n)=>[t,n]).sort((t,n)=>t[0][0]-n[0][0]||t[1]-n[1]),e=[];for(let[t]of r)if(e.length&&e[e.length-1][0]===t[0])e[e.length-1]=t;else{if(e.length&&t[1]===null&&e[e.length-1][1]===null)continue;e.push(t)}return e}function ht(s,r){let e=0,t=s.length-1,n=-1;for(;e<=t;){let i=e+t>>1;s[i][0]<=r?(n=i,e=i+1):t=i-1}return n<0?null:s[n][1]}function Nn(s,r,e){let t=[],n=r;for(let[i,o]of s){if(i>=e)break;o===null?n===null&&(n=Math.max(i,r)):n!==null&&(i>n&&t.push([n,i]),n=null)}return n!==null&&e>n&&t.push([n,e]),t}function qs(s,r,e){let t=[],n=null;for(let[i,o]of s){let l=Math.min(Math.max(i,r),e);o===1&&n===null?n=l:o!==1&&n!==null&&(l>n&&t.push([n,l]),n=null)}return n!==null&&e>n&&t.push([n,e]),t}function Bs(s,r,e,t,n){if(e<=r)return"";let i=S=>(Math.min(Math.max(S,r),e)-r)/(e-r)*t,o=S=>Math.round(S*10)/10,l=s.findIndex(([S])=>S>r),u=l<0?[]:s.slice(l).filter(([S])=>S<e),d=l===0?void 0:s[(l<0?s.length:l)-1],h=d?[[r,d[1]],...u]:u,p=h.length>t*2?Qi(h,r,e,t):h,_="",f=!1,w=0;for(let[S,v]of p){if(v===null){f&&(_+=`H${o(i(S))}`),f=!1;continue}let j=o(n(v));f?_+=`H${o(i(S))}${j===w?"":`V${j}`}`:_+=`M${o(i(S))},${j}`,f=!0,w=j}return f&&(_+=`H${o(t)}`),_}function Qi(s,r,e,t){let n=(e-r)/t,i=[],o=-1,l=[],u=()=>{if(!l.length)return;let d=l.filter(h=>h[1]!==null);if(d.length===l.length&&d.length>4){let h=d.reduce((f,w)=>w[1]<f[1]?w:f),p=d.reduce((f,w)=>w[1]>f[1]?w:f),_=new Set([d[0],h,p,d[d.length-1]]);i.push(...l.filter(f=>_.has(f)))}else i.push(...l);l=[]};for(let d of s){let h=Math.floor((d[0]-r)/n);h!==o&&(u(),o=h),l.push(d)}return u(),i}function Is(s,r,e){let t=1/0,n=-1/0,i=ht(s,r);i!==null&&(t=n=i);for(let[o,l]of s)o<=r||o>=e||l===null||(l<t&&(t=l),l>n&&(n=l));return t<=n?[t,n]:null}function Vs(s){if(!s.length)return[];let r=s[0];for(let e of s.slice(1)){let t=[];for(let[n,i]of r)for(let[o,l]of e){let u=Math.max(n,o),d=Math.min(i,l);d>u&&t.push([u,d])}r=t}return r}function Us(s,r,e=8,t=0){let n=[60,300,600,900,1800,3600,7200,10800,21600,43200,86400,172800,604800],i=n.find(u=>(r-s)/u<=e)??n[n.length-1],o=[],l=typeof t=="number"?()=>t:t;for(let u=Math.floor((s+l(s))/i)*i;;u+=i){let d=u-l(u-l(s)),h=u-l(d);if(h>r)break;h>=s&&h!==o[o.length-1]&&o.push(h)}return{ticks:o,step:i}}var Fn=["1h","6h","24h","7d","custom"],Yi={"1h":1,"6h":6,"24h":24,"7d":168},Ks=2*86400;function Wn(s,r,e,t){if(s!=="custom")return[r-Yi[s]*3600,r];if(e===void 0||t===void 0||!Number.isFinite(e)||!Number.isFinite(t))return null;let n=Math.min(t,r);return n>e?[e,n]:null}var Gs=s=>`weishaupt-logger:${s}`;function Zs(s,r){try{let e=JSON.parse(s?.getItem(Gs(r))??"null");if(!e||typeof e.device!="string"||!Array.isArray(e.keys))return;let t=o=>Array.isArray(o)?o.filter(l=>typeof l=="string"):[],n=Fn.includes(e.period)?e.period:"24h",i=o=>typeof o=="number"&&Number.isFinite(o)?o:void 0;return{device:e.device,keys:t(e.keys),hidden:t(e.hidden),period:n,from:i(e.from),to:i(e.to)}}catch{return}}function Js(s,r,e){try{s?.setItem(Gs(r),JSON.stringify(e))}catch{}}function Qs(s,r,e){let t=r.devices.filter(l=>e(l).length),n=t.find(l=>l.id===s?.device)??t[0];if(!n)return{device:"",keys:[],hidden:[],period:s?.period??"24h"};let i=new Set(r.devices.flatMap(l=>e(l).map(u=>u.key))),o=n.id===s?.device?s.keys.filter(l=>i.has(l)):[];return{device:n.id,keys:o,hidden:(s?.hidden??[]).filter(l=>o.includes(l)),period:s?.period??"24h",from:s?.from,to:s?.to}}function qn(s){let r=new Date(s*1e3),e=t=>String(t).padStart(2,"0");return`${r.getFullYear()}-${e(r.getMonth()+1)}-${e(r.getDate())} ${e(r.getHours())}:${e(r.getMinutes())}:${e(r.getSeconds())}`}function Ys(s,r,e,t,n=qn){let i=new Set([r]);for(let d of s)for(let[h]of d.points)h>r&&h<=e&&i.add(h);let o=[...i].sort((d,h)=>d-h),l=[a(t,"logger_time"),...s.map(d=>{let h=d.onoff?a(t,"logger_onoff_unit"):d.unit??"",p=d.hourly?`, ${a(t,"logger_hourly_mean")}`:"";return h||p?`${d.label} (${h}${h?p:p.slice(2)})`:d.label})],u=o.map(d=>[n(d),...s.map(h=>{let p=ht(h.points,d);return p===null?"":String(p)})]);return sn([l,...u],t)}function Xs(s,r,e,t){let n=z(s.label,t);if(s.device===e)return n;let i=r.devices.find(o=>o.id===s.device);return i?`${z(i.label,t)}: ${n}`:n}var Ve=1e3,X=76,Xi=56,ve=Ve-X-Xi,Pt=24,ei=280,ti=80,He=20,ni=28,eo=22;function to(s,r,e){let{places:t,pressures:n}=Os(s),i=p=>{if(!p.length)return;let _=p.map(w=>Is(w.points,r,e)).filter(w=>w!==null);return{scale:_.length?Pn(Math.min(..._.map(w=>w[0])),Math.max(..._.map(w=>w[1]))):Pn(0,1),units:[...new Set(p.map(w=>w.unit??""))].filter(Boolean),series:p}},o=p=>t[p.key],l=[],u=Pt,d=s.filter(p=>o(p).band==="main");d.length&&(l.push({kind:"main",top:u,height:ei,left:i(d.filter(p=>o(p).side==="left")),right:i(d.filter(p=>o(p).side==="right"))}),u+=ei+ni);for(let p of n){let _=s.filter(f=>{let w=o(f);return w.band==="pressure"&&w.unit===p});l.push({kind:"pressure",unit:p,top:u,height:ti,left:i(_)}),u+=ti+ni}let h=s.filter(p=>o(p).band==="lane").map((p,_)=>({series:p,top:u+_*He}));return u+=h.length*He,h.length&&(u+=4),{bands:l,lanes:h,axisTop:u,height:u+eo}}var pt=(s,r,e)=>X+(Math.min(Math.max(s,r),e)-r)/(e-r)*ve;function ri(s){let{shown:r,start:e,end:t}=s,n=to(r,e,t),{bands:i,lanes:o,axisTop:l,height:u}=n,d=v=>pt(v,e,t),{ticks:h,step:p}=Us(e,t,8,s.offset),_=(v,j,C,P)=>F`<rect class="gap" x=${d(v)} y=${C} width=${Math.max(.5,d(j)-d(v))} height=${P}
      fill="url(#logger-gap)"><title>${s.gapText}</title></rect>`,f=v=>{let j=R=>y=>v.top+v.height-(y-R.min)/(R.max-R.min||1)*v.height,C=[...v.left?.series??[],...v.right?.series??[]],P=Vs(C.map(R=>Nn(R.points,e,t))),K=v.left??v.right,H=j(K.scale),O=(R,y)=>{let M=j(R.scale),I=y?"start":"end",G=y?X+ve+6:X-6;return F`${R.scale.ticks.map(V=>F`<text x=${G} y=${M(V)+4} text-anchor=${I}>${s.valueText(V)}</text>`)}
        <text class="unit" x=${y?Ve-2:X-6} y=${v.top-8} text-anchor="end">${R.units.join(", ")}</text>`},x=R=>R?R.series.map(y=>{let M=Bs(y.points,e,t,ve,j(R.scale));return M?F`<path class="series" transform=${`translate(${X},0)`} d=${M} stroke=${y.color}></path>`:g}):g;return F`<g class="band">
      <g class="grid">${K.scale.ticks.map(R=>F`<line x1=${X} x2=${X+ve} y1=${H(R)} y2=${H(R)}></line>`)}</g>
      ${P.map(([R,y])=>_(R,y,v.top,v.height))}
      ${v.left?O(v.left,!1):g}
      ${v.right?O(v.right,!0):g}
      ${x(v.left)}${x(v.right)}
      <rect class="frame" x=${X} y=${v.top} width=${ve} height=${v.height}></rect>
    </g>`},w=({series:v,top:j})=>F`<g class="lane">
    <text class="lane-name" x=${X-6} y=${j+He/2+4} text-anchor="end">${v.name.length>10?`${v.name.slice(0,9)}\u2026`:v.name}<title>${v.name}</title></text>
    <line class="base" x1=${X} x2=${X+ve} y1=${j+He-3} y2=${j+He-3}></line>
    ${Nn(v.points,e,t).map(([C,P])=>_(C,P,j+2,He-4))}
    ${qs(v.points,e,t).map(([C,P])=>F`<rect class="on" x=${d(C)} y=${j+3}
      width=${Math.max(1,d(P)-d(C))} height=${He-6} fill=${v.color}><title>${v.name}: ${s.onText}</title></rect>`)}
  </g>`;return{body:F`
    <defs><pattern id="logger-gap" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="6"></line></pattern></defs>
    ${i.map(f)}
    ${o.map(w)}
    <g class="time">
      ${h.map(v=>F`<line x1=${d(v)} x2=${d(v)} y1=${Pt} y2=${l}></line>
        <text x=${d(v)} y=${l+15} text-anchor="middle">${s.tickText(v,p)}</text>`)}
    </g>`,height:u,axisTop:l}}var Bn="__all__",Ht="__definitions__",Ue="__overview__",_t="__journal__",gt="__snapshots__",Ot="__checks__",no=20,ie="__now__",ro=500,Nt="__faults__",mt="__logger__",ii=["#4e79a7","#f28e2b","#e15759","#76b7b2","#59a14f","#edc948","#b07aa1","#ff9da7","#9c755f","#86bcb6","#d37295","#a0cbe8"];function In(s,r,e){let t=s.find(n=>n.id===r)?.parent??"";for(;t;){if(t===e)return!0;t=s.find(n=>n.id===t)?.parent??""}return!1}var Vn="programs",ft=class extends ee{constructor(){super();this._historyAt={};this._loggerRequest=0;this._snapshotCache={};this._weekBase={};this._subscription=0;this._offset=0;this._beforeUnload=e=>{this._unwritten().length&&e.preventDefault()};this._beforeLink=e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey)return;let t=e.composedPath().find(n=>n.tagName==="A");!t?.href||t.target&&t.target!=="_self"||t.hasAttribute("download")||this._mayLeave()||(e.preventDefault(),e.stopImmediatePropagation())};this._of=e=>Ps(e,this.hass);this._usable=e=>{let t=this.hass.states[e.entity_id]?.state;if(e.onoff)return t==="on"||t==="off";let n=Number(t);return t!==void 0&&t!==""&&Number.isFinite(n)&&!(e.absent!==null&&Math.abs(n-e.absent)<.05)&&!(e.absent_below!==null&&n<e.absent_below)};this._readings={},this._history={},this._snapshotName="",this._programs={},this._available=!0,this._tick=0,this._queued={},this._reloading=!1,this._draft="",this._rowResult={},this._busy=!1,this._weekDraft={},this._weekResult={},this._reads={},this._pending={},this._hideZeroFaults=!0,this._query="",this._filter="all",this._codeSort="",this._dragError={},this._folds={},this._navOpen=!1,this._moreOpen=!1,this._unreadOpen={},this._searchOpen=!1}get _lang(){return Ae(this.hass?.language)}connectedCallback(){super.connectedCallback(),window.addEventListener("beforeunload",this._beforeUnload),window.addEventListener("click",this._beforeLink,!0),this._timer=window.setInterval(()=>{this._tick+=1,this.hass&&this._loadInstallations()},3e4),this._entryId&&this._subscribe(this._entryId).catch(()=>this._retry(this._entryId))}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("beforeunload",this._beforeUnload),window.removeEventListener("click",this._beforeLink,!0),window.clearInterval(this._timer),this._stopLive()}willUpdate(e){e.has("hass")&&this.hass&&this._installations===void 0&&!this._loading&&(this._loading="installations",this._loadInstallations());let t=this._pageDevice();(e.has("_device")||e.has("_menu"))&&t&&!this._folds[t]&&(this._folds={...this._folds,[t]:!0})}_pageDevice(){return this._menu&&![Ue,_t,gt,Ot,mt,Ht].includes(this._menu)?this._device:void 0}async _loadInstallations(){try{let e=await this.hass.callWS({type:"weishaupt/panel/installations"}),t=this._installations?.find(n=>n.entry_id===this._entryId);t&&!e.some(n=>n.entry_id===t.entry_id)&&e.push(t),JSON.stringify(e)!==JSON.stringify(this._installations)&&(this._installations=e),this._error=void 0,!this._entryId&&e.length&&this._select(e[0].entry_id)}catch(e){this._installations===void 0&&(this._error=e.message)}}updated(e){(e.has("_menu")||e.has("_tree"))&&this._menu===_t&&this._loadJournal(),e.has("_menu")&&this._menu===gt&&this._loadSnapshots(),(e.has("_menu")||e.has("_device")||e.has("_tree"))&&this._loadHistory(),this._menu===mt&&this._tree&&["_menu","_logger","_tree","_tick"].some(t=>e.has(t))&&this._loadLogger(),e.has("_dialog")&&this._dialog?this.renderRoot.querySelector(".dialog button.cancel")?.focus():e.has("_editing")&&this._editing&&this.renderRoot.querySelector("form.edit input, form.edit select")?.focus(),this._returnFocus(e)}_returnFocus(e){if(this._editing||this._dialog){this._focusBack=void 0;return}let t=e.get("_dialog");if(this._focusBack=t?.target??e.get("_editing")??this._focusBack,!this._focusBack)return;if(this.renderRoot.activeElement){this._focusBack=void 0;return}let n=Array.from(this.renderRoot.querySelectorAll("button[data-edit]")).find(i=>i.dataset.edit===this._focusBack);n?.disabled||(n?.focus(),this._focusBack=void 0)}async _select(e,t=!1){this._entryId=e,t||(this._reloading=!1,this._tree=void 0,this._device=void 0,this._menu=void 0,Object.assign(this,ds()),this._folds=jn(this._storage(),e)),this._readings={},this._history={},this._historyAt={},this._programs={},this._queued={};try{let n=await this.hass.callWS({type:"weishaupt/panel/tree",entry_id:e});if(this._entryId!==e)return;this._tree=n,this._loadFaults(0),n.devices.some(i=>i.id===this._device)||(this._device=n.devices[0]?.id,this._menu=n.devices[0]?.menus[0]?.id),t||(this._menu=Ue),await this._subscribe(e)}catch(n){if(this._entryId!==e)return;if(t)throw n;this._retry(e)}}_retry(e,t=0){this._reloading=!0,window.setTimeout(()=>{this._entryId!==e||!this.isConnected||this._select(e,!0).then(()=>{this._entryId===e&&(this._reloading=!1)},()=>this._retry(e,t+1))},t<15?2e3:1e4)}_loadFaults(e){window.clearTimeout(this._faultTimer),this._faultTimer=window.setTimeout(async()=>{let t=this._entryId;if(t)try{let n=await this.hass.callWS({type:"weishaupt/panel/faults",entry_id:t});this._entryId===t&&(this._faults=n)}catch{}},e)}async _readFaults(e){let t=await this.hass.callWS({type:"weishaupt/panel/read_faults",entry_id:this._entryId,device:e});this._queued={...this._queued,[`faults:${e}`]:t}}_report(){let e=this._tree,t=this._lang,n=st(e,this._readings,t),i=new Date().toLocaleString(be(t)),o=Rr(n,t,{title:a(t,"report_title"),subtitle:a(t,"report_subtitle",{date:i,version:e.definitions.version})}),l=window.open("","_blank");if(!l){this._rowResult={...this._rowResult,__report__:{text:a(t,"report_blocked"),error:!0}};return}l.document.open(),l.document.write(o),l.document.close(),l.focus(),l.print()}_csv(){let e=this._tree,t=this._lang,n=new Blob([Sr(st(e,this._readings,t),t)],{type:"text/csv;charset=utf-8"}),i=document.createElement("a");i.href=URL.createObjectURL(n),i.download=`weishaupt-settings-${new Date().toISOString().slice(0,10)}.csv`,i.click(),window.setTimeout(()=>URL.revokeObjectURL(i.href),1e3)}_faultsView(e){let t=this._lang,n=this._queued[`faults:${e.device}`],i=o=>o==null?"-":String(o);return c`<h2>${z(e.label,t)} — ${a(t,"faults")}</h2>
      ${e.not_listened?c`<p class="secondary">${a(t,"faults_unread",{n:e.not_listened})}</p>
            ${n?.job?c`<p class="secondary" role="status">${on(n.job,t)}</p>
                  ${this._notRead(n.job)}`:n!==void 0?c`<p class="secondary" role="status">${xt(n,t)}</p>`:e.to_read===0||e.unread===0?c`<p class="secondary">${a(t,"faults_read_once")}</p>`:c`<p>
                    <button class="link" @click=${()=>this._readFaults(e.device)}>${a(t,"read_now")}</button>
                    <span class="secondary"
                      >${a(t,"read_cost",{n:e.to_read,s:Math.round(e.to_read*2.2)})}</span
                    >
                  </p>`}`:g}
      ${e.history?c`<h3>${a(t,"fault_history")}</h3>
            ${e.history.entries===null?c`<p class="secondary">${a(t,"day_unread")}</p>`:e.history.entries.length===0?c`<p class="secondary">${a(t,"fault_none")}</p>`:c`${e.history.ordered?g:c`<p class="secondary">${a(t,"fault_unordered")}</p>`}
                    <div class="scroll">
                      <table class="stack" role="table">
                        <thead role="rowgroup">
                          <tr role="row">
                            <th scope="col" role="columnheader">${a(t,"fault_code")}</th>
                            <th scope="col" role="columnheader">${a(t,"fault_text")}</th>
                            <th scope="col" role="columnheader">${a(t,"fault_values")}</th>
                            <th scope="col" role="columnheader">${a(t,"fault_slot")}</th>
                          </tr>
                        </thead>
                        <tbody role="rowgroup">
                          ${e.history.entries.map(o=>c`<tr role="row">
                              <th role="rowheader" scope="row" class="nowrap" data-label=${a(t,"fault_code")}>${o.code}</th>
                              <td role="cell" data-label=${a(t,"fault_text")}>${z(o.text,t)||"-"}</td>
                              <td role="cell" class="secondary" data-label=${a(t,"fault_values")}>
                                ${o.values.map(l=>`${z(l.label,t)} ${l.value_labels?z(l.value_labels,t):l.value===null?"-":`${nt(l.value,t)}${l.unit?` ${l.unit}`:""}`}`).join(" \xB7 ")}
                              </td>
                              <td role="cell" data-label=${a(t,"fault_slot")}>${o.slot}</td>
                            </tr>`)}
                        </tbody>
                      </table>
                    </div>
                    <p class="secondary">${a(t,"fault_no_time")}</p>`}`:g}
      ${e.counters?(()=>{let o=e.counters.filter(u=>u.count===0).length,l=this._hideZeroFaults?e.counters.filter(u=>u.count!==0):e.counters;return e.counters.length&&e.counters.every(u=>u.count===null)?c`<h3>${a(t,"fault_counters")}</h3><p class="secondary">${a(t,"day_unread")}</p>`:c`<h3>${a(t,"fault_counters")}</h3>
              ${o>0?c`<label class="inline-check secondary">
                    <input
                      type="checkbox"
                      .checked=${this._hideZeroFaults}
                      @change=${u=>this._hideZeroFaults=u.target.checked}
                    />
                    ${a(t,"fault_hide_zero",{n:o})}
                  </label>`:g}
              ${l.length===0?c`<p class="secondary">${a(t,"fault_all_zero")}</p>`:c`<div class="scroll">
                    <table>
                      <thead>
                        <tr>
                          <th scope="col">${a(t,"fault_number")}</th>
                          <th scope="col">${a(t,"fault_count")}</th>
                          <th scope="col">${a(t,"fault_text")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${l.map(u=>c`<tr>
                            <th scope="row">${u.number}</th>
                            <td class=${u.count?"num":"secondary num"}>
                              ${u.count===null?a(t,"day_unread"):u.count}
                            </td>
                            <td>${z(u.text,t)||"-"}</td>
                          </tr>`)}
                      </tbody>
                    </table>
                  </div>`}`})():g}
      ${e.log?c`<h3>${a(t,"fault_log")}</h3>
            <p>
              ${e.log.entry?a(t,"fault_log_fields",{id:i(e.log.entry.id),code:jr(e.log.entry.code,e.log.entry.fault,t),type:i(e.log.entry.type),device:i(e.log.entry.device),time:i(e.log.entry.time)}):a(t,"day_unread")}
            </p>
            <p class="secondary">${a(t,"fault_log_hint")}</p>`:g}`}async _readProgram(e){if(!this._entryId)return;let t=await this.hass.callWS({type:"weishaupt/panel/read_program",entry_id:this._entryId,program:e});this._queued={...this._queued,[e]:t}}async _subscribe(e){this._stopLive();let t=this._subscription,n=await this.hass.connection.subscribeMessage(i=>{t===this._subscription&&this._live(i)},{type:"weishaupt/panel/subscribe",entry_id:e});t===this._subscription?this._unsubscribe=n:n()}_stopLive(){this._subscription+=1,this._unsubscribe?.(),this._unsubscribe=void 0}_live(e){if(this._offset=Date.now()/1e3-e.now,e.reloaded){this._unsubscribe=void 0,this._reads=Object.fromEntries(Object.entries(this._reads).map(([t,n])=>[t,n.job&&!n.job.ended?{...n,reloaded:!0}:n])),this._entryId&&this._retry(this._entryId);return}if(e.available!==void 0&&(this._available=e.available,this._away=e.away),e.readings){this._readings={...this._readings,...e.readings};let t=new Set((this._faults??[]).flatMap(n=>n.keys));Object.keys(e.readings).some(n=>t.has(n))&&this._loadFaults(1e3)}if(e.programs){for(let[t,n]of Object.entries(e.programs))this._weekReceived(t,n);this._programs={...this._programs,...e.programs}}if(e.jobs){let t=e.jobs;this._reads=Object.fromEntries(Object.entries(this._reads).map(([n,i])=>[n,i.job&&t[i.job.id]?{...i,job:t[i.job.id]}:i])),this._queued=Object.fromEntries(Object.entries(this._queued).map(([n,i])=>[n,i.job&&t[i.job.id]?{...i,job:t[i.job.id]}:i]))}}_scope(e,t){return e?t?`${e}|${t}`:e:Bn}async _readCall(e,t){let n=this._reads[e]??{},i={type:"weishaupt/panel/read_rows",entry_id:this._entryId,start:t};n.device&&(i.device=n.device),n.menu&&(i.menu=n.menu);try{let o=await this.hass.callWS(i);this._reads={...this._reads,[e]:t?{...n,price:void 0,job:o.job}:{...n,price:o}}}catch(o){this._reads={...this._reads,[e]:{...n,error:o.message}}}}_price(e,t){let n=this._scope(e,t);this._reads={...this._reads,[n]:{device:e,menu:t}},this._readCall(n,!1)}async _stopRead(e){let t=this._reads[e];if(t?.job)try{let n=await this.hass.callWS({type:"weishaupt/panel/stop_read",entry_id:this._entryId,job:t.job.id});this._reads={...this._reads,[e]:{...t,job:n}}}catch(n){this._reads={...this._reads,[e]:{...t,error:n.message}}}}_notRead(e){let t=Ar(e,n=>this._rowLabel(n),this._lang);return t.length?c`<div class="read-bar not-read" role="status">
      ${e.not_read?c`<strong>${a(this._lang,"bridge_not_read")}</strong>`:g}
      <ul>${t.map(n=>c`<li>${n}</li>`)}</ul>
    </div>`:g}_rowLabel(e){for(let t of this._tree?.devices??[]){let n=t.rows.find(i=>i.messages.includes(e));if(n)return`${z(t.label,this._lang)} \u2014 ${z(n.label,this._lang)}`}}_dismissRead(e){let t={...this._reads};delete t[e],this._reads=t}_readBar(e,t){let n=this._lang,i=this._scope(e,t),o=this._reads[i],l=a(n,e?t?"read_scope_menu":"read_scope_device":"read_scope_all");if(!o)return c`<p class="read-bar"><button class="link" @click=${()=>this._price(e,t)}>${l}</button></p>`;let u=c`<button class="link" @click=${()=>this._dismissRead(i)}>${a(n,"dismiss")}</button>`;if(o.error)return c`<p class="read-bar error" role="alert">${o.error} ${u}</p>`;if(o.job){let d=!o.job.ended&&!o.reloaded;return c`<p class="read-bar" role="status">
          ${o.reloaded?a(n,"job_reload"):on(o.job,n)}
          ${d&&o.job.total?c`<progress max=${o.job.total} value=${o.job.done}></progress>`:g}
          ${d?c`<button class="link" @click=${()=>this._stopRead(i)}>${a(n,"read_stop")}</button>`:u}
        </p>
        ${o.reloaded?g:this._notRead(o.job)}`}return o.price?c`<p class="read-bar">
      <strong>${l}</strong> ${zr(o.price,n)}
      <span class="secondary">${a(n,this._tree?.ebusd.bridge?"bridge_scope_hint":"read_scope_hint")}</span>
      ${o.price.queued?c`<button class="primary" @click=${()=>this._readCall(i,!0)}>${a(n,"read_start")}</button>`:g}
      ${u}
    </p>`:c`<p class="read-bar secondary">${a(n,"loading")}</p>`}_follows(){return(this._tree?.devices??[]).flatMap(e=>[...e.rows.map(t=>t.follow),...e.programs.map(t=>t.follow)]).filter(e=>!!e)}_followed(e){return this._pending[e.entity_id]??e.enabled}_toggle(e,t){this._pending=St(this._pending,[e],t),this._followNote=void 0}_followCell(e,t=!0,n=""){let i=this._lang;if(!e)return g;if(e.blocked)return c`<span class="secondary">${a(i,"follow_blocked")}</span>`;let o=this._pending[e.entity_id]!==void 0,l=n?`${a(i,"follow")} \u2014 ${n}`:a(i,"follow");return c`<label class=${o?"follow changed":"follow"}>
      <input type="checkbox" aria-label=${l} .checked=${this._followed(e)}
        @change=${u=>this._toggle(e,u.target.checked)} />
      ${t?a(i,"follow"):g}
    </label>`}_followBar(){let e=this._lang,t=an(this._pending,this._follows()),n=t.enable.length+t.disable.length;return n?c`<div class="message follow-bar" role="status">
      <p>${a(e,"follow_pending",{n,enable:t.enable.length,disable:t.disable.length})}</p>
      ${t.enable.length?c`<p class="secondary">${a(e,"follow_reload",{s:30})}</p>`:g}
      ${t.defaultsOff?c`<p class="warning">${a(e,"follow_defaults_off",{n:t.defaultsOff})}</p>`:g}
      <details class="follow-details">
        <summary>${a(e,"follow_details",{n})}</summary>
        <ul>
          ${t.enable.map(i=>c`<li><code>+ ${i}</code></li>`)}
          ${t.disable.map(i=>c`<li><code>− ${i}</code></li>`)}
        </ul>
      </details>
      <button class="primary" ?disabled=${this._busy} @click=${()=>this._applyFollow()}>${a(e,"follow_apply")}</button>
      <button class="link" @click=${()=>this._pending={}}>${a(e,"follow_discard")}</button>
    </div>`:this._followNote?c`<div class=${this._followNote.error?"message error":"message"} role="status">
            ${this._followNote.text}
            <button class="ghost" type="button" aria-label=${a(e,"dismiss")} @click=${()=>this._followNote=void 0}>
              ×
            </button>
          </div>`:g}async _applyFollow(){let e=this._lang,t=an(this._pending,this._follows());this._busy=!0;try{let n=await this.hass.callWS({type:"weishaupt/panel/follow",entry_id:this._entryId,enable:t.enable,disable:t.disable});this._pending={};let i=[a(e,"follow_done",{enabled:n.enabled.length,disabled:n.disabled.length})];n.refused.length&&i.push(a(e,"follow_refused",{n:n.refused.length})),n.reload&&i.push(a(e,"follow_reload_soon",{s:n.reload_after})),this._followNote={text:i.join(" "),error:n.refused.length>0},this._entryId&&await this._select(this._entryId,!0)}catch(n){this._followNote={text:n.message,error:!0}}finally{this._busy=!1}}_open(e){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}_age(e){return vr(Date.now()/1e3-this._offset-e.when,this._lang)}render(){let e=Rs(this.hass,this.narrow);return c`${e?this._toolbar():g}${this._content(!e)}`}_toolbar(){return c`<div class="toolbar">
      <button type="button" class="menu-button" aria-label=${a(this._lang,"menu")} @click=${()=>this._toggleMenu()}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path fill="currentColor" d="M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z" />
        </svg>
      </button>
      <h1>${a(this._lang,"title")}</h1>
      ${this.narrow&&this._installations?.length&&!this._error?this._narrowTools():g}
    </div>`}_toggleMenu(){this.dispatchEvent(new CustomEvent("hass-toggle-menu",{detail:{},bubbles:!0,composed:!0}))}_content(e){let t=this._lang;if(this._error)return c`<div class="message error" role="alert">${this._error}</div>`;if(this._installations===void 0)return c`<div class="message">${a(t,"loading")}</div>`;if(!this._installations.length)return c`<div class="message">${a(t,"no_installation")}</div>`;let n=this._installations.length>1?c`<label
          >${a(t,"installation")}
          <select @change=${d=>{let h=d.target;this._mayLeave()?this._select(h.value):h.value=this._entryId??""}}>
            ${this._installations.map(d=>c`<option value=${d.entry_id} ?selected=${d.entry_id===this._entryId}>${d.title}</option>`)}
          </select></label
        >`:g,i=["__report__","__clock__"].filter(d=>this._rowResult[d]).map(d=>{let h=this._rowResult[d];return c`<span class=${h.error?"error":"secondary"} role=${d==="__report__"?"alert":"status"}>
        ${h.text}
        <button class="ghost" type="button" aria-label=${a(t,"dismiss")} @click=${()=>this._dismissRowResult(d)}>×</button>
      </span>`}),o=this.narrow?e||n!==g||i.length||this._moreOpen?c`<header>
            ${e?c`<h1>${a(t,"title")}</h1>${this._narrowTools()}`:g}
            ${n}
            <div id="more-actions" class="more-actions" ?hidden=${!this._moreOpen}
              @keydown=${d=>{d.key==="Escape"&&(this._moreOpen=!1,this.renderRoot.querySelector("button.more")?.focus())}}>${this._actions()}</div>
            ${i}
          </header>`:g:c`<header>
          ${e?c`<h1>${a(t,"title")}</h1>`:g}
          ${n} ${this._clock()} ${this._writesPill()} ${this._actions()} ${i} ${this._optionsLink()}
        </header>`,l=!this.narrow||this._searchOpen||this._searchActive(),u=!this.narrow||this._reads[Bn]!==void 0;return c`
      ${o}
      ${this._tree?this._faultBanner(this._tree):g}
      ${this._available?g:c`<div class="message warning" role="status">${a(t,this._tree?.ebusd.bridge?this._away==="broker_unavailable"?"broker_unavailable":"bridge_offline":"unavailable")}</div>`}
      ${this._reloading?c`<div class="message" role="status">${a(t,"reloading")}</div>`:g}
      ${this._tree&&(l||u)?c`<div class="top-tools">${l?this._searchBar():g}${u?this._readBar():g}</div>`:g}
      ${this._followBar()}
      ${this._tree?this._body(this._tree):c`<div class="message">${a(t,"loading")}</div>`}
      ${this._dialog?this._confirmDialog(this._dialog.answer,this._dialog.boiler):g}
    `}_actions(){let e=this._lang;return c`${this._tree?c`<button class="link" @click=${()=>this._report()}>${a(e,"report")}</button>
            <button class="link" @click=${()=>this._csv()}>${a(e,"export_csv")}</button>`:g}
      ${this._tree?.writes?.clock_writable?c`<button class="link" data-edit="__clock__" ?disabled=${this._busy} @click=${()=>this._setClock()}>
            ${a(e,"set_clock")}
          </button>`:g}
      ${this.narrow?c`${this._tree&&!this._reads[Bn]?c`<button class="link" @click=${()=>{this._moreOpen=!1,this._price()}}>${a(e,"read_scope_all")}</button>`:g}${this._clock()}${this._optionsLink()}`:g}`}_narrowTools(){let e=this._lang,t=this._searchOpen||this._searchActive();return c`<span class="bar-tools">
      ${this._writesPill()}
      ${this._tree?c`<button type="button" class="icon search" aria-label=${a(e,"search")} title=${a(e,"search")}
            aria-expanded=${t?"true":"false"} @click=${()=>this._toggleSearch(!t)}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path fill="currentColor" d="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z" />
            </svg>
          </button>`:g}
      <button type="button" class="icon more" aria-label=${a(e,"more_actions")} title=${a(e,"more_actions")}
        aria-expanded=${this._moreOpen?"true":"false"}
        @click=${()=>this._moreOpen=!this._moreOpen}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path fill="currentColor" d="M12,16A2,2 0 1,1 12,20A2,2 0 1,1 12,16M12,10A2,2 0 1,1 12,14A2,2 0 1,1 12,10M12,4A2,2 0 1,1 12,8A2,2 0 1,1 12,4Z" />
        </svg>
      </button>
    </span>`}async _toggleSearch(e){if(this._searchOpen=e,!e){this._clearSearch();return}this._moreOpen=!1,await this.updateComplete,window.scrollTo?.({top:0}),this.renderRoot?.querySelector('input[type="search"]')?.focus()}async _call(e){this._busy=!0;try{let t=await this.hass.callWS({...e,entry_id:this._entryId,language:this._lang});return t.guard&&this._tree?.writes&&(this._tree={...this._tree,writes:{...this._tree.writes,...t.guard}}),t}catch(t){let n=t,i=!n?.code||n.code==="connection_lost"||/connection/i.test(n.message??"");return{status:"refused",code:i?"interrupted":n.code,message:i?a(this._lang,"interrupted"):n.message||n.code}}finally{this._busy=!1}}_switchOn(){let e=this._tree?.writes;if(!e)return!1;let t=e.switch_entity_id?this.hass.states[e.switch_entity_id]:void 0;return t?t.state==="on":e.switch}_writesPill(){let e=this._tree?.writes;if(!e)return g;let t=this._lang,n=this._switchOn(),i=e.switch_entity_id?this.hass.states[e.switch_entity_id]:void 0,o=typeof i?.attributes.writes_last_hour=="number"?i.attributes.writes_last_hour:e.writes_last_hour,l=typeof i?.attributes.max_writes_per_hour=="number"?i.attributes.max_writes_per_hour:e.max_per_hour,u=n?a(t,"writes_pill_on",{n:o,max:l}):a(t,"writes_pill_off"),d=this.narrow?c`<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path fill="currentColor" d=${n?"M18,20V10H6V20H18M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6C4.89,22 4,21.1 4,20V10A2,2 0 0,1 6,8H15V6A3,3 0 0,0 12,3A3,3 0 0,0 9,6H7A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18Z":"M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z"} />
        </svg><span aria-hidden="true">${n?`${o}/${l}`:a(t,"writes")}</span><span class="visually-hidden">${u}</span>`:u;return e.switch_entity_id?c`<button class="writes-pill ${n?"on":"off"}" title=${u} @click=${()=>this._open(e.switch_entity_id)}>
        ${d}
      </button>`:c`<span class="writes-pill ${n?"on":"off"}" title=${u}>${d}</span>`}_switchOffHint(){let e=this._lang,t=this._tree?.writes?.switch_entity_id;return c`<div class="error">
      ${a(e,"switch_off_hint")}
      ${t?c` <button class="link" type="button" @click=${()=>this._open(t)}>${a(e,"open_switch")}</button>`:g}
    </div>`}_resultText(e){let t=this._lang;return e.status==="refused"?{text:gr(t,e.code,e.message??""),error:!0}:e.kind==="clock"||e.requested!==void 0?{text:a(t,"clock_sent",{requested:e.requested??"",frame:e.frame??"",result:e.result_text??e.result??""}),error:e.result!=="sent"}:{text:a(t,"written_line",{before:he(e.before??"-",t),after:he(e.after??"",t),frame:e.frame?` (${e.frame})`:"",result:e.result_text??e.result??""}),error:e.result!=="ok"&&e.result!=="unchanged"}}_writing(e,t=!1){this._rowResult={...this._rowResult,[e]:{text:a(this._lang,t?"writing_boiler":"writing"),error:!1}}}async _writeRow(e){let t=e.writable,n=Number(this._draft);this._writing(e.key);let i=await this._call({type:"weishaupt/panel/write",key:t.key,value:n});this._handle(i,e.key),i.status!=="refused"&&(this._editing=void 0)}_handle(e,t){if(e.status==="confirm"){this._dismissRowResult(t);let n=this._rowByKey(t)?.writable?.risk==="boiler";this._dialog={answer:e,target:t,boiler:n};return}this._rowResult={...this._rowResult,[t]:this._resultText(e)}}async _setClock(){this._writing("__clock__"),this._handle(await this._call({type:"weishaupt/panel/clock"}),"__clock__")}async _confirmed(){let e=this._dialog;this._dialog=void 0,this._writing(e.target,e.boiler);let t=await this._call({type:"weishaupt/panel/confirm",pending_id:e.answer.pending_id});this._rowResult={...this._rowResult,[e.target]:this._resultText(t)}}async _withdrawn(){let e=this._dialog;this._dialog=void 0,await this._call({type:"weishaupt/panel/cancel",pending_id:e.answer.pending_id})}_dialogKeydown(e){if(e.key==="Escape"){this._withdrawn();return}if(e.key!=="Tab")return;let t=e.currentTarget,n=Array.from(t.querySelectorAll("summary, button:not([disabled]), [href], input, select, [tabindex]:not([tabindex='-1'])"));if(!n.length)return;let i=n[0],o=n[n.length-1],l=this.renderRoot instanceof ShadowRoot?this.renderRoot.activeElement:document.activeElement;e.shiftKey&&l===i?(e.preventDefault(),o.focus()):!e.shiftKey&&l===o&&(e.preventDefault(),i.focus())}_confirmDialog(e,t=!1){let n=this._lang,i=e.placeholders??{},o=e.kind==="clock";return c`<div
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
        <h2 id="confirm-title">${a(n,"confirm_title",{setting:i.setting??"",device:i.device??""})}</h2>
        ${o?c`<p>${a(n,"clock_current",{current:i.current??"-"})}</p>
              <p>${a(n,"clock_confirm",{send_at:i.send_at??"",late:i.late??"",lead:i.lead??""})}</p>`:c`<dl>
                <dt>${a(n,"current")}</dt>
                <dd>${he(i.current??"",n)}</dd>
                <dt>${a(n,"new_value")}</dt>
                <dd><strong>${he(i.requested??"",n)}</strong></dd>
                <dt>${a(n,"allowed")}</dt>
                <dd>${he(i.allowed??"",n)}</dd>
              </dl>
              ${i.about?c`<p>${i.about}</p>`:g}
              ${i.note?c`<p class="message warning">${i.note}</p>`:g}
              ${t?g:c`<p class="secondary">${a(n,"regulation_note")}</p>`}
              ${this._technical(a(n,"path",i))}`}
        <div class="actions">
          <button class="link cancel" @click=${()=>this._withdrawn()}>${a(n,"cancel")}</button>
          <button class="primary" @click=${()=>this._confirmed()}>
            ${a(n,o?"confirm_clock":t?"confirm_boiler":"confirm")}
          </button>
        </div>
      </div>
    </div>`}_dismissRowResult(e){let t={...this._rowResult};delete t[e],this._rowResult=t}_dismissWeekResult(e){let t={...this._weekResult};delete t[e],this._weekResult=t}_writeCell(e){let t=this._lang,n=e.writable;if(e.edited_on)return c`<span class="secondary">${a(t,"edited_on_setting",{device:z(e.edited_on.device,t)})}</span>`;if(!n)return c`<span class="secondary">${a(t,"read_only")}</span>`;let i=this._rowResult[e.key],o=c`<span class="badge ${n.risk}">${a(t,n.risk)}</span>${n.through?c`<div class="secondary">${a(t,"through",{circuit:n.through})}</div>`:g}`,l=g;return n.offered?this._editing===e.key?l=g:l=c`<button class="link" data-edit=${e.key} @click=${()=>this._startEdit(e)}>${a(t,"edit")}</button>`:l=c`<div class="secondary">
        ${n.why_not==="writes_disabled"?a(t,"not_offered_writes_disabled"):n.why_not==="boiler"?a(t,"boiler_never_written"):n.why_not==="boiler_writes_disabled"||n.why_not==="boiler_writes_blocked"?a(t,"not_offered",{reason:a(t,n.why_not)}):n.why_not==="heating_module"?a(t,"not_offered",{reason:a(t,"module_reason")}):n.why_not&&n.why_not!=="not_offered"?a(t,"not_offered",{reason:n.why_not}):a(t,"not_offered_here")}
      </div>`,c`${o}${l}${i?c`<div class=${i.error?"error":"secondary"} role="status">
          ${i.text}
          <button class="ghost" type="button" aria-label=${a(t,"dismiss")} @click=${()=>this._dismissRowResult(e.key)}>×</button>
        </div>`:g}`}_technical(e){return c`<details class="technical"><summary>${a(this._lang,"technical")}</summary>${e}</details>`}_editForm(e){let t=this._lang,n=e.writable,i=le(e,this._readings),o=nn(e,i),l=o!==""&&this._draft===o,u=this._switchOn(),d=rn(e,t);return c`<form
        class="edit"
        @keydown=${h=>h.key==="Escape"&&(this._editing=void 0)}
        @submit=${h=>{h.preventDefault(),this._writeRow(e)}}
      >
        ${n.options?c`<select aria-label=${a(t,"new_value")}
              @change=${h=>this._draft=h.target.value}>
              <option value="" ?selected=${this._draft===""} disabled>…</option>
              ${n.options.map(h=>c`<option value=${h.raw} ?selected=${String(h.raw)===this._draft}>${z(h.label,t)}</option>`)}
            </select>`:c`<input type="number" aria-label=${a(t,"new_value")} .value=${this._draft}
              min=${n.minimum??""} max=${n.maximum??""} step=${n.step??"any"}
              @input=${h=>this._draft=h.target.value} />${e.unit?c` ${e.unit}`:g}${d?c` <span class="secondary">(${d})</span>`:g}`}
        <button class="primary" type="submit" ?disabled=${this._busy||this._draft===""||l||!u}>
          ${a(t,"write_now")}
        </button>
        <button class="link" type="button" @click=${()=>this._editing=void 0}>${a(t,"cancel")}</button>
        <div class="secondary">
          ${a(t,"current")}${t==="fr"?" ":""}: ${xe(e,i,t)??"-"}
        </div>
        ${this._curvePreviewLine(e)}
        <div class="secondary">${a(t,n.risk==="comfort"?"comfort_note":n.risk==="boiler"?"boiler_note":"regulation_note")}</div>
        ${this._technical(a(t,"path_short",{address:n.address??"",register:n.register??"",source:n.source}))}
        ${this._tree?.writes&&!u?this._switchOffHint():g}
      </form>`}_rowByKey(e){if(e)for(let t of this._tree?.devices??[]){let n=t.rows.find(i=>i.key===e);if(n)return n}}_curveValue(e,t){let n=this._rowByKey(e.inputs[t]);if(!n)return null;let i=le(n,this._readings)?.values[n.index];if(i===void 0||i==="")return null;let o=Number(i);return Number.isFinite(o)&&!$e(n,i)?o:null}_curveDraft(e){let t=["slope","room_normal","room_setback"].find(o=>e.inputs[o]&&e.inputs[o]===this._editing);if(!t||this._draft.trim()==="")return null;let n=Number(this._draft),i=this._rowByKey(e.inputs[t])?.writable;return!Number.isFinite(n)||!i||i.minimum!=null&&n<i.minimum||i.maximum!=null&&n>i.maximum?null:{role:t,value:n}}_roomAfter(e,t,n){return n.role==="slope"?t:this._curveValue(e,n.role)===t?n.value:t}_degrees(e,t="\xB0C"){return`${te(Math.round(e*10)/10,this._lang)} ${t}`}_curvePreviewLine(e){let t=this._lang,n=this._tree?.devices.flatMap(h=>h.curves??[]).find(h=>["slope","room_normal","room_setback"].some(p=>h.inputs[p]===e.key));if(!n)return g;let i=this._curveDraft(n),o=this._curveValue(n,"slope"),l=this._curveValue(n,"room"),u=this._curveValue(n,"outside");if(!i||o===null||l===null||u===null)return g;let d=ut(n.formula,i.role==="slope"?i.value:o,this._roomAfter(n,l,i),u);return c`<div class="secondary">
      ${a(t,"curve_preview_line",{outside:this._degrees(u),before:this._degrees(ut(n.formula,o,l,u)),after:this._degrees(d)})}
      ${a(t,"curve_preview_drawn")}
      ${i.role==="slope"&&vs(o,i.value)?c`<div>${a(t,"curve_step")}</div>`:g}
    </div>`}_curveView(e){let t=this._lang,n=e.formula,i=k=>this._curveValue(e,k),o=k=>z(this._rowByKey(e.inputs[k])?.label,t),l=i("slope"),u=i("outside"),d=i("computed"),h=i("room"),p=["slope","room","outside","computed"].filter(k=>i(k)===null).map(o),_=c`<p class="secondary">${a(t,"curve_intro",{status:["proposed","accepted"].includes(n.status)?a(t,`curve_status_${n.status}`):n.status||n.id})}</p>`,f=n.label?.en?z(n.label,t):a(t,"curve_title"),w=c`<h3>${f}</h3>`;if(l===null)return c`<section class="curve">${w}${_}<p>${a(t,"curve_missing",{inputs:p.join(", ")})}</p></section>`;let S=this._curveDraft(e),v=[],{rooms:j,unread:C}=ws(Object.keys(e.inputs),{room:h,room_normal:i("room_normal"),room_setback:i("room_setback"),room_frost:i("room_frost")});if(p.push(...C.map(o)),!j.length)return c`<section class="curve">${w}${_}<p>${a(t,"curve_missing",{inputs:p.join(", ")})}</p></section>`;for(let[k,N]of j){let Q=k==="room_setback"?"setback":k==="room_frost"?"frost":"normal";if(v.push({role:k,kind:Q,title:`${o(k)} ${this._degrees(N)}`,slope:l,room:N,segments:En(n,l,N)}),k!=="room_frost"&&S&&(S.role==="slope"||S.role===k||k==="room"&&this._roomAfter(e,N,S)!==N)){let Y=S.role==="slope"?N:S.role===k?S.value:this._roomAfter(e,N,S),oe=S.role==="slope"?S.value:l;v.push({role:k,kind:"preview",title:a(t,"curve_preview_of",{name:`${o(k)} ${this._degrees(Y)}`}),slope:oe,room:Y,segments:En(n,oe,Y)})}}let P=ys(v.map(k=>k.role)),K=v.filter(k=>P(k.role)).flatMap(k=>k.segments.flatMap(N=>N.points));if(!K.length)return c`<section class="curve">${w}${_}
        <p>${a(t,"curve_none",{slope:te(l,t)})}</p></section>`;let H=i("flow_min"),O=i("flow_max"),x=this._rowByKey(e.inputs.changeover),R=x&&Ce(x,le(x,this._readings)?.values[x.index]??"")?null:i("changeover"),y=u!==null&&d!==null?[u,d]:null,M=zn([...K.map(k=>k[0]),...y?[y[0]]:[]],5);for(let k of v)P(k.role)||(k.segments=k.segments.map(N=>ks(N,M.min,M.max)).filter(N=>N!==null));let I=n.not_established??[],G=v.flatMap(k=>{let N=$s(n,k.slope,k.room)?.filter(([Q])=>Q>=M.min-1e-9&&Q<=M.max+1e-9);return N&&N.length>1?[{title:k.title,band:N}]:[]}),V=zn([...v.flatMap(k=>k.segments.flatMap(N=>N.points)).map(k=>k[1]),...G.flatMap(k=>k.band.flatMap(([,N,Q])=>[N,Q])),...y?[y[1]]:[],...[H,O].filter(k=>k!==null)],10),b=640,T=300,$=44,D=16,E=12,A=34,q=k=>$+(M.max-k)/(M.max-M.min)*(b-$-D),B=k=>E+(V.max-k)/(V.max-V.min)*(T-E-A),m=k=>Math.round(k*10)/10,L=k=>k.points.map(([N,Q],Y)=>`${Y?"L":"M"}${m(q(N))},${m(B(Q))}`).join(""),U=(k,N,Q)=>{if(k===null)return g;let Y=`${o(N)} ${this._degrees(k)}`;if(Q)return F`<g class="reference"><title>${Y}</title>
          <line x1=${$} x2=${b-D} y1=${m(B(k))} y2=${m(B(k))}></line>
          <text x=${b-D-2} y=${m(B(k))-3} text-anchor="end">${Y}</text></g>`;if(k>M.max||k<M.min)return g;let oe=q(k)>($+b-D)/2;return F`<g class="reference"><title>${Y}</title>
        <line x1=${m(q(k))} x2=${m(q(k))} y1=${E} y2=${T-A}></line>
        <text x=${m(q(k))+(oe?-3:3)} y=${E+10} text-anchor=${oe?"end":"start"}>${Y}</text></g>`},Z=y&&h!==null?ut(n,l,h,y[0]):null,ne=Z!==null&&d!==null?bs(Z,d):null,se=Tn(n,l),_e=`curve-hatch-${e.circuit}`,ge=k=>{let N=xs(k,Q=>Q in ae.en);return N?a(t,N,{low:te(n.established.slope[0],t),high:te(n.established.slope[1],t)}):k},me=[];for(let{title:k,band:N}of G){let Q=[...N.map(([Y,,oe])=>[Y,oe]),...N.map(([Y,oe])=>[Y,oe]).reverse()];me.push(F`<path class="unestablished" fill="url(#${_e})" d=${Q.map(([Y,oe],ai)=>`${ai?"L":"M"}${m(q(Y))},${m(B(oe))}`).join("")+"Z"}><title>${k} — ${ge("jump_slope_9_5_to_10")}</title></path>`)}I.includes("flow_max")&&O!==null&&O<V.max&&me.push(F`<rect class="unestablished" fill="url(#${_e})" x=${$} width=${b-D-$} y=${E}
        height=${m(B(O)-E)}><title>${ge("flow_max")}</title></rect>`),I.includes("changeover")&&R!==null&&R>M.min&&R<M.max&&me.push(F`<rect class="unestablished" fill="url(#${_e})" x=${$} width=${m(q(R)-$)} y=${E}
        height=${T-A-E}><title>${ge("changeover")}</title></rect>`);let Oe=["established","chart","assumed"].filter(k=>v.some(N=>N.segments.some(Q=>Q.support===k))),Un=k=>a(t,k==="established"?"curve_established":k==="chart"?"curve_chart_only":"curve_assumed");return c`<section class="curve">
      ${w}${_}
      <svg viewBox="0 0 ${b} ${T}" role="img" aria-label=${f}>
        <defs><pattern id=${_e} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6"></line></pattern></defs>
        ${me}
        <g class="grid">
          ${V.ticks.map(k=>F`<line x1=${$} x2=${b-D} y1=${m(B(k))} y2=${m(B(k))}></line>
            <text x=${$-6} y=${m(B(k))+4} text-anchor="end">${te(k,t)}</text>`)}
          ${M.ticks.map(k=>F`<text x=${m(q(k))} y=${T-A+16} text-anchor="middle">${te(k,t)}</text>`)}
          <text x=${(b+$)/2} y=${T-2} text-anchor="middle">${o("outside")} (°C)</text>
          <text x="10" y=${E+(T-E-A)/2} text-anchor="middle"
            transform="rotate(-90 10 ${E+(T-E-A)/2})">${o("computed")} (°C)</text>
        </g>
        ${U(H,"flow_min",!0)}${U(O,"flow_max",!0)}
        ${U(R,"changeover",!1)}
        ${v.map(k=>k.segments.map(N=>F`<path class="line ${k.kind} ${N.support}" d=${L(N)}>
          <title>${k.title} — ${Un(N.support)}</title></path>`))}
        ${y?F`<circle class="now" cx=${m(q(y[0]))} cy=${m(B(y[1]))} r="5">
              <title>${a(t,"curve_point",{outside:this._degrees(y[0]),published:this._degrees(y[1])})}</title>
            </circle>`:g}
      </svg>
      <ul class="legend">
        ${v.map(k=>c`<li><span class="swatch ${k.kind}"></span>${k.title}</li>`)}
        ${Oe.map(k=>c`<li><span class="swatch style ${k}"></span>${Un(k)}</li>`)}
        ${me.length?c`<li><span class="swatch hatch"></span>${a(t,"curve_unestablished_area")}</li>`:g}
        ${y?c`<li><span class="swatch dot"></span>${a(t,"curve_now")}</li>`:g}
      </ul>
      ${y?c`<p>${a(t,"curve_point",{outside:this._degrees(y[0]),published:this._degrees(y[1])})}
            ${Z!==null?ne!==null?c`<strong>${a(t,"curve_gap",{computed:this._degrees(Z),room:this._degrees(h),difference:te(Math.round(ne*10)/10,t)})}</strong>`:a(t,"curve_agrees",{computed:this._degrees(Z)}):g}</p>`:g}
      ${p.length?c`<p class="secondary">${a(t,"curve_missing",{inputs:p.join(", ")})}</p>`:g}
      ${se?c`<p>${a(t,l>=n.chart.slope[0]-1e-9&&l<=n.chart.slope[1]+1e-9?"curve_slope_chart":"curve_slope_beyond_chart",{slope:te(l,t),low:te(n.established.slope[0],t),high:te(n.established.slope[1],t),chartLow:te(n.chart.slope[0],t),chartHigh:te(n.chart.slope[1],t)})}</p>`:g}
      <p class="secondary">${a(t,"curve_not_clamped")}</p>
      ${I.length?c`<details class="unestablished"><summary>${a(t,"curve_ne_title",{n:I.length})}</summary>
            <ul>${[...I].sort((k,N)=>+!An.includes(k)-+!An.includes(N)).map(k=>c`<li>${ge(k)}</li>`)}</ul></details>`:g}
    </section>`}_startEdit(e){this._draft=nn(e,le(e,this._readings)),this._editing=e.key}_dayText(e,t){let n=e?.[t];return n==null?null:Me(n.map(([i,o])=>[oi(i),oi(o)]))}_startWeek(e){let t=this._programs[e.key],n={};for(let i=1;i<=7;i++)n[String(i)]=this._dayText(t,String(i))??"";this._weekDraft={...this._weekDraft,[e.key]:n},this._weekBase={...this._weekBase,[e.key]:{...t}},this._weekResult={...this._weekResult,[e.key]:void 0}}_weekReceived(e,t){let n=this._weekDraft[e];if(!n)return;let i={...this._weekBase[e]},o={...n};for(let l of Object.keys(n)){let u=this._dayText(t,l);u!==null&&(this._dayText(i,l)===null&&n[l].trim()===""&&(o[l]=u),i[l]=t[l])}this._weekBase={...this._weekBase,[e]:i},this._weekDraft={...this._weekDraft,[e]:o}}_setDay(e,t,n){this._weekDraft={...this._weekDraft,[e]:{...this._weekDraft[e],[t]:n}};let i=`${e}|${t}`;if(this._dragError[i]){let o={...this._dragError};delete o[i],this._dragError=o}}_changed(e){let t=this._weekDraft[e.key]??{},n=this._programs[e.key];return Object.keys(t).filter(i=>{let o=this._dayText(n,i)??this._dayText(this._weekBase[e.key],i);if(o===null&&t[i].trim()==="")return!1;let l=We(t[i]);return("ranges"in l?Me(l.ranges):t[i])!==o})}_unwritten(){return(this._tree?.devices??[]).flatMap(e=>e.programs.map(t=>({device:e,program:t}))).filter(({program:e})=>this._weekDraft[e.key]!==void 0&&this._changed(e).length>0)}_mayLeave(){let e=this._unwritten();if(!e.length)return!0;let t=e.map(n=>`${z(n.device.label,this._lang)} \u2014 ${z(n.program.label,this._lang)}`).join(", ");return window.confirm(a(this._lang,"leave_unwritten",{programs:t}))}async _writeWeek(e){let t=this._weekDraft[e.key],n={};for(let u of this._changed(e))n[u]=t[u];this._weekResult={...this._weekResult,[e.key]:{text:a(this._lang,"writing"),error:!1}};let i=await this._call({type:"weishaupt/panel/write_days",program:e.key,days:n}),o=this._lang;if(i.status==="refused"){this._weekResult={...this._weekResult,[e.key]:this._resultText(i)};return}this._weekResult={...this._weekResult,[e.key]:{text:this._daysWritten(i),error:!1}};let l={...this._weekDraft};delete l[e.key],this._weekDraft=l}_daysWritten(e){let t=this._lang,n=re[t]??re.en;return Object.entries(e.days??{}).map(([i,o])=>a(t,"written_line",{before:`${n[Number(i)-1]} ${o.before??"-"}`,after:o.after??"",frame:o.frames?.length?` (${o.frames.join(", ")})`:"",result:o.result_text??o.result??""})).join(" \xB7 ")}async _writeCopy(e){let t=this._copy;if(!t?.to)return;let n=Ct(this._programs[e.key],this._programs[t.to]);if(!n||!n.changed.length)return;let i=Object.fromEntries(n.days.filter(l=>l.changed).map(l=>[l.day,l.after]));this._copy={...t,result:{text:a(this._lang,"writing"),error:!1}};let o=await this._call({type:"weishaupt/panel/write_days",program:t.to,days:i});this._copy={...t,result:o.status==="refused"?this._resultText(o):{text:this._daysWritten(o),error:!1}}}_copyBox(e){let t=this._lang,n=this._copy,i=this._tree?.writes;if(!n||n.from!==e.key||!this._tree||!i)return g;let o=Sn(this._tree,e),l=o.find(_=>_.program.key===n.to),u=l?Ct(this._programs[e.key],this._programs[l.program.key]):null,d=re[t]??re.en,h=u?ps(u,i.writes_last_hour,i.max_per_hour):!1,p=()=>this._copy=void 0;return c`<div class="copy-box" role="group" aria-label=${a(t,"copy_program")}>
      <label>${a(t,"copy_program_to")}
        <select @change=${_=>this._copy={from:e.key,to:_.target.value}}>
          <option value="" ?selected=${!n.to}>…</option>
          ${o.map(_=>c`<option value=${_.program.key} ?selected=${_.program.key===n.to}>
            ${z(_.device,t)} — ${z(_.program.label,t)}</option>`)}
        </select>
      </label>
      ${l&&u?c`<table class="copy-preview">
              <thead><tr>
                <th scope="col"><span class="visually-hidden">${a(t,"programs")}</span></th>
                <th scope="col">${a(t,"copy_before")}</th>
                <th scope="col">${a(t,"copy_after")}</th>
              </tr></thead>
              <tbody>
                ${u.days.map(_=>c`<tr class=${_.changed?"changed":""}>
                  <th scope="row">${d[Number(_.day)-1]}</th>
                  <td>${_.before??c`<span class="secondary">${a(t,"day_unread")}</span>`}</td>
                  <td>${_.changed?_.after:c`<span class="secondary">${a(t,"copy_same")}</span>`}</td>
                </tr>`)}
              </tbody>
            </table>
            <p class="secondary">
              ${u.changed.length?a(t,u.changed.length===1?"cost_one":"cost",{days:u.changed.length,writes:u.writes,used:i.writes_last_hour,max:i.max_per_hour}):a(t,"copy_nothing")}
            </p>
            ${u.changed.length&&!h?c`<p class="error" role="alert">${a(t,"copy_over_limit",{writes:u.writes,left:Math.max(0,i.max_per_hour-i.writes_last_hour),max:i.max_per_hour})}</p>`:g}
            ${this._switchOn()?g:this._switchOffHint()}`:g}
      <div class="actions">
        <button class="link" @click=${p}>${a(t,"cancel")}</button>
        <button class="primary"
          ?disabled=${this._busy||!u||!u.changed.length||!h||!this._switchOn()}
          @click=${()=>this._writeCopy(e)}>
          ${a(t,u?.changed.length===1?"copy_write_one":"copy_write",{n:u?.changed.length??0})}</button>
      </div>
      ${n.result?c`<p class=${n.result.error?"error":"secondary"} role="status">${n.result.text}</p>`:g}
    </div>`}_copyDay(e,t,n){let i=this._weekDraft[e][t],o=n==="all"?["1","2","3","4","5","6","7"]:n==="weekdays"?["1","2","3","4","5"]:n==="weekend"?["6","7"]:[n],l={...this._weekDraft[e]};for(let u of o)u!==t&&(l[u]=i);this._weekDraft={...this._weekDraft,[e]:l}}_dragStart(e,t,n){let i=e.currentTarget;if(e.target.classList.contains("bar"))return;let o=i.getBoundingClientRect(),l=(e.clientX-o.left)/o.width;this._drag={program:t,day:n,from:l,element:i};let[u,d]=kt(l,l);this._dragPreview={program:t,day:n,start:u,end:d},i.setPointerCapture(e.pointerId)}_dragMove(e){let t=this._drag;if(!t)return;let n=t.element.getBoundingClientRect(),[i,o]=kt(t.from,(e.clientX-n.left)/n.width);this._dragPreview={program:t.program,day:t.day,start:i,end:o}}_dragCancel(){this._drag=void 0,this._dragPreview=void 0}_dragEnd(e){let t=this._drag;if(this._drag=void 0,this._dragPreview=void 0,!t)return;let n=t.element.getBoundingClientRect(),i=We(this._weekDraft[t.program][t.day]);if(!("ranges"in i))return;let o=kr(i.ranges,t.from,(e.clientX-n.left)/n.width);o?this._setDay(t.program,t.day,Me(o)):this._dragError={...this._dragError,[`${t.program}|${t.day}`]:"day_too_many"}}_removeRange(e,t,n){let i=We(this._weekDraft[e][t]);"ranges"in i&&this._setDay(e,t,Me(i.ranges.filter((o,l)=>l!==n)))}_clock(){let e=this._tree?.clock.entity_id,t=e?this.hass.states[e]:void 0;if(!e||!t||Number.isNaN(Number(t.state)))return g;let n=this._lang,i=Math.round(Number(t.state)),o=i===0?a(n,"clock_on_time"):a(n,i>0?"clock_ahead":"clock_behind",{n:Math.abs(i)});return c`<button class="clock link" @click=${()=>this._open(e)}>
      ${a(n,"clock_line",{label:a(n,"clock_offset"),text:o})}
    </button>`}_searchActive(){return this._query.trim()!==""||this._filter!=="all"}_clearSearch(){this._query="",this._filter="all"}_searchBar(){let e=this._lang,t=[["all",a(e,"filter_all")],["writable",a(e,"filter_writable")],["followed",a(e,"filter_followed")],["unread",a(e,"filter_unread")]];return c`<div class="search-bar" role="search">
      <input
        type="search"
        .value=${this._query}
        placeholder=${a(e,"search_placeholder")}
        aria-label=${a(e,"search_placeholder")}
        @input=${n=>this._query=n.target.value}
        @keydown=${n=>n.key==="Escape"&&this._clearSearch()}
      />
      <div class="filters" role="group">
        ${t.map(([n,i])=>c`<button
            type="button"
            class="filter-pill ${this._filter===n?"active":""}"
            aria-pressed=${this._filter===n?"true":"false"}
            @click=${()=>this._filter=n}
          >
            ${i}
          </button>`)}
      </div>
      ${this._searchActive()?c`<button type="button" class="link" @click=${()=>this._clearSearch()}>${a(e,"search_clear")}</button>`:g}
    </div>`}_searchView(e){let t=this._lang,n=e.devices.map(o=>({device:o,rows:o.rows.filter(l=>Mr(l,this._query,this._filter,this._readings,t))})).filter(o=>o.rows.length>0),i=n.reduce((o,l)=>o+l.rows.length,0);return c`<h2>${a(t,i===1?"search_results_one":"search_results",{n:i})}</h2>
      ${i===0?c`<p class="secondary">${a(t,"search_empty")}</p>`:n.map(({device:o,rows:l})=>c`<h3>${z(o.label,t)} (${l.length})</h3>
              ${this._table(l)}`)}`}_body(e){let t=e.devices.find(n=>n.id===this._device);return c`<div class=${this.narrow?"layout narrow":"layout"}>
      <nav aria-label=${a(this._lang,"devices")}>${this._nav(e)}</nav>
      <main>
        ${this._searchActive()?this._searchView(e):this._menu===Ue?this._overview(e):this._menu===_t?this._journalView():this._menu===gt?this._snapshotsView(e):this._menu===Ot?c`<weishaupt-checks .hass=${this.hass} .tree=${e} .language=${this._lang}></weishaupt-checks>`:this._menu===mt?this._loggerView(e):this._menu===Ht?this._definitions(e):this._menu===Nt?(()=>{let n=this._faults?.find(i=>i.device===this._device);return n?this._faultsView(n):c`<p class="secondary">${a(this._lang,"loading")}</p>`})():t?this._device_view(t):g}
      </main>
    </div>`}_faultBadge(e){let t=this._faults?.find(i=>i.device===e);if(!t)return 0;let n=t.history?.entries?.length??0;return n>0?n:(t.counters??[]).filter(i=>(i.count??0)>0).length}_menuPendingCount(e,t){let n=e.rows.filter(o=>(o.menu===t||In(e.menus,o.menu,t))&&o.follow&&this._pending[o.follow.entity_id]!==void 0).length,i=t===Vn?e.programs.filter(o=>o.follow&&this._pending[o.follow.entity_id]!==void 0).length:0;return n+i}_toggleFold(e,t){e!==this._pageDevice()&&(this._folds={...this._folds,[e]:t},this._entryId&&js(this._storage(),this._entryId,e,t))}_nav(e){if(!this.narrow)return this._navTree(e);let t=()=>{this._navOpen=!1,this.renderRoot.querySelector("button.choose")?.focus()};return c`<div @keydown=${n=>n.key==="Escape"&&this._navOpen&&t()}>
      <button type="button" class="choose" aria-expanded=${this._navOpen?"true":"false"} aria-controls="nav-tree"
        @click=${()=>this._navOpen=!this._navOpen}>
        <span>${this._pageName(e)}</span><span class="chevron" aria-hidden="true"></span>
      </button>
      <div id="nav-tree" ?hidden=${!this._navOpen}>${this._navTree(e,t)}</div>
    </div>`}_pageName(e){let t=this._lang;if(this._searchActive())return a(t,"devices");let n={[Ue]:"overview",[_t]:"journal",[gt]:"snapshots",[Ot]:"checks",[mt]:"logger",[Ht]:"definitions"};if(this._menu&&n[this._menu])return a(t,n[this._menu]);let i=e.devices.find(l=>l.id===this._device);if(!i)return a(t,"devices");let o=this._menu===Nt?a(t,"faults"):z(i.menus.find(l=>l.id===this._menu)?.label,t);return[z(i.label,t),o].filter(Boolean).join(" \u203A ")}_navTree(e,t){let n=this._lang,i=this._pageDevice(),o=this._pendingFaults(e),l=(_,f,w,S,v="")=>{let j=!this._searchActive()&&this._device===_&&this._menu===f;return c`<li>
        <button
          class="menu depth${S}"
          aria-current=${j?"page":"false"}
          @click=${()=>{this._device=_,this._menu=f,this._searchActive()&&this._clearSearch(),t?.()}}
        >
          <span>${w}</span>
          ${v?c`<span class="nav-badge">${v}</span>`:g}
        </button>
      </li>`},u=_=>{let f=zs(this._folds,_.id,i,e.devices.length),w=this._faultBadge(_.id),S=o[_.id]??0,v=_.programs.some(P=>this._weekDraft[P.key]!==void 0),j=f?0:[..._.rows,..._.programs].filter(P=>P.follow&&this._pending[P.follow.entity_id]!==void 0).length,C=f?"":j?String(j):v?"\u2022":"";return c`<li>
        <button type="button" class="device" aria-expanded=${f?"true":"false"} aria-controls=${`nav-${_.id}`}
          aria-disabled=${_.id===i?"true":"false"} @click=${()=>this._toggleFold(_.id,!f)}>
          <span class="chevron" aria-hidden="true"></span>
          <span class="device-name">${z(_.label,n)}</span>
          ${C?c`<span class="nav-badge">${C}</span>`:g}
          ${S?c`<span class="nav-badge fault">${a(n,S===1?"nav_fault_one":"nav_faults",{n:S})}</span>`:g}
        </button>
        <ul id=${`nav-${_.id}`} ?hidden=${!f}>
          ${$t(_.menus).map(([P,K])=>{let H=this._menuPendingCount(_,P.id),O=P.id===Vn&&v?"\u2022":H>0?String(H):"";return l(_.id,P.id,z(P.label,n),K,O)})}
          ${this._faults?.some(P=>P.device===_.id)?l(_.id,Nt,a(n,"faults"),0,w>0?String(w):""):g}
        </ul>
      </li>`},d=this._device??"",h=c`${l(d,_t,a(n,"journal"),0)}
      ${l(d,gt,a(n,"snapshots"),0)}
      ${l(d,Ot,a(n,"checks"),0)}
      ${l(d,mt,a(n,"logger"),0)}
      ${l(d,Ht,a(n,"definitions"),0)}`,p=Es(e.devices);return c`<ul>
      ${l(d,Ue,a(n,"overview"),0)}
      <li class="nav-sep" aria-hidden="true"></li>
      ${p.map(({group:_,devices:f})=>_===null?f.map(u):c`<li>
            <span class="nav-group" id=${`nav-group-${_}`}>${a(n,`nav_${_}`)}</span>
            <ul aria-labelledby=${`nav-group-${_}`}>${f.map(u)}</ul>
          </li>`)}
      <li class="nav-sep" aria-hidden="true"></li>
      ${h}
    </ul>`}_device_view(e){let t=this._lang,n=e.menus.find(l=>l.id===this._menu),i=[e.addresses.length?`${a(t,"address")} ${e.addresses.join(", ")}`:"",e.software?`${a(t,"software")} ${e.software}`:"",e.hardware?`${a(t,"hardware")} ${e.hardware}`:""].filter(Boolean),o=$t(e.menus).filter(([l])=>l.id===this._menu||In(e.menus,l.id,this._menu??"")).map(([l])=>[l,e.rows.filter(u=>u.menu===l.id)]).filter(([,l])=>l.length);return c`<h2>${z(e.label,t)}${n?c` — ${z(n.label,t)}`:g}</h2>
      ${i.length?this._technical(i.join(" \xB7 ")):g}
      ${e.heating_module?c`<p>${a(t,"module_here")}</p>`:g}
      ${e.rows.some(l=>!l.listened&&l.read&&!l.passive)?this._readBar(e.id):g}
      ${this._menu===Vn?this._programs_view(e):g}
      ${(e.curves??[]).filter(l=>o.some(([,u])=>u.some(d=>d.key===l.inputs.slope))).map(l=>this._curveView(l))}
      ${o.some(([,l])=>l.some(u=>u.writable?.offered&&!u.edited_on))?c`<p class="secondary">${a(t,"write_hint")}</p>`:g}
      ${o.map(([l,u])=>{let{shown:d,folded:h}=br(u,this._readings,_=>this._editing===_.key||this._rowResult[_.key]!==void 0||_.follow!==null&&this._pending[_.follow.entity_id]!==void 0),p=u.some(_=>!_.listened&&_.read&&!_.passive)?this._readBar(e.id,l.id):g;return c`${l.id!==this._menu?c`<h3>${z(l.label,t)}</h3>`:g}
          <div class="table-tools">
            ${h.length?g:p}
            ${u.some(_=>_.follow&&!_.follow.blocked)?c`<span>
                  <button class="ghost" @click=${()=>this._pending=St(this._pending,u.map(_=>_.follow),!0)}>
                    ${a(t,"follow_all")}</button>
                  <button class="ghost" @click=${()=>this._pending=St(this._pending,u.map(_=>_.follow),!1)}>
                    ${a(t,"follow_none")}</button>
                </span>`:g}
          </div>
          ${this._table(d,h.length?{rows:h,id:`${e.id}|${l.id}`,tools:p}:void 0)}`})}`}_foldLine(e,t){return c`<tr role="row" class="fold-row"><td role="cell" colspan="8"><div>
      <button type="button" class="fold" data-fold=${e.id} aria-expanded=${t?"true":"false"}
        @click=${()=>this._unreadOpen={...this._unreadOpen,[e.id]:!t}}>
        <span class="chevron" aria-hidden="true"></span>${a(this._lang,"rows_unread",{n:e.rows.length})}
      </button>
      ${e.tools}
    </div></td></tr>`}_codeHeader(){let e=this._lang,t={"":"asc",asc:"desc",desc:""},n=this._codeSort;return c`<th scope="col" role="columnheader" class="sorting" aria-sort=${n==="asc"?"ascending":n==="desc"?"descending":"none"}>
      <button type="button" class="sort" title=${a(e,"sort_by_code")} @click=${()=>this._codeSort=t[n]}>
        ${a(e,"code")}<span aria-hidden="true">${n==="asc"?" \u25B2":n==="desc"?" \u25BC":" \u2195"}</span>
      </button>
    </th>`}_codeCell(e){let t=ln(e);if(!t)return c`<td role="cell"></td>`;let n=Cr(e,this._lang);return c`<td role="cell" class="nowrap code" data-label=${a(this._lang,"code")}><abbr title=${n} aria-label=${`${t} (${n})`}>${t}</abbr></td>`}_table(e,t){let n=this._lang;this._tick;let i=t!==void 0&&this._unreadOpen[t.id]===!0;return c`<div class="scroll">
        <table class="settings" role="table">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">${a(n,"name")}</th>
              ${this._codeHeader()}
              <th scope="col" role="columnheader">${a(n,"value")}</th>
              <th scope="col" role="columnheader">${a(n,"age")}</th>
              <th scope="col" role="columnheader">${a(n,"range")}</th>
              <th scope="col" role="columnheader">${a(n,"write")}</th>
              <th scope="col" role="columnheader">${a(n,"entity")}</th>
              <th scope="col" role="columnheader">${a(n,"follow")}</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            ${dn(e,this._codeSort).map(o=>this._row(o))}
            ${t?this._foldLine(t,i):g}
            ${t&&i?dn(t.rows,this._codeSort).map(o=>this._row(o)):g}
          </tbody>
        </table>
      </div>`}_row(e){let t=this._lang,n=le(e,this._readings),i=xe(e,n,t),o=mr(z(e.description,t),z(e.label,t))?"":z(e.description,t),l=n||e.passive||e.experimental,u=rn(e,t);return c`<tr role="row">
      <th scope="row" role="rowheader">
        ${z(e.label,t)}
        ${o?c`<div class="description">${o}</div>`:g}
      </th>
      ${this._codeCell(e)}
      <td role="cell" class="nowrap num value">${i??c`<span class="secondary ${rt(e)==="not_listened"?"":"reason"}">${a(t,rt(e))}</span>`}${this._spark(e)}</td>
      <td role="cell" class="secondary nowrap" data-label=${l?a(t,"age"):g}>
        ${n?this._age(n):""}${n?.kept?c`<div class="kept">${a(t,"kept")}</div>`:g}${e.passive?c`<div>${a(t,"passive")}</div>`:g}${e.experimental?c`<div class="kept">${e.experimental} — ${a(t,"experimental")}</div>`:g}${n?.once&&!e.passive?c`<div class="kept">${a(t,"read_once")}</div>`:g}
      </td>
      <td role="cell" class="nowrap num" data-label=${u?a(t,"range"):g}>${u}</td>
      <td role="cell" class="write">${this._writeCell(e)}</td>
      <td role="cell">
        ${e.entity_id?c`<button class="ghost" @click=${()=>this._open(e.entity_id)}>${a(t,"open")}</button>`:g}
      </td>
      <td role="cell" class="follow-cell" data-label=${e.follow?a(t,"follow"):g}>${this._followCell(e.follow,!1,z(e.label,t))}</td>
    </tr>${this._editing===e.key?c`<tr role="row" class="edit-row"><td role="cell" colspan="8">${this._editForm(e)}</td></tr>`:g}`}_unreadProgram(e,t){let n=this._lang,i=this._queued[e.key],o=this._weekResult[e.key],l=e.edited_on||!e.read?t:i!==void 0?xt(i,n):a(n,e.listened?"waiting":"day_unread"),u=Math.round(e.to_read*2.2);return c`<section class="program unread">
      <div class="program-line">
        <h3>
          ${z(e.label,n)}
          ${e.stored_only?c`<span class="badge">${a(n,"stored_only_badge")}</span>`:g}
        </h3>
        <span class="secondary" role="status">${l}</span>
        <span class="program-actions">
          ${e.read&&!e.listened&&e.to_read>0&&i===void 0?c`<button class="link" title=${a(n,"read_cost",{n:e.to_read,s:u})}
                @click=${()=>this._readProgram(e.key)}>${a(n,"read_program",{s:u})}</button>`:g}
          ${e.writable&&this._tree?.writes?c`<button class="link" @click=${()=>this._startWeek(e)}>${a(n,"edit_days")}</button>`:g}
          ${e.entity_id?c`<button class="link" @click=${()=>this._open(e.entity_id)}>${a(n,"open")}</button>`:g}
          ${this._followCell(e.follow)}
        </span>
      </div>
      ${e.stored_only?c`<p class="secondary">${a(n,"stored_only_note")}</p>`:g}
      ${o?c`<p class=${o.error?"error":"secondary"} role="status">
            ${o.text}
            <button class="ghost" type="button" aria-label=${a(n,"dismiss")} @click=${()=>this._dismissWeekResult(e.key)}>×</button>
          </p>`:g}
    </section>`}_programs_view(e){let t=this._lang,n=re[t]??re.en,i=this._tree?.writes;return c`${e.programs.map(o=>{let l=this._programs[o.key],u=this._weekDraft[o.key],d=u!==void 0,h=d?this._changed(o):[],p=d?Object.fromEntries(Object.entries(u).map(([v,j])=>{let C=We(j);return[v,"error"in C?C.error:null]})):{},_=Object.values(p).some(Boolean),f=Object.values(l??{}).some(v=>v!=null),w=o.edited_on?a(t,"edited_on_program",{program:z(o.edited_on.label,t),device:z(o.edited_on.device,t)}):o.read?o.listened?o.writable?a(t,"editable"):a(t,e.heating_module?"module_not_editable":"not_editable"):a(t,f?"program_not_listened":"day_unread"):a(t,"not_read_program"),S=this._weekResult[o.key];return!d&&!f?this._unreadProgram(o,w):c`<section class="program">
        <h3>
          ${z(o.label,t)}
          ${o.stored_only?c`<span class="badge">${a(t,"stored_only_badge")}</span>`:g}
          ${o.entity_id?c`<button class="link" @click=${()=>this._open(o.entity_id)}>${a(t,"open")}</button>`:g}
          ${o.writable&&i&&!d?c`<button class="link" @click=${()=>this._startWeek(o)}>${a(t,"edit_days")}</button>`:g}
          ${i&&!d&&!e.heating_module&&this._tree&&Ct(l,void 0)&&Sn(this._tree,o).length?c`<button class="link" aria-expanded=${this._copy?.from===o.key?"true":"false"}
                @click=${()=>this._copy=this._copy?.from===o.key?void 0:{from:o.key,to:""}}>
                ${a(t,"copy_program")}</button>`:g}
          ${this._followCell(o.follow)}
        </h3>
        <p class="secondary">${w}</p>
        ${this._copyBox(o)}
        ${o.stored_only?c`<p class="secondary">${a(t,"stored_only_note")}</p>`:g}
        ${o.read&&!o.listened&&(o.to_read>0||this._queued[o.key]!==void 0)?this._queued[o.key]!==void 0?c`<p class="secondary" role="status">${xt(this._queued[o.key],t)}</p>`:c`<p>
                <button class="link" @click=${()=>this._readProgram(o.key)}>${a(t,"read_now")}</button>
                <span class="secondary"
                  >${a(t,"read_cost",{n:o.to_read,s:Math.round(o.to_read*2.2)})}</span
                >
              </p>`:g}
        ${d?c`<p class="secondary">${a(t,"drag_hint")}</p>`:g}
        ${d?c`<table class="week">
          <caption class="visually-hidden">${z(o.label,t)}</caption>
          <thead>
            <tr>
              <th scope="col"><span class="visually-hidden">${a(t,"programs")}</span></th>
              <td class="scale" aria-hidden="true">
                ${[0,6,12,18,24].map(v=>c`<span style="left:${v/24*100}%">${v}</span>`)}
              </td>
            </tr>
          </thead>
          <tbody>
            ${n.map((v,j)=>{let C=String(j+1);if(d){let P=We(u[C]),K="ranges"in P?P.ranges:[],H=p[C]??this._dragError[`${o.key}|${C}`]??null,O=this._dragPreview?.program===o.key&&this._dragPreview.day===C?this._dragPreview:void 0;return c`<tr class=${h.includes(C)?"changed":""}>
                  <th scope="row">${v}</th>
                  <td>
                    <div
                      class="day editable"
                      aria-hidden="true"
                      @pointerdown=${x=>this._dragStart(x,o.key,C)}
                      @pointermove=${x=>this._dragMove(x)}
                      @pointerup=${x=>this._dragEnd(x)}
                      @pointercancel=${()=>this._dragCancel()}
                    >
                      ${K.map(([x,R],y)=>c`<span
                          class="bar"
                          title=${a(t,"bar_remove_hint",{range:`${je(x)}-${je(R)}`})}
                          style="left:${x/1440*100}%;width:${(R-x)/1440*100}%"
                          @click=${()=>this._removeRange(o.key,C,y)}
                        ></span>`)}
                      ${O?c`<span
                              class="bar preview"
                              style="left:${O.start/1440*100}%;width:${(O.end-O.start)/1440*100}%"
                            ></span>
                            <span
                              class="drag-label"
                              style="left:${(O.start+O.end)/2880*100}%"
                            >${je(O.start)}–${je(O.end)}</span>`:g}
                    </div>
                    <div class="day-edit">
                      <input
                        type="text"
                        aria-label=${v}
                        aria-invalid=${H?"true":"false"}
                        placeholder=${l?.[C]==null?a(t,"day_unread"):""}
                        .value=${u[C]}
                        @input=${x=>this._setDay(o.key,C,x.target.value)}
                      />
                      <button
                        class="ghost"
                        type="button"
                        ?disabled=${u[C].trim()===""||u[C].trim()==="-"}
                        @click=${()=>this._setDay(o.key,C,"-")}
                      >
                        ${a(t,"clear_day")}
                      </button>
                      <label class="secondary"
                        >${a(t,"copy_to")}
                        <select
                          @change=${x=>{let R=x.target;R.value&&this._copyDay(o.key,C,R.value),R.value=""}}
                        >
                          <option value="">…</option>
                          <option value="all">${a(t,"copy_all")}</option>
                          <option value="weekdays">${a(t,"copy_weekdays")}</option>
                          <option value="weekend">${a(t,"copy_weekend")}</option>
                          ${n.map((x,R)=>R===j?g:c`<option value=${String(R+1)}>${x}</option>`)}
                        </select></label
                      >
                    </div>
                    ${H?c`<div class="error" role="alert">${a(t,H)}</div>`:g}
                  </td>
                </tr>`}return g})}
          </tbody>
        </table>`:c`<weishaupt-week-grid
              .days=${l}
              language=${t}
              unread=${a(t,o.listened?"day_unread":"not_listened")}
              caption=${z(o.label,t)}
              today=${Er(new Date)}
              now=${Tr(new Date)}
            ></weishaupt-week-grid>`}
        ${d&&i?c`<p class="secondary">
                ${a(t,h.length===1?"cost_one":"cost",{days:h.length,writes:h.length*3,used:i.writes_last_hour,max:i.max_per_hour})}
              </p>
              ${this._switchOn()?g:this._switchOffHint()}
              <div class="actions">
                <button class="link" @click=${()=>{let v={...this._weekDraft};delete v[o.key],this._weekDraft=v}}>${a(t,"discard")}</button>
                <button class="primary" ?disabled=${this._busy||_||!h.length||!this._switchOn()}
                  @click=${()=>this._writeWeek(o)}>${a(t,"write_days")}</button>
              </div>`:g}
        ${S?c`<p class=${S.error?"error":"secondary"} role="status">
              ${S.text}
              <button class="ghost" type="button" aria-label=${a(t,"dismiss")} @click=${()=>this._dismissWeekResult(o.key)}>×</button>
            </p>`:g}
      </section>`})}`}_sparkIds(){let e=this._tree?.devices.find(i=>i.id===this._device);if(!e||!this._menu)return[];let t=new Set(e.menus.filter(i=>i.id===this._menu||In(e.menus,i.id,this._menu)).map(i=>i.id)),n=e.rows.filter(i=>t.has(i.menu)&&i.follow?.enabled&&!i.follow.blocked).map(i=>i.follow.entity_id).filter(i=>{let o=this.hass.states[i]?.state;return o!==void 0&&o!==""&&Number.isFinite(Number(o))});return[...new Set(n)].slice(0,60)}async _loadHistory(){let e=Date.now(),t=this._sparkIds().filter(n=>e-(this._historyAt[n]??0)>5*6e4);if(t.length){for(let n of t)this._historyAt[n]=e;try{let n=await this.hass.callWS({type:"history/history_during_period",start_time:new Date(e-24*36e5).toISOString(),entity_ids:t,minimal_response:!0,no_attributes:!0,significant_changes_only:!0});this._history={...this._history,...Object.fromEntries(t.map(i=>[i,Cs(n[i])]))}}catch{}}}_spark(e){let t=e.follow?.entity_id,n=t?this._history?.[t]:void 0;if(!t||!n?.length)return g;let i=Date.now()/1e3,o=i-24*3600,l=Ms(n,o,i,80,18);if(!l)return g;let u=e.unit?` ${e.unit}`:"",d=Ds([t],new Date(o*1e3)),h=_=>`${_.toLocaleString(be(this._lang),{maximumFractionDigits:2})}${u}`,p=a(this._lang,"spark_title",{min:h(l.min),max:h(l.max)});return c`<a class="spark" href=${d} title=${p} aria-label=${p}
      @click=${_=>this._navigate(_,d)}>
      <svg viewBox="0 0 80 18" width="80" height="18" aria-hidden="true"><path d=${l.d}></path></svg>
    </a>`}_optionsLink(){if(!this._entryId)return g;let e=this._lang,t=Ss("weishaupt",this._entryId);return c`<span class="options">
      <a class="link" href=${t} @click=${n=>this._navigate(n,t)}>${a(e,"options")}</a>
    </span>`}_navigate(e,t){e.ctrlKey||e.metaKey||e.shiftKey||e.button!==0||(e.preventDefault(),history.pushState(null,"",t),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}})))}_storage(){try{return window.localStorage}catch{return}}_setLogger(e){!this._logger||!this._entryId||(this._logger={...this._logger,...e},this._loggerHover=void 0,Js(this._storage(),this._entryId,this._logger))}async _loadLogger(){let e=this._tree;if(!e||!this._entryId)return;if(!this._logger){let y=Zs(this._storage(),this._entryId),M=Qs(y,e,this._of);this._logger=y?.device===M.device?M:{...M,keys:Dt(e,M.device,this._of,this._usable)};return}let t=this._logger,n=new Map(e.devices.flatMap(this._of).map(y=>[y.key,y])),i=t.keys.map(y=>n.get(y)).filter(y=>y!==void 0),o=Date.now()/1e3,l=Wn(t.period,o,t.from,t.to),u=JSON.stringify([this._entryId,i.map(y=>y.entity_id),t.period,t.from,t.to]),d=this._loggerData,h=d!==void 0&&!d.loading&&t.period!=="custom"&&Date.now()-d.at>5*6e4;if(d?.sig===u&&!h)return;if(!i.length||!l){this._loggerData=void 0;return}let p=++this._loggerRequest,[_,f]=l;this._loggerData={...d?.sig===u?d:{points:{},hourly:[]},sig:u,start:_,end:f,loading:!0,at:Date.now()};let w=new Date(_*1e3).toISOString(),S=new Date(f*1e3).toISOString(),v={},j=i.filter(y=>!y.onoff);if(f-_>Ks&&j.length)try{v=await this.hass.callWS({type:"recorder/statistics_during_period",start_time:new Date(Math.floor(_/3600)*36e5).toISOString(),end_time:S,statistic_ids:j.map(y=>y.entity_id),period:"hour",types:["mean","state"]})}catch{v={}}let C=i.filter(y=>!v[y.entity_id]?.length),P=async(y,M)=>this.hass.callWS({type:"history/history_during_period",start_time:new Date(M*1e3).toISOString(),end_time:S,entity_ids:y,minimal_response:!0,no_attributes:!0,significant_changes_only:!1}),K={},H=!1;if(C.length)try{K=await P(C.map(y=>y.entity_id),_)}catch{H=!0}let O={},x=[],R=[];for(let y of i){let M=v[y.entity_id];if(M?.length){O[y.key]=Fs(M,y),x.push(y.key);let I=O[y.key][O[y.key].length-1][0];I<f&&R.push({channel:y,from:I})}else O[y.key]=Hn(K[y.entity_id],y)}if(R.length)try{let y=await P(R.map(M=>M.channel.entity_id),Math.min(...R.map(M=>M.from)));for(let{channel:M,from:I}of R)O[M.key]=Ws(O[M.key],Hn(y[M.entity_id],M),I)}catch{}p===this._loggerRequest&&(this._loggerData={sig:u,start:_,end:f,points:O,hourly:x,error:H,loading:!1,at:Date.now()})}_loggerView(e){let t=this._lang,n=be(t),i=c`<h2>${a(t,"logger")}</h2><p class="secondary">${a(t,"logger_intro")}</p>`,o=this._logger;if(!o)return c`${i}<p class="secondary">${a(t,"loading")}</p>`;let l=e.devices.filter(m=>this._of(m).length),u=l.find(m=>m.id===o.device);if(!u)return c`${i}<p class="secondary">${a(t,"logger_no_channels")}</p>`;let d=new Map(e.devices.flatMap(this._of).map(m=>[m.key,m])),h=this._of(u),p=o.keys.map(m=>d.get(m)).filter(m=>m!==void 0),_=p.filter(m=>m.device!==u.id),f=Mn.map(m=>[m.id,Dn(m,e,u.id,this._of,this._usable)]).filter(([,m])=>m.length),w=m=>ii[Math.max(0,o.keys.indexOf(m))%ii.length],S=m=>Xs(m,e,u.id,t),v=m=>this._setLogger(o.keys.includes(m)?{keys:o.keys.filter(L=>L!==m),hidden:o.hidden.filter(L=>L!==m)}:{keys:[...o.keys,m]}),j=m=>c`<label class="check">
      <input type="checkbox" .checked=${o.keys.includes(m.key)} @change=${()=>v(m.key)} />
      ${S(m)}${m.unit?c` <span class="secondary">(${m.unit})</span>`:g}
    </label>`,C=m=>{if(m===void 0)return"";let L=new Date(m*1e3);return new Date(L.getTime()-L.getTimezoneOffset()*6e4).toISOString().slice(0,16)},P=m=>m?new Date(m).getTime()/1e3:void 0,K=m=>{let L=Math.floor(Date.now()/1e3);this._setLogger(m==="custom"&&(o.from===void 0||o.to===void 0)?{period:m,from:L-86400,to:L}:{period:m})},H=this._loggerData,O=p.filter(m=>!o.hidden.includes(m.key)),x=H&&!H.loading&&!H.error?O.filter(m=>!(H.points[m.key]??[]).some(([,L])=>L!==null)):[],R=o.period==="custom"&&!Wn("custom",Date.now()/1e3,o.from,o.to),y=c`<div class="logger-controls">
        <label>${a(t,"logger_device")}
          <select @change=${m=>{let L=m.target.value,U=Hs(o,e,L,this._of,this._usable);this._setLogger({device:L,keys:U,hidden:o.hidden.filter(Z=>U.includes(Z))})}}>
            ${l.map(m=>c`<option value=${m.id} ?selected=${m.id===u.id}>${z(m.label,t)}</option>`)}
          </select>
        </label>
        ${f.length?c`<span class="logger-group" role="group" aria-label=${a(t,"logger_presets")}>
              <span class="secondary">${a(t,"logger_presets")}</span>
              ${f.map(([m,L])=>c`<button type="button" class="filter-pill ${Lt(L,o.keys)?"active":""}"
                aria-pressed=${Lt(L,o.keys)?"true":"false"}
                @click=${()=>this._setLogger({keys:[...L],hidden:[]})}>${a(t,`preset_${m}`)}</button>`)}
            </span>`:g}
        <span class="logger-group" role="group" aria-label=${a(t,"logger_period")}>
          <span class="secondary">${a(t,"logger_period")}</span>
          ${Fn.map(m=>c`<button type="button" class="filter-pill ${o.period===m?"active":""}"
            aria-pressed=${o.period===m?"true":"false"} @click=${()=>K(m)}>${a(t,`logger_${m}`)}</button>`)}
        </span>
        ${o.period==="custom"?c`<span class="logger-group">
              <label>${a(t,"logger_from")} <input type="datetime-local" .value=${C(o.from)}
                @change=${m=>this._setLogger({from:P(m.target.value)})} /></label>
              <label>${a(t,"logger_to")} <input type="datetime-local" .value=${C(o.to)}
                @change=${m=>this._setLogger({to:P(m.target.value)})} /></label>
            </span>`:g}
        <span class="logger-group">
          <button type="button" class="filter-pill" ?disabled=${!p.length||R}
            @click=${()=>{this._loggerData=void 0,this._loadLogger()}}>${a(t,"logger_refresh")}</button>
          <button type="button" class="filter-pill" ?disabled=${!H||H.loading||!O.length}
            @click=${()=>this._loggerCsv(O,S)}>${a(t,"logger_csv")}</button>
        </span>
      </div>
      <details class="logger-series" ?open=${!p.length}>
        <summary>${a(t,"logger_series")} (${p.length})</summary>
        <div class="checks">${h.filter(m=>!m.onoff).map(j)}</div>
        ${h.some(m=>m.onoff)?c`<p class="secondary">${a(t,"logger_onoff")}</p><div class="checks">${h.filter(m=>m.onoff).map(j)}</div>`:g}
        ${_.length?c`<div class="checks">${_.map(j)}</div>`:g}
        ${p.length?c`<button type="button" class="link" @click=${()=>this._setLogger({keys:[],hidden:[]})}>${a(t,"logger_clear")}</button>`:g}
      </details>`;if(R)return c`${i}${y}<p class="secondary">${a(t,"logger_custom_invalid")}</p>`;if(!p.length)return c`${i}${y}<p class="secondary">${a(t,"logger_choose")}</p>`;if(!H)return c`${i}${y}<p class="secondary">${a(t,"loading")}</p>`;if(H.error)return c`${i}${y}<p class="error" role="status">${a(t,"logger_no_recorder")}</p>`;let{start:M,end:I}=H,G=O.map(m=>({key:m.key,name:S(m),unit:m.unit,onoff:m.onoff,color:w(m.key),points:H.points[m.key]??[]})),V=I-M,b=new Intl.DateTimeFormat(n,{hour:"2-digit",minute:"2-digit"}),T=new Intl.DateTimeFormat(n,{day:"numeric",month:"short"}),$=m=>m.toLocaleString(n,{maximumFractionDigits:2}),D=[H,o.keys,o.hidden,t],E=this._loggerChart&&this._loggerChart.key.every((m,L)=>m===D[L])?this._loggerChart.result:ri({shown:G,start:M,end:I,offset:m=>-new Date(m*1e3).getTimezoneOffset()*60,tickText:(m,L)=>L>=86400?T.format(m*1e3):V>86400?`${T.format(m*1e3)} ${b.format(m*1e3)}`:b.format(m*1e3),valueText:$,gapText:a(t,"logger_gap"),onText:a(t,"logger_on")});this._loggerChart={key:D,result:E};let A=this._loggerHover,q=A===void 0||!G.length?g:(()=>{let m=pt(A,M,I)/Ve*100,L=m>60?`right:${100-m}%`:`left:${m}%`;return c`<div class="logger-tip" style=${L} role="status">
        <div class="when">${new Date(A*1e3).toLocaleString(n)}</div>
        ${G.map(U=>{let Z=ht(U.points,A),ne=Z===null?a(t,"logger_gap"):U.onoff?a(t,Z?"logger_on":"logger_off"):`${$(Z)}${U.unit?` ${U.unit}`:""}`;return c`<div><span class="swatch" style=${`background:${U.color}`}></span>${U.name}: <b>${ne}</b></div>`})}
      </div>`})(),B=m=>{let L=m.currentTarget.querySelector("svg")?.getBoundingClientRect();if(!L||!L.width)return;let U=(m.clientX-L.left)/L.width*Ve;this._loggerHover=U<X||U>X+ve?void 0:M+(U-X)/ve*V};return c`${i}${y}
      ${H.loading?c`<p class="secondary">${a(t,"loading")}</p>`:g}
      <div class="logger-chart" @pointermove=${B} @pointerleave=${()=>this._loggerHover=void 0}>
        <svg viewBox=${`0 0 ${Ve} ${E.height}`} role="img" aria-label=${a(t,"logger")}>
          ${E.body}
          ${A!==void 0?F`<line class="cursor" x1=${pt(A,M,I)} x2=${pt(A,M,I)} y1=${Pt} y2=${E.axisTop}></line>`:g}
        </svg>
        ${q}
      </div>
      <ul class="logger-legend">
        ${p.map(m=>{let L=o.hidden.includes(m.key);return c`<li><button type="button" class=${L?"off":""} aria-pressed=${L?"false":"true"}
            @click=${()=>this._setLogger({hidden:L?o.hidden.filter(U=>U!==m.key):[...o.hidden,m.key]})}>
            <span class="swatch" style=${`background:${w(m.key)}`}></span>${S(m)}${m.unit?` (${m.unit})`:""}
          </button></li>`})}
        <li class="secondary"><span class="swatch gap"></span>${a(t,"logger_gap")}</li>
      </ul>
      <p class="secondary">${a(t,"logger_hide_hint")}</p>
      ${x.length?c`<p class="secondary">${a(t,"logger_no_data",{names:x.map(S).join(", ")})}</p>`:g}
      ${H.hourly.length?c`<p class="secondary">${a(t,"logger_hourly")}</p>`:g}`}_loggerCsv(e,t){let n=this._loggerData;if(!n)return;let i=Ys(e.map(d=>({label:t(d),unit:d.unit,onoff:d.onoff,hourly:n.hourly.includes(d.key),points:n.points[d.key]??[]})),n.start,n.end,this._lang),o=new Blob([i],{type:"text/csv;charset=utf-8"}),l=document.createElement("a");l.href=URL.createObjectURL(o);let u=qn(n.start).slice(0,16).replace(" ","T").replace(":","");l.download=`weishaupt-logger-${this._logger?.device??""}-${u}.csv`,l.click(),window.setTimeout(()=>URL.revokeObjectURL(l.href),1e3)}async _snapshotCall(e){try{return this._snapshotError=void 0,await this.hass.callWS({...e,entry_id:this._entryId})}catch(t){let n=t;this._snapshotError=n?.code==="too_many"?a(this._lang,"snapshot_too_many",{max:no}):n?.code==="not_found"?a(this._lang,"snapshot_not_found"):n?.message??String(t);return}}async _loadSnapshots(){this._entryId&&(this._snapshots=await this._snapshotCall({type:"weishaupt/panel/snapshots"})??[])}async _takeSnapshot(e){let t=Rn(st(e,this._readings,this._lang));await this._snapshotCall({type:"weishaupt/panel/snapshot_save",name:this._snapshotName,rows:t})&&(this._snapshotName="",await this._loadSnapshots())}async _snapshot(e){if(!this._snapshotCache[e]){let t=await this._snapshotCall({type:"weishaupt/panel/snapshot",snapshot_id:e});t&&(this._snapshotCache[e]=t)}return this._snapshotCache[e]}async _startCompare(e,t=ie){let n=await this._snapshot(e),i=t===ie?ie:await this._snapshot(t);n&&i&&(this._compare={a:n,b:i})}async _deleteSnapshot(e){if(this._deleting!==e){this._deleting=e;return}this._deleting=void 0,await this._snapshotCall({type:"weishaupt/panel/snapshot_delete",snapshot_id:e}),delete this._snapshotCache[e],this._compare&&(this._compare.a.id===e||this._compare.b!==ie&&this._compare.b.id===e)&&(this._compare=void 0),await this._loadSnapshots()}_snapshotsView(e){let t=this._lang,n=st(e,this._readings,t),i=n.filter(d=>d.raw!==null).length,o=this._snapshots,l=d=>new Date(d*1e3).toLocaleString(be(t)),u=d=>d.name||l(d.time);return c`<h2>${a(t,"snapshots")}</h2>
      <p class="secondary">${a(t,"snapshots_hint",{read:i,total:n.length})}</p>
      <form class="snapshot-take" @submit=${d=>{d.preventDefault(),this._takeSnapshot(e)}}>
        <label>${a(t,"snapshot_name")}
          <input type="text" maxlength="80" .value=${this._snapshotName}
            @input=${d=>this._snapshotName=d.target.value} />
        </label>
        <button class="primary" type="submit" ?disabled=${!i}>${a(t,"snapshot_take",{n:i})}</button>
      </form>
      ${this._snapshotError?c`<p class="error" role="alert">${this._snapshotError}</p>`:g}
      ${o===void 0?c`<p class="secondary">${a(t,"loading")}</p>`:o.length===0?c`<p class="secondary">${a(t,"snapshots_empty")}</p>`:c`<div class="scroll"><table class="stack" role="table">
              <thead role="rowgroup"><tr role="row">
                <th scope="col" role="columnheader">${a(t,"journal_time")}</th>
                <th scope="col" role="columnheader">${a(t,"snapshot_name")}</th>
                <th scope="col" role="columnheader">${a(t,"journal_user")}</th>
                <th scope="col" role="columnheader">${a(t,"snapshot_count")}</th>
                <th scope="col" role="columnheader">${a(t,"definitions")}</th>
                <th scope="col" role="columnheader"><span class="visually-hidden">${a(t,"snapshot_actions")}</span></th>
              </tr></thead>
              <tbody role="rowgroup">${o.map(d=>c`<tr role="row">
                <td role="cell" class="nowrap" data-label=${a(t,"journal_time")}>${l(d.time)}</td>
                <td role="cell" data-label=${a(t,"snapshot_name")}>${d.name}</td>
                <td role="cell" data-label=${a(t,"journal_user")}>${d.user??"\u2014"}</td>
                <td role="cell" class="num" data-label=${a(t,"snapshot_count")}>${d.count}</td>
                <td role="cell" data-label=${a(t,"definitions")}>${d.definitions??"\u2014"}</td>
                <td role="cell" class="nowrap">
                  <button class="link" @click=${()=>this._startCompare(d.id)}>${a(t,"snapshot_compare")}</button>
                  <button class=${this._deleting===d.id?"primary":"ghost"} @click=${()=>this._deleteSnapshot(d.id)}>
                    ${a(t,this._deleting===d.id?"snapshot_delete_confirm":"snapshot_delete")}</button>
                </td>
              </tr>`)}</tbody>
            </table></div>`}
      ${this._compare&&o?this._comparison(this._compare,o,n,u):g}`}_comparison(e,t,n,i){let o=this._lang,{a:l,b:u}=e,d=u===ie?Rn(n):u.rows,h=gs(l.rows,d,n),p=u===ie?ie:u.id;return c`<section class="comparison">
      <h3>${a(o,"snapshot_comparing",{name:i(l)})}
        <select aria-label=${a(o,"snapshot_with")}
          @change=${_=>this._startCompare(l.id,_.target.value)}>
          <option value=${ie} ?selected=${p===ie}>${a(o,"snapshot_now")}</option>
          ${t.filter(_=>_.id!==l.id).map(_=>c`<option value=${_.id} ?selected=${p===_.id}>
            ${i(_)}</option>`)}
        </select>
        <button class="ghost" type="button" aria-label=${a(o,"dismiss")} @click=${()=>this._compare=void 0}>×</button>
      </h3>
      <p class="secondary">
        ${h.length?a(o,h.length===1?"snapshot_differences_one":"snapshot_differences",{n:h.length}):a(o,"snapshot_same")}
        ${u===ie?a(o,"snapshot_now_hint"):g}
      </p>
      ${h.length?c`<div class="scroll"><table class="stack" role="table">
            <thead role="rowgroup"><tr role="row">
              <th scope="col" role="columnheader">${a(o,"col_device")}</th>
              <th scope="col" role="columnheader">${a(o,"col_menu")}</th>
              <th scope="col" role="columnheader">${a(o,"col_label")}</th>
              <th scope="col" role="columnheader">${i(l)}</th>
              <th scope="col" role="columnheader">${u===ie?a(o,"snapshot_now_column"):i(u)}</th>
            </tr></thead>
            <tbody role="rowgroup">${h.map(_=>c`<tr role="row">
              <td role="cell" data-label=${a(o,"col_device")}>${_.device}</td><td role="cell" data-label=${a(o,"col_menu")}>${_.menu}</td><td role="cell" data-label=${a(o,"col_label")}>${_.label}</td>
              <td role="cell" data-label=${i(l)}>${_.before??c`<span class="secondary">${a(o,"snapshot_absent")}</span>`}</td>
              <td role="cell" data-label=${u===ie?a(o,"snapshot_now_column"):i(u)}>${_.after??c`<span class="secondary">${a(o,"snapshot_absent")}</span>`}</td>
            </tr>`)}</tbody>
          </table></div>`:g}
    </section>`}async _loadJournal(){let e=this._entryId;if(e)try{let t=await this.hass.callWS({type:"weishaupt/panel/journal",entry_id:e,language:this._lang});if(this._entryId!==e)return;this._journal=t,this._journalError=void 0}catch(t){this._entryId===e&&(this._journalError=t.message)}}_journalView(){return as(this._lang,this._journal,ro,()=>this._loadJournal(),this._journalError)}_entryEntities(e){let t=new Set;for(let n of e.devices)for(let i of n.rows)i.entity_id&&t.add(i.entity_id),i.follow&&t.add(i.follow.entity_id);return t}_view(e){let t=this._available?null:this._readings;if(this._glance?.hass!==this.hass||this._glance.tree!==e||this._glance.readings!==t){let n=this._entryEntities(e),i=ot(this.hass,n),o=new Map;if(t){let l=Nr(this.hass,e.devices.flatMap(d=>d.rows),t,this._lang),u=ot(l.hass,n);i.units=u.units,i.last_faults=u.faults,o=l.last}this._glance={hass:this.hass,tree:e,readings:t,view:i,last:o}}return this._glance.view}_pendingFaults(e){let t={};for(let n of this._view(e).faults){let i=Tt(n,e.devices,this._faults??[])?.device;i&&(t[i]=(t[i]??0)+1)}return t}_faultDevice(e,t){let n=Tt(t,e.devices,this._faults??[]),i=e.devices.find(l=>l.id===n?.device);if(i)return z(i.label,this._lang);let o=this.hass.states[t.entity_id];return o?Pe(this.hass,{slot:"",entity_id:t.entity_id,state:o}):t.entity_id}_faultLink(e,t){let n=this._lang,i=Tt(t,e.devices,this._faults??[]);return i?c`<button
      class="link"
      @click=${()=>{this._device=i.device,this._menu=i.faults?Nt:i.menu??void 0,this._searchActive()&&this._clearSearch()}}
    >
      ${a(n,i.faults?"fault_banner_open":"fault_banner_value")}
    </button>`:c`<button class="link" @click=${()=>this._open(t.entity_id)}>${a(n,"fault_banner_value")}</button>`}_faultBanner(e){let t=this._lang,n=this._view(e).faults;if(!n.length)return g;let i=n.slice(0,3);return c`<div class="message error fault-banner" role="alert">
      ${i.map(o=>c`<div>
          ${a(t,"fault_banner",{device:this._faultDevice(e,o),fault:o.text??o.code??a(t,"ov_fault_bit")})}
          ${this._faultLink(e,o)}
        </div>`)}
      ${n.length>i.length?c`<div>
            <button class="link" @click=${()=>this._menu=Ue}>${a(t,"fault_banner_more",{n:n.length-i.length})}</button>
          </div>`:g}
    </div>`}_factButton(e){return c`<button class="fact-value" title=${Pe(this.hass,e)} @click=${()=>this._open(e.entity_id)}>${this._factText(e)}</button>`}_factText(e){return this._glance?.last.get(e.entity_id)??ce(this.hass,e.state)}_tiles(e,t){let n=this._lang,i=t.boilers.filter(h=>h.running!==null),o=i.filter(h=>h.running).length,l=i.length?t.boilers.length===1?a(n,o?"ov_running":"ov_stopped"):a(n,"ov_running_of",{n:o,total:t.boilers.length}):"\u2014",u=t.boilers.length-i.length,d=(h,p,_=g,f="")=>c`<div class="tile ${f}"><dt>${h}</dt><dd>${p}${_}</dd></div>`;return c`<dl class="tiles">
      ${d(a(n,"faults"),e.faults.length||a(n,e.faults_known?"none":"cap_unknown"),e.last_faults?.length?c` <small>${a(n,"ov_faults_last",{n:e.last_faults.length})}</small>`:g,e.faults.length?"fault":"")}
      ${t.boilers.length?d(a(n,t.boilers.length===1?"ov_boiler":"nav_boilers",{n:""}).trim(),l,i.length&&u?c` <small>${a(n,"ov_silent",{n:u})}</small>`:g):g}
      ${t.outside?d(a(n,"ov_outside"),this._factButton(t.outside)):g}
      ${t.supply?d(a(n,"ov_flow"),this._factButton(t.supply)):g}
      ${t.dhw||t.dhw_set?d(a(n,"ov_hot_water"),t.dhw?this._factButton(t.dhw):"\u2014",t.dhw_set?c` <small>${a(n,"ov_set",{value:this._factText(t.dhw_set)})}</small>`:g):g}
    </dl>`}_unitTable(e,t,n,i,o=()=>{}){let l=this._lang,u=p=>c`<button class="fact-value" title=${p.text??""}
      @click=${()=>this._open(p.entity_id)}>${p.code===null?a(l,"ov_fault_bit"):/^\d/.test(p.code)?a(l,"ov_fault_code",{code:p.code}):p.code}</button>`,d=(p,_)=>{let f=_.flatMap(w=>p.facts.filter(S=>S.slot===w));return f.find(un)??f[0]},h=n.filter(([p],_)=>t.some(f=>d(f,p)||_===0&&o(f)));return c`<h3>${e}</h3>
      <div class="scroll"><table class="units" role="table">
        <thead role="rowgroup"><tr role="row">
          <th scope="col" role="columnheader">${a(l,"name")}</th>
          ${h.map(([,p])=>c`<th scope="col" role="columnheader">${a(l,p)}</th>`)}
        </tr></thead>
        <tbody role="rowgroup">
          ${t.map(p=>c`<tr role="row">
            <th scope="row" role="rowheader">${Et(this.hass,p,l)}</th>
            ${h.map(([_,f],w)=>{let S=d(p,_),j=_===n[0][0]?o(p):void 0,C=w===0&&i(p);return c`<td role="cell" class="num ${S||j?"":"empty"} ${C?"on":""} ${j?"fault":""}" data-label=${a(l,f)}>${j?u(j):S?this._factButton(S):"\u2014"}</td>`})}
          </tr>`)}
        </tbody>
      </table></div>`}_faultList(e,t){return c`<ul class="ov-faults">
      ${t.map(n=>c`<li>
          <strong>${this._faultDevice(e,n)}</strong>
          — ${n.text??n.code??a(this._lang,"ov_fault_bit")} ${this._faultLink(e,n)}
        </li>`)}
    </ul>`}_overview(e){let t=this._lang,n=this._view(e),i=zt(this.hass,n.units),o=new Set(i.boilers.filter(l=>l.running).map(l=>l.unit));return c`<h2>${a(t,"ov_title")}</h2>
      ${n.units.length||n.faults_known||n.faults.length?this._tiles(n,i):g}
      ${n.units.length?c`<weishaupt-flow-card class="flow" embedded .hass=${this.hass} .only=${this._entryEntities(e)}></weishaupt-flow-card>`:g}
      ${n.faults.length?c`<h3>${a(t,"ov_faults")}</h3>${this._faultList(e,n.faults)}`:n.last_faults?.length?c`<h3>${a(t,"ov_last_faults")}</h3><p class="secondary">${a(t,"ov_last_faults_note")}</p>${this._faultList(e,n.last_faults)}`:n.faults_known?g:c`<p class="secondary">${a(t,"ov_fault_unknown")}</p>`}
      ${n.units.length?g:c`<p class="secondary">${a(t,"ov_empty")}</p>`}
      ${i.boilers.length?this._unitTable(a(t,"nav_boilers"),i.boilers.map(l=>l.unit),[[["phase","flame"],"ov_state"],[["load"],"ov_output"],[["supply"],"ov_flow"]],l=>o.has(l),l=>Fr(l,n.last_faults??n.faults)):g}
      ${i.circuits.length?this._unitTable(a(t,"nav_circuits"),i.circuits,[[["room"],"ov_room_temp"],[["supply"],"ov_flow"],[["supply_set"],"ov_flow_set"],[["pump"],"ov_pump"]],()=>!1):g}
      ${i.rest.length?c`<h3>${a(t,"ov_system")}</h3><div class="overview">
            <dl class="facts">
              ${i.rest.map(l=>c`<div class="fact">
                  <dt>${Pe(this.hass,l)}</dt>
                  <dd><button class="link" @click=${()=>this._open(l.entity_id)}>${this._glance?.last.get(l.entity_id)??ce(this.hass,l.state)}</button></dd>
                </div>`)}
            </dl>
          </div>`:g}`}_definitions(e){return ls(e,this._lang,this._switchOn())}};ft.properties={hass:{attribute:!1},narrow:{type:Boolean},_installations:{state:!0},_entryId:{state:!0},_tree:{state:!0},_readings:{state:!0},_programs:{state:!0},_available:{state:!0},_device:{state:!0},_menu:{state:!0},_error:{state:!0},_tick:{state:!0},_queued:{state:!0},_reloading:{state:!0},_editing:{state:!0},_draft:{state:!0},_rowResult:{state:!0},_busy:{state:!0},_dialog:{state:!0},_weekDraft:{state:!0},_weekResult:{state:!0},_faults:{state:!0},_reads:{state:!0},_pending:{state:!0},_followNote:{state:!0},_hideZeroFaults:{state:!0},_query:{state:!0},_filter:{state:!0},_codeSort:{state:!0},_dragPreview:{state:!0},_dragError:{state:!0},_journal:{state:!0},_journalError:{state:!0},_history:{state:!0},_copy:{state:!0},_snapshots:{state:!0},_snapshotName:{state:!0},_compare:{state:!0},_snapshotError:{state:!0},_deleting:{state:!0},_logger:{state:!0},_loggerData:{state:!0},_loggerHover:{state:!0},_folds:{state:!0},_navOpen:{state:!0},_moreOpen:{state:!0},_unreadOpen:{state:!0},_searchOpen:{state:!0}},ft.styles=[Ge(rs),ue`
    .flow {
      margin: 12px 0 4px;
    }
    .overview {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr));
      gap: 12px;
    }
  `,Ge(os)];customElements.get("weishaupt-panel")||customElements.define("weishaupt-panel",ft);function oi(s){let[r,e]=s.split(":").map(Number);return r*60+(e||0)}export{ft as WeishauptPanel};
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
