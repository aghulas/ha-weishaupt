var tt=globalThis,nt=tt.ShadowRoot&&(tt.ShadyCSS===void 0||tt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,vt=Symbol(),fn=new WeakMap,je=class{constructor(r,e,t){if(this._$cssResult$=!0,t!==vt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=r,this.t=e}get styleSheet(){let r=this.o,e=this.t;if(nt&&r===void 0){let t=e!==void 0&&e.length===1;t&&(r=fn.get(e)),r===void 0&&((this.o=r=new CSSStyleSheet).replaceSync(this.cssText),t&&fn.set(e,r))}return r}toString(){return this.cssText}},Ce=s=>new je(typeof s=="string"?s:s+"",void 0,vt),De=(s,...r)=>{let e=s.length===1?s[0]:r.reduce((t,n,i)=>t+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+s[i+1],s[0]);return new je(e,s,vt)},mn=(s,r)=>{if(nt)s.adoptedStyleSheets=r.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of r){let t=document.createElement("style"),n=tt.litNonce;n!==void 0&&t.setAttribute("nonce",n),t.textContent=e.cssText,s.appendChild(t)}},wt=nt?s=>s:s=>s instanceof CSSStyleSheet?(r=>{let e="";for(let t of r.cssRules)e+=t.cssText;return Ce(e)})(s):s;var{is:vs,defineProperty:ws,getOwnPropertyDescriptor:ys,getOwnPropertyNames:$s,getOwnPropertySymbols:ks,getPrototypeOf:xs}=Object,rt=globalThis,bn=rt.trustedTypes,Ss=bn?bn.emptyScript:"",Rs=rt.reactiveElementPolyfillSupport,Me=(s,r)=>s,yt={toAttribute(s,r){switch(r){case Boolean:s=s?Ss:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,r){let e=s;switch(r){case Boolean:e=s!==null;break;case Number:e=s===null?null:Number(s);break;case Object:case Array:try{e=JSON.parse(s)}catch{e=null}}return e}},wn=(s,r)=>!vs(s,r),vn={attribute:!0,type:String,converter:yt,reflect:!1,useDefault:!1,hasChanged:wn};Symbol.metadata??=Symbol("metadata"),rt.litPropertyMetadata??=new WeakMap;var ie=class extends HTMLElement{static addInitializer(r){this._$Ei(),(this.l??=[]).push(r)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(r,e=vn){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(r)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(r,e),!e.noAccessor){let t=Symbol(),n=this.getPropertyDescriptor(r,t,e);n!==void 0&&ws(this.prototype,r,n)}}static getPropertyDescriptor(r,e,t){let{get:n,set:i}=ys(this.prototype,r)??{get(){return this[e]},set(o){this[e]=o}};return{get:n,set(o){let l=n?.call(this);i?.call(this,o),this.requestUpdate(r,l,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(r){return this.elementProperties.get(r)??vn}static _$Ei(){if(this.hasOwnProperty(Me("elementProperties")))return;let r=xs(this);r.finalize(),r.l!==void 0&&(this.l=[...r.l]),this.elementProperties=new Map(r.elementProperties)}static finalize(){if(this.hasOwnProperty(Me("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Me("properties"))){let e=this.properties,t=[...$s(e),...ks(e)];for(let n of t)this.createProperty(n,e[n])}let r=this[Symbol.metadata];if(r!==null){let e=litPropertyMetadata.get(r);if(e!==void 0)for(let[t,n]of e)this.elementProperties.set(t,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(r){let e=[];if(Array.isArray(r)){let t=new Set(r.flat(1/0).reverse());for(let n of t)e.unshift(wt(n))}else r!==void 0&&e.push(wt(r));return e}static _$Eu(r,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof r=="string"?r.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(r=>this.enableUpdating=r),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(r=>r(this))}addController(r){(this._$EO??=new Set).add(r),this.renderRoot!==void 0&&this.isConnected&&r.hostConnected?.()}removeController(r){this._$EO?.delete(r)}_$E_(){let r=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(r.set(t,this[t]),delete this[t]);r.size>0&&(this._$Ep=r)}createRenderRoot(){let r=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return mn(r,this.constructor.elementStyles),r}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(r=>r.hostConnected?.())}enableUpdating(r){}disconnectedCallback(){this._$EO?.forEach(r=>r.hostDisconnected?.())}attributeChangedCallback(r,e,t){this._$AK(r,t)}_$ET(r,e){let t=this.constructor.elementProperties.get(r),n=this.constructor._$Eu(r,t);if(n!==void 0&&t.reflect===!0){let i=(t.converter?.toAttribute!==void 0?t.converter:yt).toAttribute(e,t.type);this._$Em=r,i==null?this.removeAttribute(n):this.setAttribute(n,i),this._$Em=null}}_$AK(r,e){let t=this.constructor,n=t._$Eh.get(r);if(n!==void 0&&this._$Em!==n){let i=t.getPropertyOptions(n),o=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:yt;this._$Em=n;let l=o.fromAttribute(e,i.type);this[n]=l??this._$Ej?.get(n)??l,this._$Em=null}}requestUpdate(r,e,t,n=!1,i){if(r!==void 0){let o=this.constructor;if(n===!1&&(i=this[r]),t??=o.getPropertyOptions(r),!((t.hasChanged??wn)(i,e)||t.useDefault&&t.reflect&&i===this._$Ej?.get(r)&&!this.hasAttribute(o._$Eu(r,t))))return;this.C(r,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(r,e,{useDefault:t,reflect:n,wrapped:i},o){t&&!(this._$Ej??=new Map).has(r)&&(this._$Ej.set(r,o??e??this[r]),i!==!0||o!==void 0)||(this._$AL.has(r)||(this.hasUpdated||t||(e=void 0),this._$AL.set(r,e)),n===!0&&this._$Em!==r&&(this._$Eq??=new Set).add(r))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let r=this.scheduleUpdate();return r!=null&&await r,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,i]of this._$Ep)this[n]=i;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[n,i]of t){let{wrapped:o}=i,l=this[n];o!==!0||this._$AL.has(n)||l===void 0||this.C(n,void 0,i,l)}}let r=!1,e=this._$AL;try{r=this.shouldUpdate(e),r?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw r=!1,this._$EM(),t}r&&this._$AE(e)}willUpdate(r){}_$AE(r){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(r)),this.updated(r)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(r){return!0}update(r){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(r){}firstUpdated(r){}};ie.elementStyles=[],ie.shadowRootOptions={mode:"open"},ie[Me("elementProperties")]=new Map,ie[Me("finalized")]=new Map,Rs?.({ReactiveElement:ie}),(rt.reactiveElementVersions??=[]).push("2.1.2");var At=globalThis,yn=s=>s,st=At.trustedTypes,$n=st?st.createPolicy("lit-html",{createHTML:s=>s}):void 0,An="$lit$",ue=`lit$${Math.random().toFixed(9).slice(2)}$`,En="?"+ue,Ts=`<${En}>`,fe=document,He=()=>fe.createComment(""),Ne=s=>s===null||typeof s!="object"&&typeof s!="function",Et=Array.isArray,As=s=>Et(s)||typeof s?.[Symbol.iterator]=="function",$t=`[ 	
\f\r]`,Pe=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,kn=/-->/g,xn=/>/g,_e=RegExp(`>|${$t}(?:([^\\s"'>=/]+)(${$t}*=${$t}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Sn=/'/g,Rn=/"/g,zn=/^(?:script|style|textarea|title)$/i,zt=s=>(r,...e)=>({_$litType$:s,strings:r,values:e}),u=zt(1),M=zt(2),ci=zt(3),me=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),Tn=new WeakMap,ge=fe.createTreeWalker(fe,129);function jn(s,r){if(!Et(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return $n!==void 0?$n.createHTML(r):r}var Es=(s,r)=>{let e=s.length-1,t=[],n,i=r===2?"<svg>":r===3?"<math>":"",o=Pe;for(let l=0;l<e;l++){let c=s[l],d,h,g=-1,_=0;for(;_<c.length&&(o.lastIndex=_,h=o.exec(c),h!==null);)_=o.lastIndex,o===Pe?h[1]==="!--"?o=kn:h[1]!==void 0?o=xn:h[2]!==void 0?(zn.test(h[2])&&(n=RegExp("</"+h[2],"g")),o=_e):h[3]!==void 0&&(o=_e):o===_e?h[0]===">"?(o=n??Pe,g=-1):h[1]===void 0?g=-2:(g=o.lastIndex-h[2].length,d=h[1],o=h[3]===void 0?_e:h[3]==='"'?Rn:Sn):o===Rn||o===Sn?o=_e:o===kn||o===xn?o=Pe:(o=_e,n=void 0);let b=o===_e&&s[l+1].startsWith("/>")?" ":"";i+=o===Pe?c+Ts:g>=0?(t.push(d),c.slice(0,g)+An+c.slice(g)+ue+b):c+ue+(g===-2?l:b)}return[jn(s,i+(s[e]||"<?>")+(r===2?"</svg>":r===3?"</math>":"")),t]},Le=class s{constructor({strings:r,_$litType$:e},t){let n;this.parts=[];let i=0,o=0,l=r.length-1,c=this.parts,[d,h]=Es(r,e);if(this.el=s.createElement(d,t),ge.currentNode=this.el.content,e===2||e===3){let g=this.el.content.firstChild;g.replaceWith(...g.childNodes)}for(;(n=ge.nextNode())!==null&&c.length<l;){if(n.nodeType===1){if(n.hasAttributes())for(let g of n.getAttributeNames())if(g.endsWith(An)){let _=h[o++],b=n.getAttribute(g).split(ue),w=/([.?@])?(.*)/.exec(_);c.push({type:1,index:i,name:w[2],strings:b,ctor:w[1]==="."?xt:w[1]==="?"?St:w[1]==="@"?Rt:ke}),n.removeAttribute(g)}else g.startsWith(ue)&&(c.push({type:6,index:i}),n.removeAttribute(g));if(zn.test(n.tagName)){let g=n.textContent.split(ue),_=g.length-1;if(_>0){n.textContent=st?st.emptyScript:"";for(let b=0;b<_;b++)n.append(g[b],He()),ge.nextNode(),c.push({type:2,index:++i});n.append(g[_],He())}}}else if(n.nodeType===8)if(n.data===En)c.push({type:2,index:i});else{let g=-1;for(;(g=n.data.indexOf(ue,g+1))!==-1;)c.push({type:7,index:i}),g+=ue.length-1}i++}}static createElement(r,e){let t=fe.createElement("template");return t.innerHTML=r,t}};function $e(s,r,e=s,t){if(r===me)return r;let n=t!==void 0?e._$Co?.[t]:e._$Cl,i=Ne(r)?void 0:r._$litDirective$;return n?.constructor!==i&&(n?._$AO?.(!1),i===void 0?n=void 0:(n=new i(s),n._$AT(s,e,t)),t!==void 0?(e._$Co??=[])[t]=n:e._$Cl=n),n!==void 0&&(r=$e(s,n._$AS(s,r.values),n,t)),r}var kt=class{constructor(r,e){this._$AV=[],this._$AN=void 0,this._$AD=r,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(r){let{el:{content:e},parts:t}=this._$AD,n=(r?.creationScope??fe).importNode(e,!0);ge.currentNode=n;let i=ge.nextNode(),o=0,l=0,c=t[0];for(;c!==void 0;){if(o===c.index){let d;c.type===2?d=new Oe(i,i.nextSibling,this,r):c.type===1?d=new c.ctor(i,c.name,c.strings,this,r):c.type===6&&(d=new Tt(i,this,r)),this._$AV.push(d),c=t[++l]}o!==c?.index&&(i=ge.nextNode(),o++)}return ge.currentNode=fe,n}p(r){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(r,t,e),e+=t.strings.length-2):t._$AI(r[e])),e++}},Oe=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(r,e,t,n){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=r,this._$AB=e,this._$AM=t,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let r=this._$AA.parentNode,e=this._$AM;return e!==void 0&&r?.nodeType===11&&(r=e.parentNode),r}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(r,e=this){r=$e(this,r,e),Ne(r)?r===p||r==null||r===""?(this._$AH!==p&&this._$AR(),this._$AH=p):r!==this._$AH&&r!==me&&this._(r):r._$litType$!==void 0?this.$(r):r.nodeType!==void 0?this.T(r):As(r)?this.k(r):this._(r)}O(r){return this._$AA.parentNode.insertBefore(r,this._$AB)}T(r){this._$AH!==r&&(this._$AR(),this._$AH=this.O(r))}_(r){this._$AH!==p&&Ne(this._$AH)?this._$AA.nextSibling.data=r:this.T(fe.createTextNode(r)),this._$AH=r}$(r){let{values:e,_$litType$:t}=r,n=typeof t=="number"?this._$AC(r):(t.el===void 0&&(t.el=Le.createElement(jn(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===n)this._$AH.p(e);else{let i=new kt(n,this),o=i.u(this.options);i.p(e),this.T(o),this._$AH=i}}_$AC(r){let e=Tn.get(r.strings);return e===void 0&&Tn.set(r.strings,e=new Le(r)),e}k(r){Et(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,n=0;for(let i of r)n===e.length?e.push(t=new s(this.O(He()),this.O(He()),this,this.options)):t=e[n],t._$AI(i),n++;n<e.length&&(this._$AR(t&&t._$AB.nextSibling,n),e.length=n)}_$AR(r=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);r!==this._$AB;){let t=yn(r).nextSibling;yn(r).remove(),r=t}}setConnected(r){this._$AM===void 0&&(this._$Cv=r,this._$AP?.(r))}},ke=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(r,e,t,n,i){this.type=1,this._$AH=p,this._$AN=void 0,this.element=r,this.name=e,this._$AM=n,this.options=i,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=p}_$AI(r,e=this,t,n){let i=this.strings,o=!1;if(i===void 0)r=$e(this,r,e,0),o=!Ne(r)||r!==this._$AH&&r!==me,o&&(this._$AH=r);else{let l=r,c,d;for(r=i[0],c=0;c<i.length-1;c++)d=$e(this,l[t+c],e,c),d===me&&(d=this._$AH[c]),o||=!Ne(d)||d!==this._$AH[c],d===p?r=p:r!==p&&(r+=(d??"")+i[c+1]),this._$AH[c]=d}o&&!n&&this.j(r)}j(r){r===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,r??"")}},xt=class extends ke{constructor(){super(...arguments),this.type=3}j(r){this.element[this.name]=r===p?void 0:r}},St=class extends ke{constructor(){super(...arguments),this.type=4}j(r){this.element.toggleAttribute(this.name,!!r&&r!==p)}},Rt=class extends ke{constructor(r,e,t,n,i){super(r,e,t,n,i),this.type=5}_$AI(r,e=this){if((r=$e(this,r,e,0)??p)===me)return;let t=this._$AH,n=r===p&&t!==p||r.capture!==t.capture||r.once!==t.once||r.passive!==t.passive,i=r!==p&&(t===p||n);n&&this.element.removeEventListener(this.name,this,t),i&&this.element.addEventListener(this.name,this,r),this._$AH=r}handleEvent(r){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,r):this._$AH.handleEvent(r)}},Tt=class{constructor(r,e,t){this.element=r,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(r){$e(this,r)}};var zs=At.litHtmlPolyfillSupport;zs?.(Le,Oe),(At.litHtmlVersions??=[]).push("3.3.3");var Cn=(s,r,e)=>{let t=e?.renderBefore??r,n=t._$litPart$;if(n===void 0){let i=e?.renderBefore??null;t._$litPart$=n=new Oe(r.insertBefore(He(),i),i,void 0,e??{})}return n._$AI(s),n};var jt=globalThis,ne=class extends ie{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let r=super.createRenderRoot();return this.renderOptions.renderBefore??=r.firstChild,r}update(r){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(r),this._$Do=Cn(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return me}};ne._$litElement$=!0,ne.finalized=!0,jt.litElementHydrateSupport?.({LitElement:ne});var js=jt.litElementPolyfillSupport;js?.({LitElement:ne});(jt.litElementVersions??=[]).push("4.2.2");var oe={en:{title:"Weishaupt",menu:"Menu",installation:"Installation",devices:"Devices",more_actions:"More actions",nav_boilers:"Boilers",nav_circuits:"Heating circuits",nav_installation:"Installation",nav_fault_one:"1 fault",nav_faults:"{n} faults",definitions:"Definitions",programs:"Weekly programs",loading:"Loading\u2026",no_installation:"No Weishaupt installation is loaded.",unavailable:"ebusd does not answer: the values shown are the last ones read.",bridge_offline:"The Weishaupt2MQTT bridge is offline: the values shown are the last ones received.",broker_unavailable:"Home Assistant is not connected to the MQTT broker: the values shown are the last ones received.",value:"Value",name:"Name",age:"Read",range:"Range",write:"Write",entity:"Entity",open:"Open",comfort:"comfort",regulation:"regulation",read_only:"read only",not_loaded:"not available: see Definitions",not_listened:"not read",rows_unread:"{n} values not read",waiting:"waiting for the first reading",not_available:"not available",seconds_ago:"{n} s ago",minutes_ago:"{n} min ago",hours_ago:"{n} h ago",days_ago:"{n} d ago",passive:"sent by the device",experimental:"experimental: meaning not verified",clock_offset:"Clock master",clock_line:"{label}: {text}",clock_ahead:"{n} s ahead",clock_behind:"{n} s behind",clock_on_time:"on time",software:"Software",hardware:"Hardware",address:"Bus address",in_use:"In use",source_bundled:"shipped with the integration",source_file:"file beside the configuration: {file}",refused:"Files not used",mismatches:"Differences with ebusd",named_from_metadata:"Entities named from the definitions",not_named:"Entities waiting for a name",messages:"Messages",usable:"{usable} of {messages} loaded by ebusd as described",writes:"Writes",writes_off:"disabled in the options",switch_on:"switch on",switch_off:"switch off",capability:"run-time checksum: {value}",cap_present:"present",cap_absent:"absent",cap_unknown:"unknown",cap_not_checked:"not checked",mode_follow:"follows the running ebusd ({n} known)",mode_pinned:"pinned ({n} known)",per_hour:"{n} of {max} this hour",ebusd:"ebusd",unknown_addresses:"Addresses answering that no definition knows",none:"none",day_unread:"not read yet",day_none:"no range",editable:"can be changed",not_editable:"read only: not proven writable on this device",module_here:"A heating module answers at this address, not a room unit: nothing is written here. Make the change on the heating circuit of the module.",module_not_editable:"read only: a heating module answers here",boiler_never_written:"not written: a setting of a boiler",boiler:"Boiler setting",boiler_writes_disabled:"boiler writes are off in the bridge",boiler_writes_blocked:"the bridge writes to no boiler: see Settings \u2192 Repairs",boiler_note:"Setting of the boiler, a write not tried on a real one by this project: the bridge writes it only while the burner is off (refused otherwise) and checks it, about three minutes. You confirm the change first.",writing_boiler:"Writing to the boiler: about three minutes. You can leave this page; the journal shows the result.",confirm_boiler:"Write to the boiler",module_reason:"a heating module answers at this address, not a room unit",not_read_program:"not available: see Definitions",program_not_listened:"read once: follow it to keep it up to date",write_hint:"Change writes a new value, once the writes switch is on. Comfort: written at once; regulation: after a confirmation.",description:"Description",no_sensor:"no sensor",setting_off:"off",kept:"kept from before the reload, read again soon",through:"through {circuit}",read_now:"Read now",read_program:"Read ({s} s)",read_cost:"about {s} s, read once",read_queued:"{n} requests queued; the grid fills in as they are answered",readable:"{usable} of {readable} readable messages loaded by ebusd as described",not_usable:"Messages not read",reason_write_only:"write only",reason_device_absent:"device not on the bus",absent_circuit:"{circuit}: {n} messages, device not on the bus",reason_mismatch:"not loaded as described",reason_superseded:"decoded by the device's own message",reason_not_established:"manager and boiler on one bus: not established",reason_experimental:"experimental read: only when the bridge's experimental reads are on",reason_other:"not read",disabled:"disabled",reloading:"The integration was reloaded: loading again\u2026",read_only_settings:"Settings left read-only",edit:"Change",write_now:"Write",cancel:"Cancel",confirm:"Write to the controller",confirm_clock:"Send the time",confirm_title:"Confirm: {setting} \u2014 {device}",current:"Current value",new_value:"New value",allowed:"Allowed",path:"Written to bus address {address}, register {register}, from source address {source} ({source_text}). Read back right after.",path_short:"bus address {address}, register {register}, from {source}",technical:"Technical details",regulation_note:"This setting changes how the heating is regulated: it is written after your confirmation.",comfort_note:"Comfort setting: written at once and read back.",writing:"Writing\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Not written: {message}",not_offered_writes_disabled:"writes are not enabled in the options",not_offered:"not offered on this installation: {reason}",not_offered_here:"not offered on this installation",switch_off_hint:"The writes switch is off: turn it on to write.",edit_days:"Edit",write_days:"Write the changed days",discard:"Discard changes",leave_unwritten:"Changes not written will be lost: {programs}. Leave anyway?",copy_to:"Copy to",copy:"Copy",cost:"{days} days changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",cost_one:"1 day changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",interrupted:"no answer from Home Assistant (connection interrupted): the write may or may not have been sent; check the value read back",drag_hint:"Type the ranges, or drag on the bar to add one in quarters of an hour; a click on a range removes it.",day_format:"use HH:MM-HH:MM, up to three ranges, or -",day_quarter:"times must be quarters of an hour, from 00:00 to 24:00",day_order:"a range must end after it starts",day_too_many:"at most three ranges",day_overlap:"ranges must not overlap",set_clock:"Set the clock",options:"Options",clock_confirm:"Will send Home Assistant's time at second 00 of the minute ({send_at}), to bus address fe from source address 31. If less than about {lead} s are left when you confirm, the minute after is used. If the bus is not free within {late} s of second 00, nothing is sent.",clock_sent:"Sent {requested} ({frame}): {result}",clock_current:"Clock master now: {current}",col_device:"Device",col_menu:"Menu",col_label:"Setting",col_value:"Value",col_unit:"Unit",col_range:"Range (step) or choices",col_writable:"Writable",col_code:"Vendor code",col_scheme:"Code scheme",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Sort by vendor code",report_codes:"Vendor codes: {schemes}.",report:"Printable report",export_csv:"Export CSV",report_title:"Settings of the installation",report_subtitle:"{date} \xB7 definitions {version} \xB7 read by the Weishaupt integration of Home Assistant",report_no_factory:"Factory values: the definitions do not carry them yet. An empty value was not read when the report was made.",report_blocked:"The browser blocked the report window: allow pop-ups for Home Assistant and try again.",faults:"Faults",fault_history:"Fault history",fault_counters:"Fault counters",fault_log:"Fault log of the system manager (selected entry)",fault_code:"Code",fault_text:"Text",fault_slot:"Slot",fault_values:"Values stored with it",fault_number:"Fault",fault_count:"Count",fault_none:"no fault stored",fault_unordered:"Order unknown: the pointer to the last entry is not read.",fault_no_time:"The boiler stores no time with an entry.",fault_log_fields:"Entry {id}: code {code}, type {type}, origin {device}, {time}",fault_log_hint:"The operating unit of the system manager selects the entry shown; selecting another one is a write, which the panel does not do.",faults_unread:"{n} of these values are not read yet.",faults_read_once:"Read once: not kept up to date.",read_nothing:"Nothing to read: these values are already followed or on their way.",card_name:"Weishaupt weekly program",card_description:"The week grid of one weekly program of a Weishaupt controller.",card_no_entity:"Choose a program sensor of the Weishaupt integration in the card's settings.",card_missing:"{entity} does not exist, or is disabled: enable it in Settings \u2192 Entities (program sensors are created disabled).",card_unavailable:"{entity} is unavailable: ebusd or the controller does not answer.",card_unread:"not read yet",card_editor_entity:"Program sensor",card_editor_title:"Title (optional)",card_editor_today:"Mark today",card_editor_hint:"Program sensors are created disabled: a program not listed here is enabled in Settings \u2192 Entities.",card_edit:"Edit",card_edited_on:"Read from the store of {device}: change this program there.",edited_on_program:"Read from the store of {device}: change {program} of {device}; a change sent here would be acknowledged and lost.",edited_on_setting:"kept by {device}: changed there",stored_only_badge:"stored only",stored_only_note:"Stored in this device only: not followed by the installation (hot water follows the system manager).",card_type_hint:"Type up to three ranges a day, HH:MM-HH:MM, or - for none; only changed days are written.",card_edit_admin:"Days are changed by administrators, here or in the Weishaupt panel.",card_not_writable:"This program is not proven writable on its device: read only.",card_writing_day:"{day}: writing\u2026",card_written_day:"{day}: written and read back",card_failed_day:"{day}: not written: {message}",card_no_switch:"Writes are not enabled in the options of the integration.",read_queued_one:"1 reading requested (about {s} s).",read_queued_n:"{n} readings requested (about {s} s).",read_after_first_pass:"They come after the first pass that follows a start: {n} reads still due, {wait}.",read_after_queue:"They come after {n} reads already due, {wait}.",about_s:"about {n} s",about_min:"about {n} min",read_scope_menu:"Read this menu once",read_scope_device:"Read this device once",read_scope_all:"Read everything once",read_scope_hint:"Reads the values that are not followed once, after those read regularly.",read_price_one:"1 reading, {time}.",read_price_n:"{n} readings, {time}.",read_start:"Start",read_stop:"Stop",dismiss:"Close",job_running:"Reading: {done} of {total} asked, {read} with a value.",job_done:"Read once: {read} of {total} with a value. Not kept up to date: follow a row to keep it.",job_stopped:"Stopped: {done} of {total} asked, {stopped} withdrawn.",job_reload:"The integration reloaded: the reads not yet asked were dropped.",bridge_scope_hint:"Reads all these values now, followed or not, one after another.",bridge_job_done:"Read now by the bridge: {read} of {total} with a value.",bridge_no_answer:"The bridge did not answer in time for {n} of them.",bridge_not_read:"Not read by the bridge:",bridge_unexplained:"{n} not read: this bridge does not say why (weishaupt2mqtt before 0.2.0).",bridge_reason_read_failed:"no valid value from the device",bridge_reason_unknown_message:"not a message of the bridge's definitions",bridge_reason_invalid_payload:"not a message name the bridge takes",read_once:"read once",follow:"Follow",follow_all:"Follow all",follow_none:"Follow none",follow_blocked:"disabled by its device",follow_pending:"{n} changes to apply: {enable} to follow, {disable} to stop following.",follow_reload:"Home Assistant reloads the integration about {s} s later: the panel reloads too, and reads under way stop.",follow_defaults_off:"{n} of them are followed by default (live values, states, counters): disabled, they are no longer read, their history stops, and dashboards or automations that use them no longer find them.",follow_apply:"Apply",follow_discard:"Discard",follow_done:"{enabled} enabled, {disabled} disabled.",follow_reload_soon:"Home Assistant reloads the integration in about {s} s.",follow_refused:"{n} not changed: disabled by their device or config entry, or not this integration's.",writes_pill_on:"Writes: on ({n}/{max})",writes_pill_off:"Writes: locked",open_switch:"Open writes switch",items_count:"{n} items",items_count_one:"1 item",fault_hide_zero:"Hide zero counters ({n})",fault_all_zero:"All read counters are at 0.",copy_all:"every day",copy_weekdays:"Monday \u2013 Friday",copy_weekend:"Saturday, Sunday",search_placeholder:"Search settings, sensors, codes, keys\u2026",search:"Search",search_clear:"Clear",filter_all:"All",filter_writable:"Writable",filter_followed:"Followed",filter_unread:"Unread",search_results:"{n} matching rows",search_results_one:"1 matching row",search_empty:"No row matches this search.",bar_remove_hint:"{range} \u2014 click to remove",clear_day:"Clear",follow_details:"Show details ({n})",overview:"Overview",ov_title:"Installation overview",ov_boiler:"Boiler {n}",ov_oil_boiler:"Oil boiler",ov_system:"System",ov_running:"running",ov_stopped:"off",ov_running_of:"{n} of {total} running",ov_silent:"({n} not read)",ov_outside:"Outside",ov_flow:"Flow",ov_set:"setpoint {value}",ov_state:"State",ov_output:"Output",ov_room_temp:"Room",ov_flow_set:"Flow setpoint",ov_pump:"Pump",ov_hot_water:"Hot water",ov_circuit:"Heating circuit",ov_room:"Room unit",ov_empty:"Nothing to show yet: open a device and tick Follow on the values to see here.",ov_faults:"Faults pending",ov_fault_unknown:"Not known: no value that tells a fault is read at the moment.",ov_fault_bit:"fault reported",ov_fault_code:"fault {code}",ov_faults_last:"(last known: {n})",ov_last_faults:"Last known faults",ov_last_faults_note:"They may be over: received before the connection was lost.",fault_banner:"Fault on {device}: {fault}",fault_banner_more:"and {n} more",fault_banner_open:"Fault tables",fault_banner_value:"Show the value",inst_card_name:"Weishaupt installation",inst_card_description:"The boilers, the system, hot water, circuits and faults pending at a glance, read only.",inst_card_empty:"No value of the Weishaupt integration is shown: its entities are disabled or not loaded.",inst_card_gone:"The installation chosen for this card no longer exists: choose another one in the card's editor.",inst_card_unavailable:"The installation does not answer at the moment: its values come back by themselves.",inst_card_sections:"Boxes shown",inst_card_every:"All installations",inst_card_faults:"Faults pending",flow_card_name:"Weishaupt flow chart",flow_card_description:"The installation as a hydraulic diagram with its live values on it: boilers, separation, circuits, hot water. Read only.",flow_card_editor_note:"The drawing is worked out from the devices and sensors the installation has. What the bus cannot tell is said below; it changes the drawing only, nothing is sent to the installation.",flow_boilers:"Boilers:",flow_supply:"flow",flow_return:"return",flow_primary:"primary",flow_secondary:"secondary",flow_plate_exchanger:"Plate heat exchanger",flow_low_loss_header:"Low-loss header",flow_circuit:"Circuit {n}",flow_direct:"direct",flow_mixed:"mixing valve",flow_valve_opening:"valve opening",flow_valve_closing:"valve closing",flow_valve_idle:"valve idle",flow_legend_idle:"not running: faded",flow_circulation:"Circulation",flow_none:"None",flow_ed_corrected:"set by hand",flow_ed_separation:"Hydraulic separation",flow_ed_detected:"Detected: {value}",flow_ed_circuits:"Circuits and hot water",flow_ed_name:"Name",flow_ed_emitter:"Heats",flow_emitter_unknown:"Not said",flow_emitter_radiator:"Radiators",flow_emitter_floor:"Underfloor heating",flow_ed_hidden:"Do not draw (not connected)",flow_ed_outputs:"Other outputs of the system manager",flow_ed_outputs_note:"The bus tells what an output is set to, not what is wired to it: an output is drawn once its place is given.",flow_ed_set_to:"Set to: {value}",flow_ed_place:"Place",flow_place_none:"Not drawn",flow_place_boilers_flow:"Boilers' side, flow",flow_place_boilers_return:"Boilers' side, return",flow_place_circuits_flow:"Circuits' side, flow",flow_place_circuits_return:"Circuits' side, return",flow_place_hot_water:"Hot-water circulation",journal:"Write journal",journal_hint:"Each change asked from Home Assistant, kept across restarts (the newest {n}).",journal_empty:"No change written yet.",journal_time:"Time",journal_user:"User",journal_what:"Setting",journal_change:"Before \u2192 after",journal_read_back:"Read back",journal_result:"Result",journal_frames:"Frames",journal_refresh:"Refresh",copy_program:"Copy to another program",copy_program_to:"Copy this week to",copy_before:"Now",copy_after:"After the copy",copy_same:"unchanged",copy_nothing:"The two programs are already the same: nothing to write.",copy_over_limit:"This copy may need {writes} writes and {left} of {max} are left this hour: nothing is written. Try again later, or copy fewer days by editing the program.",copy_write:"Write {n} days",copy_write_one:"Write 1 day",snapshots:"Settings snapshots",logger:"Data logger",logger_intro:"The values of a device over time, from Home Assistant's history. They are read every 5 minutes by default: this shows trends, not an ignition sequence.",logger_device:"Device",logger_presets:"Presets",preset_gas_boiler:"Gas boiler",preset_oil_boiler:"Oil boiler WTC-OB",preset_heating_circuit:"Heating circuit",logger_series:"Values",logger_onoff:"On / off",logger_clear:"None",logger_period:"Period",logger_1h:"1 h",logger_6h:"6 h",logger_24h:"24 h",logger_7d:"7 days",logger_custom:"Custom",logger_from:"From",logger_to:"To",logger_custom_invalid:"Choose a start and an end after it.",logger_refresh:"Refresh",logger_csv:"Export CSV",logger_choose:"Choose a preset or some values to plot.",logger_no_channels:"No device has a followed sensor with a history yet: follow some in the device tables.",logger_no_recorder:"Home Assistant's history does not answer (no recorder?): there is nothing to plot.",logger_no_data:"No history in this period for: {names}.",logger_gap:"no data",logger_hourly:"Over more than two days, numbers are the hourly means of Home Assistant's long-term statistics where it keeps them; on/off states and sensors without statistics come from the history.",logger_hide_hint:"Click a value in the legend to hide or show it.",logger_time:"Time",logger_onoff_unit:"on = 1",logger_hourly_mean:"hourly mean",logger_on:"on",logger_off:"off",snapshots_hint:"A snapshot keeps the settings as read now ({read} of {total} read), to compare them later with the installation or another snapshot. A setting not read is not in it: read the devices once first for a complete snapshot.",snapshot_name:"Name",snapshot_take:"Take a snapshot of {n} settings",snapshots_empty:"No snapshot yet.",snapshot_count:"Settings",snapshot_actions:"Actions",snapshot_compare:"Compare",snapshot_delete:"Delete",snapshot_delete_confirm:"Delete for good",snapshot_comparing:"{name} compared with",snapshot_with:"Compared with",snapshot_now:"now",snapshot_now_column:"Now",snapshot_now_hint:"Now: the values the panel has read, as shown in its tables.",snapshot_differences:"{n} settings differ.",snapshot_differences_one:"1 setting differs.",snapshot_same:"No setting differs among those read in both.",snapshot_absent:"not in it",snapshot_too_many:"{max} snapshots are kept: delete one before taking another.",snapshot_not_found:"This snapshot no longer exists: it was deleted meanwhile.",spark_title:"Last 24 hours: {min} to {max}. Open the history.",curve_status_proposed:"proposed",curve_status_accepted:"accepted",curve_slope_chart:"Slope {slope} is outside the slopes the bus established ({low} to {high}): this curve rests on the vendor's chart.",curve_slope_beyond_chart:"Slope {slope} is outside the slopes the bus established ({low} to {high}) and outside those the vendor's chart draws ({chartLow} to {chartHigh}): only the range of outside temperatures the bus read is drawn, with the formula carried over (dotted).",curve_preview_of:"Preview: {name}",curve_title:"Heating curve",curve_intro:"Flow setpoint against the mixed outside temperature, from the formula the definitions give ({status}). The formula is empirical: compare it with what the unit publishes.",curve_established:"established by readings of the bus",curve_chart_only:"from the vendor's chart only",curve_now:"Now",curve_point:"Now: {outside} outside, the unit publishes {published}.",curve_gap:"The formula gives {computed} at the room setpoint in force ({room}), {difference} K from what the unit publishes.",curve_agrees:"The formula gives {computed}: within 0.5 K of what the unit publishes.",curve_missing:"Not read yet: {inputs}.",curve_none:"No part of this curve is covered by the formula's ranges (slope {slope}): nothing is drawn.",curve_preview_line:"Preview, nothing written: at {outside} outside the formula gives {before} now and {after} with this value.",curve_preview_drawn:"The preview is drawn in the heating curve above.",curve_step:"Across slope 10 the vendor's chart shows a step of about 7 K; whether the unit makes it is not established.",curve_not_clamped:"Not limited to the flow minimum (dotted line): the unit publishes setpoints under it.",curve_assumed:"assumed: the formula carried over, neither read on the bus nor in the vendor's chart",curve_unestablished_area:"hatched: not established (see below)",curve_ne_title:"What the formula does not establish ({n})",curve_ne_x_beyond_established:"Outside temperatures beyond those read on the bus: the dashed parts follow the vendor's chart, read at about \xB11 K.",curve_ne_slope_scaling:"Gradients other than {low} to {high}: how the curve changes with the gradient rests on the vendor's chart, so such a curve is never drawn solid.",curve_ne_jump_slope_9_5_to_10:"The step of about 7 K between gradients 9.5 and 10 is in the vendor's chart, but no circuit was read under 10: for a gradient up to 10 the curve may lie anywhere in the hatched band.",curve_ne_circuit_type:"Circuit types other than radiator 60 and radiator 70 (underfloor, convector, universal) were not seen.",curve_ne_changeover:"The summer/winter changeover was never reached: whether and how the unit stops heating above it (hatched, warmer side) is not known.",curve_ne_flow_max:"Whether the published setpoint is limited to the flow maximum (hatched above it): the setpoints seen stayed under it.",curve_ne_room_influence:"The effect of room influence: it was off on every unit read.",curve_ne_module_and_manager_curves:"The own curves of the heating modules and the system manager: with a room unit fitted, they follow its setpoint.",curve_ne_mixing_ratio:"How the current and the averaged outside temperatures are mixed into the mixed outside temperature, for each building type."},fr:{title:"Weishaupt",menu:"Menu",installation:"Installation",devices:"Appareils",more_actions:"Plus d'actions",nav_boilers:"Chaudi\xE8res",nav_circuits:"Circuits de chauffage",nav_installation:"Installation",nav_fault_one:"1 d\xE9faut",nav_faults:"{n} d\xE9fauts",definitions:"D\xE9finitions",programs:"Programmes hebdomadaires",loading:"Chargement\u2026",no_installation:"Aucune installation Weishaupt n'est charg\xE9e.",unavailable:"ebusd ne r\xE9pond pas : les valeurs affich\xE9es sont les derni\xE8res lues.",bridge_offline:"Le pont Weishaupt2MQTT est hors ligne : les valeurs affich\xE9es sont les derni\xE8res re\xE7ues.",broker_unavailable:"Home Assistant n'est pas connect\xE9 au broker MQTT : les valeurs affich\xE9es sont les derni\xE8res re\xE7ues.",value:"Valeur",name:"Nom",age:"Lu",range:"Plage",write:"\xC9criture",entity:"Entit\xE9",open:"Ouvrir",comfort:"confort",regulation:"r\xE9gulation",read_only:"lecture seule",not_loaded:"non disponible : voir D\xE9finitions",not_listened:"non lu",rows_unread:"{n} valeurs non lues",waiting:"en attente de la premi\xE8re lecture",not_available:"non disponible",seconds_ago:"il y a {n} s",minutes_ago:"il y a {n} min",hours_ago:"il y a {n} h",days_ago:"il y a {n} j",passive:"envoy\xE9 par l'appareil",experimental:"exp\xE9rimental : sens \xE0 v\xE9rifier",clock_offset:"Horloge ma\xEEtresse",clock_line:"{label} : {text}",clock_ahead:"{n} s d'avance",clock_behind:"{n} s de retard",clock_on_time:"\xE0 l'heure",software:"Logiciel",hardware:"Mat\xE9riel",address:"Adresse de bus",in_use:"Utilis\xE9es",source_bundled:"livr\xE9es avec l'int\xE9gration",source_file:"fichier \xE0 c\xF4t\xE9 de la configuration : {file}",refused:"Fichiers non utilis\xE9s",mismatches:"\xC9carts avec ebusd",named_from_metadata:"Entit\xE9s nomm\xE9es par les d\xE9finitions",not_named:"Entit\xE9s en attente d'un nom",messages:"Messages",usable:"{usable} sur {messages} charg\xE9s par ebusd comme d\xE9crits",writes:"\xC9critures",writes_off:"d\xE9sactiv\xE9es dans les options",switch_on:"interrupteur allum\xE9",switch_off:"interrupteur \xE9teint",capability:"checksum \xE0 l'ex\xE9cution : {value}",cap_present:"pr\xE9sent",cap_absent:"absent",cap_unknown:"inconnu",cap_not_checked:"non v\xE9rifi\xE9",mode_follow:"suit l'ebusd en marche ({n} connus)",mode_pinned:"fix\xE9 ({n} connus)",per_hour:"{n} sur {max} cette heure",ebusd:"ebusd",unknown_addresses:"Adresses qui r\xE9pondent sans d\xE9finition",none:"aucun",day_unread:"pas encore lu",day_none:"aucune plage",editable:"modifiable",not_editable:"lecture seule : \xE9criture non prouv\xE9e sur cet appareil",module_here:"Un module d'extension r\xE9pond \xE0 cette adresse, pas une commande \xE0 distance : rien n'est \xE9crit ici. Faites la modification sur le circuit de chauffage du module.",module_not_editable:"lecture seule : un module d'extension r\xE9pond ici",boiler_never_written:"non \xE9crit : r\xE9glage d'une chaudi\xE8re",boiler:"R\xE9glage de chaudi\xE8re",boiler_writes_disabled:"les \xE9critures vers les chaudi\xE8res sont d\xE9sactiv\xE9es dans le pont",boiler_writes_blocked:"le pont n'\xE9crit plus vers aucune chaudi\xE8re : voir Param\xE8tres \u2192 R\xE9parations",boiler_note:"R\xE9glage de la chaudi\xE8re, \xE9criture non essay\xE9e par ce projet sur une vraie chaudi\xE8re : le pont ne l'\xE9crit que si le br\xFBleur est \xE9teint (sinon refus), puis le contr\xF4le, environ trois minutes. Vous confirmez d'abord le changement.",writing_boiler:"\xC9criture vers la chaudi\xE8re : environ trois minutes. Vous pouvez quitter cette page ; le journal donne le r\xE9sultat.",confirm_boiler:"\xC9crire dans la chaudi\xE8re",module_reason:"un module d'extension r\xE9pond \xE0 cette adresse, pas une commande \xE0 distance",not_read_program:"non disponible : voir D\xE9finitions",program_not_listened:"lu une seule fois : suivez-le pour le tenir \xE0 jour",write_hint:"Modifier \xE9crit une nouvelle valeur, si l'interrupteur d'\xE9criture est allum\xE9. Confort : \xE9crit aussit\xF4t ; r\xE9gulation : apr\xE8s une confirmation.",description:"Description",no_sensor:"pas de sonde",setting_off:"arr\xEAt",kept:"conserv\xE9e d'avant le rechargement, relue bient\xF4t",through:"par {circuit}",read_now:"Lire maintenant",read_program:"Lire ({s} s)",read_cost:"environ {s} s, lu une seule fois",read_queued:"{n} requ\xEAtes en file ; la grille se remplit au fil des r\xE9ponses",readable:"{usable} sur {readable} messages lisibles charg\xE9s par ebusd comme d\xE9crits",not_usable:"Messages non lus",reason_write_only:"\xE9criture seule",reason_device_absent:"appareil absent du bus",absent_circuit:"{circuit} : {n} messages, appareil absent du bus",reason_mismatch:"non charg\xE9 comme d\xE9crit",reason_superseded:"d\xE9cod\xE9 par le message propre \xE0 l'appareil",reason_not_established:"manager et chaudi\xE8re sur un bus : non \xE9tabli",reason_experimental:"lecture exp\xE9rimentale : seulement avec les lectures exp\xE9rimentales du pont",reason_other:"non lu",disabled:"d\xE9sactiv\xE9e",reloading:"L'int\xE9gration a \xE9t\xE9 recharg\xE9e : nouveau chargement\u2026",read_only_settings:"R\xE9glages laiss\xE9s en lecture seule",edit:"Modifier",write_now:"\xC9crire",cancel:"Annuler",confirm:"\xC9crire dans le r\xE9gulateur",confirm_clock:"Envoyer l'heure",confirm_title:"Confirmer : {setting} \u2014 {device}",current:"Valeur actuelle",new_value:"Nouvelle valeur",allowed:"Valeurs autoris\xE9es",path:"\xC9crit \xE0 l'adresse de bus {address}, registre {register}, depuis l'adresse source {source} ({source_text}). Relu juste apr\xE8s.",path_short:"adresse de bus {address}, registre {register}, depuis {source}",technical:"D\xE9tails techniques",regulation_note:"Ce r\xE9glage modifie la r\xE9gulation du chauffage : il est \xE9crit apr\xE8s votre confirmation.",comfort_note:"R\xE9glage de confort : \xE9crit aussit\xF4t et relu.",writing:"\xC9criture\u2026",written_line:"{before} \u2192 {after}{frame} : {result}",not_written:"Non \xE9crit : {message}",not_offered_writes_disabled:"l'\xE9criture n'est pas activ\xE9e dans les options",not_offered:"non propos\xE9 sur cette installation : {reason}",not_offered_here:"non propos\xE9 sur cette installation",switch_off_hint:"L'interrupteur d'\xE9criture est \xE9teint : allumez-le pour \xE9crire.",edit_days:"Modifier",write_days:"\xC9crire les jours modifi\xE9s",discard:"Abandonner les modifications",leave_unwritten:"Des modifications non \xE9crites seront perdues : {programs}. Quitter quand m\xEAme ?",copy_to:"Copier vers",copy:"Copier",cost:"{days} jours modifi\xE9s : jusqu'\xE0 {writes} \xE9critures (seuls les cr\xE9neaux chang\xE9s sont \xE9crits) ; {used} sur {max} cette heure",cost_one:"1 jour modifi\xE9 : jusqu'\xE0 {writes} \xE9critures (seuls les cr\xE9neaux chang\xE9s sont \xE9crits) ; {used} sur {max} cette heure",interrupted:"pas de r\xE9ponse de Home Assistant (connexion interrompue) : l'\xE9criture a pu partir ou non ; v\xE9rifiez la valeur relue",drag_hint:"Saisissez les plages, ou glissez sur la barre pour en ajouter une au quart d'heure ; un clic sur une plage la retire.",day_format:"\xE9crivez HH:MM-HH:MM, trois plages au plus, ou -",day_quarter:"les heures doivent \xEAtre des quarts d'heure, de 00:00 \xE0 24:00",day_order:"une plage doit finir apr\xE8s son d\xE9but",day_too_many:"trois plages au plus",day_overlap:"les plages ne doivent pas se chevaucher",set_clock:"Mettre \xE0 l'heure",options:"Options",clock_confirm:"Enverra l'heure de Home Assistant \xE0 la seconde 00 de la minute ({send_at}), \xE0 l'adresse de bus fe depuis l'adresse source 31. S'il reste moins de {lead} s environ quand vous confirmez, c'est la minute suivante qui est utilis\xE9e. Si le bus n'est pas libre dans les {late} s apr\xE8s la seconde 00, rien n'est envoy\xE9.",clock_sent:"Envoy\xE9 {requested} ({frame}) : {result}",clock_current:"Horloge ma\xEEtresse maintenant : {current}",col_device:"Appareil",col_menu:"Menu",col_label:"R\xE9glage",col_value:"Valeur",col_unit:"Unit\xE9",col_range:"Plage (pas) ou choix",col_writable:"Inscriptible",col_code:"Code constructeur",col_scheme:"Num\xE9rotation du code",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Trier par code constructeur",report_codes:"Codes constructeur : {schemes}.",report:"Rapport imprimable",export_csv:"Exporter en CSV",report_title:"R\xE9glages de l'installation",report_subtitle:"{date} \xB7 d\xE9finitions {version} \xB7 lus par l'int\xE9gration Weishaupt de Home Assistant",report_no_factory:"Valeurs d'usine : les d\xE9finitions ne les donnent pas encore. Une valeur vide n'\xE9tait pas lue au moment du rapport.",report_blocked:"Le navigateur a bloqu\xE9 la fen\xEAtre du rapport : autorisez les fen\xEAtres pour Home Assistant et r\xE9essayez.",faults:"D\xE9fauts",fault_history:"M\xE9moire de d\xE9fauts",fault_counters:"Compteurs de d\xE9fauts",fault_log:"Journal de d\xE9fauts du manager de cascade (entr\xE9e s\xE9lectionn\xE9e)",fault_code:"Code",fault_text:"Texte",fault_slot:"Emplacement",fault_values:"Valeurs enregistr\xE9es avec lui",fault_number:"D\xE9faut",fault_count:"Nombre",fault_none:"aucun d\xE9faut enregistr\xE9",fault_unordered:"Ordre inconnu : le pointeur de la derni\xE8re entr\xE9e n'est pas lu.",fault_no_time:"La chaudi\xE8re n'enregistre pas d'heure avec une entr\xE9e.",fault_log_fields:"Entr\xE9e {id} : code {code}, type {type}, origine {device}, {time}",fault_log_hint:"Le tableau de commande du manager de cascade choisit l'entr\xE9e affich\xE9e ; en choisir une autre est une \xE9criture, que le panneau ne fait pas.",faults_unread:"{n} de ces valeurs ne sont pas encore lues.",faults_read_once:"Lues une seule fois : pas tenues \xE0 jour.",read_nothing:"Rien \xE0 lire : ces valeurs sont d\xE9j\xE0 suivies ou en attente.",card_name:"Programme hebdomadaire Weishaupt",card_description:"La grille de la semaine d'un programme hebdomadaire d'un r\xE9gulateur Weishaupt.",card_no_entity:"Choisissez un capteur de programme de l'int\xE9gration Weishaupt dans les r\xE9glages de la carte.",card_missing:"{entity} n'existe pas ou est d\xE9sactiv\xE9 : activez-le dans Param\xE8tres \u2192 Entit\xE9s (les capteurs de programme sont cr\xE9\xE9s d\xE9sactiv\xE9s).",card_unavailable:"{entity} est indisponible : ebusd ou le r\xE9gulateur ne r\xE9pond pas.",card_unread:"pas encore lu",card_editor_entity:"Capteur de programme",card_editor_title:"Titre (facultatif)",card_editor_today:"Marquer aujourd'hui",card_editor_hint:"Les capteurs de programme sont cr\xE9\xE9s d\xE9sactiv\xE9s : un programme absent de la liste s'active dans Param\xE8tres \u2192 Entit\xE9s.",card_edit:"Modifier",card_edited_on:"Lu dans la m\xE9moire de {device} : modifiez ce programme l\xE0-bas.",edited_on_program:"Lu dans la m\xE9moire de {device} : modifiez {program} de {device} ; une modification envoy\xE9e ici serait acquitt\xE9e puis perdue.",edited_on_setting:"tenu par {device} : \xE0 modifier l\xE0-bas",stored_only_badge:"m\xE9moris\xE9 uniquement",stored_only_note:"M\xE9moris\xE9 dans cet appareil uniquement : non suivi par l'installation (l'ECS suit le manager de cascade).",card_type_hint:"Saisissez jusqu'\xE0 trois plages par jour, HH:MM-HH:MM, ou - pour aucune ; seuls les jours modifi\xE9s sont \xE9crits.",card_edit_admin:"Les jours sont modifi\xE9s par les administrateurs, ici ou dans le panneau Weishaupt.",card_not_writable:"Ce programme n'est pas prouv\xE9 inscriptible sur son appareil : lecture seule.",card_writing_day:"{day} : \xE9criture\u2026",card_written_day:"{day} : \xE9crit et relu",card_failed_day:"{day} : non \xE9crit : {message}",card_no_switch:"L'\xE9criture n'est pas activ\xE9e dans les options de l'int\xE9gration.",read_queued_one:"1 lecture demand\xE9e (environ {s} s).",read_queued_n:"{n} lectures demand\xE9es (environ {s} s).",read_after_first_pass:"Elles passent apr\xE8s la premi\xE8re lecture qui suit un d\xE9marrage : {n} lectures encore dues, {wait}.",read_after_queue:"Elles passent apr\xE8s {n} lectures d\xE9j\xE0 dues, {wait}.",about_s:"environ {n} s",about_min:"environ {n} min",read_scope_menu:"Lire ce menu une fois",read_scope_device:"Lire cet appareil une fois",read_scope_all:"Tout lire une fois",read_scope_hint:"Lit une seule fois les valeurs qui ne sont pas suivies, apr\xE8s celles lues r\xE9guli\xE8rement.",read_price_one:"1 lecture, {time}.",read_price_n:"{n} lectures, {time}.",read_start:"D\xE9marrer",read_stop:"Arr\xEAter",dismiss:"Fermer",job_running:"Lecture : {done} sur {total} demand\xE9es, {read} avec une valeur.",job_done:"Lu une fois : {read} sur {total} avec une valeur. Pas tenu \xE0 jour : suivez une ligne pour la garder \xE0 jour.",job_stopped:"Arr\xEAt\xE9 : {done} sur {total} demand\xE9es, {stopped} retir\xE9es.",job_reload:"L'int\xE9gration a \xE9t\xE9 recharg\xE9e : les lectures pas encore demand\xE9es ont \xE9t\xE9 abandonn\xE9es.",bridge_scope_hint:"Lit maintenant toutes ces valeurs, suivies ou non, l'une apr\xE8s l'autre.",bridge_job_done:"Lu maintenant par le pont : {read} sur {total} avec une valeur.",bridge_no_answer:"Le pont n'a pas r\xE9pondu \xE0 temps pour {n} d'entre eux.",bridge_not_read:"Non lus par le pont :",bridge_unexplained:"{n} non lus : ce pont ne dit pas pourquoi (weishaupt2mqtt avant 0.2.0).",bridge_reason_read_failed:"aucune valeur valide de l'appareil",bridge_reason_unknown_message:"pas un message des d\xE9finitions du pont",bridge_reason_invalid_payload:"pas un nom de message que le pont accepte",read_once:"lu une fois",follow:"Suivre",follow_all:"Tout suivre",follow_none:"Ne rien suivre",follow_blocked:"d\xE9sactiv\xE9e par son appareil",follow_pending:"{n} changements \xE0 appliquer : {enable} \xE0 suivre, {disable} \xE0 ne plus suivre.",follow_reload:"Home Assistant recharge l'int\xE9gration environ {s} s apr\xE8s : le panneau se recharge aussi, et les lectures en cours s'arr\xEAtent.",follow_defaults_off:"{n} d'entre elles sont suivies par d\xE9faut (valeurs instantan\xE9es, \xE9tats, compteurs) : d\xE9sactiv\xE9es, elles ne sont plus lues, leur historique s'arr\xEAte, et les tableaux de bord ou automatisations qui les utilisent ne les trouvent plus.",follow_apply:"Appliquer",follow_discard:"Annuler",follow_done:"{enabled} activ\xE9es, {disabled} d\xE9sactiv\xE9es.",follow_reload_soon:"Home Assistant recharge l'int\xE9gration dans environ {s} s.",follow_refused:"{n} non modifi\xE9es : d\xE9sactiv\xE9es par leur appareil ou leur entr\xE9e, ou pas de cette int\xE9gration.",writes_pill_on:"\xC9critures : actives ({n}/{max})",writes_pill_off:"\xC9critures : verrouill\xE9es",open_switch:"Ouvrir l'interrupteur",items_count:"{n} \xE9l\xE9ments",items_count_one:"1 \xE9l\xE9ment",fault_hide_zero:"Masquer les compteurs \xE0 0 ({n})",fault_all_zero:"Tous les compteurs lus sont \xE0 0.",copy_all:"tous les jours",copy_weekdays:"lundi \u2013 vendredi",copy_weekend:"samedi, dimanche",search_placeholder:"Rechercher r\xE9glage, sonde, code, cl\xE9\u2026",search:"Rechercher",search_clear:"Effacer",filter_all:"Tout",filter_writable:"Modifiables",filter_followed:"Suivis",filter_unread:"Non lus",search_results:"{n} lignes correspondantes",search_results_one:"1 ligne correspondante",search_empty:"Aucune ligne ne correspond \xE0 cette recherche.",bar_remove_hint:"{range} \u2014 cliquer pour retirer",clear_day:"Vider",follow_details:"Voir le d\xE9tail ({n})",overview:"Vue d'ensemble",ov_title:"Vue d'ensemble de l'installation",ov_boiler:"Chaudi\xE8re {n}",ov_oil_boiler:"Chaudi\xE8re fioul",ov_system:"Syst\xE8me",ov_running:"en marche",ov_stopped:"\xE0 l'arr\xEAt",ov_running_of:"{n} sur {total} en marche",ov_silent:"({n} sans valeur)",ov_outside:"Ext\xE9rieur",ov_flow:"D\xE9part",ov_set:"consigne {value}",ov_state:"\xC9tat",ov_output:"Puissance",ov_room_temp:"Ambiance",ov_flow_set:"Consigne de d\xE9part",ov_pump:"Pompe",ov_hot_water:"Eau chaude sanitaire",ov_circuit:"Circuit de chauffage",ov_room:"Commande \xE0 distance",ov_empty:"Rien \xE0 afficher pour l'instant : ouvrez un appareil et cochez Suivre sur les valeurs \xE0 voir ici.",ov_faults:"D\xE9fauts en cours",ov_fault_unknown:"Inconnu : aucune valeur signalant un d\xE9faut n'est lue en ce moment.",ov_fault_bit:"d\xE9faut signal\xE9",ov_fault_code:"d\xE9faut {code}",ov_faults_last:"(derniers connus : {n})",ov_last_faults:"Derniers d\xE9fauts connus",ov_last_faults_note:"Pas forc\xE9ment actuels : re\xE7us avant la perte de la liaison.",fault_banner:"D\xE9faut sur {device} : {fault}",fault_banner_more:"et {n} de plus",fault_banner_open:"Tables de d\xE9fauts",fault_banner_value:"Voir la valeur",inst_card_name:"Installation Weishaupt",inst_card_description:"Les chaudi\xE8res, le syst\xE8me, l'eau chaude, les circuits et les d\xE9fauts en cours d'un coup d'\u0153il, en lecture seule.",inst_card_empty:"Aucune valeur de l'int\xE9gration Weishaupt n'est affich\xE9e : ses entit\xE9s sont d\xE9sactiv\xE9es ou pas charg\xE9es.",inst_card_gone:"L'installation choisie pour cette carte n'existe plus : choisissez-en une autre dans l'\xE9diteur de la carte.",inst_card_unavailable:"L'installation ne r\xE9pond pas pour le moment : ses valeurs reviendront d'elles-m\xEAmes.",inst_card_sections:"Cadres affich\xE9s",inst_card_every:"Toutes les installations",inst_card_faults:"D\xE9fauts en cours",flow_card_name:"Synoptique Weishaupt",flow_card_description:"L'installation en sch\xE9ma hydraulique avec ses valeurs en direct : chaudi\xE8res, s\xE9paration, circuits, eau chaude. Lecture seule.",flow_card_editor_note:"Le dessin est d\xE9duit des appareils et des sondes de l'installation. Ce que le bus ne dit pas se pr\xE9cise ci-dessous ; seul le dessin change, rien n'est envoy\xE9 \xE0 l'installation.",flow_boilers:"Chaudi\xE8res :",flow_supply:"d\xE9part",flow_return:"retour",flow_primary:"primaire",flow_secondary:"secondaire",flow_plate_exchanger:"\xC9changeur \xE0 plaques",flow_low_loss_header:"Bouteille de d\xE9couplage",flow_circuit:"Circuit {n}",flow_direct:"direct",flow_mixed:"vanne m\xE9langeuse",flow_valve_opening:"vanne : ouvre",flow_valve_closing:"vanne : ferme",flow_valve_idle:"vanne : repos",flow_legend_idle:"\xE0 l'arr\xEAt : estomp\xE9",flow_circulation:"Bouclage",flow_none:"Aucune",flow_ed_corrected:"r\xE9gl\xE9 \xE0 la main",flow_ed_separation:"S\xE9paration hydraulique",flow_ed_detected:"D\xE9tect\xE9 : {value}",flow_ed_circuits:"Circuits et eau chaude",flow_ed_name:"Nom",flow_ed_emitter:"Chauffe",flow_emitter_unknown:"Non pr\xE9cis\xE9",flow_emitter_radiator:"Radiateurs",flow_emitter_floor:"Plancher chauffant",flow_ed_hidden:"Ne pas dessiner (non raccord\xE9)",flow_ed_outputs:"Autres sorties du gestionnaire",flow_ed_outputs_note:"Le bus dit \xE0 quoi une sortie est r\xE9gl\xE9e, pas ce qui y est raccord\xE9 : une sortie est dessin\xE9e une fois sa place indiqu\xE9e.",flow_ed_set_to:"R\xE9gl\xE9e sur : {value}",flow_ed_place:"Place",flow_place_none:"Non dessin\xE9e",flow_place_boilers_flow:"C\xF4t\xE9 chaudi\xE8res, d\xE9part",flow_place_boilers_return:"C\xF4t\xE9 chaudi\xE8res, retour",flow_place_circuits_flow:"C\xF4t\xE9 circuits, d\xE9part",flow_place_circuits_return:"C\xF4t\xE9 circuits, retour",flow_place_hot_water:"Bouclage d'eau chaude",journal:"Journal des \xE9critures",journal_hint:"Chaque changement demand\xE9 depuis Home Assistant, conserv\xE9 apr\xE8s un red\xE9marrage (les {n} plus r\xE9cents).",journal_empty:"Aucun changement \xE9crit pour l'instant.",journal_time:"Heure",journal_user:"Utilisateur",journal_what:"R\xE9glage",journal_change:"Avant \u2192 apr\xE8s",journal_read_back:"Relu",journal_result:"R\xE9sultat",journal_frames:"Trames",journal_refresh:"Actualiser",copy_program:"Copier vers un autre programme",copy_program_to:"Copier cette semaine vers",copy_before:"Actuellement",copy_after:"Apr\xE8s la copie",copy_same:"inchang\xE9",copy_nothing:"Les deux programmes sont d\xE9j\xE0 identiques : rien \xE0 \xE9crire.",copy_over_limit:"Cette copie peut demander {writes} \xE9critures et il en reste {left} sur {max} cette heure : rien n'est \xE9crit. R\xE9essayez plus tard, ou copiez moins de jours en modifiant le programme.",copy_write:"\xC9crire {n} jours",copy_write_one:"\xC9crire 1 jour",snapshots:"Instantan\xE9s des r\xE9glages",logger:"Enregistreur",logger_intro:"Les valeurs d'un appareil dans le temps, tir\xE9es de l'historique de Home Assistant. Elles sont lues toutes les 5 minutes par d\xE9faut : on y voit des tendances, pas une s\xE9quence d'allumage.",logger_device:"Appareil",logger_presets:"Pr\xE9r\xE9glages",preset_gas_boiler:"Chaudi\xE8re gaz",preset_oil_boiler:"Chaudi\xE8re fioul WTC-OB",preset_heating_circuit:"Circuit de chauffage",logger_series:"Valeurs",logger_onoff:"Marche / arr\xEAt",logger_clear:"Aucune",logger_period:"P\xE9riode",logger_1h:"1 h",logger_6h:"6 h",logger_24h:"24 h",logger_7d:"7 jours",logger_custom:"Personnalis\xE9e",logger_from:"Du",logger_to:"Au",logger_custom_invalid:"Choisissez un d\xE9but et une fin post\xE9rieure.",logger_refresh:"Actualiser",logger_csv:"Exporter en CSV",logger_choose:"Choisissez un pr\xE9r\xE9glage ou des valeurs \xE0 tracer.",logger_no_channels:"Aucun appareil n'a encore de capteur suivi avec un historique : suivez-en dans les tableaux des appareils.",logger_no_recorder:"L'historique de Home Assistant ne r\xE9pond pas (pas d'enregistreur ?) : rien \xE0 tracer.",logger_no_data:"Pas d'historique sur cette p\xE9riode pour : {names}.",logger_gap:"pas de donn\xE9es",logger_hourly:"Au-del\xE0 de deux jours, les nombres sont les moyennes horaires des statistiques long terme de Home Assistant, quand il en garde ; les \xE9tats marche / arr\xEAt et les capteurs sans statistiques viennent de l'historique.",logger_hide_hint:"Cliquez une valeur de la l\xE9gende pour la masquer ou l'afficher.",logger_time:"Heure",logger_onoff_unit:"marche = 1",logger_hourly_mean:"moyenne horaire",logger_on:"marche",logger_off:"arr\xEAt",snapshots_hint:"Un instantan\xE9 garde les r\xE9glages tels qu'ils sont lus maintenant ({read} sur {total} lus), pour les comparer plus tard avec l'installation ou un autre instantan\xE9. Un r\xE9glage non lu n'y figure pas : lisez d'abord les appareils une fois pour un instantan\xE9 complet.",snapshot_name:"Nom",snapshot_take:"Prendre un instantan\xE9 de {n} r\xE9glages",snapshots_empty:"Aucun instantan\xE9 pour l'instant.",snapshot_count:"R\xE9glages",snapshot_actions:"Actions",snapshot_compare:"Comparer",snapshot_delete:"Supprimer",snapshot_delete_confirm:"Supprimer d\xE9finitivement",snapshot_comparing:"{name} compar\xE9 \xE0",snapshot_with:"Compar\xE9 \xE0",snapshot_now:"maintenant",snapshot_now_column:"Maintenant",snapshot_now_hint:"Maintenant : les valeurs lues par le panneau, telles que ses tableaux les montrent.",snapshot_differences:"{n} r\xE9glages diff\xE8rent.",snapshot_differences_one:"1 r\xE9glage diff\xE8re.",snapshot_same:"Aucun r\xE9glage ne diff\xE8re parmi ceux lus des deux c\xF4t\xE9s.",snapshot_absent:"absent",snapshot_too_many:"{max} instantan\xE9s sont gard\xE9s : supprimez-en un avant d'en prendre un autre.",snapshot_not_found:"Cet instantan\xE9 n'existe plus : il a \xE9t\xE9 supprim\xE9 entre-temps.",spark_title:"Derni\xE8res 24 heures : de {min} \xE0 {max}. Ouvrir l'historique.",curve_status_proposed:"propos\xE9e",curve_status_accepted:"accept\xE9e",curve_slope_chart:"La pente {slope} est hors des pentes \xE9tablies sur le bus (de {low} \xE0 {high}) : cette courbe repose sur le diagramme du fabricant.",curve_slope_beyond_chart:"La pente {slope} est hors des pentes \xE9tablies sur le bus (de {low} \xE0 {high}) et hors de celles que trace le diagramme du fabricant (de {chartLow} \xE0 {chartHigh}) : seule la plage de temp\xE9ratures ext\xE9rieures lue sur le bus est trac\xE9e, avec la formule prolong\xE9e (pointill\xE9s).",curve_preview_of:"Aper\xE7u : {name}",curve_title:"Courbe de chauffe",curve_intro:"Consigne de temp\xE9rature d\xE9part selon la temp\xE9rature ext\xE9rieure m\xE9lang\xE9e, d'apr\xE8s la formule que donnent les d\xE9finitions ({status}). La formule est empirique : comparez-la avec ce que publie la commande \xE0 distance.",curve_established:"\xE9tablie par des lectures du bus",curve_chart_only:"d'apr\xE8s le seul diagramme du fabricant",curve_now:"Maintenant",curve_point:"Maintenant : {outside} \xE0 l'ext\xE9rieur, la commande \xE0 distance publie {published}.",curve_gap:"La formule donne {computed} \xE0 la consigne d'ambiance en vigueur ({room}), soit {difference} K d'\xE9cart avec ce que publie la commande \xE0 distance.",curve_agrees:"La formule donne {computed} : \xE0 0,5 K pr\xE8s de ce que publie la commande \xE0 distance.",curve_missing:"Pas encore lu : {inputs}.",curve_none:"Aucune partie de cette courbe n'est couverte par les plages de la formule (pente {slope}) : rien n'est trac\xE9.",curve_preview_line:"Aper\xE7u, rien n'est \xE9crit : \xE0 {outside} \xE0 l'ext\xE9rieur la formule donne {before} maintenant et {after} avec cette valeur.",curve_preview_drawn:"L'aper\xE7u est trac\xE9 dans la courbe de chauffe ci-dessus.",curve_step:"Au passage de la pente 10, le diagramme du fabricant montre un saut d'environ 7 K ; que la commande \xE0 distance le fasse n'est pas \xE9tabli.",curve_not_clamped:"Non limit\xE9e \xE0 la temp\xE9rature d\xE9part minimale (pointill\xE9s) : la commande \xE0 distance publie des consignes en dessous.",curve_assumed:"suppos\xE9e : la formule prolong\xE9e, ni lue sur le bus ni dans le diagramme du fabricant",curve_unestablished_area:"hachur\xE9 : non \xE9tabli (voir plus bas)",curve_ne_title:"Ce que la formule n'\xE9tablit pas ({n})",curve_ne_x_beyond_established:"Les temp\xE9ratures ext\xE9rieures au-del\xE0 de celles lues sur le bus : les parties en tirets suivent le diagramme du fabricant, lu \xE0 environ \xB11 K.",curve_ne_slope_scaling:"Les pentes autres que {low} \xE0 {high} : la fa\xE7on dont la courbe varie avec la pente repose sur le diagramme du fabricant ; une telle courbe n'est donc jamais trac\xE9e en trait plein.",curve_ne_jump_slope_9_5_to_10:"Le saut d'environ 7 K entre les pentes 9,5 et 10 figure dans le diagramme du fabricant, mais aucun circuit n'a \xE9t\xE9 lu sous 10 : pour une pente jusqu'\xE0 10, la courbe peut se trouver n'importe o\xF9 dans la bande hachur\xE9e.",curve_ne_circuit_type:"Les types de circuit autres que radiateur 60 et radiateur 70 (plancher, convecteur, universel) n'ont pas \xE9t\xE9 vus.",curve_ne_changeover:"La commutation \xE9t\xE9/hiver n'a jamais \xE9t\xE9 atteinte : si et comment la commande \xE0 distance cesse de chauffer au-dessus (hachur\xE9, c\xF4t\xE9 chaud) n'est pas connu.",curve_ne_flow_max:"Si la consigne publi\xE9e est limit\xE9e \xE0 la temp\xE9rature d\xE9part maximale (hachur\xE9 au-dessus) : les consignes vues sont rest\xE9es en dessous.",curve_ne_room_influence:"L'effet de l'influence d'ambiance : elle \xE9tait d\xE9sactiv\xE9e sur toutes les commandes \xE0 distance lues.",curve_ne_module_and_manager_curves:"Les courbes propres des modules d'extension et du manager de cascade : avec une commande \xE0 distance, ils suivent sa consigne.",curve_ne_mixing_ratio:"Comment les temp\xE9ratures ext\xE9rieures actuelle et moyenn\xE9e sont combin\xE9es en temp\xE9rature ext\xE9rieure m\xE9lang\xE9e, selon le type de b\xE2timent."},de:{title:"Weishaupt",menu:"Men\xFC",installation:"Anlage",devices:"Ger\xE4te",more_actions:"Weitere Aktionen",nav_boilers:"Kessel",nav_circuits:"Heizkreise",nav_installation:"Anlage",nav_fault_one:"1 Fehler",nav_faults:"{n} Fehler",definitions:"Definitionen",programs:"Zeitprogramme",loading:"Wird geladen\u2026",no_installation:"Es ist keine Weishaupt-Anlage geladen.",unavailable:"ebusd antwortet nicht: Die angezeigten Werte sind die zuletzt gelesenen.",bridge_offline:"Die Weishaupt2MQTT-Bridge ist offline: Die angezeigten Werte sind die zuletzt empfangenen.",broker_unavailable:"Home Assistant ist nicht mit dem MQTT-Broker verbunden: Die angezeigten Werte sind die zuletzt empfangenen.",value:"Wert",name:"Name",age:"Gelesen",range:"Bereich",write:"Schreiben",entity:"Entit\xE4t",open:"\xD6ffnen",comfort:"Komfort",regulation:"Regelung",read_only:"nur lesbar",not_loaded:"nicht verf\xFCgbar: siehe Definitionen",not_listened:"nicht gelesen",rows_unread:"{n} nicht gelesene Werte",waiting:"wartet auf den ersten Lesevorgang",not_available:"nicht verf\xFCgbar",seconds_ago:"vor {n} s",minutes_ago:"vor {n} min",hours_ago:"vor {n} h",days_ago:"vor {n} Tg.",passive:"vom Ger\xE4t gesendet",experimental:"experimentell: Bedeutung ungepr\xFCft",clock_offset:"Uhrzeit-Master",clock_line:"{label}: {text}",clock_ahead:"{n} s vor",clock_behind:"{n} s nach",clock_on_time:"geht richtig",software:"Software",hardware:"Hardware",address:"Busadresse",in_use:"Genutzt",source_bundled:"mit der Integration geliefert",source_file:"Datei neben der Konfiguration: {file}",refused:"Nicht genutzte Dateien",mismatches:"Abweichungen gegen\xFCber ebusd",named_from_metadata:"Nach den Definitionen benannte Entit\xE4ten",not_named:"Entit\xE4ten, die auf einen Namen warten",messages:"Nachrichten",usable:"{usable} von {messages} von ebusd wie beschrieben geladen",writes:"Schreiben",writes_off:"in den Optionen deaktiviert",switch_on:"Schalter ein",switch_off:"Schalter aus",capability:"Laufzeit-Pr\xFCfsumme: {value}",cap_present:"vorhanden",cap_absent:"nicht vorhanden",cap_unknown:"unbekannt",cap_not_checked:"nicht gepr\xFCft",mode_follow:"folgt dem laufenden ebusd ({n} bekannt)",mode_pinned:"fest gew\xE4hlt ({n} bekannt)",per_hour:"{n} von {max} in dieser Stunde",ebusd:"ebusd",unknown_addresses:"Antwortende Adressen, die keine Definition kennt",none:"keine",day_unread:"noch nicht gelesen",day_none:"kein Zeitbereich",editable:"\xE4nderbar",not_editable:"nur lesbar: auf diesem Ger\xE4t nicht als beschreibbar nachgewiesen",module_here:"An dieser Adresse antwortet ein Erweiterungsmodul, keine Fernbedienstation: Hier wird nichts geschrieben. Nehmen Sie die \xC4nderung am Heizkreis des Moduls vor.",module_not_editable:"nur lesbar: hier antwortet ein Erweiterungsmodul",boiler_never_written:"nicht geschrieben: Einstellung eines Kessels",boiler:"Kesseleinstellung",boiler_writes_disabled:"das Schreiben an Kessel ist in der Bridge aus",boiler_writes_blocked:"die Bridge schreibt an keinen Kessel: siehe Einstellungen \u2192 Reparaturen",boiler_note:"Einstellung des Kessels, von diesem Projekt an keinem echten Kessel erprobt: Die Bridge schreibt sie nur bei ausgeschaltetem Brenner (sonst Ablehnung) und pr\xFCft sie, etwa drei Minuten. Sie best\xE4tigen die \xC4nderung zuerst.",writing_boiler:"Der Kessel wird beschrieben: etwa drei Minuten. Sie k\xF6nnen diese Seite verlassen; das Protokoll zeigt das Ergebnis.",confirm_boiler:"An den Kessel schreiben",module_reason:"an dieser Adresse antwortet ein Erweiterungsmodul, keine Fernbedienstation",not_read_program:"nicht verf\xFCgbar: siehe Definitionen",program_not_listened:"einmal gelesen: Mitlesen h\xE4lt es aktuell",write_hint:"\xC4ndern schreibt einen neuen Wert, wenn der Schreibschalter eingeschaltet ist. Komfort: sofort geschrieben; Regelung: nach einer Best\xE4tigung.",description:"Beschreibung",no_sensor:"kein F\xFChler",setting_off:"aus",kept:"von vor dem Neuladen \xFCbernommen, wird bald neu gelesen",through:"\xFCber {circuit}",read_now:"Jetzt lesen",read_program:"Lesen ({s} s)",read_cost:"etwa {s} s, einmal gelesen",read_queued:"{n} Anfragen in der Warteschlange; das Raster f\xFCllt sich, sobald sie beantwortet werden",readable:"{usable} von {readable} lesbaren Nachrichten von ebusd wie beschrieben geladen",not_usable:"Nicht gelesene Nachrichten",reason_write_only:"nur schreibbar",reason_device_absent:"Ger\xE4t nicht auf dem Bus",absent_circuit:"{circuit}: {n} Nachrichten, Ger\xE4t nicht auf dem Bus",reason_mismatch:"nicht wie beschrieben geladen",reason_superseded:"durch die ger\xE4teeigene Nachricht dekodiert",reason_not_established:"Manager und Kessel an einem Bus: nicht gesichert",reason_experimental:"experimentelle Lesung: nur mit den experimentellen Lesungen der Bridge",reason_other:"nicht gelesen",disabled:"deaktiviert",reloading:"Die Integration wurde neu geladen: wird erneut geladen\u2026",read_only_settings:"Nur lesbar belassene Einstellungen",edit:"\xC4ndern",write_now:"Schreiben",cancel:"Abbrechen",confirm:"In den Regler schreiben",confirm_clock:"Uhrzeit senden",confirm_title:"Best\xE4tigen: {setting} \u2014 {device}",current:"Aktueller Wert",new_value:"Neuer Wert",allowed:"Zul\xE4ssig",path:"Geschrieben an Busadresse {address}, Register {register}, von Quelladresse {source} ({source_text}). Direkt danach zur\xFCckgelesen.",path_short:"Busadresse {address}, Register {register}, von {source}",technical:"Technische Details",regulation_note:"Diese Einstellung \xE4ndert, wie die Heizung geregelt wird: Sie wird nach Ihrer Best\xE4tigung geschrieben.",comfort_note:"Komforteinstellung: sofort geschrieben und zur\xFCckgelesen.",writing:"Wird geschrieben\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Nicht geschrieben: {message}",not_offered_writes_disabled:"das Schreiben ist in den Optionen nicht aktiviert",not_offered:"auf dieser Anlage nicht angeboten: {reason}",not_offered_here:"auf dieser Anlage nicht angeboten",switch_off_hint:"Der Schreibschalter ist aus: Schalten Sie ihn ein, um zu schreiben.",edit_days:"Bearbeiten",write_days:"Ge\xE4nderte Tage schreiben",discard:"\xC4nderungen verwerfen",leave_unwritten:"Nicht geschriebene \xC4nderungen gehen verloren: {programs}. Trotzdem verlassen?",copy_to:"Kopieren nach",copy:"Kopieren",cost:"{days} Tage ge\xE4ndert: bis zu {writes} Schreibvorg\xE4nge (nur ge\xE4nderte Heizphasen bzw. Zeitfenster werden geschrieben); {used} von {max} in dieser Stunde",cost_one:"1 Tag ge\xE4ndert: bis zu {writes} Schreibvorg\xE4nge (nur ge\xE4nderte Heizphasen bzw. Zeitfenster werden geschrieben); {used} von {max} in dieser Stunde",interrupted:"keine Antwort von Home Assistant (Verbindung unterbrochen): Der Schreibvorgang wurde m\xF6glicherweise gesendet oder nicht; pr\xFCfen Sie den zur\xFCckgelesenen Wert",drag_hint:"Geben Sie die Zeitbereiche ein, oder ziehen Sie auf dem Balken, um einen in Viertelstunden hinzuzuf\xFCgen; ein Klick auf einen Zeitbereich entfernt ihn.",day_format:"HH:MM-HH:MM verwenden, bis zu drei Zeitbereiche, oder -",day_quarter:"Zeiten m\xFCssen Viertelstunden sein, von 00:00 bis 24:00",day_order:"ein Zeitbereich muss nach seinem Beginn enden",day_too_many:"h\xF6chstens drei Zeitbereiche",day_overlap:"Zeitbereiche d\xFCrfen sich nicht \xFCberschneiden",set_clock:"Uhr stellen",options:"Optionen",clock_confirm:"Sendet die Uhrzeit von Home Assistant bei Sekunde 00 der Minute ({send_at}) an Busadresse fe von Quelladresse 31. Bleiben bei der Best\xE4tigung weniger als etwa {lead} s, wird die folgende Minute verwendet. Ist der Bus nicht innerhalb von {late} s nach Sekunde 00 frei, wird nichts gesendet.",clock_sent:"{requested} gesendet ({frame}): {result}",clock_current:"Uhrzeit-Master jetzt: {current}",col_device:"Ger\xE4t",col_menu:"Men\xFC",col_label:"Einstellung",col_value:"Wert",col_unit:"Einheit",col_range:"Bereich (Schrittweite) oder Auswahl",col_writable:"Beschreibbar",col_code:"Herstellercode",col_scheme:"Code-Schema",code:"Code",code_title:"{scheme}, Dokument {document}",sort_by_code:"Nach Herstellercode sortieren",report_codes:"Herstellercodes: {schemes}.",report:"Druckbarer Bericht",export_csv:"CSV exportieren",report_title:"Einstellungen der Anlage",report_subtitle:"{date} \xB7 Definitionen {version} \xB7 gelesen von der Weishaupt-Integration von Home Assistant",report_no_factory:"Werkseinstellungen: Die Definitionen enthalten sie noch nicht. Ein leerer Wert wurde beim Erstellen des Berichts nicht gelesen.",report_blocked:"Der Browser hat das Berichtsfenster blockiert: Erlauben Sie Pop-ups f\xFCr Home Assistant und versuchen Sie es erneut.",faults:"Fehler",fault_history:"Fehlerspeicher",fault_counters:"Fehlerz\xE4hler",fault_log:"Fehlerhistorie des Kaskadenmanagers (ausgew\xE4hlter Eintrag)",fault_code:"Code",fault_text:"Text",fault_slot:"Speicherplatz",fault_values:"Mit ihm gespeicherte Werte",fault_number:"Fehlernummer",fault_count:"Anzahl",fault_none:"kein Fehler gespeichert",fault_unordered:"Reihenfolge unbekannt: Der Zeiger auf den letzten Eintrag wird nicht gelesen.",fault_no_time:"Der Kessel speichert zu einem Eintrag keine Uhrzeit.",fault_log_fields:"Eintrag {id}: Code {code}, Fehlerart {type}, Fehlerquelle {device}, {time}",fault_log_hint:"Die Bedieneinheit des Kaskadenmanagers w\xE4hlt den angezeigten Eintrag aus; einen anderen auszuw\xE4hlen ist ein Schreibvorgang, den das Panel nicht ausf\xFChrt.",faults_unread:"{n} dieser Werte sind noch nicht gelesen.",faults_read_once:"Einmal gelesen: nicht aktuell gehalten.",read_nothing:"Nichts zu lesen: Diese Werte werden bereits mitgelesen oder sind angefordert.",card_name:"Weishaupt-Zeitprogramm",card_description:"Das Wochenraster eines Zeitprogramms eines Weishaupt-Reglers.",card_no_entity:"W\xE4hlen Sie in den Einstellungen der Karte einen Programmsensor der Weishaupt-Integration.",card_missing:"{entity} existiert nicht oder ist deaktiviert: Aktivieren Sie sie unter Einstellungen \u2192 Entit\xE4ten (Programmsensoren werden deaktiviert angelegt).",card_unavailable:"{entity} ist nicht verf\xFCgbar: ebusd oder der Regler antwortet nicht.",card_unread:"noch nicht gelesen",card_editor_entity:"Programmsensor",card_editor_title:"Titel (optional)",card_editor_today:"Heute markieren",card_editor_hint:"Programmsensoren werden deaktiviert angelegt: Ein hier nicht aufgef\xFChrtes Programm wird unter Einstellungen \u2192 Entit\xE4ten aktiviert.",card_edit:"Bearbeiten",card_edited_on:"Aus dem Speicher von {device} gelesen: \xC4ndern Sie dieses Programm dort.",edited_on_program:"Aus dem Speicher von {device} gelesen: \xC4ndern Sie {program} von {device}; eine hier gesendete \xC4nderung w\xFCrde quittiert und ginge verloren.",edited_on_setting:"von {device} gef\xFChrt: dort zu \xE4ndern",stored_only_badge:"nur gespeichert",stored_only_note:"Nur in diesem Ger\xE4t gespeichert: von der Anlage nicht befolgt (Warmwasser folgt dem Kaskadenmanager).",card_type_hint:"Geben Sie bis zu drei Zeitbereiche pro Tag ein, HH:MM-HH:MM, oder - f\xFCr keinen; nur ge\xE4nderte Tage werden geschrieben.",card_edit_admin:"Tage werden von Administratoren ge\xE4ndert, hier oder im Weishaupt-Panel.",card_not_writable:"Dieses Programm ist auf seinem Ger\xE4t nicht als beschreibbar nachgewiesen: nur lesbar.",card_writing_day:"{day}: wird geschrieben\u2026",card_written_day:"{day}: geschrieben und zur\xFCckgelesen",card_failed_day:"{day}: nicht geschrieben: {message}",card_no_switch:"Das Schreiben ist in den Optionen der Integration nicht aktiviert.",read_queued_one:"1 Lesevorgang angefordert (etwa {s} s).",read_queued_n:"{n} Lesevorg\xE4nge angefordert (etwa {s} s).",read_after_first_pass:"Sie kommen nach dem ersten Durchlauf, der auf einen Start folgt: {n} Lesevorg\xE4nge noch ausstehend, {wait}.",read_after_queue:"Sie kommen nach {n} bereits ausstehenden Lesevorg\xE4ngen, {wait}.",about_s:"etwa {n} s",about_min:"etwa {n} min",read_scope_menu:"Dieses Men\xFC einmal lesen",read_scope_device:"Dieses Ger\xE4t einmal lesen",read_scope_all:"Alles einmal lesen",read_scope_hint:"Liest die nicht mitgelesenen Werte einmal, nach den regelm\xE4\xDFig gelesenen.",read_price_one:"1 Lesevorgang, {time}.",read_price_n:"{n} Lesevorg\xE4nge, {time}.",read_start:"Starten",read_stop:"Stoppen",dismiss:"Schlie\xDFen",job_running:"Lesen: {done} von {total} angefragt, {read} mit Wert.",job_done:"Einmal gelesen: {read} von {total} mit Wert. Nicht aktuell gehalten: Lesen Sie eine Zeile mit, um sie aktuell zu halten.",job_stopped:"Gestoppt: {done} von {total} angefragt, {stopped} zur\xFCckgezogen.",job_reload:"Die Integration wurde neu geladen: Die noch nicht angefragten Lesevorg\xE4nge wurden verworfen.",bridge_scope_hint:"Liest jetzt alle diese Werte, mitgelesen oder nicht, nacheinander.",bridge_job_done:"Jetzt von der Bridge gelesen: {read} von {total} mit einem Wert.",bridge_no_answer:"Die Bridge hat f\xFCr {n} davon nicht rechtzeitig geantwortet.",bridge_not_read:"Von der Bridge nicht gelesen:",bridge_unexplained:"{n} nicht gelesen: Diese Bridge sagt nicht, warum (weishaupt2mqtt vor 0.2.0).",bridge_reason_read_failed:"kein g\xFCltiger Wert vom Ger\xE4t",bridge_reason_unknown_message:"keine Nachricht der Definitionen der Bridge",bridge_reason_invalid_payload:"kein Nachrichtenname, den die Bridge annimmt",read_once:"einmal gelesen",follow:"Mitlesen",follow_all:"Alle mitlesen",follow_none:"Keine mitlesen",follow_blocked:"von ihrem Ger\xE4t deaktiviert",follow_pending:"{n} \xC4nderungen anzuwenden: {enable} mitlesen, {disable} nicht mehr mitlesen.",follow_reload:"Home Assistant l\xE4dt die Integration etwa {s} s sp\xE4ter neu: Das Panel l\xE4dt ebenfalls neu, und laufende Lesevorg\xE4nge werden gestoppt.",follow_defaults_off:"{n} davon werden standardm\xE4\xDFig mitgelesen (Live-Werte, Zust\xE4nde, Z\xE4hler): Deaktiviert werden sie nicht mehr gelesen, ihr Verlauf endet, und Dashboards oder Automationen, die sie verwenden, finden sie nicht mehr.",follow_apply:"Anwenden",follow_discard:"Verwerfen",follow_done:"{enabled} aktiviert, {disabled} deaktiviert.",follow_reload_soon:"Home Assistant l\xE4dt die Integration in etwa {s} s neu.",follow_refused:"{n} nicht ge\xE4ndert: von ihrem Ger\xE4t oder Konfigurationseintrag deaktiviert oder nicht von dieser Integration.",writes_pill_on:"Schreiben: ein ({n}/{max})",writes_pill_off:"Schreiben: gesperrt",open_switch:"Schreibschalter \xF6ffnen",items_count:"{n} Elemente",items_count_one:"1 Element",fault_hide_zero:"Nullz\xE4hler ausblenden ({n})",fault_all_zero:"Alle gelesenen Z\xE4hler stehen auf 0.",copy_all:"jeden Tag",copy_weekdays:"Montag \u2013 Freitag",copy_weekend:"Samstag, Sonntag",search_placeholder:"Einstellung, Sensor, Code, Schl\xFCssel\u2026",search:"Suchen",search_clear:"Leeren",filter_all:"Alle",filter_writable:"Beschreibbar",filter_followed:"Mitgelesen",filter_unread:"Ungelesen",search_results:"{n} passende Zeilen",search_results_one:"1 passende Zeile",search_empty:"Keine Zeile passt zu dieser Suche.",bar_remove_hint:"{range} \u2014 zum Entfernen klicken",clear_day:"Leeren",follow_details:"Details anzeigen ({n})",overview:"\xDCbersicht",ov_title:"Anlagen\xFCbersicht",ov_boiler:"Kessel {n}",ov_oil_boiler:"\xD6l-Brennwertkessel",ov_system:"System",ov_running:"in Betrieb",ov_stopped:"aus",ov_running_of:"{n} von {total} in Betrieb",ov_silent:"({n} nicht gelesen)",ov_outside:"Au\xDFen",ov_flow:"Vorlauf",ov_set:"Sollwert {value}",ov_state:"Zustand",ov_output:"Leistung",ov_room_temp:"Raum",ov_flow_set:"Vorlauf-Sollwert",ov_pump:"Pumpe",ov_hot_water:"Warmwasser",ov_circuit:"Heizkreis",ov_room:"Fernbedienstation",ov_empty:"Noch nichts anzuzeigen: \xD6ffnen Sie ein Ger\xE4t und w\xE4hlen Sie Mitlesen bei den Werten, die hier erscheinen sollen.",ov_faults:"Anstehende Fehler",ov_fault_unknown:"Nicht bekannt: Derzeit wird kein Wert gelesen, der einen Fehler meldet.",ov_fault_bit:"Fehler gemeldet",ov_fault_code:"Fehler {code}",ov_faults_last:"(zuletzt bekannt: {n})",ov_last_faults:"Zuletzt bekannte Fehler",ov_last_faults_note:"Nicht unbedingt aktuell: vor dem Verlust der Verbindung empfangen.",fault_banner:"Fehler an {device}: {fault}",fault_banner_more:"und {n} weitere",fault_banner_open:"Fehlertabellen",fault_banner_value:"Wert anzeigen",inst_card_name:"Weishaupt-Anlage",inst_card_description:"Die Kessel, das System, Warmwasser, Heizkreise und anstehende Fehler auf einen Blick, nur lesend.",inst_card_empty:"Es wird kein Wert der Weishaupt-Integration angezeigt: Ihre Entit\xE4ten sind deaktiviert oder nicht geladen.",inst_card_gone:"Die f\xFCr diese Karte gew\xE4hlte Anlage gibt es nicht mehr: Im Editor der Karte eine andere w\xE4hlen.",inst_card_unavailable:"Die Anlage antwortet im Moment nicht: Ihre Werte kommen von selbst zur\xFCck.",inst_card_sections:"Angezeigte Felder",inst_card_every:"Alle Anlagen",inst_card_faults:"Anstehende Fehler",flow_card_name:"Weishaupt-Anlagenschema",flow_card_description:"Die Anlage als Hydraulikschema mit ihren aktuellen Werten: Kessel, Trennung, Heizkreise, Warmwasser. Nur lesend.",flow_card_editor_note:"Die Zeichnung ergibt sich aus den Ger\xE4ten und F\xFChlern der Anlage. Was der Bus nicht verr\xE4t, wird unten angegeben; es \xE4ndert nur die Zeichnung, an die Anlage wird nichts gesendet.",flow_boilers:"Kessel:",flow_supply:"Vorlauf",flow_return:"R\xFCcklauf",flow_primary:"prim\xE4r",flow_secondary:"sekund\xE4r",flow_plate_exchanger:"Plattenw\xE4rmetauscher",flow_low_loss_header:"Hydraulische Weiche",flow_circuit:"Heizkreis {n}",flow_direct:"direkt",flow_mixed:"Mischer",flow_valve_opening:"Mischer \xF6ffnet",flow_valve_closing:"Mischer schlie\xDFt",flow_valve_idle:"Mischer steht",flow_legend_idle:"au\xDFer Betrieb: blass",flow_circulation:"Zirkulation",flow_none:"Keine",flow_ed_corrected:"von Hand eingestellt",flow_ed_separation:"Hydraulische Trennung",flow_ed_detected:"Erkannt: {value}",flow_ed_circuits:"Heizkreise und Warmwasser",flow_ed_name:"Name",flow_ed_emitter:"Beheizt",flow_emitter_unknown:"Nicht angegeben",flow_emitter_radiator:"Heizk\xF6rper",flow_emitter_floor:"Fu\xDFbodenheizung",flow_ed_hidden:"Nicht zeichnen (nicht angeschlossen)",flow_ed_outputs:"Weitere Ausg\xE4nge des Systemmanagers",flow_ed_outputs_note:"Der Bus verr\xE4t, worauf ein Ausgang eingestellt ist, nicht was daran angeschlossen ist: Ein Ausgang wird gezeichnet, sobald sein Platz angegeben ist.",flow_ed_set_to:"Eingestellt auf: {value}",flow_ed_place:"Platz",flow_place_none:"Nicht gezeichnet",flow_place_boilers_flow:"Kesselseite, Vorlauf",flow_place_boilers_return:"Kesselseite, R\xFCcklauf",flow_place_circuits_flow:"Heizkreisseite, Vorlauf",flow_place_circuits_return:"Heizkreisseite, R\xFCcklauf",flow_place_hot_water:"Warmwasser-Zirkulation",journal:"Schreibjournal",journal_hint:"Jede von Home Assistant angeforderte \xC4nderung, \xFCber Neustarts hinweg aufbewahrt (die neuesten {n}).",journal_empty:"Noch keine \xC4nderung geschrieben.",journal_time:"Zeit",journal_user:"Benutzer",journal_what:"Einstellung",journal_change:"Vorher \u2192 nachher",journal_read_back:"Zur\xFCckgelesen",journal_result:"Ergebnis",journal_frames:"Telegramme",journal_refresh:"Aktualisieren",copy_program:"In ein anderes Programm kopieren",copy_program_to:"Diese Woche kopieren nach",copy_before:"Jetzt",copy_after:"Nach dem Kopieren",copy_same:"unver\xE4ndert",copy_nothing:"Die beiden Programme sind bereits gleich: nichts zu schreiben.",copy_over_limit:"Dieses Kopieren kann {writes} Schreibvorg\xE4nge erfordern, und {left} von {max} sind in dieser Stunde \xFCbrig: Es wird nichts geschrieben. Versuchen Sie es sp\xE4ter erneut, oder kopieren Sie weniger Tage, indem Sie das Programm bearbeiten.",copy_write:"{n} Tage schreiben",copy_write_one:"1 Tag schreiben",snapshots:"Momentaufnahmen der Einstellungen",logger:"Datenlogger",logger_intro:"Die Werte eines Ger\xE4ts \xFCber die Zeit, aus dem Verlauf von Home Assistant. Sie werden standardm\xE4\xDFig alle 5 Minuten gelesen: Das zeigt Verl\xE4ufe, keine Z\xFCndsequenz.",logger_device:"Ger\xE4t",logger_presets:"Vorlagen",preset_gas_boiler:"Gaskessel",preset_oil_boiler:"\xD6l-Brennwertkessel WTC-OB",preset_heating_circuit:"Heizkreis",logger_series:"Werte",logger_onoff:"Ein / Aus",logger_clear:"Keine",logger_period:"Zeitraum",logger_1h:"1 h",logger_6h:"6 h",logger_24h:"24 h",logger_7d:"7 Tage",logger_custom:"Benutzerdefiniert",logger_from:"Von",logger_to:"Bis",logger_custom_invalid:"W\xE4hlen Sie einen Beginn und ein sp\xE4teres Ende.",logger_refresh:"Aktualisieren",logger_csv:"Als CSV exportieren",logger_choose:"W\xE4hlen Sie eine Vorlage oder Werte zum Darstellen.",logger_no_channels:"Noch kein Ger\xE4t hat einen mitgelesenen Sensor mit Verlauf: W\xE4hlen Sie in den Ger\xE4tetabellen bei einigen Werten Mitlesen.",logger_no_recorder:"Der Verlauf von Home Assistant antwortet nicht (kein Recorder?): nichts darzustellen.",logger_no_data:"Kein Verlauf in diesem Zeitraum f\xFCr: {names}.",logger_gap:"keine Daten",logger_hourly:"\xDCber mehr als zwei Tage sind Zahlen die Stundenmittel der Langzeitstatistik von Home Assistant, wo sie gef\xFChrt wird; Ein/Aus-Zust\xE4nde und Sensoren ohne Statistik kommen aus dem Verlauf.",logger_hide_hint:"Klicken Sie einen Wert in der Legende an, um ihn aus- oder einzublenden.",logger_time:"Zeit",logger_onoff_unit:"ein = 1",logger_hourly_mean:"Stundenmittel",logger_on:"ein",logger_off:"aus",snapshots_hint:"Eine Momentaufnahme bewahrt die Einstellungen wie jetzt gelesen ({read} von {total} gelesen), um sie sp\xE4ter mit der Anlage oder einer anderen Momentaufnahme zu vergleichen. Eine nicht gelesene Einstellung ist nicht darin enthalten: Lesen Sie die Ger\xE4te zuerst einmal f\xFCr eine vollst\xE4ndige Momentaufnahme.",snapshot_name:"Name",snapshot_take:"Momentaufnahme von {n} Einstellungen erstellen",snapshots_empty:"Noch keine Momentaufnahme.",snapshot_count:"Einstellungen",snapshot_actions:"Aktionen",snapshot_compare:"Vergleichen",snapshot_delete:"L\xF6schen",snapshot_delete_confirm:"Endg\xFCltig l\xF6schen",snapshot_comparing:"{name} verglichen mit",snapshot_with:"Verglichen mit",snapshot_now:"jetzt",snapshot_now_column:"Jetzt",snapshot_now_hint:"Jetzt: die Werte, die das Panel gelesen hat, wie in seinen Tabellen angezeigt.",snapshot_differences:"{n} Einstellungen weichen ab.",snapshot_differences_one:"1 Einstellung weicht ab.",snapshot_same:"Keine Einstellung weicht ab unter denen, die in beiden gelesen wurden.",snapshot_absent:"nicht enthalten",snapshot_too_many:"Es werden {max} Momentaufnahmen aufbewahrt: L\xF6schen Sie eine, bevor Sie eine weitere erstellen.",snapshot_not_found:"Diese Momentaufnahme existiert nicht mehr: Sie wurde inzwischen gel\xF6scht.",spark_title:"Letzte 24 Stunden: {min} bis {max}. Verlauf \xF6ffnen.",curve_status_proposed:"vorgeschlagen",curve_status_accepted:"angenommen",curve_slope_chart:"Die Steilheit {slope} liegt au\xDFerhalb der am Bus belegten Steilheiten ({low} bis {high}): Diese Kennlinie beruht auf dem Diagramm des Herstellers.",curve_slope_beyond_chart:"Die Steilheit {slope} liegt au\xDFerhalb der am Bus belegten Steilheiten ({low} bis {high}) und au\xDFerhalb derer, die das Diagramm des Herstellers zeichnet ({chartLow} bis {chartHigh}): Gezeichnet wird nur der am Bus gelesene Bereich der Au\xDFentemperaturen, mit der fortgesetzten Formel (gepunktet).",curve_preview_of:"Vorschau: {name}",curve_title:"Heizkennlinie",curve_intro:"Vorlaufsollwert \xFCber der Au\xDFentemperatur gemischt, nach der Formel der Definitionen ({status}). Die Formel ist empirisch: Vergleichen Sie sie mit dem, was die Fernbedienstation sendet.",curve_established:"durch Ablesungen am Bus belegt",curve_chart_only:"nur aus dem Diagramm des Herstellers",curve_now:"Jetzt",curve_point:"Jetzt: {outside} au\xDFen, die Fernbedienstation sendet {published}.",curve_gap:"Die Formel ergibt {computed} bei der aktuellen Raumsolltemperatur ({room}), {difference} K Abweichung von dem, was die Fernbedienstation sendet.",curve_agrees:"Die Formel ergibt {computed}: h\xF6chstens 0,5 K Abweichung von dem, was die Fernbedienstation sendet.",curve_missing:"Noch nicht gelesen: {inputs}.",curve_none:"Kein Teil dieser Kennlinie liegt in den Bereichen der Formel (Steilheit {slope}): Es wird nichts gezeichnet.",curve_preview_line:"Vorschau, nichts geschrieben: Bei {outside} au\xDFen ergibt die Formel jetzt {before} und mit diesem Wert {after}.",curve_preview_drawn:"Die Vorschau ist in der Heizkennlinie oben gezeichnet.",curve_step:"Beim \xDCbergang \xFCber die Steilheit 10 zeigt das Diagramm des Herstellers einen Sprung von etwa 7 K; ob die Fernbedienstation ihn macht, ist nicht belegt.",curve_not_clamped:"Nicht auf die minimale Vorlauftemperatur begrenzt (gepunktete Linie): Die Fernbedienstation sendet Sollwerte darunter.",curve_assumed:"angenommen: die Formel fortgesetzt, weder am Bus gelesen noch im Diagramm des Herstellers",curve_unestablished_area:"schraffiert: nicht belegt (siehe unten)",curve_ne_title:"Was die Formel nicht belegt ({n})",curve_ne_x_beyond_established:"Au\xDFentemperaturen jenseits der am Bus gelesenen: Die gestrichelten Teile folgen dem Diagramm des Herstellers, auf etwa \xB11 K abgelesen.",curve_ne_slope_scaling:"Andere Steilheiten als {low} bis {high}: Wie sich die Kennlinie mit der Steilheit \xE4ndert, beruht auf dem Diagramm des Herstellers; eine solche Kennlinie wird daher nie durchgezogen gezeichnet.",curve_ne_jump_slope_9_5_to_10:"Der Sprung von etwa 7 K zwischen den Steilheiten 9,5 und 10 steht im Diagramm des Herstellers, aber kein Heizkreis wurde unter 10 gelesen: Bei einer Steilheit bis 10 kann die Kennlinie irgendwo im schraffierten Band liegen.",curve_ne_circuit_type:"Andere Heizkreistypen als Radiator 60 und Radiator 70 (Fu\xDFboden, Konvektor, universell) wurden nicht gesehen.",curve_ne_changeover:"Die Sommer-/Winter-Umschaltung wurde nie erreicht: Ob und wie die Fernbedienstation dar\xFCber das Heizen beendet (schraffiert, w\xE4rmere Seite), ist nicht bekannt.",curve_ne_flow_max:"Ob der gesendete Sollwert auf die maximale Vorlauftemperatur begrenzt wird (dar\xFCber schraffiert): Die gesehenen Sollwerte blieben darunter.",curve_ne_room_influence:"Die Wirkung des Raumeinflusses: Er war an allen gelesenen Fernbedienstationen ausgeschaltet.",curve_ne_module_and_manager_curves:"Die eigenen Kennlinien der Erweiterungsmodule und des Kaskadenmanagers: Mit einer Fernbedienstation folgen sie deren Sollwert.",curve_ne_mixing_ratio:"Wie die aktuelle und die gemittelte Au\xDFentemperatur je nach Geb\xE4udeart zum Wert \u201EAu\xDFentemperatur gemischt\u201C zusammengef\xFChrt werden."},nl:{title:"Weishaupt",menu:"Menu",installation:"Installatie",devices:"Apparaten",more_actions:"Meer acties",nav_boilers:"Ketels",nav_circuits:"Stookkringen",nav_installation:"Installatie",nav_fault_one:"1 fout",nav_faults:"{n} fouten",definitions:"Definities",programs:"Tijdprogramma's",loading:"Laden\u2026",no_installation:"Er is geen Weishaupt-installatie geladen.",unavailable:"ebusd antwoordt niet: de getoonde waarden zijn de laatst gelezen waarden.",bridge_offline:"De Weishaupt2MQTT-bridge is offline: de getoonde waarden zijn de laatst ontvangen waarden.",broker_unavailable:"Home Assistant is niet verbonden met de MQTT-broker: de getoonde waarden zijn de laatst ontvangen waarden.",value:"Waarde",name:"Naam",age:"Gelezen",range:"Bereik",write:"Schrijven",entity:"Entiteit",open:"Openen",comfort:"comfort",regulation:"regeling",read_only:"alleen lezen",not_loaded:"niet beschikbaar: zie Definities",not_listened:"niet gelezen",rows_unread:"{n} niet gelezen waarden",waiting:"wacht op de eerste lezing",not_available:"niet beschikbaar",seconds_ago:"{n} s geleden",minutes_ago:"{n} min geleden",hours_ago:"{n} u geleden",days_ago:"{n} d geleden",passive:"verzonden door het apparaat",experimental:"experimenteel: betekenis niet geverifieerd",clock_offset:"Klokmaster",clock_line:"{label}: {text}",clock_ahead:"{n} s voor",clock_behind:"{n} s achter",clock_on_time:"loopt gelijk",software:"Software",hardware:"Hardware",address:"Busadres",in_use:"In gebruik",source_bundled:"meegeleverd met de integratie",source_file:"bestand naast de configuratie: {file}",refused:"Niet gebruikte bestanden",mismatches:"Verschillen met ebusd",named_from_metadata:"Entiteiten benoemd volgens de definities",not_named:"Entiteiten die op een naam wachten",messages:"Berichten",usable:"{usable} van {messages} door ebusd geladen zoals beschreven",writes:"Schrijven",writes_off:"uitgeschakeld in de opties",switch_on:"schakelaar aan",switch_off:"schakelaar uit",capability:"runtime-checksum: {value}",cap_present:"aanwezig",cap_absent:"afwezig",cap_unknown:"onbekend",cap_not_checked:"niet gecontroleerd",mode_follow:"volgt de draaiende ebusd ({n} bekend)",mode_pinned:"vastgezet ({n} bekend)",per_hour:"{n} van {max} dit uur",ebusd:"ebusd",unknown_addresses:"Antwoordende adressen die geen enkele definitie kent",none:"geen",day_unread:"nog niet gelezen",day_none:"geen tijdvak",editable:"te wijzigen",not_editable:"alleen lezen: niet bewezen beschrijfbaar op dit apparaat",module_here:"Op dit adres antwoordt een uitbreidingsmodule, geen afstandsbedieningseenheid: hier wordt niets geschreven. Wijzig het op de stookkring van de module.",module_not_editable:"alleen lezen: hier antwoordt een uitbreidingsmodule",boiler_never_written:"niet geschreven: instelling van een ketel",boiler:"Ketelinstelling",boiler_writes_disabled:"schrijven naar ketels staat uit in de bridge",boiler_writes_blocked:"de bridge schrijft naar geen enkele ketel: zie Instellingen \u2192 Reparaties",boiler_note:"Instelling van de ketel, door dit project niet op een echte ketel geprobeerd: de bridge schrijft die alleen als de brander uit is (anders geweigerd) en controleert die, ongeveer drie minuten. U bevestigt de wijziging eerst.",writing_boiler:"Er wordt naar de ketel geschreven: ongeveer drie minuten. U kunt deze pagina verlaten; het logboek toont het resultaat.",confirm_boiler:"Naar de ketel schrijven",module_reason:"op dit adres antwoordt een uitbreidingsmodule, geen afstandsbedieningseenheid",not_read_program:"niet beschikbaar: zie Definities",program_not_listened:"\xE9\xE9n keer gelezen: volg het om het actueel te houden",write_hint:"Wijzigen schrijft een nieuwe waarde, als de schrijfschakelaar aan staat. Comfort: meteen geschreven; regeling: na een bevestiging.",description:"Beschrijving",no_sensor:"geen voeler",setting_off:"uit",kept:"behouden van v\xF3\xF3r de herlading, wordt binnenkort opnieuw gelezen",through:"via {circuit}",read_now:"Nu lezen",read_program:"Lezen ({s} s)",read_cost:"ongeveer {s} s, \xE9\xE9n keer gelezen",read_queued:"{n} aanvragen in de wachtrij; het raster vult zich naarmate ze beantwoord worden",readable:"{usable} van {readable} leesbare berichten door ebusd geladen zoals beschreven",not_usable:"Niet gelezen berichten",reason_write_only:"alleen schrijven",reason_device_absent:"apparaat niet op de bus",absent_circuit:"{circuit}: {n} berichten, apparaat niet op de bus",reason_mismatch:"niet geladen zoals beschreven",reason_superseded:"gedecodeerd door het eigen bericht van het apparaat",reason_not_established:"manager en ketel op \xE9\xE9n bus: niet vastgesteld",reason_experimental:"experimentele uitlezing: alleen met de experimentele uitlezingen van de bridge",reason_other:"niet gelezen",disabled:"uitgeschakeld",reloading:"De integratie werd herladen: opnieuw laden\u2026",read_only_settings:"Instellingen die alleen leesbaar blijven",edit:"Wijzigen",write_now:"Schrijven",cancel:"Annuleren",confirm:"Naar de regelaar schrijven",confirm_clock:"De tijd versturen",confirm_title:"Bevestigen: {setting} \u2014 {device}",current:"Huidige waarde",new_value:"Nieuwe waarde",allowed:"Toegelaten",path:"Geschreven naar busadres {address}, register {register}, vanaf bronadres {source} ({source_text}). Direct daarna teruggelezen.",path_short:"busadres {address}, register {register}, vanaf {source}",technical:"Technische details",regulation_note:"Deze instelling wijzigt hoe de verwarming geregeld wordt: ze wordt geschreven na uw bevestiging.",comfort_note:"Comfortinstelling: meteen geschreven en teruggelezen.",writing:"Schrijven\u2026",written_line:"{before} \u2192 {after}{frame}: {result}",not_written:"Niet geschreven: {message}",not_offered_writes_disabled:"schrijven is niet ingeschakeld in de opties",not_offered:"niet aangeboden op deze installatie: {reason}",not_offered_here:"niet aangeboden op deze installatie",switch_off_hint:"De schrijfschakelaar staat uit: zet hem aan om te schrijven.",edit_days:"Bewerken",write_days:"De gewijzigde dagen schrijven",discard:"Wijzigingen verwerpen",leave_unwritten:"Niet geschreven wijzigingen gaan verloren: {programs}. Toch verlaten?",copy_to:"Kopi\xEBren naar",copy:"Kopi\xEBren",cost:"{days} dagen gewijzigd: tot {writes} schrijfbewerkingen (alleen gewijzigde tijdvensters worden geschreven); {used} van {max} dit uur",cost_one:"1 dag gewijzigd: tot {writes} schrijfbewerkingen (alleen gewijzigde tijdvensters worden geschreven); {used} van {max} dit uur",interrupted:"geen antwoord van Home Assistant (verbinding onderbroken): de schrijfbewerking is misschien wel, misschien niet verstuurd; controleer de teruggelezen waarde",drag_hint:"Typ de tijdvakken, of sleep over de balk om er een toe te voegen in kwartieren; een klik op een tijdvak verwijdert het.",day_format:"gebruik HH:MM-HH:MM, tot drie tijdvakken, of -",day_quarter:"tijden moeten kwartieren zijn, van 00:00 tot 24:00",day_order:"een tijdvak moet na zijn begin eindigen",day_too_many:"hoogstens drie tijdvakken",day_overlap:"tijdvakken mogen niet overlappen",set_clock:"De klok instellen",options:"Opties",clock_confirm:"Zal de tijd van Home Assistant versturen op seconde 00 van de minuut ({send_at}), naar busadres fe vanaf bronadres 31. Als er bij het bevestigen minder dan ongeveer {lead} s over is, wordt de minuut erna gebruikt. Als de bus niet binnen {late} s na seconde 00 vrij is, wordt er niets verstuurd.",clock_sent:"{requested} verstuurd ({frame}): {result}",clock_current:"Klokmaster nu: {current}",col_device:"Apparaat",col_menu:"Menu",col_label:"Instelling",col_value:"Waarde",col_unit:"Eenheid",col_range:"Bereik (stap) of keuzes",col_writable:"Beschrijfbaar",col_code:"Fabrikantcode",col_scheme:"Codeschema",code:"Code",code_title:"{scheme}, document {document}",sort_by_code:"Sorteren op fabrikantcode",report_codes:"Fabrikantcodes: {schemes}.",report:"Afdrukbaar rapport",export_csv:"CSV exporteren",report_title:"Instellingen van de installatie",report_subtitle:"{date} \xB7 definities {version} \xB7 gelezen door de Weishaupt-integratie van Home Assistant",report_no_factory:"Fabriekswaarden: de definities bevatten ze nog niet. Een lege waarde werd niet gelezen toen het rapport werd opgesteld.",report_blocked:"De browser heeft het rapportvenster geblokkeerd: sta pop-ups toe voor Home Assistant en probeer het opnieuw.",faults:"Fouten",fault_history:"Foutgeheugen",fault_counters:"Foutentellers",fault_log:"Foutenhistoriek van de cascademanager (geselecteerde vermelding)",fault_code:"Code",fault_text:"Tekst",fault_slot:"Plaats",fault_values:"Waarden die ermee opgeslagen zijn",fault_number:"Fout",fault_count:"Aantal",fault_none:"geen fout opgeslagen",fault_unordered:"Volgorde onbekend: de schrijfwijzer naar de laatste vermelding wordt niet gelezen.",fault_no_time:"De ketel slaat bij een vermelding geen tijd op.",fault_log_fields:"Vermelding {id}: code {code}, type {type}, foutbron {device}, {time}",fault_log_hint:"De bedieningseenheid van de cascademanager selecteert de getoonde vermelding; een andere selecteren is een schrijfbewerking, die het paneel niet uitvoert.",faults_unread:"{n} van deze waarden zijn nog niet gelezen.",faults_read_once:"E\xE9n keer gelezen: niet actueel gehouden.",read_nothing:"Niets te lezen: deze waarden worden al gevolgd of zijn onderweg.",card_name:"Weishaupt-tijdprogramma",card_description:"Het weekraster van \xE9\xE9n tijdprogramma van een Weishaupt-regelaar.",card_no_entity:"Kies een programmasensor van de Weishaupt-integratie in de instellingen van de kaart.",card_missing:"{entity} bestaat niet, of is uitgeschakeld: schakel deze in via Instellingen \u2192 Entiteiten (programmasensoren worden uitgeschakeld aangemaakt).",card_unavailable:"{entity} is niet beschikbaar: ebusd of de regelaar antwoordt niet.",card_unread:"nog niet gelezen",card_editor_entity:"Programmasensor",card_editor_title:"Titel (optioneel)",card_editor_today:"Vandaag markeren",card_editor_hint:"Programmasensoren worden uitgeschakeld aangemaakt: een programma dat hier niet vermeld staat, schakelt u in via Instellingen \u2192 Entiteiten.",card_edit:"Bewerken",card_edited_on:"Gelezen uit het geheugen van {device}: wijzig dit programma daar.",edited_on_program:"Gelezen uit het geheugen van {device}: wijzig {program} van {device}; een wijziging die hierheen gestuurd wordt, zou bevestigd worden en verloren gaan.",edited_on_setting:"bijgehouden door {device}: daar wijzigen",stored_only_badge:"alleen opgeslagen",stored_only_note:"Alleen in dit apparaat opgeslagen: niet gevolgd door de installatie (warm water volgt de cascademanager).",card_type_hint:"Typ tot drie tijdvakken per dag, HH:MM-HH:MM, of - voor geen; alleen gewijzigde dagen worden geschreven.",card_edit_admin:"Dagen worden gewijzigd door beheerders, hier of in het Weishaupt-paneel.",card_not_writable:"Dit programma is op zijn apparaat niet bewezen beschrijfbaar: alleen lezen.",card_writing_day:"{day}: schrijven\u2026",card_written_day:"{day}: geschreven en teruggelezen",card_failed_day:"{day}: niet geschreven: {message}",card_no_switch:"Schrijven is niet ingeschakeld in de opties van de integratie.",read_queued_one:"1 lezing gevraagd (ongeveer {s} s).",read_queued_n:"{n} lezingen gevraagd (ongeveer {s} s).",read_after_first_pass:"Ze komen na de eerste ronde die op een start volgt: nog {n} lezingen te gaan, {wait}.",read_after_queue:"Ze komen na {n} lezingen die al te gaan zijn, {wait}.",about_s:"ongeveer {n} s",about_min:"ongeveer {n} min",read_scope_menu:"Dit menu \xE9\xE9n keer lezen",read_scope_device:"Dit apparaat \xE9\xE9n keer lezen",read_scope_all:"Alles \xE9\xE9n keer lezen",read_scope_hint:"Leest de waarden die niet gevolgd worden \xE9\xE9n keer, na de regelmatig gelezen waarden.",read_price_one:"1 lezing, {time}.",read_price_n:"{n} lezingen, {time}.",read_start:"Starten",read_stop:"Stoppen",dismiss:"Sluiten",job_running:"Bezig met lezen: {done} van {total} aangevraagd, {read} met een waarde.",job_done:"E\xE9n keer gelezen: {read} van {total} met een waarde. Niet actueel gehouden: volg een rij om ze bij te houden.",job_stopped:"Gestopt: {done} van {total} aangevraagd, {stopped} ingetrokken.",job_reload:"De integratie werd herladen: de nog niet aangevraagde lezingen zijn vervallen.",bridge_scope_hint:"Leest nu al deze waarden, gevolgd of niet, na elkaar.",bridge_job_done:"Nu door de bridge gelezen: {read} van {total} met een waarde.",bridge_no_answer:"De bridge antwoordde niet op tijd voor {n} ervan.",bridge_not_read:"Niet gelezen door de bridge:",bridge_unexplained:"{n} niet gelezen: deze bridge zegt niet waarom (weishaupt2mqtt v\xF3\xF3r 0.2.0).",bridge_reason_read_failed:"geen geldige waarde van het apparaat",bridge_reason_unknown_message:"geen bericht van de definities van de bridge",bridge_reason_invalid_payload:"geen berichtnaam die de bridge aanneemt",read_once:"\xE9\xE9n keer gelezen",follow:"Volgen",follow_all:"Alles volgen",follow_none:"Niets volgen",follow_blocked:"uitgeschakeld door zijn apparaat",follow_pending:"{n} wijzigingen toe te passen: {enable} te volgen, {disable} niet meer te volgen.",follow_reload:"Home Assistant herlaadt de integratie ongeveer {s} s later: het paneel herlaadt mee, en lopende lezingen stoppen.",follow_defaults_off:"{n} ervan worden standaard gevolgd (actuele waarden, toestanden, tellers): uitgeschakeld worden ze niet meer gelezen, stopt hun geschiedenis, en vinden dashboards of automatiseringen die ze gebruiken ze niet meer.",follow_apply:"Toepassen",follow_discard:"Verwerpen",follow_done:"{enabled} ingeschakeld, {disabled} uitgeschakeld.",follow_reload_soon:"Home Assistant herlaadt de integratie over ongeveer {s} s.",follow_refused:"{n} niet gewijzigd: uitgeschakeld door hun apparaat of configuratie-item, of niet van deze integratie.",writes_pill_on:"Schrijven: aan ({n}/{max})",writes_pill_off:"Schrijven: vergrendeld",open_switch:"Schrijfschakelaar openen",items_count:"{n} items",items_count_one:"1 item",fault_hide_zero:"Tellers op nul verbergen ({n})",fault_all_zero:"Alle gelezen tellers staan op 0.",copy_all:"elke dag",copy_weekdays:"maandag \u2013 vrijdag",copy_weekend:"zaterdag, zondag",search_placeholder:"Instelling, sensor, code, sleutel zoeken\u2026",search:"Zoeken",search_clear:"Wissen",filter_all:"Alle",filter_writable:"Beschrijfbaar",filter_followed:"Gevolgd",filter_unread:"Niet gelezen",search_results:"{n} overeenkomende rijen",search_results_one:"1 overeenkomende rij",search_empty:"Geen enkele rij komt overeen met deze zoekopdracht.",bar_remove_hint:"{range} \u2014 klik om te verwijderen",clear_day:"Wissen",follow_details:"Details tonen ({n})",overview:"Overzicht",ov_title:"Overzicht van de installatie",ov_boiler:"Ketel {n}",ov_oil_boiler:"Stookoliecondensatieketel",ov_system:"Systeem",ov_running:"in bedrijf",ov_stopped:"uit",ov_running_of:"{n} van {total} in bedrijf",ov_silent:"({n} niet gelezen)",ov_outside:"Buiten",ov_flow:"Vertrek",ov_set:"gewenst {value}",ov_state:"Toestand",ov_output:"Vermogen",ov_room_temp:"Ruimte",ov_flow_set:"Gewenst vertrek",ov_pump:"Pomp",ov_hot_water:"Warm water",ov_circuit:"Stookkring",ov_room:"Afstandsbedieningseenheid",ov_empty:"Nog niets te tonen: open een apparaat en vink Volgen aan bij de waarden die hier moeten staan.",ov_faults:"Actieve fouten",ov_fault_unknown:"Onbekend: er wordt op dit moment geen waarde gelezen die een fout meldt.",ov_fault_bit:"fout gemeld",ov_fault_code:"fout {code}",ov_faults_last:"(laatst bekend: {n})",ov_last_faults:"Laatst bekende fouten",ov_last_faults_note:"Niet per se actueel: ontvangen voordat de verbinding wegviel.",fault_banner:"Fout op {device}: {fault}",fault_banner_more:"en nog {n}",fault_banner_open:"Fouttabellen",fault_banner_value:"De waarde tonen",inst_card_name:"Weishaupt-installatie",inst_card_description:"De ketels, het systeem, warm water, stookkringen en actieve fouten in \xE9\xE9n oogopslag, alleen lezen.",inst_card_empty:"Er wordt geen waarde van de Weishaupt-integratie getoond: haar entiteiten zijn uitgeschakeld of niet geladen.",inst_card_gone:"De voor deze kaart gekozen installatie bestaat niet meer: kies een andere in de editor van de kaart.",inst_card_unavailable:"De installatie antwoordt momenteel niet: haar waarden komen vanzelf terug.",inst_card_sections:"Getoonde vakken",inst_card_every:"Alle installaties",inst_card_faults:"Actieve fouten",flow_card_name:"Weishaupt-installatieschema",flow_card_description:"De installatie als hydraulisch schema met de actuele waarden: ketels, scheiding, verwarmingskringen, warm water. Alleen lezen.",flow_card_editor_note:"De tekening volgt uit de apparaten en voelers van de installatie. Wat de bus niet vertelt, wordt hieronder aangegeven; alleen de tekening verandert, er wordt niets naar de installatie gestuurd.",flow_boilers:"Ketels:",flow_supply:"aanvoer",flow_return:"retour",flow_primary:"primair",flow_secondary:"secundair",flow_plate_exchanger:"Platenwisselaar",flow_low_loss_header:"Open verdeler",flow_circuit:"Kring {n}",flow_direct:"direct",flow_mixed:"mengklep",flow_valve_opening:"mengklep opent",flow_valve_closing:"mengklep sluit",flow_valve_idle:"mengklep in rust",flow_legend_idle:"niet in bedrijf: vervaagd",flow_circulation:"Circulatie",flow_none:"Geen",flow_ed_corrected:"met de hand ingesteld",flow_ed_separation:"Hydraulische scheiding",flow_ed_detected:"Gedetecteerd: {value}",flow_ed_circuits:"Verwarmingskringen en warm water",flow_ed_name:"Naam",flow_ed_emitter:"Verwarmt",flow_emitter_unknown:"Niet aangegeven",flow_emitter_radiator:"Radiatoren",flow_emitter_floor:"Vloerverwarming",flow_ed_hidden:"Niet tekenen (niet aangesloten)",flow_ed_outputs:"Andere uitgangen van de systeemmanager",flow_ed_outputs_note:"De bus vertelt waarop een uitgang is ingesteld, niet wat erop is aangesloten: een uitgang wordt getekend zodra zijn plaats is aangegeven.",flow_ed_set_to:"Ingesteld op: {value}",flow_ed_place:"Plaats",flow_place_none:"Niet getekend",flow_place_boilers_flow:"Ketelzijde, aanvoer",flow_place_boilers_return:"Ketelzijde, retour",flow_place_circuits_flow:"Kringzijde, aanvoer",flow_place_circuits_return:"Kringzijde, retour",flow_place_hot_water:"Warmwatercirculatie",journal:"Schrijflogboek",journal_hint:"Elke wijziging die vanuit Home Assistant gevraagd werd, bewaard over herstarts heen (de {n} nieuwste).",journal_empty:"Nog geen wijziging geschreven.",journal_time:"Tijd",journal_user:"Gebruiker",journal_what:"Instelling",journal_change:"Voor \u2192 na",journal_read_back:"Teruggelezen",journal_result:"Resultaat",journal_frames:"Telegrammen",journal_refresh:"Vernieuwen",copy_program:"Naar een ander programma kopi\xEBren",copy_program_to:"Deze week kopi\xEBren naar",copy_before:"Nu",copy_after:"Na het kopi\xEBren",copy_same:"ongewijzigd",copy_nothing:"De twee programma's zijn al gelijk: niets te schrijven.",copy_over_limit:"Deze kopie kan {writes} schrijfbewerkingen vergen en er blijven er {left} van {max} over dit uur: er wordt niets geschreven. Probeer het later opnieuw, of kopieer minder dagen door het programma te bewerken.",copy_write:"{n} dagen schrijven",copy_write_one:"1 dag schrijven",snapshots:"Momentopnamen van de instellingen",logger:"Datalogger",logger_intro:"De waarden van een apparaat in de tijd, uit de geschiedenis van Home Assistant. Ze worden standaard elke 5 minuten gelezen: dit toont trends, geen ontstekingsvolgorde.",logger_device:"Apparaat",logger_presets:"Voorinstellingen",preset_gas_boiler:"Gasketel",preset_oil_boiler:"Stookoliecondensatieketel WTC-OB",preset_heating_circuit:"Stookkring",logger_series:"Waarden",logger_onoff:"Aan / uit",logger_clear:"Geen",logger_period:"Periode",logger_1h:"1 u",logger_6h:"6 u",logger_24h:"24 u",logger_7d:"7 dagen",logger_custom:"Aangepast",logger_from:"Van",logger_to:"Tot",logger_custom_invalid:"Kies een begin en een later einde.",logger_refresh:"Vernieuwen",logger_csv:"Exporteren als CSV",logger_choose:"Kies een voorinstelling of waarden om te tekenen.",logger_no_channels:"Nog geen apparaat heeft een gevolgde sensor met geschiedenis: volg er enkele in de tabellen van de apparaten.",logger_no_recorder:"De geschiedenis van Home Assistant antwoordt niet (geen recorder?): er is niets te tekenen.",logger_no_data:"Geen geschiedenis in deze periode voor: {names}.",logger_gap:"geen gegevens",logger_hourly:"Over meer dan twee dagen zijn getallen de uurgemiddelden van de langetermijnstatistieken van Home Assistant, waar die worden bijgehouden; aan/uit-toestanden en sensoren zonder statistieken komen uit de geschiedenis.",logger_hide_hint:"Klik op een waarde in de legenda om ze te verbergen of te tonen.",logger_time:"Tijd",logger_onoff_unit:"aan = 1",logger_hourly_mean:"uurgemiddelde",logger_on:"aan",logger_off:"uit",snapshots_hint:"Een momentopname bewaart de instellingen zoals ze nu gelezen zijn ({read} van {total} gelezen), om ze later te vergelijken met de installatie of een andere momentopname. Een niet gelezen instelling zit er niet in: lees de apparaten eerst \xE9\xE9n keer voor een volledige momentopname.",snapshot_name:"Naam",snapshot_take:"Een momentopname van {n} instellingen maken",snapshots_empty:"Nog geen momentopname.",snapshot_count:"Instellingen",snapshot_actions:"Acties",snapshot_compare:"Vergelijken",snapshot_delete:"Verwijderen",snapshot_delete_confirm:"Definitief verwijderen",snapshot_comparing:"{name} vergeleken met",snapshot_with:"Vergeleken met",snapshot_now:"nu",snapshot_now_column:"Nu",snapshot_now_hint:"Nu: de waarden die het paneel gelezen heeft, zoals getoond in zijn tabellen.",snapshot_differences:"{n} instellingen verschillen.",snapshot_differences_one:"1 instelling verschilt.",snapshot_same:"Geen enkele instelling verschilt onder die welke in beide gelezen zijn.",snapshot_absent:"zit er niet in",snapshot_too_many:"Er worden {max} momentopnamen bewaard: verwijder er een voordat u een nieuwe maakt.",snapshot_not_found:"Deze momentopname bestaat niet meer: ze werd intussen verwijderd.",spark_title:"Laatste 24 uur: {min} tot {max}. De geschiedenis openen.",curve_status_proposed:"voorgesteld",curve_status_accepted:"aanvaard",curve_slope_chart:"Steilheid {slope} ligt buiten de op de bus vastgestelde steilheden ({low} tot {high}): deze curve steunt op het diagram van de fabrikant.",curve_slope_beyond_chart:"Steilheid {slope} ligt buiten de op de bus vastgestelde steilheden ({low} tot {high}) en buiten die welke het diagram van de fabrikant tekent ({chartLow} tot {chartHigh}): alleen het op de bus gelezen bereik van buitentemperaturen wordt getekend, met de doorgetrokken formule (gestippeld).",curve_preview_of:"Voorbeeld: {name}",curve_title:"Stookcurve",curve_intro:"Gewenste vertrektemperatuur tegenover de buitentemperatuur gemengd, volgens de formule van de definities ({status}). De formule is empirisch: vergelijk ze met wat de afstandsbedieningseenheid verzendt.",curve_established:"vastgesteld met uitlezingen van de bus",curve_chart_only:"alleen uit het diagram van de fabrikant",curve_now:"Nu",curve_point:"Nu: {outside} buiten, de afstandsbedieningseenheid verzendt {published}.",curve_gap:"De formule geeft {computed} bij de actuele gewenste ruimtetemperatuur ({room}), {difference} K verschil met wat de afstandsbedieningseenheid verzendt.",curve_agrees:"De formule geeft {computed}: hoogstens 0,5 K verschil met wat de afstandsbedieningseenheid verzendt.",curve_missing:"Nog niet gelezen: {inputs}.",curve_none:"Geen deel van deze curve valt binnen de bereiken van de formule (steilheid {slope}): er wordt niets getekend.",curve_preview_line:"Voorbeeld, er wordt niets geschreven: bij {outside} buiten geeft de formule nu {before} en met deze waarde {after}.",curve_preview_drawn:"Het voorbeeld is getekend in de stookcurve hierboven.",curve_step:"Bij de overgang over steilheid 10 toont het diagram van de fabrikant een sprong van ongeveer 7 K; of de afstandsbedieningseenheid die maakt, is niet vastgesteld.",curve_not_clamped:"Niet begrensd op de minimale vertrektemperatuur (stippellijn): de afstandsbedieningseenheid verzendt gewenste waarden eronder.",curve_assumed:"aangenomen: de formule doorgetrokken, noch op de bus gelezen noch in het diagram van de fabrikant",curve_unestablished_area:"gearceerd: niet vastgesteld (zie hieronder)",curve_ne_title:"Wat de formule niet vaststelt ({n})",curve_ne_x_beyond_established:"Buitentemperaturen voorbij die op de bus gelezen: de gestreepte delen volgen het diagram van de fabrikant, afgelezen op ongeveer \xB11 K.",curve_ne_slope_scaling:"Andere steilheden dan {low} tot {high}: hoe de curve met de steilheid verandert, steunt op het diagram van de fabrikant; zo'n curve wordt dus nooit doorgetrokken getekend.",curve_ne_jump_slope_9_5_to_10:"De sprong van ongeveer 7 K tussen steilheid 9,5 en 10 staat in het diagram van de fabrikant, maar geen stookkring werd onder 10 gelezen: bij een steilheid tot 10 kan de curve overal in de gearceerde band liggen.",curve_ne_circuit_type:"Andere stookkringtypes dan radiator 60 en radiator 70 (vloer, convector, universeel) werden niet gezien.",curve_ne_changeover:"De zomer-/winteromschakeling werd nooit bereikt: of en hoe de afstandsbedieningseenheid erboven stopt met verwarmen (gearceerd, warmere kant), is niet bekend.",curve_ne_flow_max:"Of de verzonden gewenste waarde begrensd wordt op de maximale vertrektemperatuur (erboven gearceerd): de geziene waarden bleven eronder.",curve_ne_room_influence:"Het effect van de ruimte-invloed: die stond uit op elke gelezen afstandsbedieningseenheid.",curve_ne_module_and_manager_curves:"De eigen curves van de uitbreidingsmodules en de cascademanager: met een afstandsbedieningseenheid volgen ze haar gewenste waarde.",curve_ne_mixing_ratio:"Hoe de actuele en de gemiddelde buitentemperatuur per gebouwtype samengevoegd worden tot de waarde \u201Cbuitentemperatuur gemengd\u201D."}},K={en:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],fr:["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"],de:["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],nl:["Maandag","Dinsdag","Woensdag","Donderdag","Vrijdag","Zaterdag","Zondag"],pl:["Poniedzia\u0142ek","Wtorek","\u015Aroda","Czwartek","Pi\u0105tek","Sobota","Niedziela"],it:["Luned\xEC","Marted\xEC","Mercoled\xEC","Gioved\xEC","Venerd\xEC","Sabato","Domenica"]},Dn={en:"en-GB",fr:"fr-FR",de:"de-DE",nl:"nl-NL",pl:"pl-PL",it:"it-IT"},Mn=["pl","it"];function ae(s){return Dn[s]??Dn.en}function Ct(s){let r=(s??"en").split("-")[0];return r in oe||Mn.includes(r)?r:"en"}function a(s,r,e={}){return(oe[s]?.[r]??oe.en[r]??r).replace(/\{(\w+)\}/g,(n,i)=>String(e[i]??`{${i}}`))}function k(s,r){return s?s[r]??s.en??Object.values(s)[0]??"":""}var xe="-";var Cs=["write_failed","write_unknown","no_read_back","boiler_doubtful","boiler_state_unreadable","boiler_write_running","boiler_busy","boiler_fault","boiler_dhw","boiler_status_unknown","boiler_check_byte","boiler_store_differs"];function Ln(s,r,e,t){return r&&Cs.includes(r)?t?`${t}: ${e}`:e:t?a(s,"card_failed_day",{day:t,message:e}):a(s,"not_written",{message:e})}function Se(s,r){let e=Number(r);return r===""||!Number.isFinite(e)?!1:s.absent!==null&&s.absent!==void 0&&e===s.absent?!0:s.absent_below!==null&&s.absent_below!==void 0&&e<s.absent_below}function Be(s,r){let e=Number(r);return r!==""&&Number.isFinite(e)&&s.off!==null&&s.off!==void 0&&e===s.off}function Ht(s,r){return/^-?\d+\.\d+$/.test(s)&&r!=="en"?s.replace(".",","):s}function re(s,r){return r==="en"||!/^-?\d+\.\d+(?![\d.])/.test(s)?s:s.replace(/(^|[^\d.])(\d+)\.(\d+)(?![\d.])/g,"$1$2,$3")}function Re(s,r,e){if(!r)return null;let t=r.values[s.index];if(t===void 0)return null;if(t===xe)return a(e,"not_available");if(Se(s,t))return a(e,"no_sensor");if(Be(s,t))return a(e,"setting_off");if(s.values){let i=s.values[t];return i?k(i,e):r.fault?.index===s.index?r.fault.text:t}let n=Ht(t,e);return s.unit?`${n} ${s.unit}`:n}function On(s,r){let e=t=>t.split(" (")[0].trim().toLowerCase();return!s||e(s)===e(r)}function te(s,r){for(let e of s.messages??[s.message]){let t=r[e];if(t)return t}return null}function Fn(s,r){let e=new Map,t=[];for(let n of s)if(n.reason==="device_absent"){let i=n.key.split("/")[0];e.set(i,(e.get(i)??0)+1)}else t.push(`${n.key}: ${a(r,`reason_${n.reason}`)}`);for(let[n,i]of e)t.push(a(r,"absent_circuit",{circuit:n,n:i}));return t}function Nt(s,r){let e=r?.values[s.index];if(e===void 0||e===""||e===xe||Be(s,e))return"";let t=s.writable?.options;if(t){let n=t.find(i=>i.name===e);return n?String(n.raw):""}return Number.isNaN(Number(e))?"":e}function We(s){return s.read?!s.entity_id&&!s.passive?"not_listened":"waiting":"not_loaded"}var Ds=3;function Bn(s,r,e=()=>!1){let t=i=>te(i,r)===null&&We(i)!=="waiting"&&!(i.writable?.offered&&!i.edited_on)&&!e(i),n=s.filter(t);return n.length<Ds||n.length===s.length?{shown:s,folded:[]}:{shown:s.filter(i=>!t(i)),folded:n}}function Wn(s,r){let e=Math.max(0,Math.round(s));return e<90?a(r,"seconds_ago",{n:e}):e<90*60?a(r,"minutes_ago",{n:Math.round(e/60)}):e<36*3600?a(r,"hours_ago",{n:Math.round(e/3600)}):a(r,"days_ago",{n:Math.round(e/86400)})}function V(s,r){return new Intl.NumberFormat(ae(r),{maximumFractionDigits:3,useGrouping:!1}).format(s).replace("-","\u2212")}function Vn(s,r,e){if(!s||s.min==null&&s.max==null)return"";let t=i=>i==null?"\u2026":V(i,e),n=`${t(s.min)} \u2026 ${t(s.max)}${r?` ${r}`:""}`;return s.step?`${n} (${V(s.step,e)})`:n}function Lt(s,r="en"){return s.values||s.writable?.options?"":Vn(s.range,s.unit,r)}var In=3,Dt=15;function Te(s){let r=s.trim();if(r===""||r==="-")return{ranges:[]};let e=[];for(let t of r.split(",")){let n=/^\s*(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\s*$/.exec(t);if(!n)return{error:"day_format"};let[i,o,l,c]=n.slice(1).map(Number),d=i*60+o,h=l*60+c;if([o,c].some(g=>g%Dt)||d>1440||h>1440||o>45||c>45)return{error:"day_quarter"};if(d>=h)return{error:"day_order"};e.push([d,h])}if(e.length>In)return{error:"day_too_many"};e.sort((t,n)=>t[0]-n[0]);for(let t=1;t<e.length;t++)if(e[t][0]<e[t-1][1])return{error:"day_overlap"};return{ranges:e}}function be(s){let r=Math.floor(s/60),e=s%60;return`${String(r).padStart(2,"0")}:${String(e).padStart(2,"0")}`}function ve(s){return s.length?s.map(([r,e])=>`${be(r)}-${be(e)}`).join(", "):"-"}function it(s,r){let e=i=>Math.round(Math.min(1,Math.max(0,i))*1440/Dt)*Dt,t=Math.min(e(s),e(r)),n=Math.max(e(s),e(r));return n===t&&(n=Math.min(1440,t+60)),[t,n]}function qn(s,r,e){let[t,n]=it(r,e),i=[];for(let[l,c]of s)l<=n&&c>=t?(t=Math.min(t,l),n=Math.max(n,c)):i.push([l,c]);let o=[...i,[t,n]].sort((l,c)=>l[0]-c[0]);return o.length>In?null:o}function Pn(s){let[r,e]=s.split(":").map(t=>Number(t));return r*60+(e||0)}function Kn(s){return s.map(([r,e])=>{let t=Pn(r),n=Pn(e);return{left:t/1440*100,width:Math.max(0,n-t)/1440*100,text:`${r}-${e}`}})}function ot(s){let r=[],e=(t,n)=>{for(let i of s.filter(o=>o.parent===t))r.push([i,n]),e(i.id,n+1)};e("",0);for(let t of s)r.some(([n])=>n.id===t.id)||r.push([t,0]);return r}function Ve(s,r,e){let t=[];for(let n of s.devices){let i=new Map(n.menus.map(d=>[d.id,d])),o=d=>{let h=[];for(let g=i.get(d);g;g=i.get(g.parent))h.unshift(k(g.label,e));return h.join(" \u203A ")},l=new Map(ot(n.menus).map(([d],h)=>[d.id,h])),c=n.rows.filter(d=>d.kind==="setting").sort((d,h)=>(l.get(d.menu)??999)-(l.get(h.menu)??999));for(let d of c){let h=te(d,r),g=h?.values[d.index],_,b=d.values?"":d.unit??"";g!==void 0&&(Se(d,g)||Be(d,g))?(_=Re(d,h,e),b=""):g===void 0?_=a(e,We(d)):g===xe?_=a(e,"not_available"):_=d.values&&k(d.values[g],e)||g;let w=d.values||d.writable?.options,$=d.writable?.minimum!=null?{min:d.writable.minimum,max:d.writable.maximum,step:d.writable.step}:d.range,m=(d.writable?.options??[]).map(x=>k(x.label,e)),S=m.length?d.type==="TTQ"?`${m[0]} \u2026 ${m[m.length-1]}`:m.join(", "):d.values?Object.values(d.values).map(x=>k(x,e)).join(", "):"";t.push({key:d.key,raw:g===void 0||g===xe?null:g,device:k(n.label,e),menu:o(d.menu),label:k(d.label,e),value:_,unit:b,range:w?S:Vn($,null,e),writable:d.writable?a(e,d.writable.risk):a(e,"read_only"),code:Wt(d),scheme:[...new Set((d.vendor_codes??[]).map(x=>Pt(x,e)))].join(", ")})}}return t}var Un=["device","menu","label","value","unit","range","writable","code","scheme"],Hn=["menu","label","code","value","unit","range","writable"];function Ms(s){return Un.map(r=>a(s,`col_${r}`))}function Gn(s,r){return Ot([Ms(r),...s.map(e=>Un.map(t=>e[t]))],r)}function Ot(s,r){let e=r==="en"?",":";",t=n=>n.includes(e)||/["\n\r]/.test(n)?`"${n.replace(/"/g,'""')}"`:n;return"\uFEFF"+s.map(n=>n.map(t).join(e)).join(`\r
`)+`\r
`}function he(s){return s.replace(/[&<>"']/g,r=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[r])}function Zn(s,r,e){let t=[...new Set(s.map(o=>o.device))],n=Hn.map(o=>a(r,`col_${o}`)),i=t.map(o=>{let l=s.filter(h=>h.device===o),c=[...new Set(l.flatMap(h=>h.scheme?h.scheme.split(", "):[]))],d=c.length?`<p>${he(a(r,"report_codes",{schemes:c.join(", ")}))}</p>`:"";return`<section><h2>${he(o)}</h2><table><thead><tr>${n.map(h=>`<th>${he(h)}</th>`).join("")}</tr></thead><tbody>${l.map(h=>`<tr>${Hn.map(g=>`<td>${he(h[g])}</td>`).join("")}</tr>`).join("")}</tbody></table>${d}</section>`});return`<!doctype html><html lang="${r}"><head><meta charset="utf-8"><title>${he(e.title)}</title>
<style>
@page{size:A4;margin:15mm 12mm}
body{font:10pt system-ui,sans-serif;margin:16px;color:#000;background:#fff}
h1{font-size:15pt;margin:0 0 4px}h2{font-size:12pt;margin:16px 0 6px}p{margin:0 0 8px;color:#333}
table{border-collapse:collapse;width:100%;table-layout:auto}
th,td{border:1px solid #999;padding:4px 7px;text-align:left;vertical-align:top;overflow-wrap:anywhere}
th{background:#eee}thead{display:table-header-group}tfoot{display:table-footer-group}
tr,td,th{break-inside:avoid;page-break-inside:avoid}
@media print{body{margin:0}h2{break-after:avoid;page-break-after:avoid}th{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body><h1>${he(e.title)}</h1><p>${he(e.subtitle)}</p>${i.join("")}
<p>${he(a(r,"report_no_factory"))}</p></body></html>`}function at(s,r){if(s.queued===0)return a(r,"read_nothing");let e=a(r,s.queued===1?"read_queued_one":"read_queued_n",{n:s.queued,s:s.seconds});if(s.ahead===0)return e;let t=s.wait>=90?Math.round(s.wait/60):0,n=t?a(r,"about_min",{n:t}):a(r,"about_s",{n:s.wait});return`${e} ${a(r,s.first_pass?"read_after_first_pass":"read_after_queue",{n:s.ahead,wait:n})}`}function Jn(s){return s.getHours()*60+s.getMinutes()}function Yn(s){return(s.getDay()+6)%7+1}function Nn(s,r){return s>=90?a(r,"about_min",{n:Math.round(s/60)}):a(r,"about_s",{n:s})}function Qn(s,r){if(s.queued===0)return a(r,"read_nothing");let e=a(r,s.queued===1?"read_price_one":"read_price_n",{n:s.queued,time:Nn(s.seconds,r)});return s.ahead===0?e:`${e} ${a(r,s.first_pass?"read_after_first_pass":"read_after_queue",{n:s.ahead,wait:Nn(s.wait,r)})}`}function Ft(s,r){let e=s.not_read!==void 0,t=s.stopped?a(r,"job_stopped",{done:s.done,total:s.total,stopped:s.stopped}):s.ended?a(r,e?"bridge_job_done":"job_done",{read:s.read,total:s.total}):a(r,"job_running",{done:s.done,total:s.total,read:s.read});return s.no_answer&&(t+=` ${a(r,"bridge_no_answer",{n:s.no_answer})}`),t}function Xn(s,r,e){if(s.not_read===void 0)return[];if(s.not_read===null){let t=s.done-s.read-(s.no_answer??0);return s.ended&&t>0?[a(e,"bridge_unexplained",{n:t})]:[]}return s.not_read.map(t=>{let n=`bridge_reason_${t.reason}`,i=oe.en[n]?a(e,n):[t.reason,t.detail].filter(Boolean).join(": ");return`${r(t.key)??t.key}: ${i}`})}function Bt(s,r){let e=new Map(r.filter(o=>!!o&&!o.blocked).map(o=>[o.entity_id,o])),t=[],n=[],i=0;for(let[o,l]of Object.entries(s)){let c=e.get(o);!c||c.enabled===l||(l?t.push(o):(n.push(o),c.default&&(i+=1)))}return{enable:t.sort(),disable:n.sort(),defaultsOff:i}}function lt(s,r,e){let t={...s};for(let n of r)!n||n.blocked||(n.enabled===e?delete t[n.entity_id]:t[n.entity_id]=e);return t}function Fe(s){return s.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function Mt(s){return s.replace(/\s+/g,"").toLowerCase()}function er(s,r,e){if(s==null)return"-";if(!r)return String(s);let t=k(r.label,e);return r.codes===String(s)?`${s} \u2013 ${t}`:`${s} (${r.codes} \u2013 ${t})`}function Wt(s){return(s.vendor_codes??[]).map(r=>r.code).join(", ")}function Pt(s,r){let e=k(s.scheme_label,r)||s.scheme;return s.document?a(r,"code_title",{scheme:e,document:s.document}):e}function tr(s,r){let e=s.vendor_codes??[],t=[...new Set(e.map(n=>Pt(n,r)))];return t.length===1?t[0]:e.map(n=>`${n.code}: ${Pt(n,r)}`).join(`
`)}function Vt(s,r){if(!r)return s;let e=n=>Mt(n.vendor_codes?.[0]?.code??""),t=r==="asc"?1:-1;return s.map((n,i)=>({row:n,i,k:e(n)})).sort((n,i)=>!n.k||!i.k?(n.k?0:1)-(i.k?0:1)||n.i-i.i:t*n.k.localeCompare(i.k,"en",{numeric:!0})||n.i-i.i).map(n=>n.row)}var Ps=/^[a-z]{1,2}\s*\d+$/;function nr(s,r,e,t,n){if(e==="writable"&&(!s.writable||s.edited_on)||e==="followed"&&!s.listened&&!s.follow?.enabled||e==="unread"&&te(s,t)!==null)return!1;let i=Fe(r).trim().split(/\s+/).filter(Boolean);if(!i.length)return!0;let o=(s.vendor_codes??[]).map(d=>Mt(Fe(d.code))),l=Mt(Fe(r));if(Ps.test(Fe(r).trim()))return o.includes(l);if(o.some(d=>d.includes(l)))return!0;let c=Fe([k(s.label,n),k(s.description,n),s.key,s.message,s.writable?.register??"",...(s.vendor_codes??[]).map(d=>d.code)].join(" "));return i.every(d=>c.includes(d))}function rr(s,r){let e=k(s.label,r)||s.key,t=k(s.device,r),n=s.day?` \u2014 ${(K[r]??K.en)[s.day-1]??s.day}`:"";return{what:`${t?`${t} \u2014 `:""}${e}${n}`,change:s.before===null?re(s.after,r):`${re(s.before,r)} \u2192 ${re(s.after,r)}`,read_back:re(s.read_back??"\u2014",r),result:s.result_text,frames:s.frames.join(", ")||"\u2014",user:s.user??"\u2014"}}function sr(s,r){let e=()=>{window.customElements.get(s)||window.customElements.define(s,r)},t=window.customElements.whenDefined?.("home-assistant");e(),t?.then(e).catch(()=>{})}var Ie=class extends ne{constructor(){super(),this.language="en",this.unread="",this.today=0,this.now=-1,this.caption=""}render(){let r=this.language,e=K[r]??K.en,t=this.now>=0?this.now:(()=>{let i=new Date;return i.getHours()*60+i.getMinutes()})(),n=Math.min(100,Math.max(0,t/1440*100));return u`<table>
      ${this.caption?u`<caption class="visually-hidden">${this.caption}</caption>`:p}
      <thead>
        <tr>
          <th scope="col"><span class="visually-hidden">${a(r,"programs")}</span></th>
          <td class="scale" aria-hidden="true">
            ${[0,6,12,18,24].map(i=>u`<span style="left:${i/24*100}%">${i}</span>`)}
          </td>
        </tr>
      </thead>
      <tbody>
        ${e.map((i,o)=>{let l=this.days?.[String(o+1)],c=l==null?this.unread||a(r,"day_unread"):l.length?l.map(([d,h])=>`${d}-${h}`).join(", "):a(r,"day_none");return u`<tr class=${this.today===o+1?"today":""}>
            <th scope="row">${i}</th>
            <td>
              <div class="day" aria-hidden="true">
                ${(l??[]).length?Kn(l).map(d=>u`<span class="bar" style="left:${d.left}%;width:${d.width}%"></span>`):p}
                ${this.today===o+1?u`<span class="now-line" style="left:${n}%"></span>`:p}
              </div>
              <div class="day-text">${c}</div>
            </td>
          </tr>`})}
      </tbody>
    </table>`}};Ie.properties={days:{attribute:!1},language:{type:String},unread:{type:String},today:{type:Number},now:{type:Number},caption:{type:String}},Ie.styles=De`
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
  `;sr("weishaupt-week-grid",Ie);var ir=`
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
`;var or=`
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
`,ar=`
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
`,lr=`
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
${or}    }
    @container (max-width: 600px) {
${ar}    }
    /* A browser from before container queries (Safari 16, Chrome 105, Firefox 110): the lines on a phone, by the
     * width of the screen; on a tablet its tables scroll sideways. */
    @supports not (container-type: inline-size) {
      @media (max-width: 640px) {
${or}${ar}      }
    }
`;function dr(s,r,e,t,n){return u`<h2>${a(s,"journal")}</h2>
    <p class="secondary">
      ${a(s,"journal_hint",{n:e})}
      <button class="link" @click=${t}>${a(s,"journal_refresh")}</button>
    </p>
    ${n?u`<p class="error" role="alert">${n}</p>`:p}
    ${r===void 0?n?p:u`<p class="secondary">${a(s,"loading")}</p>`:r.length===0?u`<p class="secondary">${a(s,"journal_empty")}</p>`:u`<div class="scroll">
            <table class="stack" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  ${["journal_time","journal_user","journal_what","journal_change","journal_read_back","journal_result","journal_frames"].map(i=>u`<th scope="col" role="columnheader">${a(s,i)}</th>`)}
                </tr>
              </thead>
              <tbody role="rowgroup">
                ${r.map(i=>{let o=rr(i,s);return u`<tr role="row">
                    <td class="nowrap" role="cell" data-label=${a(s,"journal_time")}>${new Date(i.time*1e3).toLocaleString(ae(s))}</td>
                    <td role="cell" data-label=${a(s,"journal_user")}>${o.user}</td>
                    <td role="cell" data-label=${a(s,"journal_what")}>${o.what}</td>
                    <td role="cell" data-label=${a(s,"journal_change")}>${o.change}</td>
                    <td role="cell" data-label=${a(s,"journal_read_back")}>${o.read_back}</td>
                    <td role="cell" data-label=${a(s,"journal_result")}>${o.result}</td>
                    <td role="cell" data-label=${a(s,"journal_frames")}><code>${o.frames}</code></td>
                  </tr>`})}
              </tbody>
            </table>
          </div>`}`}function cr(s,r,e){let t=s.definitions,n=l=>{if(!l.length)return u`${a(r,"none")}`;let c=u`<ul>${l.map(h=>u`<li><code>${h}</code></li>`)}</ul>`;if(l.length<=5)return c;let d=a(r,l.length===1?"items_count_one":"items_count",{n:l.length});return u`<details><summary>${d}</summary>${c}</details>`},i=s.writes,o=l=>{let c=`cap_${l.replace(/ /g,"_")}`;return a(r,"capability",{value:c in oe.en?a(r,c):l})};return u`<h2>${a(r,"definitions")}</h2>
    <dl>
      <dt>${a(r,"in_use")}</dt>
      <dd>
        ${t.version}${t.commit?u` <code>${t.commit.slice(0,7)}</code>`:p} —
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
        ${i?u`${a(r,e?"switch_on":"switch_off")} ·
            ${o(i.capability)} ·
            ${a(r,"per_hour",{n:i.writes_last_hour,max:i.max_per_hour})}`:a(r,"writes_off")}
      </dd>
      <dt>${a(r,"messages")}</dt>
      <dd>
        ${a(r,"readable",{usable:t.usable,readable:t.usable+t.not_usable.filter(l=>l.reason==="mismatch"||l.reason==="other").length})}
      </dd>
      <dt>${a(r,"not_usable")}</dt>
      <dd>${n(Fn(t.not_usable,r))}</dd>
      <dt>${a(r,"refused")}</dt>
      <dd>${n(Object.entries(t.refused).map(([l,c])=>`${l}: ${c}`))}</dd>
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
      ${i?u`<dt>${a(r,"read_only_settings")}</dt>
            <dd>${n(i.read_only.map(l=>`${l.key}: ${l.reason}`))}</dd>`:p}
    </dl>`}function ur(){return{_compare:void 0,_snapshots:void 0,_snapshotCache:{},_snapshotError:void 0,_deleting:void 0,_copy:void 0,_journal:void 0,_journalError:void 0,_faults:void 0,_editing:void 0,_draft:"",_rowResult:{},_weekDraft:{},_weekBase:{},_weekResult:{},_reads:{},_pending:{},_followNote:void 0,_dragPreview:void 0,_dragError:{},_logger:void 0,_loggerData:void 0,_loggerHover:void 0,_navOpen:!1,_unreadOpen:{}}}var hr=["boiler","oil_boiler","system","hot_water","circuit","room"],pr=[{kind:"boiler",slot:"phase",key:/^manager_boiler(\d+)status_operatingphase$/,per:"number"},{kind:"boiler",slot:"flame",key:/^manager_boiler(\d+)status_flame$/,per:"number"},{kind:"boiler",slot:"load",key:/^manager_boiler(\d+)power_currentload$/,per:"number"},{kind:"boiler",slot:"load",key:/^manager_boiler(\d+)status_load$/,per:"number"},{kind:"boiler",slot:"supply",key:/^manager_boiler(\d+)status_supplytemp$/,per:"number"},{kind:"boiler",slot:"load",key:/^boiler_operation_load$/,per:"place"},{kind:"boiler",slot:"supply",key:/^boiler_supplytemp$/,per:"place"},{kind:"boiler",slot:"phase",key:/^gas_boiler_a_status_operatingphase$/,per:"device"},{kind:"boiler",slot:"flame",key:/^gas_boiler_a_status_flame$/,per:"device"},{kind:"boiler",slot:"load",key:/^gas_boiler_a_status_load$/,per:"device"},{kind:"boiler",slot:"supply",key:/^gas_boiler_a_status_supplytemp$/,per:"device"},{kind:"oil_boiler",slot:"phase",key:/^oil_boiler_status_operatingphase$/,per:"one"},{kind:"oil_boiler",slot:"phase",key:/^oil_boiler_operatingphaseregister$/,per:"one"},{kind:"oil_boiler",slot:"flame",key:/^oil_boiler_status_flame$/,per:"one"},{kind:"oil_boiler",slot:"flame",key:/^oil_boiler_flamesignal$/,per:"one"},{kind:"oil_boiler",slot:"load",key:/^oil_boiler_load$/,per:"one"},{kind:"oil_boiler",slot:"load",key:/^oil_boiler_status_load$/,per:"one"},{kind:"oil_boiler",slot:"supply",key:/^oil_boiler_supplytemp$/,per:"one"},{kind:"oil_boiler",slot:"supply",key:/^oil_boiler_status_supplytemp$/,per:"one"},{kind:"system",slot:"outside",key:/^manager_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^manager_status_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^system_kastatus_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^gas_boiler_a_status_outsidetemp$/,per:"one"},{kind:"system",slot:"outside",key:/^oil_boiler_outsidetemp$/,per:"one",fitted:!0},{kind:"system",slot:"outside",key:/^oil_boiler_status_outsidetemp$/,per:"one",fitted:!0},{kind:"system",slot:"phase",key:/^manager_status_operatingphase$/,per:"one"},{kind:"system",slot:"phase",key:/^system_kastatus_operatingphase$/,per:"one"},{kind:"system",slot:"demand",key:/^manager_status_boilerdemand$/,per:"one"},{kind:"system",slot:"demand",key:/^system_kastatus_flame$/,per:"one"},{kind:"system",slot:"load",key:/^manager_status_load$/,per:"one"},{kind:"system",slot:"load",key:/^system_kastatus_load$/,per:"one"},{kind:"system",slot:"supply",key:/^manager_decoupletemp$/,per:"one"},{kind:"system",slot:"supply",key:/^manager_status_decoupletemp$/,per:"one"},{kind:"system",slot:"supply",key:/^system_kastatus_supplytemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^manager_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^manager_status_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^system_kastatus_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^oil_boiler_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw",key:/^gas_boiler_a_status_dhwtemp$/,per:"one"},{kind:"hot_water",slot:"dhw_set",key:/^manager_dhwsetvalue$/,per:"one"},{kind:"circuit",slot:"supply",key:/^module_supplyhctemp$/,per:"device"},{kind:"circuit",slot:"supply_set",key:/^module_supplyhcsettemp$/,per:"device"},{kind:"circuit",slot:"pump",key:/^module_mixerpump$/,per:"device"},{kind:"room",slot:"room",key:/^room_roomtemp$/,per:"device"},{kind:"room",slot:"supply_set",key:/^room_supplyhcsettemp$/,per:"device"}],pe=new Set(["unknown","unavailable",""]);function le(s){let r=/^(?:boiler(\d+)|(?:oil-boiler|gas-boiler-a(?:-early)?)(?:-(\d+))?)$/.exec(s??"");return r?Number(r[1]??r[2]??1):null}function dt(s,r){let e=r?s.devices?.[r]?.identifiers?.find(([t])=>t==="weishaupt"):void 0;return e?e[1].slice(e[1].indexOf("_")+1):null}function Hs(s,r){return Object.values(s.entities??{}).filter(e=>e.platform==="weishaupt"&&e.translation_key&&s.states[e.entity_id]).filter(e=>!r||r.has(e.entity_id)).sort((e,t)=>e.entity_id.localeCompare(t.entity_id)).map(e=>[e,s.states[e.entity_id]])}function gr(s,r,e,t){let n=new Map,i={...s.states};for(let o of r){let l=te(o,e),c=l?.values[o.index];if(!(c===void 0||c===""||c===xe||Se(o,c)))for(let d of new Set([o.entity_id,o.follow?.entity_id])){if(!d||i[d]?.state!=="unavailable")continue;let h=l.fault?.index===o.index?{fault_code:l.fault.code,fault:l.fault.text}:{};i[d]={state:c,attributes:{...i[d].attributes,...h}},n.set(d,Re(o,l,t))}}return{hass:{...s,states:i},last:n}}function It(s,r){let e=new Map,t=new Map,n=Hs(s,r);for(let[h,g]of n)pr.forEach((_,b)=>{let w=_.key.exec(h.translation_key);if(!w||_.fitted&&g.state==="unknown")return;let $=_.kind==="oil_boiler"||_.kind==="boiler"&&_.per!=="number"?le(dt(s,h.device_id)):null;if(_.per==="place"&&$===null)return;let m=_.per==="number"?w[1]:$!==null&&($>1||_.per==="place")?String($):null,S=m!==null?`boiler${m}`:_.per==="device"?h.device_id??h.entity_id:_.kind,x=e.get(S)??{kind:m!==null?"boiler":_.kind,id:S,n:m,device_id:m!==null?null:h.device_id??null,facts:[]};e.set(S,x);let j=`${S}|${_.slot}`,L=t.get(j),C=x.facts.find(y=>y.slot===_.slot),E=!pe.has(g.state),D=C!==void 0&&!pe.has(C.state.state);(L===void 0||(b<L?E||!D:E&&!D))&&(t.set(j,b),x.facts=[...x.facts.filter(y=>y.slot!==_.slot),{slot:_.slot,entity_id:h.entity_id,state:g}])});let i=(h,g)=>pr.findIndex(_=>_.kind===h.kind&&_.slot===g),o=h=>{let g=h.n===null&&h.device_id?s.devices?.[h.device_id]:void 0;return g?.name_by_user??g?.name??""},l=(h,g)=>h.localeCompare(g,void 0,{numeric:!0}),c=[...e.values()].map(h=>({...h,facts:[...h.facts].sort((g,_)=>i(h,g.slot)-i(h,_.slot))})).sort((h,g)=>hr.indexOf(h.kind)-hr.indexOf(g.kind)||l(o(h),o(g))||l(h.id,g.id)),d=Fs(n,s);return{units:c,faults:d,faults_known:d.length>0||n.some(([h,g])=>Os(h)&&!pe.has(g.state))}}var _r={manager_errorstatus:"manager",oil_boiler_errorstatus:"oil-boiler",room_errorstatus:null},Ns=/^(manager_errorstatus|oil_boiler_errorstatus|room_errorstatus|manager_boiler\d+status_error|manager_status_error|system_kastatus_error)$/,Ls=/^(?:manager_boiler(\d+)|manager|system_ka|gas_boiler_a|oil_boiler)_?status_operatingphase$/;function Os(s){return Ns.test(s.translation_key)}function Fs(s,r){let e=[];for(let[l,c]of s){let d=l.translation_key,h={entity_id:l.entity_id,device_id:l.device_id??null},g=c.attributes.fault??null;if(d in _r){if(pe.has(c.state)||Number(c.state)===0)continue;let w=c.attributes.fault_code??c.state,m=(d==="oil_boiler_errorstatus"&&r?dt(r,l.device_id):null)??_r[d];e.push({fault:{...h,device:m,code:w,text:g},about:le(m)??m,from:"code",echo:!1});continue}let _=Ls.exec(d);if(_){let w=c.attributes.fault_code;if(!w)continue;let $=d==="manager_status_operatingphase"||d==="system_kastatus_operatingphase",m=_[1]?`boiler${_[1]}`:d==="manager_status_operatingphase"?"manager":$?null:(r?dt(r,l.device_id):null)??(d.startsWith("oil")?"oil-boiler":"gas-boiler-a");e.push({fault:{...h,device:m,code:w,text:g},about:le(m)??m??"broadcast",from:"phase",echo:$});continue}let b=/^manager_boiler(\d+)status_error$/.exec(d);if(b&&c.state==="on")e.push({fault:{...h,device:`boiler${b[1]}`,code:null,text:null},about:Number(b[1]),from:"bit",echo:!1});else if((d==="manager_status_error"||d==="system_kastatus_error")&&c.state==="on"){let w=d==="manager_status_error"?"manager":null;e.push({fault:{...h,device:w,code:null,text:null},about:w??"broadcast",from:"bit",echo:!0})}}let t=new Set(e.filter(l=>l.from!=="bit"&&l.about!==null).map(l=>l.about)),n=l=>/\d+/.exec(l.code??"")?.[0],i=new Set(e.filter(l=>typeof l.about=="number").map(l=>n(l.fault)).filter(Boolean)),o=l=>typeof l.about!="number"&&i.has(n(l.fault));return e.filter(l=>l.from==="code"?!o(l):l.from==="bit"?!t.has(l.about):!e.some(c=>c!==l&&n(c.fault)===n(l.fault)&&(c.from==="code"?l.echo||c.about===l.about:c.from==="phase"&&l.echo&&!c.echo))).map(l=>l.fault)}function fr(s,r){let e=r.filter(t=>le(t.device)===Number(s.n??1));return e.find(t=>t.code!==null)??e[0]}function qt(s,r){if(!r||pe.has(r.state))return"\u2014";let e=s.formatEntityState?.(r);if(e)return e;let t=r.attributes.unit_of_measurement;return t?`${r.state} ${t}`:r.state}function ct(s,r){let e=r.state.attributes.friendly_name??r.entity_id,t=s.entities?.[r.entity_id],n=t?.device_id?s.devices?.[t.device_id]:void 0,i=n?n.name_by_user??n.name??"":"",l=(i&&e.startsWith(`${i} `)?e.slice(i.length+1):e).split(" \u2013 ");return l[l.length-1]}function ut(s,r,e){let t=r.find(c=>c.rows.some(d=>d.entity_id===s.entity_id)),n=le(s.device),o=r.find(c=>c.id===s.device)??(n===null?void 0:r.find(c=>le(c.id)===n))??t;if(!o)return null;if(e.some(c=>c.device===o.id))return{device:o.id,faults:!0,menu:null};let l=o.rows.find(c=>c.entity_id===s.entity_id);return{device:o.id,faults:!1,menu:l?.menu??o.menus[0]?.id??null}}function mr(s,r,e){if(r.kind==="boiler"&&r.n===null){let t=r.device_id?s.devices?.[r.device_id]:void 0;return t?.name_by_user??t?.name??a(e,"ov_boiler",{n:""}).trim()}if(r.kind==="boiler")return a(e,"ov_boiler",{n:r.n??""});if(r.kind==="circuit"||r.kind==="room"){let t=r.device_id?s.devices?.[r.device_id]:void 0;return t?.name_by_user??t?.name??a(e,r.kind==="circuit"?"ov_circuit":"ov_room")}return a(e,`ov_${r.kind}`)}var Kt=s=>s!==null&&!pe.has(s.state.state),we=(s,r)=>s?.facts.find(e=>e.slot===r)??null;function Bs(s){let r=we(s,"flame")?.state.state;if(r!==void 0&&!pe.has(r))return r==="on"||r==="1";let e=we(s,"load")?.state.state;return e===void 0||pe.has(e)||!Number.isFinite(Number(e))?null:Number(e)>0}function br(s,r){let e=d=>{let h=/^(module|room)(\d+)$/.exec(dt(s,d.device_id)??"");return h?Number(h[2])*2+(h[1]==="module"?1:0):1/0},t=(d,h)=>d===h?0:d-h,n=r.find(d=>d.kind==="system"),i=r.find(d=>d.kind==="hot_water"),o=r.filter(d=>d.kind==="boiler"||d.kind==="oil_boiler").sort((d,h)=>t(Number(d.n??1),Number(h.n??1))).map(d=>({unit:d,running:Bs(d)})),l=[we(n,"supply"),o.length===1?we(o[0].unit,"supply"):null],c=l.find(Kt)??l.find(d=>d!==null)??null;return{boilers:o,circuits:r.filter(d=>d.kind==="circuit"||d.kind==="room").sort((d,h)=>t(e(d),e(h))),outside:we(n,"outside"),supply:c,dhw:we(i,"dhw"),dhw_set:we(i,"dhw_set"),rest:(n?.facts??[]).filter(d=>d.slot!=="outside"&&d.slot!=="supply")}}var Ws=3;function vr(s,r){let e=s?.[r];return e==null?null:ve(e.map(([t,n])=>[wr(t),wr(n)]))}function wr(s){let[r,e]=s.split(":").map(Number);return r*60+(e||0)}function yr(s){return(s.split("/")[1]??s).replace(/_stored$/,"").replace(/\d+$/,"")}function Ut(s,r){let e=[];for(let t of s.devices)for(let n of t.programs)n.key===r.key||!n.writable||n.stored_only||n.edited_on||n.slots!==r.slots||yr(n.key)!==yr(r.key)||e.push({device:t.label,program:n});return e}function ht(s,r){let e=[];for(let n=1;n<=7;n++){let i=String(n),o=vr(s,i);if(o===null)return null;let l=vr(r,i);e.push({day:i,before:l,after:o,changed:l!==o})}let t=e.filter(n=>n.changed).map(n=>n.day);return{days:e,changed:t,writes:t.length*Ws}}function $r(s,r,e){return s.writes<=Math.max(0,e-r)}function Gt(s){let r={};for(let e of s)e.raw!==null&&(r[e.key]={raw:e.raw,value:e.value,unit:e.unit});return r}function kr(s){return s?`${s.value}${s.unit?` ${s.unit}`:""}`:null}function xr(s,r,e){let t=new Map(e.map(o=>[o.key,o])),n=[...e.map(o=>o.key),...Object.keys(s).sort(),...Object.keys(r).sort()],i=[];for(let o of new Set(n)){let l=s[o],c=r[o];if(!l&&!c||l&&c&&l.raw===c.raw)continue;let d=t.get(o);i.push({key:o,device:d?.device??"",menu:d?.menu??"",label:d?.label??o,before:kr(l),after:kr(c)})}return i}var Sr=["established","chart","assumed"],Vs=(s,r)=>Sr.indexOf(s)>Sr.indexOf(r)?s:r;function qe(s,r,e,t){let n=e-t,i=r<10?s.c0_below:s.c0_from;return e+i+r*(s.a*n+s.b*n*n+s.c*n*n*n)}var pt=(s,[r,e])=>s>=r-1e-9&&s<=e+1e-9;function Rr(s,r,e,t){if(s.chart.flow_max!=null&&t>s.chart.flow_max+1e-9)return null;let n=pt(r,s.chart.slope)&&pt(e,s.chart.x);return pt(e,s.established.x)?Zt(s,r)?n?"chart":"assumed":"established":n?"chart":null}function Zt(s,r){return!pt(r,s.established.slope)}function Jt(s,r,e,t=.25){let n=Math.min(s.established.x[0],s.chart.x[0]),i=Math.max(s.established.x[1],s.chart.x[1]),o=[],l=null,c=Math.ceil((i-n)/t);for(let d=0;d<=c;d++){let h=Math.min(n+d*t,i),g=qe(s,r,e,e-h),_={x:h,flow:g,support:Rr(s,r,h,g)};if(l?.support&&_.support){let b=Vs(l.support,_.support),w=o[o.length-1],$=[e-l.x,l.flow],m=[e-h,g];w&&w.support===b&&w.points[w.points.length-1][0]===$[0]?w.points.push(m):o.push({support:b,points:[$,m]})}l=_}return o}function Tr(s,r,e=.5){let t=s-r;return Math.abs(t)>e?t:null}function Ar(s,r){return s<10!=r<10}function Yt(s,r){let e=Math.floor(Math.min(...s)/r)*r,t=Math.ceil(Math.max(...s)/r)*r;t===e&&(t=e+r);let n=[];for(let i=e;i<=t+1e-9;i+=r)n.push(Math.round(i*10)/10);return{min:e,max:t,ticks:n}}function Er(s,r){let e=[],t=[];for(let n of["room_normal","room_setback","room_frost"]){if(!s.includes(n))continue;let i=r[n]??null;i===null?t.push(n):e.push([n,i])}return!e.some(([n])=>n!=="room_frost")&&r.room!=null&&e.unshift(["room",r.room]),{rooms:e,unread:t}}function zr(s){let r=s.some(e=>e!=="room_frost");return e=>!r||e!=="room_frost"}function jr(s,r,e){let t=s.points.filter(([n])=>n>=r-1e-9&&n<=e+1e-9);return t.length>1?{support:s.support,points:t}:null}var Is=10;function Cr(s,r,e,t=.25){if(!(s.not_established??[]).includes("jump_slope_9_5_to_10")||r>Is+1e-9)return null;let n=(d,h)=>e+d+r*(s.a*h+s.b*h*h+s.c*h*h*h),i=Math.min(s.established.x[0],s.chart.x[0]),o=Math.max(s.established.x[1],s.chart.x[1]),l=[],c=Math.ceil((o-i)/t);for(let d=0;d<=c;d++){let h=Math.min(i+d*t,o),g=n(Math.min(s.c0_below,s.c0_from),h),_=n(Math.max(s.c0_below,s.c0_from),h);Rr(s,r,h,_)!==null&&l.push([e-h,g,_])}return l.length>1?l:null}var Qt=["x_beyond_established","slope_scaling","jump_slope_9_5_to_10","changeover","flow_max"];function Dr(s,r){let e=`curve_ne_${s}`;return r(e)?e:null}function Mr(s,r){return`/config/integrations/integration/${encodeURIComponent(s)}?config_entry=${encodeURIComponent(r)}`}function Pr(s,r){return!s||s.kioskMode||s.auth?.external?.config?.hasSidebar?!1:r===!0||s.dockedSidebar==="always_hidden"}var qs=6,Ks=["boilers","circuits","installation"];function Hr(s){return s>qs}function Us(s){return/boiler/.test(s)?"boilers":/^(module|room)\d+$/.test(s)?"circuits":"installation"}function Nr(s){if(!Hr(s.length))return[{group:null,devices:s}];let r=(e,t)=>(le(e.id)??0)-(le(t.id)??0)||e.id.localeCompare(t.id,"en",{numeric:!0});return Ks.map(e=>{let t=s.filter(n=>Us(n.id)===e);return{group:e,devices:e==="installation"?t:t.sort(r)}}).filter(e=>e.devices.length)}function Lr(s,r,e,t){return r===e||(s[r]??!Hr(t))}var Or=s=>`weishaupt-nav:${s}`;function Xt(s,r){try{let e=JSON.parse(s?.getItem(Or(r))??"null");return!e||typeof e!="object"||Array.isArray(e)?{}:Object.fromEntries(Object.entries(e).filter(([,t])=>typeof t=="boolean"))}catch{return{}}}function Fr(s,r,e,t){try{s?.setItem(Or(r),JSON.stringify({...Xt(s,r),[e]:t}))}catch{}}function Br(s){let r=[];for(let e of s??[]){let t=e.lu??e.lc,n=Number(e.s);t===void 0||e.s===""||!Number.isFinite(n)||r.push([t,n])}return r.sort((e,t)=>e[0]-t[0])}function Wr(s,r,e,t,n){if(!s.length||e<=r)return null;let i=s.map(([,b])=>b),o=Math.min(...i),l=Math.max(...i),c=1,d=b=>(Math.min(Math.max(b,r),e)-r)/(e-r)*t,h=b=>l===o?n/2:c+(1-(b-o)/(l-o))*(n-2*c),g=b=>Math.round(b*10)/10,_=`M${g(d(s[0][0]))},${g(h(s[0][1]))}`;for(let b=1;b<s.length;b++)_+=`H${g(d(s[b][0]))}V${g(h(s[b][1]))}`;return _+=`H${g(t)}`,{d:_,min:o,max:l}}function Vr(s,r){return`/history?entity_id=${encodeURIComponent(s.join(","))}&start_date=${encodeURIComponent(r.toISOString())}`}function Gs(s){return s.follow?s.follow.enabled&&!s.follow.blocked?s.follow.entity_id:null:s.entity_id}function Zs(s,r){let e=r.split(".")[0];if(e==="binary_sensor"||e==="switch")return!0;let t=Object.keys(s.values??{}).sort();return t.length===2&&t[0]==="off"&&t[1]==="on"}function qr(s,r){let e=[],t=new Set;for(let n of s.rows){let i=Gs(n);if(!i||t.has(i))continue;let o=Zs(n,i);if(!o&&n.values||!o&&n.type.startsWith("HEX"))continue;t.add(i);let l=r?.states[i]?.attributes.unit_of_measurement;e.push({key:n.key,device:s.id,entity_id:i,label:n.label,unit:o?null:typeof l=="string"&&l?l:n.unit,onoff:o,absent:n.absent,absent_below:n.absent_below??null})}return e}var H=(...s)=>({any:s}),tn=[{id:"gas_boiler",types:["boiler"],picks:[H("Temperatures/supplytemp"),H("Temperatures/returntemp"),H("Temperatures/fluegastemp"),H("Temperatures/outsidetemp"),H("Operation/load"),H("Operation/ionisation"),H("Operation/pumpspeed"),H("FanOperation/fanspeedset"),H("FanOperation/fanspeedactual")]},{id:"oil_boiler",types:["oil_boiler"],picks:[H("SensorValues/supplytemp"),H("SensorValues/returntemp"),H("SensorValues/fluegastemp"),H("SensorValues/combustionairtemp"),H("SensorValues/waterpressure"),H("SensorValues/combustionchamberpressure"),H("PumpLoad/value"),H("Status/load","Load/value"),...["flame","solenoidvalve1","solenoidvalve2","cutoff","heatingrelease","diverterheating","diverterdhw"].map(s=>({any:[`Status/${s}`],onoff:!0})),{any:["PumpStatus/value"],onoff:!0}]},{id:"heating_circuit",types:null,picks:[H("SupplyHCTemp/value"),H("SupplyHCSetTemp/value"),{any:["OutsideTemp/value"],elsewhere:!0},{any:["MixerPump/value"],onoff:!0}]}],Ir=s=>s.split("/").slice(1).join("/"),en=["manager","system","room"];function nn(s,r,e,t,n=()=>!0){let i=r.devices.find(d=>d.id===e);if(!i||s.types&&!s.types.includes(i.type))return[];let o=t(i),l=[],c=0;for(let d of s.picks){let h=_=>d.any.includes(Ir(_.key))&&(!d.onoff||_.onoff),g=d.any.map(_=>o.find(b=>h(b)&&Ir(b.key)===_)).find(Boolean);if(g&&!d.elsewhere)c+=1;else if(!g&&d.elsewhere){let _=w=>(en.indexOf(w.type)+en.length+1)%(en.length+1),b=r.devices.filter(w=>w.id!==e).sort((w,$)=>_(w)-_($));for(let w of b)if(g=t(w).find($=>h($)&&n($)),g)break}g&&!l.includes(g.key)&&l.push(g.key)}return c?l:[]}var Js=4;function _t(s,r,e,t=()=>!0){for(let l of tn){let c=nn(l,s,r,e,t);if(c.length)return c}let n=s.devices.find(l=>l.id===r),i=(n?e(n):[]).filter(l=>!l.onoff&&t(l)),o=i.filter(l=>rn.has(l.unit??""));return(o.length?o:i).slice(0,Js).map(l=>l.key)}function Kr(s,r,e,t,n=()=>!0){let i=_t(r,s.device,t,n);return s.keys.length>0&&!gt(s.keys,i)?s.keys:_t(r,e,t,n)}var gt=(s,r)=>s.length===r.length&&s.every(e=>r.includes(e)),rn=new Set(["\xB0C","\xB0F","K"]),Ys=new Set(["bar","mbar","Pa","hPa","kPa","psi"]);function Qs(s,r){if(s.onoff)return{band:"lane"};let e=s.unit??"";return Ys.has(e)?{band:"pressure",unit:e}:rn.has(e)?{band:"main",side:"left"}:{band:"main",side:r?"right":"left"}}function Ur(s){let r=s.some(n=>!n.onoff&&rn.has(n.unit??"")),e={},t=[];for(let n of s){let i=Qs(n,r);e[n.key]=i,i.band==="pressure"&&!t.includes(i.unit)&&t.push(i.unit)}return{places:e,pressures:t}}function sn(s,r,e=5){if(!Number.isFinite(s)||!Number.isFinite(r))return{min:0,max:1,ticks:[0,1]};if(r<s&&([s,r]=[r,s]),r===s){let d=Math.abs(s)>1?Math.abs(s)*.1:1;s-=d,r+=d}let t=(r-s)/Math.max(1,e),n=10**Math.floor(Math.log10(t)),i=[1,2,2.5,5,10].map(d=>d*n).find(d=>d>=t)??10*n,o=Math.floor(s/i)*i,l=Math.ceil(r/i)*i,c=[];for(let d=o;d<=l+i/1e6;d+=i)c.push(Number(d.toFixed(10)));return{min:o,max:l,ticks:c}}function Gr(s,r){return r.absent!==null&&Math.abs(s-r.absent)<.05?!0:r.absent_below!==null&&s<r.absent_below}function on(s,r){let e=[];for(let t of s??[]){let n=t.lu??t.lc;if(n===void 0)continue;let i=null;if(r.onoff)i=t.s==="on"?1:t.s==="off"?0:null;else if(t.s!==""){let o=Number(t.s);i=Number.isFinite(o)&&!Gr(o,r)?o:null}e.push([n,i])}return an(e)}function Zr(s,r,e=3600){let t=[],n;for(let i of s??[]){let o=(typeof i.start=="number"?i.start:Date.parse(i.start))/1e3;if(!Number.isFinite(o))continue;n!==void 0&&o-n>e*1.5&&t.push([n+e,null]);let l=i.mean??i.state??null,c=l===null||!Number.isFinite(l)||Gr(l,r)?null:Math.round(l*1e3)/1e3;t.push([o,c]),n=o}return n!==void 0&&t.push([n+e,null]),an(t)}function Jr(s,r,e){if(!r.length)return s;let t=s.filter(([i])=>i<e),n=Ke(r,e);return an([...t,...n===null&&!r.some(([i])=>i<=e)?[]:[[e,n]],...r.filter(([i])=>i>e)])}function an(s){let r=s.map((t,n)=>[t,n]).sort((t,n)=>t[0][0]-n[0][0]||t[1]-n[1]),e=[];for(let[t]of r)if(e.length&&e[e.length-1][0]===t[0])e[e.length-1]=t;else{if(e.length&&t[1]===null&&e[e.length-1][1]===null)continue;e.push(t)}return e}function Ke(s,r){let e=0,t=s.length-1,n=-1;for(;e<=t;){let i=e+t>>1;s[i][0]<=r?(n=i,e=i+1):t=i-1}return n<0?null:s[n][1]}function ln(s,r,e){let t=[],n=r;for(let[i,o]of s){if(i>=e)break;o===null?n===null&&(n=Math.max(i,r)):n!==null&&(i>n&&t.push([n,i]),n=null)}return n!==null&&e>n&&t.push([n,e]),t}function Yr(s,r,e){let t=[],n=null;for(let[i,o]of s){let l=Math.min(Math.max(i,r),e);o===1&&n===null?n=l:o!==1&&n!==null&&(l>n&&t.push([n,l]),n=null)}return n!==null&&e>n&&t.push([n,e]),t}function Qr(s,r,e,t,n){if(e<=r)return"";let i=$=>(Math.min(Math.max($,r),e)-r)/(e-r)*t,o=$=>Math.round($*10)/10,l=s.findIndex(([$])=>$>r),c=l<0?[]:s.slice(l).filter(([$])=>$<e),d=l===0?void 0:s[(l<0?s.length:l)-1],h=d?[[r,d[1]],...c]:c,g=h.length>t*2?Xs(h,r,e,t):h,_="",b=!1,w=0;for(let[$,m]of g){if(m===null){b&&(_+=`H${o(i($))}`),b=!1;continue}let S=o(n(m));b?_+=`H${o(i($))}${S===w?"":`V${S}`}`:_+=`M${o(i($))},${S}`,b=!0,w=S}return b&&(_+=`H${o(t)}`),_}function Xs(s,r,e,t){let n=(e-r)/t,i=[],o=-1,l=[],c=()=>{if(!l.length)return;let d=l.filter(h=>h[1]!==null);if(d.length===l.length&&d.length>4){let h=d.reduce((b,w)=>w[1]<b[1]?w:b),g=d.reduce((b,w)=>w[1]>b[1]?w:b),_=new Set([d[0],h,g,d[d.length-1]]);i.push(...l.filter(b=>_.has(b)))}else i.push(...l);l=[]};for(let d of s){let h=Math.floor((d[0]-r)/n);h!==o&&(c(),o=h),l.push(d)}return c(),i}function Xr(s,r,e){let t=1/0,n=-1/0,i=Ke(s,r);i!==null&&(t=n=i);for(let[o,l]of s)o<=r||o>=e||l===null||(l<t&&(t=l),l>n&&(n=l));return t<=n?[t,n]:null}function es(s){if(!s.length)return[];let r=s[0];for(let e of s.slice(1)){let t=[];for(let[n,i]of r)for(let[o,l]of e){let c=Math.max(n,o),d=Math.min(i,l);d>c&&t.push([c,d])}r=t}return r}function ts(s,r,e=8,t=0){let n=[60,300,600,900,1800,3600,7200,10800,21600,43200,86400,172800,604800],i=n.find(c=>(r-s)/c<=e)??n[n.length-1],o=[],l=typeof t=="number"?()=>t:t;for(let c=Math.floor((s+l(s))/i)*i;;c+=i){let d=c-l(c-l(s)),h=c-l(d);if(h>r)break;h>=s&&h!==o[o.length-1]&&o.push(h)}return{ticks:o,step:i}}var dn=["1h","6h","24h","7d","custom"],ei={"1h":1,"6h":6,"24h":24,"7d":168},ns=2*86400;function cn(s,r,e,t){if(s!=="custom")return[r-ei[s]*3600,r];if(e===void 0||t===void 0||!Number.isFinite(e)||!Number.isFinite(t))return null;let n=Math.min(t,r);return n>e?[e,n]:null}var rs=s=>`weishaupt-logger:${s}`;function ss(s,r){try{let e=JSON.parse(s?.getItem(rs(r))??"null");if(!e||typeof e.device!="string"||!Array.isArray(e.keys))return;let t=o=>Array.isArray(o)?o.filter(l=>typeof l=="string"):[],n=dn.includes(e.period)?e.period:"24h",i=o=>typeof o=="number"&&Number.isFinite(o)?o:void 0;return{device:e.device,keys:t(e.keys),hidden:t(e.hidden),period:n,from:i(e.from),to:i(e.to)}}catch{return}}function is(s,r,e){try{s?.setItem(rs(r),JSON.stringify(e))}catch{}}function os(s,r,e){let t=r.devices.filter(l=>e(l).length),n=t.find(l=>l.id===s?.device)??t[0];if(!n)return{device:"",keys:[],hidden:[],period:s?.period??"24h"};let i=new Set(r.devices.flatMap(l=>e(l).map(c=>c.key))),o=n.id===s?.device?s.keys.filter(l=>i.has(l)):[];return{device:n.id,keys:o,hidden:(s?.hidden??[]).filter(l=>o.includes(l)),period:s?.period??"24h",from:s?.from,to:s?.to}}function un(s){let r=new Date(s*1e3),e=t=>String(t).padStart(2,"0");return`${r.getFullYear()}-${e(r.getMonth()+1)}-${e(r.getDate())} ${e(r.getHours())}:${e(r.getMinutes())}:${e(r.getSeconds())}`}function as(s,r,e,t,n=un){let i=new Set([r]);for(let d of s)for(let[h]of d.points)h>r&&h<=e&&i.add(h);let o=[...i].sort((d,h)=>d-h),l=[a(t,"logger_time"),...s.map(d=>{let h=d.onoff?a(t,"logger_onoff_unit"):d.unit??"",g=d.hourly?`, ${a(t,"logger_hourly_mean")}`:"";return h||g?`${d.label} (${h}${h?g:g.slice(2)})`:d.label})],c=o.map(d=>[n(d),...s.map(h=>{let g=Ke(h.points,d);return g===null?"":String(g)})]);return Ot([l,...c],t)}function ls(s,r,e,t){let n=k(s.label,t);if(s.device===e)return n;let i=r.devices.find(o=>o.id===s.device);return i?`${k(i.label,t)}: ${n}`:n}var Ae=1e3,W=76,ti=56,de=Ae-W-ti,ft=24,ds=280,cs=80,ye=20,us=28,ni=22;function ri(s,r,e){let{places:t,pressures:n}=Ur(s),i=g=>{if(!g.length)return;let _=g.map(w=>Xr(w.points,r,e)).filter(w=>w!==null);return{scale:_.length?sn(Math.min(..._.map(w=>w[0])),Math.max(..._.map(w=>w[1]))):sn(0,1),units:[...new Set(g.map(w=>w.unit??""))].filter(Boolean),series:g}},o=g=>t[g.key],l=[],c=ft,d=s.filter(g=>o(g).band==="main");d.length&&(l.push({kind:"main",top:c,height:ds,left:i(d.filter(g=>o(g).side==="left")),right:i(d.filter(g=>o(g).side==="right"))}),c+=ds+us);for(let g of n){let _=s.filter(b=>{let w=o(b);return w.band==="pressure"&&w.unit===g});l.push({kind:"pressure",unit:g,top:c,height:cs,left:i(_)}),c+=cs+us}let h=s.filter(g=>o(g).band==="lane").map((g,_)=>({series:g,top:c+_*ye}));return c+=h.length*ye,h.length&&(c+=4),{bands:l,lanes:h,axisTop:c,height:c+ni}}var Ue=(s,r,e)=>W+(Math.min(Math.max(s,r),e)-r)/(e-r)*de;function hs(s){let{shown:r,start:e,end:t}=s,n=ri(r,e,t),{bands:i,lanes:o,axisTop:l,height:c}=n,d=m=>Ue(m,e,t),{ticks:h,step:g}=ts(e,t,8,s.offset),_=(m,S,x,j)=>M`<rect class="gap" x=${d(m)} y=${x} width=${Math.max(.5,d(S)-d(m))} height=${j}
      fill="url(#logger-gap)"><title>${s.gapText}</title></rect>`,b=m=>{let S=R=>y=>m.top+m.height-(y-R.min)/(R.max-R.min||1)*m.height,x=[...m.left?.series??[],...m.right?.series??[]],j=es(x.map(R=>ln(R.points,e,t))),L=m.left??m.right,C=S(L.scale),E=(R,y)=>{let T=S(R.scale),N=y?"start":"end",ce=y?W+de+6:W-6;return M`${R.scale.ticks.map(Z=>M`<text x=${ce} y=${T(Z)+4} text-anchor=${N}>${s.valueText(Z)}</text>`)}
        <text class="unit" x=${y?Ae-2:W-6} y=${m.top-8} text-anchor="end">${R.units.join(", ")}</text>`},D=R=>R?R.series.map(y=>{let T=Qr(y.points,e,t,de,S(R.scale));return T?M`<path class="series" transform=${`translate(${W},0)`} d=${T} stroke=${y.color}></path>`:p}):p;return M`<g class="band">
      <g class="grid">${L.scale.ticks.map(R=>M`<line x1=${W} x2=${W+de} y1=${C(R)} y2=${C(R)}></line>`)}</g>
      ${j.map(([R,y])=>_(R,y,m.top,m.height))}
      ${m.left?E(m.left,!1):p}
      ${m.right?E(m.right,!0):p}
      ${D(m.left)}${D(m.right)}
      <rect class="frame" x=${W} y=${m.top} width=${de} height=${m.height}></rect>
    </g>`},w=({series:m,top:S})=>M`<g class="lane">
    <text class="lane-name" x=${W-6} y=${S+ye/2+4} text-anchor="end">${m.name.length>10?`${m.name.slice(0,9)}\u2026`:m.name}<title>${m.name}</title></text>
    <line class="base" x1=${W} x2=${W+de} y1=${S+ye-3} y2=${S+ye-3}></line>
    ${ln(m.points,e,t).map(([x,j])=>_(x,j,S+2,ye-4))}
    ${Yr(m.points,e,t).map(([x,j])=>M`<rect class="on" x=${d(x)} y=${S+3}
      width=${Math.max(1,d(j)-d(x))} height=${ye-6} fill=${m.color}><title>${m.name}: ${s.onText}</title></rect>`)}
  </g>`;return{body:M`
    <defs><pattern id="logger-gap" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="6"></line></pattern></defs>
    ${i.map(b)}
    ${o.map(w)}
    <g class="time">
      ${h.map(m=>M`<line x1=${d(m)} x2=${d(m)} y1=${ft} y2=${l}></line>
        <text x=${d(m)} y=${l+15} text-anchor="middle">${s.tickText(m,g)}</text>`)}
    </g>`,height:c,axisTop:l}}var hn="__all__",mt="__definitions__",Ee="__overview__",Ge="__journal__",Ze="__snapshots__",si=20,G="__now__",ii=500,bt="__faults__",Je="__logger__",_s=["#4e79a7","#f28e2b","#e15759","#76b7b2","#59a14f","#edc948","#b07aa1","#ff9da7","#9c755f","#86bcb6","#d37295","#a0cbe8"];function pn(s,r,e){let t=s.find(n=>n.id===r)?.parent??"";for(;t;){if(t===e)return!0;t=s.find(n=>n.id===t)?.parent??""}return!1}var _n="programs",Ye=class extends ne{constructor(){super();this._historyAt={};this._loggerRequest=0;this._snapshotCache={};this._weekBase={};this._subscription=0;this._offset=0;this._beforeUnload=e=>{this._unwritten().length&&e.preventDefault()};this._beforeLink=e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey)return;let t=e.composedPath().find(n=>n.tagName==="A");!t?.href||t.target&&t.target!=="_self"||t.hasAttribute("download")||this._mayLeave()||(e.preventDefault(),e.stopImmediatePropagation())};this._of=e=>qr(e,this.hass);this._usable=e=>{let t=this.hass.states[e.entity_id]?.state;if(e.onoff)return t==="on"||t==="off";let n=Number(t);return t!==void 0&&t!==""&&Number.isFinite(n)&&!(e.absent!==null&&Math.abs(n-e.absent)<.05)&&!(e.absent_below!==null&&n<e.absent_below)};this._readings={},this._history={},this._snapshotName="",this._programs={},this._available=!0,this._tick=0,this._queued={},this._reloading=!1,this._draft="",this._rowResult={},this._busy=!1,this._weekDraft={},this._weekResult={},this._reads={},this._pending={},this._hideZeroFaults=!0,this._query="",this._filter="all",this._codeSort="",this._dragError={},this._folds={},this._navOpen=!1,this._moreOpen=!1,this._unreadOpen={},this._searchOpen=!1}get _lang(){return Ct(this.hass?.language)}connectedCallback(){super.connectedCallback(),window.addEventListener("beforeunload",this._beforeUnload),window.addEventListener("click",this._beforeLink,!0),this._timer=window.setInterval(()=>{this._tick+=1,this.hass&&this._loadInstallations()},3e4),this._entryId&&this._subscribe(this._entryId).catch(()=>this._retry(this._entryId))}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("beforeunload",this._beforeUnload),window.removeEventListener("click",this._beforeLink,!0),window.clearInterval(this._timer),this._stopLive()}willUpdate(e){e.has("hass")&&this.hass&&this._installations===void 0&&!this._loading&&(this._loading="installations",this._loadInstallations());let t=this._pageDevice();(e.has("_device")||e.has("_menu"))&&t&&!this._folds[t]&&(this._folds={...this._folds,[t]:!0})}_pageDevice(){return this._menu&&![Ee,Ge,Ze,Je,mt].includes(this._menu)?this._device:void 0}async _loadInstallations(){try{let e=await this.hass.callWS({type:"weishaupt/panel/installations"}),t=this._installations?.find(n=>n.entry_id===this._entryId);t&&!e.some(n=>n.entry_id===t.entry_id)&&e.push(t),JSON.stringify(e)!==JSON.stringify(this._installations)&&(this._installations=e),this._error=void 0,!this._entryId&&e.length&&this._select(e[0].entry_id)}catch(e){this._installations===void 0&&(this._error=e.message)}}updated(e){(e.has("_menu")||e.has("_tree"))&&this._menu===Ge&&this._loadJournal(),e.has("_menu")&&this._menu===Ze&&this._loadSnapshots(),(e.has("_menu")||e.has("_device")||e.has("_tree"))&&this._loadHistory(),this._menu===Je&&this._tree&&["_menu","_logger","_tree","_tick"].some(t=>e.has(t))&&this._loadLogger(),e.has("_dialog")&&this._dialog?this.renderRoot.querySelector(".dialog button.cancel")?.focus():e.has("_editing")&&this._editing&&this.renderRoot.querySelector("form.edit input, form.edit select")?.focus(),this._returnFocus(e)}_returnFocus(e){if(this._editing||this._dialog){this._focusBack=void 0;return}let t=e.get("_dialog");if(this._focusBack=t?.target??e.get("_editing")??this._focusBack,!this._focusBack)return;if(this.renderRoot.activeElement){this._focusBack=void 0;return}let n=Array.from(this.renderRoot.querySelectorAll("button[data-edit]")).find(i=>i.dataset.edit===this._focusBack);n?.disabled||(n?.focus(),this._focusBack=void 0)}async _select(e,t=!1){this._entryId=e,t||(this._reloading=!1,this._tree=void 0,this._device=void 0,this._menu=void 0,Object.assign(this,ur()),this._folds=Xt(this._storage(),e)),this._readings={},this._history={},this._historyAt={},this._programs={},this._queued={};try{let n=await this.hass.callWS({type:"weishaupt/panel/tree",entry_id:e});if(this._entryId!==e)return;this._tree=n,this._loadFaults(0),n.devices.some(i=>i.id===this._device)||(this._device=n.devices[0]?.id,this._menu=n.devices[0]?.menus[0]?.id),t||(this._menu=Ee),await this._subscribe(e)}catch(n){if(this._entryId!==e)return;if(t)throw n;this._retry(e)}}_retry(e,t=0){this._reloading=!0,window.setTimeout(()=>{this._entryId!==e||!this.isConnected||this._select(e,!0).then(()=>{this._entryId===e&&(this._reloading=!1)},()=>this._retry(e,t+1))},t<15?2e3:1e4)}_loadFaults(e){window.clearTimeout(this._faultTimer),this._faultTimer=window.setTimeout(async()=>{let t=this._entryId;if(t)try{let n=await this.hass.callWS({type:"weishaupt/panel/faults",entry_id:t});this._entryId===t&&(this._faults=n)}catch{}},e)}async _readFaults(e){let t=await this.hass.callWS({type:"weishaupt/panel/read_faults",entry_id:this._entryId,device:e});this._queued={...this._queued,[`faults:${e}`]:t}}_report(){let e=this._tree,t=this._lang,n=Ve(e,this._readings,t),i=new Date().toLocaleString(ae(t)),o=Zn(n,t,{title:a(t,"report_title"),subtitle:a(t,"report_subtitle",{date:i,version:e.definitions.version})}),l=window.open("","_blank");if(!l){this._rowResult={...this._rowResult,__report__:{text:a(t,"report_blocked"),error:!0}};return}l.document.open(),l.document.write(o),l.document.close(),l.focus(),l.print()}_csv(){let e=this._tree,t=this._lang,n=new Blob([Gn(Ve(e,this._readings,t),t)],{type:"text/csv;charset=utf-8"}),i=document.createElement("a");i.href=URL.createObjectURL(n),i.download=`weishaupt-settings-${new Date().toISOString().slice(0,10)}.csv`,i.click(),window.setTimeout(()=>URL.revokeObjectURL(i.href),1e3)}_faultsView(e){let t=this._lang,n=this._queued[`faults:${e.device}`],i=o=>o==null?"-":String(o);return u`<h2>${k(e.label,t)} — ${a(t,"faults")}</h2>
      ${e.not_listened?u`<p class="secondary">${a(t,"faults_unread",{n:e.not_listened})}</p>
            ${n?.job?u`<p class="secondary" role="status">${Ft(n.job,t)}</p>
                  ${this._notRead(n.job)}`:n!==void 0?u`<p class="secondary" role="status">${at(n,t)}</p>`:e.to_read===0||e.unread===0?u`<p class="secondary">${a(t,"faults_read_once")}</p>`:u`<p>
                    <button class="link" @click=${()=>this._readFaults(e.device)}>${a(t,"read_now")}</button>
                    <span class="secondary"
                      >${a(t,"read_cost",{n:e.to_read,s:Math.round(e.to_read*2.2)})}</span
                    >
                  </p>`}`:p}
      ${e.history?u`<h3>${a(t,"fault_history")}</h3>
            ${e.history.entries===null?u`<p class="secondary">${a(t,"day_unread")}</p>`:e.history.entries.length===0?u`<p class="secondary">${a(t,"fault_none")}</p>`:u`${e.history.ordered?p:u`<p class="secondary">${a(t,"fault_unordered")}</p>`}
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
                          ${e.history.entries.map(o=>u`<tr role="row">
                              <th role="rowheader" scope="row" class="nowrap" data-label=${a(t,"fault_code")}>${o.code}</th>
                              <td role="cell" data-label=${a(t,"fault_text")}>${k(o.text,t)||"-"}</td>
                              <td role="cell" class="secondary" data-label=${a(t,"fault_values")}>
                                ${o.values.map(l=>`${k(l.label,t)} ${l.value_labels?k(l.value_labels,t):l.value===null?"-":`${Ht(l.value,t)}${l.unit?` ${l.unit}`:""}`}`).join(" \xB7 ")}
                              </td>
                              <td role="cell" data-label=${a(t,"fault_slot")}>${o.slot}</td>
                            </tr>`)}
                        </tbody>
                      </table>
                    </div>
                    <p class="secondary">${a(t,"fault_no_time")}</p>`}`:p}
      ${e.counters?(()=>{let o=e.counters.filter(c=>c.count===0).length,l=this._hideZeroFaults?e.counters.filter(c=>c.count!==0):e.counters;return e.counters.length&&e.counters.every(c=>c.count===null)?u`<h3>${a(t,"fault_counters")}</h3><p class="secondary">${a(t,"day_unread")}</p>`:u`<h3>${a(t,"fault_counters")}</h3>
              ${o>0?u`<label class="inline-check secondary">
                    <input
                      type="checkbox"
                      .checked=${this._hideZeroFaults}
                      @change=${c=>this._hideZeroFaults=c.target.checked}
                    />
                    ${a(t,"fault_hide_zero",{n:o})}
                  </label>`:p}
              ${l.length===0?u`<p class="secondary">${a(t,"fault_all_zero")}</p>`:u`<div class="scroll">
                    <table>
                      <thead>
                        <tr>
                          <th scope="col">${a(t,"fault_number")}</th>
                          <th scope="col">${a(t,"fault_count")}</th>
                          <th scope="col">${a(t,"fault_text")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${l.map(c=>u`<tr>
                            <th scope="row">${c.number}</th>
                            <td class=${c.count?"num":"secondary num"}>
                              ${c.count===null?a(t,"day_unread"):c.count}
                            </td>
                            <td>${k(c.text,t)||"-"}</td>
                          </tr>`)}
                      </tbody>
                    </table>
                  </div>`}`})():p}
      ${e.log?u`<h3>${a(t,"fault_log")}</h3>
            <p>
              ${e.log.entry?a(t,"fault_log_fields",{id:i(e.log.entry.id),code:er(e.log.entry.code,e.log.entry.fault,t),type:i(e.log.entry.type),device:i(e.log.entry.device),time:i(e.log.entry.time)}):a(t,"day_unread")}
            </p>
            <p class="secondary">${a(t,"fault_log_hint")}</p>`:p}`}async _readProgram(e){if(!this._entryId)return;let t=await this.hass.callWS({type:"weishaupt/panel/read_program",entry_id:this._entryId,program:e});this._queued={...this._queued,[e]:t}}async _subscribe(e){this._stopLive();let t=this._subscription,n=await this.hass.connection.subscribeMessage(i=>{t===this._subscription&&this._live(i)},{type:"weishaupt/panel/subscribe",entry_id:e});t===this._subscription?this._unsubscribe=n:n()}_stopLive(){this._subscription+=1,this._unsubscribe?.(),this._unsubscribe=void 0}_live(e){if(this._offset=Date.now()/1e3-e.now,e.reloaded){this._unsubscribe=void 0,this._reads=Object.fromEntries(Object.entries(this._reads).map(([t,n])=>[t,n.job&&!n.job.ended?{...n,reloaded:!0}:n])),this._entryId&&this._retry(this._entryId);return}if(e.available!==void 0&&(this._available=e.available,this._away=e.away),e.readings){this._readings={...this._readings,...e.readings};let t=new Set((this._faults??[]).flatMap(n=>n.keys));Object.keys(e.readings).some(n=>t.has(n))&&this._loadFaults(1e3)}if(e.programs){for(let[t,n]of Object.entries(e.programs))this._weekReceived(t,n);this._programs={...this._programs,...e.programs}}if(e.jobs){let t=e.jobs;this._reads=Object.fromEntries(Object.entries(this._reads).map(([n,i])=>[n,i.job&&t[i.job.id]?{...i,job:t[i.job.id]}:i])),this._queued=Object.fromEntries(Object.entries(this._queued).map(([n,i])=>[n,i.job&&t[i.job.id]?{...i,job:t[i.job.id]}:i]))}}_scope(e,t){return e?t?`${e}|${t}`:e:hn}async _readCall(e,t){let n=this._reads[e]??{},i={type:"weishaupt/panel/read_rows",entry_id:this._entryId,start:t};n.device&&(i.device=n.device),n.menu&&(i.menu=n.menu);try{let o=await this.hass.callWS(i);this._reads={...this._reads,[e]:t?{...n,price:void 0,job:o.job}:{...n,price:o}}}catch(o){this._reads={...this._reads,[e]:{...n,error:o.message}}}}_price(e,t){let n=this._scope(e,t);this._reads={...this._reads,[n]:{device:e,menu:t}},this._readCall(n,!1)}async _stopRead(e){let t=this._reads[e];if(t?.job)try{let n=await this.hass.callWS({type:"weishaupt/panel/stop_read",entry_id:this._entryId,job:t.job.id});this._reads={...this._reads,[e]:{...t,job:n}}}catch(n){this._reads={...this._reads,[e]:{...t,error:n.message}}}}_notRead(e){let t=Xn(e,n=>this._rowLabel(n),this._lang);return t.length?u`<div class="read-bar not-read" role="status">
      ${e.not_read?u`<strong>${a(this._lang,"bridge_not_read")}</strong>`:p}
      <ul>${t.map(n=>u`<li>${n}</li>`)}</ul>
    </div>`:p}_rowLabel(e){for(let t of this._tree?.devices??[]){let n=t.rows.find(i=>i.messages.includes(e));if(n)return`${k(t.label,this._lang)} \u2014 ${k(n.label,this._lang)}`}}_dismissRead(e){let t={...this._reads};delete t[e],this._reads=t}_readBar(e,t){let n=this._lang,i=this._scope(e,t),o=this._reads[i],l=a(n,e?t?"read_scope_menu":"read_scope_device":"read_scope_all");if(!o)return u`<p class="read-bar"><button class="link" @click=${()=>this._price(e,t)}>${l}</button></p>`;let c=u`<button class="link" @click=${()=>this._dismissRead(i)}>${a(n,"dismiss")}</button>`;if(o.error)return u`<p class="read-bar error" role="alert">${o.error} ${c}</p>`;if(o.job){let d=!o.job.ended&&!o.reloaded;return u`<p class="read-bar" role="status">
          ${o.reloaded?a(n,"job_reload"):Ft(o.job,n)}
          ${d&&o.job.total?u`<progress max=${o.job.total} value=${o.job.done}></progress>`:p}
          ${d?u`<button class="link" @click=${()=>this._stopRead(i)}>${a(n,"read_stop")}</button>`:c}
        </p>
        ${o.reloaded?p:this._notRead(o.job)}`}return o.price?u`<p class="read-bar">
      <strong>${l}</strong> ${Qn(o.price,n)}
      <span class="secondary">${a(n,this._tree?.ebusd.bridge?"bridge_scope_hint":"read_scope_hint")}</span>
      ${o.price.queued?u`<button class="primary" @click=${()=>this._readCall(i,!0)}>${a(n,"read_start")}</button>`:p}
      ${c}
    </p>`:u`<p class="read-bar secondary">${a(n,"loading")}</p>`}_follows(){return(this._tree?.devices??[]).flatMap(e=>[...e.rows.map(t=>t.follow),...e.programs.map(t=>t.follow)]).filter(e=>!!e)}_followed(e){return this._pending[e.entity_id]??e.enabled}_toggle(e,t){this._pending=lt(this._pending,[e],t),this._followNote=void 0}_followCell(e,t=!0,n=""){let i=this._lang;if(!e)return p;if(e.blocked)return u`<span class="secondary">${a(i,"follow_blocked")}</span>`;let o=this._pending[e.entity_id]!==void 0,l=n?`${a(i,"follow")} \u2014 ${n}`:a(i,"follow");return u`<label class=${o?"follow changed":"follow"}>
      <input type="checkbox" aria-label=${l} .checked=${this._followed(e)}
        @change=${c=>this._toggle(e,c.target.checked)} />
      ${t?a(i,"follow"):p}
    </label>`}_followBar(){let e=this._lang,t=Bt(this._pending,this._follows()),n=t.enable.length+t.disable.length;return n?u`<div class="message follow-bar" role="status">
      <p>${a(e,"follow_pending",{n,enable:t.enable.length,disable:t.disable.length})}</p>
      ${t.enable.length?u`<p class="secondary">${a(e,"follow_reload",{s:30})}</p>`:p}
      ${t.defaultsOff?u`<p class="warning">${a(e,"follow_defaults_off",{n:t.defaultsOff})}</p>`:p}
      <details class="follow-details">
        <summary>${a(e,"follow_details",{n})}</summary>
        <ul>
          ${t.enable.map(i=>u`<li><code>+ ${i}</code></li>`)}
          ${t.disable.map(i=>u`<li><code>− ${i}</code></li>`)}
        </ul>
      </details>
      <button class="primary" ?disabled=${this._busy} @click=${()=>this._applyFollow()}>${a(e,"follow_apply")}</button>
      <button class="link" @click=${()=>this._pending={}}>${a(e,"follow_discard")}</button>
    </div>`:this._followNote?u`<div class=${this._followNote.error?"message error":"message"} role="status">
            ${this._followNote.text}
            <button class="ghost" type="button" aria-label=${a(e,"dismiss")} @click=${()=>this._followNote=void 0}>
              ×
            </button>
          </div>`:p}async _applyFollow(){let e=this._lang,t=Bt(this._pending,this._follows());this._busy=!0;try{let n=await this.hass.callWS({type:"weishaupt/panel/follow",entry_id:this._entryId,enable:t.enable,disable:t.disable});this._pending={};let i=[a(e,"follow_done",{enabled:n.enabled.length,disabled:n.disabled.length})];n.refused.length&&i.push(a(e,"follow_refused",{n:n.refused.length})),n.reload&&i.push(a(e,"follow_reload_soon",{s:n.reload_after})),this._followNote={text:i.join(" "),error:n.refused.length>0},this._entryId&&await this._select(this._entryId,!0)}catch(n){this._followNote={text:n.message,error:!0}}finally{this._busy=!1}}_open(e){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}_age(e){return Wn(Date.now()/1e3-this._offset-e.when,this._lang)}render(){let e=Pr(this.hass,this.narrow);return u`${e?this._toolbar():p}${this._content(!e)}`}_toolbar(){return u`<div class="toolbar">
      <button type="button" class="menu-button" aria-label=${a(this._lang,"menu")} @click=${()=>this._toggleMenu()}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path fill="currentColor" d="M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z" />
        </svg>
      </button>
      <h1>${a(this._lang,"title")}</h1>
      ${this.narrow&&this._installations?.length&&!this._error?this._narrowTools():p}
    </div>`}_toggleMenu(){this.dispatchEvent(new CustomEvent("hass-toggle-menu",{detail:{},bubbles:!0,composed:!0}))}_content(e){let t=this._lang;if(this._error)return u`<div class="message error" role="alert">${this._error}</div>`;if(this._installations===void 0)return u`<div class="message">${a(t,"loading")}</div>`;if(!this._installations.length)return u`<div class="message">${a(t,"no_installation")}</div>`;let n=this._installations.length>1?u`<label
          >${a(t,"installation")}
          <select @change=${d=>{let h=d.target;this._mayLeave()?this._select(h.value):h.value=this._entryId??""}}>
            ${this._installations.map(d=>u`<option value=${d.entry_id} ?selected=${d.entry_id===this._entryId}>${d.title}</option>`)}
          </select></label
        >`:p,i=["__report__","__clock__"].filter(d=>this._rowResult[d]).map(d=>{let h=this._rowResult[d];return u`<span class=${h.error?"error":"secondary"} role=${d==="__report__"?"alert":"status"}>
        ${h.text}
        <button class="ghost" type="button" aria-label=${a(t,"dismiss")} @click=${()=>this._dismissRowResult(d)}>×</button>
      </span>`}),o=this.narrow?e||n!==p||i.length||this._moreOpen?u`<header>
            ${e?u`<h1>${a(t,"title")}</h1>${this._narrowTools()}`:p}
            ${n}
            <div id="more-actions" class="more-actions" ?hidden=${!this._moreOpen}
              @keydown=${d=>{d.key==="Escape"&&(this._moreOpen=!1,this.renderRoot.querySelector("button.more")?.focus())}}>${this._actions()}</div>
            ${i}
          </header>`:p:u`<header>
          ${e?u`<h1>${a(t,"title")}</h1>`:p}
          ${n} ${this._clock()} ${this._writesPill()} ${this._actions()} ${i} ${this._optionsLink()}
        </header>`,l=!this.narrow||this._searchOpen||this._searchActive(),c=!this.narrow||this._reads[hn]!==void 0;return u`
      ${o}
      ${this._tree?this._faultBanner(this._tree):p}
      ${this._available?p:u`<div class="message warning" role="status">${a(t,this._tree?.ebusd.bridge?this._away==="broker_unavailable"?"broker_unavailable":"bridge_offline":"unavailable")}</div>`}
      ${this._reloading?u`<div class="message" role="status">${a(t,"reloading")}</div>`:p}
      ${this._tree&&(l||c)?u`<div class="top-tools">${l?this._searchBar():p}${c?this._readBar():p}</div>`:p}
      ${this._followBar()}
      ${this._tree?this._body(this._tree):u`<div class="message">${a(t,"loading")}</div>`}
      ${this._dialog?this._confirmDialog(this._dialog.answer,this._dialog.boiler):p}
    `}_actions(){let e=this._lang;return u`${this._tree?u`<button class="link" @click=${()=>this._report()}>${a(e,"report")}</button>
            <button class="link" @click=${()=>this._csv()}>${a(e,"export_csv")}</button>`:p}
      ${this._tree?.writes?.clock_writable?u`<button class="link" data-edit="__clock__" ?disabled=${this._busy} @click=${()=>this._setClock()}>
            ${a(e,"set_clock")}
          </button>`:p}
      ${this.narrow?u`${this._tree&&!this._reads[hn]?u`<button class="link" @click=${()=>{this._moreOpen=!1,this._price()}}>${a(e,"read_scope_all")}</button>`:p}${this._clock()}${this._optionsLink()}`:p}`}_narrowTools(){let e=this._lang,t=this._searchOpen||this._searchActive();return u`<span class="bar-tools">
      ${this._writesPill()}
      ${this._tree?u`<button type="button" class="icon search" aria-label=${a(e,"search")} title=${a(e,"search")}
            aria-expanded=${t?"true":"false"} @click=${()=>this._toggleSearch(!t)}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path fill="currentColor" d="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z" />
            </svg>
          </button>`:p}
      <button type="button" class="icon more" aria-label=${a(e,"more_actions")} title=${a(e,"more_actions")}
        aria-expanded=${this._moreOpen?"true":"false"}
        @click=${()=>this._moreOpen=!this._moreOpen}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path fill="currentColor" d="M12,16A2,2 0 1,1 12,20A2,2 0 1,1 12,16M12,10A2,2 0 1,1 12,14A2,2 0 1,1 12,10M12,4A2,2 0 1,1 12,8A2,2 0 1,1 12,4Z" />
        </svg>
      </button>
    </span>`}async _toggleSearch(e){if(this._searchOpen=e,!e){this._clearSearch();return}this._moreOpen=!1,await this.updateComplete,window.scrollTo?.({top:0}),this.renderRoot?.querySelector('input[type="search"]')?.focus()}async _call(e){this._busy=!0;try{let t=await this.hass.callWS({...e,entry_id:this._entryId,language:this._lang});return t.guard&&this._tree?.writes&&(this._tree={...this._tree,writes:{...this._tree.writes,...t.guard}}),t}catch(t){let n=t,i=!n?.code||n.code==="connection_lost"||/connection/i.test(n.message??"");return{status:"refused",code:i?"interrupted":n.code,message:i?a(this._lang,"interrupted"):n.message||n.code}}finally{this._busy=!1}}_switchOn(){let e=this._tree?.writes;if(!e)return!1;let t=e.switch_entity_id?this.hass.states[e.switch_entity_id]:void 0;return t?t.state==="on":e.switch}_writesPill(){let e=this._tree?.writes;if(!e)return p;let t=this._lang,n=this._switchOn(),i=e.switch_entity_id?this.hass.states[e.switch_entity_id]:void 0,o=typeof i?.attributes.writes_last_hour=="number"?i.attributes.writes_last_hour:e.writes_last_hour,l=typeof i?.attributes.max_writes_per_hour=="number"?i.attributes.max_writes_per_hour:e.max_per_hour,c=n?a(t,"writes_pill_on",{n:o,max:l}):a(t,"writes_pill_off"),d=this.narrow?u`<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path fill="currentColor" d=${n?"M18,20V10H6V20H18M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6C4.89,22 4,21.1 4,20V10A2,2 0 0,1 6,8H15V6A3,3 0 0,0 12,3A3,3 0 0,0 9,6H7A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18Z":"M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z"} />
        </svg><span aria-hidden="true">${n?`${o}/${l}`:a(t,"writes")}</span><span class="visually-hidden">${c}</span>`:c;return e.switch_entity_id?u`<button class="writes-pill ${n?"on":"off"}" title=${c} @click=${()=>this._open(e.switch_entity_id)}>
        ${d}
      </button>`:u`<span class="writes-pill ${n?"on":"off"}" title=${c}>${d}</span>`}_switchOffHint(){let e=this._lang,t=this._tree?.writes?.switch_entity_id;return u`<div class="error">
      ${a(e,"switch_off_hint")}
      ${t?u` <button class="link" type="button" @click=${()=>this._open(t)}>${a(e,"open_switch")}</button>`:p}
    </div>`}_resultText(e){let t=this._lang;return e.status==="refused"?{text:Ln(t,e.code,e.message??""),error:!0}:e.kind==="clock"||e.requested!==void 0?{text:a(t,"clock_sent",{requested:e.requested??"",frame:e.frame??"",result:e.result_text??e.result??""}),error:e.result!=="sent"}:{text:a(t,"written_line",{before:re(e.before??"-",t),after:re(e.after??"",t),frame:e.frame?` (${e.frame})`:"",result:e.result_text??e.result??""}),error:e.result!=="ok"&&e.result!=="unchanged"}}_writing(e,t=!1){this._rowResult={...this._rowResult,[e]:{text:a(this._lang,t?"writing_boiler":"writing"),error:!1}}}async _writeRow(e){let t=e.writable,n=Number(this._draft);this._writing(e.key);let i=await this._call({type:"weishaupt/panel/write",key:t.key,value:n});this._handle(i,e.key),i.status!=="refused"&&(this._editing=void 0)}_handle(e,t){if(e.status==="confirm"){this._dismissRowResult(t);let n=this._rowByKey(t)?.writable?.risk==="boiler";this._dialog={answer:e,target:t,boiler:n};return}this._rowResult={...this._rowResult,[t]:this._resultText(e)}}async _setClock(){this._writing("__clock__"),this._handle(await this._call({type:"weishaupt/panel/clock"}),"__clock__")}async _confirmed(){let e=this._dialog;this._dialog=void 0,this._writing(e.target,e.boiler);let t=await this._call({type:"weishaupt/panel/confirm",pending_id:e.answer.pending_id});this._rowResult={...this._rowResult,[e.target]:this._resultText(t)}}async _withdrawn(){let e=this._dialog;this._dialog=void 0,await this._call({type:"weishaupt/panel/cancel",pending_id:e.answer.pending_id})}_dialogKeydown(e){if(e.key==="Escape"){this._withdrawn();return}if(e.key!=="Tab")return;let t=e.currentTarget,n=Array.from(t.querySelectorAll("summary, button:not([disabled]), [href], input, select, [tabindex]:not([tabindex='-1'])"));if(!n.length)return;let i=n[0],o=n[n.length-1],l=this.renderRoot instanceof ShadowRoot?this.renderRoot.activeElement:document.activeElement;e.shiftKey&&l===i?(e.preventDefault(),o.focus()):!e.shiftKey&&l===o&&(e.preventDefault(),i.focus())}_confirmDialog(e,t=!1){let n=this._lang,i=e.placeholders??{},o=e.kind==="clock";return u`<div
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
        ${o?u`<p>${a(n,"clock_current",{current:i.current??"-"})}</p>
              <p>${a(n,"clock_confirm",{send_at:i.send_at??"",late:i.late??"",lead:i.lead??""})}</p>`:u`<dl>
                <dt>${a(n,"current")}</dt>
                <dd>${re(i.current??"",n)}</dd>
                <dt>${a(n,"new_value")}</dt>
                <dd><strong>${re(i.requested??"",n)}</strong></dd>
                <dt>${a(n,"allowed")}</dt>
                <dd>${re(i.allowed??"",n)}</dd>
              </dl>
              ${i.about?u`<p>${i.about}</p>`:p}
              ${i.note?u`<p class="message warning">${i.note}</p>`:p}
              ${t?p:u`<p class="secondary">${a(n,"regulation_note")}</p>`}
              ${this._technical(a(n,"path",i))}`}
        <div class="actions">
          <button class="link cancel" @click=${()=>this._withdrawn()}>${a(n,"cancel")}</button>
          <button class="primary" @click=${()=>this._confirmed()}>
            ${a(n,o?"confirm_clock":t?"confirm_boiler":"confirm")}
          </button>
        </div>
      </div>
    </div>`}_dismissRowResult(e){let t={...this._rowResult};delete t[e],this._rowResult=t}_dismissWeekResult(e){let t={...this._weekResult};delete t[e],this._weekResult=t}_writeCell(e){let t=this._lang,n=e.writable;if(e.edited_on)return u`<span class="secondary">${a(t,"edited_on_setting",{device:k(e.edited_on.device,t)})}</span>`;if(!n)return u`<span class="secondary">${a(t,"read_only")}</span>`;let i=this._rowResult[e.key],o=u`<span class="badge ${n.risk}">${a(t,n.risk)}</span>${n.through?u`<div class="secondary">${a(t,"through",{circuit:n.through})}</div>`:p}`,l=p;return n.offered?this._editing===e.key?l=p:l=u`<button class="link" data-edit=${e.key} @click=${()=>this._startEdit(e)}>${a(t,"edit")}</button>`:l=u`<div class="secondary">
        ${n.why_not==="writes_disabled"?a(t,"not_offered_writes_disabled"):n.why_not==="boiler"?a(t,"boiler_never_written"):n.why_not==="boiler_writes_disabled"||n.why_not==="boiler_writes_blocked"?a(t,"not_offered",{reason:a(t,n.why_not)}):n.why_not==="heating_module"?a(t,"not_offered",{reason:a(t,"module_reason")}):n.why_not&&n.why_not!=="not_offered"?a(t,"not_offered",{reason:n.why_not}):a(t,"not_offered_here")}
      </div>`,u`${o}${l}${i?u`<div class=${i.error?"error":"secondary"} role="status">
          ${i.text}
          <button class="ghost" type="button" aria-label=${a(t,"dismiss")} @click=${()=>this._dismissRowResult(e.key)}>×</button>
        </div>`:p}`}_technical(e){return u`<details class="technical"><summary>${a(this._lang,"technical")}</summary>${e}</details>`}_editForm(e){let t=this._lang,n=e.writable,i=te(e,this._readings),o=Nt(e,i),l=o!==""&&this._draft===o,c=this._switchOn(),d=Lt(e,t);return u`<form
        class="edit"
        @keydown=${h=>h.key==="Escape"&&(this._editing=void 0)}
        @submit=${h=>{h.preventDefault(),this._writeRow(e)}}
      >
        ${n.options?u`<select aria-label=${a(t,"new_value")}
              @change=${h=>this._draft=h.target.value}>
              <option value="" ?selected=${this._draft===""} disabled>…</option>
              ${n.options.map(h=>u`<option value=${h.raw} ?selected=${String(h.raw)===this._draft}>${k(h.label,t)}</option>`)}
            </select>`:u`<input type="number" aria-label=${a(t,"new_value")} .value=${this._draft}
              min=${n.minimum??""} max=${n.maximum??""} step=${n.step??"any"}
              @input=${h=>this._draft=h.target.value} />${e.unit?u` ${e.unit}`:p}${d?u` <span class="secondary">(${d})</span>`:p}`}
        <button class="primary" type="submit" ?disabled=${this._busy||this._draft===""||l||!c}>
          ${a(t,"write_now")}
        </button>
        <button class="link" type="button" @click=${()=>this._editing=void 0}>${a(t,"cancel")}</button>
        <div class="secondary">
          ${a(t,"current")}${t==="fr"?" ":""}: ${Re(e,i,t)??"-"}
        </div>
        ${this._curvePreviewLine(e)}
        <div class="secondary">${a(t,n.risk==="comfort"?"comfort_note":n.risk==="boiler"?"boiler_note":"regulation_note")}</div>
        ${this._technical(a(t,"path_short",{address:n.address??"",register:n.register??"",source:n.source}))}
        ${this._tree?.writes&&!c?this._switchOffHint():p}
      </form>`}_rowByKey(e){if(e)for(let t of this._tree?.devices??[]){let n=t.rows.find(i=>i.key===e);if(n)return n}}_curveValue(e,t){let n=this._rowByKey(e.inputs[t]);if(!n)return null;let i=te(n,this._readings)?.values[n.index];if(i===void 0||i==="")return null;let o=Number(i);return Number.isFinite(o)&&!Se(n,i)?o:null}_curveDraft(e){let t=["slope","room_normal","room_setback"].find(o=>e.inputs[o]&&e.inputs[o]===this._editing);if(!t||this._draft.trim()==="")return null;let n=Number(this._draft),i=this._rowByKey(e.inputs[t])?.writable;return!Number.isFinite(n)||!i||i.minimum!=null&&n<i.minimum||i.maximum!=null&&n>i.maximum?null:{role:t,value:n}}_roomAfter(e,t,n){return n.role==="slope"?t:this._curveValue(e,n.role)===t?n.value:t}_degrees(e,t="\xB0C"){return`${V(Math.round(e*10)/10,this._lang)} ${t}`}_curvePreviewLine(e){let t=this._lang,n=this._tree?.devices.flatMap(h=>h.curves??[]).find(h=>["slope","room_normal","room_setback"].some(g=>h.inputs[g]===e.key));if(!n)return p;let i=this._curveDraft(n),o=this._curveValue(n,"slope"),l=this._curveValue(n,"room"),c=this._curveValue(n,"outside");if(!i||o===null||l===null||c===null)return p;let d=qe(n.formula,i.role==="slope"?i.value:o,this._roomAfter(n,l,i),c);return u`<div class="secondary">
      ${a(t,"curve_preview_line",{outside:this._degrees(c),before:this._degrees(qe(n.formula,o,l,c)),after:this._degrees(d)})}
      ${a(t,"curve_preview_drawn")}
      ${i.role==="slope"&&Ar(o,i.value)?u`<div>${a(t,"curve_step")}</div>`:p}
    </div>`}_curveView(e){let t=this._lang,n=e.formula,i=v=>this._curveValue(e,v),o=v=>k(this._rowByKey(e.inputs[v])?.label,t),l=i("slope"),c=i("outside"),d=i("computed"),h=i("room"),g=["slope","room","outside","computed"].filter(v=>i(v)===null).map(o),_=u`<p class="secondary">${a(t,"curve_intro",{status:["proposed","accepted"].includes(n.status)?a(t,`curve_status_${n.status}`):n.status||n.id})}</p>`,b=n.label?.en?k(n.label,t):a(t,"curve_title"),w=u`<h3>${b}</h3>`;if(l===null)return u`<section class="curve">${w}${_}<p>${a(t,"curve_missing",{inputs:g.join(", ")})}</p></section>`;let $=this._curveDraft(e),m=[],{rooms:S,unread:x}=Er(Object.keys(e.inputs),{room:h,room_normal:i("room_normal"),room_setback:i("room_setback"),room_frost:i("room_frost")});if(g.push(...x.map(o)),!S.length)return u`<section class="curve">${w}${_}<p>${a(t,"curve_missing",{inputs:g.join(", ")})}</p></section>`;for(let[v,A]of S){let F=v==="room_setback"?"setback":v==="room_frost"?"frost":"normal";if(m.push({role:v,kind:F,title:`${o(v)} ${this._degrees(A)}`,slope:l,room:A,segments:Jt(n,l,A)}),v!=="room_frost"&&$&&($.role==="slope"||$.role===v||v==="room"&&this._roomAfter(e,A,$)!==A)){let B=$.role==="slope"?A:$.role===v?$.value:this._roomAfter(e,A,$),ee=$.role==="slope"?$.value:l;m.push({role:v,kind:"preview",title:a(t,"curve_preview_of",{name:`${o(v)} ${this._degrees(B)}`}),slope:ee,room:B,segments:Jt(n,ee,B)})}}let j=zr(m.map(v=>v.role)),L=m.filter(v=>j(v.role)).flatMap(v=>v.segments.flatMap(A=>A.points));if(!L.length)return u`<section class="curve">${w}${_}
        <p>${a(t,"curve_none",{slope:V(l,t)})}</p></section>`;let C=i("flow_min"),E=i("flow_max"),D=this._rowByKey(e.inputs.changeover),R=D&&Be(D,te(D,this._readings)?.values[D.index]??"")?null:i("changeover"),y=c!==null&&d!==null?[c,d]:null,T=Yt([...L.map(v=>v[0]),...y?[y[0]]:[]],5);for(let v of m)j(v.role)||(v.segments=v.segments.map(A=>jr(A,T.min,T.max)).filter(A=>A!==null));let N=n.not_established??[],ce=m.flatMap(v=>{let A=Cr(n,v.slope,v.room)?.filter(([F])=>F>=T.min-1e-9&&F<=T.max+1e-9);return A&&A.length>1?[{title:v.title,band:A}]:[]}),Z=Yt([...m.flatMap(v=>v.segments.flatMap(A=>A.points)).map(v=>v[1]),...ce.flatMap(v=>v.band.flatMap(([,A,F])=>[A,F])),...y?[y[1]]:[],...[C,E].filter(v=>v!==null)],10),J=640,Y=300,I=44,se=16,O=12,q=34,Q=v=>I+(T.max-v)/(T.max-T.min)*(J-I-se),U=v=>O+(Z.max-v)/(Z.max-Z.min)*(Y-O-q),f=v=>Math.round(v*10)/10,z=v=>v.points.map(([A,F],B)=>`${B?"L":"M"}${f(Q(A))},${f(U(F))}`).join(""),P=(v,A,F)=>{if(v===null)return p;let B=`${o(A)} ${this._degrees(v)}`;if(F)return M`<g class="reference"><title>${B}</title>
          <line x1=${I} x2=${J-se} y1=${f(U(v))} y2=${f(U(v))}></line>
          <text x=${J-se-2} y=${f(U(v))-3} text-anchor="end">${B}</text></g>`;if(v>T.max||v<T.min)return p;let ee=Q(v)>(I+J-se)/2;return M`<g class="reference"><title>${B}</title>
        <line x1=${f(Q(v))} x2=${f(Q(v))} y1=${O} y2=${Y-q}></line>
        <text x=${f(Q(v))+(ee?-3:3)} y=${O+10} text-anchor=${ee?"end":"start"}>${B}</text></g>`},X=y&&h!==null?qe(n,l,h,y[0]):null,Qe=X!==null&&d!==null?Tr(X,d):null,fs=Zt(n,l),Xe=`curve-hatch-${e.circuit}`,et=v=>{let A=Dr(v,F=>F in oe.en);return A?a(t,A,{low:V(n.established.slope[0],t),high:V(n.established.slope[1],t)}):v},ze=[];for(let{title:v,band:A}of ce){let F=[...A.map(([B,,ee])=>[B,ee]),...A.map(([B,ee])=>[B,ee]).reverse()];ze.push(M`<path class="unestablished" fill="url(#${Xe})" d=${F.map(([B,ee],bs)=>`${bs?"L":"M"}${f(Q(B))},${f(U(ee))}`).join("")+"Z"}><title>${v} — ${et("jump_slope_9_5_to_10")}</title></path>`)}N.includes("flow_max")&&E!==null&&E<Z.max&&ze.push(M`<rect class="unestablished" fill="url(#${Xe})" x=${I} width=${J-se-I} y=${O}
        height=${f(U(E)-O)}><title>${et("flow_max")}</title></rect>`),N.includes("changeover")&&R!==null&&R>T.min&&R<T.max&&ze.push(M`<rect class="unestablished" fill="url(#${Xe})" x=${I} width=${f(Q(R)-I)} y=${O}
        height=${Y-q-O}><title>${et("changeover")}</title></rect>`);let ms=["established","chart","assumed"].filter(v=>m.some(A=>A.segments.some(F=>F.support===v))),gn=v=>a(t,v==="established"?"curve_established":v==="chart"?"curve_chart_only":"curve_assumed");return u`<section class="curve">
      ${w}${_}
      <svg viewBox="0 0 ${J} ${Y}" role="img" aria-label=${b}>
        <defs><pattern id=${Xe} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6"></line></pattern></defs>
        ${ze}
        <g class="grid">
          ${Z.ticks.map(v=>M`<line x1=${I} x2=${J-se} y1=${f(U(v))} y2=${f(U(v))}></line>
            <text x=${I-6} y=${f(U(v))+4} text-anchor="end">${V(v,t)}</text>`)}
          ${T.ticks.map(v=>M`<text x=${f(Q(v))} y=${Y-q+16} text-anchor="middle">${V(v,t)}</text>`)}
          <text x=${(J+I)/2} y=${Y-2} text-anchor="middle">${o("outside")} (°C)</text>
          <text x="10" y=${O+(Y-O-q)/2} text-anchor="middle"
            transform="rotate(-90 10 ${O+(Y-O-q)/2})">${o("computed")} (°C)</text>
        </g>
        ${P(C,"flow_min",!0)}${P(E,"flow_max",!0)}
        ${P(R,"changeover",!1)}
        ${m.map(v=>v.segments.map(A=>M`<path class="line ${v.kind} ${A.support}" d=${z(A)}>
          <title>${v.title} — ${gn(A.support)}</title></path>`))}
        ${y?M`<circle class="now" cx=${f(Q(y[0]))} cy=${f(U(y[1]))} r="5">
              <title>${a(t,"curve_point",{outside:this._degrees(y[0]),published:this._degrees(y[1])})}</title>
            </circle>`:p}
      </svg>
      <ul class="legend">
        ${m.map(v=>u`<li><span class="swatch ${v.kind}"></span>${v.title}</li>`)}
        ${ms.map(v=>u`<li><span class="swatch style ${v}"></span>${gn(v)}</li>`)}
        ${ze.length?u`<li><span class="swatch hatch"></span>${a(t,"curve_unestablished_area")}</li>`:p}
        ${y?u`<li><span class="swatch dot"></span>${a(t,"curve_now")}</li>`:p}
      </ul>
      ${y?u`<p>${a(t,"curve_point",{outside:this._degrees(y[0]),published:this._degrees(y[1])})}
            ${X!==null?Qe!==null?u`<strong>${a(t,"curve_gap",{computed:this._degrees(X),room:this._degrees(h),difference:V(Math.round(Qe*10)/10,t)})}</strong>`:a(t,"curve_agrees",{computed:this._degrees(X)}):p}</p>`:p}
      ${g.length?u`<p class="secondary">${a(t,"curve_missing",{inputs:g.join(", ")})}</p>`:p}
      ${fs?u`<p>${a(t,l>=n.chart.slope[0]-1e-9&&l<=n.chart.slope[1]+1e-9?"curve_slope_chart":"curve_slope_beyond_chart",{slope:V(l,t),low:V(n.established.slope[0],t),high:V(n.established.slope[1],t),chartLow:V(n.chart.slope[0],t),chartHigh:V(n.chart.slope[1],t)})}</p>`:p}
      <p class="secondary">${a(t,"curve_not_clamped")}</p>
      ${N.length?u`<details class="unestablished"><summary>${a(t,"curve_ne_title",{n:N.length})}</summary>
            <ul>${[...N].sort((v,A)=>+!Qt.includes(v)-+!Qt.includes(A)).map(v=>u`<li>${et(v)}</li>`)}</ul></details>`:p}
    </section>`}_startEdit(e){this._draft=Nt(e,te(e,this._readings)),this._editing=e.key}_dayText(e,t){let n=e?.[t];return n==null?null:ve(n.map(([i,o])=>[gs(i),gs(o)]))}_startWeek(e){let t=this._programs[e.key],n={};for(let i=1;i<=7;i++)n[String(i)]=this._dayText(t,String(i))??"";this._weekDraft={...this._weekDraft,[e.key]:n},this._weekBase={...this._weekBase,[e.key]:{...t}},this._weekResult={...this._weekResult,[e.key]:void 0}}_weekReceived(e,t){let n=this._weekDraft[e];if(!n)return;let i={...this._weekBase[e]},o={...n};for(let l of Object.keys(n)){let c=this._dayText(t,l);c!==null&&(this._dayText(i,l)===null&&n[l].trim()===""&&(o[l]=c),i[l]=t[l])}this._weekBase={...this._weekBase,[e]:i},this._weekDraft={...this._weekDraft,[e]:o}}_setDay(e,t,n){this._weekDraft={...this._weekDraft,[e]:{...this._weekDraft[e],[t]:n}};let i=`${e}|${t}`;if(this._dragError[i]){let o={...this._dragError};delete o[i],this._dragError=o}}_changed(e){let t=this._weekDraft[e.key]??{},n=this._programs[e.key];return Object.keys(t).filter(i=>{let o=this._dayText(n,i)??this._dayText(this._weekBase[e.key],i);if(o===null&&t[i].trim()==="")return!1;let l=Te(t[i]);return("ranges"in l?ve(l.ranges):t[i])!==o})}_unwritten(){return(this._tree?.devices??[]).flatMap(e=>e.programs.map(t=>({device:e,program:t}))).filter(({program:e})=>this._weekDraft[e.key]!==void 0&&this._changed(e).length>0)}_mayLeave(){let e=this._unwritten();if(!e.length)return!0;let t=e.map(n=>`${k(n.device.label,this._lang)} \u2014 ${k(n.program.label,this._lang)}`).join(", ");return window.confirm(a(this._lang,"leave_unwritten",{programs:t}))}async _writeWeek(e){let t=this._weekDraft[e.key],n={};for(let c of this._changed(e))n[c]=t[c];this._weekResult={...this._weekResult,[e.key]:{text:a(this._lang,"writing"),error:!1}};let i=await this._call({type:"weishaupt/panel/write_days",program:e.key,days:n}),o=this._lang;if(i.status==="refused"){this._weekResult={...this._weekResult,[e.key]:this._resultText(i)};return}this._weekResult={...this._weekResult,[e.key]:{text:this._daysWritten(i),error:!1}};let l={...this._weekDraft};delete l[e.key],this._weekDraft=l}_daysWritten(e){let t=this._lang,n=K[t]??K.en;return Object.entries(e.days??{}).map(([i,o])=>a(t,"written_line",{before:`${n[Number(i)-1]} ${o.before??"-"}`,after:o.after??"",frame:o.frames?.length?` (${o.frames.join(", ")})`:"",result:o.result_text??o.result??""})).join(" \xB7 ")}async _writeCopy(e){let t=this._copy;if(!t?.to)return;let n=ht(this._programs[e.key],this._programs[t.to]);if(!n||!n.changed.length)return;let i=Object.fromEntries(n.days.filter(l=>l.changed).map(l=>[l.day,l.after]));this._copy={...t,result:{text:a(this._lang,"writing"),error:!1}};let o=await this._call({type:"weishaupt/panel/write_days",program:t.to,days:i});this._copy={...t,result:o.status==="refused"?this._resultText(o):{text:this._daysWritten(o),error:!1}}}_copyBox(e){let t=this._lang,n=this._copy,i=this._tree?.writes;if(!n||n.from!==e.key||!this._tree||!i)return p;let o=Ut(this._tree,e),l=o.find(_=>_.program.key===n.to),c=l?ht(this._programs[e.key],this._programs[l.program.key]):null,d=K[t]??K.en,h=c?$r(c,i.writes_last_hour,i.max_per_hour):!1,g=()=>this._copy=void 0;return u`<div class="copy-box" role="group" aria-label=${a(t,"copy_program")}>
      <label>${a(t,"copy_program_to")}
        <select @change=${_=>this._copy={from:e.key,to:_.target.value}}>
          <option value="" ?selected=${!n.to}>…</option>
          ${o.map(_=>u`<option value=${_.program.key} ?selected=${_.program.key===n.to}>
            ${k(_.device,t)} — ${k(_.program.label,t)}</option>`)}
        </select>
      </label>
      ${l&&c?u`<table class="copy-preview">
              <thead><tr>
                <th scope="col"><span class="visually-hidden">${a(t,"programs")}</span></th>
                <th scope="col">${a(t,"copy_before")}</th>
                <th scope="col">${a(t,"copy_after")}</th>
              </tr></thead>
              <tbody>
                ${c.days.map(_=>u`<tr class=${_.changed?"changed":""}>
                  <th scope="row">${d[Number(_.day)-1]}</th>
                  <td>${_.before??u`<span class="secondary">${a(t,"day_unread")}</span>`}</td>
                  <td>${_.changed?_.after:u`<span class="secondary">${a(t,"copy_same")}</span>`}</td>
                </tr>`)}
              </tbody>
            </table>
            <p class="secondary">
              ${c.changed.length?a(t,c.changed.length===1?"cost_one":"cost",{days:c.changed.length,writes:c.writes,used:i.writes_last_hour,max:i.max_per_hour}):a(t,"copy_nothing")}
            </p>
            ${c.changed.length&&!h?u`<p class="error" role="alert">${a(t,"copy_over_limit",{writes:c.writes,left:Math.max(0,i.max_per_hour-i.writes_last_hour),max:i.max_per_hour})}</p>`:p}
            ${this._switchOn()?p:this._switchOffHint()}`:p}
      <div class="actions">
        <button class="link" @click=${g}>${a(t,"cancel")}</button>
        <button class="primary"
          ?disabled=${this._busy||!c||!c.changed.length||!h||!this._switchOn()}
          @click=${()=>this._writeCopy(e)}>
          ${a(t,c?.changed.length===1?"copy_write_one":"copy_write",{n:c?.changed.length??0})}</button>
      </div>
      ${n.result?u`<p class=${n.result.error?"error":"secondary"} role="status">${n.result.text}</p>`:p}
    </div>`}_copyDay(e,t,n){let i=this._weekDraft[e][t],o=n==="all"?["1","2","3","4","5","6","7"]:n==="weekdays"?["1","2","3","4","5"]:n==="weekend"?["6","7"]:[n],l={...this._weekDraft[e]};for(let c of o)c!==t&&(l[c]=i);this._weekDraft={...this._weekDraft,[e]:l}}_dragStart(e,t,n){let i=e.currentTarget;if(e.target.classList.contains("bar"))return;let o=i.getBoundingClientRect(),l=(e.clientX-o.left)/o.width;this._drag={program:t,day:n,from:l,element:i};let[c,d]=it(l,l);this._dragPreview={program:t,day:n,start:c,end:d},i.setPointerCapture(e.pointerId)}_dragMove(e){let t=this._drag;if(!t)return;let n=t.element.getBoundingClientRect(),[i,o]=it(t.from,(e.clientX-n.left)/n.width);this._dragPreview={program:t.program,day:t.day,start:i,end:o}}_dragCancel(){this._drag=void 0,this._dragPreview=void 0}_dragEnd(e){let t=this._drag;if(this._drag=void 0,this._dragPreview=void 0,!t)return;let n=t.element.getBoundingClientRect(),i=Te(this._weekDraft[t.program][t.day]);if(!("ranges"in i))return;let o=qn(i.ranges,t.from,(e.clientX-n.left)/n.width);o?this._setDay(t.program,t.day,ve(o)):this._dragError={...this._dragError,[`${t.program}|${t.day}`]:"day_too_many"}}_removeRange(e,t,n){let i=Te(this._weekDraft[e][t]);"ranges"in i&&this._setDay(e,t,ve(i.ranges.filter((o,l)=>l!==n)))}_clock(){let e=this._tree?.clock.entity_id,t=e?this.hass.states[e]:void 0;if(!e||!t||Number.isNaN(Number(t.state)))return p;let n=this._lang,i=Math.round(Number(t.state)),o=i===0?a(n,"clock_on_time"):a(n,i>0?"clock_ahead":"clock_behind",{n:Math.abs(i)});return u`<button class="clock link" @click=${()=>this._open(e)}>
      ${a(n,"clock_line",{label:a(n,"clock_offset"),text:o})}
    </button>`}_searchActive(){return this._query.trim()!==""||this._filter!=="all"}_clearSearch(){this._query="",this._filter="all"}_searchBar(){let e=this._lang,t=[["all",a(e,"filter_all")],["writable",a(e,"filter_writable")],["followed",a(e,"filter_followed")],["unread",a(e,"filter_unread")]];return u`<div class="search-bar" role="search">
      <input
        type="search"
        .value=${this._query}
        placeholder=${a(e,"search_placeholder")}
        aria-label=${a(e,"search_placeholder")}
        @input=${n=>this._query=n.target.value}
        @keydown=${n=>n.key==="Escape"&&this._clearSearch()}
      />
      <div class="filters" role="group">
        ${t.map(([n,i])=>u`<button
            type="button"
            class="filter-pill ${this._filter===n?"active":""}"
            aria-pressed=${this._filter===n?"true":"false"}
            @click=${()=>this._filter=n}
          >
            ${i}
          </button>`)}
      </div>
      ${this._searchActive()?u`<button type="button" class="link" @click=${()=>this._clearSearch()}>${a(e,"search_clear")}</button>`:p}
    </div>`}_searchView(e){let t=this._lang,n=e.devices.map(o=>({device:o,rows:o.rows.filter(l=>nr(l,this._query,this._filter,this._readings,t))})).filter(o=>o.rows.length>0),i=n.reduce((o,l)=>o+l.rows.length,0);return u`<h2>${a(t,i===1?"search_results_one":"search_results",{n:i})}</h2>
      ${i===0?u`<p class="secondary">${a(t,"search_empty")}</p>`:n.map(({device:o,rows:l})=>u`<h3>${k(o.label,t)} (${l.length})</h3>
              ${this._table(l)}`)}`}_body(e){let t=e.devices.find(n=>n.id===this._device);return u`<div class=${this.narrow?"layout narrow":"layout"}>
      <nav aria-label=${a(this._lang,"devices")}>${this._nav(e)}</nav>
      <main>
        ${this._searchActive()?this._searchView(e):this._menu===Ee?this._overview(e):this._menu===Ge?this._journalView():this._menu===Ze?this._snapshotsView(e):this._menu===Je?this._loggerView(e):this._menu===mt?this._definitions(e):this._menu===bt?(()=>{let n=this._faults?.find(i=>i.device===this._device);return n?this._faultsView(n):u`<p class="secondary">${a(this._lang,"loading")}</p>`})():t?this._device_view(t):p}
      </main>
    </div>`}_faultBadge(e){let t=this._faults?.find(i=>i.device===e);if(!t)return 0;let n=t.history?.entries?.length??0;return n>0?n:(t.counters??[]).filter(i=>(i.count??0)>0).length}_menuPendingCount(e,t){let n=e.rows.filter(o=>(o.menu===t||pn(e.menus,o.menu,t))&&o.follow&&this._pending[o.follow.entity_id]!==void 0).length,i=t===_n?e.programs.filter(o=>o.follow&&this._pending[o.follow.entity_id]!==void 0).length:0;return n+i}_toggleFold(e,t){e!==this._pageDevice()&&(this._folds={...this._folds,[e]:t},this._entryId&&Fr(this._storage(),this._entryId,e,t))}_nav(e){if(!this.narrow)return this._navTree(e);let t=()=>{this._navOpen=!1,this.renderRoot.querySelector("button.choose")?.focus()};return u`<div @keydown=${n=>n.key==="Escape"&&this._navOpen&&t()}>
      <button type="button" class="choose" aria-expanded=${this._navOpen?"true":"false"} aria-controls="nav-tree"
        @click=${()=>this._navOpen=!this._navOpen}>
        <span>${this._pageName(e)}</span><span class="chevron" aria-hidden="true"></span>
      </button>
      <div id="nav-tree" ?hidden=${!this._navOpen}>${this._navTree(e,t)}</div>
    </div>`}_pageName(e){let t=this._lang;if(this._searchActive())return a(t,"devices");let n={[Ee]:"overview",[Ge]:"journal",[Ze]:"snapshots",[Je]:"logger",[mt]:"definitions"};if(this._menu&&n[this._menu])return a(t,n[this._menu]);let i=e.devices.find(l=>l.id===this._device);if(!i)return a(t,"devices");let o=this._menu===bt?a(t,"faults"):k(i.menus.find(l=>l.id===this._menu)?.label,t);return[k(i.label,t),o].filter(Boolean).join(" \u203A ")}_navTree(e,t){let n=this._lang,i=this._pageDevice(),o=this._pendingFaults(e),l=(_,b,w,$,m="")=>{let S=!this._searchActive()&&this._device===_&&this._menu===b;return u`<li>
        <button
          class="menu depth${$}"
          aria-current=${S?"page":"false"}
          @click=${()=>{this._device=_,this._menu=b,this._searchActive()&&this._clearSearch(),t?.()}}
        >
          <span>${w}</span>
          ${m?u`<span class="nav-badge">${m}</span>`:p}
        </button>
      </li>`},c=_=>{let b=Lr(this._folds,_.id,i,e.devices.length),w=this._faultBadge(_.id),$=o[_.id]??0,m=_.programs.some(j=>this._weekDraft[j.key]!==void 0),S=b?0:[..._.rows,..._.programs].filter(j=>j.follow&&this._pending[j.follow.entity_id]!==void 0).length,x=b?"":S?String(S):m?"\u2022":"";return u`<li>
        <button type="button" class="device" aria-expanded=${b?"true":"false"} aria-controls=${`nav-${_.id}`}
          aria-disabled=${_.id===i?"true":"false"} @click=${()=>this._toggleFold(_.id,!b)}>
          <span class="chevron" aria-hidden="true"></span>
          <span class="device-name">${k(_.label,n)}</span>
          ${x?u`<span class="nav-badge">${x}</span>`:p}
          ${$?u`<span class="nav-badge fault">${a(n,$===1?"nav_fault_one":"nav_faults",{n:$})}</span>`:p}
        </button>
        <ul id=${`nav-${_.id}`} ?hidden=${!b}>
          ${ot(_.menus).map(([j,L])=>{let C=this._menuPendingCount(_,j.id),E=j.id===_n&&m?"\u2022":C>0?String(C):"";return l(_.id,j.id,k(j.label,n),L,E)})}
          ${this._faults?.some(j=>j.device===_.id)?l(_.id,bt,a(n,"faults"),0,w>0?String(w):""):p}
        </ul>
      </li>`},d=this._device??"",h=u`${l(d,Ge,a(n,"journal"),0)}
      ${l(d,Ze,a(n,"snapshots"),0)}
      ${l(d,Je,a(n,"logger"),0)}
      ${l(d,mt,a(n,"definitions"),0)}`,g=Nr(e.devices);return u`<ul>
      ${l(d,Ee,a(n,"overview"),0)}
      <li class="nav-sep" aria-hidden="true"></li>
      ${g.map(({group:_,devices:b})=>_===null?b.map(c):u`<li>
            <span class="nav-group" id=${`nav-group-${_}`}>${a(n,`nav_${_}`)}</span>
            <ul aria-labelledby=${`nav-group-${_}`}>${b.map(c)}</ul>
          </li>`)}
      <li class="nav-sep" aria-hidden="true"></li>
      ${h}
    </ul>`}_device_view(e){let t=this._lang,n=e.menus.find(l=>l.id===this._menu),i=[e.addresses.length?`${a(t,"address")} ${e.addresses.join(", ")}`:"",e.software?`${a(t,"software")} ${e.software}`:"",e.hardware?`${a(t,"hardware")} ${e.hardware}`:""].filter(Boolean),o=ot(e.menus).filter(([l])=>l.id===this._menu||pn(e.menus,l.id,this._menu??"")).map(([l])=>[l,e.rows.filter(c=>c.menu===l.id)]).filter(([,l])=>l.length);return u`<h2>${k(e.label,t)}${n?u` — ${k(n.label,t)}`:p}</h2>
      ${i.length?this._technical(i.join(" \xB7 ")):p}
      ${e.heating_module?u`<p>${a(t,"module_here")}</p>`:p}
      ${e.rows.some(l=>!l.listened&&l.read&&!l.passive)?this._readBar(e.id):p}
      ${this._menu===_n?this._programs_view(e):p}
      ${(e.curves??[]).filter(l=>o.some(([,c])=>c.some(d=>d.key===l.inputs.slope))).map(l=>this._curveView(l))}
      ${o.some(([,l])=>l.some(c=>c.writable?.offered&&!c.edited_on))?u`<p class="secondary">${a(t,"write_hint")}</p>`:p}
      ${o.map(([l,c])=>{let{shown:d,folded:h}=Bn(c,this._readings,_=>this._editing===_.key||this._rowResult[_.key]!==void 0||_.follow!==null&&this._pending[_.follow.entity_id]!==void 0),g=c.some(_=>!_.listened&&_.read&&!_.passive)?this._readBar(e.id,l.id):p;return u`${l.id!==this._menu?u`<h3>${k(l.label,t)}</h3>`:p}
          <div class="table-tools">
            ${h.length?p:g}
            ${c.some(_=>_.follow&&!_.follow.blocked)?u`<span>
                  <button class="ghost" @click=${()=>this._pending=lt(this._pending,c.map(_=>_.follow),!0)}>
                    ${a(t,"follow_all")}</button>
                  <button class="ghost" @click=${()=>this._pending=lt(this._pending,c.map(_=>_.follow),!1)}>
                    ${a(t,"follow_none")}</button>
                </span>`:p}
          </div>
          ${this._table(d,h.length?{rows:h,id:`${e.id}|${l.id}`,tools:g}:void 0)}`})}`}_foldLine(e,t){return u`<tr role="row" class="fold-row"><td role="cell" colspan="8"><div>
      <button type="button" class="fold" data-fold=${e.id} aria-expanded=${t?"true":"false"}
        @click=${()=>this._unreadOpen={...this._unreadOpen,[e.id]:!t}}>
        <span class="chevron" aria-hidden="true"></span>${a(this._lang,"rows_unread",{n:e.rows.length})}
      </button>
      ${e.tools}
    </div></td></tr>`}_codeHeader(){let e=this._lang,t={"":"asc",asc:"desc",desc:""},n=this._codeSort;return u`<th scope="col" role="columnheader" class="sorting" aria-sort=${n==="asc"?"ascending":n==="desc"?"descending":"none"}>
      <button type="button" class="sort" title=${a(e,"sort_by_code")} @click=${()=>this._codeSort=t[n]}>
        ${a(e,"code")}<span aria-hidden="true">${n==="asc"?" \u25B2":n==="desc"?" \u25BC":" \u2195"}</span>
      </button>
    </th>`}_codeCell(e){let t=Wt(e);if(!t)return u`<td role="cell"></td>`;let n=tr(e,this._lang);return u`<td role="cell" class="nowrap code" data-label=${a(this._lang,"code")}><abbr title=${n} aria-label=${`${t} (${n})`}>${t}</abbr></td>`}_table(e,t){let n=this._lang;this._tick;let i=t!==void 0&&this._unreadOpen[t.id]===!0;return u`<div class="scroll">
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
            ${Vt(e,this._codeSort).map(o=>this._row(o))}
            ${t?this._foldLine(t,i):p}
            ${t&&i?Vt(t.rows,this._codeSort).map(o=>this._row(o)):p}
          </tbody>
        </table>
      </div>`}_row(e){let t=this._lang,n=te(e,this._readings),i=Re(e,n,t),o=On(k(e.description,t),k(e.label,t))?"":k(e.description,t),l=n||e.passive||e.experimental,c=Lt(e,t);return u`<tr role="row">
      <th scope="row" role="rowheader">
        ${k(e.label,t)}
        ${o?u`<div class="description">${o}</div>`:p}
      </th>
      ${this._codeCell(e)}
      <td role="cell" class="nowrap num value">${i??u`<span class="secondary ${We(e)==="not_listened"?"":"reason"}">${a(t,We(e))}</span>`}${this._spark(e)}</td>
      <td role="cell" class="secondary nowrap" data-label=${l?a(t,"age"):p}>
        ${n?this._age(n):""}${n?.kept?u`<div class="kept">${a(t,"kept")}</div>`:p}${e.passive?u`<div>${a(t,"passive")}</div>`:p}${e.experimental?u`<div class="kept">${e.experimental} — ${a(t,"experimental")}</div>`:p}${n?.once&&!e.passive?u`<div class="kept">${a(t,"read_once")}</div>`:p}
      </td>
      <td role="cell" class="nowrap num" data-label=${c?a(t,"range"):p}>${c}</td>
      <td role="cell" class="write">${this._writeCell(e)}</td>
      <td role="cell">
        ${e.entity_id?u`<button class="ghost" @click=${()=>this._open(e.entity_id)}>${a(t,"open")}</button>`:p}
      </td>
      <td role="cell" class="follow-cell" data-label=${e.follow?a(t,"follow"):p}>${this._followCell(e.follow,!1,k(e.label,t))}</td>
    </tr>${this._editing===e.key?u`<tr role="row" class="edit-row"><td role="cell" colspan="8">${this._editForm(e)}</td></tr>`:p}`}_unreadProgram(e,t){let n=this._lang,i=this._queued[e.key],o=this._weekResult[e.key],l=e.edited_on||!e.read?t:i!==void 0?at(i,n):a(n,e.listened?"waiting":"day_unread"),c=Math.round(e.to_read*2.2);return u`<section class="program unread">
      <div class="program-line">
        <h3>
          ${k(e.label,n)}
          ${e.stored_only?u`<span class="badge">${a(n,"stored_only_badge")}</span>`:p}
        </h3>
        <span class="secondary" role="status">${l}</span>
        <span class="program-actions">
          ${e.read&&!e.listened&&e.to_read>0&&i===void 0?u`<button class="link" title=${a(n,"read_cost",{n:e.to_read,s:c})}
                @click=${()=>this._readProgram(e.key)}>${a(n,"read_program",{s:c})}</button>`:p}
          ${e.writable&&this._tree?.writes?u`<button class="link" @click=${()=>this._startWeek(e)}>${a(n,"edit_days")}</button>`:p}
          ${e.entity_id?u`<button class="link" @click=${()=>this._open(e.entity_id)}>${a(n,"open")}</button>`:p}
          ${this._followCell(e.follow)}
        </span>
      </div>
      ${e.stored_only?u`<p class="secondary">${a(n,"stored_only_note")}</p>`:p}
      ${o?u`<p class=${o.error?"error":"secondary"} role="status">
            ${o.text}
            <button class="ghost" type="button" aria-label=${a(n,"dismiss")} @click=${()=>this._dismissWeekResult(e.key)}>×</button>
          </p>`:p}
    </section>`}_programs_view(e){let t=this._lang,n=K[t]??K.en,i=this._tree?.writes;return u`${e.programs.map(o=>{let l=this._programs[o.key],c=this._weekDraft[o.key],d=c!==void 0,h=d?this._changed(o):[],g=d?Object.fromEntries(Object.entries(c).map(([m,S])=>{let x=Te(S);return[m,"error"in x?x.error:null]})):{},_=Object.values(g).some(Boolean),b=Object.values(l??{}).some(m=>m!=null),w=o.edited_on?a(t,"edited_on_program",{program:k(o.edited_on.label,t),device:k(o.edited_on.device,t)}):o.read?o.listened?o.writable?a(t,"editable"):a(t,e.heating_module?"module_not_editable":"not_editable"):a(t,b?"program_not_listened":"day_unread"):a(t,"not_read_program"),$=this._weekResult[o.key];return!d&&!b?this._unreadProgram(o,w):u`<section class="program">
        <h3>
          ${k(o.label,t)}
          ${o.stored_only?u`<span class="badge">${a(t,"stored_only_badge")}</span>`:p}
          ${o.entity_id?u`<button class="link" @click=${()=>this._open(o.entity_id)}>${a(t,"open")}</button>`:p}
          ${o.writable&&i&&!d?u`<button class="link" @click=${()=>this._startWeek(o)}>${a(t,"edit_days")}</button>`:p}
          ${i&&!d&&!e.heating_module&&this._tree&&ht(l,void 0)&&Ut(this._tree,o).length?u`<button class="link" aria-expanded=${this._copy?.from===o.key?"true":"false"}
                @click=${()=>this._copy=this._copy?.from===o.key?void 0:{from:o.key,to:""}}>
                ${a(t,"copy_program")}</button>`:p}
          ${this._followCell(o.follow)}
        </h3>
        <p class="secondary">${w}</p>
        ${this._copyBox(o)}
        ${o.stored_only?u`<p class="secondary">${a(t,"stored_only_note")}</p>`:p}
        ${o.read&&!o.listened&&(o.to_read>0||this._queued[o.key]!==void 0)?this._queued[o.key]!==void 0?u`<p class="secondary" role="status">${at(this._queued[o.key],t)}</p>`:u`<p>
                <button class="link" @click=${()=>this._readProgram(o.key)}>${a(t,"read_now")}</button>
                <span class="secondary"
                  >${a(t,"read_cost",{n:o.to_read,s:Math.round(o.to_read*2.2)})}</span
                >
              </p>`:p}
        ${d?u`<p class="secondary">${a(t,"drag_hint")}</p>`:p}
        ${d?u`<table class="week">
          <caption class="visually-hidden">${k(o.label,t)}</caption>
          <thead>
            <tr>
              <th scope="col"><span class="visually-hidden">${a(t,"programs")}</span></th>
              <td class="scale" aria-hidden="true">
                ${[0,6,12,18,24].map(m=>u`<span style="left:${m/24*100}%">${m}</span>`)}
              </td>
            </tr>
          </thead>
          <tbody>
            ${n.map((m,S)=>{let x=String(S+1);if(d){let j=Te(c[x]),L="ranges"in j?j.ranges:[],C=g[x]??this._dragError[`${o.key}|${x}`]??null,E=this._dragPreview?.program===o.key&&this._dragPreview.day===x?this._dragPreview:void 0;return u`<tr class=${h.includes(x)?"changed":""}>
                  <th scope="row">${m}</th>
                  <td>
                    <div
                      class="day editable"
                      aria-hidden="true"
                      @pointerdown=${D=>this._dragStart(D,o.key,x)}
                      @pointermove=${D=>this._dragMove(D)}
                      @pointerup=${D=>this._dragEnd(D)}
                      @pointercancel=${()=>this._dragCancel()}
                    >
                      ${L.map(([D,R],y)=>u`<span
                          class="bar"
                          title=${a(t,"bar_remove_hint",{range:`${be(D)}-${be(R)}`})}
                          style="left:${D/1440*100}%;width:${(R-D)/1440*100}%"
                          @click=${()=>this._removeRange(o.key,x,y)}
                        ></span>`)}
                      ${E?u`<span
                              class="bar preview"
                              style="left:${E.start/1440*100}%;width:${(E.end-E.start)/1440*100}%"
                            ></span>
                            <span
                              class="drag-label"
                              style="left:${(E.start+E.end)/2880*100}%"
                            >${be(E.start)}–${be(E.end)}</span>`:p}
                    </div>
                    <div class="day-edit">
                      <input
                        type="text"
                        aria-label=${m}
                        aria-invalid=${C?"true":"false"}
                        placeholder=${l?.[x]==null?a(t,"day_unread"):""}
                        .value=${c[x]}
                        @input=${D=>this._setDay(o.key,x,D.target.value)}
                      />
                      <button
                        class="ghost"
                        type="button"
                        ?disabled=${c[x].trim()===""||c[x].trim()==="-"}
                        @click=${()=>this._setDay(o.key,x,"-")}
                      >
                        ${a(t,"clear_day")}
                      </button>
                      <label class="secondary"
                        >${a(t,"copy_to")}
                        <select
                          @change=${D=>{let R=D.target;R.value&&this._copyDay(o.key,x,R.value),R.value=""}}
                        >
                          <option value="">…</option>
                          <option value="all">${a(t,"copy_all")}</option>
                          <option value="weekdays">${a(t,"copy_weekdays")}</option>
                          <option value="weekend">${a(t,"copy_weekend")}</option>
                          ${n.map((D,R)=>R===S?p:u`<option value=${String(R+1)}>${D}</option>`)}
                        </select></label
                      >
                    </div>
                    ${C?u`<div class="error" role="alert">${a(t,C)}</div>`:p}
                  </td>
                </tr>`}return p})}
          </tbody>
        </table>`:u`<weishaupt-week-grid
              .days=${l}
              language=${t}
              unread=${a(t,o.listened?"day_unread":"not_listened")}
              caption=${k(o.label,t)}
              today=${Yn(new Date)}
              now=${Jn(new Date)}
            ></weishaupt-week-grid>`}
        ${d&&i?u`<p class="secondary">
                ${a(t,h.length===1?"cost_one":"cost",{days:h.length,writes:h.length*3,used:i.writes_last_hour,max:i.max_per_hour})}
              </p>
              ${this._switchOn()?p:this._switchOffHint()}
              <div class="actions">
                <button class="link" @click=${()=>{let m={...this._weekDraft};delete m[o.key],this._weekDraft=m}}>${a(t,"discard")}</button>
                <button class="primary" ?disabled=${this._busy||_||!h.length||!this._switchOn()}
                  @click=${()=>this._writeWeek(o)}>${a(t,"write_days")}</button>
              </div>`:p}
        ${$?u`<p class=${$.error?"error":"secondary"} role="status">
              ${$.text}
              <button class="ghost" type="button" aria-label=${a(t,"dismiss")} @click=${()=>this._dismissWeekResult(o.key)}>×</button>
            </p>`:p}
      </section>`})}`}_sparkIds(){let e=this._tree?.devices.find(i=>i.id===this._device);if(!e||!this._menu)return[];let t=new Set(e.menus.filter(i=>i.id===this._menu||pn(e.menus,i.id,this._menu)).map(i=>i.id)),n=e.rows.filter(i=>t.has(i.menu)&&i.follow?.enabled&&!i.follow.blocked).map(i=>i.follow.entity_id).filter(i=>{let o=this.hass.states[i]?.state;return o!==void 0&&o!==""&&Number.isFinite(Number(o))});return[...new Set(n)].slice(0,60)}async _loadHistory(){let e=Date.now(),t=this._sparkIds().filter(n=>e-(this._historyAt[n]??0)>5*6e4);if(t.length){for(let n of t)this._historyAt[n]=e;try{let n=await this.hass.callWS({type:"history/history_during_period",start_time:new Date(e-24*36e5).toISOString(),entity_ids:t,minimal_response:!0,no_attributes:!0,significant_changes_only:!0});this._history={...this._history,...Object.fromEntries(t.map(i=>[i,Br(n[i])]))}}catch{}}}_spark(e){let t=e.follow?.entity_id,n=t?this._history?.[t]:void 0;if(!t||!n?.length)return p;let i=Date.now()/1e3,o=i-24*3600,l=Wr(n,o,i,80,18);if(!l)return p;let c=e.unit?` ${e.unit}`:"",d=Vr([t],new Date(o*1e3)),h=_=>`${_.toLocaleString(ae(this._lang),{maximumFractionDigits:2})}${c}`,g=a(this._lang,"spark_title",{min:h(l.min),max:h(l.max)});return u`<a class="spark" href=${d} title=${g} aria-label=${g}
      @click=${_=>this._navigate(_,d)}>
      <svg viewBox="0 0 80 18" width="80" height="18" aria-hidden="true"><path d=${l.d}></path></svg>
    </a>`}_optionsLink(){if(!this._entryId)return p;let e=this._lang,t=Mr("weishaupt",this._entryId);return u`<span class="options">
      <a class="link" href=${t} @click=${n=>this._navigate(n,t)}>${a(e,"options")}</a>
    </span>`}_navigate(e,t){e.ctrlKey||e.metaKey||e.shiftKey||e.button!==0||(e.preventDefault(),history.pushState(null,"",t),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}})))}_storage(){try{return window.localStorage}catch{return}}_setLogger(e){!this._logger||!this._entryId||(this._logger={...this._logger,...e},this._loggerHover=void 0,is(this._storage(),this._entryId,this._logger))}async _loadLogger(){let e=this._tree;if(!e||!this._entryId)return;if(!this._logger){let y=ss(this._storage(),this._entryId),T=os(y,e,this._of);this._logger=y?.device===T.device?T:{...T,keys:_t(e,T.device,this._of,this._usable)};return}let t=this._logger,n=new Map(e.devices.flatMap(this._of).map(y=>[y.key,y])),i=t.keys.map(y=>n.get(y)).filter(y=>y!==void 0),o=Date.now()/1e3,l=cn(t.period,o,t.from,t.to),c=JSON.stringify([this._entryId,i.map(y=>y.entity_id),t.period,t.from,t.to]),d=this._loggerData,h=d!==void 0&&!d.loading&&t.period!=="custom"&&Date.now()-d.at>5*6e4;if(d?.sig===c&&!h)return;if(!i.length||!l){this._loggerData=void 0;return}let g=++this._loggerRequest,[_,b]=l;this._loggerData={...d?.sig===c?d:{points:{},hourly:[]},sig:c,start:_,end:b,loading:!0,at:Date.now()};let w=new Date(_*1e3).toISOString(),$=new Date(b*1e3).toISOString(),m={},S=i.filter(y=>!y.onoff);if(b-_>ns&&S.length)try{m=await this.hass.callWS({type:"recorder/statistics_during_period",start_time:new Date(Math.floor(_/3600)*36e5).toISOString(),end_time:$,statistic_ids:S.map(y=>y.entity_id),period:"hour",types:["mean","state"]})}catch{m={}}let x=i.filter(y=>!m[y.entity_id]?.length),j=async(y,T)=>this.hass.callWS({type:"history/history_during_period",start_time:new Date(T*1e3).toISOString(),end_time:$,entity_ids:y,minimal_response:!0,no_attributes:!0,significant_changes_only:!1}),L={},C=!1;if(x.length)try{L=await j(x.map(y=>y.entity_id),_)}catch{C=!0}let E={},D=[],R=[];for(let y of i){let T=m[y.entity_id];if(T?.length){E[y.key]=Zr(T,y),D.push(y.key);let N=E[y.key][E[y.key].length-1][0];N<b&&R.push({channel:y,from:N})}else E[y.key]=on(L[y.entity_id],y)}if(R.length)try{let y=await j(R.map(T=>T.channel.entity_id),Math.min(...R.map(T=>T.from)));for(let{channel:T,from:N}of R)E[T.key]=Jr(E[T.key],on(y[T.entity_id],T),N)}catch{}g===this._loggerRequest&&(this._loggerData={sig:c,start:_,end:b,points:E,hourly:D,error:C,loading:!1,at:Date.now()})}_loggerView(e){let t=this._lang,n=ae(t),i=u`<h2>${a(t,"logger")}</h2><p class="secondary">${a(t,"logger_intro")}</p>`,o=this._logger;if(!o)return u`${i}<p class="secondary">${a(t,"loading")}</p>`;let l=e.devices.filter(f=>this._of(f).length),c=l.find(f=>f.id===o.device);if(!c)return u`${i}<p class="secondary">${a(t,"logger_no_channels")}</p>`;let d=new Map(e.devices.flatMap(this._of).map(f=>[f.key,f])),h=this._of(c),g=o.keys.map(f=>d.get(f)).filter(f=>f!==void 0),_=g.filter(f=>f.device!==c.id),b=tn.map(f=>[f.id,nn(f,e,c.id,this._of,this._usable)]).filter(([,f])=>f.length),w=f=>_s[Math.max(0,o.keys.indexOf(f))%_s.length],$=f=>ls(f,e,c.id,t),m=f=>this._setLogger(o.keys.includes(f)?{keys:o.keys.filter(z=>z!==f),hidden:o.hidden.filter(z=>z!==f)}:{keys:[...o.keys,f]}),S=f=>u`<label class="check">
      <input type="checkbox" .checked=${o.keys.includes(f.key)} @change=${()=>m(f.key)} />
      ${$(f)}${f.unit?u` <span class="secondary">(${f.unit})</span>`:p}
    </label>`,x=f=>{if(f===void 0)return"";let z=new Date(f*1e3);return new Date(z.getTime()-z.getTimezoneOffset()*6e4).toISOString().slice(0,16)},j=f=>f?new Date(f).getTime()/1e3:void 0,L=f=>{let z=Math.floor(Date.now()/1e3);this._setLogger(f==="custom"&&(o.from===void 0||o.to===void 0)?{period:f,from:z-86400,to:z}:{period:f})},C=this._loggerData,E=g.filter(f=>!o.hidden.includes(f.key)),D=C&&!C.loading&&!C.error?E.filter(f=>!(C.points[f.key]??[]).some(([,z])=>z!==null)):[],R=o.period==="custom"&&!cn("custom",Date.now()/1e3,o.from,o.to),y=u`<div class="logger-controls">
        <label>${a(t,"logger_device")}
          <select @change=${f=>{let z=f.target.value,P=Kr(o,e,z,this._of,this._usable);this._setLogger({device:z,keys:P,hidden:o.hidden.filter(X=>P.includes(X))})}}>
            ${l.map(f=>u`<option value=${f.id} ?selected=${f.id===c.id}>${k(f.label,t)}</option>`)}
          </select>
        </label>
        ${b.length?u`<span class="logger-group" role="group" aria-label=${a(t,"logger_presets")}>
              <span class="secondary">${a(t,"logger_presets")}</span>
              ${b.map(([f,z])=>u`<button type="button" class="filter-pill ${gt(z,o.keys)?"active":""}"
                aria-pressed=${gt(z,o.keys)?"true":"false"}
                @click=${()=>this._setLogger({keys:[...z],hidden:[]})}>${a(t,`preset_${f}`)}</button>`)}
            </span>`:p}
        <span class="logger-group" role="group" aria-label=${a(t,"logger_period")}>
          <span class="secondary">${a(t,"logger_period")}</span>
          ${dn.map(f=>u`<button type="button" class="filter-pill ${o.period===f?"active":""}"
            aria-pressed=${o.period===f?"true":"false"} @click=${()=>L(f)}>${a(t,`logger_${f}`)}</button>`)}
        </span>
        ${o.period==="custom"?u`<span class="logger-group">
              <label>${a(t,"logger_from")} <input type="datetime-local" .value=${x(o.from)}
                @change=${f=>this._setLogger({from:j(f.target.value)})} /></label>
              <label>${a(t,"logger_to")} <input type="datetime-local" .value=${x(o.to)}
                @change=${f=>this._setLogger({to:j(f.target.value)})} /></label>
            </span>`:p}
        <span class="logger-group">
          <button type="button" class="filter-pill" ?disabled=${!g.length||R}
            @click=${()=>{this._loggerData=void 0,this._loadLogger()}}>${a(t,"logger_refresh")}</button>
          <button type="button" class="filter-pill" ?disabled=${!C||C.loading||!E.length}
            @click=${()=>this._loggerCsv(E,$)}>${a(t,"logger_csv")}</button>
        </span>
      </div>
      <details class="logger-series" ?open=${!g.length}>
        <summary>${a(t,"logger_series")} (${g.length})</summary>
        <div class="checks">${h.filter(f=>!f.onoff).map(S)}</div>
        ${h.some(f=>f.onoff)?u`<p class="secondary">${a(t,"logger_onoff")}</p><div class="checks">${h.filter(f=>f.onoff).map(S)}</div>`:p}
        ${_.length?u`<div class="checks">${_.map(S)}</div>`:p}
        ${g.length?u`<button type="button" class="link" @click=${()=>this._setLogger({keys:[],hidden:[]})}>${a(t,"logger_clear")}</button>`:p}
      </details>`;if(R)return u`${i}${y}<p class="secondary">${a(t,"logger_custom_invalid")}</p>`;if(!g.length)return u`${i}${y}<p class="secondary">${a(t,"logger_choose")}</p>`;if(!C)return u`${i}${y}<p class="secondary">${a(t,"loading")}</p>`;if(C.error)return u`${i}${y}<p class="error" role="status">${a(t,"logger_no_recorder")}</p>`;let{start:T,end:N}=C,ce=E.map(f=>({key:f.key,name:$(f),unit:f.unit,onoff:f.onoff,color:w(f.key),points:C.points[f.key]??[]})),Z=N-T,J=new Intl.DateTimeFormat(n,{hour:"2-digit",minute:"2-digit"}),Y=new Intl.DateTimeFormat(n,{day:"numeric",month:"short"}),I=f=>f.toLocaleString(n,{maximumFractionDigits:2}),se=[C,o.keys,o.hidden,t],O=this._loggerChart&&this._loggerChart.key.every((f,z)=>f===se[z])?this._loggerChart.result:hs({shown:ce,start:T,end:N,offset:f=>-new Date(f*1e3).getTimezoneOffset()*60,tickText:(f,z)=>z>=86400?Y.format(f*1e3):Z>86400?`${Y.format(f*1e3)} ${J.format(f*1e3)}`:J.format(f*1e3),valueText:I,gapText:a(t,"logger_gap"),onText:a(t,"logger_on")});this._loggerChart={key:se,result:O};let q=this._loggerHover,Q=q===void 0||!ce.length?p:(()=>{let f=Ue(q,T,N)/Ae*100,z=f>60?`right:${100-f}%`:`left:${f}%`;return u`<div class="logger-tip" style=${z} role="status">
        <div class="when">${new Date(q*1e3).toLocaleString(n)}</div>
        ${ce.map(P=>{let X=Ke(P.points,q),Qe=X===null?a(t,"logger_gap"):P.onoff?a(t,X?"logger_on":"logger_off"):`${I(X)}${P.unit?` ${P.unit}`:""}`;return u`<div><span class="swatch" style=${`background:${P.color}`}></span>${P.name}: <b>${Qe}</b></div>`})}
      </div>`})(),U=f=>{let z=f.currentTarget.querySelector("svg")?.getBoundingClientRect();if(!z||!z.width)return;let P=(f.clientX-z.left)/z.width*Ae;this._loggerHover=P<W||P>W+de?void 0:T+(P-W)/de*Z};return u`${i}${y}
      ${C.loading?u`<p class="secondary">${a(t,"loading")}</p>`:p}
      <div class="logger-chart" @pointermove=${U} @pointerleave=${()=>this._loggerHover=void 0}>
        <svg viewBox=${`0 0 ${Ae} ${O.height}`} role="img" aria-label=${a(t,"logger")}>
          ${O.body}
          ${q!==void 0?M`<line class="cursor" x1=${Ue(q,T,N)} x2=${Ue(q,T,N)} y1=${ft} y2=${O.axisTop}></line>`:p}
        </svg>
        ${Q}
      </div>
      <ul class="logger-legend">
        ${g.map(f=>{let z=o.hidden.includes(f.key);return u`<li><button type="button" class=${z?"off":""} aria-pressed=${z?"false":"true"}
            @click=${()=>this._setLogger({hidden:z?o.hidden.filter(P=>P!==f.key):[...o.hidden,f.key]})}>
            <span class="swatch" style=${`background:${w(f.key)}`}></span>${$(f)}${f.unit?` (${f.unit})`:""}
          </button></li>`})}
        <li class="secondary"><span class="swatch gap"></span>${a(t,"logger_gap")}</li>
      </ul>
      <p class="secondary">${a(t,"logger_hide_hint")}</p>
      ${D.length?u`<p class="secondary">${a(t,"logger_no_data",{names:D.map($).join(", ")})}</p>`:p}
      ${C.hourly.length?u`<p class="secondary">${a(t,"logger_hourly")}</p>`:p}`}_loggerCsv(e,t){let n=this._loggerData;if(!n)return;let i=as(e.map(d=>({label:t(d),unit:d.unit,onoff:d.onoff,hourly:n.hourly.includes(d.key),points:n.points[d.key]??[]})),n.start,n.end,this._lang),o=new Blob([i],{type:"text/csv;charset=utf-8"}),l=document.createElement("a");l.href=URL.createObjectURL(o);let c=un(n.start).slice(0,16).replace(" ","T").replace(":","");l.download=`weishaupt-logger-${this._logger?.device??""}-${c}.csv`,l.click(),window.setTimeout(()=>URL.revokeObjectURL(l.href),1e3)}async _snapshotCall(e){try{return this._snapshotError=void 0,await this.hass.callWS({...e,entry_id:this._entryId})}catch(t){let n=t;this._snapshotError=n?.code==="too_many"?a(this._lang,"snapshot_too_many",{max:si}):n?.code==="not_found"?a(this._lang,"snapshot_not_found"):n?.message??String(t);return}}async _loadSnapshots(){this._entryId&&(this._snapshots=await this._snapshotCall({type:"weishaupt/panel/snapshots"})??[])}async _takeSnapshot(e){let t=Gt(Ve(e,this._readings,this._lang));await this._snapshotCall({type:"weishaupt/panel/snapshot_save",name:this._snapshotName,rows:t})&&(this._snapshotName="",await this._loadSnapshots())}async _snapshot(e){if(!this._snapshotCache[e]){let t=await this._snapshotCall({type:"weishaupt/panel/snapshot",snapshot_id:e});t&&(this._snapshotCache[e]=t)}return this._snapshotCache[e]}async _startCompare(e,t=G){let n=await this._snapshot(e),i=t===G?G:await this._snapshot(t);n&&i&&(this._compare={a:n,b:i})}async _deleteSnapshot(e){if(this._deleting!==e){this._deleting=e;return}this._deleting=void 0,await this._snapshotCall({type:"weishaupt/panel/snapshot_delete",snapshot_id:e}),delete this._snapshotCache[e],this._compare&&(this._compare.a.id===e||this._compare.b!==G&&this._compare.b.id===e)&&(this._compare=void 0),await this._loadSnapshots()}_snapshotsView(e){let t=this._lang,n=Ve(e,this._readings,t),i=n.filter(d=>d.raw!==null).length,o=this._snapshots,l=d=>new Date(d*1e3).toLocaleString(ae(t)),c=d=>d.name||l(d.time);return u`<h2>${a(t,"snapshots")}</h2>
      <p class="secondary">${a(t,"snapshots_hint",{read:i,total:n.length})}</p>
      <form class="snapshot-take" @submit=${d=>{d.preventDefault(),this._takeSnapshot(e)}}>
        <label>${a(t,"snapshot_name")}
          <input type="text" maxlength="80" .value=${this._snapshotName}
            @input=${d=>this._snapshotName=d.target.value} />
        </label>
        <button class="primary" type="submit" ?disabled=${!i}>${a(t,"snapshot_take",{n:i})}</button>
      </form>
      ${this._snapshotError?u`<p class="error" role="alert">${this._snapshotError}</p>`:p}
      ${o===void 0?u`<p class="secondary">${a(t,"loading")}</p>`:o.length===0?u`<p class="secondary">${a(t,"snapshots_empty")}</p>`:u`<div class="scroll"><table class="stack" role="table">
              <thead role="rowgroup"><tr role="row">
                <th scope="col" role="columnheader">${a(t,"journal_time")}</th>
                <th scope="col" role="columnheader">${a(t,"snapshot_name")}</th>
                <th scope="col" role="columnheader">${a(t,"journal_user")}</th>
                <th scope="col" role="columnheader">${a(t,"snapshot_count")}</th>
                <th scope="col" role="columnheader">${a(t,"definitions")}</th>
                <th scope="col" role="columnheader"><span class="visually-hidden">${a(t,"snapshot_actions")}</span></th>
              </tr></thead>
              <tbody role="rowgroup">${o.map(d=>u`<tr role="row">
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
      ${this._compare&&o?this._comparison(this._compare,o,n,c):p}`}_comparison(e,t,n,i){let o=this._lang,{a:l,b:c}=e,d=c===G?Gt(n):c.rows,h=xr(l.rows,d,n),g=c===G?G:c.id;return u`<section class="comparison">
      <h3>${a(o,"snapshot_comparing",{name:i(l)})}
        <select aria-label=${a(o,"snapshot_with")}
          @change=${_=>this._startCompare(l.id,_.target.value)}>
          <option value=${G} ?selected=${g===G}>${a(o,"snapshot_now")}</option>
          ${t.filter(_=>_.id!==l.id).map(_=>u`<option value=${_.id} ?selected=${g===_.id}>
            ${i(_)}</option>`)}
        </select>
        <button class="ghost" type="button" aria-label=${a(o,"dismiss")} @click=${()=>this._compare=void 0}>×</button>
      </h3>
      <p class="secondary">
        ${h.length?a(o,h.length===1?"snapshot_differences_one":"snapshot_differences",{n:h.length}):a(o,"snapshot_same")}
        ${c===G?a(o,"snapshot_now_hint"):p}
      </p>
      ${h.length?u`<div class="scroll"><table class="stack" role="table">
            <thead role="rowgroup"><tr role="row">
              <th scope="col" role="columnheader">${a(o,"col_device")}</th>
              <th scope="col" role="columnheader">${a(o,"col_menu")}</th>
              <th scope="col" role="columnheader">${a(o,"col_label")}</th>
              <th scope="col" role="columnheader">${i(l)}</th>
              <th scope="col" role="columnheader">${c===G?a(o,"snapshot_now_column"):i(c)}</th>
            </tr></thead>
            <tbody role="rowgroup">${h.map(_=>u`<tr role="row">
              <td role="cell" data-label=${a(o,"col_device")}>${_.device}</td><td role="cell" data-label=${a(o,"col_menu")}>${_.menu}</td><td role="cell" data-label=${a(o,"col_label")}>${_.label}</td>
              <td role="cell" data-label=${i(l)}>${_.before??u`<span class="secondary">${a(o,"snapshot_absent")}</span>`}</td>
              <td role="cell" data-label=${c===G?a(o,"snapshot_now_column"):i(c)}>${_.after??u`<span class="secondary">${a(o,"snapshot_absent")}</span>`}</td>
            </tr>`)}</tbody>
          </table></div>`:p}
    </section>`}async _loadJournal(){let e=this._entryId;if(e)try{let t=await this.hass.callWS({type:"weishaupt/panel/journal",entry_id:e,language:this._lang});if(this._entryId!==e)return;this._journal=t,this._journalError=void 0}catch(t){this._entryId===e&&(this._journalError=t.message)}}_journalView(){return dr(this._lang,this._journal,ii,()=>this._loadJournal(),this._journalError)}_entryEntities(e){let t=new Set;for(let n of e.devices)for(let i of n.rows)i.entity_id&&t.add(i.entity_id),i.follow&&t.add(i.follow.entity_id);return t}_view(e){let t=this._available?null:this._readings;if(this._glance?.hass!==this.hass||this._glance.tree!==e||this._glance.readings!==t){let n=this._entryEntities(e),i=It(this.hass,n),o=new Map;if(t){let l=gr(this.hass,e.devices.flatMap(d=>d.rows),t,this._lang),c=It(l.hass,n);i.units=c.units,i.last_faults=c.faults,o=l.last}this._glance={hass:this.hass,tree:e,readings:t,view:i,last:o}}return this._glance.view}_pendingFaults(e){let t={};for(let n of this._view(e).faults){let i=ut(n,e.devices,this._faults??[])?.device;i&&(t[i]=(t[i]??0)+1)}return t}_faultDevice(e,t){let n=ut(t,e.devices,this._faults??[]),i=e.devices.find(l=>l.id===n?.device);if(i)return k(i.label,this._lang);let o=this.hass.states[t.entity_id];return o?ct(this.hass,{slot:"",entity_id:t.entity_id,state:o}):t.entity_id}_faultLink(e,t){let n=this._lang,i=ut(t,e.devices,this._faults??[]);return i?u`<button
      class="link"
      @click=${()=>{this._device=i.device,this._menu=i.faults?bt:i.menu??void 0,this._searchActive()&&this._clearSearch()}}
    >
      ${a(n,i.faults?"fault_banner_open":"fault_banner_value")}
    </button>`:u`<button class="link" @click=${()=>this._open(t.entity_id)}>${a(n,"fault_banner_value")}</button>`}_faultBanner(e){let t=this._lang,n=this._view(e).faults;if(!n.length)return p;let i=n.slice(0,3);return u`<div class="message error fault-banner" role="alert">
      ${i.map(o=>u`<div>
          ${a(t,"fault_banner",{device:this._faultDevice(e,o),fault:o.text??o.code??a(t,"ov_fault_bit")})}
          ${this._faultLink(e,o)}
        </div>`)}
      ${n.length>i.length?u`<div>
            <button class="link" @click=${()=>this._menu=Ee}>${a(t,"fault_banner_more",{n:n.length-i.length})}</button>
          </div>`:p}
    </div>`}_factButton(e){return u`<button class="fact-value" title=${ct(this.hass,e)} @click=${()=>this._open(e.entity_id)}>${this._factText(e)}</button>`}_factText(e){return this._glance?.last.get(e.entity_id)??qt(this.hass,e.state)}_tiles(e,t){let n=this._lang,i=t.boilers.filter(h=>h.running!==null),o=i.filter(h=>h.running).length,l=i.length?t.boilers.length===1?a(n,o?"ov_running":"ov_stopped"):a(n,"ov_running_of",{n:o,total:t.boilers.length}):"\u2014",c=t.boilers.length-i.length,d=(h,g,_=p,b="")=>u`<div class="tile ${b}"><dt>${h}</dt><dd>${g}${_}</dd></div>`;return u`<dl class="tiles">
      ${d(a(n,"faults"),e.faults.length||a(n,e.faults_known?"none":"cap_unknown"),e.last_faults?.length?u` <small>${a(n,"ov_faults_last",{n:e.last_faults.length})}</small>`:p,e.faults.length?"fault":"")}
      ${t.boilers.length?d(a(n,t.boilers.length===1?"ov_boiler":"nav_boilers",{n:""}).trim(),l,i.length&&c?u` <small>${a(n,"ov_silent",{n:c})}</small>`:p):p}
      ${t.outside?d(a(n,"ov_outside"),this._factButton(t.outside)):p}
      ${t.supply?d(a(n,"ov_flow"),this._factButton(t.supply)):p}
      ${t.dhw||t.dhw_set?d(a(n,"ov_hot_water"),t.dhw?this._factButton(t.dhw):"\u2014",t.dhw_set?u` <small>${a(n,"ov_set",{value:this._factText(t.dhw_set)})}</small>`:p):p}
    </dl>`}_unitTable(e,t,n,i,o=()=>{}){let l=this._lang,c=g=>u`<button class="fact-value" title=${g.text??""}
      @click=${()=>this._open(g.entity_id)}>${g.code===null?a(l,"ov_fault_bit"):/^\d/.test(g.code)?a(l,"ov_fault_code",{code:g.code}):g.code}</button>`,d=(g,_)=>{let b=_.flatMap(w=>g.facts.filter($=>$.slot===w));return b.find(Kt)??b[0]},h=n.filter(([g],_)=>t.some(b=>d(b,g)||_===0&&o(b)));return u`<h3>${e}</h3>
      <div class="scroll"><table class="units" role="table">
        <thead role="rowgroup"><tr role="row">
          <th scope="col" role="columnheader">${a(l,"name")}</th>
          ${h.map(([,g])=>u`<th scope="col" role="columnheader">${a(l,g)}</th>`)}
        </tr></thead>
        <tbody role="rowgroup">
          ${t.map(g=>u`<tr role="row">
            <th scope="row" role="rowheader">${mr(this.hass,g,l)}</th>
            ${h.map(([_,b],w)=>{let $=d(g,_),S=_===n[0][0]?o(g):void 0,x=w===0&&i(g);return u`<td role="cell" class="num ${$||S?"":"empty"} ${x?"on":""} ${S?"fault":""}" data-label=${a(l,b)}>${S?c(S):$?this._factButton($):"\u2014"}</td>`})}
          </tr>`)}
        </tbody>
      </table></div>`}_faultList(e,t){return u`<ul class="ov-faults">
      ${t.map(n=>u`<li>
          <strong>${this._faultDevice(e,n)}</strong>
          — ${n.text??n.code??a(this._lang,"ov_fault_bit")} ${this._faultLink(e,n)}
        </li>`)}
    </ul>`}_overview(e){let t=this._lang,n=this._view(e),i=br(this.hass,n.units),o=new Set(i.boilers.filter(l=>l.running).map(l=>l.unit));return u`<h2>${a(t,"ov_title")}</h2>
      ${n.units.length||n.faults_known||n.faults.length?this._tiles(n,i):p}
      ${n.faults.length?u`<h3>${a(t,"ov_faults")}</h3>${this._faultList(e,n.faults)}`:n.last_faults?.length?u`<h3>${a(t,"ov_last_faults")}</h3><p class="secondary">${a(t,"ov_last_faults_note")}</p>${this._faultList(e,n.last_faults)}`:n.faults_known?p:u`<p class="secondary">${a(t,"ov_fault_unknown")}</p>`}
      ${n.units.length?p:u`<p class="secondary">${a(t,"ov_empty")}</p>`}
      ${i.boilers.length?this._unitTable(a(t,"nav_boilers"),i.boilers.map(l=>l.unit),[[["phase","flame"],"ov_state"],[["load"],"ov_output"],[["supply"],"ov_flow"]],l=>o.has(l),l=>fr(l,n.last_faults??n.faults)):p}
      ${i.circuits.length?this._unitTable(a(t,"nav_circuits"),i.circuits,[[["room"],"ov_room_temp"],[["supply"],"ov_flow"],[["supply_set"],"ov_flow_set"],[["pump"],"ov_pump"]],()=>!1):p}
      ${i.rest.length?u`<h3>${a(t,"ov_system")}</h3><div class="overview">
            <dl class="facts">
              ${i.rest.map(l=>u`<div class="fact">
                  <dt>${ct(this.hass,l)}</dt>
                  <dd><button class="link" @click=${()=>this._open(l.entity_id)}>${this._glance?.last.get(l.entity_id)??qt(this.hass,l.state)}</button></dd>
                </div>`)}
            </dl>
          </div>`:p}`}_definitions(e){return cr(e,this._lang,this._switchOn())}};Ye.properties={hass:{attribute:!1},narrow:{type:Boolean},_installations:{state:!0},_entryId:{state:!0},_tree:{state:!0},_readings:{state:!0},_programs:{state:!0},_available:{state:!0},_device:{state:!0},_menu:{state:!0},_error:{state:!0},_tick:{state:!0},_queued:{state:!0},_reloading:{state:!0},_editing:{state:!0},_draft:{state:!0},_rowResult:{state:!0},_busy:{state:!0},_dialog:{state:!0},_weekDraft:{state:!0},_weekResult:{state:!0},_faults:{state:!0},_reads:{state:!0},_pending:{state:!0},_followNote:{state:!0},_hideZeroFaults:{state:!0},_query:{state:!0},_filter:{state:!0},_codeSort:{state:!0},_dragPreview:{state:!0},_dragError:{state:!0},_journal:{state:!0},_journalError:{state:!0},_history:{state:!0},_copy:{state:!0},_snapshots:{state:!0},_snapshotName:{state:!0},_compare:{state:!0},_snapshotError:{state:!0},_deleting:{state:!0},_logger:{state:!0},_loggerData:{state:!0},_loggerHover:{state:!0},_folds:{state:!0},_navOpen:{state:!0},_moreOpen:{state:!0},_unreadOpen:{state:!0},_searchOpen:{state:!0}},Ye.styles=[Ce(ir),De`
    .overview {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr));
      gap: 12px;
    }
  `,Ce(lr)];customElements.get("weishaupt-panel")||customElements.define("weishaupt-panel",Ye);function gs(s){let[r,e]=s.split(":").map(Number);return r*60+(e||0)}export{Ye as WeishauptPanel};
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
