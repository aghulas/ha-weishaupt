var le=globalThis,de=le.ShadowRoot&&(le.ShadyCSS===void 0||le.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,be=Symbol(),Ge=new WeakMap,B=class{constructor(s,e,t){if(this._$cssResult$=!0,t!==be)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=s,this.t=e}get styleSheet(){let s=this.o,e=this.t;if(de&&s===void 0){let t=e!==void 0&&e.length===1;t&&(s=Ge.get(e)),s===void 0&&((this.o=s=new CSSStyleSheet).replaceSync(this.cssText),t&&Ge.set(e,s))}return s}toString(){return this.cssText}},Je=a=>new B(typeof a=="string"?a:a+"",void 0,be),U=(a,...s)=>{let e=a.length===1?a[0]:s.reduce((t,n,r)=>t+(i=>{if(i._$cssResult$===!0)return i.cssText;if(typeof i=="number")return i;throw Error("Value passed to 'css' function must be a 'css' function result: "+i+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+a[r+1],a[0]);return new B(e,a,be)},Xe=(a,s)=>{if(de)a.adoptedStyleSheets=s.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of s){let t=document.createElement("style"),n=le.litNonce;n!==void 0&&t.setAttribute("nonce",n),t.textContent=e.cssText,a.appendChild(t)}},ve=de?a=>a:a=>a instanceof CSSStyleSheet?(s=>{let e="";for(let t of s.cssRules)e+=t.cssText;return Je(e)})(a):a;var{is:Qt,defineProperty:en,getOwnPropertyDescriptor:tn,getOwnPropertyNames:nn,getOwnPropertySymbols:sn,getPrototypeOf:rn}=Object,ce=globalThis,Ye=ce.trustedTypes,an=Ye?Ye.emptyScript:"",on=ce.reactiveElementPolyfillSupport,V=(a,s)=>a,ye={toAttribute(a,s){switch(s){case Boolean:a=a?an:null;break;case Object:case Array:a=a==null?a:JSON.stringify(a)}return a},fromAttribute(a,s){let e=a;switch(s){case Boolean:e=a!==null;break;case Number:e=a===null?null:Number(a);break;case Object:case Array:try{e=JSON.parse(a)}catch{e=null}}return e}},et=(a,s)=>!Qt(a,s),Qe={attribute:!0,type:String,converter:ye,reflect:!1,useDefault:!1,hasChanged:et};Symbol.metadata??=Symbol("metadata"),ce.litPropertyMetadata??=new WeakMap;var R=class extends HTMLElement{static addInitializer(s){this._$Ei(),(this.l??=[]).push(s)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(s,e=Qe){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(s)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(s,e),!e.noAccessor){let t=Symbol(),n=this.getPropertyDescriptor(s,t,e);n!==void 0&&en(this.prototype,s,n)}}static getPropertyDescriptor(s,e,t){let{get:n,set:r}=tn(this.prototype,s)??{get(){return this[e]},set(i){this[e]=i}};return{get:n,set(i){let l=n?.call(this);r?.call(this,i),this.requestUpdate(s,l,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(s){return this.elementProperties.get(s)??Qe}static _$Ei(){if(this.hasOwnProperty(V("elementProperties")))return;let s=rn(this);s.finalize(),s.l!==void 0&&(this.l=[...s.l]),this.elementProperties=new Map(s.elementProperties)}static finalize(){if(this.hasOwnProperty(V("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(V("properties"))){let e=this.properties,t=[...nn(e),...sn(e)];for(let n of t)this.createProperty(n,e[n])}let s=this[Symbol.metadata];if(s!==null){let e=litPropertyMetadata.get(s);if(e!==void 0)for(let[t,n]of e)this.elementProperties.set(t,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(s){let e=[];if(Array.isArray(s)){let t=new Set(s.flat(1/0).reverse());for(let n of t)e.unshift(ve(n))}else s!==void 0&&e.push(ve(s));return e}static _$Eu(s,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof s=="string"?s.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(s=>this.enableUpdating=s),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(s=>s(this))}addController(s){(this._$EO??=new Set).add(s),this.renderRoot!==void 0&&this.isConnected&&s.hostConnected?.()}removeController(s){this._$EO?.delete(s)}_$E_(){let s=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(s.set(t,this[t]),delete this[t]);s.size>0&&(this._$Ep=s)}createRenderRoot(){let s=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Xe(s,this.constructor.elementStyles),s}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(s=>s.hostConnected?.())}enableUpdating(s){}disconnectedCallback(){this._$EO?.forEach(s=>s.hostDisconnected?.())}attributeChangedCallback(s,e,t){this._$AK(s,t)}_$ET(s,e){let t=this.constructor.elementProperties.get(s),n=this.constructor._$Eu(s,t);if(n!==void 0&&t.reflect===!0){let r=(t.converter?.toAttribute!==void 0?t.converter:ye).toAttribute(e,t.type);this._$Em=s,r==null?this.removeAttribute(n):this.setAttribute(n,r),this._$Em=null}}_$AK(s,e){let t=this.constructor,n=t._$Eh.get(s);if(n!==void 0&&this._$Em!==n){let r=t.getPropertyOptions(n),i=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:ye;this._$Em=n;let l=i.fromAttribute(e,r.type);this[n]=l??this._$Ej?.get(n)??l,this._$Em=null}}requestUpdate(s,e,t,n=!1,r){if(s!==void 0){let i=this.constructor;if(n===!1&&(r=this[s]),t??=i.getPropertyOptions(s),!((t.hasChanged??et)(r,e)||t.useDefault&&t.reflect&&r===this._$Ej?.get(s)&&!this.hasAttribute(i._$Eu(s,t))))return;this.C(s,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(s,e,{useDefault:t,reflect:n,wrapped:r},i){t&&!(this._$Ej??=new Map).has(s)&&(this._$Ej.set(s,i??e??this[s]),r!==!0||i!==void 0)||(this._$AL.has(s)||(this.hasUpdated||t||(e=void 0),this._$AL.set(s,e)),n===!0&&this._$Em!==s&&(this._$Eq??=new Set).add(s))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let s=this.scheduleUpdate();return s!=null&&await s,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,r]of this._$Ep)this[n]=r;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[n,r]of t){let{wrapped:i}=r,l=this[n];i!==!0||this._$AL.has(n)||l===void 0||this.C(n,void 0,r,l)}}let s=!1,e=this._$AL;try{s=this.shouldUpdate(e),s?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw s=!1,this._$EM(),t}s&&this._$AE(e)}willUpdate(s){}_$AE(s){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(s)),this.updated(s)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(s){return!0}update(s){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(s){}firstUpdated(s){}};R.elementStyles=[],R.shadowRootOptions={mode:"open"},R[V("elementProperties")]=new Map,R[V("finalized")]=new Map,on?.({ReactiveElement:R}),(ce.reactiveElementVersions??=[]).push("2.1.2");var je=globalThis,tt=a=>a,ue=je.trustedTypes,nt=ue?ue.createPolicy("lit-html",{createHTML:a=>a}):void 0,lt="$lit$",A=`lit$${Math.random().toFixed(9).slice(2)}$`,dt="?"+A,ln=`<${dt}>`,D=document,Z=()=>D.createComment(""),G=a=>a===null||typeof a!="object"&&typeof a!="function",Re=Array.isArray,dn=a=>Re(a)||typeof a?.[Symbol.iterator]=="function",we=`[ 	
\f\r]`,K=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,st=/-->/g,rt=/>/g,T=RegExp(`>|${we}(?:([^\\s"'>=/]+)(${we}*=${we}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),it=/'/g,at=/"/g,ct=/^(?:script|style|textarea|title)$/i,Ae=a=>(s,...e)=>({_$litType$:a,strings:s,values:e}),d=Ae(1),Sn=Ae(2),En=Ae(3),M=Symbol.for("lit-noChange"),h=Symbol.for("lit-nothing"),ot=new WeakMap,C=D.createTreeWalker(D,129);function ut(a,s){if(!Re(a)||!a.hasOwnProperty("raw"))throw Error("invalid template strings array");return nt!==void 0?nt.createHTML(s):s}var cn=(a,s)=>{let e=a.length-1,t=[],n,r=s===2?"<svg>":s===3?"<math>":"",i=K;for(let l=0;l<e;l++){let c=a[l],u,p,_=-1,g=0;for(;g<c.length&&(i.lastIndex=g,p=i.exec(c),p!==null);)g=i.lastIndex,i===K?p[1]==="!--"?i=st:p[1]!==void 0?i=rt:p[2]!==void 0?(ct.test(p[2])&&(n=RegExp("</"+p[2],"g")),i=T):p[3]!==void 0&&(i=T):i===T?p[0]===">"?(i=n??K,_=-1):p[1]===void 0?_=-2:(_=i.lastIndex-p[2].length,u=p[1],i=p[3]===void 0?T:p[3]==='"'?at:it):i===at||i===it?i=T:i===st||i===rt?i=K:(i=T,n=void 0);let f=i===T&&a[l+1].startsWith("/>")?" ":"";r+=i===K?c+ln:_>=0?(t.push(u),c.slice(0,_)+lt+c.slice(_)+A+f):c+A+(_===-2?l:f)}return[ut(a,r+(a[e]||"<?>")+(s===2?"</svg>":s===3?"</math>":"")),t]},J=class a{constructor({strings:s,_$litType$:e},t){let n;this.parts=[];let r=0,i=0,l=s.length-1,c=this.parts,[u,p]=cn(s,e);if(this.el=a.createElement(u,t),C.currentNode=this.el.content,e===2||e===3){let _=this.el.content.firstChild;_.replaceWith(..._.childNodes)}for(;(n=C.nextNode())!==null&&c.length<l;){if(n.nodeType===1){if(n.hasAttributes())for(let _ of n.getAttributeNames())if(_.endsWith(lt)){let g=p[i++],f=n.getAttribute(_).split(A),v=/([.?@])?(.*)/.exec(g);c.push({type:1,index:r,name:v[2],strings:f,ctor:v[1]==="."?ke:v[1]==="?"?xe:v[1]==="@"?Se:W}),n.removeAttribute(_)}else _.startsWith(A)&&(c.push({type:6,index:r}),n.removeAttribute(_));if(ct.test(n.tagName)){let _=n.textContent.split(A),g=_.length-1;if(g>0){n.textContent=ue?ue.emptyScript:"";for(let f=0;f<g;f++)n.append(_[f],Z()),C.nextNode(),c.push({type:2,index:++r});n.append(_[g],Z())}}}else if(n.nodeType===8)if(n.data===dt)c.push({type:2,index:r});else{let _=-1;for(;(_=n.data.indexOf(A,_+1))!==-1;)c.push({type:7,index:r}),_+=A.length-1}r++}}static createElement(s,e){let t=D.createElement("template");return t.innerHTML=s,t}};function P(a,s,e=a,t){if(s===M)return s;let n=t!==void 0?e._$Co?.[t]:e._$Cl,r=G(s)?void 0:s._$litDirective$;return n?.constructor!==r&&(n?._$AO?.(!1),r===void 0?n=void 0:(n=new r(a),n._$AT(a,e,t)),t!==void 0?(e._$Co??=[])[t]=n:e._$Cl=n),n!==void 0&&(s=P(a,n._$AS(a,s.values),n,t)),s}var $e=class{constructor(s,e){this._$AV=[],this._$AN=void 0,this._$AD=s,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(s){let{el:{content:e},parts:t}=this._$AD,n=(s?.creationScope??D).importNode(e,!0);C.currentNode=n;let r=C.nextNode(),i=0,l=0,c=t[0];for(;c!==void 0;){if(i===c.index){let u;c.type===2?u=new X(r,r.nextSibling,this,s):c.type===1?u=new c.ctor(r,c.name,c.strings,this,s):c.type===6&&(u=new Ee(r,this,s)),this._$AV.push(u),c=t[++l]}i!==c?.index&&(r=C.nextNode(),i++)}return C.currentNode=D,n}p(s){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(s,t,e),e+=t.strings.length-2):t._$AI(s[e])),e++}},X=class a{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(s,e,t,n){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=s,this._$AB=e,this._$AM=t,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let s=this._$AA.parentNode,e=this._$AM;return e!==void 0&&s?.nodeType===11&&(s=e.parentNode),s}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(s,e=this){s=P(this,s,e),G(s)?s===h||s==null||s===""?(this._$AH!==h&&this._$AR(),this._$AH=h):s!==this._$AH&&s!==M&&this._(s):s._$litType$!==void 0?this.$(s):s.nodeType!==void 0?this.T(s):dn(s)?this.k(s):this._(s)}O(s){return this._$AA.parentNode.insertBefore(s,this._$AB)}T(s){this._$AH!==s&&(this._$AR(),this._$AH=this.O(s))}_(s){this._$AH!==h&&G(this._$AH)?this._$AA.nextSibling.data=s:this.T(D.createTextNode(s)),this._$AH=s}$(s){let{values:e,_$litType$:t}=s,n=typeof t=="number"?this._$AC(s):(t.el===void 0&&(t.el=J.createElement(ut(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===n)this._$AH.p(e);else{let r=new $e(n,this),i=r.u(this.options);r.p(e),this.T(i),this._$AH=r}}_$AC(s){let e=ot.get(s.strings);return e===void 0&&ot.set(s.strings,e=new J(s)),e}k(s){Re(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,n=0;for(let r of s)n===e.length?e.push(t=new a(this.O(Z()),this.O(Z()),this,this.options)):t=e[n],t._$AI(r),n++;n<e.length&&(this._$AR(t&&t._$AB.nextSibling,n),e.length=n)}_$AR(s=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);s!==this._$AB;){let t=tt(s).nextSibling;tt(s).remove(),s=t}}setConnected(s){this._$AM===void 0&&(this._$Cv=s,this._$AP?.(s))}},W=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(s,e,t,n,r){this.type=1,this._$AH=h,this._$AN=void 0,this.element=s,this.name=e,this._$AM=n,this.options=r,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=h}_$AI(s,e=this,t,n){let r=this.strings,i=!1;if(r===void 0)s=P(this,s,e,0),i=!G(s)||s!==this._$AH&&s!==M,i&&(this._$AH=s);else{let l=s,c,u;for(s=r[0],c=0;c<r.length-1;c++)u=P(this,l[t+c],e,c),u===M&&(u=this._$AH[c]),i||=!G(u)||u!==this._$AH[c],u===h?s=h:s!==h&&(s+=(u??"")+r[c+1]),this._$AH[c]=u}i&&!n&&this.j(s)}j(s){s===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,s??"")}},ke=class extends W{constructor(){super(...arguments),this.type=3}j(s){this.element[this.name]=s===h?void 0:s}},xe=class extends W{constructor(){super(...arguments),this.type=4}j(s){this.element.toggleAttribute(this.name,!!s&&s!==h)}},Se=class extends W{constructor(s,e,t,n,r){super(s,e,t,n,r),this.type=5}_$AI(s,e=this){if((s=P(this,s,e,0)??h)===M)return;let t=this._$AH,n=s===h&&t!==h||s.capture!==t.capture||s.once!==t.once||s.passive!==t.passive,r=s!==h&&(t===h||n);n&&this.element.removeEventListener(this.name,this,t),r&&this.element.addEventListener(this.name,this,s),this._$AH=s}handleEvent(s){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,s):this._$AH.handleEvent(s)}},Ee=class{constructor(s,e,t){this.element=s,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(s){P(this,s)}};var un=je.litHtmlPolyfillSupport;un?.(J,X),(je.litHtmlVersions??=[]).push("3.3.3");var ht=(a,s,e)=>{let t=e?.renderBefore??s,n=t._$litPart$;if(n===void 0){let r=e?.renderBefore??null;t._$litPart$=n=new X(s.insertBefore(Z(),r),r,void 0,e??{})}return n._$AI(a),n};var ze=globalThis,E=class extends R{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let s=super.createRenderRoot();return this.renderOptions.renderBefore??=s.firstChild,s}update(s){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(s),this._$Do=ht(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return M}};E._$litElement$=!0,E.finalized=!0,ze.litElementHydrateSupport?.({LitElement:E});var hn=ze.litElementPolyfillSupport;hn?.({LitElement:E});(ze.litElementVersions??=[]).push("4.2.2");var he="-",Te={en:{title:"Weishaupt",installation:"Installation",devices:"Devices",definitions:"Definitions",programs:"Weekly programs",loading:"Loading\u2026",no_installation:"No Weishaupt installation is loaded.",unavailable:"ebusd does not answer: the values shown are the last ones read.",value:"Value",name:"Name",age:"Read",range:"Range",write:"Write",entity:"Entity",open:"Open",comfort:"comfort",regulation:"regulation",read_only:"read only",not_loaded:"not loaded by ebusd",not_listened:"not read: no enabled entity",waiting:"waiting for the first reading",not_available:"not available",seconds_ago:"{n} s ago",minutes_ago:"{n} min ago",hours_ago:"{n} h ago",days_ago:"{n} d ago",passive:"sent by the device",clock_offset:"Clock master",clock_line:"{label}: {text}",clock_ahead:"{n} s ahead",clock_behind:"{n} s behind",clock_on_time:"on time",software:"Software",hardware:"Hardware",address:"Bus address",in_use:"In use",source_bundled:"shipped with the integration",source_file:"file beside the configuration: {file}",refused:"Files not used",mismatches:"Differences with ebusd",named_from_metadata:"Entities named from the definitions",not_named:"Entities waiting for a name",messages:"Messages",usable:"{usable} of {messages} loaded by ebusd as described",writes:"Writes",writes_off:"disabled in the options",switch_on:"switch on",switch_off:"switch off",capability:"run-time checksum: {value}",mode_follow:"follows the running ebusd ({n} known)",mode_pinned:"pinned ({n} known)",per_hour:"{n} of {max} this hour",ebusd:"ebusd",unknown_addresses:"Addresses answering that no definition knows",none:"none",day_unread:"not read yet",day_none:"no range",editable:"editable through its program-day entities",not_editable:"read only: not proven writable on this device",not_read_program:"not loaded by ebusd",program_not_listened:"not read by any enabled entity: read it once now, or enable the program sensor to keep it up to date",write_hint:"Change a setting with its button Change (the writes switch must be on). Comfort: written at once and read back; regulation: after a confirmation in this panel. Open shows the entity.",description:"Description",no_sensor:"no sensor",kept:"kept from before the reload, read again soon",through:"through {circuit}",read_now:"Read now",read_cost:"{n} requests to the bus, about {s} s, once",read_queued:"{n} requests queued; the grid fills in as they are answered",readable:"{usable} of {readable} readable messages loaded by ebusd as described",not_usable:"Messages not read",reason_write_only:"write only",reason_device_absent:"device not on the bus",absent_circuit:"{circuit}: {n} messages, device not on the bus",reason_mismatch:"not loaded as described",reason_superseded:"decoded by the device's own message",reason_other:"not read",disabled:"disabled",reloading:"The integration was reloaded: loading again\u2026",read_only_settings:"Settings left read-only",edit:"Change",write_now:"Write",cancel:"Cancel",confirm:"Write to the controller",confirm_clock:"Send the time",confirm_title:"Confirm: {setting} \u2014 {device}",current:"Current value",new_value:"New value",allowed:"Allowed",path:"Written to bus address {address}, register {register}, from source address {source} ({source_text}). Read back right after.",path_short:"bus address {address}, register {register}, from {source}",regulation_note:"This setting changes how the heating is regulated: it is written after your confirmation.",comfort_note:"Comfort setting: written at once and read back.",writing:"Writing\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Not written: {message}",not_offered_writes_disabled:"writes are not enabled in the options",not_offered:"not offered on this installation: {reason}",switch_off_hint:"The writes switch is off: turn it on to write.",edit_days:"Edit",write_days:"Write the changed days",discard:"Discard changes",copy_to:"Copy to",copy:"Copy",cost:"{days} days changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",cost_one:"1 day changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",interrupted:"no answer from Home Assistant (connection interrupted): the write may or may not have been sent; check the value read back",drag_hint:"Type the ranges, or drag on the bar to add one in quarters of an hour; a click on a range removes it.",day_format:"use HH:MM-HH:MM, up to three ranges, or -",day_quarter:"times must be quarters of an hour, from 00:00 to 24:00",day_order:"a range must end after it starts",day_too_many:"at most three ranges",day_overlap:"ranges must not overlap",set_clock:"Set the clock",clock_confirm:"Will send Home Assistant's time at second 00 of the next minute ({send_at}), to bus address fe from source address 31. If the bus is not free within {late} s of second 00, nothing is sent.",clock_sent:"Sent {requested} ({frame}): {result}",clock_current:"Clock master now: {current}",col_device:"Device",col_menu:"Menu",col_label:"Setting",col_value:"Value",col_unit:"Unit",col_range:"Range (step) or choices",col_writable:"Writable",col_code:"Vendor code",col_scheme:"Code scheme",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Sort by vendor code",report_codes:"Vendor codes: {schemes}.",report:"Printable report",export_csv:"Export CSV",report_title:"Settings of the installation",report_subtitle:"{date} \xB7 definitions {version} \xB7 read by the Weishaupt integration of Home Assistant",report_no_factory:"Factory values: the definitions do not carry them yet. An empty value was not read when the report was made.",report_blocked:"The browser blocked the report window: allow pop-ups for Home Assistant and try again.",faults:"Faults",fault_history:"Fault history",fault_counters:"Fault counters",fault_log:"Fault log of the system manager (selected entry)",fault_code:"Code",fault_text:"Text",fault_slot:"Slot",fault_values:"Values stored with it",fault_number:"Fault",fault_count:"Count",fault_none:"no fault stored",fault_unordered:"Order unknown: the pointer to the last entry is not read.",fault_no_time:"The boiler stores no time with an entry.",fault_log_fields:"Entry {id}: code {code}, type {type}, origin {device}, {time}",fault_log_hint:"The operating unit of the system manager selects the entry shown; selecting another one is a write, which the panel does not do.",faults_unread:"{n} of these messages are read by no enabled entity.",faults_read_once:"Read once on demand: not kept up to date unless their entities are enabled.",read_nothing:"Nothing to request: these messages are already read by enabled entities or waiting.",card_name:"Weishaupt weekly program",card_description:"The week grid of one weekly program of a Weishaupt controller.",card_no_entity:"Choose a program sensor of the Weishaupt integration in the card's settings.",card_missing:"{entity} does not exist, or is disabled: enable it in Settings \u2192 Entities (program sensors are created disabled).",card_unavailable:"{entity} is unavailable: ebusd or the controller does not answer.",card_unread:"not read yet",card_editor_entity:"Program sensor",card_editor_title:"Title (optional)",card_editor_today:"Mark today",card_editor_hint:"Program sensors are created disabled: a program not listed here is enabled in Settings \u2192 Entities.",card_edit:"Edit",card_edited_on:"Read from the store of {device}: change this program there.",edited_on_program:"Read from the store of {device}: change {program} of {device}; a change sent here would be acknowledged and lost.",edited_on_setting:"kept by {device}: changed there",stored_only_badge:"stored only",stored_only_note:"Stored in this device only: not followed by the installation (hot water follows the system manager).",card_type_hint:"Type up to three ranges a day, HH:MM-HH:MM, or - for none; only changed days are written.",card_edit_admin:"Days are changed by administrators, here or in the Weishaupt panel.",card_not_writable:"This program is not proven writable on its device: read only.",card_writing_day:"{day}: writing\u2026",card_written_day:"{day}: written and read back",card_failed_day:"{day}: not written: {message}",card_no_switch:"Writes are not enabled in the options of the integration.",read_queued_one:"1 request queued (about {s} s).",read_queued_n:"{n} requests queued (about {s} s).",read_after_first_pass:"They come after the first pass that follows a start: {n} reads still due, {wait}.",read_after_queue:"They come after {n} reads already due, {wait}.",about_s:"about {n} s",about_min:"about {n} min",read_scope_menu:"Read this menu once",read_scope_device:"Read this device once",read_scope_all:"Read everything once",read_scope_hint:"Rows no enabled entity follows are read once, at the pace of the bus, after what the entities wait for.",read_price_one:"1 request, {time}.",read_price_n:"{n} requests, {time}.",read_start:"Start",read_stop:"Stop",dismiss:"Close",job_running:"Reading: {done} of {total} asked, {read} with a value.",job_done:"Read once: {read} of {total} with a value. Not kept up to date: follow a row to keep it.",job_stopped:"Stopped: {done} of {total} asked, {stopped} withdrawn.",job_reload:"The integration reloaded: the reads not yet asked were dropped.",read_once:"read once",follow:"Follow",follow_all:"Follow all",follow_none:"Follow none",follow_blocked:"disabled by its device",follow_pending:"{n} changes to apply: {enable} to follow, {disable} to stop following.",follow_reload:"Home Assistant reloads the integration about {s} s after an entity is enabled: the panel reloads with it, and reads under way stop.",follow_defaults_off:"{n} of them are followed by default (live values, states, counters): disabled, they are no longer read, their history stops, and dashboards or automations that use them no longer find them.",follow_apply:"Apply",follow_discard:"Discard",follow_done:"{enabled} enabled, {disabled} disabled.",follow_reload_soon:"Home Assistant reloads the integration in about {s} s.",follow_refused:"{n} not changed: disabled by their device or config entry, or not this integration's.",writes_pill_on:"Writes: on ({n}/{max})",writes_pill_off:"Writes: locked",open_switch:"Open writes switch",items_count:"{n} items",items_count_one:"1 item",fault_hide_zero:"Hide zero counters ({n})",fault_all_zero:"All read counters are at 0.",copy_all:"every day",copy_weekdays:"Monday \u2013 Friday",copy_weekend:"Saturday, Sunday",search_placeholder:"Search settings, sensors, codes, keys\u2026",search_clear:"Clear",filter_all:"All",filter_writable:"Writable",filter_followed:"Followed",filter_unread:"Unread",search_results:"{n} matching rows",search_results_one:"1 matching row",search_empty:"No row matches this search.",bar_remove_hint:"{range} \u2014 click to remove",clear_day:"Clear",follow_details:"Show details ({n})",overview:"Overview",ov_title:"Installation overview",ov_hint:"The values of the entities as last read: nothing is asked from the bus.",ov_boiler:"Boiler {n}",ov_oil_boiler:"Oil boiler",ov_system:"System",ov_hot_water:"Hot water",ov_circuit:"Heating circuit",ov_room:"Room unit",ov_empty:"No value of the overview is read: enable the entities of the boilers, the system manager and the circuits.",ov_faults:"Faults pending",ov_no_fault:"No fault pending.",ov_fault_bit:"fault reported",ov_definitions:"Definitions {version}",fault_banner:"Fault on {device}: {fault}",fault_banner_more:"and {n} more",fault_banner_open:"Fault tables",fault_banner_value:"Show the value",inst_card_name:"Weishaupt installation",inst_card_description:"The boilers, the system, hot water, circuits and faults pending at a glance, read only.",inst_card_empty:"No value of the Weishaupt integration is shown: its entities are disabled or not loaded.",inst_card_sections:"Boxes shown",inst_card_faults:"Faults pending",journal:"Write journal",journal_hint:"Each change asked from Home Assistant, kept across restarts (the newest {n}). Nothing is asked from the bus.",journal_empty:"No change written yet.",journal_time:"Time",journal_user:"User",journal_what:"Setting",journal_change:"Before \u2192 after",journal_read_back:"Read back",journal_result:"Result",journal_frames:"Frames",journal_refresh:"Refresh",copy_program:"Copy to another program",copy_program_to:"Copy this week to",copy_before:"Now",copy_after:"After the copy",copy_same:"unchanged",copy_nothing:"The two programs are already the same: nothing to write.",copy_over_limit:"This copy may need {writes} writes and {left} of {max} are left this hour: nothing is written. Try again later, or copy fewer days by editing the program.",copy_write:"Write {n} days",copy_write_one:"Write 1 day",snapshots:"Settings snapshots",snapshots_hint:"A snapshot keeps the settings as read now ({read} of {total} read), to compare them later with the installation or another snapshot. A setting not read is not in it: read the devices once first for a complete snapshot. Nothing is asked from the bus.",snapshot_name:"Name",snapshot_take:"Take a snapshot of {n} settings",snapshots_empty:"No snapshot yet.",snapshot_count:"Settings",snapshot_actions:"Actions",snapshot_compare:"Compare",snapshot_delete:"Delete",snapshot_delete_confirm:"Delete for good",snapshot_comparing:"{name} compared with",snapshot_with:"Compared with",snapshot_now:"now",snapshot_now_column:"Now",snapshot_now_hint:"Now: the values the panel has read, as shown in its tables.",snapshot_differences:"{n} settings differ.",snapshot_differences_one:"1 setting differs.",snapshot_same:"No setting differs among those read in both.",snapshot_absent:"not in it",snapshot_too_many:"{max} snapshots are kept: delete one before taking another.",snapshot_not_found:"This snapshot no longer exists: it was deleted meanwhile.",spark_title:"Last 24 hours: {min} to {max}. Open the history."},fr:{title:"Weishaupt",installation:"Installation",devices:"Appareils",definitions:"D\xE9finitions",programs:"Programmes hebdomadaires",loading:"Chargement\u2026",no_installation:"Aucune installation Weishaupt n'est charg\xE9e.",unavailable:"ebusd ne r\xE9pond pas : les valeurs affich\xE9es sont les derni\xE8res lues.",value:"Valeur",name:"Nom",age:"Lu",range:"Plage",write:"\xC9criture",entity:"Entit\xE9",open:"Ouvrir",comfort:"confort",regulation:"r\xE9gulation",read_only:"lecture seule",not_loaded:"non charg\xE9 par ebusd",not_listened:"non lu : aucune entit\xE9 activ\xE9e",waiting:"en attente de la premi\xE8re lecture",not_available:"non disponible",seconds_ago:"il y a {n} s",minutes_ago:"il y a {n} min",hours_ago:"il y a {n} h",days_ago:"il y a {n} j",passive:"envoy\xE9 par l'appareil",clock_offset:"Horloge ma\xEEtresse",clock_line:"{label} : {text}",clock_ahead:"{n} s d'avance",clock_behind:"{n} s de retard",clock_on_time:"\xE0 l'heure",software:"Logiciel",hardware:"Mat\xE9riel",address:"Adresse de bus",in_use:"Utilis\xE9es",source_bundled:"livr\xE9es avec l'int\xE9gration",source_file:"fichier \xE0 c\xF4t\xE9 de la configuration : {file}",refused:"Fichiers non utilis\xE9s",mismatches:"\xC9carts avec ebusd",named_from_metadata:"Entit\xE9s nomm\xE9es par les d\xE9finitions",not_named:"Entit\xE9s en attente d'un nom",messages:"Messages",usable:"{usable} sur {messages} charg\xE9s par ebusd comme d\xE9crits",writes:"\xC9critures",writes_off:"d\xE9sactiv\xE9es dans les options",switch_on:"interrupteur allum\xE9",switch_off:"interrupteur \xE9teint",capability:"checksum \xE0 l'ex\xE9cution : {value}",mode_follow:"suit l'ebusd en marche ({n} connus)",mode_pinned:"fix\xE9 ({n} connus)",per_hour:"{n} sur {max} cette heure",ebusd:"ebusd",unknown_addresses:"Adresses qui r\xE9pondent sans d\xE9finition",none:"aucun",day_unread:"pas encore lu",day_none:"aucune plage",editable:"modifiable par ses entit\xE9s de jour de programme",not_editable:"lecture seule : \xE9criture non prouv\xE9e sur cet appareil",not_read_program:"non charg\xE9 par ebusd",program_not_listened:"lu par aucune entit\xE9 activ\xE9e : lisez-le une fois maintenant, ou activez le capteur du programme pour le tenir \xE0 jour",write_hint:"Modifiez un r\xE9glage avec son bouton Modifier (l'interrupteur d'\xE9criture doit \xEAtre allum\xE9). Confort : \xE9crit aussit\xF4t et relu ; r\xE9gulation : apr\xE8s une confirmation dans ce panneau. Ouvrir affiche l'entit\xE9.",description:"Description",no_sensor:"pas de sonde",kept:"conserv\xE9e d'avant le rechargement, relue bient\xF4t",through:"par {circuit}",read_now:"Lire maintenant",read_cost:"{n} requ\xEAtes sur le bus, environ {s} s, une seule fois",read_queued:"{n} requ\xEAtes en file ; la grille se remplit au fil des r\xE9ponses",readable:"{usable} sur {readable} messages lisibles charg\xE9s par ebusd comme d\xE9crits",not_usable:"Messages non lus",reason_write_only:"\xE9criture seule",reason_device_absent:"appareil absent du bus",absent_circuit:"{circuit} : {n} messages, appareil absent du bus",reason_mismatch:"non charg\xE9 comme d\xE9crit",reason_superseded:"d\xE9cod\xE9 par le message propre \xE0 l'appareil",reason_other:"non lu",disabled:"d\xE9sactiv\xE9e",reloading:"L'int\xE9gration a \xE9t\xE9 recharg\xE9e : nouveau chargement\u2026",read_only_settings:"R\xE9glages laiss\xE9s en lecture seule",edit:"Modifier",write_now:"\xC9crire",cancel:"Annuler",confirm:"\xC9crire dans le r\xE9gulateur",confirm_clock:"Envoyer l'heure",confirm_title:"Confirmer : {setting} \u2014 {device}",current:"Valeur actuelle",new_value:"Nouvelle valeur",allowed:"Valeurs autoris\xE9es",path:"\xC9crit \xE0 l'adresse de bus {address}, registre {register}, depuis l'adresse source {source} ({source_text}). Relu juste apr\xE8s.",path_short:"adresse de bus {address}, registre {register}, depuis {source}",regulation_note:"Ce r\xE9glage modifie la r\xE9gulation du chauffage : il est \xE9crit apr\xE8s votre confirmation.",comfort_note:"R\xE9glage de confort : \xE9crit aussit\xF4t et relu.",writing:"\xC9criture\u2026",written_line:"{before} \u2192 {after}{frame} : {result}",not_written:"Non \xE9crit : {message}",not_offered_writes_disabled:"l'\xE9criture n'est pas activ\xE9e dans les options",not_offered:"non propos\xE9 sur cette installation : {reason}",switch_off_hint:"L'interrupteur d'\xE9criture est \xE9teint : allumez-le pour \xE9crire.",edit_days:"Modifier",write_days:"\xC9crire les jours modifi\xE9s",discard:"Abandonner les modifications",copy_to:"Copier vers",copy:"Copier",cost:"{days} jours modifi\xE9s : jusqu'\xE0 {writes} \xE9critures (seuls les cr\xE9neaux chang\xE9s sont \xE9crits) ; {used} sur {max} cette heure",cost_one:"1 jour modifi\xE9 : jusqu'\xE0 {writes} \xE9critures (seuls les cr\xE9neaux chang\xE9s sont \xE9crits) ; {used} sur {max} cette heure",interrupted:"pas de r\xE9ponse de Home Assistant (connexion interrompue) : l'\xE9criture a pu partir ou non ; v\xE9rifiez la valeur relue",drag_hint:"Saisissez les plages, ou glissez sur la barre pour en ajouter une au quart d'heure ; un clic sur une plage la retire.",day_format:"\xE9crivez HH:MM-HH:MM, trois plages au plus, ou -",day_quarter:"les heures doivent \xEAtre des quarts d'heure, de 00:00 \xE0 24:00",day_order:"une plage doit finir apr\xE8s son d\xE9but",day_too_many:"trois plages au plus",day_overlap:"les plages ne doivent pas se chevaucher",set_clock:"Mettre \xE0 l'heure",clock_confirm:"Enverra l'heure de Home Assistant \xE0 la seconde 00 de la minute suivante ({send_at}), \xE0 l'adresse de bus fe depuis l'adresse source 31. Si le bus n'est pas libre dans les {late} s apr\xE8s la seconde 00, rien n'est envoy\xE9.",clock_sent:"Envoy\xE9 {requested} ({frame}) : {result}",clock_current:"Horloge ma\xEEtresse maintenant : {current}",col_device:"Appareil",col_menu:"Menu",col_label:"R\xE9glage",col_value:"Valeur",col_unit:"Unit\xE9",col_range:"Plage (pas) ou choix",col_writable:"Inscriptible",col_code:"Code constructeur",col_scheme:"Num\xE9rotation du code",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Trier par code constructeur",report_codes:"Codes constructeur : {schemes}.",report:"Rapport imprimable",export_csv:"Exporter en CSV",report_title:"R\xE9glages de l'installation",report_subtitle:"{date} \xB7 d\xE9finitions {version} \xB7 lus par l'int\xE9gration Weishaupt de Home Assistant",report_no_factory:"Valeurs d'usine : les d\xE9finitions ne les donnent pas encore. Une valeur vide n'\xE9tait pas lue au moment du rapport.",report_blocked:"Le navigateur a bloqu\xE9 la fen\xEAtre du rapport : autorisez les fen\xEAtres pour Home Assistant et r\xE9essayez.",faults:"D\xE9fauts",fault_history:"M\xE9moire de d\xE9fauts",fault_counters:"Compteurs de d\xE9fauts",fault_log:"Journal de d\xE9fauts du manager syst\xE8me (entr\xE9e s\xE9lectionn\xE9e)",fault_code:"Code",fault_text:"Texte",fault_slot:"Emplacement",fault_values:"Valeurs enregistr\xE9es avec lui",fault_number:"D\xE9faut",fault_count:"Nombre",fault_none:"aucun d\xE9faut enregistr\xE9",fault_unordered:"Ordre inconnu : le pointeur de la derni\xE8re entr\xE9e n'est pas lu.",fault_no_time:"La chaudi\xE8re n'enregistre pas d'heure avec une entr\xE9e.",fault_log_fields:"Entr\xE9e {id} : code {code}, type {type}, origine {device}, {time}",fault_log_hint:"Le tableau de commande du manager syst\xE8me choisit l'entr\xE9e affich\xE9e ; en choisir une autre est une \xE9criture, que le panneau ne fait pas.",faults_unread:"{n} de ces messages ne sont lus par aucune entit\xE9 activ\xE9e.",faults_read_once:"Lus une fois \xE0 la demande : pas tenus \xE0 jour tant que leurs entit\xE9s ne sont pas activ\xE9es.",read_nothing:"Rien \xE0 demander : ces messages sont d\xE9j\xE0 lus par des entit\xE9s activ\xE9es ou en attente.",card_name:"Programme hebdomadaire Weishaupt",card_description:"La grille de la semaine d'un programme hebdomadaire d'un r\xE9gulateur Weishaupt.",card_no_entity:"Choisissez un capteur de programme de l'int\xE9gration Weishaupt dans les r\xE9glages de la carte.",card_missing:"{entity} n'existe pas ou est d\xE9sactiv\xE9 : activez-le dans Param\xE8tres \u2192 Entit\xE9s (les capteurs de programme sont cr\xE9\xE9s d\xE9sactiv\xE9s).",card_unavailable:"{entity} est indisponible : ebusd ou le r\xE9gulateur ne r\xE9pond pas.",card_unread:"pas encore lu",card_editor_entity:"Capteur de programme",card_editor_title:"Titre (facultatif)",card_editor_today:"Marquer aujourd'hui",card_editor_hint:"Les capteurs de programme sont cr\xE9\xE9s d\xE9sactiv\xE9s : un programme absent de la liste s'active dans Param\xE8tres \u2192 Entit\xE9s.",card_edit:"Modifier",card_edited_on:"Lu dans la m\xE9moire de {device} : modifiez ce programme l\xE0-bas.",edited_on_program:"Lu dans la m\xE9moire de {device} : modifiez {program} de {device} ; une modification envoy\xE9e ici serait acquitt\xE9e puis perdue.",edited_on_setting:"tenu par {device} : \xE0 modifier l\xE0-bas",stored_only_badge:"m\xE9moris\xE9 uniquement",stored_only_note:"M\xE9moris\xE9 dans cet appareil uniquement : non suivi par l'installation (l'ECS suit le manager de cascade).",card_type_hint:"Saisissez jusqu'\xE0 trois plages par jour, HH:MM-HH:MM, ou - pour aucune ; seuls les jours modifi\xE9s sont \xE9crits.",card_edit_admin:"Les jours sont modifi\xE9s par les administrateurs, ici ou dans le panneau Weishaupt.",card_not_writable:"Ce programme n'est pas prouv\xE9 inscriptible sur son appareil : lecture seule.",card_writing_day:"{day} : \xE9criture\u2026",card_written_day:"{day} : \xE9crit et relu",card_failed_day:"{day} : non \xE9crit : {message}",card_no_switch:"L'\xE9criture n'est pas activ\xE9e dans les options de l'int\xE9gration.",read_queued_one:"1 requ\xEAte en file (environ {s} s).",read_queued_n:"{n} requ\xEAtes en file (environ {s} s).",read_after_first_pass:"Elles passent apr\xE8s la premi\xE8re lecture qui suit un d\xE9marrage : {n} lectures encore dues, {wait}.",read_after_queue:"Elles passent apr\xE8s {n} lectures d\xE9j\xE0 dues, {wait}.",about_s:"environ {n} s",about_min:"environ {n} min",read_scope_menu:"Lire ce menu une fois",read_scope_device:"Lire cet appareil une fois",read_scope_all:"Tout lire une fois",read_scope_hint:"Les lignes qu'aucune entit\xE9 activ\xE9e ne suit sont lues une fois, au rythme du bus, apr\xE8s ce qu'attendent les entit\xE9s.",read_price_one:"1 requ\xEAte, {time}.",read_price_n:"{n} requ\xEAtes, {time}.",read_start:"D\xE9marrer",read_stop:"Arr\xEAter",dismiss:"Fermer",job_running:"Lecture : {done} sur {total} demand\xE9es, {read} avec une valeur.",job_done:"Lu une fois : {read} sur {total} avec une valeur. Pas tenu \xE0 jour : suivez une ligne pour la garder \xE0 jour.",job_stopped:"Arr\xEAt\xE9 : {done} sur {total} demand\xE9es, {stopped} retir\xE9es.",job_reload:"L'int\xE9gration a \xE9t\xE9 recharg\xE9e : les lectures pas encore demand\xE9es ont \xE9t\xE9 abandonn\xE9es.",read_once:"lu une fois",follow:"Suivre",follow_all:"Tout suivre",follow_none:"Ne rien suivre",follow_blocked:"d\xE9sactiv\xE9e par son appareil",follow_pending:"{n} changements \xE0 appliquer : {enable} \xE0 suivre, {disable} \xE0 ne plus suivre.",follow_reload:"Home Assistant recharge l'int\xE9gration environ {s} s apr\xE8s l'activation d'une entit\xE9 : le panneau se recharge avec elle, et les lectures en cours s'arr\xEAtent.",follow_defaults_off:"{n} d'entre elles sont suivies par d\xE9faut (valeurs instantan\xE9es, \xE9tats, compteurs) : d\xE9sactiv\xE9es, elles ne sont plus lues, leur historique s'arr\xEAte, et les tableaux de bord ou automatisations qui les utilisent ne les trouvent plus.",follow_apply:"Appliquer",follow_discard:"Annuler",follow_done:"{enabled} activ\xE9es, {disabled} d\xE9sactiv\xE9es.",follow_reload_soon:"Home Assistant recharge l'int\xE9gration dans environ {s} s.",follow_refused:"{n} non modifi\xE9es : d\xE9sactiv\xE9es par leur appareil ou leur entr\xE9e, ou pas de cette int\xE9gration.",writes_pill_on:"\xC9critures : actives ({n}/{max})",writes_pill_off:"\xC9critures : verrouill\xE9es",open_switch:"Ouvrir l'interrupteur",items_count:"{n} \xE9l\xE9ments",items_count_one:"1 \xE9l\xE9ment",fault_hide_zero:"Masquer les compteurs \xE0 0 ({n})",fault_all_zero:"Tous les compteurs lus sont \xE0 0.",copy_all:"tous les jours",copy_weekdays:"lundi \u2013 vendredi",copy_weekend:"samedi, dimanche",search_placeholder:"Rechercher un r\xE9glage, une sonde, un code, une cl\xE9\u2026",search_clear:"Effacer",filter_all:"Tout",filter_writable:"Modifiables",filter_followed:"Suivis",filter_unread:"Non lus",search_results:"{n} lignes correspondantes",search_results_one:"1 ligne correspondante",search_empty:"Aucune ligne ne correspond \xE0 cette recherche.",bar_remove_hint:"{range} \u2014 cliquer pour retirer",clear_day:"Vider",follow_details:"Voir le d\xE9tail ({n})",overview:"Vue d'ensemble",ov_title:"Vue d'ensemble de l'installation",ov_hint:"Les valeurs des entit\xE9s telles que lues en dernier : rien n'est demand\xE9 au bus.",ov_boiler:"Chaudi\xE8re {n}",ov_oil_boiler:"Chaudi\xE8re fioul",ov_system:"Syst\xE8me",ov_hot_water:"Eau chaude sanitaire",ov_circuit:"Circuit de chauffage",ov_room:"Commande \xE0 distance",ov_empty:"Aucune valeur de la vue d'ensemble n'est lue : activez les entit\xE9s des chaudi\xE8res, du manager de cascade et des circuits.",ov_faults:"D\xE9fauts en cours",ov_no_fault:"Aucun d\xE9faut en cours.",ov_fault_bit:"d\xE9faut signal\xE9",ov_definitions:"D\xE9finitions {version}",fault_banner:"D\xE9faut sur {device} : {fault}",fault_banner_more:"et {n} de plus",fault_banner_open:"Tables de d\xE9fauts",fault_banner_value:"Voir la valeur",inst_card_name:"Installation Weishaupt",inst_card_description:"Les chaudi\xE8res, le syst\xE8me, l'eau chaude, les circuits et les d\xE9fauts en cours d'un coup d'\u0153il, en lecture seule.",inst_card_empty:"Aucune valeur de l'int\xE9gration Weishaupt n'est affich\xE9e : ses entit\xE9s sont d\xE9sactiv\xE9es ou pas charg\xE9es.",inst_card_sections:"Cadres affich\xE9s",inst_card_faults:"D\xE9fauts en cours",journal:"Journal des \xE9critures",journal_hint:"Chaque changement demand\xE9 depuis Home Assistant, conserv\xE9 apr\xE8s un red\xE9marrage (les {n} plus r\xE9cents). Rien n'est demand\xE9 au bus.",journal_empty:"Aucun changement \xE9crit pour l'instant.",journal_time:"Heure",journal_user:"Utilisateur",journal_what:"R\xE9glage",journal_change:"Avant \u2192 apr\xE8s",journal_read_back:"Relu",journal_result:"R\xE9sultat",journal_frames:"Trames",journal_refresh:"Actualiser",copy_program:"Copier vers un autre programme",copy_program_to:"Copier cette semaine vers",copy_before:"Actuellement",copy_after:"Apr\xE8s la copie",copy_same:"inchang\xE9",copy_nothing:"Les deux programmes sont d\xE9j\xE0 identiques : rien \xE0 \xE9crire.",copy_over_limit:"Cette copie peut demander {writes} \xE9critures et il en reste {left} sur {max} cette heure : rien n'est \xE9crit. R\xE9essayez plus tard, ou copiez moins de jours en modifiant le programme.",copy_write:"\xC9crire {n} jours",copy_write_one:"\xC9crire 1 jour",snapshots:"Instantan\xE9s des r\xE9glages",snapshots_hint:"Un instantan\xE9 garde les r\xE9glages tels qu'ils sont lus maintenant ({read} sur {total} lus), pour les comparer plus tard avec l'installation ou un autre instantan\xE9. Un r\xE9glage non lu n'y figure pas : lisez d'abord les appareils une fois pour un instantan\xE9 complet. Rien n'est demand\xE9 au bus.",snapshot_name:"Nom",snapshot_take:"Prendre un instantan\xE9 de {n} r\xE9glages",snapshots_empty:"Aucun instantan\xE9 pour l'instant.",snapshot_count:"R\xE9glages",snapshot_actions:"Actions",snapshot_compare:"Comparer",snapshot_delete:"Supprimer",snapshot_delete_confirm:"Supprimer d\xE9finitivement",snapshot_comparing:"{name} compar\xE9 \xE0",snapshot_with:"Compar\xE9 \xE0",snapshot_now:"maintenant",snapshot_now_column:"Maintenant",snapshot_now_hint:"Maintenant : les valeurs lues par le panneau, telles que ses tableaux les montrent.",snapshot_differences:"{n} r\xE9glages diff\xE8rent.",snapshot_differences_one:"1 r\xE9glage diff\xE8re.",snapshot_same:"Aucun r\xE9glage ne diff\xE8re parmi ceux lus des deux c\xF4t\xE9s.",snapshot_absent:"absent",snapshot_too_many:"{max} instantan\xE9s sont gard\xE9s : supprimez-en un avant d'en prendre un autre.",snapshot_not_found:"Cet instantan\xE9 n'existe plus : il a \xE9t\xE9 supprim\xE9 entre-temps.",spark_title:"Derni\xE8res 24 heures : de {min} \xE0 {max}. Ouvrir l'historique."},de:{title:"Weishaupt",installation:"Anlage",devices:"Ger\xE4te",definitions:"Definitionen",programs:"Zeitprogramme",loading:"Wird geladen\u2026",no_installation:"Es ist keine Weishaupt-Anlage geladen.",unavailable:"ebusd antwortet nicht: Die angezeigten Werte sind die zuletzt gelesenen.",value:"Wert",name:"Name",age:"Gelesen",range:"Bereich",write:"Schreiben",entity:"Entit\xE4t",open:"\xD6ffnen",comfort:"Komfort",regulation:"Regelung",read_only:"nur lesbar",not_loaded:"von ebusd nicht geladen",not_listened:"nicht gelesen: keine aktivierte Entit\xE4t",waiting:"wartet auf den ersten Lesevorgang",not_available:"nicht verf\xFCgbar",seconds_ago:"vor {n} s",minutes_ago:"vor {n} min",hours_ago:"vor {n} h",days_ago:"vor {n} Tg.",passive:"vom Ger\xE4t gesendet",clock_offset:"Uhrzeit-Master",clock_line:"{label}: {text}",clock_ahead:"{n} s vor",clock_behind:"{n} s nach",clock_on_time:"p\xFCnktlich",software:"Software",hardware:"Hardware",address:"Busadresse",in_use:"Genutzt",source_bundled:"mit der Integration geliefert",source_file:"Datei neben der Konfiguration: {file}",refused:"Nicht genutzte Dateien",mismatches:"Abweichungen gegen\xFCber ebusd",named_from_metadata:"Nach den Definitionen benannte Entit\xE4ten",not_named:"Entit\xE4ten, die auf einen Namen warten",messages:"Nachrichten",usable:"{usable} von {messages} von ebusd wie beschrieben geladen",writes:"Schreiben",writes_off:"in den Optionen deaktiviert",switch_on:"Schalter ein",switch_off:"Schalter aus",capability:"Laufzeit-Pr\xFCfsumme: {value}",mode_follow:"folgt dem laufenden ebusd ({n} bekannt)",mode_pinned:"fest gew\xE4hlt ({n} bekannt)",per_hour:"{n} von {max} in dieser Stunde",ebusd:"ebusd",unknown_addresses:"Antwortende Adressen, die keine Definition kennt",none:"keine",day_unread:"noch nicht gelesen",day_none:"kein Zeitbereich",editable:"\xE4nderbar \xFCber seine Programmtag-Entit\xE4ten",not_editable:"nur lesbar: auf diesem Ger\xE4t nicht als beschreibbar nachgewiesen",not_read_program:"von ebusd nicht geladen",program_not_listened:"von keiner aktivierten Entit\xE4t gelesen: Lesen Sie es jetzt einmal, oder aktivieren Sie den Programmsensor, um es aktuell zu halten",write_hint:"\xC4ndern Sie eine Einstellung mit ihrer Schaltfl\xE4che \xC4ndern (der Schreibschalter muss eingeschaltet sein). Komfort: sofort geschrieben und zur\xFCckgelesen; Regelung: nach einer Best\xE4tigung in diesem Panel. \xD6ffnen zeigt die Entit\xE4t.",description:"Beschreibung",no_sensor:"kein Sensor",kept:"von vor dem Neuladen \xFCbernommen, wird bald neu gelesen",through:"\xFCber {circuit}",read_now:"Jetzt lesen",read_cost:"{n} Anfragen an den Bus, etwa {s} s, einmalig",read_queued:"{n} Anfragen in der Warteschlange; das Raster f\xFCllt sich, sobald sie beantwortet werden",readable:"{usable} von {readable} lesbaren Nachrichten von ebusd wie beschrieben geladen",not_usable:"Nicht gelesene Nachrichten",reason_write_only:"nur schreibbar",reason_device_absent:"Ger\xE4t nicht auf dem Bus",absent_circuit:"{circuit}: {n} Nachrichten, Ger\xE4t nicht auf dem Bus",reason_mismatch:"nicht wie beschrieben geladen",reason_superseded:"durch die ger\xE4teeigene Nachricht dekodiert",reason_other:"nicht gelesen",disabled:"deaktiviert",reloading:"Die Integration wurde neu geladen: wird erneut geladen\u2026",read_only_settings:"Nur lesbar belassene Einstellungen",edit:"\xC4ndern",write_now:"Schreiben",cancel:"Abbrechen",confirm:"In den Regler schreiben",confirm_clock:"Uhrzeit senden",confirm_title:"Best\xE4tigen: {setting} \u2014 {device}",current:"Aktueller Wert",new_value:"Neuer Wert",allowed:"Zul\xE4ssig",path:"Geschrieben an Busadresse {address}, Register {register}, von Quelladresse {source} ({source_text}). Direkt danach zur\xFCckgelesen.",path_short:"Busadresse {address}, Register {register}, von {source}",regulation_note:"Diese Einstellung \xE4ndert, wie die Heizung geregelt wird: Sie wird nach Ihrer Best\xE4tigung geschrieben.",comfort_note:"Komforteinstellung: sofort geschrieben und zur\xFCckgelesen.",writing:"Wird geschrieben\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Nicht geschrieben: {message}",not_offered_writes_disabled:"das Schreiben ist in den Optionen nicht aktiviert",not_offered:"auf dieser Anlage nicht angeboten: {reason}",switch_off_hint:"Der Schreibschalter ist aus: Schalten Sie ihn ein, um zu schreiben.",edit_days:"Bearbeiten",write_days:"Ge\xE4nderte Tage schreiben",discard:"\xC4nderungen verwerfen",copy_to:"Kopieren nach",copy:"Kopieren",cost:"{days} Tage ge\xE4ndert: bis zu {writes} Schreibvorg\xE4nge (nur ge\xE4nderte Heizphasen bzw. Zeitfenster werden geschrieben); {used} von {max} in dieser Stunde",cost_one:"1 Tag ge\xE4ndert: bis zu {writes} Schreibvorg\xE4nge (nur ge\xE4nderte Heizphasen bzw. Zeitfenster werden geschrieben); {used} von {max} in dieser Stunde",interrupted:"keine Antwort von Home Assistant (Verbindung unterbrochen): Der Schreibvorgang wurde m\xF6glicherweise gesendet oder nicht; pr\xFCfen Sie den zur\xFCckgelesenen Wert",drag_hint:"Geben Sie die Zeitbereiche ein, oder ziehen Sie auf dem Balken, um einen in Viertelstunden hinzuzuf\xFCgen; ein Klick auf einen Zeitbereich entfernt ihn.",day_format:"HH:MM-HH:MM verwenden, bis zu drei Zeitbereiche, oder -",day_quarter:"Zeiten m\xFCssen Viertelstunden sein, von 00:00 bis 24:00",day_order:"ein Zeitbereich muss nach seinem Beginn enden",day_too_many:"h\xF6chstens drei Zeitbereiche",day_overlap:"Zeitbereiche d\xFCrfen sich nicht \xFCberschneiden",set_clock:"Uhr stellen",clock_confirm:"Sendet die Uhrzeit von Home Assistant bei Sekunde 00 der n\xE4chsten Minute ({send_at}) an Busadresse fe von Quelladresse 31. Ist der Bus nicht innerhalb von {late} s nach Sekunde 00 frei, wird nichts gesendet.",clock_sent:"{requested} gesendet ({frame}): {result}",clock_current:"Uhrzeit-Master jetzt: {current}",col_device:"Ger\xE4t",col_menu:"Men\xFC",col_label:"Einstellung",col_value:"Wert",col_unit:"Einheit",col_range:"Bereich (Schrittweite) oder Auswahl",col_writable:"Beschreibbar",col_code:"Herstellercode",col_scheme:"Code-Schema",code:"Code",code_title:"{scheme}, Dokument {document}",sort_by_code:"Nach Herstellercode sortieren",report_codes:"Herstellercodes: {schemes}.",report:"Druckbarer Bericht",export_csv:"CSV exportieren",report_title:"Einstellungen der Anlage",report_subtitle:"{date} \xB7 Definitionen {version} \xB7 gelesen von der Weishaupt-Integration von Home Assistant",report_no_factory:"Werkseinstellungen: Die Definitionen enthalten sie noch nicht. Ein leerer Wert wurde beim Erstellen des Berichts nicht gelesen.",report_blocked:"Der Browser hat das Berichtsfenster blockiert: Erlauben Sie Pop-ups f\xFCr Home Assistant und versuchen Sie es erneut.",faults:"Fehler",fault_history:"Fehlerspeicher",fault_counters:"Fehlerz\xE4hler",fault_log:"Fehlerhistorie des Kaskadenmanagers (ausgew\xE4hlter Eintrag)",fault_code:"Code",fault_text:"Text",fault_slot:"Speicherplatz",fault_values:"Mit ihm gespeicherte Werte",fault_number:"Fehlernummer",fault_count:"Anzahl",fault_none:"kein Fehler gespeichert",fault_unordered:"Reihenfolge unbekannt: Der Zeiger auf den letzten Eintrag wird nicht gelesen.",fault_no_time:"Der Kessel speichert zu einem Eintrag keine Uhrzeit.",fault_log_fields:"Eintrag {id}: Code {code}, Fehlerart {type}, Fehlerquelle {device}, {time}",fault_log_hint:"Die Bedieneinheit des Kaskadenmanagers w\xE4hlt den angezeigten Eintrag aus; einen anderen auszuw\xE4hlen ist ein Schreibvorgang, den das Panel nicht ausf\xFChrt.",faults_unread:"{n} dieser Nachrichten werden von keiner aktivierten Entit\xE4t gelesen.",faults_read_once:"Einmal auf Anforderung gelesen: nicht aktuell gehalten, solange ihre Entit\xE4ten nicht aktiviert sind.",read_nothing:"Nichts anzufragen: Diese Nachrichten werden bereits von aktivierten Entit\xE4ten gelesen oder warten.",card_name:"Weishaupt-Zeitprogramm",card_description:"Das Wochenraster eines Zeitprogramms eines Weishaupt-Reglers.",card_no_entity:"W\xE4hlen Sie in den Einstellungen der Karte einen Programmsensor der Weishaupt-Integration.",card_missing:"{entity} existiert nicht oder ist deaktiviert: Aktivieren Sie sie unter Einstellungen \u2192 Entit\xE4ten (Programmsensoren werden deaktiviert angelegt).",card_unavailable:"{entity} ist nicht verf\xFCgbar: ebusd oder der Regler antwortet nicht.",card_unread:"noch nicht gelesen",card_editor_entity:"Programmsensor",card_editor_title:"Titel (optional)",card_editor_today:"Heute markieren",card_editor_hint:"Programmsensoren werden deaktiviert angelegt: Ein hier nicht aufgef\xFChrtes Programm wird unter Einstellungen \u2192 Entit\xE4ten aktiviert.",card_edit:"Bearbeiten",card_edited_on:"Aus dem Speicher von {device} gelesen: \xC4ndern Sie dieses Programm dort.",edited_on_program:"Aus dem Speicher von {device} gelesen: \xC4ndern Sie {program} von {device}; eine hier gesendete \xC4nderung w\xFCrde quittiert und ginge verloren.",edited_on_setting:"von {device} gef\xFChrt: dort zu \xE4ndern",stored_only_badge:"nur gespeichert",stored_only_note:"Nur in diesem Ger\xE4t gespeichert: von der Anlage nicht befolgt (Warmwasser folgt dem Kaskadenmanager).",card_type_hint:"Geben Sie bis zu drei Zeitbereiche pro Tag ein, HH:MM-HH:MM, oder - f\xFCr keinen; nur ge\xE4nderte Tage werden geschrieben.",card_edit_admin:"Tage werden von Administratoren ge\xE4ndert, hier oder im Weishaupt-Panel.",card_not_writable:"Dieses Programm ist auf seinem Ger\xE4t nicht als beschreibbar nachgewiesen: nur lesbar.",card_writing_day:"{day}: wird geschrieben\u2026",card_written_day:"{day}: geschrieben und zur\xFCckgelesen",card_failed_day:"{day}: nicht geschrieben: {message}",card_no_switch:"Das Schreiben ist in den Optionen der Integration nicht aktiviert.",read_queued_one:"1 Anfrage in der Warteschlange (etwa {s} s).",read_queued_n:"{n} Anfragen in der Warteschlange (etwa {s} s).",read_after_first_pass:"Sie kommen nach dem ersten Durchlauf, der auf einen Start folgt: {n} Lesevorg\xE4nge noch ausstehend, {wait}.",read_after_queue:"Sie kommen nach {n} bereits ausstehenden Lesevorg\xE4ngen, {wait}.",about_s:"etwa {n} s",about_min:"etwa {n} min",read_scope_menu:"Dieses Men\xFC einmal lesen",read_scope_device:"Dieses Ger\xE4t einmal lesen",read_scope_all:"Alles einmal lesen",read_scope_hint:"Zeilen, die keine aktivierte Entit\xE4t mitliest, werden einmal gelesen, im Takt des Busses, nach dem, worauf die Entit\xE4ten warten.",read_price_one:"1 Anfrage, {time}.",read_price_n:"{n} Anfragen, {time}.",read_start:"Starten",read_stop:"Stoppen",dismiss:"Schlie\xDFen",job_running:"Lesen: {done} von {total} angefragt, {read} mit Wert.",job_done:"Einmal gelesen: {read} von {total} mit Wert. Nicht aktuell gehalten: Lesen Sie eine Zeile mit, um sie aktuell zu halten.",job_stopped:"Gestoppt: {done} von {total} angefragt, {stopped} zur\xFCckgezogen.",job_reload:"Die Integration wurde neu geladen: Die noch nicht angefragten Lesevorg\xE4nge wurden verworfen.",read_once:"einmal gelesen",follow:"Mitlesen",follow_all:"Alle mitlesen",follow_none:"Keine mitlesen",follow_blocked:"von ihrem Ger\xE4t deaktiviert",follow_pending:"{n} \xC4nderungen anzuwenden: {enable} mitlesen, {disable} nicht mehr mitlesen.",follow_reload:"Home Assistant l\xE4dt die Integration etwa {s} s nach dem Aktivieren einer Entit\xE4t neu: Das Panel l\xE4dt mit ihr neu, und laufende Lesevorg\xE4nge werden gestoppt.",follow_defaults_off:"{n} davon werden standardm\xE4\xDFig mitgelesen (Live-Werte, Zust\xE4nde, Z\xE4hler): Deaktiviert werden sie nicht mehr gelesen, ihr Verlauf endet, und Dashboards oder Automationen, die sie verwenden, finden sie nicht mehr.",follow_apply:"Anwenden",follow_discard:"Verwerfen",follow_done:"{enabled} aktiviert, {disabled} deaktiviert.",follow_reload_soon:"Home Assistant l\xE4dt die Integration in etwa {s} s neu.",follow_refused:"{n} nicht ge\xE4ndert: von ihrem Ger\xE4t oder Konfigurationseintrag deaktiviert oder nicht von dieser Integration.",writes_pill_on:"Schreiben: ein ({n}/{max})",writes_pill_off:"Schreiben: gesperrt",open_switch:"Schreibschalter \xF6ffnen",items_count:"{n} Elemente",items_count_one:"1 Element",fault_hide_zero:"Nullz\xE4hler ausblenden ({n})",fault_all_zero:"Alle gelesenen Z\xE4hler stehen auf 0.",copy_all:"jeden Tag",copy_weekdays:"Montag \u2013 Freitag",copy_weekend:"Samstag, Sonntag",search_placeholder:"Einstellungen, Sensoren, Codes, Schl\xFCssel suchen\u2026",search_clear:"Leeren",filter_all:"Alle",filter_writable:"Beschreibbar",filter_followed:"Mitgelesen",filter_unread:"Ungelesen",search_results:"{n} passende Zeilen",search_results_one:"1 passende Zeile",search_empty:"Keine Zeile passt zu dieser Suche.",bar_remove_hint:"{range} \u2014 zum Entfernen klicken",clear_day:"Leeren",follow_details:"Details anzeigen ({n})",overview:"\xDCbersicht",ov_title:"Anlagen\xFCbersicht",ov_hint:"Die Werte der Entit\xE4ten wie zuletzt gelesen: Es wird nichts vom Bus angefragt.",ov_boiler:"Kessel {n}",ov_oil_boiler:"\xD6l-Brennwertkessel",ov_system:"System",ov_hot_water:"Warmwasser",ov_circuit:"Heizkreis",ov_room:"Fernbedienstation",ov_empty:"Kein Wert der \xDCbersicht wird gelesen: Aktivieren Sie die Entit\xE4ten der Kessel, des Kaskadenmanagers und der Heizkreise.",ov_faults:"Anstehende Fehler",ov_no_fault:"Kein Fehler steht an.",ov_fault_bit:"Fehler gemeldet",ov_definitions:"Definitionen {version}",fault_banner:"Fehler an {device}: {fault}",fault_banner_more:"und {n} weitere",fault_banner_open:"Fehlertabellen",fault_banner_value:"Wert anzeigen",inst_card_name:"Weishaupt-Anlage",inst_card_description:"Die Kessel, das System, Warmwasser, Heizkreise und anstehende Fehler auf einen Blick, nur lesend.",inst_card_empty:"Es wird kein Wert der Weishaupt-Integration angezeigt: Ihre Entit\xE4ten sind deaktiviert oder nicht geladen.",inst_card_sections:"Angezeigte Felder",inst_card_faults:"Anstehende Fehler",journal:"Schreibjournal",journal_hint:"Jede von Home Assistant angeforderte \xC4nderung, \xFCber Neustarts hinweg aufbewahrt (die neuesten {n}). Es wird nichts vom Bus angefragt.",journal_empty:"Noch keine \xC4nderung geschrieben.",journal_time:"Zeit",journal_user:"Benutzer",journal_what:"Einstellung",journal_change:"Vorher \u2192 nachher",journal_read_back:"Zur\xFCckgelesen",journal_result:"Ergebnis",journal_frames:"Telegramme",journal_refresh:"Aktualisieren",copy_program:"In ein anderes Programm kopieren",copy_program_to:"Diese Woche kopieren nach",copy_before:"Jetzt",copy_after:"Nach dem Kopieren",copy_same:"unver\xE4ndert",copy_nothing:"Die beiden Programme sind bereits gleich: nichts zu schreiben.",copy_over_limit:"Dieses Kopieren kann {writes} Schreibvorg\xE4nge erfordern, und {left} von {max} sind in dieser Stunde \xFCbrig: Es wird nichts geschrieben. Versuchen Sie es sp\xE4ter erneut, oder kopieren Sie weniger Tage, indem Sie das Programm bearbeiten.",copy_write:"{n} Tage schreiben",copy_write_one:"1 Tag schreiben",snapshots:"Momentaufnahmen der Einstellungen",snapshots_hint:"Eine Momentaufnahme bewahrt die Einstellungen wie jetzt gelesen ({read} von {total} gelesen), um sie sp\xE4ter mit der Anlage oder einer anderen Momentaufnahme zu vergleichen. Eine nicht gelesene Einstellung ist nicht darin enthalten: Lesen Sie die Ger\xE4te zuerst einmal f\xFCr eine vollst\xE4ndige Momentaufnahme. Es wird nichts vom Bus angefragt.",snapshot_name:"Name",snapshot_take:"Momentaufnahme von {n} Einstellungen erstellen",snapshots_empty:"Noch keine Momentaufnahme.",snapshot_count:"Einstellungen",snapshot_actions:"Aktionen",snapshot_compare:"Vergleichen",snapshot_delete:"L\xF6schen",snapshot_delete_confirm:"Endg\xFCltig l\xF6schen",snapshot_comparing:"{name} verglichen mit",snapshot_with:"Verglichen mit",snapshot_now:"jetzt",snapshot_now_column:"Jetzt",snapshot_now_hint:"Jetzt: die Werte, die das Panel gelesen hat, wie in seinen Tabellen angezeigt.",snapshot_differences:"{n} Einstellungen weichen ab.",snapshot_differences_one:"1 Einstellung weicht ab.",snapshot_same:"Keine Einstellung weicht ab unter denen, die in beiden gelesen wurden.",snapshot_absent:"nicht enthalten",snapshot_too_many:"Es werden {max} Momentaufnahmen aufbewahrt: L\xF6schen Sie eine, bevor Sie eine weitere erstellen.",snapshot_not_found:"Diese Momentaufnahme existiert nicht mehr: Sie wurde inzwischen gel\xF6scht.",spark_title:"Letzte 24 Stunden: {min} bis {max}. Verlauf \xF6ffnen."},nl:{title:"Weishaupt",installation:"Installatie",devices:"Apparaten",definitions:"Definities",programs:"Tijdprogramma's",loading:"Laden\u2026",no_installation:"Er is geen Weishaupt-installatie geladen.",unavailable:"ebusd antwoordt niet: de getoonde waarden zijn de laatst gelezen waarden.",value:"Waarde",name:"Naam",age:"Gelezen",range:"Bereik",write:"Schrijven",entity:"Entiteit",open:"Openen",comfort:"comfort",regulation:"regeling",read_only:"alleen lezen",not_loaded:"niet geladen door ebusd",not_listened:"niet gelezen: geen ingeschakelde entiteit",waiting:"wacht op de eerste lezing",not_available:"niet beschikbaar",seconds_ago:"{n} s geleden",minutes_ago:"{n} min geleden",hours_ago:"{n} u geleden",days_ago:"{n} d geleden",passive:"verzonden door het apparaat",clock_offset:"Klokmaster",clock_line:"{label}: {text}",clock_ahead:"{n} s voor",clock_behind:"{n} s achter",clock_on_time:"op tijd",software:"Software",hardware:"Hardware",address:"Busadres",in_use:"In gebruik",source_bundled:"meegeleverd met de integratie",source_file:"bestand naast de configuratie: {file}",refused:"Niet gebruikte bestanden",mismatches:"Verschillen met ebusd",named_from_metadata:"Entiteiten benoemd volgens de definities",not_named:"Entiteiten die op een naam wachten",messages:"Berichten",usable:"{usable} van {messages} door ebusd geladen zoals beschreven",writes:"Schrijven",writes_off:"uitgeschakeld in de opties",switch_on:"schakelaar aan",switch_off:"schakelaar uit",capability:"runtime-checksum: {value}",mode_follow:"volgt de draaiende ebusd ({n} bekend)",mode_pinned:"vastgezet ({n} bekend)",per_hour:"{n} van {max} dit uur",ebusd:"ebusd",unknown_addresses:"Antwoordende adressen die geen enkele definitie kent",none:"geen",day_unread:"nog niet gelezen",day_none:"geen tijdvak",editable:"wijzigbaar via de entiteiten van zijn programmadagen",not_editable:"alleen lezen: niet bewezen beschrijfbaar op dit apparaat",not_read_program:"niet geladen door ebusd",program_not_listened:"door geen enkele ingeschakelde entiteit gelezen: lees het nu \xE9\xE9n keer, of schakel de programmasensor in om het actueel te houden",write_hint:"Wijzig een instelling met haar knop Wijzigen (de schrijfschakelaar moet aan staan). Comfort: meteen geschreven en teruggelezen; regeling: na een bevestiging in dit paneel. Openen toont de entiteit.",description:"Beschrijving",no_sensor:"geen sensor",kept:"behouden van v\xF3\xF3r de herlading, wordt binnenkort opnieuw gelezen",through:"via {circuit}",read_now:"Nu lezen",read_cost:"{n} aanvragen naar de bus, ongeveer {s} s, \xE9\xE9n keer",read_queued:"{n} aanvragen in de wachtrij; het raster vult zich naarmate ze beantwoord worden",readable:"{usable} van {readable} leesbare berichten door ebusd geladen zoals beschreven",not_usable:"Niet gelezen berichten",reason_write_only:"alleen schrijven",reason_device_absent:"apparaat niet op de bus",absent_circuit:"{circuit}: {n} berichten, apparaat niet op de bus",reason_mismatch:"niet geladen zoals beschreven",reason_superseded:"gedecodeerd door het eigen bericht van het apparaat",reason_other:"niet gelezen",disabled:"uitgeschakeld",reloading:"De integratie werd herladen: opnieuw laden\u2026",read_only_settings:"Instellingen die alleen leesbaar blijven",edit:"Wijzigen",write_now:"Schrijven",cancel:"Annuleren",confirm:"Naar de regelaar schrijven",confirm_clock:"De tijd versturen",confirm_title:"Bevestigen: {setting} \u2014 {device}",current:"Huidige waarde",new_value:"Nieuwe waarde",allowed:"Toegelaten",path:"Geschreven naar busadres {address}, register {register}, vanaf bronadres {source} ({source_text}). Direct daarna teruggelezen.",path_short:"busadres {address}, register {register}, vanaf {source}",regulation_note:"Deze instelling wijzigt hoe de verwarming geregeld wordt: ze wordt geschreven na uw bevestiging.",comfort_note:"Comfortinstelling: meteen geschreven en teruggelezen.",writing:"Schrijven\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Niet geschreven: {message}",not_offered_writes_disabled:"schrijven is niet ingeschakeld in de opties",not_offered:"niet aangeboden op deze installatie: {reason}",switch_off_hint:"De schrijfschakelaar staat uit: zet hem aan om te schrijven.",edit_days:"Bewerken",write_days:"De gewijzigde dagen schrijven",discard:"Wijzigingen verwerpen",copy_to:"Kopi\xEBren naar",copy:"Kopi\xEBren",cost:"{days} dagen gewijzigd: tot {writes} schrijfbewerkingen (alleen gewijzigde tijdvensters worden geschreven); {used} van {max} dit uur",cost_one:"1 dag gewijzigd: tot {writes} schrijfbewerkingen (alleen gewijzigde tijdvensters worden geschreven); {used} van {max} dit uur",interrupted:"geen antwoord van Home Assistant (verbinding onderbroken): de schrijfbewerking is misschien wel, misschien niet verstuurd; controleer de teruggelezen waarde",drag_hint:"Typ de tijdvakken, of sleep over de balk om er een toe te voegen in kwartieren; een klik op een tijdvak verwijdert het.",day_format:"gebruik HH:MM-HH:MM, tot drie tijdvakken, of -",day_quarter:"tijden moeten kwartieren zijn, van 00:00 tot 24:00",day_order:"een tijdvak moet na zijn begin eindigen",day_too_many:"hoogstens drie tijdvakken",day_overlap:"tijdvakken mogen niet overlappen",set_clock:"De klok instellen",clock_confirm:"Zal de tijd van Home Assistant versturen op seconde 00 van de volgende minuut ({send_at}), naar busadres fe vanaf bronadres 31. Als de bus niet binnen {late} s na seconde 00 vrij is, wordt er niets verstuurd.",clock_sent:"{requested} verstuurd ({frame}): {result}",clock_current:"Klokmaster nu: {current}",col_device:"Apparaat",col_menu:"Menu",col_label:"Instelling",col_value:"Waarde",col_unit:"Eenheid",col_range:"Bereik (stap) of keuzes",col_writable:"Beschrijfbaar",col_code:"Fabrikantcode",col_scheme:"Codeschema",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Sorteren op fabrikantcode",report_codes:"Fabrikantcodes: {schemes}.",report:"Afdrukbaar rapport",export_csv:"CSV exporteren",report_title:"Instellingen van de installatie",report_subtitle:"{date} \xB7 definities {version} \xB7 gelezen door de Weishaupt-integratie van Home Assistant",report_no_factory:"Fabriekswaarden: de definities bevatten ze nog niet. Een lege waarde werd niet gelezen toen het rapport werd opgesteld.",report_blocked:"De browser heeft het rapportvenster geblokkeerd: sta pop-ups toe voor Home Assistant en probeer het opnieuw.",faults:"Fouten",fault_history:"Foutgeheugen",fault_counters:"Foutentellers",fault_log:"Foutenhistoriek van de cascademanager (geselecteerde vermelding)",fault_code:"Code",fault_text:"Tekst",fault_slot:"Plaats",fault_values:"Waarden die ermee opgeslagen zijn",fault_number:"Fout",fault_count:"Aantal",fault_none:"geen fout opgeslagen",fault_unordered:"Volgorde onbekend: de schrijfwijzer naar de laatste vermelding wordt niet gelezen.",fault_no_time:"De ketel slaat bij een vermelding geen tijd op.",fault_log_fields:"Vermelding {id}: code {code}, type {type}, foutbron {device}, {time}",fault_log_hint:"De bedieningseenheid van de cascademanager selecteert de getoonde vermelding; een andere selecteren is een schrijfbewerking, die het paneel niet uitvoert.",faults_unread:"{n} van deze berichten worden door geen enkele ingeschakelde entiteit gelezen.",faults_read_once:"E\xE9n keer op aanvraag gelezen: niet actueel gehouden tenzij hun entiteiten ingeschakeld zijn.",read_nothing:"Niets aan te vragen: deze berichten worden al gelezen door ingeschakelde entiteiten of staan in de wachtrij.",card_name:"Weishaupt-tijdprogramma",card_description:"Het weekraster van \xE9\xE9n tijdprogramma van een Weishaupt-regelaar.",card_no_entity:"Kies een programmasensor van de Weishaupt-integratie in de instellingen van de kaart.",card_missing:"{entity} bestaat niet, of is uitgeschakeld: schakel het in via Instellingen \u2192 Entiteiten (programmasensoren worden uitgeschakeld aangemaakt).",card_unavailable:"{entity} is niet beschikbaar: ebusd of de regelaar antwoordt niet.",card_unread:"nog niet gelezen",card_editor_entity:"Programmasensor",card_editor_title:"Titel (optioneel)",card_editor_today:"Vandaag markeren",card_editor_hint:"Programmasensoren worden uitgeschakeld aangemaakt: een programma dat hier niet vermeld staat, schakelt u in via Instellingen \u2192 Entiteiten.",card_edit:"Bewerken",card_edited_on:"Gelezen uit het geheugen van {device}: wijzig dit programma daar.",edited_on_program:"Gelezen uit het geheugen van {device}: wijzig {program} van {device}; een wijziging die hierheen gestuurd wordt, zou bevestigd worden en verloren gaan.",edited_on_setting:"bijgehouden door {device}: daar wijzigen",stored_only_badge:"alleen opgeslagen",stored_only_note:"Alleen in dit apparaat opgeslagen: niet gevolgd door de installatie (warm water volgt de cascademanager).",card_type_hint:"Typ tot drie tijdvakken per dag, HH:MM-HH:MM, of - voor geen; alleen gewijzigde dagen worden geschreven.",card_edit_admin:"Dagen worden gewijzigd door beheerders, hier of in het Weishaupt-paneel.",card_not_writable:"Dit programma is op zijn apparaat niet bewezen beschrijfbaar: alleen lezen.",card_writing_day:"{day}: schrijven\u2026",card_written_day:"{day}: geschreven en teruggelezen",card_failed_day:"{day}: niet geschreven: {message}",card_no_switch:"Schrijven is niet ingeschakeld in de opties van de integratie.",read_queued_one:"1 aanvraag in de wachtrij (ongeveer {s} s).",read_queued_n:"{n} aanvragen in de wachtrij (ongeveer {s} s).",read_after_first_pass:"Ze komen na de eerste ronde die op een start volgt: nog {n} lezingen te gaan, {wait}.",read_after_queue:"Ze komen na {n} lezingen die al te gaan zijn, {wait}.",about_s:"ongeveer {n} s",about_min:"ongeveer {n} min",read_scope_menu:"Dit menu \xE9\xE9n keer lezen",read_scope_device:"Dit apparaat \xE9\xE9n keer lezen",read_scope_all:"Alles \xE9\xE9n keer lezen",read_scope_hint:"Rijen die geen enkele ingeschakelde entiteit volgt, worden \xE9\xE9n keer gelezen, op het tempo van de bus, na wat de entiteiten verwachten.",read_price_one:"1 aanvraag, {time}.",read_price_n:"{n} aanvragen, {time}.",read_start:"Starten",read_stop:"Stoppen",dismiss:"Sluiten",job_running:"Bezig met lezen: {done} van {total} aangevraagd, {read} met een waarde.",job_done:"E\xE9n keer gelezen: {read} van {total} met een waarde. Niet actueel gehouden: volg een rij om ze bij te houden.",job_stopped:"Gestopt: {done} van {total} aangevraagd, {stopped} ingetrokken.",job_reload:"De integratie werd herladen: de nog niet aangevraagde lezingen zijn vervallen.",read_once:"\xE9\xE9n keer gelezen",follow:"Volgen",follow_all:"Alles volgen",follow_none:"Niets volgen",follow_blocked:"uitgeschakeld door zijn apparaat",follow_pending:"{n} wijzigingen toe te passen: {enable} te volgen, {disable} niet meer te volgen.",follow_reload:"Home Assistant herlaadt de integratie ongeveer {s} s nadat een entiteit is ingeschakeld: het paneel herlaadt mee, en lopende lezingen stoppen.",follow_defaults_off:"{n} ervan worden standaard gevolgd (actuele waarden, toestanden, tellers): uitgeschakeld worden ze niet meer gelezen, stopt hun geschiedenis, en vinden dashboards of automatiseringen die ze gebruiken ze niet meer.",follow_apply:"Toepassen",follow_discard:"Verwerpen",follow_done:"{enabled} ingeschakeld, {disabled} uitgeschakeld.",follow_reload_soon:"Home Assistant herlaadt de integratie over ongeveer {s} s.",follow_refused:"{n} niet gewijzigd: uitgeschakeld door hun apparaat of configuratie-item, of niet van deze integratie.",writes_pill_on:"Schrijven: aan ({n}/{max})",writes_pill_off:"Schrijven: vergrendeld",open_switch:"Schrijfschakelaar openen",items_count:"{n} items",items_count_one:"1 item",fault_hide_zero:"Tellers op nul verbergen ({n})",fault_all_zero:"Alle gelezen tellers staan op 0.",copy_all:"elke dag",copy_weekdays:"maandag \u2013 vrijdag",copy_weekend:"zaterdag, zondag",search_placeholder:"Instellingen, sensoren, codes, sleutels zoeken\u2026",search_clear:"Wissen",filter_all:"Alle",filter_writable:"Beschrijfbaar",filter_followed:"Gevolgd",filter_unread:"Niet gelezen",search_results:"{n} overeenkomende rijen",search_results_one:"1 overeenkomende rij",search_empty:"Geen enkele rij komt overeen met deze zoekopdracht.",bar_remove_hint:"{range} \u2014 klik om te verwijderen",clear_day:"Wissen",follow_details:"Details tonen ({n})",overview:"Overzicht",ov_title:"Overzicht van de installatie",ov_hint:"De waarden van de entiteiten zoals laatst gelezen: er wordt niets aan de bus gevraagd.",ov_boiler:"Ketel {n}",ov_oil_boiler:"Stookoliecondensatieketel",ov_system:"Systeem",ov_hot_water:"Warm water",ov_circuit:"Stookkring",ov_room:"Afstandsbedieningseenheid",ov_empty:"Geen enkele waarde van het overzicht wordt gelezen: schakel de entiteiten van de ketels, de cascademanager en de stookkringen in.",ov_faults:"Actieve fouten",ov_no_fault:"Geen actieve fout.",ov_fault_bit:"fout gemeld",ov_definitions:"Definities {version}",fault_banner:"Fout op {device}: {fault}",fault_banner_more:"en nog {n}",fault_banner_open:"Fouttabellen",fault_banner_value:"De waarde tonen",inst_card_name:"Weishaupt-installatie",inst_card_description:"De ketels, het systeem, warm water, stookkringen en actieve fouten in \xE9\xE9n oogopslag, alleen lezen.",inst_card_empty:"Er wordt geen waarde van de Weishaupt-integratie getoond: haar entiteiten zijn uitgeschakeld of niet geladen.",inst_card_sections:"Getoonde vakken",inst_card_faults:"Actieve fouten",journal:"Schrijflogboek",journal_hint:"Elke wijziging die vanuit Home Assistant gevraagd werd, bewaard over herstarts heen (de {n} nieuwste). Er wordt niets aan de bus gevraagd.",journal_empty:"Nog geen wijziging geschreven.",journal_time:"Tijd",journal_user:"Gebruiker",journal_what:"Instelling",journal_change:"Voor \u2192 na",journal_read_back:"Teruggelezen",journal_result:"Resultaat",journal_frames:"Telegrammen",journal_refresh:"Vernieuwen",copy_program:"Naar een ander programma kopi\xEBren",copy_program_to:"Deze week kopi\xEBren naar",copy_before:"Nu",copy_after:"Na het kopi\xEBren",copy_same:"ongewijzigd",copy_nothing:"De twee programma's zijn al gelijk: niets te schrijven.",copy_over_limit:"Deze kopie kan {writes} schrijfbewerkingen vergen en er blijven er {left} van {max} over dit uur: er wordt niets geschreven. Probeer het later opnieuw, of kopieer minder dagen door het programma te bewerken.",copy_write:"{n} dagen schrijven",copy_write_one:"1 dag schrijven",snapshots:"Momentopnamen van de instellingen",snapshots_hint:"Een momentopname bewaart de instellingen zoals ze nu gelezen zijn ({read} van {total} gelezen), om ze later te vergelijken met de installatie of een andere momentopname. Een niet gelezen instelling zit er niet in: lees de apparaten eerst \xE9\xE9n keer voor een volledige momentopname. Er wordt niets aan de bus gevraagd.",snapshot_name:"Naam",snapshot_take:"Een momentopname van {n} instellingen maken",snapshots_empty:"Nog geen momentopname.",snapshot_count:"Instellingen",snapshot_actions:"Acties",snapshot_compare:"Vergelijken",snapshot_delete:"Verwijderen",snapshot_delete_confirm:"Definitief verwijderen",snapshot_comparing:"{name} vergeleken met",snapshot_with:"Vergeleken met",snapshot_now:"nu",snapshot_now_column:"Nu",snapshot_now_hint:"Nu: de waarden die het paneel gelezen heeft, zoals getoond in zijn tabellen.",snapshot_differences:"{n} instellingen verschillen.",snapshot_differences_one:"1 instelling verschilt.",snapshot_same:"Geen enkele instelling verschilt onder die welke in beide gelezen zijn.",snapshot_absent:"zit er niet in",snapshot_too_many:"Er worden {max} momentopnamen bewaard: verwijder er een voordat u een nieuwe maakt.",snapshot_not_found:"Deze momentopname bestaat niet meer: ze werd intussen verwijderd.",spark_title:"Laatste 24 uur: {min} tot {max}. De geschiedenis openen."}},x={en:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],fr:["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"],de:["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],nl:["Maandag","Dinsdag","Woensdag","Donderdag","Vrijdag","Zaterdag","Zondag"]},pt={en:"en-GB",fr:"fr-FR",de:"de-DE",nl:"nl-NL"};function O(a){return pt[a]??pt.en}function bt(a){let s=(a??"en").split("-")[0];return s in Te?s:"en"}function o(a,s,e={}){return(Te[a]?.[s]??Te.en[s]??s).replace(/\{(\w+)\}/g,(n,r)=>String(e[r]??`{${r}}`))}function m(a,s){return a?a[s]??a.en??Object.values(a)[0]??"":""}function He(a,s,e){if(!s)return null;let t=s.values[a.index];if(t===void 0)return null;if(t===he)return o(e,"not_available");if(a.absent!==null&&a.absent!==void 0&&Number(t)===a.absent)return o(e,"no_sensor");if(a.values){let n=a.values[t];return n?m(n,e):t}return a.unit?`${t} ${a.unit}`:t}function vt(a,s){let e=t=>t.split(" (")[0].trim().toLowerCase();return!a||e(a)===e(s)}function L(a,s){for(let e of a.messages??[a.message]){let t=s[e];if(t)return t}return null}function yt(a,s){let e=new Map,t=[];for(let n of a)if(n.reason==="device_absent"){let r=n.key.split("/")[0];e.set(r,(e.get(r)??0)+1)}else t.push(`${n.key}: ${o(s,`reason_${n.reason}`)}`);for(let[n,r]of e)t.push(o(s,"absent_circuit",{circuit:n,n:r}));return t}function Ne(a,s){let e=s?.values[a.index];if(e===void 0||e===""||e===he)return"";let t=a.writable?.options;if(t){let n=t.find(r=>r.name===e);return n?String(n.raw):""}return Number.isNaN(Number(e))?"":e}function Pe(a){return a.read?!a.entity_id&&!a.passive?"not_listened":"waiting":"not_loaded"}function wt(a,s){let e=Math.max(0,Math.round(a));return e<90?o(s,"seconds_ago",{n:e}):e<90*60?o(s,"minutes_ago",{n:Math.round(e/60)}):e<36*3600?o(s,"hours_ago",{n:Math.round(e/3600)}):o(s,"days_ago",{n:Math.round(e/86400)})}function _t(a,s){return new Intl.NumberFormat(O(s),{maximumFractionDigits:3,useGrouping:!1}).format(a).replace("-","\u2212")}function $t(a,s,e){if(!a||a.min==null&&a.max==null)return"";let t=r=>r==null?"\u2026":_t(r,e),n=`${t(a.min)} \u2026 ${t(a.max)}${s?` ${s}`:""}`;return a.step?`${n} (${_t(a.step,e)})`:n}function We(a,s="en"){return a.values||a.writable?.options?"":$t(a.range,a.unit,s)}var kt=3,Ce=15;function q(a){let s=a.trim();if(s===""||s==="-")return{ranges:[]};let e=[];for(let t of s.split(",")){let n=/^\s*(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\s*$/.exec(t);if(!n)return{error:"day_format"};let[r,i,l,c]=n.slice(1).map(Number),u=r*60+i,p=l*60+c;if([i,c].some(_=>_%Ce)||u>1440||p>1440||i>45||c>45)return{error:"day_quarter"};if(u>=p)return{error:"day_order"};e.push([u,p])}if(e.length>kt)return{error:"day_too_many"};e.sort((t,n)=>t[0]-n[0]);for(let t=1;t<e.length;t++)if(e[t][0]<e[t-1][1])return{error:"day_overlap"};return{ranges:e}}function H(a){let s=Math.floor(a/60),e=a%60;return`${String(s).padStart(2,"0")}:${String(e).padStart(2,"0")}`}function N(a){return a.length?a.map(([s,e])=>`${H(s)}-${H(e)}`).join(", "):"-"}function pe(a,s){let e=r=>Math.round(Math.min(1,Math.max(0,r))*1440/Ce)*Ce,t=Math.min(e(a),e(s)),n=Math.max(e(a),e(s));return n===t&&(n=Math.min(1440,t+60)),[t,n]}function xt(a,s,e){let[t,n]=pe(s,e),r=[];for(let[l,c]of a)l<=n&&c>=t?(t=Math.min(t,l),n=Math.max(n,c)):r.push([l,c]);let i=[...r,[t,n]].sort((l,c)=>l[0]-c[0]);return i.length>kt?null:i}function gt(a){let[s,e]=a.split(":").map(t=>Number(t));return s*60+(e||0)}function St(a){return a.map(([s,e])=>{let t=gt(s),n=gt(e);return{left:t/1440*100,width:Math.max(0,n-t)/1440*100,text:`${s}-${e}`}})}function Q(a){let s=[],e=(t,n)=>{for(let r of a.filter(i=>i.parent===t))s.push([r,n]),e(r.id,n+1)};e("",0);for(let t of a)s.some(([n])=>n.id===t.id)||s.push([t,0]);return s}function ee(a,s,e){let t=[];for(let n of a.devices){let r=new Map(n.menus.map(u=>[u.id,u])),i=u=>{let p=[];for(let _=r.get(u);_;_=r.get(_.parent))p.unshift(m(_.label,e));return p.join(" \u203A ")},l=new Map(Q(n.menus).map(([u],p)=>[u.id,p])),c=n.rows.filter(u=>u.kind==="setting").sort((u,p)=>(l.get(u.menu)??999)-(l.get(p.menu)??999));for(let u of c){let _=L(u,s)?.values[u.index],g;_===void 0?g=o(e,Pe(u)):_===he?g=o(e,"not_available"):g=u.values&&m(u.values[_],e)||_;let f=u.values||u.writable?.options,v=u.writable?.minimum!=null?{min:u.writable.minimum,max:u.writable.maximum,step:u.writable.step}:u.range,y=u.writable?.options?u.writable.options.map($=>m($.label,e)).join(", "):u.values?Object.values(u.values).map($=>m($,e)).join(", "):"";t.push({key:u.key,raw:_===void 0||_===he?null:_,device:m(n.label,e),menu:i(u.menu),label:m(u.label,e),value:g,unit:u.values?"":u.unit??"",range:f?y:$t(v,null,e),writable:u.writable?o(e,u.writable.risk):o(e,"read_only"),code:qe(u),scheme:[...new Set((u.vendor_codes??[]).map($=>Me($,e)))].join(", ")})}}return t}var Et=["device","menu","label","value","unit","range","writable","code","scheme"],mt=["menu","label","code","value","unit","range","writable"];function pn(a){return Et.map(s=>o(a,`col_${s}`))}function jt(a,s){let e=s==="en"?",":";",t=r=>r.includes(e)||/["\n\r]/.test(r)?`"${r.replace(/"/g,'""')}"`:r;return"\uFEFF"+[pn(s),...a.map(r=>Et.map(i=>r[i]))].map(r=>r.map(t).join(e)).join(`\r
`)+`\r
`}function z(a){return a.replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s])}function Rt(a,s,e){let t=[...new Set(a.map(i=>i.device))],n=mt.map(i=>o(s,`col_${i}`)),r=t.map(i=>{let l=a.filter(p=>p.device===i),c=[...new Set(l.flatMap(p=>p.scheme?p.scheme.split(", "):[]))],u=c.length?`<p>${z(o(s,"report_codes",{schemes:c.join(", ")}))}</p>`:"";return`<section><h2>${z(i)}</h2><table><thead><tr>${n.map(p=>`<th>${z(p)}</th>`).join("")}</tr></thead><tbody>${l.map(p=>`<tr>${mt.map(_=>`<td>${z(p[_])}</td>`).join("")}</tr>`).join("")}</tbody></table>${u}</section>`});return`<!doctype html><html lang="${s}"><head><meta charset="utf-8"><title>${z(e.title)}</title>
<style>
@page{size:A4;margin:15mm 12mm}
body{font:10pt system-ui,sans-serif;margin:16px;color:#000;background:#fff}
h1{font-size:15pt;margin:0 0 4px}h2{font-size:12pt;margin:16px 0 6px}p{margin:0 0 8px;color:#333}
table{border-collapse:collapse;width:100%;table-layout:auto}
th,td{border:1px solid #999;padding:4px 7px;text-align:left;vertical-align:top;overflow-wrap:anywhere}
th{background:#eee}thead{display:table-header-group}tfoot{display:table-footer-group}
tr,td,th{break-inside:avoid;page-break-inside:avoid}
@media print{body{margin:0}h2{break-after:avoid;page-break-after:avoid}th{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body><h1>${z(e.title)}</h1><p>${z(e.subtitle)}</p>${r.join("")}
<p>${z(o(s,"report_no_factory"))}</p></body></html>`}function Oe(a,s){if(a.queued===0)return o(s,"read_nothing");let e=o(s,a.queued===1?"read_queued_one":"read_queued_n",{n:a.queued,s:a.seconds});if(a.ahead===0)return e;let t=a.wait>=90?Math.round(a.wait/60):0,n=t?o(s,"about_min",{n:t}):o(s,"about_s",{n:a.wait});return`${e} ${o(s,a.first_pass?"read_after_first_pass":"read_after_queue",{n:a.ahead,wait:n})}`}function At(a){return(a.getDay()+6)%7+1}function ft(a,s){return a>=90?o(s,"about_min",{n:Math.round(a/60)}):o(s,"about_s",{n:a})}function zt(a,s){if(a.queued===0)return o(s,"read_nothing");let e=o(s,a.queued===1?"read_price_one":"read_price_n",{n:a.queued,time:ft(a.seconds,s)});return a.ahead===0?e:`${e} ${o(s,a.first_pass?"read_after_first_pass":"read_after_queue",{n:a.ahead,wait:ft(a.wait,s)})}`}function Tt(a,s){return a.stopped?o(s,"job_stopped",{done:a.done,total:a.total,stopped:a.stopped}):a.ended?o(s,"job_done",{read:a.read,total:a.total}):o(s,"job_running",{done:a.done,total:a.total,read:a.read})}function Le(a,s){let e=new Map(s.filter(i=>!!i&&!i.blocked).map(i=>[i.entity_id,i])),t=[],n=[],r=0;for(let[i,l]of Object.entries(a)){let c=e.get(i);!c||c.enabled===l||(l?t.push(i):(n.push(i),c.default&&(r+=1)))}return{enable:t.sort(),disable:n.sort(),defaultsOff:r}}function _e(a,s,e){let t={...a};for(let n of s)!n||n.blocked||(n.enabled===e?delete t[n.entity_id]:t[n.entity_id]=e);return t}function Y(a){return a.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function De(a){return a.replace(/\s+/g,"").toLowerCase()}function Ct(a,s,e){if(a==null)return"-";if(!s)return String(a);let t=m(s.label,e);return s.codes===String(a)?`${a} \u2013 ${t}`:`${a} (${s.codes} \u2013 ${t})`}function qe(a){return(a.vendor_codes??[]).map(s=>s.code).join(", ")}function Me(a,s){let e=m(a.scheme_label,s)||a.scheme;return a.document?o(s,"code_title",{scheme:e,document:a.document}):e}function Dt(a,s){let e=a.vendor_codes??[],t=[...new Set(e.map(n=>Me(n,s)))];return t.length===1?t[0]:e.map(n=>`${n.code}: ${Me(n,s)}`).join(`
`)}function Mt(a,s){if(!s)return a;let e=n=>De(n.vendor_codes?.[0]?.code??""),t=s==="asc"?1:-1;return a.map((n,r)=>({row:n,i:r,k:e(n)})).sort((n,r)=>!n.k||!r.k?(n.k?0:1)-(r.k?0:1)||n.i-r.i:t*n.k.localeCompare(r.k,"en",{numeric:!0})||n.i-r.i).map(n=>n.row)}var _n=/^[a-z]{1,2}\s*\d+$/;function Ht(a,s,e,t,n){if(e==="writable"&&(!a.writable||a.edited_on)||e==="followed"&&!a.listened&&!a.follow?.enabled||e==="unread"&&L(a,t)!==null)return!1;let r=Y(s).trim().split(/\s+/).filter(Boolean);if(!r.length)return!0;let i=(a.vendor_codes??[]).map(u=>De(Y(u.code))),l=De(Y(s));if(_n.test(Y(s).trim()))return i.includes(l);if(i.some(u=>u.includes(l)))return!0;let c=Y([m(a.label,n),m(a.description,n),a.key,a.message,a.writable?.register??"",...(a.vendor_codes??[]).map(u=>u.code)].join(" "));return r.every(u=>c.includes(u))}function Nt(a,s){let e=m(a.label,s)||a.key,t=m(a.device,s),n=a.day?` \u2014 ${x[s]?.[a.day-1]??a.day}`:"";return{what:`${t?`${t} \u2014 `:""}${e}${n}`,change:a.before===null?a.after:`${a.before} \u2192 ${a.after}`,read_back:a.read_back??"\u2014",result:a.result_text,frames:a.frames.join(", ")||"\u2014",user:a.user??"\u2014"}}var te=class extends E{constructor(){super(),this.language="en",this.unread="",this.today=0,this.now=-1,this.caption=""}render(){let s=this.language,e=x[s]??x.en,t=this.now>=0?this.now:(()=>{let r=new Date;return r.getHours()*60+r.getMinutes()})(),n=Math.min(100,Math.max(0,t/1440*100));return d`<table>
      ${this.caption?d`<caption class="visually-hidden">${this.caption}</caption>`:h}
      <thead>
        <tr>
          <th scope="col"><span class="visually-hidden">${o(s,"programs")}</span></th>
          <td class="scale" aria-hidden="true">
            ${[0,6,12,18,24].map(r=>d`<span style="left:${r/24*100}%">${r}</span>`)}
          </td>
        </tr>
      </thead>
      <tbody>
        ${e.map((r,i)=>{let l=this.days?.[String(i+1)],c=l==null?this.unread||o(s,"day_unread"):l.length?l.map(([u,p])=>`${u}-${p}`).join(", "):o(s,"day_none");return d`<tr class=${this.today===i+1?"today":""}>
            <th scope="row">${r}</th>
            <td>
              <div class="day" aria-hidden="true">
                ${(l??[]).length?St(l).map(u=>d`<span class="bar" style="left:${u.left}%;width:${u.width}%"></span>`):h}
                ${this.today===i+1?d`<span class="now-line" style="left:${n}%"></span>`:h}
              </div>
              <div class="day-text">${c}</div>
            </td>
          </tr>`})}
      </tbody>
    </table>`}};te.properties={days:{attribute:!1},language:{type:String},unread:{type:String},today:{type:Number},now:{type:Number},caption:{type:String}},te.styles=U`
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
  `;customElements.get("weishaupt-week-grid")||customElements.define("weishaupt-week-grid",te);var Pt=["boiler","oil_boiler","system","hot_water","circuit","room"],Wt=[{kind:"boiler",slot:"phase",key:/^manager_boiler(\d+)status_operatingphase$/,per:"number"},{kind:"boiler",slot:"flame",key:/^manager_boiler(\d+)status_flame$/,per:"number"},{kind:"boiler",slot:"load",key:/^manager_boiler(\d+)power_currentload$/,per:"number"},{kind:"boiler",slot:"load",key:/^manager_boiler(\d+)status_load$/,per:"number"},{kind:"boiler",slot:"supply",key:/^manager_boiler(\d+)status_supplytemp$/,per:"number"},{kind:"oil_boiler",slot:"phase",key:/^oil_boiler_status_operatingphase$/,per:"one"},{kind:"oil_boiler",slot:"flame",key:/^oil_boiler_status_flame$/,per:"one"},{kind:"oil_boiler",slot:"load",key:/^oil_boiler_load$/,per:"one"},{kind:"oil_boiler",slot:"load",key:/^oil_boiler_status_load$/,per:"one"},{kind:"oil_boiler",slot:"supply",key:/^oil_boiler_supplytemp$/,per:"one"},{kind:"oil_boiler",slot:"supply",key:/^oil_boiler_status_supplytemp$/,per:"one"},{kind:"system",slot:"outside",key:/^manager_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^manager_status_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^system_kastatus_outsidetemp$/,per:"one"},{kind:"system",slot:"phase",key:/^manager_status_operatingphase$/,per:"one"},{kind:"system",slot:"phase",key:/^system_kastatus_operatingphase$/,per:"one"},{kind:"system",slot:"demand",key:/^manager_status_boilerdemand$/,per:"one"},{kind:"system",slot:"demand",key:/^system_kastatus_flame$/,per:"one"},{kind:"system",slot:"load",key:/^manager_status_load$/,per:"one"},{kind:"system",slot:"load",key:/^system_kastatus_load$/,per:"one"},{kind:"system",slot:"supply",key:/^manager_decoupletemp$/,per:"one"},{kind:"system",slot:"supply",key:/^manager_status_decoupletemp$/,per:"one"},{kind:"system",slot:"supply",key:/^system_kastatus_supplytemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^manager_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^manager_status_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^system_kastatus_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^oil_boiler_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw_set",key:/^manager_dhwsetvalue$/,per:"one"},{kind:"circuit",slot:"supply",key:/^module_supplyhctemp$/,per:"device"},{kind:"circuit",slot:"supply_set",key:/^module_supplyhcsettemp$/,per:"device"},{kind:"circuit",slot:"pump",key:/^module_mixerpump$/,per:"device"},{kind:"room",slot:"room",key:/^room_roomtemp$/,per:"device"},{kind:"room",slot:"supply_set",key:/^room_supplyhcsettemp$/,per:"device"}],ge=new Set(["unknown","unavailable",""]);function gn(a,s){return Object.values(a.entities??{}).filter(e=>e.platform==="weishaupt"&&e.translation_key&&a.states[e.entity_id]).filter(e=>!s||s.has(e.entity_id)).sort((e,t)=>e.entity_id.localeCompare(t.entity_id)).map(e=>[e,a.states[e.entity_id]])}function Fe(a,s){let e=new Map,t=new Map,n=gn(a,s);for(let[l,c]of n)Wt.forEach((u,p)=>{let _=u.key.exec(l.translation_key);if(!_)return;let g=u.per==="number"?_[1]:null,f=u.per==="number"?`boiler${g}`:u.per==="device"?l.device_id??l.entity_id:u.kind,v=e.get(f)??{kind:u.kind,id:f,n:g,device_id:u.per==="number"?null:l.device_id??null,facts:[]};e.set(f,v);let y=`${f}|${u.slot}`,$=t.get(y),b=v.facts.find(k=>k.slot===u.slot),I=!ge.has(c.state),ae=b!==void 0&&!ge.has(b.state.state);($===void 0||(p<$?I||!ae:I&&!ae))&&(t.set(y,p),v.facts=[...v.facts.filter(k=>k.slot!==u.slot),{slot:u.slot,entity_id:l.entity_id,state:c}])});let r=(l,c)=>Wt.findIndex(u=>u.kind===l.kind&&u.slot===c);return{units:[...e.values()].map(l=>({...l,facts:[...l.facts].sort((c,u)=>r(l,c.slot)-r(l,u.slot))})).sort((l,c)=>Pt.indexOf(l.kind)-Pt.indexOf(c.kind)||l.id.localeCompare(c.id,void 0,{numeric:!0})),faults:mn(n)}}function mn(a){let s=[];for(let[t,n]of a){let r=t.translation_key,i={entity_id:t.entity_id,device_id:t.device_id??null};if(r==="manager_errorstatus"||r==="oil_boiler_errorstatus"){if(ge.has(n.state)||Number(n.state)===0)continue;let c=n.attributes.fault_code??n.state;s.push({...i,device:r==="manager_errorstatus"?"manager":"oil-boiler",code:c,text:n.attributes.fault??null});continue}let l=/^manager_boiler(\d+)status_error$/.exec(r);l&&n.state==="on"?s.push({...i,device:`boiler${l[1]}`,code:null,text:null}):(r==="manager_status_error"||r==="system_kastatus_error")&&n.state==="on"&&s.push({...i,device:r==="manager_status_error"?"manager":null,code:null,text:null})}let e=new Set(s.filter(t=>t.code!==null).map(t=>t.device));return s.filter(t=>t.code!==null||!e.has(t.device))}function Ot(a,s){if(!s||ge.has(s.state))return"\u2014";let e=a.formatEntityState?.(s);if(e)return e;let t=s.attributes.unit_of_measurement;return t?`${s.state} ${t}`:s.state}function Ie(a,s){let e=s.state.attributes.friendly_name??s.entity_id,t=a.entities?.[s.entity_id],n=t?.device_id?a.devices?.[t.device_id]:void 0,r=n?n.name_by_user??n.name??"":"",l=(r&&e.startsWith(`${r} `)?e.slice(r.length+1):e).split(" \u2013 ");return l[l.length-1]}function Be(a,s,e){let t=s.find(l=>l.rows.some(c=>c.entity_id===a.entity_id)),r=s.find(l=>l.id===a.device)??t;if(!r)return null;if(e.some(l=>l.device===r.id))return{device:r.id,faults:!0,menu:null};let i=r.rows.find(l=>l.entity_id===a.entity_id);return{device:r.id,faults:!1,menu:i?.menu??r.menus[0]?.id??null}}function Lt(a,s,e){if(s.kind==="boiler")return o(e,"ov_boiler",{n:s.n??""});if(s.kind==="circuit"||s.kind==="room"){let t=s.device_id?a.devices?.[s.device_id]:void 0;return t?.name_by_user??t?.name??o(e,s.kind==="circuit"?"ov_circuit":"ov_room")}return o(e,`ov_${s.kind}`)}var fn=3;function qt(a,s){let e=a?.[s];return e==null?null:N(e.map(([t,n])=>[Ft(t),Ft(n)]))}function Ft(a){let[s,e]=a.split(":").map(Number);return s*60+(e||0)}function It(a){return(a.split("/")[1]??a).replace(/_stored$/,"").replace(/\d+$/,"")}function Ue(a,s){let e=[];for(let t of a.devices)for(let n of t.programs)n.key===s.key||!n.writable||n.stored_only||n.edited_on||n.slots!==s.slots||It(n.key)!==It(s.key)||e.push({device:t.label,program:n});return e}function me(a,s){let e=[];for(let n=1;n<=7;n++){let r=String(n),i=qt(a,r);if(i===null)return null;let l=qt(s,r);e.push({day:r,before:l,after:i,changed:l!==i})}let t=e.filter(n=>n.changed).map(n=>n.day);return{days:e,changed:t,writes:t.length*fn}}function Bt(a,s,e){return a.writes<=Math.max(0,e-s)}function Ve(a){let s={};for(let e of a)e.raw!==null&&(s[e.key]={raw:e.raw,value:e.value,unit:e.unit});return s}function Ut(a){return a?`${a.value}${a.unit?` ${a.unit}`:""}`:null}function Vt(a,s,e){let t=new Map(e.map(i=>[i.key,i])),n=[...e.map(i=>i.key),...Object.keys(a).sort(),...Object.keys(s).sort()],r=[];for(let i of new Set(n)){let l=a[i],c=s[i];if(!l&&!c||l&&c&&l.raw===c.raw)continue;let u=t.get(i);r.push({key:i,device:u?.device??"",menu:u?.menu??"",label:u?.label??i,before:Ut(l),after:Ut(c)})}return r}function Kt(a){let s=[];for(let e of a??[]){let t=e.lu??e.lc,n=Number(e.s);t===void 0||e.s===""||!Number.isFinite(n)||s.push([t,n])}return s.sort((e,t)=>e[0]-t[0])}function Zt(a,s,e,t,n){if(!a.length||e<=s)return null;let r=a.map(([,f])=>f),i=Math.min(...r),l=Math.max(...r),c=1,u=f=>(Math.min(Math.max(f,s),e)-s)/(e-s)*t,p=f=>l===i?n/2:c+(1-(f-i)/(l-i))*(n-2*c),_=f=>Math.round(f*10)/10,g=`M${_(u(a[0][0]))},${_(p(a[0][1]))}`;for(let f=1;f<a.length;f++)g+=`H${_(u(a[f][0]))}V${_(p(a[f][1]))}`;return g+=`H${_(t)}`,{d:g,min:i,max:l}}function Gt(a,s){return`/history?entity_id=${encodeURIComponent(a.join(","))}&start_date=${encodeURIComponent(s.toISOString())}`}var bn="__all__",fe="__definitions__",F="__overview__",ne="__journal__",se="__snapshots__",vn=20,S="__now__",yn=500,re="__faults__";function Ke(a,s,e){let t=a.find(n=>n.id===s)?.parent??"";for(;t;){if(t===e)return!0;t=a.find(n=>n.id===t)?.parent??""}return!1}var Ze="programs",ie=class extends E{constructor(){super();this._historyAt={};this._snapshotCache={};this._offset=0;this._readings={},this._history={},this._snapshotName="",this._programs={},this._available=!0,this._tick=0,this._queued={},this._reloading=!1,this._draft="",this._rowResult={},this._busy=!1,this._weekDraft={},this._weekResult={},this._reads={},this._pending={},this._hideZeroFaults=!0,this._query="",this._filter="all",this._codeSort="",this._dragError={}}get _lang(){return bt(this.hass?.language)}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>this._tick+=1,3e4),this._entryId&&this._subscribe(this._entryId)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer),this._unsubscribe?.(),this._unsubscribe=void 0}willUpdate(e){e.has("hass")&&this.hass&&this._installations===void 0&&!this._loading&&(this._loading="installations",this.hass.callWS({type:"weishaupt/panel/installations"}).then(t=>{this._installations=t,t.length&&this._select(t[0].entry_id)}).catch(t=>this._error=t.message))}updated(e){e.has("_menu")&&this._menu===ne&&this._loadJournal(),e.has("_menu")&&this._menu===se&&this._loadSnapshots(),(e.has("_menu")||e.has("_device")||e.has("_tree"))&&this._loadHistory(),e.has("_dialog")&&this._dialog?this.renderRoot.querySelector(".dialog button.cancel")?.focus():e.has("_editing")&&this._editing&&this.renderRoot.querySelector("form.edit input, form.edit select")?.focus()}async _select(e,t=!1){this._entryId=e,t||(this._tree=void 0,this._device=void 0,this._menu=void 0),this._readings={},this._history={},this._historyAt={},this._programs={},this._queued={};try{let n=await this.hass.callWS({type:"weishaupt/panel/tree",entry_id:e});this._tree=n,this._loadFaults(0),n.devices.some(r=>r.id===this._device)||(this._device=n.devices[0]?.id,this._menu=n.devices[0]?.menus[0]?.id),t||(this._menu=F),await this._subscribe(e)}catch(n){if(t)throw n;this._error=n.message}}_loadFaults(e){window.clearTimeout(this._faultTimer),this._faultTimer=window.setTimeout(async()=>{if(this._entryId)try{this._faults=await this.hass.callWS({type:"weishaupt/panel/faults",entry_id:this._entryId})}catch{}},e)}async _readFaults(e){let t=await this.hass.callWS({type:"weishaupt/panel/read_faults",entry_id:this._entryId,device:e});this._queued={...this._queued,[`faults:${e}`]:t}}_report(){let e=this._tree,t=this._lang,n=ee(e,this._readings,t),r=new Date().toLocaleString(O(t)),i=Rt(n,t,{title:o(t,"report_title"),subtitle:o(t,"report_subtitle",{date:r,version:e.definitions.version})}),l=window.open("","_blank");if(!l){this._rowResult={...this._rowResult,__report__:{text:o(t,"report_blocked"),error:!0}};return}l.document.open(),l.document.write(i),l.document.close(),l.focus(),l.print()}_csv(){let e=this._tree,t=this._lang,n=new Blob([jt(ee(e,this._readings,t),t)],{type:"text/csv;charset=utf-8"}),r=document.createElement("a");r.href=URL.createObjectURL(n),r.download=`weishaupt-settings-${new Date().toISOString().slice(0,10)}.csv`,r.click(),window.setTimeout(()=>URL.revokeObjectURL(r.href),1e3)}_faultsView(e){let t=this._lang,n=this._queued[`faults:${e.device}`],r=i=>i==null?"-":String(i);return d`<h2>${m(e.label,t)} — ${o(t,"faults")}</h2>
      ${e.not_listened?d`<p class="secondary">${o(t,"faults_unread",{n:e.not_listened})}</p>
            ${n!==void 0?d`<p class="secondary" role="status">${Oe(n,t)}</p>`:e.to_read===0||e.unread===0?d`<p class="secondary">${o(t,"faults_read_once")}</p>`:d`<p>
                    <button class="link" @click=${()=>this._readFaults(e.device)}>${o(t,"read_now")}</button>
                    <span class="secondary"
                      >${o(t,"read_cost",{n:e.to_read,s:Math.round(e.to_read*2.2)})}</span
                    >
                  </p>`}`:h}
      ${e.history?d`<h3>${o(t,"fault_history")}</h3>
            ${e.history.entries===null?d`<p class="secondary">${o(t,"day_unread")}</p>`:e.history.entries.length===0?d`<p class="secondary">${o(t,"fault_none")}</p>`:d`${e.history.ordered?h:d`<p class="secondary">${o(t,"fault_unordered")}</p>`}
                    <div class="scroll">
                      <table>
                        <thead>
                          <tr>
                            <th scope="col">${o(t,"fault_code")}</th>
                            <th scope="col">${o(t,"fault_text")}</th>
                            <th scope="col">${o(t,"fault_values")}</th>
                            <th scope="col">${o(t,"fault_slot")}</th>
                          </tr>
                        </thead>
                        <tbody>
                          ${e.history.entries.map(i=>d`<tr>
                              <th scope="row" class="nowrap">${i.code}</th>
                              <td>${m(i.text,t)||"-"}</td>
                              <td class="secondary">
                                ${i.values.map(l=>`${m(l.label,t)} ${l.value_labels?m(l.value_labels,t):l.value===null?"-":`${l.value}${l.unit?` ${l.unit}`:""}`}`).join(" \xB7 ")}
                              </td>
                              <td>${i.slot}</td>
                            </tr>`)}
                        </tbody>
                      </table>
                    </div>
                    <p class="secondary">${o(t,"fault_no_time")}</p>`}`:h}
      ${e.counters?(()=>{let i=e.counters.filter(c=>c.count===0).length,l=this._hideZeroFaults?e.counters.filter(c=>c.count!==0):e.counters;return d`<h3>${o(t,"fault_counters")}</h3>
              ${i>0?d`<label class="inline-check secondary">
                    <input
                      type="checkbox"
                      .checked=${this._hideZeroFaults}
                      @change=${c=>this._hideZeroFaults=c.target.checked}
                    />
                    ${o(t,"fault_hide_zero",{n:i})}
                  </label>`:h}
              ${l.length===0?d`<p class="secondary">${o(t,"fault_all_zero")}</p>`:d`<div class="scroll">
                    <table>
                      <thead>
                        <tr>
                          <th scope="col">${o(t,"fault_number")}</th>
                          <th scope="col">${o(t,"fault_count")}</th>
                          <th scope="col">${o(t,"fault_text")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${l.map(c=>d`<tr>
                            <th scope="row">${c.number}</th>
                            <td class=${c.count?"num":"secondary num"}>
                              ${c.count===null?o(t,"day_unread"):c.count}
                            </td>
                            <td>${m(c.text,t)||"-"}</td>
                          </tr>`)}
                      </tbody>
                    </table>
                  </div>`}`})():h}
      ${e.log?d`<h3>${o(t,"fault_log")}</h3>
            <p>
              ${e.log.entry?o(t,"fault_log_fields",{id:r(e.log.entry.id),code:Ct(e.log.entry.code,e.log.entry.fault,t),type:r(e.log.entry.type),device:r(e.log.entry.device),time:r(e.log.entry.time)}):o(t,"day_unread")}
            </p>
            <p class="secondary">${o(t,"fault_log_hint")}</p>`:h}`}async _readProgram(e){if(!this._entryId)return;let t=await this.hass.callWS({type:"weishaupt/panel/read_program",entry_id:this._entryId,program:e});this._queued={...this._queued,[e]:t}}async _subscribe(e){this._unsubscribe?.(),this._unsubscribe=await this.hass.connection.subscribeMessage(t=>this._live(t),{type:"weishaupt/panel/subscribe",entry_id:e})}_live(e){if(this._offset=Date.now()/1e3-e.now,e.reloaded){this._unsubscribe=void 0,this._reloading=!0,this._reads=Object.fromEntries(Object.entries(this._reads).map(([n,r])=>[n,r.job&&!r.job.ended?{...r,reloaded:!0}:r]));let t=n=>{window.setTimeout(()=>{!this._entryId||!this.isConnected||this._select(this._entryId,!0).then(()=>this._reloading=!1,()=>n>0?t(n-1):this._error=o(this._lang,"reloading"))},2e3)};t(15);return}if(e.available!==void 0&&(this._available=e.available),e.readings){this._readings={...this._readings,...e.readings};let t=new Set((this._faults??[]).flatMap(n=>n.keys));Object.keys(e.readings).some(n=>t.has(n))&&this._loadFaults(1e3)}if(e.programs&&(this._programs={...this._programs,...e.programs}),e.jobs){let t=e.jobs;this._reads=Object.fromEntries(Object.entries(this._reads).map(([n,r])=>[n,r.job&&t[r.job.id]?{...r,job:t[r.job.id]}:r]))}}_scope(e,t){return e?t?`${e}|${t}`:e:bn}async _readCall(e,t){let n=this._reads[e]??{},r={type:"weishaupt/panel/read_rows",entry_id:this._entryId,start:t};n.device&&(r.device=n.device),n.menu&&(r.menu=n.menu);try{let i=await this.hass.callWS(r);this._reads={...this._reads,[e]:t?{...n,price:void 0,job:i.job}:{...n,price:i}}}catch(i){this._reads={...this._reads,[e]:{...n,error:i.message}}}}_price(e,t){let n=this._scope(e,t);this._reads={...this._reads,[n]:{device:e,menu:t}},this._readCall(n,!1)}async _stopRead(e){let t=this._reads[e];if(t?.job)try{let n=await this.hass.callWS({type:"weishaupt/panel/stop_read",entry_id:this._entryId,job:t.job.id});this._reads={...this._reads,[e]:{...t,job:n}}}catch(n){this._reads={...this._reads,[e]:{...t,error:n.message}}}}_dismissRead(e){let t={...this._reads};delete t[e],this._reads=t}_readBar(e,t){let n=this._lang,r=this._scope(e,t),i=this._reads[r],l=o(n,e?t?"read_scope_menu":"read_scope_device":"read_scope_all");if(!i)return d`<p class="read-bar"><button class="link" @click=${()=>this._price(e,t)}>${l}</button></p>`;let c=d`<button class="link" @click=${()=>this._dismissRead(r)}>${o(n,"dismiss")}</button>`;if(i.error)return d`<p class="read-bar error" role="alert">${i.error} ${c}</p>`;if(i.job){let u=!i.job.ended&&!i.reloaded;return d`<p class="read-bar" role="status">
        ${i.reloaded?o(n,"job_reload"):Tt(i.job,n)}
        ${u&&i.job.total?d`<progress max=${i.job.total} value=${i.job.done}></progress>`:h}
        ${u?d`<button class="link" @click=${()=>this._stopRead(r)}>${o(n,"read_stop")}</button>`:c}
      </p>`}return i.price?d`<p class="read-bar">
      <strong>${l}</strong> ${zt(i.price,n)}
      <span class="secondary">${o(n,"read_scope_hint")}</span>
      ${i.price.queued?d`<button class="primary" @click=${()=>this._readCall(r,!0)}>${o(n,"read_start")}</button>`:h}
      ${c}
    </p>`:d`<p class="read-bar secondary">${o(n,"loading")}</p>`}_follows(){return(this._tree?.devices??[]).flatMap(e=>[...e.rows.map(t=>t.follow),...e.programs.map(t=>t.follow)]).filter(e=>!!e)}_followed(e){return this._pending[e.entity_id]??e.enabled}_toggle(e,t){this._pending=_e(this._pending,[e],t),this._followNote=void 0}_followCell(e,t=!0,n=""){let r=this._lang;if(!e)return h;if(e.blocked)return d`<span class="secondary">${o(r,"follow_blocked")}</span>`;let i=this._pending[e.entity_id]!==void 0,l=n?`${o(r,"follow")} \u2014 ${n}`:o(r,"follow");return d`<label class=${i?"follow changed":"follow"}>
      <input type="checkbox" aria-label=${l} .checked=${this._followed(e)}
        @change=${c=>this._toggle(e,c.target.checked)} />
      ${t?o(r,"follow"):h}
    </label>`}_followBar(){let e=this._lang,t=Le(this._pending,this._follows()),n=t.enable.length+t.disable.length;return n?d`<div class="message follow-bar" role="status">
      <p>${o(e,"follow_pending",{n,enable:t.enable.length,disable:t.disable.length})}</p>
      ${t.enable.length?d`<p class="secondary">${o(e,"follow_reload",{s:30})}</p>`:h}
      ${t.defaultsOff?d`<p class="warning">${o(e,"follow_defaults_off",{n:t.defaultsOff})}</p>`:h}
      <details class="follow-details">
        <summary>${o(e,"follow_details",{n})}</summary>
        <ul>
          ${t.enable.map(r=>d`<li><code>+ ${r}</code></li>`)}
          ${t.disable.map(r=>d`<li><code>− ${r}</code></li>`)}
        </ul>
      </details>
      <button class="primary" ?disabled=${this._busy} @click=${()=>this._applyFollow()}>${o(e,"follow_apply")}</button>
      <button class="link" @click=${()=>this._pending={}}>${o(e,"follow_discard")}</button>
    </div>`:this._followNote?d`<div class=${this._followNote.error?"message error":"message"} role="status">
            ${this._followNote.text}
            <button class="ghost" type="button" aria-label=${o(e,"dismiss")} @click=${()=>this._followNote=void 0}>
              ×
            </button>
          </div>`:h}async _applyFollow(){let e=this._lang,t=Le(this._pending,this._follows());this._busy=!0;try{let n=await this.hass.callWS({type:"weishaupt/panel/follow",entry_id:this._entryId,enable:t.enable,disable:t.disable});this._pending={};let r=[o(e,"follow_done",{enabled:n.enabled.length,disabled:n.disabled.length})];n.refused.length&&r.push(o(e,"follow_refused",{n:n.refused.length})),n.reload&&r.push(o(e,"follow_reload_soon",{s:n.reload_after})),this._followNote={text:r.join(" "),error:n.refused.length>0},this._entryId&&await this._select(this._entryId,!0)}catch(n){this._followNote={text:n.message,error:!0}}finally{this._busy=!1}}_open(e){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}_age(e){return wt(Date.now()/1e3-this._offset-e.when,this._lang)}render(){let e=this._lang;return this._error?d`<div class="message error" role="alert">${this._error}</div>`:this._installations===void 0?d`<div class="message">${o(e,"loading")}</div>`:this._installations.length?d`
      <header>
        <h1>${o(e,"title")}</h1>
        ${this._installations.length>1?d`<label
              >${o(e,"installation")}
              <select @change=${t=>this._select(t.target.value)}>
                ${this._installations.map(t=>d`<option value=${t.entry_id} ?selected=${t.entry_id===this._entryId}>${t.title}</option>`)}
              </select></label
            >`:h}
        ${this._clock()}
        ${this._writesPill()}
        ${this._tree?d`<button class="link" @click=${()=>this._report()}>${o(e,"report")}</button>
              <button class="link" @click=${()=>this._csv()}>${o(e,"export_csv")}</button>`:h}
        ${this._rowResult.__report__?d`<span class="error" role="alert">
              ${this._rowResult.__report__.text}
              <button class="ghost" type="button" aria-label=${o(e,"dismiss")} @click=${()=>this._dismissRowResult("__report__")}>×</button>
            </span>`:h}
        ${this._tree?.writes?.clock_writable?d`<button class="link" ?disabled=${this._busy} @click=${()=>this._setClock()}>
              ${o(e,"set_clock")}
            </button>`:h}
        ${this._rowResult.__clock__?d`<span class=${this._rowResult.__clock__.error?"error":"secondary"} role="status">
              ${this._rowResult.__clock__.text}
              <button class="ghost" type="button" aria-label=${o(e,"dismiss")} @click=${()=>this._dismissRowResult("__clock__")}>×</button>
            </span>`:h}
      </header>
      ${this._tree?this._faultBanner(this._tree):h}
      ${this._available?h:d`<div class="message warning" role="status">${o(e,"unavailable")}</div>`}
      ${this._reloading?d`<div class="message" role="status">${o(e,"reloading")}</div>`:h}
      ${this._tree?d`<div class="top-tools">${this._searchBar()}${this._readBar()}</div>`:h}
      ${this._followBar()}
      ${this._tree?this._body(this._tree):d`<div class="message">${o(e,"loading")}</div>`}
      ${this._dialog?this._confirmDialog(this._dialog.answer):h}
    `:d`<div class="message">${o(e,"no_installation")}</div>`}async _call(e){this._busy=!0;try{let t=await this.hass.callWS({...e,entry_id:this._entryId,language:this._lang});return t.guard&&this._tree?.writes&&(this._tree={...this._tree,writes:{...this._tree.writes,...t.guard}}),t}catch(t){let n=t,r=!n?.code||n.code==="connection_lost"||/connection/i.test(n.message??"");return{status:"refused",code:r?"interrupted":n.code,message:r?o(this._lang,"interrupted"):n.message||n.code}}finally{this._busy=!1}}_switchOn(){let e=this._tree?.writes;if(!e)return!1;let t=e.switch_entity_id?this.hass.states[e.switch_entity_id]:void 0;return t?t.state==="on":e.switch}_writesPill(){let e=this._tree?.writes;if(!e)return h;let t=this._lang,n=this._switchOn(),r=e.switch_entity_id?this.hass.states[e.switch_entity_id]:void 0,i=typeof r?.attributes.writes_last_hour=="number"?r.attributes.writes_last_hour:e.writes_last_hour,l=typeof r?.attributes.max_writes_per_hour=="number"?r.attributes.max_writes_per_hour:e.max_per_hour,c=n?o(t,"writes_pill_on",{n:i,max:l}):o(t,"writes_pill_off");return e.switch_entity_id?d`<button class="writes-pill ${n?"on":"off"}" @click=${()=>this._open(e.switch_entity_id)}>
        ${c}
      </button>`:d`<span class="writes-pill ${n?"on":"off"}">${c}</span>`}_switchOffHint(){let e=this._lang,t=this._tree?.writes?.switch_entity_id;return d`<div class="error">
      ${o(e,"switch_off_hint")}
      ${t?d` <button class="link" type="button" @click=${()=>this._open(t)}>${o(e,"open_switch")}</button>`:h}
    </div>`}_resultText(e){let t=this._lang;return e.status==="refused"?{text:o(t,"not_written",{message:e.message??""}),error:!0}:e.kind==="clock"||e.requested!==void 0?{text:o(t,"clock_sent",{requested:e.requested??"",frame:e.frame??"",result:e.result_text??e.result??""}),error:e.result!=="sent"}:{text:o(t,"written_line",{before:e.before??"-",after:e.after??"",frame:e.frame?` (${e.frame})`:"",result:e.result_text??e.result??""}),error:e.result!=="ok"&&e.result!=="unchanged"}}_writing(e){this._rowResult={...this._rowResult,[e]:{text:o(this._lang,"writing"),error:!1}}}async _writeRow(e){let t=e.writable,n=Number(this._draft);this._writing(e.key);let r=await this._call({type:"weishaupt/panel/write",key:t.key,value:n});this._handle(r,e.key),r.status!=="refused"&&(this._editing=void 0)}_handle(e,t){if(e.status==="confirm"){this._dialog={answer:e,target:t};return}this._rowResult={...this._rowResult,[t]:this._resultText(e)}}async _setClock(){this._writing("__clock__"),this._handle(await this._call({type:"weishaupt/panel/clock"}),"__clock__")}async _confirmed(){let e=this._dialog;this._dialog=void 0,this._writing(e.target);let t=await this._call({type:"weishaupt/panel/confirm",pending_id:e.answer.pending_id});this._rowResult={...this._rowResult,[e.target]:this._resultText(t)}}async _withdrawn(){let e=this._dialog;this._dialog=void 0;let t={...this._rowResult};delete t[e.target],this._rowResult=t,await this._call({type:"weishaupt/panel/cancel",pending_id:e.answer.pending_id})}_dialogKeydown(e){if(e.key==="Escape"){this._withdrawn();return}if(e.key!=="Tab")return;let t=e.currentTarget,n=Array.from(t.querySelectorAll("button:not([disabled]), [href], input, select, [tabindex]:not([tabindex='-1'])"));if(!n.length)return;let r=n[0],i=n[n.length-1],l=this.renderRoot instanceof ShadowRoot?this.renderRoot.activeElement:document.activeElement;e.shiftKey&&l===r?(e.preventDefault(),i.focus()):!e.shiftKey&&l===i&&(e.preventDefault(),r.focus())}_confirmDialog(e){let t=this._lang,n=e.placeholders??{},r=e.kind==="clock";return d`<div
      class="backdrop"
      @click=${i=>i.target===i.currentTarget&&void this._withdrawn()}
    >
      <div
        class="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        @keydown=${i=>this._dialogKeydown(i)}
      >
        <h2 id="confirm-title">${o(t,"confirm_title",{setting:n.setting??"",device:n.device??""})}</h2>
        ${r?d`<p>${o(t,"clock_current",{current:n.current??"-"})}</p>
              <p>${o(t,"clock_confirm",{send_at:n.send_at??"",late:n.late??""})}</p>`:d`<dl>
                <dt>${o(t,"current")}</dt>
                <dd>${n.current}</dd>
                <dt>${o(t,"new_value")}</dt>
                <dd><strong>${n.requested}</strong></dd>
                <dt>${o(t,"allowed")}</dt>
                <dd>${n.allowed}</dd>
              </dl>
              <p>${o(t,"path",n)}</p>
              <p class="secondary">${o(t,"regulation_note")}</p>`}
        <div class="actions">
          <button class="link cancel" @click=${()=>this._withdrawn()}>${o(t,"cancel")}</button>
          <button class="primary" @click=${()=>this._confirmed()}>
            ${o(t,r?"confirm_clock":"confirm")}
          </button>
        </div>
      </div>
    </div>`}_dismissRowResult(e){let t={...this._rowResult};delete t[e],this._rowResult=t}_dismissWeekResult(e){let t={...this._weekResult};delete t[e],this._weekResult=t}_writeCell(e){let t=this._lang,n=e.writable;if(e.edited_on)return d`<span class="secondary">${o(t,"edited_on_setting",{device:m(e.edited_on.device,t)})}</span>`;if(!n)return d`<span class="secondary">${o(t,"read_only")}</span>`;let r=this._rowResult[e.key],i=d`<span class="badge ${n.risk}">${o(t,n.risk)}</span>${n.through?d`<div class="secondary">${o(t,"through",{circuit:n.through})}</div>`:h}`,l=h;return n.offered?this._editing===e.key?l=h:l=d`<button class="link" @click=${()=>this._startEdit(e)}>${o(t,"edit")}</button>`:l=d`<div class="secondary">
        ${n.why_not==="writes_disabled"?o(t,"not_offered_writes_disabled"):o(t,"not_offered",{reason:n.why_not??""})}
      </div>`,d`${i}${l}${r?d`<div class=${r.error?"error":"secondary"} role="status">
          ${r.text}
          <button class="ghost" type="button" aria-label=${o(t,"dismiss")} @click=${()=>this._dismissRowResult(e.key)}>×</button>
        </div>`:h}`}_editForm(e){let t=this._lang,n=e.writable,r=L(e,this._readings),i=Ne(e,r),l=i!==""&&this._draft===i,c=this._switchOn(),u=We(e,t);return d`<form
        class="edit"
        @keydown=${p=>p.key==="Escape"&&(this._editing=void 0)}
        @submit=${p=>{p.preventDefault(),this._writeRow(e)}}
      >
        ${n.options?d`<select aria-label=${o(t,"new_value")}
              @change=${p=>this._draft=p.target.value}>
              <option value="" ?selected=${this._draft===""} disabled>…</option>
              ${n.options.map(p=>d`<option value=${p.raw} ?selected=${String(p.raw)===this._draft}>${m(p.label,t)}</option>`)}
            </select>`:d`<input type="number" aria-label=${o(t,"new_value")} .value=${this._draft}
              min=${n.minimum??""} max=${n.maximum??""} step=${n.step??"any"}
              @input=${p=>this._draft=p.target.value} />${e.unit?d` ${e.unit}`:h}${u?d` <span class="secondary">(${u})</span>`:h}`}
        <button class="primary" type="submit" ?disabled=${this._busy||this._draft===""||l||!c}>
          ${o(t,"write_now")}
        </button>
        <button class="link" type="button" @click=${()=>this._editing=void 0}>${o(t,"cancel")}</button>
        <div class="secondary">
          ${He(e,r,t)??"-"} ·
          ${o(t,"path_short",{address:n.address??"",register:n.register??"",source:n.source})}
        </div>
        <div class="secondary">${o(t,n.risk==="comfort"?"comfort_note":"regulation_note")}</div>
        ${this._tree?.writes&&!c?this._switchOffHint():h}
      </form>`}_startEdit(e){this._draft=Ne(e,L(e,this._readings)),this._editing=e.key}_dayText(e,t){let n=e?.[t];return n==null?null:N(n.map(([r,i])=>[Xt(r),Xt(i)]))}_startWeek(e){let t=this._programs[e.key],n={};for(let r=1;r<=7;r++)n[String(r)]=this._dayText(t,String(r))??"";this._weekDraft={...this._weekDraft,[e.key]:n},this._weekResult={...this._weekResult,[e.key]:void 0}}_setDay(e,t,n){this._weekDraft={...this._weekDraft,[e]:{...this._weekDraft[e],[t]:n}};let r=`${e}|${t}`;if(this._dragError[r]){let i={...this._dragError};delete i[r],this._dragError=i}}_changed(e){let t=this._weekDraft[e.key]??{},n=this._programs[e.key];return Object.keys(t).filter(r=>{let i=this._dayText(n,r);if(i===null&&t[r].trim()==="")return!1;let l=q(t[r]);return("ranges"in l?N(l.ranges):t[r])!==i})}async _writeWeek(e){let t=this._weekDraft[e.key],n={};for(let c of this._changed(e))n[c]=t[c];this._weekResult={...this._weekResult,[e.key]:{text:o(this._lang,"writing"),error:!1}};let r=await this._call({type:"weishaupt/panel/write_days",program:e.key,days:n}),i=this._lang;if(r.status==="refused"){this._weekResult={...this._weekResult,[e.key]:this._resultText(r)};return}this._weekResult={...this._weekResult,[e.key]:{text:this._daysWritten(r),error:!1}};let l={...this._weekDraft};delete l[e.key],this._weekDraft=l}_daysWritten(e){let t=this._lang,n=x[t]??x.en;return Object.entries(e.days??{}).map(([r,i])=>o(t,"written_line",{before:`${n[Number(r)-1]} ${i.before??"-"}`,after:i.after??"",frame:i.frames?.length?` (${i.frames.join(", ")})`:"",result:i.result_text??i.result??""})).join(" \xB7 ")}async _writeCopy(e){let t=this._copy;if(!t?.to)return;let n=me(this._programs[e.key],this._programs[t.to]);if(!n||!n.changed.length)return;let r=Object.fromEntries(n.days.filter(l=>l.changed).map(l=>[l.day,l.after]));this._copy={...t,result:{text:o(this._lang,"writing"),error:!1}};let i=await this._call({type:"weishaupt/panel/write_days",program:t.to,days:r});this._copy={...t,result:i.status==="refused"?this._resultText(i):{text:this._daysWritten(i),error:!1}}}_copyBox(e){let t=this._lang,n=this._copy,r=this._tree?.writes;if(!n||n.from!==e.key||!this._tree||!r)return h;let i=Ue(this._tree,e),l=i.find(g=>g.program.key===n.to),c=l?me(this._programs[e.key],this._programs[l.program.key]):null,u=x[t]??x.en,p=c?Bt(c,r.writes_last_hour,r.max_per_hour):!1,_=()=>this._copy=void 0;return d`<div class="copy-box" role="group" aria-label=${o(t,"copy_program")}>
      <label>${o(t,"copy_program_to")}
        <select @change=${g=>this._copy={from:e.key,to:g.target.value}}>
          <option value="" ?selected=${!n.to}>…</option>
          ${i.map(g=>d`<option value=${g.program.key} ?selected=${g.program.key===n.to}>
            ${m(g.device,t)} — ${m(g.program.label,t)}</option>`)}
        </select>
      </label>
      ${l&&c?d`<table class="copy-preview">
              <thead><tr>
                <th scope="col"><span class="visually-hidden">${o(t,"programs")}</span></th>
                <th scope="col">${o(t,"copy_before")}</th>
                <th scope="col">${o(t,"copy_after")}</th>
              </tr></thead>
              <tbody>
                ${c.days.map(g=>d`<tr class=${g.changed?"changed":""}>
                  <th scope="row">${u[Number(g.day)-1]}</th>
                  <td>${g.before??d`<span class="secondary">${o(t,"day_unread")}</span>`}</td>
                  <td>${g.changed?g.after:d`<span class="secondary">${o(t,"copy_same")}</span>`}</td>
                </tr>`)}
              </tbody>
            </table>
            <p class="secondary">
              ${c.changed.length?o(t,c.changed.length===1?"cost_one":"cost",{days:c.changed.length,writes:c.writes,used:r.writes_last_hour,max:r.max_per_hour}):o(t,"copy_nothing")}
            </p>
            ${c.changed.length&&!p?d`<p class="error" role="alert">${o(t,"copy_over_limit",{writes:c.writes,left:Math.max(0,r.max_per_hour-r.writes_last_hour),max:r.max_per_hour})}</p>`:h}
            ${this._switchOn()?h:this._switchOffHint()}`:h}
      <div class="actions">
        <button class="link" @click=${_}>${o(t,"cancel")}</button>
        <button class="primary"
          ?disabled=${this._busy||!c||!c.changed.length||!p||!this._switchOn()}
          @click=${()=>this._writeCopy(e)}>
          ${o(t,c?.changed.length===1?"copy_write_one":"copy_write",{n:c?.changed.length??0})}</button>
      </div>
      ${n.result?d`<p class=${n.result.error?"error":"secondary"} role="status">${n.result.text}</p>`:h}
    </div>`}_copyDay(e,t,n){let r=this._weekDraft[e][t],i=n==="all"?["1","2","3","4","5","6","7"]:n==="weekdays"?["1","2","3","4","5"]:n==="weekend"?["6","7"]:[n],l={...this._weekDraft[e]};for(let c of i)c!==t&&(l[c]=r);this._weekDraft={...this._weekDraft,[e]:l}}_dragStart(e,t,n){let r=e.currentTarget;if(e.target.classList.contains("bar"))return;let i=r.getBoundingClientRect(),l=(e.clientX-i.left)/i.width;this._drag={program:t,day:n,from:l,element:r};let[c,u]=pe(l,l);this._dragPreview={program:t,day:n,start:c,end:u},r.setPointerCapture(e.pointerId)}_dragMove(e){let t=this._drag;if(!t)return;let n=t.element.getBoundingClientRect(),[r,i]=pe(t.from,(e.clientX-n.left)/n.width);this._dragPreview={program:t.program,day:t.day,start:r,end:i}}_dragCancel(){this._drag=void 0,this._dragPreview=void 0}_dragEnd(e){let t=this._drag;if(this._drag=void 0,this._dragPreview=void 0,!t)return;let n=t.element.getBoundingClientRect(),r=q(this._weekDraft[t.program][t.day]);if(!("ranges"in r))return;let i=xt(r.ranges,t.from,(e.clientX-n.left)/n.width);i?this._setDay(t.program,t.day,N(i)):this._dragError={...this._dragError,[`${t.program}|${t.day}`]:"day_too_many"}}_removeRange(e,t,n){let r=q(this._weekDraft[e][t]);"ranges"in r&&this._setDay(e,t,N(r.ranges.filter((i,l)=>l!==n)))}_clock(){let e=this._tree?.clock.entity_id,t=e?this.hass.states[e]:void 0;if(!e||!t||Number.isNaN(Number(t.state)))return h;let n=this._lang,r=Math.round(Number(t.state)),i=r===0?o(n,"clock_on_time"):o(n,r>0?"clock_ahead":"clock_behind",{n:Math.abs(r)});return d`<button class="clock link" @click=${()=>this._open(e)}>
      ${o(n,"clock_line",{label:o(n,"clock_offset"),text:i})}
    </button>`}_searchActive(){return this._query.trim()!==""||this._filter!=="all"}_clearSearch(){this._query="",this._filter="all"}_searchBar(){let e=this._lang,t=[["all",o(e,"filter_all")],["writable",o(e,"filter_writable")],["followed",o(e,"filter_followed")],["unread",o(e,"filter_unread")]];return d`<div class="search-bar" role="search">
      <input
        type="search"
        .value=${this._query}
        placeholder=${o(e,"search_placeholder")}
        aria-label=${o(e,"search_placeholder")}
        @input=${n=>this._query=n.target.value}
        @keydown=${n=>n.key==="Escape"&&this._clearSearch()}
      />
      <div class="filters" role="group">
        ${t.map(([n,r])=>d`<button
            type="button"
            class="filter-pill ${this._filter===n?"active":""}"
            aria-pressed=${this._filter===n?"true":"false"}
            @click=${()=>this._filter=n}
          >
            ${r}
          </button>`)}
      </div>
      ${this._searchActive()?d`<button type="button" class="link" @click=${()=>this._clearSearch()}>${o(e,"search_clear")}</button>`:h}
    </div>`}_searchView(e){let t=this._lang,n=e.devices.map(i=>({device:i,rows:i.rows.filter(l=>Ht(l,this._query,this._filter,this._readings,t))})).filter(i=>i.rows.length>0),r=n.reduce((i,l)=>i+l.rows.length,0);return d`<h2>${o(t,r===1?"search_results_one":"search_results",{n:r})}</h2>
      ${r===0?d`<p class="secondary">${o(t,"search_empty")}</p>`:n.map(({device:i,rows:l})=>d`<h3>${m(i.label,t)} (${l.length})</h3>
              ${this._table(l)}`)}`}_body(e){let t=e.devices.find(n=>n.id===this._device);return d`<div class=${this.narrow?"layout narrow":"layout"}>
      <nav aria-label=${o(this._lang,"devices")}>${this._nav(e)}</nav>
      <main>
        ${this._searchActive()?this._searchView(e):this._menu===F?this._overview(e):this._menu===ne?this._journalView():this._menu===se?this._snapshotsView(e):this._menu===fe?this._definitions(e):this._menu===re?(()=>{let n=this._faults?.find(r=>r.device===this._device);return n?this._faultsView(n):d`<p class="secondary">${o(this._lang,"loading")}</p>`})():t?this._device_view(t):h}
      </main>
    </div>`}_faultBadge(e){let t=this._faults?.find(r=>r.device===e);if(!t)return 0;let n=t.history?.entries?.length??0;return n>0?n:(t.counters??[]).filter(r=>(r.count??0)>0).length}_menuPendingCount(e,t){let n=e.rows.filter(i=>(i.menu===t||Ke(e.menus,i.menu,t))&&i.follow&&this._pending[i.follow.entity_id]!==void 0).length,r=t===Ze?e.programs.filter(i=>i.follow&&this._pending[i.follow.entity_id]!==void 0).length:0;return n+r}_nav(e){let t=this._lang,n=(i,l)=>{this._device=i,this._menu=l,this._searchActive()&&this._clearSearch()};if(this.narrow){let i=`${this._device??""}|${this._menu??""}`;return d`<label class="choose"
        >${o(t,"devices")}
        <select
          @change=${l=>{let[c,u]=l.target.value.split("|");n(c,u)}}
        >
          <option value=${`${this._device??""}|${F}`} ?selected=${this._menu===F}>
            ${o(t,"overview")}
          </option>
          ${e.devices.map(l=>d`<optgroup label=${m(l.label,t)}>
              ${Q(l.menus).map(([c,u])=>d`<option value=${`${l.id}|${c.id}`} ?selected=${i===`${l.id}|${c.id}`}>
                    ${"\xA0\xA0".repeat(u)}${m(c.label,t)}
                  </option>`)}
              ${this._faults?.some(c=>c.device===l.id)?d`<option value=${`${l.id}|${re}`} ?selected=${i===`${l.id}|${re}`}>
                    ${o(t,"faults")}
                  </option>`:h}
            </optgroup>`)}
          <option value=${`${this._device??""}|${ne}`} ?selected=${this._menu===ne}>
            ${o(t,"journal")}
          </option>
          <option value=${`${this._device??""}|${se}`} ?selected=${this._menu===se}>
            ${o(t,"snapshots")}
          </option>
          <option value=${`${this._device??""}|${fe}`} ?selected=${this._menu===fe}>
            ${o(t,"definitions")}
          </option>
        </select></label
      >`}let r=(i,l,c,u,p="")=>{let _=!this._searchActive()&&this._device===i&&this._menu===l;return d`<li>
        <button
          class="menu depth${u}"
          aria-current=${_?"page":"false"}
          @click=${()=>n(i,l)}
        >
          <span>${c}</span>
          ${p?d`<span class="nav-badge">${p}</span>`:h}
        </button>
      </li>`};return d`<ul>
      ${r(this._device??"",F,o(t,"overview"),0)}
      <li class="nav-sep" role="separator"></li>
      ${e.devices.map(i=>{let l=this._faultBadge(i.id),c=i.programs.some(u=>this._weekDraft[u.key]!==void 0);return d`<li>
          <span class="device">${m(i.label,t)}</span>
          <ul>
            ${Q(i.menus).map(([u,p])=>{let _=this._menuPendingCount(i,u.id),g=u.id===Ze&&c?"\u2022":_>0?String(_):"";return r(i.id,u.id,m(u.label,t),p,g)})}
            ${this._faults?.some(u=>u.device===i.id)?r(i.id,re,o(t,"faults"),0,l>0?String(l):""):h}
          </ul>
        </li>`})}
      <li class="nav-sep" role="separator"></li>
      ${r(this._device??"",ne,o(t,"journal"),0)}
      ${r(this._device??"",se,o(t,"snapshots"),0)}
      ${r(this._device??"",fe,o(t,"definitions"),0)}
    </ul>`}_device_view(e){let t=this._lang,n=e.menus.find(l=>l.id===this._menu),r=[e.addresses.length?`${o(t,"address")} ${e.addresses.join(", ")}`:"",e.software?`${o(t,"software")} ${e.software}`:"",e.hardware?`${o(t,"hardware")} ${e.hardware}`:""].filter(Boolean),i=Q(e.menus).filter(([l])=>l.id===this._menu||Ke(e.menus,l.id,this._menu??"")).map(([l])=>[l,e.rows.filter(c=>c.menu===l.id)]).filter(([,l])=>l.length);return d`<h2>${m(e.label,t)}${n?d` — ${m(n.label,t)}`:h}</h2>
      ${r.length?d`<p class="secondary">${r.join(" \xB7 ")}</p>`:h}
      ${e.rows.some(l=>!l.listened&&l.read&&!l.passive)?this._readBar(e.id):h}
      ${this._menu===Ze?this._programs_view(e):h}
      ${i.length?d`<p class="secondary">${o(t,"write_hint")}</p>`:h}
      ${i.map(([l,c])=>d`${l.id!==this._menu?d`<h3>${m(l.label,t)}</h3>`:h}
          <div class="table-tools">
            ${c.some(u=>!u.listened&&u.read&&!u.passive)?this._readBar(e.id,l.id):h}
            ${c.some(u=>u.follow&&!u.follow.blocked)?d`<span>
                  <button class="ghost" @click=${()=>this._pending=_e(this._pending,c.map(u=>u.follow),!0)}>
                    ${o(t,"follow_all")}</button>
                  <button class="ghost" @click=${()=>this._pending=_e(this._pending,c.map(u=>u.follow),!1)}>
                    ${o(t,"follow_none")}</button>
                </span>`:h}
          </div>
          ${this._table(c)}`)}`}_codeHeader(){let e=this._lang,t={"":"asc",asc:"desc",desc:""},n=this._codeSort;return d`<th scope="col" aria-sort=${n==="asc"?"ascending":n==="desc"?"descending":"none"}>
      <button type="button" class="sort" title=${o(e,"sort_by_code")} @click=${()=>this._codeSort=t[n]}>
        ${o(e,"code")}<span aria-hidden="true">${n==="asc"?" \u25B2":n==="desc"?" \u25BC":" \u2195"}</span>
      </button>
    </th>`}_codeCell(e){let t=qe(e);if(!t)return d`<td></td>`;let n=Dt(e,this._lang);return d`<td class="nowrap code"><abbr title=${n} aria-label=${`${t} (${n})`}>${t}</abbr></td>`}_table(e){let t=this._lang;return this._tick,e=Mt(e,this._codeSort),d`<div class="scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">${o(t,"name")}</th>
              ${this._codeHeader()}
              <th scope="col">${o(t,"value")}</th>
              <th scope="col">${o(t,"age")}</th>
              <th scope="col">${o(t,"range")}</th>
              <th scope="col">${o(t,"write")}</th>
              <th scope="col">${o(t,"entity")}</th>
              <th scope="col">${o(t,"follow")}</th>
            </tr>
          </thead>
          <tbody>
            ${e.map(n=>{let r=L(n,this._readings),i=He(n,r,t),l=vt(m(n.description,t),m(n.label,t))?"":m(n.description,t);return d`<tr>
                <th scope="row">
                  ${m(n.label,t)}
                  ${l?d`<div class="description">${l}</div>`:h}
                </th>
                ${this._codeCell(n)}
                <td class="nowrap num">${i??d`<span class="secondary">${o(t,Pe(n))}</span>`}${this._spark(n)}</td>
                <td class="secondary nowrap">
                  ${r?this._age(r):""}${r?.kept?d`<div class="kept">${o(t,"kept")}</div>`:h}${n.passive?d`<div>${o(t,"passive")}</div>`:h}${r?.once&&!n.passive?d`<div class="kept">${o(t,"read_once")}</div>`:h}
                </td>
                <td class="nowrap num">${We(n,t)}</td>
                <td>${this._writeCell(n)}</td>
                <td>
                  ${n.entity_id?d`<button class="ghost" @click=${()=>this._open(n.entity_id)}>${o(t,"open")}</button>`:h}
                </td>
                <td class="follow-cell">${this._followCell(n.follow,!1,m(n.label,t))}</td>
              </tr>${this._editing===n.key?d`<tr class="edit-row"><td colspan="8">${this._editForm(n)}</td></tr>`:h}`})}
          </tbody>
        </table>
      </div>`}_programs_view(e){let t=this._lang,n=x[t]??x.en,r=this._tree?.writes;return d`${e.programs.map(i=>{let l=this._programs[i.key],c=this._weekDraft[i.key],u=c!==void 0,p=u?this._changed(i):[],_=u?Object.fromEntries(Object.entries(c).map(([y,$])=>{let b=q($);return[y,"error"in b?b.error:null]})):{},g=Object.values(_).some(Boolean),f=i.edited_on?o(t,"edited_on_program",{program:m(i.edited_on.label,t),device:m(i.edited_on.device,t)}):i.read?i.listened?i.writable?o(t,"editable"):o(t,"not_editable"):o(t,"program_not_listened"):o(t,"not_read_program"),v=this._weekResult[i.key];return d`<section class="program">
        <h3>
          ${m(i.label,t)}
          ${i.stored_only?d`<span class="badge">${o(t,"stored_only_badge")}</span>`:h}
          ${i.entity_id?d`<button class="link" @click=${()=>this._open(i.entity_id)}>${o(t,"open")}</button>`:h}
          ${i.writable&&r&&!u?d`<button class="link" @click=${()=>this._startWeek(i)}>${o(t,"edit_days")}</button>`:h}
          ${r&&!u&&this._tree&&me(l,void 0)&&Ue(this._tree,i).length?d`<button class="link" aria-expanded=${this._copy?.from===i.key?"true":"false"}
                @click=${()=>this._copy=this._copy?.from===i.key?void 0:{from:i.key,to:""}}>
                ${o(t,"copy_program")}</button>`:h}
          ${this._followCell(i.follow)}
        </h3>
        <p class="secondary">${f}</p>
        ${this._copyBox(i)}
        ${i.stored_only?d`<p class="secondary">${o(t,"stored_only_note")}</p>`:h}
        ${i.read&&!i.listened?this._queued[i.key]!==void 0?d`<p class="secondary" role="status">${Oe(this._queued[i.key],t)}</p>`:d`<p>
                <button class="link" @click=${()=>this._readProgram(i.key)}>${o(t,"read_now")}</button>
                <span class="secondary"
                  >${o(t,"read_cost",{n:i.to_read,s:Math.round(i.to_read*2.2)})}</span
                >
              </p>`:h}
        ${u?d`<p class="secondary">${o(t,"drag_hint")}</p>`:h}
        ${u?d`<table class="week">
          <caption class="visually-hidden">${m(i.label,t)}</caption>
          <thead>
            <tr>
              <th scope="col"><span class="visually-hidden">${o(t,"programs")}</span></th>
              <td class="scale" aria-hidden="true">
                ${[0,6,12,18,24].map(y=>d`<span style="left:${y/24*100}%">${y}</span>`)}
              </td>
            </tr>
          </thead>
          <tbody>
            ${n.map((y,$)=>{let b=String($+1);if(u){let I=q(c[b]),ae="ranges"in I?I.ranges:[],oe=_[b]??this._dragError[`${i.key}|${b}`]??null,k=this._dragPreview?.program===i.key&&this._dragPreview.day===b?this._dragPreview:void 0;return d`<tr class=${p.includes(b)?"changed":""}>
                  <th scope="row">${y}</th>
                  <td>
                    <div
                      class="day editable"
                      aria-hidden="true"
                      @pointerdown=${w=>this._dragStart(w,i.key,b)}
                      @pointermove=${w=>this._dragMove(w)}
                      @pointerup=${w=>this._dragEnd(w)}
                      @pointercancel=${()=>this._dragCancel()}
                    >
                      ${ae.map(([w,j],Yt)=>d`<span
                          class="bar"
                          title=${o(t,"bar_remove_hint",{range:`${H(w)}-${H(j)}`})}
                          style="left:${w/1440*100}%;width:${(j-w)/1440*100}%"
                          @click=${()=>this._removeRange(i.key,b,Yt)}
                        ></span>`)}
                      ${k?d`<span
                              class="bar preview"
                              style="left:${k.start/1440*100}%;width:${(k.end-k.start)/1440*100}%"
                            ></span>
                            <span
                              class="drag-label"
                              style="left:${(k.start+k.end)/2880*100}%"
                            >${H(k.start)}–${H(k.end)}</span>`:h}
                    </div>
                    <div class="day-edit">
                      <input
                        type="text"
                        aria-label=${y}
                        aria-invalid=${oe?"true":"false"}
                        placeholder=${l?.[b]==null?o(t,"day_unread"):""}
                        .value=${c[b]}
                        @input=${w=>this._setDay(i.key,b,w.target.value)}
                      />
                      <button
                        class="ghost"
                        type="button"
                        ?disabled=${c[b].trim()===""||c[b].trim()==="-"}
                        @click=${()=>this._setDay(i.key,b,"-")}
                      >
                        ${o(t,"clear_day")}
                      </button>
                      <label class="secondary"
                        >${o(t,"copy_to")}
                        <select
                          @change=${w=>{let j=w.target;j.value&&this._copyDay(i.key,b,j.value),j.value=""}}
                        >
                          <option value="">…</option>
                          <option value="all">${o(t,"copy_all")}</option>
                          <option value="weekdays">${o(t,"copy_weekdays")}</option>
                          <option value="weekend">${o(t,"copy_weekend")}</option>
                          ${n.map((w,j)=>j===$?h:d`<option value=${String(j+1)}>${w}</option>`)}
                        </select></label
                      >
                    </div>
                    ${oe?d`<div class="error" role="alert">${o(t,oe)}</div>`:h}
                  </td>
                </tr>`}return h})}
          </tbody>
        </table>`:d`<weishaupt-week-grid
              .days=${l}
              language=${t}
              unread=${o(t,i.listened?"day_unread":"not_listened")}
              caption=${m(i.label,t)}
              today=${At(new Date)}
            ></weishaupt-week-grid>`}
        ${u&&r?d`<p class="secondary">
                ${o(t,p.length===1?"cost_one":"cost",{days:p.length,writes:p.length*3,used:r.writes_last_hour,max:r.max_per_hour})}
              </p>
              ${this._switchOn()?h:this._switchOffHint()}
              <div class="actions">
                <button class="link" @click=${()=>{let y={...this._weekDraft};delete y[i.key],this._weekDraft=y}}>${o(t,"discard")}</button>
                <button class="primary" ?disabled=${this._busy||g||!p.length||!this._switchOn()}
                  @click=${()=>this._writeWeek(i)}>${o(t,"write_days")}</button>
              </div>`:h}
        ${v?d`<p class=${v.error?"error":"secondary"} role="status">
              ${v.text}
              <button class="ghost" type="button" aria-label=${o(t,"dismiss")} @click=${()=>this._dismissWeekResult(i.key)}>×</button>
            </p>`:h}
      </section>`})}`}_sparkIds(){let e=this._tree?.devices.find(r=>r.id===this._device);if(!e||!this._menu)return[];let t=new Set(e.menus.filter(r=>r.id===this._menu||Ke(e.menus,r.id,this._menu)).map(r=>r.id)),n=e.rows.filter(r=>t.has(r.menu)&&r.follow?.enabled&&!r.follow.blocked).map(r=>r.follow.entity_id).filter(r=>{let i=this.hass.states[r]?.state;return i!==void 0&&i!==""&&Number.isFinite(Number(i))});return[...new Set(n)].slice(0,60)}async _loadHistory(){let e=Date.now(),t=this._sparkIds().filter(n=>e-(this._historyAt[n]??0)>5*6e4);if(t.length){for(let n of t)this._historyAt[n]=e;try{let n=await this.hass.callWS({type:"history/history_during_period",start_time:new Date(e-24*36e5).toISOString(),entity_ids:t,minimal_response:!0,no_attributes:!0,significant_changes_only:!0});this._history={...this._history,...Object.fromEntries(t.map(r=>[r,Kt(n[r])]))}}catch{}}}_spark(e){let t=e.follow?.entity_id,n=t?this._history?.[t]:void 0;if(!t||!n?.length)return h;let r=Date.now()/1e3,i=r-24*3600,l=Zt(n,i,r,80,18);if(!l)return h;let c=e.unit?` ${e.unit}`:"",u=Gt([t],new Date(i*1e3)),p=g=>`${g.toLocaleString(O(this._lang),{maximumFractionDigits:2})}${c}`,_=o(this._lang,"spark_title",{min:p(l.min),max:p(l.max)});return d`<a class="spark" href=${u} title=${_} aria-label=${_}
      @click=${g=>this._navigate(g,u)}>
      <svg viewBox="0 0 80 18" width="80" height="18" aria-hidden="true"><path d=${l.d}></path></svg>
    </a>`}_navigate(e,t){e.ctrlKey||e.metaKey||e.shiftKey||e.button!==0||(e.preventDefault(),history.pushState(null,"",t),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}})))}async _snapshotCall(e){try{return this._snapshotError=void 0,await this.hass.callWS({...e,entry_id:this._entryId})}catch(t){let n=t;this._snapshotError=n?.code==="too_many"?o(this._lang,"snapshot_too_many",{max:vn}):n?.code==="not_found"?o(this._lang,"snapshot_not_found"):n?.message??String(t);return}}async _loadSnapshots(){this._entryId&&(this._snapshots=await this._snapshotCall({type:"weishaupt/panel/snapshots"})??[])}async _takeSnapshot(e){let t=Ve(ee(e,this._readings,this._lang));await this._snapshotCall({type:"weishaupt/panel/snapshot_save",name:this._snapshotName,rows:t})&&(this._snapshotName="",await this._loadSnapshots())}async _snapshot(e){if(!this._snapshotCache[e]){let t=await this._snapshotCall({type:"weishaupt/panel/snapshot",snapshot_id:e});t&&(this._snapshotCache[e]=t)}return this._snapshotCache[e]}async _startCompare(e,t=S){let n=await this._snapshot(e),r=t===S?S:await this._snapshot(t);n&&r&&(this._compare={a:n,b:r})}async _deleteSnapshot(e){if(this._deleting!==e){this._deleting=e;return}this._deleting=void 0,await this._snapshotCall({type:"weishaupt/panel/snapshot_delete",snapshot_id:e}),delete this._snapshotCache[e],this._compare&&(this._compare.a.id===e||this._compare.b!==S&&this._compare.b.id===e)&&(this._compare=void 0),await this._loadSnapshots()}_snapshotsView(e){let t=this._lang,n=ee(e,this._readings,t),r=n.filter(u=>u.raw!==null).length,i=this._snapshots,l=u=>new Date(u*1e3).toLocaleString(O(t)),c=u=>u.name||l(u.time);return d`<h2>${o(t,"snapshots")}</h2>
      <p class="secondary">${o(t,"snapshots_hint",{read:r,total:n.length})}</p>
      <form class="snapshot-take" @submit=${u=>{u.preventDefault(),this._takeSnapshot(e)}}>
        <label>${o(t,"snapshot_name")}
          <input type="text" maxlength="80" .value=${this._snapshotName}
            @input=${u=>this._snapshotName=u.target.value} />
        </label>
        <button class="primary" type="submit" ?disabled=${!r}>${o(t,"snapshot_take",{n:r})}</button>
      </form>
      ${this._snapshotError?d`<p class="error" role="alert">${this._snapshotError}</p>`:h}
      ${i===void 0?d`<p class="secondary">${o(t,"loading")}</p>`:i.length===0?d`<p class="secondary">${o(t,"snapshots_empty")}</p>`:d`<div class="scroll"><table>
              <thead><tr>
                <th scope="col">${o(t,"journal_time")}</th>
                <th scope="col">${o(t,"snapshot_name")}</th>
                <th scope="col">${o(t,"journal_user")}</th>
                <th scope="col">${o(t,"snapshot_count")}</th>
                <th scope="col">${o(t,"definitions")}</th>
                <th scope="col"><span class="visually-hidden">${o(t,"snapshot_actions")}</span></th>
              </tr></thead>
              <tbody>${i.map(u=>d`<tr>
                <td class="nowrap">${l(u.time)}</td>
                <td>${u.name}</td>
                <td>${u.user??"\u2014"}</td>
                <td class="num">${u.count}</td>
                <td>${u.definitions??"\u2014"}</td>
                <td class="nowrap">
                  <button class="link" @click=${()=>this._startCompare(u.id)}>${o(t,"snapshot_compare")}</button>
                  <button class=${this._deleting===u.id?"primary":"ghost"} @click=${()=>this._deleteSnapshot(u.id)}>
                    ${o(t,this._deleting===u.id?"snapshot_delete_confirm":"snapshot_delete")}</button>
                </td>
              </tr>`)}</tbody>
            </table></div>`}
      ${this._compare&&i?this._comparison(this._compare,i,n,c):h}`}_comparison(e,t,n,r){let i=this._lang,{a:l,b:c}=e,u=c===S?Ve(n):c.rows,p=Vt(l.rows,u,n),_=c===S?S:c.id;return d`<section class="comparison">
      <h3>${o(i,"snapshot_comparing",{name:r(l)})}
        <select aria-label=${o(i,"snapshot_with")}
          @change=${g=>this._startCompare(l.id,g.target.value)}>
          <option value=${S} ?selected=${_===S}>${o(i,"snapshot_now")}</option>
          ${t.filter(g=>g.id!==l.id).map(g=>d`<option value=${g.id} ?selected=${_===g.id}>
            ${r(g)}</option>`)}
        </select>
        <button class="ghost" type="button" aria-label=${o(i,"dismiss")} @click=${()=>this._compare=void 0}>×</button>
      </h3>
      <p class="secondary">
        ${p.length?o(i,p.length===1?"snapshot_differences_one":"snapshot_differences",{n:p.length}):o(i,"snapshot_same")}
        ${c===S?o(i,"snapshot_now_hint"):h}
      </p>
      ${p.length?d`<div class="scroll"><table>
            <thead><tr>
              <th scope="col">${o(i,"col_device")}</th>
              <th scope="col">${o(i,"col_menu")}</th>
              <th scope="col">${o(i,"col_label")}</th>
              <th scope="col">${r(l)}</th>
              <th scope="col">${c===S?o(i,"snapshot_now_column"):r(c)}</th>
            </tr></thead>
            <tbody>${p.map(g=>d`<tr>
              <td>${g.device}</td><td>${g.menu}</td><td>${g.label}</td>
              <td>${g.before??d`<span class="secondary">${o(i,"snapshot_absent")}</span>`}</td>
              <td>${g.after??d`<span class="secondary">${o(i,"snapshot_absent")}</span>`}</td>
            </tr>`)}</tbody>
          </table></div>`:h}
    </section>`}async _loadJournal(){if(this._entryId)try{this._journal=await this.hass.callWS({type:"weishaupt/panel/journal",entry_id:this._entryId,language:this._lang})}catch(e){this._error=e.message}}_journalView(){let e=this._lang,t=this._journal;return d`<h2>${o(e,"journal")}</h2>
      <p class="secondary">
        ${o(e,"journal_hint",{n:yn})}
        <button class="link" @click=${()=>this._loadJournal()}>${o(e,"journal_refresh")}</button>
      </p>
      ${t===void 0?d`<p class="secondary">${o(e,"loading")}</p>`:t.length===0?d`<p class="secondary">${o(e,"journal_empty")}</p>`:d`<div class="scroll">
              <table>
                <thead>
                  <tr>
                    ${["journal_time","journal_user","journal_what","journal_change","journal_read_back","journal_result","journal_frames"].map(n=>d`<th scope="col">${o(e,n)}</th>`)}
                  </tr>
                </thead>
                <tbody>
                  ${t.map(n=>{let r=Nt(n,e);return d`<tr>
                      <td class="nowrap">${new Date(n.time*1e3).toLocaleString(O(e))}</td>
                      <td>${r.user}</td>
                      <td>${r.what}</td>
                      <td>${r.change}</td>
                      <td>${r.read_back}</td>
                      <td>${r.result}</td>
                      <td><code>${r.frames}</code></td>
                    </tr>`})}
                </tbody>
              </table>
            </div>`}`}_entryEntities(e){let t=new Set;for(let n of e.devices)for(let r of n.rows)r.entity_id&&t.add(r.entity_id),r.follow&&t.add(r.follow.entity_id);return t}_faultDevice(e,t){let n=Be(t,e.devices,this._faults??[]),r=e.devices.find(l=>l.id===n?.device);if(r)return m(r.label,this._lang);let i=this.hass.states[t.entity_id];return i?Ie(this.hass,{slot:"",entity_id:t.entity_id,state:i}):t.entity_id}_faultLink(e,t){let n=this._lang,r=Be(t,e.devices,this._faults??[]);return r?d`<button
      class="link"
      @click=${()=>{this._device=r.device,this._menu=r.faults?re:r.menu??void 0,this._searchActive()&&this._clearSearch()}}
    >
      ${o(n,r.faults?"fault_banner_open":"fault_banner_value")}
    </button>`:d`<button class="link" @click=${()=>this._open(t.entity_id)}>${o(n,"fault_banner_value")}</button>`}_faultBanner(e){let t=this._lang,n=Fe(this.hass,this._entryEntities(e)).faults;if(!n.length)return h;let r=n.slice(0,3);return d`<div class="message error fault-banner" role="alert">
      ${r.map(i=>d`<div>
          ${o(t,"fault_banner",{device:this._faultDevice(e,i),fault:i.text??i.code??o(t,"ov_fault_bit")})}
          ${this._faultLink(e,i)}
        </div>`)}
      ${n.length>r.length?d`<div>
            <button class="link" @click=${()=>this._menu=F}>${o(t,"fault_banner_more",{n:n.length-r.length})}</button>
          </div>`:h}
    </div>`}_overview(e){let t=this._lang,n=Fe(this.hass,this._entryEntities(e)),r=e.writes;return d`<h2>${o(t,"ov_title")}</h2>
      <p class="secondary">
        ${o(t,"ov_hint")} · ${o(t,"ov_definitions",{version:e.definitions.version})}${r?d` · ${o(t,"writes")}: ${o(t,this._switchOn()?"switch_on":"switch_off")},
              ${o(t,"per_hour",{n:r.writes_last_hour,max:r.max_per_hour})}`:h}
      </p>
      <h3>${o(t,"ov_faults")}</h3>
      ${n.faults.length?d`<ul class="ov-faults">
            ${n.faults.map(i=>d`<li>
                <strong>${this._faultDevice(e,i)}</strong>
                — ${i.text??i.code??o(t,"ov_fault_bit")} ${this._faultLink(e,i)}
              </li>`)}
          </ul>`:d`<p class="secondary">${o(t,"ov_no_fault")}</p>`}
      ${n.units.length?d`<div class="overview">
            ${n.units.map(i=>d`<section class="ov-unit">
                <h3>${Lt(this.hass,i,t)}</h3>
                <dl>
                  ${i.facts.map(l=>d`<dt>${Ie(this.hass,l)}</dt>
                      <dd><button class="link" @click=${()=>this._open(l.entity_id)}>${Ot(this.hass,l.state)}</button></dd>`)}
                </dl>
              </section>`)}
          </div>`:d`<p class="secondary">${o(t,"ov_empty")}</p>`}`}_definitions(e){let t=this._lang,n=e.definitions,r=l=>{if(!l.length)return d`${o(t,"none")}`;let c=d`<ul>${l.map(p=>d`<li><code>${p}</code></li>`)}</ul>`;if(l.length<=5)return c;let u=o(t,l.length===1?"items_count_one":"items_count",{n:l.length});return d`<details><summary>${u}</summary>${c}</details>`},i=e.writes;return d`<h2>${o(t,"definitions")}</h2>
      <dl>
        <dt>${o(t,"in_use")}</dt>
        <dd>
          ${n.version}${n.commit?d` <code>${n.commit.slice(0,7)}</code>`:h} —
          ${n.source==="bundled"?o(t,"source_bundled"):o(t,"source_file",{file:n.source})}
        </dd>
        <dt>${o(t,"ebusd")}</dt>
        <dd>
          ${e.ebusd.endpoint??"?"} · ${e.ebusd.version??"?"}${e.ebusd.own_address?` (${e.ebusd.own_address})`:""} ·
          ${o(t,"capability",{value:e.ebusd.capability})} ·
          ${o(t,e.ebusd.mode==="follow"?"mode_follow":"mode_pinned",{n:e.ebusd.endpoints.length})}
        </dd>
        <dt>${o(t,"writes")}</dt>
        <dd>
          ${i?d`${o(t,this._switchOn()?"switch_on":"switch_off")} ·
              ${o(t,"capability",{value:i.capability})} ·
              ${o(t,"per_hour",{n:i.writes_last_hour,max:i.max_per_hour})}`:o(t,"writes_off")}
        </dd>
        <dt>${o(t,"messages")}</dt>
        <dd>
          ${o(t,"readable",{usable:n.usable,readable:n.usable+n.not_usable.filter(l=>l.reason==="mismatch"||l.reason==="other").length})}
        </dd>
        <dt>${o(t,"not_usable")}</dt>
        <dd>${r(yt(n.not_usable,t))}</dd>
        <dt>${o(t,"refused")}</dt>
        <dd>${r(Object.entries(n.refused).map(([l,c])=>`${l}: ${c}`))}</dd>
        <dt>${o(t,"mismatches")}</dt>
        <dd>${r(n.mismatches.map(l=>`${l.key}: ${l.reason}${l.detail?` (${l.detail})`:""}`))}</dd>
        <dt>${o(t,"unknown_addresses")}</dt>
        <dd>${r(e.unknown_addresses)}</dd>
        <dt>${o(t,"named_from_metadata")}</dt>
        <dd>
          ${r(n.named_from_metadata.map(l=>l.disabled?`${l.entity_id} (${o(t,"disabled")})`:l.entity_id))}
        </dd>
        <dt>${o(t,"not_named")}</dt>
        <dd>${r(n.not_named)}</dd>
        ${i?d`<dt>${o(t,"read_only_settings")}</dt>
              <dd>${r(i.read_only.map(l=>`${l.key}: ${l.reason}`))}</dd>`:h}
      </dl>`}};ie.properties={hass:{attribute:!1},narrow:{type:Boolean},_installations:{state:!0},_entryId:{state:!0},_tree:{state:!0},_readings:{state:!0},_programs:{state:!0},_available:{state:!0},_device:{state:!0},_menu:{state:!0},_error:{state:!0},_tick:{state:!0},_queued:{state:!0},_reloading:{state:!0},_editing:{state:!0},_draft:{state:!0},_rowResult:{state:!0},_busy:{state:!0},_dialog:{state:!0},_weekDraft:{state:!0},_weekResult:{state:!0},_faults:{state:!0},_reads:{state:!0},_pending:{state:!0},_followNote:{state:!0},_hideZeroFaults:{state:!0},_query:{state:!0},_filter:{state:!0},_codeSort:{state:!0},_dragPreview:{state:!0},_dragError:{state:!0},_journal:{state:!0},_history:{state:!0},_copy:{state:!0},_snapshots:{state:!0},_snapshotName:{state:!0},_compare:{state:!0},_snapshotError:{state:!0},_deleting:{state:!0}},ie.styles=U`
    .read-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin: 4px 0;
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
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 12px;
    }
    .ov-unit {
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      padding: 8px 12px;
    }
    .ov-unit h3 {
      margin: 0 0 6px;
    }
    .ov-unit dl {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, max-content);
      gap: 2px 12px;
      margin: 0;
    }
    .ov-unit dt {
      color: var(--secondary-text-color);
    }
    .ov-unit dd {
      margin: 0;
      text-align: right;
      overflow-wrap: anywhere;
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
  `;customElements.get("weishaupt-panel")||customElements.define("weishaupt-panel",ie);function Xt(a){let[s,e]=a.split(":").map(Number);return s*60+(e||0)}export{ie as WeishauptPanel};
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
