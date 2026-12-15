var ee=globalThis,te=ee.ShadowRoot&&(ee.ShadyCSS===void 0||ee.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,de=Symbol(),Se=new WeakMap,L=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==de)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(te&&e===void 0){let r=t!==void 0&&t.length===1;r&&(e=Se.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),r&&Se.set(t,e))}return e}toString(){return this.cssText}},Ce=o=>new L(typeof o=="string"?o:o+"",void 0,de),x=(o,...e)=>{let t=o.length===1?o[0]:e.reduce((r,s,n)=>r+(i=>{if(i._$cssResult$===!0)return i.cssText;if(typeof i=="number")return i;throw Error("Value passed to 'css' function must be a 'css' function result: "+i+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+o[n+1],o[0]);return new L(t,o,de)},Re=(o,e)=>{if(te)o.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let r=document.createElement("style"),s=ee.litNonce;s!==void 0&&r.setAttribute("nonce",s),r.textContent=t.cssText,o.appendChild(r)}},ce=te?o=>o:o=>o instanceof CSSStyleSheet?(e=>{let t="";for(let r of e.cssRules)t+=r.cssText;return Ce(t)})(o):o;var{is:it,defineProperty:at,getOwnPropertyDescriptor:lt,getOwnPropertyNames:dt,getOwnPropertySymbols:ct,getPrototypeOf:ut}=Object,re=globalThis,Me=re.trustedTypes,pt=Me?Me.emptyScript:"",ht=re.reactiveElementPolyfillSupport,U=(o,e)=>o,ue={toAttribute(o,e){switch(e){case Boolean:o=o?pt:null;break;case Object:case Array:o=o==null?o:JSON.stringify(o)}return o},fromAttribute(o,e){let t=o;switch(e){case Boolean:t=o!==null;break;case Number:t=o===null?null:Number(o);break;case Object:case Array:try{t=JSON.parse(o)}catch{t=null}}return t}},He=(o,e)=>!it(o,e),Te={attribute:!0,type:String,converter:ue,reflect:!1,useDefault:!1,hasChanged:He};Symbol.metadata??=Symbol("metadata"),re.litPropertyMetadata??=new WeakMap;var k=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=Te){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let r=Symbol(),s=this.getPropertyDescriptor(e,r,t);s!==void 0&&at(this.prototype,e,s)}}static getPropertyDescriptor(e,t,r){let{get:s,set:n}=lt(this.prototype,e)??{get(){return this[t]},set(i){this[t]=i}};return{get:s,set(i){let l=s?.call(this);n?.call(this,i),this.requestUpdate(e,l,r)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??Te}static _$Ei(){if(this.hasOwnProperty(U("elementProperties")))return;let e=ut(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(U("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(U("properties"))){let t=this.properties,r=[...dt(t),...ct(t)];for(let s of r)this.createProperty(s,t[s])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[r,s]of t)this.elementProperties.set(r,s)}this._$Eh=new Map;for(let[t,r]of this.elementProperties){let s=this._$Eu(t,r);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let r=new Set(e.flat(1/0).reverse());for(let s of r)t.unshift(ce(s))}else e!==void 0&&t.push(ce(e));return t}static _$Eu(e,t){let r=t.attribute;return r===!1?void 0:typeof r=="string"?r:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let r of t.keys())this.hasOwnProperty(r)&&(e.set(r,this[r]),delete this[r]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Re(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,r){this._$AK(e,r)}_$ET(e,t){let r=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,r);if(s!==void 0&&r.reflect===!0){let n=(r.converter?.toAttribute!==void 0?r.converter:ue).toAttribute(t,r.type);this._$Em=e,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(e,t){let r=this.constructor,s=r._$Eh.get(e);if(s!==void 0&&this._$Em!==s){let n=r.getPropertyOptions(s),i=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:ue;this._$Em=s;let l=i.fromAttribute(t,n.type);this[s]=l??this._$Ej?.get(s)??l,this._$Em=null}}requestUpdate(e,t,r,s=!1,n){if(e!==void 0){let i=this.constructor;if(s===!1&&(n=this[e]),r??=i.getPropertyOptions(e),!((r.hasChanged??He)(n,t)||r.useDefault&&r.reflect&&n===this._$Ej?.get(e)&&!this.hasAttribute(i._$Eu(e,r))))return;this.C(e,t,r)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:r,reflect:s,wrapped:n},i){r&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,i??t??this[e]),n!==!0||i!==void 0)||(this._$AL.has(e)||(this.hasUpdated||r||(t=void 0),this._$AL.set(e,t)),s===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,n]of this._$Ep)this[s]=n;this._$Ep=void 0}let r=this.constructor.elementProperties;if(r.size>0)for(let[s,n]of r){let{wrapped:i}=n,l=this[s];i!==!0||this._$AL.has(s)||l===void 0||this.C(s,void 0,n,l)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(r=>r.hostUpdate?.()),this.update(t)):this._$EM()}catch(r){throw e=!1,this._$EM(),r}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};k.elementStyles=[],k.shadowRootOptions={mode:"open"},k[U("elementProperties")]=new Map,k[U("finalized")]=new Map,ht?.({ReactiveElement:k}),(re.reactiveElementVersions??=[]).push("2.1.2");var ye=globalThis,je=o=>o,se=ye.trustedTypes,Ne=se?se.createPolicy("lit-html",{createHTML:o=>o}):void 0,Ue="$lit$",A=`lit$${Math.random().toFixed(9).slice(2)}$`,ze="?"+A,_t=`<${ze}>`,M=document,F=()=>M.createComment(""),I=o=>o===null||typeof o!="object"&&typeof o!="function",be=Array.isArray,mt=o=>be(o)||typeof o?.[Symbol.iterator]=="function",pe=`[ 	
\f\r]`,z=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,De=/-->/g,Oe=/>/g,C=RegExp(`>|${pe}(?:([^\\s"'>=/]+)(${pe}*=${pe}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Pe=/'/g,qe=/"/g,Fe=/^(?:script|style|textarea|title)$/i,ve=o=>(e,...t)=>({_$litType$:o,strings:e,values:t}),u=ve(1),At=ve(2),St=ve(3),T=Symbol.for("lit-noChange"),m=Symbol.for("lit-nothing"),Le=new WeakMap,R=M.createTreeWalker(M,129);function Ie(o,e){if(!be(o)||!o.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ne!==void 0?Ne.createHTML(e):e}var ft=(o,e)=>{let t=o.length-1,r=[],s,n=e===2?"<svg>":e===3?"<math>":"",i=z;for(let l=0;l<t;l++){let a=o[l],d,h,p=-1,_=0;for(;_<a.length&&(i.lastIndex=_,h=i.exec(a),h!==null);)_=i.lastIndex,i===z?h[1]==="!--"?i=De:h[1]!==void 0?i=Oe:h[2]!==void 0?(Fe.test(h[2])&&(s=RegExp("</"+h[2],"g")),i=C):h[3]!==void 0&&(i=C):i===C?h[0]===">"?(i=s??z,p=-1):h[1]===void 0?p=-2:(p=i.lastIndex-h[2].length,d=h[1],i=h[3]===void 0?C:h[3]==='"'?qe:Pe):i===qe||i===Pe?i=C:i===De||i===Oe?i=z:(i=C,s=void 0);let g=i===C&&o[l+1].startsWith("/>")?" ":"";n+=i===z?a+_t:p>=0?(r.push(d),a.slice(0,p)+Ue+a.slice(p)+A+g):a+A+(p===-2?l:g)}return[Ie(o,n+(o[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),r]},W=class o{constructor({strings:e,_$litType$:t},r){let s;this.parts=[];let n=0,i=0,l=e.length-1,a=this.parts,[d,h]=ft(e,t);if(this.el=o.createElement(d,r),R.currentNode=this.el.content,t===2||t===3){let p=this.el.content.firstChild;p.replaceWith(...p.childNodes)}for(;(s=R.nextNode())!==null&&a.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let p of s.getAttributeNames())if(p.endsWith(Ue)){let _=h[i++],g=s.getAttribute(p).split(A),v=/([.?@])?(.*)/.exec(_);a.push({type:1,index:n,name:v[2],strings:g,ctor:v[1]==="."?_e:v[1]==="?"?me:v[1]==="@"?fe:q}),s.removeAttribute(p)}else p.startsWith(A)&&(a.push({type:6,index:n}),s.removeAttribute(p));if(Fe.test(s.tagName)){let p=s.textContent.split(A),_=p.length-1;if(_>0){s.textContent=se?se.emptyScript:"";for(let g=0;g<_;g++)s.append(p[g],F()),R.nextNode(),a.push({type:2,index:++n});s.append(p[_],F())}}}else if(s.nodeType===8)if(s.data===ze)a.push({type:2,index:n});else{let p=-1;for(;(p=s.data.indexOf(A,p+1))!==-1;)a.push({type:7,index:n}),p+=A.length-1}n++}}static createElement(e,t){let r=M.createElement("template");return r.innerHTML=e,r}};function P(o,e,t=o,r){if(e===T)return e;let s=r!==void 0?t._$Co?.[r]:t._$Cl,n=I(e)?void 0:e._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),n===void 0?s=void 0:(s=new n(o),s._$AT(o,t,r)),r!==void 0?(t._$Co??=[])[r]=s:t._$Cl=s),s!==void 0&&(e=P(o,s._$AS(o,e.values),s,r)),e}var he=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:r}=this._$AD,s=(e?.creationScope??M).importNode(t,!0);R.currentNode=s;let n=R.nextNode(),i=0,l=0,a=r[0];for(;a!==void 0;){if(i===a.index){let d;a.type===2?d=new V(n,n.nextSibling,this,e):a.type===1?d=new a.ctor(n,a.name,a.strings,this,e):a.type===6&&(d=new ge(n,this,e)),this._$AV.push(d),a=r[++l]}i!==a?.index&&(n=R.nextNode(),i++)}return R.currentNode=M,s}p(e){let t=0;for(let r of this._$AV)r!==void 0&&(r.strings!==void 0?(r._$AI(e,r,t),t+=r.strings.length-2):r._$AI(e[t])),t++}},V=class o{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,r,s){this.type=2,this._$AH=m,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=r,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=P(this,e,t),I(e)?e===m||e==null||e===""?(this._$AH!==m&&this._$AR(),this._$AH=m):e!==this._$AH&&e!==T&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):mt(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==m&&I(this._$AH)?this._$AA.nextSibling.data=e:this.T(M.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:r}=e,s=typeof r=="number"?this._$AC(e):(r.el===void 0&&(r.el=W.createElement(Ie(r.h,r.h[0]),this.options)),r);if(this._$AH?._$AD===s)this._$AH.p(t);else{let n=new he(s,this),i=n.u(this.options);n.p(t),this.T(i),this._$AH=n}}_$AC(e){let t=Le.get(e.strings);return t===void 0&&Le.set(e.strings,t=new W(e)),t}k(e){be(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,r,s=0;for(let n of e)s===t.length?t.push(r=new o(this.O(F()),this.O(F()),this,this.options)):r=t[s],r._$AI(n),s++;s<t.length&&(this._$AR(r&&r._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let r=je(e).nextSibling;je(e).remove(),e=r}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},q=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,r,s,n){this.type=1,this._$AH=m,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=n,r.length>2||r[0]!==""||r[1]!==""?(this._$AH=Array(r.length-1).fill(new String),this.strings=r):this._$AH=m}_$AI(e,t=this,r,s){let n=this.strings,i=!1;if(n===void 0)e=P(this,e,t,0),i=!I(e)||e!==this._$AH&&e!==T,i&&(this._$AH=e);else{let l=e,a,d;for(e=n[0],a=0;a<n.length-1;a++)d=P(this,l[r+a],t,a),d===T&&(d=this._$AH[a]),i||=!I(d)||d!==this._$AH[a],d===m?e=m:e!==m&&(e+=(d??"")+n[a+1]),this._$AH[a]=d}i&&!s&&this.j(e)}j(e){e===m?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},_e=class extends q{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===m?void 0:e}},me=class extends q{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==m)}},fe=class extends q{constructor(e,t,r,s,n){super(e,t,r,s,n),this.type=5}_$AI(e,t=this){if((e=P(this,e,t,0)??m)===T)return;let r=this._$AH,s=e===m&&r!==m||e.capture!==r.capture||e.once!==r.once||e.passive!==r.passive,n=e!==m&&(r===m||s);s&&this.element.removeEventListener(this.name,this,r),n&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},ge=class{constructor(e,t,r){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=r}get _$AU(){return this._$AM._$AU}_$AI(e){P(this,e)}};var gt=ye.litHtmlPolyfillSupport;gt?.(W,V),(ye.litHtmlVersions??=[]).push("3.3.3");var We=(o,e,t)=>{let r=t?.renderBefore??e,s=r._$litPart$;if(s===void 0){let n=t?.renderBefore??null;r._$litPart$=s=new V(e.insertBefore(F(),n),n,void 0,t??{})}return s._$AI(o),s};var we=globalThis,y=class extends k{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=We(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return T}};y._$litElement$=!0,y.finalized=!0,we.litElementHydrateSupport?.({LitElement:y});var yt=we.litElementPolyfillSupport;yt?.({LitElement:y});(we.litElementVersions??=[]).push("4.2.2");var $e={en:{title:"Weishaupt",installation:"Installation",devices:"Devices",definitions:"Definitions",programs:"Weekly programs",loading:"Loading\u2026",no_installation:"No Weishaupt installation is loaded.",unavailable:"ebusd does not answer: the values shown are the last ones read.",value:"Value",name:"Name",age:"Read",range:"Range",write:"Write",entity:"Entity",open:"Open",comfort:"comfort",regulation:"regulation",read_only:"read only",not_loaded:"not loaded by ebusd",not_listened:"not read: no enabled entity",waiting:"waiting for the first reading",not_available:"not available",seconds_ago:"{n} s ago",minutes_ago:"{n} min ago",hours_ago:"{n} h ago",days_ago:"{n} d ago",passive:"sent by the device",clock_offset:"Clock master",clock_line:"{label}: {text}",clock_ahead:"{n} s ahead",clock_behind:"{n} s behind",clock_on_time:"on time",software:"Software",hardware:"Hardware",address:"Bus address",in_use:"In use",source_bundled:"shipped with the integration",source_file:"file beside the configuration: {file}",refused:"Files not used",mismatches:"Differences with ebusd",named_from_metadata:"Entities named from the definitions",not_named:"Entities waiting for a name",messages:"Messages",usable:"{usable} of {messages} loaded by ebusd as described",writes:"Writes",writes_off:"disabled in the options",switch_on:"switch on",switch_off:"switch off",capability:"run-time checksum: {value}",mode_follow:"follows the running ebusd ({n} known)",mode_pinned:"pinned ({n} known)",per_hour:"{n} of {max} this hour",ebusd:"ebusd",unknown_addresses:"Addresses answering that no definition knows",none:"none",day_unread:"not read yet",day_none:"no range",editable:"editable through its program-day entities",not_editable:"read only: not proven writable on this device",not_read_program:"not loaded by ebusd",program_not_listened:"not read by any enabled entity: read it once now, or enable the program sensor to keep it up to date",write_hint:"Change a setting with its button Change (the writes switch must be on). Comfort: written at once and read back; regulation: after a confirmation in this panel. Open shows the entity.",description:"Description",no_sensor:"no sensor",kept:"kept from before the reload, read again soon",through:"through {circuit}",read_now:"Read now",read_cost:"{n} requests to the bus, about {s} s, once",read_queued:"{n} requests queued; the grid fills in as they are answered",readable:"{usable} of {readable} readable messages loaded by ebusd as described",not_usable:"Messages not read",reason_write_only:"write only",reason_device_absent:"device not on the bus",absent_circuit:"{circuit}: {n} messages, device not on the bus",reason_mismatch:"not loaded as described",reason_superseded:"decoded by the device's own message",reason_other:"not read",disabled:"disabled",reloading:"The integration was reloaded: loading again\u2026",read_only_settings:"Settings left read-only",edit:"Change",write_now:"Write",cancel:"Cancel",confirm:"Write to the controller",confirm_clock:"Send the time",confirm_title:"Confirm: {setting} \u2014 {device}",current:"Current value",new_value:"New value",allowed:"Allowed",path:"Written to bus address {address}, register {register}, from source address {source} ({source_text}). Read back right after.",path_short:"bus address {address}, register {register}, from {source}",regulation_note:"This setting changes how the heating is regulated: it is written after your confirmation.",comfort_note:"Comfort setting: written at once and read back.",writing:"Writing\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Not written: {message}",not_offered_writes_disabled:"writes are not enabled in the options",not_offered:"not offered on this installation: {reason}",switch_off_hint:"The writes switch is off: turn it on to write.",edit_days:"Edit",write_days:"Write the changed days",discard:"Discard changes",copy_to:"Copy to",copy:"Copy",cost:"{days} days changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",cost_one:"1 day changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",interrupted:"no answer from Home Assistant (connection interrupted): the write may or may not have been sent; check the value read back",drag_hint:"Type the ranges, or drag on the bar to add one in quarters of an hour; a click on a range removes it.",day_format:"use HH:MM-HH:MM, up to three ranges, or -",day_quarter:"times must be quarters of an hour, from 00:00 to 24:00",day_order:"a range must end after it starts",day_too_many:"at most three ranges",day_overlap:"ranges must not overlap",set_clock:"Set the clock",clock_confirm:"Will send Home Assistant's time at second 00 of the next minute ({send_at}), to bus address fe from source address 31. If the bus is not free within {late} s of second 00, nothing is sent.",clock_sent:"Sent {requested} ({frame}): {result}",clock_current:"Clock master now: {current}",col_device:"Device",col_menu:"Menu",col_label:"Setting",col_value:"Value",col_unit:"Unit",col_range:"Range (step) or choices",col_writable:"Writable",col_code:"Vendor code",col_scheme:"Code scheme",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Sort by vendor code",report_codes:"Vendor codes: {schemes}.",report:"Printable report",export_csv:"Export CSV",report_title:"Settings of the installation",report_subtitle:"{date} \xB7 definitions {version} \xB7 read by the Weishaupt integration of Home Assistant",report_no_factory:"Factory values: the definitions do not carry them yet. An empty value was not read when the report was made.",report_blocked:"The browser blocked the report window: allow pop-ups for Home Assistant and try again.",faults:"Faults",fault_history:"Fault history",fault_counters:"Fault counters",fault_log:"Fault log of the system manager (selected entry)",fault_code:"Code",fault_text:"Text",fault_slot:"Slot",fault_values:"Values stored with it",fault_number:"Fault",fault_count:"Count",fault_none:"no fault stored",fault_unordered:"Order unknown: the pointer to the last entry is not read.",fault_no_time:"The boiler stores no time with an entry.",fault_log_fields:"Entry {id}: code {code}, type {type}, origin {device}, {time}",fault_log_hint:"The operating unit of the system manager selects the entry shown; selecting another one is a write, which the panel does not do.",faults_unread:"{n} of these messages are read by no enabled entity.",faults_read_once:"Read once on demand: not kept up to date unless their entities are enabled.",read_nothing:"Nothing to request: these messages are already read by enabled entities or waiting.",card_name:"Weishaupt weekly program",card_description:"The week grid of one weekly program of a Weishaupt controller.",card_no_entity:"Choose a program sensor of the Weishaupt integration in the card's settings.",card_missing:"{entity} does not exist, or is disabled: enable it in Settings \u2192 Entities (program sensors are created disabled).",card_unavailable:"{entity} is unavailable: ebusd or the controller does not answer.",card_unread:"not read yet",card_editor_entity:"Program sensor",card_editor_title:"Title (optional)",card_editor_today:"Mark today",card_editor_hint:"Program sensors are created disabled: a program not listed here is enabled in Settings \u2192 Entities.",card_edit:"Edit",card_edited_on:"Read from the store of {device}: change this program there.",edited_on_program:"Read from the store of {device}: change {program} of {device}; a change sent here would be acknowledged and lost.",edited_on_setting:"kept by {device}: changed there",stored_only_badge:"stored only",stored_only_note:"Stored in this device only: not followed by the installation (hot water follows the system manager).",card_type_hint:"Type up to three ranges a day, HH:MM-HH:MM, or - for none; only changed days are written.",card_edit_admin:"Days are changed by administrators, here or in the Weishaupt panel.",card_not_writable:"This program is not proven writable on its device: read only.",card_writing_day:"{day}: writing\u2026",card_written_day:"{day}: written and read back",card_failed_day:"{day}: not written: {message}",card_no_switch:"Writes are not enabled in the options of the integration.",read_queued_one:"1 request queued (about {s} s).",read_queued_n:"{n} requests queued (about {s} s).",read_after_first_pass:"They come after the first pass that follows a start: {n} reads still due, {wait}.",read_after_queue:"They come after {n} reads already due, {wait}.",about_s:"about {n} s",about_min:"about {n} min",read_scope_menu:"Read this menu once",read_scope_device:"Read this device once",read_scope_all:"Read everything once",read_scope_hint:"Rows no enabled entity follows are read once, at the pace of the bus, after what the entities wait for.",read_price_one:"1 request, {time}.",read_price_n:"{n} requests, {time}.",read_start:"Start",read_stop:"Stop",dismiss:"Close",job_running:"Reading: {done} of {total} asked, {read} with a value.",job_done:"Read once: {read} of {total} with a value. Not kept up to date: follow a row to keep it.",job_stopped:"Stopped: {done} of {total} asked, {stopped} withdrawn.",job_reload:"The integration reloaded: the reads not yet asked were dropped.",read_once:"read once",follow:"Follow",follow_all:"Follow all",follow_none:"Follow none",follow_blocked:"disabled by its device",follow_pending:"{n} changes to apply: {enable} to follow, {disable} to stop following.",follow_reload:"Home Assistant reloads the integration about {s} s after an entity is enabled: the panel reloads with it, and reads under way stop.",follow_defaults_off:"{n} of them are followed by default (live values, states, counters): disabled, they are no longer read, their history stops, and dashboards or automations that use them no longer find them.",follow_apply:"Apply",follow_discard:"Discard",follow_done:"{enabled} enabled, {disabled} disabled.",follow_reload_soon:"Home Assistant reloads the integration in about {s} s.",follow_refused:"{n} not changed: disabled by their device or config entry, or not this integration's.",writes_pill_on:"Writes: on ({n}/{max})",writes_pill_off:"Writes: locked",open_switch:"Open writes switch",items_count:"{n} items",items_count_one:"1 item",fault_hide_zero:"Hide zero counters ({n})",fault_all_zero:"All read counters are at 0.",copy_all:"every day",copy_weekdays:"Monday \u2013 Friday",copy_weekend:"Saturday, Sunday",search_placeholder:"Search settings, sensors, codes, keys\u2026",search_clear:"Clear",filter_all:"All",filter_writable:"Writable",filter_followed:"Followed",filter_unread:"Unread",search_results:"{n} matching rows",search_results_one:"1 matching row",search_empty:"No row matches this search.",bar_remove_hint:"{range} \u2014 click to remove",clear_day:"Clear",follow_details:"Show details ({n})",overview:"Overview",ov_title:"Installation overview",ov_hint:"The values of the entities as last read: nothing is asked from the bus.",ov_boiler:"Boiler {n}",ov_oil_boiler:"Oil boiler",ov_system:"System",ov_hot_water:"Hot water",ov_circuit:"Heating circuit",ov_room:"Room unit",ov_empty:"No value of the overview is read: enable the entities of the boilers, the system manager and the circuits.",ov_faults:"Faults pending",ov_no_fault:"No fault pending.",ov_fault_bit:"fault reported",ov_definitions:"Definitions {version}",fault_banner:"Fault on {device}: {fault}",fault_banner_more:"and {n} more",fault_banner_open:"Fault tables",fault_banner_value:"Show the value",inst_card_name:"Weishaupt installation",inst_card_description:"The boilers, the system, hot water, circuits and faults pending at a glance, read only.",inst_card_empty:"No value of the Weishaupt integration is shown: its entities are disabled or not loaded.",inst_card_sections:"Boxes shown",inst_card_faults:"Faults pending",journal:"Write journal",journal_hint:"Each change asked from Home Assistant, kept across restarts (the newest {n}). Nothing is asked from the bus.",journal_empty:"No change written yet.",journal_time:"Time",journal_user:"User",journal_what:"Setting",journal_change:"Before \u2192 after",journal_read_back:"Read back",journal_result:"Result",journal_frames:"Frames",journal_refresh:"Refresh",copy_program:"Copy to another program",copy_program_to:"Copy this week to",copy_before:"Now",copy_after:"After the copy",copy_same:"unchanged",copy_nothing:"The two programs are already the same: nothing to write.",copy_over_limit:"This copy may need {writes} writes and {left} of {max} are left this hour: nothing is written. Try again later, or copy fewer days by editing the program.",copy_write:"Write {n} days",copy_write_one:"Write 1 day",snapshots:"Settings snapshots",snapshots_hint:"A snapshot keeps the settings as read now ({read} of {total} read), to compare them later with the installation or another snapshot. A setting not read is not in it: read the devices once first for a complete snapshot. Nothing is asked from the bus.",snapshot_name:"Name",snapshot_take:"Take a snapshot of {n} settings",snapshots_empty:"No snapshot yet.",snapshot_count:"Settings",snapshot_actions:"Actions",snapshot_compare:"Compare",snapshot_delete:"Delete",snapshot_delete_confirm:"Delete for good",snapshot_comparing:"{name} compared with",snapshot_with:"Compared with",snapshot_now:"now",snapshot_now_column:"Now",snapshot_now_hint:"Now: the values the panel has read, as shown in its tables.",snapshot_differences:"{n} settings differ.",snapshot_differences_one:"1 setting differs.",snapshot_same:"No setting differs among those read in both.",snapshot_absent:"not in it",snapshot_too_many:"{max} snapshots are kept: delete one before taking another.",snapshot_not_found:"This snapshot no longer exists: it was deleted meanwhile.",spark_title:"Last 24 hours: {min} to {max}. Open the history."},fr:{title:"Weishaupt",installation:"Installation",devices:"Appareils",definitions:"D\xE9finitions",programs:"Programmes hebdomadaires",loading:"Chargement\u2026",no_installation:"Aucune installation Weishaupt n'est charg\xE9e.",unavailable:"ebusd ne r\xE9pond pas : les valeurs affich\xE9es sont les derni\xE8res lues.",value:"Valeur",name:"Nom",age:"Lu",range:"Plage",write:"\xC9criture",entity:"Entit\xE9",open:"Ouvrir",comfort:"confort",regulation:"r\xE9gulation",read_only:"lecture seule",not_loaded:"non charg\xE9 par ebusd",not_listened:"non lu : aucune entit\xE9 activ\xE9e",waiting:"en attente de la premi\xE8re lecture",not_available:"non disponible",seconds_ago:"il y a {n} s",minutes_ago:"il y a {n} min",hours_ago:"il y a {n} h",days_ago:"il y a {n} j",passive:"envoy\xE9 par l'appareil",clock_offset:"Horloge ma\xEEtresse",clock_line:"{label} : {text}",clock_ahead:"{n} s d'avance",clock_behind:"{n} s de retard",clock_on_time:"\xE0 l'heure",software:"Logiciel",hardware:"Mat\xE9riel",address:"Adresse de bus",in_use:"Utilis\xE9es",source_bundled:"livr\xE9es avec l'int\xE9gration",source_file:"fichier \xE0 c\xF4t\xE9 de la configuration : {file}",refused:"Fichiers non utilis\xE9s",mismatches:"\xC9carts avec ebusd",named_from_metadata:"Entit\xE9s nomm\xE9es par les d\xE9finitions",not_named:"Entit\xE9s en attente d'un nom",messages:"Messages",usable:"{usable} sur {messages} charg\xE9s par ebusd comme d\xE9crits",writes:"\xC9critures",writes_off:"d\xE9sactiv\xE9es dans les options",switch_on:"interrupteur allum\xE9",switch_off:"interrupteur \xE9teint",capability:"checksum \xE0 l'ex\xE9cution : {value}",mode_follow:"suit l'ebusd en marche ({n} connus)",mode_pinned:"fix\xE9 ({n} connus)",per_hour:"{n} sur {max} cette heure",ebusd:"ebusd",unknown_addresses:"Adresses qui r\xE9pondent sans d\xE9finition",none:"aucun",day_unread:"pas encore lu",day_none:"aucune plage",editable:"modifiable par ses entit\xE9s de jour de programme",not_editable:"lecture seule : \xE9criture non prouv\xE9e sur cet appareil",not_read_program:"non charg\xE9 par ebusd",program_not_listened:"lu par aucune entit\xE9 activ\xE9e : lisez-le une fois maintenant, ou activez le capteur du programme pour le tenir \xE0 jour",write_hint:"Modifiez un r\xE9glage avec son bouton Modifier (l'interrupteur d'\xE9criture doit \xEAtre allum\xE9). Confort : \xE9crit aussit\xF4t et relu ; r\xE9gulation : apr\xE8s une confirmation dans ce panneau. Ouvrir affiche l'entit\xE9.",description:"Description",no_sensor:"pas de sonde",kept:"conserv\xE9e d'avant le rechargement, relue bient\xF4t",through:"par {circuit}",read_now:"Lire maintenant",read_cost:"{n} requ\xEAtes sur le bus, environ {s} s, une seule fois",read_queued:"{n} requ\xEAtes en file ; la grille se remplit au fil des r\xE9ponses",readable:"{usable} sur {readable} messages lisibles charg\xE9s par ebusd comme d\xE9crits",not_usable:"Messages non lus",reason_write_only:"\xE9criture seule",reason_device_absent:"appareil absent du bus",absent_circuit:"{circuit} : {n} messages, appareil absent du bus",reason_mismatch:"non charg\xE9 comme d\xE9crit",reason_superseded:"d\xE9cod\xE9 par le message propre \xE0 l'appareil",reason_other:"non lu",disabled:"d\xE9sactiv\xE9e",reloading:"L'int\xE9gration a \xE9t\xE9 recharg\xE9e : nouveau chargement\u2026",read_only_settings:"R\xE9glages laiss\xE9s en lecture seule",edit:"Modifier",write_now:"\xC9crire",cancel:"Annuler",confirm:"\xC9crire dans le r\xE9gulateur",confirm_clock:"Envoyer l'heure",confirm_title:"Confirmer : {setting} \u2014 {device}",current:"Valeur actuelle",new_value:"Nouvelle valeur",allowed:"Valeurs autoris\xE9es",path:"\xC9crit \xE0 l'adresse de bus {address}, registre {register}, depuis l'adresse source {source} ({source_text}). Relu juste apr\xE8s.",path_short:"adresse de bus {address}, registre {register}, depuis {source}",regulation_note:"Ce r\xE9glage modifie la r\xE9gulation du chauffage : il est \xE9crit apr\xE8s votre confirmation.",comfort_note:"R\xE9glage de confort : \xE9crit aussit\xF4t et relu.",writing:"\xC9criture\u2026",written_line:"{before} \u2192 {after}{frame} : {result}",not_written:"Non \xE9crit : {message}",not_offered_writes_disabled:"l'\xE9criture n'est pas activ\xE9e dans les options",not_offered:"non propos\xE9 sur cette installation : {reason}",switch_off_hint:"L'interrupteur d'\xE9criture est \xE9teint : allumez-le pour \xE9crire.",edit_days:"Modifier",write_days:"\xC9crire les jours modifi\xE9s",discard:"Abandonner les modifications",copy_to:"Copier vers",copy:"Copier",cost:"{days} jours modifi\xE9s : jusqu'\xE0 {writes} \xE9critures (seuls les cr\xE9neaux chang\xE9s sont \xE9crits) ; {used} sur {max} cette heure",cost_one:"1 jour modifi\xE9 : jusqu'\xE0 {writes} \xE9critures (seuls les cr\xE9neaux chang\xE9s sont \xE9crits) ; {used} sur {max} cette heure",interrupted:"pas de r\xE9ponse de Home Assistant (connexion interrompue) : l'\xE9criture a pu partir ou non ; v\xE9rifiez la valeur relue",drag_hint:"Saisissez les plages, ou glissez sur la barre pour en ajouter une au quart d'heure ; un clic sur une plage la retire.",day_format:"\xE9crivez HH:MM-HH:MM, trois plages au plus, ou -",day_quarter:"les heures doivent \xEAtre des quarts d'heure, de 00:00 \xE0 24:00",day_order:"une plage doit finir apr\xE8s son d\xE9but",day_too_many:"trois plages au plus",day_overlap:"les plages ne doivent pas se chevaucher",set_clock:"Mettre \xE0 l'heure",clock_confirm:"Enverra l'heure de Home Assistant \xE0 la seconde 00 de la minute suivante ({send_at}), \xE0 l'adresse de bus fe depuis l'adresse source 31. Si le bus n'est pas libre dans les {late} s apr\xE8s la seconde 00, rien n'est envoy\xE9.",clock_sent:"Envoy\xE9 {requested} ({frame}) : {result}",clock_current:"Horloge ma\xEEtresse maintenant : {current}",col_device:"Appareil",col_menu:"Menu",col_label:"R\xE9glage",col_value:"Valeur",col_unit:"Unit\xE9",col_range:"Plage (pas) ou choix",col_writable:"Inscriptible",col_code:"Code constructeur",col_scheme:"Num\xE9rotation du code",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Trier par code constructeur",report_codes:"Codes constructeur : {schemes}.",report:"Rapport imprimable",export_csv:"Exporter en CSV",report_title:"R\xE9glages de l'installation",report_subtitle:"{date} \xB7 d\xE9finitions {version} \xB7 lus par l'int\xE9gration Weishaupt de Home Assistant",report_no_factory:"Valeurs d'usine : les d\xE9finitions ne les donnent pas encore. Une valeur vide n'\xE9tait pas lue au moment du rapport.",report_blocked:"Le navigateur a bloqu\xE9 la fen\xEAtre du rapport : autorisez les fen\xEAtres pour Home Assistant et r\xE9essayez.",faults:"D\xE9fauts",fault_history:"M\xE9moire de d\xE9fauts",fault_counters:"Compteurs de d\xE9fauts",fault_log:"Journal de d\xE9fauts du manager syst\xE8me (entr\xE9e s\xE9lectionn\xE9e)",fault_code:"Code",fault_text:"Texte",fault_slot:"Emplacement",fault_values:"Valeurs enregistr\xE9es avec lui",fault_number:"D\xE9faut",fault_count:"Nombre",fault_none:"aucun d\xE9faut enregistr\xE9",fault_unordered:"Ordre inconnu : le pointeur de la derni\xE8re entr\xE9e n'est pas lu.",fault_no_time:"La chaudi\xE8re n'enregistre pas d'heure avec une entr\xE9e.",fault_log_fields:"Entr\xE9e {id} : code {code}, type {type}, origine {device}, {time}",fault_log_hint:"Le tableau de commande du manager syst\xE8me choisit l'entr\xE9e affich\xE9e ; en choisir une autre est une \xE9criture, que le panneau ne fait pas.",faults_unread:"{n} de ces messages ne sont lus par aucune entit\xE9 activ\xE9e.",faults_read_once:"Lus une fois \xE0 la demande : pas tenus \xE0 jour tant que leurs entit\xE9s ne sont pas activ\xE9es.",read_nothing:"Rien \xE0 demander : ces messages sont d\xE9j\xE0 lus par des entit\xE9s activ\xE9es ou en attente.",card_name:"Programme hebdomadaire Weishaupt",card_description:"La grille de la semaine d'un programme hebdomadaire d'un r\xE9gulateur Weishaupt.",card_no_entity:"Choisissez un capteur de programme de l'int\xE9gration Weishaupt dans les r\xE9glages de la carte.",card_missing:"{entity} n'existe pas ou est d\xE9sactiv\xE9 : activez-le dans Param\xE8tres \u2192 Entit\xE9s (les capteurs de programme sont cr\xE9\xE9s d\xE9sactiv\xE9s).",card_unavailable:"{entity} est indisponible : ebusd ou le r\xE9gulateur ne r\xE9pond pas.",card_unread:"pas encore lu",card_editor_entity:"Capteur de programme",card_editor_title:"Titre (facultatif)",card_editor_today:"Marquer aujourd'hui",card_editor_hint:"Les capteurs de programme sont cr\xE9\xE9s d\xE9sactiv\xE9s : un programme absent de la liste s'active dans Param\xE8tres \u2192 Entit\xE9s.",card_edit:"Modifier",card_edited_on:"Lu dans la m\xE9moire de {device} : modifiez ce programme l\xE0-bas.",edited_on_program:"Lu dans la m\xE9moire de {device} : modifiez {program} de {device} ; une modification envoy\xE9e ici serait acquitt\xE9e puis perdue.",edited_on_setting:"tenu par {device} : \xE0 modifier l\xE0-bas",stored_only_badge:"m\xE9moris\xE9 uniquement",stored_only_note:"M\xE9moris\xE9 dans cet appareil uniquement : non suivi par l'installation (l'ECS suit le manager de cascade).",card_type_hint:"Saisissez jusqu'\xE0 trois plages par jour, HH:MM-HH:MM, ou - pour aucune ; seuls les jours modifi\xE9s sont \xE9crits.",card_edit_admin:"Les jours sont modifi\xE9s par les administrateurs, ici ou dans le panneau Weishaupt.",card_not_writable:"Ce programme n'est pas prouv\xE9 inscriptible sur son appareil : lecture seule.",card_writing_day:"{day} : \xE9criture\u2026",card_written_day:"{day} : \xE9crit et relu",card_failed_day:"{day} : non \xE9crit : {message}",card_no_switch:"L'\xE9criture n'est pas activ\xE9e dans les options de l'int\xE9gration.",read_queued_one:"1 requ\xEAte en file (environ {s} s).",read_queued_n:"{n} requ\xEAtes en file (environ {s} s).",read_after_first_pass:"Elles passent apr\xE8s la premi\xE8re lecture qui suit un d\xE9marrage : {n} lectures encore dues, {wait}.",read_after_queue:"Elles passent apr\xE8s {n} lectures d\xE9j\xE0 dues, {wait}.",about_s:"environ {n} s",about_min:"environ {n} min",read_scope_menu:"Lire ce menu une fois",read_scope_device:"Lire cet appareil une fois",read_scope_all:"Tout lire une fois",read_scope_hint:"Les lignes qu'aucune entit\xE9 activ\xE9e ne suit sont lues une fois, au rythme du bus, apr\xE8s ce qu'attendent les entit\xE9s.",read_price_one:"1 requ\xEAte, {time}.",read_price_n:"{n} requ\xEAtes, {time}.",read_start:"D\xE9marrer",read_stop:"Arr\xEAter",dismiss:"Fermer",job_running:"Lecture : {done} sur {total} demand\xE9es, {read} avec une valeur.",job_done:"Lu une fois : {read} sur {total} avec une valeur. Pas tenu \xE0 jour : suivez une ligne pour la garder \xE0 jour.",job_stopped:"Arr\xEAt\xE9 : {done} sur {total} demand\xE9es, {stopped} retir\xE9es.",job_reload:"L'int\xE9gration a \xE9t\xE9 recharg\xE9e : les lectures pas encore demand\xE9es ont \xE9t\xE9 abandonn\xE9es.",read_once:"lu une fois",follow:"Suivre",follow_all:"Tout suivre",follow_none:"Ne rien suivre",follow_blocked:"d\xE9sactiv\xE9e par son appareil",follow_pending:"{n} changements \xE0 appliquer : {enable} \xE0 suivre, {disable} \xE0 ne plus suivre.",follow_reload:"Home Assistant recharge l'int\xE9gration environ {s} s apr\xE8s l'activation d'une entit\xE9 : le panneau se recharge avec elle, et les lectures en cours s'arr\xEAtent.",follow_defaults_off:"{n} d'entre elles sont suivies par d\xE9faut (valeurs instantan\xE9es, \xE9tats, compteurs) : d\xE9sactiv\xE9es, elles ne sont plus lues, leur historique s'arr\xEAte, et les tableaux de bord ou automatisations qui les utilisent ne les trouvent plus.",follow_apply:"Appliquer",follow_discard:"Annuler",follow_done:"{enabled} activ\xE9es, {disabled} d\xE9sactiv\xE9es.",follow_reload_soon:"Home Assistant recharge l'int\xE9gration dans environ {s} s.",follow_refused:"{n} non modifi\xE9es : d\xE9sactiv\xE9es par leur appareil ou leur entr\xE9e, ou pas de cette int\xE9gration.",writes_pill_on:"\xC9critures : actives ({n}/{max})",writes_pill_off:"\xC9critures : verrouill\xE9es",open_switch:"Ouvrir l'interrupteur",items_count:"{n} \xE9l\xE9ments",items_count_one:"1 \xE9l\xE9ment",fault_hide_zero:"Masquer les compteurs \xE0 0 ({n})",fault_all_zero:"Tous les compteurs lus sont \xE0 0.",copy_all:"tous les jours",copy_weekdays:"lundi \u2013 vendredi",copy_weekend:"samedi, dimanche",search_placeholder:"Rechercher un r\xE9glage, une sonde, un code, une cl\xE9\u2026",search_clear:"Effacer",filter_all:"Tout",filter_writable:"Modifiables",filter_followed:"Suivis",filter_unread:"Non lus",search_results:"{n} lignes correspondantes",search_results_one:"1 ligne correspondante",search_empty:"Aucune ligne ne correspond \xE0 cette recherche.",bar_remove_hint:"{range} \u2014 cliquer pour retirer",clear_day:"Vider",follow_details:"Voir le d\xE9tail ({n})",overview:"Vue d'ensemble",ov_title:"Vue d'ensemble de l'installation",ov_hint:"Les valeurs des entit\xE9s telles que lues en dernier : rien n'est demand\xE9 au bus.",ov_boiler:"Chaudi\xE8re {n}",ov_oil_boiler:"Chaudi\xE8re fioul",ov_system:"Syst\xE8me",ov_hot_water:"Eau chaude sanitaire",ov_circuit:"Circuit de chauffage",ov_room:"Commande \xE0 distance",ov_empty:"Aucune valeur de la vue d'ensemble n'est lue : activez les entit\xE9s des chaudi\xE8res, du manager de cascade et des circuits.",ov_faults:"D\xE9fauts en cours",ov_no_fault:"Aucun d\xE9faut en cours.",ov_fault_bit:"d\xE9faut signal\xE9",ov_definitions:"D\xE9finitions {version}",fault_banner:"D\xE9faut sur {device} : {fault}",fault_banner_more:"et {n} de plus",fault_banner_open:"Tables de d\xE9fauts",fault_banner_value:"Voir la valeur",inst_card_name:"Installation Weishaupt",inst_card_description:"Les chaudi\xE8res, le syst\xE8me, l'eau chaude, les circuits et les d\xE9fauts en cours d'un coup d'\u0153il, en lecture seule.",inst_card_empty:"Aucune valeur de l'int\xE9gration Weishaupt n'est affich\xE9e : ses entit\xE9s sont d\xE9sactiv\xE9es ou pas charg\xE9es.",inst_card_sections:"Cadres affich\xE9s",inst_card_faults:"D\xE9fauts en cours",journal:"Journal des \xE9critures",journal_hint:"Chaque changement demand\xE9 depuis Home Assistant, conserv\xE9 apr\xE8s un red\xE9marrage (les {n} plus r\xE9cents). Rien n'est demand\xE9 au bus.",journal_empty:"Aucun changement \xE9crit pour l'instant.",journal_time:"Heure",journal_user:"Utilisateur",journal_what:"R\xE9glage",journal_change:"Avant \u2192 apr\xE8s",journal_read_back:"Relu",journal_result:"R\xE9sultat",journal_frames:"Trames",journal_refresh:"Actualiser",copy_program:"Copier vers un autre programme",copy_program_to:"Copier cette semaine vers",copy_before:"Actuellement",copy_after:"Apr\xE8s la copie",copy_same:"inchang\xE9",copy_nothing:"Les deux programmes sont d\xE9j\xE0 identiques : rien \xE0 \xE9crire.",copy_over_limit:"Cette copie peut demander {writes} \xE9critures et il en reste {left} sur {max} cette heure : rien n'est \xE9crit. R\xE9essayez plus tard, ou copiez moins de jours en modifiant le programme.",copy_write:"\xC9crire {n} jours",copy_write_one:"\xC9crire 1 jour",snapshots:"Instantan\xE9s des r\xE9glages",snapshots_hint:"Un instantan\xE9 garde les r\xE9glages tels qu'ils sont lus maintenant ({read} sur {total} lus), pour les comparer plus tard avec l'installation ou un autre instantan\xE9. Un r\xE9glage non lu n'y figure pas : lisez d'abord les appareils une fois pour un instantan\xE9 complet. Rien n'est demand\xE9 au bus.",snapshot_name:"Nom",snapshot_take:"Prendre un instantan\xE9 de {n} r\xE9glages",snapshots_empty:"Aucun instantan\xE9 pour l'instant.",snapshot_count:"R\xE9glages",snapshot_actions:"Actions",snapshot_compare:"Comparer",snapshot_delete:"Supprimer",snapshot_delete_confirm:"Supprimer d\xE9finitivement",snapshot_comparing:"{name} compar\xE9 \xE0",snapshot_with:"Compar\xE9 \xE0",snapshot_now:"maintenant",snapshot_now_column:"Maintenant",snapshot_now_hint:"Maintenant : les valeurs lues par le panneau, telles que ses tableaux les montrent.",snapshot_differences:"{n} r\xE9glages diff\xE8rent.",snapshot_differences_one:"1 r\xE9glage diff\xE8re.",snapshot_same:"Aucun r\xE9glage ne diff\xE8re parmi ceux lus des deux c\xF4t\xE9s.",snapshot_absent:"absent",snapshot_too_many:"{max} instantan\xE9s sont gard\xE9s : supprimez-en un avant d'en prendre un autre.",snapshot_not_found:"Cet instantan\xE9 n'existe plus : il a \xE9t\xE9 supprim\xE9 entre-temps.",spark_title:"Derni\xE8res 24 heures : de {min} \xE0 {max}. Ouvrir l'historique."}},S={en:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],fr:["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"]};function $(o){let e=(o??"en").split("-")[0];return e in $e?e:"en"}function c(o,e,t={}){return($e[o]?.[e]??$e.en[e]??e).replace(/\{(\w+)\}/g,(s,n)=>String(t[n]??`{${n}}`))}var Be=3,xe=15;function H(o){let e=o.trim();if(e===""||e==="-")return{ranges:[]};let t=[];for(let r of e.split(",")){let s=/^\s*(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\s*$/.exec(r);if(!s)return{error:"day_format"};let[n,i,l,a]=s.slice(1).map(Number),d=n*60+i,h=l*60+a;if([i,a].some(p=>p%xe)||d>1440||h>1440||i>45||a>45)return{error:"day_quarter"};if(d>=h)return{error:"day_order"};t.push([d,h])}if(t.length>Be)return{error:"day_too_many"};t.sort((r,s)=>r[0]-s[0]);for(let r=1;r<t.length;r++)if(t[r][0]<t[r-1][1])return{error:"day_overlap"};return{ranges:t}}function E(o){let e=Math.floor(o/60),t=o%60;return`${String(e).padStart(2,"0")}:${String(t).padStart(2,"0")}`}function K(o){return o.length?o.map(([e,t])=>`${E(e)}-${E(t)}`).join(", "):"-"}function ne(o,e){let t=n=>Math.round(Math.min(1,Math.max(0,n))*1440/xe)*xe,r=Math.min(t(o),t(e)),s=Math.max(t(o),t(e));return s===r&&(s=Math.min(1440,r+60)),[r,s]}function Ke(o,e,t){let[r,s]=ne(e,t),n=[];for(let[l,a]of o)l<=s&&a>=r?(r=Math.min(r,l),s=Math.max(s,a)):n.push([l,a]);let i=[...n,[r,s]].sort((l,a)=>l[0]-a[0]);return i.length>Be?null:i}function Ve(o){let[e,t]=o.split(":").map(r=>Number(r));return e*60+(t||0)}function Je(o){return o.map(([e,t])=>{let r=Ve(e),s=Ve(t);return{left:r/1440*100,width:Math.max(0,s-r)/1440*100,text:`${e}-${t}`}})}var B=["monday","tuesday","wednesday","thursday","friday","saturday","sunday"];function Xe(o){let e={};return B.forEach((t,r)=>{let s=o[t],n=typeof s=="string"?H(s):null;e[String(r+1)]=n&&"ranges"in n?n.ranges.map(([i,l])=>[E(i),E(l)]):null}),e}function Ye(o,e){if(!o.startsWith("sensor."))return!1;let t=B.filter(s=>typeof e[s]=="string").length,r=Object.keys(e).filter(s=>!B.includes(s)&&!["friendly_name","icon","edited_on"].includes(s));return t>0&&r.length===0||t===0&&/program/.test(o)}function Qe(o){return(o.getDay()+6)%7+1}function Ze(o,e){let t=o?.[e];if(!o||!t?.device_id||!t.translation_key)return null;let r={};for(let s of Object.values(o)){if(s.platform!=="weishaupt"||s.device_id!==t.device_id||!s.entity_id.startsWith("text."))continue;let n=B.findIndex(i=>s.translation_key===`${t.translation_key}_${i}`);n>=0&&(r[String(n+1)]=s.entity_id)}return Object.keys(r).length===B.length?r:null}function Ge(o,e){let t=Object.values(o??{}).find(n=>n.platform==="weishaupt"&&n.translation_key==="writes"),r=t?e[t.entity_id]:void 0;if(!t||!r)return null;let s=n=>typeof n=="number"?n:null;return{entity_id:t.entity_id,on:r.state==="on",used:s(r.attributes.writes_last_hour),max:s(r.attributes.max_writes_per_hour)}}var J=class extends y{constructor(){super(),this.language="en",this.unread="",this.today=0,this.now=-1,this.caption=""}render(){let e=this.language,t=S[e]??S.en,r=this.now>=0?this.now:(()=>{let n=new Date;return n.getHours()*60+n.getMinutes()})(),s=Math.min(100,Math.max(0,r/1440*100));return u`<table>
      ${this.caption?u`<caption class="visually-hidden">${this.caption}</caption>`:m}
      <thead>
        <tr>
          <th scope="col"><span class="visually-hidden">${c(e,"programs")}</span></th>
          <td class="scale" aria-hidden="true">
            ${[0,6,12,18,24].map(n=>u`<span style="left:${n/24*100}%">${n}</span>`)}
          </td>
        </tr>
      </thead>
      <tbody>
        ${t.map((n,i)=>{let l=this.days?.[String(i+1)],a=l==null?this.unread||c(e,"day_unread"):l.length?l.map(([d,h])=>`${d}-${h}`).join(", "):c(e,"day_none");return u`<tr class=${this.today===i+1?"today":""}>
            <th scope="row">${n}</th>
            <td>
              <div class="day" aria-hidden="true">
                ${(l??[]).length?Je(l).map(d=>u`<span class="bar" style="left:${d.left}%;width:${d.width}%"></span>`):m}
                ${this.today===i+1?u`<span class="now-line" style="left:${s}%"></span>`:m}
              </div>
              <div class="day-text">${a}</div>
            </td>
          </tr>`})}
      </tbody>
    </table>`}};J.properties={days:{attribute:!1},language:{type:String},unread:{type:String},today:{type:Number},now:{type:Number},caption:{type:String}},J.styles=x`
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
  `;customElements.get("weishaupt-week-grid")||customElements.define("weishaupt-week-grid",J);var j=["boiler","oil_boiler","system","hot_water","circuit","room"],et=[{kind:"boiler",slot:"phase",key:/^manager_boiler(\d+)status_operatingphase$/,per:"number"},{kind:"boiler",slot:"flame",key:/^manager_boiler(\d+)status_flame$/,per:"number"},{kind:"boiler",slot:"load",key:/^manager_boiler(\d+)power_currentload$/,per:"number"},{kind:"boiler",slot:"load",key:/^manager_boiler(\d+)status_load$/,per:"number"},{kind:"boiler",slot:"supply",key:/^manager_boiler(\d+)status_supplytemp$/,per:"number"},{kind:"oil_boiler",slot:"phase",key:/^oil_boiler_status_operatingphase$/,per:"one"},{kind:"oil_boiler",slot:"flame",key:/^oil_boiler_status_flame$/,per:"one"},{kind:"oil_boiler",slot:"load",key:/^oil_boiler_load$/,per:"one"},{kind:"oil_boiler",slot:"load",key:/^oil_boiler_status_load$/,per:"one"},{kind:"oil_boiler",slot:"supply",key:/^oil_boiler_supplytemp$/,per:"one"},{kind:"oil_boiler",slot:"supply",key:/^oil_boiler_status_supplytemp$/,per:"one"},{kind:"system",slot:"outside",key:/^manager_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^manager_status_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^system_kastatus_outsidetemp$/,per:"one"},{kind:"system",slot:"phase",key:/^manager_status_operatingphase$/,per:"one"},{kind:"system",slot:"phase",key:/^system_kastatus_operatingphase$/,per:"one"},{kind:"system",slot:"demand",key:/^manager_status_boilerdemand$/,per:"one"},{kind:"system",slot:"demand",key:/^system_kastatus_flame$/,per:"one"},{kind:"system",slot:"load",key:/^manager_status_load$/,per:"one"},{kind:"system",slot:"load",key:/^system_kastatus_load$/,per:"one"},{kind:"system",slot:"supply",key:/^manager_decoupletemp$/,per:"one"},{kind:"system",slot:"supply",key:/^manager_status_decoupletemp$/,per:"one"},{kind:"system",slot:"supply",key:/^system_kastatus_supplytemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^manager_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^manager_status_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^system_kastatus_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^oil_boiler_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw_set",key:/^manager_dhwsetvalue$/,per:"one"},{kind:"circuit",slot:"supply",key:/^module_supplyhctemp$/,per:"device"},{kind:"circuit",slot:"supply_set",key:/^module_supplyhcsettemp$/,per:"device"},{kind:"circuit",slot:"pump",key:/^module_mixerpump$/,per:"device"},{kind:"room",slot:"room",key:/^room_roomtemp$/,per:"device"},{kind:"room",slot:"supply_set",key:/^room_supplyhcsettemp$/,per:"device"}],oe=new Set(["unknown","unavailable",""]);function bt(o,e){return Object.values(o.entities??{}).filter(t=>t.platform==="weishaupt"&&t.translation_key&&o.states[t.entity_id]).filter(t=>!e||e.has(t.entity_id)).sort((t,r)=>t.entity_id.localeCompare(r.entity_id)).map(t=>[t,o.states[t.entity_id]])}function tt(o,e){let t=new Map,r=new Map,s=bt(o,e);for(let[l,a]of s)et.forEach((d,h)=>{let p=d.key.exec(l.translation_key);if(!p)return;let _=d.per==="number"?p[1]:null,g=d.per==="number"?`boiler${_}`:d.per==="device"?l.device_id??l.entity_id:d.kind,v=t.get(g)??{kind:d.kind,id:g,n:_,device_id:d.per==="number"?null:l.device_id??null,facts:[]};t.set(g,v);let O=`${g}|${d.slot}`,w=r.get(O),f=v.facts.find(le=>le.slot===d.slot),b=!oe.has(a.state),G=f!==void 0&&!oe.has(f.state.state);(w===void 0||(h<w?b||!G:b&&!G))&&(r.set(O,h),v.facts=[...v.facts.filter(le=>le.slot!==d.slot),{slot:d.slot,entity_id:l.entity_id,state:a}])});let n=(l,a)=>et.findIndex(d=>d.kind===l.kind&&d.slot===a);return{units:[...t.values()].map(l=>({...l,facts:[...l.facts].sort((a,d)=>n(l,a.slot)-n(l,d.slot))})).sort((l,a)=>j.indexOf(l.kind)-j.indexOf(a.kind)||l.id.localeCompare(a.id,void 0,{numeric:!0})),faults:vt(s)}}function vt(o){let e=[];for(let[r,s]of o){let n=r.translation_key,i={entity_id:r.entity_id,device_id:r.device_id??null};if(n==="manager_errorstatus"||n==="oil_boiler_errorstatus"){if(oe.has(s.state)||Number(s.state)===0)continue;let a=s.attributes.fault_code??s.state;e.push({...i,device:n==="manager_errorstatus"?"manager":"oil-boiler",code:a,text:s.attributes.fault??null});continue}let l=/^manager_boiler(\d+)status_error$/.exec(n);l&&s.state==="on"?e.push({...i,device:`boiler${l[1]}`,code:null,text:null}):(n==="manager_status_error"||n==="system_kastatus_error")&&s.state==="on"&&e.push({...i,device:n==="manager_status_error"?"manager":null,code:null,text:null})}let t=new Set(e.filter(r=>r.code!==null).map(r=>r.device));return e.filter(r=>r.code!==null||!t.has(r.device))}function rt(o,e){if(!e||oe.has(e.state))return"\u2014";let t=o.formatEntityState?.(e);if(t)return t;let r=e.attributes.unit_of_measurement;return r?`${e.state} ${r}`:e.state}function ke(o,e){let t=e.state.attributes.friendly_name??e.entity_id,r=o.entities?.[e.entity_id],s=r?.device_id?o.devices?.[r.device_id]:void 0,n=s?s.name_by_user??s.name??"":"",l=(n&&t.startsWith(`${n} `)?t.slice(n.length+1):t).split(" \u2013 ");return l[l.length-1]}function st(o,e,t){if(e.kind==="boiler")return c(t,"ov_boiler",{n:e.n??""});if(e.kind==="circuit"||e.kind==="room"){let r=e.device_id?o.devices?.[e.device_id]:void 0;return r?.name_by_user??r?.name??c(t,e.kind==="circuit"?"ov_circuit":"ov_room")}return c(t,`ov_${e.kind}`)}var N="weishaupt-installation-card",Ee="weishaupt-installation-card-editor",X=class extends y{setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");if(e.sections!==void 0&&!Array.isArray(e.sections))throw new Error("sections: a list");this._config={...e}}getCardSize(){return 6}static getStubConfig(){return{type:`custom:${N}`}}static getConfigElement(){return document.createElement(Ee)}_open(e){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}render(){let e=$(this.hass?.language),t=this._config??{type:N},r=t.title||c(e,"inst_card_name");if(!this.hass)return u`<div class="card"><h2>${r}</h2></div>`;let s=tt(this.hass),n=s.units.filter(a=>!t.sections||t.sections.includes(a.kind)),i=t.faults===!1?[]:s.faults,l=a=>{let d=this.hass.states[a],h=this.hass.entities?.[a],p=h?.device_id?this.hass.devices?.[h.device_id]:void 0;return p?.name_by_user??p?.name??(d?ke(this.hass,{slot:"",entity_id:a,state:d}):a)};return u`<div class="card">
      <h2>${r}</h2>
      ${i.length?u`<div class="faults" role="alert">
            ${i.map(a=>u`<button class="fault" @click=${()=>this._open(a.entity_id)}>
                ${c(e,"fault_banner",{device:l(a.entity_id),fault:a.text??a.code??c(e,"ov_fault_bit")})}
              </button>`)}
          </div>`:m}
      ${n.length?u`<div class="units">
            ${n.map(a=>u`<section>
                <h3>${st(this.hass,a,e)}</h3>
                <dl>
                  ${a.facts.map(d=>u`<dt>${ke(this.hass,d)}</dt>
                      <dd><button class="value" @click=${()=>this._open(d.entity_id)}>${rt(this.hass,d.state)}</button></dd>`)}
                </dl>
              </section>`)}
          </div>`:u`<p class="message">${c(e,"inst_card_empty")}</p>`}
    </div>`}};X.properties={hass:{attribute:!1},_config:{state:!0}},X.styles=x`
    .card {
      background: var(--ha-card-background, var(--card-background-color));
      color: var(--primary-text-color);
      border-radius: var(--ha-card-border-radius, 12px);
      border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color));
      box-shadow: var(--ha-card-box-shadow, none);
      padding: 12px 16px 16px;
    }
    h2 {
      font-size: var(--ha-card-header-font-size, 20px);
      font-weight: 400;
      margin: 0 0 8px;
    }
    h3 {
      font-size: 1em;
      font-weight: 500;
      margin: 0 0 4px;
    }
    .message {
      color: var(--secondary-text-color);
      margin: 0;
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
    .units {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 10px 16px;
    }
    dl {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, max-content);
      gap: 2px 8px;
      margin: 0;
    }
    dt {
      color: var(--secondary-text-color);
    }
    dd {
      margin: 0;
      text-align: right;
      overflow-wrap: anywhere;
    }
    .value {
      font: inherit;
      color: var(--primary-text-color);
      background: none;
      border: none;
      padding: 0;
      cursor: pointer;
    }
  `;var Y=class extends y{setConfig(e){this._config=e}_change(e){this._config={...this._config,...e},this._config.sections&&this._config.sections.length===j.length&&delete this._config.sections,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this._config},bubbles:!0,composed:!0}))}render(){let e=$(this.hass?.language),t=this._config??{type:`custom:${N}`},r=t.sections??j,s=(n,i)=>this._change({sections:j.filter(l=>l===n?i:r.includes(l))});return u`<div class="editor">
      <label
        >${c(e,"card_editor_title")}
        <input type="text" .value=${t.title??""}
          @input=${n=>this._change({title:n.target.value||void 0})} />
      </label>
      <fieldset>
        <legend>${c(e,"inst_card_sections")}</legend>
        ${j.map(n=>u`<label class="check"
            ><input type="checkbox" .checked=${r.includes(n)}
              @change=${i=>s(n,i.target.checked)} />
            ${c(e,n==="boiler"?"ov_boiler":`ov_${n}`,{n:""}).trim()}</label
          >`)}
      </fieldset>
      <label class="check"
        ><input type="checkbox" .checked=${t.faults!==!1}
          @change=${n=>this._change({faults:n.target.checked?void 0:!1})} />
        ${c(e,"inst_card_faults")}</label
      >
    </div>`}};Y.properties={hass:{attribute:!1},_config:{state:!0}},Y.styles=x`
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
    fieldset {
      border: 1px solid var(--divider-color);
      border-radius: 6px;
      display: grid;
      gap: 4px;
    }
    input[type="text"] {
      font: inherit;
      padding: 6px;
      color: var(--primary-text-color);
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 6px;
    }
  `;customElements.get(N)||customElements.define(N,X);customElements.get(Ee)||customElements.define(Ee,Y);var ie=window;ie.customCards=ie.customCards??[];if(!ie.customCards.some(o=>o.type===N)){let o=$(navigator.language);ie.customCards.push({type:N,name:c(o,"inst_card_name"),description:c(o,"inst_card_description")})}var D="weishaupt-program-card",Ae="weishaupt-program-card-editor";function ot(o){let e=t=>o.states[t].state==="unavailable"?1:0;return Object.keys(o.states).filter(t=>Ye(t,o.states[t].attributes)).sort((t,r)=>e(t)-e(r)||t.localeCompare(r))}var Q=class extends y{constructor(){super(),this._results={},this._busy=!1,this._dragError={}}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");this._config={today:!0,...e}}getCardSize(){return 5}static getStubConfig(e){return{type:`custom:${D}`,entity:ot(e)[0]??"",today:!0}}static getConfigElement(){return document.createElement(Ae)}render(){let e=$(this.hass?.language),t=this._config??{type:D},r=t.entity,s=r?this.hass?.states[r]:void 0,n=t.title||s?.attributes.friendly_name||c(e,"card_name"),i;if(!r)i=u`<p class="message">${c(e,"card_no_entity")}</p>`;else if(!s)i=u`<p class="message">${c(e,"card_missing",{entity:r})}</p>`;else if(s.state==="unavailable")i=u`<p class="message">${c(e,"card_unavailable",{entity:r})}</p>`;else{let l=Xe(s.attributes),a=this.hass.user?.is_admin?Ze(this.hass.entities,r):null;i=this._draft&&a?this._editor(l,a,e):u`<weishaupt-week-grid
              .days=${l}
              language=${e}
              unread=${c(e,"card_unread")}
              caption=${n}
              today=${t.today===!1?0:Qe(new Date)}
            ></weishaupt-week-grid>
            ${typeof s.attributes.edited_on=="string"?u`<p class="secondary">${c(e,"card_edited_on",{device:s.attributes.edited_on})}</p>`:null}
            ${a?u`<div class="actions">
                  <button class="link" @click=${()=>this._start(l)}>${c(e,"card_edit")}</button>
                </div>`:null}
            ${this._resultLines()}`}return u`<div class="card"><h2>${n}</h2>${i}</div>`}_current(e,t){let r=e[t];return r?K(r.map(([s,n])=>[nt(s),nt(n)])):null}_start(e){let t={};for(let r=1;r<=7;r++)t[String(r)]=this._current(e,String(r))??"";this._draft=t,this._results={},this._dragError={}}_setDay(e,t){if(this._draft={...this._draft,[e]:t},this._dragError[e]){let r={...this._dragError};delete r[e],this._dragError=r}}_changed(e){let t=this._draft??{};return Object.keys(t).filter(r=>{let s=this._current(e,r);if(s===null&&t[r].trim()==="")return!1;let n=H(t[r]);return("ranges"in n?K(n.ranges):t[r])!==s})}_copy(e,t){let r=this._draft[e],s=t==="all"?["1","2","3","4","5","6","7"]:t==="weekdays"?["1","2","3","4","5"]:t==="weekend"?["6","7"]:[t],n={...this._draft};for(let i of s)i!==e&&(n[i]=r);this._draft=n}_dragStart(e,t){let r=e.currentTarget;if(e.target.classList.contains("bar"))return;let s=r.getBoundingClientRect(),n=(e.clientX-s.left)/s.width;this._drag={day:t,from:n,element:r};let[i,l]=ne(n,n);this._dragPreview={day:t,start:i,end:l},r.setPointerCapture(e.pointerId)}_dragMove(e){let t=this._drag;if(!t)return;let r=t.element.getBoundingClientRect(),[s,n]=ne(t.from,(e.clientX-r.left)/r.width);this._dragPreview={day:t.day,start:s,end:n}}_dragCancel(){this._drag=void 0,this._dragPreview=void 0}_dragEnd(e){let t=this._drag;if(this._drag=void 0,this._dragPreview=void 0,!t)return;let r=t.element.getBoundingClientRect(),s=H(this._draft[t.day]);if(!("ranges"in s))return;let n=Ke(s.ranges,t.from,(e.clientX-r.left)/r.width);n?this._setDay(t.day,K(n)):this._dragError={...this._dragError,[t.day]:"day_too_many"}}_removeRange(e,t){let r=H(this._draft[e]);"ranges"in r&&this._setDay(e,K(r.ranges.filter((s,n)=>n!==t)))}async _write(e,t){let r=$(this.hass.language),s=S[r]??S.en;this._busy=!0;let n={};for(let i of this._changed(e)){let l=s[Number(i)-1];this._results={...n,[i]:{text:c(r,"card_writing_day",{day:l}),error:!1}};try{await this.hass.callService("text","set_value",{value:this._draft[i]},{entity_id:t[i]}),n[i]={text:c(r,"card_written_day",{day:l}),error:!1}}catch(a){n[i]={text:c(r,"card_failed_day",{day:l,message:a.message??""}),error:!0}}}this._results=n,this._busy=!1,Object.values(n).some(i=>i.error)||(this._draft=void 0)}_resultLines(){let e=Object.values(this._results),t=$(this.hass?.language);return e.length?u`<div class="results" role="status">
          ${e.map(r=>u`<div class=${r.error?"error":"secondary"}>${r.text}</div>`)}
          ${this._busy?m:u`<button class="ghost" type="button" @click=${()=>this._results={}}>${c(t,"dismiss")}</button>`}
        </div>`:null}_editor(e,t,r){let s=S[r]??S.en,n=this._draft,i=this._changed(e),l=Object.fromEntries(Object.entries(n).map(([h,p])=>{let _=H(p);return[h,"error"in _?_.error:null]})),a=Object.values(l).some(Boolean),d=Ge(this.hass.entities,this.hass.states);return u`<p class="secondary">${c(r,"drag_hint")}</p>
      <div class="scale" aria-hidden="true">
        ${[0,6,12,18,24].map(h=>u`<span style="left:${h/24*100}%">${h}</span>`)}
      </div>
      ${s.map((h,p)=>{let _=String(p+1),g=H(n[_]),v="ranges"in g?g.ranges:[],O=l[_]??this._dragError[_]??null,w=this._dragPreview?.day===_?this._dragPreview:void 0;return u`<div class=${i.includes(_)?"day changed":"day"}>
          <label for="d${_}">${h}</label>
          <div
            class="bar-track"
            aria-hidden="true"
            @pointerdown=${f=>this._dragStart(f,_)}
            @pointermove=${f=>this._dragMove(f)}
            @pointerup=${f=>this._dragEnd(f)}
            @pointercancel=${()=>this._dragCancel()}
          >
            ${v.map(([f,b],G)=>u`<span
                class="bar"
                title=${c(r,"bar_remove_hint",{range:`${E(f)}-${E(b)}`})}
                style="left:${f/1440*100}%;width:${(b-f)/1440*100}%"
                @click=${()=>this._removeRange(_,G)}
              ></span>`)}
            ${w?u`<span
                    class="bar preview"
                    style="left:${w.start/1440*100}%;width:${(w.end-w.start)/1440*100}%"
                  ></span>
                  <span
                    class="drag-label"
                    style="left:${(w.start+w.end)/2880*100}%"
                  >${E(w.start)}–${E(w.end)}</span>`:m}
          </div>
          <div class="day-controls">
            <input id="d${_}" type="text" .value=${n[_]} aria-invalid=${O?"true":"false"}
              placeholder=${e[_]==null?c(r,"card_unread"):""}
              @input=${f=>this._setDay(_,f.target.value)} />
            <button
              class="ghost"
              type="button"
              ?disabled=${n[_].trim()===""||n[_].trim()==="-"}
              @click=${()=>this._setDay(_,"-")}
            >
              ${c(r,"clear_day")}
            </button>
            <select aria-label=${c(r,"copy_to")} @change=${f=>{let b=f.target;b.value&&this._copy(_,b.value),b.value=""}}>
              <option value="">${c(r,"copy_to")}…</option>
              <option value="all">${c(r,"copy_all")}</option>
              <option value="weekdays">${c(r,"copy_weekdays")}</option>
              <option value="weekend">${c(r,"copy_weekend")}</option>
              ${s.map((f,b)=>b===p?m:u`<option value=${String(b+1)}>${f}</option>`)}
            </select>
          </div>
          ${O?u`<div class="error" role="alert">${c(r,O)}</div>`:null}
          ${this._results[_]?u`<div class=${this._results[_].error?"error":"secondary"}>${this._results[_].text}</div>`:null}
        </div>`})}
      ${d?u`<p class="secondary">
              ${c(r,i.length===1?"cost_one":"cost",{days:i.length,writes:i.length*3,used:d.used??"?",max:d.max??"?"})}
            </p>
            ${d.on?null:u`<p class="error">
                  ${c(r,"switch_off_hint")}
                  <button
                    class="link"
                    type="button"
                    @click=${()=>this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:d.entity_id},bubbles:!0,composed:!0}))}
                  >
                    ${c(r,"open_switch")}
                  </button>
                </p>`}`:u`<p class="error">${c(r,"card_no_switch")}</p>`}
      <div class="actions">
        <button class="link" ?disabled=${this._busy} @click=${()=>{this._draft=void 0,this._results={}}}>
          ${c(r,"discard")}
        </button>
        <button class="primary" ?disabled=${this._busy||a||!i.length||!d?.on}
          @click=${()=>this._write(e,t)}>${c(r,"write_days")}</button>
      </div>`}};Q.properties={hass:{attribute:!1},_config:{state:!0},_draft:{state:!0},_results:{state:!0},_busy:{state:!0},_dragPreview:{state:!0},_dragError:{state:!0}},Q.styles=x`
    .card {
      background: var(--ha-card-background, var(--card-background-color));
      color: var(--primary-text-color);
      border-radius: var(--ha-card-border-radius, 12px);
      border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color));
      box-shadow: var(--ha-card-box-shadow, none);
      padding: 12px 16px 16px;
    }
    h2 {
      font-size: var(--ha-card-header-font-size, 20px);
      font-weight: 400;
      margin: 0 0 8px;
    }
    .message,
    .secondary {
      color: var(--secondary-text-color);
      margin: 0;
    }
    .secondary {
      font-size: 0.9em;
    }
    .error {
      color: var(--error-color);
      font-size: 0.9em;
    }
    .scale {
      position: relative;
      height: 1.4em;
      margin: 6px 0 2px 7em;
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
      display: grid;
      grid-template-columns: 6.5em minmax(0, 1fr);
      gap: 4px 8px;
      align-items: center;
      padding: 6px 0;
      border-bottom: 1px solid var(--divider-color);
    }
    .day .day-controls,
    .day .error,
    .day .secondary {
      grid-column: 2 / -1;
    }
    .day-controls {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 6px;
      align-items: center;
    }
    .day-controls input {
      flex: 1 1 10em;
    }
    .bar-track {
      position: relative;
      height: 20px;
      cursor: crosshair;
      touch-action: none;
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
      cursor: pointer;
    }
    .bar:hover {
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
    button.ghost {
      border: 0;
      background: none;
      border-radius: 6px;
      padding: 2px 6px;
      color: var(--secondary-text-color);
    }
    button.ghost:hover:not(:disabled) {
      background: var(--secondary-background-color);
      color: var(--primary-text-color);
    }
    .day.changed label {
      color: var(--primary-color);
      font-weight: 500;
    }
    input,
    select {
      font: inherit;
      padding: 4px 6px;
      min-width: 0;
      color: var(--primary-text-color);
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 6px;
    }
    input[aria-invalid="true"] {
      border-color: var(--error-color);
    }
    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 8px;
    }
    .results {
      margin-top: 8px;
    }
    button {
      font: inherit;
      cursor: pointer;
    }
    button.link {
      border: 1px solid var(--divider-color);
      background: none;
      border-radius: 6px;
      padding: 2px 10px;
      color: var(--primary-color);
    }
    button.primary {
      border: 0;
      border-radius: 6px;
      padding: 4px 12px;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    button:disabled {
      opacity: 0.5;
      cursor: default;
    }
  `;function nt(o){let[e,t]=o.split(":").map(Number);return e*60+(t||0)}var Z=class extends y{setConfig(e){this._config=e}_change(e){this._config={...this._config,...e},this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this._config},bubbles:!0,composed:!0}))}render(){let e=$(this.hass?.language),t=this.hass?ot(this.hass):[],r=this._config??{type:`custom:${D}`};return u`<div class="editor">
      <label
        >${c(e,"card_editor_entity")}
        <select @change=${s=>this._change({entity:s.target.value})}>
          <option value="" ?selected=${!r.entity}>…</option>
          ${t.map(s=>u`<option value=${s} ?selected=${s===r.entity}>
            ${this.hass.states[s].attributes.friendly_name??s}
          </option>`)}
        </select>
      </label>
      <p class="hint">${c(e,"card_editor_hint")}</p>
      <label
        >${c(e,"card_editor_title")}
        <input type="text" .value=${r.title??""}
          @input=${s=>this._change({title:s.target.value||void 0})} />
      </label>
      <label class="check"
        ><input type="checkbox" .checked=${r.today!==!1}
          @change=${s=>this._change({today:s.target.checked})} />
        ${c(e,"card_editor_today")}</label
      >
    </div>`}};Z.properties={hass:{attribute:!1},_config:{state:!0}},Z.styles=x`
    .editor {
      display: grid;
      gap: 12px;
    }
    label {
      display: grid;
      gap: 4px;
      color: var(--secondary-text-color);
    }
    .hint {
      margin: -6px 0 0;
      font-size: 0.85em;
      color: var(--secondary-text-color);
    }
    label.check {
      display: flex;
      align-items: center;
      gap: 8px;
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
  `;customElements.get(D)||customElements.define(D,Q);customElements.get(Ae)||customElements.define(Ae,Z);var ae=window;ae.customCards=ae.customCards??[];if(!ae.customCards.some(o=>o.type===D)){let o=$(navigator.language);ae.customCards.push({type:D,name:c(o,"card_name"),description:c(o,"card_description")})}export{Q as WeishauptProgramCard,Z as WeishauptProgramCardEditor};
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
