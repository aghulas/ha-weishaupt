var Ke=globalThis,Ue=Ke.ShadowRoot&&(Ke.ShadyCSS===void 0||Ke.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,rt=Symbol(),xt=new WeakMap,ke=class{constructor(e,t,n){if(this._$cssResult$=!0,n!==rt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(Ue&&e===void 0){let n=t!==void 0&&t.length===1;n&&(e=xt.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),n&&xt.set(t,e))}return e}toString(){return this.cssText}},Ve=s=>new ke(typeof s=="string"?s:s+"",void 0,rt),q=(s,...e)=>{let t=s.length===1?s[0]:e.reduce((n,r,i)=>n+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+s[i+1],s[0]);return new ke(t,s,rt)},$t=(s,e)=>{if(Ue)s.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let n=document.createElement("style"),r=Ke.litNonce;r!==void 0&&n.setAttribute("nonce",r),n.textContent=t.cssText,s.appendChild(n)}},st=Ue?s=>s:s=>s instanceof CSSStyleSheet?(e=>{let t="";for(let n of e.cssRules)t+=n.cssText;return Ve(t)})(s):s;var{is:pn,defineProperty:hn,getOwnPropertyDescriptor:gn,getOwnPropertyNames:mn,getOwnPropertySymbols:fn,getPrototypeOf:bn}=Object,Ie=globalThis,zt=Ie.trustedTypes,vn=zt?zt.emptyScript:"",wn=Ie.reactiveElementPolyfillSupport,xe=(s,e)=>s,it={toAttribute(s,e){switch(e){case Boolean:s=s?vn:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,e){let t=s;switch(e){case Boolean:t=s!==null;break;case Number:t=s===null?null:Number(s);break;case Object:case Array:try{t=JSON.parse(s)}catch{t=null}}return t}},At=(s,e)=>!pn(s,e),St={attribute:!0,type:String,converter:it,reflect:!1,useDefault:!1,hasChanged:At};Symbol.metadata??=Symbol("metadata"),Ie.litPropertyMetadata??=new WeakMap;var Q=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=St){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&hn(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=gn(this.prototype,e)??{get(){return this[t]},set(a){this[t]=a}};return{get:r,set(a){let o=r?.call(this);i?.call(this,a),this.requestUpdate(e,o,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??St}static _$Ei(){if(this.hasOwnProperty(xe("elementProperties")))return;let e=bn(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(xe("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(xe("properties"))){let t=this.properties,n=[...mn(t),...fn(t)];for(let r of n)this.createProperty(r,t[r])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[n,r]of t)this.elementProperties.set(n,r)}this._$Eh=new Map;for(let[t,n]of this.elementProperties){let r=this._$Eu(t,n);r!==void 0&&this._$Eh.set(r,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let r of n)t.unshift(st(r))}else e!==void 0&&t.push(st(e));return t}static _$Eu(e,t){let n=t.attribute;return n===!1?void 0:typeof n=="string"?n:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return $t(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&n.reflect===!0){let i=(n.converter?.toAttribute!==void 0?n.converter:it).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let i=n.getPropertyOptions(r),a=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:it;this._$Em=r;let o=a.fromAttribute(t,i.type);this[r]=o??this._$Ej?.get(r)??o,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(r===!1&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??At)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),i!==!0||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),r===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,i]of this._$Ep)this[r]=i;this._$Ep=void 0}let n=this.constructor.elementProperties;if(n.size>0)for(let[r,i]of n){let{wrapped:a}=i,o=this[r];a!==!0||this._$AL.has(r)||o===void 0||this.C(r,void 0,i,o)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(n=>n.hostUpdate?.()),this.update(t)):this._$EM()}catch(n){throw e=!1,this._$EM(),n}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};Q.elementStyles=[],Q.shadowRootOptions={mode:"open"},Q[xe("elementProperties")]=new Map,Q[xe("finalized")]=new Map,wn?.({ReactiveElement:Q}),(Ie.reactiveElementVersions??=[]).push("2.1.2");var _t=globalThis,Et=s=>s,Ge=_t.trustedTypes,jt=Ge?Ge.createPolicy("lit-html",{createHTML:s=>s}):void 0,Ht="$lit$",te=`lit$${Math.random().toFixed(9).slice(2)}$`,Ft="?"+te,yn=`<${Ft}>`,le=document,ze=()=>le.createComment(""),Se=s=>s===null||typeof s!="object"&&typeof s!="function",pt=Array.isArray,kn=s=>pt(s)||typeof s?.[Symbol.iterator]=="function",at=`[ 	
\f\r]`,$e=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ct=/-->/g,Rt=/>/g,ae=RegExp(`>|${at}(?:([^\\s"'>=/]+)(${at}*=${at}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Tt=/'/g,Mt=/"/g,Nt=/^(?:script|style|textarea|title)$/i,ht=s=>(e,...t)=>({_$litType$:s,strings:e,values:t}),g=ht(1),F=ht(2),Pn=ht(3),de=Symbol.for("lit-noChange"),v=Symbol.for("lit-nothing"),Dt=new WeakMap,oe=le.createTreeWalker(le,129);function Lt(s,e){if(!pt(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return jt!==void 0?jt.createHTML(e):e}var xn=(s,e)=>{let t=s.length-1,n=[],r,i=e===2?"<svg>":e===3?"<math>":"",a=$e;for(let o=0;o<t;o++){let _=s[o],l,d,c=-1,h=0;for(;h<_.length&&(a.lastIndex=h,d=a.exec(_),d!==null);)h=a.lastIndex,a===$e?d[1]==="!--"?a=Ct:d[1]!==void 0?a=Rt:d[2]!==void 0?(Nt.test(d[2])&&(r=RegExp("</"+d[2],"g")),a=ae):d[3]!==void 0&&(a=ae):a===ae?d[0]===">"?(a=r??$e,c=-1):d[1]===void 0?c=-2:(c=a.lastIndex-d[2].length,l=d[1],a=d[3]===void 0?ae:d[3]==='"'?Mt:Tt):a===Mt||a===Tt?a=ae:a===Ct||a===Rt?a=$e:(a=ae,r=void 0);let k=a===ae&&s[o+1].startsWith("/>")?" ":"";i+=a===$e?_+yn:c>=0?(n.push(l),_.slice(0,c)+Ht+_.slice(c)+te+k):_+te+(c===-2?o:k)}return[Lt(s,i+(s[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),n]},Ae=class s{constructor({strings:e,_$litType$:t},n){let r;this.parts=[];let i=0,a=0,o=e.length-1,_=this.parts,[l,d]=xn(e,t);if(this.el=s.createElement(l,n),oe.currentNode=this.el.content,t===2||t===3){let c=this.el.content.firstChild;c.replaceWith(...c.childNodes)}for(;(r=oe.nextNode())!==null&&_.length<o;){if(r.nodeType===1){if(r.hasAttributes())for(let c of r.getAttributeNames())if(c.endsWith(Ht)){let h=d[a++],k=r.getAttribute(c).split(te),E=/([.?@])?(.*)/.exec(h);_.push({type:1,index:i,name:E[2],strings:k,ctor:E[1]==="."?lt:E[1]==="?"?dt:E[1]==="@"?ut:ge}),r.removeAttribute(c)}else c.startsWith(te)&&(_.push({type:6,index:i}),r.removeAttribute(c));if(Nt.test(r.tagName)){let c=r.textContent.split(te),h=c.length-1;if(h>0){r.textContent=Ge?Ge.emptyScript:"";for(let k=0;k<h;k++)r.append(c[k],ze()),oe.nextNode(),_.push({type:2,index:++i});r.append(c[h],ze())}}}else if(r.nodeType===8)if(r.data===Ft)_.push({type:2,index:i});else{let c=-1;for(;(c=r.data.indexOf(te,c+1))!==-1;)_.push({type:7,index:i}),c+=te.length-1}i++}}static createElement(e,t){let n=le.createElement("template");return n.innerHTML=e,n}};function he(s,e,t=s,n){if(e===de)return e;let r=n!==void 0?t._$Co?.[n]:t._$Cl,i=Se(e)?void 0:e._$litDirective$;return r?.constructor!==i&&(r?._$AO?.(!1),i===void 0?r=void 0:(r=new i(s),r._$AT(s,t,n)),n!==void 0?(t._$Co??=[])[n]=r:t._$Cl=r),r!==void 0&&(e=he(s,r._$AS(s,e.values),r,n)),e}var ot=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??le).importNode(t,!0);oe.currentNode=r;let i=oe.nextNode(),a=0,o=0,_=n[0];for(;_!==void 0;){if(a===_.index){let l;_.type===2?l=new Ee(i,i.nextSibling,this,e):_.type===1?l=new _.ctor(i,_.name,_.strings,this,e):_.type===6&&(l=new ct(i,this,e)),this._$AV.push(l),_=n[++o]}a!==_?.index&&(i=oe.nextNode(),a++)}return oe.currentNode=le,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings!==void 0?(n._$AI(e,n,t),t+=n.strings.length-2):n._$AI(e[t])),t++}},Ee=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=v,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=he(this,e,t),Se(e)?e===v||e==null||e===""?(this._$AH!==v&&this._$AR(),this._$AH=v):e!==this._$AH&&e!==de&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):kn(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==v&&Se(this._$AH)?this._$AA.nextSibling.data=e:this.T(le.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n=="number"?this._$AC(e):(n.el===void 0&&(n.el=Ae.createElement(Lt(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let i=new ot(r,this),a=i.u(this.options);i.p(t),this.T(a),this._$AH=i}}_$AC(e){let t=Dt.get(e.strings);return t===void 0&&Dt.set(e.strings,t=new Ae(e)),t}k(e){pt(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,n,r=0;for(let i of e)r===t.length?t.push(n=new s(this.O(ze()),this.O(ze()),this,this.options)):n=t[r],n._$AI(i),r++;r<t.length&&(this._$AR(n&&n._$AB.nextSibling,r),t.length=r)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let n=Et(e).nextSibling;Et(e).remove(),e=n}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},ge=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=v,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==""||n[1]!==""?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=v}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=he(this,e,t,0),a=!Se(e)||e!==this._$AH&&e!==de,a&&(this._$AH=e);else{let o=e,_,l;for(e=i[0],_=0;_<i.length-1;_++)l=he(this,o[n+_],t,_),l===de&&(l=this._$AH[_]),a||=!Se(l)||l!==this._$AH[_],l===v?e=v:e!==v&&(e+=(l??"")+i[_+1]),this._$AH[_]=l}a&&!r&&this.j(e)}j(e){e===v?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},lt=class extends ge{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===v?void 0:e}},dt=class extends ge{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==v)}},ut=class extends ge{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=he(this,e,t,0)??v)===de)return;let n=this._$AH,r=e===v&&n!==v||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==v&&(n===v||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},ct=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){he(this,e)}};var $n=_t.litHtmlPolyfillSupport;$n?.(Ae,Ee),(_t.litHtmlVersions??=[]).push("3.3.3");var Ot=(s,e,t)=>{let n=t?.renderBefore??e,r=n._$litPart$;if(r===void 0){let i=t?.renderBefore??null;n._$litPart$=r=new Ee(e.insertBefore(ze(),i),i,void 0,t??{})}return r._$AI(s),r};var gt=globalThis,N=class extends Q{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Ot(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return de}};N._$litElement$=!0,N.finalized=!0,gt.litElementHydrateSupport?.({LitElement:N});var zn=gt.litElementPolyfillSupport;zn?.({LitElement:N});(gt.litElementVersions??=[]).push("4.2.2");function U(s,e){let t=()=>{window.customElements.get(s)||window.customElements.define(s,e)},n=window.customElements.whenDefined?.("home-assistant");t(),n?.then(t).catch(()=>{})}var Ze={en:{title:"Weishaupt",menu:"Menu",installation:"Installation",devices:"Devices",more_actions:"More actions",nav_boilers:"Boilers",nav_circuits:"Heating circuits",nav_installation:"Installation",nav_fault_one:"1 fault",nav_faults:"{n} faults",definitions:"Definitions",programs:"Weekly programs",loading:"Loading\u2026",no_installation:"No Weishaupt installation is loaded.",unavailable:"ebusd does not answer: the values shown are the last ones read.",bridge_offline:"The Weishaupt2MQTT bridge is offline: the values shown are the last ones received.",broker_unavailable:"Home Assistant is not connected to the MQTT broker: the values shown are the last ones received.",value:"Value",name:"Name",age:"Read",range:"Range",write:"Write",entity:"Entity",open:"Open",comfort:"comfort",regulation:"regulation",read_only:"read only",not_loaded:"not available: see Definitions",not_listened:"not read",rows_unread:"{n} values not read",waiting:"waiting for the first reading",not_available:"not available",seconds_ago:"{n} s ago",minutes_ago:"{n} min ago",hours_ago:"{n} h ago",days_ago:"{n} d ago",passive:"sent by the device",experimental:"experimental: meaning not verified",clock_offset:"Clock master",clock_line:"{label}: {text}",clock_ahead:"{n} s ahead",clock_behind:"{n} s behind",clock_on_time:"on time",software:"Software",hardware:"Hardware",address:"Bus address",in_use:"In use",source_bundled:"shipped with the integration",source_file:"file beside the configuration: {file}",refused:"Files not used",mismatches:"Differences with ebusd",named_from_metadata:"Entities named from the definitions",not_named:"Entities waiting for a name",messages:"Messages",usable:"{usable} of {messages} loaded by ebusd as described",writes:"Writes",writes_off:"disabled in the options",switch_on:"switch on",switch_off:"switch off",capability:"run-time checksum: {value}",cap_present:"present",cap_absent:"absent",cap_unknown:"unknown",cap_not_checked:"not checked",mode_follow:"follows the running ebusd ({n} known)",mode_pinned:"pinned ({n} known)",per_hour:"{n} of {max} this hour",ebusd:"ebusd",unknown_addresses:"Addresses answering that no definition knows",none:"none",day_unread:"not read yet",day_none:"no range",editable:"can be changed",not_editable:"read only: not proven writable on this device",module_here:"A heating module answers at this address, not a room unit: nothing is written here. Make the change on the heating circuit of the module.",module_not_editable:"read only: a heating module answers here",boiler_never_written:"not written: a setting of a boiler",boiler:"Boiler setting",boiler_writes_disabled:"boiler writes are off in the bridge",boiler_writes_blocked:"the bridge writes to no boiler: see Settings \u2192 Repairs",boiler_note:"Setting of the boiler, a write not tried on a real one by this project: the bridge writes it only while the burner is off (refused otherwise) and checks it, about three minutes. You confirm the change first.",writing_boiler:"Writing to the boiler: about three minutes. You can leave this page; the journal shows the result.",confirm_boiler:"Write to the boiler",module_reason:"a heating module answers at this address, not a room unit",not_read_program:"not available: see Definitions",program_not_listened:"read once: follow it to keep it up to date",write_hint:"Change writes a new value, once the writes switch is on. Comfort: written at once; regulation: after a confirmation.",description:"Description",no_sensor:"no sensor",setting_off:"off",kept:"kept from before the reload, read again soon",through:"through {circuit}",read_now:"Read now",read_program:"Read ({s} s)",read_cost:"about {s} s, read once",read_queued:"{n} requests queued; the grid fills in as they are answered",readable:"{usable} of {readable} readable messages loaded by ebusd as described",not_usable:"Messages not read",reason_write_only:"write only",reason_device_absent:"device not on the bus",absent_circuit:"{circuit}: {n} messages, device not on the bus",reason_mismatch:"not loaded as described",reason_superseded:"decoded by the device's own message",reason_not_established:"manager and boiler on one bus: not established",reason_experimental:"experimental read: only when the bridge's experimental reads are on",reason_other:"not read",disabled:"disabled",reloading:"The integration was reloaded: loading again\u2026",read_only_settings:"Settings left read-only",edit:"Change",write_now:"Write",cancel:"Cancel",confirm:"Write to the controller",confirm_clock:"Send the time",confirm_title:"Confirm: {setting} \u2014 {device}",current:"Current value",new_value:"New value",allowed:"Allowed",path:"Written to bus address {address}, register {register}, from source address {source} ({source_text}). Read back right after.",path_short:"bus address {address}, register {register}, from {source}",technical:"Technical details",regulation_note:"This setting changes how the heating is regulated: it is written after your confirmation.",comfort_note:"Comfort setting: written at once and read back.",writing:"Writing\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Not written: {message}",not_offered_writes_disabled:"writes are not enabled in the options",not_offered:"not offered on this installation: {reason}",not_offered_here:"not offered on this installation",switch_off_hint:"The writes switch is off: turn it on to write.",edit_days:"Edit",write_days:"Write the changed days",discard:"Discard changes",leave_unwritten:"Changes not written will be lost: {programs}. Leave anyway?",copy_to:"Copy to",copy:"Copy",cost:"{days} days changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",cost_one:"1 day changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",interrupted:"no answer from Home Assistant (connection interrupted): the write may or may not have been sent; check the value read back",drag_hint:"Type the ranges, or drag on the bar to add one in quarters of an hour; a click on a range removes it.",day_format:"use HH:MM-HH:MM, up to three ranges, or -",day_quarter:"times must be quarters of an hour, from 00:00 to 24:00",day_order:"a range must end after it starts",day_too_many:"at most three ranges",day_overlap:"ranges must not overlap",set_clock:"Set the clock",options:"Options",clock_confirm:"Will send Home Assistant's time at second 00 of the minute ({send_at}), to bus address fe from source address 31. If less than about {lead} s are left when you confirm, the minute after is used. If the bus is not free within {late} s of second 00, nothing is sent.",clock_sent:"Sent {requested} ({frame}): {result}",clock_current:"Clock master now: {current}",col_device:"Device",col_menu:"Menu",col_label:"Setting",col_value:"Value",col_unit:"Unit",col_range:"Range (step) or choices",col_writable:"Writable",col_code:"Vendor code",col_scheme:"Code scheme",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Sort by vendor code",report_codes:"Vendor codes: {schemes}.",report:"Printable report",export_csv:"Export CSV",report_title:"Settings of the installation",report_subtitle:"{date} \xB7 definitions {version} \xB7 read by the Weishaupt integration of Home Assistant",report_no_factory:"Factory values: the definitions do not carry them yet. An empty value was not read when the report was made.",report_blocked:"The browser blocked the report window: allow pop-ups for Home Assistant and try again.",faults:"Faults",fault_history:"Fault history",fault_counters:"Fault counters",fault_log:"Fault log of the system manager (selected entry)",fault_code:"Code",fault_text:"Text",fault_slot:"Slot",fault_values:"Values stored with it",fault_number:"Fault",fault_count:"Count",fault_none:"no fault stored",fault_unordered:"Order unknown: the pointer to the last entry is not read.",fault_no_time:"The boiler stores no time with an entry.",fault_log_fields:"Entry {id}: code {code}, type {type}, origin {device}, {time}",fault_log_hint:"The operating unit of the system manager selects the entry shown; selecting another one is a write, which the panel does not do.",faults_unread:"{n} of these values are not read yet.",faults_read_once:"Read once: not kept up to date.",read_nothing:"Nothing to read: these values are already followed or on their way.",card_name:"Weishaupt weekly program",card_description:"The week grid of one weekly program of a Weishaupt controller.",card_no_entity:"Choose a program sensor of the Weishaupt integration in the card's settings.",card_missing:"{entity} does not exist, or is disabled: enable it in Settings \u2192 Entities (program sensors are created disabled).",card_unavailable:"{entity} is unavailable: ebusd or the controller does not answer.",card_unread:"not read yet",card_editor_entity:"Program sensor",card_editor_title:"Title (optional)",card_editor_today:"Mark today",card_editor_hint:"Program sensors are created disabled: a program not listed here is enabled in Settings \u2192 Entities.",card_edit:"Edit",card_edited_on:"Read from the store of {device}: change this program there.",edited_on_program:"Read from the store of {device}: change {program} of {device}; a change sent here would be acknowledged and lost.",edited_on_setting:"kept by {device}: changed there",stored_only_badge:"stored only",stored_only_note:"Stored in this device only: not followed by the installation (hot water follows the system manager).",card_type_hint:"Type up to three ranges a day, HH:MM-HH:MM, or - for none; only changed days are written.",card_edit_admin:"Days are changed by administrators, here or in the Weishaupt panel.",card_not_writable:"This program is not proven writable on its device: read only.",card_writing_day:"{day}: writing\u2026",card_written_day:"{day}: written and read back",card_failed_day:"{day}: not written: {message}",card_no_switch:"Writes are not enabled in the options of the integration.",read_queued_one:"1 reading requested (about {s} s).",read_queued_n:"{n} readings requested (about {s} s).",read_after_first_pass:"They come after the first pass that follows a start: {n} reads still due, {wait}.",read_after_queue:"They come after {n} reads already due, {wait}.",about_s:"about {n} s",about_min:"about {n} min",read_scope_menu:"Read this menu once",read_scope_device:"Read this device once",read_scope_all:"Read everything once",read_scope_hint:"Reads the values that are not followed once, after those read regularly.",read_price_one:"1 reading, {time}.",read_price_n:"{n} readings, {time}.",read_start:"Start",read_stop:"Stop",dismiss:"Close",job_running:"Reading: {done} of {total} asked, {read} with a value.",job_done:"Read once: {read} of {total} with a value. Not kept up to date: follow a row to keep it.",job_stopped:"Stopped: {done} of {total} asked, {stopped} withdrawn.",job_reload:"The integration reloaded: the reads not yet asked were dropped.",bridge_scope_hint:"Reads all these values now, followed or not, one after another.",bridge_job_done:"Read now by the bridge: {read} of {total} with a value.",bridge_no_answer:"The bridge did not answer in time for {n} of them.",bridge_not_read:"Not read by the bridge:",bridge_unexplained:"{n} not read: this bridge does not say why (weishaupt2mqtt before 0.2.0).",bridge_reason_read_failed:"no valid value from the device",bridge_reason_unknown_message:"not a message of the bridge's definitions",bridge_reason_invalid_payload:"not a message name the bridge takes",read_once:"read once",follow:"Follow",follow_all:"Follow all",follow_none:"Follow none",follow_blocked:"disabled by its device",follow_pending:"{n} changes to apply: {enable} to follow, {disable} to stop following.",follow_reload:"Home Assistant reloads the integration about {s} s later: the panel reloads too, and reads under way stop.",follow_defaults_off:"{n} of them are followed by default (live values, states, counters): disabled, they are no longer read, their history stops, and dashboards or automations that use them no longer find them.",follow_apply:"Apply",follow_discard:"Discard",follow_done:"{enabled} enabled, {disabled} disabled.",follow_reload_soon:"Home Assistant reloads the integration in about {s} s.",follow_refused:"{n} not changed: disabled by their device or config entry, or not this integration's.",writes_pill_on:"Writes: on ({n}/{max})",writes_pill_off:"Writes: locked",open_switch:"Open writes switch",items_count:"{n} items",items_count_one:"1 item",fault_hide_zero:"Hide zero counters ({n})",fault_all_zero:"All read counters are at 0.",copy_all:"every day",copy_weekdays:"Monday \u2013 Friday",copy_weekend:"Saturday, Sunday",search_placeholder:"Search settings, sensors, codes, keys\u2026",search:"Search",search_clear:"Clear",filter_all:"All",filter_writable:"Writable",filter_followed:"Followed",filter_unread:"Unread",search_results:"{n} matching rows",search_results_one:"1 matching row",search_empty:"No row matches this search.",bar_remove_hint:"{range} \u2014 click to remove",clear_day:"Clear",follow_details:"Show details ({n})",overview:"Overview",ov_title:"Installation overview",ov_boiler:"Boiler {n}",ov_oil_boiler:"Oil boiler",ov_system:"System",ov_running:"running",ov_stopped:"off",ov_running_of:"{n} of {total} running",ov_silent:"({n} not read)",ov_outside:"Outside",ov_flow:"Flow",ov_set:"setpoint {value}",ov_state:"State",ov_output:"Output",ov_room_temp:"Room",ov_flow_set:"Flow setpoint",ov_pump:"Pump",ov_hot_water:"Hot water",ov_circuit:"Heating circuit",ov_room:"Room unit",ov_empty:"Nothing to show yet: open a device and tick Follow on the values to see here.",ov_faults:"Faults pending",ov_fault_unknown:"Not known: no value that tells a fault is read at the moment.",ov_fault_bit:"fault reported",ov_fault_code:"fault {code}",ov_faults_last:"(last known: {n})",ov_last_faults:"Last known faults",ov_last_faults_note:"They may be over: received before the connection was lost.",fault_banner:"Fault on {device}: {fault}",fault_banner_more:"and {n} more",fault_banner_open:"Fault tables",fault_banner_value:"Show the value",inst_card_name:"Weishaupt installation",inst_card_description:"The boilers, the system, hot water, circuits and faults pending at a glance, read only.",inst_card_empty:"No value of the Weishaupt integration is shown: its entities are disabled or not loaded.",inst_card_gone:"The installation chosen for this card no longer exists: choose another one in the card's editor.",inst_card_unavailable:"The installation does not answer at the moment: its values come back by themselves.",inst_card_sections:"Boxes shown",inst_card_every:"All installations",inst_card_faults:"Faults pending",flow_card_name:"Weishaupt flow chart",flow_card_description:"The installation as a hydraulic diagram with its live values on it: boilers, separation, circuits, hot water. Read only.",flow_card_editor_note:"The drawing is worked out from the devices and sensors the installation has. What the bus cannot tell is said below; it changes the drawing only, nothing is sent to the installation.",flow_boilers:"Boilers:",flow_supply:"flow",flow_return:"return",flow_primary:"primary",flow_secondary:"secondary",flow_plate_exchanger:"Plate heat exchanger",flow_low_loss_header:"Low-loss header",flow_circuit:"Circuit {n}",flow_direct:"direct",flow_mixed:"mixing valve",flow_valve_opening:"valve opening",flow_valve_closing:"valve closing",flow_valve_idle:"valve idle",flow_legend_idle:"not running: faded",flow_circulation:"Circulation",flow_none:"None",flow_ed_corrected:"set by hand",flow_ed_separation:"Hydraulic separation",flow_ed_detected:"Detected: {value}",flow_ed_circuits:"Circuits and hot water",flow_ed_name:"Name",flow_ed_emitter:"Heats",flow_emitter_unknown:"Not said",flow_emitter_radiator:"Radiators",flow_emitter_floor:"Underfloor heating",flow_ed_hidden:"Do not draw (not connected)",flow_ed_outputs:"Other outputs of the system manager",flow_ed_outputs_note:"The bus tells what an output is set to, not what is wired to it: an output is drawn once its place is given.",flow_ed_set_to:"Set to: {value}",flow_ed_place:"Place",flow_place_none:"Not drawn",flow_place_boilers_flow:"Boilers' side, flow",flow_place_boilers_return:"Boilers' side, return",flow_place_circuits_flow:"Circuits' side, flow",flow_place_circuits_return:"Circuits' side, return",flow_place_hot_water:"Hot-water circulation",journal:"Write journal",journal_hint:"Each change asked from Home Assistant, kept across restarts (the newest {n}).",journal_empty:"No change written yet.",journal_time:"Time",journal_user:"User",journal_what:"Setting",journal_change:"Before \u2192 after",journal_read_back:"Read back",journal_result:"Result",journal_frames:"Frames",journal_refresh:"Refresh",copy_program:"Copy to another program",copy_program_to:"Copy this week to",copy_before:"Now",copy_after:"After the copy",copy_same:"unchanged",copy_nothing:"The two programs are already the same: nothing to write.",copy_over_limit:"This copy may need {writes} writes and {left} of {max} are left this hour: nothing is written. Try again later, or copy fewer days by editing the program.",copy_write:"Write {n} days",copy_write_one:"Write 1 day",snapshots:"Settings snapshots",logger:"Data logger",logger_intro:"The values of a device over time, from Home Assistant's history. They are read every 5 minutes by default: this shows trends, not an ignition sequence.",logger_device:"Device",logger_presets:"Presets",preset_gas_boiler:"Gas boiler",preset_oil_boiler:"Oil boiler WTC-OB",preset_heating_circuit:"Heating circuit",logger_series:"Values",logger_onoff:"On / off",logger_clear:"None",logger_period:"Period",logger_1h:"1 h",logger_6h:"6 h",logger_24h:"24 h",logger_7d:"7 days",logger_custom:"Custom",logger_from:"From",logger_to:"To",logger_custom_invalid:"Choose a start and an end after it.",logger_refresh:"Refresh",logger_csv:"Export CSV",logger_choose:"Choose a preset or some values to plot.",logger_no_channels:"No device has a followed sensor with a history yet: follow some in the device tables.",logger_no_recorder:"Home Assistant's history does not answer (no recorder?): there is nothing to plot.",logger_no_data:"No history in this period for: {names}.",logger_gap:"no data",logger_hourly:"Over more than two days, numbers are the hourly means of Home Assistant's long-term statistics where it keeps them; on/off states and sensors without statistics come from the history.",logger_hide_hint:"Click a value in the legend to hide or show it.",logger_time:"Time",logger_onoff_unit:"on = 1",logger_hourly_mean:"hourly mean",logger_on:"on",logger_off:"off",snapshots_hint:"A snapshot keeps the settings as read now ({read} of {total} read), to compare them later with the installation or another snapshot. A setting not read is not in it: read the devices once first for a complete snapshot.",snapshot_name:"Name",snapshot_take:"Take a snapshot of {n} settings",snapshots_empty:"No snapshot yet.",snapshot_count:"Settings",snapshot_actions:"Actions",snapshot_compare:"Compare",snapshot_delete:"Delete",snapshot_delete_confirm:"Delete for good",snapshot_comparing:"{name} compared with",snapshot_with:"Compared with",snapshot_now:"now",snapshot_now_column:"Now",snapshot_now_hint:"Now: the values the panel has read, as shown in its tables.",snapshot_differences:"{n} settings differ.",snapshot_differences_one:"1 setting differs.",snapshot_same:"No setting differs among those read in both.",snapshot_absent:"not in it",snapshot_too_many:"{max} snapshots are kept: delete one before taking another.",snapshot_not_found:"This snapshot no longer exists: it was deleted meanwhile.",spark_title:"Last 24 hours: {min} to {max}. Open the history.",curve_status_proposed:"proposed",curve_status_accepted:"accepted",curve_slope_chart:"Slope {slope} is outside the slopes the bus established ({low} to {high}): this curve rests on the vendor's chart.",curve_slope_beyond_chart:"Slope {slope} is outside the slopes the bus established ({low} to {high}) and outside those the vendor's chart draws ({chartLow} to {chartHigh}): only the range of outside temperatures the bus read is drawn, with the formula carried over (dotted).",curve_preview_of:"Preview: {name}",curve_title:"Heating curve",curve_intro:"Flow setpoint against the mixed outside temperature, from the formula the definitions give ({status}). The formula is empirical: compare it with what the unit publishes.",curve_established:"established by readings of the bus",curve_chart_only:"from the vendor's chart only",curve_now:"Now",curve_point:"Now: {outside} outside, the unit publishes {published}.",curve_gap:"The formula gives {computed} at the room setpoint in force ({room}), {difference} K from what the unit publishes.",curve_agrees:"The formula gives {computed}: within 0.5 K of what the unit publishes.",curve_missing:"Not read yet: {inputs}.",curve_none:"No part of this curve is covered by the formula's ranges (slope {slope}): nothing is drawn.",curve_preview_line:"Preview, nothing written: at {outside} outside the formula gives {before} now and {after} with this value.",curve_preview_drawn:"The preview is drawn in the heating curve above.",curve_step:"Across slope 10 the vendor's chart shows a step of about 7 K; whether the unit makes it is not established.",curve_not_clamped:"Not limited to the flow minimum (dotted line): the unit publishes setpoints under it.",curve_assumed:"assumed: the formula carried over, neither read on the bus nor in the vendor's chart",curve_unestablished_area:"hatched: not established (see below)",curve_ne_title:"What the formula does not establish ({n})",curve_ne_x_beyond_established:"Outside temperatures beyond those read on the bus: the dashed parts follow the vendor's chart, read at about \xB11 K.",curve_ne_slope_scaling:"Gradients other than {low} to {high}: how the curve changes with the gradient rests on the vendor's chart, so such a curve is never drawn solid.",curve_ne_jump_slope_9_5_to_10:"The step of about 7 K between gradients 9.5 and 10 is in the vendor's chart, but no circuit was read under 10: for a gradient up to 10 the curve may lie anywhere in the hatched band.",curve_ne_circuit_type:"Circuit types other than radiator 60 and radiator 70 (underfloor, convector, universal) were not seen.",curve_ne_changeover:"The summer/winter changeover was never reached: whether and how the unit stops heating above it (hatched, warmer side) is not known.",curve_ne_flow_max:"Whether the published setpoint is limited to the flow maximum (hatched above it): the setpoints seen stayed under it.",curve_ne_room_influence:"The effect of room influence: it was off on every unit read.",curve_ne_module_and_manager_curves:"The own curves of the heating modules and the system manager: with a room unit fitted, they follow its setpoint.",curve_ne_mixing_ratio:"How the current and the averaged outside temperatures are mixed into the mixed outside temperature, for each building type."},fr:{title:"Weishaupt",menu:"Menu",installation:"Installation",devices:"Appareils",more_actions:"Plus d'actions",nav_boilers:"Chaudi\xE8res",nav_circuits:"Circuits de chauffage",nav_installation:"Installation",nav_fault_one:"1 d\xE9faut",nav_faults:"{n} d\xE9fauts",definitions:"D\xE9finitions",programs:"Programmes hebdomadaires",loading:"Chargement\u2026",no_installation:"Aucune installation Weishaupt n'est charg\xE9e.",unavailable:"ebusd ne r\xE9pond pas : les valeurs affich\xE9es sont les derni\xE8res lues.",bridge_offline:"Le pont Weishaupt2MQTT est hors ligne : les valeurs affich\xE9es sont les derni\xE8res re\xE7ues.",broker_unavailable:"Home Assistant n'est pas connect\xE9 au broker MQTT : les valeurs affich\xE9es sont les derni\xE8res re\xE7ues.",value:"Valeur",name:"Nom",age:"Lu",range:"Plage",write:"\xC9criture",entity:"Entit\xE9",open:"Ouvrir",comfort:"confort",regulation:"r\xE9gulation",read_only:"lecture seule",not_loaded:"non disponible : voir D\xE9finitions",not_listened:"non lu",rows_unread:"{n} valeurs non lues",waiting:"en attente de la premi\xE8re lecture",not_available:"non disponible",seconds_ago:"il y a {n} s",minutes_ago:"il y a {n} min",hours_ago:"il y a {n} h",days_ago:"il y a {n} j",passive:"envoy\xE9 par l'appareil",experimental:"exp\xE9rimental : sens \xE0 v\xE9rifier",clock_offset:"Horloge ma\xEEtresse",clock_line:"{label} : {text}",clock_ahead:"{n} s d'avance",clock_behind:"{n} s de retard",clock_on_time:"\xE0 l'heure",software:"Logiciel",hardware:"Mat\xE9riel",address:"Adresse de bus",in_use:"Utilis\xE9es",source_bundled:"livr\xE9es avec l'int\xE9gration",source_file:"fichier \xE0 c\xF4t\xE9 de la configuration : {file}",refused:"Fichiers non utilis\xE9s",mismatches:"\xC9carts avec ebusd",named_from_metadata:"Entit\xE9s nomm\xE9es par les d\xE9finitions",not_named:"Entit\xE9s en attente d'un nom",messages:"Messages",usable:"{usable} sur {messages} charg\xE9s par ebusd comme d\xE9crits",writes:"\xC9critures",writes_off:"d\xE9sactiv\xE9es dans les options",switch_on:"interrupteur allum\xE9",switch_off:"interrupteur \xE9teint",capability:"checksum \xE0 l'ex\xE9cution : {value}",cap_present:"pr\xE9sent",cap_absent:"absent",cap_unknown:"inconnu",cap_not_checked:"non v\xE9rifi\xE9",mode_follow:"suit l'ebusd en marche ({n} connus)",mode_pinned:"fix\xE9 ({n} connus)",per_hour:"{n} sur {max} cette heure",ebusd:"ebusd",unknown_addresses:"Adresses qui r\xE9pondent sans d\xE9finition",none:"aucun",day_unread:"pas encore lu",day_none:"aucune plage",editable:"modifiable",not_editable:"lecture seule : \xE9criture non prouv\xE9e sur cet appareil",module_here:"Un module d'extension r\xE9pond \xE0 cette adresse, pas une commande \xE0 distance : rien n'est \xE9crit ici. Faites la modification sur le circuit de chauffage du module.",module_not_editable:"lecture seule : un module d'extension r\xE9pond ici",boiler_never_written:"non \xE9crit : r\xE9glage d'une chaudi\xE8re",boiler:"R\xE9glage de chaudi\xE8re",boiler_writes_disabled:"les \xE9critures vers les chaudi\xE8res sont d\xE9sactiv\xE9es dans le pont",boiler_writes_blocked:"le pont n'\xE9crit plus vers aucune chaudi\xE8re : voir Param\xE8tres \u2192 R\xE9parations",boiler_note:"R\xE9glage de la chaudi\xE8re, \xE9criture non essay\xE9e par ce projet sur une vraie chaudi\xE8re : le pont ne l'\xE9crit que si le br\xFBleur est \xE9teint (sinon refus), puis le contr\xF4le, environ trois minutes. Vous confirmez d'abord le changement.",writing_boiler:"\xC9criture vers la chaudi\xE8re : environ trois minutes. Vous pouvez quitter cette page ; le journal donne le r\xE9sultat.",confirm_boiler:"\xC9crire dans la chaudi\xE8re",module_reason:"un module d'extension r\xE9pond \xE0 cette adresse, pas une commande \xE0 distance",not_read_program:"non disponible : voir D\xE9finitions",program_not_listened:"lu une seule fois : suivez-le pour le tenir \xE0 jour",write_hint:"Modifier \xE9crit une nouvelle valeur, si l'interrupteur d'\xE9criture est allum\xE9. Confort : \xE9crit aussit\xF4t ; r\xE9gulation : apr\xE8s une confirmation.",description:"Description",no_sensor:"pas de sonde",setting_off:"arr\xEAt",kept:"conserv\xE9e d'avant le rechargement, relue bient\xF4t",through:"par {circuit}",read_now:"Lire maintenant",read_program:"Lire ({s} s)",read_cost:"environ {s} s, lu une seule fois",read_queued:"{n} requ\xEAtes en file ; la grille se remplit au fil des r\xE9ponses",readable:"{usable} sur {readable} messages lisibles charg\xE9s par ebusd comme d\xE9crits",not_usable:"Messages non lus",reason_write_only:"\xE9criture seule",reason_device_absent:"appareil absent du bus",absent_circuit:"{circuit} : {n} messages, appareil absent du bus",reason_mismatch:"non charg\xE9 comme d\xE9crit",reason_superseded:"d\xE9cod\xE9 par le message propre \xE0 l'appareil",reason_not_established:"manager et chaudi\xE8re sur un bus : non \xE9tabli",reason_experimental:"lecture exp\xE9rimentale : seulement avec les lectures exp\xE9rimentales du pont",reason_other:"non lu",disabled:"d\xE9sactiv\xE9e",reloading:"L'int\xE9gration a \xE9t\xE9 recharg\xE9e : nouveau chargement\u2026",read_only_settings:"R\xE9glages laiss\xE9s en lecture seule",edit:"Modifier",write_now:"\xC9crire",cancel:"Annuler",confirm:"\xC9crire dans le r\xE9gulateur",confirm_clock:"Envoyer l'heure",confirm_title:"Confirmer : {setting} \u2014 {device}",current:"Valeur actuelle",new_value:"Nouvelle valeur",allowed:"Valeurs autoris\xE9es",path:"\xC9crit \xE0 l'adresse de bus {address}, registre {register}, depuis l'adresse source {source} ({source_text}). Relu juste apr\xE8s.",path_short:"adresse de bus {address}, registre {register}, depuis {source}",technical:"D\xE9tails techniques",regulation_note:"Ce r\xE9glage modifie la r\xE9gulation du chauffage : il est \xE9crit apr\xE8s votre confirmation.",comfort_note:"R\xE9glage de confort : \xE9crit aussit\xF4t et relu.",writing:"\xC9criture\u2026",written_line:"{before} \u2192 {after}{frame} : {result}",not_written:"Non \xE9crit : {message}",not_offered_writes_disabled:"l'\xE9criture n'est pas activ\xE9e dans les options",not_offered:"non propos\xE9 sur cette installation : {reason}",not_offered_here:"non propos\xE9 sur cette installation",switch_off_hint:"L'interrupteur d'\xE9criture est \xE9teint : allumez-le pour \xE9crire.",edit_days:"Modifier",write_days:"\xC9crire les jours modifi\xE9s",discard:"Abandonner les modifications",leave_unwritten:"Des modifications non \xE9crites seront perdues : {programs}. Quitter quand m\xEAme ?",copy_to:"Copier vers",copy:"Copier",cost:"{days} jours modifi\xE9s : jusqu'\xE0 {writes} \xE9critures (seuls les cr\xE9neaux chang\xE9s sont \xE9crits) ; {used} sur {max} cette heure",cost_one:"1 jour modifi\xE9 : jusqu'\xE0 {writes} \xE9critures (seuls les cr\xE9neaux chang\xE9s sont \xE9crits) ; {used} sur {max} cette heure",interrupted:"pas de r\xE9ponse de Home Assistant (connexion interrompue) : l'\xE9criture a pu partir ou non ; v\xE9rifiez la valeur relue",drag_hint:"Saisissez les plages, ou glissez sur la barre pour en ajouter une au quart d'heure ; un clic sur une plage la retire.",day_format:"\xE9crivez HH:MM-HH:MM, trois plages au plus, ou -",day_quarter:"les heures doivent \xEAtre des quarts d'heure, de 00:00 \xE0 24:00",day_order:"une plage doit finir apr\xE8s son d\xE9but",day_too_many:"trois plages au plus",day_overlap:"les plages ne doivent pas se chevaucher",set_clock:"Mettre \xE0 l'heure",options:"Options",clock_confirm:"Enverra l'heure de Home Assistant \xE0 la seconde 00 de la minute ({send_at}), \xE0 l'adresse de bus fe depuis l'adresse source 31. S'il reste moins de {lead} s environ quand vous confirmez, c'est la minute suivante qui est utilis\xE9e. Si le bus n'est pas libre dans les {late} s apr\xE8s la seconde 00, rien n'est envoy\xE9.",clock_sent:"Envoy\xE9 {requested} ({frame}) : {result}",clock_current:"Horloge ma\xEEtresse maintenant : {current}",col_device:"Appareil",col_menu:"Menu",col_label:"R\xE9glage",col_value:"Valeur",col_unit:"Unit\xE9",col_range:"Plage (pas) ou choix",col_writable:"Inscriptible",col_code:"Code constructeur",col_scheme:"Num\xE9rotation du code",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Trier par code constructeur",report_codes:"Codes constructeur : {schemes}.",report:"Rapport imprimable",export_csv:"Exporter en CSV",report_title:"R\xE9glages de l'installation",report_subtitle:"{date} \xB7 d\xE9finitions {version} \xB7 lus par l'int\xE9gration Weishaupt de Home Assistant",report_no_factory:"Valeurs d'usine : les d\xE9finitions ne les donnent pas encore. Une valeur vide n'\xE9tait pas lue au moment du rapport.",report_blocked:"Le navigateur a bloqu\xE9 la fen\xEAtre du rapport : autorisez les fen\xEAtres pour Home Assistant et r\xE9essayez.",faults:"D\xE9fauts",fault_history:"M\xE9moire de d\xE9fauts",fault_counters:"Compteurs de d\xE9fauts",fault_log:"Journal de d\xE9fauts du manager de cascade (entr\xE9e s\xE9lectionn\xE9e)",fault_code:"Code",fault_text:"Texte",fault_slot:"Emplacement",fault_values:"Valeurs enregistr\xE9es avec lui",fault_number:"D\xE9faut",fault_count:"Nombre",fault_none:"aucun d\xE9faut enregistr\xE9",fault_unordered:"Ordre inconnu : le pointeur de la derni\xE8re entr\xE9e n'est pas lu.",fault_no_time:"La chaudi\xE8re n'enregistre pas d'heure avec une entr\xE9e.",fault_log_fields:"Entr\xE9e {id} : code {code}, type {type}, origine {device}, {time}",fault_log_hint:"Le tableau de commande du manager de cascade choisit l'entr\xE9e affich\xE9e ; en choisir une autre est une \xE9criture, que le panneau ne fait pas.",faults_unread:"{n} de ces valeurs ne sont pas encore lues.",faults_read_once:"Lues une seule fois : pas tenues \xE0 jour.",read_nothing:"Rien \xE0 lire : ces valeurs sont d\xE9j\xE0 suivies ou en attente.",card_name:"Programme hebdomadaire Weishaupt",card_description:"La grille de la semaine d'un programme hebdomadaire d'un r\xE9gulateur Weishaupt.",card_no_entity:"Choisissez un capteur de programme de l'int\xE9gration Weishaupt dans les r\xE9glages de la carte.",card_missing:"{entity} n'existe pas ou est d\xE9sactiv\xE9 : activez-le dans Param\xE8tres \u2192 Entit\xE9s (les capteurs de programme sont cr\xE9\xE9s d\xE9sactiv\xE9s).",card_unavailable:"{entity} est indisponible : ebusd ou le r\xE9gulateur ne r\xE9pond pas.",card_unread:"pas encore lu",card_editor_entity:"Capteur de programme",card_editor_title:"Titre (facultatif)",card_editor_today:"Marquer aujourd'hui",card_editor_hint:"Les capteurs de programme sont cr\xE9\xE9s d\xE9sactiv\xE9s : un programme absent de la liste s'active dans Param\xE8tres \u2192 Entit\xE9s.",card_edit:"Modifier",card_edited_on:"Lu dans la m\xE9moire de {device} : modifiez ce programme l\xE0-bas.",edited_on_program:"Lu dans la m\xE9moire de {device} : modifiez {program} de {device} ; une modification envoy\xE9e ici serait acquitt\xE9e puis perdue.",edited_on_setting:"tenu par {device} : \xE0 modifier l\xE0-bas",stored_only_badge:"m\xE9moris\xE9 uniquement",stored_only_note:"M\xE9moris\xE9 dans cet appareil uniquement : non suivi par l'installation (l'ECS suit le manager de cascade).",card_type_hint:"Saisissez jusqu'\xE0 trois plages par jour, HH:MM-HH:MM, ou - pour aucune ; seuls les jours modifi\xE9s sont \xE9crits.",card_edit_admin:"Les jours sont modifi\xE9s par les administrateurs, ici ou dans le panneau Weishaupt.",card_not_writable:"Ce programme n'est pas prouv\xE9 inscriptible sur son appareil : lecture seule.",card_writing_day:"{day} : \xE9criture\u2026",card_written_day:"{day} : \xE9crit et relu",card_failed_day:"{day} : non \xE9crit : {message}",card_no_switch:"L'\xE9criture n'est pas activ\xE9e dans les options de l'int\xE9gration.",read_queued_one:"1 lecture demand\xE9e (environ {s} s).",read_queued_n:"{n} lectures demand\xE9es (environ {s} s).",read_after_first_pass:"Elles passent apr\xE8s la premi\xE8re lecture qui suit un d\xE9marrage : {n} lectures encore dues, {wait}.",read_after_queue:"Elles passent apr\xE8s {n} lectures d\xE9j\xE0 dues, {wait}.",about_s:"environ {n} s",about_min:"environ {n} min",read_scope_menu:"Lire ce menu une fois",read_scope_device:"Lire cet appareil une fois",read_scope_all:"Tout lire une fois",read_scope_hint:"Lit une seule fois les valeurs qui ne sont pas suivies, apr\xE8s celles lues r\xE9guli\xE8rement.",read_price_one:"1 lecture, {time}.",read_price_n:"{n} lectures, {time}.",read_start:"D\xE9marrer",read_stop:"Arr\xEAter",dismiss:"Fermer",job_running:"Lecture : {done} sur {total} demand\xE9es, {read} avec une valeur.",job_done:"Lu une fois : {read} sur {total} avec une valeur. Pas tenu \xE0 jour : suivez une ligne pour la garder \xE0 jour.",job_stopped:"Arr\xEAt\xE9 : {done} sur {total} demand\xE9es, {stopped} retir\xE9es.",job_reload:"L'int\xE9gration a \xE9t\xE9 recharg\xE9e : les lectures pas encore demand\xE9es ont \xE9t\xE9 abandonn\xE9es.",bridge_scope_hint:"Lit maintenant toutes ces valeurs, suivies ou non, l'une apr\xE8s l'autre.",bridge_job_done:"Lu maintenant par le pont : {read} sur {total} avec une valeur.",bridge_no_answer:"Le pont n'a pas r\xE9pondu \xE0 temps pour {n} d'entre eux.",bridge_not_read:"Non lus par le pont :",bridge_unexplained:"{n} non lus : ce pont ne dit pas pourquoi (weishaupt2mqtt avant 0.2.0).",bridge_reason_read_failed:"aucune valeur valide de l'appareil",bridge_reason_unknown_message:"pas un message des d\xE9finitions du pont",bridge_reason_invalid_payload:"pas un nom de message que le pont accepte",read_once:"lu une fois",follow:"Suivre",follow_all:"Tout suivre",follow_none:"Ne rien suivre",follow_blocked:"d\xE9sactiv\xE9e par son appareil",follow_pending:"{n} changements \xE0 appliquer : {enable} \xE0 suivre, {disable} \xE0 ne plus suivre.",follow_reload:"Home Assistant recharge l'int\xE9gration environ {s} s apr\xE8s : le panneau se recharge aussi, et les lectures en cours s'arr\xEAtent.",follow_defaults_off:"{n} d'entre elles sont suivies par d\xE9faut (valeurs instantan\xE9es, \xE9tats, compteurs) : d\xE9sactiv\xE9es, elles ne sont plus lues, leur historique s'arr\xEAte, et les tableaux de bord ou automatisations qui les utilisent ne les trouvent plus.",follow_apply:"Appliquer",follow_discard:"Annuler",follow_done:"{enabled} activ\xE9es, {disabled} d\xE9sactiv\xE9es.",follow_reload_soon:"Home Assistant recharge l'int\xE9gration dans environ {s} s.",follow_refused:"{n} non modifi\xE9es : d\xE9sactiv\xE9es par leur appareil ou leur entr\xE9e, ou pas de cette int\xE9gration.",writes_pill_on:"\xC9critures : actives ({n}/{max})",writes_pill_off:"\xC9critures : verrouill\xE9es",open_switch:"Ouvrir l'interrupteur",items_count:"{n} \xE9l\xE9ments",items_count_one:"1 \xE9l\xE9ment",fault_hide_zero:"Masquer les compteurs \xE0 0 ({n})",fault_all_zero:"Tous les compteurs lus sont \xE0 0.",copy_all:"tous les jours",copy_weekdays:"lundi \u2013 vendredi",copy_weekend:"samedi, dimanche",search_placeholder:"Rechercher r\xE9glage, sonde, code, cl\xE9\u2026",search:"Rechercher",search_clear:"Effacer",filter_all:"Tout",filter_writable:"Modifiables",filter_followed:"Suivis",filter_unread:"Non lus",search_results:"{n} lignes correspondantes",search_results_one:"1 ligne correspondante",search_empty:"Aucune ligne ne correspond \xE0 cette recherche.",bar_remove_hint:"{range} \u2014 cliquer pour retirer",clear_day:"Vider",follow_details:"Voir le d\xE9tail ({n})",overview:"Vue d'ensemble",ov_title:"Vue d'ensemble de l'installation",ov_boiler:"Chaudi\xE8re {n}",ov_oil_boiler:"Chaudi\xE8re fioul",ov_system:"Syst\xE8me",ov_running:"en marche",ov_stopped:"\xE0 l'arr\xEAt",ov_running_of:"{n} sur {total} en marche",ov_silent:"({n} sans valeur)",ov_outside:"Ext\xE9rieur",ov_flow:"D\xE9part",ov_set:"consigne {value}",ov_state:"\xC9tat",ov_output:"Puissance",ov_room_temp:"Ambiance",ov_flow_set:"Consigne de d\xE9part",ov_pump:"Pompe",ov_hot_water:"Eau chaude sanitaire",ov_circuit:"Circuit de chauffage",ov_room:"Commande \xE0 distance",ov_empty:"Rien \xE0 afficher pour l'instant : ouvrez un appareil et cochez Suivre sur les valeurs \xE0 voir ici.",ov_faults:"D\xE9fauts en cours",ov_fault_unknown:"Inconnu : aucune valeur signalant un d\xE9faut n'est lue en ce moment.",ov_fault_bit:"d\xE9faut signal\xE9",ov_fault_code:"d\xE9faut {code}",ov_faults_last:"(derniers connus : {n})",ov_last_faults:"Derniers d\xE9fauts connus",ov_last_faults_note:"Pas forc\xE9ment actuels : re\xE7us avant la perte de la liaison.",fault_banner:"D\xE9faut sur {device} : {fault}",fault_banner_more:"et {n} de plus",fault_banner_open:"Tables de d\xE9fauts",fault_banner_value:"Voir la valeur",inst_card_name:"Installation Weishaupt",inst_card_description:"Les chaudi\xE8res, le syst\xE8me, l'eau chaude, les circuits et les d\xE9fauts en cours d'un coup d'\u0153il, en lecture seule.",inst_card_empty:"Aucune valeur de l'int\xE9gration Weishaupt n'est affich\xE9e : ses entit\xE9s sont d\xE9sactiv\xE9es ou pas charg\xE9es.",inst_card_gone:"L'installation choisie pour cette carte n'existe plus : choisissez-en une autre dans l'\xE9diteur de la carte.",inst_card_unavailable:"L'installation ne r\xE9pond pas pour le moment : ses valeurs reviendront d'elles-m\xEAmes.",inst_card_sections:"Cadres affich\xE9s",inst_card_every:"Toutes les installations",inst_card_faults:"D\xE9fauts en cours",flow_card_name:"Synoptique Weishaupt",flow_card_description:"L'installation en sch\xE9ma hydraulique avec ses valeurs en direct : chaudi\xE8res, s\xE9paration, circuits, eau chaude. Lecture seule.",flow_card_editor_note:"Le dessin est d\xE9duit des appareils et des sondes de l'installation. Ce que le bus ne dit pas se pr\xE9cise ci-dessous ; seul le dessin change, rien n'est envoy\xE9 \xE0 l'installation.",flow_boilers:"Chaudi\xE8res :",flow_supply:"d\xE9part",flow_return:"retour",flow_primary:"primaire",flow_secondary:"secondaire",flow_plate_exchanger:"\xC9changeur \xE0 plaques",flow_low_loss_header:"Bouteille de d\xE9couplage",flow_circuit:"Circuit {n}",flow_direct:"direct",flow_mixed:"vanne m\xE9langeuse",flow_valve_opening:"vanne : ouvre",flow_valve_closing:"vanne : ferme",flow_valve_idle:"vanne : repos",flow_legend_idle:"\xE0 l'arr\xEAt : estomp\xE9",flow_circulation:"Bouclage",flow_none:"Aucune",flow_ed_corrected:"r\xE9gl\xE9 \xE0 la main",flow_ed_separation:"S\xE9paration hydraulique",flow_ed_detected:"D\xE9tect\xE9 : {value}",flow_ed_circuits:"Circuits et eau chaude",flow_ed_name:"Nom",flow_ed_emitter:"Chauffe",flow_emitter_unknown:"Non pr\xE9cis\xE9",flow_emitter_radiator:"Radiateurs",flow_emitter_floor:"Plancher chauffant",flow_ed_hidden:"Ne pas dessiner (non raccord\xE9)",flow_ed_outputs:"Autres sorties du gestionnaire",flow_ed_outputs_note:"Le bus dit \xE0 quoi une sortie est r\xE9gl\xE9e, pas ce qui y est raccord\xE9 : une sortie est dessin\xE9e une fois sa place indiqu\xE9e.",flow_ed_set_to:"R\xE9gl\xE9e sur : {value}",flow_ed_place:"Place",flow_place_none:"Non dessin\xE9e",flow_place_boilers_flow:"C\xF4t\xE9 chaudi\xE8res, d\xE9part",flow_place_boilers_return:"C\xF4t\xE9 chaudi\xE8res, retour",flow_place_circuits_flow:"C\xF4t\xE9 circuits, d\xE9part",flow_place_circuits_return:"C\xF4t\xE9 circuits, retour",flow_place_hot_water:"Bouclage d'eau chaude",journal:"Journal des \xE9critures",journal_hint:"Chaque changement demand\xE9 depuis Home Assistant, conserv\xE9 apr\xE8s un red\xE9marrage (les {n} plus r\xE9cents).",journal_empty:"Aucun changement \xE9crit pour l'instant.",journal_time:"Heure",journal_user:"Utilisateur",journal_what:"R\xE9glage",journal_change:"Avant \u2192 apr\xE8s",journal_read_back:"Relu",journal_result:"R\xE9sultat",journal_frames:"Trames",journal_refresh:"Actualiser",copy_program:"Copier vers un autre programme",copy_program_to:"Copier cette semaine vers",copy_before:"Actuellement",copy_after:"Apr\xE8s la copie",copy_same:"inchang\xE9",copy_nothing:"Les deux programmes sont d\xE9j\xE0 identiques : rien \xE0 \xE9crire.",copy_over_limit:"Cette copie peut demander {writes} \xE9critures et il en reste {left} sur {max} cette heure : rien n'est \xE9crit. R\xE9essayez plus tard, ou copiez moins de jours en modifiant le programme.",copy_write:"\xC9crire {n} jours",copy_write_one:"\xC9crire 1 jour",snapshots:"Instantan\xE9s des r\xE9glages",logger:"Enregistreur",logger_intro:"Les valeurs d'un appareil dans le temps, tir\xE9es de l'historique de Home Assistant. Elles sont lues toutes les 5 minutes par d\xE9faut : on y voit des tendances, pas une s\xE9quence d'allumage.",logger_device:"Appareil",logger_presets:"Pr\xE9r\xE9glages",preset_gas_boiler:"Chaudi\xE8re gaz",preset_oil_boiler:"Chaudi\xE8re fioul WTC-OB",preset_heating_circuit:"Circuit de chauffage",logger_series:"Valeurs",logger_onoff:"Marche / arr\xEAt",logger_clear:"Aucune",logger_period:"P\xE9riode",logger_1h:"1 h",logger_6h:"6 h",logger_24h:"24 h",logger_7d:"7 jours",logger_custom:"Personnalis\xE9e",logger_from:"Du",logger_to:"Au",logger_custom_invalid:"Choisissez un d\xE9but et une fin post\xE9rieure.",logger_refresh:"Actualiser",logger_csv:"Exporter en CSV",logger_choose:"Choisissez un pr\xE9r\xE9glage ou des valeurs \xE0 tracer.",logger_no_channels:"Aucun appareil n'a encore de capteur suivi avec un historique : suivez-en dans les tableaux des appareils.",logger_no_recorder:"L'historique de Home Assistant ne r\xE9pond pas (pas d'enregistreur ?) : rien \xE0 tracer.",logger_no_data:"Pas d'historique sur cette p\xE9riode pour : {names}.",logger_gap:"pas de donn\xE9es",logger_hourly:"Au-del\xE0 de deux jours, les nombres sont les moyennes horaires des statistiques long terme de Home Assistant, quand il en garde ; les \xE9tats marche / arr\xEAt et les capteurs sans statistiques viennent de l'historique.",logger_hide_hint:"Cliquez une valeur de la l\xE9gende pour la masquer ou l'afficher.",logger_time:"Heure",logger_onoff_unit:"marche = 1",logger_hourly_mean:"moyenne horaire",logger_on:"marche",logger_off:"arr\xEAt",snapshots_hint:"Un instantan\xE9 garde les r\xE9glages tels qu'ils sont lus maintenant ({read} sur {total} lus), pour les comparer plus tard avec l'installation ou un autre instantan\xE9. Un r\xE9glage non lu n'y figure pas : lisez d'abord les appareils une fois pour un instantan\xE9 complet.",snapshot_name:"Nom",snapshot_take:"Prendre un instantan\xE9 de {n} r\xE9glages",snapshots_empty:"Aucun instantan\xE9 pour l'instant.",snapshot_count:"R\xE9glages",snapshot_actions:"Actions",snapshot_compare:"Comparer",snapshot_delete:"Supprimer",snapshot_delete_confirm:"Supprimer d\xE9finitivement",snapshot_comparing:"{name} compar\xE9 \xE0",snapshot_with:"Compar\xE9 \xE0",snapshot_now:"maintenant",snapshot_now_column:"Maintenant",snapshot_now_hint:"Maintenant : les valeurs lues par le panneau, telles que ses tableaux les montrent.",snapshot_differences:"{n} r\xE9glages diff\xE8rent.",snapshot_differences_one:"1 r\xE9glage diff\xE8re.",snapshot_same:"Aucun r\xE9glage ne diff\xE8re parmi ceux lus des deux c\xF4t\xE9s.",snapshot_absent:"absent",snapshot_too_many:"{max} instantan\xE9s sont gard\xE9s : supprimez-en un avant d'en prendre un autre.",snapshot_not_found:"Cet instantan\xE9 n'existe plus : il a \xE9t\xE9 supprim\xE9 entre-temps.",spark_title:"Derni\xE8res 24 heures : de {min} \xE0 {max}. Ouvrir l'historique.",curve_status_proposed:"propos\xE9e",curve_status_accepted:"accept\xE9e",curve_slope_chart:"La pente {slope} est hors des pentes \xE9tablies sur le bus (de {low} \xE0 {high}) : cette courbe repose sur le diagramme du fabricant.",curve_slope_beyond_chart:"La pente {slope} est hors des pentes \xE9tablies sur le bus (de {low} \xE0 {high}) et hors de celles que trace le diagramme du fabricant (de {chartLow} \xE0 {chartHigh}) : seule la plage de temp\xE9ratures ext\xE9rieures lue sur le bus est trac\xE9e, avec la formule prolong\xE9e (pointill\xE9s).",curve_preview_of:"Aper\xE7u : {name}",curve_title:"Courbe de chauffe",curve_intro:"Consigne de temp\xE9rature d\xE9part selon la temp\xE9rature ext\xE9rieure m\xE9lang\xE9e, d'apr\xE8s la formule que donnent les d\xE9finitions ({status}). La formule est empirique : comparez-la avec ce que publie la commande \xE0 distance.",curve_established:"\xE9tablie par des lectures du bus",curve_chart_only:"d'apr\xE8s le seul diagramme du fabricant",curve_now:"Maintenant",curve_point:"Maintenant : {outside} \xE0 l'ext\xE9rieur, la commande \xE0 distance publie {published}.",curve_gap:"La formule donne {computed} \xE0 la consigne d'ambiance en vigueur ({room}), soit {difference} K d'\xE9cart avec ce que publie la commande \xE0 distance.",curve_agrees:"La formule donne {computed} : \xE0 0,5 K pr\xE8s de ce que publie la commande \xE0 distance.",curve_missing:"Pas encore lu : {inputs}.",curve_none:"Aucune partie de cette courbe n'est couverte par les plages de la formule (pente {slope}) : rien n'est trac\xE9.",curve_preview_line:"Aper\xE7u, rien n'est \xE9crit : \xE0 {outside} \xE0 l'ext\xE9rieur la formule donne {before} maintenant et {after} avec cette valeur.",curve_preview_drawn:"L'aper\xE7u est trac\xE9 dans la courbe de chauffe ci-dessus.",curve_step:"Au passage de la pente 10, le diagramme du fabricant montre un saut d'environ 7 K ; que la commande \xE0 distance le fasse n'est pas \xE9tabli.",curve_not_clamped:"Non limit\xE9e \xE0 la temp\xE9rature d\xE9part minimale (pointill\xE9s) : la commande \xE0 distance publie des consignes en dessous.",curve_assumed:"suppos\xE9e : la formule prolong\xE9e, ni lue sur le bus ni dans le diagramme du fabricant",curve_unestablished_area:"hachur\xE9 : non \xE9tabli (voir plus bas)",curve_ne_title:"Ce que la formule n'\xE9tablit pas ({n})",curve_ne_x_beyond_established:"Les temp\xE9ratures ext\xE9rieures au-del\xE0 de celles lues sur le bus : les parties en tirets suivent le diagramme du fabricant, lu \xE0 environ \xB11 K.",curve_ne_slope_scaling:"Les pentes autres que {low} \xE0 {high} : la fa\xE7on dont la courbe varie avec la pente repose sur le diagramme du fabricant ; une telle courbe n'est donc jamais trac\xE9e en trait plein.",curve_ne_jump_slope_9_5_to_10:"Le saut d'environ 7 K entre les pentes 9,5 et 10 figure dans le diagramme du fabricant, mais aucun circuit n'a \xE9t\xE9 lu sous 10 : pour une pente jusqu'\xE0 10, la courbe peut se trouver n'importe o\xF9 dans la bande hachur\xE9e.",curve_ne_circuit_type:"Les types de circuit autres que radiateur 60 et radiateur 70 (plancher, convecteur, universel) n'ont pas \xE9t\xE9 vus.",curve_ne_changeover:"La commutation \xE9t\xE9/hiver n'a jamais \xE9t\xE9 atteinte : si et comment la commande \xE0 distance cesse de chauffer au-dessus (hachur\xE9, c\xF4t\xE9 chaud) n'est pas connu.",curve_ne_flow_max:"Si la consigne publi\xE9e est limit\xE9e \xE0 la temp\xE9rature d\xE9part maximale (hachur\xE9 au-dessus) : les consignes vues sont rest\xE9es en dessous.",curve_ne_room_influence:"L'effet de l'influence d'ambiance : elle \xE9tait d\xE9sactiv\xE9e sur toutes les commandes \xE0 distance lues.",curve_ne_module_and_manager_curves:"Les courbes propres des modules d'extension et du manager de cascade : avec une commande \xE0 distance, ils suivent sa consigne.",curve_ne_mixing_ratio:"Comment les temp\xE9ratures ext\xE9rieures actuelle et moyenn\xE9e sont combin\xE9es en temp\xE9rature ext\xE9rieure m\xE9lang\xE9e, selon le type de b\xE2timent."},de:{title:"Weishaupt",menu:"Men\xFC",installation:"Anlage",devices:"Ger\xE4te",more_actions:"Weitere Aktionen",nav_boilers:"Kessel",nav_circuits:"Heizkreise",nav_installation:"Anlage",nav_fault_one:"1 Fehler",nav_faults:"{n} Fehler",definitions:"Definitionen",programs:"Zeitprogramme",loading:"Wird geladen\u2026",no_installation:"Es ist keine Weishaupt-Anlage geladen.",unavailable:"ebusd antwortet nicht: Die angezeigten Werte sind die zuletzt gelesenen.",bridge_offline:"Die Weishaupt2MQTT-Bridge ist offline: Die angezeigten Werte sind die zuletzt empfangenen.",broker_unavailable:"Home Assistant ist nicht mit dem MQTT-Broker verbunden: Die angezeigten Werte sind die zuletzt empfangenen.",value:"Wert",name:"Name",age:"Gelesen",range:"Bereich",write:"Schreiben",entity:"Entit\xE4t",open:"\xD6ffnen",comfort:"Komfort",regulation:"Regelung",read_only:"nur lesbar",not_loaded:"nicht verf\xFCgbar: siehe Definitionen",not_listened:"nicht gelesen",rows_unread:"{n} nicht gelesene Werte",waiting:"wartet auf den ersten Lesevorgang",not_available:"nicht verf\xFCgbar",seconds_ago:"vor {n} s",minutes_ago:"vor {n} min",hours_ago:"vor {n} h",days_ago:"vor {n} Tg.",passive:"vom Ger\xE4t gesendet",experimental:"experimentell: Bedeutung ungepr\xFCft",clock_offset:"Uhrzeit-Master",clock_line:"{label}: {text}",clock_ahead:"{n} s vor",clock_behind:"{n} s nach",clock_on_time:"geht richtig",software:"Software",hardware:"Hardware",address:"Busadresse",in_use:"Genutzt",source_bundled:"mit der Integration geliefert",source_file:"Datei neben der Konfiguration: {file}",refused:"Nicht genutzte Dateien",mismatches:"Abweichungen gegen\xFCber ebusd",named_from_metadata:"Nach den Definitionen benannte Entit\xE4ten",not_named:"Entit\xE4ten, die auf einen Namen warten",messages:"Nachrichten",usable:"{usable} von {messages} von ebusd wie beschrieben geladen",writes:"Schreiben",writes_off:"in den Optionen deaktiviert",switch_on:"Schalter ein",switch_off:"Schalter aus",capability:"Laufzeit-Pr\xFCfsumme: {value}",cap_present:"vorhanden",cap_absent:"nicht vorhanden",cap_unknown:"unbekannt",cap_not_checked:"nicht gepr\xFCft",mode_follow:"folgt dem laufenden ebusd ({n} bekannt)",mode_pinned:"fest gew\xE4hlt ({n} bekannt)",per_hour:"{n} von {max} in dieser Stunde",ebusd:"ebusd",unknown_addresses:"Antwortende Adressen, die keine Definition kennt",none:"keine",day_unread:"noch nicht gelesen",day_none:"kein Zeitbereich",editable:"\xE4nderbar",not_editable:"nur lesbar: auf diesem Ger\xE4t nicht als beschreibbar nachgewiesen",module_here:"An dieser Adresse antwortet ein Erweiterungsmodul, keine Fernbedienstation: Hier wird nichts geschrieben. Nehmen Sie die \xC4nderung am Heizkreis des Moduls vor.",module_not_editable:"nur lesbar: hier antwortet ein Erweiterungsmodul",boiler_never_written:"nicht geschrieben: Einstellung eines Kessels",boiler:"Kesseleinstellung",boiler_writes_disabled:"das Schreiben an Kessel ist in der Bridge aus",boiler_writes_blocked:"die Bridge schreibt an keinen Kessel: siehe Einstellungen \u2192 Reparaturen",boiler_note:"Einstellung des Kessels, von diesem Projekt an keinem echten Kessel erprobt: Die Bridge schreibt sie nur bei ausgeschaltetem Brenner (sonst Ablehnung) und pr\xFCft sie, etwa drei Minuten. Sie best\xE4tigen die \xC4nderung zuerst.",writing_boiler:"Der Kessel wird beschrieben: etwa drei Minuten. Sie k\xF6nnen diese Seite verlassen; das Protokoll zeigt das Ergebnis.",confirm_boiler:"An den Kessel schreiben",module_reason:"an dieser Adresse antwortet ein Erweiterungsmodul, keine Fernbedienstation",not_read_program:"nicht verf\xFCgbar: siehe Definitionen",program_not_listened:"einmal gelesen: Mitlesen h\xE4lt es aktuell",write_hint:"\xC4ndern schreibt einen neuen Wert, wenn der Schreibschalter eingeschaltet ist. Komfort: sofort geschrieben; Regelung: nach einer Best\xE4tigung.",description:"Beschreibung",no_sensor:"kein F\xFChler",setting_off:"aus",kept:"von vor dem Neuladen \xFCbernommen, wird bald neu gelesen",through:"\xFCber {circuit}",read_now:"Jetzt lesen",read_program:"Lesen ({s} s)",read_cost:"etwa {s} s, einmal gelesen",read_queued:"{n} Anfragen in der Warteschlange; das Raster f\xFCllt sich, sobald sie beantwortet werden",readable:"{usable} von {readable} lesbaren Nachrichten von ebusd wie beschrieben geladen",not_usable:"Nicht gelesene Nachrichten",reason_write_only:"nur schreibbar",reason_device_absent:"Ger\xE4t nicht auf dem Bus",absent_circuit:"{circuit}: {n} Nachrichten, Ger\xE4t nicht auf dem Bus",reason_mismatch:"nicht wie beschrieben geladen",reason_superseded:"durch die ger\xE4teeigene Nachricht dekodiert",reason_not_established:"Manager und Kessel an einem Bus: nicht gesichert",reason_experimental:"experimentelle Lesung: nur mit den experimentellen Lesungen der Bridge",reason_other:"nicht gelesen",disabled:"deaktiviert",reloading:"Die Integration wurde neu geladen: wird erneut geladen\u2026",read_only_settings:"Nur lesbar belassene Einstellungen",edit:"\xC4ndern",write_now:"Schreiben",cancel:"Abbrechen",confirm:"In den Regler schreiben",confirm_clock:"Uhrzeit senden",confirm_title:"Best\xE4tigen: {setting} \u2014 {device}",current:"Aktueller Wert",new_value:"Neuer Wert",allowed:"Zul\xE4ssig",path:"Geschrieben an Busadresse {address}, Register {register}, von Quelladresse {source} ({source_text}). Direkt danach zur\xFCckgelesen.",path_short:"Busadresse {address}, Register {register}, von {source}",technical:"Technische Details",regulation_note:"Diese Einstellung \xE4ndert, wie die Heizung geregelt wird: Sie wird nach Ihrer Best\xE4tigung geschrieben.",comfort_note:"Komforteinstellung: sofort geschrieben und zur\xFCckgelesen.",writing:"Wird geschrieben\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Nicht geschrieben: {message}",not_offered_writes_disabled:"das Schreiben ist in den Optionen nicht aktiviert",not_offered:"auf dieser Anlage nicht angeboten: {reason}",not_offered_here:"auf dieser Anlage nicht angeboten",switch_off_hint:"Der Schreibschalter ist aus: Schalten Sie ihn ein, um zu schreiben.",edit_days:"Bearbeiten",write_days:"Ge\xE4nderte Tage schreiben",discard:"\xC4nderungen verwerfen",leave_unwritten:"Nicht geschriebene \xC4nderungen gehen verloren: {programs}. Trotzdem verlassen?",copy_to:"Kopieren nach",copy:"Kopieren",cost:"{days} Tage ge\xE4ndert: bis zu {writes} Schreibvorg\xE4nge (nur ge\xE4nderte Heizphasen bzw. Zeitfenster werden geschrieben); {used} von {max} in dieser Stunde",cost_one:"1 Tag ge\xE4ndert: bis zu {writes} Schreibvorg\xE4nge (nur ge\xE4nderte Heizphasen bzw. Zeitfenster werden geschrieben); {used} von {max} in dieser Stunde",interrupted:"keine Antwort von Home Assistant (Verbindung unterbrochen): Der Schreibvorgang wurde m\xF6glicherweise gesendet oder nicht; pr\xFCfen Sie den zur\xFCckgelesenen Wert",drag_hint:"Geben Sie die Zeitbereiche ein, oder ziehen Sie auf dem Balken, um einen in Viertelstunden hinzuzuf\xFCgen; ein Klick auf einen Zeitbereich entfernt ihn.",day_format:"HH:MM-HH:MM verwenden, bis zu drei Zeitbereiche, oder -",day_quarter:"Zeiten m\xFCssen Viertelstunden sein, von 00:00 bis 24:00",day_order:"ein Zeitbereich muss nach seinem Beginn enden",day_too_many:"h\xF6chstens drei Zeitbereiche",day_overlap:"Zeitbereiche d\xFCrfen sich nicht \xFCberschneiden",set_clock:"Uhr stellen",options:"Optionen",clock_confirm:"Sendet die Uhrzeit von Home Assistant bei Sekunde 00 der Minute ({send_at}) an Busadresse fe von Quelladresse 31. Bleiben bei der Best\xE4tigung weniger als etwa {lead} s, wird die folgende Minute verwendet. Ist der Bus nicht innerhalb von {late} s nach Sekunde 00 frei, wird nichts gesendet.",clock_sent:"{requested} gesendet ({frame}): {result}",clock_current:"Uhrzeit-Master jetzt: {current}",col_device:"Ger\xE4t",col_menu:"Men\xFC",col_label:"Einstellung",col_value:"Wert",col_unit:"Einheit",col_range:"Bereich (Schrittweite) oder Auswahl",col_writable:"Beschreibbar",col_code:"Herstellercode",col_scheme:"Code-Schema",code:"Code",code_title:"{scheme}, Dokument {document}",sort_by_code:"Nach Herstellercode sortieren",report_codes:"Herstellercodes: {schemes}.",report:"Druckbarer Bericht",export_csv:"CSV exportieren",report_title:"Einstellungen der Anlage",report_subtitle:"{date} \xB7 Definitionen {version} \xB7 gelesen von der Weishaupt-Integration von Home Assistant",report_no_factory:"Werkseinstellungen: Die Definitionen enthalten sie noch nicht. Ein leerer Wert wurde beim Erstellen des Berichts nicht gelesen.",report_blocked:"Der Browser hat das Berichtsfenster blockiert: Erlauben Sie Pop-ups f\xFCr Home Assistant und versuchen Sie es erneut.",faults:"Fehler",fault_history:"Fehlerspeicher",fault_counters:"Fehlerz\xE4hler",fault_log:"Fehlerhistorie des Kaskadenmanagers (ausgew\xE4hlter Eintrag)",fault_code:"Code",fault_text:"Text",fault_slot:"Speicherplatz",fault_values:"Mit ihm gespeicherte Werte",fault_number:"Fehlernummer",fault_count:"Anzahl",fault_none:"kein Fehler gespeichert",fault_unordered:"Reihenfolge unbekannt: Der Zeiger auf den letzten Eintrag wird nicht gelesen.",fault_no_time:"Der Kessel speichert zu einem Eintrag keine Uhrzeit.",fault_log_fields:"Eintrag {id}: Code {code}, Fehlerart {type}, Fehlerquelle {device}, {time}",fault_log_hint:"Die Bedieneinheit des Kaskadenmanagers w\xE4hlt den angezeigten Eintrag aus; einen anderen auszuw\xE4hlen ist ein Schreibvorgang, den das Panel nicht ausf\xFChrt.",faults_unread:"{n} dieser Werte sind noch nicht gelesen.",faults_read_once:"Einmal gelesen: nicht aktuell gehalten.",read_nothing:"Nichts zu lesen: Diese Werte werden bereits mitgelesen oder sind angefordert.",card_name:"Weishaupt-Zeitprogramm",card_description:"Das Wochenraster eines Zeitprogramms eines Weishaupt-Reglers.",card_no_entity:"W\xE4hlen Sie in den Einstellungen der Karte einen Programmsensor der Weishaupt-Integration.",card_missing:"{entity} existiert nicht oder ist deaktiviert: Aktivieren Sie sie unter Einstellungen \u2192 Entit\xE4ten (Programmsensoren werden deaktiviert angelegt).",card_unavailable:"{entity} ist nicht verf\xFCgbar: ebusd oder der Regler antwortet nicht.",card_unread:"noch nicht gelesen",card_editor_entity:"Programmsensor",card_editor_title:"Titel (optional)",card_editor_today:"Heute markieren",card_editor_hint:"Programmsensoren werden deaktiviert angelegt: Ein hier nicht aufgef\xFChrtes Programm wird unter Einstellungen \u2192 Entit\xE4ten aktiviert.",card_edit:"Bearbeiten",card_edited_on:"Aus dem Speicher von {device} gelesen: \xC4ndern Sie dieses Programm dort.",edited_on_program:"Aus dem Speicher von {device} gelesen: \xC4ndern Sie {program} von {device}; eine hier gesendete \xC4nderung w\xFCrde quittiert und ginge verloren.",edited_on_setting:"von {device} gef\xFChrt: dort zu \xE4ndern",stored_only_badge:"nur gespeichert",stored_only_note:"Nur in diesem Ger\xE4t gespeichert: von der Anlage nicht befolgt (Warmwasser folgt dem Kaskadenmanager).",card_type_hint:"Geben Sie bis zu drei Zeitbereiche pro Tag ein, HH:MM-HH:MM, oder - f\xFCr keinen; nur ge\xE4nderte Tage werden geschrieben.",card_edit_admin:"Tage werden von Administratoren ge\xE4ndert, hier oder im Weishaupt-Panel.",card_not_writable:"Dieses Programm ist auf seinem Ger\xE4t nicht als beschreibbar nachgewiesen: nur lesbar.",card_writing_day:"{day}: wird geschrieben\u2026",card_written_day:"{day}: geschrieben und zur\xFCckgelesen",card_failed_day:"{day}: nicht geschrieben: {message}",card_no_switch:"Das Schreiben ist in den Optionen der Integration nicht aktiviert.",read_queued_one:"1 Lesevorgang angefordert (etwa {s} s).",read_queued_n:"{n} Lesevorg\xE4nge angefordert (etwa {s} s).",read_after_first_pass:"Sie kommen nach dem ersten Durchlauf, der auf einen Start folgt: {n} Lesevorg\xE4nge noch ausstehend, {wait}.",read_after_queue:"Sie kommen nach {n} bereits ausstehenden Lesevorg\xE4ngen, {wait}.",about_s:"etwa {n} s",about_min:"etwa {n} min",read_scope_menu:"Dieses Men\xFC einmal lesen",read_scope_device:"Dieses Ger\xE4t einmal lesen",read_scope_all:"Alles einmal lesen",read_scope_hint:"Liest die nicht mitgelesenen Werte einmal, nach den regelm\xE4\xDFig gelesenen.",read_price_one:"1 Lesevorgang, {time}.",read_price_n:"{n} Lesevorg\xE4nge, {time}.",read_start:"Starten",read_stop:"Stoppen",dismiss:"Schlie\xDFen",job_running:"Lesen: {done} von {total} angefragt, {read} mit Wert.",job_done:"Einmal gelesen: {read} von {total} mit Wert. Nicht aktuell gehalten: Lesen Sie eine Zeile mit, um sie aktuell zu halten.",job_stopped:"Gestoppt: {done} von {total} angefragt, {stopped} zur\xFCckgezogen.",job_reload:"Die Integration wurde neu geladen: Die noch nicht angefragten Lesevorg\xE4nge wurden verworfen.",bridge_scope_hint:"Liest jetzt alle diese Werte, mitgelesen oder nicht, nacheinander.",bridge_job_done:"Jetzt von der Bridge gelesen: {read} von {total} mit einem Wert.",bridge_no_answer:"Die Bridge hat f\xFCr {n} davon nicht rechtzeitig geantwortet.",bridge_not_read:"Von der Bridge nicht gelesen:",bridge_unexplained:"{n} nicht gelesen: Diese Bridge sagt nicht, warum (weishaupt2mqtt vor 0.2.0).",bridge_reason_read_failed:"kein g\xFCltiger Wert vom Ger\xE4t",bridge_reason_unknown_message:"keine Nachricht der Definitionen der Bridge",bridge_reason_invalid_payload:"kein Nachrichtenname, den die Bridge annimmt",read_once:"einmal gelesen",follow:"Mitlesen",follow_all:"Alle mitlesen",follow_none:"Keine mitlesen",follow_blocked:"von ihrem Ger\xE4t deaktiviert",follow_pending:"{n} \xC4nderungen anzuwenden: {enable} mitlesen, {disable} nicht mehr mitlesen.",follow_reload:"Home Assistant l\xE4dt die Integration etwa {s} s sp\xE4ter neu: Das Panel l\xE4dt ebenfalls neu, und laufende Lesevorg\xE4nge werden gestoppt.",follow_defaults_off:"{n} davon werden standardm\xE4\xDFig mitgelesen (Live-Werte, Zust\xE4nde, Z\xE4hler): Deaktiviert werden sie nicht mehr gelesen, ihr Verlauf endet, und Dashboards oder Automationen, die sie verwenden, finden sie nicht mehr.",follow_apply:"Anwenden",follow_discard:"Verwerfen",follow_done:"{enabled} aktiviert, {disabled} deaktiviert.",follow_reload_soon:"Home Assistant l\xE4dt die Integration in etwa {s} s neu.",follow_refused:"{n} nicht ge\xE4ndert: von ihrem Ger\xE4t oder Konfigurationseintrag deaktiviert oder nicht von dieser Integration.",writes_pill_on:"Schreiben: ein ({n}/{max})",writes_pill_off:"Schreiben: gesperrt",open_switch:"Schreibschalter \xF6ffnen",items_count:"{n} Elemente",items_count_one:"1 Element",fault_hide_zero:"Nullz\xE4hler ausblenden ({n})",fault_all_zero:"Alle gelesenen Z\xE4hler stehen auf 0.",copy_all:"jeden Tag",copy_weekdays:"Montag \u2013 Freitag",copy_weekend:"Samstag, Sonntag",search_placeholder:"Einstellung, Sensor, Code, Schl\xFCssel\u2026",search:"Suchen",search_clear:"Leeren",filter_all:"Alle",filter_writable:"Beschreibbar",filter_followed:"Mitgelesen",filter_unread:"Ungelesen",search_results:"{n} passende Zeilen",search_results_one:"1 passende Zeile",search_empty:"Keine Zeile passt zu dieser Suche.",bar_remove_hint:"{range} \u2014 zum Entfernen klicken",clear_day:"Leeren",follow_details:"Details anzeigen ({n})",overview:"\xDCbersicht",ov_title:"Anlagen\xFCbersicht",ov_boiler:"Kessel {n}",ov_oil_boiler:"\xD6l-Brennwertkessel",ov_system:"System",ov_running:"in Betrieb",ov_stopped:"aus",ov_running_of:"{n} von {total} in Betrieb",ov_silent:"({n} nicht gelesen)",ov_outside:"Au\xDFen",ov_flow:"Vorlauf",ov_set:"Sollwert {value}",ov_state:"Zustand",ov_output:"Leistung",ov_room_temp:"Raum",ov_flow_set:"Vorlauf-Sollwert",ov_pump:"Pumpe",ov_hot_water:"Warmwasser",ov_circuit:"Heizkreis",ov_room:"Fernbedienstation",ov_empty:"Noch nichts anzuzeigen: \xD6ffnen Sie ein Ger\xE4t und w\xE4hlen Sie Mitlesen bei den Werten, die hier erscheinen sollen.",ov_faults:"Anstehende Fehler",ov_fault_unknown:"Nicht bekannt: Derzeit wird kein Wert gelesen, der einen Fehler meldet.",ov_fault_bit:"Fehler gemeldet",ov_fault_code:"Fehler {code}",ov_faults_last:"(zuletzt bekannt: {n})",ov_last_faults:"Zuletzt bekannte Fehler",ov_last_faults_note:"Nicht unbedingt aktuell: vor dem Verlust der Verbindung empfangen.",fault_banner:"Fehler an {device}: {fault}",fault_banner_more:"und {n} weitere",fault_banner_open:"Fehlertabellen",fault_banner_value:"Wert anzeigen",inst_card_name:"Weishaupt-Anlage",inst_card_description:"Die Kessel, das System, Warmwasser, Heizkreise und anstehende Fehler auf einen Blick, nur lesend.",inst_card_empty:"Es wird kein Wert der Weishaupt-Integration angezeigt: Ihre Entit\xE4ten sind deaktiviert oder nicht geladen.",inst_card_gone:"Die f\xFCr diese Karte gew\xE4hlte Anlage gibt es nicht mehr: Im Editor der Karte eine andere w\xE4hlen.",inst_card_unavailable:"Die Anlage antwortet im Moment nicht: Ihre Werte kommen von selbst zur\xFCck.",inst_card_sections:"Angezeigte Felder",inst_card_every:"Alle Anlagen",inst_card_faults:"Anstehende Fehler",flow_card_name:"Weishaupt-Anlagenschema",flow_card_description:"Die Anlage als Hydraulikschema mit ihren aktuellen Werten: Kessel, Trennung, Heizkreise, Warmwasser. Nur lesend.",flow_card_editor_note:"Die Zeichnung ergibt sich aus den Ger\xE4ten und F\xFChlern der Anlage. Was der Bus nicht verr\xE4t, wird unten angegeben; es \xE4ndert nur die Zeichnung, an die Anlage wird nichts gesendet.",flow_boilers:"Kessel:",flow_supply:"Vorlauf",flow_return:"R\xFCcklauf",flow_primary:"prim\xE4r",flow_secondary:"sekund\xE4r",flow_plate_exchanger:"Plattenw\xE4rmetauscher",flow_low_loss_header:"Hydraulische Weiche",flow_circuit:"Heizkreis {n}",flow_direct:"direkt",flow_mixed:"Mischer",flow_valve_opening:"Mischer \xF6ffnet",flow_valve_closing:"Mischer schlie\xDFt",flow_valve_idle:"Mischer steht",flow_legend_idle:"au\xDFer Betrieb: blass",flow_circulation:"Zirkulation",flow_none:"Keine",flow_ed_corrected:"von Hand eingestellt",flow_ed_separation:"Hydraulische Trennung",flow_ed_detected:"Erkannt: {value}",flow_ed_circuits:"Heizkreise und Warmwasser",flow_ed_name:"Name",flow_ed_emitter:"Beheizt",flow_emitter_unknown:"Nicht angegeben",flow_emitter_radiator:"Heizk\xF6rper",flow_emitter_floor:"Fu\xDFbodenheizung",flow_ed_hidden:"Nicht zeichnen (nicht angeschlossen)",flow_ed_outputs:"Weitere Ausg\xE4nge des Systemmanagers",flow_ed_outputs_note:"Der Bus verr\xE4t, worauf ein Ausgang eingestellt ist, nicht was daran angeschlossen ist: Ein Ausgang wird gezeichnet, sobald sein Platz angegeben ist.",flow_ed_set_to:"Eingestellt auf: {value}",flow_ed_place:"Platz",flow_place_none:"Nicht gezeichnet",flow_place_boilers_flow:"Kesselseite, Vorlauf",flow_place_boilers_return:"Kesselseite, R\xFCcklauf",flow_place_circuits_flow:"Heizkreisseite, Vorlauf",flow_place_circuits_return:"Heizkreisseite, R\xFCcklauf",flow_place_hot_water:"Warmwasser-Zirkulation",journal:"Schreibjournal",journal_hint:"Jede von Home Assistant angeforderte \xC4nderung, \xFCber Neustarts hinweg aufbewahrt (die neuesten {n}).",journal_empty:"Noch keine \xC4nderung geschrieben.",journal_time:"Zeit",journal_user:"Benutzer",journal_what:"Einstellung",journal_change:"Vorher \u2192 nachher",journal_read_back:"Zur\xFCckgelesen",journal_result:"Ergebnis",journal_frames:"Telegramme",journal_refresh:"Aktualisieren",copy_program:"In ein anderes Programm kopieren",copy_program_to:"Diese Woche kopieren nach",copy_before:"Jetzt",copy_after:"Nach dem Kopieren",copy_same:"unver\xE4ndert",copy_nothing:"Die beiden Programme sind bereits gleich: nichts zu schreiben.",copy_over_limit:"Dieses Kopieren kann {writes} Schreibvorg\xE4nge erfordern, und {left} von {max} sind in dieser Stunde \xFCbrig: Es wird nichts geschrieben. Versuchen Sie es sp\xE4ter erneut, oder kopieren Sie weniger Tage, indem Sie das Programm bearbeiten.",copy_write:"{n} Tage schreiben",copy_write_one:"1 Tag schreiben",snapshots:"Momentaufnahmen der Einstellungen",logger:"Datenlogger",logger_intro:"Die Werte eines Ger\xE4ts \xFCber die Zeit, aus dem Verlauf von Home Assistant. Sie werden standardm\xE4\xDFig alle 5 Minuten gelesen: Das zeigt Verl\xE4ufe, keine Z\xFCndsequenz.",logger_device:"Ger\xE4t",logger_presets:"Vorlagen",preset_gas_boiler:"Gaskessel",preset_oil_boiler:"\xD6l-Brennwertkessel WTC-OB",preset_heating_circuit:"Heizkreis",logger_series:"Werte",logger_onoff:"Ein / Aus",logger_clear:"Keine",logger_period:"Zeitraum",logger_1h:"1 h",logger_6h:"6 h",logger_24h:"24 h",logger_7d:"7 Tage",logger_custom:"Benutzerdefiniert",logger_from:"Von",logger_to:"Bis",logger_custom_invalid:"W\xE4hlen Sie einen Beginn und ein sp\xE4teres Ende.",logger_refresh:"Aktualisieren",logger_csv:"Als CSV exportieren",logger_choose:"W\xE4hlen Sie eine Vorlage oder Werte zum Darstellen.",logger_no_channels:"Noch kein Ger\xE4t hat einen mitgelesenen Sensor mit Verlauf: W\xE4hlen Sie in den Ger\xE4tetabellen bei einigen Werten Mitlesen.",logger_no_recorder:"Der Verlauf von Home Assistant antwortet nicht (kein Recorder?): nichts darzustellen.",logger_no_data:"Kein Verlauf in diesem Zeitraum f\xFCr: {names}.",logger_gap:"keine Daten",logger_hourly:"\xDCber mehr als zwei Tage sind Zahlen die Stundenmittel der Langzeitstatistik von Home Assistant, wo sie gef\xFChrt wird; Ein/Aus-Zust\xE4nde und Sensoren ohne Statistik kommen aus dem Verlauf.",logger_hide_hint:"Klicken Sie einen Wert in der Legende an, um ihn aus- oder einzublenden.",logger_time:"Zeit",logger_onoff_unit:"ein = 1",logger_hourly_mean:"Stundenmittel",logger_on:"ein",logger_off:"aus",snapshots_hint:"Eine Momentaufnahme bewahrt die Einstellungen wie jetzt gelesen ({read} von {total} gelesen), um sie sp\xE4ter mit der Anlage oder einer anderen Momentaufnahme zu vergleichen. Eine nicht gelesene Einstellung ist nicht darin enthalten: Lesen Sie die Ger\xE4te zuerst einmal f\xFCr eine vollst\xE4ndige Momentaufnahme.",snapshot_name:"Name",snapshot_take:"Momentaufnahme von {n} Einstellungen erstellen",snapshots_empty:"Noch keine Momentaufnahme.",snapshot_count:"Einstellungen",snapshot_actions:"Aktionen",snapshot_compare:"Vergleichen",snapshot_delete:"L\xF6schen",snapshot_delete_confirm:"Endg\xFCltig l\xF6schen",snapshot_comparing:"{name} verglichen mit",snapshot_with:"Verglichen mit",snapshot_now:"jetzt",snapshot_now_column:"Jetzt",snapshot_now_hint:"Jetzt: die Werte, die das Panel gelesen hat, wie in seinen Tabellen angezeigt.",snapshot_differences:"{n} Einstellungen weichen ab.",snapshot_differences_one:"1 Einstellung weicht ab.",snapshot_same:"Keine Einstellung weicht ab unter denen, die in beiden gelesen wurden.",snapshot_absent:"nicht enthalten",snapshot_too_many:"Es werden {max} Momentaufnahmen aufbewahrt: L\xF6schen Sie eine, bevor Sie eine weitere erstellen.",snapshot_not_found:"Diese Momentaufnahme existiert nicht mehr: Sie wurde inzwischen gel\xF6scht.",spark_title:"Letzte 24 Stunden: {min} bis {max}. Verlauf \xF6ffnen.",curve_status_proposed:"vorgeschlagen",curve_status_accepted:"angenommen",curve_slope_chart:"Die Steilheit {slope} liegt au\xDFerhalb der am Bus belegten Steilheiten ({low} bis {high}): Diese Kennlinie beruht auf dem Diagramm des Herstellers.",curve_slope_beyond_chart:"Die Steilheit {slope} liegt au\xDFerhalb der am Bus belegten Steilheiten ({low} bis {high}) und au\xDFerhalb derer, die das Diagramm des Herstellers zeichnet ({chartLow} bis {chartHigh}): Gezeichnet wird nur der am Bus gelesene Bereich der Au\xDFentemperaturen, mit der fortgesetzten Formel (gepunktet).",curve_preview_of:"Vorschau: {name}",curve_title:"Heizkennlinie",curve_intro:"Vorlaufsollwert \xFCber der Au\xDFentemperatur gemischt, nach der Formel der Definitionen ({status}). Die Formel ist empirisch: Vergleichen Sie sie mit dem, was die Fernbedienstation sendet.",curve_established:"durch Ablesungen am Bus belegt",curve_chart_only:"nur aus dem Diagramm des Herstellers",curve_now:"Jetzt",curve_point:"Jetzt: {outside} au\xDFen, die Fernbedienstation sendet {published}.",curve_gap:"Die Formel ergibt {computed} bei der aktuellen Raumsolltemperatur ({room}), {difference} K Abweichung von dem, was die Fernbedienstation sendet.",curve_agrees:"Die Formel ergibt {computed}: h\xF6chstens 0,5 K Abweichung von dem, was die Fernbedienstation sendet.",curve_missing:"Noch nicht gelesen: {inputs}.",curve_none:"Kein Teil dieser Kennlinie liegt in den Bereichen der Formel (Steilheit {slope}): Es wird nichts gezeichnet.",curve_preview_line:"Vorschau, nichts geschrieben: Bei {outside} au\xDFen ergibt die Formel jetzt {before} und mit diesem Wert {after}.",curve_preview_drawn:"Die Vorschau ist in der Heizkennlinie oben gezeichnet.",curve_step:"Beim \xDCbergang \xFCber die Steilheit 10 zeigt das Diagramm des Herstellers einen Sprung von etwa 7 K; ob die Fernbedienstation ihn macht, ist nicht belegt.",curve_not_clamped:"Nicht auf die minimale Vorlauftemperatur begrenzt (gepunktete Linie): Die Fernbedienstation sendet Sollwerte darunter.",curve_assumed:"angenommen: die Formel fortgesetzt, weder am Bus gelesen noch im Diagramm des Herstellers",curve_unestablished_area:"schraffiert: nicht belegt (siehe unten)",curve_ne_title:"Was die Formel nicht belegt ({n})",curve_ne_x_beyond_established:"Au\xDFentemperaturen jenseits der am Bus gelesenen: Die gestrichelten Teile folgen dem Diagramm des Herstellers, auf etwa \xB11 K abgelesen.",curve_ne_slope_scaling:"Andere Steilheiten als {low} bis {high}: Wie sich die Kennlinie mit der Steilheit \xE4ndert, beruht auf dem Diagramm des Herstellers; eine solche Kennlinie wird daher nie durchgezogen gezeichnet.",curve_ne_jump_slope_9_5_to_10:"Der Sprung von etwa 7 K zwischen den Steilheiten 9,5 und 10 steht im Diagramm des Herstellers, aber kein Heizkreis wurde unter 10 gelesen: Bei einer Steilheit bis 10 kann die Kennlinie irgendwo im schraffierten Band liegen.",curve_ne_circuit_type:"Andere Heizkreistypen als Radiator 60 und Radiator 70 (Fu\xDFboden, Konvektor, universell) wurden nicht gesehen.",curve_ne_changeover:"Die Sommer-/Winter-Umschaltung wurde nie erreicht: Ob und wie die Fernbedienstation dar\xFCber das Heizen beendet (schraffiert, w\xE4rmere Seite), ist nicht bekannt.",curve_ne_flow_max:"Ob der gesendete Sollwert auf die maximale Vorlauftemperatur begrenzt wird (dar\xFCber schraffiert): Die gesehenen Sollwerte blieben darunter.",curve_ne_room_influence:"Die Wirkung des Raumeinflusses: Er war an allen gelesenen Fernbedienstationen ausgeschaltet.",curve_ne_module_and_manager_curves:"Die eigenen Kennlinien der Erweiterungsmodule und des Kaskadenmanagers: Mit einer Fernbedienstation folgen sie deren Sollwert.",curve_ne_mixing_ratio:"Wie die aktuelle und die gemittelte Au\xDFentemperatur je nach Geb\xE4udeart zum Wert \u201EAu\xDFentemperatur gemischt\u201C zusammengef\xFChrt werden."},nl:{title:"Weishaupt",menu:"Menu",installation:"Installatie",devices:"Apparaten",more_actions:"Meer acties",nav_boilers:"Ketels",nav_circuits:"Stookkringen",nav_installation:"Installatie",nav_fault_one:"1 fout",nav_faults:"{n} fouten",definitions:"Definities",programs:"Tijdprogramma's",loading:"Laden\u2026",no_installation:"Er is geen Weishaupt-installatie geladen.",unavailable:"ebusd antwoordt niet: de getoonde waarden zijn de laatst gelezen waarden.",bridge_offline:"De Weishaupt2MQTT-bridge is offline: de getoonde waarden zijn de laatst ontvangen waarden.",broker_unavailable:"Home Assistant is niet verbonden met de MQTT-broker: de getoonde waarden zijn de laatst ontvangen waarden.",value:"Waarde",name:"Naam",age:"Gelezen",range:"Bereik",write:"Schrijven",entity:"Entiteit",open:"Openen",comfort:"comfort",regulation:"regeling",read_only:"alleen lezen",not_loaded:"niet beschikbaar: zie Definities",not_listened:"niet gelezen",rows_unread:"{n} niet gelezen waarden",waiting:"wacht op de eerste lezing",not_available:"niet beschikbaar",seconds_ago:"{n} s geleden",minutes_ago:"{n} min geleden",hours_ago:"{n} u geleden",days_ago:"{n} d geleden",passive:"verzonden door het apparaat",experimental:"experimenteel: betekenis niet geverifieerd",clock_offset:"Klokmaster",clock_line:"{label}: {text}",clock_ahead:"{n} s voor",clock_behind:"{n} s achter",clock_on_time:"loopt gelijk",software:"Software",hardware:"Hardware",address:"Busadres",in_use:"In gebruik",source_bundled:"meegeleverd met de integratie",source_file:"bestand naast de configuratie: {file}",refused:"Niet gebruikte bestanden",mismatches:"Verschillen met ebusd",named_from_metadata:"Entiteiten benoemd volgens de definities",not_named:"Entiteiten die op een naam wachten",messages:"Berichten",usable:"{usable} van {messages} door ebusd geladen zoals beschreven",writes:"Schrijven",writes_off:"uitgeschakeld in de opties",switch_on:"schakelaar aan",switch_off:"schakelaar uit",capability:"runtime-checksum: {value}",cap_present:"aanwezig",cap_absent:"afwezig",cap_unknown:"onbekend",cap_not_checked:"niet gecontroleerd",mode_follow:"volgt de draaiende ebusd ({n} bekend)",mode_pinned:"vastgezet ({n} bekend)",per_hour:"{n} van {max} dit uur",ebusd:"ebusd",unknown_addresses:"Antwoordende adressen die geen enkele definitie kent",none:"geen",day_unread:"nog niet gelezen",day_none:"geen tijdvak",editable:"te wijzigen",not_editable:"alleen lezen: niet bewezen beschrijfbaar op dit apparaat",module_here:"Op dit adres antwoordt een uitbreidingsmodule, geen afstandsbedieningseenheid: hier wordt niets geschreven. Wijzig het op de stookkring van de module.",module_not_editable:"alleen lezen: hier antwoordt een uitbreidingsmodule",boiler_never_written:"niet geschreven: instelling van een ketel",boiler:"Ketelinstelling",boiler_writes_disabled:"schrijven naar ketels staat uit in de bridge",boiler_writes_blocked:"de bridge schrijft naar geen enkele ketel: zie Instellingen \u2192 Reparaties",boiler_note:"Instelling van de ketel, door dit project niet op een echte ketel geprobeerd: de bridge schrijft die alleen als de brander uit is (anders geweigerd) en controleert die, ongeveer drie minuten. U bevestigt de wijziging eerst.",writing_boiler:"Er wordt naar de ketel geschreven: ongeveer drie minuten. U kunt deze pagina verlaten; het logboek toont het resultaat.",confirm_boiler:"Naar de ketel schrijven",module_reason:"op dit adres antwoordt een uitbreidingsmodule, geen afstandsbedieningseenheid",not_read_program:"niet beschikbaar: zie Definities",program_not_listened:"\xE9\xE9n keer gelezen: volg het om het actueel te houden",write_hint:"Wijzigen schrijft een nieuwe waarde, als de schrijfschakelaar aan staat. Comfort: meteen geschreven; regeling: na een bevestiging.",description:"Beschrijving",no_sensor:"geen voeler",setting_off:"uit",kept:"behouden van v\xF3\xF3r de herlading, wordt binnenkort opnieuw gelezen",through:"via {circuit}",read_now:"Nu lezen",read_program:"Lezen ({s} s)",read_cost:"ongeveer {s} s, \xE9\xE9n keer gelezen",read_queued:"{n} aanvragen in de wachtrij; het raster vult zich naarmate ze beantwoord worden",readable:"{usable} van {readable} leesbare berichten door ebusd geladen zoals beschreven",not_usable:"Niet gelezen berichten",reason_write_only:"alleen schrijven",reason_device_absent:"apparaat niet op de bus",absent_circuit:"{circuit}: {n} berichten, apparaat niet op de bus",reason_mismatch:"niet geladen zoals beschreven",reason_superseded:"gedecodeerd door het eigen bericht van het apparaat",reason_not_established:"manager en ketel op \xE9\xE9n bus: niet vastgesteld",reason_experimental:"experimentele uitlezing: alleen met de experimentele uitlezingen van de bridge",reason_other:"niet gelezen",disabled:"uitgeschakeld",reloading:"De integratie werd herladen: opnieuw laden\u2026",read_only_settings:"Instellingen die alleen leesbaar blijven",edit:"Wijzigen",write_now:"Schrijven",cancel:"Annuleren",confirm:"Naar de regelaar schrijven",confirm_clock:"De tijd versturen",confirm_title:"Bevestigen: {setting} \u2014 {device}",current:"Huidige waarde",new_value:"Nieuwe waarde",allowed:"Toegelaten",path:"Geschreven naar busadres {address}, register {register}, vanaf bronadres {source} ({source_text}). Direct daarna teruggelezen.",path_short:"busadres {address}, register {register}, vanaf {source}",technical:"Technische details",regulation_note:"Deze instelling wijzigt hoe de verwarming geregeld wordt: ze wordt geschreven na uw bevestiging.",comfort_note:"Comfortinstelling: meteen geschreven en teruggelezen.",writing:"Schrijven\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Niet geschreven: {message}",not_offered_writes_disabled:"schrijven is niet ingeschakeld in de opties",not_offered:"niet aangeboden op deze installatie: {reason}",not_offered_here:"niet aangeboden op deze installatie",switch_off_hint:"De schrijfschakelaar staat uit: zet hem aan om te schrijven.",edit_days:"Bewerken",write_days:"De gewijzigde dagen schrijven",discard:"Wijzigingen verwerpen",leave_unwritten:"Niet geschreven wijzigingen gaan verloren: {programs}. Toch verlaten?",copy_to:"Kopi\xEBren naar",copy:"Kopi\xEBren",cost:"{days} dagen gewijzigd: tot {writes} schrijfbewerkingen (alleen gewijzigde tijdvensters worden geschreven); {used} van {max} dit uur",cost_one:"1 dag gewijzigd: tot {writes} schrijfbewerkingen (alleen gewijzigde tijdvensters worden geschreven); {used} van {max} dit uur",interrupted:"geen antwoord van Home Assistant (verbinding onderbroken): de schrijfbewerking is misschien wel, misschien niet verstuurd; controleer de teruggelezen waarde",drag_hint:"Typ de tijdvakken, of sleep over de balk om er een toe te voegen in kwartieren; een klik op een tijdvak verwijdert het.",day_format:"gebruik HH:MM-HH:MM, tot drie tijdvakken, of -",day_quarter:"tijden moeten kwartieren zijn, van 00:00 tot 24:00",day_order:"een tijdvak moet na zijn begin eindigen",day_too_many:"hoogstens drie tijdvakken",day_overlap:"tijdvakken mogen niet overlappen",set_clock:"De klok instellen",options:"Opties",clock_confirm:"Zal de tijd van Home Assistant versturen op seconde 00 van de minuut ({send_at}), naar busadres fe vanaf bronadres 31. Als er bij het bevestigen minder dan ongeveer {lead} s over is, wordt de minuut erna gebruikt. Als de bus niet binnen {late} s na seconde 00 vrij is, wordt er niets verstuurd.",clock_sent:"{requested} verstuurd ({frame}): {result}",clock_current:"Klokmaster nu: {current}",col_device:"Apparaat",col_menu:"Menu",col_label:"Instelling",col_value:"Waarde",col_unit:"Eenheid",col_range:"Bereik (stap) of keuzes",col_writable:"Beschrijfbaar",col_code:"Fabrikantcode",col_scheme:"Codeschema",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Sorteren op fabrikantcode",report_codes:"Fabrikantcodes: {schemes}.",report:"Afdrukbaar rapport",export_csv:"CSV exporteren",report_title:"Instellingen van de installatie",report_subtitle:"{date} \xB7 definities {version} \xB7 gelezen door de Weishaupt-integratie van Home Assistant",report_no_factory:"Fabriekswaarden: de definities bevatten ze nog niet. Een lege waarde werd niet gelezen toen het rapport werd opgesteld.",report_blocked:"De browser heeft het rapportvenster geblokkeerd: sta pop-ups toe voor Home Assistant en probeer het opnieuw.",faults:"Fouten",fault_history:"Foutgeheugen",fault_counters:"Foutentellers",fault_log:"Foutenhistoriek van de cascademanager (geselecteerde vermelding)",fault_code:"Code",fault_text:"Tekst",fault_slot:"Plaats",fault_values:"Waarden die ermee opgeslagen zijn",fault_number:"Fout",fault_count:"Aantal",fault_none:"geen fout opgeslagen",fault_unordered:"Volgorde onbekend: de schrijfwijzer naar de laatste vermelding wordt niet gelezen.",fault_no_time:"De ketel slaat bij een vermelding geen tijd op.",fault_log_fields:"Vermelding {id}: code {code}, type {type}, foutbron {device}, {time}",fault_log_hint:"De bedieningseenheid van de cascademanager selecteert de getoonde vermelding; een andere selecteren is een schrijfbewerking, die het paneel niet uitvoert.",faults_unread:"{n} van deze waarden zijn nog niet gelezen.",faults_read_once:"E\xE9n keer gelezen: niet actueel gehouden.",read_nothing:"Niets te lezen: deze waarden worden al gevolgd of zijn onderweg.",card_name:"Weishaupt-tijdprogramma",card_description:"Het weekraster van \xE9\xE9n tijdprogramma van een Weishaupt-regelaar.",card_no_entity:"Kies een programmasensor van de Weishaupt-integratie in de instellingen van de kaart.",card_missing:"{entity} bestaat niet, of is uitgeschakeld: schakel deze in via Instellingen \u2192 Entiteiten (programmasensoren worden uitgeschakeld aangemaakt).",card_unavailable:"{entity} is niet beschikbaar: ebusd of de regelaar antwoordt niet.",card_unread:"nog niet gelezen",card_editor_entity:"Programmasensor",card_editor_title:"Titel (optioneel)",card_editor_today:"Vandaag markeren",card_editor_hint:"Programmasensoren worden uitgeschakeld aangemaakt: een programma dat hier niet vermeld staat, schakelt u in via Instellingen \u2192 Entiteiten.",card_edit:"Bewerken",card_edited_on:"Gelezen uit het geheugen van {device}: wijzig dit programma daar.",edited_on_program:"Gelezen uit het geheugen van {device}: wijzig {program} van {device}; een wijziging die hierheen gestuurd wordt, zou bevestigd worden en verloren gaan.",edited_on_setting:"bijgehouden door {device}: daar wijzigen",stored_only_badge:"alleen opgeslagen",stored_only_note:"Alleen in dit apparaat opgeslagen: niet gevolgd door de installatie (warm water volgt de cascademanager).",card_type_hint:"Typ tot drie tijdvakken per dag, HH:MM-HH:MM, of - voor geen; alleen gewijzigde dagen worden geschreven.",card_edit_admin:"Dagen worden gewijzigd door beheerders, hier of in het Weishaupt-paneel.",card_not_writable:"Dit programma is op zijn apparaat niet bewezen beschrijfbaar: alleen lezen.",card_writing_day:"{day}: schrijven\u2026",card_written_day:"{day}: geschreven en teruggelezen",card_failed_day:"{day}: niet geschreven: {message}",card_no_switch:"Schrijven is niet ingeschakeld in de opties van de integratie.",read_queued_one:"1 lezing gevraagd (ongeveer {s} s).",read_queued_n:"{n} lezingen gevraagd (ongeveer {s} s).",read_after_first_pass:"Ze komen na de eerste ronde die op een start volgt: nog {n} lezingen te gaan, {wait}.",read_after_queue:"Ze komen na {n} lezingen die al te gaan zijn, {wait}.",about_s:"ongeveer {n} s",about_min:"ongeveer {n} min",read_scope_menu:"Dit menu \xE9\xE9n keer lezen",read_scope_device:"Dit apparaat \xE9\xE9n keer lezen",read_scope_all:"Alles \xE9\xE9n keer lezen",read_scope_hint:"Leest de waarden die niet gevolgd worden \xE9\xE9n keer, na de regelmatig gelezen waarden.",read_price_one:"1 lezing, {time}.",read_price_n:"{n} lezingen, {time}.",read_start:"Starten",read_stop:"Stoppen",dismiss:"Sluiten",job_running:"Bezig met lezen: {done} van {total} aangevraagd, {read} met een waarde.",job_done:"E\xE9n keer gelezen: {read} van {total} met een waarde. Niet actueel gehouden: volg een rij om ze bij te houden.",job_stopped:"Gestopt: {done} van {total} aangevraagd, {stopped} ingetrokken.",job_reload:"De integratie werd herladen: de nog niet aangevraagde lezingen zijn vervallen.",bridge_scope_hint:"Leest nu al deze waarden, gevolgd of niet, na elkaar.",bridge_job_done:"Nu door de bridge gelezen: {read} van {total} met een waarde.",bridge_no_answer:"De bridge antwoordde niet op tijd voor {n} ervan.",bridge_not_read:"Niet gelezen door de bridge:",bridge_unexplained:"{n} niet gelezen: deze bridge zegt niet waarom (weishaupt2mqtt v\xF3\xF3r 0.2.0).",bridge_reason_read_failed:"geen geldige waarde van het apparaat",bridge_reason_unknown_message:"geen bericht van de definities van de bridge",bridge_reason_invalid_payload:"geen berichtnaam die de bridge aanneemt",read_once:"\xE9\xE9n keer gelezen",follow:"Volgen",follow_all:"Alles volgen",follow_none:"Niets volgen",follow_blocked:"uitgeschakeld door zijn apparaat",follow_pending:"{n} wijzigingen toe te passen: {enable} te volgen, {disable} niet meer te volgen.",follow_reload:"Home Assistant herlaadt de integratie ongeveer {s} s later: het paneel herlaadt mee, en lopende lezingen stoppen.",follow_defaults_off:"{n} ervan worden standaard gevolgd (actuele waarden, toestanden, tellers): uitgeschakeld worden ze niet meer gelezen, stopt hun geschiedenis, en vinden dashboards of automatiseringen die ze gebruiken ze niet meer.",follow_apply:"Toepassen",follow_discard:"Verwerpen",follow_done:"{enabled} ingeschakeld, {disabled} uitgeschakeld.",follow_reload_soon:"Home Assistant herlaadt de integratie over ongeveer {s} s.",follow_refused:"{n} niet gewijzigd: uitgeschakeld door hun apparaat of configuratie-item, of niet van deze integratie.",writes_pill_on:"Schrijven: aan ({n}/{max})",writes_pill_off:"Schrijven: vergrendeld",open_switch:"Schrijfschakelaar openen",items_count:"{n} items",items_count_one:"1 item",fault_hide_zero:"Tellers op nul verbergen ({n})",fault_all_zero:"Alle gelezen tellers staan op 0.",copy_all:"elke dag",copy_weekdays:"maandag \u2013 vrijdag",copy_weekend:"zaterdag, zondag",search_placeholder:"Instelling, sensor, code, sleutel zoeken\u2026",search:"Zoeken",search_clear:"Wissen",filter_all:"Alle",filter_writable:"Beschrijfbaar",filter_followed:"Gevolgd",filter_unread:"Niet gelezen",search_results:"{n} overeenkomende rijen",search_results_one:"1 overeenkomende rij",search_empty:"Geen enkele rij komt overeen met deze zoekopdracht.",bar_remove_hint:"{range} \u2014 klik om te verwijderen",clear_day:"Wissen",follow_details:"Details tonen ({n})",overview:"Overzicht",ov_title:"Overzicht van de installatie",ov_boiler:"Ketel {n}",ov_oil_boiler:"Stookoliecondensatieketel",ov_system:"Systeem",ov_running:"in bedrijf",ov_stopped:"uit",ov_running_of:"{n} van {total} in bedrijf",ov_silent:"({n} niet gelezen)",ov_outside:"Buiten",ov_flow:"Vertrek",ov_set:"gewenst {value}",ov_state:"Toestand",ov_output:"Vermogen",ov_room_temp:"Ruimte",ov_flow_set:"Gewenst vertrek",ov_pump:"Pomp",ov_hot_water:"Warm water",ov_circuit:"Stookkring",ov_room:"Afstandsbedieningseenheid",ov_empty:"Nog niets te tonen: open een apparaat en vink Volgen aan bij de waarden die hier moeten staan.",ov_faults:"Actieve fouten",ov_fault_unknown:"Onbekend: er wordt op dit moment geen waarde gelezen die een fout meldt.",ov_fault_bit:"fout gemeld",ov_fault_code:"fout {code}",ov_faults_last:"(laatst bekend: {n})",ov_last_faults:"Laatst bekende fouten",ov_last_faults_note:"Niet per se actueel: ontvangen voordat de verbinding wegviel.",fault_banner:"Fout op {device}: {fault}",fault_banner_more:"en nog {n}",fault_banner_open:"Fouttabellen",fault_banner_value:"De waarde tonen",inst_card_name:"Weishaupt-installatie",inst_card_description:"De ketels, het systeem, warm water, stookkringen en actieve fouten in \xE9\xE9n oogopslag, alleen lezen.",inst_card_empty:"Er wordt geen waarde van de Weishaupt-integratie getoond: haar entiteiten zijn uitgeschakeld of niet geladen.",inst_card_gone:"De voor deze kaart gekozen installatie bestaat niet meer: kies een andere in de editor van de kaart.",inst_card_unavailable:"De installatie antwoordt momenteel niet: haar waarden komen vanzelf terug.",inst_card_sections:"Getoonde vakken",inst_card_every:"Alle installaties",inst_card_faults:"Actieve fouten",flow_card_name:"Weishaupt-installatieschema",flow_card_description:"De installatie als hydraulisch schema met de actuele waarden: ketels, scheiding, verwarmingskringen, warm water. Alleen lezen.",flow_card_editor_note:"De tekening volgt uit de apparaten en voelers van de installatie. Wat de bus niet vertelt, wordt hieronder aangegeven; alleen de tekening verandert, er wordt niets naar de installatie gestuurd.",flow_boilers:"Ketels:",flow_supply:"aanvoer",flow_return:"retour",flow_primary:"primair",flow_secondary:"secundair",flow_plate_exchanger:"Platenwisselaar",flow_low_loss_header:"Open verdeler",flow_circuit:"Kring {n}",flow_direct:"direct",flow_mixed:"mengklep",flow_valve_opening:"mengklep opent",flow_valve_closing:"mengklep sluit",flow_valve_idle:"mengklep in rust",flow_legend_idle:"niet in bedrijf: vervaagd",flow_circulation:"Circulatie",flow_none:"Geen",flow_ed_corrected:"met de hand ingesteld",flow_ed_separation:"Hydraulische scheiding",flow_ed_detected:"Gedetecteerd: {value}",flow_ed_circuits:"Verwarmingskringen en warm water",flow_ed_name:"Naam",flow_ed_emitter:"Verwarmt",flow_emitter_unknown:"Niet aangegeven",flow_emitter_radiator:"Radiatoren",flow_emitter_floor:"Vloerverwarming",flow_ed_hidden:"Niet tekenen (niet aangesloten)",flow_ed_outputs:"Andere uitgangen van de systeemmanager",flow_ed_outputs_note:"De bus vertelt waarop een uitgang is ingesteld, niet wat erop is aangesloten: een uitgang wordt getekend zodra zijn plaats is aangegeven.",flow_ed_set_to:"Ingesteld op: {value}",flow_ed_place:"Plaats",flow_place_none:"Niet getekend",flow_place_boilers_flow:"Ketelzijde, aanvoer",flow_place_boilers_return:"Ketelzijde, retour",flow_place_circuits_flow:"Kringzijde, aanvoer",flow_place_circuits_return:"Kringzijde, retour",flow_place_hot_water:"Warmwatercirculatie",journal:"Schrijflogboek",journal_hint:"Elke wijziging die vanuit Home Assistant gevraagd werd, bewaard over herstarts heen (de {n} nieuwste).",journal_empty:"Nog geen wijziging geschreven.",journal_time:"Tijd",journal_user:"Gebruiker",journal_what:"Instelling",journal_change:"Voor \u2192 na",journal_read_back:"Teruggelezen",journal_result:"Resultaat",journal_frames:"Telegrammen",journal_refresh:"Vernieuwen",copy_program:"Naar een ander programma kopi\xEBren",copy_program_to:"Deze week kopi\xEBren naar",copy_before:"Nu",copy_after:"Na het kopi\xEBren",copy_same:"ongewijzigd",copy_nothing:"De twee programma's zijn al gelijk: niets te schrijven.",copy_over_limit:"Deze kopie kan {writes} schrijfbewerkingen vergen en er blijven er {left} van {max} over dit uur: er wordt niets geschreven. Probeer het later opnieuw, of kopieer minder dagen door het programma te bewerken.",copy_write:"{n} dagen schrijven",copy_write_one:"1 dag schrijven",snapshots:"Momentopnamen van de instellingen",logger:"Datalogger",logger_intro:"De waarden van een apparaat in de tijd, uit de geschiedenis van Home Assistant. Ze worden standaard elke 5 minuten gelezen: dit toont trends, geen ontstekingsvolgorde.",logger_device:"Apparaat",logger_presets:"Voorinstellingen",preset_gas_boiler:"Gasketel",preset_oil_boiler:"Stookoliecondensatieketel WTC-OB",preset_heating_circuit:"Stookkring",logger_series:"Waarden",logger_onoff:"Aan / uit",logger_clear:"Geen",logger_period:"Periode",logger_1h:"1 u",logger_6h:"6 u",logger_24h:"24 u",logger_7d:"7 dagen",logger_custom:"Aangepast",logger_from:"Van",logger_to:"Tot",logger_custom_invalid:"Kies een begin en een later einde.",logger_refresh:"Vernieuwen",logger_csv:"Exporteren als CSV",logger_choose:"Kies een voorinstelling of waarden om te tekenen.",logger_no_channels:"Nog geen apparaat heeft een gevolgde sensor met geschiedenis: volg er enkele in de tabellen van de apparaten.",logger_no_recorder:"De geschiedenis van Home Assistant antwoordt niet (geen recorder?): er is niets te tekenen.",logger_no_data:"Geen geschiedenis in deze periode voor: {names}.",logger_gap:"geen gegevens",logger_hourly:"Over meer dan twee dagen zijn getallen de uurgemiddelden van de langetermijnstatistieken van Home Assistant, waar die worden bijgehouden; aan/uit-toestanden en sensoren zonder statistieken komen uit de geschiedenis.",logger_hide_hint:"Klik op een waarde in de legenda om ze te verbergen of te tonen.",logger_time:"Tijd",logger_onoff_unit:"aan = 1",logger_hourly_mean:"uurgemiddelde",logger_on:"aan",logger_off:"uit",snapshots_hint:"Een momentopname bewaart de instellingen zoals ze nu gelezen zijn ({read} van {total} gelezen), om ze later te vergelijken met de installatie of een andere momentopname. Een niet gelezen instelling zit er niet in: lees de apparaten eerst \xE9\xE9n keer voor een volledige momentopname.",snapshot_name:"Naam",snapshot_take:"Een momentopname van {n} instellingen maken",snapshots_empty:"Nog geen momentopname.",snapshot_count:"Instellingen",snapshot_actions:"Acties",snapshot_compare:"Vergelijken",snapshot_delete:"Verwijderen",snapshot_delete_confirm:"Definitief verwijderen",snapshot_comparing:"{name} vergeleken met",snapshot_with:"Vergeleken met",snapshot_now:"nu",snapshot_now_column:"Nu",snapshot_now_hint:"Nu: de waarden die het paneel gelezen heeft, zoals getoond in zijn tabellen.",snapshot_differences:"{n} instellingen verschillen.",snapshot_differences_one:"1 instelling verschilt.",snapshot_same:"Geen enkele instelling verschilt onder die welke in beide gelezen zijn.",snapshot_absent:"zit er niet in",snapshot_too_many:"Er worden {max} momentopnamen bewaard: verwijder er een voordat u een nieuwe maakt.",snapshot_not_found:"Deze momentopname bestaat niet meer: ze werd intussen verwijderd.",spark_title:"Laatste 24 uur: {min} tot {max}. De geschiedenis openen.",curve_status_proposed:"voorgesteld",curve_status_accepted:"aanvaard",curve_slope_chart:"Steilheid {slope} ligt buiten de op de bus vastgestelde steilheden ({low} tot {high}): deze curve steunt op het diagram van de fabrikant.",curve_slope_beyond_chart:"Steilheid {slope} ligt buiten de op de bus vastgestelde steilheden ({low} tot {high}) en buiten die welke het diagram van de fabrikant tekent ({chartLow} tot {chartHigh}): alleen het op de bus gelezen bereik van buitentemperaturen wordt getekend, met de doorgetrokken formule (gestippeld).",curve_preview_of:"Voorbeeld: {name}",curve_title:"Stookcurve",curve_intro:"Gewenste vertrektemperatuur tegenover de buitentemperatuur gemengd, volgens de formule van de definities ({status}). De formule is empirisch: vergelijk ze met wat de afstandsbedieningseenheid verzendt.",curve_established:"vastgesteld met uitlezingen van de bus",curve_chart_only:"alleen uit het diagram van de fabrikant",curve_now:"Nu",curve_point:"Nu: {outside} buiten, de afstandsbedieningseenheid verzendt {published}.",curve_gap:"De formule geeft {computed} bij de actuele gewenste ruimtetemperatuur ({room}), {difference} K verschil met wat de afstandsbedieningseenheid verzendt.",curve_agrees:"De formule geeft {computed}: hoogstens 0,5 K verschil met wat de afstandsbedieningseenheid verzendt.",curve_missing:"Nog niet gelezen: {inputs}.",curve_none:"Geen deel van deze curve valt binnen de bereiken van de formule (steilheid {slope}): er wordt niets getekend.",curve_preview_line:"Voorbeeld, er wordt niets geschreven: bij {outside} buiten geeft de formule nu {before} en met deze waarde {after}.",curve_preview_drawn:"Het voorbeeld is getekend in de stookcurve hierboven.",curve_step:"Bij de overgang over steilheid 10 toont het diagram van de fabrikant een sprong van ongeveer 7 K; of de afstandsbedieningseenheid die maakt, is niet vastgesteld.",curve_not_clamped:"Niet begrensd op de minimale vertrektemperatuur (stippellijn): de afstandsbedieningseenheid verzendt gewenste waarden eronder.",curve_assumed:"aangenomen: de formule doorgetrokken, noch op de bus gelezen noch in het diagram van de fabrikant",curve_unestablished_area:"gearceerd: niet vastgesteld (zie hieronder)",curve_ne_title:"Wat de formule niet vaststelt ({n})",curve_ne_x_beyond_established:"Buitentemperaturen voorbij die op de bus gelezen: de gestreepte delen volgen het diagram van de fabrikant, afgelezen op ongeveer \xB11 K.",curve_ne_slope_scaling:"Andere steilheden dan {low} tot {high}: hoe de curve met de steilheid verandert, steunt op het diagram van de fabrikant; zo'n curve wordt dus nooit doorgetrokken getekend.",curve_ne_jump_slope_9_5_to_10:"De sprong van ongeveer 7 K tussen steilheid 9,5 en 10 staat in het diagram van de fabrikant, maar geen stookkring werd onder 10 gelezen: bij een steilheid tot 10 kan de curve overal in de gearceerde band liggen.",curve_ne_circuit_type:"Andere stookkringtypes dan radiator 60 en radiator 70 (vloer, convector, universeel) werden niet gezien.",curve_ne_changeover:"De zomer-/winteromschakeling werd nooit bereikt: of en hoe de afstandsbedieningseenheid erboven stopt met verwarmen (gearceerd, warmere kant), is niet bekend.",curve_ne_flow_max:"Of de verzonden gewenste waarde begrensd wordt op de maximale vertrektemperatuur (erboven gearceerd): de geziene waarden bleven eronder.",curve_ne_room_influence:"Het effect van de ruimte-invloed: die stond uit op elke gelezen afstandsbedieningseenheid.",curve_ne_module_and_manager_curves:"De eigen curves van de uitbreidingsmodules en de cascademanager: met een afstandsbedieningseenheid volgen ze haar gewenste waarde.",curve_ne_mixing_ratio:"Hoe de actuele en de gemiddelde buitentemperatuur per gebouwtype samengevoegd worden tot de waarde \u201Cbuitentemperatuur gemengd\u201D."}},Y={en:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],fr:["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"],de:["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],nl:["Maandag","Dinsdag","Woensdag","Donderdag","Vrijdag","Zaterdag","Zondag"],pl:["Poniedzia\u0142ek","Wtorek","\u015Aroda","Czwartek","Pi\u0105tek","Sobota","Niedziela"],it:["Luned\xEC","Marted\xEC","Mercoled\xEC","Gioved\xEC","Venerd\xEC","Sabato","Domenica"]};var Pt=["pl","it"];function O(s){let e=(s??"en").split("-")[0];return e in Ze||Pt.includes(e)?e:"en"}function u(s,e,t={}){return(Ze[s]?.[e]??Ze.en[e]??e).replace(/\{(\w+)\}/g,(r,i)=>String(t[i]??`{${i}}`))}var Sn=["write_failed","write_unknown","no_read_back","boiler_doubtful","boiler_state_unreadable","boiler_write_running","boiler_busy","boiler_fault","boiler_dhw","boiler_status_unknown","boiler_check_byte","boiler_store_differs"];function Bt(s,e,t,n){return e&&Sn.includes(e)?n?`${n}: ${t}`:t:n?u(s,"card_failed_day",{day:n,message:t}):u(s,"not_written",{message:t})}var qt=3,mt=15;function ue(s){let e=s.trim();if(e===""||e==="-")return{ranges:[]};let t=[];for(let n of e.split(",")){let r=/^\s*(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\s*$/.exec(n);if(!r)return{error:"day_format"};let[i,a,o,_]=r.slice(1).map(Number),l=i*60+a,d=o*60+_;if([a,_].some(c=>c%mt)||l>1440||d>1440||a>45||_>45)return{error:"day_quarter"};if(l>=d)return{error:"day_order"};t.push([l,d])}if(t.length>qt)return{error:"day_too_many"};t.sort((n,r)=>n[0]-r[0]);for(let n=1;n<t.length;n++)if(t[n][0]<t[n-1][1])return{error:"day_overlap"};return{ranges:t}}function X(s){let e=Math.floor(s/60),t=s%60;return`${String(e).padStart(2,"0")}:${String(t).padStart(2,"0")}`}function Ce(s){return s.length?s.map(([e,t])=>`${X(e)}-${X(t)}`).join(", "):"-"}function Je(s,e){let t=i=>Math.round(Math.min(1,Math.max(0,i))*1440/mt)*mt,n=Math.min(t(s),t(e)),r=Math.max(t(s),t(e));return r===n&&(r=Math.min(1440,n+60)),[n,r]}function Kt(s,e,t){let[n,r]=Je(e,t),i=[];for(let[o,_]of s)o<=r&&_>=n?(n=Math.min(n,o),r=Math.max(r,_)):i.push([o,_]);let a=[...i,[n,r]].sort((o,_)=>o[0]-_[0]);return a.length>qt?null:a}function Wt(s){let[e,t]=s.split(":").map(n=>Number(n));return e*60+(t||0)}function Ut(s){return s.map(([e,t])=>{let n=Wt(e),r=Wt(t);return{left:n/1440*100,width:Math.max(0,r-n)/1440*100,text:`${e}-${t}`}})}var je=["monday","tuesday","wednesday","thursday","friday","saturday","sunday"];function Vt(s){let e={};return je.forEach((t,n)=>{let r=s[t],i=typeof r=="string"?ue(r):null;e[String(n+1)]=i&&"ranges"in i?i.ranges.map(([a,o])=>[X(a),X(o)]):null}),e}function It(s,e){if(!s.startsWith("sensor."))return!1;let t=je.filter(r=>typeof e[r]=="string").length,n=Object.keys(e).filter(r=>!je.includes(r)&&!["friendly_name","icon","edited_on"].includes(r));return t>0&&n.length===0||t===0&&/program/.test(s)}function Gt(s){return s.getHours()*60+s.getMinutes()}function Zt(s){return(s.getDay()+6)%7+1}function Jt(s,e){let t=s?.[e];if(!s||!t?.device_id||!t.translation_key)return null;let n={};for(let r of Object.values(s)){if(r.platform!=="weishaupt"||r.device_id!==t.device_id||!r.entity_id.startsWith("text."))continue;let i=je.findIndex(a=>r.translation_key===`${t.translation_key}_${a}`);i>=0&&(n[String(i+1)]=r.entity_id)}return Object.keys(n).length===je.length?n:null}function Qt(s,e,t,n){let r=l=>l?.device_id&&n?.[l.device_id]?.config_entries||[],i=r(t?s?.[t]:void 0),a=Object.values(s??{}).find(l=>l.platform==="weishaupt"&&l.translation_key==="writes"&&(!i.length||r(l).some(d=>i.includes(d)))),o=a?e[a.entity_id]:void 0;if(!a||!o)return null;let _=l=>typeof l=="number"?l:null;return{entity_id:a.entity_id,on:o.state==="on",used:_(o.attributes.writes_last_hour),max:_(o.attributes.max_writes_per_hour)}}var Re=class extends N{constructor(){super(),this.language="en",this.unread="",this.today=0,this.now=-1,this.caption=""}render(){let e=this.language,t=Y[e]??Y.en,n=this.now>=0?this.now:(()=>{let i=new Date;return i.getHours()*60+i.getMinutes()})(),r=Math.min(100,Math.max(0,n/1440*100));return g`<table>
      ${this.caption?g`<caption class="visually-hidden">${this.caption}</caption>`:v}
      <thead>
        <tr>
          <th scope="col"><span class="visually-hidden">${u(e,"programs")}</span></th>
          <td class="scale" aria-hidden="true">
            ${[0,6,12,18,24].map(i=>g`<span style="left:${i/24*100}%">${i}</span>`)}
          </td>
        </tr>
      </thead>
      <tbody>
        ${t.map((i,a)=>{let o=this.days?.[String(a+1)],_=o==null?this.unread||u(e,"day_unread"):o.length?o.map(([l,d])=>`${l}-${d}`).join(", "):u(e,"day_none");return g`<tr class=${this.today===a+1?"today":""}>
            <th scope="row">${i}</th>
            <td>
              <div class="day" aria-hidden="true">
                ${(o??[]).length?Ut(o).map(l=>g`<span class="bar" style="left:${l.left}%;width:${l.width}%"></span>`):v}
                ${this.today===a+1?g`<span class="now-line" style="left:${r}%"></span>`:v}
              </div>
              <div class="day-text">${_}</div>
            </td>
          </tr>`})}
      </tbody>
    </table>`}};Re.properties={days:{attribute:!1},language:{type:String},unread:{type:String},today:{type:Number},now:{type:Number},caption:{type:String}},Re.styles=q`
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
  `;U("weishaupt-week-grid",Re);var Yt=`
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
`;var _e=["boiler","oil_boiler","system","hot_water","circuit","room"],Xt=[{kind:"boiler",slot:"phase",key:/^manager_boiler(\d+)status_operatingphase$/,per:"number"},{kind:"boiler",slot:"flame",key:/^manager_boiler(\d+)status_flame$/,per:"number"},{kind:"boiler",slot:"load",key:/^manager_boiler(\d+)power_currentload$/,per:"number"},{kind:"boiler",slot:"load",key:/^manager_boiler(\d+)status_load$/,per:"number"},{kind:"boiler",slot:"supply",key:/^manager_boiler(\d+)status_supplytemp$/,per:"number"},{kind:"boiler",slot:"load",key:/^boiler_operation_load$/,per:"place"},{kind:"boiler",slot:"supply",key:/^boiler_supplytemp$/,per:"place"},{kind:"boiler",slot:"phase",key:/^gas_boiler_a_status_operatingphase$/,per:"device"},{kind:"boiler",slot:"flame",key:/^gas_boiler_a_status_flame$/,per:"device"},{kind:"boiler",slot:"load",key:/^gas_boiler_a_status_load$/,per:"device"},{kind:"boiler",slot:"supply",key:/^gas_boiler_a_status_supplytemp$/,per:"device"},{kind:"oil_boiler",slot:"phase",key:/^oil_boiler_status_operatingphase$/,per:"one"},{kind:"oil_boiler",slot:"phase",key:/^oil_boiler_operatingphaseregister$/,per:"one"},{kind:"oil_boiler",slot:"flame",key:/^oil_boiler_status_flame$/,per:"one"},{kind:"oil_boiler",slot:"flame",key:/^oil_boiler_flamesignal$/,per:"one"},{kind:"oil_boiler",slot:"load",key:/^oil_boiler_load$/,per:"one"},{kind:"oil_boiler",slot:"load",key:/^oil_boiler_status_load$/,per:"one"},{kind:"oil_boiler",slot:"supply",key:/^oil_boiler_supplytemp$/,per:"one"},{kind:"oil_boiler",slot:"supply",key:/^oil_boiler_status_supplytemp$/,per:"one"},{kind:"system",slot:"outside",key:/^manager_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^manager_status_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^system_kastatus_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^gas_boiler_a_status_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^oil_boiler_outsidetemp$/,per:"one",fitted:!0},{kind:"system",slot:"outside",key:/^oil_boiler_status_outsidetemp$/,per:"one",fitted:!0},{kind:"system",slot:"phase",key:/^manager_status_operatingphase$/,per:"one"},{kind:"system",slot:"phase",key:/^system_kastatus_operatingphase$/,per:"one"},{kind:"system",slot:"demand",key:/^manager_status_boilerdemand$/,per:"one"},{kind:"system",slot:"demand",key:/^system_kastatus_flame$/,per:"one"},{kind:"system",slot:"load",key:/^manager_status_load$/,per:"one"},{kind:"system",slot:"load",key:/^system_kastatus_load$/,per:"one"},{kind:"system",slot:"supply",key:/^manager_decoupletemp$/,per:"one"},{kind:"system",slot:"supply",key:/^manager_status_decoupletemp$/,per:"one"},{kind:"system",slot:"supply",key:/^system_kastatus_supplytemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^manager_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^manager_status_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^system_kastatus_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^oil_boiler_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^gas_boiler_a_status_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw_set",key:/^manager_dhwsetvalue$/,per:"one"},{kind:"circuit",slot:"supply",key:/^module_supplyhctemp$/,per:"device"},{kind:"circuit",slot:"supply_set",key:/^module_supplyhcsettemp$/,per:"device"},{kind:"circuit",slot:"pump",key:/^module_mixerpump$/,per:"device"},{kind:"room",slot:"room",key:/^room_roomtemp$/,per:"device"},{kind:"room",slot:"supply_set",key:/^room_supplyhcsettemp$/,per:"device"}],ne=new Set(["unknown","unavailable",""]);function Te(s){let e=/^(?:boiler(\d+)|(?:oil-boiler|gas-boiler-a(?:-early)?)(?:-(\d+))?)$/.exec(s??"");return e?Number(e[1]??e[2]??1):null}function me(s,e){let t=e?s.devices?.[e]?.identifiers?.find(([n])=>n==="weishaupt"):void 0;return t?t[1].slice(t[1].indexOf("_")+1):null}function tn(s,e){let t=e?s.devices?.[e]?.identifiers?.find(([n])=>n==="weishaupt"):void 0;return t?t[1].split("_")[0]:null}function re(s){let e=new Map;for(let[t,n]of Object.entries(s.devices??{})){let r=tn(s,t);if(!r)continue;let i=n.identifiers?.some(([a,o])=>a==="weishaupt"&&o===r);(i||!e.has(r))&&e.set(r,i?n.name_by_user??n.name??r:r)}return[...e].map(([t,n])=>({entry_id:t,name:n})).sort((t,n)=>t.name.localeCompare(n.name)||t.entry_id.localeCompare(n.entry_id))}function Me(s,e){return new Set(Object.values(s.entities??{}).filter(t=>t.platform==="weishaupt"&&tn(s,t.device_id)===e).map(t=>t.entity_id))}function An(s,e){return Object.values(s.entities??{}).filter(t=>t.platform==="weishaupt"&&t.translation_key&&s.states[t.entity_id]).filter(t=>!e||e.has(t.entity_id)).sort((t,n)=>t.entity_id.localeCompare(n.entity_id)).map(t=>[t,s.states[t.entity_id]])}function Qe(s,e){let t=new Map,n=new Map,r=An(s,e);for(let[d,c]of r)Xt.forEach((h,k)=>{let E=h.key.exec(d.translation_key);if(!E||h.fitted&&c.state==="unknown")return;let R=h.kind==="oil_boiler"||h.kind==="boiler"&&h.per!=="number"?Te(me(s,d.device_id)):null;if(h.per==="place"&&R===null)return;let A=h.per==="number"?E[1]:R!==null&&(R>1||h.per==="place")?String(R):null,S=A!==null?`boiler${A}`:h.per==="device"?d.device_id??d.entity_id:h.kind,M=t.get(S)??{kind:A!==null?"boiler":h.kind,id:S,n:A,device_id:A!==null?null:d.device_id??null,facts:[]};t.set(S,M);let L=`${S}|${h.slot}`,ee=n.get(L),W=M.facts.find(j=>j.slot===h.slot),pe=!ne.has(c.state),f=W!==void 0&&!ne.has(W.state.state);(ee===void 0||(k<ee?pe||!f:pe&&!f))&&(n.set(L,k),M.facts=[...M.facts.filter(j=>j.slot!==h.slot),{slot:h.slot,entity_id:d.entity_id,state:c}])});let i=(d,c)=>Xt.findIndex(h=>h.kind===d.kind&&h.slot===c),a=d=>{let c=d.n===null&&d.device_id?s.devices?.[d.device_id]:void 0;return c?.name_by_user??c?.name??""},o=(d,c)=>d.localeCompare(c,void 0,{numeric:!0}),_=[...t.values()].map(d=>({...d,facts:[...d.facts].sort((c,h)=>i(d,c.slot)-i(d,h.slot))})).sort((d,c)=>_e.indexOf(d.kind)-_e.indexOf(c.kind)||o(a(d),a(c))||o(d.id,c.id)),l=Rn(r,s);return{units:_,faults:l,faults_known:l.length>0||r.some(([d,c])=>Cn(d)&&!ne.has(c.state))}}var en={manager_errorstatus:"manager",oil_boiler_errorstatus:"oil-boiler",room_errorstatus:null},En=/^(manager_errorstatus|oil_boiler_errorstatus|room_errorstatus|manager_boiler\d+status_error|manager_status_error|system_kastatus_error)$/,jn=/^(?:manager_boiler(\d+)|manager|system_ka|gas_boiler_a|oil_boiler)_?status_operatingphase$/;function Cn(s){return En.test(s.translation_key)}function Rn(s,e){let t=[];for(let[o,_]of s){let l=o.translation_key,d={entity_id:o.entity_id,device_id:o.device_id??null},c=_.attributes.fault??null;if(l in en){if(ne.has(_.state)||Number(_.state)===0)continue;let E=_.attributes.fault_code??_.state,A=(l==="oil_boiler_errorstatus"&&e?me(e,o.device_id):null)??en[l];t.push({fault:{...d,device:A,code:E,text:c},about:Te(A)??A,from:"code",echo:!1});continue}let h=jn.exec(l);if(h){let E=_.attributes.fault_code;if(!E)continue;let R=l==="manager_status_operatingphase"||l==="system_kastatus_operatingphase",A=h[1]?`boiler${h[1]}`:l==="manager_status_operatingphase"?"manager":R?null:(e?me(e,o.device_id):null)??(l.startsWith("oil")?"oil-boiler":"gas-boiler-a");t.push({fault:{...d,device:A,code:E,text:c},about:Te(A)??A??"broadcast",from:"phase",echo:R});continue}let k=/^manager_boiler(\d+)status_error$/.exec(l);if(k&&_.state==="on")t.push({fault:{...d,device:`boiler${k[1]}`,code:null,text:null},about:Number(k[1]),from:"bit",echo:!1});else if((l==="manager_status_error"||l==="system_kastatus_error")&&_.state==="on"){let E=l==="manager_status_error"?"manager":null;t.push({fault:{...d,device:E,code:null,text:null},about:E??"broadcast",from:"bit",echo:!0})}}let n=new Set(t.filter(o=>o.from!=="bit"&&o.about!==null).map(o=>o.about)),r=o=>/\d+/.exec(o.code??"")?.[0],i=new Set(t.filter(o=>typeof o.about=="number").map(o=>r(o.fault)).filter(Boolean)),a=o=>typeof o.about!="number"&&i.has(r(o.fault));return t.filter(o=>o.from==="code"?!a(o):o.from==="bit"?!n.has(o.about):!t.some(_=>_!==o&&r(_.fault)===r(o.fault)&&(_.from==="code"?o.echo||_.about===o.about:_.from==="phase"&&o.echo&&!_.echo))).map(o=>o.fault)}function G(s,e){if(!e||ne.has(e.state))return"\u2014";let t=s.formatEntityState?.(e);if(t)return t;let n=e.attributes.unit_of_measurement;return n?`${e.state} ${n}`:e.state}function fe(s,e){let t=e.state.attributes.friendly_name??e.entity_id,n=s.entities?.[e.entity_id],r=n?.device_id?s.devices?.[n.device_id]:void 0,i=r?r.name_by_user??r.name??"":"",o=(i&&t.startsWith(`${i} `)?t.slice(i.length+1):t).split(" \u2013 ");return o[o.length-1]}function Ye(s,e,t){if(e.kind==="boiler"&&e.n===null){let n=e.device_id?s.devices?.[e.device_id]:void 0;return n?.name_by_user??n?.name??u(t,"ov_boiler",{n:""}).trim()}if(e.kind==="boiler")return u(t,"ov_boiler",{n:e.n??""});if(e.kind==="circuit"||e.kind==="room"){let n=e.device_id?s.devices?.[e.device_id]:void 0;return n?.name_by_user??n?.name??u(t,e.kind==="circuit"?"ov_circuit":"ov_room")}return u(t,`ov_${e.kind}`)}var Tn=s=>s!==null&&!ne.has(s.state.state),ce=(s,e)=>s?.facts.find(t=>t.slot===e)??null;function Mn(s){let e=ce(s,"flame")?.state.state;if(e!==void 0&&!ne.has(e))return e==="on"||e==="1";let t=ce(s,"load")?.state.state;return t===void 0||ne.has(t)||!Number.isFinite(Number(t))?null:Number(t)>0}function nn(s,e){let t=l=>{let d=/^(module|room)(\d+)$/.exec(me(s,l.device_id)??"");return d?Number(d[2])*2+(d[1]==="module"?1:0):1/0},n=(l,d)=>l===d?0:l-d,r=e.find(l=>l.kind==="system"),i=e.find(l=>l.kind==="hot_water"),a=e.filter(l=>l.kind==="boiler"||l.kind==="oil_boiler").sort((l,d)=>n(Number(l.n??1),Number(d.n??1))).map(l=>({unit:l,running:Mn(l)})),o=[ce(r,"supply"),a.length===1?ce(a[0].unit,"supply"):null],_=o.find(Tn)??o.find(l=>l!==null)??null;return{boilers:a,circuits:e.filter(l=>l.kind==="circuit"||l.kind==="room").sort((l,d)=>n(t(l),t(d))),outside:ce(r,"outside"),supply:_,dhw:ce(i,"dhw"),dhw_set:ce(i,"dhw_set"),rest:(r?.facts??[]).filter(l=>l.slot!=="outside"&&l.slot!=="supply")}}var be="weishaupt-installation-card",rn="weishaupt-installation-card-editor",De=class extends N{setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");if(e.sections!==void 0&&!Array.isArray(e.sections))throw new Error("sections: a list");if(e.installation!=null&&typeof e.installation!="string")throw new Error("installation: an entry id");this._config={...e}}getCardSize(){return 6}static getStubConfig(){return{type:`custom:${be}`}}static getConfigElement(){return document.createElement(rn)}_open(e){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}render(){let e=O(this.hass?.language),t=this._config??{type:be},n=t.title||u(e,"inst_card_name");if(!this.hass)return g`<div class="card"><h2>${n}</h2></div>`;let r=Qe(this.hass,t.installation?Me(this.hass,t.installation):void 0),i=r.units.filter(d=>!t.sections||t.sections.includes(d.kind)),a=t.faults===!1?[]:r.faults,o=r.units.length>0&&r.units.every(d=>d.facts.every(c=>c.state.state==="unavailable")),_=!!t.installation&&!re(this.hass).some(d=>d.entry_id===t.installation),l=d=>{let c=this.hass.states[d],h=this.hass.entities?.[d],k=h?.device_id?this.hass.devices?.[h.device_id]:void 0;return k?.name_by_user??k?.name??(c?fe(this.hass,{slot:"",entity_id:d,state:c}):d)};return g`<div class="card">
      <h2>${n}</h2>
      ${a.length?g`<div class="faults" role="alert">
            ${a.map(d=>g`<button class="fault" @click=${()=>this._open(d.entity_id)}>
                ${u(e,"fault_banner",{device:l(d.entity_id),fault:d.text??d.code??u(e,"ov_fault_bit")})}
              </button>`)}
          </div>`:v}
      ${o?g`<p class="message away" role="status">${u(e,"inst_card_unavailable")}</p>`:v}
      ${i.length?g`<div class="units">
            ${i.map(d=>g`<section>
                <h3>${Ye(this.hass,d,e)}</h3>
                <dl class="facts">
                  ${d.facts.map(c=>g`<div class="fact">
                      <dt>${fe(this.hass,c)}</dt>
                      <dd><button class="value" @click=${()=>this._open(c.entity_id)}>${G(this.hass,c.state)}</button></dd>
                    </div>`)}
                </dl>
              </section>`)}
          </div>`:g`<p class="message">${u(e,_?"inst_card_gone":"inst_card_empty")}</p>`}
    </div>`}};De.properties={hass:{attribute:!1},_config:{state:!0}},De.styles=[Ve(Yt),q`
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
      overflow-wrap: break-word; /* a long device name */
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
    .units {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr));
      gap: 10px 16px;
    }
    .value {
      font: inherit;
      color: var(--primary-text-color);
      background: none;
      border: none;
      padding: 0;
      cursor: pointer;
    }
  `];var He=class extends N{setConfig(e){this._config=e}willUpdate(){this._titles||!this.hass||re(this.hass).length<2||(this._titles={},this.hass.callWS({type:"config_entries/get",domain:"weishaupt"}).then(e=>{this._titles=Object.fromEntries(e.map(t=>[t.entry_id,t.title]))}).catch(()=>{}))}_change(e){this._config={...this._config,...e},this._config.sections&&this._config.sections.length===_e.length&&delete this._config.sections,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this._config},bubbles:!0,composed:!0}))}render(){let e=O(this.hass?.language),t=this._config??{type:`custom:${be}`},n=t.sections??_e,r=(a,o)=>this._change({sections:_e.filter(_=>_===a?o:n.includes(_))}),i=re(this.hass??{devices:{}});return g`<div class="editor">
      <label
        >${u(e,"card_editor_title")}
        <input type="text" .value=${t.title??""}
          @input=${a=>this._change({title:a.target.value||void 0})} />
      </label>
      ${i.length>1||t.installation?g`<label
            >${u(e,"installation")}
            <select @change=${a=>this._change({installation:a.target.value||void 0})}>
              <option value="" ?selected=${!t.installation}>${u(e,"inst_card_every")}</option>
              ${i.map(a=>g`<option value=${a.entry_id} ?selected=${a.entry_id===t.installation}>
                ${this._titles?.[a.entry_id]??a.name}</option>`)}
              ${t.installation&&!i.some(a=>a.entry_id===t.installation)?g`<option value=${t.installation} selected>${t.installation}</option>`:v}
            </select></label
          >`:v}
      <fieldset>
        <legend>${u(e,"inst_card_sections")}</legend>
        ${_e.map(a=>g`<label class="check"
            ><input type="checkbox" .checked=${n.includes(a)}
              @change=${o=>r(a,o.target.checked)} />
            ${u(e,a==="boiler"?"ov_boiler":`ov_${a}`,{n:""}).trim()}</label
          >`)}
      </fieldset>
      <label class="check"
        ><input type="checkbox" .checked=${t.faults!==!1}
          @change=${a=>this._change({faults:a.target.checked?void 0:!1})} />
        ${u(e,"inst_card_faults")}</label
      >
    </div>`}};He.properties={hass:{attribute:!1},_config:{state:!0},_titles:{state:!0}},He.styles=q`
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
    select,
    input[type="text"] {
      font: inherit;
      padding: 6px;
      color: var(--primary-text-color);
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 6px;
    }
  `;U(be,De);U(rn,He);var Xe=window;Xe.customCards=Xe.customCards??[];if(!Xe.customCards.some(s=>s.type===be)){let s=O(navigator.language);Xe.customCards.push({type:be,name:u(s,"inst_card_name"),description:u(s,"inst_card_description")})}var Fe=["none","low_loss_header","plate_exchanger"],bt=["radiator","floor"],vt=["boilers_flow","boilers_return","circuits_flow","circuits_return","hot_water"],ft=new Set(["unknown","unavailable",""]);function Z(s){if(!s||ft.has(s.state.state))return null;let e=s.state.state;return e==="on"||e==="off"?e==="on":Number.isFinite(Number(e))?Number(e)>0:null}function wt(s,e){let t=Object.values(s.entities??{}).filter(f=>f.platform==="weishaupt"&&f.translation_key&&s.states[f.entity_id]).filter(f=>!e||e.has(f.entity_id)).sort((f,z)=>f.entity_id.localeCompare(z.entity_id)).map(f=>[f,s.states[f.entity_id]]),n=new Map,r=f=>{let z=f.device_id??"";return n.has(z)||n.set(z,me(s,f.device_id)),n.get(z)??null},i=(f,z)=>{let j=null;for(let P of f)for(let[D,K]of t){if(D.translation_key!==P||z&&!z(r(D)))continue;let H={slot:P,entity_id:D.entity_id,state:K};if(!ft.has(K.state))return H;j=j??H}return j},a=f=>f&&f.state.state!=="unknown"?f:null,o=Qe(s,e),_=nn(s,o.units),l=(f,z)=>f.facts.find(j=>j.slot===z)??null,d=_.boilers.map(({unit:f,running:z})=>{let j=Number(f.n??1),P=D=>Te(D)===j;return{unit:f,place:j,running:z,phase:l(f,"phase"),load:l(f,"load"),supply:l(f,"supply"),ret:a(i(["boiler_returntemp","boiler_temperatures_returntemp","oil_boiler_returntemp"],P)),pump:i(["boiler_operation_pumpspeed"],P)??i([`manager_boiler${j}status_pump`])??i(["gas_boiler_a_status_pump"],P)}}),c=new Map;for(let[f]of t){let z=/^(module|room)(\d+)$/.exec(r(f)??"");if(!z||!f.device_id)continue;let j=c.get(Number(z[2]))??{};c.set(Number(z[2]),{...j,[z[1]]:j[z[1]]??f.device_id})}let h=t.some(([f])=>f.translation_key.startsWith("manager_hcmode_"));h&&!c.get(1)?.module&&c.set(1,{...c.get(1)});let k=[...c].sort(([f],[z])=>f-z).map(([f,z])=>{let j=H=>p=>H?P(H,p):null,P=(H,p)=>{let b=null;for(let m of p){let x=t.find(([y])=>y.translation_key===m&&y.device_id===H);if(!x)continue;let w={slot:m,entity_id:x[0].entity_id,state:x[1]};if(!ft.has(x[1].state))return w;b=b??w}return b},D=j(z.module),K=j(z.room);if(z.module){let H=a(D(["module_supplyhctemp","module_hcmode_supplyhctemp"]));return{n:f,by:"module",device_id:z.module,mixed:H!==null,supply:H,pump:D(["module_hcmode_pump","module_mixerpump"]),opening:D(["module_mixeropening","module_hcmode_valveopening"]),closing:D(["module_mixerclosing","module_hcmode_valveclosing"]),supply_set:D(["module_supplyhcsettemp","module_hcmode_supplyhcsettemp"]),room:a(D(["module_hcmode_roomtemp"]))}}if(f===1&&h){let H=a(i(["manager_hcmode_supplyhctemp"]));return{n:f,by:"manager",device_id:null,mixed:H!==null,supply:H,pump:i(["manager_hcmode_pump"]),opening:H?i(["manager_hcmode_valveopening"]):null,closing:H?i(["manager_hcmode_valveclosing"]):null,supply_set:i(["manager_hcmode_supplyhcsettemp"])??K(["room_supplyhcsettemp"]),room:a(i(["manager_hcmode_roomtemp"]))??a(K(["room_roomtemp"]))}}return{n:f,by:"room",device_id:z.room??null,mixed:!1,supply:null,pump:null,opening:null,closing:null,supply_set:K(["room_supplyhcsettemp"]),room:a(K(["room_roomtemp"]))}}),E=i(["boiler_installerparameters8_pumpcontrolmode"])?.state.state,R=a(i(["manager_plateexchangerprimarytemp"])),A=a(i(["manager_decoupletemp","manager_status_decoupletemp"]))??a(i(["boiler_hydraulicseparatortemp"])),S=E==="plate_heat_exchanger"?"plate_exchanger":E==="low_loss_header"?"low_loss_header":R?"plate_exchanger":A?"low_loss_header":"none",L=(f=>i([f])?.state.state)("manager_outputvafunction")==="dhwpump",ee=_.dhw&&_.dhw.state.state!=="unknown"?{temp:_.dhw,set:_.dhw_set,pump:(L?i(["manager_outputvastate"]):null)??i(["manager_status_dhwload","system_kastatus_dhwpump"])}:null,W=(f,z,j)=>{let P=i(z);return P?{key:f,state:P,use:j?i([j]):null,place:null}:null},pe=[W("mfa1",["manager_outputmfa1state"],"manager_outputmfa1function"),W("mfa2",["manager_outputmfa2state"],"manager_outputmfa2function"),L&&ee?null:W("va",["manager_outputvastate"],"manager_outputvafunction"),W("circulation",["manager_status_circpump","system_kastatus_circpump"])].filter(f=>f!==null);return{boilers:d,separation:S,outputs:pe,sensors:{primary:R,header:A},primary:S==="plate_exchanger"?R:null,secondary:S==="none"?null:A,circuits:k,water:ee,outside:_.outside,demand:i(["manager_heatdemandtemp","manager_status_heatdemandtemp"]),faults:o.faults,away:o.units.length>0&&o.units.every(f=>f.facts.every(z=>z.state.state==="unavailable"))}}function sn(s){let e=Z(s.opening),t=Z(s.closing);return e===null&&t===null?null:e?"opening":t?"closing":"idle"}function an(s,e={}){let t=Fe.includes(e.separation)?e.separation:s.separation,n=s.circuits.flatMap(a=>{let o=e.circuits?.[String(a.n)];if(!o||typeof o!="object")return[a];if(o.hidden===!0)return[];let _=typeof o.name=="string"&&o.name.trim()?o.name.trim():void 0;return[{...a,name:_,emitter:bt.includes(o.emitter)?o.emitter:void 0}]}),r=e.hot_water?.hidden===!0?null:s.water,i=s.outputs.map(a=>{let o=e.outputs?.[a.key];if(!o||typeof o!="object")return a;let _=vt.includes(o.place)&&(o.place!=="hot_water"||r)?o.place:null;return{...a,place:_,name:typeof o.name=="string"&&o.name.trim()?o.name.trim():void 0}});return{...s,separation:t,circuits:n,water:r,outputs:i,primary:t==="plate_exchanger"?s.sensors.primary:null,secondary:t==="none"?null:s.sensors.header}}var we="weishaupt-flow-card",ln="weishaupt-flow-card-editor",$=300,Dn=96,Hn={mfa1:"MFA 1",mfa2:"MFA 2",va:"VA",circulation:""},ve=(s,e)=>s.outputs.filter(t=>t.place===`${e}_flow`||t.place===`${e}_return`),yt=s=>{let e=s.filter(t=>t.place.endsWith("_flow")).length;return Math.max(e,s.length-e)},dn=s=>!["unknown","unavailable",""].includes(s.state.state),kt=s=>s.water?s.outputs.filter(e=>e.place==="hot_water"):[];function on(s,e){let t=e?196:158,n=s.boilers.length,r=s.circuits.length+(s.water?1:0),i=s.separation==="none"?0:Dn,a=64,o=e?136:62,_=a+n*t-t/2+(i?e?34:10:0),l=e&&i?44:0,d=yt(ve(s,"boilers")),c=yt(ve(s,"circuits")),h=_+(d?d*o-l:0)+i/2,k=i?h+i/2+(e?10:44):h,E=c?c*o-l:0,R=k+E+t/2,A=kt(s).length?e?80:44:0,S=R+Math.max(r-1,0)*t+(r?(e?176:156)+A:n?0:60)+(r?0:E),M=e?78:44,L=M+$+(e?60:34);return{step:t,gap:i,first:a,slot:o,spare:l,sourceEnd:_,userStart:k,separation:h,firstUser:R,end:S,top:M,width:e?S:L,height:e?L:S}}var Ne=class extends N{setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");if(e.installation!=null&&typeof e.installation!="string")throw new Error("installation: an entry id");if(e.separation!=null&&!Fe.includes(e.separation))throw new Error(`separation: ${Fe.join(", ")}`);for(let t of["hot_water","circuits","outputs"])if(e[t]!=null&&(typeof e[t]!="object"||Array.isArray(e[t])))throw new Error(`${t}: a mapping`);this._config={...e}}getCardSize(){return 8}getGridOptions(){return{columns:"full",min_columns:6}}static getStubConfig(){return{type:`custom:${we}`}}static getConfigElement(){return document.createElement(ln)}connectedCallback(){super.connectedCallback(),!(typeof ResizeObserver>"u")&&(this._observer=new ResizeObserver(e=>{let t=Math.round(e[0].contentRect.width);t!==this._width&&(this._width=t)}),this._observer.observe(this))}disconnectedCallback(){super.disconnectedCallback(),this._observer?.disconnect()}_open(e){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}render(){let e=O(this.hass?.language),t=this._config??{type:we},n=t.title||u(e,"flow_card_name");if(!this.hass)return this.embedded?g``:g`<div class="card"><h2>${n}</h2></div>`;let r=an(wt(this.hass,this.only??(t.installation?Me(this.hass,t.installation):void 0)),t),i=!r.boilers.length&&!r.circuits.length&&!r.water,a=!!t.installation&&!re(this.hass).some(d=>d.entry_id===t.installation),o=ve(r,"boilers").length+ve(r,"circuits").length+kt(r).length,_=(this._width??0)>=on(r,!0).width*(o?.75:.8),l=d=>{let c=this.hass.entities?.[d],h=c?.device_id?this.hass.devices?.[c.device_id]:void 0;return h?.name_by_user??h?.name??d};if(this.embedded&&(i||r.away))return g``;if(this.embedded){let d=this._unfolded??_;return g`<details class="embedded" ?open=${d}>
        <summary @click=${h=>{h.preventDefault(),this._unfolded=!d}}>${n}</summary>
        ${d?this._body(r,_,e):v}
      </details>`}return g`<div class="card">
      <h2>${n}</h2>
      ${r.faults.length?g`<div class="faults" role="alert">
            ${r.faults.map(d=>g`<button class="fault" @click=${()=>this._open(d.entity_id)}>
                ${u(e,"fault_banner",{device:l(d.entity_id),fault:d.text??d.code??u(e,"ov_fault_bit")})}
              </button>`)}
          </div>`:v}
      ${r.away?g`<p class="message away" role="status">${u(e,"inst_card_unavailable")}</p>`:v}
      ${i?g`<p class="message">${u(e,a?"inst_card_gone":"inst_card_empty")}</p>`:this._body(r,_,e)}
    </div>`}_body(e,t,n){let r=e.boilers.filter(a=>a.running).length,i=(a,o)=>o?g`<span>${a} <button class="value" @click=${()=>this._open(o.entity_id)}>${G(this.hass,o.state)}</button></span>`:v;return g`<p class="mode">
          ${e.boilers.length>1&&!this.embedded?g`<span>${u(n,"flow_boilers")} <b>${u(n,"ov_running_of",{n:r,total:e.boilers.length})}</b></span>`:v}
          ${i(u(n,"ov_flow_set"),e.demand)} ${t||this.embedded?v:i(u(n,"ov_outside"),e.outside)}
        </p>
        ${this._drawing(e,t,n)}
        <p class="legend">
          <span><i class="supply"></i>${u(n,"flow_supply")}</span> <span><i class="return"></i>${u(n,"flow_return")}</span>
          ${e.water?g`<span><i class="dhw"></i>${u(n,"ov_hot_water")}</span>`:v}
          <span><i class="idle"></i>${u(n,"flow_legend_idle")}</span>
        </p>`}_drawing(e,t,n){let r=on(e,t),i=(p,b)=>t?[p,r.top+b]:[r.top+b,p],a=[],o=[],_=[],l=p=>"M"+p.map(([b,m])=>i(b,m).join(" ")).join(" L"),d=(p,b,m)=>{a.push(F`<path d=${l(p)} class="pipe ${b} ${m===!1?"idle":""}"></path>`),m&&a.push(F`<path d=${l(p)} class="moving"></path>`)},c=(p,b,m,x,w="start")=>{_.push(F`<text x=${p} y=${b} class=${x} text-anchor=${w}>${m}</text>`)},h=(p,b,m,x="start",w)=>{if(!m)return;let y=w??G(this.hass,m.state),C=T=>{T.key!=="Enter"&&T.key!==" "||(T.preventDefault(),this._open(m.entity_id))};_.push(F`<text x=${p} y=${b} class="v" text-anchor=${x} tabindex="0" role="button"
        aria-label="${fe(this.hass,m)}: ${y}" @click=${()=>this._open(m.entity_id)} @keydown=${C}>${y}</text>`)},k=(p,b,m,x="above")=>{let[w,y]=i(p,b),C=m.filter(T=>T.note!==void 0||T.fact);C.forEach((T,B)=>{let V=t?17:0,se=t?5+B*17:x==="below"?26+B*16:-21-(C.length-1-B)*16;T.note!==void 0?c(w+V,y+se,T.note,"s",t?"start":"middle"):h(w+V,y+se,T.fact,t?"start":"middle",T.words)})},E=(p,b=18)=>p.length>b?`${p.slice(0,b-1)}\u2026`:p,R=(p,b,m,x,w=!1)=>{let[y,C]=i(p,b),V=t===w?x?0:180:x?90:-90;o.push(F`<g transform="translate(${y} ${C}) rotate(${V})" class=${m?"":"idle"}>
        <circle r="13" class="sym"></circle><path d="M-6 -8 L9 0 L-6 8 Z" class="line ${m?"on":""}"></path></g>`)},A=(p,b,m)=>{let[x,w]=i(p,b);o.push(F`<g transform="translate(${x} ${w}) rotate(${t?0:90})">
        <path d="M-9 -12 L9 -12 L0 0 Z M-9 12 L9 12 L0 0 Z M12 -9 L12 9 L0 0 Z" class="sym"></path>
        <circle cx="-17" cy="0" r="6.5" class="sym ${m==="opening"||m==="closing"?"on":""}"></circle>
        <path d="M-10.5 0 L0 0" class="line"></path></g>`)},S=(p,b)=>{let[m,x]=i(p,b);o.push(F`<circle cx=${m} cy=${x} r="4.5" class="dot"></circle>`)},M=e.boilers.some(p=>p.running),L=Z(e.water?.pump??null),ee=e.circuits.some(p=>Z(p.pump))||!!L,W=e.circuits.length+(e.water?1:0),pe=r.first+(e.boilers.length-1)*r.step,f=r.firstUser+(W-1)*r.step,z=ve(e,"boilers"),j=ve(e,"circuits"),P=W?f:r.userStart+yt(j)*r.slot,D=(p,b,m)=>{d([[p,0],[b,0]],"supply",m),d([[p,$],[b,$]],"return",m)};r.gap?((e.boilers.length||z.length)&&D(r.first,r.separation-r.gap/2,M),(W||j.length)&&D(r.separation+r.gap/2,P,ee)):W||j.length?D(r.first,P,M||ee):(e.boilers.length>1||z.length)&&D(r.first,z.length?r.separation:pe,M);let K=p=>E(p.name||(p.use&&dn(p.use)?G(this.hass,p.use.state):"")||(p.key==="circulation"?u(n,"flow_circulation"):Hn[p.key]),17),H=(p,b)=>{let m=p.place.endsWith("_flow"),x=m?0:$;R(b,x,Z(p.state),m,!0);let[w,y]=i(b,x);t?(c(w,y+(m?35:-42),K(p),"n","middle"),h(w,y+(m?53:-24),p.state,"middle")):(c(w+(m?22:-22),y-3,K(p),"n",m?"start":"end"),h(w+(m?22:-22),y+15,p.state,m?"start":"end"))};for(let[p,b]of[[z,r.sourceEnd-r.spare],[j,r.userStart]])for(let m of["_flow","_return"])p.filter(x=>x.place.endsWith(m)).forEach((x,w)=>H(x,b+(w+.5)*r.slot));if(r.gap){let[p,b]=i(r.separation-30,-22),[m,x]=i(r.separation+30,$+22),w=Math.min(p,m),y=Math.min(b,x),C=Math.abs(m-p),T=Math.abs(x-b);if(o.push(F`<rect x=${w} y=${y} width=${C} height=${T} rx="5" class="sym"></rect>`),e.separation==="plate_exchanger"){o.push(F`<path d=${t?`M${w+C} ${y} L${w} ${y+T}`:`M${w} ${y} L${w+C} ${y+T}`} class="line"></path>`);for(let nt=1;nt<16;nt++){let qe=nt/16;o.push(F`<path class="thin" d=${t?`M${w} ${y+T*qe} h${C*(1-qe)}`:`M${w+C*qe} ${y} v${T*qe}`}></path>`)}}let B=u(n,e.separation==="plate_exchanger"?"flow_plate_exchanger":"flow_low_loss_header"),V=r.separation-r.gap/2-6,se=r.separation+r.gap/2+6,[ie,J]=i(V,0),[I,We]=i(se,0);e.primary&&S(V,0),e.secondary&&S(se,0);let Be=e.primary?u(n,"flow_secondary"):"";t?(h(ie+4,J-30,e.primary,"end"),e.primary&&c(ie+4,J-14,u(n,"flow_primary"),"s","end"),h(I-4,We-30,e.secondary),e.secondary&&Be&&c(I-4,We-14,Be,"s"),c(i(r.separation,0)[0],i(0,$+44)[1],B,"n","middle")):(h(ie+16,J-12,e.primary),e.primary&&c(ie+16,J+4,u(n,"flow_primary"),"s"),h(I+16,We+12,e.secondary),e.secondary&&Be&&c(I+16,We+28,Be,"s"),c(i(0,$/2)[0],i(r.separation,0)[1]+5,B,"n halo","middle"))}if(e.boilers.forEach((p,b)=>{let m=r.first+b*r.step,x=p.running;d([[m,$],[m,$*.4]],"return",x),d([[m,$*.4],[m,0]],"supply",x);let[w,y]=i(m,$*.5);o.push(F`<rect x=${w-34} y=${y-32} width="68" height="64" rx="7" class="sym"></rect>
        <path d="M${w-20} ${y+18} h40" class="line"></path>
        <path d="M${w} ${y-20} c9 10 12 14 12 21 a12 12 0 0 1 -24 0 c0 -5 3 -8 6 -11 c1 5 3 6 5 6 c2 -4 1 -10 1 -16 z"
          class=${x?"fire":"line"}></path>`),k(m,$*.14,[{fact:p.supply},{note:p.supply?u(n,"flow_supply"):void 0}]);let C=E(Ye(this.hass,p.unit,n)),T=p.phase?E(G(this.hass,p.phase.state),21):"";t?(c(w+42,y-16,C,"n"),h(w+42,y+3,p.load),T&&c(w+42,y+19,T,"s")):(c(w,y-42,C,"n","middle"),h(w,y+50,p.load,"middle"),T&&c(w,y+65,T,"s","middle")),p.pump&&(R(m,$*.76,Z(p.pump),!1),k(m,$*.76,[{fact:p.pump}])),k(m,t?$*.89:$*.87,[{fact:p.ret},{note:p.ret?u(n,"flow_return"):void 0}],"below")}),e.circuits.forEach((p,b)=>{let m=r.firstUser+b*r.step,x=Z(p.pump);d([[m,0],[m,$*.62]],"supply",x),d([[m,$*.62],[m,$]],"return",x);let w=sn(p);p.mixed&&A(m,$*.13,w),p.pump&&R(m,$*.29,x,!0),p.supply&&S(m,$*.43);let[y,C]=i(m,$*.67);o.push(F`<rect x=${y-24} y=${C-16} width="48" height="32" rx="4" class="sym"></rect>
        ${p.emitter==="floor"?F`<path d="M${y-17} ${C-9} h34 v6 h-34 v6 h34 v6 h-34" class="thin"></path>`:[-2,-1,0,1,2].map(I=>F`<path d="M${y+I*8} ${C-10} v20" class="thin"></path>`)}`);let T=p.device_id?this.hass.devices?.[p.device_id]:void 0,B=E(p.name??T?.name_by_user??u(n,"flow_circuit",{n:p.n})),V=u(n,p.mixed?"flow_mixed":"flow_direct"),se={fact:p.supply_set,words:p.supply_set?u(n,"ov_set",{value:G(this.hass,p.supply_set.state)}):void 0},ie=p.room?`${u(n,"ov_room_temp")} ${G(this.hass,p.room.state)}`:void 0,J={fact:w?p.opening??p.closing:null,words:w?u(n,`flow_valve_${w}`):void 0};if(p.mixed&&t&&k(m,$*.13,[J]),k(m,$*.29,[{fact:p.pump}],"below"),k(m,t?$*.43:$*.45,[{fact:p.supply},se]),t)c(y+32,C-6,B,"n"),c(y+32,C+10,V,"s"),h(y+32,C+28,p.room,"start",ie);else{let[I]=i(m,14);J.fact?(c(I,C-54,`${B} \xB7`,"n"),h(I+(B.length+2)*7.2,C-54,J.fact,"start",J.words)):c(I,C-54,`${B} \xB7 ${V}`,"n"),h(y,C+34,p.room,"middle",ie)}}),e.water){let p=r.firstUser+e.circuits.length*r.step;d([[p,0],[p,$*.62]],"dhw",L),d([[p,$*.62],[p,$]],"return",L),e.water.pump&&(R(p,$*.22,L,!0),k(p,$*.22,[{fact:e.water.pump}],"below"));let[b,m]=i(p,$*.62);o.push(F`<rect x=${b-36} y=${m-42} width="72" height="84" rx="26" class="sym tank"></rect>
        <path d="M${b-36} ${m-2} h72" class="thin"></path>`),h(b,m-12,e.water.temp,"middle"),h(b,m+16,e.water.set,"middle");let x=kt(e)[0];if(x){let w=p+(t?36:42),y=p+(t?96:84);d([[w,$*.52],[y,$*.52],[y,$*.72],[w,$*.72]],"dhw",Z(x.state)),R(y,$*.62,Z(x.state),!0),k(y,$*.62,[{note:K(x)},{fact:x.state}],"below")}t&&!x?c(b+45,m-6,u(n,"ov_hot_water"),"n"):t?c(b+12,m-50,u(n,"ov_hot_water"),"n"):c(b,m-50,u(n,"ov_hot_water"),"n","middle")}if(t&&e.outside){let p=r.width-150,b=22;o.push(F`<path d="M${p} ${b+4} l12 -11 l12 11 M${p+3} ${b+2} v12 h18 v-12" class="line"></path>`),h(p+32,b+6,e.outside),c(p+32,b+21,u(n,"ov_outside"),"s")}return g`<svg viewBox="0 0 ${r.width} ${r.height}" role="group" aria-label=${u(n,"flow_card_name")}
      style="max-width:${t?Math.round(r.width*1.15):520}px">${a}${o}${_}</svg>`}};Ne.properties={hass:{attribute:!1},only:{attribute:!1},embedded:{type:Boolean},_config:{state:!0},_width:{state:!0},_unfolded:{state:!0}},Ne.styles=q`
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
  `;var Le=class extends N{setConfig(e){this._config=e}willUpdate(){this._titles||!this.hass||re(this.hass).length<2||(this._titles={},this.hass.callWS({type:"config_entries/get",domain:"weishaupt"}).then(e=>{this._titles=Object.fromEntries(e.map(t=>[t.entry_id,t.title]))}).catch(()=>{}))}_change(e){let t={...this._config,...e};for(let n of Object.keys(t))t[n]===void 0&&delete t[n];this._config=t,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this._config},bubbles:!0,composed:!0}))}_fix(e,t,n){let r={...this._config[e]??{}},i={...r[t]??{},...n};for(let a of Object.keys(i))(i[a]===void 0||i[a]===""||i[a]===!1)&&delete i[a];Object.keys(i).length?r[t]=i:delete r[t],this._change({[e]:Object.keys(r).length?r:void 0})}render(){let e=O(this.hass?.language),t=this._config??{type:`custom:${we}`},n=re(this.hass??{devices:{}}),r=this.hass?wt(this.hass,t.installation?Me(this.hass,t.installation):void 0):null,i=l=>l.target.value,a=l=>u(e,l==="plate_exchanger"?"flow_plate_exchanger":l==="low_loss_header"?"flow_low_loss_header":"flow_none"),o=l=>l?g` <span class="fixed">${u(e,"flow_ed_corrected")}</span>`:v,_=!!r?.water&&t.hot_water?.hidden!==!0;return g`<div class="editor">
      <label
        >${u(e,"card_editor_title")}
        <input type="text" .value=${t.title??""}
          @input=${l=>this._change({title:i(l)||void 0})} />
      </label>
      ${n.length>1||t.installation?g`<label
            >${u(e,"installation")}
            <select @change=${l=>this._change({installation:i(l)||void 0})}>
              <option value="" ?selected=${!t.installation}>${u(e,"inst_card_every")}</option>
              ${n.map(l=>g`<option value=${l.entry_id} ?selected=${l.entry_id===t.installation}>
                ${this._titles?.[l.entry_id]??l.name}</option>`)}
              ${t.installation&&!n.some(l=>l.entry_id===t.installation)?g`<option value=${t.installation} selected>${t.installation}</option>`:v}
            </select></label
          >`:v}
      <p>${u(e,"flow_card_editor_note")}</p>
      ${r?g`<label
              ><span>${u(e,"flow_ed_separation")}${o(!!t.separation)}</span>
              <select class="separation" @change=${l=>this._change({separation:i(l)||void 0})}>
                <option value="" ?selected=${!t.separation}>${u(e,"flow_ed_detected",{value:a(r.separation)})}</option>
                ${Fe.map(l=>g`<option value=${l} ?selected=${l===t.separation}>${a(l)}</option>`)}
              </select></label
            >
            ${r.circuits.length||r.water?g`<fieldset>
                  <legend>${u(e,"flow_ed_circuits")}</legend>
                  ${r.circuits.map(l=>{let d=String(l.n),c=t.circuits?.[d]??{},h=l.device_id?this.hass.devices?.[l.device_id]:void 0;return g`<div class="item">
                      <b>${u(e,"flow_circuit",{n:l.n})} · ${u(e,l.mixed?"flow_mixed":"flow_direct")}${o(Object.keys(c).length>0)}</b>
                      <label
                        >${u(e,"flow_ed_name")}
                        <input type="text" .value=${c.name??""} placeholder=${h?.name_by_user??u(e,"flow_circuit",{n:l.n})}
                          @input=${k=>this._fix("circuits",d,{name:i(k)})} />
                      </label>
                      <label
                        >${u(e,"flow_ed_emitter")}
                        <select @change=${k=>this._fix("circuits",d,{emitter:i(k)})}>
                          <option value="" ?selected=${!c.emitter}>${u(e,"flow_emitter_unknown")}</option>
                          ${bt.map(k=>g`<option value=${k} ?selected=${k===c.emitter}>${u(e,`flow_emitter_${k}`)}</option>`)}
                        </select>
                      </label>
                      <label class="check"
                        ><input type="checkbox" .checked=${c.hidden===!0}
                          @change=${k=>this._fix("circuits",d,{hidden:k.target.checked})} />
                        ${u(e,"flow_ed_hidden")}</label
                      >
                    </div>`})}
                  ${r.water?g`<div class="item">
                        <b>${u(e,"ov_hot_water")}${o(t.hot_water?.hidden===!0)}</b>
                        <label class="check"
                          ><input type="checkbox" .checked=${t.hot_water?.hidden===!0}
                            @change=${l=>this._change({hot_water:l.target.checked?{hidden:!0}:void 0})} />
                          ${u(e,"flow_ed_hidden")}</label
                        >
                      </div>`:v}
                </fieldset>`:v}
            ${r.outputs.length?g`<fieldset>
                  <legend>${u(e,"flow_ed_outputs")}</legend>
                  <p>${u(e,"flow_ed_outputs_note")}</p>
                  ${r.outputs.map(l=>{let d=t.outputs?.[l.key]??{},c=l.use&&dn(l.use)?G(this.hass,l.use.state):"";return g`<div class="item">
                      <b>${fe(this.hass,l.state)}${o(!!d.place)}</b>
                      ${c?g`<span class="hint">${u(e,"flow_ed_set_to",{value:c})}</span>`:v}
                      <label
                        >${u(e,"flow_ed_place")}
                        <select @change=${h=>this._fix("outputs",l.key,{place:i(h)})}>
                          <option value="" ?selected=${!d.place}>${u(e,"flow_place_none")}</option>
                          ${vt.filter(h=>h!=="hot_water"||_||d.place===h).map(h=>g`<option value=${h} ?selected=${h===d.place}>${u(e,`flow_place_${h}`)}</option>`)}
                        </select>
                      </label>
                      <label
                        >${u(e,"flow_ed_name")}
                        <input type="text" .value=${d.name??""} placeholder=${c}
                          @input=${h=>this._fix("outputs",l.key,{name:i(h)})} />
                      </label>
                    </div>`})}
                </fieldset>`:v}`:v}
    </div>`}};Le.properties={hass:{attribute:!1},_config:{state:!0},_titles:{state:!0}},Le.styles=q`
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
  `;U(we,Ne);U(ln,Le);var et=window;et.customCards=et.customCards??[];if(!et.customCards.some(s=>s.type===we)){let s=O(navigator.language);et.customCards.push({type:we,name:u(s,"flow_card_name"),description:u(s,"flow_card_description")})}var ye="weishaupt-program-card",cn="weishaupt-program-card-editor";function _n(s){let e=t=>s.states[t].state==="unavailable"?1:0;return Object.keys(s.states).filter(t=>It(t,s.states[t].attributes)).sort((t,n)=>e(t)-e(n)||t.localeCompare(n))}var Oe=class extends N{constructor(){super(),this._results={},this._busy=!1,this._dragError={}}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");this._config={today:!0,...e}}getCardSize(){return 5}static getStubConfig(e){return{type:`custom:${ye}`,entity:_n(e)[0]??"",today:!0}}static getConfigElement(){return document.createElement(cn)}render(){let e=O(this.hass?.language),t=this._config??{type:ye},n=t.entity,r=n?this.hass?.states[n]:void 0,i=t.title||r?.attributes.friendly_name||u(e,"card_name"),a;if(!n)a=g`<p class="message">${u(e,"card_no_entity")}</p>`;else if(!r)a=g`<p class="message">${u(e,"card_missing",{entity:n})}</p>`;else if(r.state==="unavailable")a=g`<p class="message">${u(e,"card_unavailable",{entity:n})}</p>`;else{let o=Vt(r.attributes),_=this.hass.user?.is_admin?Jt(this.hass.entities,n):null;a=this._draft&&_?this._editor(o,_,e):g`<weishaupt-week-grid
              .days=${o}
              language=${e}
              unread=${u(e,"card_unread")}
              caption=${i}
              today=${t.today===!1?0:Zt(new Date)}
              now=${Gt(new Date)}
            ></weishaupt-week-grid>
            ${typeof r.attributes.edited_on=="string"?g`<p class="secondary">${u(e,"card_edited_on",{device:r.attributes.edited_on})}</p>`:null}
            ${_?g`<div class="actions">
                  <button class="link" @click=${()=>this._start(o)}>${u(e,"card_edit")}</button>
                </div>`:null}
            ${this._resultLines()}`}return g`<div class="card"><h2>${i}</h2>${a}</div>`}_current(e,t){let n=e[t];return n?Ce(n.map(([r,i])=>[un(r),un(i)])):null}_start(e){let t={};for(let n=1;n<=7;n++)t[String(n)]=this._current(e,String(n))??"";this._draft=t,this._results={},this._dragError={}}_setDay(e,t){if(this._draft={...this._draft,[e]:t},this._dragError[e]){let n={...this._dragError};delete n[e],this._dragError=n}}_changed(e){let t=this._draft??{};return Object.keys(t).filter(n=>{let r=this._current(e,n);if(r===null&&t[n].trim()==="")return!1;let i=ue(t[n]);return("ranges"in i?Ce(i.ranges):t[n])!==r})}_copy(e,t){let n=this._draft[e],r=t==="all"?["1","2","3","4","5","6","7"]:t==="weekdays"?["1","2","3","4","5"]:t==="weekend"?["6","7"]:[t],i={...this._draft};for(let a of r)a!==e&&(i[a]=n);this._draft=i}_dragStart(e,t){let n=e.currentTarget;if(e.target.classList.contains("bar"))return;let r=n.getBoundingClientRect(),i=(e.clientX-r.left)/r.width;this._drag={day:t,from:i,element:n};let[a,o]=Je(i,i);this._dragPreview={day:t,start:a,end:o},n.setPointerCapture(e.pointerId)}_dragMove(e){let t=this._drag;if(!t)return;let n=t.element.getBoundingClientRect(),[r,i]=Je(t.from,(e.clientX-n.left)/n.width);this._dragPreview={day:t.day,start:r,end:i}}_dragCancel(){this._drag=void 0,this._dragPreview=void 0}_dragEnd(e){let t=this._drag;if(this._drag=void 0,this._dragPreview=void 0,!t)return;let n=t.element.getBoundingClientRect(),r=ue(this._draft[t.day]);if(!("ranges"in r))return;let i=Kt(r.ranges,t.from,(e.clientX-n.left)/n.width);i?this._setDay(t.day,Ce(i)):this._dragError={...this._dragError,[t.day]:"day_too_many"}}_removeRange(e,t){let n=ue(this._draft[e]);"ranges"in n&&this._setDay(e,Ce(n.ranges.filter((r,i)=>i!==t)))}async _write(e,t){let n=O(this.hass.language),r=Y[n]??Y.en;this._busy=!0;let i={};for(let a of this._changed(e)){let o=r[Number(a)-1];this._results={...i,[a]:{text:u(n,"card_writing_day",{day:o}),error:!1}};try{await this.hass.callService("text","set_value",{value:this._draft[a]},{entity_id:t[a]}),i[a]={text:u(n,"card_written_day",{day:o}),error:!1}}catch(_){let{message:l,translation_key:d}=_;i[a]={text:Bt(n,d,l??"",o),error:!0}}}this._results=i,this._busy=!1,Object.values(i).some(a=>a.error)||(this._draft=void 0)}_resultLines(){let e=Object.values(this._results),t=O(this.hass?.language);return e.length?g`<div class="results" role="status">
          ${e.map(n=>g`<div class=${n.error?"error":"secondary"}>${n.text}</div>`)}
          ${this._busy?v:g`<button class="ghost" type="button" @click=${()=>this._results={}}>${u(t,"dismiss")}</button>`}
        </div>`:null}_editor(e,t,n){let r=Y[n]??Y.en,i=this._draft,a=this._changed(e),o=Object.fromEntries(Object.entries(i).map(([d,c])=>{let h=ue(c);return[d,"error"in h?h.error:null]})),_=Object.values(o).some(Boolean),l=Qt(this.hass.entities,this.hass.states,this._config.entity,this.hass.devices);return g`<p class="secondary">${u(n,"drag_hint")}</p>
      <div class="scale" aria-hidden="true">
        ${[0,6,12,18,24].map(d=>g`<span style="left:${d/24*100}%">${d}</span>`)}
      </div>
      ${r.map((d,c)=>{let h=String(c+1),k=ue(i[h]),E="ranges"in k?k.ranges:[],R=o[h]??this._dragError[h]??null,A=this._dragPreview?.day===h?this._dragPreview:void 0;return g`<div class=${a.includes(h)?"day changed":"day"}>
          <label for="d${h}">${d}</label>
          <div
            class="bar-track"
            aria-hidden="true"
            @pointerdown=${S=>this._dragStart(S,h)}
            @pointermove=${S=>this._dragMove(S)}
            @pointerup=${S=>this._dragEnd(S)}
            @pointercancel=${()=>this._dragCancel()}
          >
            ${E.map(([S,M],L)=>g`<span
                class="bar"
                title=${u(n,"bar_remove_hint",{range:`${X(S)}-${X(M)}`})}
                style="left:${S/1440*100}%;width:${(M-S)/1440*100}%"
                @click=${()=>this._removeRange(h,L)}
              ></span>`)}
            ${A?g`<span
                    class="bar preview"
                    style="left:${A.start/1440*100}%;width:${(A.end-A.start)/1440*100}%"
                  ></span>
                  <span
                    class="drag-label"
                    style="left:${(A.start+A.end)/2880*100}%"
                  >${X(A.start)}–${X(A.end)}</span>`:v}
          </div>
          <div class="day-controls">
            <input id="d${h}" type="text" .value=${i[h]} aria-invalid=${R?"true":"false"}
              placeholder=${e[h]==null?u(n,"card_unread"):""}
              @input=${S=>this._setDay(h,S.target.value)} />
            <button
              class="ghost"
              type="button"
              ?disabled=${i[h].trim()===""||i[h].trim()==="-"}
              @click=${()=>this._setDay(h,"-")}
            >
              ${u(n,"clear_day")}
            </button>
            <select aria-label=${u(n,"copy_to")} @change=${S=>{let M=S.target;M.value&&this._copy(h,M.value),M.value=""}}>
              <option value="">${u(n,"copy_to")}…</option>
              <option value="all">${u(n,"copy_all")}</option>
              <option value="weekdays">${u(n,"copy_weekdays")}</option>
              <option value="weekend">${u(n,"copy_weekend")}</option>
              ${r.map((S,M)=>M===c?v:g`<option value=${String(M+1)}>${S}</option>`)}
            </select>
          </div>
          ${R?g`<div class="error" role="alert">${u(n,R)}</div>`:null}
          ${this._results[h]?g`<div class=${this._results[h].error?"error":"secondary"}>${this._results[h].text}</div>`:null}
        </div>`})}
      ${l?g`<p class="secondary">
              ${u(n,a.length===1?"cost_one":"cost",{days:a.length,writes:a.length*3,used:l.used??"?",max:l.max??"?"})}
            </p>
            ${l.on?null:g`<p class="error">
                  ${u(n,"switch_off_hint")}
                  <button
                    class="link"
                    type="button"
                    @click=${()=>this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:l.entity_id},bubbles:!0,composed:!0}))}
                  >
                    ${u(n,"open_switch")}
                  </button>
                </p>`}`:g`<p class="error">${u(n,"card_no_switch")}</p>`}
      <div class="actions">
        <button class="link" ?disabled=${this._busy} @click=${()=>{this._draft=void 0,this._results={}}}>
          ${u(n,"discard")}
        </button>
        <button class="primary" ?disabled=${this._busy||_||!a.length||!l?.on}
          @click=${()=>this._write(e,t)}>${u(n,"write_days")}</button>
      </div>`}};Oe.properties={hass:{attribute:!1},_config:{state:!0},_draft:{state:!0},_results:{state:!0},_busy:{state:!0},_dragPreview:{state:!0},_dragError:{state:!0}},Oe.styles=q`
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
  `;function un(s){let[e,t]=s.split(":").map(Number);return e*60+(t||0)}var Pe=class extends N{setConfig(e){this._config=e}_change(e){this._config={...this._config,...e},this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this._config},bubbles:!0,composed:!0}))}render(){let e=O(this.hass?.language),t=this.hass?_n(this.hass):[],n=this._config??{type:`custom:${ye}`};return g`<div class="editor">
      <label
        >${u(e,"card_editor_entity")}
        <select @change=${r=>this._change({entity:r.target.value})}>
          <option value="" ?selected=${!n.entity}>…</option>
          ${t.map(r=>g`<option value=${r} ?selected=${r===n.entity}>
            ${this.hass.states[r].attributes.friendly_name??r}
          </option>`)}
        </select>
      </label>
      <p class="hint">${u(e,"card_editor_hint")}</p>
      <label
        >${u(e,"card_editor_title")}
        <input type="text" .value=${n.title??""}
          @input=${r=>this._change({title:r.target.value||void 0})} />
      </label>
      <label class="check"
        ><input type="checkbox" .checked=${n.today!==!1}
          @change=${r=>this._change({today:r.target.checked})} />
        ${u(e,"card_editor_today")}</label
      >
    </div>`}};Pe.properties={hass:{attribute:!1},_config:{state:!0}},Pe.styles=q`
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
  `;U(ye,Oe);U(cn,Pe);var tt=window;tt.customCards=tt.customCards??[];if(!tt.customCards.some(s=>s.type===ye)){let s=O(navigator.language);tt.customCards.push({type:ye,name:u(s,"card_name"),description:u(s,"card_description")})}export{Oe as WeishauptProgramCard,Pe as WeishauptProgramCardEditor};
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
