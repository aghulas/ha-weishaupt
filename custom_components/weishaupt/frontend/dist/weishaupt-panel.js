var ae=globalThis,le=ae.ShadowRoot&&(ae.ShadyCSS===void 0||ae.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ge=Symbol(),Je=new WeakMap,I=class{constructor(n,e,t){if(this._$cssResult$=!0,t!==ge)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=n,this.t=e}get styleSheet(){let n=this.o,e=this.t;if(le&&n===void 0){let t=e!==void 0&&e.length===1;t&&(n=Je.get(e)),n===void 0&&((this.o=n=new CSSStyleSheet).replaceSync(this.cssText),t&&Je.set(e,n))}return n}toString(){return this.cssText}},Xe=o=>new I(typeof o=="string"?o:o+"",void 0,ge),z=(o,...n)=>{let e=o.length===1?o[0]:n.reduce((t,s,r)=>t+(i=>{if(i._$cssResult$===!0)return i.cssText;if(typeof i=="number")return i;throw Error("Value passed to 'css' function must be a 'css' function result: "+i+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+o[r+1],o[0]);return new I(e,o,ge)},Ye=(o,n)=>{if(le)o.adoptedStyleSheets=n.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of n){let t=document.createElement("style"),s=ae.litNonce;s!==void 0&&t.setAttribute("nonce",s),t.textContent=e.cssText,o.appendChild(t)}},ye=le?o=>o:o=>o instanceof CSSStyleSheet?(n=>{let e="";for(let t of n.cssRules)e+=t.cssText;return Xe(e)})(o):o;var{is:Zt,defineProperty:Gt,getOwnPropertyDescriptor:Qt,getOwnPropertyNames:es,getOwnPropertySymbols:ts,getPrototypeOf:ss}=Object,de=globalThis,Ze=de.trustedTypes,ns=Ze?Ze.emptyScript:"",rs=de.reactiveElementPolyfillSupport,V=(o,n)=>o,be={toAttribute(o,n){switch(n){case Boolean:o=o?ns:null;break;case Object:case Array:o=o==null?o:JSON.stringify(o)}return o},fromAttribute(o,n){let e=o;switch(n){case Boolean:e=o!==null;break;case Number:e=o===null?null:Number(o);break;case Object:case Array:try{e=JSON.parse(o)}catch{e=null}}return e}},Qe=(o,n)=>!Zt(o,n),Ge={attribute:!0,type:String,converter:be,reflect:!1,useDefault:!1,hasChanged:Qe};Symbol.metadata??=Symbol("metadata"),de.litPropertyMetadata??=new WeakMap;var A=class extends HTMLElement{static addInitializer(n){this._$Ei(),(this.l??=[]).push(n)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(n,e=Ge){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(n)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(n,e),!e.noAccessor){let t=Symbol(),s=this.getPropertyDescriptor(n,t,e);s!==void 0&&Gt(this.prototype,n,s)}}static getPropertyDescriptor(n,e,t){let{get:s,set:r}=Qt(this.prototype,n)??{get(){return this[e]},set(i){this[e]=i}};return{get:s,set(i){let l=s?.call(this);r?.call(this,i),this.requestUpdate(n,l,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(n){return this.elementProperties.get(n)??Ge}static _$Ei(){if(this.hasOwnProperty(V("elementProperties")))return;let n=ss(this);n.finalize(),n.l!==void 0&&(this.l=[...n.l]),this.elementProperties=new Map(n.elementProperties)}static finalize(){if(this.hasOwnProperty(V("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(V("properties"))){let e=this.properties,t=[...es(e),...ts(e)];for(let s of t)this.createProperty(s,e[s])}let n=this[Symbol.metadata];if(n!==null){let e=litPropertyMetadata.get(n);if(e!==void 0)for(let[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let s=this._$Eu(e,t);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(n){let e=[];if(Array.isArray(n)){let t=new Set(n.flat(1/0).reverse());for(let s of t)e.unshift(ye(s))}else n!==void 0&&e.push(ye(n));return e}static _$Eu(n,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof n=="string"?n.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(n=>this.enableUpdating=n),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(n=>n(this))}addController(n){(this._$EO??=new Set).add(n),this.renderRoot!==void 0&&this.isConnected&&n.hostConnected?.()}removeController(n){this._$EO?.delete(n)}_$E_(){let n=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(n.set(t,this[t]),delete this[t]);n.size>0&&(this._$Ep=n)}createRenderRoot(){let n=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Ye(n,this.constructor.elementStyles),n}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(n=>n.hostConnected?.())}enableUpdating(n){}disconnectedCallback(){this._$EO?.forEach(n=>n.hostDisconnected?.())}attributeChangedCallback(n,e,t){this._$AK(n,t)}_$ET(n,e){let t=this.constructor.elementProperties.get(n),s=this.constructor._$Eu(n,t);if(s!==void 0&&t.reflect===!0){let r=(t.converter?.toAttribute!==void 0?t.converter:be).toAttribute(e,t.type);this._$Em=n,r==null?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(n,e){let t=this.constructor,s=t._$Eh.get(n);if(s!==void 0&&this._$Em!==s){let r=t.getPropertyOptions(s),i=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:be;this._$Em=s;let l=i.fromAttribute(e,r.type);this[s]=l??this._$Ej?.get(s)??l,this._$Em=null}}requestUpdate(n,e,t,s=!1,r){if(n!==void 0){let i=this.constructor;if(s===!1&&(r=this[n]),t??=i.getPropertyOptions(n),!((t.hasChanged??Qe)(r,e)||t.useDefault&&t.reflect&&r===this._$Ej?.get(n)&&!this.hasAttribute(i._$Eu(n,t))))return;this.C(n,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(n,e,{useDefault:t,reflect:s,wrapped:r},i){t&&!(this._$Ej??=new Map).has(n)&&(this._$Ej.set(n,i??e??this[n]),r!==!0||i!==void 0)||(this._$AL.has(n)||(this.hasUpdated||t||(e=void 0),this._$AL.set(n,e)),s===!0&&this._$Em!==n&&(this._$Eq??=new Set).add(n))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let n=this.scheduleUpdate();return n!=null&&await n,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,r]of this._$Ep)this[s]=r;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[s,r]of t){let{wrapped:i}=r,l=this[s];i!==!0||this._$AL.has(s)||l===void 0||this.C(s,void 0,r,l)}}let n=!1,e=this._$AL;try{n=this.shouldUpdate(e),n?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw n=!1,this._$EM(),t}n&&this._$AE(e)}willUpdate(n){}_$AE(n){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(n)),this.updated(n)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(n){return!0}update(n){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(n){}firstUpdated(n){}};A.elementStyles=[],A.shadowRootOptions={mode:"open"},A[V("elementProperties")]=new Map,A[V("finalized")]=new Map,rs?.({ReactiveElement:A}),(de.reactiveElementVersions??=[]).push("2.1.2");var Re=globalThis,et=o=>o,ce=Re.trustedTypes,tt=ce?ce.createPolicy("lit-html",{createHTML:o=>o}):void 0,at="$lit$",T=`lit$${Math.random().toFixed(9).slice(2)}$`,lt="?"+T,is=`<${lt}>`,P=document,K=()=>P.createComment(""),J=o=>o===null||typeof o!="object"&&typeof o!="function",Ee=Array.isArray,os=o=>Ee(o)||typeof o?.[Symbol.iterator]=="function",ve=`[ 	
\f\r]`,B=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,st=/-->/g,nt=/>/g,j=RegExp(`>|${ve}(?:([^\\s"'>=/]+)(${ve}*=${ve}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),rt=/'/g,it=/"/g,dt=/^(?:script|style|textarea|title)$/i,Ae=o=>(n,...e)=>({_$litType$:o,strings:n,values:e}),d=Ae(1),$s=Ae(2),xs=Ae(3),D=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),ot=new WeakMap,M=P.createTreeWalker(P,129);function ct(o,n){if(!Ee(o)||!o.hasOwnProperty("raw"))throw Error("invalid template strings array");return tt!==void 0?tt.createHTML(n):n}var as=(o,n)=>{let e=o.length-1,t=[],s,r=n===2?"<svg>":n===3?"<math>":"",i=B;for(let l=0;l<e;l++){let c=o[l],u,h,_=-1,f=0;for(;f<c.length&&(i.lastIndex=f,h=i.exec(c),h!==null);)f=i.lastIndex,i===B?h[1]==="!--"?i=st:h[1]!==void 0?i=nt:h[2]!==void 0?(dt.test(h[2])&&(s=RegExp("</"+h[2],"g")),i=j):h[3]!==void 0&&(i=j):i===j?h[0]===">"?(i=s??B,_=-1):h[1]===void 0?_=-2:(_=i.lastIndex-h[2].length,u=h[1],i=h[3]===void 0?j:h[3]==='"'?it:rt):i===it||i===rt?i=j:i===st||i===nt?i=B:(i=j,s=void 0);let g=i===j&&o[l+1].startsWith("/>")?" ":"";r+=i===B?c+is:_>=0?(t.push(u),c.slice(0,_)+at+c.slice(_)+T+g):c+T+(_===-2?l:g)}return[ct(o,r+(o[e]||"<?>")+(n===2?"</svg>":n===3?"</math>":"")),t]},X=class o{constructor({strings:n,_$litType$:e},t){let s;this.parts=[];let r=0,i=0,l=n.length-1,c=this.parts,[u,h]=as(n,e);if(this.el=o.createElement(u,t),M.currentNode=this.el.content,e===2||e===3){let _=this.el.content.firstChild;_.replaceWith(..._.childNodes)}for(;(s=M.nextNode())!==null&&c.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let _ of s.getAttributeNames())if(_.endsWith(at)){let f=h[i++],g=s.getAttribute(_).split(T),b=/([.?@])?(.*)/.exec(f);c.push({type:1,index:r,name:b[2],strings:g,ctor:b[1]==="."?$e:b[1]==="?"?xe:b[1]==="@"?ke:q}),s.removeAttribute(_)}else _.startsWith(T)&&(c.push({type:6,index:r}),s.removeAttribute(_));if(dt.test(s.tagName)){let _=s.textContent.split(T),f=_.length-1;if(f>0){s.textContent=ce?ce.emptyScript:"";for(let g=0;g<f;g++)s.append(_[g],K()),M.nextNode(),c.push({type:2,index:++r});s.append(_[f],K())}}}else if(s.nodeType===8)if(s.data===lt)c.push({type:2,index:r});else{let _=-1;for(;(_=s.data.indexOf(T,_+1))!==-1;)c.push({type:7,index:r}),_+=T.length-1}r++}}static createElement(n,e){let t=P.createElement("template");return t.innerHTML=n,t}};function O(o,n,e=o,t){if(n===D)return n;let s=t!==void 0?e._$Co?.[t]:e._$Cl,r=J(n)?void 0:n._$litDirective$;return s?.constructor!==r&&(s?._$AO?.(!1),r===void 0?s=void 0:(s=new r(o),s._$AT(o,e,t)),t!==void 0?(e._$Co??=[])[t]=s:e._$Cl=s),s!==void 0&&(n=O(o,s._$AS(o,n.values),s,t)),n}var we=class{constructor(n,e){this._$AV=[],this._$AN=void 0,this._$AD=n,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(n){let{el:{content:e},parts:t}=this._$AD,s=(n?.creationScope??P).importNode(e,!0);M.currentNode=s;let r=M.nextNode(),i=0,l=0,c=t[0];for(;c!==void 0;){if(i===c.index){let u;c.type===2?u=new Y(r,r.nextSibling,this,n):c.type===1?u=new c.ctor(r,c.name,c.strings,this,n):c.type===6&&(u=new Se(r,this,n)),this._$AV.push(u),c=t[++l]}i!==c?.index&&(r=M.nextNode(),i++)}return M.currentNode=P,s}p(n){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(n,t,e),e+=t.strings.length-2):t._$AI(n[e])),e++}},Y=class o{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(n,e,t,s){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=n,this._$AB=e,this._$AM=t,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let n=this._$AA.parentNode,e=this._$AM;return e!==void 0&&n?.nodeType===11&&(n=e.parentNode),n}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(n,e=this){n=O(this,n,e),J(n)?n===p||n==null||n===""?(this._$AH!==p&&this._$AR(),this._$AH=p):n!==this._$AH&&n!==D&&this._(n):n._$litType$!==void 0?this.$(n):n.nodeType!==void 0?this.T(n):os(n)?this.k(n):this._(n)}O(n){return this._$AA.parentNode.insertBefore(n,this._$AB)}T(n){this._$AH!==n&&(this._$AR(),this._$AH=this.O(n))}_(n){this._$AH!==p&&J(this._$AH)?this._$AA.nextSibling.data=n:this.T(P.createTextNode(n)),this._$AH=n}$(n){let{values:e,_$litType$:t}=n,s=typeof t=="number"?this._$AC(n):(t.el===void 0&&(t.el=X.createElement(ct(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===s)this._$AH.p(e);else{let r=new we(s,this),i=r.u(this.options);r.p(e),this.T(i),this._$AH=r}}_$AC(n){let e=ot.get(n.strings);return e===void 0&&ot.set(n.strings,e=new X(n)),e}k(n){Ee(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,s=0;for(let r of n)s===e.length?e.push(t=new o(this.O(K()),this.O(K()),this,this.options)):t=e[s],t._$AI(r),s++;s<e.length&&(this._$AR(t&&t._$AB.nextSibling,s),e.length=s)}_$AR(n=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);n!==this._$AB;){let t=et(n).nextSibling;et(n).remove(),n=t}}setConnected(n){this._$AM===void 0&&(this._$Cv=n,this._$AP?.(n))}},q=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(n,e,t,s,r){this.type=1,this._$AH=p,this._$AN=void 0,this.element=n,this.name=e,this._$AM=s,this.options=r,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=p}_$AI(n,e=this,t,s){let r=this.strings,i=!1;if(r===void 0)n=O(this,n,e,0),i=!J(n)||n!==this._$AH&&n!==D,i&&(this._$AH=n);else{let l=n,c,u;for(n=r[0],c=0;c<r.length-1;c++)u=O(this,l[t+c],e,c),u===D&&(u=this._$AH[c]),i||=!J(u)||u!==this._$AH[c],u===p?n=p:n!==p&&(n+=(u??"")+r[c+1]),this._$AH[c]=u}i&&!s&&this.j(n)}j(n){n===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,n??"")}},$e=class extends q{constructor(){super(...arguments),this.type=3}j(n){this.element[this.name]=n===p?void 0:n}},xe=class extends q{constructor(){super(...arguments),this.type=4}j(n){this.element.toggleAttribute(this.name,!!n&&n!==p)}},ke=class extends q{constructor(n,e,t,s,r){super(n,e,t,s,r),this.type=5}_$AI(n,e=this){if((n=O(this,n,e,0)??p)===D)return;let t=this._$AH,s=n===p&&t!==p||n.capture!==t.capture||n.once!==t.once||n.passive!==t.passive,r=n!==p&&(t===p||s);s&&this.element.removeEventListener(this.name,this,t),r&&this.element.addEventListener(this.name,this,n),this._$AH=n}handleEvent(n){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,n):this._$AH.handleEvent(n)}},Se=class{constructor(n,e,t){this.element=n,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(n){O(this,n)}};var ls=Re.litHtmlPolyfillSupport;ls?.(X,Y),(Re.litHtmlVersions??=[]).push("3.3.3");var ut=(o,n,e)=>{let t=e?.renderBefore??n,s=t._$litPart$;if(s===void 0){let r=e?.renderBefore??null;t._$litPart$=s=new Y(n.insertBefore(K(),r),r,void 0,e??{})}return s._$AI(o),s};var Te=globalThis,R=class extends A{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let n=super.createRenderRoot();return this.renderOptions.renderBefore??=n.firstChild,n}update(n){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(n),this._$Do=ut(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return D}};R._$litElement$=!0,R.finalized=!0,Te.litElementHydrateSupport?.({LitElement:R});var ds=Te.litElementPolyfillSupport;ds?.({LitElement:R});(Te.litElementVersions??=[]).push("4.2.2");var ue="-",Ce={en:{title:"Weishaupt",installation:"Installation",devices:"Devices",definitions:"Definitions",programs:"Weekly programs",loading:"Loading\u2026",no_installation:"No Weishaupt installation is loaded.",unavailable:"ebusd does not answer: the values shown are the last ones read.",value:"Value",name:"Name",age:"Read",range:"Range",write:"Write",entity:"Entity",open:"Open",comfort:"comfort",regulation:"regulation",read_only:"read only",not_loaded:"not loaded by ebusd",not_listened:"not read: no enabled entity",waiting:"waiting for the first reading",not_available:"not available",seconds_ago:"{n} s ago",minutes_ago:"{n} min ago",hours_ago:"{n} h ago",days_ago:"{n} d ago",passive:"sent by the device",clock_offset:"Clock master",clock_line:"{label}: {text}",clock_ahead:"{n} s ahead",clock_behind:"{n} s behind",clock_on_time:"on time",software:"Software",hardware:"Hardware",address:"Bus address",in_use:"In use",source_bundled:"shipped with the integration",source_file:"file beside the configuration: {file}",refused:"Files not used",mismatches:"Differences with ebusd",named_from_metadata:"Entities named from the definitions",not_named:"Entities waiting for a name",messages:"Messages",usable:"{usable} of {messages} loaded by ebusd as described",writes:"Writes",writes_off:"disabled in the options",switch_on:"switch on",switch_off:"switch off",capability:"run-time checksum: {value}",mode_follow:"follows the running ebusd ({n} known)",mode_pinned:"pinned ({n} known)",per_hour:"{n} of {max} this hour",ebusd:"ebusd",unknown_addresses:"Addresses answering that no definition knows",none:"none",day_unread:"not read yet",day_none:"no range",editable:"editable through its program-day entities",not_editable:"read only: not proven writable on this device",not_read_program:"not loaded by ebusd",program_not_listened:"not read by any enabled entity: read it once now, or enable the program sensor to keep it up to date",write_hint:"Change a setting with its button Change (the writes switch must be on). Comfort: written at once and read back; regulation: after a confirmation in this panel. Open shows the entity.",description:"Description",no_sensor:"no sensor",kept:"kept from before the reload, read again soon",through:"through {circuit}",read_now:"Read now",read_cost:"{n} requests to the bus, about {s} s, once",read_queued:"{n} requests queued; the grid fills in as they are answered",readable:"{usable} of {readable} readable messages loaded by ebusd as described",not_usable:"Messages not read",reason_write_only:"write only",reason_device_absent:"device not on the bus",absent_circuit:"{circuit}: {n} messages, device not on the bus",reason_mismatch:"not loaded as described",reason_superseded:"decoded by the device's own message",reason_other:"not read",disabled:"disabled",reloading:"The integration was reloaded: loading again\u2026",read_only_settings:"Settings left read-only",edit:"Change",write_now:"Write",cancel:"Cancel",confirm:"Write to the controller",confirm_clock:"Send the time",confirm_title:"Confirm: {setting} \u2014 {device}",current:"Current value",new_value:"New value",allowed:"Allowed",path:"Written to bus address {address}, register {register}, from source address {source} ({source_text}). Read back right after.",path_short:"bus address {address}, register {register}, from {source}",regulation_note:"This setting changes how the heating is regulated: it is written after your confirmation.",comfort_note:"Comfort setting: written at once and read back.",writing:"Writing\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Not written: {message}",not_offered_writes_disabled:"writes are not enabled in the options",not_offered:"not offered on this installation: {reason}",switch_off_hint:"The writes switch is off: turn it on to write.",edit_days:"Edit",write_days:"Write the changed days",discard:"Discard changes",copy_to:"Copy to",copy:"Copy",cost:"{days} days changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",cost_one:"1 day changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",interrupted:"no answer from Home Assistant (connection interrupted): the write may or may not have been sent; check the value read back",drag_hint:"Type the ranges, or drag on the bar to add one in quarters of an hour; a click on a range removes it.",day_format:"use HH:MM-HH:MM, up to three ranges, or -",day_quarter:"times must be quarters of an hour, from 00:00 to 24:00",day_order:"a range must end after it starts",day_too_many:"at most three ranges",day_overlap:"ranges must not overlap",set_clock:"Set the clock",clock_confirm:"Will send Home Assistant's time at second 00 of the next minute ({send_at}), to bus address fe from source address 31. If the bus is not free within {late} s of second 00, nothing is sent.",clock_sent:"Sent {requested} ({frame}): {result}",clock_current:"Clock master now: {current}",col_device:"Device",col_menu:"Menu",col_label:"Setting",col_value:"Value",col_unit:"Unit",col_range:"Range (step) or choices",col_writable:"Writable",col_code:"Vendor code",col_scheme:"Code scheme",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Sort by vendor code",report_codes:"Vendor codes: {schemes}.",report:"Printable report",export_csv:"Export CSV",report_title:"Settings of the installation",report_subtitle:"{date} \xB7 definitions {version} \xB7 read by the Weishaupt integration of Home Assistant",report_no_factory:"Factory values: the definitions do not carry them yet. An empty value was not read when the report was made.",report_blocked:"The browser blocked the report window: allow pop-ups for Home Assistant and try again.",faults:"Faults",fault_history:"Fault history",fault_counters:"Fault counters",fault_log:"Fault log of the system manager (selected entry)",fault_code:"Code",fault_text:"Text",fault_slot:"Slot",fault_values:"Values stored with it",fault_number:"Fault",fault_count:"Count",fault_none:"no fault stored",fault_unordered:"Order unknown: the pointer to the last entry is not read.",fault_no_time:"The boiler stores no time with an entry.",fault_log_fields:"Entry {id}: code {code}, type {type}, origin {device}, {time}",fault_log_hint:"The operating unit of the system manager selects the entry shown; selecting another one is a write, which the panel does not do.",faults_unread:"{n} of these messages are read by no enabled entity.",faults_read_once:"Read once on demand: not kept up to date unless their entities are enabled.",read_nothing:"Nothing to request: these messages are already read by enabled entities or waiting.",card_name:"Weishaupt weekly program",card_description:"The week grid of one weekly program of a Weishaupt controller.",card_no_entity:"Choose a program sensor of the Weishaupt integration in the card's settings.",card_missing:"{entity} does not exist, or is disabled: enable it in Settings \u2192 Entities (program sensors are created disabled).",card_unavailable:"{entity} is unavailable: ebusd or the controller does not answer.",card_unread:"not read yet",card_editor_entity:"Program sensor",card_editor_title:"Title (optional)",card_editor_today:"Mark today",card_editor_hint:"Program sensors are created disabled: a program not listed here is enabled in Settings \u2192 Entities.",card_edit:"Edit",card_edited_on:"Read from the store of {device}: change this program there.",edited_on_program:"Read from the store of {device}: change {program} of {device}; a change sent here would be acknowledged and lost.",edited_on_setting:"kept by {device}: changed there",stored_only_badge:"stored only",stored_only_note:"Stored in this device only: not followed by the installation (hot water follows the system manager).",card_type_hint:"Type up to three ranges a day, HH:MM-HH:MM, or - for none; only changed days are written.",card_edit_admin:"Days are changed by administrators, here or in the Weishaupt panel.",card_not_writable:"This program is not proven writable on its device: read only.",card_writing_day:"{day}: writing\u2026",card_written_day:"{day}: written and read back",card_failed_day:"{day}: not written: {message}",card_no_switch:"Writes are not enabled in the options of the integration.",read_queued_one:"1 request queued (about {s} s).",read_queued_n:"{n} requests queued (about {s} s).",read_after_first_pass:"They come after the first pass that follows a start: {n} reads still due, {wait}.",read_after_queue:"They come after {n} reads already due, {wait}.",about_s:"about {n} s",about_min:"about {n} min",read_scope_menu:"Read this menu once",read_scope_device:"Read this device once",read_scope_all:"Read everything once",read_scope_hint:"Rows no enabled entity follows are read once, at the pace of the bus, after what the entities wait for.",read_price_one:"1 request, {time}.",read_price_n:"{n} requests, {time}.",read_start:"Start",read_stop:"Stop",dismiss:"Close",job_running:"Reading: {done} of {total} asked, {read} with a value.",job_done:"Read once: {read} of {total} with a value. Not kept up to date: follow a row to keep it.",job_stopped:"Stopped: {done} of {total} asked, {stopped} withdrawn.",job_reload:"The integration reloaded: the reads not yet asked were dropped.",read_once:"read once",follow:"Follow",follow_all:"Follow all",follow_none:"Follow none",follow_blocked:"disabled by its device",follow_pending:"{n} changes to apply: {enable} to follow, {disable} to stop following.",follow_reload:"Home Assistant reloads the integration about {s} s after an entity is enabled: the panel reloads with it, and reads under way stop.",follow_defaults_off:"{n} of them are followed by default (live values, states, counters): disabled, they are no longer read, their history stops, and dashboards or automations that use them no longer find them.",follow_apply:"Apply",follow_discard:"Discard",follow_done:"{enabled} enabled, {disabled} disabled.",follow_reload_soon:"Home Assistant reloads the integration in about {s} s.",follow_refused:"{n} not changed: disabled by their device or config entry, or not this integration's.",writes_pill_on:"Writes: on ({n}/{max})",writes_pill_off:"Writes: locked",open_switch:"Open writes switch",items_count:"{n} items",items_count_one:"1 item",fault_hide_zero:"Hide zero counters ({n})",fault_all_zero:"All read counters are at 0.",copy_all:"every day",copy_weekdays:"Monday \u2013 Friday",copy_weekend:"Saturday, Sunday",search_placeholder:"Search settings, sensors, codes, keys\u2026",search_clear:"Clear",filter_all:"All",filter_writable:"Writable",filter_followed:"Followed",filter_unread:"Unread",search_results:"{n} matching rows",search_results_one:"1 matching row",search_empty:"No row matches this search.",bar_remove_hint:"{range} \u2014 click to remove",clear_day:"Clear",follow_details:"Show details ({n})",overview:"Overview",ov_title:"Installation overview",ov_hint:"The values of the entities as last read: nothing is asked from the bus.",ov_boiler:"Boiler {n}",ov_oil_boiler:"Oil boiler",ov_system:"System",ov_hot_water:"Hot water",ov_circuit:"Heating circuit",ov_room:"Room unit",ov_empty:"No value of the overview is read: enable the entities of the boilers, the system manager and the circuits.",ov_faults:"Faults pending",ov_no_fault:"No fault pending.",ov_fault_bit:"fault reported",ov_definitions:"Definitions {version}",fault_banner:"Fault on {device}: {fault}",fault_banner_more:"and {n} more",fault_banner_open:"Fault tables",fault_banner_value:"Show the value",inst_card_name:"Weishaupt installation",inst_card_description:"The boilers, the system, hot water, circuits and faults pending at a glance, read only.",inst_card_empty:"No value of the Weishaupt integration is shown: its entities are disabled or not loaded.",inst_card_sections:"Boxes shown",inst_card_faults:"Faults pending",journal:"Write journal",journal_hint:"Each change asked from Home Assistant, kept across restarts (the newest {n}). Nothing is asked from the bus.",journal_empty:"No change written yet.",journal_time:"Time",journal_user:"User",journal_what:"Setting",journal_change:"Before \u2192 after",journal_read_back:"Read back",journal_result:"Result",journal_frames:"Frames",journal_refresh:"Refresh",copy_program:"Copy to another program",copy_program_to:"Copy this week to",copy_before:"Now",copy_after:"After the copy",copy_same:"unchanged",copy_nothing:"The two programs are already the same: nothing to write.",copy_over_limit:"This copy may need {writes} writes and {left} of {max} are left this hour: nothing is written. Try again later, or copy fewer days by editing the program.",copy_write:"Write {n} days",copy_write_one:"Write 1 day",snapshots:"Settings snapshots",snapshots_hint:"A snapshot keeps the settings as read now ({read} of {total} read), to compare them later with the installation or another snapshot. A setting not read is not in it: read the devices once first for a complete snapshot. Nothing is asked from the bus.",snapshot_name:"Name",snapshot_take:"Take a snapshot of {n} settings",snapshots_empty:"No snapshot yet.",snapshot_count:"Settings",snapshot_actions:"Actions",snapshot_compare:"Compare",snapshot_delete:"Delete",snapshot_delete_confirm:"Delete for good",snapshot_comparing:"{name} compared with",snapshot_with:"Compared with",snapshot_now:"now",snapshot_now_column:"Now",snapshot_now_hint:"Now: the values the panel has read, as shown in its tables.",snapshot_differences:"{n} settings differ.",snapshot_differences_one:"1 setting differs.",snapshot_same:"No setting differs among those read in both.",snapshot_absent:"not in it",snapshot_too_many:"{max} snapshots are kept: delete one before taking another.",snapshot_not_found:"This snapshot no longer exists: it was deleted meanwhile.",spark_title:"Last 24 hours: {min} to {max}. Open the history."},fr:{title:"Weishaupt",installation:"Installation",devices:"Appareils",definitions:"D\xE9finitions",programs:"Programmes hebdomadaires",loading:"Chargement\u2026",no_installation:"Aucune installation Weishaupt n'est charg\xE9e.",unavailable:"ebusd ne r\xE9pond pas : les valeurs affich\xE9es sont les derni\xE8res lues.",value:"Valeur",name:"Nom",age:"Lu",range:"Plage",write:"\xC9criture",entity:"Entit\xE9",open:"Ouvrir",comfort:"confort",regulation:"r\xE9gulation",read_only:"lecture seule",not_loaded:"non charg\xE9 par ebusd",not_listened:"non lu : aucune entit\xE9 activ\xE9e",waiting:"en attente de la premi\xE8re lecture",not_available:"non disponible",seconds_ago:"il y a {n} s",minutes_ago:"il y a {n} min",hours_ago:"il y a {n} h",days_ago:"il y a {n} j",passive:"envoy\xE9 par l'appareil",clock_offset:"Horloge ma\xEEtresse",clock_line:"{label} : {text}",clock_ahead:"{n} s d'avance",clock_behind:"{n} s de retard",clock_on_time:"\xE0 l'heure",software:"Logiciel",hardware:"Mat\xE9riel",address:"Adresse de bus",in_use:"Utilis\xE9es",source_bundled:"livr\xE9es avec l'int\xE9gration",source_file:"fichier \xE0 c\xF4t\xE9 de la configuration : {file}",refused:"Fichiers non utilis\xE9s",mismatches:"\xC9carts avec ebusd",named_from_metadata:"Entit\xE9s nomm\xE9es par les d\xE9finitions",not_named:"Entit\xE9s en attente d'un nom",messages:"Messages",usable:"{usable} sur {messages} charg\xE9s par ebusd comme d\xE9crits",writes:"\xC9critures",writes_off:"d\xE9sactiv\xE9es dans les options",switch_on:"interrupteur allum\xE9",switch_off:"interrupteur \xE9teint",capability:"checksum \xE0 l'ex\xE9cution : {value}",mode_follow:"suit l'ebusd en marche ({n} connus)",mode_pinned:"fix\xE9 ({n} connus)",per_hour:"{n} sur {max} cette heure",ebusd:"ebusd",unknown_addresses:"Adresses qui r\xE9pondent sans d\xE9finition",none:"aucun",day_unread:"pas encore lu",day_none:"aucune plage",editable:"modifiable par ses entit\xE9s de jour de programme",not_editable:"lecture seule : \xE9criture non prouv\xE9e sur cet appareil",not_read_program:"non charg\xE9 par ebusd",program_not_listened:"lu par aucune entit\xE9 activ\xE9e : lisez-le une fois maintenant, ou activez le capteur du programme pour le tenir \xE0 jour",write_hint:"Modifiez un r\xE9glage avec son bouton Modifier (l'interrupteur d'\xE9criture doit \xEAtre allum\xE9). Confort : \xE9crit aussit\xF4t et relu ; r\xE9gulation : apr\xE8s une confirmation dans ce panneau. Ouvrir affiche l'entit\xE9.",description:"Description",no_sensor:"pas de sonde",kept:"conserv\xE9e d'avant le rechargement, relue bient\xF4t",through:"par {circuit}",read_now:"Lire maintenant",read_cost:"{n} requ\xEAtes sur le bus, environ {s} s, une seule fois",read_queued:"{n} requ\xEAtes en file ; la grille se remplit au fil des r\xE9ponses",readable:"{usable} sur {readable} messages lisibles charg\xE9s par ebusd comme d\xE9crits",not_usable:"Messages non lus",reason_write_only:"\xE9criture seule",reason_device_absent:"appareil absent du bus",absent_circuit:"{circuit} : {n} messages, appareil absent du bus",reason_mismatch:"non charg\xE9 comme d\xE9crit",reason_superseded:"d\xE9cod\xE9 par le message propre \xE0 l'appareil",reason_other:"non lu",disabled:"d\xE9sactiv\xE9e",reloading:"L'int\xE9gration a \xE9t\xE9 recharg\xE9e : nouveau chargement\u2026",read_only_settings:"R\xE9glages laiss\xE9s en lecture seule",edit:"Modifier",write_now:"\xC9crire",cancel:"Annuler",confirm:"\xC9crire dans le r\xE9gulateur",confirm_clock:"Envoyer l'heure",confirm_title:"Confirmer : {setting} \u2014 {device}",current:"Valeur actuelle",new_value:"Nouvelle valeur",allowed:"Valeurs autoris\xE9es",path:"\xC9crit \xE0 l'adresse de bus {address}, registre {register}, depuis l'adresse source {source} ({source_text}). Relu juste apr\xE8s.",path_short:"adresse de bus {address}, registre {register}, depuis {source}",regulation_note:"Ce r\xE9glage modifie la r\xE9gulation du chauffage : il est \xE9crit apr\xE8s votre confirmation.",comfort_note:"R\xE9glage de confort : \xE9crit aussit\xF4t et relu.",writing:"\xC9criture\u2026",written_line:"{before} \u2192 {after}{frame} : {result}",not_written:"Non \xE9crit : {message}",not_offered_writes_disabled:"l'\xE9criture n'est pas activ\xE9e dans les options",not_offered:"non propos\xE9 sur cette installation : {reason}",switch_off_hint:"L'interrupteur d'\xE9criture est \xE9teint : allumez-le pour \xE9crire.",edit_days:"Modifier",write_days:"\xC9crire les jours modifi\xE9s",discard:"Abandonner les modifications",copy_to:"Copier vers",copy:"Copier",cost:"{days} jours modifi\xE9s : jusqu'\xE0 {writes} \xE9critures (seuls les cr\xE9neaux chang\xE9s sont \xE9crits) ; {used} sur {max} cette heure",cost_one:"1 jour modifi\xE9 : jusqu'\xE0 {writes} \xE9critures (seuls les cr\xE9neaux chang\xE9s sont \xE9crits) ; {used} sur {max} cette heure",interrupted:"pas de r\xE9ponse de Home Assistant (connexion interrompue) : l'\xE9criture a pu partir ou non ; v\xE9rifiez la valeur relue",drag_hint:"Saisissez les plages, ou glissez sur la barre pour en ajouter une au quart d'heure ; un clic sur une plage la retire.",day_format:"\xE9crivez HH:MM-HH:MM, trois plages au plus, ou -",day_quarter:"les heures doivent \xEAtre des quarts d'heure, de 00:00 \xE0 24:00",day_order:"une plage doit finir apr\xE8s son d\xE9but",day_too_many:"trois plages au plus",day_overlap:"les plages ne doivent pas se chevaucher",set_clock:"Mettre \xE0 l'heure",clock_confirm:"Enverra l'heure de Home Assistant \xE0 la seconde 00 de la minute suivante ({send_at}), \xE0 l'adresse de bus fe depuis l'adresse source 31. Si le bus n'est pas libre dans les {late} s apr\xE8s la seconde 00, rien n'est envoy\xE9.",clock_sent:"Envoy\xE9 {requested} ({frame}) : {result}",clock_current:"Horloge ma\xEEtresse maintenant : {current}",col_device:"Appareil",col_menu:"Menu",col_label:"R\xE9glage",col_value:"Valeur",col_unit:"Unit\xE9",col_range:"Plage (pas) ou choix",col_writable:"Inscriptible",col_code:"Code constructeur",col_scheme:"Num\xE9rotation du code",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Trier par code constructeur",report_codes:"Codes constructeur : {schemes}.",report:"Rapport imprimable",export_csv:"Exporter en CSV",report_title:"R\xE9glages de l'installation",report_subtitle:"{date} \xB7 d\xE9finitions {version} \xB7 lus par l'int\xE9gration Weishaupt de Home Assistant",report_no_factory:"Valeurs d'usine : les d\xE9finitions ne les donnent pas encore. Une valeur vide n'\xE9tait pas lue au moment du rapport.",report_blocked:"Le navigateur a bloqu\xE9 la fen\xEAtre du rapport : autorisez les fen\xEAtres pour Home Assistant et r\xE9essayez.",faults:"D\xE9fauts",fault_history:"M\xE9moire de d\xE9fauts",fault_counters:"Compteurs de d\xE9fauts",fault_log:"Journal de d\xE9fauts du manager syst\xE8me (entr\xE9e s\xE9lectionn\xE9e)",fault_code:"Code",fault_text:"Texte",fault_slot:"Emplacement",fault_values:"Valeurs enregistr\xE9es avec lui",fault_number:"D\xE9faut",fault_count:"Nombre",fault_none:"aucun d\xE9faut enregistr\xE9",fault_unordered:"Ordre inconnu : le pointeur de la derni\xE8re entr\xE9e n'est pas lu.",fault_no_time:"La chaudi\xE8re n'enregistre pas d'heure avec une entr\xE9e.",fault_log_fields:"Entr\xE9e {id} : code {code}, type {type}, origine {device}, {time}",fault_log_hint:"Le tableau de commande du manager syst\xE8me choisit l'entr\xE9e affich\xE9e ; en choisir une autre est une \xE9criture, que le panneau ne fait pas.",faults_unread:"{n} de ces messages ne sont lus par aucune entit\xE9 activ\xE9e.",faults_read_once:"Lus une fois \xE0 la demande : pas tenus \xE0 jour tant que leurs entit\xE9s ne sont pas activ\xE9es.",read_nothing:"Rien \xE0 demander : ces messages sont d\xE9j\xE0 lus par des entit\xE9s activ\xE9es ou en attente.",card_name:"Programme hebdomadaire Weishaupt",card_description:"La grille de la semaine d'un programme hebdomadaire d'un r\xE9gulateur Weishaupt.",card_no_entity:"Choisissez un capteur de programme de l'int\xE9gration Weishaupt dans les r\xE9glages de la carte.",card_missing:"{entity} n'existe pas ou est d\xE9sactiv\xE9 : activez-le dans Param\xE8tres \u2192 Entit\xE9s (les capteurs de programme sont cr\xE9\xE9s d\xE9sactiv\xE9s).",card_unavailable:"{entity} est indisponible : ebusd ou le r\xE9gulateur ne r\xE9pond pas.",card_unread:"pas encore lu",card_editor_entity:"Capteur de programme",card_editor_title:"Titre (facultatif)",card_editor_today:"Marquer aujourd'hui",card_editor_hint:"Les capteurs de programme sont cr\xE9\xE9s d\xE9sactiv\xE9s : un programme absent de la liste s'active dans Param\xE8tres \u2192 Entit\xE9s.",card_edit:"Modifier",card_edited_on:"Lu dans la m\xE9moire de {device} : modifiez ce programme l\xE0-bas.",edited_on_program:"Lu dans la m\xE9moire de {device} : modifiez {program} de {device} ; une modification envoy\xE9e ici serait acquitt\xE9e puis perdue.",edited_on_setting:"tenu par {device} : \xE0 modifier l\xE0-bas",stored_only_badge:"m\xE9moris\xE9 uniquement",stored_only_note:"M\xE9moris\xE9 dans cet appareil uniquement : non suivi par l'installation (l'ECS suit le manager de cascade).",card_type_hint:"Saisissez jusqu'\xE0 trois plages par jour, HH:MM-HH:MM, ou - pour aucune ; seuls les jours modifi\xE9s sont \xE9crits.",card_edit_admin:"Les jours sont modifi\xE9s par les administrateurs, ici ou dans le panneau Weishaupt.",card_not_writable:"Ce programme n'est pas prouv\xE9 inscriptible sur son appareil : lecture seule.",card_writing_day:"{day} : \xE9criture\u2026",card_written_day:"{day} : \xE9crit et relu",card_failed_day:"{day} : non \xE9crit : {message}",card_no_switch:"L'\xE9criture n'est pas activ\xE9e dans les options de l'int\xE9gration.",read_queued_one:"1 requ\xEAte en file (environ {s} s).",read_queued_n:"{n} requ\xEAtes en file (environ {s} s).",read_after_first_pass:"Elles passent apr\xE8s la premi\xE8re lecture qui suit un d\xE9marrage : {n} lectures encore dues, {wait}.",read_after_queue:"Elles passent apr\xE8s {n} lectures d\xE9j\xE0 dues, {wait}.",about_s:"environ {n} s",about_min:"environ {n} min",read_scope_menu:"Lire ce menu une fois",read_scope_device:"Lire cet appareil une fois",read_scope_all:"Tout lire une fois",read_scope_hint:"Les lignes qu'aucune entit\xE9 activ\xE9e ne suit sont lues une fois, au rythme du bus, apr\xE8s ce qu'attendent les entit\xE9s.",read_price_one:"1 requ\xEAte, {time}.",read_price_n:"{n} requ\xEAtes, {time}.",read_start:"D\xE9marrer",read_stop:"Arr\xEAter",dismiss:"Fermer",job_running:"Lecture : {done} sur {total} demand\xE9es, {read} avec une valeur.",job_done:"Lu une fois : {read} sur {total} avec une valeur. Pas tenu \xE0 jour : suivez une ligne pour la garder \xE0 jour.",job_stopped:"Arr\xEAt\xE9 : {done} sur {total} demand\xE9es, {stopped} retir\xE9es.",job_reload:"L'int\xE9gration a \xE9t\xE9 recharg\xE9e : les lectures pas encore demand\xE9es ont \xE9t\xE9 abandonn\xE9es.",read_once:"lu une fois",follow:"Suivre",follow_all:"Tout suivre",follow_none:"Ne rien suivre",follow_blocked:"d\xE9sactiv\xE9e par son appareil",follow_pending:"{n} changements \xE0 appliquer : {enable} \xE0 suivre, {disable} \xE0 ne plus suivre.",follow_reload:"Home Assistant recharge l'int\xE9gration environ {s} s apr\xE8s l'activation d'une entit\xE9 : le panneau se recharge avec elle, et les lectures en cours s'arr\xEAtent.",follow_defaults_off:"{n} d'entre elles sont suivies par d\xE9faut (valeurs instantan\xE9es, \xE9tats, compteurs) : d\xE9sactiv\xE9es, elles ne sont plus lues, leur historique s'arr\xEAte, et les tableaux de bord ou automatisations qui les utilisent ne les trouvent plus.",follow_apply:"Appliquer",follow_discard:"Annuler",follow_done:"{enabled} activ\xE9es, {disabled} d\xE9sactiv\xE9es.",follow_reload_soon:"Home Assistant recharge l'int\xE9gration dans environ {s} s.",follow_refused:"{n} non modifi\xE9es : d\xE9sactiv\xE9es par leur appareil ou leur entr\xE9e, ou pas de cette int\xE9gration.",writes_pill_on:"\xC9critures : actives ({n}/{max})",writes_pill_off:"\xC9critures : verrouill\xE9es",open_switch:"Ouvrir l'interrupteur",items_count:"{n} \xE9l\xE9ments",items_count_one:"1 \xE9l\xE9ment",fault_hide_zero:"Masquer les compteurs \xE0 0 ({n})",fault_all_zero:"Tous les compteurs lus sont \xE0 0.",copy_all:"tous les jours",copy_weekdays:"lundi \u2013 vendredi",copy_weekend:"samedi, dimanche",search_placeholder:"Rechercher un r\xE9glage, une sonde, un code, une cl\xE9\u2026",search_clear:"Effacer",filter_all:"Tout",filter_writable:"Modifiables",filter_followed:"Suivis",filter_unread:"Non lus",search_results:"{n} lignes correspondantes",search_results_one:"1 ligne correspondante",search_empty:"Aucune ligne ne correspond \xE0 cette recherche.",bar_remove_hint:"{range} \u2014 cliquer pour retirer",clear_day:"Vider",follow_details:"Voir le d\xE9tail ({n})",overview:"Vue d'ensemble",ov_title:"Vue d'ensemble de l'installation",ov_hint:"Les valeurs des entit\xE9s telles que lues en dernier : rien n'est demand\xE9 au bus.",ov_boiler:"Chaudi\xE8re {n}",ov_oil_boiler:"Chaudi\xE8re fioul",ov_system:"Syst\xE8me",ov_hot_water:"Eau chaude sanitaire",ov_circuit:"Circuit de chauffage",ov_room:"Commande \xE0 distance",ov_empty:"Aucune valeur de la vue d'ensemble n'est lue : activez les entit\xE9s des chaudi\xE8res, du manager de cascade et des circuits.",ov_faults:"D\xE9fauts en cours",ov_no_fault:"Aucun d\xE9faut en cours.",ov_fault_bit:"d\xE9faut signal\xE9",ov_definitions:"D\xE9finitions {version}",fault_banner:"D\xE9faut sur {device} : {fault}",fault_banner_more:"et {n} de plus",fault_banner_open:"Tables de d\xE9fauts",fault_banner_value:"Voir la valeur",inst_card_name:"Installation Weishaupt",inst_card_description:"Les chaudi\xE8res, le syst\xE8me, l'eau chaude, les circuits et les d\xE9fauts en cours d'un coup d'\u0153il, en lecture seule.",inst_card_empty:"Aucune valeur de l'int\xE9gration Weishaupt n'est affich\xE9e : ses entit\xE9s sont d\xE9sactiv\xE9es ou pas charg\xE9es.",inst_card_sections:"Cadres affich\xE9s",inst_card_faults:"D\xE9fauts en cours",journal:"Journal des \xE9critures",journal_hint:"Chaque changement demand\xE9 depuis Home Assistant, conserv\xE9 apr\xE8s un red\xE9marrage (les {n} plus r\xE9cents). Rien n'est demand\xE9 au bus.",journal_empty:"Aucun changement \xE9crit pour l'instant.",journal_time:"Heure",journal_user:"Utilisateur",journal_what:"R\xE9glage",journal_change:"Avant \u2192 apr\xE8s",journal_read_back:"Relu",journal_result:"R\xE9sultat",journal_frames:"Trames",journal_refresh:"Actualiser",copy_program:"Copier vers un autre programme",copy_program_to:"Copier cette semaine vers",copy_before:"Actuellement",copy_after:"Apr\xE8s la copie",copy_same:"inchang\xE9",copy_nothing:"Les deux programmes sont d\xE9j\xE0 identiques : rien \xE0 \xE9crire.",copy_over_limit:"Cette copie peut demander {writes} \xE9critures et il en reste {left} sur {max} cette heure : rien n'est \xE9crit. R\xE9essayez plus tard, ou copiez moins de jours en modifiant le programme.",copy_write:"\xC9crire {n} jours",copy_write_one:"\xC9crire 1 jour",snapshots:"Instantan\xE9s des r\xE9glages",snapshots_hint:"Un instantan\xE9 garde les r\xE9glages tels qu'ils sont lus maintenant ({read} sur {total} lus), pour les comparer plus tard avec l'installation ou un autre instantan\xE9. Un r\xE9glage non lu n'y figure pas : lisez d'abord les appareils une fois pour un instantan\xE9 complet. Rien n'est demand\xE9 au bus.",snapshot_name:"Nom",snapshot_take:"Prendre un instantan\xE9 de {n} r\xE9glages",snapshots_empty:"Aucun instantan\xE9 pour l'instant.",snapshot_count:"R\xE9glages",snapshot_actions:"Actions",snapshot_compare:"Comparer",snapshot_delete:"Supprimer",snapshot_delete_confirm:"Supprimer d\xE9finitivement",snapshot_comparing:"{name} compar\xE9 \xE0",snapshot_with:"Compar\xE9 \xE0",snapshot_now:"maintenant",snapshot_now_column:"Maintenant",snapshot_now_hint:"Maintenant : les valeurs lues par le panneau, telles que ses tableaux les montrent.",snapshot_differences:"{n} r\xE9glages diff\xE8rent.",snapshot_differences_one:"1 r\xE9glage diff\xE8re.",snapshot_same:"Aucun r\xE9glage ne diff\xE8re parmi ceux lus des deux c\xF4t\xE9s.",snapshot_absent:"absent",snapshot_too_many:"{max} instantan\xE9s sont gard\xE9s : supprimez-en un avant d'en prendre un autre.",snapshot_not_found:"Cet instantan\xE9 n'existe plus : il a \xE9t\xE9 supprim\xE9 entre-temps.",spark_title:"Derni\xE8res 24 heures : de {min} \xE0 {max}. Ouvrir l'historique."}},k={en:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],fr:["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"]};function mt(o){let n=(o??"en").split("-")[0];return n in Ce?n:"en"}function a(o,n,e={}){return(Ce[o]?.[n]??Ce.en[n]??n).replace(/\{(\w+)\}/g,(s,r)=>String(e[r]??`{${r}}`))}function m(o,n){return o?o[n]??o.en??Object.values(o)[0]??"":""}function De(o,n,e){if(!n)return null;let t=n.values[o.index];if(t===void 0)return null;if(t===ue)return a(e,"not_available");if(o.absent!==null&&o.absent!==void 0&&Number(t)===o.absent)return a(e,"no_sensor");if(o.values){let s=o.values[t];return s?m(s,e):t}return o.unit?`${t} ${o.unit}`:t}function gt(o,n){let e=t=>t.split(" (")[0].trim().toLowerCase();return!o||e(o)===e(n)}function L(o,n){for(let e of o.messages??[o.message]){let t=n[e];if(t)return t}return null}function yt(o,n){let e=new Map,t=[];for(let s of o)if(s.reason==="device_absent"){let r=s.key.split("/")[0];e.set(r,(e.get(r)??0)+1)}else t.push(`${s.key}: ${a(n,`reason_${s.reason}`)}`);for(let[s,r]of e)t.push(a(n,"absent_circuit",{circuit:s,n:r}));return t}function He(o,n){let e=n?.values[o.index];if(e===void 0||e===""||e===ue)return"";let t=o.writable?.options;if(t){let s=t.find(r=>r.name===e);return s?String(s.raw):""}return Number.isNaN(Number(e))?"":e}function Ne(o){return o.read?!o.entity_id&&!o.passive?"not_listened":"waiting":"not_loaded"}function bt(o,n){let e=Math.max(0,Math.round(o));return e<90?a(n,"seconds_ago",{n:e}):e<90*60?a(n,"minutes_ago",{n:Math.round(e/60)}):e<36*3600?a(n,"hours_ago",{n:Math.round(e/3600)}):a(n,"days_ago",{n:Math.round(e/86400)})}function pt(o,n){return new Intl.NumberFormat(n==="fr"?"fr-FR":"en-GB",{maximumFractionDigits:3,useGrouping:!1}).format(o).replace("-","\u2212")}function vt(o,n,e){if(!o||o.min==null&&o.max==null)return"";let t=r=>r==null?"\u2026":pt(r,e),s=`${t(o.min)} \u2026 ${t(o.max)}${n?` ${n}`:""}`;return o.step?`${s} (${pt(o.step,e)})`:s}function Oe(o,n="en"){return o.values||o.writable?.options?"":vt(o.range,o.unit,n)}var wt=3,je=15;function F(o){let n=o.trim();if(n===""||n==="-")return{ranges:[]};let e=[];for(let t of n.split(",")){let s=/^\s*(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\s*$/.exec(t);if(!s)return{error:"day_format"};let[r,i,l,c]=s.slice(1).map(Number),u=r*60+i,h=l*60+c;if([i,c].some(_=>_%je)||u>1440||h>1440||i>45||c>45)return{error:"day_quarter"};if(u>=h)return{error:"day_order"};e.push([u,h])}if(e.length>wt)return{error:"day_too_many"};e.sort((t,s)=>t[0]-s[0]);for(let t=1;t<e.length;t++)if(e[t][0]<e[t-1][1])return{error:"day_overlap"};return{ranges:e}}function H(o){let n=Math.floor(o/60),e=o%60;return`${String(n).padStart(2,"0")}:${String(e).padStart(2,"0")}`}function N(o){return o.length?o.map(([n,e])=>`${H(n)}-${H(e)}`).join(", "):"-"}function pe(o,n){let e=r=>Math.round(Math.min(1,Math.max(0,r))*1440/je)*je,t=Math.min(e(o),e(n)),s=Math.max(e(o),e(n));return s===t&&(s=Math.min(1440,t+60)),[t,s]}function $t(o,n,e){let[t,s]=pe(n,e),r=[];for(let[l,c]of o)l<=s&&c>=t?(t=Math.min(t,l),s=Math.max(s,c)):r.push([l,c]);let i=[...r,[t,s]].sort((l,c)=>l[0]-c[0]);return i.length>wt?null:i}function ht(o){let[n,e]=o.split(":").map(t=>Number(t));return n*60+(e||0)}function xt(o){return o.map(([n,e])=>{let t=ht(n),s=ht(e);return{left:t/1440*100,width:Math.max(0,s-t)/1440*100,text:`${n}-${e}`}})}function G(o){let n=[],e=(t,s)=>{for(let r of o.filter(i=>i.parent===t))n.push([r,s]),e(r.id,s+1)};e("",0);for(let t of o)n.some(([s])=>s.id===t.id)||n.push([t,0]);return n}function Q(o,n,e){let t=[];for(let s of o.devices){let r=new Map(s.menus.map(u=>[u.id,u])),i=u=>{let h=[];for(let _=r.get(u);_;_=r.get(_.parent))h.unshift(m(_.label,e));return h.join(" \u203A ")},l=new Map(G(s.menus).map(([u],h)=>[u.id,h])),c=s.rows.filter(u=>u.kind==="setting").sort((u,h)=>(l.get(u.menu)??999)-(l.get(h.menu)??999));for(let u of c){let _=L(u,n)?.values[u.index],f;_===void 0?f=a(e,Ne(u)):_===ue?f=a(e,"not_available"):f=u.values&&m(u.values[_],e)||_;let g=u.values||u.writable?.options,b=u.writable?.minimum!=null?{min:u.writable.minimum,max:u.writable.maximum,step:u.writable.step}:u.range,v=u.writable?.options?u.writable.options.map($=>m($.label,e)).join(", "):u.values?Object.values(u.values).map($=>m($,e)).join(", "):"";t.push({key:u.key,raw:_===void 0||_===ue?null:_,device:m(s.label,e),menu:i(u.menu),label:m(u.label,e),value:f,unit:u.values?"":u.unit??"",range:g?v:vt(b,null,e),writable:u.writable?a(e,u.writable.risk):a(e,"read_only"),code:Fe(u),scheme:[...new Set((u.vendor_codes??[]).map($=>Pe($,e)))].join(", ")})}}return t}var kt=["device","menu","label","value","unit","range","writable","code","scheme"],_t=["menu","label","code","value","unit","range","writable"];function cs(o){return kt.map(n=>a(o,`col_${n}`))}function St(o,n){let e=n==="fr"?";":",",t=r=>r.includes(e)||/["\n\r]/.test(r)?`"${r.replace(/"/g,'""')}"`:r;return"\uFEFF"+[cs(n),...o.map(r=>kt.map(i=>r[i]))].map(r=>r.map(t).join(e)).join(`\r
`)+`\r
`}function C(o){return o.replace(/[&<>"']/g,n=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[n])}function Rt(o,n,e){let t=[...new Set(o.map(i=>i.device))],s=_t.map(i=>a(n,`col_${i}`)),r=t.map(i=>{let l=o.filter(h=>h.device===i),c=[...new Set(l.flatMap(h=>h.scheme?h.scheme.split(", "):[]))],u=c.length?`<p>${C(a(n,"report_codes",{schemes:c.join(", ")}))}</p>`:"";return`<section><h2>${C(i)}</h2><table><thead><tr>${s.map(h=>`<th>${C(h)}</th>`).join("")}</tr></thead><tbody>${l.map(h=>`<tr>${_t.map(_=>`<td>${C(h[_])}</td>`).join("")}</tr>`).join("")}</tbody></table>${u}</section>`});return`<!doctype html><html lang="${n}"><head><meta charset="utf-8"><title>${C(e.title)}</title>
<style>
@page{size:A4;margin:15mm 12mm}
body{font:10pt system-ui,sans-serif;margin:16px;color:#000;background:#fff}
h1{font-size:15pt;margin:0 0 4px}h2{font-size:12pt;margin:16px 0 6px}p{margin:0 0 8px;color:#333}
table{border-collapse:collapse;width:100%;table-layout:auto}
th,td{border:1px solid #999;padding:4px 7px;text-align:left;vertical-align:top;overflow-wrap:anywhere}
th{background:#eee}thead{display:table-header-group}tfoot{display:table-footer-group}
tr,td,th{break-inside:avoid;page-break-inside:avoid}
@media print{body{margin:0}h2{break-after:avoid;page-break-after:avoid}th{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body><h1>${C(e.title)}</h1><p>${C(e.subtitle)}</p>${r.join("")}
<p>${C(a(n,"report_no_factory"))}</p></body></html>`}function qe(o,n){if(o.queued===0)return a(n,"read_nothing");let e=a(n,o.queued===1?"read_queued_one":"read_queued_n",{n:o.queued,s:o.seconds});if(o.ahead===0)return e;let t=o.wait>=90?Math.round(o.wait/60):0,s=t?a(n,"about_min",{n:t}):a(n,"about_s",{n:o.wait});return`${e} ${a(n,o.first_pass?"read_after_first_pass":"read_after_queue",{n:o.ahead,wait:s})}`}function Et(o){return(o.getDay()+6)%7+1}function ft(o,n){return o>=90?a(n,"about_min",{n:Math.round(o/60)}):a(n,"about_s",{n:o})}function At(o,n){if(o.queued===0)return a(n,"read_nothing");let e=a(n,o.queued===1?"read_price_one":"read_price_n",{n:o.queued,time:ft(o.seconds,n)});return o.ahead===0?e:`${e} ${a(n,o.first_pass?"read_after_first_pass":"read_after_queue",{n:o.ahead,wait:ft(o.wait,n)})}`}function Tt(o,n){return o.stopped?a(n,"job_stopped",{done:o.done,total:o.total,stopped:o.stopped}):o.ended?a(n,"job_done",{read:o.read,total:o.total}):a(n,"job_running",{done:o.done,total:o.total,read:o.read})}function Le(o,n){let e=new Map(n.filter(i=>!!i&&!i.blocked).map(i=>[i.entity_id,i])),t=[],s=[],r=0;for(let[i,l]of Object.entries(o)){let c=e.get(i);!c||c.enabled===l||(l?t.push(i):(s.push(i),c.default&&(r+=1)))}return{enable:t.sort(),disable:s.sort(),defaultsOff:r}}function he(o,n,e){let t={...o};for(let s of n)!s||s.blocked||(s.enabled===e?delete t[s.entity_id]:t[s.entity_id]=e);return t}function Z(o){return o.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function Me(o){return o.replace(/\s+/g,"").toLowerCase()}function Ct(o,n,e){if(o==null)return"-";if(!n)return String(o);let t=m(n.label,e);return n.codes===String(o)?`${o} \u2013 ${t}`:`${o} (${n.codes} \u2013 ${t})`}function Fe(o){return(o.vendor_codes??[]).map(n=>n.code).join(", ")}function Pe(o,n){let e=m(o.scheme_label,n)||o.scheme;return o.document?a(n,"code_title",{scheme:e,document:o.document}):e}function jt(o,n){let e=o.vendor_codes??[],t=[...new Set(e.map(s=>Pe(s,n)))];return t.length===1?t[0]:e.map(s=>`${s.code}: ${Pe(s,n)}`).join(`
`)}function Mt(o,n){if(!n)return o;let e=s=>Me(s.vendor_codes?.[0]?.code??""),t=n==="asc"?1:-1;return o.map((s,r)=>({row:s,i:r,k:e(s)})).sort((s,r)=>!s.k||!r.k?(s.k?0:1)-(r.k?0:1)||s.i-r.i:t*s.k.localeCompare(r.k,"en",{numeric:!0})||s.i-r.i).map(s=>s.row)}var us=/^[a-z]{1,2}\s*\d+$/;function Pt(o,n,e,t,s){if(e==="writable"&&(!o.writable||o.edited_on)||e==="followed"&&!o.listened&&!o.follow?.enabled||e==="unread"&&L(o,t)!==null)return!1;let r=Z(n).trim().split(/\s+/).filter(Boolean);if(!r.length)return!0;let i=(o.vendor_codes??[]).map(u=>Me(Z(u.code))),l=Me(Z(n));if(us.test(Z(n).trim()))return i.includes(l);if(i.some(u=>u.includes(l)))return!0;let c=Z([m(o.label,s),m(o.description,s),o.key,o.message,o.writable?.register??"",...(o.vendor_codes??[]).map(u=>u.code)].join(" "));return r.every(u=>c.includes(u))}function Dt(o,n){let e=m(o.label,n)||o.key,t=m(o.device,n),s=o.day?` \u2014 ${k[n]?.[o.day-1]??o.day}`:"";return{what:`${t?`${t} \u2014 `:""}${e}${s}`,change:o.before===null?o.after:`${o.before} \u2192 ${o.after}`,read_back:o.read_back??"\u2014",result:o.result_text,frames:o.frames.join(", ")||"\u2014",user:o.user??"\u2014"}}var ee=class extends R{constructor(){super(),this.language="en",this.unread="",this.today=0,this.now=-1,this.caption=""}render(){let n=this.language,e=k[n]??k.en,t=this.now>=0?this.now:(()=>{let r=new Date;return r.getHours()*60+r.getMinutes()})(),s=Math.min(100,Math.max(0,t/1440*100));return d`<table>
      ${this.caption?d`<caption class="visually-hidden">${this.caption}</caption>`:p}
      <thead>
        <tr>
          <th scope="col"><span class="visually-hidden">${a(n,"programs")}</span></th>
          <td class="scale" aria-hidden="true">
            ${[0,6,12,18,24].map(r=>d`<span style="left:${r/24*100}%">${r}</span>`)}
          </td>
        </tr>
      </thead>
      <tbody>
        ${e.map((r,i)=>{let l=this.days?.[String(i+1)],c=l==null?this.unread||a(n,"day_unread"):l.length?l.map(([u,h])=>`${u}-${h}`).join(", "):a(n,"day_none");return d`<tr class=${this.today===i+1?"today":""}>
            <th scope="row">${r}</th>
            <td>
              <div class="day" aria-hidden="true">
                ${(l??[]).length?xt(l).map(u=>d`<span class="bar" style="left:${u.left}%;width:${u.width}%"></span>`):p}
                ${this.today===i+1?d`<span class="now-line" style="left:${s}%"></span>`:p}
              </div>
              <div class="day-text">${c}</div>
            </td>
          </tr>`})}
      </tbody>
    </table>`}};ee.properties={days:{attribute:!1},language:{type:String},unread:{type:String},today:{type:Number},now:{type:Number},caption:{type:String}},ee.styles=z`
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
  `;customElements.get("weishaupt-week-grid")||customElements.define("weishaupt-week-grid",ee);var Ht=["boiler","oil_boiler","system","hot_water","circuit","room"],Nt=[{kind:"boiler",slot:"phase",key:/^manager_boiler(\d+)status_operatingphase$/,per:"number"},{kind:"boiler",slot:"flame",key:/^manager_boiler(\d+)status_flame$/,per:"number"},{kind:"boiler",slot:"load",key:/^manager_boiler(\d+)power_currentload$/,per:"number"},{kind:"boiler",slot:"load",key:/^manager_boiler(\d+)status_load$/,per:"number"},{kind:"boiler",slot:"supply",key:/^manager_boiler(\d+)status_supplytemp$/,per:"number"},{kind:"oil_boiler",slot:"phase",key:/^oil_boiler_status_operatingphase$/,per:"one"},{kind:"oil_boiler",slot:"flame",key:/^oil_boiler_status_flame$/,per:"one"},{kind:"oil_boiler",slot:"load",key:/^oil_boiler_load$/,per:"one"},{kind:"oil_boiler",slot:"load",key:/^oil_boiler_status_load$/,per:"one"},{kind:"oil_boiler",slot:"supply",key:/^oil_boiler_supplytemp$/,per:"one"},{kind:"oil_boiler",slot:"supply",key:/^oil_boiler_status_supplytemp$/,per:"one"},{kind:"system",slot:"outside",key:/^manager_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^manager_status_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^system_kastatus_outsidetemp$/,per:"one"},{kind:"system",slot:"phase",key:/^manager_status_operatingphase$/,per:"one"},{kind:"system",slot:"phase",key:/^system_kastatus_operatingphase$/,per:"one"},{kind:"system",slot:"demand",key:/^manager_status_boilerdemand$/,per:"one"},{kind:"system",slot:"demand",key:/^system_kastatus_flame$/,per:"one"},{kind:"system",slot:"load",key:/^manager_status_load$/,per:"one"},{kind:"system",slot:"load",key:/^system_kastatus_load$/,per:"one"},{kind:"system",slot:"supply",key:/^manager_decoupletemp$/,per:"one"},{kind:"system",slot:"supply",key:/^manager_status_decoupletemp$/,per:"one"},{kind:"system",slot:"supply",key:/^system_kastatus_supplytemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^manager_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^manager_status_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^system_kastatus_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^oil_boiler_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw_set",key:/^manager_dhwsetvalue$/,per:"one"},{kind:"circuit",slot:"supply",key:/^module_supplyhctemp$/,per:"device"},{kind:"circuit",slot:"supply_set",key:/^module_supplyhcsettemp$/,per:"device"},{kind:"circuit",slot:"pump",key:/^module_mixerpump$/,per:"device"},{kind:"room",slot:"room",key:/^room_roomtemp$/,per:"device"},{kind:"room",slot:"supply_set",key:/^room_supplyhcsettemp$/,per:"device"}],_e=new Set(["unknown","unavailable",""]);function ps(o,n){return Object.values(o.entities??{}).filter(e=>e.platform==="weishaupt"&&e.translation_key&&o.states[e.entity_id]).filter(e=>!n||n.has(e.entity_id)).sort((e,t)=>e.entity_id.localeCompare(t.entity_id)).map(e=>[e,o.states[e.entity_id]])}function Ue(o,n){let e=new Map,t=new Map,s=ps(o,n);for(let[l,c]of s)Nt.forEach((u,h)=>{let _=u.key.exec(l.translation_key);if(!_)return;let f=u.per==="number"?_[1]:null,g=u.per==="number"?`boiler${f}`:u.per==="device"?l.device_id??l.entity_id:u.kind,b=e.get(g)??{kind:u.kind,id:g,n:f,device_id:u.per==="number"?null:l.device_id??null,facts:[]};e.set(g,b);let v=`${g}|${u.slot}`,$=t.get(v),y=b.facts.find(x=>x.slot===u.slot),W=!_e.has(c.state),ie=y!==void 0&&!_e.has(y.state.state);($===void 0||(h<$?W||!ie:W&&!ie))&&(t.set(v,h),b.facts=[...b.facts.filter(x=>x.slot!==u.slot),{slot:u.slot,entity_id:l.entity_id,state:c}])});let r=(l,c)=>Nt.findIndex(u=>u.kind===l.kind&&u.slot===c);return{units:[...e.values()].map(l=>({...l,facts:[...l.facts].sort((c,u)=>r(l,c.slot)-r(l,u.slot))})).sort((l,c)=>Ht.indexOf(l.kind)-Ht.indexOf(c.kind)||l.id.localeCompare(c.id,void 0,{numeric:!0})),faults:hs(s)}}function hs(o){let n=[];for(let[t,s]of o){let r=t.translation_key,i={entity_id:t.entity_id,device_id:t.device_id??null};if(r==="manager_errorstatus"||r==="oil_boiler_errorstatus"){if(_e.has(s.state)||Number(s.state)===0)continue;let c=s.attributes.fault_code??s.state;n.push({...i,device:r==="manager_errorstatus"?"manager":"oil-boiler",code:c,text:s.attributes.fault??null});continue}let l=/^manager_boiler(\d+)status_error$/.exec(r);l&&s.state==="on"?n.push({...i,device:`boiler${l[1]}`,code:null,text:null}):(r==="manager_status_error"||r==="system_kastatus_error")&&s.state==="on"&&n.push({...i,device:r==="manager_status_error"?"manager":null,code:null,text:null})}let e=new Set(n.filter(t=>t.code!==null).map(t=>t.device));return n.filter(t=>t.code!==null||!e.has(t.device))}function Ot(o,n){if(!n||_e.has(n.state))return"\u2014";let e=o.formatEntityState?.(n);if(e)return e;let t=n.attributes.unit_of_measurement;return t?`${n.state} ${t}`:n.state}function We(o,n){let e=n.state.attributes.friendly_name??n.entity_id,t=o.entities?.[n.entity_id],s=t?.device_id?o.devices?.[t.device_id]:void 0,r=s?s.name_by_user??s.name??"":"",l=(r&&e.startsWith(`${r} `)?e.slice(r.length+1):e).split(" \u2013 ");return l[l.length-1]}function Ie(o,n,e){let t=n.find(l=>l.rows.some(c=>c.entity_id===o.entity_id)),r=n.find(l=>l.id===o.device)??t;if(!r)return null;if(e.some(l=>l.device===r.id))return{device:r.id,faults:!0,menu:null};let i=r.rows.find(l=>l.entity_id===o.entity_id);return{device:r.id,faults:!1,menu:i?.menu??r.menus[0]?.id??null}}function qt(o,n,e){if(n.kind==="boiler")return a(e,"ov_boiler",{n:n.n??""});if(n.kind==="circuit"||n.kind==="room"){let t=n.device_id?o.devices?.[n.device_id]:void 0;return t?.name_by_user??t?.name??a(e,n.kind==="circuit"?"ov_circuit":"ov_room")}return a(e,`ov_${n.kind}`)}var _s=3;function Lt(o,n){let e=o?.[n];return e==null?null:N(e.map(([t,s])=>[Ft(t),Ft(s)]))}function Ft(o){let[n,e]=o.split(":").map(Number);return n*60+(e||0)}function Ut(o){return(o.split("/")[1]??o).replace(/_stored$/,"").replace(/\d+$/,"")}function ze(o,n){let e=[];for(let t of o.devices)for(let s of t.programs)s.key===n.key||!s.writable||s.stored_only||s.edited_on||s.slots!==n.slots||Ut(s.key)!==Ut(n.key)||e.push({device:t.label,program:s});return e}function fe(o,n){let e=[];for(let s=1;s<=7;s++){let r=String(s),i=Lt(o,r);if(i===null)return null;let l=Lt(n,r);e.push({day:r,before:l,after:i,changed:l!==i})}let t=e.filter(s=>s.changed).map(s=>s.day);return{days:e,changed:t,writes:t.length*_s}}function Wt(o,n,e){return o.writes<=Math.max(0,e-n)}function Ve(o){let n={};for(let e of o)e.raw!==null&&(n[e.key]={raw:e.raw,value:e.value,unit:e.unit});return n}function It(o){return o?`${o.value}${o.unit?` ${o.unit}`:""}`:null}function zt(o,n,e){let t=new Map(e.map(i=>[i.key,i])),s=[...e.map(i=>i.key),...Object.keys(o).sort(),...Object.keys(n).sort()],r=[];for(let i of new Set(s)){let l=o[i],c=n[i];if(!l&&!c||l&&c&&l.raw===c.raw)continue;let u=t.get(i);r.push({key:i,device:u?.device??"",menu:u?.menu??"",label:u?.label??i,before:It(l),after:It(c)})}return r}function Vt(o){let n=[];for(let e of o??[]){let t=e.lu??e.lc,s=Number(e.s);t===void 0||e.s===""||!Number.isFinite(s)||n.push([t,s])}return n.sort((e,t)=>e[0]-t[0])}function Bt(o,n,e,t,s){if(!o.length||e<=n)return null;let r=o.map(([,g])=>g),i=Math.min(...r),l=Math.max(...r),c=1,u=g=>(Math.min(Math.max(g,n),e)-n)/(e-n)*t,h=g=>l===i?s/2:c+(1-(g-i)/(l-i))*(s-2*c),_=g=>Math.round(g*10)/10,f=`M${_(u(o[0][0]))},${_(h(o[0][1]))}`;for(let g=1;g<o.length;g++)f+=`H${_(u(o[g][0]))}V${_(h(o[g][1]))}`;return f+=`H${_(t)}`,{d:f,min:i,max:l}}function Kt(o,n){return`/history?entity_id=${encodeURIComponent(o.join(","))}&start_date=${encodeURIComponent(n.toISOString())}`}var fs="__all__",me="__definitions__",U="__overview__",te="__journal__",se="__snapshots__",ms=20,S="__now__",gs=500,ne="__faults__";function Be(o,n,e){let t=o.find(s=>s.id===n)?.parent??"";for(;t;){if(t===e)return!0;t=o.find(s=>s.id===t)?.parent??""}return!1}var Ke="programs",re=class extends R{constructor(){super();this._historyAt={};this._snapshotCache={};this._offset=0;this._readings={},this._history={},this._snapshotName="",this._programs={},this._available=!0,this._tick=0,this._queued={},this._reloading=!1,this._draft="",this._rowResult={},this._busy=!1,this._weekDraft={},this._weekResult={},this._reads={},this._pending={},this._hideZeroFaults=!0,this._query="",this._filter="all",this._codeSort="",this._dragError={}}get _lang(){return mt(this.hass?.language)}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>this._tick+=1,3e4),this._entryId&&this._subscribe(this._entryId)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer),this._unsubscribe?.(),this._unsubscribe=void 0}willUpdate(e){e.has("hass")&&this.hass&&this._installations===void 0&&!this._loading&&(this._loading="installations",this.hass.callWS({type:"weishaupt/panel/installations"}).then(t=>{this._installations=t,t.length&&this._select(t[0].entry_id)}).catch(t=>this._error=t.message))}updated(e){e.has("_menu")&&this._menu===te&&this._loadJournal(),e.has("_menu")&&this._menu===se&&this._loadSnapshots(),(e.has("_menu")||e.has("_device")||e.has("_tree"))&&this._loadHistory(),e.has("_dialog")&&this._dialog?this.renderRoot.querySelector(".dialog button.cancel")?.focus():e.has("_editing")&&this._editing&&this.renderRoot.querySelector("form.edit input, form.edit select")?.focus()}async _select(e,t=!1){this._entryId=e,t||(this._tree=void 0,this._device=void 0,this._menu=void 0),this._readings={},this._history={},this._historyAt={},this._programs={},this._queued={};try{let s=await this.hass.callWS({type:"weishaupt/panel/tree",entry_id:e});this._tree=s,this._loadFaults(0),s.devices.some(r=>r.id===this._device)||(this._device=s.devices[0]?.id,this._menu=s.devices[0]?.menus[0]?.id),t||(this._menu=U),await this._subscribe(e)}catch(s){if(t)throw s;this._error=s.message}}_loadFaults(e){window.clearTimeout(this._faultTimer),this._faultTimer=window.setTimeout(async()=>{if(this._entryId)try{this._faults=await this.hass.callWS({type:"weishaupt/panel/faults",entry_id:this._entryId})}catch{}},e)}async _readFaults(e){let t=await this.hass.callWS({type:"weishaupt/panel/read_faults",entry_id:this._entryId,device:e});this._queued={...this._queued,[`faults:${e}`]:t}}_report(){let e=this._tree,t=this._lang,s=Q(e,this._readings,t),r=new Date().toLocaleString(t==="fr"?"fr-FR":"en-GB"),i=Rt(s,t,{title:a(t,"report_title"),subtitle:a(t,"report_subtitle",{date:r,version:e.definitions.version})}),l=window.open("","_blank");if(!l){this._rowResult={...this._rowResult,__report__:{text:a(t,"report_blocked"),error:!0}};return}l.document.open(),l.document.write(i),l.document.close(),l.focus(),l.print()}_csv(){let e=this._tree,t=this._lang,s=new Blob([St(Q(e,this._readings,t),t)],{type:"text/csv;charset=utf-8"}),r=document.createElement("a");r.href=URL.createObjectURL(s),r.download=`weishaupt-settings-${new Date().toISOString().slice(0,10)}.csv`,r.click(),window.setTimeout(()=>URL.revokeObjectURL(r.href),1e3)}_faultsView(e){let t=this._lang,s=this._queued[`faults:${e.device}`],r=i=>i==null?"-":String(i);return d`<h2>${m(e.label,t)} — ${a(t,"faults")}</h2>
      ${e.not_listened?d`<p class="secondary">${a(t,"faults_unread",{n:e.not_listened})}</p>
            ${s!==void 0?d`<p class="secondary" role="status">${qe(s,t)}</p>`:e.to_read===0||e.unread===0?d`<p class="secondary">${a(t,"faults_read_once")}</p>`:d`<p>
                    <button class="link" @click=${()=>this._readFaults(e.device)}>${a(t,"read_now")}</button>
                    <span class="secondary"
                      >${a(t,"read_cost",{n:e.to_read,s:Math.round(e.to_read*2.2)})}</span
                    >
                  </p>`}`:p}
      ${e.history?d`<h3>${a(t,"fault_history")}</h3>
            ${e.history.entries===null?d`<p class="secondary">${a(t,"day_unread")}</p>`:e.history.entries.length===0?d`<p class="secondary">${a(t,"fault_none")}</p>`:d`${e.history.ordered?p:d`<p class="secondary">${a(t,"fault_unordered")}</p>`}
                    <div class="scroll">
                      <table>
                        <thead>
                          <tr>
                            <th scope="col">${a(t,"fault_code")}</th>
                            <th scope="col">${a(t,"fault_text")}</th>
                            <th scope="col">${a(t,"fault_values")}</th>
                            <th scope="col">${a(t,"fault_slot")}</th>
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
                    <p class="secondary">${a(t,"fault_no_time")}</p>`}`:p}
      ${e.counters?(()=>{let i=e.counters.filter(c=>c.count===0).length,l=this._hideZeroFaults?e.counters.filter(c=>c.count!==0):e.counters;return d`<h3>${a(t,"fault_counters")}</h3>
              ${i>0?d`<label class="inline-check secondary">
                    <input
                      type="checkbox"
                      .checked=${this._hideZeroFaults}
                      @change=${c=>this._hideZeroFaults=c.target.checked}
                    />
                    ${a(t,"fault_hide_zero",{n:i})}
                  </label>`:p}
              ${l.length===0?d`<p class="secondary">${a(t,"fault_all_zero")}</p>`:d`<div class="scroll">
                    <table>
                      <thead>
                        <tr>
                          <th scope="col">${a(t,"fault_number")}</th>
                          <th scope="col">${a(t,"fault_count")}</th>
                          <th scope="col">${a(t,"fault_text")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${l.map(c=>d`<tr>
                            <th scope="row">${c.number}</th>
                            <td class=${c.count?"num":"secondary num"}>
                              ${c.count===null?a(t,"day_unread"):c.count}
                            </td>
                            <td>${m(c.text,t)||"-"}</td>
                          </tr>`)}
                      </tbody>
                    </table>
                  </div>`}`})():p}
      ${e.log?d`<h3>${a(t,"fault_log")}</h3>
            <p>
              ${e.log.entry?a(t,"fault_log_fields",{id:r(e.log.entry.id),code:Ct(e.log.entry.code,e.log.entry.fault,t),type:r(e.log.entry.type),device:r(e.log.entry.device),time:r(e.log.entry.time)}):a(t,"day_unread")}
            </p>
            <p class="secondary">${a(t,"fault_log_hint")}</p>`:p}`}async _readProgram(e){if(!this._entryId)return;let t=await this.hass.callWS({type:"weishaupt/panel/read_program",entry_id:this._entryId,program:e});this._queued={...this._queued,[e]:t}}async _subscribe(e){this._unsubscribe?.(),this._unsubscribe=await this.hass.connection.subscribeMessage(t=>this._live(t),{type:"weishaupt/panel/subscribe",entry_id:e})}_live(e){if(this._offset=Date.now()/1e3-e.now,e.reloaded){this._unsubscribe=void 0,this._reloading=!0,this._reads=Object.fromEntries(Object.entries(this._reads).map(([s,r])=>[s,r.job&&!r.job.ended?{...r,reloaded:!0}:r]));let t=s=>{window.setTimeout(()=>{!this._entryId||!this.isConnected||this._select(this._entryId,!0).then(()=>this._reloading=!1,()=>s>0?t(s-1):this._error=a(this._lang,"reloading"))},2e3)};t(15);return}if(e.available!==void 0&&(this._available=e.available),e.readings){this._readings={...this._readings,...e.readings};let t=new Set((this._faults??[]).flatMap(s=>s.keys));Object.keys(e.readings).some(s=>t.has(s))&&this._loadFaults(1e3)}if(e.programs&&(this._programs={...this._programs,...e.programs}),e.jobs){let t=e.jobs;this._reads=Object.fromEntries(Object.entries(this._reads).map(([s,r])=>[s,r.job&&t[r.job.id]?{...r,job:t[r.job.id]}:r]))}}_scope(e,t){return e?t?`${e}|${t}`:e:fs}async _readCall(e,t){let s=this._reads[e]??{},r={type:"weishaupt/panel/read_rows",entry_id:this._entryId,start:t};s.device&&(r.device=s.device),s.menu&&(r.menu=s.menu);try{let i=await this.hass.callWS(r);this._reads={...this._reads,[e]:t?{...s,price:void 0,job:i.job}:{...s,price:i}}}catch(i){this._reads={...this._reads,[e]:{...s,error:i.message}}}}_price(e,t){let s=this._scope(e,t);this._reads={...this._reads,[s]:{device:e,menu:t}},this._readCall(s,!1)}async _stopRead(e){let t=this._reads[e];if(t?.job)try{let s=await this.hass.callWS({type:"weishaupt/panel/stop_read",entry_id:this._entryId,job:t.job.id});this._reads={...this._reads,[e]:{...t,job:s}}}catch(s){this._reads={...this._reads,[e]:{...t,error:s.message}}}}_dismissRead(e){let t={...this._reads};delete t[e],this._reads=t}_readBar(e,t){let s=this._lang,r=this._scope(e,t),i=this._reads[r],l=a(s,e?t?"read_scope_menu":"read_scope_device":"read_scope_all");if(!i)return d`<p class="read-bar"><button class="link" @click=${()=>this._price(e,t)}>${l}</button></p>`;let c=d`<button class="link" @click=${()=>this._dismissRead(r)}>${a(s,"dismiss")}</button>`;if(i.error)return d`<p class="read-bar error" role="alert">${i.error} ${c}</p>`;if(i.job){let u=!i.job.ended&&!i.reloaded;return d`<p class="read-bar" role="status">
        ${i.reloaded?a(s,"job_reload"):Tt(i.job,s)}
        ${u&&i.job.total?d`<progress max=${i.job.total} value=${i.job.done}></progress>`:p}
        ${u?d`<button class="link" @click=${()=>this._stopRead(r)}>${a(s,"read_stop")}</button>`:c}
      </p>`}return i.price?d`<p class="read-bar">
      <strong>${l}</strong> ${At(i.price,s)}
      <span class="secondary">${a(s,"read_scope_hint")}</span>
      ${i.price.queued?d`<button class="primary" @click=${()=>this._readCall(r,!0)}>${a(s,"read_start")}</button>`:p}
      ${c}
    </p>`:d`<p class="read-bar secondary">${a(s,"loading")}</p>`}_follows(){return(this._tree?.devices??[]).flatMap(e=>[...e.rows.map(t=>t.follow),...e.programs.map(t=>t.follow)]).filter(e=>!!e)}_followed(e){return this._pending[e.entity_id]??e.enabled}_toggle(e,t){this._pending=he(this._pending,[e],t),this._followNote=void 0}_followCell(e,t=!0,s=""){let r=this._lang;if(!e)return p;if(e.blocked)return d`<span class="secondary">${a(r,"follow_blocked")}</span>`;let i=this._pending[e.entity_id]!==void 0,l=s?`${a(r,"follow")} \u2014 ${s}`:a(r,"follow");return d`<label class=${i?"follow changed":"follow"}>
      <input type="checkbox" aria-label=${l} .checked=${this._followed(e)}
        @change=${c=>this._toggle(e,c.target.checked)} />
      ${t?a(r,"follow"):p}
    </label>`}_followBar(){let e=this._lang,t=Le(this._pending,this._follows()),s=t.enable.length+t.disable.length;return s?d`<div class="message follow-bar" role="status">
      <p>${a(e,"follow_pending",{n:s,enable:t.enable.length,disable:t.disable.length})}</p>
      ${t.enable.length?d`<p class="secondary">${a(e,"follow_reload",{s:30})}</p>`:p}
      ${t.defaultsOff?d`<p class="warning">${a(e,"follow_defaults_off",{n:t.defaultsOff})}</p>`:p}
      <details class="follow-details">
        <summary>${a(e,"follow_details",{n:s})}</summary>
        <ul>
          ${t.enable.map(r=>d`<li><code>+ ${r}</code></li>`)}
          ${t.disable.map(r=>d`<li><code>− ${r}</code></li>`)}
        </ul>
      </details>
      <button class="primary" ?disabled=${this._busy} @click=${()=>this._applyFollow()}>${a(e,"follow_apply")}</button>
      <button class="link" @click=${()=>this._pending={}}>${a(e,"follow_discard")}</button>
    </div>`:this._followNote?d`<div class=${this._followNote.error?"message error":"message"} role="status">
            ${this._followNote.text}
            <button class="ghost" type="button" aria-label=${a(e,"dismiss")} @click=${()=>this._followNote=void 0}>
              ×
            </button>
          </div>`:p}async _applyFollow(){let e=this._lang,t=Le(this._pending,this._follows());this._busy=!0;try{let s=await this.hass.callWS({type:"weishaupt/panel/follow",entry_id:this._entryId,enable:t.enable,disable:t.disable});this._pending={};let r=[a(e,"follow_done",{enabled:s.enabled.length,disabled:s.disabled.length})];s.refused.length&&r.push(a(e,"follow_refused",{n:s.refused.length})),s.reload&&r.push(a(e,"follow_reload_soon",{s:s.reload_after})),this._followNote={text:r.join(" "),error:s.refused.length>0},this._entryId&&await this._select(this._entryId,!0)}catch(s){this._followNote={text:s.message,error:!0}}finally{this._busy=!1}}_open(e){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}_age(e){return bt(Date.now()/1e3-this._offset-e.when,this._lang)}render(){let e=this._lang;return this._error?d`<div class="message error" role="alert">${this._error}</div>`:this._installations===void 0?d`<div class="message">${a(e,"loading")}</div>`:this._installations.length?d`
      <header>
        <h1>${a(e,"title")}</h1>
        ${this._installations.length>1?d`<label
              >${a(e,"installation")}
              <select @change=${t=>this._select(t.target.value)}>
                ${this._installations.map(t=>d`<option value=${t.entry_id} ?selected=${t.entry_id===this._entryId}>${t.title}</option>`)}
              </select></label
            >`:p}
        ${this._clock()}
        ${this._writesPill()}
        ${this._tree?d`<button class="link" @click=${()=>this._report()}>${a(e,"report")}</button>
              <button class="link" @click=${()=>this._csv()}>${a(e,"export_csv")}</button>`:p}
        ${this._rowResult.__report__?d`<span class="error" role="alert">
              ${this._rowResult.__report__.text}
              <button class="ghost" type="button" aria-label=${a(e,"dismiss")} @click=${()=>this._dismissRowResult("__report__")}>×</button>
            </span>`:p}
        ${this._tree?.writes?.clock_writable?d`<button class="link" ?disabled=${this._busy} @click=${()=>this._setClock()}>
              ${a(e,"set_clock")}
            </button>`:p}
        ${this._rowResult.__clock__?d`<span class=${this._rowResult.__clock__.error?"error":"secondary"} role="status">
              ${this._rowResult.__clock__.text}
              <button class="ghost" type="button" aria-label=${a(e,"dismiss")} @click=${()=>this._dismissRowResult("__clock__")}>×</button>
            </span>`:p}
      </header>
      ${this._tree?this._faultBanner(this._tree):p}
      ${this._available?p:d`<div class="message warning" role="status">${a(e,"unavailable")}</div>`}
      ${this._reloading?d`<div class="message" role="status">${a(e,"reloading")}</div>`:p}
      ${this._tree?d`<div class="top-tools">${this._searchBar()}${this._readBar()}</div>`:p}
      ${this._followBar()}
      ${this._tree?this._body(this._tree):d`<div class="message">${a(e,"loading")}</div>`}
      ${this._dialog?this._confirmDialog(this._dialog.answer):p}
    `:d`<div class="message">${a(e,"no_installation")}</div>`}async _call(e){this._busy=!0;try{let t=await this.hass.callWS({...e,entry_id:this._entryId,language:this._lang});return t.guard&&this._tree?.writes&&(this._tree={...this._tree,writes:{...this._tree.writes,...t.guard}}),t}catch(t){let s=t,r=!s?.code||s.code==="connection_lost"||/connection/i.test(s.message??"");return{status:"refused",code:r?"interrupted":s.code,message:r?a(this._lang,"interrupted"):s.message||s.code}}finally{this._busy=!1}}_switchOn(){let e=this._tree?.writes;if(!e)return!1;let t=e.switch_entity_id?this.hass.states[e.switch_entity_id]:void 0;return t?t.state==="on":e.switch}_writesPill(){let e=this._tree?.writes;if(!e)return p;let t=this._lang,s=this._switchOn(),r=e.switch_entity_id?this.hass.states[e.switch_entity_id]:void 0,i=typeof r?.attributes.writes_last_hour=="number"?r.attributes.writes_last_hour:e.writes_last_hour,l=typeof r?.attributes.max_writes_per_hour=="number"?r.attributes.max_writes_per_hour:e.max_per_hour,c=s?a(t,"writes_pill_on",{n:i,max:l}):a(t,"writes_pill_off");return e.switch_entity_id?d`<button class="writes-pill ${s?"on":"off"}" @click=${()=>this._open(e.switch_entity_id)}>
        ${c}
      </button>`:d`<span class="writes-pill ${s?"on":"off"}">${c}</span>`}_switchOffHint(){let e=this._lang,t=this._tree?.writes?.switch_entity_id;return d`<div class="error">
      ${a(e,"switch_off_hint")}
      ${t?d` <button class="link" type="button" @click=${()=>this._open(t)}>${a(e,"open_switch")}</button>`:p}
    </div>`}_resultText(e){let t=this._lang;return e.status==="refused"?{text:a(t,"not_written",{message:e.message??""}),error:!0}:e.kind==="clock"||e.requested!==void 0?{text:a(t,"clock_sent",{requested:e.requested??"",frame:e.frame??"",result:e.result_text??e.result??""}),error:e.result!=="sent"}:{text:a(t,"written_line",{before:e.before??"-",after:e.after??"",frame:e.frame?` (${e.frame})`:"",result:e.result_text??e.result??""}),error:e.result!=="ok"&&e.result!=="unchanged"}}_writing(e){this._rowResult={...this._rowResult,[e]:{text:a(this._lang,"writing"),error:!1}}}async _writeRow(e){let t=e.writable,s=Number(this._draft);this._writing(e.key);let r=await this._call({type:"weishaupt/panel/write",key:t.key,value:s});this._handle(r,e.key),r.status!=="refused"&&(this._editing=void 0)}_handle(e,t){if(e.status==="confirm"){this._dialog={answer:e,target:t};return}this._rowResult={...this._rowResult,[t]:this._resultText(e)}}async _setClock(){this._writing("__clock__"),this._handle(await this._call({type:"weishaupt/panel/clock"}),"__clock__")}async _confirmed(){let e=this._dialog;this._dialog=void 0,this._writing(e.target);let t=await this._call({type:"weishaupt/panel/confirm",pending_id:e.answer.pending_id});this._rowResult={...this._rowResult,[e.target]:this._resultText(t)}}async _withdrawn(){let e=this._dialog;this._dialog=void 0;let t={...this._rowResult};delete t[e.target],this._rowResult=t,await this._call({type:"weishaupt/panel/cancel",pending_id:e.answer.pending_id})}_dialogKeydown(e){if(e.key==="Escape"){this._withdrawn();return}if(e.key!=="Tab")return;let t=e.currentTarget,s=Array.from(t.querySelectorAll("button:not([disabled]), [href], input, select, [tabindex]:not([tabindex='-1'])"));if(!s.length)return;let r=s[0],i=s[s.length-1],l=this.renderRoot instanceof ShadowRoot?this.renderRoot.activeElement:document.activeElement;e.shiftKey&&l===r?(e.preventDefault(),i.focus()):!e.shiftKey&&l===i&&(e.preventDefault(),r.focus())}_confirmDialog(e){let t=this._lang,s=e.placeholders??{},r=e.kind==="clock";return d`<div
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
        <h2 id="confirm-title">${a(t,"confirm_title",{setting:s.setting??"",device:s.device??""})}</h2>
        ${r?d`<p>${a(t,"clock_current",{current:s.current??"-"})}</p>
              <p>${a(t,"clock_confirm",{send_at:s.send_at??"",late:s.late??""})}</p>`:d`<dl>
                <dt>${a(t,"current")}</dt>
                <dd>${s.current}</dd>
                <dt>${a(t,"new_value")}</dt>
                <dd><strong>${s.requested}</strong></dd>
                <dt>${a(t,"allowed")}</dt>
                <dd>${s.allowed}</dd>
              </dl>
              <p>${a(t,"path",s)}</p>
              <p class="secondary">${a(t,"regulation_note")}</p>`}
        <div class="actions">
          <button class="link cancel" @click=${()=>this._withdrawn()}>${a(t,"cancel")}</button>
          <button class="primary" @click=${()=>this._confirmed()}>
            ${a(t,r?"confirm_clock":"confirm")}
          </button>
        </div>
      </div>
    </div>`}_dismissRowResult(e){let t={...this._rowResult};delete t[e],this._rowResult=t}_dismissWeekResult(e){let t={...this._weekResult};delete t[e],this._weekResult=t}_writeCell(e){let t=this._lang,s=e.writable;if(e.edited_on)return d`<span class="secondary">${a(t,"edited_on_setting",{device:m(e.edited_on.device,t)})}</span>`;if(!s)return d`<span class="secondary">${a(t,"read_only")}</span>`;let r=this._rowResult[e.key],i=d`<span class="badge ${s.risk}">${a(t,s.risk)}</span>${s.through?d`<div class="secondary">${a(t,"through",{circuit:s.through})}</div>`:p}`,l=p;return s.offered?this._editing===e.key?l=p:l=d`<button class="link" @click=${()=>this._startEdit(e)}>${a(t,"edit")}</button>`:l=d`<div class="secondary">
        ${s.why_not==="writes_disabled"?a(t,"not_offered_writes_disabled"):a(t,"not_offered",{reason:s.why_not??""})}
      </div>`,d`${i}${l}${r?d`<div class=${r.error?"error":"secondary"} role="status">
          ${r.text}
          <button class="ghost" type="button" aria-label=${a(t,"dismiss")} @click=${()=>this._dismissRowResult(e.key)}>×</button>
        </div>`:p}`}_editForm(e){let t=this._lang,s=e.writable,r=L(e,this._readings),i=He(e,r),l=i!==""&&this._draft===i,c=this._switchOn(),u=Oe(e,t);return d`<form
        class="edit"
        @keydown=${h=>h.key==="Escape"&&(this._editing=void 0)}
        @submit=${h=>{h.preventDefault(),this._writeRow(e)}}
      >
        ${s.options?d`<select aria-label=${a(t,"new_value")}
              @change=${h=>this._draft=h.target.value}>
              <option value="" ?selected=${this._draft===""} disabled>…</option>
              ${s.options.map(h=>d`<option value=${h.raw} ?selected=${String(h.raw)===this._draft}>${m(h.label,t)}</option>`)}
            </select>`:d`<input type="number" aria-label=${a(t,"new_value")} .value=${this._draft}
              min=${s.minimum??""} max=${s.maximum??""} step=${s.step??"any"}
              @input=${h=>this._draft=h.target.value} />${e.unit?d` ${e.unit}`:p}${u?d` <span class="secondary">(${u})</span>`:p}`}
        <button class="primary" type="submit" ?disabled=${this._busy||this._draft===""||l||!c}>
          ${a(t,"write_now")}
        </button>
        <button class="link" type="button" @click=${()=>this._editing=void 0}>${a(t,"cancel")}</button>
        <div class="secondary">
          ${De(e,r,t)??"-"} ·
          ${a(t,"path_short",{address:s.address??"",register:s.register??"",source:s.source})}
        </div>
        <div class="secondary">${a(t,s.risk==="comfort"?"comfort_note":"regulation_note")}</div>
        ${this._tree?.writes&&!c?this._switchOffHint():p}
      </form>`}_startEdit(e){this._draft=He(e,L(e,this._readings)),this._editing=e.key}_dayText(e,t){let s=e?.[t];return s==null?null:N(s.map(([r,i])=>[Xt(r),Xt(i)]))}_startWeek(e){let t=this._programs[e.key],s={};for(let r=1;r<=7;r++)s[String(r)]=this._dayText(t,String(r))??"";this._weekDraft={...this._weekDraft,[e.key]:s},this._weekResult={...this._weekResult,[e.key]:void 0}}_setDay(e,t,s){this._weekDraft={...this._weekDraft,[e]:{...this._weekDraft[e],[t]:s}};let r=`${e}|${t}`;if(this._dragError[r]){let i={...this._dragError};delete i[r],this._dragError=i}}_changed(e){let t=this._weekDraft[e.key]??{},s=this._programs[e.key];return Object.keys(t).filter(r=>{let i=this._dayText(s,r);if(i===null&&t[r].trim()==="")return!1;let l=F(t[r]);return("ranges"in l?N(l.ranges):t[r])!==i})}async _writeWeek(e){let t=this._weekDraft[e.key],s={};for(let c of this._changed(e))s[c]=t[c];this._weekResult={...this._weekResult,[e.key]:{text:a(this._lang,"writing"),error:!1}};let r=await this._call({type:"weishaupt/panel/write_days",program:e.key,days:s}),i=this._lang;if(r.status==="refused"){this._weekResult={...this._weekResult,[e.key]:this._resultText(r)};return}this._weekResult={...this._weekResult,[e.key]:{text:this._daysWritten(r),error:!1}};let l={...this._weekDraft};delete l[e.key],this._weekDraft=l}_daysWritten(e){let t=this._lang,s=k[t]??k.en;return Object.entries(e.days??{}).map(([r,i])=>a(t,"written_line",{before:`${s[Number(r)-1]} ${i.before??"-"}`,after:i.after??"",frame:i.frames?.length?` (${i.frames.join(", ")})`:"",result:i.result_text??i.result??""})).join(" \xB7 ")}async _writeCopy(e){let t=this._copy;if(!t?.to)return;let s=fe(this._programs[e.key],this._programs[t.to]);if(!s||!s.changed.length)return;let r=Object.fromEntries(s.days.filter(l=>l.changed).map(l=>[l.day,l.after]));this._copy={...t,result:{text:a(this._lang,"writing"),error:!1}};let i=await this._call({type:"weishaupt/panel/write_days",program:t.to,days:r});this._copy={...t,result:i.status==="refused"?this._resultText(i):{text:this._daysWritten(i),error:!1}}}_copyBox(e){let t=this._lang,s=this._copy,r=this._tree?.writes;if(!s||s.from!==e.key||!this._tree||!r)return p;let i=ze(this._tree,e),l=i.find(f=>f.program.key===s.to),c=l?fe(this._programs[e.key],this._programs[l.program.key]):null,u=k[t]??k.en,h=c?Wt(c,r.writes_last_hour,r.max_per_hour):!1,_=()=>this._copy=void 0;return d`<div class="copy-box" role="group" aria-label=${a(t,"copy_program")}>
      <label>${a(t,"copy_program_to")}
        <select @change=${f=>this._copy={from:e.key,to:f.target.value}}>
          <option value="" ?selected=${!s.to}>…</option>
          ${i.map(f=>d`<option value=${f.program.key} ?selected=${f.program.key===s.to}>
            ${m(f.device,t)} — ${m(f.program.label,t)}</option>`)}
        </select>
      </label>
      ${l&&c?d`<table class="copy-preview">
              <thead><tr>
                <th scope="col"><span class="visually-hidden">${a(t,"programs")}</span></th>
                <th scope="col">${a(t,"copy_before")}</th>
                <th scope="col">${a(t,"copy_after")}</th>
              </tr></thead>
              <tbody>
                ${c.days.map(f=>d`<tr class=${f.changed?"changed":""}>
                  <th scope="row">${u[Number(f.day)-1]}</th>
                  <td>${f.before??d`<span class="secondary">${a(t,"day_unread")}</span>`}</td>
                  <td>${f.changed?f.after:d`<span class="secondary">${a(t,"copy_same")}</span>`}</td>
                </tr>`)}
              </tbody>
            </table>
            <p class="secondary">
              ${c.changed.length?a(t,c.changed.length===1?"cost_one":"cost",{days:c.changed.length,writes:c.writes,used:r.writes_last_hour,max:r.max_per_hour}):a(t,"copy_nothing")}
            </p>
            ${c.changed.length&&!h?d`<p class="error" role="alert">${a(t,"copy_over_limit",{writes:c.writes,left:Math.max(0,r.max_per_hour-r.writes_last_hour),max:r.max_per_hour})}</p>`:p}
            ${this._switchOn()?p:this._switchOffHint()}`:p}
      <div class="actions">
        <button class="link" @click=${_}>${a(t,"cancel")}</button>
        <button class="primary"
          ?disabled=${this._busy||!c||!c.changed.length||!h||!this._switchOn()}
          @click=${()=>this._writeCopy(e)}>
          ${a(t,c?.changed.length===1?"copy_write_one":"copy_write",{n:c?.changed.length??0})}</button>
      </div>
      ${s.result?d`<p class=${s.result.error?"error":"secondary"} role="status">${s.result.text}</p>`:p}
    </div>`}_copyDay(e,t,s){let r=this._weekDraft[e][t],i=s==="all"?["1","2","3","4","5","6","7"]:s==="weekdays"?["1","2","3","4","5"]:s==="weekend"?["6","7"]:[s],l={...this._weekDraft[e]};for(let c of i)c!==t&&(l[c]=r);this._weekDraft={...this._weekDraft,[e]:l}}_dragStart(e,t,s){let r=e.currentTarget;if(e.target.classList.contains("bar"))return;let i=r.getBoundingClientRect(),l=(e.clientX-i.left)/i.width;this._drag={program:t,day:s,from:l,element:r};let[c,u]=pe(l,l);this._dragPreview={program:t,day:s,start:c,end:u},r.setPointerCapture(e.pointerId)}_dragMove(e){let t=this._drag;if(!t)return;let s=t.element.getBoundingClientRect(),[r,i]=pe(t.from,(e.clientX-s.left)/s.width);this._dragPreview={program:t.program,day:t.day,start:r,end:i}}_dragCancel(){this._drag=void 0,this._dragPreview=void 0}_dragEnd(e){let t=this._drag;if(this._drag=void 0,this._dragPreview=void 0,!t)return;let s=t.element.getBoundingClientRect(),r=F(this._weekDraft[t.program][t.day]);if(!("ranges"in r))return;let i=$t(r.ranges,t.from,(e.clientX-s.left)/s.width);i?this._setDay(t.program,t.day,N(i)):this._dragError={...this._dragError,[`${t.program}|${t.day}`]:"day_too_many"}}_removeRange(e,t,s){let r=F(this._weekDraft[e][t]);"ranges"in r&&this._setDay(e,t,N(r.ranges.filter((i,l)=>l!==s)))}_clock(){let e=this._tree?.clock.entity_id,t=e?this.hass.states[e]:void 0;if(!e||!t||Number.isNaN(Number(t.state)))return p;let s=this._lang,r=Math.round(Number(t.state)),i=r===0?a(s,"clock_on_time"):a(s,r>0?"clock_ahead":"clock_behind",{n:Math.abs(r)});return d`<button class="clock link" @click=${()=>this._open(e)}>
      ${a(s,"clock_line",{label:a(s,"clock_offset"),text:i})}
    </button>`}_searchActive(){return this._query.trim()!==""||this._filter!=="all"}_clearSearch(){this._query="",this._filter="all"}_searchBar(){let e=this._lang,t=[["all",a(e,"filter_all")],["writable",a(e,"filter_writable")],["followed",a(e,"filter_followed")],["unread",a(e,"filter_unread")]];return d`<div class="search-bar" role="search">
      <input
        type="search"
        .value=${this._query}
        placeholder=${a(e,"search_placeholder")}
        aria-label=${a(e,"search_placeholder")}
        @input=${s=>this._query=s.target.value}
        @keydown=${s=>s.key==="Escape"&&this._clearSearch()}
      />
      <div class="filters" role="group">
        ${t.map(([s,r])=>d`<button
            type="button"
            class="filter-pill ${this._filter===s?"active":""}"
            aria-pressed=${this._filter===s?"true":"false"}
            @click=${()=>this._filter=s}
          >
            ${r}
          </button>`)}
      </div>
      ${this._searchActive()?d`<button type="button" class="link" @click=${()=>this._clearSearch()}>${a(e,"search_clear")}</button>`:p}
    </div>`}_searchView(e){let t=this._lang,s=e.devices.map(i=>({device:i,rows:i.rows.filter(l=>Pt(l,this._query,this._filter,this._readings,t))})).filter(i=>i.rows.length>0),r=s.reduce((i,l)=>i+l.rows.length,0);return d`<h2>${a(t,r===1?"search_results_one":"search_results",{n:r})}</h2>
      ${r===0?d`<p class="secondary">${a(t,"search_empty")}</p>`:s.map(({device:i,rows:l})=>d`<h3>${m(i.label,t)} (${l.length})</h3>
              ${this._table(l)}`)}`}_body(e){let t=e.devices.find(s=>s.id===this._device);return d`<div class=${this.narrow?"layout narrow":"layout"}>
      <nav aria-label=${a(this._lang,"devices")}>${this._nav(e)}</nav>
      <main>
        ${this._searchActive()?this._searchView(e):this._menu===U?this._overview(e):this._menu===te?this._journalView():this._menu===se?this._snapshotsView(e):this._menu===me?this._definitions(e):this._menu===ne?(()=>{let s=this._faults?.find(r=>r.device===this._device);return s?this._faultsView(s):d`<p class="secondary">${a(this._lang,"loading")}</p>`})():t?this._device_view(t):p}
      </main>
    </div>`}_faultBadge(e){let t=this._faults?.find(r=>r.device===e);if(!t)return 0;let s=t.history?.entries?.length??0;return s>0?s:(t.counters??[]).filter(r=>(r.count??0)>0).length}_menuPendingCount(e,t){let s=e.rows.filter(i=>(i.menu===t||Be(e.menus,i.menu,t))&&i.follow&&this._pending[i.follow.entity_id]!==void 0).length,r=t===Ke?e.programs.filter(i=>i.follow&&this._pending[i.follow.entity_id]!==void 0).length:0;return s+r}_nav(e){let t=this._lang,s=(i,l)=>{this._device=i,this._menu=l,this._searchActive()&&this._clearSearch()};if(this.narrow){let i=`${this._device??""}|${this._menu??""}`;return d`<label class="choose"
        >${a(t,"devices")}
        <select
          @change=${l=>{let[c,u]=l.target.value.split("|");s(c,u)}}
        >
          <option value=${`${this._device??""}|${U}`} ?selected=${this._menu===U}>
            ${a(t,"overview")}
          </option>
          ${e.devices.map(l=>d`<optgroup label=${m(l.label,t)}>
              ${G(l.menus).map(([c,u])=>d`<option value=${`${l.id}|${c.id}`} ?selected=${i===`${l.id}|${c.id}`}>
                    ${"\xA0\xA0".repeat(u)}${m(c.label,t)}
                  </option>`)}
              ${this._faults?.some(c=>c.device===l.id)?d`<option value=${`${l.id}|${ne}`} ?selected=${i===`${l.id}|${ne}`}>
                    ${a(t,"faults")}
                  </option>`:p}
            </optgroup>`)}
          <option value=${`${this._device??""}|${te}`} ?selected=${this._menu===te}>
            ${a(t,"journal")}
          </option>
          <option value=${`${this._device??""}|${se}`} ?selected=${this._menu===se}>
            ${a(t,"snapshots")}
          </option>
          <option value=${`${this._device??""}|${me}`} ?selected=${this._menu===me}>
            ${a(t,"definitions")}
          </option>
        </select></label
      >`}let r=(i,l,c,u,h="")=>{let _=!this._searchActive()&&this._device===i&&this._menu===l;return d`<li>
        <button
          class="menu depth${u}"
          aria-current=${_?"page":"false"}
          @click=${()=>s(i,l)}
        >
          <span>${c}</span>
          ${h?d`<span class="nav-badge">${h}</span>`:p}
        </button>
      </li>`};return d`<ul>
      ${r(this._device??"",U,a(t,"overview"),0)}
      <li class="nav-sep" role="separator"></li>
      ${e.devices.map(i=>{let l=this._faultBadge(i.id),c=i.programs.some(u=>this._weekDraft[u.key]!==void 0);return d`<li>
          <span class="device">${m(i.label,t)}</span>
          <ul>
            ${G(i.menus).map(([u,h])=>{let _=this._menuPendingCount(i,u.id),f=u.id===Ke&&c?"\u2022":_>0?String(_):"";return r(i.id,u.id,m(u.label,t),h,f)})}
            ${this._faults?.some(u=>u.device===i.id)?r(i.id,ne,a(t,"faults"),0,l>0?String(l):""):p}
          </ul>
        </li>`})}
      <li class="nav-sep" role="separator"></li>
      ${r(this._device??"",te,a(t,"journal"),0)}
      ${r(this._device??"",se,a(t,"snapshots"),0)}
      ${r(this._device??"",me,a(t,"definitions"),0)}
    </ul>`}_device_view(e){let t=this._lang,s=e.menus.find(l=>l.id===this._menu),r=[e.addresses.length?`${a(t,"address")} ${e.addresses.join(", ")}`:"",e.software?`${a(t,"software")} ${e.software}`:"",e.hardware?`${a(t,"hardware")} ${e.hardware}`:""].filter(Boolean),i=G(e.menus).filter(([l])=>l.id===this._menu||Be(e.menus,l.id,this._menu??"")).map(([l])=>[l,e.rows.filter(c=>c.menu===l.id)]).filter(([,l])=>l.length);return d`<h2>${m(e.label,t)}${s?d` — ${m(s.label,t)}`:p}</h2>
      ${r.length?d`<p class="secondary">${r.join(" \xB7 ")}</p>`:p}
      ${e.rows.some(l=>!l.listened&&l.read&&!l.passive)?this._readBar(e.id):p}
      ${this._menu===Ke?this._programs_view(e):p}
      ${i.length?d`<p class="secondary">${a(t,"write_hint")}</p>`:p}
      ${i.map(([l,c])=>d`${l.id!==this._menu?d`<h3>${m(l.label,t)}</h3>`:p}
          <div class="table-tools">
            ${c.some(u=>!u.listened&&u.read&&!u.passive)?this._readBar(e.id,l.id):p}
            ${c.some(u=>u.follow&&!u.follow.blocked)?d`<span>
                  <button class="ghost" @click=${()=>this._pending=he(this._pending,c.map(u=>u.follow),!0)}>
                    ${a(t,"follow_all")}</button>
                  <button class="ghost" @click=${()=>this._pending=he(this._pending,c.map(u=>u.follow),!1)}>
                    ${a(t,"follow_none")}</button>
                </span>`:p}
          </div>
          ${this._table(c)}`)}`}_codeHeader(){let e=this._lang,t={"":"asc",asc:"desc",desc:""},s=this._codeSort;return d`<th scope="col" aria-sort=${s==="asc"?"ascending":s==="desc"?"descending":"none"}>
      <button type="button" class="sort" title=${a(e,"sort_by_code")} @click=${()=>this._codeSort=t[s]}>
        ${a(e,"code")}<span aria-hidden="true">${s==="asc"?" \u25B2":s==="desc"?" \u25BC":" \u2195"}</span>
      </button>
    </th>`}_codeCell(e){let t=Fe(e);if(!t)return d`<td></td>`;let s=jt(e,this._lang);return d`<td class="nowrap code"><abbr title=${s} aria-label=${`${t} (${s})`}>${t}</abbr></td>`}_table(e){let t=this._lang;return this._tick,e=Mt(e,this._codeSort),d`<div class="scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">${a(t,"name")}</th>
              ${this._codeHeader()}
              <th scope="col">${a(t,"value")}</th>
              <th scope="col">${a(t,"age")}</th>
              <th scope="col">${a(t,"range")}</th>
              <th scope="col">${a(t,"write")}</th>
              <th scope="col">${a(t,"entity")}</th>
              <th scope="col">${a(t,"follow")}</th>
            </tr>
          </thead>
          <tbody>
            ${e.map(s=>{let r=L(s,this._readings),i=De(s,r,t),l=gt(m(s.description,t),m(s.label,t))?"":m(s.description,t);return d`<tr>
                <th scope="row">
                  ${m(s.label,t)}
                  ${l?d`<div class="description">${l}</div>`:p}
                </th>
                ${this._codeCell(s)}
                <td class="nowrap num">${i??d`<span class="secondary">${a(t,Ne(s))}</span>`}${this._spark(s)}</td>
                <td class="secondary nowrap">
                  ${r?this._age(r):""}${r?.kept?d`<div class="kept">${a(t,"kept")}</div>`:p}${s.passive?d`<div>${a(t,"passive")}</div>`:p}${r?.once&&!s.passive?d`<div class="kept">${a(t,"read_once")}</div>`:p}
                </td>
                <td class="nowrap num">${Oe(s,t)}</td>
                <td>${this._writeCell(s)}</td>
                <td>
                  ${s.entity_id?d`<button class="ghost" @click=${()=>this._open(s.entity_id)}>${a(t,"open")}</button>`:p}
                </td>
                <td class="follow-cell">${this._followCell(s.follow,!1,m(s.label,t))}</td>
              </tr>${this._editing===s.key?d`<tr class="edit-row"><td colspan="8">${this._editForm(s)}</td></tr>`:p}`})}
          </tbody>
        </table>
      </div>`}_programs_view(e){let t=this._lang,s=k[t]??k.en,r=this._tree?.writes;return d`${e.programs.map(i=>{let l=this._programs[i.key],c=this._weekDraft[i.key],u=c!==void 0,h=u?this._changed(i):[],_=u?Object.fromEntries(Object.entries(c).map(([v,$])=>{let y=F($);return[v,"error"in y?y.error:null]})):{},f=Object.values(_).some(Boolean),g=i.edited_on?a(t,"edited_on_program",{program:m(i.edited_on.label,t),device:m(i.edited_on.device,t)}):i.read?i.listened?i.writable?a(t,"editable"):a(t,"not_editable"):a(t,"program_not_listened"):a(t,"not_read_program"),b=this._weekResult[i.key];return d`<section class="program">
        <h3>
          ${m(i.label,t)}
          ${i.stored_only?d`<span class="badge">${a(t,"stored_only_badge")}</span>`:p}
          ${i.entity_id?d`<button class="link" @click=${()=>this._open(i.entity_id)}>${a(t,"open")}</button>`:p}
          ${i.writable&&r&&!u?d`<button class="link" @click=${()=>this._startWeek(i)}>${a(t,"edit_days")}</button>`:p}
          ${r&&!u&&this._tree&&fe(l,void 0)&&ze(this._tree,i).length?d`<button class="link" aria-expanded=${this._copy?.from===i.key?"true":"false"}
                @click=${()=>this._copy=this._copy?.from===i.key?void 0:{from:i.key,to:""}}>
                ${a(t,"copy_program")}</button>`:p}
          ${this._followCell(i.follow)}
        </h3>
        <p class="secondary">${g}</p>
        ${this._copyBox(i)}
        ${i.stored_only?d`<p class="secondary">${a(t,"stored_only_note")}</p>`:p}
        ${i.read&&!i.listened?this._queued[i.key]!==void 0?d`<p class="secondary" role="status">${qe(this._queued[i.key],t)}</p>`:d`<p>
                <button class="link" @click=${()=>this._readProgram(i.key)}>${a(t,"read_now")}</button>
                <span class="secondary"
                  >${a(t,"read_cost",{n:i.to_read,s:Math.round(i.to_read*2.2)})}</span
                >
              </p>`:p}
        ${u?d`<p class="secondary">${a(t,"drag_hint")}</p>`:p}
        ${u?d`<table class="week">
          <caption class="visually-hidden">${m(i.label,t)}</caption>
          <thead>
            <tr>
              <th scope="col"><span class="visually-hidden">${a(t,"programs")}</span></th>
              <td class="scale" aria-hidden="true">
                ${[0,6,12,18,24].map(v=>d`<span style="left:${v/24*100}%">${v}</span>`)}
              </td>
            </tr>
          </thead>
          <tbody>
            ${s.map((v,$)=>{let y=String($+1);if(u){let W=F(c[y]),ie="ranges"in W?W.ranges:[],oe=_[y]??this._dragError[`${i.key}|${y}`]??null,x=this._dragPreview?.program===i.key&&this._dragPreview.day===y?this._dragPreview:void 0;return d`<tr class=${h.includes(y)?"changed":""}>
                  <th scope="row">${v}</th>
                  <td>
                    <div
                      class="day editable"
                      aria-hidden="true"
                      @pointerdown=${w=>this._dragStart(w,i.key,y)}
                      @pointermove=${w=>this._dragMove(w)}
                      @pointerup=${w=>this._dragEnd(w)}
                      @pointercancel=${()=>this._dragCancel()}
                    >
                      ${ie.map(([w,E],Yt)=>d`<span
                          class="bar"
                          title=${a(t,"bar_remove_hint",{range:`${H(w)}-${H(E)}`})}
                          style="left:${w/1440*100}%;width:${(E-w)/1440*100}%"
                          @click=${()=>this._removeRange(i.key,y,Yt)}
                        ></span>`)}
                      ${x?d`<span
                              class="bar preview"
                              style="left:${x.start/1440*100}%;width:${(x.end-x.start)/1440*100}%"
                            ></span>
                            <span
                              class="drag-label"
                              style="left:${(x.start+x.end)/2880*100}%"
                            >${H(x.start)}–${H(x.end)}</span>`:p}
                    </div>
                    <div class="day-edit">
                      <input
                        type="text"
                        aria-label=${v}
                        aria-invalid=${oe?"true":"false"}
                        placeholder=${l?.[y]==null?a(t,"day_unread"):""}
                        .value=${c[y]}
                        @input=${w=>this._setDay(i.key,y,w.target.value)}
                      />
                      <button
                        class="ghost"
                        type="button"
                        ?disabled=${c[y].trim()===""||c[y].trim()==="-"}
                        @click=${()=>this._setDay(i.key,y,"-")}
                      >
                        ${a(t,"clear_day")}
                      </button>
                      <label class="secondary"
                        >${a(t,"copy_to")}
                        <select
                          @change=${w=>{let E=w.target;E.value&&this._copyDay(i.key,y,E.value),E.value=""}}
                        >
                          <option value="">…</option>
                          <option value="all">${a(t,"copy_all")}</option>
                          <option value="weekdays">${a(t,"copy_weekdays")}</option>
                          <option value="weekend">${a(t,"copy_weekend")}</option>
                          ${s.map((w,E)=>E===$?p:d`<option value=${String(E+1)}>${w}</option>`)}
                        </select></label
                      >
                    </div>
                    ${oe?d`<div class="error" role="alert">${a(t,oe)}</div>`:p}
                  </td>
                </tr>`}return p})}
          </tbody>
        </table>`:d`<weishaupt-week-grid
              .days=${l}
              language=${t}
              unread=${a(t,i.listened?"day_unread":"not_listened")}
              caption=${m(i.label,t)}
              today=${Et(new Date)}
            ></weishaupt-week-grid>`}
        ${u&&r?d`<p class="secondary">
                ${a(t,h.length===1?"cost_one":"cost",{days:h.length,writes:h.length*3,used:r.writes_last_hour,max:r.max_per_hour})}
              </p>
              ${this._switchOn()?p:this._switchOffHint()}
              <div class="actions">
                <button class="link" @click=${()=>{let v={...this._weekDraft};delete v[i.key],this._weekDraft=v}}>${a(t,"discard")}</button>
                <button class="primary" ?disabled=${this._busy||f||!h.length||!this._switchOn()}
                  @click=${()=>this._writeWeek(i)}>${a(t,"write_days")}</button>
              </div>`:p}
        ${b?d`<p class=${b.error?"error":"secondary"} role="status">
              ${b.text}
              <button class="ghost" type="button" aria-label=${a(t,"dismiss")} @click=${()=>this._dismissWeekResult(i.key)}>×</button>
            </p>`:p}
      </section>`})}`}_sparkIds(){let e=this._tree?.devices.find(r=>r.id===this._device);if(!e||!this._menu)return[];let t=new Set(e.menus.filter(r=>r.id===this._menu||Be(e.menus,r.id,this._menu)).map(r=>r.id)),s=e.rows.filter(r=>t.has(r.menu)&&r.follow?.enabled&&!r.follow.blocked).map(r=>r.follow.entity_id).filter(r=>{let i=this.hass.states[r]?.state;return i!==void 0&&i!==""&&Number.isFinite(Number(i))});return[...new Set(s)].slice(0,60)}async _loadHistory(){let e=Date.now(),t=this._sparkIds().filter(s=>e-(this._historyAt[s]??0)>5*6e4);if(t.length){for(let s of t)this._historyAt[s]=e;try{let s=await this.hass.callWS({type:"history/history_during_period",start_time:new Date(e-24*36e5).toISOString(),entity_ids:t,minimal_response:!0,no_attributes:!0,significant_changes_only:!0});this._history={...this._history,...Object.fromEntries(t.map(r=>[r,Vt(s[r])]))}}catch{}}}_spark(e){let t=e.follow?.entity_id,s=t?this._history?.[t]:void 0;if(!t||!s?.length)return p;let r=Date.now()/1e3,i=r-24*3600,l=Bt(s,i,r,80,18);if(!l)return p;let c=e.unit?` ${e.unit}`:"",u=Kt([t],new Date(i*1e3)),h=f=>`${f.toLocaleString(this._lang,{maximumFractionDigits:2})}${c}`,_=a(this._lang,"spark_title",{min:h(l.min),max:h(l.max)});return d`<a class="spark" href=${u} title=${_} aria-label=${_}
      @click=${f=>this._navigate(f,u)}>
      <svg viewBox="0 0 80 18" width="80" height="18" aria-hidden="true"><path d=${l.d}></path></svg>
    </a>`}_navigate(e,t){e.ctrlKey||e.metaKey||e.shiftKey||e.button!==0||(e.preventDefault(),history.pushState(null,"",t),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}})))}async _snapshotCall(e){try{return this._snapshotError=void 0,await this.hass.callWS({...e,entry_id:this._entryId})}catch(t){let s=t;this._snapshotError=s?.code==="too_many"?a(this._lang,"snapshot_too_many",{max:ms}):s?.code==="not_found"?a(this._lang,"snapshot_not_found"):s?.message??String(t);return}}async _loadSnapshots(){this._entryId&&(this._snapshots=await this._snapshotCall({type:"weishaupt/panel/snapshots"})??[])}async _takeSnapshot(e){let t=Ve(Q(e,this._readings,this._lang));await this._snapshotCall({type:"weishaupt/panel/snapshot_save",name:this._snapshotName,rows:t})&&(this._snapshotName="",await this._loadSnapshots())}async _snapshot(e){if(!this._snapshotCache[e]){let t=await this._snapshotCall({type:"weishaupt/panel/snapshot",snapshot_id:e});t&&(this._snapshotCache[e]=t)}return this._snapshotCache[e]}async _startCompare(e,t=S){let s=await this._snapshot(e),r=t===S?S:await this._snapshot(t);s&&r&&(this._compare={a:s,b:r})}async _deleteSnapshot(e){if(this._deleting!==e){this._deleting=e;return}this._deleting=void 0,await this._snapshotCall({type:"weishaupt/panel/snapshot_delete",snapshot_id:e}),delete this._snapshotCache[e],this._compare&&(this._compare.a.id===e||this._compare.b!==S&&this._compare.b.id===e)&&(this._compare=void 0),await this._loadSnapshots()}_snapshotsView(e){let t=this._lang,s=Q(e,this._readings,t),r=s.filter(u=>u.raw!==null).length,i=this._snapshots,l=u=>new Date(u*1e3).toLocaleString(t),c=u=>u.name||l(u.time);return d`<h2>${a(t,"snapshots")}</h2>
      <p class="secondary">${a(t,"snapshots_hint",{read:r,total:s.length})}</p>
      <form class="snapshot-take" @submit=${u=>{u.preventDefault(),this._takeSnapshot(e)}}>
        <label>${a(t,"snapshot_name")}
          <input type="text" maxlength="80" .value=${this._snapshotName}
            @input=${u=>this._snapshotName=u.target.value} />
        </label>
        <button class="primary" type="submit" ?disabled=${!r}>${a(t,"snapshot_take",{n:r})}</button>
      </form>
      ${this._snapshotError?d`<p class="error" role="alert">${this._snapshotError}</p>`:p}
      ${i===void 0?d`<p class="secondary">${a(t,"loading")}</p>`:i.length===0?d`<p class="secondary">${a(t,"snapshots_empty")}</p>`:d`<div class="scroll"><table>
              <thead><tr>
                <th scope="col">${a(t,"journal_time")}</th>
                <th scope="col">${a(t,"snapshot_name")}</th>
                <th scope="col">${a(t,"journal_user")}</th>
                <th scope="col">${a(t,"snapshot_count")}</th>
                <th scope="col">${a(t,"definitions")}</th>
                <th scope="col"><span class="visually-hidden">${a(t,"snapshot_actions")}</span></th>
              </tr></thead>
              <tbody>${i.map(u=>d`<tr>
                <td class="nowrap">${l(u.time)}</td>
                <td>${u.name}</td>
                <td>${u.user??"\u2014"}</td>
                <td class="num">${u.count}</td>
                <td>${u.definitions??"\u2014"}</td>
                <td class="nowrap">
                  <button class="link" @click=${()=>this._startCompare(u.id)}>${a(t,"snapshot_compare")}</button>
                  <button class=${this._deleting===u.id?"primary":"ghost"} @click=${()=>this._deleteSnapshot(u.id)}>
                    ${a(t,this._deleting===u.id?"snapshot_delete_confirm":"snapshot_delete")}</button>
                </td>
              </tr>`)}</tbody>
            </table></div>`}
      ${this._compare&&i?this._comparison(this._compare,i,s,c):p}`}_comparison(e,t,s,r){let i=this._lang,{a:l,b:c}=e,u=c===S?Ve(s):c.rows,h=zt(l.rows,u,s),_=c===S?S:c.id;return d`<section class="comparison">
      <h3>${a(i,"snapshot_comparing",{name:r(l)})}
        <select aria-label=${a(i,"snapshot_with")}
          @change=${f=>this._startCompare(l.id,f.target.value)}>
          <option value=${S} ?selected=${_===S}>${a(i,"snapshot_now")}</option>
          ${t.filter(f=>f.id!==l.id).map(f=>d`<option value=${f.id} ?selected=${_===f.id}>
            ${r(f)}</option>`)}
        </select>
        <button class="ghost" type="button" aria-label=${a(i,"dismiss")} @click=${()=>this._compare=void 0}>×</button>
      </h3>
      <p class="secondary">
        ${h.length?a(i,h.length===1?"snapshot_differences_one":"snapshot_differences",{n:h.length}):a(i,"snapshot_same")}
        ${c===S?a(i,"snapshot_now_hint"):p}
      </p>
      ${h.length?d`<div class="scroll"><table>
            <thead><tr>
              <th scope="col">${a(i,"col_device")}</th>
              <th scope="col">${a(i,"col_menu")}</th>
              <th scope="col">${a(i,"col_label")}</th>
              <th scope="col">${r(l)}</th>
              <th scope="col">${c===S?a(i,"snapshot_now_column"):r(c)}</th>
            </tr></thead>
            <tbody>${h.map(f=>d`<tr>
              <td>${f.device}</td><td>${f.menu}</td><td>${f.label}</td>
              <td>${f.before??d`<span class="secondary">${a(i,"snapshot_absent")}</span>`}</td>
              <td>${f.after??d`<span class="secondary">${a(i,"snapshot_absent")}</span>`}</td>
            </tr>`)}</tbody>
          </table></div>`:p}
    </section>`}async _loadJournal(){if(this._entryId)try{this._journal=await this.hass.callWS({type:"weishaupt/panel/journal",entry_id:this._entryId,language:this._lang})}catch(e){this._error=e.message}}_journalView(){let e=this._lang,t=this._journal;return d`<h2>${a(e,"journal")}</h2>
      <p class="secondary">
        ${a(e,"journal_hint",{n:gs})}
        <button class="link" @click=${()=>this._loadJournal()}>${a(e,"journal_refresh")}</button>
      </p>
      ${t===void 0?d`<p class="secondary">${a(e,"loading")}</p>`:t.length===0?d`<p class="secondary">${a(e,"journal_empty")}</p>`:d`<div class="scroll">
              <table>
                <thead>
                  <tr>
                    ${["journal_time","journal_user","journal_what","journal_change","journal_read_back","journal_result","journal_frames"].map(s=>d`<th scope="col">${a(e,s)}</th>`)}
                  </tr>
                </thead>
                <tbody>
                  ${t.map(s=>{let r=Dt(s,e);return d`<tr>
                      <td class="nowrap">${new Date(s.time*1e3).toLocaleString(e)}</td>
                      <td>${r.user}</td>
                      <td>${r.what}</td>
                      <td>${r.change}</td>
                      <td>${r.read_back}</td>
                      <td>${r.result}</td>
                      <td><code>${r.frames}</code></td>
                    </tr>`})}
                </tbody>
              </table>
            </div>`}`}_entryEntities(e){let t=new Set;for(let s of e.devices)for(let r of s.rows)r.entity_id&&t.add(r.entity_id),r.follow&&t.add(r.follow.entity_id);return t}_faultDevice(e,t){let s=Ie(t,e.devices,this._faults??[]),r=e.devices.find(l=>l.id===s?.device);if(r)return m(r.label,this._lang);let i=this.hass.states[t.entity_id];return i?We(this.hass,{slot:"",entity_id:t.entity_id,state:i}):t.entity_id}_faultLink(e,t){let s=this._lang,r=Ie(t,e.devices,this._faults??[]);return r?d`<button
      class="link"
      @click=${()=>{this._device=r.device,this._menu=r.faults?ne:r.menu??void 0,this._searchActive()&&this._clearSearch()}}
    >
      ${a(s,r.faults?"fault_banner_open":"fault_banner_value")}
    </button>`:d`<button class="link" @click=${()=>this._open(t.entity_id)}>${a(s,"fault_banner_value")}</button>`}_faultBanner(e){let t=this._lang,s=Ue(this.hass,this._entryEntities(e)).faults;if(!s.length)return p;let r=s.slice(0,3);return d`<div class="message error fault-banner" role="alert">
      ${r.map(i=>d`<div>
          ${a(t,"fault_banner",{device:this._faultDevice(e,i),fault:i.text??i.code??a(t,"ov_fault_bit")})}
          ${this._faultLink(e,i)}
        </div>`)}
      ${s.length>r.length?d`<div>
            <button class="link" @click=${()=>this._menu=U}>${a(t,"fault_banner_more",{n:s.length-r.length})}</button>
          </div>`:p}
    </div>`}_overview(e){let t=this._lang,s=Ue(this.hass,this._entryEntities(e)),r=e.writes;return d`<h2>${a(t,"ov_title")}</h2>
      <p class="secondary">
        ${a(t,"ov_hint")} · ${a(t,"ov_definitions",{version:e.definitions.version})}${r?d` · ${a(t,"writes")}: ${a(t,this._switchOn()?"switch_on":"switch_off")},
              ${a(t,"per_hour",{n:r.writes_last_hour,max:r.max_per_hour})}`:p}
      </p>
      <h3>${a(t,"ov_faults")}</h3>
      ${s.faults.length?d`<ul class="ov-faults">
            ${s.faults.map(i=>d`<li>
                <strong>${this._faultDevice(e,i)}</strong>
                — ${i.text??i.code??a(t,"ov_fault_bit")} ${this._faultLink(e,i)}
              </li>`)}
          </ul>`:d`<p class="secondary">${a(t,"ov_no_fault")}</p>`}
      ${s.units.length?d`<div class="overview">
            ${s.units.map(i=>d`<section class="ov-unit">
                <h3>${qt(this.hass,i,t)}</h3>
                <dl>
                  ${i.facts.map(l=>d`<dt>${We(this.hass,l)}</dt>
                      <dd><button class="link" @click=${()=>this._open(l.entity_id)}>${Ot(this.hass,l.state)}</button></dd>`)}
                </dl>
              </section>`)}
          </div>`:d`<p class="secondary">${a(t,"ov_empty")}</p>`}`}_definitions(e){let t=this._lang,s=e.definitions,r=l=>{if(!l.length)return d`${a(t,"none")}`;let c=d`<ul>${l.map(h=>d`<li><code>${h}</code></li>`)}</ul>`;if(l.length<=5)return c;let u=a(t,l.length===1?"items_count_one":"items_count",{n:l.length});return d`<details><summary>${u}</summary>${c}</details>`},i=e.writes;return d`<h2>${a(t,"definitions")}</h2>
      <dl>
        <dt>${a(t,"in_use")}</dt>
        <dd>
          ${s.version}${s.commit?d` <code>${s.commit.slice(0,7)}</code>`:p} —
          ${s.source==="bundled"?a(t,"source_bundled"):a(t,"source_file",{file:s.source})}
        </dd>
        <dt>${a(t,"ebusd")}</dt>
        <dd>
          ${e.ebusd.endpoint??"?"} · ${e.ebusd.version??"?"}${e.ebusd.own_address?` (${e.ebusd.own_address})`:""} ·
          ${a(t,"capability",{value:e.ebusd.capability})} ·
          ${a(t,e.ebusd.mode==="follow"?"mode_follow":"mode_pinned",{n:e.ebusd.endpoints.length})}
        </dd>
        <dt>${a(t,"writes")}</dt>
        <dd>
          ${i?d`${a(t,this._switchOn()?"switch_on":"switch_off")} ·
              ${a(t,"capability",{value:i.capability})} ·
              ${a(t,"per_hour",{n:i.writes_last_hour,max:i.max_per_hour})}`:a(t,"writes_off")}
        </dd>
        <dt>${a(t,"messages")}</dt>
        <dd>
          ${a(t,"readable",{usable:s.usable,readable:s.usable+s.not_usable.filter(l=>l.reason==="mismatch"||l.reason==="other").length})}
        </dd>
        <dt>${a(t,"not_usable")}</dt>
        <dd>${r(yt(s.not_usable,t))}</dd>
        <dt>${a(t,"refused")}</dt>
        <dd>${r(Object.entries(s.refused).map(([l,c])=>`${l}: ${c}`))}</dd>
        <dt>${a(t,"mismatches")}</dt>
        <dd>${r(s.mismatches.map(l=>`${l.key}: ${l.reason}${l.detail?` (${l.detail})`:""}`))}</dd>
        <dt>${a(t,"unknown_addresses")}</dt>
        <dd>${r(e.unknown_addresses)}</dd>
        <dt>${a(t,"named_from_metadata")}</dt>
        <dd>
          ${r(s.named_from_metadata.map(l=>l.disabled?`${l.entity_id} (${a(t,"disabled")})`:l.entity_id))}
        </dd>
        <dt>${a(t,"not_named")}</dt>
        <dd>${r(s.not_named)}</dd>
        ${i?d`<dt>${a(t,"read_only_settings")}</dt>
              <dd>${r(i.read_only.map(l=>`${l.key}: ${l.reason}`))}</dd>`:p}
      </dl>`}};re.properties={hass:{attribute:!1},narrow:{type:Boolean},_installations:{state:!0},_entryId:{state:!0},_tree:{state:!0},_readings:{state:!0},_programs:{state:!0},_available:{state:!0},_device:{state:!0},_menu:{state:!0},_error:{state:!0},_tick:{state:!0},_queued:{state:!0},_reloading:{state:!0},_editing:{state:!0},_draft:{state:!0},_rowResult:{state:!0},_busy:{state:!0},_dialog:{state:!0},_weekDraft:{state:!0},_weekResult:{state:!0},_faults:{state:!0},_reads:{state:!0},_pending:{state:!0},_followNote:{state:!0},_hideZeroFaults:{state:!0},_query:{state:!0},_filter:{state:!0},_codeSort:{state:!0},_dragPreview:{state:!0},_dragError:{state:!0},_journal:{state:!0},_history:{state:!0},_copy:{state:!0},_snapshots:{state:!0},_snapshotName:{state:!0},_compare:{state:!0},_snapshotError:{state:!0},_deleting:{state:!0}},re.styles=z`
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
  `;customElements.get("weishaupt-panel")||customElements.define("weishaupt-panel",re);function Xt(o){let[n,e]=o.split(":").map(Number);return n*60+(e||0)}export{re as WeishauptPanel};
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
