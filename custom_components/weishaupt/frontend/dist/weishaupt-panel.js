var Je=globalThis,Ye=Je.ShadowRoot&&(Je.ShadyCSS===void 0||Je.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ct=Symbol(),rn=new WeakMap,Ae=class{constructor(r,t,e){if(this._$cssResult$=!0,e!==ct)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=r,this.t=t}get styleSheet(){let r=this.o,t=this.t;if(Ye&&r===void 0){let e=t!==void 0&&t.length===1;e&&(r=rn.get(t)),r===void 0&&((this.o=r=new CSSStyleSheet).replaceSync(this.cssText),e&&rn.set(t,r))}return r}toString(){return this.cssText}},je=s=>new Ae(typeof s=="string"?s:s+"",void 0,ct),Te=(s,...r)=>{let t=s.length===1?s[0]:r.reduce((e,n,i)=>e+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+s[i+1],s[0]);return new Ae(t,s,ct)},sn=(s,r)=>{if(Ye)s.adoptedStyleSheets=r.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of r){let e=document.createElement("style"),n=Je.litNonce;n!==void 0&&e.setAttribute("nonce",n),e.textContent=t.cssText,s.appendChild(e)}},ut=Ye?s=>s:s=>s instanceof CSSStyleSheet?(r=>{let t="";for(let e of r.cssRules)t+=e.cssText;return je(t)})(s):s;var{is:ss,defineProperty:is,getOwnPropertyDescriptor:os,getOwnPropertyNames:as,getOwnPropertySymbols:ls,getPrototypeOf:ds}=Object,Xe=globalThis,on=Xe.trustedTypes,cs=on?on.emptyScript:"",us=Xe.reactiveElementPolyfillSupport,ze=(s,r)=>s,ht={toAttribute(s,r){switch(r){case Boolean:s=s?cs:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,r){let t=s;switch(r){case Boolean:t=s!==null;break;case Number:t=s===null?null:Number(s);break;case Object:case Array:try{t=JSON.parse(s)}catch{t=null}}return t}},ln=(s,r)=>!ss(s,r),an={attribute:!0,type:String,converter:ht,reflect:!1,useDefault:!1,hasChanged:ln};Symbol.metadata??=Symbol("metadata"),Xe.litPropertyMetadata??=new WeakMap;var te=class extends HTMLElement{static addInitializer(r){this._$Ei(),(this.l??=[]).push(r)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(r,t=an){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(r)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(r,t),!t.noAccessor){let e=Symbol(),n=this.getPropertyDescriptor(r,e,t);n!==void 0&&is(this.prototype,r,n)}}static getPropertyDescriptor(r,t,e){let{get:n,set:i}=os(this.prototype,r)??{get(){return this[t]},set(o){this[t]=o}};return{get:n,set(o){let l=n?.call(this);i?.call(this,o),this.requestUpdate(r,l,e)},configurable:!0,enumerable:!0}}static getPropertyOptions(r){return this.elementProperties.get(r)??an}static _$Ei(){if(this.hasOwnProperty(ze("elementProperties")))return;let r=ds(this);r.finalize(),r.l!==void 0&&(this.l=[...r.l]),this.elementProperties=new Map(r.elementProperties)}static finalize(){if(this.hasOwnProperty(ze("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ze("properties"))){let t=this.properties,e=[...as(t),...ls(t)];for(let n of e)this.createProperty(n,t[n])}let r=this[Symbol.metadata];if(r!==null){let t=litPropertyMetadata.get(r);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[t,e]of this.elementProperties){let n=this._$Eu(t,e);n!==void 0&&this._$Eh.set(n,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(r){let t=[];if(Array.isArray(r)){let e=new Set(r.flat(1/0).reverse());for(let n of e)t.unshift(ut(n))}else r!==void 0&&t.push(ut(r));return t}static _$Eu(r,t){let e=t.attribute;return e===!1?void 0:typeof e=="string"?e:typeof r=="string"?r.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(r=>this.enableUpdating=r),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(r=>r(this))}addController(r){(this._$EO??=new Set).add(r),this.renderRoot!==void 0&&this.isConnected&&r.hostConnected?.()}removeController(r){this._$EO?.delete(r)}_$E_(){let r=new Map,t=this.constructor.elementProperties;for(let e of t.keys())this.hasOwnProperty(e)&&(r.set(e,this[e]),delete this[e]);r.size>0&&(this._$Ep=r)}createRenderRoot(){let r=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return sn(r,this.constructor.elementStyles),r}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(r=>r.hostConnected?.())}enableUpdating(r){}disconnectedCallback(){this._$EO?.forEach(r=>r.hostDisconnected?.())}attributeChangedCallback(r,t,e){this._$AK(r,e)}_$ET(r,t){let e=this.constructor.elementProperties.get(r),n=this.constructor._$Eu(r,e);if(n!==void 0&&e.reflect===!0){let i=(e.converter?.toAttribute!==void 0?e.converter:ht).toAttribute(t,e.type);this._$Em=r,i==null?this.removeAttribute(n):this.setAttribute(n,i),this._$Em=null}}_$AK(r,t){let e=this.constructor,n=e._$Eh.get(r);if(n!==void 0&&this._$Em!==n){let i=e.getPropertyOptions(n),o=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:ht;this._$Em=n;let l=o.fromAttribute(t,i.type);this[n]=l??this._$Ej?.get(n)??l,this._$Em=null}}requestUpdate(r,t,e,n=!1,i){if(r!==void 0){let o=this.constructor;if(n===!1&&(i=this[r]),e??=o.getPropertyOptions(r),!((e.hasChanged??ln)(i,t)||e.useDefault&&e.reflect&&i===this._$Ej?.get(r)&&!this.hasAttribute(o._$Eu(r,e))))return;this.C(r,t,e)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(r,t,{useDefault:e,reflect:n,wrapped:i},o){e&&!(this._$Ej??=new Map).has(r)&&(this._$Ej.set(r,o??t??this[r]),i!==!0||o!==void 0)||(this._$AL.has(r)||(this.hasUpdated||e||(t=void 0),this._$AL.set(r,t)),n===!0&&this._$Em!==r&&(this._$Eq??=new Set).add(r))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let r=this.scheduleUpdate();return r!=null&&await r,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,i]of this._$Ep)this[n]=i;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[n,i]of e){let{wrapped:o}=i,l=this[n];o!==!0||this._$AL.has(n)||l===void 0||this.C(n,void 0,i,l)}}let r=!1,t=this._$AL;try{r=this.shouldUpdate(t),r?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(e){throw r=!1,this._$EM(),e}r&&this._$AE(t)}willUpdate(r){}_$AE(r){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(r)),this.updated(r)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(r){return!0}update(r){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(r){}firstUpdated(r){}};te.elementStyles=[],te.shadowRootOptions={mode:"open"},te[ze("elementProperties")]=new Map,te[ze("finalized")]=new Map,us?.({ReactiveElement:te}),(Xe.reactiveElementVersions??=[]).push("2.1.2");var vt=globalThis,dn=s=>s,Qe=vt.trustedTypes,cn=Qe?Qe.createPolicy("lit-html",{createHTML:s=>s}):void 0,mn="$lit$",le=`lit$${Math.random().toFixed(9).slice(2)}$`,fn="?"+le,hs=`<${fn}>`,he=document,De=()=>he.createComment(""),Me=s=>s===null||typeof s!="object"&&typeof s!="function",wt=Array.isArray,ps=s=>wt(s)||typeof s?.[Symbol.iterator]=="function",pt=`[ 	
\f\r]`,Ce=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,un=/-->/g,hn=/>/g,ce=RegExp(`>|${pt}(?:([^\\s"'>=/]+)(${pt}*=${pt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),pn=/'/g,_n=/"/g,bn=/^(?:script|style|textarea|title)$/i,yt=s=>(r,...t)=>({_$litType$:s,strings:r,values:t}),u=yt(1),M=yt(2),Vs=yt(3),pe=Symbol.for("lit-noChange"),_=Symbol.for("lit-nothing"),gn=new WeakMap,ue=he.createTreeWalker(he,129);function vn(s,r){if(!wt(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return cn!==void 0?cn.createHTML(r):r}var _s=(s,r)=>{let t=s.length-1,e=[],n,i=r===2?"<svg>":r===3?"<math>":"",o=Ce;for(let l=0;l<t;l++){let c=s[l],d,h,p=-1,g=0;for(;g<c.length&&(o.lastIndex=g,h=o.exec(c),h!==null);)g=o.lastIndex,o===Ce?h[1]==="!--"?o=un:h[1]!==void 0?o=hn:h[2]!==void 0?(bn.test(h[2])&&(n=RegExp("</"+h[2],"g")),o=ce):h[3]!==void 0&&(o=ce):o===ce?h[0]===">"?(o=n??Ce,p=-1):h[1]===void 0?p=-2:(p=o.lastIndex-h[2].length,d=h[1],o=h[3]===void 0?ce:h[3]==='"'?_n:pn):o===_n||o===pn?o=ce:o===un||o===hn?o=Ce:(o=ce,n=void 0);let b=o===ce&&s[l+1].startsWith("/>")?" ":"";i+=o===Ce?c+hs:p>=0?(e.push(d),c.slice(0,p)+mn+c.slice(p)+le+b):c+le+(p===-2?l:b)}return[vn(s,i+(s[t]||"<?>")+(r===2?"</svg>":r===3?"</math>":"")),e]},Pe=class s{constructor({strings:r,_$litType$:t},e){let n;this.parts=[];let i=0,o=0,l=r.length-1,c=this.parts,[d,h]=_s(r,t);if(this.el=s.createElement(d,e),ue.currentNode=this.el.content,t===2||t===3){let p=this.el.content.firstChild;p.replaceWith(...p.childNodes)}for(;(n=ue.nextNode())!==null&&c.length<l;){if(n.nodeType===1){if(n.hasAttributes())for(let p of n.getAttributeNames())if(p.endsWith(mn)){let g=h[o++],b=n.getAttribute(p).split(le),w=/([.?@])?(.*)/.exec(g);c.push({type:1,index:i,name:w[2],strings:b,ctor:w[1]==="."?gt:w[1]==="?"?mt:w[1]==="@"?ft:we}),n.removeAttribute(p)}else p.startsWith(le)&&(c.push({type:6,index:i}),n.removeAttribute(p));if(bn.test(n.tagName)){let p=n.textContent.split(le),g=p.length-1;if(g>0){n.textContent=Qe?Qe.emptyScript:"";for(let b=0;b<g;b++)n.append(p[b],De()),ue.nextNode(),c.push({type:2,index:++i});n.append(p[g],De())}}}else if(n.nodeType===8)if(n.data===fn)c.push({type:2,index:i});else{let p=-1;for(;(p=n.data.indexOf(le,p+1))!==-1;)c.push({type:7,index:i}),p+=le.length-1}i++}}static createElement(r,t){let e=he.createElement("template");return e.innerHTML=r,e}};function ve(s,r,t=s,e){if(r===pe)return r;let n=e!==void 0?t._$Co?.[e]:t._$Cl,i=Me(r)?void 0:r._$litDirective$;return n?.constructor!==i&&(n?._$AO?.(!1),i===void 0?n=void 0:(n=new i(s),n._$AT(s,t,e)),e!==void 0?(t._$Co??=[])[e]=n:t._$Cl=n),n!==void 0&&(r=ve(s,n._$AS(s,r.values),n,e)),r}var _t=class{constructor(r,t){this._$AV=[],this._$AN=void 0,this._$AD=r,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(r){let{el:{content:t},parts:e}=this._$AD,n=(r?.creationScope??he).importNode(t,!0);ue.currentNode=n;let i=ue.nextNode(),o=0,l=0,c=e[0];for(;c!==void 0;){if(o===c.index){let d;c.type===2?d=new He(i,i.nextSibling,this,r):c.type===1?d=new c.ctor(i,c.name,c.strings,this,r):c.type===6&&(d=new bt(i,this,r)),this._$AV.push(d),c=e[++l]}o!==c?.index&&(i=ue.nextNode(),o++)}return ue.currentNode=he,n}p(r){let t=0;for(let e of this._$AV)e!==void 0&&(e.strings!==void 0?(e._$AI(r,e,t),t+=e.strings.length-2):e._$AI(r[t])),t++}},He=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(r,t,e,n){this.type=2,this._$AH=_,this._$AN=void 0,this._$AA=r,this._$AB=t,this._$AM=e,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let r=this._$AA.parentNode,t=this._$AM;return t!==void 0&&r?.nodeType===11&&(r=t.parentNode),r}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(r,t=this){r=ve(this,r,t),Me(r)?r===_||r==null||r===""?(this._$AH!==_&&this._$AR(),this._$AH=_):r!==this._$AH&&r!==pe&&this._(r):r._$litType$!==void 0?this.$(r):r.nodeType!==void 0?this.T(r):ps(r)?this.k(r):this._(r)}O(r){return this._$AA.parentNode.insertBefore(r,this._$AB)}T(r){this._$AH!==r&&(this._$AR(),this._$AH=this.O(r))}_(r){this._$AH!==_&&Me(this._$AH)?this._$AA.nextSibling.data=r:this.T(he.createTextNode(r)),this._$AH=r}$(r){let{values:t,_$litType$:e}=r,n=typeof e=="number"?this._$AC(r):(e.el===void 0&&(e.el=Pe.createElement(vn(e.h,e.h[0]),this.options)),e);if(this._$AH?._$AD===n)this._$AH.p(t);else{let i=new _t(n,this),o=i.u(this.options);i.p(t),this.T(o),this._$AH=i}}_$AC(r){let t=gn.get(r.strings);return t===void 0&&gn.set(r.strings,t=new Pe(r)),t}k(r){wt(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,e,n=0;for(let i of r)n===t.length?t.push(e=new s(this.O(De()),this.O(De()),this,this.options)):e=t[n],e._$AI(i),n++;n<t.length&&(this._$AR(e&&e._$AB.nextSibling,n),t.length=n)}_$AR(r=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);r!==this._$AB;){let e=dn(r).nextSibling;dn(r).remove(),r=e}}setConnected(r){this._$AM===void 0&&(this._$Cv=r,this._$AP?.(r))}},we=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(r,t,e,n,i){this.type=1,this._$AH=_,this._$AN=void 0,this.element=r,this.name=t,this._$AM=n,this.options=i,e.length>2||e[0]!==""||e[1]!==""?(this._$AH=Array(e.length-1).fill(new String),this.strings=e):this._$AH=_}_$AI(r,t=this,e,n){let i=this.strings,o=!1;if(i===void 0)r=ve(this,r,t,0),o=!Me(r)||r!==this._$AH&&r!==pe,o&&(this._$AH=r);else{let l=r,c,d;for(r=i[0],c=0;c<i.length-1;c++)d=ve(this,l[e+c],t,c),d===pe&&(d=this._$AH[c]),o||=!Me(d)||d!==this._$AH[c],d===_?r=_:r!==_&&(r+=(d??"")+i[c+1]),this._$AH[c]=d}o&&!n&&this.j(r)}j(r){r===_?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,r??"")}},gt=class extends we{constructor(){super(...arguments),this.type=3}j(r){this.element[this.name]=r===_?void 0:r}},mt=class extends we{constructor(){super(...arguments),this.type=4}j(r){this.element.toggleAttribute(this.name,!!r&&r!==_)}},ft=class extends we{constructor(r,t,e,n,i){super(r,t,e,n,i),this.type=5}_$AI(r,t=this){if((r=ve(this,r,t,0)??_)===pe)return;let e=this._$AH,n=r===_&&e!==_||r.capture!==e.capture||r.once!==e.once||r.passive!==e.passive,i=r!==_&&(e===_||n);n&&this.element.removeEventListener(this.name,this,e),i&&this.element.addEventListener(this.name,this,r),this._$AH=r}handleEvent(r){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,r):this._$AH.handleEvent(r)}},bt=class{constructor(r,t,e){this.element=r,this.type=6,this._$AN=void 0,this._$AM=t,this.options=e}get _$AU(){return this._$AM._$AU}_$AI(r){ve(this,r)}};var gs=vt.litHtmlPolyfillSupport;gs?.(Pe,He),(vt.litHtmlVersions??=[]).push("3.3.3");var wn=(s,r,t)=>{let e=t?.renderBefore??r,n=e._$litPart$;if(n===void 0){let i=t?.renderBefore??null;e._$litPart$=n=new He(r.insertBefore(De(),i),i,void 0,t??{})}return n._$AI(s),n};var $t=globalThis,ee=class extends te{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let r=super.createRenderRoot();return this.renderOptions.renderBefore??=r.firstChild,r}update(r){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(r),this._$Do=wn(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return pe}};ee._$litElement$=!0,ee.finalized=!0,$t.litElementHydrateSupport?.({LitElement:ee});var ms=$t.litElementPolyfillSupport;ms?.({LitElement:ee});($t.litElementVersions??=[]).push("4.2.2");var ne={en:{title:"Weishaupt",menu:"Menu",installation:"Installation",devices:"Devices",more_actions:"More actions",nav_boilers:"Boilers",nav_circuits:"Heating circuits",nav_installation:"Installation",nav_fault_one:"1 fault",nav_faults:"{n} faults",definitions:"Definitions",programs:"Weekly programs",loading:"Loading\u2026",no_installation:"No Weishaupt installation is loaded.",unavailable:"ebusd does not answer: the values shown are the last ones read.",bridge_offline:"The Weishaupt2MQTT bridge is offline: the values shown are the last ones received.",value:"Value",name:"Name",age:"Read",range:"Range",write:"Write",entity:"Entity",open:"Open",comfort:"comfort",regulation:"regulation",read_only:"read only",not_loaded:"not loaded by ebusd",not_listened:"not read: no enabled entity",waiting:"waiting for the first reading",not_available:"not available",seconds_ago:"{n} s ago",minutes_ago:"{n} min ago",hours_ago:"{n} h ago",days_ago:"{n} d ago",passive:"sent by the device",experimental:"experimental: meaning not verified",clock_offset:"Clock master",clock_line:"{label}: {text}",clock_ahead:"{n} s ahead",clock_behind:"{n} s behind",clock_on_time:"on time",software:"Software",hardware:"Hardware",address:"Bus address",in_use:"In use",source_bundled:"shipped with the integration",source_file:"file beside the configuration: {file}",refused:"Files not used",mismatches:"Differences with ebusd",named_from_metadata:"Entities named from the definitions",not_named:"Entities waiting for a name",messages:"Messages",usable:"{usable} of {messages} loaded by ebusd as described",writes:"Writes",writes_off:"disabled in the options",switch_on:"switch on",switch_off:"switch off",capability:"run-time checksum: {value}",cap_present:"present",cap_absent:"absent",cap_unknown:"unknown",cap_not_checked:"not checked",mode_follow:"follows the running ebusd ({n} known)",mode_pinned:"pinned ({n} known)",per_hour:"{n} of {max} this hour",ebusd:"ebusd",unknown_addresses:"Addresses answering that no definition knows",none:"none",day_unread:"not read yet",day_none:"no range",editable:"editable through its program-day entities",not_editable:"read only: not proven writable on this device",not_read_program:"not loaded by ebusd",program_not_listened:"not read by any enabled entity: read it once now, or enable the program sensor to keep it up to date",write_hint:"Change a setting with its button Change (the writes switch must be on). Comfort: written at once and read back; regulation: after a confirmation in this panel. Open shows the entity.",description:"Description",no_sensor:"no sensor",setting_off:"off",kept:"kept from before the reload, read again soon",through:"through {circuit}",read_now:"Read now",read_cost:"{n} requests to the bus, about {s} s, once",read_queued:"{n} requests queued; the grid fills in as they are answered",readable:"{usable} of {readable} readable messages loaded by ebusd as described",not_usable:"Messages not read",reason_write_only:"write only",reason_device_absent:"device not on the bus",absent_circuit:"{circuit}: {n} messages, device not on the bus",reason_mismatch:"not loaded as described",reason_superseded:"decoded by the device's own message",reason_not_established:"manager and boiler on one bus: not established",reason_experimental:"experimental read: only when the bridge's experimental reads are on",reason_other:"not read",disabled:"disabled",reloading:"The integration was reloaded: loading again\u2026",read_only_settings:"Settings left read-only",edit:"Change",write_now:"Write",cancel:"Cancel",confirm:"Write to the controller",confirm_clock:"Send the time",confirm_title:"Confirm: {setting} \u2014 {device}",current:"Current value",new_value:"New value",allowed:"Allowed",path:"Written to bus address {address}, register {register}, from source address {source} ({source_text}). Read back right after.",path_short:"bus address {address}, register {register}, from {source}",regulation_note:"This setting changes how the heating is regulated: it is written after your confirmation.",comfort_note:"Comfort setting: written at once and read back.",writing:"Writing\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Not written: {message}",not_offered_writes_disabled:"writes are not enabled in the options",not_offered:"not offered on this installation: {reason}",not_offered_here:"not offered on this installation",switch_off_hint:"The writes switch is off: turn it on to write.",edit_days:"Edit",write_days:"Write the changed days",discard:"Discard changes",copy_to:"Copy to",copy:"Copy",cost:"{days} days changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",cost_one:"1 day changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",interrupted:"no answer from Home Assistant (connection interrupted): the write may or may not have been sent; check the value read back",drag_hint:"Type the ranges, or drag on the bar to add one in quarters of an hour; a click on a range removes it.",day_format:"use HH:MM-HH:MM, up to three ranges, or -",day_quarter:"times must be quarters of an hour, from 00:00 to 24:00",day_order:"a range must end after it starts",day_too_many:"at most three ranges",day_overlap:"ranges must not overlap",set_clock:"Set the clock",options:"Options",clock_confirm:"Will send Home Assistant's time at second 00 of the next minute ({send_at}), to bus address fe from source address 31. If the bus is not free within {late} s of second 00, nothing is sent.",clock_sent:"Sent {requested} ({frame}): {result}",clock_current:"Clock master now: {current}",col_device:"Device",col_menu:"Menu",col_label:"Setting",col_value:"Value",col_unit:"Unit",col_range:"Range (step) or choices",col_writable:"Writable",col_code:"Vendor code",col_scheme:"Code scheme",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Sort by vendor code",report_codes:"Vendor codes: {schemes}.",report:"Printable report",export_csv:"Export CSV",report_title:"Settings of the installation",report_subtitle:"{date} \xB7 definitions {version} \xB7 read by the Weishaupt integration of Home Assistant",report_no_factory:"Factory values: the definitions do not carry them yet. An empty value was not read when the report was made.",report_blocked:"The browser blocked the report window: allow pop-ups for Home Assistant and try again.",faults:"Faults",fault_history:"Fault history",fault_counters:"Fault counters",fault_log:"Fault log of the system manager (selected entry)",fault_code:"Code",fault_text:"Text",fault_slot:"Slot",fault_values:"Values stored with it",fault_number:"Fault",fault_count:"Count",fault_none:"no fault stored",fault_unordered:"Order unknown: the pointer to the last entry is not read.",fault_no_time:"The boiler stores no time with an entry.",fault_log_fields:"Entry {id}: code {code}, type {type}, origin {device}, {time}",fault_log_hint:"The operating unit of the system manager selects the entry shown; selecting another one is a write, which the panel does not do.",faults_unread:"{n} of these messages are read by no enabled entity.",faults_read_once:"Read once on demand: not kept up to date unless their entities are enabled.",read_nothing:"Nothing to request: these messages are already read by enabled entities or waiting.",card_name:"Weishaupt weekly program",card_description:"The week grid of one weekly program of a Weishaupt controller.",card_no_entity:"Choose a program sensor of the Weishaupt integration in the card's settings.",card_missing:"{entity} does not exist, or is disabled: enable it in Settings \u2192 Entities (program sensors are created disabled).",card_unavailable:"{entity} is unavailable: ebusd or the controller does not answer.",card_unread:"not read yet",card_editor_entity:"Program sensor",card_editor_title:"Title (optional)",card_editor_today:"Mark today",card_editor_hint:"Program sensors are created disabled: a program not listed here is enabled in Settings \u2192 Entities.",card_edit:"Edit",card_edited_on:"Read from the store of {device}: change this program there.",edited_on_program:"Read from the store of {device}: change {program} of {device}; a change sent here would be acknowledged and lost.",edited_on_setting:"kept by {device}: changed there",stored_only_badge:"stored only",stored_only_note:"Stored in this device only: not followed by the installation (hot water follows the system manager).",card_type_hint:"Type up to three ranges a day, HH:MM-HH:MM, or - for none; only changed days are written.",card_edit_admin:"Days are changed by administrators, here or in the Weishaupt panel.",card_not_writable:"This program is not proven writable on its device: read only.",card_writing_day:"{day}: writing\u2026",card_written_day:"{day}: written and read back",card_failed_day:"{day}: not written: {message}",card_no_switch:"Writes are not enabled in the options of the integration.",read_queued_one:"1 request queued (about {s} s).",read_queued_n:"{n} requests queued (about {s} s).",read_after_first_pass:"They come after the first pass that follows a start: {n} reads still due, {wait}.",read_after_queue:"They come after {n} reads already due, {wait}.",about_s:"about {n} s",about_min:"about {n} min",read_scope_menu:"Read this menu once",read_scope_device:"Read this device once",read_scope_all:"Read everything once",read_scope_hint:"Rows no enabled entity follows are read once, at the pace of the bus, after what the entities wait for.",read_price_one:"1 request, {time}.",read_price_n:"{n} requests, {time}.",read_start:"Start",read_stop:"Stop",dismiss:"Close",job_running:"Reading: {done} of {total} asked, {read} with a value.",job_done:"Read once: {read} of {total} with a value. Not kept up to date: follow a row to keep it.",job_stopped:"Stopped: {done} of {total} asked, {stopped} withdrawn.",job_reload:"The integration reloaded: the reads not yet asked were dropped.",bridge_scope_hint:"The bridge reads every row of the scope now, followed or not, one request after another.",bridge_job_done:"Read now by the bridge: {read} of {total} with a value.",bridge_no_answer:"The bridge did not answer in time for {n} of them.",bridge_not_read:"Not read by the bridge:",bridge_unexplained:"{n} not read: this bridge does not say why (weishaupt2mqtt before 0.2.0).",bridge_reason_read_failed:"no valid value from the device",bridge_reason_unknown_message:"not a message of the bridge's definitions",bridge_reason_invalid_payload:"not a message name the bridge takes",read_once:"read once",follow:"Follow",follow_all:"Follow all",follow_none:"Follow none",follow_blocked:"disabled by its device",follow_pending:"{n} changes to apply: {enable} to follow, {disable} to stop following.",follow_reload:"Home Assistant reloads the integration about {s} s after an entity is enabled: the panel reloads with it, and reads under way stop.",follow_defaults_off:"{n} of them are followed by default (live values, states, counters): disabled, they are no longer read, their history stops, and dashboards or automations that use them no longer find them.",follow_apply:"Apply",follow_discard:"Discard",follow_done:"{enabled} enabled, {disabled} disabled.",follow_reload_soon:"Home Assistant reloads the integration in about {s} s.",follow_refused:"{n} not changed: disabled by their device or config entry, or not this integration's.",writes_pill_on:"Writes: on ({n}/{max})",writes_pill_off:"Writes: locked",open_switch:"Open writes switch",items_count:"{n} items",items_count_one:"1 item",fault_hide_zero:"Hide zero counters ({n})",fault_all_zero:"All read counters are at 0.",copy_all:"every day",copy_weekdays:"Monday \u2013 Friday",copy_weekend:"Saturday, Sunday",search_placeholder:"Search settings, sensors, codes, keys\u2026",search_clear:"Clear",filter_all:"All",filter_writable:"Writable",filter_followed:"Followed",filter_unread:"Unread",search_results:"{n} matching rows",search_results_one:"1 matching row",search_empty:"No row matches this search.",bar_remove_hint:"{range} \u2014 click to remove",clear_day:"Clear",follow_details:"Show details ({n})",overview:"Overview",ov_title:"Installation overview",ov_hint:"The values of the entities as last read: nothing is asked from the bus.",ov_boiler:"Boiler {n}",ov_oil_boiler:"Oil boiler",ov_system:"System",ov_hot_water:"Hot water",ov_circuit:"Heating circuit",ov_room:"Room unit",ov_empty:"No value of the overview is read: enable the entities of the boilers, the system manager and the circuits.",ov_faults:"Faults pending",ov_no_fault:"No fault pending.",ov_fault_unknown:"Not known: no value that tells a fault is read at the moment.",ov_fault_bit:"fault reported",ov_definitions:"Definitions {version}",fault_banner:"Fault on {device}: {fault}",fault_banner_more:"and {n} more",fault_banner_open:"Fault tables",fault_banner_value:"Show the value",inst_card_name:"Weishaupt installation",inst_card_description:"The boilers, the system, hot water, circuits and faults pending at a glance, read only.",inst_card_empty:"No value of the Weishaupt integration is shown: its entities are disabled or not loaded.",inst_card_unavailable:"The installation does not answer at the moment: its values come back by themselves.",inst_card_sections:"Boxes shown",inst_card_faults:"Faults pending",journal:"Write journal",journal_hint:"Each change asked from Home Assistant, kept across restarts (the newest {n}). Nothing is asked from the bus.",journal_empty:"No change written yet.",journal_time:"Time",journal_user:"User",journal_what:"Setting",journal_change:"Before \u2192 after",journal_read_back:"Read back",journal_result:"Result",journal_frames:"Frames",journal_refresh:"Refresh",copy_program:"Copy to another program",copy_program_to:"Copy this week to",copy_before:"Now",copy_after:"After the copy",copy_same:"unchanged",copy_nothing:"The two programs are already the same: nothing to write.",copy_over_limit:"This copy may need {writes} writes and {left} of {max} are left this hour: nothing is written. Try again later, or copy fewer days by editing the program.",copy_write:"Write {n} days",copy_write_one:"Write 1 day",snapshots:"Settings snapshots",logger:"Data logger",logger_intro:"Values of one device against time, from Home Assistant's history: nothing is asked from the bus. A value has a point each time the integration polls it (every 5 minutes by default), so this shows trends, not an ignition sequence; a later fast mode will sample more often.",logger_device:"Device",logger_presets:"Presets",preset_gas_boiler:"Gas boiler",preset_oil_boiler:"Oil boiler WTC-OB",preset_heating_circuit:"Heating circuit",logger_series:"Values",logger_onoff:"On / off",logger_clear:"None",logger_period:"Period",logger_1h:"1 h",logger_6h:"6 h",logger_24h:"24 h",logger_7d:"7 days",logger_custom:"Custom",logger_from:"From",logger_to:"To",logger_custom_invalid:"Choose a start and an end after it.",logger_refresh:"Refresh",logger_csv:"Export CSV",logger_choose:"Choose a preset or some values to plot.",logger_no_channels:"No device has a followed sensor with a history yet: follow some in the device tables.",logger_no_recorder:"Home Assistant's history does not answer (no recorder?): there is nothing to plot.",logger_no_data:"No history in this period for: {names}.",logger_gap:"no data",logger_hourly:"Over more than two days, numbers are the hourly means of Home Assistant's long-term statistics where it keeps them; on/off states and sensors without statistics come from the history.",logger_hide_hint:"Click a value in the legend to hide or show it.",logger_time:"Time",logger_onoff_unit:"on = 1",logger_hourly_mean:"hourly mean",logger_on:"on",logger_off:"off",snapshots_hint:"A snapshot keeps the settings as read now ({read} of {total} read), to compare them later with the installation or another snapshot. A setting not read is not in it: read the devices once first for a complete snapshot. Nothing is asked from the bus.",snapshot_name:"Name",snapshot_take:"Take a snapshot of {n} settings",snapshots_empty:"No snapshot yet.",snapshot_count:"Settings",snapshot_actions:"Actions",snapshot_compare:"Compare",snapshot_delete:"Delete",snapshot_delete_confirm:"Delete for good",snapshot_comparing:"{name} compared with",snapshot_with:"Compared with",snapshot_now:"now",snapshot_now_column:"Now",snapshot_now_hint:"Now: the values the panel has read, as shown in its tables.",snapshot_differences:"{n} settings differ.",snapshot_differences_one:"1 setting differs.",snapshot_same:"No setting differs among those read in both.",snapshot_absent:"not in it",snapshot_too_many:"{max} snapshots are kept: delete one before taking another.",snapshot_not_found:"This snapshot no longer exists: it was deleted meanwhile.",spark_title:"Last 24 hours: {min} to {max}. Open the history.",curve_status_proposed:"proposed",curve_status_accepted:"accepted",curve_slope_chart:"Slope {slope} is outside the slopes the bus established ({low} to {high}): this curve rests on the vendor's chart.",curve_slope_beyond_chart:"Slope {slope} is outside the slopes the bus established ({low} to {high}) and outside those the vendor's chart draws ({chartLow} to {chartHigh}): only the range of outside temperatures the bus read is drawn, with the formula carried over (dotted).",curve_preview_of:"Preview: {name}",curve_title:"Heating curve",curve_intro:"Flow setpoint against the mixed outside temperature, from the formula the definitions give ({status}). The formula is empirical: compare it with what the unit publishes.",curve_established:"established by readings of the bus",curve_chart_only:"from the vendor's chart only",curve_now:"Now",curve_point:"Now: {outside} outside, the unit publishes {published}.",curve_gap:"The formula gives {computed} at the room setpoint in force ({room}), {difference} K from what the unit publishes.",curve_agrees:"The formula gives {computed}: within 0.5 K of what the unit publishes.",curve_missing:"Not read yet: {inputs}.",curve_none:"No part of this curve is covered by the formula's ranges (slope {slope}): nothing is drawn.",curve_preview_line:"Preview, nothing written: at {outside} outside the formula gives {before} now and {after} with this value.",curve_preview_drawn:"The preview is drawn in the heating curve above.",curve_step:"Across slope 10 the vendor's chart shows a step of about 7 K; whether the unit makes it is not established.",curve_not_clamped:"Not limited to the flow minimum (dotted line): the unit publishes setpoints under it.",curve_assumed:"assumed: the formula carried over, neither read on the bus nor in the vendor's chart",curve_unestablished_area:"hatched: not established (see below)",curve_ne_title:"What the formula does not establish ({n})",curve_ne_x_beyond_established:"Outside temperatures beyond those read on the bus: the dashed parts follow the vendor's chart, read at about \xB11 K.",curve_ne_slope_scaling:"Gradients other than {low} to {high}: how the curve changes with the gradient rests on the vendor's chart, so such a curve is never drawn solid.",curve_ne_jump_slope_9_5_to_10:"The step of about 7 K between gradients 9.5 and 10 is in the vendor's chart, but no circuit was read under 10: for a gradient up to 10 the curve may lie anywhere in the hatched band.",curve_ne_circuit_type:"Circuit types other than radiator 60 and radiator 70 (underfloor, convector, universal) were not seen.",curve_ne_changeover:"The summer/winter changeover was never reached: whether and how the unit stops heating above it (hatched, warmer side) is not known.",curve_ne_flow_max:"Whether the published setpoint is limited to the flow maximum (hatched above it): the setpoints seen stayed under it.",curve_ne_room_influence:"The effect of room influence: it was off on every unit read.",curve_ne_module_and_manager_curves:"The own curves of the heating modules and the system manager: with a room unit fitted, they follow its setpoint.",curve_ne_mixing_ratio:"How the current and the averaged outside temperatures are mixed into the mixed outside temperature, for each building type."},fr:{title:"Weishaupt",menu:"Menu",installation:"Installation",devices:"Appareils",more_actions:"Plus d'actions",nav_boilers:"Chaudi\xE8res",nav_circuits:"Circuits de chauffage",nav_installation:"Installation",nav_fault_one:"1 d\xE9faut",nav_faults:"{n} d\xE9fauts",definitions:"D\xE9finitions",programs:"Programmes hebdomadaires",loading:"Chargement\u2026",no_installation:"Aucune installation Weishaupt n'est charg\xE9e.",unavailable:"ebusd ne r\xE9pond pas : les valeurs affich\xE9es sont les derni\xE8res lues.",bridge_offline:"Le pont Weishaupt2MQTT est hors ligne : les valeurs affich\xE9es sont les derni\xE8res re\xE7ues.",value:"Valeur",name:"Nom",age:"Lu",range:"Plage",write:"\xC9criture",entity:"Entit\xE9",open:"Ouvrir",comfort:"confort",regulation:"r\xE9gulation",read_only:"lecture seule",not_loaded:"non charg\xE9 par ebusd",not_listened:"non lu : aucune entit\xE9 activ\xE9e",waiting:"en attente de la premi\xE8re lecture",not_available:"non disponible",seconds_ago:"il y a {n} s",minutes_ago:"il y a {n} min",hours_ago:"il y a {n} h",days_ago:"il y a {n} j",passive:"envoy\xE9 par l'appareil",experimental:"exp\xE9rimental : sens \xE0 v\xE9rifier",clock_offset:"Horloge ma\xEEtresse",clock_line:"{label} : {text}",clock_ahead:"{n} s d'avance",clock_behind:"{n} s de retard",clock_on_time:"\xE0 l'heure",software:"Logiciel",hardware:"Mat\xE9riel",address:"Adresse de bus",in_use:"Utilis\xE9es",source_bundled:"livr\xE9es avec l'int\xE9gration",source_file:"fichier \xE0 c\xF4t\xE9 de la configuration : {file}",refused:"Fichiers non utilis\xE9s",mismatches:"\xC9carts avec ebusd",named_from_metadata:"Entit\xE9s nomm\xE9es par les d\xE9finitions",not_named:"Entit\xE9s en attente d'un nom",messages:"Messages",usable:"{usable} sur {messages} charg\xE9s par ebusd comme d\xE9crits",writes:"\xC9critures",writes_off:"d\xE9sactiv\xE9es dans les options",switch_on:"interrupteur allum\xE9",switch_off:"interrupteur \xE9teint",capability:"checksum \xE0 l'ex\xE9cution : {value}",cap_present:"pr\xE9sent",cap_absent:"absent",cap_unknown:"inconnu",cap_not_checked:"non v\xE9rifi\xE9",mode_follow:"suit l'ebusd en marche ({n} connus)",mode_pinned:"fix\xE9 ({n} connus)",per_hour:"{n} sur {max} cette heure",ebusd:"ebusd",unknown_addresses:"Adresses qui r\xE9pondent sans d\xE9finition",none:"aucun",day_unread:"pas encore lu",day_none:"aucune plage",editable:"modifiable par ses entit\xE9s de jour de programme",not_editable:"lecture seule : \xE9criture non prouv\xE9e sur cet appareil",not_read_program:"non charg\xE9 par ebusd",program_not_listened:"lu par aucune entit\xE9 activ\xE9e : lisez-le une fois maintenant, ou activez le capteur du programme pour le tenir \xE0 jour",write_hint:"Modifiez un r\xE9glage avec son bouton Modifier (l'interrupteur d'\xE9criture doit \xEAtre allum\xE9). Confort : \xE9crit aussit\xF4t et relu ; r\xE9gulation : apr\xE8s une confirmation dans ce panneau. Ouvrir affiche l'entit\xE9.",description:"Description",no_sensor:"pas de sonde",setting_off:"arr\xEAt",kept:"conserv\xE9e d'avant le rechargement, relue bient\xF4t",through:"par {circuit}",read_now:"Lire maintenant",read_cost:"{n} requ\xEAtes sur le bus, environ {s} s, une seule fois",read_queued:"{n} requ\xEAtes en file ; la grille se remplit au fil des r\xE9ponses",readable:"{usable} sur {readable} messages lisibles charg\xE9s par ebusd comme d\xE9crits",not_usable:"Messages non lus",reason_write_only:"\xE9criture seule",reason_device_absent:"appareil absent du bus",absent_circuit:"{circuit} : {n} messages, appareil absent du bus",reason_mismatch:"non charg\xE9 comme d\xE9crit",reason_superseded:"d\xE9cod\xE9 par le message propre \xE0 l'appareil",reason_not_established:"gestionnaire et chaudi\xE8re sur un bus : non \xE9tabli",reason_experimental:"lecture exp\xE9rimentale : seulement avec les lectures exp\xE9rimentales du pont",reason_other:"non lu",disabled:"d\xE9sactiv\xE9e",reloading:"L'int\xE9gration a \xE9t\xE9 recharg\xE9e : nouveau chargement\u2026",read_only_settings:"R\xE9glages laiss\xE9s en lecture seule",edit:"Modifier",write_now:"\xC9crire",cancel:"Annuler",confirm:"\xC9crire dans le r\xE9gulateur",confirm_clock:"Envoyer l'heure",confirm_title:"Confirmer : {setting} \u2014 {device}",current:"Valeur actuelle",new_value:"Nouvelle valeur",allowed:"Valeurs autoris\xE9es",path:"\xC9crit \xE0 l'adresse de bus {address}, registre {register}, depuis l'adresse source {source} ({source_text}). Relu juste apr\xE8s.",path_short:"adresse de bus {address}, registre {register}, depuis {source}",regulation_note:"Ce r\xE9glage modifie la r\xE9gulation du chauffage : il est \xE9crit apr\xE8s votre confirmation.",comfort_note:"R\xE9glage de confort : \xE9crit aussit\xF4t et relu.",writing:"\xC9criture\u2026",written_line:"{before} \u2192 {after}{frame} : {result}",not_written:"Non \xE9crit : {message}",not_offered_writes_disabled:"l'\xE9criture n'est pas activ\xE9e dans les options",not_offered:"non propos\xE9 sur cette installation : {reason}",not_offered_here:"non propos\xE9 sur cette installation",switch_off_hint:"L'interrupteur d'\xE9criture est \xE9teint : allumez-le pour \xE9crire.",edit_days:"Modifier",write_days:"\xC9crire les jours modifi\xE9s",discard:"Abandonner les modifications",copy_to:"Copier vers",copy:"Copier",cost:"{days} jours modifi\xE9s : jusqu'\xE0 {writes} \xE9critures (seuls les cr\xE9neaux chang\xE9s sont \xE9crits) ; {used} sur {max} cette heure",cost_one:"1 jour modifi\xE9 : jusqu'\xE0 {writes} \xE9critures (seuls les cr\xE9neaux chang\xE9s sont \xE9crits) ; {used} sur {max} cette heure",interrupted:"pas de r\xE9ponse de Home Assistant (connexion interrompue) : l'\xE9criture a pu partir ou non ; v\xE9rifiez la valeur relue",drag_hint:"Saisissez les plages, ou glissez sur la barre pour en ajouter une au quart d'heure ; un clic sur une plage la retire.",day_format:"\xE9crivez HH:MM-HH:MM, trois plages au plus, ou -",day_quarter:"les heures doivent \xEAtre des quarts d'heure, de 00:00 \xE0 24:00",day_order:"une plage doit finir apr\xE8s son d\xE9but",day_too_many:"trois plages au plus",day_overlap:"les plages ne doivent pas se chevaucher",set_clock:"Mettre \xE0 l'heure",options:"Options",clock_confirm:"Enverra l'heure de Home Assistant \xE0 la seconde 00 de la minute suivante ({send_at}), \xE0 l'adresse de bus fe depuis l'adresse source 31. Si le bus n'est pas libre dans les {late} s apr\xE8s la seconde 00, rien n'est envoy\xE9.",clock_sent:"Envoy\xE9 {requested} ({frame}) : {result}",clock_current:"Horloge ma\xEEtresse maintenant : {current}",col_device:"Appareil",col_menu:"Menu",col_label:"R\xE9glage",col_value:"Valeur",col_unit:"Unit\xE9",col_range:"Plage (pas) ou choix",col_writable:"Inscriptible",col_code:"Code constructeur",col_scheme:"Num\xE9rotation du code",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Trier par code constructeur",report_codes:"Codes constructeur : {schemes}.",report:"Rapport imprimable",export_csv:"Exporter en CSV",report_title:"R\xE9glages de l'installation",report_subtitle:"{date} \xB7 d\xE9finitions {version} \xB7 lus par l'int\xE9gration Weishaupt de Home Assistant",report_no_factory:"Valeurs d'usine : les d\xE9finitions ne les donnent pas encore. Une valeur vide n'\xE9tait pas lue au moment du rapport.",report_blocked:"Le navigateur a bloqu\xE9 la fen\xEAtre du rapport : autorisez les fen\xEAtres pour Home Assistant et r\xE9essayez.",faults:"D\xE9fauts",fault_history:"M\xE9moire de d\xE9fauts",fault_counters:"Compteurs de d\xE9fauts",fault_log:"Journal de d\xE9fauts du manager syst\xE8me (entr\xE9e s\xE9lectionn\xE9e)",fault_code:"Code",fault_text:"Texte",fault_slot:"Emplacement",fault_values:"Valeurs enregistr\xE9es avec lui",fault_number:"D\xE9faut",fault_count:"Nombre",fault_none:"aucun d\xE9faut enregistr\xE9",fault_unordered:"Ordre inconnu : le pointeur de la derni\xE8re entr\xE9e n'est pas lu.",fault_no_time:"La chaudi\xE8re n'enregistre pas d'heure avec une entr\xE9e.",fault_log_fields:"Entr\xE9e {id} : code {code}, type {type}, origine {device}, {time}",fault_log_hint:"Le tableau de commande du manager syst\xE8me choisit l'entr\xE9e affich\xE9e ; en choisir une autre est une \xE9criture, que le panneau ne fait pas.",faults_unread:"{n} de ces messages ne sont lus par aucune entit\xE9 activ\xE9e.",faults_read_once:"Lus une fois \xE0 la demande : pas tenus \xE0 jour tant que leurs entit\xE9s ne sont pas activ\xE9es.",read_nothing:"Rien \xE0 demander : ces messages sont d\xE9j\xE0 lus par des entit\xE9s activ\xE9es ou en attente.",card_name:"Programme hebdomadaire Weishaupt",card_description:"La grille de la semaine d'un programme hebdomadaire d'un r\xE9gulateur Weishaupt.",card_no_entity:"Choisissez un capteur de programme de l'int\xE9gration Weishaupt dans les r\xE9glages de la carte.",card_missing:"{entity} n'existe pas ou est d\xE9sactiv\xE9 : activez-le dans Param\xE8tres \u2192 Entit\xE9s (les capteurs de programme sont cr\xE9\xE9s d\xE9sactiv\xE9s).",card_unavailable:"{entity} est indisponible : ebusd ou le r\xE9gulateur ne r\xE9pond pas.",card_unread:"pas encore lu",card_editor_entity:"Capteur de programme",card_editor_title:"Titre (facultatif)",card_editor_today:"Marquer aujourd'hui",card_editor_hint:"Les capteurs de programme sont cr\xE9\xE9s d\xE9sactiv\xE9s : un programme absent de la liste s'active dans Param\xE8tres \u2192 Entit\xE9s.",card_edit:"Modifier",card_edited_on:"Lu dans la m\xE9moire de {device} : modifiez ce programme l\xE0-bas.",edited_on_program:"Lu dans la m\xE9moire de {device} : modifiez {program} de {device} ; une modification envoy\xE9e ici serait acquitt\xE9e puis perdue.",edited_on_setting:"tenu par {device} : \xE0 modifier l\xE0-bas",stored_only_badge:"m\xE9moris\xE9 uniquement",stored_only_note:"M\xE9moris\xE9 dans cet appareil uniquement : non suivi par l'installation (l'ECS suit le manager de cascade).",card_type_hint:"Saisissez jusqu'\xE0 trois plages par jour, HH:MM-HH:MM, ou - pour aucune ; seuls les jours modifi\xE9s sont \xE9crits.",card_edit_admin:"Les jours sont modifi\xE9s par les administrateurs, ici ou dans le panneau Weishaupt.",card_not_writable:"Ce programme n'est pas prouv\xE9 inscriptible sur son appareil : lecture seule.",card_writing_day:"{day} : \xE9criture\u2026",card_written_day:"{day} : \xE9crit et relu",card_failed_day:"{day} : non \xE9crit : {message}",card_no_switch:"L'\xE9criture n'est pas activ\xE9e dans les options de l'int\xE9gration.",read_queued_one:"1 requ\xEAte en file (environ {s} s).",read_queued_n:"{n} requ\xEAtes en file (environ {s} s).",read_after_first_pass:"Elles passent apr\xE8s la premi\xE8re lecture qui suit un d\xE9marrage : {n} lectures encore dues, {wait}.",read_after_queue:"Elles passent apr\xE8s {n} lectures d\xE9j\xE0 dues, {wait}.",about_s:"environ {n} s",about_min:"environ {n} min",read_scope_menu:"Lire ce menu une fois",read_scope_device:"Lire cet appareil une fois",read_scope_all:"Tout lire une fois",read_scope_hint:"Les lignes qu'aucune entit\xE9 activ\xE9e ne suit sont lues une fois, au rythme du bus, apr\xE8s ce qu'attendent les entit\xE9s.",read_price_one:"1 requ\xEAte, {time}.",read_price_n:"{n} requ\xEAtes, {time}.",read_start:"D\xE9marrer",read_stop:"Arr\xEAter",dismiss:"Fermer",job_running:"Lecture : {done} sur {total} demand\xE9es, {read} avec une valeur.",job_done:"Lu une fois : {read} sur {total} avec une valeur. Pas tenu \xE0 jour : suivez une ligne pour la garder \xE0 jour.",job_stopped:"Arr\xEAt\xE9 : {done} sur {total} demand\xE9es, {stopped} retir\xE9es.",job_reload:"L'int\xE9gration a \xE9t\xE9 recharg\xE9e : les lectures pas encore demand\xE9es ont \xE9t\xE9 abandonn\xE9es.",bridge_scope_hint:"Le pont lit maintenant chaque ligne de cette port\xE9e, suivie ou non, une requ\xEAte apr\xE8s l'autre.",bridge_job_done:"Lu maintenant par le pont : {read} sur {total} avec une valeur.",bridge_no_answer:"Le pont n'a pas r\xE9pondu \xE0 temps pour {n} d'entre eux.",bridge_not_read:"Non lus par le pont :",bridge_unexplained:"{n} non lus : ce pont ne dit pas pourquoi (weishaupt2mqtt avant 0.2.0).",bridge_reason_read_failed:"aucune valeur valide de l'appareil",bridge_reason_unknown_message:"pas un message des d\xE9finitions du pont",bridge_reason_invalid_payload:"pas un nom de message que le pont accepte",read_once:"lu une fois",follow:"Suivre",follow_all:"Tout suivre",follow_none:"Ne rien suivre",follow_blocked:"d\xE9sactiv\xE9e par son appareil",follow_pending:"{n} changements \xE0 appliquer : {enable} \xE0 suivre, {disable} \xE0 ne plus suivre.",follow_reload:"Home Assistant recharge l'int\xE9gration environ {s} s apr\xE8s l'activation d'une entit\xE9 : le panneau se recharge avec elle, et les lectures en cours s'arr\xEAtent.",follow_defaults_off:"{n} d'entre elles sont suivies par d\xE9faut (valeurs instantan\xE9es, \xE9tats, compteurs) : d\xE9sactiv\xE9es, elles ne sont plus lues, leur historique s'arr\xEAte, et les tableaux de bord ou automatisations qui les utilisent ne les trouvent plus.",follow_apply:"Appliquer",follow_discard:"Annuler",follow_done:"{enabled} activ\xE9es, {disabled} d\xE9sactiv\xE9es.",follow_reload_soon:"Home Assistant recharge l'int\xE9gration dans environ {s} s.",follow_refused:"{n} non modifi\xE9es : d\xE9sactiv\xE9es par leur appareil ou leur entr\xE9e, ou pas de cette int\xE9gration.",writes_pill_on:"\xC9critures : actives ({n}/{max})",writes_pill_off:"\xC9critures : verrouill\xE9es",open_switch:"Ouvrir l'interrupteur",items_count:"{n} \xE9l\xE9ments",items_count_one:"1 \xE9l\xE9ment",fault_hide_zero:"Masquer les compteurs \xE0 0 ({n})",fault_all_zero:"Tous les compteurs lus sont \xE0 0.",copy_all:"tous les jours",copy_weekdays:"lundi \u2013 vendredi",copy_weekend:"samedi, dimanche",search_placeholder:"Rechercher un r\xE9glage, une sonde, un code, une cl\xE9\u2026",search_clear:"Effacer",filter_all:"Tout",filter_writable:"Modifiables",filter_followed:"Suivis",filter_unread:"Non lus",search_results:"{n} lignes correspondantes",search_results_one:"1 ligne correspondante",search_empty:"Aucune ligne ne correspond \xE0 cette recherche.",bar_remove_hint:"{range} \u2014 cliquer pour retirer",clear_day:"Vider",follow_details:"Voir le d\xE9tail ({n})",overview:"Vue d'ensemble",ov_title:"Vue d'ensemble de l'installation",ov_hint:"Les valeurs des entit\xE9s telles que lues en dernier : rien n'est demand\xE9 au bus.",ov_boiler:"Chaudi\xE8re {n}",ov_oil_boiler:"Chaudi\xE8re fioul",ov_system:"Syst\xE8me",ov_hot_water:"Eau chaude sanitaire",ov_circuit:"Circuit de chauffage",ov_room:"Commande \xE0 distance",ov_empty:"Aucune valeur de la vue d'ensemble n'est lue : activez les entit\xE9s des chaudi\xE8res, du manager de cascade et des circuits.",ov_faults:"D\xE9fauts en cours",ov_no_fault:"Aucun d\xE9faut en cours.",ov_fault_unknown:"Inconnu : aucune valeur signalant un d\xE9faut n'est lue en ce moment.",ov_fault_bit:"d\xE9faut signal\xE9",ov_definitions:"D\xE9finitions {version}",fault_banner:"D\xE9faut sur {device} : {fault}",fault_banner_more:"et {n} de plus",fault_banner_open:"Tables de d\xE9fauts",fault_banner_value:"Voir la valeur",inst_card_name:"Installation Weishaupt",inst_card_description:"Les chaudi\xE8res, le syst\xE8me, l'eau chaude, les circuits et les d\xE9fauts en cours d'un coup d'\u0153il, en lecture seule.",inst_card_empty:"Aucune valeur de l'int\xE9gration Weishaupt n'est affich\xE9e : ses entit\xE9s sont d\xE9sactiv\xE9es ou pas charg\xE9es.",inst_card_unavailable:"L'installation ne r\xE9pond pas pour le moment : ses valeurs reviendront d'elles-m\xEAmes.",inst_card_sections:"Cadres affich\xE9s",inst_card_faults:"D\xE9fauts en cours",journal:"Journal des \xE9critures",journal_hint:"Chaque changement demand\xE9 depuis Home Assistant, conserv\xE9 apr\xE8s un red\xE9marrage (les {n} plus r\xE9cents). Rien n'est demand\xE9 au bus.",journal_empty:"Aucun changement \xE9crit pour l'instant.",journal_time:"Heure",journal_user:"Utilisateur",journal_what:"R\xE9glage",journal_change:"Avant \u2192 apr\xE8s",journal_read_back:"Relu",journal_result:"R\xE9sultat",journal_frames:"Trames",journal_refresh:"Actualiser",copy_program:"Copier vers un autre programme",copy_program_to:"Copier cette semaine vers",copy_before:"Actuellement",copy_after:"Apr\xE8s la copie",copy_same:"inchang\xE9",copy_nothing:"Les deux programmes sont d\xE9j\xE0 identiques : rien \xE0 \xE9crire.",copy_over_limit:"Cette copie peut demander {writes} \xE9critures et il en reste {left} sur {max} cette heure : rien n'est \xE9crit. R\xE9essayez plus tard, ou copiez moins de jours en modifiant le programme.",copy_write:"\xC9crire {n} jours",copy_write_one:"\xC9crire 1 jour",snapshots:"Instantan\xE9s des r\xE9glages",logger:"Enregistreur",logger_intro:"Les valeurs d'un appareil dans le temps, tir\xE9es de l'historique de Home Assistant : rien n'est demand\xE9 au bus. Une valeur a un point \xE0 chaque interrogation par l'int\xE9gration (toutes les 5 minutes par d\xE9faut) : on y voit des tendances, pas une s\xE9quence d'allumage ; un mode rapide viendra plus tard.",logger_device:"Appareil",logger_presets:"Pr\xE9r\xE9glages",preset_gas_boiler:"Chaudi\xE8re gaz",preset_oil_boiler:"Chaudi\xE8re fioul WTC-OB",preset_heating_circuit:"Circuit de chauffage",logger_series:"Valeurs",logger_onoff:"Marche / arr\xEAt",logger_clear:"Aucune",logger_period:"P\xE9riode",logger_1h:"1 h",logger_6h:"6 h",logger_24h:"24 h",logger_7d:"7 jours",logger_custom:"Personnalis\xE9e",logger_from:"Du",logger_to:"Au",logger_custom_invalid:"Choisissez un d\xE9but et une fin post\xE9rieure.",logger_refresh:"Actualiser",logger_csv:"Exporter en CSV",logger_choose:"Choisissez un pr\xE9r\xE9glage ou des valeurs \xE0 tracer.",logger_no_channels:"Aucun appareil n'a encore de capteur suivi avec un historique : suivez-en dans les tableaux des appareils.",logger_no_recorder:"L'historique de Home Assistant ne r\xE9pond pas (pas d'enregistreur ?) : rien \xE0 tracer.",logger_no_data:"Pas d'historique sur cette p\xE9riode pour : {names}.",logger_gap:"pas de donn\xE9es",logger_hourly:"Au-del\xE0 de deux jours, les nombres sont les moyennes horaires des statistiques long terme de Home Assistant, quand il en garde ; les \xE9tats marche / arr\xEAt et les capteurs sans statistiques viennent de l'historique.",logger_hide_hint:"Cliquez une valeur de la l\xE9gende pour la masquer ou l'afficher.",logger_time:"Heure",logger_onoff_unit:"marche = 1",logger_hourly_mean:"moyenne horaire",logger_on:"marche",logger_off:"arr\xEAt",snapshots_hint:"Un instantan\xE9 garde les r\xE9glages tels qu'ils sont lus maintenant ({read} sur {total} lus), pour les comparer plus tard avec l'installation ou un autre instantan\xE9. Un r\xE9glage non lu n'y figure pas : lisez d'abord les appareils une fois pour un instantan\xE9 complet. Rien n'est demand\xE9 au bus.",snapshot_name:"Nom",snapshot_take:"Prendre un instantan\xE9 de {n} r\xE9glages",snapshots_empty:"Aucun instantan\xE9 pour l'instant.",snapshot_count:"R\xE9glages",snapshot_actions:"Actions",snapshot_compare:"Comparer",snapshot_delete:"Supprimer",snapshot_delete_confirm:"Supprimer d\xE9finitivement",snapshot_comparing:"{name} compar\xE9 \xE0",snapshot_with:"Compar\xE9 \xE0",snapshot_now:"maintenant",snapshot_now_column:"Maintenant",snapshot_now_hint:"Maintenant : les valeurs lues par le panneau, telles que ses tableaux les montrent.",snapshot_differences:"{n} r\xE9glages diff\xE8rent.",snapshot_differences_one:"1 r\xE9glage diff\xE8re.",snapshot_same:"Aucun r\xE9glage ne diff\xE8re parmi ceux lus des deux c\xF4t\xE9s.",snapshot_absent:"absent",snapshot_too_many:"{max} instantan\xE9s sont gard\xE9s : supprimez-en un avant d'en prendre un autre.",snapshot_not_found:"Cet instantan\xE9 n'existe plus : il a \xE9t\xE9 supprim\xE9 entre-temps.",spark_title:"Derni\xE8res 24 heures : de {min} \xE0 {max}. Ouvrir l'historique.",curve_status_proposed:"propos\xE9e",curve_status_accepted:"accept\xE9e",curve_slope_chart:"La pente {slope} est hors des pentes \xE9tablies sur le bus (de {low} \xE0 {high}) : cette courbe repose sur le diagramme du fabricant.",curve_slope_beyond_chart:"La pente {slope} est hors des pentes \xE9tablies sur le bus (de {low} \xE0 {high}) et hors de celles que trace le diagramme du fabricant (de {chartLow} \xE0 {chartHigh}) : seule la plage de temp\xE9ratures ext\xE9rieures lue sur le bus est trac\xE9e, avec la formule prolong\xE9e (pointill\xE9s).",curve_preview_of:"Aper\xE7u : {name}",curve_title:"Courbe de chauffe",curve_intro:"Consigne de temp\xE9rature d\xE9part selon la temp\xE9rature ext\xE9rieure mixte, d'apr\xE8s la formule que donnent les d\xE9finitions ({status}). La formule est empirique : comparez-la avec ce que publie la commande \xE0 distance.",curve_established:"\xE9tablie par des lectures du bus",curve_chart_only:"d'apr\xE8s le seul diagramme du fabricant",curve_now:"Maintenant",curve_point:"Maintenant : {outside} \xE0 l'ext\xE9rieur, la commande \xE0 distance publie {published}.",curve_gap:"La formule donne {computed} \xE0 la consigne d'ambiance en vigueur ({room}), soit {difference} K d'\xE9cart avec ce que publie la commande \xE0 distance.",curve_agrees:"La formule donne {computed} : \xE0 0,5 K pr\xE8s de ce que publie la commande \xE0 distance.",curve_missing:"Pas encore lu : {inputs}.",curve_none:"Aucune partie de cette courbe n'est couverte par les plages de la formule (pente {slope}) : rien n'est trac\xE9.",curve_preview_line:"Aper\xE7u, rien n'est \xE9crit : \xE0 {outside} \xE0 l'ext\xE9rieur la formule donne {before} maintenant et {after} avec cette valeur.",curve_preview_drawn:"L'aper\xE7u est trac\xE9 dans la courbe de chauffe ci-dessus.",curve_step:"Au passage de la pente 10, le diagramme du fabricant montre un saut d'environ 7 K ; que la commande \xE0 distance le fasse n'est pas \xE9tabli.",curve_not_clamped:"Non limit\xE9e \xE0 la temp\xE9rature d\xE9part minimale (pointill\xE9s) : la commande \xE0 distance publie des consignes en dessous.",curve_assumed:"suppos\xE9e : la formule prolong\xE9e, ni lue sur le bus ni dans le diagramme du fabricant",curve_unestablished_area:"hachur\xE9 : non \xE9tabli (voir plus bas)",curve_ne_title:"Ce que la formule n'\xE9tablit pas ({n})",curve_ne_x_beyond_established:"Les temp\xE9ratures ext\xE9rieures au-del\xE0 de celles lues sur le bus : les parties en tirets suivent le diagramme du fabricant, lu \xE0 environ \xB11 K.",curve_ne_slope_scaling:"Les pentes autres que {low} \xE0 {high} : la fa\xE7on dont la courbe varie avec la pente repose sur le diagramme du fabricant ; une telle courbe n'est donc jamais trac\xE9e en trait plein.",curve_ne_jump_slope_9_5_to_10:"Le saut d'environ 7 K entre les pentes 9,5 et 10 figure dans le diagramme du fabricant, mais aucun circuit n'a \xE9t\xE9 lu sous 10 : pour une pente jusqu'\xE0 10, la courbe peut se trouver n'importe o\xF9 dans la bande hachur\xE9e.",curve_ne_circuit_type:"Les types de circuit autres que radiateur 60 et radiateur 70 (plancher, convecteur, universel) n'ont pas \xE9t\xE9 vus.",curve_ne_changeover:"La commutation \xE9t\xE9/hiver n'a jamais \xE9t\xE9 atteinte : si et comment la commande \xE0 distance cesse de chauffer au-dessus (hachur\xE9, c\xF4t\xE9 chaud) n'est pas connu.",curve_ne_flow_max:"Si la consigne publi\xE9e est limit\xE9e \xE0 la temp\xE9rature d\xE9part maximale (hachur\xE9 au-dessus) : les consignes vues sont rest\xE9es en dessous.",curve_ne_room_influence:"L'effet de l'influence d'ambiance : elle \xE9tait d\xE9sactiv\xE9e sur toutes les commandes \xE0 distance lues.",curve_ne_module_and_manager_curves:"Les courbes propres des modules de chauffage et du gestionnaire de syst\xE8me : avec une commande \xE0 distance, ils suivent sa consigne.",curve_ne_mixing_ratio:"Comment les temp\xE9ratures ext\xE9rieures actuelle et moyenn\xE9e sont m\xE9lang\xE9es en temp\xE9rature ext\xE9rieure mixte, selon le type de b\xE2timent."},de:{title:"Weishaupt",menu:"Men\xFC",installation:"Anlage",devices:"Ger\xE4te",more_actions:"Weitere Aktionen",nav_boilers:"Kessel",nav_circuits:"Heizkreise",nav_installation:"Anlage",nav_fault_one:"1 Fehler",nav_faults:"{n} Fehler",definitions:"Definitionen",programs:"Zeitprogramme",loading:"Wird geladen\u2026",no_installation:"Es ist keine Weishaupt-Anlage geladen.",unavailable:"ebusd antwortet nicht: Die angezeigten Werte sind die zuletzt gelesenen.",bridge_offline:"Die Weishaupt2MQTT-Bridge ist offline: Die angezeigten Werte sind die zuletzt empfangenen.",value:"Wert",name:"Name",age:"Gelesen",range:"Bereich",write:"Schreiben",entity:"Entit\xE4t",open:"\xD6ffnen",comfort:"Komfort",regulation:"Regelung",read_only:"nur lesbar",not_loaded:"von ebusd nicht geladen",not_listened:"nicht gelesen: keine aktivierte Entit\xE4t",waiting:"wartet auf den ersten Lesevorgang",not_available:"nicht verf\xFCgbar",seconds_ago:"vor {n} s",minutes_ago:"vor {n} min",hours_ago:"vor {n} h",days_ago:"vor {n} Tg.",passive:"vom Ger\xE4t gesendet",experimental:"experimentell: Bedeutung ungepr\xFCft",clock_offset:"Uhrzeit-Master",clock_line:"{label}: {text}",clock_ahead:"{n} s vor",clock_behind:"{n} s nach",clock_on_time:"p\xFCnktlich",software:"Software",hardware:"Hardware",address:"Busadresse",in_use:"Genutzt",source_bundled:"mit der Integration geliefert",source_file:"Datei neben der Konfiguration: {file}",refused:"Nicht genutzte Dateien",mismatches:"Abweichungen gegen\xFCber ebusd",named_from_metadata:"Nach den Definitionen benannte Entit\xE4ten",not_named:"Entit\xE4ten, die auf einen Namen warten",messages:"Nachrichten",usable:"{usable} von {messages} von ebusd wie beschrieben geladen",writes:"Schreiben",writes_off:"in den Optionen deaktiviert",switch_on:"Schalter ein",switch_off:"Schalter aus",capability:"Laufzeit-Pr\xFCfsumme: {value}",cap_present:"vorhanden",cap_absent:"nicht vorhanden",cap_unknown:"unbekannt",cap_not_checked:"nicht gepr\xFCft",mode_follow:"folgt dem laufenden ebusd ({n} bekannt)",mode_pinned:"fest gew\xE4hlt ({n} bekannt)",per_hour:"{n} von {max} in dieser Stunde",ebusd:"ebusd",unknown_addresses:"Antwortende Adressen, die keine Definition kennt",none:"keine",day_unread:"noch nicht gelesen",day_none:"kein Zeitbereich",editable:"\xE4nderbar \xFCber seine Programmtag-Entit\xE4ten",not_editable:"nur lesbar: auf diesem Ger\xE4t nicht als beschreibbar nachgewiesen",not_read_program:"von ebusd nicht geladen",program_not_listened:"von keiner aktivierten Entit\xE4t gelesen: Lesen Sie es jetzt einmal, oder aktivieren Sie den Programmsensor, um es aktuell zu halten",write_hint:"\xC4ndern Sie eine Einstellung mit ihrer Schaltfl\xE4che \xC4ndern (der Schreibschalter muss eingeschaltet sein). Komfort: sofort geschrieben und zur\xFCckgelesen; Regelung: nach einer Best\xE4tigung in diesem Panel. \xD6ffnen zeigt die Entit\xE4t.",description:"Beschreibung",no_sensor:"kein Sensor",setting_off:"aus",kept:"von vor dem Neuladen \xFCbernommen, wird bald neu gelesen",through:"\xFCber {circuit}",read_now:"Jetzt lesen",read_cost:"{n} Anfragen an den Bus, etwa {s} s, einmalig",read_queued:"{n} Anfragen in der Warteschlange; das Raster f\xFCllt sich, sobald sie beantwortet werden",readable:"{usable} von {readable} lesbaren Nachrichten von ebusd wie beschrieben geladen",not_usable:"Nicht gelesene Nachrichten",reason_write_only:"nur schreibbar",reason_device_absent:"Ger\xE4t nicht auf dem Bus",absent_circuit:"{circuit}: {n} Nachrichten, Ger\xE4t nicht auf dem Bus",reason_mismatch:"nicht wie beschrieben geladen",reason_superseded:"durch die ger\xE4teeigene Nachricht dekodiert",reason_not_established:"Manager und Kessel an einem Bus: nicht gesichert",reason_experimental:"experimentelle Lesung: nur mit den experimentellen Lesungen der Bridge",reason_other:"nicht gelesen",disabled:"deaktiviert",reloading:"Die Integration wurde neu geladen: wird erneut geladen\u2026",read_only_settings:"Nur lesbar belassene Einstellungen",edit:"\xC4ndern",write_now:"Schreiben",cancel:"Abbrechen",confirm:"In den Regler schreiben",confirm_clock:"Uhrzeit senden",confirm_title:"Best\xE4tigen: {setting} \u2014 {device}",current:"Aktueller Wert",new_value:"Neuer Wert",allowed:"Zul\xE4ssig",path:"Geschrieben an Busadresse {address}, Register {register}, von Quelladresse {source} ({source_text}). Direkt danach zur\xFCckgelesen.",path_short:"Busadresse {address}, Register {register}, von {source}",regulation_note:"Diese Einstellung \xE4ndert, wie die Heizung geregelt wird: Sie wird nach Ihrer Best\xE4tigung geschrieben.",comfort_note:"Komforteinstellung: sofort geschrieben und zur\xFCckgelesen.",writing:"Wird geschrieben\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Nicht geschrieben: {message}",not_offered_writes_disabled:"das Schreiben ist in den Optionen nicht aktiviert",not_offered:"auf dieser Anlage nicht angeboten: {reason}",not_offered_here:"auf dieser Anlage nicht angeboten",switch_off_hint:"Der Schreibschalter ist aus: Schalten Sie ihn ein, um zu schreiben.",edit_days:"Bearbeiten",write_days:"Ge\xE4nderte Tage schreiben",discard:"\xC4nderungen verwerfen",copy_to:"Kopieren nach",copy:"Kopieren",cost:"{days} Tage ge\xE4ndert: bis zu {writes} Schreibvorg\xE4nge (nur ge\xE4nderte Heizphasen bzw. Zeitfenster werden geschrieben); {used} von {max} in dieser Stunde",cost_one:"1 Tag ge\xE4ndert: bis zu {writes} Schreibvorg\xE4nge (nur ge\xE4nderte Heizphasen bzw. Zeitfenster werden geschrieben); {used} von {max} in dieser Stunde",interrupted:"keine Antwort von Home Assistant (Verbindung unterbrochen): Der Schreibvorgang wurde m\xF6glicherweise gesendet oder nicht; pr\xFCfen Sie den zur\xFCckgelesenen Wert",drag_hint:"Geben Sie die Zeitbereiche ein, oder ziehen Sie auf dem Balken, um einen in Viertelstunden hinzuzuf\xFCgen; ein Klick auf einen Zeitbereich entfernt ihn.",day_format:"HH:MM-HH:MM verwenden, bis zu drei Zeitbereiche, oder -",day_quarter:"Zeiten m\xFCssen Viertelstunden sein, von 00:00 bis 24:00",day_order:"ein Zeitbereich muss nach seinem Beginn enden",day_too_many:"h\xF6chstens drei Zeitbereiche",day_overlap:"Zeitbereiche d\xFCrfen sich nicht \xFCberschneiden",set_clock:"Uhr stellen",options:"Optionen",clock_confirm:"Sendet die Uhrzeit von Home Assistant bei Sekunde 00 der n\xE4chsten Minute ({send_at}) an Busadresse fe von Quelladresse 31. Ist der Bus nicht innerhalb von {late} s nach Sekunde 00 frei, wird nichts gesendet.",clock_sent:"{requested} gesendet ({frame}): {result}",clock_current:"Uhrzeit-Master jetzt: {current}",col_device:"Ger\xE4t",col_menu:"Men\xFC",col_label:"Einstellung",col_value:"Wert",col_unit:"Einheit",col_range:"Bereich (Schrittweite) oder Auswahl",col_writable:"Beschreibbar",col_code:"Herstellercode",col_scheme:"Code-Schema",code:"Code",code_title:"{scheme}, Dokument {document}",sort_by_code:"Nach Herstellercode sortieren",report_codes:"Herstellercodes: {schemes}.",report:"Druckbarer Bericht",export_csv:"CSV exportieren",report_title:"Einstellungen der Anlage",report_subtitle:"{date} \xB7 Definitionen {version} \xB7 gelesen von der Weishaupt-Integration von Home Assistant",report_no_factory:"Werkseinstellungen: Die Definitionen enthalten sie noch nicht. Ein leerer Wert wurde beim Erstellen des Berichts nicht gelesen.",report_blocked:"Der Browser hat das Berichtsfenster blockiert: Erlauben Sie Pop-ups f\xFCr Home Assistant und versuchen Sie es erneut.",faults:"Fehler",fault_history:"Fehlerspeicher",fault_counters:"Fehlerz\xE4hler",fault_log:"Fehlerhistorie des Kaskadenmanagers (ausgew\xE4hlter Eintrag)",fault_code:"Code",fault_text:"Text",fault_slot:"Speicherplatz",fault_values:"Mit ihm gespeicherte Werte",fault_number:"Fehlernummer",fault_count:"Anzahl",fault_none:"kein Fehler gespeichert",fault_unordered:"Reihenfolge unbekannt: Der Zeiger auf den letzten Eintrag wird nicht gelesen.",fault_no_time:"Der Kessel speichert zu einem Eintrag keine Uhrzeit.",fault_log_fields:"Eintrag {id}: Code {code}, Fehlerart {type}, Fehlerquelle {device}, {time}",fault_log_hint:"Die Bedieneinheit des Kaskadenmanagers w\xE4hlt den angezeigten Eintrag aus; einen anderen auszuw\xE4hlen ist ein Schreibvorgang, den das Panel nicht ausf\xFChrt.",faults_unread:"{n} dieser Nachrichten werden von keiner aktivierten Entit\xE4t gelesen.",faults_read_once:"Einmal auf Anforderung gelesen: nicht aktuell gehalten, solange ihre Entit\xE4ten nicht aktiviert sind.",read_nothing:"Nichts anzufragen: Diese Nachrichten werden bereits von aktivierten Entit\xE4ten gelesen oder warten.",card_name:"Weishaupt-Zeitprogramm",card_description:"Das Wochenraster eines Zeitprogramms eines Weishaupt-Reglers.",card_no_entity:"W\xE4hlen Sie in den Einstellungen der Karte einen Programmsensor der Weishaupt-Integration.",card_missing:"{entity} existiert nicht oder ist deaktiviert: Aktivieren Sie sie unter Einstellungen \u2192 Entit\xE4ten (Programmsensoren werden deaktiviert angelegt).",card_unavailable:"{entity} ist nicht verf\xFCgbar: ebusd oder der Regler antwortet nicht.",card_unread:"noch nicht gelesen",card_editor_entity:"Programmsensor",card_editor_title:"Titel (optional)",card_editor_today:"Heute markieren",card_editor_hint:"Programmsensoren werden deaktiviert angelegt: Ein hier nicht aufgef\xFChrtes Programm wird unter Einstellungen \u2192 Entit\xE4ten aktiviert.",card_edit:"Bearbeiten",card_edited_on:"Aus dem Speicher von {device} gelesen: \xC4ndern Sie dieses Programm dort.",edited_on_program:"Aus dem Speicher von {device} gelesen: \xC4ndern Sie {program} von {device}; eine hier gesendete \xC4nderung w\xFCrde quittiert und ginge verloren.",edited_on_setting:"von {device} gef\xFChrt: dort zu \xE4ndern",stored_only_badge:"nur gespeichert",stored_only_note:"Nur in diesem Ger\xE4t gespeichert: von der Anlage nicht befolgt (Warmwasser folgt dem Kaskadenmanager).",card_type_hint:"Geben Sie bis zu drei Zeitbereiche pro Tag ein, HH:MM-HH:MM, oder - f\xFCr keinen; nur ge\xE4nderte Tage werden geschrieben.",card_edit_admin:"Tage werden von Administratoren ge\xE4ndert, hier oder im Weishaupt-Panel.",card_not_writable:"Dieses Programm ist auf seinem Ger\xE4t nicht als beschreibbar nachgewiesen: nur lesbar.",card_writing_day:"{day}: wird geschrieben\u2026",card_written_day:"{day}: geschrieben und zur\xFCckgelesen",card_failed_day:"{day}: nicht geschrieben: {message}",card_no_switch:"Das Schreiben ist in den Optionen der Integration nicht aktiviert.",read_queued_one:"1 Anfrage in der Warteschlange (etwa {s} s).",read_queued_n:"{n} Anfragen in der Warteschlange (etwa {s} s).",read_after_first_pass:"Sie kommen nach dem ersten Durchlauf, der auf einen Start folgt: {n} Lesevorg\xE4nge noch ausstehend, {wait}.",read_after_queue:"Sie kommen nach {n} bereits ausstehenden Lesevorg\xE4ngen, {wait}.",about_s:"etwa {n} s",about_min:"etwa {n} min",read_scope_menu:"Dieses Men\xFC einmal lesen",read_scope_device:"Dieses Ger\xE4t einmal lesen",read_scope_all:"Alles einmal lesen",read_scope_hint:"Zeilen, die keine aktivierte Entit\xE4t mitliest, werden einmal gelesen, im Takt des Busses, nach dem, worauf die Entit\xE4ten warten.",read_price_one:"1 Anfrage, {time}.",read_price_n:"{n} Anfragen, {time}.",read_start:"Starten",read_stop:"Stoppen",dismiss:"Schlie\xDFen",job_running:"Lesen: {done} von {total} angefragt, {read} mit Wert.",job_done:"Einmal gelesen: {read} von {total} mit Wert. Nicht aktuell gehalten: Lesen Sie eine Zeile mit, um sie aktuell zu halten.",job_stopped:"Gestoppt: {done} von {total} angefragt, {stopped} zur\xFCckgezogen.",job_reload:"Die Integration wurde neu geladen: Die noch nicht angefragten Lesevorg\xE4nge wurden verworfen.",bridge_scope_hint:"Die Br\xFCcke liest jetzt jede Zeile dieses Bereichs, mitgelesen oder nicht, eine Anfrage nach der anderen.",bridge_job_done:"Jetzt von der Br\xFCcke gelesen: {read} von {total} mit einem Wert.",bridge_no_answer:"Die Br\xFCcke hat f\xFCr {n} davon nicht rechtzeitig geantwortet.",bridge_not_read:"Von der Br\xFCcke nicht gelesen:",bridge_unexplained:"{n} nicht gelesen: Diese Br\xFCcke sagt nicht, warum (weishaupt2mqtt vor 0.2.0).",bridge_reason_read_failed:"kein g\xFCltiger Wert vom Ger\xE4t",bridge_reason_unknown_message:"keine Nachricht der Definitionen der Br\xFCcke",bridge_reason_invalid_payload:"kein Nachrichtenname, den die Br\xFCcke annimmt",read_once:"einmal gelesen",follow:"Mitlesen",follow_all:"Alle mitlesen",follow_none:"Keine mitlesen",follow_blocked:"von ihrem Ger\xE4t deaktiviert",follow_pending:"{n} \xC4nderungen anzuwenden: {enable} mitlesen, {disable} nicht mehr mitlesen.",follow_reload:"Home Assistant l\xE4dt die Integration etwa {s} s nach dem Aktivieren einer Entit\xE4t neu: Das Panel l\xE4dt mit ihr neu, und laufende Lesevorg\xE4nge werden gestoppt.",follow_defaults_off:"{n} davon werden standardm\xE4\xDFig mitgelesen (Live-Werte, Zust\xE4nde, Z\xE4hler): Deaktiviert werden sie nicht mehr gelesen, ihr Verlauf endet, und Dashboards oder Automationen, die sie verwenden, finden sie nicht mehr.",follow_apply:"Anwenden",follow_discard:"Verwerfen",follow_done:"{enabled} aktiviert, {disabled} deaktiviert.",follow_reload_soon:"Home Assistant l\xE4dt die Integration in etwa {s} s neu.",follow_refused:"{n} nicht ge\xE4ndert: von ihrem Ger\xE4t oder Konfigurationseintrag deaktiviert oder nicht von dieser Integration.",writes_pill_on:"Schreiben: ein ({n}/{max})",writes_pill_off:"Schreiben: gesperrt",open_switch:"Schreibschalter \xF6ffnen",items_count:"{n} Elemente",items_count_one:"1 Element",fault_hide_zero:"Nullz\xE4hler ausblenden ({n})",fault_all_zero:"Alle gelesenen Z\xE4hler stehen auf 0.",copy_all:"jeden Tag",copy_weekdays:"Montag \u2013 Freitag",copy_weekend:"Samstag, Sonntag",search_placeholder:"Einstellungen, Sensoren, Codes, Schl\xFCssel suchen\u2026",search_clear:"Leeren",filter_all:"Alle",filter_writable:"Beschreibbar",filter_followed:"Mitgelesen",filter_unread:"Ungelesen",search_results:"{n} passende Zeilen",search_results_one:"1 passende Zeile",search_empty:"Keine Zeile passt zu dieser Suche.",bar_remove_hint:"{range} \u2014 zum Entfernen klicken",clear_day:"Leeren",follow_details:"Details anzeigen ({n})",overview:"\xDCbersicht",ov_title:"Anlagen\xFCbersicht",ov_hint:"Die Werte der Entit\xE4ten wie zuletzt gelesen: Es wird nichts vom Bus angefragt.",ov_boiler:"Kessel {n}",ov_oil_boiler:"\xD6l-Brennwertkessel",ov_system:"System",ov_hot_water:"Warmwasser",ov_circuit:"Heizkreis",ov_room:"Fernbedienstation",ov_empty:"Kein Wert der \xDCbersicht wird gelesen: Aktivieren Sie die Entit\xE4ten der Kessel, des Kaskadenmanagers und der Heizkreise.",ov_faults:"Anstehende Fehler",ov_no_fault:"Kein Fehler steht an.",ov_fault_unknown:"Nicht bekannt: Derzeit wird kein Wert gelesen, der einen Fehler meldet.",ov_fault_bit:"Fehler gemeldet",ov_definitions:"Definitionen {version}",fault_banner:"Fehler an {device}: {fault}",fault_banner_more:"und {n} weitere",fault_banner_open:"Fehlertabellen",fault_banner_value:"Wert anzeigen",inst_card_name:"Weishaupt-Anlage",inst_card_description:"Die Kessel, das System, Warmwasser, Heizkreise und anstehende Fehler auf einen Blick, nur lesend.",inst_card_empty:"Es wird kein Wert der Weishaupt-Integration angezeigt: Ihre Entit\xE4ten sind deaktiviert oder nicht geladen.",inst_card_unavailable:"Die Anlage antwortet im Moment nicht: Ihre Werte kommen von selbst zur\xFCck.",inst_card_sections:"Angezeigte Felder",inst_card_faults:"Anstehende Fehler",journal:"Schreibjournal",journal_hint:"Jede von Home Assistant angeforderte \xC4nderung, \xFCber Neustarts hinweg aufbewahrt (die neuesten {n}). Es wird nichts vom Bus angefragt.",journal_empty:"Noch keine \xC4nderung geschrieben.",journal_time:"Zeit",journal_user:"Benutzer",journal_what:"Einstellung",journal_change:"Vorher \u2192 nachher",journal_read_back:"Zur\xFCckgelesen",journal_result:"Ergebnis",journal_frames:"Telegramme",journal_refresh:"Aktualisieren",copy_program:"In ein anderes Programm kopieren",copy_program_to:"Diese Woche kopieren nach",copy_before:"Jetzt",copy_after:"Nach dem Kopieren",copy_same:"unver\xE4ndert",copy_nothing:"Die beiden Programme sind bereits gleich: nichts zu schreiben.",copy_over_limit:"Dieses Kopieren kann {writes} Schreibvorg\xE4nge erfordern, und {left} von {max} sind in dieser Stunde \xFCbrig: Es wird nichts geschrieben. Versuchen Sie es sp\xE4ter erneut, oder kopieren Sie weniger Tage, indem Sie das Programm bearbeiten.",copy_write:"{n} Tage schreiben",copy_write_one:"1 Tag schreiben",snapshots:"Momentaufnahmen der Einstellungen",logger:"Datenlogger",logger_intro:"Werte eines Ger\xE4ts \xFCber die Zeit, aus dem Verlauf von Home Assistant: vom Bus wird nichts abgefragt. Ein Wert hat einen Punkt bei jeder Abfrage durch die Integration (standardm\xE4\xDFig alle 5 Minuten): das zeigt Verl\xE4ufe, keine Z\xFCndsequenz; ein schneller Modus folgt sp\xE4ter.",logger_device:"Ger\xE4t",logger_presets:"Vorlagen",preset_gas_boiler:"Gaskessel",preset_oil_boiler:"\xD6lkessel WTC-OB",preset_heating_circuit:"Heizkreis",logger_series:"Werte",logger_onoff:"Ein / Aus",logger_clear:"Keine",logger_period:"Zeitraum",logger_1h:"1 h",logger_6h:"6 h",logger_24h:"24 h",logger_7d:"7 Tage",logger_custom:"Benutzerdefiniert",logger_from:"Von",logger_to:"Bis",logger_custom_invalid:"W\xE4hlen Sie einen Beginn und ein sp\xE4teres Ende.",logger_refresh:"Aktualisieren",logger_csv:"Als CSV exportieren",logger_choose:"W\xE4hlen Sie eine Vorlage oder Werte zum Darstellen.",logger_no_channels:"Noch kein Ger\xE4t hat einen verfolgten Sensor mit Verlauf: verfolgen Sie welche in den Ger\xE4tetabellen.",logger_no_recorder:"Der Verlauf von Home Assistant antwortet nicht (kein Recorder?): nichts darzustellen.",logger_no_data:"Kein Verlauf in diesem Zeitraum f\xFCr: {names}.",logger_gap:"keine Daten",logger_hourly:"\xDCber mehr als zwei Tage sind Zahlen die Stundenmittel der Langzeitstatistik von Home Assistant, wo sie gef\xFChrt wird; Ein/Aus-Zust\xE4nde und Sensoren ohne Statistik kommen aus dem Verlauf.",logger_hide_hint:"Klicken Sie einen Wert in der Legende an, um ihn aus- oder einzublenden.",logger_time:"Zeit",logger_onoff_unit:"ein = 1",logger_hourly_mean:"Stundenmittel",logger_on:"ein",logger_off:"aus",snapshots_hint:"Eine Momentaufnahme bewahrt die Einstellungen wie jetzt gelesen ({read} von {total} gelesen), um sie sp\xE4ter mit der Anlage oder einer anderen Momentaufnahme zu vergleichen. Eine nicht gelesene Einstellung ist nicht darin enthalten: Lesen Sie die Ger\xE4te zuerst einmal f\xFCr eine vollst\xE4ndige Momentaufnahme. Es wird nichts vom Bus angefragt.",snapshot_name:"Name",snapshot_take:"Momentaufnahme von {n} Einstellungen erstellen",snapshots_empty:"Noch keine Momentaufnahme.",snapshot_count:"Einstellungen",snapshot_actions:"Aktionen",snapshot_compare:"Vergleichen",snapshot_delete:"L\xF6schen",snapshot_delete_confirm:"Endg\xFCltig l\xF6schen",snapshot_comparing:"{name} verglichen mit",snapshot_with:"Verglichen mit",snapshot_now:"jetzt",snapshot_now_column:"Jetzt",snapshot_now_hint:"Jetzt: die Werte, die das Panel gelesen hat, wie in seinen Tabellen angezeigt.",snapshot_differences:"{n} Einstellungen weichen ab.",snapshot_differences_one:"1 Einstellung weicht ab.",snapshot_same:"Keine Einstellung weicht ab unter denen, die in beiden gelesen wurden.",snapshot_absent:"nicht enthalten",snapshot_too_many:"Es werden {max} Momentaufnahmen aufbewahrt: L\xF6schen Sie eine, bevor Sie eine weitere erstellen.",snapshot_not_found:"Diese Momentaufnahme existiert nicht mehr: Sie wurde inzwischen gel\xF6scht.",spark_title:"Letzte 24 Stunden: {min} bis {max}. Verlauf \xF6ffnen.",curve_status_proposed:"vorgeschlagen",curve_status_accepted:"angenommen",curve_slope_chart:"Die Steilheit {slope} liegt au\xDFerhalb der am Bus belegten Steilheiten ({low} bis {high}): Diese Kennlinie beruht auf dem Diagramm des Herstellers.",curve_slope_beyond_chart:"Die Steilheit {slope} liegt au\xDFerhalb der am Bus belegten Steilheiten ({low} bis {high}) und au\xDFerhalb derer, die das Diagramm des Herstellers zeichnet ({chartLow} bis {chartHigh}): Gezeichnet wird nur der am Bus gelesene Bereich der Au\xDFentemperaturen, mit der fortgesetzten Formel (gepunktet).",curve_preview_of:"Vorschau: {name}",curve_title:"Heizkennlinie",curve_intro:"Vorlaufsollwert \xFCber der Au\xDFentemperatur gemischt, nach der Formel der Definitionen ({status}). Die Formel ist empirisch: Vergleichen Sie sie mit dem, was die Fernbedienstation sendet.",curve_established:"durch Ablesungen am Bus belegt",curve_chart_only:"nur aus dem Diagramm des Herstellers",curve_now:"Jetzt",curve_point:"Jetzt: {outside} au\xDFen, die Fernbedienstation sendet {published}.",curve_gap:"Die Formel ergibt {computed} bei der aktuellen Raumsolltemperatur ({room}), {difference} K Abweichung von dem, was die Fernbedienstation sendet.",curve_agrees:"Die Formel ergibt {computed}: h\xF6chstens 0,5 K Abweichung von dem, was die Fernbedienstation sendet.",curve_missing:"Noch nicht gelesen: {inputs}.",curve_none:"Kein Teil dieser Kennlinie liegt in den Bereichen der Formel (Steilheit {slope}): Es wird nichts gezeichnet.",curve_preview_line:"Vorschau, nichts geschrieben: Bei {outside} au\xDFen ergibt die Formel jetzt {before} und mit diesem Wert {after}.",curve_preview_drawn:"Die Vorschau ist in der Heizkennlinie oben gezeichnet.",curve_step:"Beim \xDCbergang \xFCber die Steilheit 10 zeigt das Diagramm des Herstellers einen Sprung von etwa 7 K; ob die Fernbedienstation ihn macht, ist nicht belegt.",curve_not_clamped:"Nicht auf die minimale Vorlauftemperatur begrenzt (gepunktete Linie): Die Fernbedienstation sendet Sollwerte darunter.",curve_assumed:"angenommen: die Formel fortgesetzt, weder am Bus gelesen noch im Diagramm des Herstellers",curve_unestablished_area:"schraffiert: nicht belegt (siehe unten)",curve_ne_title:"Was die Formel nicht belegt ({n})",curve_ne_x_beyond_established:"Au\xDFentemperaturen jenseits der am Bus gelesenen: Die gestrichelten Teile folgen dem Diagramm des Herstellers, auf etwa \xB11 K abgelesen.",curve_ne_slope_scaling:"Andere Steilheiten als {low} bis {high}: Wie sich die Kennlinie mit der Steilheit \xE4ndert, beruht auf dem Diagramm des Herstellers; eine solche Kennlinie wird daher nie durchgezogen gezeichnet.",curve_ne_jump_slope_9_5_to_10:"Der Sprung von etwa 7 K zwischen den Steilheiten 9,5 und 10 steht im Diagramm des Herstellers, aber kein Kreis wurde unter 10 gelesen: Bei einer Steilheit bis 10 kann die Kennlinie irgendwo im schraffierten Band liegen.",curve_ne_circuit_type:"Andere Kreisarten als Radiator 60 und Radiator 70 (Fu\xDFboden, Konvektor, universell) wurden nicht gesehen.",curve_ne_changeover:"Die Sommer-/Winter-Umschaltung wurde nie erreicht: Ob und wie die Fernbedienstation dar\xFCber das Heizen beendet (schraffiert, w\xE4rmere Seite), ist nicht bekannt.",curve_ne_flow_max:"Ob der gesendete Sollwert auf die maximale Vorlauftemperatur begrenzt wird (dar\xFCber schraffiert): Die gesehenen Sollwerte blieben darunter.",curve_ne_room_influence:"Die Wirkung des Raumeinflusses: Er war an allen gelesenen Fernbedienstationen ausgeschaltet.",curve_ne_module_and_manager_curves:"Die eigenen Kennlinien der Heizungsmodule und des Systemmanagers: Mit einer Fernbedienstation folgen sie deren Sollwert.",curve_ne_mixing_ratio:"Wie die aktuelle und die gemittelte Au\xDFentemperatur je nach Geb\xE4udeart zum Wert \u201EAu\xDFentemperatur gemischt\u201C zusammengef\xFChrt werden."},nl:{title:"Weishaupt",menu:"Menu",installation:"Installatie",devices:"Apparaten",more_actions:"Meer acties",nav_boilers:"Ketels",nav_circuits:"Verwarmingscircuits",nav_installation:"Installatie",nav_fault_one:"1 fout",nav_faults:"{n} fouten",definitions:"Definities",programs:"Tijdprogramma's",loading:"Laden\u2026",no_installation:"Er is geen Weishaupt-installatie geladen.",unavailable:"ebusd antwoordt niet: de getoonde waarden zijn de laatst gelezen waarden.",bridge_offline:"De Weishaupt2MQTT-bridge is offline: de getoonde waarden zijn de laatst ontvangen waarden.",value:"Waarde",name:"Naam",age:"Gelezen",range:"Bereik",write:"Schrijven",entity:"Entiteit",open:"Openen",comfort:"comfort",regulation:"regeling",read_only:"alleen lezen",not_loaded:"niet geladen door ebusd",not_listened:"niet gelezen: geen ingeschakelde entiteit",waiting:"wacht op de eerste lezing",not_available:"niet beschikbaar",seconds_ago:"{n} s geleden",minutes_ago:"{n} min geleden",hours_ago:"{n} u geleden",days_ago:"{n} d geleden",passive:"verzonden door het apparaat",experimental:"experimenteel: betekenis niet geverifieerd",clock_offset:"Klokmaster",clock_line:"{label}: {text}",clock_ahead:"{n} s voor",clock_behind:"{n} s achter",clock_on_time:"op tijd",software:"Software",hardware:"Hardware",address:"Busadres",in_use:"In gebruik",source_bundled:"meegeleverd met de integratie",source_file:"bestand naast de configuratie: {file}",refused:"Niet gebruikte bestanden",mismatches:"Verschillen met ebusd",named_from_metadata:"Entiteiten benoemd volgens de definities",not_named:"Entiteiten die op een naam wachten",messages:"Berichten",usable:"{usable} van {messages} door ebusd geladen zoals beschreven",writes:"Schrijven",writes_off:"uitgeschakeld in de opties",switch_on:"schakelaar aan",switch_off:"schakelaar uit",capability:"runtime-checksum: {value}",cap_present:"aanwezig",cap_absent:"afwezig",cap_unknown:"onbekend",cap_not_checked:"niet gecontroleerd",mode_follow:"volgt de draaiende ebusd ({n} bekend)",mode_pinned:"vastgezet ({n} bekend)",per_hour:"{n} van {max} dit uur",ebusd:"ebusd",unknown_addresses:"Antwoordende adressen die geen enkele definitie kent",none:"geen",day_unread:"nog niet gelezen",day_none:"geen tijdvak",editable:"wijzigbaar via de entiteiten van zijn programmadagen",not_editable:"alleen lezen: niet bewezen beschrijfbaar op dit apparaat",not_read_program:"niet geladen door ebusd",program_not_listened:"door geen enkele ingeschakelde entiteit gelezen: lees het nu \xE9\xE9n keer, of schakel de programmasensor in om het actueel te houden",write_hint:"Wijzig een instelling met haar knop Wijzigen (de schrijfschakelaar moet aan staan). Comfort: meteen geschreven en teruggelezen; regeling: na een bevestiging in dit paneel. Openen toont de entiteit.",description:"Beschrijving",no_sensor:"geen sensor",setting_off:"uit",kept:"behouden van v\xF3\xF3r de herlading, wordt binnenkort opnieuw gelezen",through:"via {circuit}",read_now:"Nu lezen",read_cost:"{n} aanvragen naar de bus, ongeveer {s} s, \xE9\xE9n keer",read_queued:"{n} aanvragen in de wachtrij; het raster vult zich naarmate ze beantwoord worden",readable:"{usable} van {readable} leesbare berichten door ebusd geladen zoals beschreven",not_usable:"Niet gelezen berichten",reason_write_only:"alleen schrijven",reason_device_absent:"apparaat niet op de bus",absent_circuit:"{circuit}: {n} berichten, apparaat niet op de bus",reason_mismatch:"niet geladen zoals beschreven",reason_superseded:"gedecodeerd door het eigen bericht van het apparaat",reason_not_established:"manager en ketel op \xE9\xE9n bus: niet vastgesteld",reason_experimental:"experimentele uitlezing: alleen met de experimentele uitlezingen van de bridge",reason_other:"niet gelezen",disabled:"uitgeschakeld",reloading:"De integratie werd herladen: opnieuw laden\u2026",read_only_settings:"Instellingen die alleen leesbaar blijven",edit:"Wijzigen",write_now:"Schrijven",cancel:"Annuleren",confirm:"Naar de regelaar schrijven",confirm_clock:"De tijd versturen",confirm_title:"Bevestigen: {setting} \u2014 {device}",current:"Huidige waarde",new_value:"Nieuwe waarde",allowed:"Toegelaten",path:"Geschreven naar busadres {address}, register {register}, vanaf bronadres {source} ({source_text}). Direct daarna teruggelezen.",path_short:"busadres {address}, register {register}, vanaf {source}",regulation_note:"Deze instelling wijzigt hoe de verwarming geregeld wordt: ze wordt geschreven na uw bevestiging.",comfort_note:"Comfortinstelling: meteen geschreven en teruggelezen.",writing:"Schrijven\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Niet geschreven: {message}",not_offered_writes_disabled:"schrijven is niet ingeschakeld in de opties",not_offered:"niet aangeboden op deze installatie: {reason}",not_offered_here:"niet aangeboden op deze installatie",switch_off_hint:"De schrijfschakelaar staat uit: zet hem aan om te schrijven.",edit_days:"Bewerken",write_days:"De gewijzigde dagen schrijven",discard:"Wijzigingen verwerpen",copy_to:"Kopi\xEBren naar",copy:"Kopi\xEBren",cost:"{days} dagen gewijzigd: tot {writes} schrijfbewerkingen (alleen gewijzigde tijdvensters worden geschreven); {used} van {max} dit uur",cost_one:"1 dag gewijzigd: tot {writes} schrijfbewerkingen (alleen gewijzigde tijdvensters worden geschreven); {used} van {max} dit uur",interrupted:"geen antwoord van Home Assistant (verbinding onderbroken): de schrijfbewerking is misschien wel, misschien niet verstuurd; controleer de teruggelezen waarde",drag_hint:"Typ de tijdvakken, of sleep over de balk om er een toe te voegen in kwartieren; een klik op een tijdvak verwijdert het.",day_format:"gebruik HH:MM-HH:MM, tot drie tijdvakken, of -",day_quarter:"tijden moeten kwartieren zijn, van 00:00 tot 24:00",day_order:"een tijdvak moet na zijn begin eindigen",day_too_many:"hoogstens drie tijdvakken",day_overlap:"tijdvakken mogen niet overlappen",set_clock:"De klok instellen",options:"Opties",clock_confirm:"Zal de tijd van Home Assistant versturen op seconde 00 van de volgende minuut ({send_at}), naar busadres fe vanaf bronadres 31. Als de bus niet binnen {late} s na seconde 00 vrij is, wordt er niets verstuurd.",clock_sent:"{requested} verstuurd ({frame}): {result}",clock_current:"Klokmaster nu: {current}",col_device:"Apparaat",col_menu:"Menu",col_label:"Instelling",col_value:"Waarde",col_unit:"Eenheid",col_range:"Bereik (stap) of keuzes",col_writable:"Beschrijfbaar",col_code:"Fabrikantcode",col_scheme:"Codeschema",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Sorteren op fabrikantcode",report_codes:"Fabrikantcodes: {schemes}.",report:"Afdrukbaar rapport",export_csv:"CSV exporteren",report_title:"Instellingen van de installatie",report_subtitle:"{date} \xB7 definities {version} \xB7 gelezen door de Weishaupt-integratie van Home Assistant",report_no_factory:"Fabriekswaarden: de definities bevatten ze nog niet. Een lege waarde werd niet gelezen toen het rapport werd opgesteld.",report_blocked:"De browser heeft het rapportvenster geblokkeerd: sta pop-ups toe voor Home Assistant en probeer het opnieuw.",faults:"Fouten",fault_history:"Foutgeheugen",fault_counters:"Foutentellers",fault_log:"Foutenhistoriek van de cascademanager (geselecteerde vermelding)",fault_code:"Code",fault_text:"Tekst",fault_slot:"Plaats",fault_values:"Waarden die ermee opgeslagen zijn",fault_number:"Fout",fault_count:"Aantal",fault_none:"geen fout opgeslagen",fault_unordered:"Volgorde onbekend: de schrijfwijzer naar de laatste vermelding wordt niet gelezen.",fault_no_time:"De ketel slaat bij een vermelding geen tijd op.",fault_log_fields:"Vermelding {id}: code {code}, type {type}, foutbron {device}, {time}",fault_log_hint:"De bedieningseenheid van de cascademanager selecteert de getoonde vermelding; een andere selecteren is een schrijfbewerking, die het paneel niet uitvoert.",faults_unread:"{n} van deze berichten worden door geen enkele ingeschakelde entiteit gelezen.",faults_read_once:"E\xE9n keer op aanvraag gelezen: niet actueel gehouden tenzij hun entiteiten ingeschakeld zijn.",read_nothing:"Niets aan te vragen: deze berichten worden al gelezen door ingeschakelde entiteiten of staan in de wachtrij.",card_name:"Weishaupt-tijdprogramma",card_description:"Het weekraster van \xE9\xE9n tijdprogramma van een Weishaupt-regelaar.",card_no_entity:"Kies een programmasensor van de Weishaupt-integratie in de instellingen van de kaart.",card_missing:"{entity} bestaat niet, of is uitgeschakeld: schakel het in via Instellingen \u2192 Entiteiten (programmasensoren worden uitgeschakeld aangemaakt).",card_unavailable:"{entity} is niet beschikbaar: ebusd of de regelaar antwoordt niet.",card_unread:"nog niet gelezen",card_editor_entity:"Programmasensor",card_editor_title:"Titel (optioneel)",card_editor_today:"Vandaag markeren",card_editor_hint:"Programmasensoren worden uitgeschakeld aangemaakt: een programma dat hier niet vermeld staat, schakelt u in via Instellingen \u2192 Entiteiten.",card_edit:"Bewerken",card_edited_on:"Gelezen uit het geheugen van {device}: wijzig dit programma daar.",edited_on_program:"Gelezen uit het geheugen van {device}: wijzig {program} van {device}; een wijziging die hierheen gestuurd wordt, zou bevestigd worden en verloren gaan.",edited_on_setting:"bijgehouden door {device}: daar wijzigen",stored_only_badge:"alleen opgeslagen",stored_only_note:"Alleen in dit apparaat opgeslagen: niet gevolgd door de installatie (warm water volgt de cascademanager).",card_type_hint:"Typ tot drie tijdvakken per dag, HH:MM-HH:MM, of - voor geen; alleen gewijzigde dagen worden geschreven.",card_edit_admin:"Dagen worden gewijzigd door beheerders, hier of in het Weishaupt-paneel.",card_not_writable:"Dit programma is op zijn apparaat niet bewezen beschrijfbaar: alleen lezen.",card_writing_day:"{day}: schrijven\u2026",card_written_day:"{day}: geschreven en teruggelezen",card_failed_day:"{day}: niet geschreven: {message}",card_no_switch:"Schrijven is niet ingeschakeld in de opties van de integratie.",read_queued_one:"1 aanvraag in de wachtrij (ongeveer {s} s).",read_queued_n:"{n} aanvragen in de wachtrij (ongeveer {s} s).",read_after_first_pass:"Ze komen na de eerste ronde die op een start volgt: nog {n} lezingen te gaan, {wait}.",read_after_queue:"Ze komen na {n} lezingen die al te gaan zijn, {wait}.",about_s:"ongeveer {n} s",about_min:"ongeveer {n} min",read_scope_menu:"Dit menu \xE9\xE9n keer lezen",read_scope_device:"Dit apparaat \xE9\xE9n keer lezen",read_scope_all:"Alles \xE9\xE9n keer lezen",read_scope_hint:"Rijen die geen enkele ingeschakelde entiteit volgt, worden \xE9\xE9n keer gelezen, op het tempo van de bus, na wat de entiteiten verwachten.",read_price_one:"1 aanvraag, {time}.",read_price_n:"{n} aanvragen, {time}.",read_start:"Starten",read_stop:"Stoppen",dismiss:"Sluiten",job_running:"Bezig met lezen: {done} van {total} aangevraagd, {read} met een waarde.",job_done:"E\xE9n keer gelezen: {read} van {total} met een waarde. Niet actueel gehouden: volg een rij om ze bij te houden.",job_stopped:"Gestopt: {done} van {total} aangevraagd, {stopped} ingetrokken.",job_reload:"De integratie werd herladen: de nog niet aangevraagde lezingen zijn vervallen.",bridge_scope_hint:"De brug leest nu elke rij van dit bereik, gevolgd of niet, het ene verzoek na het andere.",bridge_job_done:"Nu door de brug gelezen: {read} van {total} met een waarde.",bridge_no_answer:"De brug antwoordde niet op tijd voor {n} ervan.",bridge_not_read:"Niet gelezen door de brug:",bridge_unexplained:"{n} niet gelezen: deze brug zegt niet waarom (weishaupt2mqtt v\xF3\xF3r 0.2.0).",bridge_reason_read_failed:"geen geldige waarde van het toestel",bridge_reason_unknown_message:"geen bericht van de definities van de brug",bridge_reason_invalid_payload:"geen berichtnaam die de brug aanneemt",read_once:"\xE9\xE9n keer gelezen",follow:"Volgen",follow_all:"Alles volgen",follow_none:"Niets volgen",follow_blocked:"uitgeschakeld door zijn apparaat",follow_pending:"{n} wijzigingen toe te passen: {enable} te volgen, {disable} niet meer te volgen.",follow_reload:"Home Assistant herlaadt de integratie ongeveer {s} s nadat een entiteit is ingeschakeld: het paneel herlaadt mee, en lopende lezingen stoppen.",follow_defaults_off:"{n} ervan worden standaard gevolgd (actuele waarden, toestanden, tellers): uitgeschakeld worden ze niet meer gelezen, stopt hun geschiedenis, en vinden dashboards of automatiseringen die ze gebruiken ze niet meer.",follow_apply:"Toepassen",follow_discard:"Verwerpen",follow_done:"{enabled} ingeschakeld, {disabled} uitgeschakeld.",follow_reload_soon:"Home Assistant herlaadt de integratie over ongeveer {s} s.",follow_refused:"{n} niet gewijzigd: uitgeschakeld door hun apparaat of configuratie-item, of niet van deze integratie.",writes_pill_on:"Schrijven: aan ({n}/{max})",writes_pill_off:"Schrijven: vergrendeld",open_switch:"Schrijfschakelaar openen",items_count:"{n} items",items_count_one:"1 item",fault_hide_zero:"Tellers op nul verbergen ({n})",fault_all_zero:"Alle gelezen tellers staan op 0.",copy_all:"elke dag",copy_weekdays:"maandag \u2013 vrijdag",copy_weekend:"zaterdag, zondag",search_placeholder:"Instellingen, sensoren, codes, sleutels zoeken\u2026",search_clear:"Wissen",filter_all:"Alle",filter_writable:"Beschrijfbaar",filter_followed:"Gevolgd",filter_unread:"Niet gelezen",search_results:"{n} overeenkomende rijen",search_results_one:"1 overeenkomende rij",search_empty:"Geen enkele rij komt overeen met deze zoekopdracht.",bar_remove_hint:"{range} \u2014 klik om te verwijderen",clear_day:"Wissen",follow_details:"Details tonen ({n})",overview:"Overzicht",ov_title:"Overzicht van de installatie",ov_hint:"De waarden van de entiteiten zoals laatst gelezen: er wordt niets aan de bus gevraagd.",ov_boiler:"Ketel {n}",ov_oil_boiler:"Stookoliecondensatieketel",ov_system:"Systeem",ov_hot_water:"Warm water",ov_circuit:"Stookkring",ov_room:"Afstandsbedieningseenheid",ov_empty:"Geen enkele waarde van het overzicht wordt gelezen: schakel de entiteiten van de ketels, de cascademanager en de stookkringen in.",ov_faults:"Actieve fouten",ov_no_fault:"Geen actieve fout.",ov_fault_unknown:"Onbekend: er wordt op dit moment geen waarde gelezen die een fout meldt.",ov_fault_bit:"fout gemeld",ov_definitions:"Definities {version}",fault_banner:"Fout op {device}: {fault}",fault_banner_more:"en nog {n}",fault_banner_open:"Fouttabellen",fault_banner_value:"De waarde tonen",inst_card_name:"Weishaupt-installatie",inst_card_description:"De ketels, het systeem, warm water, stookkringen en actieve fouten in \xE9\xE9n oogopslag, alleen lezen.",inst_card_empty:"Er wordt geen waarde van de Weishaupt-integratie getoond: haar entiteiten zijn uitgeschakeld of niet geladen.",inst_card_unavailable:"De installatie antwoordt momenteel niet: haar waarden komen vanzelf terug.",inst_card_sections:"Getoonde vakken",inst_card_faults:"Actieve fouten",journal:"Schrijflogboek",journal_hint:"Elke wijziging die vanuit Home Assistant gevraagd werd, bewaard over herstarts heen (de {n} nieuwste). Er wordt niets aan de bus gevraagd.",journal_empty:"Nog geen wijziging geschreven.",journal_time:"Tijd",journal_user:"Gebruiker",journal_what:"Instelling",journal_change:"Voor \u2192 na",journal_read_back:"Teruggelezen",journal_result:"Resultaat",journal_frames:"Telegrammen",journal_refresh:"Vernieuwen",copy_program:"Naar een ander programma kopi\xEBren",copy_program_to:"Deze week kopi\xEBren naar",copy_before:"Nu",copy_after:"Na het kopi\xEBren",copy_same:"ongewijzigd",copy_nothing:"De twee programma's zijn al gelijk: niets te schrijven.",copy_over_limit:"Deze kopie kan {writes} schrijfbewerkingen vergen en er blijven er {left} van {max} over dit uur: er wordt niets geschreven. Probeer het later opnieuw, of kopieer minder dagen door het programma te bewerken.",copy_write:"{n} dagen schrijven",copy_write_one:"1 dag schrijven",snapshots:"Momentopnamen van de instellingen",logger:"Datalogger",logger_intro:"Waarden van \xE9\xE9n apparaat in de tijd, uit de geschiedenis van Home Assistant: er wordt niets van de bus gevraagd. Een waarde heeft een punt bij elke uitlezing door de integratie (standaard elke 5 minuten): dit toont trends, geen ontstekingsvolgorde; een snelle modus volgt later.",logger_device:"Apparaat",logger_presets:"Voorinstellingen",preset_gas_boiler:"Gasketel",preset_oil_boiler:"Olieketel WTC-OB",preset_heating_circuit:"Verwarmingscircuit",logger_series:"Waarden",logger_onoff:"Aan / uit",logger_clear:"Geen",logger_period:"Periode",logger_1h:"1 u",logger_6h:"6 u",logger_24h:"24 u",logger_7d:"7 dagen",logger_custom:"Aangepast",logger_from:"Van",logger_to:"Tot",logger_custom_invalid:"Kies een begin en een later einde.",logger_refresh:"Vernieuwen",logger_csv:"Exporteren als CSV",logger_choose:"Kies een voorinstelling of waarden om te tekenen.",logger_no_channels:"Nog geen apparaat heeft een gevolgde sensor met geschiedenis: volg er enkele in de tabellen van de apparaten.",logger_no_recorder:"De geschiedenis van Home Assistant antwoordt niet (geen recorder?): er is niets te tekenen.",logger_no_data:"Geen geschiedenis in deze periode voor: {names}.",logger_gap:"geen gegevens",logger_hourly:"Over meer dan twee dagen zijn getallen de uurgemiddelden van de langetermijnstatistieken van Home Assistant, waar die worden bijgehouden; aan/uit-toestanden en sensoren zonder statistieken komen uit de geschiedenis.",logger_hide_hint:"Klik op een waarde in de legenda om ze te verbergen of te tonen.",logger_time:"Tijd",logger_onoff_unit:"aan = 1",logger_hourly_mean:"uurgemiddelde",logger_on:"aan",logger_off:"uit",snapshots_hint:"Een momentopname bewaart de instellingen zoals ze nu gelezen zijn ({read} van {total} gelezen), om ze later te vergelijken met de installatie of een andere momentopname. Een niet gelezen instelling zit er niet in: lees de apparaten eerst \xE9\xE9n keer voor een volledige momentopname. Er wordt niets aan de bus gevraagd.",snapshot_name:"Naam",snapshot_take:"Een momentopname van {n} instellingen maken",snapshots_empty:"Nog geen momentopname.",snapshot_count:"Instellingen",snapshot_actions:"Acties",snapshot_compare:"Vergelijken",snapshot_delete:"Verwijderen",snapshot_delete_confirm:"Definitief verwijderen",snapshot_comparing:"{name} vergeleken met",snapshot_with:"Vergeleken met",snapshot_now:"nu",snapshot_now_column:"Nu",snapshot_now_hint:"Nu: de waarden die het paneel gelezen heeft, zoals getoond in zijn tabellen.",snapshot_differences:"{n} instellingen verschillen.",snapshot_differences_one:"1 instelling verschilt.",snapshot_same:"Geen enkele instelling verschilt onder die welke in beide gelezen zijn.",snapshot_absent:"zit er niet in",snapshot_too_many:"Er worden {max} momentopnamen bewaard: verwijder er een voordat u een nieuwe maakt.",snapshot_not_found:"Deze momentopname bestaat niet meer: ze werd intussen verwijderd.",spark_title:"Laatste 24 uur: {min} tot {max}. De geschiedenis openen.",curve_status_proposed:"voorgesteld",curve_status_accepted:"aanvaard",curve_slope_chart:"Steilheid {slope} ligt buiten de op de bus vastgestelde steilheden ({low} tot {high}): deze curve steunt op het diagram van de fabrikant.",curve_slope_beyond_chart:"Steilheid {slope} ligt buiten de op de bus vastgestelde steilheden ({low} tot {high}) en buiten die welke het diagram van de fabrikant tekent ({chartLow} tot {chartHigh}): alleen het op de bus gelezen bereik van buitentemperaturen wordt getekend, met de doorgetrokken formule (gestippeld).",curve_preview_of:"Voorbeeld: {name}",curve_title:"Stookcurve",curve_intro:"Gewenste vertrektemperatuur tegenover de buitentemperatuur gemengd, volgens de formule van de definities ({status}). De formule is empirisch: vergelijk ze met wat de afstandsbedieningseenheid verzendt.",curve_established:"vastgesteld met uitlezingen van de bus",curve_chart_only:"alleen uit het diagram van de fabrikant",curve_now:"Nu",curve_point:"Nu: {outside} buiten, de afstandsbedieningseenheid verzendt {published}.",curve_gap:"De formule geeft {computed} bij de actuele gewenste ruimtetemperatuur ({room}), {difference} K verschil met wat de afstandsbedieningseenheid verzendt.",curve_agrees:"De formule geeft {computed}: hoogstens 0,5 K verschil met wat de afstandsbedieningseenheid verzendt.",curve_missing:"Nog niet gelezen: {inputs}.",curve_none:"Geen deel van deze curve valt binnen de bereiken van de formule (steilheid {slope}): er wordt niets getekend.",curve_preview_line:"Voorbeeld, er wordt niets geschreven: bij {outside} buiten geeft de formule nu {before} en met deze waarde {after}.",curve_preview_drawn:"Het voorbeeld is getekend in de stookcurve hierboven.",curve_step:"Bij de overgang over steilheid 10 toont het diagram van de fabrikant een sprong van ongeveer 7 K; of de afstandsbedieningseenheid die maakt, is niet vastgesteld.",curve_not_clamped:"Niet begrensd op de minimale vertrektemperatuur (stippellijn): de afstandsbedieningseenheid verzendt gewenste waarden eronder.",curve_assumed:"aangenomen: de formule doorgetrokken, noch op de bus gelezen noch in het diagram van de fabrikant",curve_unestablished_area:"gearceerd: niet vastgesteld (zie hieronder)",curve_ne_title:"Wat de formule niet vaststelt ({n})",curve_ne_x_beyond_established:"Buitentemperaturen voorbij die op de bus gelezen: de gestreepte delen volgen het diagram van de fabrikant, afgelezen op ongeveer \xB11 K.",curve_ne_slope_scaling:"Andere steilheden dan {low} tot {high}: hoe de curve met de steilheid verandert, steunt op het diagram van de fabrikant; zo'n curve wordt dus nooit doorgetrokken getekend.",curve_ne_jump_slope_9_5_to_10:"De sprong van ongeveer 7 K tussen steilheid 9,5 en 10 staat in het diagram van de fabrikant, maar geen circuit werd onder 10 gelezen: bij een steilheid tot 10 kan de curve overal in de gearceerde band liggen.",curve_ne_circuit_type:"Andere circuittypes dan radiator 60 en radiator 70 (vloer, convector, universeel) werden niet gezien.",curve_ne_changeover:"De zomer-/winteromschakeling werd nooit bereikt: of en hoe de afstandsbedieningseenheid erboven stopt met verwarmen (gearceerd, warmere kant), is niet bekend.",curve_ne_flow_max:"Of de verzonden gewenste waarde begrensd wordt op de maximale vertrektemperatuur (erboven gearceerd): de geziene waarden bleven eronder.",curve_ne_room_influence:"Het effect van de ruimte-invloed: die stond uit op elke gelezen afstandsbedieningseenheid.",curve_ne_module_and_manager_curves:"De eigen curves van de verwarmingsmodules en de systeembeheerder: met een afstandsbedieningseenheid volgen ze haar gewenste waarde.",curve_ne_mixing_ratio:"Hoe de actuele en de gemiddelde buitentemperatuur per gebouwtype samengevoegd worden tot de waarde \u201Ebuitentemperatuur gemengd\u201C."}},G={en:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],fr:["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"],de:["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],nl:["Maandag","Dinsdag","Woensdag","Donderdag","Vrijdag","Zaterdag","Zondag"],pl:["Poniedzia\u0142ek","Wtorek","\u015Aroda","Czwartek","Pi\u0105tek","Sobota","Niedziela"],it:["Luned\xEC","Marted\xEC","Mercoled\xEC","Gioved\xEC","Venerd\xEC","Sabato","Domenica"]},yn={en:"en-GB",fr:"fr-FR",de:"de-DE",nl:"nl-NL",pl:"pl-PL",it:"it-IT"},$n=["pl","it"];function re(s){return yn[s]??yn.en}function kt(s){let r=(s??"en").split("-")[0];return r in ne||$n.includes(r)?r:"en"}function a(s,r,t={}){return(ne[s]?.[r]??ne.en[r]??r).replace(/\{(\w+)\}/g,(n,i)=>String(t[i]??`{${i}}`))}function x(s,r){return s?s[r]??s.en??Object.values(s)[0]??"":""}var ye="-";function $e(s,r){let t=Number(r);return r===""||!Number.isFinite(t)?!1:s.absent!==null&&s.absent!==void 0&&t===s.absent?!0:s.absent_below!==null&&s.absent_below!==void 0&&t<s.absent_below}function Rt(s,r){let t=Number(r);return r!==""&&Number.isFinite(t)&&s.off!==null&&s.off!==void 0&&t===s.off}function At(s,r){return/^-?\d+\.\d+$/.test(s)&&r!=="en"?s.replace(".",","):s}function ke(s,r,t){if(!r)return null;let e=r.values[s.index];if(e===void 0)return null;if(e===ye)return a(t,"not_available");if($e(s,e))return a(t,"no_sensor");if(Rt(s,e))return a(t,"setting_off");if(s.values){let i=s.values[e];return i?x(i,t):e}let n=At(e,t);return s.unit?`${n} ${s.unit}`:n}function En(s,r){let t=e=>e.split(" (")[0].trim().toLowerCase();return!s||t(s)===t(r)}function se(s,r){for(let t of s.messages??[s.message]){let e=r[t];if(e)return e}return null}function Rn(s,r){let t=new Map,e=[];for(let n of s)if(n.reason==="device_absent"){let i=n.key.split("/")[0];t.set(i,(t.get(i)??0)+1)}else e.push(`${n.key}: ${a(r,`reason_${n.reason}`)}`);for(let[n,i]of t)e.push(a(r,"absent_circuit",{circuit:n,n:i}));return e}function jt(s,r){let t=r?.values[s.index];if(t===void 0||t===""||t===ye||Rt(s,t))return"";let e=s.writable?.options;if(e){let n=e.find(i=>i.name===t);return n?String(n.raw):""}return Number.isNaN(Number(t))?"":t}function Tt(s){return s.read?!s.entity_id&&!s.passive?"not_listened":"waiting":"not_loaded"}function An(s,r){let t=Math.max(0,Math.round(s));return t<90?a(r,"seconds_ago",{n:t}):t<90*60?a(r,"minutes_ago",{n:Math.round(t/60)}):t<36*3600?a(r,"hours_ago",{n:Math.round(t/3600)}):a(r,"days_ago",{n:Math.round(t/86400)})}function V(s,r){return new Intl.NumberFormat(re(r),{maximumFractionDigits:3,useGrouping:!1}).format(s).replace("-","\u2212")}function jn(s,r,t){if(!s||s.min==null&&s.max==null)return"";let e=i=>i==null?"\u2026":V(i,t),n=`${e(s.min)} \u2026 ${e(s.max)}${r?` ${r}`:""}`;return s.step?`${n} (${V(s.step,t)})`:n}function zt(s,r="en"){return s.values||s.writable?.options?"":jn(s.range,s.unit,r)}var Tn=3,xt=15;function xe(s){let r=s.trim();if(r===""||r==="-")return{ranges:[]};let t=[];for(let e of r.split(",")){let n=/^\s*(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\s*$/.exec(e);if(!n)return{error:"day_format"};let[i,o,l,c]=n.slice(1).map(Number),d=i*60+o,h=l*60+c;if([o,c].some(p=>p%xt)||d>1440||h>1440||o>45||c>45)return{error:"day_quarter"};if(d>=h)return{error:"day_order"};t.push([d,h])}if(t.length>Tn)return{error:"day_too_many"};t.sort((e,n)=>e[0]-n[0]);for(let e=1;e<t.length;e++)if(t[e][0]<t[e-1][1])return{error:"day_overlap"};return{ranges:t}}function _e(s){let r=Math.floor(s/60),t=s%60;return`${String(r).padStart(2,"0")}:${String(t).padStart(2,"0")}`}function ge(s){return s.length?s.map(([r,t])=>`${_e(r)}-${_e(t)}`).join(", "):"-"}function et(s,r){let t=i=>Math.round(Math.min(1,Math.max(0,i))*1440/xt)*xt,e=Math.min(t(s),t(r)),n=Math.max(t(s),t(r));return n===e&&(n=Math.min(1440,e+60)),[e,n]}function zn(s,r,t){let[e,n]=et(r,t),i=[];for(let[l,c]of s)l<=n&&c>=e?(e=Math.min(e,l),n=Math.max(n,c)):i.push([l,c]);let o=[...i,[e,n]].sort((l,c)=>l[0]-c[0]);return o.length>Tn?null:o}function kn(s){let[r,t]=s.split(":").map(e=>Number(e));return r*60+(t||0)}function Cn(s){return s.map(([r,t])=>{let e=kn(r),n=kn(t);return{left:e/1440*100,width:Math.max(0,n-e)/1440*100,text:`${r}-${t}`}})}function tt(s){let r=[],t=(e,n)=>{for(let i of s.filter(o=>o.parent===e))r.push([i,n]),t(i.id,n+1)};t("",0);for(let e of s)r.some(([n])=>n.id===e.id)||r.push([e,0]);return r}function Oe(s,r,t){let e=[];for(let n of s.devices){let i=new Map(n.menus.map(d=>[d.id,d])),o=d=>{let h=[];for(let p=i.get(d);p;p=i.get(p.parent))h.unshift(x(p.label,t));return h.join(" \u203A ")},l=new Map(tt(n.menus).map(([d],h)=>[d.id,h])),c=n.rows.filter(d=>d.kind==="setting").sort((d,h)=>(l.get(d.menu)??999)-(l.get(h.menu)??999));for(let d of c){let h=se(d,r),p=h?.values[d.index],g,b=d.values?"":d.unit??"";p!==void 0&&($e(d,p)||Rt(d,p))?(g=ke(d,h,t),b=""):p===void 0?g=a(t,Tt(d)):p===ye?g=a(t,"not_available"):g=d.values&&x(d.values[p],t)||p;let w=d.values||d.writable?.options,y=d.writable?.minimum!=null?{min:d.writable.minimum,max:d.writable.maximum,step:d.writable.step}:d.range,v=d.writable?.options?d.writable.options.map(k=>x(k.label,t)).join(", "):d.values?Object.values(d.values).map(k=>x(k,t)).join(", "):"";e.push({key:d.key,raw:p===void 0||p===ye?null:p,device:x(n.label,t),menu:o(d.menu),label:x(d.label,t),value:g,unit:b,range:w?v:jn(y,null,t),writable:d.writable?a(t,d.writable.risk):a(t,"read_only"),code:Ht(d),scheme:[...new Set((d.vendor_codes??[]).map(k=>Et(k,t)))].join(", ")})}}return e}var Dn=["device","menu","label","value","unit","range","writable","code","scheme"],xn=["menu","label","code","value","unit","range","writable"];function fs(s){return Dn.map(r=>a(s,`col_${r}`))}function Mn(s,r){return Ct([fs(r),...s.map(t=>Dn.map(e=>t[e]))],r)}function Ct(s,r){let t=r==="en"?",":";",e=n=>n.includes(t)||/["\n\r]/.test(n)?`"${n.replace(/"/g,'""')}"`:n;return"\uFEFF"+s.map(n=>n.map(e).join(t)).join(`\r
`)+`\r
`}function de(s){return s.replace(/[&<>"']/g,r=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[r])}function Pn(s,r,t){let e=[...new Set(s.map(o=>o.device))],n=xn.map(o=>a(r,`col_${o}`)),i=e.map(o=>{let l=s.filter(h=>h.device===o),c=[...new Set(l.flatMap(h=>h.scheme?h.scheme.split(", "):[]))],d=c.length?`<p>${de(a(r,"report_codes",{schemes:c.join(", ")}))}</p>`:"";return`<section><h2>${de(o)}</h2><table><thead><tr>${n.map(h=>`<th>${de(h)}</th>`).join("")}</tr></thead><tbody>${l.map(h=>`<tr>${xn.map(p=>`<td>${de(h[p])}</td>`).join("")}</tr>`).join("")}</tbody></table>${d}</section>`});return`<!doctype html><html lang="${r}"><head><meta charset="utf-8"><title>${de(t.title)}</title>
<style>
@page{size:A4;margin:15mm 12mm}
body{font:10pt system-ui,sans-serif;margin:16px;color:#000;background:#fff}
h1{font-size:15pt;margin:0 0 4px}h2{font-size:12pt;margin:16px 0 6px}p{margin:0 0 8px;color:#333}
table{border-collapse:collapse;width:100%;table-layout:auto}
th,td{border:1px solid #999;padding:4px 7px;text-align:left;vertical-align:top;overflow-wrap:anywhere}
th{background:#eee}thead{display:table-header-group}tfoot{display:table-footer-group}
tr,td,th{break-inside:avoid;page-break-inside:avoid}
@media print{body{margin:0}h2{break-after:avoid;page-break-after:avoid}th{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body><h1>${de(t.title)}</h1><p>${de(t.subtitle)}</p>${i.join("")}
<p>${de(a(r,"report_no_factory"))}</p></body></html>`}function Dt(s,r){if(s.queued===0)return a(r,"read_nothing");let t=a(r,s.queued===1?"read_queued_one":"read_queued_n",{n:s.queued,s:s.seconds});if(s.ahead===0)return t;let e=s.wait>=90?Math.round(s.wait/60):0,n=e?a(r,"about_min",{n:e}):a(r,"about_s",{n:s.wait});return`${t} ${a(r,s.first_pass?"read_after_first_pass":"read_after_queue",{n:s.ahead,wait:n})}`}function Hn(s){return s.getHours()*60+s.getMinutes()}function Nn(s){return(s.getDay()+6)%7+1}function Sn(s,r){return s>=90?a(r,"about_min",{n:Math.round(s/60)}):a(r,"about_s",{n:s})}function On(s,r){if(s.queued===0)return a(r,"read_nothing");let t=a(r,s.queued===1?"read_price_one":"read_price_n",{n:s.queued,time:Sn(s.seconds,r)});return s.ahead===0?t:`${t} ${a(r,s.first_pass?"read_after_first_pass":"read_after_queue",{n:s.ahead,wait:Sn(s.wait,r)})}`}function Mt(s,r){let t=s.not_read!==void 0,e=s.stopped?a(r,"job_stopped",{done:s.done,total:s.total,stopped:s.stopped}):s.ended?a(r,t?"bridge_job_done":"job_done",{read:s.read,total:s.total}):a(r,"job_running",{done:s.done,total:s.total,read:s.read});return s.no_answer&&(e+=` ${a(r,"bridge_no_answer",{n:s.no_answer})}`),e}function Ln(s,r,t){if(s.not_read===void 0)return[];if(s.not_read===null){let e=s.done-s.read-(s.no_answer??0);return s.ended&&e>0?[a(t,"bridge_unexplained",{n:e})]:[]}return s.not_read.map(e=>{let n=`bridge_reason_${e.reason}`,i=ne.en[n]?a(t,n):[e.reason,e.detail].filter(Boolean).join(": ");return`${r(e.key)??e.key}: ${i}`})}function Pt(s,r){let t=new Map(r.filter(o=>!!o&&!o.blocked).map(o=>[o.entity_id,o])),e=[],n=[],i=0;for(let[o,l]of Object.entries(s)){let c=t.get(o);!c||c.enabled===l||(l?e.push(o):(n.push(o),c.default&&(i+=1)))}return{enable:e.sort(),disable:n.sort(),defaultsOff:i}}function nt(s,r,t){let e={...s};for(let n of r)!n||n.blocked||(n.enabled===t?delete e[n.entity_id]:e[n.entity_id]=t);return e}function Ne(s){return s.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function St(s){return s.replace(/\s+/g,"").toLowerCase()}function Fn(s,r,t){if(s==null)return"-";if(!r)return String(s);let e=x(r.label,t);return r.codes===String(s)?`${s} \u2013 ${e}`:`${s} (${r.codes} \u2013 ${e})`}function Ht(s){return(s.vendor_codes??[]).map(r=>r.code).join(", ")}function Et(s,r){let t=x(s.scheme_label,r)||s.scheme;return s.document?a(r,"code_title",{scheme:t,document:s.document}):t}function Wn(s,r){let t=s.vendor_codes??[],e=[...new Set(t.map(n=>Et(n,r)))];return e.length===1?e[0]:t.map(n=>`${n.code}: ${Et(n,r)}`).join(`
`)}function Bn(s,r){if(!r)return s;let t=n=>St(n.vendor_codes?.[0]?.code??""),e=r==="asc"?1:-1;return s.map((n,i)=>({row:n,i,k:t(n)})).sort((n,i)=>!n.k||!i.k?(n.k?0:1)-(i.k?0:1)||n.i-i.i:e*n.k.localeCompare(i.k,"en",{numeric:!0})||n.i-i.i).map(n=>n.row)}var bs=/^[a-z]{1,2}\s*\d+$/;function qn(s,r,t,e,n){if(t==="writable"&&(!s.writable||s.edited_on)||t==="followed"&&!s.listened&&!s.follow?.enabled||t==="unread"&&se(s,e)!==null)return!1;let i=Ne(r).trim().split(/\s+/).filter(Boolean);if(!i.length)return!0;let o=(s.vendor_codes??[]).map(d=>St(Ne(d.code))),l=St(Ne(r));if(bs.test(Ne(r).trim()))return o.includes(l);if(o.some(d=>d.includes(l)))return!0;let c=Ne([x(s.label,n),x(s.description,n),s.key,s.message,s.writable?.register??"",...(s.vendor_codes??[]).map(d=>d.code)].join(" "));return i.every(d=>c.includes(d))}function In(s,r){let t=x(s.label,r)||s.key,e=x(s.device,r),n=s.day?` \u2014 ${(G[r]??G.en)[s.day-1]??s.day}`:"";return{what:`${e?`${e} \u2014 `:""}${t}${n}`,change:s.before===null?s.after:`${s.before} \u2192 ${s.after}`,read_back:s.read_back??"\u2014",result:s.result_text,frames:s.frames.join(", ")||"\u2014",user:s.user??"\u2014"}}var Le=class extends ee{constructor(){super(),this.language="en",this.unread="",this.today=0,this.now=-1,this.caption=""}render(){let r=this.language,t=G[r]??G.en,e=this.now>=0?this.now:(()=>{let i=new Date;return i.getHours()*60+i.getMinutes()})(),n=Math.min(100,Math.max(0,e/1440*100));return u`<table>
      ${this.caption?u`<caption class="visually-hidden">${this.caption}</caption>`:_}
      <thead>
        <tr>
          <th scope="col"><span class="visually-hidden">${a(r,"programs")}</span></th>
          <td class="scale" aria-hidden="true">
            ${[0,6,12,18,24].map(i=>u`<span style="left:${i/24*100}%">${i}</span>`)}
          </td>
        </tr>
      </thead>
      <tbody>
        ${t.map((i,o)=>{let l=this.days?.[String(o+1)],c=l==null?this.unread||a(r,"day_unread"):l.length?l.map(([d,h])=>`${d}-${h}`).join(", "):a(r,"day_none");return u`<tr class=${this.today===o+1?"today":""}>
            <th scope="row">${i}</th>
            <td>
              <div class="day" aria-hidden="true">
                ${(l??[]).length?Cn(l).map(d=>u`<span class="bar" style="left:${d.left}%;width:${d.width}%"></span>`):_}
                ${this.today===o+1?u`<span class="now-line" style="left:${n}%"></span>`:_}
              </div>
              <div class="day-text">${c}</div>
            </td>
          </tr>`})}
      </tbody>
    </table>`}};Le.properties={days:{attribute:!1},language:{type:String},unread:{type:String},today:{type:Number},now:{type:Number},caption:{type:String}},Le.styles=Te`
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
  `;customElements.get("weishaupt-week-grid")||customElements.define("weishaupt-week-grid",Le);var Vn=`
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
`;var Kn=`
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
    .ov-unit {
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      padding: 8px 12px;
    }
    .ov-unit h3 {
      margin: 0 0 6px;
      overflow-wrap: break-word; /* a long device name */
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
    .badge.regulation {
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
    button.more {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      margin-inline-start: auto;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: none;
      cursor: pointer;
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
    /* A phone: a line per setting instead of a table that scrolls sideways. The panel is narrow at this width
     * (Home Assistant's own limit is 870 px): a computer keeps its tables. The roles written on the tables keep
     * them tables for a screen reader. */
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
      table.settings,
      table.settings tbody,
      table.settings thead,
      table.stack,
      table.stack tbody,
      table.stack tr,
      table.stack tbody th,
      table.stack td,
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
      table.settings thead th:not(.sorting),
      table.stack thead {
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
      table.settings tbody tr,
      table.stack tbody tr {
        padding: 10px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      table.settings tbody tr.edit-row {
        padding: 0 8px 10px;
      }
      table.settings tbody th,
      table.settings td,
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
      table.settings tbody th {
        flex: 0 0 60%;
        padding-inline-end: 8px;
        hyphens: auto;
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
      td[data-label]::before,
      th[data-label]::before {
        content: attr(data-label) "\xA0: ";
        color: var(--secondary-text-color);
        font-size: 0.9em;
        font-weight: 400;
      }
      table.settings td.follow-cell::before {
        content: attr(data-label) " ";
      }
      table.stack td {
        margin-top: 3px;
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
`;function Un(s,r,t,e,n){return u`<h2>${a(s,"journal")}</h2>
    <p class="secondary">
      ${a(s,"journal_hint",{n:t})}
      <button class="link" @click=${e}>${a(s,"journal_refresh")}</button>
    </p>
    ${n?u`<p class="error" role="alert">${n}</p>`:_}
    ${r===void 0?n?_:u`<p class="secondary">${a(s,"loading")}</p>`:r.length===0?u`<p class="secondary">${a(s,"journal_empty")}</p>`:u`<div class="scroll">
            <table class="stack" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  ${["journal_time","journal_user","journal_what","journal_change","journal_read_back","journal_result","journal_frames"].map(i=>u`<th scope="col" role="columnheader">${a(s,i)}</th>`)}
                </tr>
              </thead>
              <tbody role="rowgroup">
                ${r.map(i=>{let o=In(i,s);return u`<tr role="row">
                    <td class="nowrap" role="cell" data-label=${a(s,"journal_time")}>${new Date(i.time*1e3).toLocaleString(re(s))}</td>
                    <td role="cell" data-label=${a(s,"journal_user")}>${o.user}</td>
                    <td role="cell" data-label=${a(s,"journal_what")}>${o.what}</td>
                    <td role="cell" data-label=${a(s,"journal_change")}>${o.change}</td>
                    <td role="cell" data-label=${a(s,"journal_read_back")}>${o.read_back}</td>
                    <td role="cell" data-label=${a(s,"journal_result")}>${o.result}</td>
                    <td role="cell" data-label=${a(s,"journal_frames")}><code>${o.frames}</code></td>
                  </tr>`})}
              </tbody>
            </table>
          </div>`}`}function Gn(s,r,t){let e=s.definitions,n=l=>{if(!l.length)return u`${a(r,"none")}`;let c=u`<ul>${l.map(h=>u`<li><code>${h}</code></li>`)}</ul>`;if(l.length<=5)return c;let d=a(r,l.length===1?"items_count_one":"items_count",{n:l.length});return u`<details><summary>${d}</summary>${c}</details>`},i=s.writes,o=l=>{let c=`cap_${l.replace(/ /g,"_")}`;return a(r,"capability",{value:c in ne.en?a(r,c):l})};return u`<h2>${a(r,"definitions")}</h2>
    <dl>
      <dt>${a(r,"in_use")}</dt>
      <dd>
        ${e.version}${e.commit?u` <code>${e.commit.slice(0,7)}</code>`:_} —
        ${e.source==="bundled"?a(r,"source_bundled"):a(r,"source_file",{file:e.source})}
      </dd>
      <dt>${a(r,"ebusd")}</dt>
      <dd>
        ${s.ebusd.endpoint??"?"} · ${s.ebusd.version??"?"}${s.ebusd.own_address?` (${s.ebusd.own_address})`:""} ·
        ${o(s.ebusd.capability)} ·
        ${a(r,s.ebusd.mode==="follow"?"mode_follow":"mode_pinned",{n:s.ebusd.endpoints.length})}
      </dd>
      <dt>${a(r,"writes")}</dt>
      <dd>
        ${i?u`${a(r,t?"switch_on":"switch_off")} ·
            ${o(i.capability)} ·
            ${a(r,"per_hour",{n:i.writes_last_hour,max:i.max_per_hour})}`:a(r,"writes_off")}
      </dd>
      <dt>${a(r,"messages")}</dt>
      <dd>
        ${a(r,"readable",{usable:e.usable,readable:e.usable+e.not_usable.filter(l=>l.reason==="mismatch"||l.reason==="other").length})}
      </dd>
      <dt>${a(r,"not_usable")}</dt>
      <dd>${n(Rn(e.not_usable,r))}</dd>
      <dt>${a(r,"refused")}</dt>
      <dd>${n(Object.entries(e.refused).map(([l,c])=>`${l}: ${c}`))}</dd>
      <dt>${a(r,"mismatches")}</dt>
      <dd>${n(e.mismatches.map(l=>`${l.key}: ${l.reason}${l.detail?` (${l.detail})`:""}`))}</dd>
      <dt>${a(r,"unknown_addresses")}</dt>
      <dd>${n(s.unknown_addresses)}</dd>
      <dt>${a(r,"named_from_metadata")}</dt>
      <dd>
        ${n(e.named_from_metadata.map(l=>l.disabled?`${l.entity_id} (${a(r,"disabled")})`:l.entity_id))}
      </dd>
      <dt>${a(r,"not_named")}</dt>
      <dd>${n(e.not_named)}</dd>
      ${i?u`<dt>${a(r,"read_only_settings")}</dt>
            <dd>${n(i.read_only.map(l=>`${l.key}: ${l.reason}`))}</dd>`:_}
    </dl>`}function Zn(){return{_compare:void 0,_snapshots:void 0,_snapshotCache:{},_snapshotError:void 0,_deleting:void 0,_copy:void 0,_journal:void 0,_journalError:void 0,_faults:void 0,_editing:void 0,_draft:"",_rowResult:{},_weekDraft:{},_weekResult:{},_reads:{},_pending:{},_followNote:void 0,_dragPreview:void 0,_dragError:{},_logger:void 0,_loggerData:void 0,_loggerHover:void 0,_navOpen:!1}}var Jn=["boiler","oil_boiler","system","hot_water","circuit","room"],Yn=[{kind:"boiler",slot:"phase",key:/^manager_boiler(\d+)status_operatingphase$/,per:"number"},{kind:"boiler",slot:"flame",key:/^manager_boiler(\d+)status_flame$/,per:"number"},{kind:"boiler",slot:"load",key:/^manager_boiler(\d+)power_currentload$/,per:"number"},{kind:"boiler",slot:"load",key:/^manager_boiler(\d+)status_load$/,per:"number"},{kind:"boiler",slot:"supply",key:/^manager_boiler(\d+)status_supplytemp$/,per:"number"},{kind:"boiler",slot:"load",key:/^boiler_operation_load$/,per:"place"},{kind:"boiler",slot:"supply",key:/^boiler_supplytemp$/,per:"place"},{kind:"boiler",slot:"phase",key:/^gas_boiler_a_status_operatingphase$/,per:"device"},{kind:"boiler",slot:"flame",key:/^gas_boiler_a_status_flame$/,per:"device"},{kind:"boiler",slot:"load",key:/^gas_boiler_a_status_load$/,per:"device"},{kind:"boiler",slot:"supply",key:/^gas_boiler_a_status_supplytemp$/,per:"device"},{kind:"oil_boiler",slot:"phase",key:/^oil_boiler_status_operatingphase$/,per:"one"},{kind:"oil_boiler",slot:"phase",key:/^oil_boiler_operatingphaseregister$/,per:"one"},{kind:"oil_boiler",slot:"flame",key:/^oil_boiler_status_flame$/,per:"one"},{kind:"oil_boiler",slot:"flame",key:/^oil_boiler_flamesignal$/,per:"one"},{kind:"oil_boiler",slot:"load",key:/^oil_boiler_load$/,per:"one"},{kind:"oil_boiler",slot:"load",key:/^oil_boiler_status_load$/,per:"one"},{kind:"oil_boiler",slot:"supply",key:/^oil_boiler_supplytemp$/,per:"one"},{kind:"oil_boiler",slot:"supply",key:/^oil_boiler_status_supplytemp$/,per:"one"},{kind:"system",slot:"outside",key:/^manager_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^manager_status_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^system_kastatus_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^gas_boiler_a_status_outsidetemp$/,per:"one"},{kind:"system",slot:"phase",key:/^manager_status_operatingphase$/,per:"one"},{kind:"system",slot:"phase",key:/^system_kastatus_operatingphase$/,per:"one"},{kind:"system",slot:"demand",key:/^manager_status_boilerdemand$/,per:"one"},{kind:"system",slot:"demand",key:/^system_kastatus_flame$/,per:"one"},{kind:"system",slot:"load",key:/^manager_status_load$/,per:"one"},{kind:"system",slot:"load",key:/^system_kastatus_load$/,per:"one"},{kind:"system",slot:"supply",key:/^manager_decoupletemp$/,per:"one"},{kind:"system",slot:"supply",key:/^manager_status_decoupletemp$/,per:"one"},{kind:"system",slot:"supply",key:/^system_kastatus_supplytemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^manager_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^manager_status_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^system_kastatus_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^oil_boiler_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^gas_boiler_a_status_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw_set",key:/^manager_dhwsetvalue$/,per:"one"},{kind:"circuit",slot:"supply",key:/^module_supplyhctemp$/,per:"device"},{kind:"circuit",slot:"supply_set",key:/^module_supplyhcsettemp$/,per:"device"},{kind:"circuit",slot:"pump",key:/^module_mixerpump$/,per:"device"},{kind:"room",slot:"room",key:/^room_roomtemp$/,per:"device"},{kind:"room",slot:"supply_set",key:/^room_supplyhcsettemp$/,per:"device"}],Fe=new Set(["unknown","unavailable",""]);function me(s){let r=/^(?:boiler(\d+)|(?:oil-boiler|gas-boiler-a)(?:-(\d+))?)$/.exec(s??"");return r?Number(r[1]??r[2]??1):null}function Qn(s,r){let t=r?s.devices?.[r]?.identifiers?.find(([e])=>e==="weishaupt"):void 0;return t?t[1].slice(t[1].indexOf("_")+1):null}function vs(s,r){return Object.values(s.entities??{}).filter(t=>t.platform==="weishaupt"&&t.translation_key&&s.states[t.entity_id]).filter(t=>!r||r.has(t.entity_id)).sort((t,e)=>t.entity_id.localeCompare(e.entity_id)).map(t=>[t,s.states[t.entity_id]])}function er(s,r,t,e){let n=new Map,i={...s.states};for(let o of r){let l=se(o,t),c=l?.values[o.index];if(!(c===void 0||c===""||c===ye||$e(o,c)))for(let d of new Set([o.entity_id,o.follow?.entity_id]))!d||i[d]?.state!=="unavailable"||(i[d]={...i[d],state:c},n.set(d,ke(o,l,e)))}return{hass:{...s,states:i},last:n}}function Nt(s,r){let t=new Map,e=new Map,n=vs(s,r);for(let[d,h]of n)Yn.forEach((p,g)=>{let b=p.key.exec(d.translation_key);if(!b)return;let w=p.kind==="oil_boiler"||p.kind==="boiler"&&p.per!=="number"?me(Qn(s,d.device_id)):null;if(p.per==="place"&&w===null)return;let y=p.per==="number"?b[1]:w!==null&&(w>1||p.per==="place")?String(w):null,v=y!==null?`boiler${y}`:p.per==="device"?d.device_id??d.entity_id:p.kind,k=t.get(v)??{kind:y!==null?"boiler":p.kind,id:v,n:y,device_id:y!==null?null:d.device_id??null,facts:[]};t.set(v,k);let C=`${v}|${p.slot}`,j=e.get(C),H=k.facts.find(S=>S.slot===p.slot),A=!Fe.has(h.state),E=H!==void 0&&!Fe.has(H.state.state);(j===void 0||(g<j?A||!E:A&&!E))&&(e.set(C,g),k.facts=[...k.facts.filter(S=>S.slot!==p.slot),{slot:p.slot,entity_id:d.entity_id,state:h}])});let i=(d,h)=>Yn.findIndex(p=>p.kind===d.kind&&p.slot===h),o=d=>{let h=d.n===null&&d.device_id?s.devices?.[d.device_id]:void 0;return h?.name_by_user??h?.name??""},l=(d,h)=>d.localeCompare(h,void 0,{numeric:!0});return{units:[...t.values()].map(d=>({...d,facts:[...d.facts].sort((h,p)=>i(d,h.slot)-i(d,p.slot))})).sort((d,h)=>Jn.indexOf(d.kind)-Jn.indexOf(h.kind)||l(o(d),o(h))||l(d.id,h.id)),faults:$s(n,s),faults_known:n.some(([d,h])=>ys(d)&&!Fe.has(h.state))}}var Xn={manager_errorstatus:"manager",oil_boiler_errorstatus:"oil-boiler",room_errorstatus:null},ws=/^(manager_errorstatus|oil_boiler_errorstatus|room_errorstatus|manager_boiler\d+status_error|manager_status_error|system_kastatus_error)$/;function ys(s){return ws.test(s.translation_key)}function $s(s,r){let t=[];for(let[i,o]of s){let l=i.translation_key,c={entity_id:i.entity_id,device_id:i.device_id??null};if(l in Xn){if(Fe.has(o.state)||Number(o.state)===0)continue;let h=o.attributes.fault_code??o.state,p=l==="oil_boiler_errorstatus"&&r?Qn(r,i.device_id):null;t.push({...c,device:p??Xn[l],code:h,text:o.attributes.fault??null});continue}let d=/^manager_boiler(\d+)status_error$/.exec(l);d&&o.state==="on"?t.push({...c,device:`boiler${d[1]}`,code:null,text:null}):(l==="manager_status_error"||l==="system_kastatus_error")&&o.state==="on"&&t.push({...c,device:l==="manager_status_error"?"manager":null,code:null,text:null})}let e=i=>me(i.device)??i.device,n=new Set(t.filter(i=>i.code!==null&&i.device!==null).map(e));return t.filter(i=>i.code!==null||!n.has(e(i)))}function tr(s,r){if(!r||Fe.has(r.state))return"\u2014";let t=s.formatEntityState?.(r);if(t)return t;let e=r.attributes.unit_of_measurement;return e?`${r.state} ${e}`:r.state}function Ot(s,r){let t=r.state.attributes.friendly_name??r.entity_id,e=s.entities?.[r.entity_id],n=e?.device_id?s.devices?.[e.device_id]:void 0,i=n?n.name_by_user??n.name??"":"",l=(i&&t.startsWith(`${i} `)?t.slice(i.length+1):t).split(" \u2013 ");return l[l.length-1]}function rt(s,r,t){let e=r.find(c=>c.rows.some(d=>d.entity_id===s.entity_id)),n=me(s.device),o=r.find(c=>c.id===s.device)??(n===null?void 0:r.find(c=>me(c.id)===n))??e;if(!o)return null;if(t.some(c=>c.device===o.id))return{device:o.id,faults:!0,menu:null};let l=o.rows.find(c=>c.entity_id===s.entity_id);return{device:o.id,faults:!1,menu:l?.menu??o.menus[0]?.id??null}}function nr(s,r,t){if(r.kind==="boiler"&&r.n===null){let e=r.device_id?s.devices?.[r.device_id]:void 0;return e?.name_by_user??e?.name??a(t,"ov_boiler",{n:""}).trim()}if(r.kind==="boiler")return a(t,"ov_boiler",{n:r.n??""});if(r.kind==="circuit"||r.kind==="room"){let e=r.device_id?s.devices?.[r.device_id]:void 0;return e?.name_by_user??e?.name??a(t,r.kind==="circuit"?"ov_circuit":"ov_room")}return a(t,`ov_${r.kind}`)}var ks=3;function rr(s,r){let t=s?.[r];return t==null?null:ge(t.map(([e,n])=>[sr(e),sr(n)]))}function sr(s){let[r,t]=s.split(":").map(Number);return r*60+(t||0)}function ir(s){return(s.split("/")[1]??s).replace(/_stored$/,"").replace(/\d+$/,"")}function Lt(s,r){let t=[];for(let e of s.devices)for(let n of e.programs)n.key===r.key||!n.writable||n.stored_only||n.edited_on||n.slots!==r.slots||ir(n.key)!==ir(r.key)||t.push({device:e.label,program:n});return t}function st(s,r){let t=[];for(let n=1;n<=7;n++){let i=String(n),o=rr(s,i);if(o===null)return null;let l=rr(r,i);t.push({day:i,before:l,after:o,changed:l!==o})}let e=t.filter(n=>n.changed).map(n=>n.day);return{days:t,changed:e,writes:e.length*ks}}function or(s,r,t){return s.writes<=Math.max(0,t-r)}function Ft(s){let r={};for(let t of s)t.raw!==null&&(r[t.key]={raw:t.raw,value:t.value,unit:t.unit});return r}function ar(s){return s?`${s.value}${s.unit?` ${s.unit}`:""}`:null}function lr(s,r,t){let e=new Map(t.map(o=>[o.key,o])),n=[...t.map(o=>o.key),...Object.keys(s).sort(),...Object.keys(r).sort()],i=[];for(let o of new Set(n)){let l=s[o],c=r[o];if(!l&&!c||l&&c&&l.raw===c.raw)continue;let d=e.get(o);i.push({key:o,device:d?.device??"",menu:d?.menu??"",label:d?.label??o,before:ar(l),after:ar(c)})}return i}var dr=["established","chart","assumed"],xs=(s,r)=>dr.indexOf(s)>dr.indexOf(r)?s:r;function We(s,r,t,e){let n=t-e,i=r<10?s.c0_below:s.c0_from;return t+i+r*(s.a*n+s.b*n*n+s.c*n*n*n)}var it=(s,[r,t])=>s>=r-1e-9&&s<=t+1e-9;function cr(s,r,t,e){if(s.chart.flow_max!=null&&e>s.chart.flow_max+1e-9)return null;let n=it(r,s.chart.slope)&&it(t,s.chart.x);return it(t,s.established.x)?Wt(s,r)?n?"chart":"assumed":"established":n?"chart":null}function Wt(s,r){return!it(r,s.established.slope)}function Bt(s,r,t,e=.25){let n=Math.min(s.established.x[0],s.chart.x[0]),i=Math.max(s.established.x[1],s.chart.x[1]),o=[],l=null,c=Math.ceil((i-n)/e);for(let d=0;d<=c;d++){let h=Math.min(n+d*e,i),p=We(s,r,t,t-h),g={x:h,flow:p,support:cr(s,r,h,p)};if(l?.support&&g.support){let b=xs(l.support,g.support),w=o[o.length-1],y=[t-l.x,l.flow],v=[t-h,p];w&&w.support===b&&w.points[w.points.length-1][0]===y[0]?w.points.push(v):o.push({support:b,points:[y,v]})}l=g}return o}function ur(s,r,t=.5){let e=s-r;return Math.abs(e)>t?e:null}function hr(s,r){return s<10!=r<10}function qt(s,r){let t=Math.floor(Math.min(...s)/r)*r,e=Math.ceil(Math.max(...s)/r)*r;e===t&&(e=t+r);let n=[];for(let i=t;i<=e+1e-9;i+=r)n.push(Math.round(i*10)/10);return{min:t,max:e,ticks:n}}function pr(s,r){let t=[],e=[];for(let n of["room_normal","room_setback","room_frost"]){if(!s.includes(n))continue;let i=r[n]??null;i===null?e.push(n):t.push([n,i])}return!t.some(([n])=>n!=="room_frost")&&r.room!=null&&t.unshift(["room",r.room]),{rooms:t,unread:e}}function _r(s){let r=s.some(t=>t!=="room_frost");return t=>!r||t!=="room_frost"}function gr(s,r,t){let e=s.points.filter(([n])=>n>=r-1e-9&&n<=t+1e-9);return e.length>1?{support:s.support,points:e}:null}var Ss=10;function mr(s,r,t,e=.25){if(!(s.not_established??[]).includes("jump_slope_9_5_to_10")||r>Ss+1e-9)return null;let n=(d,h)=>t+d+r*(s.a*h+s.b*h*h+s.c*h*h*h),i=Math.min(s.established.x[0],s.chart.x[0]),o=Math.max(s.established.x[1],s.chart.x[1]),l=[],c=Math.ceil((o-i)/e);for(let d=0;d<=c;d++){let h=Math.min(i+d*e,o),p=n(Math.min(s.c0_below,s.c0_from),h),g=n(Math.max(s.c0_below,s.c0_from),h);cr(s,r,h,g)!==null&&l.push([t-h,p,g])}return l.length>1?l:null}var It=["x_beyond_established","slope_scaling","jump_slope_9_5_to_10","changeover","flow_max"];function fr(s,r){let t=`curve_ne_${s}`;return r(t)?t:null}function br(s,r){return`/config/integrations/integration/${encodeURIComponent(s)}?config_entry=${encodeURIComponent(r)}`}function vr(s,r){return!s||s.kioskMode||s.auth?.external?.config?.hasSidebar?!1:r===!0||s.dockedSidebar==="always_hidden"}var Es=6,Rs=["boilers","circuits","installation"];function wr(s){return s>Es}function As(s){return/boiler/.test(s)?"boilers":/^(module|room)\d+$/.test(s)?"circuits":"installation"}function yr(s){if(!wr(s.length))return[{group:null,devices:s}];let r=(t,e)=>(me(t.id)??0)-(me(e.id)??0)||t.id.localeCompare(e.id,"en",{numeric:!0});return Rs.map(t=>{let e=s.filter(n=>As(n.id)===t);return{group:t,devices:t==="installation"?e:e.sort(r)}}).filter(t=>t.devices.length)}function $r(s,r,t,e){return r===t||(s[r]??!wr(e))}var kr=s=>`weishaupt-nav:${s}`;function Vt(s,r){try{let t=JSON.parse(s?.getItem(kr(r))??"null");return!t||typeof t!="object"||Array.isArray(t)?{}:Object.fromEntries(Object.entries(t).filter(([,e])=>typeof e=="boolean"))}catch{return{}}}function xr(s,r,t,e){try{s?.setItem(kr(r),JSON.stringify({...Vt(s,r),[t]:e}))}catch{}}function Sr(s){let r=[];for(let t of s??[]){let e=t.lu??t.lc,n=Number(t.s);e===void 0||t.s===""||!Number.isFinite(n)||r.push([e,n])}return r.sort((t,e)=>t[0]-e[0])}function Er(s,r,t,e,n){if(!s.length||t<=r)return null;let i=s.map(([,b])=>b),o=Math.min(...i),l=Math.max(...i),c=1,d=b=>(Math.min(Math.max(b,r),t)-r)/(t-r)*e,h=b=>l===o?n/2:c+(1-(b-o)/(l-o))*(n-2*c),p=b=>Math.round(b*10)/10,g=`M${p(d(s[0][0]))},${p(h(s[0][1]))}`;for(let b=1;b<s.length;b++)g+=`H${p(d(s[b][0]))}V${p(h(s[b][1]))}`;return g+=`H${p(e)}`,{d:g,min:o,max:l}}function Rr(s,r){return`/history?entity_id=${encodeURIComponent(s.join(","))}&start_date=${encodeURIComponent(r.toISOString())}`}function js(s){return s.follow?s.follow.enabled&&!s.follow.blocked?s.follow.entity_id:null:s.entity_id}function Ts(s,r){let t=r.split(".")[0];if(t==="binary_sensor"||t==="switch")return!0;let e=Object.keys(s.values??{}).sort();return e.length===2&&e[0]==="off"&&e[1]==="on"}function jr(s,r){let t=[],e=new Set;for(let n of s.rows){let i=js(n);if(!i||e.has(i))continue;let o=Ts(n,i);if(!o&&n.values||!o&&n.type.startsWith("HEX"))continue;e.add(i);let l=r?.states[i]?.attributes.unit_of_measurement;t.push({key:n.key,device:s.id,entity_id:i,label:n.label,unit:o?null:typeof l=="string"&&l?l:n.unit,onoff:o,absent:n.absent,absent_below:n.absent_below??null})}return t}var N=(...s)=>({any:s}),Tr=[{id:"gas_boiler",types:["boiler"],picks:[N("Temperatures/supplytemp"),N("Temperatures/returntemp"),N("Temperatures/fluegastemp"),N("Temperatures/outsidetemp"),N("Operation/load"),N("Operation/ionisation"),N("Operation/pumpspeed"),N("FanOperation/fanspeedset"),N("FanOperation/fanspeedactual")]},{id:"oil_boiler",types:["oil_boiler"],picks:[N("SensorValues/supplytemp"),N("SensorValues/returntemp"),N("SensorValues/fluegastemp"),N("SensorValues/combustionairtemp"),N("SensorValues/waterpressure"),N("SensorValues/combustionchamberpressure"),N("PumpLoad/value"),N("Status/load","Load/value"),...["flame","solenoidvalve1","solenoidvalve2","cutoff","heatingrelease","diverterheating","diverterdhw"].map(s=>({any:[`Status/${s}`],onoff:!0})),{any:["PumpStatus/value"],onoff:!0}]},{id:"heating_circuit",types:null,picks:[N("SupplyHCTemp/value"),N("SupplyHCSetTemp/value"),{any:["OutsideTemp/value"],elsewhere:!0},{any:["MixerPump/value"],onoff:!0}]}],Ar=s=>s.split("/").slice(1).join("/"),Kt=["manager","system","room"];function zr(s,r,t,e,n=()=>!0){let i=r.devices.find(d=>d.id===t);if(!i||s.types&&!s.types.includes(i.type))return[];let o=e(i),l=[],c=0;for(let d of s.picks){let h=g=>d.any.includes(Ar(g.key))&&(!d.onoff||g.onoff),p=d.any.map(g=>o.find(b=>h(b)&&Ar(b.key)===g)).find(Boolean);if(p&&!d.elsewhere)c+=1;else if(!p&&d.elsewhere){let g=w=>(Kt.indexOf(w.type)+Kt.length+1)%(Kt.length+1),b=r.devices.filter(w=>w.id!==t).sort((w,y)=>g(w)-g(y));for(let w of b)if(p=e(w).find(y=>h(y)&&n(y)),p)break}p&&!l.includes(p.key)&&l.push(p.key)}return c?l:[]}var Cr=new Set(["\xB0C","\xB0F","K"]),zs=new Set(["bar","mbar","Pa","hPa","kPa","psi"]);function Cs(s,r){if(s.onoff)return{band:"lane"};let t=s.unit??"";return zs.has(t)?{band:"pressure",unit:t}:Cr.has(t)?{band:"main",side:"left"}:{band:"main",side:r?"right":"left"}}function Dr(s){let r=s.some(n=>!n.onoff&&Cr.has(n.unit??"")),t={},e=[];for(let n of s){let i=Cs(n,r);t[n.key]=i,i.band==="pressure"&&!e.includes(i.unit)&&e.push(i.unit)}return{places:t,pressures:e}}function Ut(s,r,t=5){if(!Number.isFinite(s)||!Number.isFinite(r))return{min:0,max:1,ticks:[0,1]};if(r<s&&([s,r]=[r,s]),r===s){let d=Math.abs(s)>1?Math.abs(s)*.1:1;s-=d,r+=d}let e=(r-s)/Math.max(1,t),n=10**Math.floor(Math.log10(e)),i=[1,2,2.5,5,10].map(d=>d*n).find(d=>d>=e)??10*n,o=Math.floor(s/i)*i,l=Math.ceil(r/i)*i,c=[];for(let d=o;d<=l+i/1e6;d+=i)c.push(Number(d.toFixed(10)));return{min:o,max:l,ticks:c}}function Mr(s,r){return r.absent!==null&&Math.abs(s-r.absent)<.05?!0:r.absent_below!==null&&s<r.absent_below}function Gt(s,r){let t=[];for(let e of s??[]){let n=e.lu??e.lc;if(n===void 0)continue;let i=null;if(r.onoff)i=e.s==="on"?1:e.s==="off"?0:null;else if(e.s!==""){let o=Number(e.s);i=Number.isFinite(o)&&!Mr(o,r)?o:null}t.push([n,i])}return Zt(t)}function Pr(s,r,t=3600){let e=[],n;for(let i of s??[]){let o=(typeof i.start=="number"?i.start:Date.parse(i.start))/1e3;if(!Number.isFinite(o))continue;n!==void 0&&o-n>t*1.5&&e.push([n+t,null]);let l=i.mean??i.state??null,c=l===null||!Number.isFinite(l)||Mr(l,r)?null:Math.round(l*1e3)/1e3;e.push([o,c]),n=o}return n!==void 0&&e.push([n+t,null]),Zt(e)}function Hr(s,r,t){if(!r.length)return s;let e=s.filter(([i])=>i<t),n=Be(r,t);return Zt([...e,...n===null&&!r.some(([i])=>i<=t)?[]:[[t,n]],...r.filter(([i])=>i>t)])}function Zt(s){let r=s.map((e,n)=>[e,n]).sort((e,n)=>e[0][0]-n[0][0]||e[1]-n[1]),t=[];for(let[e]of r)if(t.length&&t[t.length-1][0]===e[0])t[t.length-1]=e;else{if(t.length&&e[1]===null&&t[t.length-1][1]===null)continue;t.push(e)}return t}function Be(s,r){let t=0,e=s.length-1,n=-1;for(;t<=e;){let i=t+e>>1;s[i][0]<=r?(n=i,t=i+1):e=i-1}return n<0?null:s[n][1]}function Jt(s,r,t){let e=[],n=r;for(let[i,o]of s){if(i>=t)break;o===null?n===null&&(n=Math.max(i,r)):n!==null&&(i>n&&e.push([n,i]),n=null)}return n!==null&&t>n&&e.push([n,t]),e}function Nr(s,r,t){let e=[],n=null;for(let[i,o]of s){let l=Math.min(Math.max(i,r),t);o===1&&n===null?n=l:o!==1&&n!==null&&(l>n&&e.push([n,l]),n=null)}return n!==null&&t>n&&e.push([n,t]),e}function Or(s,r,t,e,n){if(t<=r)return"";let i=y=>(Math.min(Math.max(y,r),t)-r)/(t-r)*e,o=y=>Math.round(y*10)/10,l=s.findIndex(([y])=>y>r),c=l<0?[]:s.slice(l).filter(([y])=>y<t),d=l===0?void 0:s[(l<0?s.length:l)-1],h=d?[[r,d[1]],...c]:c,p=h.length>e*2?Ds(h,r,t,e):h,g="",b=!1,w=0;for(let[y,v]of p){if(v===null){b&&(g+=`H${o(i(y))}`),b=!1;continue}let k=o(n(v));b?g+=`H${o(i(y))}${k===w?"":`V${k}`}`:g+=`M${o(i(y))},${k}`,b=!0,w=k}return b&&(g+=`H${o(e)}`),g}function Ds(s,r,t,e){let n=(t-r)/e,i=[],o=-1,l=[],c=()=>{if(!l.length)return;let d=l.filter(h=>h[1]!==null);if(d.length===l.length&&d.length>4){let h=d.reduce((b,w)=>w[1]<b[1]?w:b),p=d.reduce((b,w)=>w[1]>b[1]?w:b),g=new Set([d[0],h,p,d[d.length-1]]);i.push(...l.filter(b=>g.has(b)))}else i.push(...l);l=[]};for(let d of s){let h=Math.floor((d[0]-r)/n);h!==o&&(c(),o=h),l.push(d)}return c(),i}function Lr(s,r,t){let e=1/0,n=-1/0,i=Be(s,r);i!==null&&(e=n=i);for(let[o,l]of s)o<=r||o>=t||l===null||(l<e&&(e=l),l>n&&(n=l));return e<=n?[e,n]:null}function Fr(s){if(!s.length)return[];let r=s[0];for(let t of s.slice(1)){let e=[];for(let[n,i]of r)for(let[o,l]of t){let c=Math.max(n,o),d=Math.min(i,l);d>c&&e.push([c,d])}r=e}return r}function Wr(s,r,t=8,e=0){let n=[60,300,600,900,1800,3600,7200,10800,21600,43200,86400,172800,604800],i=n.find(c=>(r-s)/c<=t)??n[n.length-1],o=[],l=typeof e=="number"?()=>e:e;for(let c=Math.floor((s+l(s))/i)*i;;c+=i){let d=c-l(c-l(s)),h=c-l(d);if(h>r)break;h>=s&&h!==o[o.length-1]&&o.push(h)}return{ticks:o,step:i}}var Yt=["1h","6h","24h","7d","custom"],Ms={"1h":1,"6h":6,"24h":24,"7d":168},Br=2*86400;function Xt(s,r,t,e){if(s!=="custom")return[r-Ms[s]*3600,r];if(t===void 0||e===void 0||!Number.isFinite(t)||!Number.isFinite(e))return null;let n=Math.min(e,r);return n>t?[t,n]:null}var qr=s=>`weishaupt-logger:${s}`;function Ir(s,r){try{let t=JSON.parse(s?.getItem(qr(r))??"null");if(!t||typeof t.device!="string"||!Array.isArray(t.keys))return;let e=o=>Array.isArray(o)?o.filter(l=>typeof l=="string"):[],n=Yt.includes(t.period)?t.period:"24h",i=o=>typeof o=="number"&&Number.isFinite(o)?o:void 0;return{device:t.device,keys:e(t.keys),hidden:e(t.hidden),period:n,from:i(t.from),to:i(t.to)}}catch{return}}function Vr(s,r,t){try{s?.setItem(qr(r),JSON.stringify(t))}catch{}}function Kr(s,r,t){let e=r.devices.filter(l=>t(l).length),n=e.find(l=>l.id===s?.device)??e[0];if(!n)return{device:"",keys:[],hidden:[],period:s?.period??"24h"};let i=new Set(r.devices.flatMap(l=>t(l).map(c=>c.key))),o=n.id===s?.device?s.keys.filter(l=>i.has(l)):[];return{device:n.id,keys:o,hidden:(s?.hidden??[]).filter(l=>o.includes(l)),period:s?.period??"24h",from:s?.from,to:s?.to}}function Qt(s){let r=new Date(s*1e3),t=e=>String(e).padStart(2,"0");return`${r.getFullYear()}-${t(r.getMonth()+1)}-${t(r.getDate())} ${t(r.getHours())}:${t(r.getMinutes())}:${t(r.getSeconds())}`}function Ur(s,r,t,e,n=Qt){let i=new Set([r]);for(let d of s)for(let[h]of d.points)h>r&&h<=t&&i.add(h);let o=[...i].sort((d,h)=>d-h),l=[a(e,"logger_time"),...s.map(d=>{let h=d.onoff?a(e,"logger_onoff_unit"):d.unit??"",p=d.hourly?`, ${a(e,"logger_hourly_mean")}`:"";return h||p?`${d.label} (${h}${h?p:p.slice(2)})`:d.label})],c=o.map(d=>[n(d),...s.map(h=>{let p=Be(h.points,d);return p===null?"":String(p)})]);return Ct([l,...c],e)}function Gr(s,r,t,e){let n=x(s.label,e);if(s.device===t)return n;let i=r.devices.find(o=>o.id===s.device);return i?`${x(i.label,e)}: ${n}`:n}var Se=1e3,B=76,Ps=56,ie=Se-B-Ps,ot=24,Zr=280,Jr=80,fe=20,Yr=28,Hs=22;function Ns(s,r,t){let{places:e,pressures:n}=Dr(s),i=p=>{if(!p.length)return;let g=p.map(w=>Lr(w.points,r,t)).filter(w=>w!==null);return{scale:g.length?Ut(Math.min(...g.map(w=>w[0])),Math.max(...g.map(w=>w[1]))):Ut(0,1),units:[...new Set(p.map(w=>w.unit??""))].filter(Boolean),series:p}},o=p=>e[p.key],l=[],c=ot,d=s.filter(p=>o(p).band==="main");d.length&&(l.push({kind:"main",top:c,height:Zr,left:i(d.filter(p=>o(p).side==="left")),right:i(d.filter(p=>o(p).side==="right"))}),c+=Zr+Yr);for(let p of n){let g=s.filter(b=>{let w=o(b);return w.band==="pressure"&&w.unit===p});l.push({kind:"pressure",unit:p,top:c,height:Jr,left:i(g)}),c+=Jr+Yr}let h=s.filter(p=>o(p).band==="lane").map((p,g)=>({series:p,top:c+g*fe}));return c+=h.length*fe,h.length&&(c+=4),{bands:l,lanes:h,axisTop:c,height:c+Hs}}var qe=(s,r,t)=>B+(Math.min(Math.max(s,r),t)-r)/(t-r)*ie;function Xr(s){let{shown:r,start:t,end:e}=s,n=Ns(r,t,e),{bands:i,lanes:o,axisTop:l,height:c}=n,d=v=>qe(v,t,e),{ticks:h,step:p}=Wr(t,e,8,s.offset),g=(v,k,C,j)=>M`<rect class="gap" x=${d(v)} y=${C} width=${Math.max(.5,d(k)-d(v))} height=${j}
      fill="url(#logger-gap)"><title>${s.gapText}</title></rect>`,b=v=>{let k=S=>$=>v.top+v.height-($-S.min)/(S.max-S.min||1)*v.height,C=[...v.left?.series??[],...v.right?.series??[]],j=Fr(C.map(S=>Jt(S.points,t,e))),H=v.left??v.right,A=k(H.scale),E=(S,$)=>{let z=k(S.scale),q=$?"start":"end",Y=$?B+ie+6:B-6;return M`${S.scale.ticks.map(K=>M`<text x=${Y} y=${z(K)+4} text-anchor=${q}>${s.valueText(K)}</text>`)}
        <text class="unit" x=${$?Se-2:B-6} y=${v.top-8} text-anchor="end">${S.units.join(", ")}</text>`},D=S=>S?S.series.map($=>{let z=Or($.points,t,e,ie,k(S.scale));return z?M`<path class="series" transform=${`translate(${B},0)`} d=${z} stroke=${$.color}></path>`:_}):_;return M`<g class="band">
      <g class="grid">${H.scale.ticks.map(S=>M`<line x1=${B} x2=${B+ie} y1=${A(S)} y2=${A(S)}></line>`)}</g>
      ${j.map(([S,$])=>g(S,$,v.top,v.height))}
      ${v.left?E(v.left,!1):_}
      ${v.right?E(v.right,!0):_}
      ${D(v.left)}${D(v.right)}
      <rect class="frame" x=${B} y=${v.top} width=${ie} height=${v.height}></rect>
    </g>`},w=({series:v,top:k})=>M`<g class="lane">
    <text class="lane-name" x=${B-6} y=${k+fe/2+4} text-anchor="end">${v.name.length>10?`${v.name.slice(0,9)}\u2026`:v.name}<title>${v.name}</title></text>
    <line class="base" x1=${B} x2=${B+ie} y1=${k+fe-3} y2=${k+fe-3}></line>
    ${Jt(v.points,t,e).map(([C,j])=>g(C,j,k+2,fe-4))}
    ${Nr(v.points,t,e).map(([C,j])=>M`<rect class="on" x=${d(C)} y=${k+3}
      width=${Math.max(1,d(j)-d(C))} height=${fe-6} fill=${v.color}><title>${v.name}: ${s.onText}</title></rect>`)}
  </g>`;return{body:M`
    <defs><pattern id="logger-gap" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="6"></line></pattern></defs>
    ${i.map(b)}
    ${o.map(w)}
    <g class="time">
      ${h.map(v=>M`<line x1=${d(v)} x2=${d(v)} y1=${ot} y2=${l}></line>
        <text x=${d(v)} y=${l+15} text-anchor="middle">${s.tickText(v,p)}</text>`)}
    </g>`,height:c,axisTop:l}}var Os="__all__",at="__definitions__",Ee="__overview__",Ie="__journal__",Ve="__snapshots__",Ls=20,J="__now__",Fs=500,lt="__faults__",Ke="__logger__",es=["#4e79a7","#f28e2b","#e15759","#76b7b2","#59a14f","#edc948","#b07aa1","#ff9da7","#9c755f","#86bcb6","#d37295","#a0cbe8"];function en(s,r,t){let e=s.find(n=>n.id===r)?.parent??"";for(;e;){if(e===t)return!0;e=s.find(n=>n.id===e)?.parent??""}return!1}var tn="programs",Ue=class extends ee{constructor(){super();this._historyAt={};this._loggerRequest=0;this._snapshotCache={};this._subscription=0;this._offset=0;this._of=t=>jr(t,this.hass);this._usable=t=>{let e=this.hass.states[t.entity_id]?.state;if(t.onoff)return e==="on"||e==="off";let n=Number(e);return e!==void 0&&e!==""&&Number.isFinite(n)&&!(t.absent!==null&&Math.abs(n-t.absent)<.05)&&!(t.absent_below!==null&&n<t.absent_below)};this._readings={},this._history={},this._snapshotName="",this._programs={},this._available=!0,this._tick=0,this._queued={},this._reloading=!1,this._draft="",this._rowResult={},this._busy=!1,this._weekDraft={},this._weekResult={},this._reads={},this._pending={},this._hideZeroFaults=!0,this._query="",this._filter="all",this._codeSort="",this._dragError={},this._folds={},this._navOpen=!1,this._moreOpen=!1}get _lang(){return kt(this.hass?.language)}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>{this._tick+=1,this.hass&&this._loadInstallations()},3e4),this._entryId&&this._subscribe(this._entryId).catch(()=>this._retry(this._entryId))}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer),this._stopLive()}willUpdate(t){t.has("hass")&&this.hass&&this._installations===void 0&&!this._loading&&(this._loading="installations",this._loadInstallations());let e=this._pageDevice();(t.has("_device")||t.has("_menu"))&&e&&!this._folds[e]&&(this._folds={...this._folds,[e]:!0})}_pageDevice(){return this._menu&&![Ee,Ie,Ve,Ke,at].includes(this._menu)?this._device:void 0}async _loadInstallations(){try{let t=await this.hass.callWS({type:"weishaupt/panel/installations"}),e=this._installations?.find(n=>n.entry_id===this._entryId);e&&!t.some(n=>n.entry_id===e.entry_id)&&t.push(e),JSON.stringify(t)!==JSON.stringify(this._installations)&&(this._installations=t),this._error=void 0,!this._entryId&&t.length&&this._select(t[0].entry_id)}catch(t){this._installations===void 0&&(this._error=t.message)}}updated(t){(t.has("_menu")||t.has("_tree"))&&this._menu===Ie&&this._loadJournal(),t.has("_menu")&&this._menu===Ve&&this._loadSnapshots(),(t.has("_menu")||t.has("_device")||t.has("_tree"))&&this._loadHistory(),this._menu===Ke&&this._tree&&["_menu","_logger","_tree","_tick"].some(e=>t.has(e))&&this._loadLogger(),t.has("_dialog")&&this._dialog?this.renderRoot.querySelector(".dialog button.cancel")?.focus():t.has("_editing")&&this._editing&&this.renderRoot.querySelector("form.edit input, form.edit select")?.focus(),this._returnFocus(t)}_returnFocus(t){if(this._editing||this._dialog){this._focusBack=void 0;return}let e=t.get("_dialog");if(this._focusBack=e?.target??t.get("_editing")??this._focusBack,!this._focusBack)return;if(this.renderRoot.activeElement){this._focusBack=void 0;return}let n=Array.from(this.renderRoot.querySelectorAll("button[data-edit]")).find(i=>i.dataset.edit===this._focusBack);n?.disabled||(n?.focus(),this._focusBack=void 0)}async _select(t,e=!1){this._entryId=t,e||(this._reloading=!1,this._tree=void 0,this._device=void 0,this._menu=void 0,Object.assign(this,Zn()),this._folds=Vt(this._storage(),t)),this._readings={},this._history={},this._historyAt={},this._programs={},this._queued={};try{let n=await this.hass.callWS({type:"weishaupt/panel/tree",entry_id:t});if(this._entryId!==t)return;this._tree=n,this._loadFaults(0),n.devices.some(i=>i.id===this._device)||(this._device=n.devices[0]?.id,this._menu=n.devices[0]?.menus[0]?.id),e||(this._menu=Ee),await this._subscribe(t)}catch(n){if(this._entryId!==t)return;if(e)throw n;this._retry(t)}}_retry(t,e=0){this._reloading=!0,window.setTimeout(()=>{this._entryId!==t||!this.isConnected||this._select(t,!0).then(()=>{this._entryId===t&&(this._reloading=!1)},()=>this._retry(t,e+1))},e<15?2e3:1e4)}_loadFaults(t){window.clearTimeout(this._faultTimer),this._faultTimer=window.setTimeout(async()=>{let e=this._entryId;if(e)try{let n=await this.hass.callWS({type:"weishaupt/panel/faults",entry_id:e});this._entryId===e&&(this._faults=n)}catch{}},t)}async _readFaults(t){let e=await this.hass.callWS({type:"weishaupt/panel/read_faults",entry_id:this._entryId,device:t});this._queued={...this._queued,[`faults:${t}`]:e}}_report(){let t=this._tree,e=this._lang,n=Oe(t,this._readings,e),i=new Date().toLocaleString(re(e)),o=Pn(n,e,{title:a(e,"report_title"),subtitle:a(e,"report_subtitle",{date:i,version:t.definitions.version})}),l=window.open("","_blank");if(!l){this._rowResult={...this._rowResult,__report__:{text:a(e,"report_blocked"),error:!0}};return}l.document.open(),l.document.write(o),l.document.close(),l.focus(),l.print()}_csv(){let t=this._tree,e=this._lang,n=new Blob([Mn(Oe(t,this._readings,e),e)],{type:"text/csv;charset=utf-8"}),i=document.createElement("a");i.href=URL.createObjectURL(n),i.download=`weishaupt-settings-${new Date().toISOString().slice(0,10)}.csv`,i.click(),window.setTimeout(()=>URL.revokeObjectURL(i.href),1e3)}_faultsView(t){let e=this._lang,n=this._queued[`faults:${t.device}`],i=o=>o==null?"-":String(o);return u`<h2>${x(t.label,e)} — ${a(e,"faults")}</h2>
      ${t.not_listened?u`<p class="secondary">${a(e,"faults_unread",{n:t.not_listened})}</p>
            ${n?.job?u`<p class="secondary" role="status">${Mt(n.job,e)}</p>
                  ${this._notRead(n.job)}`:n!==void 0?u`<p class="secondary" role="status">${Dt(n,e)}</p>`:t.to_read===0||t.unread===0?u`<p class="secondary">${a(e,"faults_read_once")}</p>`:u`<p>
                    <button class="link" @click=${()=>this._readFaults(t.device)}>${a(e,"read_now")}</button>
                    <span class="secondary"
                      >${a(e,"read_cost",{n:t.to_read,s:Math.round(t.to_read*2.2)})}</span
                    >
                  </p>`}`:_}
      ${t.history?u`<h3>${a(e,"fault_history")}</h3>
            ${t.history.entries===null?u`<p class="secondary">${a(e,"day_unread")}</p>`:t.history.entries.length===0?u`<p class="secondary">${a(e,"fault_none")}</p>`:u`${t.history.ordered?_:u`<p class="secondary">${a(e,"fault_unordered")}</p>`}
                    <div class="scroll">
                      <table class="stack" role="table">
                        <thead role="rowgroup">
                          <tr role="row">
                            <th scope="col" role="columnheader">${a(e,"fault_code")}</th>
                            <th scope="col" role="columnheader">${a(e,"fault_text")}</th>
                            <th scope="col" role="columnheader">${a(e,"fault_values")}</th>
                            <th scope="col" role="columnheader">${a(e,"fault_slot")}</th>
                          </tr>
                        </thead>
                        <tbody role="rowgroup">
                          ${t.history.entries.map(o=>u`<tr role="row">
                              <th role="rowheader" scope="row" class="nowrap" data-label=${a(e,"fault_code")}>${o.code}</th>
                              <td role="cell" data-label=${a(e,"fault_text")}>${x(o.text,e)||"-"}</td>
                              <td role="cell" class="secondary" data-label=${a(e,"fault_values")}>
                                ${o.values.map(l=>`${x(l.label,e)} ${l.value_labels?x(l.value_labels,e):l.value===null?"-":`${At(l.value,e)}${l.unit?` ${l.unit}`:""}`}`).join(" \xB7 ")}
                              </td>
                              <td role="cell" data-label=${a(e,"fault_slot")}>${o.slot}</td>
                            </tr>`)}
                        </tbody>
                      </table>
                    </div>
                    <p class="secondary">${a(e,"fault_no_time")}</p>`}`:_}
      ${t.counters?(()=>{let o=t.counters.filter(c=>c.count===0).length,l=this._hideZeroFaults?t.counters.filter(c=>c.count!==0):t.counters;return t.counters.length&&t.counters.every(c=>c.count===null)?u`<h3>${a(e,"fault_counters")}</h3><p class="secondary">${a(e,"day_unread")}</p>`:u`<h3>${a(e,"fault_counters")}</h3>
              ${o>0?u`<label class="inline-check secondary">
                    <input
                      type="checkbox"
                      .checked=${this._hideZeroFaults}
                      @change=${c=>this._hideZeroFaults=c.target.checked}
                    />
                    ${a(e,"fault_hide_zero",{n:o})}
                  </label>`:_}
              ${l.length===0?u`<p class="secondary">${a(e,"fault_all_zero")}</p>`:u`<div class="scroll">
                    <table>
                      <thead>
                        <tr>
                          <th scope="col">${a(e,"fault_number")}</th>
                          <th scope="col">${a(e,"fault_count")}</th>
                          <th scope="col">${a(e,"fault_text")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${l.map(c=>u`<tr>
                            <th scope="row">${c.number}</th>
                            <td class=${c.count?"num":"secondary num"}>
                              ${c.count===null?a(e,"day_unread"):c.count}
                            </td>
                            <td>${x(c.text,e)||"-"}</td>
                          </tr>`)}
                      </tbody>
                    </table>
                  </div>`}`})():_}
      ${t.log?u`<h3>${a(e,"fault_log")}</h3>
            <p>
              ${t.log.entry?a(e,"fault_log_fields",{id:i(t.log.entry.id),code:Fn(t.log.entry.code,t.log.entry.fault,e),type:i(t.log.entry.type),device:i(t.log.entry.device),time:i(t.log.entry.time)}):a(e,"day_unread")}
            </p>
            <p class="secondary">${a(e,"fault_log_hint")}</p>`:_}`}async _readProgram(t){if(!this._entryId)return;let e=await this.hass.callWS({type:"weishaupt/panel/read_program",entry_id:this._entryId,program:t});this._queued={...this._queued,[t]:e}}async _subscribe(t){this._stopLive();let e=this._subscription,n=await this.hass.connection.subscribeMessage(i=>{e===this._subscription&&this._live(i)},{type:"weishaupt/panel/subscribe",entry_id:t});e===this._subscription?this._unsubscribe=n:n()}_stopLive(){this._subscription+=1,this._unsubscribe?.(),this._unsubscribe=void 0}_live(t){if(this._offset=Date.now()/1e3-t.now,t.reloaded){this._unsubscribe=void 0,this._reads=Object.fromEntries(Object.entries(this._reads).map(([e,n])=>[e,n.job&&!n.job.ended?{...n,reloaded:!0}:n])),this._entryId&&this._retry(this._entryId);return}if(t.available!==void 0&&(this._available=t.available),t.readings){this._readings={...this._readings,...t.readings};let e=new Set((this._faults??[]).flatMap(n=>n.keys));Object.keys(t.readings).some(n=>e.has(n))&&this._loadFaults(1e3)}if(t.programs&&(this._programs={...this._programs,...t.programs}),t.jobs){let e=t.jobs;this._reads=Object.fromEntries(Object.entries(this._reads).map(([n,i])=>[n,i.job&&e[i.job.id]?{...i,job:e[i.job.id]}:i])),this._queued=Object.fromEntries(Object.entries(this._queued).map(([n,i])=>[n,i.job&&e[i.job.id]?{...i,job:e[i.job.id]}:i]))}}_scope(t,e){return t?e?`${t}|${e}`:t:Os}async _readCall(t,e){let n=this._reads[t]??{},i={type:"weishaupt/panel/read_rows",entry_id:this._entryId,start:e};n.device&&(i.device=n.device),n.menu&&(i.menu=n.menu);try{let o=await this.hass.callWS(i);this._reads={...this._reads,[t]:e?{...n,price:void 0,job:o.job}:{...n,price:o}}}catch(o){this._reads={...this._reads,[t]:{...n,error:o.message}}}}_price(t,e){let n=this._scope(t,e);this._reads={...this._reads,[n]:{device:t,menu:e}},this._readCall(n,!1)}async _stopRead(t){let e=this._reads[t];if(e?.job)try{let n=await this.hass.callWS({type:"weishaupt/panel/stop_read",entry_id:this._entryId,job:e.job.id});this._reads={...this._reads,[t]:{...e,job:n}}}catch(n){this._reads={...this._reads,[t]:{...e,error:n.message}}}}_notRead(t){let e=Ln(t,n=>this._rowLabel(n),this._lang);return e.length?u`<div class="read-bar not-read" role="status">
      ${t.not_read?u`<strong>${a(this._lang,"bridge_not_read")}</strong>`:_}
      <ul>${e.map(n=>u`<li>${n}</li>`)}</ul>
    </div>`:_}_rowLabel(t){for(let e of this._tree?.devices??[]){let n=e.rows.find(i=>i.messages.includes(t));if(n)return`${x(e.label,this._lang)} \u2014 ${x(n.label,this._lang)}`}}_dismissRead(t){let e={...this._reads};delete e[t],this._reads=e}_readBar(t,e){let n=this._lang,i=this._scope(t,e),o=this._reads[i],l=a(n,t?e?"read_scope_menu":"read_scope_device":"read_scope_all");if(!o)return u`<p class="read-bar"><button class="link" @click=${()=>this._price(t,e)}>${l}</button></p>`;let c=u`<button class="link" @click=${()=>this._dismissRead(i)}>${a(n,"dismiss")}</button>`;if(o.error)return u`<p class="read-bar error" role="alert">${o.error} ${c}</p>`;if(o.job){let d=!o.job.ended&&!o.reloaded;return u`<p class="read-bar" role="status">
          ${o.reloaded?a(n,"job_reload"):Mt(o.job,n)}
          ${d&&o.job.total?u`<progress max=${o.job.total} value=${o.job.done}></progress>`:_}
          ${d?u`<button class="link" @click=${()=>this._stopRead(i)}>${a(n,"read_stop")}</button>`:c}
        </p>
        ${o.reloaded?_:this._notRead(o.job)}`}return o.price?u`<p class="read-bar">
      <strong>${l}</strong> ${On(o.price,n)}
      <span class="secondary">${a(n,this._tree?.ebusd.bridge?"bridge_scope_hint":"read_scope_hint")}</span>
      ${o.price.queued?u`<button class="primary" @click=${()=>this._readCall(i,!0)}>${a(n,"read_start")}</button>`:_}
      ${c}
    </p>`:u`<p class="read-bar secondary">${a(n,"loading")}</p>`}_follows(){return(this._tree?.devices??[]).flatMap(t=>[...t.rows.map(e=>e.follow),...t.programs.map(e=>e.follow)]).filter(t=>!!t)}_followed(t){return this._pending[t.entity_id]??t.enabled}_toggle(t,e){this._pending=nt(this._pending,[t],e),this._followNote=void 0}_followCell(t,e=!0,n=""){let i=this._lang;if(!t)return _;if(t.blocked)return u`<span class="secondary">${a(i,"follow_blocked")}</span>`;let o=this._pending[t.entity_id]!==void 0,l=n?`${a(i,"follow")} \u2014 ${n}`:a(i,"follow");return u`<label class=${o?"follow changed":"follow"}>
      <input type="checkbox" aria-label=${l} .checked=${this._followed(t)}
        @change=${c=>this._toggle(t,c.target.checked)} />
      ${e?a(i,"follow"):_}
    </label>`}_followBar(){let t=this._lang,e=Pt(this._pending,this._follows()),n=e.enable.length+e.disable.length;return n?u`<div class="message follow-bar" role="status">
      <p>${a(t,"follow_pending",{n,enable:e.enable.length,disable:e.disable.length})}</p>
      ${e.enable.length?u`<p class="secondary">${a(t,"follow_reload",{s:30})}</p>`:_}
      ${e.defaultsOff?u`<p class="warning">${a(t,"follow_defaults_off",{n:e.defaultsOff})}</p>`:_}
      <details class="follow-details">
        <summary>${a(t,"follow_details",{n})}</summary>
        <ul>
          ${e.enable.map(i=>u`<li><code>+ ${i}</code></li>`)}
          ${e.disable.map(i=>u`<li><code>− ${i}</code></li>`)}
        </ul>
      </details>
      <button class="primary" ?disabled=${this._busy} @click=${()=>this._applyFollow()}>${a(t,"follow_apply")}</button>
      <button class="link" @click=${()=>this._pending={}}>${a(t,"follow_discard")}</button>
    </div>`:this._followNote?u`<div class=${this._followNote.error?"message error":"message"} role="status">
            ${this._followNote.text}
            <button class="ghost" type="button" aria-label=${a(t,"dismiss")} @click=${()=>this._followNote=void 0}>
              ×
            </button>
          </div>`:_}async _applyFollow(){let t=this._lang,e=Pt(this._pending,this._follows());this._busy=!0;try{let n=await this.hass.callWS({type:"weishaupt/panel/follow",entry_id:this._entryId,enable:e.enable,disable:e.disable});this._pending={};let i=[a(t,"follow_done",{enabled:n.enabled.length,disabled:n.disabled.length})];n.refused.length&&i.push(a(t,"follow_refused",{n:n.refused.length})),n.reload&&i.push(a(t,"follow_reload_soon",{s:n.reload_after})),this._followNote={text:i.join(" "),error:n.refused.length>0},this._entryId&&await this._select(this._entryId,!0)}catch(n){this._followNote={text:n.message,error:!0}}finally{this._busy=!1}}_open(t){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:t},bubbles:!0,composed:!0}))}_age(t){return An(Date.now()/1e3-this._offset-t.when,this._lang)}render(){let t=vr(this.hass,this.narrow);return u`${t?this._toolbar():_}${this._content(!t)}`}_toolbar(){return u`<div class="toolbar">
      <button type="button" class="menu-button" aria-label=${a(this._lang,"menu")} @click=${()=>this._toggleMenu()}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path fill="currentColor" d="M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z" />
        </svg>
      </button>
      <h1>${a(this._lang,"title")}</h1>
    </div>`}_toggleMenu(){this.dispatchEvent(new CustomEvent("hass-toggle-menu",{detail:{},bubbles:!0,composed:!0}))}_content(t){let e=this._lang;return this._error?u`<div class="message error" role="alert">${this._error}</div>`:this._installations===void 0?u`<div class="message">${a(e,"loading")}</div>`:this._installations.length?u`
      <header>
        ${t?u`<h1>${a(e,"title")}</h1>`:_}
        ${this._installations.length>1?u`<label
              >${a(e,"installation")}
              <select @change=${n=>this._select(n.target.value)}>
                ${this._installations.map(n=>u`<option value=${n.entry_id} ?selected=${n.entry_id===this._entryId}>${n.title}</option>`)}
              </select></label
            >`:_}
        ${this._clock()}
        ${this._writesPill()}
        ${this.narrow?u`<button type="button" class="more" aria-label=${a(e,"more_actions")} title=${a(e,"more_actions")}
              aria-expanded=${this._moreOpen?"true":"false"} aria-controls="more-actions"
              @click=${()=>this._moreOpen=!this._moreOpen}>
              <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                <path fill="currentColor" d="M12,16A2,2 0 1,1 12,20A2,2 0 1,1 12,16M12,10A2,2 0 1,1 12,14A2,2 0 1,1 12,10M12,4A2,2 0 1,1 12,8A2,2 0 1,1 12,4Z" />
              </svg>
            </button>
            <div id="more-actions" class="more-actions" ?hidden=${!this._moreOpen}
              @keydown=${n=>{n.key==="Escape"&&(this._moreOpen=!1,this.renderRoot.querySelector("button.more")?.focus())}}>${this._actions()}</div>`:this._actions()}
        ${["__report__","__clock__"].map(n=>{let i=this._rowResult[n];return i?u`<span class=${i.error?"error":"secondary"} role=${n==="__report__"?"alert":"status"}>
                ${i.text}
                <button class="ghost" type="button" aria-label=${a(e,"dismiss")} @click=${()=>this._dismissRowResult(n)}>×</button>
              </span>`:_})}
        ${this.narrow?_:this._optionsLink()}
      </header>
      ${this._tree?this._faultBanner(this._tree):_}
      ${this._available?_:u`<div class="message warning" role="status">${a(e,this._tree?.ebusd.bridge?"bridge_offline":"unavailable")}</div>`}
      ${this._reloading?u`<div class="message" role="status">${a(e,"reloading")}</div>`:_}
      ${this._tree?u`<div class="top-tools">${this._searchBar()}${this._readBar()}</div>`:_}
      ${this._followBar()}
      ${this._tree?this._body(this._tree):u`<div class="message">${a(e,"loading")}</div>`}
      ${this._dialog?this._confirmDialog(this._dialog.answer):_}
    `:u`<div class="message">${a(e,"no_installation")}</div>`}_actions(){let t=this._lang;return u`${this._tree?u`<button class="link" @click=${()=>this._report()}>${a(t,"report")}</button>
            <button class="link" @click=${()=>this._csv()}>${a(t,"export_csv")}</button>`:_}
      ${this._tree?.writes?.clock_writable?u`<button class="link" data-edit="__clock__" ?disabled=${this._busy} @click=${()=>this._setClock()}>
            ${a(t,"set_clock")}
          </button>`:_}
      ${this.narrow?this._optionsLink():_}`}async _call(t){this._busy=!0;try{let e=await this.hass.callWS({...t,entry_id:this._entryId,language:this._lang});return e.guard&&this._tree?.writes&&(this._tree={...this._tree,writes:{...this._tree.writes,...e.guard}}),e}catch(e){let n=e,i=!n?.code||n.code==="connection_lost"||/connection/i.test(n.message??"");return{status:"refused",code:i?"interrupted":n.code,message:i?a(this._lang,"interrupted"):n.message||n.code}}finally{this._busy=!1}}_switchOn(){let t=this._tree?.writes;if(!t)return!1;let e=t.switch_entity_id?this.hass.states[t.switch_entity_id]:void 0;return e?e.state==="on":t.switch}_writesPill(){let t=this._tree?.writes;if(!t)return _;let e=this._lang,n=this._switchOn(),i=t.switch_entity_id?this.hass.states[t.switch_entity_id]:void 0,o=typeof i?.attributes.writes_last_hour=="number"?i.attributes.writes_last_hour:t.writes_last_hour,l=typeof i?.attributes.max_writes_per_hour=="number"?i.attributes.max_writes_per_hour:t.max_per_hour,c=n?a(e,"writes_pill_on",{n:o,max:l}):a(e,"writes_pill_off");return t.switch_entity_id?u`<button class="writes-pill ${n?"on":"off"}" @click=${()=>this._open(t.switch_entity_id)}>
        ${c}
      </button>`:u`<span class="writes-pill ${n?"on":"off"}">${c}</span>`}_switchOffHint(){let t=this._lang,e=this._tree?.writes?.switch_entity_id;return u`<div class="error">
      ${a(t,"switch_off_hint")}
      ${e?u` <button class="link" type="button" @click=${()=>this._open(e)}>${a(t,"open_switch")}</button>`:_}
    </div>`}_resultText(t){let e=this._lang;return t.status==="refused"?{text:a(e,"not_written",{message:t.message??""}),error:!0}:t.kind==="clock"||t.requested!==void 0?{text:a(e,"clock_sent",{requested:t.requested??"",frame:t.frame??"",result:t.result_text??t.result??""}),error:t.result!=="sent"}:{text:a(e,"written_line",{before:t.before??"-",after:t.after??"",frame:t.frame?` (${t.frame})`:"",result:t.result_text??t.result??""}),error:t.result!=="ok"&&t.result!=="unchanged"}}_writing(t){this._rowResult={...this._rowResult,[t]:{text:a(this._lang,"writing"),error:!1}}}async _writeRow(t){let e=t.writable,n=Number(this._draft);this._writing(t.key);let i=await this._call({type:"weishaupt/panel/write",key:e.key,value:n});this._handle(i,t.key),i.status!=="refused"&&(this._editing=void 0)}_handle(t,e){if(t.status==="confirm"){this._dialog={answer:t,target:e};return}this._rowResult={...this._rowResult,[e]:this._resultText(t)}}async _setClock(){this._writing("__clock__"),this._handle(await this._call({type:"weishaupt/panel/clock"}),"__clock__")}async _confirmed(){let t=this._dialog;this._dialog=void 0,this._writing(t.target);let e=await this._call({type:"weishaupt/panel/confirm",pending_id:t.answer.pending_id});this._rowResult={...this._rowResult,[t.target]:this._resultText(e)}}async _withdrawn(){let t=this._dialog;this._dialog=void 0;let e={...this._rowResult};delete e[t.target],this._rowResult=e,await this._call({type:"weishaupt/panel/cancel",pending_id:t.answer.pending_id})}_dialogKeydown(t){if(t.key==="Escape"){this._withdrawn();return}if(t.key!=="Tab")return;let e=t.currentTarget,n=Array.from(e.querySelectorAll("button:not([disabled]), [href], input, select, [tabindex]:not([tabindex='-1'])"));if(!n.length)return;let i=n[0],o=n[n.length-1],l=this.renderRoot instanceof ShadowRoot?this.renderRoot.activeElement:document.activeElement;t.shiftKey&&l===i?(t.preventDefault(),o.focus()):!t.shiftKey&&l===o&&(t.preventDefault(),i.focus())}_confirmDialog(t){let e=this._lang,n=t.placeholders??{},i=t.kind==="clock";return u`<div
      class="backdrop"
      @click=${o=>o.target===o.currentTarget&&void this._withdrawn()}
    >
      <div
        class="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        @keydown=${o=>this._dialogKeydown(o)}
      >
        <h2 id="confirm-title">${a(e,"confirm_title",{setting:n.setting??"",device:n.device??""})}</h2>
        ${i?u`<p>${a(e,"clock_current",{current:n.current??"-"})}</p>
              <p>${a(e,"clock_confirm",{send_at:n.send_at??"",late:n.late??""})}</p>`:u`<dl>
                <dt>${a(e,"current")}</dt>
                <dd>${n.current}</dd>
                <dt>${a(e,"new_value")}</dt>
                <dd><strong>${n.requested}</strong></dd>
                <dt>${a(e,"allowed")}</dt>
                <dd>${n.allowed}</dd>
              </dl>
              <p>${a(e,"path",n)}</p>
              <p class="secondary">${a(e,"regulation_note")}</p>`}
        <div class="actions">
          <button class="link cancel" @click=${()=>this._withdrawn()}>${a(e,"cancel")}</button>
          <button class="primary" @click=${()=>this._confirmed()}>
            ${a(e,i?"confirm_clock":"confirm")}
          </button>
        </div>
      </div>
    </div>`}_dismissRowResult(t){let e={...this._rowResult};delete e[t],this._rowResult=e}_dismissWeekResult(t){let e={...this._weekResult};delete e[t],this._weekResult=e}_writeCell(t){let e=this._lang,n=t.writable;if(t.edited_on)return u`<span class="secondary">${a(e,"edited_on_setting",{device:x(t.edited_on.device,e)})}</span>`;if(!n)return u`<span class="secondary">${a(e,"read_only")}</span>`;let i=this._rowResult[t.key],o=u`<span class="badge ${n.risk}">${a(e,n.risk)}</span>${n.through?u`<div class="secondary">${a(e,"through",{circuit:n.through})}</div>`:_}`,l=_;return n.offered?this._editing===t.key?l=_:l=u`<button class="link" data-edit=${t.key} @click=${()=>this._startEdit(t)}>${a(e,"edit")}</button>`:l=u`<div class="secondary">
        ${n.why_not==="writes_disabled"?a(e,"not_offered_writes_disabled"):n.why_not&&n.why_not!=="not_offered"?a(e,"not_offered",{reason:n.why_not}):a(e,"not_offered_here")}
      </div>`,u`${o}${l}${i?u`<div class=${i.error?"error":"secondary"} role="status">
          ${i.text}
          <button class="ghost" type="button" aria-label=${a(e,"dismiss")} @click=${()=>this._dismissRowResult(t.key)}>×</button>
        </div>`:_}`}_editForm(t){let e=this._lang,n=t.writable,i=se(t,this._readings),o=jt(t,i),l=o!==""&&this._draft===o,c=this._switchOn(),d=zt(t,e);return u`<form
        class="edit"
        @keydown=${h=>h.key==="Escape"&&(this._editing=void 0)}
        @submit=${h=>{h.preventDefault(),this._writeRow(t)}}
      >
        ${n.options?u`<select aria-label=${a(e,"new_value")}
              @change=${h=>this._draft=h.target.value}>
              <option value="" ?selected=${this._draft===""} disabled>…</option>
              ${n.options.map(h=>u`<option value=${h.raw} ?selected=${String(h.raw)===this._draft}>${x(h.label,e)}</option>`)}
            </select>`:u`<input type="number" aria-label=${a(e,"new_value")} .value=${this._draft}
              min=${n.minimum??""} max=${n.maximum??""} step=${n.step??"any"}
              @input=${h=>this._draft=h.target.value} />${t.unit?u` ${t.unit}`:_}${d?u` <span class="secondary">(${d})</span>`:_}`}
        <button class="primary" type="submit" ?disabled=${this._busy||this._draft===""||l||!c}>
          ${a(e,"write_now")}
        </button>
        <button class="link" type="button" @click=${()=>this._editing=void 0}>${a(e,"cancel")}</button>
        <div class="secondary">
          ${ke(t,i,e)??"-"} ·
          ${a(e,"path_short",{address:n.address??"",register:n.register??"",source:n.source})}
        </div>
        ${this._curvePreviewLine(t)}
        <div class="secondary">${a(e,n.risk==="comfort"?"comfort_note":"regulation_note")}</div>
        ${this._tree?.writes&&!c?this._switchOffHint():_}
      </form>`}_rowByKey(t){if(t)for(let e of this._tree?.devices??[]){let n=e.rows.find(i=>i.key===t);if(n)return n}}_curveValue(t,e){let n=this._rowByKey(t.inputs[e]);if(!n)return null;let i=se(n,this._readings)?.values[n.index];if(i===void 0||i==="")return null;let o=Number(i);return Number.isFinite(o)&&!$e(n,i)?o:null}_curveDraft(t){let e=["slope","room_normal","room_setback"].find(o=>t.inputs[o]&&t.inputs[o]===this._editing);if(!e||this._draft.trim()==="")return null;let n=Number(this._draft),i=this._rowByKey(t.inputs[e])?.writable;return!Number.isFinite(n)||!i||i.minimum!=null&&n<i.minimum||i.maximum!=null&&n>i.maximum?null:{role:e,value:n}}_roomAfter(t,e,n){return n.role==="slope"?e:this._curveValue(t,n.role)===e?n.value:e}_degrees(t,e="\xB0C"){return`${V(Math.round(t*10)/10,this._lang)} ${e}`}_curvePreviewLine(t){let e=this._lang,n=this._tree?.devices.flatMap(h=>h.curves??[]).find(h=>["slope","room_normal","room_setback"].some(p=>h.inputs[p]===t.key));if(!n)return _;let i=this._curveDraft(n),o=this._curveValue(n,"slope"),l=this._curveValue(n,"room"),c=this._curveValue(n,"outside");if(!i||o===null||l===null||c===null)return _;let d=We(n.formula,i.role==="slope"?i.value:o,this._roomAfter(n,l,i),c);return u`<div class="secondary">
      ${a(e,"curve_preview_line",{outside:this._degrees(c),before:this._degrees(We(n.formula,o,l,c)),after:this._degrees(d)})}
      ${a(e,"curve_preview_drawn")}
      ${i.role==="slope"&&hr(o,i.value)?u`<div>${a(e,"curve_step")}</div>`:_}
    </div>`}_curveView(t){let e=this._lang,n=t.formula,i=f=>this._curveValue(t,f),o=f=>x(this._rowByKey(t.inputs[f])?.label,e),l=i("slope"),c=i("outside"),d=i("computed"),h=i("room"),p=["slope","room","outside","computed"].filter(f=>i(f)===null).map(o),g=u`<p class="secondary">${a(e,"curve_intro",{status:["proposed","accepted"].includes(n.status)?a(e,`curve_status_${n.status}`):n.status||n.id})}</p>`,b=n.label?.en?x(n.label,e):a(e,"curve_title"),w=u`<h3>${b}</h3>`;if(l===null)return u`<section class="curve">${w}${g}<p>${a(e,"curve_missing",{inputs:p.join(", ")})}</p></section>`;let y=this._curveDraft(t),v=[],{rooms:k,unread:C}=pr(Object.keys(t.inputs),{room:h,room_normal:i("room_normal"),room_setback:i("room_setback"),room_frost:i("room_frost")});if(p.push(...C.map(o)),!k.length)return u`<section class="curve">${w}${g}<p>${a(e,"curve_missing",{inputs:p.join(", ")})}</p></section>`;for(let[f,R]of k){let F=f==="room_setback"?"setback":f==="room_frost"?"frost":"normal";if(v.push({role:f,kind:F,title:`${o(f)} ${this._degrees(R)}`,slope:l,room:R,segments:Bt(n,l,R)}),f!=="room_frost"&&y&&(y.role==="slope"||y.role===f||f==="room"&&this._roomAfter(t,R,y)!==R)){let W=y.role==="slope"?R:y.role===f?y.value:this._roomAfter(t,R,y),ae=y.role==="slope"?y.value:l;v.push({role:f,kind:"preview",title:a(e,"curve_preview_of",{name:`${o(f)} ${this._degrees(W)}`}),slope:ae,room:W,segments:Bt(n,ae,W)})}}let j=_r(v.map(f=>f.role)),H=v.filter(f=>j(f.role)).flatMap(f=>f.segments.flatMap(R=>R.points));if(!H.length)return u`<section class="curve">${w}${g}
        <p>${a(e,"curve_none",{slope:V(l,e)})}</p></section>`;let A=i("flow_min"),E=i("flow_max"),D=i("changeover"),S=c!==null&&d!==null?[c,d]:null,$=qt([...H.map(f=>f[0]),...S?[S[0]]:[]],5);for(let f of v)j(f.role)||(f.segments=f.segments.map(R=>gr(R,$.min,$.max)).filter(R=>R!==null));let z=n.not_established??[],q=v.flatMap(f=>{let R=mr(n,f.slope,f.room)?.filter(([F])=>F>=$.min-1e-9&&F<=$.max+1e-9);return R&&R.length>1?[{title:f.title,band:R}]:[]}),Y=qt([...v.flatMap(f=>f.segments.flatMap(R=>R.points)).map(f=>f[1]),...q.flatMap(f=>f.band.flatMap(([,R,F])=>[R,F])),...S?[S[1]]:[],...[A,E].filter(f=>f!==null)],10),K=640,X=300,U=44,oe=16,I=12,Q=34,L=f=>U+($.max-f)/($.max-$.min)*(K-U-oe),Z=f=>I+(Y.max-f)/(Y.max-Y.min)*(X-I-Q),P=f=>Math.round(f*10)/10,m=f=>f.points.map(([R,F],W)=>`${W?"L":"M"}${P(L(R))},${P(Z(F))}`).join(""),T=(f,R,F)=>{if(f===null)return _;let W=`${o(R)} ${this._degrees(f)}`;return F?M`<g class="reference"><title>${W}</title>
          <line x1=${U} x2=${K-oe} y1=${P(Z(f))} y2=${P(Z(f))}></line>
          <text x=${K-oe-2} y=${P(Z(f))-3} text-anchor="end">${W}</text></g>`:f>$.max||f<$.min?_:M`<g class="reference"><title>${W}</title>
        <line x1=${P(L(f))} x2=${P(L(f))} y1=${I} y2=${X-Q}></line>
        <text x=${P(L(f))+3} y=${I+10}>${W}</text></g>`},O=S&&h!==null?We(n,l,h,S[0]):null,be=O!==null&&d!==null?ur(O,d):null,dt=Wt(n,l),Ge=`curve-hatch-${t.circuit}`,Ze=f=>{let R=fr(f,F=>F in ne.en);return R?a(e,R,{low:V(n.established.slope[0],e),high:V(n.established.slope[1],e)}):f},Re=[];for(let{title:f,band:R}of q){let F=[...R.map(([W,,ae])=>[W,ae]),...R.map(([W,ae])=>[W,ae]).reverse()];Re.push(M`<path class="unestablished" fill="url(#${Ge})" d=${F.map(([W,ae],rs)=>`${rs?"L":"M"}${P(L(W))},${P(Z(ae))}`).join("")+"Z"}><title>${f} — ${Ze("jump_slope_9_5_to_10")}</title></path>`)}z.includes("flow_max")&&E!==null&&E<Y.max&&Re.push(M`<rect class="unestablished" fill="url(#${Ge})" x=${U} width=${K-oe-U} y=${I}
        height=${P(Z(E)-I)}><title>${Ze("flow_max")}</title></rect>`),z.includes("changeover")&&D!==null&&D>$.min&&D<$.max&&Re.push(M`<rect class="unestablished" fill="url(#${Ge})" x=${U} width=${P(L(D)-U)} y=${I}
        height=${X-Q-I}><title>${Ze("changeover")}</title></rect>`);let ns=["established","chart","assumed"].filter(f=>v.some(R=>R.segments.some(F=>F.support===f))),nn=f=>a(e,f==="established"?"curve_established":f==="chart"?"curve_chart_only":"curve_assumed");return u`<section class="curve">
      ${w}${g}
      <svg viewBox="0 0 ${K} ${X}" role="img" aria-label=${b}>
        <defs><pattern id=${Ge} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6"></line></pattern></defs>
        ${Re}
        <g class="grid">
          ${Y.ticks.map(f=>M`<line x1=${U} x2=${K-oe} y1=${P(Z(f))} y2=${P(Z(f))}></line>
            <text x=${U-6} y=${P(Z(f))+4} text-anchor="end">${V(f,e)}</text>`)}
          ${$.ticks.map(f=>M`<text x=${P(L(f))} y=${X-Q+16} text-anchor="middle">${V(f,e)}</text>`)}
          <text x=${(K+U)/2} y=${X-2} text-anchor="middle">${o("outside")} (°C)</text>
          <text x="10" y=${I+(X-I-Q)/2} text-anchor="middle"
            transform="rotate(-90 10 ${I+(X-I-Q)/2})">${o("computed")} (°C)</text>
        </g>
        ${T(A,"flow_min",!0)}${T(E,"flow_max",!0)}
        ${T(D,"changeover",!1)}
        ${v.map(f=>f.segments.map(R=>M`<path class="line ${f.kind} ${R.support}" d=${m(R)}>
          <title>${f.title} — ${nn(R.support)}</title></path>`))}
        ${S?M`<circle class="now" cx=${P(L(S[0]))} cy=${P(Z(S[1]))} r="5">
              <title>${a(e,"curve_point",{outside:this._degrees(S[0]),published:this._degrees(S[1])})}</title>
            </circle>`:_}
      </svg>
      <ul class="legend">
        ${v.map(f=>u`<li><span class="swatch ${f.kind}"></span>${f.title}</li>`)}
        ${ns.map(f=>u`<li><span class="swatch style ${f}"></span>${nn(f)}</li>`)}
        ${Re.length?u`<li><span class="swatch hatch"></span>${a(e,"curve_unestablished_area")}</li>`:_}
        ${S?u`<li><span class="swatch dot"></span>${a(e,"curve_now")}</li>`:_}
      </ul>
      ${S?u`<p>${a(e,"curve_point",{outside:this._degrees(S[0]),published:this._degrees(S[1])})}
            ${O!==null?be!==null?u`<strong>${a(e,"curve_gap",{computed:this._degrees(O),room:this._degrees(h),difference:V(Math.round(be*10)/10,e)})}</strong>`:a(e,"curve_agrees",{computed:this._degrees(O)}):_}</p>`:_}
      ${p.length?u`<p class="secondary">${a(e,"curve_missing",{inputs:p.join(", ")})}</p>`:_}
      ${dt?u`<p>${a(e,l>=n.chart.slope[0]-1e-9&&l<=n.chart.slope[1]+1e-9?"curve_slope_chart":"curve_slope_beyond_chart",{slope:V(l,e),low:V(n.established.slope[0],e),high:V(n.established.slope[1],e),chartLow:V(n.chart.slope[0],e),chartHigh:V(n.chart.slope[1],e)})}</p>`:_}
      <p class="secondary">${a(e,"curve_not_clamped")}</p>
      ${z.length?u`<details class="unestablished"><summary>${a(e,"curve_ne_title",{n:z.length})}</summary>
            <ul>${[...z].sort((f,R)=>+!It.includes(f)-+!It.includes(R)).map(f=>u`<li>${Ze(f)}</li>`)}</ul></details>`:_}
    </section>`}_startEdit(t){this._draft=jt(t,se(t,this._readings)),this._editing=t.key}_dayText(t,e){let n=t?.[e];return n==null?null:ge(n.map(([i,o])=>[ts(i),ts(o)]))}_startWeek(t){let e=this._programs[t.key],n={};for(let i=1;i<=7;i++)n[String(i)]=this._dayText(e,String(i))??"";this._weekDraft={...this._weekDraft,[t.key]:n},this._weekResult={...this._weekResult,[t.key]:void 0}}_setDay(t,e,n){this._weekDraft={...this._weekDraft,[t]:{...this._weekDraft[t],[e]:n}};let i=`${t}|${e}`;if(this._dragError[i]){let o={...this._dragError};delete o[i],this._dragError=o}}_changed(t){let e=this._weekDraft[t.key]??{},n=this._programs[t.key];return Object.keys(e).filter(i=>{let o=this._dayText(n,i);if(o===null&&e[i].trim()==="")return!1;let l=xe(e[i]);return("ranges"in l?ge(l.ranges):e[i])!==o})}async _writeWeek(t){let e=this._weekDraft[t.key],n={};for(let c of this._changed(t))n[c]=e[c];this._weekResult={...this._weekResult,[t.key]:{text:a(this._lang,"writing"),error:!1}};let i=await this._call({type:"weishaupt/panel/write_days",program:t.key,days:n}),o=this._lang;if(i.status==="refused"){this._weekResult={...this._weekResult,[t.key]:this._resultText(i)};return}this._weekResult={...this._weekResult,[t.key]:{text:this._daysWritten(i),error:!1}};let l={...this._weekDraft};delete l[t.key],this._weekDraft=l}_daysWritten(t){let e=this._lang,n=G[e]??G.en;return Object.entries(t.days??{}).map(([i,o])=>a(e,"written_line",{before:`${n[Number(i)-1]} ${o.before??"-"}`,after:o.after??"",frame:o.frames?.length?` (${o.frames.join(", ")})`:"",result:o.result_text??o.result??""})).join(" \xB7 ")}async _writeCopy(t){let e=this._copy;if(!e?.to)return;let n=st(this._programs[t.key],this._programs[e.to]);if(!n||!n.changed.length)return;let i=Object.fromEntries(n.days.filter(l=>l.changed).map(l=>[l.day,l.after]));this._copy={...e,result:{text:a(this._lang,"writing"),error:!1}};let o=await this._call({type:"weishaupt/panel/write_days",program:e.to,days:i});this._copy={...e,result:o.status==="refused"?this._resultText(o):{text:this._daysWritten(o),error:!1}}}_copyBox(t){let e=this._lang,n=this._copy,i=this._tree?.writes;if(!n||n.from!==t.key||!this._tree||!i)return _;let o=Lt(this._tree,t),l=o.find(g=>g.program.key===n.to),c=l?st(this._programs[t.key],this._programs[l.program.key]):null,d=G[e]??G.en,h=c?or(c,i.writes_last_hour,i.max_per_hour):!1,p=()=>this._copy=void 0;return u`<div class="copy-box" role="group" aria-label=${a(e,"copy_program")}>
      <label>${a(e,"copy_program_to")}
        <select @change=${g=>this._copy={from:t.key,to:g.target.value}}>
          <option value="" ?selected=${!n.to}>…</option>
          ${o.map(g=>u`<option value=${g.program.key} ?selected=${g.program.key===n.to}>
            ${x(g.device,e)} — ${x(g.program.label,e)}</option>`)}
        </select>
      </label>
      ${l&&c?u`<table class="copy-preview">
              <thead><tr>
                <th scope="col"><span class="visually-hidden">${a(e,"programs")}</span></th>
                <th scope="col">${a(e,"copy_before")}</th>
                <th scope="col">${a(e,"copy_after")}</th>
              </tr></thead>
              <tbody>
                ${c.days.map(g=>u`<tr class=${g.changed?"changed":""}>
                  <th scope="row">${d[Number(g.day)-1]}</th>
                  <td>${g.before??u`<span class="secondary">${a(e,"day_unread")}</span>`}</td>
                  <td>${g.changed?g.after:u`<span class="secondary">${a(e,"copy_same")}</span>`}</td>
                </tr>`)}
              </tbody>
            </table>
            <p class="secondary">
              ${c.changed.length?a(e,c.changed.length===1?"cost_one":"cost",{days:c.changed.length,writes:c.writes,used:i.writes_last_hour,max:i.max_per_hour}):a(e,"copy_nothing")}
            </p>
            ${c.changed.length&&!h?u`<p class="error" role="alert">${a(e,"copy_over_limit",{writes:c.writes,left:Math.max(0,i.max_per_hour-i.writes_last_hour),max:i.max_per_hour})}</p>`:_}
            ${this._switchOn()?_:this._switchOffHint()}`:_}
      <div class="actions">
        <button class="link" @click=${p}>${a(e,"cancel")}</button>
        <button class="primary"
          ?disabled=${this._busy||!c||!c.changed.length||!h||!this._switchOn()}
          @click=${()=>this._writeCopy(t)}>
          ${a(e,c?.changed.length===1?"copy_write_one":"copy_write",{n:c?.changed.length??0})}</button>
      </div>
      ${n.result?u`<p class=${n.result.error?"error":"secondary"} role="status">${n.result.text}</p>`:_}
    </div>`}_copyDay(t,e,n){let i=this._weekDraft[t][e],o=n==="all"?["1","2","3","4","5","6","7"]:n==="weekdays"?["1","2","3","4","5"]:n==="weekend"?["6","7"]:[n],l={...this._weekDraft[t]};for(let c of o)c!==e&&(l[c]=i);this._weekDraft={...this._weekDraft,[t]:l}}_dragStart(t,e,n){let i=t.currentTarget;if(t.target.classList.contains("bar"))return;let o=i.getBoundingClientRect(),l=(t.clientX-o.left)/o.width;this._drag={program:e,day:n,from:l,element:i};let[c,d]=et(l,l);this._dragPreview={program:e,day:n,start:c,end:d},i.setPointerCapture(t.pointerId)}_dragMove(t){let e=this._drag;if(!e)return;let n=e.element.getBoundingClientRect(),[i,o]=et(e.from,(t.clientX-n.left)/n.width);this._dragPreview={program:e.program,day:e.day,start:i,end:o}}_dragCancel(){this._drag=void 0,this._dragPreview=void 0}_dragEnd(t){let e=this._drag;if(this._drag=void 0,this._dragPreview=void 0,!e)return;let n=e.element.getBoundingClientRect(),i=xe(this._weekDraft[e.program][e.day]);if(!("ranges"in i))return;let o=zn(i.ranges,e.from,(t.clientX-n.left)/n.width);o?this._setDay(e.program,e.day,ge(o)):this._dragError={...this._dragError,[`${e.program}|${e.day}`]:"day_too_many"}}_removeRange(t,e,n){let i=xe(this._weekDraft[t][e]);"ranges"in i&&this._setDay(t,e,ge(i.ranges.filter((o,l)=>l!==n)))}_clock(){let t=this._tree?.clock.entity_id,e=t?this.hass.states[t]:void 0;if(!t||!e||Number.isNaN(Number(e.state)))return _;let n=this._lang,i=Math.round(Number(e.state)),o=i===0?a(n,"clock_on_time"):a(n,i>0?"clock_ahead":"clock_behind",{n:Math.abs(i)});return u`<button class="clock link" @click=${()=>this._open(t)}>
      ${a(n,"clock_line",{label:a(n,"clock_offset"),text:o})}
    </button>`}_searchActive(){return this._query.trim()!==""||this._filter!=="all"}_clearSearch(){this._query="",this._filter="all"}_searchBar(){let t=this._lang,e=[["all",a(t,"filter_all")],["writable",a(t,"filter_writable")],["followed",a(t,"filter_followed")],["unread",a(t,"filter_unread")]];return u`<div class="search-bar" role="search">
      <input
        type="search"
        .value=${this._query}
        placeholder=${a(t,"search_placeholder")}
        aria-label=${a(t,"search_placeholder")}
        @input=${n=>this._query=n.target.value}
        @keydown=${n=>n.key==="Escape"&&this._clearSearch()}
      />
      <div class="filters" role="group">
        ${e.map(([n,i])=>u`<button
            type="button"
            class="filter-pill ${this._filter===n?"active":""}"
            aria-pressed=${this._filter===n?"true":"false"}
            @click=${()=>this._filter=n}
          >
            ${i}
          </button>`)}
      </div>
      ${this._searchActive()?u`<button type="button" class="link" @click=${()=>this._clearSearch()}>${a(t,"search_clear")}</button>`:_}
    </div>`}_searchView(t){let e=this._lang,n=t.devices.map(o=>({device:o,rows:o.rows.filter(l=>qn(l,this._query,this._filter,this._readings,e))})).filter(o=>o.rows.length>0),i=n.reduce((o,l)=>o+l.rows.length,0);return u`<h2>${a(e,i===1?"search_results_one":"search_results",{n:i})}</h2>
      ${i===0?u`<p class="secondary">${a(e,"search_empty")}</p>`:n.map(({device:o,rows:l})=>u`<h3>${x(o.label,e)} (${l.length})</h3>
              ${this._table(l)}`)}`}_body(t){let e=t.devices.find(n=>n.id===this._device);return u`<div class=${this.narrow?"layout narrow":"layout"}>
      <nav aria-label=${a(this._lang,"devices")}>${this._nav(t)}</nav>
      <main>
        ${this._searchActive()?this._searchView(t):this._menu===Ee?this._overview(t):this._menu===Ie?this._journalView():this._menu===Ve?this._snapshotsView(t):this._menu===Ke?this._loggerView(t):this._menu===at?this._definitions(t):this._menu===lt?(()=>{let n=this._faults?.find(i=>i.device===this._device);return n?this._faultsView(n):u`<p class="secondary">${a(this._lang,"loading")}</p>`})():e?this._device_view(e):_}
      </main>
    </div>`}_faultBadge(t){let e=this._faults?.find(i=>i.device===t);if(!e)return 0;let n=e.history?.entries?.length??0;return n>0?n:(e.counters??[]).filter(i=>(i.count??0)>0).length}_menuPendingCount(t,e){let n=t.rows.filter(o=>(o.menu===e||en(t.menus,o.menu,e))&&o.follow&&this._pending[o.follow.entity_id]!==void 0).length,i=e===tn?t.programs.filter(o=>o.follow&&this._pending[o.follow.entity_id]!==void 0).length:0;return n+i}_toggleFold(t,e){t!==this._pageDevice()&&(this._folds={...this._folds,[t]:e},this._entryId&&xr(this._storage(),this._entryId,t,e))}_nav(t){if(!this.narrow)return this._navTree(t);let e=()=>{this._navOpen=!1,this.renderRoot.querySelector("button.choose")?.focus()};return u`<div @keydown=${n=>n.key==="Escape"&&this._navOpen&&e()}>
      <button type="button" class="choose" aria-expanded=${this._navOpen?"true":"false"} aria-controls="nav-tree"
        @click=${()=>this._navOpen=!this._navOpen}>
        <span>${this._pageName(t)}</span><span class="chevron" aria-hidden="true"></span>
      </button>
      <div id="nav-tree" ?hidden=${!this._navOpen}>${this._navTree(t,e)}</div>
    </div>`}_pageName(t){let e=this._lang;if(this._searchActive())return a(e,"devices");let n={[Ee]:"overview",[Ie]:"journal",[Ve]:"snapshots",[Ke]:"logger",[at]:"definitions"};if(this._menu&&n[this._menu])return a(e,n[this._menu]);let i=t.devices.find(l=>l.id===this._device);if(!i)return a(e,"devices");let o=this._menu===lt?a(e,"faults"):x(i.menus.find(l=>l.id===this._menu)?.label,e);return[x(i.label,e),o].filter(Boolean).join(" \u203A ")}_navTree(t,e){let n=this._lang,i=this._pageDevice(),o=this._pendingFaults(t),l=(g,b,w,y,v="")=>{let k=!this._searchActive()&&this._device===g&&this._menu===b;return u`<li>
        <button
          class="menu depth${y}"
          aria-current=${k?"page":"false"}
          @click=${()=>{this._device=g,this._menu=b,this._searchActive()&&this._clearSearch(),e?.()}}
        >
          <span>${w}</span>
          ${v?u`<span class="nav-badge">${v}</span>`:_}
        </button>
      </li>`},c=g=>{let b=$r(this._folds,g.id,i,t.devices.length),w=this._faultBadge(g.id),y=o[g.id]??0,v=g.programs.some(j=>this._weekDraft[j.key]!==void 0),k=b?0:[...g.rows,...g.programs].filter(j=>j.follow&&this._pending[j.follow.entity_id]!==void 0).length,C=b?"":k?String(k):v?"\u2022":"";return u`<li>
        <button type="button" class="device" aria-expanded=${b?"true":"false"} aria-controls=${`nav-${g.id}`}
          aria-disabled=${g.id===i?"true":"false"} @click=${()=>this._toggleFold(g.id,!b)}>
          <span class="chevron" aria-hidden="true"></span>
          <span class="device-name">${x(g.label,n)}</span>
          ${C?u`<span class="nav-badge">${C}</span>`:_}
          ${y?u`<span class="nav-badge fault">${a(n,y===1?"nav_fault_one":"nav_faults",{n:y})}</span>`:_}
        </button>
        <ul id=${`nav-${g.id}`} ?hidden=${!b}>
          ${tt(g.menus).map(([j,H])=>{let A=this._menuPendingCount(g,j.id),E=j.id===tn&&v?"\u2022":A>0?String(A):"";return l(g.id,j.id,x(j.label,n),H,E)})}
          ${this._faults?.some(j=>j.device===g.id)?l(g.id,lt,a(n,"faults"),0,w>0?String(w):""):_}
        </ul>
      </li>`},d=this._device??"",h=u`${l(d,Ie,a(n,"journal"),0)}
      ${l(d,Ve,a(n,"snapshots"),0)}
      ${l(d,Ke,a(n,"logger"),0)}
      ${l(d,at,a(n,"definitions"),0)}`,p=yr(t.devices);return u`<ul>
      ${l(d,Ee,a(n,"overview"),0)}
      <li class="nav-sep" aria-hidden="true"></li>
      ${p.map(({group:g,devices:b})=>g===null?b.map(c):u`<li>
            <span class="nav-group" id=${`nav-group-${g}`}>${a(n,`nav_${g}`)}</span>
            <ul aria-labelledby=${`nav-group-${g}`}>${b.map(c)}</ul>
          </li>`)}
      <li class="nav-sep" aria-hidden="true"></li>
      ${h}
    </ul>`}_device_view(t){let e=this._lang,n=t.menus.find(l=>l.id===this._menu),i=[t.addresses.length?`${a(e,"address")} ${t.addresses.join(", ")}`:"",t.software?`${a(e,"software")} ${t.software}`:"",t.hardware?`${a(e,"hardware")} ${t.hardware}`:""].filter(Boolean),o=tt(t.menus).filter(([l])=>l.id===this._menu||en(t.menus,l.id,this._menu??"")).map(([l])=>[l,t.rows.filter(c=>c.menu===l.id)]).filter(([,l])=>l.length);return u`<h2>${x(t.label,e)}${n?u` — ${x(n.label,e)}`:_}</h2>
      ${i.length?u`<p class="secondary">${i.join(" \xB7 ")}</p>`:_}
      ${t.rows.some(l=>!l.listened&&l.read&&!l.passive)?this._readBar(t.id):_}
      ${this._menu===tn?this._programs_view(t):_}
      ${(t.curves??[]).filter(l=>o.some(([,c])=>c.some(d=>d.key===l.inputs.slope))).map(l=>this._curveView(l))}
      ${o.length?u`<p class="secondary">${a(e,"write_hint")}</p>`:_}
      ${o.map(([l,c])=>u`${l.id!==this._menu?u`<h3>${x(l.label,e)}</h3>`:_}
          <div class="table-tools">
            ${c.some(d=>!d.listened&&d.read&&!d.passive)?this._readBar(t.id,l.id):_}
            ${c.some(d=>d.follow&&!d.follow.blocked)?u`<span>
                  <button class="ghost" @click=${()=>this._pending=nt(this._pending,c.map(d=>d.follow),!0)}>
                    ${a(e,"follow_all")}</button>
                  <button class="ghost" @click=${()=>this._pending=nt(this._pending,c.map(d=>d.follow),!1)}>
                    ${a(e,"follow_none")}</button>
                </span>`:_}
          </div>
          ${this._table(c)}`)}`}_codeHeader(){let t=this._lang,e={"":"asc",asc:"desc",desc:""},n=this._codeSort;return u`<th scope="col" role="columnheader" class="sorting" aria-sort=${n==="asc"?"ascending":n==="desc"?"descending":"none"}>
      <button type="button" class="sort" title=${a(t,"sort_by_code")} @click=${()=>this._codeSort=e[n]}>
        ${a(t,"code")}<span aria-hidden="true">${n==="asc"?" \u25B2":n==="desc"?" \u25BC":" \u2195"}</span>
      </button>
    </th>`}_codeCell(t){let e=Ht(t);if(!e)return u`<td role="cell"></td>`;let n=Wn(t,this._lang);return u`<td role="cell" class="nowrap code" data-label=${a(this._lang,"code")}><abbr title=${n} aria-label=${`${e} (${n})`}>${e}</abbr></td>`}_table(t){let e=this._lang;return this._tick,t=Bn(t,this._codeSort),u`<div class="scroll">
        <table class="settings" role="table">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">${a(e,"name")}</th>
              ${this._codeHeader()}
              <th scope="col" role="columnheader">${a(e,"value")}</th>
              <th scope="col" role="columnheader">${a(e,"age")}</th>
              <th scope="col" role="columnheader">${a(e,"range")}</th>
              <th scope="col" role="columnheader">${a(e,"write")}</th>
              <th scope="col" role="columnheader">${a(e,"entity")}</th>
              <th scope="col" role="columnheader">${a(e,"follow")}</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            ${t.map(n=>{let i=se(n,this._readings),o=ke(n,i,e),l=En(x(n.description,e),x(n.label,e))?"":x(n.description,e),c=i||n.passive||n.experimental,d=zt(n,e);return u`<tr role="row">
                <th scope="row" role="rowheader">
                  ${x(n.label,e)}
                  ${l?u`<div class="description">${l}</div>`:_}
                </th>
                ${this._codeCell(n)}
                <td role="cell" class="nowrap num value">${o??u`<span class="secondary">${a(e,Tt(n))}</span>`}${this._spark(n)}</td>
                <td role="cell" class="secondary nowrap" data-label=${c?a(e,"age"):_}>
                  ${i?this._age(i):""}${i?.kept?u`<div class="kept">${a(e,"kept")}</div>`:_}${n.passive?u`<div>${a(e,"passive")}</div>`:_}${n.experimental?u`<div class="kept">${n.experimental} — ${a(e,"experimental")}</div>`:_}${i?.once&&!n.passive?u`<div class="kept">${a(e,"read_once")}</div>`:_}
                </td>
                <td role="cell" class="nowrap num" data-label=${d?a(e,"range"):_}>${d}</td>
                <td role="cell" class="write">${this._writeCell(n)}</td>
                <td role="cell">
                  ${n.entity_id?u`<button class="ghost" @click=${()=>this._open(n.entity_id)}>${a(e,"open")}</button>`:_}
                </td>
                <td role="cell" class="follow-cell" data-label=${n.follow?a(e,"follow"):_}>${this._followCell(n.follow,!1,x(n.label,e))}</td>
              </tr>${this._editing===n.key?u`<tr role="row" class="edit-row"><td role="cell" colspan="8">${this._editForm(n)}</td></tr>`:_}`})}
          </tbody>
        </table>
      </div>`}_programs_view(t){let e=this._lang,n=G[e]??G.en,i=this._tree?.writes;return u`${t.programs.map(o=>{let l=this._programs[o.key],c=this._weekDraft[o.key],d=c!==void 0,h=d?this._changed(o):[],p=d?Object.fromEntries(Object.entries(c).map(([y,v])=>{let k=xe(v);return[y,"error"in k?k.error:null]})):{},g=Object.values(p).some(Boolean),b=o.edited_on?a(e,"edited_on_program",{program:x(o.edited_on.label,e),device:x(o.edited_on.device,e)}):o.read?o.listened?o.writable?a(e,"editable"):a(e,"not_editable"):a(e,"program_not_listened"):a(e,"not_read_program"),w=this._weekResult[o.key];return u`<section class="program">
        <h3>
          ${x(o.label,e)}
          ${o.stored_only?u`<span class="badge">${a(e,"stored_only_badge")}</span>`:_}
          ${o.entity_id?u`<button class="link" @click=${()=>this._open(o.entity_id)}>${a(e,"open")}</button>`:_}
          ${o.writable&&i&&!d?u`<button class="link" @click=${()=>this._startWeek(o)}>${a(e,"edit_days")}</button>`:_}
          ${i&&!d&&this._tree&&st(l,void 0)&&Lt(this._tree,o).length?u`<button class="link" aria-expanded=${this._copy?.from===o.key?"true":"false"}
                @click=${()=>this._copy=this._copy?.from===o.key?void 0:{from:o.key,to:""}}>
                ${a(e,"copy_program")}</button>`:_}
          ${this._followCell(o.follow)}
        </h3>
        <p class="secondary">${b}</p>
        ${this._copyBox(o)}
        ${o.stored_only?u`<p class="secondary">${a(e,"stored_only_note")}</p>`:_}
        ${o.read&&!o.listened&&(o.to_read>0||this._queued[o.key]!==void 0)?this._queued[o.key]!==void 0?u`<p class="secondary" role="status">${Dt(this._queued[o.key],e)}</p>`:u`<p>
                <button class="link" @click=${()=>this._readProgram(o.key)}>${a(e,"read_now")}</button>
                <span class="secondary"
                  >${a(e,"read_cost",{n:o.to_read,s:Math.round(o.to_read*2.2)})}</span
                >
              </p>`:_}
        ${d?u`<p class="secondary">${a(e,"drag_hint")}</p>`:_}
        ${d?u`<table class="week">
          <caption class="visually-hidden">${x(o.label,e)}</caption>
          <thead>
            <tr>
              <th scope="col"><span class="visually-hidden">${a(e,"programs")}</span></th>
              <td class="scale" aria-hidden="true">
                ${[0,6,12,18,24].map(y=>u`<span style="left:${y/24*100}%">${y}</span>`)}
              </td>
            </tr>
          </thead>
          <tbody>
            ${n.map((y,v)=>{let k=String(v+1);if(d){let C=xe(c[k]),j="ranges"in C?C.ranges:[],H=p[k]??this._dragError[`${o.key}|${k}`]??null,A=this._dragPreview?.program===o.key&&this._dragPreview.day===k?this._dragPreview:void 0;return u`<tr class=${h.includes(k)?"changed":""}>
                  <th scope="row">${y}</th>
                  <td>
                    <div
                      class="day editable"
                      aria-hidden="true"
                      @pointerdown=${E=>this._dragStart(E,o.key,k)}
                      @pointermove=${E=>this._dragMove(E)}
                      @pointerup=${E=>this._dragEnd(E)}
                      @pointercancel=${()=>this._dragCancel()}
                    >
                      ${j.map(([E,D],S)=>u`<span
                          class="bar"
                          title=${a(e,"bar_remove_hint",{range:`${_e(E)}-${_e(D)}`})}
                          style="left:${E/1440*100}%;width:${(D-E)/1440*100}%"
                          @click=${()=>this._removeRange(o.key,k,S)}
                        ></span>`)}
                      ${A?u`<span
                              class="bar preview"
                              style="left:${A.start/1440*100}%;width:${(A.end-A.start)/1440*100}%"
                            ></span>
                            <span
                              class="drag-label"
                              style="left:${(A.start+A.end)/2880*100}%"
                            >${_e(A.start)}–${_e(A.end)}</span>`:_}
                    </div>
                    <div class="day-edit">
                      <input
                        type="text"
                        aria-label=${y}
                        aria-invalid=${H?"true":"false"}
                        placeholder=${l?.[k]==null?a(e,"day_unread"):""}
                        .value=${c[k]}
                        @input=${E=>this._setDay(o.key,k,E.target.value)}
                      />
                      <button
                        class="ghost"
                        type="button"
                        ?disabled=${c[k].trim()===""||c[k].trim()==="-"}
                        @click=${()=>this._setDay(o.key,k,"-")}
                      >
                        ${a(e,"clear_day")}
                      </button>
                      <label class="secondary"
                        >${a(e,"copy_to")}
                        <select
                          @change=${E=>{let D=E.target;D.value&&this._copyDay(o.key,k,D.value),D.value=""}}
                        >
                          <option value="">…</option>
                          <option value="all">${a(e,"copy_all")}</option>
                          <option value="weekdays">${a(e,"copy_weekdays")}</option>
                          <option value="weekend">${a(e,"copy_weekend")}</option>
                          ${n.map((E,D)=>D===v?_:u`<option value=${String(D+1)}>${E}</option>`)}
                        </select></label
                      >
                    </div>
                    ${H?u`<div class="error" role="alert">${a(e,H)}</div>`:_}
                  </td>
                </tr>`}return _})}
          </tbody>
        </table>`:u`<weishaupt-week-grid
              .days=${l}
              language=${e}
              unread=${a(e,o.listened?"day_unread":"not_listened")}
              caption=${x(o.label,e)}
              today=${Nn(new Date)}
              now=${Hn(new Date)}
            ></weishaupt-week-grid>`}
        ${d&&i?u`<p class="secondary">
                ${a(e,h.length===1?"cost_one":"cost",{days:h.length,writes:h.length*3,used:i.writes_last_hour,max:i.max_per_hour})}
              </p>
              ${this._switchOn()?_:this._switchOffHint()}
              <div class="actions">
                <button class="link" @click=${()=>{let y={...this._weekDraft};delete y[o.key],this._weekDraft=y}}>${a(e,"discard")}</button>
                <button class="primary" ?disabled=${this._busy||g||!h.length||!this._switchOn()}
                  @click=${()=>this._writeWeek(o)}>${a(e,"write_days")}</button>
              </div>`:_}
        ${w?u`<p class=${w.error?"error":"secondary"} role="status">
              ${w.text}
              <button class="ghost" type="button" aria-label=${a(e,"dismiss")} @click=${()=>this._dismissWeekResult(o.key)}>×</button>
            </p>`:_}
      </section>`})}`}_sparkIds(){let t=this._tree?.devices.find(i=>i.id===this._device);if(!t||!this._menu)return[];let e=new Set(t.menus.filter(i=>i.id===this._menu||en(t.menus,i.id,this._menu)).map(i=>i.id)),n=t.rows.filter(i=>e.has(i.menu)&&i.follow?.enabled&&!i.follow.blocked).map(i=>i.follow.entity_id).filter(i=>{let o=this.hass.states[i]?.state;return o!==void 0&&o!==""&&Number.isFinite(Number(o))});return[...new Set(n)].slice(0,60)}async _loadHistory(){let t=Date.now(),e=this._sparkIds().filter(n=>t-(this._historyAt[n]??0)>5*6e4);if(e.length){for(let n of e)this._historyAt[n]=t;try{let n=await this.hass.callWS({type:"history/history_during_period",start_time:new Date(t-24*36e5).toISOString(),entity_ids:e,minimal_response:!0,no_attributes:!0,significant_changes_only:!0});this._history={...this._history,...Object.fromEntries(e.map(i=>[i,Sr(n[i])]))}}catch{}}}_spark(t){let e=t.follow?.entity_id,n=e?this._history?.[e]:void 0;if(!e||!n?.length)return _;let i=Date.now()/1e3,o=i-24*3600,l=Er(n,o,i,80,18);if(!l)return _;let c=t.unit?` ${t.unit}`:"",d=Rr([e],new Date(o*1e3)),h=g=>`${g.toLocaleString(re(this._lang),{maximumFractionDigits:2})}${c}`,p=a(this._lang,"spark_title",{min:h(l.min),max:h(l.max)});return u`<a class="spark" href=${d} title=${p} aria-label=${p}
      @click=${g=>this._navigate(g,d)}>
      <svg viewBox="0 0 80 18" width="80" height="18" aria-hidden="true"><path d=${l.d}></path></svg>
    </a>`}_optionsLink(){if(!this._entryId)return _;let t=this._lang,e=br("weishaupt",this._entryId);return u`<span class="options">
      <a class="link" href=${e} @click=${n=>this._navigate(n,e)}>${a(t,"options")}</a>
    </span>`}_navigate(t,e){t.ctrlKey||t.metaKey||t.shiftKey||t.button!==0||(t.preventDefault(),history.pushState(null,"",e),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}})))}_storage(){try{return window.localStorage}catch{return}}_setLogger(t){!this._logger||!this._entryId||(this._logger={...this._logger,...t},this._loggerHover=void 0,Vr(this._storage(),this._entryId,this._logger))}async _loadLogger(){let t=this._tree;if(!t||!this._entryId)return;if(!this._logger){this._logger=Kr(Ir(this._storage(),this._entryId),t,this._of);return}let e=this._logger,n=new Map(t.devices.flatMap(this._of).map($=>[$.key,$])),i=e.keys.map($=>n.get($)).filter($=>$!==void 0),o=Date.now()/1e3,l=Xt(e.period,o,e.from,e.to),c=JSON.stringify([this._entryId,i.map($=>$.entity_id),e.period,e.from,e.to]),d=this._loggerData,h=d!==void 0&&!d.loading&&e.period!=="custom"&&Date.now()-d.at>5*6e4;if(d?.sig===c&&!h)return;if(!i.length||!l){this._loggerData=void 0;return}let p=++this._loggerRequest,[g,b]=l;this._loggerData={...d?.sig===c?d:{points:{},hourly:[]},sig:c,start:g,end:b,loading:!0,at:Date.now()};let w=new Date(g*1e3).toISOString(),y=new Date(b*1e3).toISOString(),v={},k=i.filter($=>!$.onoff);if(b-g>Br&&k.length)try{v=await this.hass.callWS({type:"recorder/statistics_during_period",start_time:new Date(Math.floor(g/3600)*36e5).toISOString(),end_time:y,statistic_ids:k.map($=>$.entity_id),period:"hour",types:["mean","state"]})}catch{v={}}let C=i.filter($=>!v[$.entity_id]?.length),j=async($,z)=>this.hass.callWS({type:"history/history_during_period",start_time:new Date(z*1e3).toISOString(),end_time:y,entity_ids:$,minimal_response:!0,no_attributes:!0,significant_changes_only:!1}),H={},A=!1;if(C.length)try{H=await j(C.map($=>$.entity_id),g)}catch{A=!0}let E={},D=[],S=[];for(let $ of i){let z=v[$.entity_id];if(z?.length){E[$.key]=Pr(z,$),D.push($.key);let q=E[$.key][E[$.key].length-1][0];q<b&&S.push({channel:$,from:q})}else E[$.key]=Gt(H[$.entity_id],$)}if(S.length)try{let $=await j(S.map(z=>z.channel.entity_id),Math.min(...S.map(z=>z.from)));for(let{channel:z,from:q}of S)E[z.key]=Hr(E[z.key],Gt($[z.entity_id],z),q)}catch{}p===this._loggerRequest&&(this._loggerData={sig:c,start:g,end:b,points:E,hourly:D,error:A,loading:!1,at:Date.now()})}_loggerView(t){let e=this._lang,n=re(e),i=u`<h2>${a(e,"logger")}</h2><p class="secondary">${a(e,"logger_intro")}</p>`,o=this._logger;if(!o)return u`${i}<p class="secondary">${a(e,"loading")}</p>`;let l=t.devices.filter(m=>this._of(m).length),c=l.find(m=>m.id===o.device);if(!c)return u`${i}<p class="secondary">${a(e,"logger_no_channels")}</p>`;let d=new Map(t.devices.flatMap(this._of).map(m=>[m.key,m])),h=this._of(c),p=o.keys.map(m=>d.get(m)).filter(m=>m!==void 0),g=p.filter(m=>m.device!==c.id),b=Tr.map(m=>[m.id,zr(m,t,c.id,this._of,this._usable)]).filter(([,m])=>m.length),w=m=>es[Math.max(0,o.keys.indexOf(m))%es.length],y=m=>Gr(m,t,c.id,e),v=m=>this._setLogger(o.keys.includes(m)?{keys:o.keys.filter(T=>T!==m),hidden:o.hidden.filter(T=>T!==m)}:{keys:[...o.keys,m]}),k=m=>u`<label class="check">
      <input type="checkbox" .checked=${o.keys.includes(m.key)} @change=${()=>v(m.key)} />
      ${y(m)}${m.unit?u` <span class="secondary">(${m.unit})</span>`:_}
    </label>`,C=m=>{if(m===void 0)return"";let T=new Date(m*1e3);return new Date(T.getTime()-T.getTimezoneOffset()*6e4).toISOString().slice(0,16)},j=m=>m?new Date(m).getTime()/1e3:void 0,H=m=>{let T=Math.floor(Date.now()/1e3);this._setLogger(m==="custom"&&(o.from===void 0||o.to===void 0)?{period:m,from:T-86400,to:T}:{period:m})},A=this._loggerData,E=p.filter(m=>!o.hidden.includes(m.key)),D=A&&!A.loading&&!A.error?E.filter(m=>!(A.points[m.key]??[]).some(([,T])=>T!==null)):[],S=o.period==="custom"&&!Xt("custom",Date.now()/1e3,o.from,o.to),$=u`<div class="logger-controls">
        <label>${a(e,"logger_device")}
          <select @change=${m=>this._setLogger({device:m.target.value})}>
            ${l.map(m=>u`<option value=${m.id} ?selected=${m.id===c.id}>${x(m.label,e)}</option>`)}
          </select>
        </label>
        ${b.length?u`<span class="logger-group" role="group" aria-label=${a(e,"logger_presets")}>
              <span class="secondary">${a(e,"logger_presets")}</span>
              ${b.map(([m,T])=>u`<button type="button" class="filter-pill"
                @click=${()=>this._setLogger({keys:[...T],hidden:[]})}>${a(e,`preset_${m}`)}</button>`)}
            </span>`:_}
        <span class="logger-group" role="group" aria-label=${a(e,"logger_period")}>
          <span class="secondary">${a(e,"logger_period")}</span>
          ${Yt.map(m=>u`<button type="button" class="filter-pill ${o.period===m?"active":""}"
            aria-pressed=${o.period===m?"true":"false"} @click=${()=>H(m)}>${a(e,`logger_${m}`)}</button>`)}
        </span>
        ${o.period==="custom"?u`<span class="logger-group">
              <label>${a(e,"logger_from")} <input type="datetime-local" .value=${C(o.from)}
                @change=${m=>this._setLogger({from:j(m.target.value)})} /></label>
              <label>${a(e,"logger_to")} <input type="datetime-local" .value=${C(o.to)}
                @change=${m=>this._setLogger({to:j(m.target.value)})} /></label>
            </span>`:_}
        <span class="logger-group">
          <button type="button" class="filter-pill" ?disabled=${!p.length||S}
            @click=${()=>{this._loggerData=void 0,this._loadLogger()}}>${a(e,"logger_refresh")}</button>
          <button type="button" class="filter-pill" ?disabled=${!A||A.loading||!E.length}
            @click=${()=>this._loggerCsv(E,y)}>${a(e,"logger_csv")}</button>
        </span>
      </div>
      <details class="logger-series" ?open=${!p.length}>
        <summary>${a(e,"logger_series")} (${p.length})</summary>
        <div class="checks">${h.filter(m=>!m.onoff).map(k)}</div>
        ${h.some(m=>m.onoff)?u`<p class="secondary">${a(e,"logger_onoff")}</p><div class="checks">${h.filter(m=>m.onoff).map(k)}</div>`:_}
        ${g.length?u`<div class="checks">${g.map(k)}</div>`:_}
        ${p.length?u`<button type="button" class="link" @click=${()=>this._setLogger({keys:[],hidden:[]})}>${a(e,"logger_clear")}</button>`:_}
      </details>`;if(S)return u`${i}${$}<p class="secondary">${a(e,"logger_custom_invalid")}</p>`;if(!p.length)return u`${i}${$}<p class="secondary">${a(e,"logger_choose")}</p>`;if(!A)return u`${i}${$}<p class="secondary">${a(e,"loading")}</p>`;if(A.error)return u`${i}${$}<p class="error" role="status">${a(e,"logger_no_recorder")}</p>`;let{start:z,end:q}=A,Y=E.map(m=>({key:m.key,name:y(m),unit:m.unit,onoff:m.onoff,color:w(m.key),points:A.points[m.key]??[]})),K=q-z,X=new Intl.DateTimeFormat(n,{hour:"2-digit",minute:"2-digit"}),U=new Intl.DateTimeFormat(n,{day:"numeric",month:"short"}),oe=m=>m.toLocaleString(n,{maximumFractionDigits:2}),I=[A,o.keys,o.hidden,e],Q=this._loggerChart&&this._loggerChart.key.every((m,T)=>m===I[T])?this._loggerChart.result:Xr({shown:Y,start:z,end:q,offset:m=>-new Date(m*1e3).getTimezoneOffset()*60,tickText:(m,T)=>T>=86400?U.format(m*1e3):K>86400?`${U.format(m*1e3)} ${X.format(m*1e3)}`:X.format(m*1e3),valueText:oe,gapText:a(e,"logger_gap"),onText:a(e,"logger_on")});this._loggerChart={key:I,result:Q};let L=this._loggerHover,Z=L===void 0||!Y.length?_:(()=>{let m=qe(L,z,q)/Se*100,T=m>60?`right:${100-m}%`:`left:${m}%`;return u`<div class="logger-tip" style=${T} role="status">
        <div class="when">${new Date(L*1e3).toLocaleString(n)}</div>
        ${Y.map(O=>{let be=Be(O.points,L),dt=be===null?a(e,"logger_gap"):O.onoff?a(e,be?"logger_on":"logger_off"):`${oe(be)}${O.unit?` ${O.unit}`:""}`;return u`<div><span class="swatch" style=${`background:${O.color}`}></span>${O.name}: <b>${dt}</b></div>`})}
      </div>`})(),P=m=>{let T=m.currentTarget.querySelector("svg")?.getBoundingClientRect();if(!T||!T.width)return;let O=(m.clientX-T.left)/T.width*Se;this._loggerHover=O<B||O>B+ie?void 0:z+(O-B)/ie*K};return u`${i}${$}
      ${A.loading?u`<p class="secondary">${a(e,"loading")}</p>`:_}
      <div class="logger-chart" @pointermove=${P} @pointerleave=${()=>this._loggerHover=void 0}>
        <svg viewBox=${`0 0 ${Se} ${Q.height}`} role="img" aria-label=${a(e,"logger")}>
          ${Q.body}
          ${L!==void 0?M`<line class="cursor" x1=${qe(L,z,q)} x2=${qe(L,z,q)} y1=${ot} y2=${Q.axisTop}></line>`:_}
        </svg>
        ${Z}
      </div>
      <ul class="logger-legend">
        ${p.map(m=>{let T=o.hidden.includes(m.key);return u`<li><button type="button" class=${T?"off":""} aria-pressed=${T?"false":"true"}
            @click=${()=>this._setLogger({hidden:T?o.hidden.filter(O=>O!==m.key):[...o.hidden,m.key]})}>
            <span class="swatch" style=${`background:${w(m.key)}`}></span>${y(m)}${m.unit?` (${m.unit})`:""}
          </button></li>`})}
        <li class="secondary"><span class="swatch gap"></span>${a(e,"logger_gap")}</li>
      </ul>
      <p class="secondary">${a(e,"logger_hide_hint")}</p>
      ${D.length?u`<p class="secondary">${a(e,"logger_no_data",{names:D.map(y).join(", ")})}</p>`:_}
      ${A.hourly.length?u`<p class="secondary">${a(e,"logger_hourly")}</p>`:_}`}_loggerCsv(t,e){let n=this._loggerData;if(!n)return;let i=Ur(t.map(d=>({label:e(d),unit:d.unit,onoff:d.onoff,hourly:n.hourly.includes(d.key),points:n.points[d.key]??[]})),n.start,n.end,this._lang),o=new Blob([i],{type:"text/csv;charset=utf-8"}),l=document.createElement("a");l.href=URL.createObjectURL(o);let c=Qt(n.start).slice(0,16).replace(" ","T").replace(":","");l.download=`weishaupt-logger-${this._logger?.device??""}-${c}.csv`,l.click(),window.setTimeout(()=>URL.revokeObjectURL(l.href),1e3)}async _snapshotCall(t){try{return this._snapshotError=void 0,await this.hass.callWS({...t,entry_id:this._entryId})}catch(e){let n=e;this._snapshotError=n?.code==="too_many"?a(this._lang,"snapshot_too_many",{max:Ls}):n?.code==="not_found"?a(this._lang,"snapshot_not_found"):n?.message??String(e);return}}async _loadSnapshots(){this._entryId&&(this._snapshots=await this._snapshotCall({type:"weishaupt/panel/snapshots"})??[])}async _takeSnapshot(t){let e=Ft(Oe(t,this._readings,this._lang));await this._snapshotCall({type:"weishaupt/panel/snapshot_save",name:this._snapshotName,rows:e})&&(this._snapshotName="",await this._loadSnapshots())}async _snapshot(t){if(!this._snapshotCache[t]){let e=await this._snapshotCall({type:"weishaupt/panel/snapshot",snapshot_id:t});e&&(this._snapshotCache[t]=e)}return this._snapshotCache[t]}async _startCompare(t,e=J){let n=await this._snapshot(t),i=e===J?J:await this._snapshot(e);n&&i&&(this._compare={a:n,b:i})}async _deleteSnapshot(t){if(this._deleting!==t){this._deleting=t;return}this._deleting=void 0,await this._snapshotCall({type:"weishaupt/panel/snapshot_delete",snapshot_id:t}),delete this._snapshotCache[t],this._compare&&(this._compare.a.id===t||this._compare.b!==J&&this._compare.b.id===t)&&(this._compare=void 0),await this._loadSnapshots()}_snapshotsView(t){let e=this._lang,n=Oe(t,this._readings,e),i=n.filter(d=>d.raw!==null).length,o=this._snapshots,l=d=>new Date(d*1e3).toLocaleString(re(e)),c=d=>d.name||l(d.time);return u`<h2>${a(e,"snapshots")}</h2>
      <p class="secondary">${a(e,"snapshots_hint",{read:i,total:n.length})}</p>
      <form class="snapshot-take" @submit=${d=>{d.preventDefault(),this._takeSnapshot(t)}}>
        <label>${a(e,"snapshot_name")}
          <input type="text" maxlength="80" .value=${this._snapshotName}
            @input=${d=>this._snapshotName=d.target.value} />
        </label>
        <button class="primary" type="submit" ?disabled=${!i}>${a(e,"snapshot_take",{n:i})}</button>
      </form>
      ${this._snapshotError?u`<p class="error" role="alert">${this._snapshotError}</p>`:_}
      ${o===void 0?u`<p class="secondary">${a(e,"loading")}</p>`:o.length===0?u`<p class="secondary">${a(e,"snapshots_empty")}</p>`:u`<div class="scroll"><table class="stack" role="table">
              <thead role="rowgroup"><tr role="row">
                <th scope="col" role="columnheader">${a(e,"journal_time")}</th>
                <th scope="col" role="columnheader">${a(e,"snapshot_name")}</th>
                <th scope="col" role="columnheader">${a(e,"journal_user")}</th>
                <th scope="col" role="columnheader">${a(e,"snapshot_count")}</th>
                <th scope="col" role="columnheader">${a(e,"definitions")}</th>
                <th scope="col" role="columnheader"><span class="visually-hidden">${a(e,"snapshot_actions")}</span></th>
              </tr></thead>
              <tbody role="rowgroup">${o.map(d=>u`<tr role="row">
                <td role="cell" class="nowrap" data-label=${a(e,"journal_time")}>${l(d.time)}</td>
                <td role="cell" data-label=${a(e,"snapshot_name")}>${d.name}</td>
                <td role="cell" data-label=${a(e,"journal_user")}>${d.user??"\u2014"}</td>
                <td role="cell" class="num" data-label=${a(e,"snapshot_count")}>${d.count}</td>
                <td role="cell" data-label=${a(e,"definitions")}>${d.definitions??"\u2014"}</td>
                <td role="cell" class="nowrap">
                  <button class="link" @click=${()=>this._startCompare(d.id)}>${a(e,"snapshot_compare")}</button>
                  <button class=${this._deleting===d.id?"primary":"ghost"} @click=${()=>this._deleteSnapshot(d.id)}>
                    ${a(e,this._deleting===d.id?"snapshot_delete_confirm":"snapshot_delete")}</button>
                </td>
              </tr>`)}</tbody>
            </table></div>`}
      ${this._compare&&o?this._comparison(this._compare,o,n,c):_}`}_comparison(t,e,n,i){let o=this._lang,{a:l,b:c}=t,d=c===J?Ft(n):c.rows,h=lr(l.rows,d,n),p=c===J?J:c.id;return u`<section class="comparison">
      <h3>${a(o,"snapshot_comparing",{name:i(l)})}
        <select aria-label=${a(o,"snapshot_with")}
          @change=${g=>this._startCompare(l.id,g.target.value)}>
          <option value=${J} ?selected=${p===J}>${a(o,"snapshot_now")}</option>
          ${e.filter(g=>g.id!==l.id).map(g=>u`<option value=${g.id} ?selected=${p===g.id}>
            ${i(g)}</option>`)}
        </select>
        <button class="ghost" type="button" aria-label=${a(o,"dismiss")} @click=${()=>this._compare=void 0}>×</button>
      </h3>
      <p class="secondary">
        ${h.length?a(o,h.length===1?"snapshot_differences_one":"snapshot_differences",{n:h.length}):a(o,"snapshot_same")}
        ${c===J?a(o,"snapshot_now_hint"):_}
      </p>
      ${h.length?u`<div class="scroll"><table class="stack" role="table">
            <thead role="rowgroup"><tr role="row">
              <th scope="col" role="columnheader">${a(o,"col_device")}</th>
              <th scope="col" role="columnheader">${a(o,"col_menu")}</th>
              <th scope="col" role="columnheader">${a(o,"col_label")}</th>
              <th scope="col" role="columnheader">${i(l)}</th>
              <th scope="col" role="columnheader">${c===J?a(o,"snapshot_now_column"):i(c)}</th>
            </tr></thead>
            <tbody role="rowgroup">${h.map(g=>u`<tr role="row">
              <td role="cell" data-label=${a(o,"col_device")}>${g.device}</td><td role="cell" data-label=${a(o,"col_menu")}>${g.menu}</td><td role="cell" data-label=${a(o,"col_label")}>${g.label}</td>
              <td role="cell" data-label=${i(l)}>${g.before??u`<span class="secondary">${a(o,"snapshot_absent")}</span>`}</td>
              <td role="cell" data-label=${c===J?a(o,"snapshot_now_column"):i(c)}>${g.after??u`<span class="secondary">${a(o,"snapshot_absent")}</span>`}</td>
            </tr>`)}</tbody>
          </table></div>`:_}
    </section>`}async _loadJournal(){let t=this._entryId;if(t)try{let e=await this.hass.callWS({type:"weishaupt/panel/journal",entry_id:t,language:this._lang});if(this._entryId!==t)return;this._journal=e,this._journalError=void 0}catch(e){this._entryId===t&&(this._journalError=e.message)}}_journalView(){return Un(this._lang,this._journal,Fs,()=>this._loadJournal(),this._journalError)}_entryEntities(t){let e=new Set;for(let n of t.devices)for(let i of n.rows)i.entity_id&&e.add(i.entity_id),i.follow&&e.add(i.follow.entity_id);return e}_view(t){let e=this._available?null:this._readings;if(this._glance?.hass!==this.hass||this._glance.tree!==t||this._glance.readings!==e){let n=this._entryEntities(t),i=Nt(this.hass,n),o=new Map;if(e){let l=er(this.hass,t.devices.flatMap(c=>c.rows),e,this._lang);i.units=Nt(l.hass,n).units,o=l.last}this._glance={hass:this.hass,tree:t,readings:e,view:i,last:o}}return this._glance.view}_pendingFaults(t){let e={};for(let n of this._view(t).faults){let i=rt(n,t.devices,this._faults??[])?.device;i&&(e[i]=(e[i]??0)+1)}return e}_faultDevice(t,e){let n=rt(e,t.devices,this._faults??[]),i=t.devices.find(l=>l.id===n?.device);if(i)return x(i.label,this._lang);let o=this.hass.states[e.entity_id];return o?Ot(this.hass,{slot:"",entity_id:e.entity_id,state:o}):e.entity_id}_faultLink(t,e){let n=this._lang,i=rt(e,t.devices,this._faults??[]);return i?u`<button
      class="link"
      @click=${()=>{this._device=i.device,this._menu=i.faults?lt:i.menu??void 0,this._searchActive()&&this._clearSearch()}}
    >
      ${a(n,i.faults?"fault_banner_open":"fault_banner_value")}
    </button>`:u`<button class="link" @click=${()=>this._open(e.entity_id)}>${a(n,"fault_banner_value")}</button>`}_faultBanner(t){let e=this._lang,n=this._view(t).faults;if(!n.length)return _;let i=n.slice(0,3);return u`<div class="message error fault-banner" role="alert">
      ${i.map(o=>u`<div>
          ${a(e,"fault_banner",{device:this._faultDevice(t,o),fault:o.text??o.code??a(e,"ov_fault_bit")})}
          ${this._faultLink(t,o)}
        </div>`)}
      ${n.length>i.length?u`<div>
            <button class="link" @click=${()=>this._menu=Ee}>${a(e,"fault_banner_more",{n:n.length-i.length})}</button>
          </div>`:_}
    </div>`}_overview(t){let e=this._lang,n=this._view(t),i=t.writes;return u`<h2>${a(e,"ov_title")}</h2>
      <p class="secondary">
        ${a(e,"ov_hint")} · ${a(e,"ov_definitions",{version:t.definitions.version})}${i?u` · ${a(e,"writes")}: ${a(e,this._switchOn()?"switch_on":"switch_off")},
              ${a(e,"per_hour",{n:i.writes_last_hour,max:i.max_per_hour})}`:_}
      </p>
      <h3>${a(e,"ov_faults")}</h3>
      ${n.faults.length?u`<ul class="ov-faults">
            ${n.faults.map(o=>u`<li>
                <strong>${this._faultDevice(t,o)}</strong>
                — ${o.text??o.code??a(e,"ov_fault_bit")} ${this._faultLink(t,o)}
              </li>`)}
          </ul>`:u`<p class="secondary">${a(e,n.faults_known?"ov_no_fault":"ov_fault_unknown")}</p>`}
      ${n.units.length?u`<div class="overview">
            ${n.units.map(o=>u`<section class="ov-unit">
                <h3>${nr(this.hass,o,e)}</h3>
                <dl class="facts">
                  ${o.facts.map(l=>u`<div class="fact">
                      <dt>${Ot(this.hass,l)}</dt>
                      <dd><button class="link" @click=${()=>this._open(l.entity_id)}>${this._glance?.last.get(l.entity_id)??tr(this.hass,l.state)}</button></dd>
                    </div>`)}
                </dl>
              </section>`)}
          </div>`:u`<p class="secondary">${a(e,"ov_empty")}</p>`}`}_definitions(t){return Gn(t,this._lang,this._switchOn())}};Ue.properties={hass:{attribute:!1},narrow:{type:Boolean},_installations:{state:!0},_entryId:{state:!0},_tree:{state:!0},_readings:{state:!0},_programs:{state:!0},_available:{state:!0},_device:{state:!0},_menu:{state:!0},_error:{state:!0},_tick:{state:!0},_queued:{state:!0},_reloading:{state:!0},_editing:{state:!0},_draft:{state:!0},_rowResult:{state:!0},_busy:{state:!0},_dialog:{state:!0},_weekDraft:{state:!0},_weekResult:{state:!0},_faults:{state:!0},_reads:{state:!0},_pending:{state:!0},_followNote:{state:!0},_hideZeroFaults:{state:!0},_query:{state:!0},_filter:{state:!0},_codeSort:{state:!0},_dragPreview:{state:!0},_dragError:{state:!0},_journal:{state:!0},_journalError:{state:!0},_history:{state:!0},_copy:{state:!0},_snapshots:{state:!0},_snapshotName:{state:!0},_compare:{state:!0},_snapshotError:{state:!0},_deleting:{state:!0},_logger:{state:!0},_loggerData:{state:!0},_loggerHover:{state:!0},_folds:{state:!0},_navOpen:{state:!0},_moreOpen:{state:!0}},Ue.styles=[je(Vn),Te`
    .overview {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(240px, 100%), 1fr));
      gap: 12px;
    }
  `,je(Kn)];customElements.get("weishaupt-panel")||customElements.define("weishaupt-panel",Ue);function ts(s){let[r,t]=s.split(":").map(Number);return r*60+(t||0)}export{Ue as WeishauptPanel};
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
