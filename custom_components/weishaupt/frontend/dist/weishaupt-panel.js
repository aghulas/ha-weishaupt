var Ke=globalThis,Ue=Ke.ShadowRoot&&(Ke.ShadyCSS===void 0||Ke.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ot=Symbol(),Yt=new WeakMap,ke=class{constructor(r,t,e){if(this._$cssResult$=!0,e!==ot)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=r,this.t=t}get styleSheet(){let r=this.o,t=this.t;if(Ue&&r===void 0){let e=t!==void 0&&t.length===1;e&&(r=Yt.get(t)),r===void 0&&((this.o=r=new CSSStyleSheet).replaceSync(this.cssText),e&&Yt.set(t,r))}return r}toString(){return this.cssText}},Ge=i=>new ke(typeof i=="string"?i:i+"",void 0,ot),xe=(i,...r)=>{let t=i.length===1?i[0]:r.reduce((e,n,s)=>e+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+i[s+1],i[0]);return new ke(t,i,ot)},Qt=(i,r)=>{if(Ue)i.adoptedStyleSheets=r.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of r){let e=document.createElement("style"),n=Ke.litNonce;n!==void 0&&e.setAttribute("nonce",n),e.textContent=t.cssText,i.appendChild(e)}},at=Ue?i=>i:i=>i instanceof CSSStyleSheet?(r=>{let t="";for(let e of r.cssRules)t+=e.cssText;return Ge(t)})(i):i;var{is:Fr,defineProperty:qr,getOwnPropertyDescriptor:Br,getOwnPropertyNames:Ir,getOwnPropertySymbols:Vr,getPrototypeOf:Kr}=Object,Ze=globalThis,en=Ze.trustedTypes,Ur=en?en.emptyScript:"",Gr=Ze.reactiveElementPolyfillSupport,Se=(i,r)=>i,lt={toAttribute(i,r){switch(r){case Boolean:i=i?Ur:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,r){let t=i;switch(r){case Boolean:t=i!==null;break;case Number:t=i===null?null:Number(i);break;case Object:case Array:try{t=JSON.parse(i)}catch{t=null}}return t}},nn=(i,r)=>!Fr(i,r),tn={attribute:!0,type:String,converter:lt,reflect:!1,useDefault:!1,hasChanged:nn};Symbol.metadata??=Symbol("metadata"),Ze.litPropertyMetadata??=new WeakMap;var ne=class extends HTMLElement{static addInitializer(r){this._$Ei(),(this.l??=[]).push(r)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(r,t=tn){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(r)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(r,t),!t.noAccessor){let e=Symbol(),n=this.getPropertyDescriptor(r,e,t);n!==void 0&&qr(this.prototype,r,n)}}static getPropertyDescriptor(r,t,e){let{get:n,set:s}=Br(this.prototype,r)??{get(){return this[t]},set(o){this[t]=o}};return{get:n,set(o){let l=n?.call(this);s?.call(this,o),this.requestUpdate(r,l,e)},configurable:!0,enumerable:!0}}static getPropertyOptions(r){return this.elementProperties.get(r)??tn}static _$Ei(){if(this.hasOwnProperty(Se("elementProperties")))return;let r=Kr(this);r.finalize(),r.l!==void 0&&(this.l=[...r.l]),this.elementProperties=new Map(r.elementProperties)}static finalize(){if(this.hasOwnProperty(Se("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Se("properties"))){let t=this.properties,e=[...Ir(t),...Vr(t)];for(let n of e)this.createProperty(n,t[n])}let r=this[Symbol.metadata];if(r!==null){let t=litPropertyMetadata.get(r);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[t,e]of this.elementProperties){let n=this._$Eu(t,e);n!==void 0&&this._$Eh.set(n,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(r){let t=[];if(Array.isArray(r)){let e=new Set(r.flat(1/0).reverse());for(let n of e)t.unshift(at(n))}else r!==void 0&&t.push(at(r));return t}static _$Eu(r,t){let e=t.attribute;return e===!1?void 0:typeof e=="string"?e:typeof r=="string"?r.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(r=>this.enableUpdating=r),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(r=>r(this))}addController(r){(this._$EO??=new Set).add(r),this.renderRoot!==void 0&&this.isConnected&&r.hostConnected?.()}removeController(r){this._$EO?.delete(r)}_$E_(){let r=new Map,t=this.constructor.elementProperties;for(let e of t.keys())this.hasOwnProperty(e)&&(r.set(e,this[e]),delete this[e]);r.size>0&&(this._$Ep=r)}createRenderRoot(){let r=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Qt(r,this.constructor.elementStyles),r}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(r=>r.hostConnected?.())}enableUpdating(r){}disconnectedCallback(){this._$EO?.forEach(r=>r.hostDisconnected?.())}attributeChangedCallback(r,t,e){this._$AK(r,e)}_$ET(r,t){let e=this.constructor.elementProperties.get(r),n=this.constructor._$Eu(r,e);if(n!==void 0&&e.reflect===!0){let s=(e.converter?.toAttribute!==void 0?e.converter:lt).toAttribute(t,e.type);this._$Em=r,s==null?this.removeAttribute(n):this.setAttribute(n,s),this._$Em=null}}_$AK(r,t){let e=this.constructor,n=e._$Eh.get(r);if(n!==void 0&&this._$Em!==n){let s=e.getPropertyOptions(n),o=typeof s.converter=="function"?{fromAttribute:s.converter}:s.converter?.fromAttribute!==void 0?s.converter:lt;this._$Em=n;let l=o.fromAttribute(t,s.type);this[n]=l??this._$Ej?.get(n)??l,this._$Em=null}}requestUpdate(r,t,e,n=!1,s){if(r!==void 0){let o=this.constructor;if(n===!1&&(s=this[r]),e??=o.getPropertyOptions(r),!((e.hasChanged??nn)(s,t)||e.useDefault&&e.reflect&&s===this._$Ej?.get(r)&&!this.hasAttribute(o._$Eu(r,e))))return;this.C(r,t,e)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(r,t,{useDefault:e,reflect:n,wrapped:s},o){e&&!(this._$Ej??=new Map).has(r)&&(this._$Ej.set(r,o??t??this[r]),s!==!0||o!==void 0)||(this._$AL.has(r)||(this.hasUpdated||e||(t=void 0),this._$AL.set(r,t)),n===!0&&this._$Em!==r&&(this._$Eq??=new Set).add(r))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let r=this.scheduleUpdate();return r!=null&&await r,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,s]of this._$Ep)this[n]=s;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[n,s]of e){let{wrapped:o}=s,l=this[n];o!==!0||this._$AL.has(n)||l===void 0||this.C(n,void 0,s,l)}}let r=!1,t=this._$AL;try{r=this.shouldUpdate(t),r?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(e){throw r=!1,this._$EM(),e}r&&this._$AE(t)}willUpdate(r){}_$AE(r){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(r)),this.updated(r)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(r){return!0}update(r){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(r){}firstUpdated(r){}};ne.elementStyles=[],ne.shadowRootOptions={mode:"open"},ne[Se("elementProperties")]=new Map,ne[Se("finalized")]=new Map,Gr?.({ReactiveElement:ne}),(Ze.reactiveElementVersions??=[]).push("2.1.2");var gt=globalThis,rn=i=>i,Je=gt.trustedTypes,sn=Je?Je.createPolicy("lit-html",{createHTML:i=>i}):void 0,un="$lit$",ie=`lit$${Math.random().toFixed(9).slice(2)}$`,hn="?"+ie,Zr=`<${hn}>`,de=document,Re=()=>de.createComment(""),je=i=>i===null||typeof i!="object"&&typeof i!="function",mt=Array.isArray,Jr=i=>mt(i)||typeof i?.[Symbol.iterator]=="function",dt=`[ 	
\f\r]`,Ee=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,on=/-->/g,an=/>/g,ae=RegExp(`>|${dt}(?:([^\\s"'>=/]+)(${dt}*=${dt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ln=/'/g,dn=/"/g,pn=/^(?:script|style|textarea|title)$/i,ft=i=>(r,...t)=>({_$litType$:i,strings:r,values:t}),u=ft(1),D=ft(2),xs=ft(3),ce=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),cn=new WeakMap,le=de.createTreeWalker(de,129);function _n(i,r){if(!mt(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return sn!==void 0?sn.createHTML(r):r}var Xr=(i,r)=>{let t=i.length-1,e=[],n,s=r===2?"<svg>":r===3?"<math>":"",o=Ee;for(let l=0;l<t;l++){let c=i[l],d,h,_=-1,g=0;for(;g<c.length&&(o.lastIndex=g,h=o.exec(c),h!==null);)g=o.lastIndex,o===Ee?h[1]==="!--"?o=on:h[1]!==void 0?o=an:h[2]!==void 0?(pn.test(h[2])&&(n=RegExp("</"+h[2],"g")),o=ae):h[3]!==void 0&&(o=ae):o===ae?h[0]===">"?(o=n??Ee,_=-1):h[1]===void 0?_=-2:(_=o.lastIndex-h[2].length,d=h[1],o=h[3]===void 0?ae:h[3]==='"'?dn:ln):o===dn||o===ln?o=ae:o===on||o===an?o=Ee:(o=ae,n=void 0);let v=o===ae&&i[l+1].startsWith("/>")?" ":"";s+=o===Ee?c+Zr:_>=0?(e.push(d),c.slice(0,_)+un+c.slice(_)+ie+v):c+ie+(_===-2?l:v)}return[_n(i,s+(i[t]||"<?>")+(r===2?"</svg>":r===3?"</math>":"")),e]},Ae=class i{constructor({strings:r,_$litType$:t},e){let n;this.parts=[];let s=0,o=0,l=r.length-1,c=this.parts,[d,h]=Xr(r,t);if(this.el=i.createElement(d,e),le.currentNode=this.el.content,t===2||t===3){let _=this.el.content.firstChild;_.replaceWith(..._.childNodes)}for(;(n=le.nextNode())!==null&&c.length<l;){if(n.nodeType===1){if(n.hasAttributes())for(let _ of n.getAttributeNames())if(_.endsWith(un)){let g=h[o++],v=n.getAttribute(_).split(ie),y=/([.?@])?(.*)/.exec(g);c.push({type:1,index:s,name:y[2],strings:v,ctor:y[1]==="."?ut:y[1]==="?"?ht:y[1]==="@"?pt:be}),n.removeAttribute(_)}else _.startsWith(ie)&&(c.push({type:6,index:s}),n.removeAttribute(_));if(pn.test(n.tagName)){let _=n.textContent.split(ie),g=_.length-1;if(g>0){n.textContent=Je?Je.emptyScript:"";for(let v=0;v<g;v++)n.append(_[v],Re()),le.nextNode(),c.push({type:2,index:++s});n.append(_[g],Re())}}}else if(n.nodeType===8)if(n.data===hn)c.push({type:2,index:s});else{let _=-1;for(;(_=n.data.indexOf(ie,_+1))!==-1;)c.push({type:7,index:s}),_+=ie.length-1}s++}}static createElement(r,t){let e=de.createElement("template");return e.innerHTML=r,e}};function fe(i,r,t=i,e){if(r===ce)return r;let n=e!==void 0?t._$Co?.[e]:t._$Cl,s=je(r)?void 0:r._$litDirective$;return n?.constructor!==s&&(n?._$AO?.(!1),s===void 0?n=void 0:(n=new s(i),n._$AT(i,t,e)),e!==void 0?(t._$Co??=[])[e]=n:t._$Cl=n),n!==void 0&&(r=fe(i,n._$AS(i,r.values),n,e)),r}var ct=class{constructor(r,t){this._$AV=[],this._$AN=void 0,this._$AD=r,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(r){let{el:{content:t},parts:e}=this._$AD,n=(r?.creationScope??de).importNode(t,!0);le.currentNode=n;let s=le.nextNode(),o=0,l=0,c=e[0];for(;c!==void 0;){if(o===c.index){let d;c.type===2?d=new ze(s,s.nextSibling,this,r):c.type===1?d=new c.ctor(s,c.name,c.strings,this,r):c.type===6&&(d=new _t(s,this,r)),this._$AV.push(d),c=e[++l]}o!==c?.index&&(s=le.nextNode(),o++)}return le.currentNode=de,n}p(r){let t=0;for(let e of this._$AV)e!==void 0&&(e.strings!==void 0?(e._$AI(r,e,t),t+=e.strings.length-2):e._$AI(r[t])),t++}},ze=class i{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(r,t,e,n){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=r,this._$AB=t,this._$AM=e,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let r=this._$AA.parentNode,t=this._$AM;return t!==void 0&&r?.nodeType===11&&(r=t.parentNode),r}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(r,t=this){r=fe(this,r,t),je(r)?r===p||r==null||r===""?(this._$AH!==p&&this._$AR(),this._$AH=p):r!==this._$AH&&r!==ce&&this._(r):r._$litType$!==void 0?this.$(r):r.nodeType!==void 0?this.T(r):Jr(r)?this.k(r):this._(r)}O(r){return this._$AA.parentNode.insertBefore(r,this._$AB)}T(r){this._$AH!==r&&(this._$AR(),this._$AH=this.O(r))}_(r){this._$AH!==p&&je(this._$AH)?this._$AA.nextSibling.data=r:this.T(de.createTextNode(r)),this._$AH=r}$(r){let{values:t,_$litType$:e}=r,n=typeof e=="number"?this._$AC(r):(e.el===void 0&&(e.el=Ae.createElement(_n(e.h,e.h[0]),this.options)),e);if(this._$AH?._$AD===n)this._$AH.p(t);else{let s=new ct(n,this),o=s.u(this.options);s.p(t),this.T(o),this._$AH=s}}_$AC(r){let t=cn.get(r.strings);return t===void 0&&cn.set(r.strings,t=new Ae(r)),t}k(r){mt(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,e,n=0;for(let s of r)n===t.length?t.push(e=new i(this.O(Re()),this.O(Re()),this,this.options)):e=t[n],e._$AI(s),n++;n<t.length&&(this._$AR(e&&e._$AB.nextSibling,n),t.length=n)}_$AR(r=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);r!==this._$AB;){let e=rn(r).nextSibling;rn(r).remove(),r=e}}setConnected(r){this._$AM===void 0&&(this._$Cv=r,this._$AP?.(r))}},be=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(r,t,e,n,s){this.type=1,this._$AH=p,this._$AN=void 0,this.element=r,this.name=t,this._$AM=n,this.options=s,e.length>2||e[0]!==""||e[1]!==""?(this._$AH=Array(e.length-1).fill(new String),this.strings=e):this._$AH=p}_$AI(r,t=this,e,n){let s=this.strings,o=!1;if(s===void 0)r=fe(this,r,t,0),o=!je(r)||r!==this._$AH&&r!==ce,o&&(this._$AH=r);else{let l=r,c,d;for(r=s[0],c=0;c<s.length-1;c++)d=fe(this,l[e+c],t,c),d===ce&&(d=this._$AH[c]),o||=!je(d)||d!==this._$AH[c],d===p?r=p:r!==p&&(r+=(d??"")+s[c+1]),this._$AH[c]=d}o&&!n&&this.j(r)}j(r){r===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,r??"")}},ut=class extends be{constructor(){super(...arguments),this.type=3}j(r){this.element[this.name]=r===p?void 0:r}},ht=class extends be{constructor(){super(...arguments),this.type=4}j(r){this.element.toggleAttribute(this.name,!!r&&r!==p)}},pt=class extends be{constructor(r,t,e,n,s){super(r,t,e,n,s),this.type=5}_$AI(r,t=this){if((r=fe(this,r,t,0)??p)===ce)return;let e=this._$AH,n=r===p&&e!==p||r.capture!==e.capture||r.once!==e.once||r.passive!==e.passive,s=r!==p&&(e===p||n);n&&this.element.removeEventListener(this.name,this,e),s&&this.element.addEventListener(this.name,this,r),this._$AH=r}handleEvent(r){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,r):this._$AH.handleEvent(r)}},_t=class{constructor(r,t,e){this.element=r,this.type=6,this._$AN=void 0,this._$AM=t,this.options=e}get _$AU(){return this._$AM._$AU}_$AI(r){fe(this,r)}};var Yr=gt.litHtmlPolyfillSupport;Yr?.(Ae,ze),(gt.litHtmlVersions??=[]).push("3.3.3");var gn=(i,r,t)=>{let e=t?.renderBefore??r,n=e._$litPart$;if(n===void 0){let s=t?.renderBefore??null;e._$litPart$=n=new ze(r.insertBefore(Re(),s),s,void 0,t??{})}return n._$AI(i),n};var bt=globalThis,ee=class extends ne{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let r=super.createRenderRoot();return this.renderOptions.renderBefore??=r.firstChild,r}update(r){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(r),this._$Do=gn(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return ce}};ee._$litElement$=!0,ee.finalized=!0,bt.litElementHydrateSupport?.({LitElement:ee});var Qr=bt.litElementPolyfillSupport;Qr?.({LitElement:ee});(bt.litElementVersions??=[]).push("4.2.2");var Xe="-",ve={en:{title:"Weishaupt",installation:"Installation",devices:"Devices",definitions:"Definitions",programs:"Weekly programs",loading:"Loading\u2026",no_installation:"No Weishaupt installation is loaded.",unavailable:"ebusd does not answer: the values shown are the last ones read.",value:"Value",name:"Name",age:"Read",range:"Range",write:"Write",entity:"Entity",open:"Open",comfort:"comfort",regulation:"regulation",read_only:"read only",not_loaded:"not loaded by ebusd",not_listened:"not read: no enabled entity",waiting:"waiting for the first reading",not_available:"not available",seconds_ago:"{n} s ago",minutes_ago:"{n} min ago",hours_ago:"{n} h ago",days_ago:"{n} d ago",passive:"sent by the device",experimental:"experimental: meaning not verified",clock_offset:"Clock master",clock_line:"{label}: {text}",clock_ahead:"{n} s ahead",clock_behind:"{n} s behind",clock_on_time:"on time",software:"Software",hardware:"Hardware",address:"Bus address",in_use:"In use",source_bundled:"shipped with the integration",source_file:"file beside the configuration: {file}",refused:"Files not used",mismatches:"Differences with ebusd",named_from_metadata:"Entities named from the definitions",not_named:"Entities waiting for a name",messages:"Messages",usable:"{usable} of {messages} loaded by ebusd as described",writes:"Writes",writes_off:"disabled in the options",switch_on:"switch on",switch_off:"switch off",capability:"run-time checksum: {value}",mode_follow:"follows the running ebusd ({n} known)",mode_pinned:"pinned ({n} known)",per_hour:"{n} of {max} this hour",ebusd:"ebusd",unknown_addresses:"Addresses answering that no definition knows",none:"none",day_unread:"not read yet",day_none:"no range",editable:"editable through its program-day entities",not_editable:"read only: not proven writable on this device",not_read_program:"not loaded by ebusd",program_not_listened:"not read by any enabled entity: read it once now, or enable the program sensor to keep it up to date",write_hint:"Change a setting with its button Change (the writes switch must be on). Comfort: written at once and read back; regulation: after a confirmation in this panel. Open shows the entity.",description:"Description",no_sensor:"no sensor",setting_off:"off",kept:"kept from before the reload, read again soon",through:"through {circuit}",read_now:"Read now",read_cost:"{n} requests to the bus, about {s} s, once",read_queued:"{n} requests queued; the grid fills in as they are answered",readable:"{usable} of {readable} readable messages loaded by ebusd as described",not_usable:"Messages not read",reason_write_only:"write only",reason_device_absent:"device not on the bus",absent_circuit:"{circuit}: {n} messages, device not on the bus",reason_mismatch:"not loaded as described",reason_superseded:"decoded by the device's own message",reason_not_established:"manager and boiler on one bus: not established",reason_experimental:"experimental read: only when the bridge's experimental reads are on",reason_other:"not read",disabled:"disabled",reloading:"The integration was reloaded: loading again\u2026",read_only_settings:"Settings left read-only",edit:"Change",write_now:"Write",cancel:"Cancel",confirm:"Write to the controller",confirm_clock:"Send the time",confirm_title:"Confirm: {setting} \u2014 {device}",current:"Current value",new_value:"New value",allowed:"Allowed",path:"Written to bus address {address}, register {register}, from source address {source} ({source_text}). Read back right after.",path_short:"bus address {address}, register {register}, from {source}",regulation_note:"This setting changes how the heating is regulated: it is written after your confirmation.",comfort_note:"Comfort setting: written at once and read back.",writing:"Writing\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Not written: {message}",not_offered_writes_disabled:"writes are not enabled in the options",not_offered:"not offered on this installation: {reason}",switch_off_hint:"The writes switch is off: turn it on to write.",edit_days:"Edit",write_days:"Write the changed days",discard:"Discard changes",copy_to:"Copy to",copy:"Copy",cost:"{days} days changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",cost_one:"1 day changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",interrupted:"no answer from Home Assistant (connection interrupted): the write may or may not have been sent; check the value read back",drag_hint:"Type the ranges, or drag on the bar to add one in quarters of an hour; a click on a range removes it.",day_format:"use HH:MM-HH:MM, up to three ranges, or -",day_quarter:"times must be quarters of an hour, from 00:00 to 24:00",day_order:"a range must end after it starts",day_too_many:"at most three ranges",day_overlap:"ranges must not overlap",set_clock:"Set the clock",options:"Options",clock_confirm:"Will send Home Assistant's time at second 00 of the next minute ({send_at}), to bus address fe from source address 31. If the bus is not free within {late} s of second 00, nothing is sent.",clock_sent:"Sent {requested} ({frame}): {result}",clock_current:"Clock master now: {current}",col_device:"Device",col_menu:"Menu",col_label:"Setting",col_value:"Value",col_unit:"Unit",col_range:"Range (step) or choices",col_writable:"Writable",col_code:"Vendor code",col_scheme:"Code scheme",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Sort by vendor code",report_codes:"Vendor codes: {schemes}.",report:"Printable report",export_csv:"Export CSV",report_title:"Settings of the installation",report_subtitle:"{date} \xB7 definitions {version} \xB7 read by the Weishaupt integration of Home Assistant",report_no_factory:"Factory values: the definitions do not carry them yet. An empty value was not read when the report was made.",report_blocked:"The browser blocked the report window: allow pop-ups for Home Assistant and try again.",faults:"Faults",fault_history:"Fault history",fault_counters:"Fault counters",fault_log:"Fault log of the system manager (selected entry)",fault_code:"Code",fault_text:"Text",fault_slot:"Slot",fault_values:"Values stored with it",fault_number:"Fault",fault_count:"Count",fault_none:"no fault stored",fault_unordered:"Order unknown: the pointer to the last entry is not read.",fault_no_time:"The boiler stores no time with an entry.",fault_log_fields:"Entry {id}: code {code}, type {type}, origin {device}, {time}",fault_log_hint:"The operating unit of the system manager selects the entry shown; selecting another one is a write, which the panel does not do.",faults_unread:"{n} of these messages are read by no enabled entity.",faults_read_once:"Read once on demand: not kept up to date unless their entities are enabled.",read_nothing:"Nothing to request: these messages are already read by enabled entities or waiting.",card_name:"Weishaupt weekly program",card_description:"The week grid of one weekly program of a Weishaupt controller.",card_no_entity:"Choose a program sensor of the Weishaupt integration in the card's settings.",card_missing:"{entity} does not exist, or is disabled: enable it in Settings \u2192 Entities (program sensors are created disabled).",card_unavailable:"{entity} is unavailable: ebusd or the controller does not answer.",card_unread:"not read yet",card_editor_entity:"Program sensor",card_editor_title:"Title (optional)",card_editor_today:"Mark today",card_editor_hint:"Program sensors are created disabled: a program not listed here is enabled in Settings \u2192 Entities.",card_edit:"Edit",card_edited_on:"Read from the store of {device}: change this program there.",edited_on_program:"Read from the store of {device}: change {program} of {device}; a change sent here would be acknowledged and lost.",edited_on_setting:"kept by {device}: changed there",stored_only_badge:"stored only",stored_only_note:"Stored in this device only: not followed by the installation (hot water follows the system manager).",card_type_hint:"Type up to three ranges a day, HH:MM-HH:MM, or - for none; only changed days are written.",card_edit_admin:"Days are changed by administrators, here or in the Weishaupt panel.",card_not_writable:"This program is not proven writable on its device: read only.",card_writing_day:"{day}: writing\u2026",card_written_day:"{day}: written and read back",card_failed_day:"{day}: not written: {message}",card_no_switch:"Writes are not enabled in the options of the integration.",read_queued_one:"1 request queued (about {s} s).",read_queued_n:"{n} requests queued (about {s} s).",read_after_first_pass:"They come after the first pass that follows a start: {n} reads still due, {wait}.",read_after_queue:"They come after {n} reads already due, {wait}.",about_s:"about {n} s",about_min:"about {n} min",read_scope_menu:"Read this menu once",read_scope_device:"Read this device once",read_scope_all:"Read everything once",read_scope_hint:"Rows no enabled entity follows are read once, at the pace of the bus, after what the entities wait for.",read_price_one:"1 request, {time}.",read_price_n:"{n} requests, {time}.",read_start:"Start",read_stop:"Stop",dismiss:"Close",job_running:"Reading: {done} of {total} asked, {read} with a value.",job_done:"Read once: {read} of {total} with a value. Not kept up to date: follow a row to keep it.",job_stopped:"Stopped: {done} of {total} asked, {stopped} withdrawn.",job_reload:"The integration reloaded: the reads not yet asked were dropped.",bridge_scope_hint:"The bridge reads every row of the scope now, followed or not, one request after another.",bridge_job_done:"Read now by the bridge: {read} of {total} with a value.",bridge_no_answer:"The bridge did not answer in time for {n} of them.",bridge_not_read:"Not read by the bridge:",bridge_unexplained:"{n} not read: this bridge does not say why (weishaupt2mqtt before 0.2.0).",bridge_reason_read_failed:"no valid value from the device",bridge_reason_unknown_message:"not a message of the bridge's definitions",bridge_reason_invalid_payload:"not a message name the bridge takes",read_once:"read once",follow:"Follow",follow_all:"Follow all",follow_none:"Follow none",follow_blocked:"disabled by its device",follow_pending:"{n} changes to apply: {enable} to follow, {disable} to stop following.",follow_reload:"Home Assistant reloads the integration about {s} s after an entity is enabled: the panel reloads with it, and reads under way stop.",follow_defaults_off:"{n} of them are followed by default (live values, states, counters): disabled, they are no longer read, their history stops, and dashboards or automations that use them no longer find them.",follow_apply:"Apply",follow_discard:"Discard",follow_done:"{enabled} enabled, {disabled} disabled.",follow_reload_soon:"Home Assistant reloads the integration in about {s} s.",follow_refused:"{n} not changed: disabled by their device or config entry, or not this integration's.",writes_pill_on:"Writes: on ({n}/{max})",writes_pill_off:"Writes: locked",open_switch:"Open writes switch",items_count:"{n} items",items_count_one:"1 item",fault_hide_zero:"Hide zero counters ({n})",fault_all_zero:"All read counters are at 0.",copy_all:"every day",copy_weekdays:"Monday \u2013 Friday",copy_weekend:"Saturday, Sunday",search_placeholder:"Search settings, sensors, codes, keys\u2026",search_clear:"Clear",filter_all:"All",filter_writable:"Writable",filter_followed:"Followed",filter_unread:"Unread",search_results:"{n} matching rows",search_results_one:"1 matching row",search_empty:"No row matches this search.",bar_remove_hint:"{range} \u2014 click to remove",clear_day:"Clear",follow_details:"Show details ({n})",overview:"Overview",ov_title:"Installation overview",ov_hint:"The values of the entities as last read: nothing is asked from the bus.",ov_boiler:"Boiler {n}",ov_oil_boiler:"Oil boiler",ov_system:"System",ov_hot_water:"Hot water",ov_circuit:"Heating circuit",ov_room:"Room unit",ov_empty:"No value of the overview is read: enable the entities of the boilers, the system manager and the circuits.",ov_faults:"Faults pending",ov_no_fault:"No fault pending.",ov_fault_bit:"fault reported",ov_definitions:"Definitions {version}",fault_banner:"Fault on {device}: {fault}",fault_banner_more:"and {n} more",fault_banner_open:"Fault tables",fault_banner_value:"Show the value",inst_card_name:"Weishaupt installation",inst_card_description:"The boilers, the system, hot water, circuits and faults pending at a glance, read only.",inst_card_empty:"No value of the Weishaupt integration is shown: its entities are disabled or not loaded.",inst_card_sections:"Boxes shown",inst_card_faults:"Faults pending",journal:"Write journal",journal_hint:"Each change asked from Home Assistant, kept across restarts (the newest {n}). Nothing is asked from the bus.",journal_empty:"No change written yet.",journal_time:"Time",journal_user:"User",journal_what:"Setting",journal_change:"Before \u2192 after",journal_read_back:"Read back",journal_result:"Result",journal_frames:"Frames",journal_refresh:"Refresh",copy_program:"Copy to another program",copy_program_to:"Copy this week to",copy_before:"Now",copy_after:"After the copy",copy_same:"unchanged",copy_nothing:"The two programs are already the same: nothing to write.",copy_over_limit:"This copy may need {writes} writes and {left} of {max} are left this hour: nothing is written. Try again later, or copy fewer days by editing the program.",copy_write:"Write {n} days",copy_write_one:"Write 1 day",snapshots:"Settings snapshots",logger:"Data logger",logger_intro:"Values of one device against time, from Home Assistant's history: nothing is asked from the bus. A value has a point each time the integration polls it (every 5 minutes by default), so this shows trends, not an ignition sequence; a later fast mode will sample more often.",logger_device:"Device",logger_presets:"Presets",preset_gas_boiler:"Gas boiler",preset_oil_boiler:"Oil boiler WTC-OB",preset_heating_circuit:"Heating circuit",logger_series:"Values",logger_onoff:"On / off",logger_clear:"None",logger_period:"Period",logger_1h:"1 h",logger_6h:"6 h",logger_24h:"24 h",logger_7d:"7 days",logger_custom:"Custom",logger_from:"From",logger_to:"To",logger_custom_invalid:"Choose a start and an end after it.",logger_refresh:"Refresh",logger_csv:"Export CSV",logger_choose:"Choose a preset or some values to plot.",logger_no_channels:"No device has a followed sensor with a history yet: follow some in the device tables.",logger_no_recorder:"Home Assistant's history does not answer (no recorder?): there is nothing to plot.",logger_no_data:"No history in this period for: {names}.",logger_gap:"no data",logger_hourly:"Over more than two days, numbers are the hourly means of Home Assistant's long-term statistics where it keeps them; on/off states and sensors without statistics come from the history.",logger_hide_hint:"Click a value in the legend to hide or show it.",logger_time:"Time",logger_onoff_unit:"on = 1",logger_hourly_mean:"hourly mean",logger_on:"on",logger_off:"off",snapshots_hint:"A snapshot keeps the settings as read now ({read} of {total} read), to compare them later with the installation or another snapshot. A setting not read is not in it: read the devices once first for a complete snapshot. Nothing is asked from the bus.",snapshot_name:"Name",snapshot_take:"Take a snapshot of {n} settings",snapshots_empty:"No snapshot yet.",snapshot_count:"Settings",snapshot_actions:"Actions",snapshot_compare:"Compare",snapshot_delete:"Delete",snapshot_delete_confirm:"Delete for good",snapshot_comparing:"{name} compared with",snapshot_with:"Compared with",snapshot_now:"now",snapshot_now_column:"Now",snapshot_now_hint:"Now: the values the panel has read, as shown in its tables.",snapshot_differences:"{n} settings differ.",snapshot_differences_one:"1 setting differs.",snapshot_same:"No setting differs among those read in both.",snapshot_absent:"not in it",snapshot_too_many:"{max} snapshots are kept: delete one before taking another.",snapshot_not_found:"This snapshot no longer exists: it was deleted meanwhile.",spark_title:"Last 24 hours: {min} to {max}. Open the history.",curve_status_proposed:"proposed",curve_status_accepted:"accepted",curve_slope_chart:"Slope {slope} is outside the slopes the bus established ({low} to {high}): this curve rests on the vendor's chart.",curve_slope_beyond_chart:"Slope {slope} is outside the slopes the bus established ({low} to {high}) and outside those the vendor's chart draws ({chartLow} to {chartHigh}): only the range of outside temperatures the bus read is drawn, with the formula carried over (dotted).",curve_preview_of:"Preview: {name}",curve_title:"Heating curve",curve_intro:"Flow setpoint against the mixed outside temperature, from the formula the definitions give ({status}). The formula is empirical: compare it with what the unit publishes.",curve_established:"established by readings of the bus",curve_chart_only:"from the vendor's chart only",curve_now:"Now",curve_point:"Now: {outside} outside, the unit publishes {published}.",curve_gap:"The formula gives {computed} at the room setpoint in force ({room}), {difference} K from what the unit publishes.",curve_agrees:"The formula gives {computed}: within 0.5 K of what the unit publishes.",curve_missing:"Not read yet: {inputs}.",curve_none:"No part of this curve is covered by the formula's ranges (slope {slope}): nothing is drawn.",curve_preview_line:"Preview, nothing written: at {outside} outside the formula gives {before} now and {after} with this value.",curve_preview_drawn:"The preview is drawn in the heating curve above.",curve_step:"Across slope 10 the vendor's chart shows a step of about 7 K; whether the unit makes it is not established.",curve_not_clamped:"Not limited to the flow minimum (dotted line): the unit publishes setpoints under it.",curve_assumed:"assumed: the formula carried over, neither read on the bus nor in the vendor's chart",curve_unestablished_area:"hatched: not established (see below)",curve_ne_title:"What the formula does not establish ({n})",curve_ne_x_beyond_established:"Outside temperatures beyond those read on the bus: the dashed parts follow the vendor's chart, read at about \xB11 K.",curve_ne_slope_scaling:"Gradients other than {low} to {high}: how the curve changes with the gradient rests on the vendor's chart, so such a curve is never drawn solid.",curve_ne_jump_slope_9_5_to_10:"The step of about 7 K between gradients 9.5 and 10 is in the vendor's chart, but no circuit was read under 10: for a gradient up to 10 the curve may lie anywhere in the hatched band.",curve_ne_circuit_type:"Circuit types other than radiator 60 and radiator 70 (underfloor, convector, universal) were not seen.",curve_ne_changeover:"The summer/winter changeover was never reached: whether and how the unit stops heating above it (hatched, warmer side) is not known.",curve_ne_flow_max:"Whether the published setpoint is limited to the flow maximum (hatched above it): the setpoints seen stayed under it.",curve_ne_room_influence:"The effect of room influence: it was off on every unit read.",curve_ne_module_and_manager_curves:"The own curves of the heating modules and the system manager: with a room unit fitted, they follow its setpoint.",curve_ne_mixing_ratio:"How the current and the averaged outside temperatures are mixed into the mixed outside temperature, for each building type."},fr:{title:"Weishaupt",installation:"Installation",devices:"Appareils",definitions:"D\xE9finitions",programs:"Programmes hebdomadaires",loading:"Chargement\u2026",no_installation:"Aucune installation Weishaupt n'est charg\xE9e.",unavailable:"ebusd ne r\xE9pond pas : les valeurs affich\xE9es sont les derni\xE8res lues.",value:"Valeur",name:"Nom",age:"Lu",range:"Plage",write:"\xC9criture",entity:"Entit\xE9",open:"Ouvrir",comfort:"confort",regulation:"r\xE9gulation",read_only:"lecture seule",not_loaded:"non charg\xE9 par ebusd",not_listened:"non lu : aucune entit\xE9 activ\xE9e",waiting:"en attente de la premi\xE8re lecture",not_available:"non disponible",seconds_ago:"il y a {n} s",minutes_ago:"il y a {n} min",hours_ago:"il y a {n} h",days_ago:"il y a {n} j",passive:"envoy\xE9 par l'appareil",experimental:"exp\xE9rimental : sens \xE0 v\xE9rifier",clock_offset:"Horloge ma\xEEtresse",clock_line:"{label} : {text}",clock_ahead:"{n} s d'avance",clock_behind:"{n} s de retard",clock_on_time:"\xE0 l'heure",software:"Logiciel",hardware:"Mat\xE9riel",address:"Adresse de bus",in_use:"Utilis\xE9es",source_bundled:"livr\xE9es avec l'int\xE9gration",source_file:"fichier \xE0 c\xF4t\xE9 de la configuration : {file}",refused:"Fichiers non utilis\xE9s",mismatches:"\xC9carts avec ebusd",named_from_metadata:"Entit\xE9s nomm\xE9es par les d\xE9finitions",not_named:"Entit\xE9s en attente d'un nom",messages:"Messages",usable:"{usable} sur {messages} charg\xE9s par ebusd comme d\xE9crits",writes:"\xC9critures",writes_off:"d\xE9sactiv\xE9es dans les options",switch_on:"interrupteur allum\xE9",switch_off:"interrupteur \xE9teint",capability:"checksum \xE0 l'ex\xE9cution : {value}",mode_follow:"suit l'ebusd en marche ({n} connus)",mode_pinned:"fix\xE9 ({n} connus)",per_hour:"{n} sur {max} cette heure",ebusd:"ebusd",unknown_addresses:"Adresses qui r\xE9pondent sans d\xE9finition",none:"aucun",day_unread:"pas encore lu",day_none:"aucune plage",editable:"modifiable par ses entit\xE9s de jour de programme",not_editable:"lecture seule : \xE9criture non prouv\xE9e sur cet appareil",not_read_program:"non charg\xE9 par ebusd",program_not_listened:"lu par aucune entit\xE9 activ\xE9e : lisez-le une fois maintenant, ou activez le capteur du programme pour le tenir \xE0 jour",write_hint:"Modifiez un r\xE9glage avec son bouton Modifier (l'interrupteur d'\xE9criture doit \xEAtre allum\xE9). Confort : \xE9crit aussit\xF4t et relu ; r\xE9gulation : apr\xE8s une confirmation dans ce panneau. Ouvrir affiche l'entit\xE9.",description:"Description",no_sensor:"pas de sonde",setting_off:"arr\xEAt",kept:"conserv\xE9e d'avant le rechargement, relue bient\xF4t",through:"par {circuit}",read_now:"Lire maintenant",read_cost:"{n} requ\xEAtes sur le bus, environ {s} s, une seule fois",read_queued:"{n} requ\xEAtes en file ; la grille se remplit au fil des r\xE9ponses",readable:"{usable} sur {readable} messages lisibles charg\xE9s par ebusd comme d\xE9crits",not_usable:"Messages non lus",reason_write_only:"\xE9criture seule",reason_device_absent:"appareil absent du bus",absent_circuit:"{circuit} : {n} messages, appareil absent du bus",reason_mismatch:"non charg\xE9 comme d\xE9crit",reason_superseded:"d\xE9cod\xE9 par le message propre \xE0 l'appareil",reason_not_established:"gestionnaire et chaudi\xE8re sur un bus : non \xE9tabli",reason_experimental:"lecture exp\xE9rimentale : seulement avec les lectures exp\xE9rimentales du pont",reason_other:"non lu",disabled:"d\xE9sactiv\xE9e",reloading:"L'int\xE9gration a \xE9t\xE9 recharg\xE9e : nouveau chargement\u2026",read_only_settings:"R\xE9glages laiss\xE9s en lecture seule",edit:"Modifier",write_now:"\xC9crire",cancel:"Annuler",confirm:"\xC9crire dans le r\xE9gulateur",confirm_clock:"Envoyer l'heure",confirm_title:"Confirmer : {setting} \u2014 {device}",current:"Valeur actuelle",new_value:"Nouvelle valeur",allowed:"Valeurs autoris\xE9es",path:"\xC9crit \xE0 l'adresse de bus {address}, registre {register}, depuis l'adresse source {source} ({source_text}). Relu juste apr\xE8s.",path_short:"adresse de bus {address}, registre {register}, depuis {source}",regulation_note:"Ce r\xE9glage modifie la r\xE9gulation du chauffage : il est \xE9crit apr\xE8s votre confirmation.",comfort_note:"R\xE9glage de confort : \xE9crit aussit\xF4t et relu.",writing:"\xC9criture\u2026",written_line:"{before} \u2192 {after}{frame} : {result}",not_written:"Non \xE9crit : {message}",not_offered_writes_disabled:"l'\xE9criture n'est pas activ\xE9e dans les options",not_offered:"non propos\xE9 sur cette installation : {reason}",switch_off_hint:"L'interrupteur d'\xE9criture est \xE9teint : allumez-le pour \xE9crire.",edit_days:"Modifier",write_days:"\xC9crire les jours modifi\xE9s",discard:"Abandonner les modifications",copy_to:"Copier vers",copy:"Copier",cost:"{days} jours modifi\xE9s : jusqu'\xE0 {writes} \xE9critures (seuls les cr\xE9neaux chang\xE9s sont \xE9crits) ; {used} sur {max} cette heure",cost_one:"1 jour modifi\xE9 : jusqu'\xE0 {writes} \xE9critures (seuls les cr\xE9neaux chang\xE9s sont \xE9crits) ; {used} sur {max} cette heure",interrupted:"pas de r\xE9ponse de Home Assistant (connexion interrompue) : l'\xE9criture a pu partir ou non ; v\xE9rifiez la valeur relue",drag_hint:"Saisissez les plages, ou glissez sur la barre pour en ajouter une au quart d'heure ; un clic sur une plage la retire.",day_format:"\xE9crivez HH:MM-HH:MM, trois plages au plus, ou -",day_quarter:"les heures doivent \xEAtre des quarts d'heure, de 00:00 \xE0 24:00",day_order:"une plage doit finir apr\xE8s son d\xE9but",day_too_many:"trois plages au plus",day_overlap:"les plages ne doivent pas se chevaucher",set_clock:"Mettre \xE0 l'heure",options:"Options",clock_confirm:"Enverra l'heure de Home Assistant \xE0 la seconde 00 de la minute suivante ({send_at}), \xE0 l'adresse de bus fe depuis l'adresse source 31. Si le bus n'est pas libre dans les {late} s apr\xE8s la seconde 00, rien n'est envoy\xE9.",clock_sent:"Envoy\xE9 {requested} ({frame}) : {result}",clock_current:"Horloge ma\xEEtresse maintenant : {current}",col_device:"Appareil",col_menu:"Menu",col_label:"R\xE9glage",col_value:"Valeur",col_unit:"Unit\xE9",col_range:"Plage (pas) ou choix",col_writable:"Inscriptible",col_code:"Code constructeur",col_scheme:"Num\xE9rotation du code",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Trier par code constructeur",report_codes:"Codes constructeur : {schemes}.",report:"Rapport imprimable",export_csv:"Exporter en CSV",report_title:"R\xE9glages de l'installation",report_subtitle:"{date} \xB7 d\xE9finitions {version} \xB7 lus par l'int\xE9gration Weishaupt de Home Assistant",report_no_factory:"Valeurs d'usine : les d\xE9finitions ne les donnent pas encore. Une valeur vide n'\xE9tait pas lue au moment du rapport.",report_blocked:"Le navigateur a bloqu\xE9 la fen\xEAtre du rapport : autorisez les fen\xEAtres pour Home Assistant et r\xE9essayez.",faults:"D\xE9fauts",fault_history:"M\xE9moire de d\xE9fauts",fault_counters:"Compteurs de d\xE9fauts",fault_log:"Journal de d\xE9fauts du manager syst\xE8me (entr\xE9e s\xE9lectionn\xE9e)",fault_code:"Code",fault_text:"Texte",fault_slot:"Emplacement",fault_values:"Valeurs enregistr\xE9es avec lui",fault_number:"D\xE9faut",fault_count:"Nombre",fault_none:"aucun d\xE9faut enregistr\xE9",fault_unordered:"Ordre inconnu : le pointeur de la derni\xE8re entr\xE9e n'est pas lu.",fault_no_time:"La chaudi\xE8re n'enregistre pas d'heure avec une entr\xE9e.",fault_log_fields:"Entr\xE9e {id} : code {code}, type {type}, origine {device}, {time}",fault_log_hint:"Le tableau de commande du manager syst\xE8me choisit l'entr\xE9e affich\xE9e ; en choisir une autre est une \xE9criture, que le panneau ne fait pas.",faults_unread:"{n} de ces messages ne sont lus par aucune entit\xE9 activ\xE9e.",faults_read_once:"Lus une fois \xE0 la demande : pas tenus \xE0 jour tant que leurs entit\xE9s ne sont pas activ\xE9es.",read_nothing:"Rien \xE0 demander : ces messages sont d\xE9j\xE0 lus par des entit\xE9s activ\xE9es ou en attente.",card_name:"Programme hebdomadaire Weishaupt",card_description:"La grille de la semaine d'un programme hebdomadaire d'un r\xE9gulateur Weishaupt.",card_no_entity:"Choisissez un capteur de programme de l'int\xE9gration Weishaupt dans les r\xE9glages de la carte.",card_missing:"{entity} n'existe pas ou est d\xE9sactiv\xE9 : activez-le dans Param\xE8tres \u2192 Entit\xE9s (les capteurs de programme sont cr\xE9\xE9s d\xE9sactiv\xE9s).",card_unavailable:"{entity} est indisponible : ebusd ou le r\xE9gulateur ne r\xE9pond pas.",card_unread:"pas encore lu",card_editor_entity:"Capteur de programme",card_editor_title:"Titre (facultatif)",card_editor_today:"Marquer aujourd'hui",card_editor_hint:"Les capteurs de programme sont cr\xE9\xE9s d\xE9sactiv\xE9s : un programme absent de la liste s'active dans Param\xE8tres \u2192 Entit\xE9s.",card_edit:"Modifier",card_edited_on:"Lu dans la m\xE9moire de {device} : modifiez ce programme l\xE0-bas.",edited_on_program:"Lu dans la m\xE9moire de {device} : modifiez {program} de {device} ; une modification envoy\xE9e ici serait acquitt\xE9e puis perdue.",edited_on_setting:"tenu par {device} : \xE0 modifier l\xE0-bas",stored_only_badge:"m\xE9moris\xE9 uniquement",stored_only_note:"M\xE9moris\xE9 dans cet appareil uniquement : non suivi par l'installation (l'ECS suit le manager de cascade).",card_type_hint:"Saisissez jusqu'\xE0 trois plages par jour, HH:MM-HH:MM, ou - pour aucune ; seuls les jours modifi\xE9s sont \xE9crits.",card_edit_admin:"Les jours sont modifi\xE9s par les administrateurs, ici ou dans le panneau Weishaupt.",card_not_writable:"Ce programme n'est pas prouv\xE9 inscriptible sur son appareil : lecture seule.",card_writing_day:"{day} : \xE9criture\u2026",card_written_day:"{day} : \xE9crit et relu",card_failed_day:"{day} : non \xE9crit : {message}",card_no_switch:"L'\xE9criture n'est pas activ\xE9e dans les options de l'int\xE9gration.",read_queued_one:"1 requ\xEAte en file (environ {s} s).",read_queued_n:"{n} requ\xEAtes en file (environ {s} s).",read_after_first_pass:"Elles passent apr\xE8s la premi\xE8re lecture qui suit un d\xE9marrage : {n} lectures encore dues, {wait}.",read_after_queue:"Elles passent apr\xE8s {n} lectures d\xE9j\xE0 dues, {wait}.",about_s:"environ {n} s",about_min:"environ {n} min",read_scope_menu:"Lire ce menu une fois",read_scope_device:"Lire cet appareil une fois",read_scope_all:"Tout lire une fois",read_scope_hint:"Les lignes qu'aucune entit\xE9 activ\xE9e ne suit sont lues une fois, au rythme du bus, apr\xE8s ce qu'attendent les entit\xE9s.",read_price_one:"1 requ\xEAte, {time}.",read_price_n:"{n} requ\xEAtes, {time}.",read_start:"D\xE9marrer",read_stop:"Arr\xEAter",dismiss:"Fermer",job_running:"Lecture : {done} sur {total} demand\xE9es, {read} avec une valeur.",job_done:"Lu une fois : {read} sur {total} avec une valeur. Pas tenu \xE0 jour : suivez une ligne pour la garder \xE0 jour.",job_stopped:"Arr\xEAt\xE9 : {done} sur {total} demand\xE9es, {stopped} retir\xE9es.",job_reload:"L'int\xE9gration a \xE9t\xE9 recharg\xE9e : les lectures pas encore demand\xE9es ont \xE9t\xE9 abandonn\xE9es.",bridge_scope_hint:"Le pont lit maintenant chaque ligne de cette port\xE9e, suivie ou non, une requ\xEAte apr\xE8s l'autre.",bridge_job_done:"Lu maintenant par le pont : {read} sur {total} avec une valeur.",bridge_no_answer:"Le pont n'a pas r\xE9pondu \xE0 temps pour {n} d'entre eux.",bridge_not_read:"Non lus par le pont :",bridge_unexplained:"{n} non lus : ce pont ne dit pas pourquoi (weishaupt2mqtt avant 0.2.0).",bridge_reason_read_failed:"aucune valeur valide de l'appareil",bridge_reason_unknown_message:"pas un message des d\xE9finitions du pont",bridge_reason_invalid_payload:"pas un nom de message que le pont accepte",read_once:"lu une fois",follow:"Suivre",follow_all:"Tout suivre",follow_none:"Ne rien suivre",follow_blocked:"d\xE9sactiv\xE9e par son appareil",follow_pending:"{n} changements \xE0 appliquer : {enable} \xE0 suivre, {disable} \xE0 ne plus suivre.",follow_reload:"Home Assistant recharge l'int\xE9gration environ {s} s apr\xE8s l'activation d'une entit\xE9 : le panneau se recharge avec elle, et les lectures en cours s'arr\xEAtent.",follow_defaults_off:"{n} d'entre elles sont suivies par d\xE9faut (valeurs instantan\xE9es, \xE9tats, compteurs) : d\xE9sactiv\xE9es, elles ne sont plus lues, leur historique s'arr\xEAte, et les tableaux de bord ou automatisations qui les utilisent ne les trouvent plus.",follow_apply:"Appliquer",follow_discard:"Annuler",follow_done:"{enabled} activ\xE9es, {disabled} d\xE9sactiv\xE9es.",follow_reload_soon:"Home Assistant recharge l'int\xE9gration dans environ {s} s.",follow_refused:"{n} non modifi\xE9es : d\xE9sactiv\xE9es par leur appareil ou leur entr\xE9e, ou pas de cette int\xE9gration.",writes_pill_on:"\xC9critures : actives ({n}/{max})",writes_pill_off:"\xC9critures : verrouill\xE9es",open_switch:"Ouvrir l'interrupteur",items_count:"{n} \xE9l\xE9ments",items_count_one:"1 \xE9l\xE9ment",fault_hide_zero:"Masquer les compteurs \xE0 0 ({n})",fault_all_zero:"Tous les compteurs lus sont \xE0 0.",copy_all:"tous les jours",copy_weekdays:"lundi \u2013 vendredi",copy_weekend:"samedi, dimanche",search_placeholder:"Rechercher un r\xE9glage, une sonde, un code, une cl\xE9\u2026",search_clear:"Effacer",filter_all:"Tout",filter_writable:"Modifiables",filter_followed:"Suivis",filter_unread:"Non lus",search_results:"{n} lignes correspondantes",search_results_one:"1 ligne correspondante",search_empty:"Aucune ligne ne correspond \xE0 cette recherche.",bar_remove_hint:"{range} \u2014 cliquer pour retirer",clear_day:"Vider",follow_details:"Voir le d\xE9tail ({n})",overview:"Vue d'ensemble",ov_title:"Vue d'ensemble de l'installation",ov_hint:"Les valeurs des entit\xE9s telles que lues en dernier : rien n'est demand\xE9 au bus.",ov_boiler:"Chaudi\xE8re {n}",ov_oil_boiler:"Chaudi\xE8re fioul",ov_system:"Syst\xE8me",ov_hot_water:"Eau chaude sanitaire",ov_circuit:"Circuit de chauffage",ov_room:"Commande \xE0 distance",ov_empty:"Aucune valeur de la vue d'ensemble n'est lue : activez les entit\xE9s des chaudi\xE8res, du manager de cascade et des circuits.",ov_faults:"D\xE9fauts en cours",ov_no_fault:"Aucun d\xE9faut en cours.",ov_fault_bit:"d\xE9faut signal\xE9",ov_definitions:"D\xE9finitions {version}",fault_banner:"D\xE9faut sur {device} : {fault}",fault_banner_more:"et {n} de plus",fault_banner_open:"Tables de d\xE9fauts",fault_banner_value:"Voir la valeur",inst_card_name:"Installation Weishaupt",inst_card_description:"Les chaudi\xE8res, le syst\xE8me, l'eau chaude, les circuits et les d\xE9fauts en cours d'un coup d'\u0153il, en lecture seule.",inst_card_empty:"Aucune valeur de l'int\xE9gration Weishaupt n'est affich\xE9e : ses entit\xE9s sont d\xE9sactiv\xE9es ou pas charg\xE9es.",inst_card_sections:"Cadres affich\xE9s",inst_card_faults:"D\xE9fauts en cours",journal:"Journal des \xE9critures",journal_hint:"Chaque changement demand\xE9 depuis Home Assistant, conserv\xE9 apr\xE8s un red\xE9marrage (les {n} plus r\xE9cents). Rien n'est demand\xE9 au bus.",journal_empty:"Aucun changement \xE9crit pour l'instant.",journal_time:"Heure",journal_user:"Utilisateur",journal_what:"R\xE9glage",journal_change:"Avant \u2192 apr\xE8s",journal_read_back:"Relu",journal_result:"R\xE9sultat",journal_frames:"Trames",journal_refresh:"Actualiser",copy_program:"Copier vers un autre programme",copy_program_to:"Copier cette semaine vers",copy_before:"Actuellement",copy_after:"Apr\xE8s la copie",copy_same:"inchang\xE9",copy_nothing:"Les deux programmes sont d\xE9j\xE0 identiques : rien \xE0 \xE9crire.",copy_over_limit:"Cette copie peut demander {writes} \xE9critures et il en reste {left} sur {max} cette heure : rien n'est \xE9crit. R\xE9essayez plus tard, ou copiez moins de jours en modifiant le programme.",copy_write:"\xC9crire {n} jours",copy_write_one:"\xC9crire 1 jour",snapshots:"Instantan\xE9s des r\xE9glages",logger:"Enregistreur",logger_intro:"Les valeurs d'un appareil dans le temps, tir\xE9es de l'historique de Home Assistant : rien n'est demand\xE9 au bus. Une valeur a un point \xE0 chaque interrogation par l'int\xE9gration (toutes les 5 minutes par d\xE9faut) : on y voit des tendances, pas une s\xE9quence d'allumage ; un mode rapide viendra plus tard.",logger_device:"Appareil",logger_presets:"Pr\xE9r\xE9glages",preset_gas_boiler:"Chaudi\xE8re gaz",preset_oil_boiler:"Chaudi\xE8re fioul WTC-OB",preset_heating_circuit:"Circuit de chauffage",logger_series:"Valeurs",logger_onoff:"Marche / arr\xEAt",logger_clear:"Aucune",logger_period:"P\xE9riode",logger_1h:"1 h",logger_6h:"6 h",logger_24h:"24 h",logger_7d:"7 jours",logger_custom:"Personnalis\xE9e",logger_from:"Du",logger_to:"Au",logger_custom_invalid:"Choisissez un d\xE9but et une fin post\xE9rieure.",logger_refresh:"Actualiser",logger_csv:"Exporter en CSV",logger_choose:"Choisissez un pr\xE9r\xE9glage ou des valeurs \xE0 tracer.",logger_no_channels:"Aucun appareil n'a encore de capteur suivi avec un historique : suivez-en dans les tableaux des appareils.",logger_no_recorder:"L'historique de Home Assistant ne r\xE9pond pas (pas d'enregistreur ?) : rien \xE0 tracer.",logger_no_data:"Pas d'historique sur cette p\xE9riode pour : {names}.",logger_gap:"pas de donn\xE9es",logger_hourly:"Au-del\xE0 de deux jours, les nombres sont les moyennes horaires des statistiques long terme de Home Assistant, quand il en garde ; les \xE9tats marche / arr\xEAt et les capteurs sans statistiques viennent de l'historique.",logger_hide_hint:"Cliquez une valeur de la l\xE9gende pour la masquer ou l'afficher.",logger_time:"Heure",logger_onoff_unit:"marche = 1",logger_hourly_mean:"moyenne horaire",logger_on:"marche",logger_off:"arr\xEAt",snapshots_hint:"Un instantan\xE9 garde les r\xE9glages tels qu'ils sont lus maintenant ({read} sur {total} lus), pour les comparer plus tard avec l'installation ou un autre instantan\xE9. Un r\xE9glage non lu n'y figure pas : lisez d'abord les appareils une fois pour un instantan\xE9 complet. Rien n'est demand\xE9 au bus.",snapshot_name:"Nom",snapshot_take:"Prendre un instantan\xE9 de {n} r\xE9glages",snapshots_empty:"Aucun instantan\xE9 pour l'instant.",snapshot_count:"R\xE9glages",snapshot_actions:"Actions",snapshot_compare:"Comparer",snapshot_delete:"Supprimer",snapshot_delete_confirm:"Supprimer d\xE9finitivement",snapshot_comparing:"{name} compar\xE9 \xE0",snapshot_with:"Compar\xE9 \xE0",snapshot_now:"maintenant",snapshot_now_column:"Maintenant",snapshot_now_hint:"Maintenant : les valeurs lues par le panneau, telles que ses tableaux les montrent.",snapshot_differences:"{n} r\xE9glages diff\xE8rent.",snapshot_differences_one:"1 r\xE9glage diff\xE8re.",snapshot_same:"Aucun r\xE9glage ne diff\xE8re parmi ceux lus des deux c\xF4t\xE9s.",snapshot_absent:"absent",snapshot_too_many:"{max} instantan\xE9s sont gard\xE9s : supprimez-en un avant d'en prendre un autre.",snapshot_not_found:"Cet instantan\xE9 n'existe plus : il a \xE9t\xE9 supprim\xE9 entre-temps.",spark_title:"Derni\xE8res 24 heures : de {min} \xE0 {max}. Ouvrir l'historique.",curve_status_proposed:"propos\xE9e",curve_status_accepted:"accept\xE9e",curve_slope_chart:"La pente {slope} est hors des pentes \xE9tablies sur le bus (de {low} \xE0 {high}) : cette courbe repose sur le diagramme du fabricant.",curve_slope_beyond_chart:"La pente {slope} est hors des pentes \xE9tablies sur le bus (de {low} \xE0 {high}) et hors de celles que trace le diagramme du fabricant (de {chartLow} \xE0 {chartHigh}) : seule la plage de temp\xE9ratures ext\xE9rieures lue sur le bus est trac\xE9e, avec la formule prolong\xE9e (pointill\xE9s).",curve_preview_of:"Aper\xE7u : {name}",curve_title:"Courbe de chauffe",curve_intro:"Consigne de temp\xE9rature d\xE9part selon la temp\xE9rature ext\xE9rieure mixte, d'apr\xE8s la formule que donnent les d\xE9finitions ({status}). La formule est empirique : comparez-la avec ce que publie la commande \xE0 distance.",curve_established:"\xE9tablie par des lectures du bus",curve_chart_only:"d'apr\xE8s le seul diagramme du fabricant",curve_now:"Maintenant",curve_point:"Maintenant : {outside} \xE0 l'ext\xE9rieur, la commande \xE0 distance publie {published}.",curve_gap:"La formule donne {computed} \xE0 la consigne d'ambiance en vigueur ({room}), soit {difference} K d'\xE9cart avec ce que publie la commande \xE0 distance.",curve_agrees:"La formule donne {computed} : \xE0 0,5 K pr\xE8s de ce que publie la commande \xE0 distance.",curve_missing:"Pas encore lu : {inputs}.",curve_none:"Aucune partie de cette courbe n'est couverte par les plages de la formule (pente {slope}) : rien n'est trac\xE9.",curve_preview_line:"Aper\xE7u, rien n'est \xE9crit : \xE0 {outside} \xE0 l'ext\xE9rieur la formule donne {before} maintenant et {after} avec cette valeur.",curve_preview_drawn:"L'aper\xE7u est trac\xE9 dans la courbe de chauffe ci-dessus.",curve_step:"Au passage de la pente 10, le diagramme du fabricant montre un saut d'environ 7 K ; que la commande \xE0 distance le fasse n'est pas \xE9tabli.",curve_not_clamped:"Non limit\xE9e \xE0 la temp\xE9rature d\xE9part minimale (pointill\xE9s) : la commande \xE0 distance publie des consignes en dessous.",curve_assumed:"suppos\xE9e : la formule prolong\xE9e, ni lue sur le bus ni dans le diagramme du fabricant",curve_unestablished_area:"hachur\xE9 : non \xE9tabli (voir plus bas)",curve_ne_title:"Ce que la formule n'\xE9tablit pas ({n})",curve_ne_x_beyond_established:"Les temp\xE9ratures ext\xE9rieures au-del\xE0 de celles lues sur le bus : les parties en tirets suivent le diagramme du fabricant, lu \xE0 environ \xB11 K.",curve_ne_slope_scaling:"Les pentes autres que {low} \xE0 {high} : la fa\xE7on dont la courbe varie avec la pente repose sur le diagramme du fabricant ; une telle courbe n'est donc jamais trac\xE9e en trait plein.",curve_ne_jump_slope_9_5_to_10:"Le saut d'environ 7 K entre les pentes 9,5 et 10 figure dans le diagramme du fabricant, mais aucun circuit n'a \xE9t\xE9 lu sous 10 : pour une pente jusqu'\xE0 10, la courbe peut se trouver n'importe o\xF9 dans la bande hachur\xE9e.",curve_ne_circuit_type:"Les types de circuit autres que radiateur 60 et radiateur 70 (plancher, convecteur, universel) n'ont pas \xE9t\xE9 vus.",curve_ne_changeover:"La commutation \xE9t\xE9/hiver n'a jamais \xE9t\xE9 atteinte : si et comment la commande \xE0 distance cesse de chauffer au-dessus (hachur\xE9, c\xF4t\xE9 chaud) n'est pas connu.",curve_ne_flow_max:"Si la consigne publi\xE9e est limit\xE9e \xE0 la temp\xE9rature d\xE9part maximale (hachur\xE9 au-dessus) : les consignes vues sont rest\xE9es en dessous.",curve_ne_room_influence:"L'effet de l'influence d'ambiance : elle \xE9tait d\xE9sactiv\xE9e sur toutes les commandes \xE0 distance lues.",curve_ne_module_and_manager_curves:"Les courbes propres des modules de chauffage et du gestionnaire de syst\xE8me : avec une commande \xE0 distance, ils suivent sa consigne.",curve_ne_mixing_ratio:"Comment les temp\xE9ratures ext\xE9rieures actuelle et moyenn\xE9e sont m\xE9lang\xE9es en temp\xE9rature ext\xE9rieure mixte, selon le type de b\xE2timent."},de:{title:"Weishaupt",installation:"Anlage",devices:"Ger\xE4te",definitions:"Definitionen",programs:"Zeitprogramme",loading:"Wird geladen\u2026",no_installation:"Es ist keine Weishaupt-Anlage geladen.",unavailable:"ebusd antwortet nicht: Die angezeigten Werte sind die zuletzt gelesenen.",value:"Wert",name:"Name",age:"Gelesen",range:"Bereich",write:"Schreiben",entity:"Entit\xE4t",open:"\xD6ffnen",comfort:"Komfort",regulation:"Regelung",read_only:"nur lesbar",not_loaded:"von ebusd nicht geladen",not_listened:"nicht gelesen: keine aktivierte Entit\xE4t",waiting:"wartet auf den ersten Lesevorgang",not_available:"nicht verf\xFCgbar",seconds_ago:"vor {n} s",minutes_ago:"vor {n} min",hours_ago:"vor {n} h",days_ago:"vor {n} Tg.",passive:"vom Ger\xE4t gesendet",experimental:"experimentell: Bedeutung ungepr\xFCft",clock_offset:"Uhrzeit-Master",clock_line:"{label}: {text}",clock_ahead:"{n} s vor",clock_behind:"{n} s nach",clock_on_time:"p\xFCnktlich",software:"Software",hardware:"Hardware",address:"Busadresse",in_use:"Genutzt",source_bundled:"mit der Integration geliefert",source_file:"Datei neben der Konfiguration: {file}",refused:"Nicht genutzte Dateien",mismatches:"Abweichungen gegen\xFCber ebusd",named_from_metadata:"Nach den Definitionen benannte Entit\xE4ten",not_named:"Entit\xE4ten, die auf einen Namen warten",messages:"Nachrichten",usable:"{usable} von {messages} von ebusd wie beschrieben geladen",writes:"Schreiben",writes_off:"in den Optionen deaktiviert",switch_on:"Schalter ein",switch_off:"Schalter aus",capability:"Laufzeit-Pr\xFCfsumme: {value}",mode_follow:"folgt dem laufenden ebusd ({n} bekannt)",mode_pinned:"fest gew\xE4hlt ({n} bekannt)",per_hour:"{n} von {max} in dieser Stunde",ebusd:"ebusd",unknown_addresses:"Antwortende Adressen, die keine Definition kennt",none:"keine",day_unread:"noch nicht gelesen",day_none:"kein Zeitbereich",editable:"\xE4nderbar \xFCber seine Programmtag-Entit\xE4ten",not_editable:"nur lesbar: auf diesem Ger\xE4t nicht als beschreibbar nachgewiesen",not_read_program:"von ebusd nicht geladen",program_not_listened:"von keiner aktivierten Entit\xE4t gelesen: Lesen Sie es jetzt einmal, oder aktivieren Sie den Programmsensor, um es aktuell zu halten",write_hint:"\xC4ndern Sie eine Einstellung mit ihrer Schaltfl\xE4che \xC4ndern (der Schreibschalter muss eingeschaltet sein). Komfort: sofort geschrieben und zur\xFCckgelesen; Regelung: nach einer Best\xE4tigung in diesem Panel. \xD6ffnen zeigt die Entit\xE4t.",description:"Beschreibung",no_sensor:"kein Sensor",setting_off:"aus",kept:"von vor dem Neuladen \xFCbernommen, wird bald neu gelesen",through:"\xFCber {circuit}",read_now:"Jetzt lesen",read_cost:"{n} Anfragen an den Bus, etwa {s} s, einmalig",read_queued:"{n} Anfragen in der Warteschlange; das Raster f\xFCllt sich, sobald sie beantwortet werden",readable:"{usable} von {readable} lesbaren Nachrichten von ebusd wie beschrieben geladen",not_usable:"Nicht gelesene Nachrichten",reason_write_only:"nur schreibbar",reason_device_absent:"Ger\xE4t nicht auf dem Bus",absent_circuit:"{circuit}: {n} Nachrichten, Ger\xE4t nicht auf dem Bus",reason_mismatch:"nicht wie beschrieben geladen",reason_superseded:"durch die ger\xE4teeigene Nachricht dekodiert",reason_not_established:"Manager und Kessel an einem Bus: nicht gesichert",reason_experimental:"experimentelle Lesung: nur mit den experimentellen Lesungen der Bridge",reason_other:"nicht gelesen",disabled:"deaktiviert",reloading:"Die Integration wurde neu geladen: wird erneut geladen\u2026",read_only_settings:"Nur lesbar belassene Einstellungen",edit:"\xC4ndern",write_now:"Schreiben",cancel:"Abbrechen",confirm:"In den Regler schreiben",confirm_clock:"Uhrzeit senden",confirm_title:"Best\xE4tigen: {setting} \u2014 {device}",current:"Aktueller Wert",new_value:"Neuer Wert",allowed:"Zul\xE4ssig",path:"Geschrieben an Busadresse {address}, Register {register}, von Quelladresse {source} ({source_text}). Direkt danach zur\xFCckgelesen.",path_short:"Busadresse {address}, Register {register}, von {source}",regulation_note:"Diese Einstellung \xE4ndert, wie die Heizung geregelt wird: Sie wird nach Ihrer Best\xE4tigung geschrieben.",comfort_note:"Komforteinstellung: sofort geschrieben und zur\xFCckgelesen.",writing:"Wird geschrieben\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Nicht geschrieben: {message}",not_offered_writes_disabled:"das Schreiben ist in den Optionen nicht aktiviert",not_offered:"auf dieser Anlage nicht angeboten: {reason}",switch_off_hint:"Der Schreibschalter ist aus: Schalten Sie ihn ein, um zu schreiben.",edit_days:"Bearbeiten",write_days:"Ge\xE4nderte Tage schreiben",discard:"\xC4nderungen verwerfen",copy_to:"Kopieren nach",copy:"Kopieren",cost:"{days} Tage ge\xE4ndert: bis zu {writes} Schreibvorg\xE4nge (nur ge\xE4nderte Heizphasen bzw. Zeitfenster werden geschrieben); {used} von {max} in dieser Stunde",cost_one:"1 Tag ge\xE4ndert: bis zu {writes} Schreibvorg\xE4nge (nur ge\xE4nderte Heizphasen bzw. Zeitfenster werden geschrieben); {used} von {max} in dieser Stunde",interrupted:"keine Antwort von Home Assistant (Verbindung unterbrochen): Der Schreibvorgang wurde m\xF6glicherweise gesendet oder nicht; pr\xFCfen Sie den zur\xFCckgelesenen Wert",drag_hint:"Geben Sie die Zeitbereiche ein, oder ziehen Sie auf dem Balken, um einen in Viertelstunden hinzuzuf\xFCgen; ein Klick auf einen Zeitbereich entfernt ihn.",day_format:"HH:MM-HH:MM verwenden, bis zu drei Zeitbereiche, oder -",day_quarter:"Zeiten m\xFCssen Viertelstunden sein, von 00:00 bis 24:00",day_order:"ein Zeitbereich muss nach seinem Beginn enden",day_too_many:"h\xF6chstens drei Zeitbereiche",day_overlap:"Zeitbereiche d\xFCrfen sich nicht \xFCberschneiden",set_clock:"Uhr stellen",options:"Optionen",clock_confirm:"Sendet die Uhrzeit von Home Assistant bei Sekunde 00 der n\xE4chsten Minute ({send_at}) an Busadresse fe von Quelladresse 31. Ist der Bus nicht innerhalb von {late} s nach Sekunde 00 frei, wird nichts gesendet.",clock_sent:"{requested} gesendet ({frame}): {result}",clock_current:"Uhrzeit-Master jetzt: {current}",col_device:"Ger\xE4t",col_menu:"Men\xFC",col_label:"Einstellung",col_value:"Wert",col_unit:"Einheit",col_range:"Bereich (Schrittweite) oder Auswahl",col_writable:"Beschreibbar",col_code:"Herstellercode",col_scheme:"Code-Schema",code:"Code",code_title:"{scheme}, Dokument {document}",sort_by_code:"Nach Herstellercode sortieren",report_codes:"Herstellercodes: {schemes}.",report:"Druckbarer Bericht",export_csv:"CSV exportieren",report_title:"Einstellungen der Anlage",report_subtitle:"{date} \xB7 Definitionen {version} \xB7 gelesen von der Weishaupt-Integration von Home Assistant",report_no_factory:"Werkseinstellungen: Die Definitionen enthalten sie noch nicht. Ein leerer Wert wurde beim Erstellen des Berichts nicht gelesen.",report_blocked:"Der Browser hat das Berichtsfenster blockiert: Erlauben Sie Pop-ups f\xFCr Home Assistant und versuchen Sie es erneut.",faults:"Fehler",fault_history:"Fehlerspeicher",fault_counters:"Fehlerz\xE4hler",fault_log:"Fehlerhistorie des Kaskadenmanagers (ausgew\xE4hlter Eintrag)",fault_code:"Code",fault_text:"Text",fault_slot:"Speicherplatz",fault_values:"Mit ihm gespeicherte Werte",fault_number:"Fehlernummer",fault_count:"Anzahl",fault_none:"kein Fehler gespeichert",fault_unordered:"Reihenfolge unbekannt: Der Zeiger auf den letzten Eintrag wird nicht gelesen.",fault_no_time:"Der Kessel speichert zu einem Eintrag keine Uhrzeit.",fault_log_fields:"Eintrag {id}: Code {code}, Fehlerart {type}, Fehlerquelle {device}, {time}",fault_log_hint:"Die Bedieneinheit des Kaskadenmanagers w\xE4hlt den angezeigten Eintrag aus; einen anderen auszuw\xE4hlen ist ein Schreibvorgang, den das Panel nicht ausf\xFChrt.",faults_unread:"{n} dieser Nachrichten werden von keiner aktivierten Entit\xE4t gelesen.",faults_read_once:"Einmal auf Anforderung gelesen: nicht aktuell gehalten, solange ihre Entit\xE4ten nicht aktiviert sind.",read_nothing:"Nichts anzufragen: Diese Nachrichten werden bereits von aktivierten Entit\xE4ten gelesen oder warten.",card_name:"Weishaupt-Zeitprogramm",card_description:"Das Wochenraster eines Zeitprogramms eines Weishaupt-Reglers.",card_no_entity:"W\xE4hlen Sie in den Einstellungen der Karte einen Programmsensor der Weishaupt-Integration.",card_missing:"{entity} existiert nicht oder ist deaktiviert: Aktivieren Sie sie unter Einstellungen \u2192 Entit\xE4ten (Programmsensoren werden deaktiviert angelegt).",card_unavailable:"{entity} ist nicht verf\xFCgbar: ebusd oder der Regler antwortet nicht.",card_unread:"noch nicht gelesen",card_editor_entity:"Programmsensor",card_editor_title:"Titel (optional)",card_editor_today:"Heute markieren",card_editor_hint:"Programmsensoren werden deaktiviert angelegt: Ein hier nicht aufgef\xFChrtes Programm wird unter Einstellungen \u2192 Entit\xE4ten aktiviert.",card_edit:"Bearbeiten",card_edited_on:"Aus dem Speicher von {device} gelesen: \xC4ndern Sie dieses Programm dort.",edited_on_program:"Aus dem Speicher von {device} gelesen: \xC4ndern Sie {program} von {device}; eine hier gesendete \xC4nderung w\xFCrde quittiert und ginge verloren.",edited_on_setting:"von {device} gef\xFChrt: dort zu \xE4ndern",stored_only_badge:"nur gespeichert",stored_only_note:"Nur in diesem Ger\xE4t gespeichert: von der Anlage nicht befolgt (Warmwasser folgt dem Kaskadenmanager).",card_type_hint:"Geben Sie bis zu drei Zeitbereiche pro Tag ein, HH:MM-HH:MM, oder - f\xFCr keinen; nur ge\xE4nderte Tage werden geschrieben.",card_edit_admin:"Tage werden von Administratoren ge\xE4ndert, hier oder im Weishaupt-Panel.",card_not_writable:"Dieses Programm ist auf seinem Ger\xE4t nicht als beschreibbar nachgewiesen: nur lesbar.",card_writing_day:"{day}: wird geschrieben\u2026",card_written_day:"{day}: geschrieben und zur\xFCckgelesen",card_failed_day:"{day}: nicht geschrieben: {message}",card_no_switch:"Das Schreiben ist in den Optionen der Integration nicht aktiviert.",read_queued_one:"1 Anfrage in der Warteschlange (etwa {s} s).",read_queued_n:"{n} Anfragen in der Warteschlange (etwa {s} s).",read_after_first_pass:"Sie kommen nach dem ersten Durchlauf, der auf einen Start folgt: {n} Lesevorg\xE4nge noch ausstehend, {wait}.",read_after_queue:"Sie kommen nach {n} bereits ausstehenden Lesevorg\xE4ngen, {wait}.",about_s:"etwa {n} s",about_min:"etwa {n} min",read_scope_menu:"Dieses Men\xFC einmal lesen",read_scope_device:"Dieses Ger\xE4t einmal lesen",read_scope_all:"Alles einmal lesen",read_scope_hint:"Zeilen, die keine aktivierte Entit\xE4t mitliest, werden einmal gelesen, im Takt des Busses, nach dem, worauf die Entit\xE4ten warten.",read_price_one:"1 Anfrage, {time}.",read_price_n:"{n} Anfragen, {time}.",read_start:"Starten",read_stop:"Stoppen",dismiss:"Schlie\xDFen",job_running:"Lesen: {done} von {total} angefragt, {read} mit Wert.",job_done:"Einmal gelesen: {read} von {total} mit Wert. Nicht aktuell gehalten: Lesen Sie eine Zeile mit, um sie aktuell zu halten.",job_stopped:"Gestoppt: {done} von {total} angefragt, {stopped} zur\xFCckgezogen.",job_reload:"Die Integration wurde neu geladen: Die noch nicht angefragten Lesevorg\xE4nge wurden verworfen.",bridge_scope_hint:"Die Br\xFCcke liest jetzt jede Zeile dieses Bereichs, mitgelesen oder nicht, eine Anfrage nach der anderen.",bridge_job_done:"Jetzt von der Br\xFCcke gelesen: {read} von {total} mit einem Wert.",bridge_no_answer:"Die Br\xFCcke hat f\xFCr {n} davon nicht rechtzeitig geantwortet.",bridge_not_read:"Von der Br\xFCcke nicht gelesen:",bridge_unexplained:"{n} nicht gelesen: Diese Br\xFCcke sagt nicht, warum (weishaupt2mqtt vor 0.2.0).",bridge_reason_read_failed:"kein g\xFCltiger Wert vom Ger\xE4t",bridge_reason_unknown_message:"keine Nachricht der Definitionen der Br\xFCcke",bridge_reason_invalid_payload:"kein Nachrichtenname, den die Br\xFCcke annimmt",read_once:"einmal gelesen",follow:"Mitlesen",follow_all:"Alle mitlesen",follow_none:"Keine mitlesen",follow_blocked:"von ihrem Ger\xE4t deaktiviert",follow_pending:"{n} \xC4nderungen anzuwenden: {enable} mitlesen, {disable} nicht mehr mitlesen.",follow_reload:"Home Assistant l\xE4dt die Integration etwa {s} s nach dem Aktivieren einer Entit\xE4t neu: Das Panel l\xE4dt mit ihr neu, und laufende Lesevorg\xE4nge werden gestoppt.",follow_defaults_off:"{n} davon werden standardm\xE4\xDFig mitgelesen (Live-Werte, Zust\xE4nde, Z\xE4hler): Deaktiviert werden sie nicht mehr gelesen, ihr Verlauf endet, und Dashboards oder Automationen, die sie verwenden, finden sie nicht mehr.",follow_apply:"Anwenden",follow_discard:"Verwerfen",follow_done:"{enabled} aktiviert, {disabled} deaktiviert.",follow_reload_soon:"Home Assistant l\xE4dt die Integration in etwa {s} s neu.",follow_refused:"{n} nicht ge\xE4ndert: von ihrem Ger\xE4t oder Konfigurationseintrag deaktiviert oder nicht von dieser Integration.",writes_pill_on:"Schreiben: ein ({n}/{max})",writes_pill_off:"Schreiben: gesperrt",open_switch:"Schreibschalter \xF6ffnen",items_count:"{n} Elemente",items_count_one:"1 Element",fault_hide_zero:"Nullz\xE4hler ausblenden ({n})",fault_all_zero:"Alle gelesenen Z\xE4hler stehen auf 0.",copy_all:"jeden Tag",copy_weekdays:"Montag \u2013 Freitag",copy_weekend:"Samstag, Sonntag",search_placeholder:"Einstellungen, Sensoren, Codes, Schl\xFCssel suchen\u2026",search_clear:"Leeren",filter_all:"Alle",filter_writable:"Beschreibbar",filter_followed:"Mitgelesen",filter_unread:"Ungelesen",search_results:"{n} passende Zeilen",search_results_one:"1 passende Zeile",search_empty:"Keine Zeile passt zu dieser Suche.",bar_remove_hint:"{range} \u2014 zum Entfernen klicken",clear_day:"Leeren",follow_details:"Details anzeigen ({n})",overview:"\xDCbersicht",ov_title:"Anlagen\xFCbersicht",ov_hint:"Die Werte der Entit\xE4ten wie zuletzt gelesen: Es wird nichts vom Bus angefragt.",ov_boiler:"Kessel {n}",ov_oil_boiler:"\xD6l-Brennwertkessel",ov_system:"System",ov_hot_water:"Warmwasser",ov_circuit:"Heizkreis",ov_room:"Fernbedienstation",ov_empty:"Kein Wert der \xDCbersicht wird gelesen: Aktivieren Sie die Entit\xE4ten der Kessel, des Kaskadenmanagers und der Heizkreise.",ov_faults:"Anstehende Fehler",ov_no_fault:"Kein Fehler steht an.",ov_fault_bit:"Fehler gemeldet",ov_definitions:"Definitionen {version}",fault_banner:"Fehler an {device}: {fault}",fault_banner_more:"und {n} weitere",fault_banner_open:"Fehlertabellen",fault_banner_value:"Wert anzeigen",inst_card_name:"Weishaupt-Anlage",inst_card_description:"Die Kessel, das System, Warmwasser, Heizkreise und anstehende Fehler auf einen Blick, nur lesend.",inst_card_empty:"Es wird kein Wert der Weishaupt-Integration angezeigt: Ihre Entit\xE4ten sind deaktiviert oder nicht geladen.",inst_card_sections:"Angezeigte Felder",inst_card_faults:"Anstehende Fehler",journal:"Schreibjournal",journal_hint:"Jede von Home Assistant angeforderte \xC4nderung, \xFCber Neustarts hinweg aufbewahrt (die neuesten {n}). Es wird nichts vom Bus angefragt.",journal_empty:"Noch keine \xC4nderung geschrieben.",journal_time:"Zeit",journal_user:"Benutzer",journal_what:"Einstellung",journal_change:"Vorher \u2192 nachher",journal_read_back:"Zur\xFCckgelesen",journal_result:"Ergebnis",journal_frames:"Telegramme",journal_refresh:"Aktualisieren",copy_program:"In ein anderes Programm kopieren",copy_program_to:"Diese Woche kopieren nach",copy_before:"Jetzt",copy_after:"Nach dem Kopieren",copy_same:"unver\xE4ndert",copy_nothing:"Die beiden Programme sind bereits gleich: nichts zu schreiben.",copy_over_limit:"Dieses Kopieren kann {writes} Schreibvorg\xE4nge erfordern, und {left} von {max} sind in dieser Stunde \xFCbrig: Es wird nichts geschrieben. Versuchen Sie es sp\xE4ter erneut, oder kopieren Sie weniger Tage, indem Sie das Programm bearbeiten.",copy_write:"{n} Tage schreiben",copy_write_one:"1 Tag schreiben",snapshots:"Momentaufnahmen der Einstellungen",logger:"Datenlogger",logger_intro:"Werte eines Ger\xE4ts \xFCber die Zeit, aus dem Verlauf von Home Assistant: vom Bus wird nichts abgefragt. Ein Wert hat einen Punkt bei jeder Abfrage durch die Integration (standardm\xE4\xDFig alle 5 Minuten): das zeigt Verl\xE4ufe, keine Z\xFCndsequenz; ein schneller Modus folgt sp\xE4ter.",logger_device:"Ger\xE4t",logger_presets:"Vorlagen",preset_gas_boiler:"Gaskessel",preset_oil_boiler:"\xD6lkessel WTC-OB",preset_heating_circuit:"Heizkreis",logger_series:"Werte",logger_onoff:"Ein / Aus",logger_clear:"Keine",logger_period:"Zeitraum",logger_1h:"1 h",logger_6h:"6 h",logger_24h:"24 h",logger_7d:"7 Tage",logger_custom:"Benutzerdefiniert",logger_from:"Von",logger_to:"Bis",logger_custom_invalid:"W\xE4hlen Sie einen Beginn und ein sp\xE4teres Ende.",logger_refresh:"Aktualisieren",logger_csv:"Als CSV exportieren",logger_choose:"W\xE4hlen Sie eine Vorlage oder Werte zum Darstellen.",logger_no_channels:"Noch kein Ger\xE4t hat einen verfolgten Sensor mit Verlauf: verfolgen Sie welche in den Ger\xE4tetabellen.",logger_no_recorder:"Der Verlauf von Home Assistant antwortet nicht (kein Recorder?): nichts darzustellen.",logger_no_data:"Kein Verlauf in diesem Zeitraum f\xFCr: {names}.",logger_gap:"keine Daten",logger_hourly:"\xDCber mehr als zwei Tage sind Zahlen die Stundenmittel der Langzeitstatistik von Home Assistant, wo sie gef\xFChrt wird; Ein/Aus-Zust\xE4nde und Sensoren ohne Statistik kommen aus dem Verlauf.",logger_hide_hint:"Klicken Sie einen Wert in der Legende an, um ihn aus- oder einzublenden.",logger_time:"Zeit",logger_onoff_unit:"ein = 1",logger_hourly_mean:"Stundenmittel",logger_on:"ein",logger_off:"aus",snapshots_hint:"Eine Momentaufnahme bewahrt die Einstellungen wie jetzt gelesen ({read} von {total} gelesen), um sie sp\xE4ter mit der Anlage oder einer anderen Momentaufnahme zu vergleichen. Eine nicht gelesene Einstellung ist nicht darin enthalten: Lesen Sie die Ger\xE4te zuerst einmal f\xFCr eine vollst\xE4ndige Momentaufnahme. Es wird nichts vom Bus angefragt.",snapshot_name:"Name",snapshot_take:"Momentaufnahme von {n} Einstellungen erstellen",snapshots_empty:"Noch keine Momentaufnahme.",snapshot_count:"Einstellungen",snapshot_actions:"Aktionen",snapshot_compare:"Vergleichen",snapshot_delete:"L\xF6schen",snapshot_delete_confirm:"Endg\xFCltig l\xF6schen",snapshot_comparing:"{name} verglichen mit",snapshot_with:"Verglichen mit",snapshot_now:"jetzt",snapshot_now_column:"Jetzt",snapshot_now_hint:"Jetzt: die Werte, die das Panel gelesen hat, wie in seinen Tabellen angezeigt.",snapshot_differences:"{n} Einstellungen weichen ab.",snapshot_differences_one:"1 Einstellung weicht ab.",snapshot_same:"Keine Einstellung weicht ab unter denen, die in beiden gelesen wurden.",snapshot_absent:"nicht enthalten",snapshot_too_many:"Es werden {max} Momentaufnahmen aufbewahrt: L\xF6schen Sie eine, bevor Sie eine weitere erstellen.",snapshot_not_found:"Diese Momentaufnahme existiert nicht mehr: Sie wurde inzwischen gel\xF6scht.",spark_title:"Letzte 24 Stunden: {min} bis {max}. Verlauf \xF6ffnen.",curve_status_proposed:"vorgeschlagen",curve_status_accepted:"angenommen",curve_slope_chart:"Die Steilheit {slope} liegt au\xDFerhalb der am Bus belegten Steilheiten ({low} bis {high}): Diese Kennlinie beruht auf dem Diagramm des Herstellers.",curve_slope_beyond_chart:"Die Steilheit {slope} liegt au\xDFerhalb der am Bus belegten Steilheiten ({low} bis {high}) und au\xDFerhalb derer, die das Diagramm des Herstellers zeichnet ({chartLow} bis {chartHigh}): Gezeichnet wird nur der am Bus gelesene Bereich der Au\xDFentemperaturen, mit der fortgesetzten Formel (gepunktet).",curve_preview_of:"Vorschau: {name}",curve_title:"Heizkennlinie",curve_intro:"Vorlaufsollwert \xFCber der Au\xDFentemperatur gemischt, nach der Formel der Definitionen ({status}). Die Formel ist empirisch: Vergleichen Sie sie mit dem, was die Fernbedienstation sendet.",curve_established:"durch Ablesungen am Bus belegt",curve_chart_only:"nur aus dem Diagramm des Herstellers",curve_now:"Jetzt",curve_point:"Jetzt: {outside} au\xDFen, die Fernbedienstation sendet {published}.",curve_gap:"Die Formel ergibt {computed} bei der aktuellen Raumsolltemperatur ({room}), {difference} K Abweichung von dem, was die Fernbedienstation sendet.",curve_agrees:"Die Formel ergibt {computed}: h\xF6chstens 0,5 K Abweichung von dem, was die Fernbedienstation sendet.",curve_missing:"Noch nicht gelesen: {inputs}.",curve_none:"Kein Teil dieser Kennlinie liegt in den Bereichen der Formel (Steilheit {slope}): Es wird nichts gezeichnet.",curve_preview_line:"Vorschau, nichts geschrieben: Bei {outside} au\xDFen ergibt die Formel jetzt {before} und mit diesem Wert {after}.",curve_preview_drawn:"Die Vorschau ist in der Heizkennlinie oben gezeichnet.",curve_step:"Beim \xDCbergang \xFCber die Steilheit 10 zeigt das Diagramm des Herstellers einen Sprung von etwa 7 K; ob die Fernbedienstation ihn macht, ist nicht belegt.",curve_not_clamped:"Nicht auf die minimale Vorlauftemperatur begrenzt (gepunktete Linie): Die Fernbedienstation sendet Sollwerte darunter.",curve_assumed:"angenommen: die Formel fortgesetzt, weder am Bus gelesen noch im Diagramm des Herstellers",curve_unestablished_area:"schraffiert: nicht belegt (siehe unten)",curve_ne_title:"Was die Formel nicht belegt ({n})",curve_ne_x_beyond_established:"Au\xDFentemperaturen jenseits der am Bus gelesenen: Die gestrichelten Teile folgen dem Diagramm des Herstellers, auf etwa \xB11 K abgelesen.",curve_ne_slope_scaling:"Andere Steilheiten als {low} bis {high}: Wie sich die Kennlinie mit der Steilheit \xE4ndert, beruht auf dem Diagramm des Herstellers; eine solche Kennlinie wird daher nie durchgezogen gezeichnet.",curve_ne_jump_slope_9_5_to_10:"Der Sprung von etwa 7 K zwischen den Steilheiten 9,5 und 10 steht im Diagramm des Herstellers, aber kein Kreis wurde unter 10 gelesen: Bei einer Steilheit bis 10 kann die Kennlinie irgendwo im schraffierten Band liegen.",curve_ne_circuit_type:"Andere Kreisarten als Radiator 60 und Radiator 70 (Fu\xDFboden, Konvektor, universell) wurden nicht gesehen.",curve_ne_changeover:"Die Sommer-/Winter-Umschaltung wurde nie erreicht: Ob und wie die Fernbedienstation dar\xFCber das Heizen beendet (schraffiert, w\xE4rmere Seite), ist nicht bekannt.",curve_ne_flow_max:"Ob der gesendete Sollwert auf die maximale Vorlauftemperatur begrenzt wird (dar\xFCber schraffiert): Die gesehenen Sollwerte blieben darunter.",curve_ne_room_influence:"Die Wirkung des Raumeinflusses: Er war an allen gelesenen Fernbedienstationen ausgeschaltet.",curve_ne_module_and_manager_curves:"Die eigenen Kennlinien der Heizungsmodule und des Systemmanagers: Mit einer Fernbedienstation folgen sie deren Sollwert.",curve_ne_mixing_ratio:"Wie die aktuelle und die gemittelte Au\xDFentemperatur je nach Geb\xE4udeart zum Wert \u201EAu\xDFentemperatur gemischt\u201C zusammengef\xFChrt werden."},nl:{title:"Weishaupt",installation:"Installatie",devices:"Apparaten",definitions:"Definities",programs:"Tijdprogramma's",loading:"Laden\u2026",no_installation:"Er is geen Weishaupt-installatie geladen.",unavailable:"ebusd antwoordt niet: de getoonde waarden zijn de laatst gelezen waarden.",value:"Waarde",name:"Naam",age:"Gelezen",range:"Bereik",write:"Schrijven",entity:"Entiteit",open:"Openen",comfort:"comfort",regulation:"regeling",read_only:"alleen lezen",not_loaded:"niet geladen door ebusd",not_listened:"niet gelezen: geen ingeschakelde entiteit",waiting:"wacht op de eerste lezing",not_available:"niet beschikbaar",seconds_ago:"{n} s geleden",minutes_ago:"{n} min geleden",hours_ago:"{n} u geleden",days_ago:"{n} d geleden",passive:"verzonden door het apparaat",experimental:"experimenteel: betekenis niet geverifieerd",clock_offset:"Klokmaster",clock_line:"{label}: {text}",clock_ahead:"{n} s voor",clock_behind:"{n} s achter",clock_on_time:"op tijd",software:"Software",hardware:"Hardware",address:"Busadres",in_use:"In gebruik",source_bundled:"meegeleverd met de integratie",source_file:"bestand naast de configuratie: {file}",refused:"Niet gebruikte bestanden",mismatches:"Verschillen met ebusd",named_from_metadata:"Entiteiten benoemd volgens de definities",not_named:"Entiteiten die op een naam wachten",messages:"Berichten",usable:"{usable} van {messages} door ebusd geladen zoals beschreven",writes:"Schrijven",writes_off:"uitgeschakeld in de opties",switch_on:"schakelaar aan",switch_off:"schakelaar uit",capability:"runtime-checksum: {value}",mode_follow:"volgt de draaiende ebusd ({n} bekend)",mode_pinned:"vastgezet ({n} bekend)",per_hour:"{n} van {max} dit uur",ebusd:"ebusd",unknown_addresses:"Antwoordende adressen die geen enkele definitie kent",none:"geen",day_unread:"nog niet gelezen",day_none:"geen tijdvak",editable:"wijzigbaar via de entiteiten van zijn programmadagen",not_editable:"alleen lezen: niet bewezen beschrijfbaar op dit apparaat",not_read_program:"niet geladen door ebusd",program_not_listened:"door geen enkele ingeschakelde entiteit gelezen: lees het nu \xE9\xE9n keer, of schakel de programmasensor in om het actueel te houden",write_hint:"Wijzig een instelling met haar knop Wijzigen (de schrijfschakelaar moet aan staan). Comfort: meteen geschreven en teruggelezen; regeling: na een bevestiging in dit paneel. Openen toont de entiteit.",description:"Beschrijving",no_sensor:"geen sensor",setting_off:"uit",kept:"behouden van v\xF3\xF3r de herlading, wordt binnenkort opnieuw gelezen",through:"via {circuit}",read_now:"Nu lezen",read_cost:"{n} aanvragen naar de bus, ongeveer {s} s, \xE9\xE9n keer",read_queued:"{n} aanvragen in de wachtrij; het raster vult zich naarmate ze beantwoord worden",readable:"{usable} van {readable} leesbare berichten door ebusd geladen zoals beschreven",not_usable:"Niet gelezen berichten",reason_write_only:"alleen schrijven",reason_device_absent:"apparaat niet op de bus",absent_circuit:"{circuit}: {n} berichten, apparaat niet op de bus",reason_mismatch:"niet geladen zoals beschreven",reason_superseded:"gedecodeerd door het eigen bericht van het apparaat",reason_not_established:"manager en ketel op \xE9\xE9n bus: niet vastgesteld",reason_experimental:"experimentele uitlezing: alleen met de experimentele uitlezingen van de bridge",reason_other:"niet gelezen",disabled:"uitgeschakeld",reloading:"De integratie werd herladen: opnieuw laden\u2026",read_only_settings:"Instellingen die alleen leesbaar blijven",edit:"Wijzigen",write_now:"Schrijven",cancel:"Annuleren",confirm:"Naar de regelaar schrijven",confirm_clock:"De tijd versturen",confirm_title:"Bevestigen: {setting} \u2014 {device}",current:"Huidige waarde",new_value:"Nieuwe waarde",allowed:"Toegelaten",path:"Geschreven naar busadres {address}, register {register}, vanaf bronadres {source} ({source_text}). Direct daarna teruggelezen.",path_short:"busadres {address}, register {register}, vanaf {source}",regulation_note:"Deze instelling wijzigt hoe de verwarming geregeld wordt: ze wordt geschreven na uw bevestiging.",comfort_note:"Comfortinstelling: meteen geschreven en teruggelezen.",writing:"Schrijven\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Niet geschreven: {message}",not_offered_writes_disabled:"schrijven is niet ingeschakeld in de opties",not_offered:"niet aangeboden op deze installatie: {reason}",switch_off_hint:"De schrijfschakelaar staat uit: zet hem aan om te schrijven.",edit_days:"Bewerken",write_days:"De gewijzigde dagen schrijven",discard:"Wijzigingen verwerpen",copy_to:"Kopi\xEBren naar",copy:"Kopi\xEBren",cost:"{days} dagen gewijzigd: tot {writes} schrijfbewerkingen (alleen gewijzigde tijdvensters worden geschreven); {used} van {max} dit uur",cost_one:"1 dag gewijzigd: tot {writes} schrijfbewerkingen (alleen gewijzigde tijdvensters worden geschreven); {used} van {max} dit uur",interrupted:"geen antwoord van Home Assistant (verbinding onderbroken): de schrijfbewerking is misschien wel, misschien niet verstuurd; controleer de teruggelezen waarde",drag_hint:"Typ de tijdvakken, of sleep over de balk om er een toe te voegen in kwartieren; een klik op een tijdvak verwijdert het.",day_format:"gebruik HH:MM-HH:MM, tot drie tijdvakken, of -",day_quarter:"tijden moeten kwartieren zijn, van 00:00 tot 24:00",day_order:"een tijdvak moet na zijn begin eindigen",day_too_many:"hoogstens drie tijdvakken",day_overlap:"tijdvakken mogen niet overlappen",set_clock:"De klok instellen",options:"Opties",clock_confirm:"Zal de tijd van Home Assistant versturen op seconde 00 van de volgende minuut ({send_at}), naar busadres fe vanaf bronadres 31. Als de bus niet binnen {late} s na seconde 00 vrij is, wordt er niets verstuurd.",clock_sent:"{requested} verstuurd ({frame}): {result}",clock_current:"Klokmaster nu: {current}",col_device:"Apparaat",col_menu:"Menu",col_label:"Instelling",col_value:"Waarde",col_unit:"Eenheid",col_range:"Bereik (stap) of keuzes",col_writable:"Beschrijfbaar",col_code:"Fabrikantcode",col_scheme:"Codeschema",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Sorteren op fabrikantcode",report_codes:"Fabrikantcodes: {schemes}.",report:"Afdrukbaar rapport",export_csv:"CSV exporteren",report_title:"Instellingen van de installatie",report_subtitle:"{date} \xB7 definities {version} \xB7 gelezen door de Weishaupt-integratie van Home Assistant",report_no_factory:"Fabriekswaarden: de definities bevatten ze nog niet. Een lege waarde werd niet gelezen toen het rapport werd opgesteld.",report_blocked:"De browser heeft het rapportvenster geblokkeerd: sta pop-ups toe voor Home Assistant en probeer het opnieuw.",faults:"Fouten",fault_history:"Foutgeheugen",fault_counters:"Foutentellers",fault_log:"Foutenhistoriek van de cascademanager (geselecteerde vermelding)",fault_code:"Code",fault_text:"Tekst",fault_slot:"Plaats",fault_values:"Waarden die ermee opgeslagen zijn",fault_number:"Fout",fault_count:"Aantal",fault_none:"geen fout opgeslagen",fault_unordered:"Volgorde onbekend: de schrijfwijzer naar de laatste vermelding wordt niet gelezen.",fault_no_time:"De ketel slaat bij een vermelding geen tijd op.",fault_log_fields:"Vermelding {id}: code {code}, type {type}, foutbron {device}, {time}",fault_log_hint:"De bedieningseenheid van de cascademanager selecteert de getoonde vermelding; een andere selecteren is een schrijfbewerking, die het paneel niet uitvoert.",faults_unread:"{n} van deze berichten worden door geen enkele ingeschakelde entiteit gelezen.",faults_read_once:"E\xE9n keer op aanvraag gelezen: niet actueel gehouden tenzij hun entiteiten ingeschakeld zijn.",read_nothing:"Niets aan te vragen: deze berichten worden al gelezen door ingeschakelde entiteiten of staan in de wachtrij.",card_name:"Weishaupt-tijdprogramma",card_description:"Het weekraster van \xE9\xE9n tijdprogramma van een Weishaupt-regelaar.",card_no_entity:"Kies een programmasensor van de Weishaupt-integratie in de instellingen van de kaart.",card_missing:"{entity} bestaat niet, of is uitgeschakeld: schakel het in via Instellingen \u2192 Entiteiten (programmasensoren worden uitgeschakeld aangemaakt).",card_unavailable:"{entity} is niet beschikbaar: ebusd of de regelaar antwoordt niet.",card_unread:"nog niet gelezen",card_editor_entity:"Programmasensor",card_editor_title:"Titel (optioneel)",card_editor_today:"Vandaag markeren",card_editor_hint:"Programmasensoren worden uitgeschakeld aangemaakt: een programma dat hier niet vermeld staat, schakelt u in via Instellingen \u2192 Entiteiten.",card_edit:"Bewerken",card_edited_on:"Gelezen uit het geheugen van {device}: wijzig dit programma daar.",edited_on_program:"Gelezen uit het geheugen van {device}: wijzig {program} van {device}; een wijziging die hierheen gestuurd wordt, zou bevestigd worden en verloren gaan.",edited_on_setting:"bijgehouden door {device}: daar wijzigen",stored_only_badge:"alleen opgeslagen",stored_only_note:"Alleen in dit apparaat opgeslagen: niet gevolgd door de installatie (warm water volgt de cascademanager).",card_type_hint:"Typ tot drie tijdvakken per dag, HH:MM-HH:MM, of - voor geen; alleen gewijzigde dagen worden geschreven.",card_edit_admin:"Dagen worden gewijzigd door beheerders, hier of in het Weishaupt-paneel.",card_not_writable:"Dit programma is op zijn apparaat niet bewezen beschrijfbaar: alleen lezen.",card_writing_day:"{day}: schrijven\u2026",card_written_day:"{day}: geschreven en teruggelezen",card_failed_day:"{day}: niet geschreven: {message}",card_no_switch:"Schrijven is niet ingeschakeld in de opties van de integratie.",read_queued_one:"1 aanvraag in de wachtrij (ongeveer {s} s).",read_queued_n:"{n} aanvragen in de wachtrij (ongeveer {s} s).",read_after_first_pass:"Ze komen na de eerste ronde die op een start volgt: nog {n} lezingen te gaan, {wait}.",read_after_queue:"Ze komen na {n} lezingen die al te gaan zijn, {wait}.",about_s:"ongeveer {n} s",about_min:"ongeveer {n} min",read_scope_menu:"Dit menu \xE9\xE9n keer lezen",read_scope_device:"Dit apparaat \xE9\xE9n keer lezen",read_scope_all:"Alles \xE9\xE9n keer lezen",read_scope_hint:"Rijen die geen enkele ingeschakelde entiteit volgt, worden \xE9\xE9n keer gelezen, op het tempo van de bus, na wat de entiteiten verwachten.",read_price_one:"1 aanvraag, {time}.",read_price_n:"{n} aanvragen, {time}.",read_start:"Starten",read_stop:"Stoppen",dismiss:"Sluiten",job_running:"Bezig met lezen: {done} van {total} aangevraagd, {read} met een waarde.",job_done:"E\xE9n keer gelezen: {read} van {total} met een waarde. Niet actueel gehouden: volg een rij om ze bij te houden.",job_stopped:"Gestopt: {done} van {total} aangevraagd, {stopped} ingetrokken.",job_reload:"De integratie werd herladen: de nog niet aangevraagde lezingen zijn vervallen.",bridge_scope_hint:"De brug leest nu elke rij van dit bereik, gevolgd of niet, het ene verzoek na het andere.",bridge_job_done:"Nu door de brug gelezen: {read} van {total} met een waarde.",bridge_no_answer:"De brug antwoordde niet op tijd voor {n} ervan.",bridge_not_read:"Niet gelezen door de brug:",bridge_unexplained:"{n} niet gelezen: deze brug zegt niet waarom (weishaupt2mqtt v\xF3\xF3r 0.2.0).",bridge_reason_read_failed:"geen geldige waarde van het toestel",bridge_reason_unknown_message:"geen bericht van de definities van de brug",bridge_reason_invalid_payload:"geen berichtnaam die de brug aanneemt",read_once:"\xE9\xE9n keer gelezen",follow:"Volgen",follow_all:"Alles volgen",follow_none:"Niets volgen",follow_blocked:"uitgeschakeld door zijn apparaat",follow_pending:"{n} wijzigingen toe te passen: {enable} te volgen, {disable} niet meer te volgen.",follow_reload:"Home Assistant herlaadt de integratie ongeveer {s} s nadat een entiteit is ingeschakeld: het paneel herlaadt mee, en lopende lezingen stoppen.",follow_defaults_off:"{n} ervan worden standaard gevolgd (actuele waarden, toestanden, tellers): uitgeschakeld worden ze niet meer gelezen, stopt hun geschiedenis, en vinden dashboards of automatiseringen die ze gebruiken ze niet meer.",follow_apply:"Toepassen",follow_discard:"Verwerpen",follow_done:"{enabled} ingeschakeld, {disabled} uitgeschakeld.",follow_reload_soon:"Home Assistant herlaadt de integratie over ongeveer {s} s.",follow_refused:"{n} niet gewijzigd: uitgeschakeld door hun apparaat of configuratie-item, of niet van deze integratie.",writes_pill_on:"Schrijven: aan ({n}/{max})",writes_pill_off:"Schrijven: vergrendeld",open_switch:"Schrijfschakelaar openen",items_count:"{n} items",items_count_one:"1 item",fault_hide_zero:"Tellers op nul verbergen ({n})",fault_all_zero:"Alle gelezen tellers staan op 0.",copy_all:"elke dag",copy_weekdays:"maandag \u2013 vrijdag",copy_weekend:"zaterdag, zondag",search_placeholder:"Instellingen, sensoren, codes, sleutels zoeken\u2026",search_clear:"Wissen",filter_all:"Alle",filter_writable:"Beschrijfbaar",filter_followed:"Gevolgd",filter_unread:"Niet gelezen",search_results:"{n} overeenkomende rijen",search_results_one:"1 overeenkomende rij",search_empty:"Geen enkele rij komt overeen met deze zoekopdracht.",bar_remove_hint:"{range} \u2014 klik om te verwijderen",clear_day:"Wissen",follow_details:"Details tonen ({n})",overview:"Overzicht",ov_title:"Overzicht van de installatie",ov_hint:"De waarden van de entiteiten zoals laatst gelezen: er wordt niets aan de bus gevraagd.",ov_boiler:"Ketel {n}",ov_oil_boiler:"Stookoliecondensatieketel",ov_system:"Systeem",ov_hot_water:"Warm water",ov_circuit:"Stookkring",ov_room:"Afstandsbedieningseenheid",ov_empty:"Geen enkele waarde van het overzicht wordt gelezen: schakel de entiteiten van de ketels, de cascademanager en de stookkringen in.",ov_faults:"Actieve fouten",ov_no_fault:"Geen actieve fout.",ov_fault_bit:"fout gemeld",ov_definitions:"Definities {version}",fault_banner:"Fout op {device}: {fault}",fault_banner_more:"en nog {n}",fault_banner_open:"Fouttabellen",fault_banner_value:"De waarde tonen",inst_card_name:"Weishaupt-installatie",inst_card_description:"De ketels, het systeem, warm water, stookkringen en actieve fouten in \xE9\xE9n oogopslag, alleen lezen.",inst_card_empty:"Er wordt geen waarde van de Weishaupt-integratie getoond: haar entiteiten zijn uitgeschakeld of niet geladen.",inst_card_sections:"Getoonde vakken",inst_card_faults:"Actieve fouten",journal:"Schrijflogboek",journal_hint:"Elke wijziging die vanuit Home Assistant gevraagd werd, bewaard over herstarts heen (de {n} nieuwste). Er wordt niets aan de bus gevraagd.",journal_empty:"Nog geen wijziging geschreven.",journal_time:"Tijd",journal_user:"Gebruiker",journal_what:"Instelling",journal_change:"Voor \u2192 na",journal_read_back:"Teruggelezen",journal_result:"Resultaat",journal_frames:"Telegrammen",journal_refresh:"Vernieuwen",copy_program:"Naar een ander programma kopi\xEBren",copy_program_to:"Deze week kopi\xEBren naar",copy_before:"Nu",copy_after:"Na het kopi\xEBren",copy_same:"ongewijzigd",copy_nothing:"De twee programma's zijn al gelijk: niets te schrijven.",copy_over_limit:"Deze kopie kan {writes} schrijfbewerkingen vergen en er blijven er {left} van {max} over dit uur: er wordt niets geschreven. Probeer het later opnieuw, of kopieer minder dagen door het programma te bewerken.",copy_write:"{n} dagen schrijven",copy_write_one:"1 dag schrijven",snapshots:"Momentopnamen van de instellingen",logger:"Datalogger",logger_intro:"Waarden van \xE9\xE9n apparaat in de tijd, uit de geschiedenis van Home Assistant: er wordt niets van de bus gevraagd. Een waarde heeft een punt bij elke uitlezing door de integratie (standaard elke 5 minuten): dit toont trends, geen ontstekingsvolgorde; een snelle modus volgt later.",logger_device:"Apparaat",logger_presets:"Voorinstellingen",preset_gas_boiler:"Gasketel",preset_oil_boiler:"Olieketel WTC-OB",preset_heating_circuit:"Verwarmingscircuit",logger_series:"Waarden",logger_onoff:"Aan / uit",logger_clear:"Geen",logger_period:"Periode",logger_1h:"1 u",logger_6h:"6 u",logger_24h:"24 u",logger_7d:"7 dagen",logger_custom:"Aangepast",logger_from:"Van",logger_to:"Tot",logger_custom_invalid:"Kies een begin en een later einde.",logger_refresh:"Vernieuwen",logger_csv:"Exporteren als CSV",logger_choose:"Kies een voorinstelling of waarden om te tekenen.",logger_no_channels:"Nog geen apparaat heeft een gevolgde sensor met geschiedenis: volg er enkele in de tabellen van de apparaten.",logger_no_recorder:"De geschiedenis van Home Assistant antwoordt niet (geen recorder?): er is niets te tekenen.",logger_no_data:"Geen geschiedenis in deze periode voor: {names}.",logger_gap:"geen gegevens",logger_hourly:"Over meer dan twee dagen zijn getallen de uurgemiddelden van de langetermijnstatistieken van Home Assistant, waar die worden bijgehouden; aan/uit-toestanden en sensoren zonder statistieken komen uit de geschiedenis.",logger_hide_hint:"Klik op een waarde in de legenda om ze te verbergen of te tonen.",logger_time:"Tijd",logger_onoff_unit:"aan = 1",logger_hourly_mean:"uurgemiddelde",logger_on:"aan",logger_off:"uit",snapshots_hint:"Een momentopname bewaart de instellingen zoals ze nu gelezen zijn ({read} van {total} gelezen), om ze later te vergelijken met de installatie of een andere momentopname. Een niet gelezen instelling zit er niet in: lees de apparaten eerst \xE9\xE9n keer voor een volledige momentopname. Er wordt niets aan de bus gevraagd.",snapshot_name:"Naam",snapshot_take:"Een momentopname van {n} instellingen maken",snapshots_empty:"Nog geen momentopname.",snapshot_count:"Instellingen",snapshot_actions:"Acties",snapshot_compare:"Vergelijken",snapshot_delete:"Verwijderen",snapshot_delete_confirm:"Definitief verwijderen",snapshot_comparing:"{name} vergeleken met",snapshot_with:"Vergeleken met",snapshot_now:"nu",snapshot_now_column:"Nu",snapshot_now_hint:"Nu: de waarden die het paneel gelezen heeft, zoals getoond in zijn tabellen.",snapshot_differences:"{n} instellingen verschillen.",snapshot_differences_one:"1 instelling verschilt.",snapshot_same:"Geen enkele instelling verschilt onder die welke in beide gelezen zijn.",snapshot_absent:"zit er niet in",snapshot_too_many:"Er worden {max} momentopnamen bewaard: verwijder er een voordat u een nieuwe maakt.",snapshot_not_found:"Deze momentopname bestaat niet meer: ze werd intussen verwijderd.",spark_title:"Laatste 24 uur: {min} tot {max}. De geschiedenis openen.",curve_status_proposed:"voorgesteld",curve_status_accepted:"aanvaard",curve_slope_chart:"Steilheid {slope} ligt buiten de op de bus vastgestelde steilheden ({low} tot {high}): deze curve steunt op het diagram van de fabrikant.",curve_slope_beyond_chart:"Steilheid {slope} ligt buiten de op de bus vastgestelde steilheden ({low} tot {high}) en buiten die welke het diagram van de fabrikant tekent ({chartLow} tot {chartHigh}): alleen het op de bus gelezen bereik van buitentemperaturen wordt getekend, met de doorgetrokken formule (gestippeld).",curve_preview_of:"Voorbeeld: {name}",curve_title:"Stookcurve",curve_intro:"Gewenste vertrektemperatuur tegenover de buitentemperatuur gemengd, volgens de formule van de definities ({status}). De formule is empirisch: vergelijk ze met wat de afstandsbedieningseenheid verzendt.",curve_established:"vastgesteld met uitlezingen van de bus",curve_chart_only:"alleen uit het diagram van de fabrikant",curve_now:"Nu",curve_point:"Nu: {outside} buiten, de afstandsbedieningseenheid verzendt {published}.",curve_gap:"De formule geeft {computed} bij de actuele gewenste ruimtetemperatuur ({room}), {difference} K verschil met wat de afstandsbedieningseenheid verzendt.",curve_agrees:"De formule geeft {computed}: hoogstens 0,5 K verschil met wat de afstandsbedieningseenheid verzendt.",curve_missing:"Nog niet gelezen: {inputs}.",curve_none:"Geen deel van deze curve valt binnen de bereiken van de formule (steilheid {slope}): er wordt niets getekend.",curve_preview_line:"Voorbeeld, er wordt niets geschreven: bij {outside} buiten geeft de formule nu {before} en met deze waarde {after}.",curve_preview_drawn:"Het voorbeeld is getekend in de stookcurve hierboven.",curve_step:"Bij de overgang over steilheid 10 toont het diagram van de fabrikant een sprong van ongeveer 7 K; of de afstandsbedieningseenheid die maakt, is niet vastgesteld.",curve_not_clamped:"Niet begrensd op de minimale vertrektemperatuur (stippellijn): de afstandsbedieningseenheid verzendt gewenste waarden eronder.",curve_assumed:"aangenomen: de formule doorgetrokken, noch op de bus gelezen noch in het diagram van de fabrikant",curve_unestablished_area:"gearceerd: niet vastgesteld (zie hieronder)",curve_ne_title:"Wat de formule niet vaststelt ({n})",curve_ne_x_beyond_established:"Buitentemperaturen voorbij die op de bus gelezen: de gestreepte delen volgen het diagram van de fabrikant, afgelezen op ongeveer \xB11 K.",curve_ne_slope_scaling:"Andere steilheden dan {low} tot {high}: hoe de curve met de steilheid verandert, steunt op het diagram van de fabrikant; zo'n curve wordt dus nooit doorgetrokken getekend.",curve_ne_jump_slope_9_5_to_10:"De sprong van ongeveer 7 K tussen steilheid 9,5 en 10 staat in het diagram van de fabrikant, maar geen circuit werd onder 10 gelezen: bij een steilheid tot 10 kan de curve overal in de gearceerde band liggen.",curve_ne_circuit_type:"Andere circuittypes dan radiator 60 en radiator 70 (vloer, convector, universeel) werden niet gezien.",curve_ne_changeover:"De zomer-/winteromschakeling werd nooit bereikt: of en hoe de afstandsbedieningseenheid erboven stopt met verwarmen (gearceerd, warmere kant), is niet bekend.",curve_ne_flow_max:"Of de verzonden gewenste waarde begrensd wordt op de maximale vertrektemperatuur (erboven gearceerd): de geziene waarden bleven eronder.",curve_ne_room_influence:"Het effect van de ruimte-invloed: die stond uit op elke gelezen afstandsbedieningseenheid.",curve_ne_module_and_manager_curves:"De eigen curves van de verwarmingsmodules en de systeembeheerder: met een afstandsbedieningseenheid volgen ze haar gewenste waarde.",curve_ne_mixing_ratio:"Hoe de actuele en de gemiddelde buitentemperatuur per gebouwtype samengevoegd worden tot de waarde \u201Ebuitentemperatuur gemengd\u201C."}},Z={en:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],fr:["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"],de:["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],nl:["Maandag","Dinsdag","Woensdag","Donderdag","Vrijdag","Zaterdag","Zondag"],pl:["Poniedzia\u0142ek","Wtorek","\u015Aroda","Czwartek","Pi\u0105tek","Sobota","Niedziela"],it:["Luned\xEC","Marted\xEC","Mercoled\xEC","Gioved\xEC","Venerd\xEC","Sabato","Domenica"]},mn={en:"en-GB",fr:"fr-FR",de:"de-DE",nl:"nl-NL",pl:"pl-PL",it:"it-IT"},es=["pl","it"];function he(i){return mn[i]??mn.en}function yn(i){let r=(i??"en").split("-")[0];return r in ve||es.includes(r)?r:"en"}function a(i,r,t={}){return(ve[i]?.[r]??ve.en[r]??r).replace(/\{(\w+)\}/g,(n,s)=>String(t[s]??`{${s}}`))}function k(i,r){return i?i[r]??i.en??Object.values(i)[0]??"":""}function $t(i,r){let t=Number(r);return r===""||!Number.isFinite(t)?!1:i.absent!==null&&i.absent!==void 0&&t===i.absent?!0:i.absent_below!==null&&i.absent_below!==void 0&&t<i.absent_below}function wn(i,r){let t=Number(r);return r!==""&&Number.isFinite(t)&&i.off!==null&&i.off!==void 0&&t===i.off}function kt(i,r,t){if(!r)return null;let e=r.values[i.index];if(e===void 0)return null;if(e===Xe)return a(t,"not_available");if($t(i,e))return a(t,"no_sensor");if(wn(i,e))return a(t,"setting_off");if(i.values){let n=i.values[e];return n?k(n,t):e}return i.unit?`${e} ${i.unit}`:e}function $n(i,r){let t=e=>e.split(" (")[0].trim().toLowerCase();return!i||t(i)===t(r)}function pe(i,r){for(let t of i.messages??[i.message]){let e=r[t];if(e)return e}return null}function kn(i,r){let t=new Map,e=[];for(let n of i)if(n.reason==="device_absent"){let s=n.key.split("/")[0];t.set(s,(t.get(s)??0)+1)}else e.push(`${n.key}: ${a(r,`reason_${n.reason}`)}`);for(let[n,s]of t)e.push(a(r,"absent_circuit",{circuit:n,n:s}));return e}function xt(i,r){let t=r?.values[i.index];if(t===void 0||t===""||t===Xe||wn(i,t))return"";let e=i.writable?.options;if(e){let n=e.find(s=>s.name===t);return n?String(n.raw):""}return Number.isNaN(Number(t))?"":t}function St(i){return i.read?!i.entity_id&&!i.passive?"not_listened":"waiting":"not_loaded"}function xn(i,r){let t=Math.max(0,Math.round(i));return t<90?a(r,"seconds_ago",{n:t}):t<90*60?a(r,"minutes_ago",{n:Math.round(t/60)}):t<36*3600?a(r,"hours_ago",{n:Math.round(t/3600)}):a(r,"days_ago",{n:Math.round(t/86400)})}function V(i,r){return new Intl.NumberFormat(he(r),{maximumFractionDigits:3,useGrouping:!1}).format(i).replace("-","\u2212")}function Sn(i,r,t){if(!i||i.min==null&&i.max==null)return"";let e=s=>s==null?"\u2026":V(s,t),n=`${e(i.min)} \u2026 ${e(i.max)}${r?` ${r}`:""}`;return i.step?`${n} (${V(i.step,t)})`:n}function Et(i,r="en"){return i.values||i.writable?.options?"":Sn(i.range,i.unit,r)}var En=3,vt=15;function ye(i){let r=i.trim();if(r===""||r==="-")return{ranges:[]};let t=[];for(let e of r.split(",")){let n=/^\s*(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\s*$/.exec(e);if(!n)return{error:"day_format"};let[s,o,l,c]=n.slice(1).map(Number),d=s*60+o,h=l*60+c;if([o,c].some(_=>_%vt)||d>1440||h>1440||o>45||c>45)return{error:"day_quarter"};if(d>=h)return{error:"day_order"};t.push([d,h])}if(t.length>En)return{error:"day_too_many"};t.sort((e,n)=>e[0]-n[0]);for(let e=1;e<t.length;e++)if(t[e][0]<t[e-1][1])return{error:"day_overlap"};return{ranges:t}}function ue(i){let r=Math.floor(i/60),t=i%60;return`${String(r).padStart(2,"0")}:${String(t).padStart(2,"0")}`}function _e(i){return i.length?i.map(([r,t])=>`${ue(r)}-${ue(t)}`).join(", "):"-"}function Ye(i,r){let t=s=>Math.round(Math.min(1,Math.max(0,s))*1440/vt)*vt,e=Math.min(t(i),t(r)),n=Math.max(t(i),t(r));return n===e&&(n=Math.min(1440,e+60)),[e,n]}function Rn(i,r,t){let[e,n]=Ye(r,t),s=[];for(let[l,c]of i)l<=n&&c>=e?(e=Math.min(e,l),n=Math.max(n,c)):s.push([l,c]);let o=[...s,[e,n]].sort((l,c)=>l[0]-c[0]);return o.length>En?null:o}function fn(i){let[r,t]=i.split(":").map(e=>Number(e));return r*60+(t||0)}function jn(i){return i.map(([r,t])=>{let e=fn(r),n=fn(t);return{left:e/1440*100,width:Math.max(0,n-e)/1440*100,text:`${r}-${t}`}})}function Ce(i){let r=[],t=(e,n)=>{for(let s of i.filter(o=>o.parent===e))r.push([s,n]),t(s.id,n+1)};t("",0);for(let e of i)r.some(([n])=>n.id===e.id)||r.push([e,0]);return r}function De(i,r,t){let e=[];for(let n of i.devices){let s=new Map(n.menus.map(d=>[d.id,d])),o=d=>{let h=[];for(let _=s.get(d);_;_=s.get(_.parent))h.unshift(k(_.label,t));return h.join(" \u203A ")},l=new Map(Ce(n.menus).map(([d],h)=>[d.id,h])),c=n.rows.filter(d=>d.kind==="setting").sort((d,h)=>(l.get(d.menu)??999)-(l.get(h.menu)??999));for(let d of c){let _=pe(d,r)?.values[d.index],g;_===void 0?g=a(t,St(d)):_===Xe?g=a(t,"not_available"):g=d.values&&k(d.values[_],t)||_;let v=d.values||d.writable?.options,y=d.writable?.minimum!=null?{min:d.writable.minimum,max:d.writable.maximum,step:d.writable.step}:d.range,$=d.writable?.options?d.writable.options.map(b=>k(b.label,t)).join(", "):d.values?Object.values(d.values).map(b=>k(b,t)).join(", "):"";e.push({key:d.key,raw:_===void 0||_===Xe?null:_,device:k(n.label,t),menu:o(d.menu),label:k(d.label,t),value:g,unit:d.values?"":d.unit??"",range:v?$:Sn(y,null,t),writable:d.writable?a(t,d.writable.risk):a(t,"read_only"),code:Tt(d),scheme:[...new Set((d.vendor_codes??[]).map(b=>wt(b,t)))].join(", ")})}}return e}var An=["device","menu","label","value","unit","range","writable","code","scheme"],bn=["menu","label","code","value","unit","range","writable"];function ts(i){return An.map(r=>a(i,`col_${r}`))}function zn(i,r){return Rt([ts(r),...i.map(t=>An.map(e=>t[e]))],r)}function Rt(i,r){let t=r==="en"?",":";",e=n=>n.includes(t)||/["\n\r]/.test(n)?`"${n.replace(/"/g,'""')}"`:n;return"\uFEFF"+i.map(n=>n.map(e).join(t)).join(`\r
`)+`\r
`}function oe(i){return i.replace(/[&<>"']/g,r=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[r])}function Tn(i,r,t){let e=[...new Set(i.map(o=>o.device))],n=bn.map(o=>a(r,`col_${o}`)),s=e.map(o=>{let l=i.filter(h=>h.device===o),c=[...new Set(l.flatMap(h=>h.scheme?h.scheme.split(", "):[]))],d=c.length?`<p>${oe(a(r,"report_codes",{schemes:c.join(", ")}))}</p>`:"";return`<section><h2>${oe(o)}</h2><table><thead><tr>${n.map(h=>`<th>${oe(h)}</th>`).join("")}</tr></thead><tbody>${l.map(h=>`<tr>${bn.map(_=>`<td>${oe(h[_])}</td>`).join("")}</tr>`).join("")}</tbody></table>${d}</section>`});return`<!doctype html><html lang="${r}"><head><meta charset="utf-8"><title>${oe(t.title)}</title>
<style>
@page{size:A4;margin:15mm 12mm}
body{font:10pt system-ui,sans-serif;margin:16px;color:#000;background:#fff}
h1{font-size:15pt;margin:0 0 4px}h2{font-size:12pt;margin:16px 0 6px}p{margin:0 0 8px;color:#333}
table{border-collapse:collapse;width:100%;table-layout:auto}
th,td{border:1px solid #999;padding:4px 7px;text-align:left;vertical-align:top;overflow-wrap:anywhere}
th{background:#eee}thead{display:table-header-group}tfoot{display:table-footer-group}
tr,td,th{break-inside:avoid;page-break-inside:avoid}
@media print{body{margin:0}h2{break-after:avoid;page-break-after:avoid}th{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body><h1>${oe(t.title)}</h1><p>${oe(t.subtitle)}</p>${s.join("")}
<p>${oe(a(r,"report_no_factory"))}</p></body></html>`}function jt(i,r){if(i.queued===0)return a(r,"read_nothing");let t=a(r,i.queued===1?"read_queued_one":"read_queued_n",{n:i.queued,s:i.seconds});if(i.ahead===0)return t;let e=i.wait>=90?Math.round(i.wait/60):0,n=e?a(r,"about_min",{n:e}):a(r,"about_s",{n:i.wait});return`${t} ${a(r,i.first_pass?"read_after_first_pass":"read_after_queue",{n:i.ahead,wait:n})}`}function Cn(i){return(i.getDay()+6)%7+1}function vn(i,r){return i>=90?a(r,"about_min",{n:Math.round(i/60)}):a(r,"about_s",{n:i})}function Dn(i,r){if(i.queued===0)return a(r,"read_nothing");let t=a(r,i.queued===1?"read_price_one":"read_price_n",{n:i.queued,time:vn(i.seconds,r)});return i.ahead===0?t:`${t} ${a(r,i.first_pass?"read_after_first_pass":"read_after_queue",{n:i.ahead,wait:vn(i.wait,r)})}`}function At(i,r){let t=i.not_read!==void 0,e=i.stopped?a(r,"job_stopped",{done:i.done,total:i.total,stopped:i.stopped}):i.ended?a(r,t?"bridge_job_done":"job_done",{read:i.read,total:i.total}):a(r,"job_running",{done:i.done,total:i.total,read:i.read});return i.no_answer&&(e+=` ${a(r,"bridge_no_answer",{n:i.no_answer})}`),e}function Mn(i,r,t){if(i.not_read===void 0)return[];if(i.not_read===null){let e=i.done-i.read-(i.no_answer??0);return i.ended&&e>0?[a(t,"bridge_unexplained",{n:e})]:[]}return i.not_read.map(e=>{let n=`bridge_reason_${e.reason}`,s=ve.en[n]?a(t,n):[e.reason,e.detail].filter(Boolean).join(": ");return`${r(e.key)??e.key}: ${s}`})}function zt(i,r){let t=new Map(r.filter(o=>!!o&&!o.blocked).map(o=>[o.entity_id,o])),e=[],n=[],s=0;for(let[o,l]of Object.entries(i)){let c=t.get(o);!c||c.enabled===l||(l?e.push(o):(n.push(o),c.default&&(s+=1)))}return{enable:e.sort(),disable:n.sort(),defaultsOff:s}}function Qe(i,r,t){let e={...i};for(let n of r)!n||n.blocked||(n.enabled===t?delete e[n.entity_id]:e[n.entity_id]=t);return e}function Te(i){return i.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function yt(i){return i.replace(/\s+/g,"").toLowerCase()}function Pn(i,r,t){if(i==null)return"-";if(!r)return String(i);let e=k(r.label,t);return r.codes===String(i)?`${i} \u2013 ${e}`:`${i} (${r.codes} \u2013 ${e})`}function Tt(i){return(i.vendor_codes??[]).map(r=>r.code).join(", ")}function wt(i,r){let t=k(i.scheme_label,r)||i.scheme;return i.document?a(r,"code_title",{scheme:t,document:i.document}):t}function Hn(i,r){let t=i.vendor_codes??[],e=[...new Set(t.map(n=>wt(n,r)))];return e.length===1?e[0]:t.map(n=>`${n.code}: ${wt(n,r)}`).join(`
`)}function Nn(i,r){if(!r)return i;let t=n=>yt(n.vendor_codes?.[0]?.code??""),e=r==="asc"?1:-1;return i.map((n,s)=>({row:n,i:s,k:t(n)})).sort((n,s)=>!n.k||!s.k?(n.k?0:1)-(s.k?0:1)||n.i-s.i:e*n.k.localeCompare(s.k,"en",{numeric:!0})||n.i-s.i).map(n=>n.row)}var ns=/^[a-z]{1,2}\s*\d+$/;function Ln(i,r,t,e,n){if(t==="writable"&&(!i.writable||i.edited_on)||t==="followed"&&!i.listened&&!i.follow?.enabled||t==="unread"&&pe(i,e)!==null)return!1;let s=Te(r).trim().split(/\s+/).filter(Boolean);if(!s.length)return!0;let o=(i.vendor_codes??[]).map(d=>yt(Te(d.code))),l=yt(Te(r));if(ns.test(Te(r).trim()))return o.includes(l);if(o.some(d=>d.includes(l)))return!0;let c=Te([k(i.label,n),k(i.description,n),i.key,i.message,i.writable?.register??"",...(i.vendor_codes??[]).map(d=>d.code)].join(" "));return s.every(d=>c.includes(d))}function On(i,r){let t=k(i.label,r)||i.key,e=k(i.device,r),n=i.day?` \u2014 ${(Z[r]??Z.en)[i.day-1]??i.day}`:"";return{what:`${e?`${e} \u2014 `:""}${t}${n}`,change:i.before===null?i.after:`${i.before} \u2192 ${i.after}`,read_back:i.read_back??"\u2014",result:i.result_text,frames:i.frames.join(", ")||"\u2014",user:i.user??"\u2014"}}var Me=class extends ee{constructor(){super(),this.language="en",this.unread="",this.today=0,this.now=-1,this.caption=""}render(){let r=this.language,t=Z[r]??Z.en,e=this.now>=0?this.now:(()=>{let s=new Date;return s.getHours()*60+s.getMinutes()})(),n=Math.min(100,Math.max(0,e/1440*100));return u`<table>
      ${this.caption?u`<caption class="visually-hidden">${this.caption}</caption>`:p}
      <thead>
        <tr>
          <th scope="col"><span class="visually-hidden">${a(r,"programs")}</span></th>
          <td class="scale" aria-hidden="true">
            ${[0,6,12,18,24].map(s=>u`<span style="left:${s/24*100}%">${s}</span>`)}
          </td>
        </tr>
      </thead>
      <tbody>
        ${t.map((s,o)=>{let l=this.days?.[String(o+1)],c=l==null?this.unread||a(r,"day_unread"):l.length?l.map(([d,h])=>`${d}-${h}`).join(", "):a(r,"day_none");return u`<tr class=${this.today===o+1?"today":""}>
            <th scope="row">${s}</th>
            <td>
              <div class="day" aria-hidden="true">
                ${(l??[]).length?jn(l).map(d=>u`<span class="bar" style="left:${d.left}%;width:${d.width}%"></span>`):p}
                ${this.today===o+1?u`<span class="now-line" style="left:${n}%"></span>`:p}
              </div>
              <div class="day-text">${c}</div>
            </td>
          </tr>`})}
      </tbody>
    </table>`}};Me.properties={days:{attribute:!1},language:{type:String},unread:{type:String},today:{type:Number},now:{type:Number},caption:{type:String}},Me.styles=xe`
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
  `;customElements.get("weishaupt-week-grid")||customElements.define("weishaupt-week-grid",Me);var Wn=`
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
`;function Fn(){return{_compare:void 0,_snapshots:void 0,_snapshotCache:{},_snapshotError:void 0,_deleting:void 0,_copy:void 0,_journal:void 0,_faults:void 0,_editing:void 0,_draft:"",_rowResult:{},_weekDraft:{},_weekResult:{},_reads:{},_pending:{},_followNote:void 0,_dragPreview:void 0,_dragError:{},_logger:void 0,_loggerData:void 0,_loggerHover:void 0}}var qn=["boiler","oil_boiler","system","hot_water","circuit","room"],Bn=[{kind:"boiler",slot:"phase",key:/^manager_boiler(\d+)status_operatingphase$/,per:"number"},{kind:"boiler",slot:"flame",key:/^manager_boiler(\d+)status_flame$/,per:"number"},{kind:"boiler",slot:"load",key:/^manager_boiler(\d+)power_currentload$/,per:"number"},{kind:"boiler",slot:"load",key:/^manager_boiler(\d+)status_load$/,per:"number"},{kind:"boiler",slot:"supply",key:/^manager_boiler(\d+)status_supplytemp$/,per:"number"},{kind:"boiler",slot:"phase",key:/^gas_boiler_a_status_operatingphase$/,per:"device"},{kind:"boiler",slot:"flame",key:/^gas_boiler_a_status_flame$/,per:"device"},{kind:"boiler",slot:"load",key:/^gas_boiler_a_status_load$/,per:"device"},{kind:"boiler",slot:"supply",key:/^gas_boiler_a_status_supplytemp$/,per:"device"},{kind:"oil_boiler",slot:"phase",key:/^oil_boiler_status_operatingphase$/,per:"one"},{kind:"oil_boiler",slot:"flame",key:/^oil_boiler_status_flame$/,per:"one"},{kind:"oil_boiler",slot:"load",key:/^oil_boiler_load$/,per:"one"},{kind:"oil_boiler",slot:"load",key:/^oil_boiler_status_load$/,per:"one"},{kind:"oil_boiler",slot:"supply",key:/^oil_boiler_supplytemp$/,per:"one"},{kind:"oil_boiler",slot:"supply",key:/^oil_boiler_status_supplytemp$/,per:"one"},{kind:"system",slot:"outside",key:/^manager_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^manager_status_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^system_kastatus_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^gas_boiler_a_status_outsidetemp$/,per:"one"},{kind:"system",slot:"phase",key:/^manager_status_operatingphase$/,per:"one"},{kind:"system",slot:"phase",key:/^system_kastatus_operatingphase$/,per:"one"},{kind:"system",slot:"demand",key:/^manager_status_boilerdemand$/,per:"one"},{kind:"system",slot:"demand",key:/^system_kastatus_flame$/,per:"one"},{kind:"system",slot:"load",key:/^manager_status_load$/,per:"one"},{kind:"system",slot:"load",key:/^system_kastatus_load$/,per:"one"},{kind:"system",slot:"supply",key:/^manager_decoupletemp$/,per:"one"},{kind:"system",slot:"supply",key:/^manager_status_decoupletemp$/,per:"one"},{kind:"system",slot:"supply",key:/^system_kastatus_supplytemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^manager_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^manager_status_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^system_kastatus_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^oil_boiler_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^gas_boiler_a_status_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw_set",key:/^manager_dhwsetvalue$/,per:"one"},{kind:"circuit",slot:"supply",key:/^module_supplyhctemp$/,per:"device"},{kind:"circuit",slot:"supply_set",key:/^module_supplyhcsettemp$/,per:"device"},{kind:"circuit",slot:"pump",key:/^module_mixerpump$/,per:"device"},{kind:"room",slot:"room",key:/^room_roomtemp$/,per:"device"},{kind:"room",slot:"supply_set",key:/^room_supplyhcsettemp$/,per:"device"}],et=new Set(["unknown","unavailable",""]);function rs(i,r){return Object.values(i.entities??{}).filter(t=>t.platform==="weishaupt"&&t.translation_key&&i.states[t.entity_id]).filter(t=>!r||r.has(t.entity_id)).sort((t,e)=>t.entity_id.localeCompare(e.entity_id)).map(t=>[t,i.states[t.entity_id]])}function Ct(i,r){let t=new Map,e=new Map,n=rs(i,r);for(let[l,c]of n)Bn.forEach((d,h)=>{let _=d.key.exec(l.translation_key);if(!_)return;let g=d.per==="number"?_[1]:null,v=d.per==="number"?`boiler${g}`:d.per==="device"?l.device_id??l.entity_id:d.kind,y=t.get(v)??{kind:d.kind,id:v,n:g,device_id:d.per==="number"?null:l.device_id??null,facts:[]};t.set(v,y);let $=`${v}|${d.slot}`,b=e.get($),x=y.facts.find(j=>j.slot===d.slot),C=!et.has(c.state),M=x!==void 0&&!et.has(x.state.state);(b===void 0||(h<b?C||!M:C&&!M))&&(e.set($,h),y.facts=[...y.facts.filter(j=>j.slot!==d.slot),{slot:d.slot,entity_id:l.entity_id,state:c}])});let s=(l,c)=>Bn.findIndex(d=>d.kind===l.kind&&d.slot===c);return{units:[...t.values()].map(l=>({...l,facts:[...l.facts].sort((c,d)=>s(l,c.slot)-s(l,d.slot))})).sort((l,c)=>qn.indexOf(l.kind)-qn.indexOf(c.kind)||l.id.localeCompare(c.id,void 0,{numeric:!0})),faults:ss(n)}}function ss(i){let r=[];for(let[e,n]of i){let s=e.translation_key,o={entity_id:e.entity_id,device_id:e.device_id??null};if(s==="manager_errorstatus"||s==="oil_boiler_errorstatus"){if(et.has(n.state)||Number(n.state)===0)continue;let c=n.attributes.fault_code??n.state;r.push({...o,device:s==="manager_errorstatus"?"manager":"oil-boiler",code:c,text:n.attributes.fault??null});continue}let l=/^manager_boiler(\d+)status_error$/.exec(s);l&&n.state==="on"?r.push({...o,device:`boiler${l[1]}`,code:null,text:null}):(s==="manager_status_error"||s==="system_kastatus_error")&&n.state==="on"&&r.push({...o,device:s==="manager_status_error"?"manager":null,code:null,text:null})}let t=new Set(r.filter(e=>e.code!==null).map(e=>e.device));return r.filter(e=>e.code!==null||!t.has(e.device))}function In(i,r){if(!r||et.has(r.state))return"\u2014";let t=i.formatEntityState?.(r);if(t)return t;let e=r.attributes.unit_of_measurement;return e?`${r.state} ${e}`:r.state}function Dt(i,r){let t=r.state.attributes.friendly_name??r.entity_id,e=i.entities?.[r.entity_id],n=e?.device_id?i.devices?.[e.device_id]:void 0,s=n?n.name_by_user??n.name??"":"",l=(s&&t.startsWith(`${s} `)?t.slice(s.length+1):t).split(" \u2013 ");return l[l.length-1]}function Mt(i,r,t){let e=r.find(l=>l.rows.some(c=>c.entity_id===i.entity_id)),s=r.find(l=>l.id===i.device)??e;if(!s)return null;if(t.some(l=>l.device===s.id))return{device:s.id,faults:!0,menu:null};let o=s.rows.find(l=>l.entity_id===i.entity_id);return{device:s.id,faults:!1,menu:o?.menu??s.menus[0]?.id??null}}function Vn(i,r,t){if(r.kind==="boiler"&&r.n===null){let e=r.device_id?i.devices?.[r.device_id]:void 0;return e?.name_by_user??e?.name??a(t,"ov_boiler",{n:""}).trim()}if(r.kind==="boiler")return a(t,"ov_boiler",{n:r.n??""});if(r.kind==="circuit"||r.kind==="room"){let e=r.device_id?i.devices?.[r.device_id]:void 0;return e?.name_by_user??e?.name??a(t,r.kind==="circuit"?"ov_circuit":"ov_room")}return a(t,`ov_${r.kind}`)}var is=3;function Kn(i,r){let t=i?.[r];return t==null?null:_e(t.map(([e,n])=>[Un(e),Un(n)]))}function Un(i){let[r,t]=i.split(":").map(Number);return r*60+(t||0)}function Gn(i){return(i.split("/")[1]??i).replace(/_stored$/,"").replace(/\d+$/,"")}function Pt(i,r){let t=[];for(let e of i.devices)for(let n of e.programs)n.key===r.key||!n.writable||n.stored_only||n.edited_on||n.slots!==r.slots||Gn(n.key)!==Gn(r.key)||t.push({device:e.label,program:n});return t}function tt(i,r){let t=[];for(let n=1;n<=7;n++){let s=String(n),o=Kn(i,s);if(o===null)return null;let l=Kn(r,s);t.push({day:s,before:l,after:o,changed:l!==o})}let e=t.filter(n=>n.changed).map(n=>n.day);return{days:t,changed:e,writes:e.length*is}}function Zn(i,r,t){return i.writes<=Math.max(0,t-r)}function Ht(i){let r={};for(let t of i)t.raw!==null&&(r[t.key]={raw:t.raw,value:t.value,unit:t.unit});return r}function Jn(i){return i?`${i.value}${i.unit?` ${i.unit}`:""}`:null}function Xn(i,r,t){let e=new Map(t.map(o=>[o.key,o])),n=[...t.map(o=>o.key),...Object.keys(i).sort(),...Object.keys(r).sort()],s=[];for(let o of new Set(n)){let l=i[o],c=r[o];if(!l&&!c||l&&c&&l.raw===c.raw)continue;let d=e.get(o);s.push({key:o,device:d?.device??"",menu:d?.menu??"",label:d?.label??o,before:Jn(l),after:Jn(c)})}return s}var Yn=["established","chart","assumed"],os=(i,r)=>Yn.indexOf(i)>Yn.indexOf(r)?i:r;function Pe(i,r,t,e){let n=t-e,s=r<10?i.c0_below:i.c0_from;return t+s+r*(i.a*n+i.b*n*n+i.c*n*n*n)}var nt=(i,[r,t])=>i>=r-1e-9&&i<=t+1e-9;function Qn(i,r,t,e){if(i.chart.flow_max!=null&&e>i.chart.flow_max+1e-9)return null;let n=nt(r,i.chart.slope)&&nt(t,i.chart.x);return nt(t,i.established.x)?Nt(i,r)?n?"chart":"assumed":"established":n?"chart":null}function Nt(i,r){return!nt(r,i.established.slope)}function Lt(i,r,t,e=.25){let n=Math.min(i.established.x[0],i.chart.x[0]),s=Math.max(i.established.x[1],i.chart.x[1]),o=[],l=null,c=Math.ceil((s-n)/e);for(let d=0;d<=c;d++){let h=Math.min(n+d*e,s),_=Pe(i,r,t,t-h),g={x:h,flow:_,support:Qn(i,r,h,_)};if(l?.support&&g.support){let v=os(l.support,g.support),y=o[o.length-1],$=[t-l.x,l.flow],b=[t-h,_];y&&y.support===v&&y.points[y.points.length-1][0]===$[0]?y.points.push(b):o.push({support:v,points:[$,b]})}l=g}return o}function er(i,r,t=.5){let e=i-r;return Math.abs(e)>t?e:null}function tr(i,r){return i<10!=r<10}function Ot(i,r){let t=Math.floor(Math.min(...i)/r)*r,e=Math.ceil(Math.max(...i)/r)*r;e===t&&(e=t+r);let n=[];for(let s=t;s<=e+1e-9;s+=r)n.push(Math.round(s*10)/10);return{min:t,max:e,ticks:n}}function nr(i,r){let t=[],e=[];for(let n of["room_normal","room_setback","room_frost"]){if(!i.includes(n))continue;let s=r[n]??null;s===null?e.push(n):t.push([n,s])}return!t.some(([n])=>n!=="room_frost")&&r.room!=null&&t.unshift(["room",r.room]),{rooms:t,unread:e}}function rr(i){let r=i.some(t=>t!=="room_frost");return t=>!r||t!=="room_frost"}function sr(i,r,t){let e=i.points.filter(([n])=>n>=r-1e-9&&n<=t+1e-9);return e.length>1?{support:i.support,points:e}:null}var as=10;function ir(i,r,t,e=.25){if(!(i.not_established??[]).includes("jump_slope_9_5_to_10")||r>as+1e-9)return null;let n=(d,h)=>t+d+r*(i.a*h+i.b*h*h+i.c*h*h*h),s=Math.min(i.established.x[0],i.chart.x[0]),o=Math.max(i.established.x[1],i.chart.x[1]),l=[],c=Math.ceil((o-s)/e);for(let d=0;d<=c;d++){let h=Math.min(s+d*e,o),_=n(Math.min(i.c0_below,i.c0_from),h),g=n(Math.max(i.c0_below,i.c0_from),h);Qn(i,r,h,g)!==null&&l.push([t-h,_,g])}return l.length>1?l:null}var Wt=["x_beyond_established","slope_scaling","jump_slope_9_5_to_10","changeover","flow_max"];function or(i,r){let t=`curve_ne_${i}`;return r(t)?t:null}function ar(i,r){return`/config/integrations/integration/${encodeURIComponent(i)}?config_entry=${encodeURIComponent(r)}`}function lr(i){let r=[];for(let t of i??[]){let e=t.lu??t.lc,n=Number(t.s);e===void 0||t.s===""||!Number.isFinite(n)||r.push([e,n])}return r.sort((t,e)=>t[0]-e[0])}function dr(i,r,t,e,n){if(!i.length||t<=r)return null;let s=i.map(([,v])=>v),o=Math.min(...s),l=Math.max(...s),c=1,d=v=>(Math.min(Math.max(v,r),t)-r)/(t-r)*e,h=v=>l===o?n/2:c+(1-(v-o)/(l-o))*(n-2*c),_=v=>Math.round(v*10)/10,g=`M${_(d(i[0][0]))},${_(h(i[0][1]))}`;for(let v=1;v<i.length;v++)g+=`H${_(d(i[v][0]))}V${_(h(i[v][1]))}`;return g+=`H${_(e)}`,{d:g,min:o,max:l}}function cr(i,r){return`/history?entity_id=${encodeURIComponent(i.join(","))}&start_date=${encodeURIComponent(r.toISOString())}`}function ls(i){return i.follow?i.follow.enabled&&!i.follow.blocked?i.follow.entity_id:null:i.entity_id}function ds(i,r){let t=r.split(".")[0];if(t==="binary_sensor"||t==="switch")return!0;let e=Object.keys(i.values??{}).sort();return e.length===2&&e[0]==="off"&&e[1]==="on"}function hr(i,r){let t=[],e=new Set;for(let n of i.rows){let s=ls(n);if(!s||e.has(s))continue;let o=ds(n,s);if(!o&&n.values||!o&&n.type.startsWith("HEX"))continue;e.add(s);let l=r?.states[s]?.attributes.unit_of_measurement;t.push({key:n.key,device:i.id,entity_id:s,label:n.label,unit:o?null:typeof l=="string"&&l?l:n.unit,onoff:o,absent:n.absent,absent_below:n.absent_below??null})}return t}var H=(...i)=>({any:i}),pr=[{id:"gas_boiler",types:["boiler"],picks:[H("Temperatures/supplytemp"),H("Temperatures/returntemp"),H("Temperatures/fluegastemp"),H("Temperatures/outsidetemp"),H("Operation/load"),H("Operation/ionisation"),H("Operation/pumpspeed"),H("FanOperation/fanspeedset"),H("FanOperation/fanspeedactual")]},{id:"oil_boiler",types:["oil_boiler"],picks:[H("SensorValues/supplytemp"),H("SensorValues/returntemp"),H("SensorValues/fluegastemp"),H("SensorValues/combustionairtemp"),H("SensorValues/waterpressure"),H("SensorValues/combustionchamberpressure"),H("PumpLoad/value"),H("Status/load","Load/value"),...["flame","solenoidvalve1","solenoidvalve2","cutoff","heatingrelease","diverterheating","diverterdhw"].map(i=>({any:[`Status/${i}`],onoff:!0})),{any:["PumpStatus/value"],onoff:!0}]},{id:"heating_circuit",types:null,picks:[H("SupplyHCTemp/value"),H("SupplyHCSetTemp/value"),{any:["OutsideTemp/value"],elsewhere:!0},{any:["MixerPump/value"],onoff:!0}]}],ur=i=>i.split("/").slice(1).join("/"),Ft=["manager","system","room"];function _r(i,r,t,e,n=()=>!0){let s=r.devices.find(d=>d.id===t);if(!s||i.types&&!i.types.includes(s.type))return[];let o=e(s),l=[],c=0;for(let d of i.picks){let h=g=>d.any.includes(ur(g.key))&&(!d.onoff||g.onoff),_=d.any.map(g=>o.find(v=>h(v)&&ur(v.key)===g)).find(Boolean);if(_&&!d.elsewhere)c+=1;else if(!_&&d.elsewhere){let g=y=>(Ft.indexOf(y.type)+Ft.length+1)%(Ft.length+1),v=r.devices.filter(y=>y.id!==t).sort((y,$)=>g(y)-g($));for(let y of v)if(_=e(y).find($=>h($)&&n($)),_)break}_&&!l.includes(_.key)&&l.push(_.key)}return c?l:[]}var gr=new Set(["\xB0C","\xB0F","K"]),cs=new Set(["bar","mbar","Pa","hPa","kPa","psi"]);function us(i,r){if(i.onoff)return{band:"lane"};let t=i.unit??"";return cs.has(t)?{band:"pressure",unit:t}:gr.has(t)?{band:"main",side:"left"}:{band:"main",side:r?"right":"left"}}function mr(i){let r=i.some(n=>!n.onoff&&gr.has(n.unit??"")),t={},e=[];for(let n of i){let s=us(n,r);t[n.key]=s,s.band==="pressure"&&!e.includes(s.unit)&&e.push(s.unit)}return{places:t,pressures:e}}function qt(i,r,t=5){if(!Number.isFinite(i)||!Number.isFinite(r))return{min:0,max:1,ticks:[0,1]};if(r<i&&([i,r]=[r,i]),r===i){let d=Math.abs(i)>1?Math.abs(i)*.1:1;i-=d,r+=d}let e=(r-i)/Math.max(1,t),n=10**Math.floor(Math.log10(e)),s=[1,2,2.5,5,10].map(d=>d*n).find(d=>d>=e)??10*n,o=Math.floor(i/s)*s,l=Math.ceil(r/s)*s,c=[];for(let d=o;d<=l+s/1e6;d+=s)c.push(Number(d.toFixed(10)));return{min:o,max:l,ticks:c}}function fr(i,r){return r.absent!==null&&Math.abs(i-r.absent)<.05?!0:r.absent_below!==null&&i<r.absent_below}function Bt(i,r){let t=[];for(let e of i??[]){let n=e.lu??e.lc;if(n===void 0)continue;let s=null;if(r.onoff)s=e.s==="on"?1:e.s==="off"?0:null;else if(e.s!==""){let o=Number(e.s);s=Number.isFinite(o)&&!fr(o,r)?o:null}t.push([n,s])}return It(t)}function br(i,r,t=3600){let e=[],n;for(let s of i??[]){let o=(typeof s.start=="number"?s.start:Date.parse(s.start))/1e3;if(!Number.isFinite(o))continue;n!==void 0&&o-n>t*1.5&&e.push([n+t,null]);let l=s.mean??s.state??null,c=l===null||!Number.isFinite(l)||fr(l,r)?null:Math.round(l*1e3)/1e3;e.push([o,c]),n=o}return n!==void 0&&e.push([n+t,null]),It(e)}function vr(i,r,t){if(!r.length)return i;let e=i.filter(([s])=>s<t),n=He(r,t);return It([...e,...n===null&&!r.some(([s])=>s<=t)?[]:[[t,n]],...r.filter(([s])=>s>t)])}function It(i){let r=i.map((e,n)=>[e,n]).sort((e,n)=>e[0][0]-n[0][0]||e[1]-n[1]),t=[];for(let[e]of r)if(t.length&&t[t.length-1][0]===e[0])t[t.length-1]=e;else{if(t.length&&e[1]===null&&t[t.length-1][1]===null)continue;t.push(e)}return t}function He(i,r){let t=0,e=i.length-1,n=-1;for(;t<=e;){let s=t+e>>1;i[s][0]<=r?(n=s,t=s+1):e=s-1}return n<0?null:i[n][1]}function Vt(i,r,t){let e=[],n=r;for(let[s,o]of i){if(s>=t)break;o===null?n===null&&(n=Math.max(s,r)):n!==null&&(s>n&&e.push([n,s]),n=null)}return n!==null&&t>n&&e.push([n,t]),e}function yr(i,r,t){let e=[],n=null;for(let[s,o]of i){let l=Math.min(Math.max(s,r),t);o===1&&n===null?n=l:o!==1&&n!==null&&(l>n&&e.push([n,l]),n=null)}return n!==null&&t>n&&e.push([n,t]),e}function wr(i,r,t,e,n){if(t<=r)return"";let s=$=>(Math.min(Math.max($,r),t)-r)/(t-r)*e,o=$=>Math.round($*10)/10,l=i.findIndex(([$])=>$>r),c=l<0?[]:i.slice(l).filter(([$])=>$<t),d=l===0?void 0:i[(l<0?i.length:l)-1],h=d?[[r,d[1]],...c]:c,_=h.length>e*2?hs(h,r,t,e):h,g="",v=!1,y=0;for(let[$,b]of _){if(b===null){v&&(g+=`H${o(s($))}`),v=!1;continue}let x=o(n(b));v?g+=`H${o(s($))}${x===y?"":`V${x}`}`:g+=`M${o(s($))},${x}`,v=!0,y=x}return v&&(g+=`H${o(e)}`),g}function hs(i,r,t,e){let n=(t-r)/e,s=[],o=-1,l=[],c=()=>{if(!l.length)return;let d=l.filter(h=>h[1]!==null);if(d.length===l.length&&d.length>4){let h=d.reduce((v,y)=>y[1]<v[1]?y:v),_=d.reduce((v,y)=>y[1]>v[1]?y:v),g=new Set([d[0],h,_,d[d.length-1]]);s.push(...l.filter(v=>g.has(v)))}else s.push(...l);l=[]};for(let d of i){let h=Math.floor((d[0]-r)/n);h!==o&&(c(),o=h),l.push(d)}return c(),s}function $r(i,r,t){let e=1/0,n=-1/0,s=He(i,r);s!==null&&(e=n=s);for(let[o,l]of i)o<=r||o>=t||l===null||(l<e&&(e=l),l>n&&(n=l));return e<=n?[e,n]:null}function kr(i){if(!i.length)return[];let r=i[0];for(let t of i.slice(1)){let e=[];for(let[n,s]of r)for(let[o,l]of t){let c=Math.max(n,o),d=Math.min(s,l);d>c&&e.push([c,d])}r=e}return r}function xr(i,r,t=8,e=0){let n=[60,300,600,900,1800,3600,7200,10800,21600,43200,86400,172800,604800],s=n.find(c=>(r-i)/c<=t)??n[n.length-1],o=[],l=Math.ceil((i+e)/s)*s-e;for(;l<=r;l+=s)o.push(l);return{ticks:o,step:s}}var Kt=["1h","6h","24h","7d","custom"],ps={"1h":1,"6h":6,"24h":24,"7d":168},Sr=2*86400;function Ut(i,r,t,e){if(i!=="custom")return[r-ps[i]*3600,r];if(t===void 0||e===void 0||!Number.isFinite(t)||!Number.isFinite(e))return null;let n=Math.min(e,r);return n>t?[t,n]:null}var Er=i=>`weishaupt-logger:${i}`;function Rr(i,r){try{let t=JSON.parse(i?.getItem(Er(r))??"null");if(!t||typeof t.device!="string"||!Array.isArray(t.keys))return;let e=o=>Array.isArray(o)?o.filter(l=>typeof l=="string"):[],n=Kt.includes(t.period)?t.period:"24h",s=o=>typeof o=="number"&&Number.isFinite(o)?o:void 0;return{device:t.device,keys:e(t.keys),hidden:e(t.hidden),period:n,from:s(t.from),to:s(t.to)}}catch{return}}function jr(i,r,t){try{i?.setItem(Er(r),JSON.stringify(t))}catch{}}function Ar(i,r,t){let e=r.devices.filter(l=>t(l).length),n=e.find(l=>l.id===i?.device)??e[0];if(!n)return{device:"",keys:[],hidden:[],period:i?.period??"24h"};let s=new Set(r.devices.flatMap(l=>t(l).map(c=>c.key))),o=n.id===i?.device?i.keys.filter(l=>s.has(l)):[];return{device:n.id,keys:o,hidden:(i?.hidden??[]).filter(l=>o.includes(l)),period:i?.period??"24h",from:i?.from,to:i?.to}}function Gt(i){let r=new Date(i*1e3),t=e=>String(e).padStart(2,"0");return`${r.getFullYear()}-${t(r.getMonth()+1)}-${t(r.getDate())} ${t(r.getHours())}:${t(r.getMinutes())}:${t(r.getSeconds())}`}function zr(i,r,t,e,n=Gt){let s=new Set([r]);for(let d of i)for(let[h]of d.points)h>r&&h<=t&&s.add(h);let o=[...s].sort((d,h)=>d-h),l=[a(e,"logger_time"),...i.map(d=>{let h=d.onoff?a(e,"logger_onoff_unit"):d.unit??"",_=d.hourly?`, ${a(e,"logger_hourly_mean")}`:"";return h||_?`${d.label} (${h}${h?_:_.slice(2)})`:d.label})],c=o.map(d=>[n(d),...i.map(h=>{let _=He(h.points,d);return _===null?"":String(_)})]);return Rt([l,...c],e)}function Tr(i,r,t,e){let n=k(i.label,e);if(i.device===t)return n;let s=r.devices.find(o=>o.id===i.device);return s?`${k(s.label,e)}: ${n}`:n}var Ne=1e3,L=76,_s=56,te=Ne-L-_s,rt=24,Cr=280,Dr=80,ge=20,Mr=28,gs=22;function ms(i,r,t){let{places:e,pressures:n}=mr(i),s=_=>{if(!_.length)return;let g=_.map(y=>$r(y.points,r,t)).filter(y=>y!==null);return{scale:g.length?qt(Math.min(...g.map(y=>y[0])),Math.max(...g.map(y=>y[1]))):qt(0,1),units:[...new Set(_.map(y=>y.unit??""))].filter(Boolean),series:_}},o=_=>e[_.key],l=[],c=rt,d=i.filter(_=>o(_).band==="main");d.length&&(l.push({kind:"main",top:c,height:Cr,left:s(d.filter(_=>o(_).side==="left")),right:s(d.filter(_=>o(_).side==="right"))}),c+=Cr+Mr);for(let _ of n){let g=i.filter(v=>{let y=o(v);return y.band==="pressure"&&y.unit===_});l.push({kind:"pressure",unit:_,top:c,height:Dr,left:s(g)}),c+=Dr+Mr}let h=i.filter(_=>o(_).band==="lane").map((_,g)=>({series:_,top:c+g*ge}));return c+=h.length*ge,h.length&&(c+=4),{bands:l,lanes:h,axisTop:c,height:c+gs}}var Le=(i,r,t)=>L+(Math.min(Math.max(i,r),t)-r)/(t-r)*te;function Pr(i){let{shown:r,start:t,end:e}=i,n=ms(r,t,e),{bands:s,lanes:o,axisTop:l,height:c}=n,d=b=>Le(b,t,e),{ticks:h,step:_}=xr(t,e,8,i.offset),g=(b,x,C,M)=>D`<rect class="gap" x=${d(b)} y=${C} width=${Math.max(.5,d(x)-d(b))} height=${M}
      fill="url(#logger-gap)"><title>${i.gapText}</title></rect>`,v=b=>{let x=S=>w=>b.top+b.height-(w-S.min)/(S.max-S.min||1)*b.height,C=[...b.left?.series??[],...b.right?.series??[]],M=kr(C.map(S=>Vt(S.points,t,e))),B=b.left??b.right,j=x(B.scale),R=(S,w)=>{let A=x(S.scale),O=w?"start":"end",J=w?L+te+6:L-6;return D`${S.scale.ticks.map(K=>D`<text x=${J} y=${A(K)+4} text-anchor=${O}>${i.valueText(K)}</text>`)}
        <text class="unit" x=${w?L+te+6:L-6} y=${b.top-8} text-anchor=${O}>${S.units.join(", ")}</text>`},T=S=>S?S.series.map(w=>{let A=wr(w.points,t,e,te,x(S.scale));return A?D`<path class="series" transform=${`translate(${L},0)`} d=${A} stroke=${w.color}></path>`:p}):p;return D`<g class="band">
      <g class="grid">${B.scale.ticks.map(S=>D`<line x1=${L} x2=${L+te} y1=${j(S)} y2=${j(S)}></line>`)}</g>
      ${M.map(([S,w])=>g(S,w,b.top,b.height))}
      ${b.left?R(b.left,!1):p}
      ${b.right?R(b.right,!0):p}
      ${T(b.left)}${T(b.right)}
      <rect class="frame" x=${L} y=${b.top} width=${te} height=${b.height}></rect>
    </g>`},y=({series:b,top:x})=>D`<g class="lane">
    <text class="lane-name" x=${L-6} y=${x+ge/2+4} text-anchor="end">${b.name.length>10?`${b.name.slice(0,9)}\u2026`:b.name}<title>${b.name}</title></text>
    <line class="base" x1=${L} x2=${L+te} y1=${x+ge-3} y2=${x+ge-3}></line>
    ${Vt(b.points,t,e).map(([C,M])=>g(C,M,x+2,ge-4))}
    ${yr(b.points,t,e).map(([C,M])=>D`<rect class="on" x=${d(C)} y=${x+3}
      width=${Math.max(1,d(M)-d(C))} height=${ge-6} fill=${b.color}><title>${b.name}: ${i.onText}</title></rect>`)}
  </g>`;return{body:D`
    <defs><pattern id="logger-gap" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="6"></line></pattern></defs>
    ${s.map(v)}
    ${o.map(y)}
    <g class="time">
      ${h.map(b=>D`<line x1=${d(b)} x2=${d(b)} y1=${rt} y2=${l}></line>
        <text x=${d(b)} y=${l+15} text-anchor="middle">${i.tickText(b,_)}</text>`)}
    </g>`,height:c,axisTop:l}}var fs="__all__",st="__definitions__",we="__overview__",Oe="__journal__",We="__snapshots__",bs=20,Q="__now__",vs=500,Fe="__faults__",qe="__logger__",Nr=["#4e79a7","#f28e2b","#e15759","#76b7b2","#59a14f","#edc948","#b07aa1","#ff9da7","#9c755f","#86bcb6","#d37295","#a0cbe8"];function Zt(i,r,t){let e=i.find(n=>n.id===r)?.parent??"";for(;e;){if(e===t)return!0;e=i.find(n=>n.id===e)?.parent??""}return!1}var Jt="programs",Be=class extends ee{constructor(){super();this._historyAt={};this._loggerRequest=0;this._snapshotCache={};this._offset=0;this._of=t=>hr(t,this.hass);this._usable=t=>{let e=this.hass.states[t.entity_id]?.state;if(t.onoff)return e==="on"||e==="off";let n=Number(e);return e!==void 0&&e!==""&&Number.isFinite(n)&&!(t.absent!==null&&Math.abs(n-t.absent)<.05)&&!(t.absent_below!==null&&n<t.absent_below)};this._readings={},this._history={},this._snapshotName="",this._programs={},this._available=!0,this._tick=0,this._queued={},this._reloading=!1,this._draft="",this._rowResult={},this._busy=!1,this._weekDraft={},this._weekResult={},this._reads={},this._pending={},this._hideZeroFaults=!0,this._query="",this._filter="all",this._codeSort="",this._dragError={}}get _lang(){return yn(this.hass?.language)}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>this._tick+=1,3e4),this._entryId&&this._subscribe(this._entryId)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer),this._unsubscribe?.(),this._unsubscribe=void 0}willUpdate(t){t.has("hass")&&this.hass&&this._installations===void 0&&!this._loading&&(this._loading="installations",this.hass.callWS({type:"weishaupt/panel/installations"}).then(e=>{this._installations=e,e.length&&this._select(e[0].entry_id)}).catch(e=>this._error=e.message))}updated(t){t.has("_menu")&&this._menu===Oe&&this._loadJournal(),t.has("_menu")&&this._menu===We&&this._loadSnapshots(),(t.has("_menu")||t.has("_device")||t.has("_tree"))&&this._loadHistory(),this._menu===qe&&this._tree&&["_menu","_logger","_tree","_tick"].some(e=>t.has(e))&&this._loadLogger(),t.has("_dialog")&&this._dialog?this.renderRoot.querySelector(".dialog button.cancel")?.focus():t.has("_editing")&&this._editing&&this.renderRoot.querySelector("form.edit input, form.edit select")?.focus()}async _select(t,e=!1){this._entryId=t,e||(this._tree=void 0,this._device=void 0,this._menu=void 0,Object.assign(this,Fn())),this._readings={},this._history={},this._historyAt={},this._programs={},this._queued={};try{let n=await this.hass.callWS({type:"weishaupt/panel/tree",entry_id:t});this._tree=n,this._loadFaults(0),n.devices.some(s=>s.id===this._device)||(this._device=n.devices[0]?.id,this._menu=n.devices[0]?.menus[0]?.id),e||(this._menu=we),await this._subscribe(t)}catch(n){if(e)throw n;this._error=n.message}}_loadFaults(t){window.clearTimeout(this._faultTimer),this._faultTimer=window.setTimeout(async()=>{if(this._entryId)try{this._faults=await this.hass.callWS({type:"weishaupt/panel/faults",entry_id:this._entryId})}catch{}},t)}async _readFaults(t){let e=await this.hass.callWS({type:"weishaupt/panel/read_faults",entry_id:this._entryId,device:t});this._queued={...this._queued,[`faults:${t}`]:e}}_report(){let t=this._tree,e=this._lang,n=De(t,this._readings,e),s=new Date().toLocaleString(he(e)),o=Tn(n,e,{title:a(e,"report_title"),subtitle:a(e,"report_subtitle",{date:s,version:t.definitions.version})}),l=window.open("","_blank");if(!l){this._rowResult={...this._rowResult,__report__:{text:a(e,"report_blocked"),error:!0}};return}l.document.open(),l.document.write(o),l.document.close(),l.focus(),l.print()}_csv(){let t=this._tree,e=this._lang,n=new Blob([zn(De(t,this._readings,e),e)],{type:"text/csv;charset=utf-8"}),s=document.createElement("a");s.href=URL.createObjectURL(n),s.download=`weishaupt-settings-${new Date().toISOString().slice(0,10)}.csv`,s.click(),window.setTimeout(()=>URL.revokeObjectURL(s.href),1e3)}_faultsView(t){let e=this._lang,n=this._queued[`faults:${t.device}`],s=o=>o==null?"-":String(o);return u`<h2>${k(t.label,e)} — ${a(e,"faults")}</h2>
      ${t.not_listened?u`<p class="secondary">${a(e,"faults_unread",{n:t.not_listened})}</p>
            ${n?.job?u`<p class="secondary" role="status">${At(n.job,e)}</p>
                  ${this._notRead(n.job)}`:n!==void 0?u`<p class="secondary" role="status">${jt(n,e)}</p>`:t.to_read===0||t.unread===0?u`<p class="secondary">${a(e,"faults_read_once")}</p>`:u`<p>
                    <button class="link" @click=${()=>this._readFaults(t.device)}>${a(e,"read_now")}</button>
                    <span class="secondary"
                      >${a(e,"read_cost",{n:t.to_read,s:Math.round(t.to_read*2.2)})}</span
                    >
                  </p>`}`:p}
      ${t.history?u`<h3>${a(e,"fault_history")}</h3>
            ${t.history.entries===null?u`<p class="secondary">${a(e,"day_unread")}</p>`:t.history.entries.length===0?u`<p class="secondary">${a(e,"fault_none")}</p>`:u`${t.history.ordered?p:u`<p class="secondary">${a(e,"fault_unordered")}</p>`}
                    <div class="scroll">
                      <table>
                        <thead>
                          <tr>
                            <th scope="col">${a(e,"fault_code")}</th>
                            <th scope="col">${a(e,"fault_text")}</th>
                            <th scope="col">${a(e,"fault_values")}</th>
                            <th scope="col">${a(e,"fault_slot")}</th>
                          </tr>
                        </thead>
                        <tbody>
                          ${t.history.entries.map(o=>u`<tr>
                              <th scope="row" class="nowrap">${o.code}</th>
                              <td>${k(o.text,e)||"-"}</td>
                              <td class="secondary">
                                ${o.values.map(l=>`${k(l.label,e)} ${l.value_labels?k(l.value_labels,e):l.value===null?"-":`${l.value}${l.unit?` ${l.unit}`:""}`}`).join(" \xB7 ")}
                              </td>
                              <td>${o.slot}</td>
                            </tr>`)}
                        </tbody>
                      </table>
                    </div>
                    <p class="secondary">${a(e,"fault_no_time")}</p>`}`:p}
      ${t.counters?(()=>{let o=t.counters.filter(c=>c.count===0).length,l=this._hideZeroFaults?t.counters.filter(c=>c.count!==0):t.counters;return u`<h3>${a(e,"fault_counters")}</h3>
              ${o>0?u`<label class="inline-check secondary">
                    <input
                      type="checkbox"
                      .checked=${this._hideZeroFaults}
                      @change=${c=>this._hideZeroFaults=c.target.checked}
                    />
                    ${a(e,"fault_hide_zero",{n:o})}
                  </label>`:p}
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
                            <td>${k(c.text,e)||"-"}</td>
                          </tr>`)}
                      </tbody>
                    </table>
                  </div>`}`})():p}
      ${t.log?u`<h3>${a(e,"fault_log")}</h3>
            <p>
              ${t.log.entry?a(e,"fault_log_fields",{id:s(t.log.entry.id),code:Pn(t.log.entry.code,t.log.entry.fault,e),type:s(t.log.entry.type),device:s(t.log.entry.device),time:s(t.log.entry.time)}):a(e,"day_unread")}
            </p>
            <p class="secondary">${a(e,"fault_log_hint")}</p>`:p}`}async _readProgram(t){if(!this._entryId)return;let e=await this.hass.callWS({type:"weishaupt/panel/read_program",entry_id:this._entryId,program:t});this._queued={...this._queued,[t]:e}}async _subscribe(t){this._unsubscribe?.(),this._unsubscribe=await this.hass.connection.subscribeMessage(e=>this._live(e),{type:"weishaupt/panel/subscribe",entry_id:t})}_live(t){if(this._offset=Date.now()/1e3-t.now,t.reloaded){this._unsubscribe=void 0,this._reloading=!0,this._reads=Object.fromEntries(Object.entries(this._reads).map(([n,s])=>[n,s.job&&!s.job.ended?{...s,reloaded:!0}:s]));let e=n=>{window.setTimeout(()=>{!this._entryId||!this.isConnected||this._select(this._entryId,!0).then(()=>this._reloading=!1,()=>n>0?e(n-1):this._error=a(this._lang,"reloading"))},2e3)};e(15);return}if(t.available!==void 0&&(this._available=t.available),t.readings){this._readings={...this._readings,...t.readings};let e=new Set((this._faults??[]).flatMap(n=>n.keys));Object.keys(t.readings).some(n=>e.has(n))&&this._loadFaults(1e3)}if(t.programs&&(this._programs={...this._programs,...t.programs}),t.jobs){let e=t.jobs;this._reads=Object.fromEntries(Object.entries(this._reads).map(([n,s])=>[n,s.job&&e[s.job.id]?{...s,job:e[s.job.id]}:s])),this._queued=Object.fromEntries(Object.entries(this._queued).map(([n,s])=>[n,s.job&&e[s.job.id]?{...s,job:e[s.job.id]}:s]))}}_scope(t,e){return t?e?`${t}|${e}`:t:fs}async _readCall(t,e){let n=this._reads[t]??{},s={type:"weishaupt/panel/read_rows",entry_id:this._entryId,start:e};n.device&&(s.device=n.device),n.menu&&(s.menu=n.menu);try{let o=await this.hass.callWS(s);this._reads={...this._reads,[t]:e?{...n,price:void 0,job:o.job}:{...n,price:o}}}catch(o){this._reads={...this._reads,[t]:{...n,error:o.message}}}}_price(t,e){let n=this._scope(t,e);this._reads={...this._reads,[n]:{device:t,menu:e}},this._readCall(n,!1)}async _stopRead(t){let e=this._reads[t];if(e?.job)try{let n=await this.hass.callWS({type:"weishaupt/panel/stop_read",entry_id:this._entryId,job:e.job.id});this._reads={...this._reads,[t]:{...e,job:n}}}catch(n){this._reads={...this._reads,[t]:{...e,error:n.message}}}}_notRead(t){let e=Mn(t,n=>this._rowLabel(n),this._lang);return e.length?u`<div class="read-bar not-read" role="status">
      ${t.not_read?u`<strong>${a(this._lang,"bridge_not_read")}</strong>`:p}
      <ul>${e.map(n=>u`<li>${n}</li>`)}</ul>
    </div>`:p}_rowLabel(t){for(let e of this._tree?.devices??[]){let n=e.rows.find(s=>s.messages.includes(t));if(n)return`${k(e.label,this._lang)} \u2014 ${k(n.label,this._lang)}`}}_dismissRead(t){let e={...this._reads};delete e[t],this._reads=e}_readBar(t,e){let n=this._lang,s=this._scope(t,e),o=this._reads[s],l=a(n,t?e?"read_scope_menu":"read_scope_device":"read_scope_all");if(!o)return u`<p class="read-bar"><button class="link" @click=${()=>this._price(t,e)}>${l}</button></p>`;let c=u`<button class="link" @click=${()=>this._dismissRead(s)}>${a(n,"dismiss")}</button>`;if(o.error)return u`<p class="read-bar error" role="alert">${o.error} ${c}</p>`;if(o.job){let d=!o.job.ended&&!o.reloaded;return u`<p class="read-bar" role="status">
          ${o.reloaded?a(n,"job_reload"):At(o.job,n)}
          ${d&&o.job.total?u`<progress max=${o.job.total} value=${o.job.done}></progress>`:p}
          ${d?u`<button class="link" @click=${()=>this._stopRead(s)}>${a(n,"read_stop")}</button>`:c}
        </p>
        ${o.reloaded?p:this._notRead(o.job)}`}return o.price?u`<p class="read-bar">
      <strong>${l}</strong> ${Dn(o.price,n)}
      <span class="secondary">${a(n,this._tree?.ebusd.bridge?"bridge_scope_hint":"read_scope_hint")}</span>
      ${o.price.queued?u`<button class="primary" @click=${()=>this._readCall(s,!0)}>${a(n,"read_start")}</button>`:p}
      ${c}
    </p>`:u`<p class="read-bar secondary">${a(n,"loading")}</p>`}_follows(){return(this._tree?.devices??[]).flatMap(t=>[...t.rows.map(e=>e.follow),...t.programs.map(e=>e.follow)]).filter(t=>!!t)}_followed(t){return this._pending[t.entity_id]??t.enabled}_toggle(t,e){this._pending=Qe(this._pending,[t],e),this._followNote=void 0}_followCell(t,e=!0,n=""){let s=this._lang;if(!t)return p;if(t.blocked)return u`<span class="secondary">${a(s,"follow_blocked")}</span>`;let o=this._pending[t.entity_id]!==void 0,l=n?`${a(s,"follow")} \u2014 ${n}`:a(s,"follow");return u`<label class=${o?"follow changed":"follow"}>
      <input type="checkbox" aria-label=${l} .checked=${this._followed(t)}
        @change=${c=>this._toggle(t,c.target.checked)} />
      ${e?a(s,"follow"):p}
    </label>`}_followBar(){let t=this._lang,e=zt(this._pending,this._follows()),n=e.enable.length+e.disable.length;return n?u`<div class="message follow-bar" role="status">
      <p>${a(t,"follow_pending",{n,enable:e.enable.length,disable:e.disable.length})}</p>
      ${e.enable.length?u`<p class="secondary">${a(t,"follow_reload",{s:30})}</p>`:p}
      ${e.defaultsOff?u`<p class="warning">${a(t,"follow_defaults_off",{n:e.defaultsOff})}</p>`:p}
      <details class="follow-details">
        <summary>${a(t,"follow_details",{n})}</summary>
        <ul>
          ${e.enable.map(s=>u`<li><code>+ ${s}</code></li>`)}
          ${e.disable.map(s=>u`<li><code>− ${s}</code></li>`)}
        </ul>
      </details>
      <button class="primary" ?disabled=${this._busy} @click=${()=>this._applyFollow()}>${a(t,"follow_apply")}</button>
      <button class="link" @click=${()=>this._pending={}}>${a(t,"follow_discard")}</button>
    </div>`:this._followNote?u`<div class=${this._followNote.error?"message error":"message"} role="status">
            ${this._followNote.text}
            <button class="ghost" type="button" aria-label=${a(t,"dismiss")} @click=${()=>this._followNote=void 0}>
              ×
            </button>
          </div>`:p}async _applyFollow(){let t=this._lang,e=zt(this._pending,this._follows());this._busy=!0;try{let n=await this.hass.callWS({type:"weishaupt/panel/follow",entry_id:this._entryId,enable:e.enable,disable:e.disable});this._pending={};let s=[a(t,"follow_done",{enabled:n.enabled.length,disabled:n.disabled.length})];n.refused.length&&s.push(a(t,"follow_refused",{n:n.refused.length})),n.reload&&s.push(a(t,"follow_reload_soon",{s:n.reload_after})),this._followNote={text:s.join(" "),error:n.refused.length>0},this._entryId&&await this._select(this._entryId,!0)}catch(n){this._followNote={text:n.message,error:!0}}finally{this._busy=!1}}_open(t){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:t},bubbles:!0,composed:!0}))}_age(t){return xn(Date.now()/1e3-this._offset-t.when,this._lang)}render(){let t=this._lang;return this._error?u`<div class="message error" role="alert">${this._error}</div>`:this._installations===void 0?u`<div class="message">${a(t,"loading")}</div>`:this._installations.length?u`
      <header>
        <h1>${a(t,"title")}</h1>
        ${this._installations.length>1?u`<label
              >${a(t,"installation")}
              <select @change=${e=>this._select(e.target.value)}>
                ${this._installations.map(e=>u`<option value=${e.entry_id} ?selected=${e.entry_id===this._entryId}>${e.title}</option>`)}
              </select></label
            >`:p}
        ${this._clock()}
        ${this._writesPill()}
        ${this._tree?u`<button class="link" @click=${()=>this._report()}>${a(t,"report")}</button>
              <button class="link" @click=${()=>this._csv()}>${a(t,"export_csv")}</button>`:p}
        ${this._rowResult.__report__?u`<span class="error" role="alert">
              ${this._rowResult.__report__.text}
              <button class="ghost" type="button" aria-label=${a(t,"dismiss")} @click=${()=>this._dismissRowResult("__report__")}>×</button>
            </span>`:p}
        ${this._tree?.writes?.clock_writable?u`<button class="link" ?disabled=${this._busy} @click=${()=>this._setClock()}>
              ${a(t,"set_clock")}
            </button>`:p}
        ${this._rowResult.__clock__?u`<span class=${this._rowResult.__clock__.error?"error":"secondary"} role="status">
              ${this._rowResult.__clock__.text}
              <button class="ghost" type="button" aria-label=${a(t,"dismiss")} @click=${()=>this._dismissRowResult("__clock__")}>×</button>
            </span>`:p}
        ${this._optionsLink()}
      </header>
      ${this._tree?this._faultBanner(this._tree):p}
      ${this._available?p:u`<div class="message warning" role="status">${a(t,"unavailable")}</div>`}
      ${this._reloading?u`<div class="message" role="status">${a(t,"reloading")}</div>`:p}
      ${this._tree?u`<div class="top-tools">${this._searchBar()}${this._readBar()}</div>`:p}
      ${this._followBar()}
      ${this._tree?this._body(this._tree):u`<div class="message">${a(t,"loading")}</div>`}
      ${this._dialog?this._confirmDialog(this._dialog.answer):p}
    `:u`<div class="message">${a(t,"no_installation")}</div>`}async _call(t){this._busy=!0;try{let e=await this.hass.callWS({...t,entry_id:this._entryId,language:this._lang});return e.guard&&this._tree?.writes&&(this._tree={...this._tree,writes:{...this._tree.writes,...e.guard}}),e}catch(e){let n=e,s=!n?.code||n.code==="connection_lost"||/connection/i.test(n.message??"");return{status:"refused",code:s?"interrupted":n.code,message:s?a(this._lang,"interrupted"):n.message||n.code}}finally{this._busy=!1}}_switchOn(){let t=this._tree?.writes;if(!t)return!1;let e=t.switch_entity_id?this.hass.states[t.switch_entity_id]:void 0;return e?e.state==="on":t.switch}_writesPill(){let t=this._tree?.writes;if(!t)return p;let e=this._lang,n=this._switchOn(),s=t.switch_entity_id?this.hass.states[t.switch_entity_id]:void 0,o=typeof s?.attributes.writes_last_hour=="number"?s.attributes.writes_last_hour:t.writes_last_hour,l=typeof s?.attributes.max_writes_per_hour=="number"?s.attributes.max_writes_per_hour:t.max_per_hour,c=n?a(e,"writes_pill_on",{n:o,max:l}):a(e,"writes_pill_off");return t.switch_entity_id?u`<button class="writes-pill ${n?"on":"off"}" @click=${()=>this._open(t.switch_entity_id)}>
        ${c}
      </button>`:u`<span class="writes-pill ${n?"on":"off"}">${c}</span>`}_switchOffHint(){let t=this._lang,e=this._tree?.writes?.switch_entity_id;return u`<div class="error">
      ${a(t,"switch_off_hint")}
      ${e?u` <button class="link" type="button" @click=${()=>this._open(e)}>${a(t,"open_switch")}</button>`:p}
    </div>`}_resultText(t){let e=this._lang;return t.status==="refused"?{text:a(e,"not_written",{message:t.message??""}),error:!0}:t.kind==="clock"||t.requested!==void 0?{text:a(e,"clock_sent",{requested:t.requested??"",frame:t.frame??"",result:t.result_text??t.result??""}),error:t.result!=="sent"}:{text:a(e,"written_line",{before:t.before??"-",after:t.after??"",frame:t.frame?` (${t.frame})`:"",result:t.result_text??t.result??""}),error:t.result!=="ok"&&t.result!=="unchanged"}}_writing(t){this._rowResult={...this._rowResult,[t]:{text:a(this._lang,"writing"),error:!1}}}async _writeRow(t){let e=t.writable,n=Number(this._draft);this._writing(t.key);let s=await this._call({type:"weishaupt/panel/write",key:e.key,value:n});this._handle(s,t.key),s.status!=="refused"&&(this._editing=void 0)}_handle(t,e){if(t.status==="confirm"){this._dialog={answer:t,target:e};return}this._rowResult={...this._rowResult,[e]:this._resultText(t)}}async _setClock(){this._writing("__clock__"),this._handle(await this._call({type:"weishaupt/panel/clock"}),"__clock__")}async _confirmed(){let t=this._dialog;this._dialog=void 0,this._writing(t.target);let e=await this._call({type:"weishaupt/panel/confirm",pending_id:t.answer.pending_id});this._rowResult={...this._rowResult,[t.target]:this._resultText(e)}}async _withdrawn(){let t=this._dialog;this._dialog=void 0;let e={...this._rowResult};delete e[t.target],this._rowResult=e,await this._call({type:"weishaupt/panel/cancel",pending_id:t.answer.pending_id})}_dialogKeydown(t){if(t.key==="Escape"){this._withdrawn();return}if(t.key!=="Tab")return;let e=t.currentTarget,n=Array.from(e.querySelectorAll("button:not([disabled]), [href], input, select, [tabindex]:not([tabindex='-1'])"));if(!n.length)return;let s=n[0],o=n[n.length-1],l=this.renderRoot instanceof ShadowRoot?this.renderRoot.activeElement:document.activeElement;t.shiftKey&&l===s?(t.preventDefault(),o.focus()):!t.shiftKey&&l===o&&(t.preventDefault(),s.focus())}_confirmDialog(t){let e=this._lang,n=t.placeholders??{},s=t.kind==="clock";return u`<div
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
        ${s?u`<p>${a(e,"clock_current",{current:n.current??"-"})}</p>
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
            ${a(e,s?"confirm_clock":"confirm")}
          </button>
        </div>
      </div>
    </div>`}_dismissRowResult(t){let e={...this._rowResult};delete e[t],this._rowResult=e}_dismissWeekResult(t){let e={...this._weekResult};delete e[t],this._weekResult=e}_writeCell(t){let e=this._lang,n=t.writable;if(t.edited_on)return u`<span class="secondary">${a(e,"edited_on_setting",{device:k(t.edited_on.device,e)})}</span>`;if(!n)return u`<span class="secondary">${a(e,"read_only")}</span>`;let s=this._rowResult[t.key],o=u`<span class="badge ${n.risk}">${a(e,n.risk)}</span>${n.through?u`<div class="secondary">${a(e,"through",{circuit:n.through})}</div>`:p}`,l=p;return n.offered?this._editing===t.key?l=p:l=u`<button class="link" @click=${()=>this._startEdit(t)}>${a(e,"edit")}</button>`:l=u`<div class="secondary">
        ${n.why_not==="writes_disabled"?a(e,"not_offered_writes_disabled"):a(e,"not_offered",{reason:n.why_not??""})}
      </div>`,u`${o}${l}${s?u`<div class=${s.error?"error":"secondary"} role="status">
          ${s.text}
          <button class="ghost" type="button" aria-label=${a(e,"dismiss")} @click=${()=>this._dismissRowResult(t.key)}>×</button>
        </div>`:p}`}_editForm(t){let e=this._lang,n=t.writable,s=pe(t,this._readings),o=xt(t,s),l=o!==""&&this._draft===o,c=this._switchOn(),d=Et(t,e);return u`<form
        class="edit"
        @keydown=${h=>h.key==="Escape"&&(this._editing=void 0)}
        @submit=${h=>{h.preventDefault(),this._writeRow(t)}}
      >
        ${n.options?u`<select aria-label=${a(e,"new_value")}
              @change=${h=>this._draft=h.target.value}>
              <option value="" ?selected=${this._draft===""} disabled>…</option>
              ${n.options.map(h=>u`<option value=${h.raw} ?selected=${String(h.raw)===this._draft}>${k(h.label,e)}</option>`)}
            </select>`:u`<input type="number" aria-label=${a(e,"new_value")} .value=${this._draft}
              min=${n.minimum??""} max=${n.maximum??""} step=${n.step??"any"}
              @input=${h=>this._draft=h.target.value} />${t.unit?u` ${t.unit}`:p}${d?u` <span class="secondary">(${d})</span>`:p}`}
        <button class="primary" type="submit" ?disabled=${this._busy||this._draft===""||l||!c}>
          ${a(e,"write_now")}
        </button>
        <button class="link" type="button" @click=${()=>this._editing=void 0}>${a(e,"cancel")}</button>
        <div class="secondary">
          ${kt(t,s,e)??"-"} ·
          ${a(e,"path_short",{address:n.address??"",register:n.register??"",source:n.source})}
        </div>
        ${this._curvePreviewLine(t)}
        <div class="secondary">${a(e,n.risk==="comfort"?"comfort_note":"regulation_note")}</div>
        ${this._tree?.writes&&!c?this._switchOffHint():p}
      </form>`}_rowByKey(t){if(t)for(let e of this._tree?.devices??[]){let n=e.rows.find(s=>s.key===t);if(n)return n}}_curveValue(t,e){let n=this._rowByKey(t.inputs[e]);if(!n)return null;let s=pe(n,this._readings)?.values[n.index];if(s===void 0||s==="")return null;let o=Number(s);return Number.isFinite(o)&&!$t(n,s)?o:null}_curveDraft(t){let e=["slope","room_normal","room_setback"].find(o=>t.inputs[o]&&t.inputs[o]===this._editing);if(!e||this._draft.trim()==="")return null;let n=Number(this._draft),s=this._rowByKey(t.inputs[e])?.writable;return!Number.isFinite(n)||!s||s.minimum!=null&&n<s.minimum||s.maximum!=null&&n>s.maximum?null:{role:e,value:n}}_roomAfter(t,e,n){return n.role==="slope"?e:this._curveValue(t,n.role)===e?n.value:e}_degrees(t,e="\xB0C"){return`${V(Math.round(t*10)/10,this._lang)} ${e}`}_curvePreviewLine(t){let e=this._lang,n=this._tree?.devices.flatMap(h=>h.curves??[]).find(h=>["slope","room_normal","room_setback"].some(_=>h.inputs[_]===t.key));if(!n)return p;let s=this._curveDraft(n),o=this._curveValue(n,"slope"),l=this._curveValue(n,"room"),c=this._curveValue(n,"outside");if(!s||o===null||l===null||c===null)return p;let d=Pe(n.formula,s.role==="slope"?s.value:o,this._roomAfter(n,l,s),c);return u`<div class="secondary">
      ${a(e,"curve_preview_line",{outside:this._degrees(c),before:this._degrees(Pe(n.formula,o,l,c)),after:this._degrees(d)})}
      ${a(e,"curve_preview_drawn")}
      ${s.role==="slope"&&tr(o,s.value)?u`<div>${a(e,"curve_step")}</div>`:p}
    </div>`}_curveView(t){let e=this._lang,n=t.formula,s=f=>this._curveValue(t,f),o=f=>k(this._rowByKey(t.inputs[f])?.label,e),l=s("slope"),c=s("outside"),d=s("computed"),h=s("room"),_=["slope","room","outside","computed"].filter(f=>s(f)===null).map(o),g=u`<p class="secondary">${a(e,"curve_intro",{status:["proposed","accepted"].includes(n.status)?a(e,`curve_status_${n.status}`):n.status||n.id})}</p>`,v=n.label?.en?k(n.label,e):a(e,"curve_title"),y=u`<h3>${v}</h3>`;if(l===null)return u`<section class="curve">${y}${g}<p>${a(e,"curve_missing",{inputs:_.join(", ")})}</p></section>`;let $=this._curveDraft(t),b=[],{rooms:x,unread:C}=nr(Object.keys(t.inputs),{room:h,room_normal:s("room_normal"),room_setback:s("room_setback"),room_frost:s("room_frost")});if(_.push(...C.map(o)),!x.length)return u`<section class="curve">${y}${g}<p>${a(e,"curve_missing",{inputs:_.join(", ")})}</p></section>`;for(let[f,E]of x){let F=f==="room_setback"?"setback":f==="room_frost"?"frost":"normal";if(b.push({role:f,kind:F,title:`${o(f)} ${this._degrees(E)}`,slope:l,room:E,segments:Lt(n,l,E)}),f!=="room_frost"&&$&&($.role==="slope"||$.role===f||f==="room"&&this._roomAfter(t,E,$)!==E)){let q=$.role==="slope"?E:$.role===f?$.value:this._roomAfter(t,E,$),se=$.role==="slope"?$.value:l;b.push({role:f,kind:"preview",title:a(e,"curve_preview_of",{name:`${o(f)} ${this._degrees(q)}`}),slope:se,room:q,segments:Lt(n,se,q)})}}let M=rr(b.map(f=>f.role)),B=b.filter(f=>M(f.role)).flatMap(f=>f.segments.flatMap(E=>E.points));if(!B.length)return u`<section class="curve">${y}${g}
        <p>${a(e,"curve_none",{slope:V(l,e)})}</p></section>`;let j=s("flow_min"),R=s("flow_max"),T=s("changeover"),S=c!==null&&d!==null?[c,d]:null,w=Ot([...B.map(f=>f[0]),...S?[S[0]]:[]],5);for(let f of b)M(f.role)||(f.segments=f.segments.map(E=>sr(E,w.min,w.max)).filter(E=>E!==null));let A=n.not_established??[],O=b.flatMap(f=>{let E=ir(n,f.slope,f.room)?.filter(([F])=>F>=w.min-1e-9&&F<=w.max+1e-9);return E&&E.length>1?[{title:f.title,band:E}]:[]}),J=Ot([...b.flatMap(f=>f.segments.flatMap(E=>E.points)).map(f=>f[1]),...O.flatMap(f=>f.band.flatMap(([,E,F])=>[E,F])),...S?[S[1]]:[],...[j,R].filter(f=>f!==null)],10),K=640,X=300,U=44,re=16,I=12,Y=34,W=f=>U+(w.max-f)/(w.max-w.min)*(K-U-re),G=f=>I+(J.max-f)/(J.max-J.min)*(X-I-Y),P=f=>Math.round(f*10)/10,m=f=>f.points.map(([E,F],q)=>`${q?"L":"M"}${P(W(E))},${P(G(F))}`).join(""),z=(f,E,F)=>{if(f===null)return p;let q=`${o(E)} ${this._degrees(f)}`;return F?D`<g class="reference"><title>${q}</title>
          <line x1=${U} x2=${K-re} y1=${P(G(f))} y2=${P(G(f))}></line>
          <text x=${K-re-2} y=${P(G(f))-3} text-anchor="end">${q}</text></g>`:f>w.max||f<w.min?p:D`<g class="reference"><title>${q}</title>
        <line x1=${P(W(f))} x2=${P(W(f))} y1=${I} y2=${X-Y}></line>
        <text x=${P(W(f))+3} y=${I+10}>${q}</text></g>`},N=S&&h!==null?Pe(n,l,h,S[0]):null,me=N!==null&&d!==null?er(N,d):null,it=Nt(n,l),Ie=`curve-hatch-${t.circuit}`,Ve=f=>{let E=or(f,F=>F in ve.en);return E?a(e,E,{low:V(n.established.slope[0],e),high:V(n.established.slope[1],e)}):f},$e=[];for(let{title:f,band:E}of O){let F=[...E.map(([q,,se])=>[q,se]),...E.map(([q,se])=>[q,se]).reverse()];$e.push(D`<path class="unestablished" fill="url(#${Ie})" d=${F.map(([q,se],Wr)=>`${Wr?"L":"M"}${P(W(q))},${P(G(se))}`).join("")+"Z"}><title>${f} — ${Ve("jump_slope_9_5_to_10")}</title></path>`)}A.includes("flow_max")&&R!==null&&R<J.max&&$e.push(D`<rect class="unestablished" fill="url(#${Ie})" x=${U} width=${K-re-U} y=${I}
        height=${P(G(R)-I)}><title>${Ve("flow_max")}</title></rect>`),A.includes("changeover")&&T!==null&&T>w.min&&T<w.max&&$e.push(D`<rect class="unestablished" fill="url(#${Ie})" x=${U} width=${P(W(T)-U)} y=${I}
        height=${X-Y-I}><title>${Ve("changeover")}</title></rect>`);let Or=["established","chart","assumed"].filter(f=>b.some(E=>E.segments.some(F=>F.support===f))),Xt=f=>a(e,f==="established"?"curve_established":f==="chart"?"curve_chart_only":"curve_assumed");return u`<section class="curve">
      ${y}${g}
      <svg viewBox="0 0 ${K} ${X}" role="img" aria-label=${v}>
        <defs><pattern id=${Ie} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6"></line></pattern></defs>
        ${$e}
        <g class="grid">
          ${J.ticks.map(f=>D`<line x1=${U} x2=${K-re} y1=${P(G(f))} y2=${P(G(f))}></line>
            <text x=${U-6} y=${P(G(f))+4} text-anchor="end">${V(f,e)}</text>`)}
          ${w.ticks.map(f=>D`<text x=${P(W(f))} y=${X-Y+16} text-anchor="middle">${V(f,e)}</text>`)}
          <text x=${(K+U)/2} y=${X-2} text-anchor="middle">${o("outside")} (°C)</text>
          <text x="10" y=${I+(X-I-Y)/2} text-anchor="middle"
            transform="rotate(-90 10 ${I+(X-I-Y)/2})">${o("computed")} (°C)</text>
        </g>
        ${z(j,"flow_min",!0)}${z(R,"flow_max",!0)}
        ${z(T,"changeover",!1)}
        ${b.map(f=>f.segments.map(E=>D`<path class="line ${f.kind} ${E.support}" d=${m(E)}>
          <title>${f.title} — ${Xt(E.support)}</title></path>`))}
        ${S?D`<circle class="now" cx=${P(W(S[0]))} cy=${P(G(S[1]))} r="5">
              <title>${a(e,"curve_point",{outside:this._degrees(S[0]),published:this._degrees(S[1])})}</title>
            </circle>`:p}
      </svg>
      <ul class="legend">
        ${b.map(f=>u`<li><span class="swatch ${f.kind}"></span>${f.title}</li>`)}
        ${Or.map(f=>u`<li><span class="swatch style ${f}"></span>${Xt(f)}</li>`)}
        ${$e.length?u`<li><span class="swatch hatch"></span>${a(e,"curve_unestablished_area")}</li>`:p}
        ${S?u`<li><span class="swatch dot"></span>${a(e,"curve_now")}</li>`:p}
      </ul>
      ${S?u`<p>${a(e,"curve_point",{outside:this._degrees(S[0]),published:this._degrees(S[1])})}
            ${N!==null?me!==null?u`<strong>${a(e,"curve_gap",{computed:this._degrees(N),room:this._degrees(h),difference:V(Math.round(me*10)/10,e)})}</strong>`:a(e,"curve_agrees",{computed:this._degrees(N)}):p}</p>`:p}
      ${_.length?u`<p class="secondary">${a(e,"curve_missing",{inputs:_.join(", ")})}</p>`:p}
      ${it?u`<p>${a(e,l>=n.chart.slope[0]-1e-9&&l<=n.chart.slope[1]+1e-9?"curve_slope_chart":"curve_slope_beyond_chart",{slope:V(l,e),low:V(n.established.slope[0],e),high:V(n.established.slope[1],e),chartLow:V(n.chart.slope[0],e),chartHigh:V(n.chart.slope[1],e)})}</p>`:p}
      <p class="secondary">${a(e,"curve_not_clamped")}</p>
      ${A.length?u`<details class="unestablished"><summary>${a(e,"curve_ne_title",{n:A.length})}</summary>
            <ul>${[...A].sort((f,E)=>+!Wt.includes(f)-+!Wt.includes(E)).map(f=>u`<li>${Ve(f)}</li>`)}</ul></details>`:p}
    </section>`}_startEdit(t){this._draft=xt(t,pe(t,this._readings)),this._editing=t.key}_dayText(t,e){let n=t?.[e];return n==null?null:_e(n.map(([s,o])=>[Lr(s),Lr(o)]))}_startWeek(t){let e=this._programs[t.key],n={};for(let s=1;s<=7;s++)n[String(s)]=this._dayText(e,String(s))??"";this._weekDraft={...this._weekDraft,[t.key]:n},this._weekResult={...this._weekResult,[t.key]:void 0}}_setDay(t,e,n){this._weekDraft={...this._weekDraft,[t]:{...this._weekDraft[t],[e]:n}};let s=`${t}|${e}`;if(this._dragError[s]){let o={...this._dragError};delete o[s],this._dragError=o}}_changed(t){let e=this._weekDraft[t.key]??{},n=this._programs[t.key];return Object.keys(e).filter(s=>{let o=this._dayText(n,s);if(o===null&&e[s].trim()==="")return!1;let l=ye(e[s]);return("ranges"in l?_e(l.ranges):e[s])!==o})}async _writeWeek(t){let e=this._weekDraft[t.key],n={};for(let c of this._changed(t))n[c]=e[c];this._weekResult={...this._weekResult,[t.key]:{text:a(this._lang,"writing"),error:!1}};let s=await this._call({type:"weishaupt/panel/write_days",program:t.key,days:n}),o=this._lang;if(s.status==="refused"){this._weekResult={...this._weekResult,[t.key]:this._resultText(s)};return}this._weekResult={...this._weekResult,[t.key]:{text:this._daysWritten(s),error:!1}};let l={...this._weekDraft};delete l[t.key],this._weekDraft=l}_daysWritten(t){let e=this._lang,n=Z[e]??Z.en;return Object.entries(t.days??{}).map(([s,o])=>a(e,"written_line",{before:`${n[Number(s)-1]} ${o.before??"-"}`,after:o.after??"",frame:o.frames?.length?` (${o.frames.join(", ")})`:"",result:o.result_text??o.result??""})).join(" \xB7 ")}async _writeCopy(t){let e=this._copy;if(!e?.to)return;let n=tt(this._programs[t.key],this._programs[e.to]);if(!n||!n.changed.length)return;let s=Object.fromEntries(n.days.filter(l=>l.changed).map(l=>[l.day,l.after]));this._copy={...e,result:{text:a(this._lang,"writing"),error:!1}};let o=await this._call({type:"weishaupt/panel/write_days",program:e.to,days:s});this._copy={...e,result:o.status==="refused"?this._resultText(o):{text:this._daysWritten(o),error:!1}}}_copyBox(t){let e=this._lang,n=this._copy,s=this._tree?.writes;if(!n||n.from!==t.key||!this._tree||!s)return p;let o=Pt(this._tree,t),l=o.find(g=>g.program.key===n.to),c=l?tt(this._programs[t.key],this._programs[l.program.key]):null,d=Z[e]??Z.en,h=c?Zn(c,s.writes_last_hour,s.max_per_hour):!1,_=()=>this._copy=void 0;return u`<div class="copy-box" role="group" aria-label=${a(e,"copy_program")}>
      <label>${a(e,"copy_program_to")}
        <select @change=${g=>this._copy={from:t.key,to:g.target.value}}>
          <option value="" ?selected=${!n.to}>…</option>
          ${o.map(g=>u`<option value=${g.program.key} ?selected=${g.program.key===n.to}>
            ${k(g.device,e)} — ${k(g.program.label,e)}</option>`)}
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
              ${c.changed.length?a(e,c.changed.length===1?"cost_one":"cost",{days:c.changed.length,writes:c.writes,used:s.writes_last_hour,max:s.max_per_hour}):a(e,"copy_nothing")}
            </p>
            ${c.changed.length&&!h?u`<p class="error" role="alert">${a(e,"copy_over_limit",{writes:c.writes,left:Math.max(0,s.max_per_hour-s.writes_last_hour),max:s.max_per_hour})}</p>`:p}
            ${this._switchOn()?p:this._switchOffHint()}`:p}
      <div class="actions">
        <button class="link" @click=${_}>${a(e,"cancel")}</button>
        <button class="primary"
          ?disabled=${this._busy||!c||!c.changed.length||!h||!this._switchOn()}
          @click=${()=>this._writeCopy(t)}>
          ${a(e,c?.changed.length===1?"copy_write_one":"copy_write",{n:c?.changed.length??0})}</button>
      </div>
      ${n.result?u`<p class=${n.result.error?"error":"secondary"} role="status">${n.result.text}</p>`:p}
    </div>`}_copyDay(t,e,n){let s=this._weekDraft[t][e],o=n==="all"?["1","2","3","4","5","6","7"]:n==="weekdays"?["1","2","3","4","5"]:n==="weekend"?["6","7"]:[n],l={...this._weekDraft[t]};for(let c of o)c!==e&&(l[c]=s);this._weekDraft={...this._weekDraft,[t]:l}}_dragStart(t,e,n){let s=t.currentTarget;if(t.target.classList.contains("bar"))return;let o=s.getBoundingClientRect(),l=(t.clientX-o.left)/o.width;this._drag={program:e,day:n,from:l,element:s};let[c,d]=Ye(l,l);this._dragPreview={program:e,day:n,start:c,end:d},s.setPointerCapture(t.pointerId)}_dragMove(t){let e=this._drag;if(!e)return;let n=e.element.getBoundingClientRect(),[s,o]=Ye(e.from,(t.clientX-n.left)/n.width);this._dragPreview={program:e.program,day:e.day,start:s,end:o}}_dragCancel(){this._drag=void 0,this._dragPreview=void 0}_dragEnd(t){let e=this._drag;if(this._drag=void 0,this._dragPreview=void 0,!e)return;let n=e.element.getBoundingClientRect(),s=ye(this._weekDraft[e.program][e.day]);if(!("ranges"in s))return;let o=Rn(s.ranges,e.from,(t.clientX-n.left)/n.width);o?this._setDay(e.program,e.day,_e(o)):this._dragError={...this._dragError,[`${e.program}|${e.day}`]:"day_too_many"}}_removeRange(t,e,n){let s=ye(this._weekDraft[t][e]);"ranges"in s&&this._setDay(t,e,_e(s.ranges.filter((o,l)=>l!==n)))}_clock(){let t=this._tree?.clock.entity_id,e=t?this.hass.states[t]:void 0;if(!t||!e||Number.isNaN(Number(e.state)))return p;let n=this._lang,s=Math.round(Number(e.state)),o=s===0?a(n,"clock_on_time"):a(n,s>0?"clock_ahead":"clock_behind",{n:Math.abs(s)});return u`<button class="clock link" @click=${()=>this._open(t)}>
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
        ${e.map(([n,s])=>u`<button
            type="button"
            class="filter-pill ${this._filter===n?"active":""}"
            aria-pressed=${this._filter===n?"true":"false"}
            @click=${()=>this._filter=n}
          >
            ${s}
          </button>`)}
      </div>
      ${this._searchActive()?u`<button type="button" class="link" @click=${()=>this._clearSearch()}>${a(t,"search_clear")}</button>`:p}
    </div>`}_searchView(t){let e=this._lang,n=t.devices.map(o=>({device:o,rows:o.rows.filter(l=>Ln(l,this._query,this._filter,this._readings,e))})).filter(o=>o.rows.length>0),s=n.reduce((o,l)=>o+l.rows.length,0);return u`<h2>${a(e,s===1?"search_results_one":"search_results",{n:s})}</h2>
      ${s===0?u`<p class="secondary">${a(e,"search_empty")}</p>`:n.map(({device:o,rows:l})=>u`<h3>${k(o.label,e)} (${l.length})</h3>
              ${this._table(l)}`)}`}_body(t){let e=t.devices.find(n=>n.id===this._device);return u`<div class=${this.narrow?"layout narrow":"layout"}>
      <nav aria-label=${a(this._lang,"devices")}>${this._nav(t)}</nav>
      <main>
        ${this._searchActive()?this._searchView(t):this._menu===we?this._overview(t):this._menu===Oe?this._journalView():this._menu===We?this._snapshotsView(t):this._menu===qe?this._loggerView(t):this._menu===st?this._definitions(t):this._menu===Fe?(()=>{let n=this._faults?.find(s=>s.device===this._device);return n?this._faultsView(n):u`<p class="secondary">${a(this._lang,"loading")}</p>`})():e?this._device_view(e):p}
      </main>
    </div>`}_faultBadge(t){let e=this._faults?.find(s=>s.device===t);if(!e)return 0;let n=e.history?.entries?.length??0;return n>0?n:(e.counters??[]).filter(s=>(s.count??0)>0).length}_menuPendingCount(t,e){let n=t.rows.filter(o=>(o.menu===e||Zt(t.menus,o.menu,e))&&o.follow&&this._pending[o.follow.entity_id]!==void 0).length,s=e===Jt?t.programs.filter(o=>o.follow&&this._pending[o.follow.entity_id]!==void 0).length:0;return n+s}_nav(t){let e=this._lang,n=(o,l)=>{this._device=o,this._menu=l,this._searchActive()&&this._clearSearch()};if(this.narrow){let o=`${this._device??""}|${this._menu??""}`;return u`<label class="choose"
        >${a(e,"devices")}
        <select
          @change=${l=>{let[c,d]=l.target.value.split("|");n(c,d)}}
        >
          <option value=${`${this._device??""}|${we}`} ?selected=${this._menu===we}>
            ${a(e,"overview")}
          </option>
          ${t.devices.map(l=>u`<optgroup label=${k(l.label,e)}>
              ${Ce(l.menus).map(([c,d])=>u`<option value=${`${l.id}|${c.id}`} ?selected=${o===`${l.id}|${c.id}`}>
                    ${"\xA0\xA0".repeat(d)}${k(c.label,e)}
                  </option>`)}
              ${this._faults?.some(c=>c.device===l.id)?u`<option value=${`${l.id}|${Fe}`} ?selected=${o===`${l.id}|${Fe}`}>
                    ${a(e,"faults")}
                  </option>`:p}
            </optgroup>`)}
          <option value=${`${this._device??""}|${Oe}`} ?selected=${this._menu===Oe}>
            ${a(e,"journal")}
          </option>
          <option value=${`${this._device??""}|${We}`} ?selected=${this._menu===We}>
            ${a(e,"snapshots")}
          </option>
          <option value=${`${this._device??""}|${qe}`} ?selected=${this._menu===qe}>
            ${a(e,"logger")}
          </option>
          <option value=${`${this._device??""}|${st}`} ?selected=${this._menu===st}>
            ${a(e,"definitions")}
          </option>
        </select></label
      >`}let s=(o,l,c,d,h="")=>{let _=!this._searchActive()&&this._device===o&&this._menu===l;return u`<li>
        <button
          class="menu depth${d}"
          aria-current=${_?"page":"false"}
          @click=${()=>n(o,l)}
        >
          <span>${c}</span>
          ${h?u`<span class="nav-badge">${h}</span>`:p}
        </button>
      </li>`};return u`<ul>
      ${s(this._device??"",we,a(e,"overview"),0)}
      <li class="nav-sep" role="separator"></li>
      ${t.devices.map(o=>{let l=this._faultBadge(o.id),c=o.programs.some(d=>this._weekDraft[d.key]!==void 0);return u`<li>
          <span class="device">${k(o.label,e)}</span>
          <ul>
            ${Ce(o.menus).map(([d,h])=>{let _=this._menuPendingCount(o,d.id),g=d.id===Jt&&c?"\u2022":_>0?String(_):"";return s(o.id,d.id,k(d.label,e),h,g)})}
            ${this._faults?.some(d=>d.device===o.id)?s(o.id,Fe,a(e,"faults"),0,l>0?String(l):""):p}
          </ul>
        </li>`})}
      <li class="nav-sep" role="separator"></li>
      ${s(this._device??"",Oe,a(e,"journal"),0)}
      ${s(this._device??"",We,a(e,"snapshots"),0)}
      ${s(this._device??"",qe,a(e,"logger"),0)}
      ${s(this._device??"",st,a(e,"definitions"),0)}
    </ul>`}_device_view(t){let e=this._lang,n=t.menus.find(l=>l.id===this._menu),s=[t.addresses.length?`${a(e,"address")} ${t.addresses.join(", ")}`:"",t.software?`${a(e,"software")} ${t.software}`:"",t.hardware?`${a(e,"hardware")} ${t.hardware}`:""].filter(Boolean),o=Ce(t.menus).filter(([l])=>l.id===this._menu||Zt(t.menus,l.id,this._menu??"")).map(([l])=>[l,t.rows.filter(c=>c.menu===l.id)]).filter(([,l])=>l.length);return u`<h2>${k(t.label,e)}${n?u` — ${k(n.label,e)}`:p}</h2>
      ${s.length?u`<p class="secondary">${s.join(" \xB7 ")}</p>`:p}
      ${t.rows.some(l=>!l.listened&&l.read&&!l.passive)?this._readBar(t.id):p}
      ${this._menu===Jt?this._programs_view(t):p}
      ${(t.curves??[]).filter(l=>o.some(([,c])=>c.some(d=>d.key===l.inputs.slope))).map(l=>this._curveView(l))}
      ${o.length?u`<p class="secondary">${a(e,"write_hint")}</p>`:p}
      ${o.map(([l,c])=>u`${l.id!==this._menu?u`<h3>${k(l.label,e)}</h3>`:p}
          <div class="table-tools">
            ${c.some(d=>!d.listened&&d.read&&!d.passive)?this._readBar(t.id,l.id):p}
            ${c.some(d=>d.follow&&!d.follow.blocked)?u`<span>
                  <button class="ghost" @click=${()=>this._pending=Qe(this._pending,c.map(d=>d.follow),!0)}>
                    ${a(e,"follow_all")}</button>
                  <button class="ghost" @click=${()=>this._pending=Qe(this._pending,c.map(d=>d.follow),!1)}>
                    ${a(e,"follow_none")}</button>
                </span>`:p}
          </div>
          ${this._table(c)}`)}`}_codeHeader(){let t=this._lang,e={"":"asc",asc:"desc",desc:""},n=this._codeSort;return u`<th scope="col" aria-sort=${n==="asc"?"ascending":n==="desc"?"descending":"none"}>
      <button type="button" class="sort" title=${a(t,"sort_by_code")} @click=${()=>this._codeSort=e[n]}>
        ${a(t,"code")}<span aria-hidden="true">${n==="asc"?" \u25B2":n==="desc"?" \u25BC":" \u2195"}</span>
      </button>
    </th>`}_codeCell(t){let e=Tt(t);if(!e)return u`<td></td>`;let n=Hn(t,this._lang);return u`<td class="nowrap code"><abbr title=${n} aria-label=${`${e} (${n})`}>${e}</abbr></td>`}_table(t){let e=this._lang;return this._tick,t=Nn(t,this._codeSort),u`<div class="scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">${a(e,"name")}</th>
              ${this._codeHeader()}
              <th scope="col">${a(e,"value")}</th>
              <th scope="col">${a(e,"age")}</th>
              <th scope="col">${a(e,"range")}</th>
              <th scope="col">${a(e,"write")}</th>
              <th scope="col">${a(e,"entity")}</th>
              <th scope="col">${a(e,"follow")}</th>
            </tr>
          </thead>
          <tbody>
            ${t.map(n=>{let s=pe(n,this._readings),o=kt(n,s,e),l=$n(k(n.description,e),k(n.label,e))?"":k(n.description,e);return u`<tr>
                <th scope="row">
                  ${k(n.label,e)}
                  ${l?u`<div class="description">${l}</div>`:p}
                </th>
                ${this._codeCell(n)}
                <td class="nowrap num">${o??u`<span class="secondary">${a(e,St(n))}</span>`}${this._spark(n)}</td>
                <td class="secondary nowrap">
                  ${s?this._age(s):""}${s?.kept?u`<div class="kept">${a(e,"kept")}</div>`:p}${n.passive?u`<div>${a(e,"passive")}</div>`:p}${n.experimental?u`<div class="kept">${n.experimental} — ${a(e,"experimental")}</div>`:p}${s?.once&&!n.passive?u`<div class="kept">${a(e,"read_once")}</div>`:p}
                </td>
                <td class="nowrap num">${Et(n,e)}</td>
                <td>${this._writeCell(n)}</td>
                <td>
                  ${n.entity_id?u`<button class="ghost" @click=${()=>this._open(n.entity_id)}>${a(e,"open")}</button>`:p}
                </td>
                <td class="follow-cell">${this._followCell(n.follow,!1,k(n.label,e))}</td>
              </tr>${this._editing===n.key?u`<tr class="edit-row"><td colspan="8">${this._editForm(n)}</td></tr>`:p}`})}
          </tbody>
        </table>
      </div>`}_programs_view(t){let e=this._lang,n=Z[e]??Z.en,s=this._tree?.writes;return u`${t.programs.map(o=>{let l=this._programs[o.key],c=this._weekDraft[o.key],d=c!==void 0,h=d?this._changed(o):[],_=d?Object.fromEntries(Object.entries(c).map(([$,b])=>{let x=ye(b);return[$,"error"in x?x.error:null]})):{},g=Object.values(_).some(Boolean),v=o.edited_on?a(e,"edited_on_program",{program:k(o.edited_on.label,e),device:k(o.edited_on.device,e)}):o.read?o.listened?o.writable?a(e,"editable"):a(e,"not_editable"):a(e,"program_not_listened"):a(e,"not_read_program"),y=this._weekResult[o.key];return u`<section class="program">
        <h3>
          ${k(o.label,e)}
          ${o.stored_only?u`<span class="badge">${a(e,"stored_only_badge")}</span>`:p}
          ${o.entity_id?u`<button class="link" @click=${()=>this._open(o.entity_id)}>${a(e,"open")}</button>`:p}
          ${o.writable&&s&&!d?u`<button class="link" @click=${()=>this._startWeek(o)}>${a(e,"edit_days")}</button>`:p}
          ${s&&!d&&this._tree&&tt(l,void 0)&&Pt(this._tree,o).length?u`<button class="link" aria-expanded=${this._copy?.from===o.key?"true":"false"}
                @click=${()=>this._copy=this._copy?.from===o.key?void 0:{from:o.key,to:""}}>
                ${a(e,"copy_program")}</button>`:p}
          ${this._followCell(o.follow)}
        </h3>
        <p class="secondary">${v}</p>
        ${this._copyBox(o)}
        ${o.stored_only?u`<p class="secondary">${a(e,"stored_only_note")}</p>`:p}
        ${o.read&&!o.listened&&(o.to_read>0||this._queued[o.key]!==void 0)?this._queued[o.key]!==void 0?u`<p class="secondary" role="status">${jt(this._queued[o.key],e)}</p>`:u`<p>
                <button class="link" @click=${()=>this._readProgram(o.key)}>${a(e,"read_now")}</button>
                <span class="secondary"
                  >${a(e,"read_cost",{n:o.to_read,s:Math.round(o.to_read*2.2)})}</span
                >
              </p>`:p}
        ${d?u`<p class="secondary">${a(e,"drag_hint")}</p>`:p}
        ${d?u`<table class="week">
          <caption class="visually-hidden">${k(o.label,e)}</caption>
          <thead>
            <tr>
              <th scope="col"><span class="visually-hidden">${a(e,"programs")}</span></th>
              <td class="scale" aria-hidden="true">
                ${[0,6,12,18,24].map($=>u`<span style="left:${$/24*100}%">${$}</span>`)}
              </td>
            </tr>
          </thead>
          <tbody>
            ${n.map(($,b)=>{let x=String(b+1);if(d){let C=ye(c[x]),M="ranges"in C?C.ranges:[],B=_[x]??this._dragError[`${o.key}|${x}`]??null,j=this._dragPreview?.program===o.key&&this._dragPreview.day===x?this._dragPreview:void 0;return u`<tr class=${h.includes(x)?"changed":""}>
                  <th scope="row">${$}</th>
                  <td>
                    <div
                      class="day editable"
                      aria-hidden="true"
                      @pointerdown=${R=>this._dragStart(R,o.key,x)}
                      @pointermove=${R=>this._dragMove(R)}
                      @pointerup=${R=>this._dragEnd(R)}
                      @pointercancel=${()=>this._dragCancel()}
                    >
                      ${M.map(([R,T],S)=>u`<span
                          class="bar"
                          title=${a(e,"bar_remove_hint",{range:`${ue(R)}-${ue(T)}`})}
                          style="left:${R/1440*100}%;width:${(T-R)/1440*100}%"
                          @click=${()=>this._removeRange(o.key,x,S)}
                        ></span>`)}
                      ${j?u`<span
                              class="bar preview"
                              style="left:${j.start/1440*100}%;width:${(j.end-j.start)/1440*100}%"
                            ></span>
                            <span
                              class="drag-label"
                              style="left:${(j.start+j.end)/2880*100}%"
                            >${ue(j.start)}–${ue(j.end)}</span>`:p}
                    </div>
                    <div class="day-edit">
                      <input
                        type="text"
                        aria-label=${$}
                        aria-invalid=${B?"true":"false"}
                        placeholder=${l?.[x]==null?a(e,"day_unread"):""}
                        .value=${c[x]}
                        @input=${R=>this._setDay(o.key,x,R.target.value)}
                      />
                      <button
                        class="ghost"
                        type="button"
                        ?disabled=${c[x].trim()===""||c[x].trim()==="-"}
                        @click=${()=>this._setDay(o.key,x,"-")}
                      >
                        ${a(e,"clear_day")}
                      </button>
                      <label class="secondary"
                        >${a(e,"copy_to")}
                        <select
                          @change=${R=>{let T=R.target;T.value&&this._copyDay(o.key,x,T.value),T.value=""}}
                        >
                          <option value="">…</option>
                          <option value="all">${a(e,"copy_all")}</option>
                          <option value="weekdays">${a(e,"copy_weekdays")}</option>
                          <option value="weekend">${a(e,"copy_weekend")}</option>
                          ${n.map((R,T)=>T===b?p:u`<option value=${String(T+1)}>${R}</option>`)}
                        </select></label
                      >
                    </div>
                    ${B?u`<div class="error" role="alert">${a(e,B)}</div>`:p}
                  </td>
                </tr>`}return p})}
          </tbody>
        </table>`:u`<weishaupt-week-grid
              .days=${l}
              language=${e}
              unread=${a(e,o.listened?"day_unread":"not_listened")}
              caption=${k(o.label,e)}
              today=${Cn(new Date)}
            ></weishaupt-week-grid>`}
        ${d&&s?u`<p class="secondary">
                ${a(e,h.length===1?"cost_one":"cost",{days:h.length,writes:h.length*3,used:s.writes_last_hour,max:s.max_per_hour})}
              </p>
              ${this._switchOn()?p:this._switchOffHint()}
              <div class="actions">
                <button class="link" @click=${()=>{let $={...this._weekDraft};delete $[o.key],this._weekDraft=$}}>${a(e,"discard")}</button>
                <button class="primary" ?disabled=${this._busy||g||!h.length||!this._switchOn()}
                  @click=${()=>this._writeWeek(o)}>${a(e,"write_days")}</button>
              </div>`:p}
        ${y?u`<p class=${y.error?"error":"secondary"} role="status">
              ${y.text}
              <button class="ghost" type="button" aria-label=${a(e,"dismiss")} @click=${()=>this._dismissWeekResult(o.key)}>×</button>
            </p>`:p}
      </section>`})}`}_sparkIds(){let t=this._tree?.devices.find(s=>s.id===this._device);if(!t||!this._menu)return[];let e=new Set(t.menus.filter(s=>s.id===this._menu||Zt(t.menus,s.id,this._menu)).map(s=>s.id)),n=t.rows.filter(s=>e.has(s.menu)&&s.follow?.enabled&&!s.follow.blocked).map(s=>s.follow.entity_id).filter(s=>{let o=this.hass.states[s]?.state;return o!==void 0&&o!==""&&Number.isFinite(Number(o))});return[...new Set(n)].slice(0,60)}async _loadHistory(){let t=Date.now(),e=this._sparkIds().filter(n=>t-(this._historyAt[n]??0)>5*6e4);if(e.length){for(let n of e)this._historyAt[n]=t;try{let n=await this.hass.callWS({type:"history/history_during_period",start_time:new Date(t-24*36e5).toISOString(),entity_ids:e,minimal_response:!0,no_attributes:!0,significant_changes_only:!0});this._history={...this._history,...Object.fromEntries(e.map(s=>[s,lr(n[s])]))}}catch{}}}_spark(t){let e=t.follow?.entity_id,n=e?this._history?.[e]:void 0;if(!e||!n?.length)return p;let s=Date.now()/1e3,o=s-24*3600,l=dr(n,o,s,80,18);if(!l)return p;let c=t.unit?` ${t.unit}`:"",d=cr([e],new Date(o*1e3)),h=g=>`${g.toLocaleString(he(this._lang),{maximumFractionDigits:2})}${c}`,_=a(this._lang,"spark_title",{min:h(l.min),max:h(l.max)});return u`<a class="spark" href=${d} title=${_} aria-label=${_}
      @click=${g=>this._navigate(g,d)}>
      <svg viewBox="0 0 80 18" width="80" height="18" aria-hidden="true"><path d=${l.d}></path></svg>
    </a>`}_optionsLink(){if(!this._entryId)return p;let t=this._lang,e=ar("weishaupt",this._entryId);return u`<span class="options">
      <a class="link" href=${e} @click=${n=>this._navigate(n,e)}>${a(t,"options")}</a>
    </span>`}_navigate(t,e){t.ctrlKey||t.metaKey||t.shiftKey||t.button!==0||(t.preventDefault(),history.pushState(null,"",e),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}})))}_storage(){try{return window.localStorage}catch{return}}_setLogger(t){!this._logger||!this._entryId||(this._logger={...this._logger,...t},this._loggerHover=void 0,jr(this._storage(),this._entryId,this._logger))}async _loadLogger(){let t=this._tree;if(!t||!this._entryId)return;if(!this._logger){this._logger=Ar(Rr(this._storage(),this._entryId),t,this._of);return}let e=this._logger,n=new Map(t.devices.flatMap(this._of).map(w=>[w.key,w])),s=e.keys.map(w=>n.get(w)).filter(w=>w!==void 0),o=Date.now()/1e3,l=Ut(e.period,o,e.from,e.to),c=JSON.stringify([this._entryId,s.map(w=>w.entity_id),e.period,e.from,e.to]),d=this._loggerData,h=d!==void 0&&!d.loading&&e.period!=="custom"&&Date.now()-d.at>5*6e4;if(d?.sig===c&&!h)return;if(!s.length||!l){this._loggerData=void 0;return}let _=++this._loggerRequest,[g,v]=l;this._loggerData={...d?.sig===c?d:{points:{},hourly:[]},sig:c,start:g,end:v,loading:!0,at:Date.now()};let y=new Date(g*1e3).toISOString(),$=new Date(v*1e3).toISOString(),b={},x=s.filter(w=>!w.onoff);if(v-g>Sr&&x.length)try{b=await this.hass.callWS({type:"recorder/statistics_during_period",start_time:new Date(Math.floor(g/3600)*36e5).toISOString(),end_time:$,statistic_ids:x.map(w=>w.entity_id),period:"hour",types:["mean","state"]})}catch{b={}}let C=s.filter(w=>!b[w.entity_id]?.length),M=async(w,A)=>this.hass.callWS({type:"history/history_during_period",start_time:new Date(A*1e3).toISOString(),end_time:$,entity_ids:w,minimal_response:!0,no_attributes:!0,significant_changes_only:!1}),B={},j=!1;if(C.length)try{B=await M(C.map(w=>w.entity_id),g)}catch{j=!0}let R={},T=[],S=[];for(let w of s){let A=b[w.entity_id];if(A?.length){R[w.key]=br(A,w),T.push(w.key);let O=R[w.key][R[w.key].length-1][0];O<v&&S.push({channel:w,from:O})}else R[w.key]=Bt(B[w.entity_id],w)}if(S.length)try{let w=await M(S.map(A=>A.channel.entity_id),Math.min(...S.map(A=>A.from)));for(let{channel:A,from:O}of S)R[A.key]=vr(R[A.key],Bt(w[A.entity_id],A),O)}catch{}_===this._loggerRequest&&(this._loggerData={sig:c,start:g,end:v,points:R,hourly:T,error:j,loading:!1,at:Date.now()})}_loggerView(t){let e=this._lang,n=he(e),s=u`<h2>${a(e,"logger")}</h2><p class="secondary">${a(e,"logger_intro")}</p>`,o=this._logger;if(!o)return u`${s}<p class="secondary">${a(e,"loading")}</p>`;let l=t.devices.filter(m=>this._of(m).length),c=l.find(m=>m.id===o.device);if(!c)return u`${s}<p class="secondary">${a(e,"logger_no_channels")}</p>`;let d=new Map(t.devices.flatMap(this._of).map(m=>[m.key,m])),h=this._of(c),_=o.keys.map(m=>d.get(m)).filter(m=>m!==void 0),g=_.filter(m=>m.device!==c.id),v=pr.map(m=>[m.id,_r(m,t,c.id,this._of,this._usable)]).filter(([,m])=>m.length),y=m=>Nr[Math.max(0,o.keys.indexOf(m))%Nr.length],$=m=>Tr(m,t,c.id,e),b=m=>this._setLogger(o.keys.includes(m)?{keys:o.keys.filter(z=>z!==m),hidden:o.hidden.filter(z=>z!==m)}:{keys:[...o.keys,m]}),x=m=>u`<label class="check">
      <input type="checkbox" .checked=${o.keys.includes(m.key)} @change=${()=>b(m.key)} />
      ${$(m)}${m.unit?u` <span class="secondary">(${m.unit})</span>`:p}
    </label>`,C=m=>{if(m===void 0)return"";let z=new Date(m*1e3);return new Date(z.getTime()-z.getTimezoneOffset()*6e4).toISOString().slice(0,16)},M=m=>m?new Date(m).getTime()/1e3:void 0,B=m=>{let z=Math.floor(Date.now()/1e3);this._setLogger(m==="custom"&&(o.from===void 0||o.to===void 0)?{period:m,from:z-86400,to:z}:{period:m})},j=this._loggerData,R=_.filter(m=>!o.hidden.includes(m.key)),T=j&&!j.loading&&!j.error?R.filter(m=>!(j.points[m.key]??[]).some(([,z])=>z!==null)):[],S=o.period==="custom"&&!Ut("custom",Date.now()/1e3,o.from,o.to),w=u`<div class="logger-controls">
        <label>${a(e,"logger_device")}
          <select @change=${m=>this._setLogger({device:m.target.value})}>
            ${l.map(m=>u`<option value=${m.id} ?selected=${m.id===c.id}>${k(m.label,e)}</option>`)}
          </select>
        </label>
        ${v.length?u`<span class="logger-group" role="group" aria-label=${a(e,"logger_presets")}>
              <span class="secondary">${a(e,"logger_presets")}</span>
              ${v.map(([m,z])=>u`<button type="button" class="filter-pill"
                @click=${()=>this._setLogger({keys:[...z],hidden:[]})}>${a(e,`preset_${m}`)}</button>`)}
            </span>`:p}
        <span class="logger-group" role="group" aria-label=${a(e,"logger_period")}>
          <span class="secondary">${a(e,"logger_period")}</span>
          ${Kt.map(m=>u`<button type="button" class="filter-pill ${o.period===m?"active":""}"
            aria-pressed=${o.period===m?"true":"false"} @click=${()=>B(m)}>${a(e,`logger_${m}`)}</button>`)}
        </span>
        ${o.period==="custom"?u`<span class="logger-group">
              <label>${a(e,"logger_from")} <input type="datetime-local" .value=${C(o.from)}
                @change=${m=>this._setLogger({from:M(m.target.value)})} /></label>
              <label>${a(e,"logger_to")} <input type="datetime-local" .value=${C(o.to)}
                @change=${m=>this._setLogger({to:M(m.target.value)})} /></label>
            </span>`:p}
        <span class="logger-group">
          <button type="button" class="filter-pill" ?disabled=${!_.length||S}
            @click=${()=>{this._loggerData=void 0,this._loadLogger()}}>${a(e,"logger_refresh")}</button>
          <button type="button" class="filter-pill" ?disabled=${!j||j.loading||!R.length}
            @click=${()=>this._loggerCsv(R,$)}>${a(e,"logger_csv")}</button>
        </span>
      </div>
      <details class="logger-series" ?open=${!_.length}>
        <summary>${a(e,"logger_series")} (${_.length})</summary>
        <div class="checks">${h.filter(m=>!m.onoff).map(x)}</div>
        ${h.some(m=>m.onoff)?u`<p class="secondary">${a(e,"logger_onoff")}</p><div class="checks">${h.filter(m=>m.onoff).map(x)}</div>`:p}
        ${g.length?u`<div class="checks">${g.map(x)}</div>`:p}
        ${_.length?u`<button type="button" class="link" @click=${()=>this._setLogger({keys:[],hidden:[]})}>${a(e,"logger_clear")}</button>`:p}
      </details>`;if(S)return u`${s}${w}<p class="secondary">${a(e,"logger_custom_invalid")}</p>`;if(!_.length)return u`${s}${w}<p class="secondary">${a(e,"logger_choose")}</p>`;if(!j)return u`${s}${w}<p class="secondary">${a(e,"loading")}</p>`;if(j.error)return u`${s}${w}<p class="error" role="status">${a(e,"logger_no_recorder")}</p>`;let{start:A,end:O}=j,J=R.map(m=>({key:m.key,name:$(m),unit:m.unit,onoff:m.onoff,color:y(m.key),points:j.points[m.key]??[]})),K=O-A,X=new Intl.DateTimeFormat(n,{hour:"2-digit",minute:"2-digit"}),U=new Intl.DateTimeFormat(n,{day:"numeric",month:"short"}),re=m=>m.toLocaleString(n,{maximumFractionDigits:2}),I=[j,o.keys,o.hidden,e],Y=this._loggerChart&&this._loggerChart.key.every((m,z)=>m===I[z])?this._loggerChart.result:Pr({shown:J,start:A,end:O,offset:-new Date(A*1e3).getTimezoneOffset()*60,tickText:(m,z)=>z>=86400?U.format(m*1e3):K>86400?`${U.format(m*1e3)} ${X.format(m*1e3)}`:X.format(m*1e3),valueText:re,gapText:a(e,"logger_gap"),onText:a(e,"logger_on")});this._loggerChart={key:I,result:Y};let W=this._loggerHover,G=W===void 0||!J.length?p:(()=>{let m=Le(W,A,O)/Ne*100,z=m>60?`right:${100-m}%`:`left:${m}%`;return u`<div class="logger-tip" style=${z} role="status">
        <div class="when">${new Date(W*1e3).toLocaleString(n)}</div>
        ${J.map(N=>{let me=He(N.points,W),it=me===null?a(e,"logger_gap"):N.onoff?a(e,me?"logger_on":"logger_off"):`${re(me)}${N.unit?` ${N.unit}`:""}`;return u`<div><span class="swatch" style=${`background:${N.color}`}></span>${N.name}: <b>${it}</b></div>`})}
      </div>`})(),P=m=>{let z=m.currentTarget.querySelector("svg")?.getBoundingClientRect();if(!z||!z.width)return;let N=(m.clientX-z.left)/z.width*Ne;this._loggerHover=N<L||N>L+te?void 0:A+(N-L)/te*K};return u`${s}${w}
      ${j.loading?u`<p class="secondary">${a(e,"loading")}</p>`:p}
      <div class="logger-chart" @pointermove=${P} @pointerleave=${()=>this._loggerHover=void 0}>
        <svg viewBox=${`0 0 ${Ne} ${Y.height}`} role="img" aria-label=${a(e,"logger")}>
          ${Y.body}
          ${W!==void 0?D`<line class="cursor" x1=${Le(W,A,O)} x2=${Le(W,A,O)} y1=${rt} y2=${Y.axisTop}></line>`:p}
        </svg>
        ${G}
      </div>
      <ul class="logger-legend">
        ${_.map(m=>{let z=o.hidden.includes(m.key);return u`<li><button type="button" class=${z?"off":""} aria-pressed=${z?"false":"true"}
            @click=${()=>this._setLogger({hidden:z?o.hidden.filter(N=>N!==m.key):[...o.hidden,m.key]})}>
            <span class="swatch" style=${`background:${y(m.key)}`}></span>${$(m)}${m.unit?` (${m.unit})`:""}
          </button></li>`})}
        <li class="secondary"><span class="swatch gap"></span>${a(e,"logger_gap")}</li>
      </ul>
      <p class="secondary">${a(e,"logger_hide_hint")}</p>
      ${T.length?u`<p class="secondary">${a(e,"logger_no_data",{names:T.map($).join(", ")})}</p>`:p}
      ${j.hourly.length?u`<p class="secondary">${a(e,"logger_hourly")}</p>`:p}`}_loggerCsv(t,e){let n=this._loggerData;if(!n)return;let s=zr(t.map(d=>({label:e(d),unit:d.unit,onoff:d.onoff,hourly:n.hourly.includes(d.key),points:n.points[d.key]??[]})),n.start,n.end,this._lang),o=new Blob([s],{type:"text/csv;charset=utf-8"}),l=document.createElement("a");l.href=URL.createObjectURL(o);let c=Gt(n.start).slice(0,16).replace(" ","T").replace(":","");l.download=`weishaupt-logger-${this._logger?.device??""}-${c}.csv`,l.click(),window.setTimeout(()=>URL.revokeObjectURL(l.href),1e3)}async _snapshotCall(t){try{return this._snapshotError=void 0,await this.hass.callWS({...t,entry_id:this._entryId})}catch(e){let n=e;this._snapshotError=n?.code==="too_many"?a(this._lang,"snapshot_too_many",{max:bs}):n?.code==="not_found"?a(this._lang,"snapshot_not_found"):n?.message??String(e);return}}async _loadSnapshots(){this._entryId&&(this._snapshots=await this._snapshotCall({type:"weishaupt/panel/snapshots"})??[])}async _takeSnapshot(t){let e=Ht(De(t,this._readings,this._lang));await this._snapshotCall({type:"weishaupt/panel/snapshot_save",name:this._snapshotName,rows:e})&&(this._snapshotName="",await this._loadSnapshots())}async _snapshot(t){if(!this._snapshotCache[t]){let e=await this._snapshotCall({type:"weishaupt/panel/snapshot",snapshot_id:t});e&&(this._snapshotCache[t]=e)}return this._snapshotCache[t]}async _startCompare(t,e=Q){let n=await this._snapshot(t),s=e===Q?Q:await this._snapshot(e);n&&s&&(this._compare={a:n,b:s})}async _deleteSnapshot(t){if(this._deleting!==t){this._deleting=t;return}this._deleting=void 0,await this._snapshotCall({type:"weishaupt/panel/snapshot_delete",snapshot_id:t}),delete this._snapshotCache[t],this._compare&&(this._compare.a.id===t||this._compare.b!==Q&&this._compare.b.id===t)&&(this._compare=void 0),await this._loadSnapshots()}_snapshotsView(t){let e=this._lang,n=De(t,this._readings,e),s=n.filter(d=>d.raw!==null).length,o=this._snapshots,l=d=>new Date(d*1e3).toLocaleString(he(e)),c=d=>d.name||l(d.time);return u`<h2>${a(e,"snapshots")}</h2>
      <p class="secondary">${a(e,"snapshots_hint",{read:s,total:n.length})}</p>
      <form class="snapshot-take" @submit=${d=>{d.preventDefault(),this._takeSnapshot(t)}}>
        <label>${a(e,"snapshot_name")}
          <input type="text" maxlength="80" .value=${this._snapshotName}
            @input=${d=>this._snapshotName=d.target.value} />
        </label>
        <button class="primary" type="submit" ?disabled=${!s}>${a(e,"snapshot_take",{n:s})}</button>
      </form>
      ${this._snapshotError?u`<p class="error" role="alert">${this._snapshotError}</p>`:p}
      ${o===void 0?u`<p class="secondary">${a(e,"loading")}</p>`:o.length===0?u`<p class="secondary">${a(e,"snapshots_empty")}</p>`:u`<div class="scroll"><table>
              <thead><tr>
                <th scope="col">${a(e,"journal_time")}</th>
                <th scope="col">${a(e,"snapshot_name")}</th>
                <th scope="col">${a(e,"journal_user")}</th>
                <th scope="col">${a(e,"snapshot_count")}</th>
                <th scope="col">${a(e,"definitions")}</th>
                <th scope="col"><span class="visually-hidden">${a(e,"snapshot_actions")}</span></th>
              </tr></thead>
              <tbody>${o.map(d=>u`<tr>
                <td class="nowrap">${l(d.time)}</td>
                <td>${d.name}</td>
                <td>${d.user??"\u2014"}</td>
                <td class="num">${d.count}</td>
                <td>${d.definitions??"\u2014"}</td>
                <td class="nowrap">
                  <button class="link" @click=${()=>this._startCompare(d.id)}>${a(e,"snapshot_compare")}</button>
                  <button class=${this._deleting===d.id?"primary":"ghost"} @click=${()=>this._deleteSnapshot(d.id)}>
                    ${a(e,this._deleting===d.id?"snapshot_delete_confirm":"snapshot_delete")}</button>
                </td>
              </tr>`)}</tbody>
            </table></div>`}
      ${this._compare&&o?this._comparison(this._compare,o,n,c):p}`}_comparison(t,e,n,s){let o=this._lang,{a:l,b:c}=t,d=c===Q?Ht(n):c.rows,h=Xn(l.rows,d,n),_=c===Q?Q:c.id;return u`<section class="comparison">
      <h3>${a(o,"snapshot_comparing",{name:s(l)})}
        <select aria-label=${a(o,"snapshot_with")}
          @change=${g=>this._startCompare(l.id,g.target.value)}>
          <option value=${Q} ?selected=${_===Q}>${a(o,"snapshot_now")}</option>
          ${e.filter(g=>g.id!==l.id).map(g=>u`<option value=${g.id} ?selected=${_===g.id}>
            ${s(g)}</option>`)}
        </select>
        <button class="ghost" type="button" aria-label=${a(o,"dismiss")} @click=${()=>this._compare=void 0}>×</button>
      </h3>
      <p class="secondary">
        ${h.length?a(o,h.length===1?"snapshot_differences_one":"snapshot_differences",{n:h.length}):a(o,"snapshot_same")}
        ${c===Q?a(o,"snapshot_now_hint"):p}
      </p>
      ${h.length?u`<div class="scroll"><table>
            <thead><tr>
              <th scope="col">${a(o,"col_device")}</th>
              <th scope="col">${a(o,"col_menu")}</th>
              <th scope="col">${a(o,"col_label")}</th>
              <th scope="col">${s(l)}</th>
              <th scope="col">${c===Q?a(o,"snapshot_now_column"):s(c)}</th>
            </tr></thead>
            <tbody>${h.map(g=>u`<tr>
              <td>${g.device}</td><td>${g.menu}</td><td>${g.label}</td>
              <td>${g.before??u`<span class="secondary">${a(o,"snapshot_absent")}</span>`}</td>
              <td>${g.after??u`<span class="secondary">${a(o,"snapshot_absent")}</span>`}</td>
            </tr>`)}</tbody>
          </table></div>`:p}
    </section>`}async _loadJournal(){if(this._entryId)try{this._journal=await this.hass.callWS({type:"weishaupt/panel/journal",entry_id:this._entryId,language:this._lang})}catch(t){this._error=t.message}}_journalView(){let t=this._lang,e=this._journal;return u`<h2>${a(t,"journal")}</h2>
      <p class="secondary">
        ${a(t,"journal_hint",{n:vs})}
        <button class="link" @click=${()=>this._loadJournal()}>${a(t,"journal_refresh")}</button>
      </p>
      ${e===void 0?u`<p class="secondary">${a(t,"loading")}</p>`:e.length===0?u`<p class="secondary">${a(t,"journal_empty")}</p>`:u`<div class="scroll">
              <table>
                <thead>
                  <tr>
                    ${["journal_time","journal_user","journal_what","journal_change","journal_read_back","journal_result","journal_frames"].map(n=>u`<th scope="col">${a(t,n)}</th>`)}
                  </tr>
                </thead>
                <tbody>
                  ${e.map(n=>{let s=On(n,t);return u`<tr>
                      <td class="nowrap">${new Date(n.time*1e3).toLocaleString(he(t))}</td>
                      <td>${s.user}</td>
                      <td>${s.what}</td>
                      <td>${s.change}</td>
                      <td>${s.read_back}</td>
                      <td>${s.result}</td>
                      <td><code>${s.frames}</code></td>
                    </tr>`})}
                </tbody>
              </table>
            </div>`}`}_entryEntities(t){let e=new Set;for(let n of t.devices)for(let s of n.rows)s.entity_id&&e.add(s.entity_id),s.follow&&e.add(s.follow.entity_id);return e}_faultDevice(t,e){let n=Mt(e,t.devices,this._faults??[]),s=t.devices.find(l=>l.id===n?.device);if(s)return k(s.label,this._lang);let o=this.hass.states[e.entity_id];return o?Dt(this.hass,{slot:"",entity_id:e.entity_id,state:o}):e.entity_id}_faultLink(t,e){let n=this._lang,s=Mt(e,t.devices,this._faults??[]);return s?u`<button
      class="link"
      @click=${()=>{this._device=s.device,this._menu=s.faults?Fe:s.menu??void 0,this._searchActive()&&this._clearSearch()}}
    >
      ${a(n,s.faults?"fault_banner_open":"fault_banner_value")}
    </button>`:u`<button class="link" @click=${()=>this._open(e.entity_id)}>${a(n,"fault_banner_value")}</button>`}_faultBanner(t){let e=this._lang,n=Ct(this.hass,this._entryEntities(t)).faults;if(!n.length)return p;let s=n.slice(0,3);return u`<div class="message error fault-banner" role="alert">
      ${s.map(o=>u`<div>
          ${a(e,"fault_banner",{device:this._faultDevice(t,o),fault:o.text??o.code??a(e,"ov_fault_bit")})}
          ${this._faultLink(t,o)}
        </div>`)}
      ${n.length>s.length?u`<div>
            <button class="link" @click=${()=>this._menu=we}>${a(e,"fault_banner_more",{n:n.length-s.length})}</button>
          </div>`:p}
    </div>`}_overview(t){let e=this._lang,n=Ct(this.hass,this._entryEntities(t)),s=t.writes;return u`<h2>${a(e,"ov_title")}</h2>
      <p class="secondary">
        ${a(e,"ov_hint")} · ${a(e,"ov_definitions",{version:t.definitions.version})}${s?u` · ${a(e,"writes")}: ${a(e,this._switchOn()?"switch_on":"switch_off")},
              ${a(e,"per_hour",{n:s.writes_last_hour,max:s.max_per_hour})}`:p}
      </p>
      <h3>${a(e,"ov_faults")}</h3>
      ${n.faults.length?u`<ul class="ov-faults">
            ${n.faults.map(o=>u`<li>
                <strong>${this._faultDevice(t,o)}</strong>
                — ${o.text??o.code??a(e,"ov_fault_bit")} ${this._faultLink(t,o)}
              </li>`)}
          </ul>`:u`<p class="secondary">${a(e,"ov_no_fault")}</p>`}
      ${n.units.length?u`<div class="overview">
            ${n.units.map(o=>u`<section class="ov-unit">
                <h3>${Vn(this.hass,o,e)}</h3>
                <dl class="facts">
                  ${o.facts.map(l=>u`<div class="fact">
                      <dt>${Dt(this.hass,l)}</dt>
                      <dd><button class="link" @click=${()=>this._open(l.entity_id)}>${In(this.hass,l.state)}</button></dd>
                    </div>`)}
                </dl>
              </section>`)}
          </div>`:u`<p class="secondary">${a(e,"ov_empty")}</p>`}`}_definitions(t){let e=this._lang,n=t.definitions,s=l=>{if(!l.length)return u`${a(e,"none")}`;let c=u`<ul>${l.map(h=>u`<li><code>${h}</code></li>`)}</ul>`;if(l.length<=5)return c;let d=a(e,l.length===1?"items_count_one":"items_count",{n:l.length});return u`<details><summary>${d}</summary>${c}</details>`},o=t.writes;return u`<h2>${a(e,"definitions")}</h2>
      <dl>
        <dt>${a(e,"in_use")}</dt>
        <dd>
          ${n.version}${n.commit?u` <code>${n.commit.slice(0,7)}</code>`:p} —
          ${n.source==="bundled"?a(e,"source_bundled"):a(e,"source_file",{file:n.source})}
        </dd>
        <dt>${a(e,"ebusd")}</dt>
        <dd>
          ${t.ebusd.endpoint??"?"} · ${t.ebusd.version??"?"}${t.ebusd.own_address?` (${t.ebusd.own_address})`:""} ·
          ${a(e,"capability",{value:t.ebusd.capability})} ·
          ${a(e,t.ebusd.mode==="follow"?"mode_follow":"mode_pinned",{n:t.ebusd.endpoints.length})}
        </dd>
        <dt>${a(e,"writes")}</dt>
        <dd>
          ${o?u`${a(e,this._switchOn()?"switch_on":"switch_off")} ·
              ${a(e,"capability",{value:o.capability})} ·
              ${a(e,"per_hour",{n:o.writes_last_hour,max:o.max_per_hour})}`:a(e,"writes_off")}
        </dd>
        <dt>${a(e,"messages")}</dt>
        <dd>
          ${a(e,"readable",{usable:n.usable,readable:n.usable+n.not_usable.filter(l=>l.reason==="mismatch"||l.reason==="other").length})}
        </dd>
        <dt>${a(e,"not_usable")}</dt>
        <dd>${s(kn(n.not_usable,e))}</dd>
        <dt>${a(e,"refused")}</dt>
        <dd>${s(Object.entries(n.refused).map(([l,c])=>`${l}: ${c}`))}</dd>
        <dt>${a(e,"mismatches")}</dt>
        <dd>${s(n.mismatches.map(l=>`${l.key}: ${l.reason}${l.detail?` (${l.detail})`:""}`))}</dd>
        <dt>${a(e,"unknown_addresses")}</dt>
        <dd>${s(t.unknown_addresses)}</dd>
        <dt>${a(e,"named_from_metadata")}</dt>
        <dd>
          ${s(n.named_from_metadata.map(l=>l.disabled?`${l.entity_id} (${a(e,"disabled")})`:l.entity_id))}
        </dd>
        <dt>${a(e,"not_named")}</dt>
        <dd>${s(n.not_named)}</dd>
        ${o?u`<dt>${a(e,"read_only_settings")}</dt>
              <dd>${s(o.read_only.map(l=>`${l.key}: ${l.reason}`))}</dd>`:p}
      </dl>`}};Be.properties={hass:{attribute:!1},narrow:{type:Boolean},_installations:{state:!0},_entryId:{state:!0},_tree:{state:!0},_readings:{state:!0},_programs:{state:!0},_available:{state:!0},_device:{state:!0},_menu:{state:!0},_error:{state:!0},_tick:{state:!0},_queued:{state:!0},_reloading:{state:!0},_editing:{state:!0},_draft:{state:!0},_rowResult:{state:!0},_busy:{state:!0},_dialog:{state:!0},_weekDraft:{state:!0},_weekResult:{state:!0},_faults:{state:!0},_reads:{state:!0},_pending:{state:!0},_followNote:{state:!0},_hideZeroFaults:{state:!0},_query:{state:!0},_filter:{state:!0},_codeSort:{state:!0},_dragPreview:{state:!0},_dragError:{state:!0},_journal:{state:!0},_history:{state:!0},_copy:{state:!0},_snapshots:{state:!0},_snapshotName:{state:!0},_compare:{state:!0},_snapshotError:{state:!0},_deleting:{state:!0},_logger:{state:!0},_loggerData:{state:!0},_loggerHover:{state:!0}},Be.styles=[Ge(Wn),xe`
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
    .overview {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(240px, 100%), 1fr));
      gap: 12px;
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
    label.choose {
      display: flex;
      flex-direction: column;
      gap: 4px;
      color: var(--secondary-text-color);
    }
    select {
      font: inherit;
      padding: 6px;
      color: var(--primary-text-color);
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 6px;
    }
    .device {
      display: block;
      font-weight: 500;
      margin: 12px 0 4px;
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
    button.menu.depth1 {
      padding-inline-start: 24px;
    }
    button.menu.depth2 {
      padding-inline-start: 40px;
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
      color: var(--warning-color, var(--primary-color));
    }
    .message {
      padding: 16px;
    }
    .message.error {
      color: var(--error-color);
    }
    .message.warning,
    .follow-bar .warning {
      color: var(--warning-color);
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
    @media (max-width: 600px) {
      dl {
        grid-template-columns: 1fr;
      }
    }
  `];customElements.get("weishaupt-panel")||customElements.define("weishaupt-panel",Be);function Lr(i){let[r,t]=i.split(":").map(Number);return r*60+(t||0)}export{Be as WeishauptPanel};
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
