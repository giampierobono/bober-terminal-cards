const Tt=globalThis,jt=Tt.ShadowRoot&&(Tt.ShadyCSS===void 0||Tt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Gt=Symbol(),Be=new WeakMap;let Re=class{constructor(e,t,s){if(this._$cssResult$=!0,s!==Gt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const t=this.t;if(jt&&e===void 0){const s=t!==void 0&&t.length===1;s&&(e=Be.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),s&&Be.set(t,e))}return e}toString(){return this.cssText}};const ai=e=>new Re(typeof e=="string"?e:e+"",void 0,Gt),b=(e,...t)=>{const s=e.length===1?e[0]:t.reduce((n,i,r)=>n+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+e[r+1],e[0]);return new Re(s,e,Gt)},li=(e,t)=>{if(jt)e.adoptedStyleSheets=t.map(s=>s instanceof CSSStyleSheet?s:s.styleSheet);else for(const s of t){const n=document.createElement("style"),i=Tt.litNonce;i!==void 0&&n.setAttribute("nonce",i),n.textContent=s.cssText,e.appendChild(n)}},Pe=jt?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let s="";for(const n of t.cssRules)s+=n.cssText;return ai(s)})(e):e;const{is:ci,defineProperty:di,getOwnPropertyDescriptor:ui,getOwnPropertyNames:pi,getOwnPropertySymbols:hi,getPrototypeOf:mi}=Object,X=globalThis,De=X.trustedTypes,fi=De?De.emptyScript:"",Fe=X.reactiveElementPolyfillSupport,at=(e,t)=>e,Yt={toAttribute(e,t){switch(t){case Boolean:e=e?fi:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let s=e;switch(t){case Boolean:s=e!==null;break;case Number:s=e===null?null:Number(e);break;case Object:case Array:try{s=JSON.parse(e)}catch{s=null}}return s}},He=(e,t)=>!ci(e,t),Ie={attribute:!0,type:String,converter:Yt,reflect:!1,useDefault:!1,hasChanged:He};Symbol.metadata??(Symbol.metadata=Symbol("metadata")),X.litPropertyMetadata??(X.litPropertyMetadata=new WeakMap);let Z=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??(this.l=[])).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=Ie){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){const s=Symbol(),n=this.getPropertyDescriptor(e,s,t);n!==void 0&&di(this.prototype,e,n)}}static getPropertyDescriptor(e,t,s){const{get:n,set:i}=ui(this.prototype,e)??{get(){return this[t]},set(r){this[t]=r}};return{get:n,set(r){const o=n==null?void 0:n.call(this);i==null||i.call(this,r),this.requestUpdate(e,o,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??Ie}static _$Ei(){if(this.hasOwnProperty(at("elementProperties")))return;const e=mi(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(at("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(at("properties"))){const t=this.properties,s=[...pi(t),...hi(t)];for(const n of s)this.createProperty(n,t[n])}const e=this[Symbol.metadata];if(e!==null){const t=litPropertyMetadata.get(e);if(t!==void 0)for(const[s,n]of t)this.elementProperties.set(s,n)}this._$Eh=new Map;for(const[t,s]of this.elementProperties){const n=this._$Eu(t,s);n!==void 0&&this._$Eh.set(n,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const s=new Set(e.flat(1/0).reverse());for(const n of s)t.unshift(Pe(n))}else e!==void 0&&t.push(Pe(e));return t}static _$Eu(e,t){const s=t.attribute;return s===!1?void 0:typeof s=="string"?s:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){var e;this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),(e=this.constructor.l)==null||e.forEach(t=>t(this))}addController(e){var t;(this._$EO??(this._$EO=new Set)).add(e),this.renderRoot!==void 0&&this.isConnected&&((t=e.hostConnected)==null||t.call(e))}removeController(e){var t;(t=this._$EO)==null||t.delete(e)}_$E_(){const e=new Map,t=this.constructor.elementProperties;for(const s of t.keys())this.hasOwnProperty(s)&&(e.set(s,this[s]),delete this[s]);e.size>0&&(this._$Ep=e)}createRenderRoot(){const e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return li(e,this.constructor.elementStyles),e}connectedCallback(){var e;this.renderRoot??(this.renderRoot=this.createRenderRoot()),this.enableUpdating(!0),(e=this._$EO)==null||e.forEach(t=>{var s;return(s=t.hostConnected)==null?void 0:s.call(t)})}enableUpdating(e){}disconnectedCallback(){var e;(e=this._$EO)==null||e.forEach(t=>{var s;return(s=t.hostDisconnected)==null?void 0:s.call(t)})}attributeChangedCallback(e,t,s){this._$AK(e,s)}_$ET(e,t){var s;const n=this.constructor.elementProperties.get(e),i=this.constructor._$Eu(e,n);if(i!==void 0&&n.reflect===!0){const r=(((s=n.converter)==null?void 0:s.toAttribute)!==void 0?n.converter:Yt).toAttribute(t,n.type);this._$Em=e,r==null?this.removeAttribute(i):this.setAttribute(i,r),this._$Em=null}}_$AK(e,t){var s,n;const i=this.constructor,r=i._$Eh.get(e);if(r!==void 0&&this._$Em!==r){const o=i.getPropertyOptions(r),a=typeof o.converter=="function"?{fromAttribute:o.converter}:((s=o.converter)==null?void 0:s.fromAttribute)!==void 0?o.converter:Yt;this._$Em=r;const c=a.fromAttribute(t,o.type);this[r]=c??((n=this._$Ej)==null?void 0:n.get(r))??c,this._$Em=null}}requestUpdate(e,t,s,n=!1,i){var r;if(e!==void 0){const o=this.constructor;if(n===!1&&(i=this[e]),s??(s=o.getPropertyOptions(e)),!((s.hasChanged??He)(i,t)||s.useDefault&&s.reflect&&i===((r=this._$Ej)==null?void 0:r.get(e))&&!this.hasAttribute(o._$Eu(e,s))))return;this.C(e,t,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:s,reflect:n,wrapped:i},r){s&&!(this._$Ej??(this._$Ej=new Map)).has(e)&&(this._$Ej.set(e,r??t??this[e]),i!==!0||r!==void 0)||(this._$AL.has(e)||(this.hasUpdated||s||(t=void 0),this._$AL.set(e,t)),n===!0&&this._$Em!==e&&(this._$Eq??(this._$Eq=new Set)).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){var e;if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??(this.renderRoot=this.createRenderRoot()),this._$Ep){for(const[i,r]of this._$Ep)this[i]=r;this._$Ep=void 0}const n=this.constructor.elementProperties;if(n.size>0)for(const[i,r]of n){const{wrapped:o}=r,a=this[i];o!==!0||this._$AL.has(i)||a===void 0||this.C(i,void 0,r,a)}}let t=!1;const s=this._$AL;try{t=this.shouldUpdate(s),t?(this.willUpdate(s),(e=this._$EO)==null||e.forEach(n=>{var i;return(i=n.hostUpdate)==null?void 0:i.call(n)}),this.update(s)):this._$EM()}catch(n){throw t=!1,this._$EM(),n}t&&this._$AE(s)}willUpdate(e){}_$AE(e){var t;(t=this._$EO)==null||t.forEach(s=>{var n;return(n=s.hostUpdated)==null?void 0:n.call(s)}),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&(this._$Eq=this._$Eq.forEach(t=>this._$ET(t,this[t]))),this._$EM()}updated(e){}firstUpdated(e){}};Z.elementStyles=[],Z.shadowRootOptions={mode:"open"},Z[at("elementProperties")]=new Map,Z[at("finalized")]=new Map,Fe==null||Fe({ReactiveElement:Z}),(X.reactiveElementVersions??(X.reactiveElementVersions=[])).push("2.1.2");const At=globalThis,je=e=>e,Ct=At.trustedTypes,Ge=Ct?Ct.createPolicy("lit-html",{createHTML:e=>e}):void 0,Ye="$lit$",F=`lit$${Math.random().toFixed(9).slice(2)}$`,Ke="?"+F,gi=`<${Ke}>`,K=document,lt=()=>K.createComment(""),ct=e=>e===null||typeof e!="object"&&typeof e!="function",Kt=Array.isArray,bi=e=>Kt(e)||typeof(e==null?void 0:e[Symbol.iterator])=="function",qt=`[ 	
\f\r]`,dt=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,qe=/-->/g,Ve=/>/g,q=RegExp(`>|${qt}(?:([^\\s"'>=/]+)(${qt}*=${qt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),We=/'/g,Je=/"/g,Xe=/^(?:script|style|textarea|title)$/i,Ze=e=>(t,...s)=>({_$litType$:e,strings:t,values:s}),l=Ze(1),H=Ze(2),R=Symbol.for("lit-noChange"),m=Symbol.for("lit-nothing"),Qe=new WeakMap,V=K.createTreeWalker(K,129);function ts(e,t){if(!Kt(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ge!==void 0?Ge.createHTML(t):t}const yi=(e,t)=>{const s=e.length-1,n=[];let i,r=t===2?"<svg>":t===3?"<math>":"",o=dt;for(let a=0;a<s;a++){const c=e[a];let p,d,u=-1,g=0;for(;g<c.length&&(o.lastIndex=g,d=o.exec(c),d!==null);)g=o.lastIndex,o===dt?d[1]==="!--"?o=qe:d[1]!==void 0?o=Ve:d[2]!==void 0?(Xe.test(d[2])&&(i=RegExp("</"+d[2],"g")),o=q):d[3]!==void 0&&(o=q):o===q?d[0]===">"?(o=i??dt,u=-1):d[1]===void 0?u=-2:(u=o.lastIndex-d[2].length,p=d[1],o=d[3]===void 0?q:d[3]==='"'?Je:We):o===Je||o===We?o=q:o===qe||o===Ve?o=dt:(o=q,i=void 0);const f=o===q&&e[a+1].startsWith("/>")?" ":"";r+=o===dt?c+gi:u>=0?(n.push(p),c.slice(0,u)+Ye+c.slice(u)+F+f):c+F+(u===-2?a:f)}return[ts(e,r+(e[s]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),n]};class $t{constructor({strings:t,_$litType$:s},n){let i;this.parts=[];let r=0,o=0;const a=t.length-1,c=this.parts,[p,d]=yi(t,s);if(this.el=$t.createElement(p,n),V.currentNode=this.el.content,s===2||s===3){const u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(i=V.nextNode())!==null&&c.length<a;){if(i.nodeType===1){if(i.hasAttributes())for(const u of i.getAttributeNames())if(u.endsWith(Ye)){const g=d[o++],f=i.getAttribute(u).split(F),y=/([.?@])?(.*)/.exec(g);c.push({type:1,index:r,name:y[2],strings:f,ctor:y[1]==="."?wi:y[1]==="?"?xi:y[1]==="@"?$i:kt}),i.removeAttribute(u)}else u.startsWith(F)&&(c.push({type:6,index:r}),i.removeAttribute(u));if(Xe.test(i.tagName)){const u=i.textContent.split(F),g=u.length-1;if(g>0){i.textContent=Ct?Ct.emptyScript:"";for(let f=0;f<g;f++)i.append(u[f],lt()),V.nextNode(),c.push({type:2,index:++r});i.append(u[g],lt())}}}else if(i.nodeType===8)if(i.data===Ke)c.push({type:2,index:r});else{let u=-1;for(;(u=i.data.indexOf(F,u+1))!==-1;)c.push({type:7,index:r}),u+=F.length-1}r++}}static createElement(t,s){const n=K.createElement("template");return n.innerHTML=t,n}}function Q(e,t,s=e,n){var i,r;if(t===R)return t;let o=n!==void 0?(i=s._$Co)==null?void 0:i[n]:s._$Cl;const a=ct(t)?void 0:t._$litDirective$;return(o==null?void 0:o.constructor)!==a&&((r=o==null?void 0:o._$AO)==null||r.call(o,!1),a===void 0?o=void 0:(o=new a(e),o._$AT(e,s,n)),n!==void 0?(s._$Co??(s._$Co=[]))[n]=o:s._$Cl=o),o!==void 0&&(t=Q(e,o._$AS(e,t.values),o,n)),t}class vi{constructor(t,s){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=s}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:s},parts:n}=this._$AD,i=((t==null?void 0:t.creationScope)??K).importNode(s,!0);V.currentNode=i;let r=V.nextNode(),o=0,a=0,c=n[0];for(;c!==void 0;){if(o===c.index){let p;c.type===2?p=new _t(r,r.nextSibling,this,t):c.type===1?p=new c.ctor(r,c.name,c.strings,this,t):c.type===6&&(p=new _i(r,this,t)),this._$AV.push(p),c=n[++a]}o!==(c==null?void 0:c.index)&&(r=V.nextNode(),o++)}return V.currentNode=K,i}p(t){let s=0;for(const n of this._$AV)n!==void 0&&(n.strings!==void 0?(n._$AI(t,n,s),s+=n.strings.length-2):n._$AI(t[s])),s++}}class _t{get _$AU(){var t;return((t=this._$AM)==null?void 0:t._$AU)??this._$Cv}constructor(t,s,n,i){this.type=2,this._$AH=m,this._$AN=void 0,this._$AA=t,this._$AB=s,this._$AM=n,this.options=i,this._$Cv=(i==null?void 0:i.isConnected)??!0}get parentNode(){let t=this._$AA.parentNode;const s=this._$AM;return s!==void 0&&(t==null?void 0:t.nodeType)===11&&(t=s.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,s=this){t=Q(this,t,s),ct(t)?t===m||t==null||t===""?(this._$AH!==m&&this._$AR(),this._$AH=m):t!==this._$AH&&t!==R&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):bi(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==m&&ct(this._$AH)?this._$AA.nextSibling.data=t:this.T(K.createTextNode(t)),this._$AH=t}$(t){var s;const{values:n,_$litType$:i}=t,r=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=$t.createElement(ts(i.h,i.h[0]),this.options)),i);if(((s=this._$AH)==null?void 0:s._$AD)===r)this._$AH.p(n);else{const o=new vi(r,this),a=o.u(this.options);o.p(n),this.T(a),this._$AH=o}}_$AC(t){let s=Qe.get(t.strings);return s===void 0&&Qe.set(t.strings,s=new $t(t)),s}k(t){Kt(this._$AH)||(this._$AH=[],this._$AR());const s=this._$AH;let n,i=0;for(const r of t)i===s.length?s.push(n=new _t(this.O(lt()),this.O(lt()),this,this.options)):n=s[i],n._$AI(r),i++;i<s.length&&(this._$AR(n&&n._$AB.nextSibling,i),s.length=i)}_$AR(t=this._$AA.nextSibling,s){var n;for((n=this._$AP)==null?void 0:n.call(this,!1,!0,s);t!==this._$AB;){const i=je(t).nextSibling;je(t).remove(),t=i}}setConnected(t){var s;this._$AM===void 0&&(this._$Cv=t,(s=this._$AP)==null||s.call(this,t))}}class kt{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,s,n,i,r){this.type=1,this._$AH=m,this._$AN=void 0,this.element=t,this.name=s,this._$AM=i,this.options=r,n.length>2||n[0]!==""||n[1]!==""?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=m}_$AI(t,s=this,n,i){const r=this.strings;let o=!1;if(r===void 0)t=Q(this,t,s,0),o=!ct(t)||t!==this._$AH&&t!==R,o&&(this._$AH=t);else{const a=t;let c,p;for(t=r[0],c=0;c<r.length-1;c++)p=Q(this,a[n+c],s,c),p===R&&(p=this._$AH[c]),o||(o=!ct(p)||p!==this._$AH[c]),p===m?t=m:t!==m&&(t+=(p??"")+r[c+1]),this._$AH[c]=p}o&&!i&&this.j(t)}j(t){t===m?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class wi extends kt{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===m?void 0:t}}class xi extends kt{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==m)}}class $i extends kt{constructor(t,s,n,i,r){super(t,s,n,i,r),this.type=5}_$AI(t,s=this){if((t=Q(this,t,s,0)??m)===R)return;const n=this._$AH,i=t===m&&n!==m||t.capture!==n.capture||t.once!==n.once||t.passive!==n.passive,r=t!==m&&(n===m||i);i&&this.element.removeEventListener(this.name,this,n),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){var s;typeof this._$AH=="function"?this._$AH.call(((s=this.options)==null?void 0:s.host)??this.element,t):this._$AH.handleEvent(t)}}class _i{constructor(t,s,n){this.element=t,this.type=6,this._$AN=void 0,this._$AM=s,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(t){Q(this,t)}}const es=At.litHtmlPolyfillSupport;es==null||es($t,_t),(At.litHtmlVersions??(At.litHtmlVersions=[])).push("3.3.3");const Ti=(e,t,s)=>{const n=(s==null?void 0:s.renderBefore)??t;let i=n._$litPart$;if(i===void 0){const r=(s==null?void 0:s.renderBefore)??null;n._$litPart$=i=new _t(t.insertBefore(lt(),r),r,void 0,s??{})}return i._$AI(e),i};const ut=globalThis;let pt=class extends Z{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){var e;const t=super.createRenderRoot();return(e=this.renderOptions).renderBefore??(e.renderBefore=t.firstChild),t}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Ti(t,this.renderRoot,this.renderOptions)}connectedCallback(){var e;super.connectedCallback(),(e=this._$Do)==null||e.setConnected(!0)}disconnectedCallback(){var e;super.disconnectedCallback(),(e=this._$Do)==null||e.setConnected(!1)}render(){return R}};var ss;pt._$litElement$=!0,pt.finalized=!0,(ss=ut.litElementHydrateSupport)==null||ss.call(ut,{LitElement:pt});const ns=ut.litElementPolyfillSupport;ns==null||ns({LitElement:pt}),(ut.litElementVersions??(ut.litElementVersions=[])).push("4.2.2");const Vt={ATTRIBUTE:1,CHILD:2,ELEMENT:6},is=e=>(...t)=>({_$litDirective$:e,values:t});let rs=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,s){this._$Ct=e,this._$AM=t,this._$Ci=s}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};const os="important",Ai=" !"+os,I=is(class extends rs{constructor(e){var t;if(super(e),e.type!==Vt.ATTRIBUTE||e.name!=="style"||((t=e.strings)==null?void 0:t.length)>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,s)=>{const n=e[s];return n==null?t:t+`${s=s.includes("-")?s:s.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${n};`},"")}update(e,[t]){const{style:s}=e.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(const n of this.ft)t[n]==null&&(this.ft.delete(n),n.includes("-")?s.removeProperty(n):s[n]=null);for(const n in t){const i=t[n];if(i!=null){this.ft.add(n);const r=typeof i=="string"&&i.endsWith(Ai);n.includes("-")||r?s.setProperty(n,r?i.slice(0,-11):i,r?os:""):s[n]=i}}return R}}),Ci=500,ki=10,as="data-bober-own-action";function j(e,t){e.dispatchEvent(new CustomEvent("hass-more-info",{bubbles:!0,composed:!0,detail:{entityId:t}}))}function ls(e,t,s){const n=s==="tap"?t.tap_action:t.hold_action;!n||n.action==="none"||e.dispatchEvent(new CustomEvent("hass-action",{bubbles:!0,composed:!0,detail:{config:t,action:s}}))}class cs{constructor(t){this.el=null,this.timer=null,this.pressed=!1,this.held=!1,this.suppress=!1,this.startX=0,this.startY=0,this.captured=null,this.onDown=s=>{s.isPrimary&&(this.cancel(),this.held=!1,this.suppress=!1,!(s.button>0||this.isOwnAction(s)||this.isDisabled())&&(this.pressed=!0,this.startX=s.clientX,this.startY=s.clientY,this.capture(s),this.options.hasHold()&&(this.timer=setTimeout(()=>{this.timer=null,this.held=!0,this.suppress=!0,this.options.onAction("hold")},Ci))))},this.onMove=s=>{!this.pressed||!s.isPrimary||this.movedTooFar(s)&&this.cancel()},this.onUp=s=>{if(!this.pressed||!s.isPrimary)return;const n=!this.held&&!this.movedTooFar(s);this.cancel(),n&&this.options.onAction("tap")},this.onCancel=s=>{s.isPrimary&&this.cancel()},this.onLostCapture=()=>{this.cancel()},this.onClick=s=>{this.suppress&&(this.suppress=!1,s.preventDefault(),s.stopPropagation())},this.onContextMenu=s=>{!this.held&&!this.pressed||(s.preventDefault(),s.stopPropagation())},this.onKeyDown=s=>{s.target!==this.el||s.repeat||this.isDisabled()||s.key!=="Enter"&&s.key!==" "||(s.preventDefault(),this.options.onAction("tap"))},this.options=t}get element(){return this.el}attach(t){if(t===this.el)return;this.cancel();const s=this.el;s&&(s.removeEventListener("pointerdown",this.onDown),s.removeEventListener("pointermove",this.onMove),s.removeEventListener("pointerup",this.onUp),s.removeEventListener("pointercancel",this.onCancel),s.removeEventListener("lostpointercapture",this.onLostCapture),s.removeEventListener("click",this.onClick,!0),s.removeEventListener("contextmenu",this.onContextMenu,!0),s.removeEventListener("keydown",this.onKeyDown)),this.el=t,t&&(t.addEventListener("pointerdown",this.onDown),t.addEventListener("pointermove",this.onMove),t.addEventListener("pointerup",this.onUp),t.addEventListener("pointercancel",this.onCancel),t.addEventListener("lostpointercapture",this.onLostCapture),t.addEventListener("click",this.onClick,!0),t.addEventListener("contextmenu",this.onContextMenu,!0),t.addEventListener("keydown",this.onKeyDown))}isOwnAction(t){for(const s of t.composedPath()){if(s===this.el)return!1;if(s instanceof Element&&s.hasAttribute(as))return!0}return!1}isDisabled(){var t;return((t=this.el)==null?void 0:t.matches(":disabled"))??!1}cancel(){var t;this.timer!==null&&clearTimeout(this.timer),this.timer=null,this.pressed=!1;const s=this.captured;if(this.captured=null,s!==null)try{(t=this.el)==null||t.releasePointerCapture(s)}catch{}}capture(t){var s;try{(s=this.el)==null||s.setPointerCapture(t.pointerId),this.captured=t.pointerId}catch{}}movedTooFar(t){return Math.hypot(t.clientX-this.startX,t.clientY-this.startY)>ki}}class Ei{constructor(t,{getTarget:s,onAction:n,isInteractive:i,hasHold:r}){this.getTarget=s,this.isInteractive=i??(()=>!0),this.tracker=new cs({onAction:n,hasHold:r??(()=>!0)}),t.addController(this)}hostConnected(){this.sync()}hostUpdated(){this.sync()}hostDisconnected(){this.tracker.attach(null)}sync(){this.tracker.attach(this.getTarget());const t=this.tracker.element;t&&(this.isInteractive()?(t.getAttribute("tabindex")!=="0"&&t.setAttribute("tabindex","0"),t.getAttribute("role")!=="button"&&t.setAttribute("role","button")):(t.removeAttribute("tabindex"),t.removeAttribute("role")))}}const Wt=3e4,Et=new Map;function Si(e,t=Wt){let s=Et.get(t);if(!s){const i=new Set;s={timer:setInterval(()=>{for(const r of[...i])r()},t),listeners:i},Et.set(t,s)}const n=s;return n.listeners.add(e),()=>{n.listeners.delete(e),n.listeners.size===0&&Et.get(t)===n&&(clearInterval(n.timer),Et.delete(t))}}class Ni{constructor(t,s){this.connected=!1,this.period=null,this.unsubscribe=null,this.host=t,this.getPeriod=s,t.addController(this)}hostConnected(){this.connected=!0,this.sync()}hostUpdated(){this.sync()}hostDisconnected(){this.connected=!1,this.sync()}sync(){var t;const s=this.connected?this.getPeriod():null,n=s!==null&&Number.isFinite(s)&&s>0?s:null;n!==this.period&&((t=this.unsubscribe)==null||t.call(this),this.unsubscribe=null,this.period=n,n!==null&&(this.unsubscribe=Si(()=>this.host.requestUpdate(),n)))}}const Jt=class extends pt{constructor(){super(...arguments),this.actionController=new Ei(this,{getTarget:()=>{var t;return((t=this.shadowRoot)==null?void 0:t.querySelector("ha-card"))??null},onAction:t=>this.handleAction(t),isInteractive:()=>this.hasActions(),hasHold:()=>this.hasHold()}),this.clock=new Ni(this,()=>this.cardConfig?this.tickMs():null)}get config(){if(!this.cardConfig)throw new Error("setConfig() has not been called yet");return this.cardConfig}get maybeConfig(){return this.cardConfig}setConfig(t){if(t.fill!==void 0&&typeof t.fill!="boolean")throw new Error("fill must be true or false");this.validateConfig(t),this.cardConfig={...t}}validateConfig(t){}watchedEntities(){return this.config.entity?[this.config.entity]:[]}tickMs(){return null}requestUpdate(...t){t[0]===void 0&&(this.forcedUpdate=!0),super.requestUpdate(...t)}shouldUpdate(t){const s=this.forcedUpdate===!0;if(this.forcedUpdate=!1,!this.cardConfig)return!1;if(s||t.size===0)return!0;for(const r of t.keys())if(r!=="hass")return!0;if(!t.has("hass"))return!0;const n=t.get("hass"),i=this.hass;return!n||!i?!0:this.watchedEntities().some(r=>n.states[r]!==i.states[r])}fillsCell(){return!0}willUpdate(t){var s;super.willUpdate(t);const n=(s=this.cardConfig)==null?void 0:s.fill;this.toggleAttribute("data-bober-fill",n??this.fillsCell())}stateObj(...t){var s;const n=t.length===0?this.config.entity:t[0];return n?(s=this.hass)==null?void 0:s.states[n]:void 0}cardClass(){return""}cardStyle(){return{}}render(){const t=`bober-card ${this.hasActions()?"hold":""} ${this.cardClass()}`,s=this.cardStyle();return Object.keys(s).length?l`<ha-card class=${t} style=${I(s)}>${this.renderBody()}</ha-card>`:l`<ha-card class=${t}>${this.renderBody()}</ha-card>`}defaultActions(){return{}}getCardSize(){return 2}getGridOptions(){return{columns:6,rows:"auto"}}mergedActions(){const t=this.config,s={entity:this.config.entity,...this.defaultActions()};return t.tap_action&&(s.tap_action=t.tap_action),t.hold_action&&(s.hold_action=t.hold_action),s}hasActions(){if(!this.cardConfig)return!1;const{tap_action:t,hold_action:s}=this.mergedActions();return[t,s].some(n=>!!n&&n.action!=="none")}hasHold(){if(!this.cardConfig)return!1;const{hold_action:t}=this.mergedActions();return!!t&&t.action!=="none"}handleAction(t){this.cardConfig&&ls(this,this.mergedActions(),t)}};Jt.styles=[],Jt.properties={hass:{attribute:!1},cardConfig:{state:!0}};let w=Jt;const x=(e="entity")=>({name:e,selector:{entity:{}}}),h=(e,{multiline:t=!1}={})=>({name:e,selector:{text:t?{multiline:!0}:{}}}),tt=(e="icon")=>({name:e,selector:{icon:{}}}),L=(e,t={})=>({name:e,selector:{number:{mode:"box",...t}}}),St=e=>({name:e,selector:{boolean:{}}}),ht=(e,t)=>({name:e,selector:{select:{mode:"dropdown",options:t}}}),U=e=>({name:e,selector:{ui_action:{}}}),ds={warn:"Warn threshold",bad:"Bad threshold",invert:"Invert thresholds",icon_anim:"Icon animation",tap_action:"Tap action",hold_action:"Hold action"};function $(e){if(ds[e.name])return ds[e.name];const t=e.name.replace(/_/g," ");return t.charAt(0).toUpperCase()+t.slice(1)}function Xt(e,t){const s=Object.keys((e==null?void 0:e.states)??{});if(t){const n=s.find(i=>t.includes(i.split(".")[0]));if(n)return n}return s[0]}function M(e,t){return Object.keys((e==null?void 0:e.states)??{}).find(s=>t.includes(s.split(".")[0]))}function mt(e,t,s){var n;return(n=Object.entries((e==null?void 0:e.states)??{}).find(([i,r])=>{const o=r==null?void 0:r.attributes;return i.startsWith(`${t}.`)&&typeof o=="object"&&o!==null&&o[s]!=null}))==null?void 0:n[0]}const us=class extends w{static getConfigForm(){return{schema:[h("name"),tt(),h("icon_color"),x(),U("tap_action"),U("hold_action")],computeLabel:$}}static getStubConfig(t){const s=Xt(t),n={type:`custom:${this.cardType}`,name:"Action",icon:"mdi:console"};return s?{...n,tap_action:{action:"more-info"},entity:s}:{...n,tap_action:{action:"none"}}}validateConfig(t){if(!t.tap_action)throw new Error("tap_action is required")}getGridOptions(){return{columns:6,rows:1}}};us.cardType="";let Mi=us;function et(e,t,{cls:s="",style:n={},placeholder:i=!1}={}){if(!e)return i?l`<span></span>`:m;const r=I({"--bober-icon-size":`${t}px`,...n});return l`<ha-icon class=${s} .icon=${e} style=${r}></ha-icon>`}function _(e,t,s){if(!e.type)throw new Error("registerCard: the card type is empty");const n=t.cardType;if(n!==void 0&&n!==e.type)throw new Error(n===""?`registerCard: ${e.type} has an empty static cardType; set it in the card set's subclass`:`registerCard: ${e.type} has static cardType ${JSON.stringify(n)}`);customElements.get(e.type)||customElements.define(e.type,t);const i=window.customCards??(window.customCards=[]);i.some(r=>r.type===e.type)||i.push({type:e.type,name:e.name,description:e.description,preview:!0,documentationURL:`${s}/blob/main/docs/cards/${e.type}.md`})}const v="https://github.com/giampierobono/bober-terminal-cards",T=b`
  :host {
    display: block;
  }
  /* Fill the grid cell (BoberBaseCard.fillsCell(), on by default): a sections
     row span, a layout-card area or a horizontal-stack row. stretch, unlike
     100%, leaves room for the margins layout-card puts around each card; 100%
     is the fallback (Safari). No WebKit fill-available value: Safari resolves
     it taller than the grid cell, which opens gaps between sections rows. Where
     the parent height is indefinite (masonry, rows: auto, vertical-stack)
     both resolve to auto, so the card keeps its content height. */
  :host([data-bober-fill]) {
    height: 100%;
    height: stretch;
  }
  :host([data-bober-fill]) ha-card {
    height: 100%;
    box-sizing: border-box;
  }
  ha-card {
    position: relative;
    padding: 14px 16px;
    background:
      radial-gradient(120% 140% at 0% 0%, rgba(0, 255, 156, 0.07), transparent 55%), #04080a;
    border: 1px solid rgba(0, 255, 156, 0.25);
    border-radius: 6px;
    box-shadow:
      0 0 24px rgba(0, 255, 156, 0.06),
      inset 0 0 40px rgba(0, 0, 0, 0.6);
    color: var(--bober-text, #a8ffd2);
    font-family: var(
      --bober-font,
      'JetBrains Mono',
      'Fira Code',
      'Cascadia Code',
      ui-monospace,
      SFMono-Regular,
      Menlo,
      Consolas,
      monospace
    );
    font-size: 12px;
    line-height: 1.45;
    text-align: start;
    overflow: hidden;
    content-visibility: auto;
    contain-intrinsic-size: auto 120px;
  }
  ha-card::before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 2;
    background: repeating-linear-gradient(
      to bottom,
      rgba(0, 255, 156, 0.035) 0,
      rgba(0, 255, 156, 0.035) 1px,
      transparent 1px,
      transparent 3px
    );
  }

  @keyframes bober-blink {
    50% {
      opacity: 0;
    }
  }
  @keyframes bober-alarm {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.3;
    }
  }
  @keyframes bober-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes bober-float {
    0%,
    100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-3px);
    }
  }
  @keyframes bober-pulse {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.55;
    }
  }
  /* Reduced motion: no animation or transition anywhere in the shadow root
     (boberStyles is in every card's styles, so this rule is in each root). */
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation: none !important;
      transition-duration: 0s !important;
    }
  }

  /* Keyboard focus ring, drawn inside the element so overflow: hidden never clips it. */
  :focus-visible {
    outline: 1px solid var(--bober-green, #00ff9c);
    outline-offset: -1px;
  }

  /* Glow: tight bright halo + wide soft one. */
  .g {
    color: var(--bober-green, #00ff9c);
    text-shadow:
      0 0 3px rgba(0, 255, 156, 0.75),
      0 0 12px rgba(0, 255, 156, 0.45);
  }
  .c {
    color: var(--bober-cyan, #00e5ff);
    text-shadow:
      0 0 3px rgba(0, 229, 255, 0.7),
      0 0 12px rgba(0, 229, 255, 0.4);
  }
  .a {
    color: var(--bober-amber, #ffb000);
    text-shadow:
      0 0 3px rgba(255, 176, 0, 0.7),
      0 0 12px rgba(255, 176, 0, 0.4);
  }
  .r {
    color: var(--bober-red, #ff3b5c);
    text-shadow:
      0 0 3px rgba(255, 59, 92, 0.8),
      0 0 14px rgba(255, 59, 92, 0.55);
  }
  .d {
    color: var(--bober-dim, #4f7a66);
    text-shadow: none;
  }
  .w {
    color: var(--bober-bright, #e6fff3);
  }
  .blink {
    animation: bober-blink 1s steps(1) infinite;
  }
  .alarm {
    animation: bober-alarm 0.8s ease-in-out infinite;
  }
  .spin {
    animation: bober-spin 18s linear infinite;
  }
  .float {
    animation: bober-float 3.2s ease-in-out infinite;
  }
  .pulse {
    animation: bober-pulse 1.6s ease-in-out infinite;
  }
  .ell {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }

  /* Size and layout classes of the markup vocabulary (renderMarkup). The t-
     prefix keeps them apart from table column markers (.xs) and the grid .row. */
  .t-xs {
    font-size: 0.8em;
  }
  .t-s {
    font-size: 0.9em;
  }
  .t-m {
    font-size: 1.15em;
  }
  .t-l {
    font-size: 1.5em;
  }
  .t-xl {
    font-size: 2.2em;
  }
  .t-row {
    display: flex;
    flex-wrap: wrap;
    column-gap: 1.2em;
  }
  .t-line {
    display: block;
  }
  .t-gap {
    margin-top: 6px;
  }
  .t-track {
    letter-spacing: 0.16em;
  }

  .title {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 4px 10px;
    font-size: 11px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--bober-dim, #4f7a66);
    margin-bottom: 10px;
  }
  .title b {
    color: var(--bober-green, #00ff9c);
    font-weight: 600;
    text-shadow:
      0 0 3px rgba(0, 255, 156, 0.75),
      0 0 12px rgba(0, 255, 156, 0.45);
  }
  .row {
    display: grid;
    align-items: center;
    gap: 2px 10px;
    padding: 4px 2px;
    border-bottom: 1px dashed rgba(0, 255, 156, 0.09);
    font-size: 11.5px;
  }
  .row.head {
    font-size: 10px;
    letter-spacing: 0.16em;
    color: var(--bober-dim, #4f7a66);
    border-bottom: 1px solid rgba(0, 255, 156, 0.2);
  }
  .row.bad {
    background: rgba(255, 59, 92, 0.08);
  }

  .hold {
    -webkit-touch-callout: none;
    -webkit-user-select: none;
    user-select: none;
    touch-action: manipulation;
  }
`,st=b`
  ha-icon {
    --mdc-icon-size: var(--bober-icon-size, 24px);
    display: block;
    flex: none;
    width: var(--bober-icon-size, 24px);
    height: var(--bober-icon-size, 24px);
  }
`,nt=b`
  .name {
    justify-self: start;
    max-width: 100%;
    font-size: 11px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--bober-bright, #e6fff3);
  }
`,P=b`
  .btn {
    font: inherit;
    color: var(--bober-green, #00ff9c);
    background: rgba(0, 255, 156, 0.06);
    border: 1px solid rgba(0, 255, 156, 0.3);
    border-radius: 4px;
    padding: 8px 0;
    cursor: pointer;
  }
  .btn:active {
    background: rgba(0, 255, 156, 0.25);
  }
  .btn.on {
    color: #020504;
    background: var(--bober-green, #00ff9c);
    border-color: var(--bober-green, #00ff9c);
    box-shadow: 0 0 10px rgba(0, 255, 156, 0.55);
    font-weight: 700;
  }
  .btn.pwr {
    color: var(--bober-red, #ff3b5c);
    border-color: rgba(255, 59, 92, 0.45);
    background: rgba(255, 59, 92, 0.06);
  }
  .btn.pwr.on {
    color: #020504;
    background: var(--bober-green, #00ff9c);
    border-color: var(--bober-green, #00ff9c);
  }
  .btn:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .seg {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--bober-seg-min, 52px)), 1fr));
    gap: 6px;
  }
  .seg .btn {
    font-size: 11px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 9px 4px;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .scale {
    position: relative;
    height: 14px;
    margin: 18px 0 6px;
    border: 1px solid rgba(0, 255, 156, 0.25);
    border-radius: 2px;
    background: repeating-linear-gradient(
      90deg,
      rgba(0, 255, 156, 0.12) 0 1px,
      transparent 1px 10%
    );
  }
  .scale .band {
    position: absolute;
    top: 0;
    bottom: 0;
    background: rgba(0, 229, 255, 0.18);
    border-left: 1px dashed var(--bober-cyan, #00e5ff);
    border-right: 1px dashed var(--bober-cyan, #00e5ff);
  }
  .scale .fill {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    opacity: 0.35;
  }
  .scale .mark {
    position: absolute;
    top: -9px;
    bottom: -4px;
    width: 2px;
    margin-left: -1px;
  }
  .scale .tgt {
    position: absolute;
    top: -16px;
    font-size: 9px;
    letter-spacing: 0.1em;
    transform: translateX(-50%);
    white-space: nowrap;
  }

  .bars {
    display: flex;
    gap: 4px;
    margin-top: 4px;
  }
  .bars i {
    flex: 1 1 0;
    height: 8px;
    max-width: 34px;
    border: 1px solid rgba(0, 255, 156, 0.35);
    border-radius: 1px;
  }
  .bars i.on {
    background: var(--bober-green, #00ff9c);
    box-shadow: 0 0 6px rgba(0, 255, 156, 0.6);
  }

  .panel {
    display: grid;
    grid-template-columns: minmax(96px, 168px) minmax(0, 1fr);
    gap: 12px 16px;
    align-items: center;
  }
`,Zt=class extends Mi{renderBody(){const t=this.config,s=t.icon_color?{color:t.icon_color}:{};return l`${et(t.icon,16,{placeholder:!0,style:s})}
      <span class="name ell">${t.name}</span>`}};Zt.cardType="bober-terminal-action",Zt.styles=[T,st,nt,b`
      ha-card.bober-card {
        padding: 9px 10px;
        min-height: 42px;
        box-sizing: border-box;
        cursor: pointer;
        display: grid;
        grid-template-columns: 18px minmax(0, 1fr);
        column-gap: 8px;
        align-items: center;
      }
      ha-icon {
        color: var(--bober-red, #ff3b5c);
      }
    `];let ps=Zt;_({type:ps.cardType,name:"Bober Action",description:"Small command button with icon and name"},ps,v);const hs=class extends w{static getConfigForm(){return{schema:[h("name"),tt(),h("icon_color"),x(),ht("size",["large","small"]),U("tap_action")],computeLabel:$}}static getStubConfig(t){const s=M(t,["light","switch","input_boolean"]);return{type:`custom:${this.cardType}`,name:"Button",...s?{entity:s}:{}}}get small(){return this.config.size==="small"}get lit(){var t;return((t=this.stateObj())==null?void 0:t.state)==="on"}defaultActions(){return this.config.entity?{tap_action:{action:"toggle"}}:{}}getGridOptions(){return this.small?{columns:3,rows:2}:{columns:6,rows:1}}};hs.cardType="";let Oi=hs;const Qt=class extends Oi{cardClass(){return`${this.lit?"lit":""} ${this.small?"small":""}`}renderBody(){const t=this.config,s=t.icon_color?{color:t.icon_color}:{};return l`${et(t.icon,this.small?30:34,{placeholder:!0,style:s})}
      <span class="name ${this.small?"":"ell"}">${t.name}</span>`}};Qt.cardType="bober-terminal-button",Qt.styles=[T,st,nt,b`
      /* Like wall_button, it fills its grid cell (BoberBaseCard.fillsCell). */
      ha-card.bober-card {
        padding: 8px 14px;
        cursor: pointer;
        display: grid;
        grid-template-columns: 40px minmax(0, 1fr);
        column-gap: 12px;
        align-items: center;
      }
      ha-card.lit {
        border-color: rgba(0, 255, 156, 0.8);
        background:
          radial-gradient(120% 140% at 0% 0%, rgba(0, 255, 156, 0.22), transparent 60%), #04080a;
      }
      ha-icon {
        color: var(--bober-green, #00ff9c);
        justify-self: center;
      }
      .name {
        font-size: 18px;
        letter-spacing: 0.1em;
      }
      /* wall_button_small: the original's two auto rows share the free height
         equally while the icon adds no height, so the icon row gets half the
         free space and the name is centred in the rest. The same split as
         fr rows: icon 2fr, 6px gap, 1fr, name, 1fr. In a fixed-height cell
         the rows can shrink to 0 and the glyph shrinks with its row (it is
         sized from the row height, at most 30px); with no fixed height the
         icon's 30px intrinsic height sizes the rows, so it stays visible. */
      ha-card.small {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: minmax(0, 2fr) 6px minmax(0, 1fr) auto minmax(0, 1fr);
        justify-items: center;
      }
      ha-card.small > :first-child {
        grid-row: 1;
      }
      ha-card.small ha-icon {
        --mdc-icon-size: min(30px, 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        align-self: stretch;
        contain: size;
        contain-intrinsic-size: 30px 30px;
        width: 30px;
        height: auto;
      }
      ha-card.small .name {
        grid-row: 4;
        justify-self: center;
        font-size: 15px;
        white-space: normal;
        text-align: center;
        line-height: 1.2;
      }
    `];let ms=Qt;_({type:ms.cardType,name:"Bober Button",description:"Large or small touch button that lights up while on"},ms,v);function G(e,t,s,n){if(!e)return;const i=r=>{console.warn(`bober: ${t}.${s} failed`,r)};try{Promise.resolve(e.callService(t,s,n)).catch(i)}catch(r){i(r)}}const zi=["unavailable","unknown","off"];function fs(e){return e!==void 0&&!zi.includes(e)}function Li(e,t){const s=e?e.state:"unavailable",n=e==null?void 0:e.attributes.friendly_name;return{live:fs(s),state:s,name:typeof n=="string"&&n?n:t}}const gs=class extends w{static getConfigForm(){return{schema:[x(),h("label"),h("aspect")],computeLabel:$,computeHelper:t=>t.name==="entity"?"The PTZ buttons are edited in YAML (use the code editor).":void 0}}static getStubConfig(t){const s=M(t,["camera"]);return{type:`custom:${this.cardType}`,entity:s??"camera.example",label:"CAM"}}validateConfig(t){if(!t.entity||typeof t.entity!="string")throw new Error("entity is required (a camera entity)");const s=t.ptz;if(s!=null&&(typeof s!="object"||Array.isArray(s)))throw new Error("ptz must be a map of left, right, up and down button entities")}ptz(){return this.config.ptz??{}}watchedEntities(){const t=this.ptz();return[this.config.entity,t.left,t.right,t.up,t.down].filter(s=>typeof s=="string"&&s!=="")}tickMs(){return 1e3}getCardSize(){return this.config.ptz?6:5}getGridOptions(){return{columns:12,rows:"auto"}}model(){return Li(this.stateObj(),this.config.entity)}ptzButton(t){var s;const n=this.ptz()[t];if(!n)return null;const i=(s=this.hass)==null?void 0:s.states[n];return{id:n,disabled:!i||i.state==="unavailable"}}pressPtz(t){const s=t.startsWith("input_button.")?"input_button":"button";G(this.hass,s,"press",{entity_id:t})}innerCardMod(){}shouldUpdate(t){return t.has("hass")&&this.inner&&(this.inner.hass=this.hass),super.shouldUpdate(t)}willUpdate(t){super.willUpdate(t),this.ensureInner()}aspect(){return this.config.aspect||"16x9"}ensureInner(){var t;if(!fs((t=this.stateObj())==null?void 0:t.state)){this.inner=void 0,this.innerKey=void 0,this.failedKey=void 0;return}const s=`${this.config.entity}|${this.aspect()}`;if(s===this.innerKey||s===this.failedKey)return;const n=window.loadCardHelpers;if(typeof n!="function")return;this.innerKey=s,this.failedKey=void 0;const i=this.innerCardMod(),r={type:"picture-entity",entity:this.config.entity,camera_view:"live",show_name:!1,show_state:!1,aspect_ratio:this.aspect(),tap_action:{action:"more-info"},...i===void 0?{}:{card_mod:{style:i}}};n().then(o=>{if(this.innerKey!==s)return;const a=o.createCardElement(r);a.hass=this.hass,this.inner=a,this.requestUpdate()}).catch(o=>{this.innerKey===s&&(this.innerKey=void 0,this.failedKey=s),console.warn("bober: camera stream card could not be created",o)})}};gs.cardType="";let Ui=gs;const Bi={ok:"g",warn:"a",bad:"r",off:"d"};function bs(e){return Bi[e]}function it(e){return e===void 0||e==="unavailable"||e==="unknown"}function Ri(e){return it(e)?"r":e==="on"?"g":e==="off"?"d":"c"}function rt(e){return e==null?[]:(Array.isArray(e)?e:[e]).map(t=>t===!0?"on":t===!1?"off":String(t))}function Pi(e){if(e!=null)return String(e)}function ys(e,t){if(e==null)return null;const s=(t-Date.parse(e))/6e4;if(Number.isNaN(s))return null;const n=s<1;return s<60?{value:Math.round(s),unit:"m",justNow:n}:s<1440?{value:Math.round(s/60),unit:"h",justNow:n}:{value:Math.round(s/1440),unit:"d",justNow:n}}const vs=new Map;function Nt(e,t){const s=`${String(e)}|${JSON.stringify(t)}`;let n=vs.get(s);if(!n){try{n=new Intl.DateTimeFormat(e,t)}catch{n=new Intl.DateTimeFormat("en",t)}vs.set(s,n)}return n}const Di=e=>e.replace(/[\u202f\u00a0]/g," "),Fi={day:"D",month:"M",year:"Y"};function ws(e,t){var s,n,i;const r=(s=e==null?void 0:e.locale)==null?void 0:s.date_format,o=r==="system"?void 0:((n=e==null?void 0:e.locale)==null?void 0:n.language)||"en",a=Nt(o,{year:"numeric",month:"numeric",day:"numeric"}).formatToParts(t),c=u=>{var g;return((g=a.find(f=>f.type===u))==null?void 0:g.value)??""},p=((i=a.find(u=>u.type==="literal"))==null?void 0:i.value)??"/",d=r==="DMY"||r==="MDY"||r==="YMD"?r:a.filter(u=>u.type==="day"||u.type==="month"||u.type==="year").map(u=>Fi[u.type]).join("");return{text:d==="DMY"||d==="MDY"||d==="YMD"?[0,1,2].map(u=>c(d[u]==="D"?"day":d[u]==="M"?"month":"year")).join(p):a.map(u=>u.value).join(""),monthFirst:d.startsWith("M")}}function te(e,t,s=!1){var n,i;const r=(n=e==null?void 0:e.locale)==null?void 0:n.time_format,o=r==="system"?void 0:((i=e==null?void 0:e.locale)==null?void 0:i.language)||"en",a=r==="12"?{hour12:!0}:r==="24"?{hourCycle:"h23"}:{},c=d=>({hour:d,minute:"2-digit",...s?{second:"2-digit"}:{},...a}),p=Nt(o,c("numeric")).resolvedOptions().hourCycle;return Di(Nt(o,c(p==="h23"||p==="h24"?"2-digit":"numeric")).format(t))}function Hi(e,t){var s;const n=Nt(((s=e==null?void 0:e.locale)==null?void 0:s.language)||"en",{day:"numeric",month:"short"}).formatToParts(t),i=r=>{var o;return((o=n.find(a=>a.type===r))==null?void 0:o.value)??""};return`${i("day")} ${i("month").replace(/\.$/,"")}`}function xs(e,t,s=!1){const{text:n,monthFirst:i}=ws(e,t);return`${n}${i?", ":" "}${te(e,t,s)}`}function Ii(e,t){const s=/^(\d{4})-(\d{2})-(\d{2})$/.exec(t);if(s){const[r,o,a]=[Number(s[1]),Number(s[2]),Number(s[3])],c=new Date(r,o-1,a);return c.getFullYear()===r&&c.getMonth()===o-1&&c.getDate()===a?ws(e,c).text:null}const n=/^\d{10}$/.test(t)?Number(t)*1e3:/^\d{13}$/.test(t)?Number(t):/^\d+(\.\d*)?$/.test(t)?NaN:Date.parse(t),i=new Date(n);return Number.isNaN(i.getTime())?null:xs(e,i)}function ji(e,t){return t?/^[%°]/.test(t)?`${e}${t}`:`${e} ${t}`:e}function Mt(e){const t=typeof e=="number"?e:typeof e=="string"&&e.trim()!==""?Number(e):NaN;return Number.isFinite(t)?Math.min(20,Math.max(0,Math.trunc(t))):null}const Gi={comma_decimal:["en-US","en"],decimal_comma:["de","es","it"],space_comma:["fr","sv","cs"],quote_decimal:["de-CH"]};function Yi(e){var t,s;const n=((t=e==null?void 0:e.locale)==null?void 0:t.language)||"en",i=(s=e==null?void 0:e.locale)==null?void 0:s.number_format;if(!i||i==="language")return{locales:n,useGrouping:!0};if(i==="system")return{locales:void 0,useGrouping:!0};if(i==="none")return{locales:"en-US",useGrouping:!1};const r=Gi[i];if(r)return{locales:r,useGrouping:!0};try{return{locales:Intl.getCanonicalLocales(i),useGrouping:!0}}catch{return{locales:n,useGrouping:!0}}}function Ki(e){const t=String(Math.abs(e));if(t.includes("e"))return 20;const s=t.indexOf(".");return s<0?0:Math.min(20,t.length-s-1)}const $s=new Map;function A(e,t,s,n={}){const i=Mt(s)??Ki(t),r=Yi(e),{locales:o}=r,a=r.useGrouping&&n.grouping!==!1,c=[String(o),a,i].join("|");let p=$s.get(c);if(!p){try{p=new Intl.NumberFormat(o,{minimumFractionDigits:i,maximumFractionDigits:i,useGrouping:a})}catch{return t.toFixed(i)}$s.set(c,p)}return p.format(t)}function qi(e,t){var s,n;const i=t.attributes.display_precision;if(Mt(i)!==null)return i;const r=(n=(s=e==null?void 0:e.entities)==null?void 0:s[t.entity_id])==null?void 0:n.display_precision;return Mt(r)!==null?r:void 0}function Vi(e){return e.trim()!==""&&Number.isFinite(Number(e))}function _s(e,t,s){const n=t.state;if(!Vi(n))return n;const i=Mt(s)??qi(e,t);return i===void 0?Ot(e,t):A(e,Number(n),i)}function Ts(e,t,s={}){const n=/^(-?)(0|[1-9]\d*)(?:\.(\d+))?$/.exec(t);if(!n||n[2].length>15)return t;const i=n[3],r=`${n[1]}${n[2]}${i!=null&&i.replace(/0+$/,"")?`.${i.replace(/0+$/,"")}`:""}`;return String(Number(t))!==r?t:A(e,Number(t),(i==null?void 0:i.length)??0,s)}const Wi=["number","input_number","counter"];function As(e){const t=e.entity_id.split(".")[0];if(Wi.includes(t))return!0;const s=e.attributes;return t==="sensor"&&(!!s.unit_of_measurement||!!s.state_class)}function Ot(e,t,s=!1){return t?s||As(t)?Ts(e,t.state):t.state:""}const Cs=["B/s","KB/s","MB/s","GB/s"];function Ji(e,t){if(t===null||!Number.isFinite(t))return null;let s=t,n=0;for(;Number(s.toFixed(n?1:0))>=1024&&n<Cs.length-1;)s/=1024,n++;return`${A(e,s,n?1:0)} ${Cs[n]}`}const Xi=e=>e.strings===void 0;const ft=(e,t)=>{var s;const n=e._$AN;if(n===void 0)return!1;for(const i of n)(s=i._$AO)==null||s.call(i,t,!1),ft(i,t);return!0},zt=e=>{let t,s;do{if((t=e._$AM)===void 0)break;s=t._$AN,s.delete(e),e=t}while((s==null?void 0:s.size)===0)},ks=e=>{for(let t;t=e._$AM;e=t){let s=t._$AN;if(s===void 0)t._$AN=s=new Set;else if(s.has(e))break;s.add(e),tr(t)}};function Zi(e){this._$AN!==void 0?(zt(this),this._$AM=e,ks(this)):this._$AM=e}function Qi(e,t=!1,s=0){const n=this._$AH,i=this._$AN;if(i!==void 0&&i.size!==0)if(t)if(Array.isArray(n))for(let r=s;r<n.length;r++)ft(n[r],!1),zt(n[r]);else n!=null&&(ft(n,!1),zt(n));else ft(this,e)}const tr=e=>{e.type==Vt.CHILD&&(e._$AP??(e._$AP=Qi),e._$AQ??(e._$AQ=Zi))};class er extends rs{constructor(){super(...arguments),this._$AN=void 0}_$AT(t,s,n){super._$AT(t,s,n),ks(this),this.isConnected=t._$AU}_$AO(t,s=!0){var n,i;t!==this.isConnected&&(this.isConnected=t,t?(n=this.reconnected)==null||n.call(this):(i=this.disconnected)==null||i.call(this)),s&&(ft(this,t),zt(this))}setValue(t){if(Xi(this._$Ct))this._$Ct._$AI(t,this);else{const s=[...this._$Ct._$AH];s[this._$Ci]=t,this._$Ct._$AI(s,this,0)}}disconnected(){}reconnected(){}}const sr="button, a[href], input, select, textarea";function nr(e){e.matches(sr)||(e.hasAttribute("tabindex")||e.setAttribute("tabindex","0"),e.hasAttribute("role")||e.setAttribute("role","button"))}class ir extends er{constructor(t){if(super(t),this.handlers={},this.element=null,this.tracker=new cs({onAction:s=>{var n;(n=s==="tap"?this.handlers.tap:this.handlers.hold)==null||n()},hasHold:()=>this.handlers.hold!==void 0}),t.type!==Vt.ELEMENT)throw new Error("press() must be used in element position: <button ${press({...})}>")}render(t){return R}update(t,[s]){return this.handlers=s,t.element!==this.element&&(this.element=t.element,this.element.setAttribute(as,""),nr(this.element)),this.element.classList.toggle("hold",s.hold!==void 0),this.isConnected&&this.tracker.attach(this.element),R}disconnected(){this.tracker.attach(null)}reconnected(){this.tracker.attach(this.element)}}const k=is(ir),rr=[{key:"left",icon:"\u25C0",title:"pan left"},{key:"up",icon:"\u25B2",title:"tilt up"},{key:"down",icon:"\u25BC",title:"tilt down"},{key:"right",icon:"\u25B6",title:"pan right"}],or="ha-card::before { display: none; }",ee=class extends Ui{cardClass(){return"camera"}innerCardMod(){return or}renderHud(){const t=this.config,{live:s,state:n,name:i}=this.model(),r=new Date;return l`<div class="hud ${s?"":"down"}">
      <span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span
      ><span class="corner br"></span>
      <div class="top">
        <span
          >${s?l`<span class="r blink">●</span> REC`:l`<span class="d">○</span> OFFLINE`}
          · ${t.label??"CAM"}</span
        >
        <span class="clock">${te(this.hass,r,!0)}</span>
      </div>
      ${s?m:l`<div class="nosig">
              <span class="r alarm">NO SIGNAL</span><span class="d">${n}</span>
            </div>`}
      <div class="bottom"><span>${i.toUpperCase()}</span><span>${n.toUpperCase()}</span></div>
    </div>`}renderPtz(){return this.config.ptz?l`<div class="ptz">
      <span class="d">PTZ</span>
      ${rr.map(({key:t,icon:s,title:n})=>{const i=this.ptzButton(t);if(!i)return l`<span></span>`;const{id:r,disabled:o}=i;return l`<button
          class="btn"
          title=${n}
          aria-label=${n}
          ?disabled=${o}
          ${k({tap:()=>this.pressPtz(r)})}
        >
          ${s}
        </button>`})}
    </div>`:m}renderBody(){return l`<div class="view">
        <div class="cam" data-bober-own-action>
          ${this.inner??l`<div class="placeholder"></div>`}
        </div>
        ${this.renderHud()}
      </div>
      ${this.renderPtz()}`}};ee.cardType="bober-terminal-camera",ee.styles=[T,P,b`
      ha-card.camera {
        padding: 8px;
      }
      .view {
        position: relative;
        min-width: 0;
      }
      /* The picture-entity card's own ha-card, restyled as the source's card_mod
         did (no border or shadow, 4px radius, black) through the variables ha-card reads. */
      .cam {
        --ha-card-border-width: 0;
        --ha-card-border-radius: 4px;
        --ha-card-box-shadow: none;
        --ha-card-background: #000;
        min-width: 0;
        border-radius: 4px;
        overflow: hidden;
        background: #000;
      }
      .placeholder {
        aspect-ratio: 16 / 9;
      }
      .hud {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 3;
        font-size: 10px;
        letter-spacing: 0.14em;
        color: var(--bober-bright, #e6fff3);
        text-shadow:
          0 0 4px #000,
          0 0 2px #000;
      }
      .top,
      .bottom {
        position: absolute;
        left: 12px;
        right: 12px;
        display: flex;
        justify-content: space-between;
        gap: 8px;
      }
      .top {
        top: 10px;
      }
      .clock {
        white-space: nowrap;
      }
      .bottom {
        bottom: 10px;
        color: rgba(230, 255, 243, 0.7);
      }
      .corner {
        position: absolute;
        width: 18px;
        height: 18px;
        border: 0 solid var(--bober-green, #00ff9c);
        filter: drop-shadow(0 0 3px var(--bober-green, #00ff9c));
      }
      .hud.down .corner {
        border-color: var(--bober-red, #ff3b5c);
        filter: drop-shadow(0 0 3px var(--bober-red, #ff3b5c));
      }
      .corner.tl {
        top: 4px;
        left: 4px;
        border-top-width: 2px;
        border-left-width: 2px;
      }
      .corner.tr {
        top: 4px;
        right: 4px;
        border-top-width: 2px;
        border-right-width: 2px;
      }
      .corner.bl {
        bottom: 4px;
        left: 4px;
        border-bottom-width: 2px;
        border-left-width: 2px;
      }
      .corner.br {
        bottom: 4px;
        right: 4px;
        border-bottom-width: 2px;
        border-right-width: 2px;
      }
      .nosig {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        font-size: 16px;
        letter-spacing: 0.3em;
        background:
          repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.03) 0 2px, transparent 2px 4px),
          radial-gradient(circle, rgba(255, 59, 92, 0.08), rgba(0, 0, 0, 0.85));
      }
      .nosig .d {
        font-size: 10px;
      }
      .ptz {
        display: grid;
        grid-template-columns: auto repeat(4, minmax(0, 1fr));
        align-items: center;
        gap: 8px;
        margin-top: 8px;
      }
      .ptz > .d {
        font-size: 10px;
        letter-spacing: 0.18em;
      }
    `];let Es=ee;_({type:Es.cardType,name:"Bober Camera",description:"Live camera with a HUD and an optional pan/tilt pad"},Es,v);const ar=["g","c","a","r","d","w","alarm","blink","ell","t-xs","t-s","t-m","t-l","t-xl","t-row","t-line","t-gap","t-track"],lr=32,Ss="Text or a template. Markup: span, b, i, div, br, small with the classes g c a r d w alarm blink ell t-xs t-s t-m t-l t-xl t-row t-line t-gap t-track.",cr=new Set(ar),Ns="http://www.w3.org/1999/xhtml",dr=new Map([["span",(e,t)=>l`<span class=${e}>${t}</span>`],["b",(e,t)=>l`<b class=${e}>${t}</b>`],["i",(e,t)=>l`<i class=${e}>${t}</i>`],["div",(e,t)=>l`<div class=${e}>${t}</div>`],["small",(e,t)=>l`<small class=${e}>${t}</small>`],["br",e=>l`<br class=${e} />`]]),ur=new Set(["script","style","template","noscript"]);function pr(e){const t=(e.getAttribute("class")??"").split(/[\t\n\f\r ]+/).filter(s=>cr.has(s));return t.length?[...new Set(t)].join(" "):m}function hr(e){let t="";const s=[e];for(let n=s.pop();n;n=s.pop())if(n.nodeType===Node.TEXT_NODE)t+=n.nodeValue??"";else if(n.nodeType===Node.ELEMENT_NODE&&!mr(n)){const i=n.childNodes;for(let r=i.length-1;r>=0;r--)s.push(i[r])}return t}function mr(e){return e.localName==="script"||e.localName==="style"?!0:e.namespaceURI===Ns&&ur.has(e.localName)}function Ms(e,t){const s=[];return e.childNodes.forEach(n=>{const i=fr(n,t);i!==""&&s.push(i)}),s}function fr(e,t){if(e.nodeType===Node.TEXT_NODE)return e.nodeValue??"";if(e.nodeType!==Node.ELEMENT_NODE)return"";const s=e,n=s.namespaceURI===Ns?dr.get(s.localName):void 0;return!n||t>=lr?hr(s):n(pr(s),Ms(s,t+1))}function se(e){const t=document.createElement("template");return t.innerHTML=e,l`${Ms(t.content,0)}`}const Os=e=>e.includes("{{")||e.includes("{%");function ne(e){return typeof e=="string"&&Os(e)}function gr(e){return e==null?"":typeof e=="string"?e:JSON.stringify(e)}class gt{constructor(t,s){this.connected=!1,this.rendered="",this.renderedFor=null,this.warned=new Set,this.active=null,this.stop=null,this.host=t,this.getSource=s,t.addController(this)}get value(){const t=this.getSource().template??"";return Os(t)?this.renderedFor===t?this.rendered:"":t}hostConnected(){this.connected=!0,this.sync()}hostUpdate(){this.sync()}hostDisconnected(){this.connected=!1,this.sync()}sync(){var t,s,n;const{hass:i,template:r}=this.connected?this.getSource():{},o=i==null?void 0:i.connection,a=o&&ne(r)?{template:r,connection:o}:null;(a==null?void 0:a.template)===((t=this.active)==null?void 0:t.template)&&(a==null?void 0:a.connection)===((s=this.active)==null?void 0:s.connection)||((n=this.stop)==null||n.call(this),this.stop=null,this.active=a,a&&(a.template!==this.renderedFor&&(this.rendered="",this.renderedFor=a.template,this.warned=new Set),this.stop=this.subscribe(a.connection,a.template)))}warn(t,s){const n=s instanceof Error?s.message:JSON.stringify(s);this.warned.has(n)||(this.warned.add(n),console.warn("bober: template failed",t,s))}fail(t,s){this.warn(t,s),this.rendered="",this.host.requestUpdate()}subscribe(t,s){let n=!0,i=null;const r=a=>{try{Promise.resolve(a()).catch(()=>{})}catch{}},o=a=>{if(!n)return;const c=a;if(c.error!==void 0){c.level==="WARNING"?this.warn(s,c.error):this.fail(s,c.error);return}this.rendered=gr(c.result),this.host.requestUpdate()};return t.subscribeMessage(o,{type:"render_template",template:s,report_errors:!0}).then(a=>{n?i=a:r(a)},a=>{n&&this.fail(s,a)}),()=>{n=!1,i&&r(i),i=null}}}const zs="HH:mm",Ls="ddd D MMMM",br=6e4,Lt=e=>{const t=new Intl.DateTimeFormat("en-GB",e);return s=>t.format(s)},yr=Lt({weekday:"short"}),vr=Lt({weekday:"long"}),wr=Lt({month:"short"}),xr=Lt({month:"long"}),bt=e=>String(e).padStart(2,"0"),Us=e=>e.getHours()%12||12,$r={YYYY:e=>String(e.getFullYear()),MMMM:xr,MMM:wr,MM:e=>bt(e.getMonth()+1),M:e=>String(e.getMonth()+1),dddd:vr,ddd:yr,DD:e=>bt(e.getDate()),D:e=>String(e.getDate()),HH:e=>bt(e.getHours()),H:e=>String(e.getHours()),hh:e=>bt(Us(e)),h:e=>String(Us(e)),mm:e=>bt(e.getMinutes()),A:e=>e.getHours()<12?"AM":"PM"},_r=/\[([^\]]*)\]|YYYY|MMMM|MMM|MM|M|dddd|ddd|DD|D|HH|H|hh|h|mm|A/g;function Bs(e,t){return t.replace(_r,(s,n)=>n??$r[s](e))}const Tr=`Tokens: HH H (24 h), hh h (12 h), mm, A (AM/PM), [text] literal. Default ${zs}.`,Ar=`Tokens: dddd ddd (weekday), D DD (day), MMMM MMM MM M (month), YYYY, [text] literal. Default ${Ls}.`,Rs=e=>typeof e=="string"?e:typeof e=="number"||typeof e=="boolean"?String(e):"",ie=class extends w{constructor(){super(),this.body=new gt(this,()=>{var t;return{hass:this.hass,template:Rs((t=this.maybeConfig)==null?void 0:t.body)}}),this.onNightClick=t=>{t.stopPropagation(),this.hideNight()},this.onNightKey=t=>{t.key!=="Enter"&&t.key!==" "||(t.preventDefault(),t.stopPropagation(),this.hideNight())},this.nightHidden=!1}static getConfigForm(){return{schema:[h("body",{multiline:!0}),{name:"night_entity",selector:{entity:{domain:["input_boolean","binary_sensor"]}}},h("time_format"),h("date_format")],computeLabel:$,computeHelper:t=>({body:Ss,time_format:Tr,date_format:Ar})[t.name]}}static getStubConfig(){return{type:`custom:${this.cardType}`}}validateConfig(t){const s=this.constructor.cardType;for(const n of["time_format","date_format"]){const i=t[n];if(i!=null&&typeof i!="string")throw new Error(`${s}: ${n} must be text`)}}watchedEntities(){const t=this.config;return[t.entity,t.night_entity].filter(s=>!!s)}tickMs(){return 1e4}getCardSize(){return 5}getGridOptions(){return{columns:6,rows:"auto"}}disconnectedCallback(){super.disconnectedCallback(),this.resetNight()}willUpdate(t){super.willUpdate(t),this.isNight()||this.resetNight()}isNight(){var t,s;const n=this.config.night_entity;return!!n&&((s=(t=this.hass)==null?void 0:t.states[n])==null?void 0:s.state)==="on"}showNight(){return this.isNight()&&!this.nightHidden}resetNight(){this.hideTimer!==void 0&&clearTimeout(this.hideTimer),this.hideTimer=void 0,this.nightHidden=!1}hideNight(){this.resetNight(),this.nightHidden=!0,this.hideTimer=setTimeout(()=>{this.hideTimer=void 0,this.nightHidden=!1},br)}timeText(){return Bs(new Date,this.config.time_format||zs)}dateText(){return Bs(new Date,this.config.date_format||Ls)}hasBody(){return Rs(this.config.body)!==""}bodyText(){return this.body.value}};ie.cardType="",ie.properties={nightHidden:{state:!0}};let Cr=ie;const re=class extends Cr{render(){const t=this.showNight()?l`<div
            class="night"
            role="button"
            tabindex="0"
            aria-label="Hide the night screen for a minute"
            data-bober-own-action
            @click=${this.onNightClick}
            @keydown=${this.onNightKey}
          >
            <div class="night-time">${this.timeText()}</div>
          </div>`:m;return l`${super.render()}${t}`}renderBody(){const t=this.hasBody()?l`<div class="body">${se(this.bodyText())}</div>`:m;return l`<div class="wrap">
      <div>
        <div class="g time">${this.timeText()}</div>
        <div class="c date">${this.dateText()}</div>
      </div>
      ${t}
    </div>`}};re.cardType="bober-terminal-clock",re.styles=[T,b`
      /* The night overlay is position: fixed in this shadow root: containment
         on the host or ha-card would make them its containing block and trap it. */
      :host {
        content-visibility: visible;
        contain: none;
      }
      ha-card {
        content-visibility: visible;
        contain: none;
        overflow: visible;
      }
      .wrap {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        height: 100%;
        min-height: 300px;
        /* The size container lives here, never on the host or ha-card (see above). */
        container-type: inline-size;
      }
      .time {
        font-size: clamp(36px, min(6.5vw, 30cqw), 110px);
        font-weight: 700;
        line-height: 1;
        letter-spacing: -0.02em;
      }
      .date {
        font-size: 22px;
        margin-top: 8px;
        text-transform: uppercase;
        letter-spacing: 0.12em;
      }
      .body {
        font-size: 22px;
        line-height: 1.5;
      }
      .night {
        position: fixed;
        inset: 0;
        z-index: 1000;
        background: #000;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        /* Outside ha-card: nothing to inherit the terminal font from. */
        font-family: var(
          --bober-font,
          'JetBrains Mono',
          'Fira Code',
          'Cascadia Code',
          ui-monospace,
          SFMono-Regular,
          Menlo,
          Consolas,
          monospace
        );
      }
      .night-time {
        font-size: 120px;
        color: #1d3a2e;
        font-weight: 700;
        line-height: 1.45;
        text-shadow: none;
      }
    `];let Ps=re;_({type:Ps.cardType,name:"Bober Clock",description:"Wall clock with date, a templated body and a full-screen night overlay"},Ps,v);function kr(e,t,s){const n=t==null?void 0:t.attributes.friendly_name,i=t==null?void 0:t.attributes.unit_of_measurement;return{name:e.name??n??e.entity,state:(t==null?void 0:t.state)??"unavailable",valueText:t?_s(s,t):"unavailable",unit:i||null}}const Ds=class extends w{static getConfigForm(){return{schema:[x(),h("name"),tt(),U("tap_action"),U("hold_action")],computeLabel:$}}static getStubConfig(t){const s=M(t,["light","switch","input_boolean","fan"]);return{type:`custom:${this.cardType}`,entity:s??"light.example"}}validateConfig(t){if(!t.entity)throw new Error("entity is required")}defaultActions(){return{tap_action:{action:"toggle"},hold_action:{action:"more-info"}}}getGridOptions(){return{columns:6,rows:1}}model(){return kr(this.config,this.stateObj(),this.hass)}};Ds.cardType="";let Er=Ds;const oe=class extends Er{renderBody(){const t=this.model(),s=`${t.valueText.toUpperCase()}${t.unit?` ${t.unit}`:""}`,n=Ri(t.state);return l`${et(this.config.icon,16,{cls:n,placeholder:!0})}
      <span class="name ell">${t.name}</span>
      <span class="val ${n}" title=${s}>[ ${s} ]</span>`}};oe.cardType="bober-terminal-control",oe.styles=[T,st,nt,b`
      ha-card.bober-card {
        padding: 9px 10px;
        min-height: 42px;
        box-sizing: border-box;
        cursor: pointer;
        display: grid;
        grid-template-columns: 18px minmax(5ch, 1fr) minmax(0, max-content);
        column-gap: 8px;
        align-items: center;
      }
      ha-icon.g {
        color: var(--bober-green, #00ff9c);
      }
      ha-icon.d {
        color: var(--bober-dim, #4f7a66);
      }
      ha-icon.c,
      ha-icon.r {
        color: var(--bober-cyan, #00e5ff);
      }
      .val {
        font-size: 11px;
        letter-spacing: 0.08em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    `];let Fs=oe;_({type:Fs.cardType,name:"Bober Control",description:"Compact control with name and bracketed state"},Fs,v);const Sr=["off","idle","standby"];function Nr(e){const t=Math.round(e);return t>=60?`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`:String(t)}function Mr(e,t,s,n){const i=e==="unavailable"||e==="unknown",r=e.trim().toLowerCase(),o=n.map(c=>String(c).toLowerCase()).includes(r),a=!i&&!o&&t!==null&&t>0;return{status:i?"offline":a?"running":o?"idle":"done",pct:a&&s?Math.max(0,Math.min(1,t/s)):0,remainingText:a?Nr(t):null,hours:a&&Math.round(t)>=60,state:e.trim()}}function Or(e,t,s){const n=(t==null?void 0:t.state)??"unavailable",i=n==="unavailable"||n==="unknown";return{entity:e.entity,label:e.label??"",value:i||!t?null:Ot(s,t).trim(),unit:e.unit??(t==null?void 0:t.attributes.unit_of_measurement)??""}}function Hs(e){const t=parseFloat((e==null?void 0:e.state)??"");return Number.isNaN(t)?null:t}const Is=class extends w{static getConfigForm(){return{schema:[h("title"),h("source"),x("remaining_entity"),x("total_entity"),x("status_entity")],computeLabel:$,computeHelper:t=>t.name==="title"?"Idle states and rows are edited in YAML (use the code editor).":void 0}}static getStubConfig(t){const s=M(t,["sensor"]);return{type:`custom:${this.cardType}`,remaining_entity:s??"sensor.example",status_entity:s??"sensor.example"}}validateConfig(t){if(t.rows!=null&&!Array.isArray(t.rows))throw new Error("rows must be a list");if(t.idle!=null&&!Array.isArray(t.idle))throw new Error("idle must be a list");if((t.rows??[]).some(s=>!(s!=null&&s.entity)))throw new Error("each row needs an entity")}watchedEntities(){const t=this.config;return[t.remaining_entity,t.total_entity,t.status_entity,...(t.rows??[]).map(s=>s.entity)].filter(s=>!!s)}getCardSize(){return 3}getGridOptions(){return{columns:12,rows:"auto"}}model(){var t;const s=this.config;return Mr(((t=this.stateObj(s.status_entity))==null?void 0:t.state)??"unknown",Hs(this.stateObj(s.remaining_entity)),Hs(this.stateObj(s.total_entity)),s.idle??Sr)}rows(){return(this.config.rows??[]).map(t=>Or(t,this.stateObj(t.entity),this.hass))}openRow(t){j(this,t)}};Is.cardType="";let zr=Is;const E={ok:"var(--bober-green, #00ff9c)",warn:"var(--bober-amber, #ffb000)",bad:"var(--bober-red, #ff3b5c)",off:"var(--bober-dim, #4f7a66)"};function O(e,t,s=""){return l`<div class="title ${s}">
    <span><b>&gt; ${e}</b></span
    ><span>${t??""}</span>
  </div>`}const Lr=40,js=2*Math.PI*Lr,Gs="middle";function Ys({pct:e,color:t,big:s,sub:n,bigSize:i=19,bigY:r=52,subY:o=65,subSize:a=8,glowPx:c=5}){const p=`${((Number.isNaN(e)?0:Math.min(1,Math.max(0,e)))*js).toFixed(1)} ${js.toFixed(1)}`,d=`fill: ${t}; font-size: ${i}px; font-weight: 700; font-family: inherit`,u=`fill: var(--bober-dim, #4f7a66); font-size: ${a}px; font-family: inherit`;return l`<svg
    class="ring"
    viewBox="0 0 100 100"
    style="width: 100%; filter: drop-shadow(0 0 ${c}px color-mix(in srgb, ${t} 53%, transparent))"
  >
    <circle
      cx="50"
      cy="50"
      r="40"
      fill="none"
      stroke-width="7"
      stroke-dasharray="3 2.2"
      style="stroke: rgba(0, 255, 156, 0.1)"
    />
    <circle
      cx="50"
      cy="50"
      r="40"
      fill="none"
      stroke-width="7"
      stroke-dasharray=${p}
      transform="rotate(-90 50 50)"
      style="stroke: ${t}"
    />
    <circle
      cx="50"
      cy="50"
      r="31"
      fill="none"
      stroke-width="0.6"
      style="stroke: rgba(0, 255, 156, 0.18)"
    />
    <text x="50" y=${r} text-anchor=${Gs} style=${d}>${s}</text>
    <text x="50" y=${o} text-anchor=${Gs} style=${u}>${n}</text>
  </svg>`}const Ut={offline:E.off,running:E.warn,idle:E.off,done:E.ok};function Ur(e){const t=e.state.toUpperCase();switch(e.status){case"offline":return{color:Ut.offline,big:"OFF",sub:"NO SIGNAL",statusText:"OFFLINE",statusClass:"r"};case"running":return{color:Ut.running,big:e.remainingText??"",sub:e.hours?"H:MM LEFT":"MIN LEFT",statusText:t,statusClass:"a"};case"idle":return{color:Ut.idle,big:"IDLE",sub:t,statusText:t,statusClass:"g"};case"done":return{color:Ut.done,big:"DONE",sub:t,statusText:t,statusClass:"g"}}}const ae=class extends zr{renderRow(t){return l`<div
      class="row kv-row"
      data-bober-own-action
      ${k({tap:()=>this.openRow(t.entity)})}
    >
      <span class="lbl d ell">${t.label}</span>
      <span class="val ${t.value===null?"d":"w"} ell"
        >${t.value===null?"--":t.value.toUpperCase()}${t.value!==null&&t.unit?l` <span class="d">${t.unit}</span>`:m}</span
      >
    </div>`}renderBody(){const t=this.config,s=this.model(),n=Ur(s),i=n.sub.length>16?`${n.sub.slice(0,15)}\u2026`:n.sub;return l`${O(t.title??"TIMER",t.source)}
      <div class="panel">
        <div>
          ${Ys({pct:s.pct,color:n.color,big:n.big,sub:i,bigSize:n.big.length>4?15:20,bigY:54,subY:67,subSize:6.5,glowPx:6})}
        </div>
        <div style="min-width: 0">
          <div class="d label">STATUS</div>
          <div class="ell status">
            <span class=${n.statusClass}>${n.statusText}</span>
          </div>
          ${this.rows().map(r=>this.renderRow(r))}
        </div>
      </div>`}};ae.cardType="bober-terminal-countdown",ae.styles=[T,P,b`
      .label {
        font-size: 10px;
        letter-spacing: 0.2em;
      }
      .status {
        font-size: clamp(16px, 2.6vw, 22px);
        font-weight: 700;
        letter-spacing: 0.06em;
        margin-bottom: 6px;
      }
      .kv-row {
        grid-template-columns: minmax(0, 1fr) auto;
        padding: 3px 2px;
        cursor: pointer;
      }
      .kv-row:hover {
        background: rgba(0, 255, 156, 0.05);
      }
      .lbl {
        letter-spacing: 0.12em;
      }
      .val {
        text-align: right;
      }
    `];let Ks=ae;_({type:Ks.cardType,name:"Bober Countdown",description:"Countdown ring with the device status and detail rows"},Ks,v);function Br(e,t,s){const n=(e==null?void 0:e.state)??"unavailable",i=n==="unavailable"||n==="unknown",r=e==null?void 0:e.attributes.current_position;let o=null;r!=null&&r!==""&&!Number.isNaN(Number(r))?o=Number(r):n==="open"?o=100:n==="closed"&&(o=0);const a=i?"offline":n==="opening"||n==="closing"?"moving":o!==null&&o>0?"open":"closed",c=i||t;return{pos:o,posText:o===null?null:A(s,Math.round(o),0),state:n,status:a,disabled:{open:c||o!==null&&o>=100,stop:c,close:c||o!==null&&o<=0}}}const qs=class extends w{constructor(){super(...arguments),this.source=new gt(this,()=>{var t;return{hass:this.hass,template:(t=this.maybeConfig)==null?void 0:t.source}})}static getConfigForm(){return{schema:[h("title"),h("source")],computeLabel:$,computeHelper:t=>t.name==="title"?"Rows are edited in YAML (use the code editor).":void 0}}static getStubConfig(t){const s=M(t,["cover"])??"cover.example";return{type:`custom:${this.cardType}`,rows:[{label:"COVER",entity:s}]}}validateConfig(t){if(!Array.isArray(t.rows))throw new Error("rows must be a list");if(t.rows.some(s=>!(s!=null&&s.entity)))throw new Error("each row needs an entity")}watchedEntities(){const t=[];for(const s of this.config.rows)t.push(s.entity),s.auto_entity&&t.push(s.auto_entity),s.lock_entity&&t.push(s.lock_entity);return t}getCardSize(){return 1+this.config.rows.length*2}getGridOptions(){return{columns:12,rows:"auto"}}toggle(t){G(this.hass,t.split(".")[0]==="switch"?"switch":"homeassistant","toggle",{entity_id:t})}rowModel(t){const s=i=>{var r;return((r=this.stateObj(i))==null?void 0:r.state)==="on"},n=s(t.lock_entity);return{...Br(this.stateObj(t.entity),n,this.hass),locked:n,autoOn:s(t.auto_entity)}}coverCommand(t,s){G(this.hass,"cover",`${s}_cover`,{entity_id:t})}rowName(t){var s;if(t.label)return t.label;const n=(s=this.stateObj(t.entity))==null?void 0:s.attributes.friendly_name;return typeof n=="string"&&n!==""?n:t.entity}};qs.cardType="";let Rr=qs;const Pr={offline:E.bad,moving:E.warn,open:"var(--bober-cyan, #00e5ff)",closed:E.off};function Dr(e){const t=e.status==="offline"?"OFFLINE":e.state.toUpperCase();return{color:Pr[e.status],label:`${t}${e.posText===null?"":` \xB7 ${e.posText}%`}`}}const le=class extends Rr{renderRow(t){const s=this.rowModel(t),n=Dr(s),i=(u,g,f)=>l`<button
        class="btn"
        ?disabled=${f}
        ${k({tap:()=>this.coverCommand(t.entity,g)})}
      >
        ${u}
      </button>`,r=s.autoOn,o=t.auto_entity,a=o?l`<button class="btn ${r?"on":""}" ${k({tap:()=>this.toggle(o)})}>
          AUTO
        </button>`:void 0,c=s.locked,p=t.lock_entity,d=p?l`<button
          class="btn pwr ${c?"":"on"}"
          ${k({tap:()=>this.toggle(p)})}
        >
          ${c?"\u{1F512} LOCK":"UNLOCK"}
        </button>`:void 0;return l`<div class="cv-row">
      <div class="cv-head" ${k({tap:()=>j(this,t.entity)})}>
        <span class="w ell">${this.rowName(t)}</span>
        <span style=${I({color:n.color})}>${n.label}</span>
      </div>
      <div class="scale">
        <div
          class="fill"
          style=${I({width:`${s.pos??0}%`,background:n.color})}
        ></div>
      </div>
      <div class="seg" style=${I({"--bober-seg-min":"58px"})}>
        ${i("\u25B2 OPEN","open",s.disabled.open)}
        ${i("\u25A0 STOP","stop",s.disabled.stop)}
        ${i("\u25BC CLOSE","close",s.disabled.close)} ${a} ${d}
      </div>
    </div>`}renderBody(){const t=this.config;return l`${O(t.title??"COVERS",this.source.value.trim())}
    ${t.rows.map(s=>this.renderRow(s))}`}};le.cardType="bober-terminal-covers",le.styles=[T,P,b`
      .cv-row {
        padding: 8px 0;
        border-bottom: 1px dashed rgba(0, 255, 156, 0.09);
      }
      .cv-head {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        font-size: 11px;
        letter-spacing: 0.14em;
        cursor: pointer;
      }
      .cv-row .scale {
        margin: 6px 0 8px;
        height: 8px;
      }
      .cv-row .scale .fill {
        opacity: 0.55;
      }
    `];let Vs=le;_({type:Vs.cardType,name:"Bober Covers",description:"Cover rows with position bar, open/stop/close and optional auto and lock toggles"},Vs,v);function S(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function Bt(e){return Array.isArray(e)?e.filter(t=>S(t)&&typeof t.name=="string"&&t.name!==""):[]}function W(e,t,s){var n;const i=t?(n=e==null?void 0:e.states[t])==null?void 0:n.attributes:void 0;return S(i)?i[s]:void 0}function Ws(e){const t=Number(e);return Number.isFinite(t)?t:0}function ce(e){return typeof e=="string"||typeof e=="number"?String(e):""}function Fr(e,t){const s=new Map;for(const n of Bt(t))s.set(n.name,n);return Bt(e).map(n=>{const i=s.get(n.name),r=ce(n.state).toLowerCase(),o=ce(n.health).toLowerCase(),a=ce(n.status),c=r==="restarting"||o==="unhealthy"||a.toLowerCase().includes("unhealthy");return{name:n.name,state:r,health:o,status:a,bad:c,cpu:Ws(i==null?void 0:i.cpu_percent),mem:Ws(i==null?void 0:i.memory_usage_mib)}}).sort((n,i)=>Number(i.bad)-Number(n.bad)||+(i.state==="running")-+(n.state==="running")||i.cpu-n.cpu)}function Hr(e){return{total:e.length,running:e.filter(t=>t.state==="running").length,faults:e.filter(t=>t.bad).length,cpuSum:e.reduce((t,s)=>t+s.cpu,0),memSumMiB:e.reduce((t,s)=>t+s.mem,0)}}function Ir(e,t,s){const n=Fr(e,t),i=Hr(n);return{rows:n.map(r=>{const o=r.state==="running";return{...r,kind:r.bad?"fault":o?"running":"other",running:o,healthText:r.health&&r.health!=="none"?r.health:null,cpuText:A(s,r.cpu,1),memText:A(s,Math.round(r.mem),0,{grouping:!1})}}),summary:i,cpuSumText:A(s,i.cpuSum,1),memSumGiBText:A(s,i.memSumMiB/1024,2,{grouping:!1})}}const Js=class extends w{static getConfigForm(){return{schema:[h("title"),x("containers_entity"),x("stats_entity")],computeLabel:$,computeHelper:t=>t.name==="containers_entity"?"Sensors with a `containers` attribute list; stats join by container name.":void 0}}static getStubConfig(t){const s=mt(t,"sensor","containers");return{type:`custom:${this.cardType}`,containers_entity:s??"sensor.docker_containers",stats_entity:"sensor.docker_container_stats"}}validateConfig(t){if(!t.containers_entity)throw new Error("containers_entity is required")}watchedEntities(){const t=this.config;return[t.containers_entity,t.stats_entity].filter(s=>!!s)}getCardSize(){return 4}getGridOptions(){return{columns:12,rows:"auto"}}tableModel(){const t=this.config;return Ir(W(this.hass,t.containers_entity,"containers"),W(this.hass,t.stats_entity,"containers"),this.hass)}};Js.cardType="";let jr=Js;function Gr(e,t){return Math.max(0,Math.min(8,Math.round(e/t*8)))}const Yr=["#","CONTAINER","STATE","HEALTH","CPU","MEM","STATUS"],Kr={fault:"r",running:"g",other:"d"},de=class extends jr{bar(t){const s=Gr(t,25);return l`<span class="g">${"\u2588".repeat(s)}</span><span class="d">${"\u2591".repeat(8-s)}</span>`}renderRow(t,s){const n=Kr[t.kind],i=t.healthText??"\u2014",r=`${t.memText}M`,o=`${t.cpuText}%`;return l`<div class="row ${t.bad?"bad":""}">
      <span class="d xs">${String(s+1).padStart(2,"0")}</span>
      <span class="${t.running?"w":"d"} ell"
        >${t.bad?l`<span class="r alarm">▲</span> `:""}${t.name}</span
      >
      <span class="${n} ${t.bad?"alarm":""}">● ${t.state||"?"}</span>
      <span class="d xs">${i}</span>
      <span class="xs ell">${this.bar(t.cpu)} <span class="w">${o}</span></span>
      <span class="c xs">${r}</span>
      <span class="d xs ell">${t.status}</span>
      <span class="sm-only d ell"
        >cpu <span class="w">${o}</span> · mem <span class="c">${r}</span> · ${i} ·
        ${t.status}</span
      >
    </div>`}renderBody(){const t=this.config,s=this.tableModel(),{rows:n,summary:i}=s;return l`<div class="title">
        <span><b>&gt; ${t.title||"PROC.TABLE"}</b> · docker</span>
        <span
          >${i.total} procs · <span class="g">${i.running} up</span> ·
          ${i.faults?l`<span class="r alarm">${i.faults} fault</span>`:"no faults"} · cpu Σ
          <span class="w">${s.cpuSumText}%</span> · mem Σ
          <span class="c">${s.memSumGiBText}G</span></span
        >
      </div>
      <div class="procs">
        <div class="row head">${Yr.map(r=>l`<span>${r}</span>`)}</div>
        ${n.length?n.map((r,o)=>this.renderRow(r,o)):l`<div class="d">no container data</div>`}
      </div>`}};de.cardType="bober-terminal-docker-table",de.styles=[T,b`
      .procs .row {
        grid-template-columns:
          26px minmax(0, 1.6fr) 76px 70px minmax(0, 1.3fr)
          70px minmax(0, 1.2fr);
      }
      .sm-only {
        display: none;
      }
      @media (max-width: 760px) {
        .procs .row {
          grid-template-columns: minmax(0, 1fr) auto;
        }
        .procs .row > .xs {
          display: none;
        }
        .procs .row .sm-only {
          display: block;
          grid-column: 1 / -1;
          font-size: 10px;
        }
        .row.head {
          display: none;
        }
      }
    `];let Xs=de;_({type:Xs.cardType,name:"Bober Docker Table",description:"Docker process table: faults first, then by CPU"},Xs,v);const qr=["on","none","home","running","ok"],Vr=25;function Rt(e){return typeof e=="number"?String(e):typeof e=="string"&&e!==""?e:null}function Zs(e,t){return typeof t=="number"&&Number.isFinite(t)?A(e,t):Rt(t)}function Wr(e,t,s){const n=(Rt(t)??"").toLowerCase();if(qr.includes(n))return"good";if(n==="off"){const i=Rt(e)??"";return s.some(r=>i.startsWith(r))?"quiet":"bad"}return"other"}function Qs(e){if(!S(e)||typeof e.t!="string")return;const t=new Date(e.t);return Number.isNaN(t.getTime())?void 0:t}function Jr(e,t,s,n){if(!Array.isArray(e))return[];let i="";const r=[];for(const o of e.slice(0,s)){const a=Qs(o);if(!a||!S(o))continue;const c=a.toDateString();r.push({at:a,newDay:c!==i,label:Rt(o.name||o.id),from:Zs(n,o.from),to:Zs(n,o.to),status:Wr(o.id,o.to,t)}),i=c}return r}function Xr(e,t){const s=Array.isArray(e)?e.map(Qs).find(n=>n!==void 0):void 0;return s?Math.max(0,Math.round((t-s.getTime())/6e4)):null}const tn=class extends w{static getConfigForm(){return{schema:[h("title"),x("entity"),L("rows",{min:1,max:200})],computeLabel:$,computeHelper:t=>t.name==="entity"?'Sensor with an `events` attribute: [{t, id, name, from, to}], newest first. `quiet` (entity id prefixes whose "off" is normal) is YAML-only.':void 0}}static getStubConfig(t){return{type:`custom:${this.cardType}`,entity:mt(t,"sensor","events")??"sensor.event_log"}}validateConfig(t){if(!t.entity)throw new Error("entity is required");if(t.quiet!=null&&!(Array.isArray(t.quiet)&&t.quiet.every(s=>typeof s=="string")))throw new Error("quiet must be a list of entity id prefixes (strings)")}tickMs(){return 6e4}getCardSize(){return 4}getGridOptions(){return{columns:12,rows:"auto"}}logModel(t){const s=this.config,n=W(this.hass,s.entity,"events"),i=typeof s.rows=="number"&&s.rows>0?s.rows:Vr;return{lines:Jr(n,s.quiet??[],i,this.hass),lastMinutes:Xr(n,t)}}};tn.cardType="";let Zr=tn;const Qr={ok:"OK",warn:"WARN",bad:"FAIL",off:"N/A"};function to(e){return Qr[e]}function eo(e){return e.justNow?"JUST NOW":`${e.value}${e.unit.toUpperCase()} AGO`}function so(e,t){const s=ys(e,t);return s?`${s.value}${s.unit} ago`:"no data"}function no(e,t){return Hi(e,t).toUpperCase()}const io={good:"g",bad:"r",quiet:"d",other:"a"};function ro(e,t){const s={time:te(t,e.at,!0),label:(e.label??"?").toUpperCase().replace(/\s+/g,"."),from:(e.from??"\u2014").toUpperCase(),to:(e.to??"\u2014").toUpperCase(),cls:io[e.status]};return e.newDay&&(s.daySep=no(t,e.at)),s}function oo(e){return e===null?"no events yet":e<60?`last ${e}m ago`:e<1440?`last ${Math.round(e/60)}h ago`:`last ${Math.round(e/1440)}d ago`}const ue=class extends Zr{renderLine(t){return l`${t.daySep?l`<div class="d daysep">── ${t.daySep} ──</div>`:""}
      <div class="row ${t.cls==="r"?"bad":""}">
        <span class="d time">${t.time}</span>
        <span class="w ell">${t.label}</span>
        <span class="ell arrow"
          ><span class="d">${t.from} →</span> <span class="${t.cls}">${t.to}</span></span
        >
      </div>`}renderBody(){const t=this.config,s=this.logModel(Date.now()),n=s.lines.map(r=>ro(r,this.hass)),i=Math.max(8,...n.map(r=>r.time.length));return l`<div class="title">
        <span><b>&gt; ${t.title||"EVENT.LOG"}</b></span>
        <span>${n.length} events · ${oo(s.lastMinutes)}</span>
      </div>
      <div class="log" style="--time-w: ${i}ch">
        ${n.length?n.map(r=>this.renderLine(r)):l`<div class="d">
                waiting for the first state change<span class="blink">█</span>
              </div>`}
      </div>`}};ue.cardType="bober-terminal-event-log",ue.styles=[T,b`
      .log {
        max-height: 420px;
        overflow-y: auto;
        scrollbar-width: thin;
        scrollbar-color: rgba(0, 255, 156, 0.3) transparent;
      }
      .log .row {
        grid-template-columns: var(--time-w, 8ch) minmax(0, 1fr) auto;
        font-size: 11px;
        padding: 3px 2px;
      }
      .log .time {
        white-space: nowrap;
      }
      .daysep {
        font-size: 9.5px;
        letter-spacing: 0.2em;
        margin: 8px 0 2px;
      }
      .arrow {
        text-align: right;
      }
    `];let en=ue;_({type:en.cardType,name:"Bober Event Log",description:"Terminal log of state changes with day separators and quiet entities"},en,v);function ao(e,t,s){if(!e.entity||!t)return null;const n=t.attributes,i=t.state==="on",r=t.state==="unavailable"||t.state==="unknown",o=Number(n.percentage)||0,a=Number(n.percentage_step)||0,c=a>0&&a<100?Math.round(100/a):0,p=c&&o?Math.round(o/a):0,d=typeof n.preset_mode=="string"?n.preset_mode:"",u=n.preset_modes;return{entityId:e.entity,on:i,dead:r,status:r?"offline":i?"on":"standby",mode:i?d?"preset":o?"manual":"on":"off",pct:o,pctText:A(s,o,0),step:a,n:c,lvl:p,preset:d,presets:(e.presets??(Array.isArray(u)?u:[])).map(String),speeds:e.speeds!==!1&&c>0}}function lo(e,t){const s=Math.round(100/t);return Math.min(100,Math.floor(100*e/s))}const sn=class extends w{static getConfigForm(){return{schema:[x(),h("title"),h("source"),St("speeds")],computeLabel:$,computeHelper:t=>t.name==="entity"?"Presets are edited in YAML (use the code editor).":void 0}}static getStubConfig(t){const s=M(t,["fan"]);return{type:`custom:${this.cardType}`,entity:s??"fan.example"}}validateConfig(t){if(t.presets!=null&&!Array.isArray(t.presets))throw new Error("presets must be a list")}getCardSize(){return 3}getGridOptions(){return{columns:12,rows:"auto"}}model(){return ao(this.config,this.stateObj(),this.hass)}call(t,s,n={}){t.dead||G(this.hass,"fan",s,{entity_id:t.entityId,...n})}togglePower(t){this.call(t,t.on?"turn_off":"turn_on")}setSpeed(t,s){this.call(t,"set_percentage",{percentage:lo(s,t.step)})}setPreset(t,s){this.call(t,"set_preset_mode",{preset_mode:s})}};sn.cardType="";let co=sn;const uo={offline:{cls:"r alarm",text:"OFFLINE",color:E.bad},on:{cls:"g",text:"ONLINE",color:E.ok},standby:{cls:"d",text:"STANDBY",color:E.off}},nn=e=>e.replace(/_/g," ");function po(e){switch(e.mode){case"off":return"--";case"preset":return nn(e.preset).toUpperCase();case"manual":return`MANUAL ${e.pctText}%`;case"on":return"ON"}}function ho(e){return e?(2.6-2.2*e/100).toFixed(2):"4.5"}const mo="M50 50 C 56 40, 64 30, 52 12 C 44 22, 42 36, 50 50 Z",fo=[0,72,144,216,288],pe=class extends co{delayFor(t,s){var n;if(!t)return this.spin=void 0,"";if(((n=this.spin)==null?void 0:n.spinS)!==s){const i=(Date.now()/1e3%Number(s)).toFixed(2);this.spin={spinS:s,delay:`-${i}s`}}return this.spin.delay}renderRotor(t,s,n){const i=`filter: drop-shadow(0 0 6px color-mix(in srgb, ${t} 53%, transparent))`,r=this.delayFor(s,n),o=`fill: ${t}; stroke: ${t}`;return l`<div class="rotor-box">
      <svg viewBox="0 0 100 100" style=${i}>
        <circle
          cx="50"
          cy="50"
          r="47"
          style="fill: none; stroke: ${t}; stroke-opacity: 0.35; stroke-width: 1; stroke-dasharray: 2 3"
        />
        <circle
          cx="50"
          cy="50"
          r="42"
          style="fill: none; stroke: ${t}; stroke-opacity: 0.6; stroke-width: 1.2"
        />
      </svg>
      <div
        class="rotor ${s?"spin-on":""}"
        style="--spin: ${n}s;${r?` animation-delay: ${r};`:""}"
      >
        <svg viewBox="0 0 100 100" style=${i}>
          ${fo.map(a=>H`<path
                d=${mo}
                transform="rotate(${a} 50 50)"
                style="${o}; fill-opacity: 0.7; stroke-width: 0.6"
              ></path>`)}
        </svg>
      </div>
      <svg class="over" viewBox="0 0 100 100" style=${i}>
        <circle cx="50" cy="50" r="8" style="fill: #04080a; stroke: ${t}; stroke-width: 1.2" />
        <circle cx="50" cy="50" r="2.6" style="fill: ${t}" />
      </svg>
    </div>`}renderBody(){const t=this.config,s=this.model();if(!s)return l`<span class="r">NO ENTITY</span>`;const n=s.entityId,{on:i,dead:r,n:o,lvl:a,preset:c,presets:p}=s,d=uo[s.status],u=d.color,g=l`<span class=${d.cls}>${d.text}</span>`;return l`${O(t.title??"ROTOR",l`<span class="link" ${k({tap:()=>j(this,n)})}
          >${t.source||n} ⋯</span
        >`)}
      <div class="panel">
        <div>${this.renderRotor(u,i,ho(s.pct))}</div>
        <div style="min-width: 0">
          <div class="d label">STATUS</div>
          <div class="status">${g}</div>
          <div class="d label" style="margin-top: 8px">MODE</div>
          <div class="${i?"c":"d"} ell mode">${po(s)}</div>
          ${o?l`<div class="d label" style="margin-top: 8px">
                    THRUST ${i&&a?`${a}/${o}`:""}
                  </div>
                  <div class="bars">
                    ${Array.from({length:o},(f,y)=>l`<i class=${i&&y<a?"on":""}></i>`)}
                  </div>`:m}
        </div>
      </div>
      <div class="seg">
        <button
          class="btn pwr ${i?"on":""}"
          ?disabled=${r}
          ${k({tap:()=>this.togglePower(s)})}
        >
          ⏻ ${i?"ON":"OFF"}
        </button>
        ${s.speeds?Array.from({length:o},(f,y)=>y+1).map(f=>l`<button
                    class="btn ${i&&!c&&a===f?"on":""}"
                    ?disabled=${r}
                    ${k({tap:()=>this.setSpeed(s,f)})}
                  >
                    ${"\u25AE".repeat(f)}
                  </button>`):m}
        ${p.map(f=>l`<button
              class="btn ${i&&c===f?"on":""}"
              ?disabled=${r}
              ${k({tap:()=>this.setPreset(s,f)})}
            >
              ${nn(f)}
            </button>`)}
      </div>`}};pe.cardType="bober-terminal-fan",pe.styles=[T,P,b`
      .link {
        cursor: pointer;
      }
      .link:hover {
        color: var(--bober-cyan, #00e5ff);
      }
      .rotor-box {
        position: relative;
      }
      /* The rings svg stays inline like the original (its baseline gap is part of the height). */
      .rotor-box svg {
        width: 100%;
      }
      .rotor-box .over {
        position: absolute;
        left: 0;
        top: 0;
        height: auto;
      }
      .rotor {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        aspect-ratio: 1;
      }
      .rotor svg {
        display: block;
        height: 100%;
      }
      .rotor.spin-on {
        will-change: transform;
        animation: bober-spin var(--spin, 2s) linear infinite;
      }
      .label {
        font-size: 10px;
        letter-spacing: 0.2em;
      }
      .status {
        font-size: clamp(18px, 3vw, 26px);
        font-weight: 700;
        letter-spacing: 0.06em;
      }
      .mode {
        font-size: 15px;
        font-weight: 600;
      }
      .seg {
        margin-top: 12px;
      }
    `];let rn=pe;_({type:rn.cardType,name:"Bober Fan",description:"Fan panel with a spinning rotor, speed steps and presets"},rn,v);function go(e,t,s){const n=t==null?void 0:t.attributes.entity_picture;return{src:typeof n=="string"&&n&&!s.has(n)?n:void 0,label:e.label||e.entity,updated:t==null?void 0:t.state}}const on=class extends w{constructor(){super(...arguments),this.failed=new Set}static getConfigForm(){return{schema:[h("title"),h("min")],computeLabel:$,computeHelper:t=>t.name==="title"?"Images are edited in YAML (use the code editor).":void 0}}static getStubConfig(t){const s=M(t,["image"])??"image.example";return{type:`custom:${this.cardType}`,title:"SNAPSHOTS",images:[{entity:s,label:"last"}]}}validateConfig(t){if(!Array.isArray(t.images))throw new Error("images must be a list");if(t.images.some(s=>!(s!=null&&s.entity)))throw new Error("each image needs an entity")}watchedEntities(){return this.config.images.map(t=>t.entity)}tickMs(){return Wt}getCardSize(){return 1+Math.ceil(this.config.images.length/3)*2}getGridOptions(){return{columns:12,rows:"auto"}}shotModel(t){var s;return go(t,(s=this.hass)==null?void 0:s.states[t.entity],this.failed)}pictureFailed(t){this.failed.add(t),this.requestUpdate()}openImage(t){j(this,t.entity)}};on.cardType="";let bo=on;const he=class extends bo{renderShot(t,s){const{src:n,label:i,updated:r}=this.shotModel(t);return l`<div class="shot" ${k({tap:()=>this.openImage(t)})}>
      <div class="shot-img">
        ${n?l`<img
                src=${n}
                loading="lazy"
                alt=""
                @error=${()=>{this.pictureFailed(n)}}
              />`:m}
        <span class="d empty" aria-hidden=${n?"true":m}>NO DATA</span>
      </div>
      <div class="cap">
        <span class="w ell">${i}</span><span class="d">${so(r,s)}</span>
      </div>
    </div>`}renderBody(){const t=this.config,s=Date.now();return l`${O(t.title??"SNAPSHOTS","tap to open")}
      <div class="gallery" style="--bober-min: ${t.min??"120px"}">
        ${t.images.map(n=>this.renderShot(n,s))}
      </div>`}};he.cardType="bober-terminal-gallery",he.styles=[T,b`
      .gallery {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--bober-min, 120px)), 1fr));
        gap: 8px;
      }
      .shot {
        border: 1px solid rgba(0, 255, 156, 0.2);
        border-radius: 4px;
        overflow: hidden;
        cursor: pointer;
        min-width: 0;
      }
      .shot:hover {
        background: rgba(0, 255, 156, 0.05);
      }
      .shot-img {
        position: relative;
        aspect-ratio: 4 / 3;
        background: #000;
        display: grid;
        place-items: center;
      }
      .shot-img img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        filter: saturate(0.85) contrast(1.05);
      }
      .empty {
        font-size: 10px;
        letter-spacing: 0.2em;
      }
      .cap {
        display: flex;
        justify-content: space-between;
        gap: 6px;
        padding: 4px 6px;
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }
    `];let an=he;_({type:an.cardType,name:"Bober Gallery",description:"Grid of snapshot images with age; tap to open"},an,v);function yo(e,t){if(e===null)return"off";const s=n=>n!=null&&(t.invert?e<=n:e>=n);return s(t.bad)?"bad":s(t.warn)?"warn":"ok"}function vo(e,t=100){return e===null?0:Math.max(0,Math.min(1,e/(t||100)))}function ln(e,t){var s;const n=parseFloat(((s=e==null?void 0:e.states[t])==null?void 0:s.state)??"");return Number.isNaN(n)?null:n}function wo(e,t){const s=ln(t,e.entity);return{level:yo(s,e),pct:vo(s,e.max),valueText:s===null?null:A(t,Math.round(s),0),unit:e.unit??null,label:e.label??""}}function xo(e,t){const s=i=>{const r=ln(t,i);if(e.format==="rate")return Ji(t,r);if(e.decimals!==void 0&&r!==null)return A(t,r,e.decimals);const o=t==null?void 0:t.states[i];return o?Ot(t,o):null},n=e.entities??(e.entity?[e.entity]:[]);return{label:e.label??"",values:n.map(s),unit:e.unit??"",cls:e.cls??null}}const cn=e=>e??[],dn=class extends w{static getConfigForm(){return{schema:[h("title"),h("source")],computeLabel:$,computeHelper:t=>t.name==="title"?"Items and footer are edited in YAML (use the code editor).":void 0}}static getStubConfig(t){const s=M(t,["sensor"]);return{type:`custom:${this.cardType}`,title:"GAUGES",items:[{entity:s??"sensor.example",label:"VALUE",warn:70,bad:90}]}}validateConfig(t){if(!Array.isArray(t.items))throw new Error("items must be a list");if(t.items.some(s=>!(s!=null&&s.entity)))throw new Error("each item needs an entity");if(t.footer!==void 0&&!Array.isArray(t.footer))throw new Error("footer must be a list")}watchedEntities(){const t=this.config.items.map(s=>s.entity);for(const s of cn(this.config.footer))s&&(s.entity&&t.push(s.entity),t.push(...s.entities??[]));return t}getCardSize(){return 3}getGridOptions(){return{columns:12,rows:"auto"}}gauges(){return this.config.items.map(t=>wo(t,this.hass))}footer(){return cn(this.config.footer).filter(t=>t!==null).map(t=>xo(t,this.hass))}};dn.cardType="";let $o=dn;function _o(e){return{color:E[e.level],big:e.valueText??"--",sub:e.unit??"%"}}function To(e){return e.values.map(t=>t??"--").join(" ")}const me=class extends $o{renderGauge(t){const s=_o(t);return l`<div class="gauge">
      <div class="ring-wrap">
        ${Ys({pct:t.pct,color:s.color,big:s.big,sub:s.sub})}
      </div>
      <div class="lbl d">${t.label}</div>
    </div>`}renderFooter(t){return l`<span
      >${t.label} <span class=${t.cls??"w"}>${To(t)}${t.unit}</span></span
    >`}renderBody(){const t=this.config,s=this.footer();return l`${O(t.title??"GAUGES",t.source)}
      <div class="gauges" style="--bober-n: ${Math.max(1,Math.min(t.items.length,4))}">
        ${this.gauges().map(n=>this.renderGauge(n))}
      </div>
      ${s.length?l`<div class="footer d">${s.map(n=>this.renderFooter(n))}</div>`:m}`}};me.cardType="bober-terminal-gauges",me.styles=[T,b`
      .gauges {
        display: grid;
        grid-template-columns: repeat(var(--bober-n, 4), minmax(0, 1fr));
        gap: 10px;
      }
      .gauge {
        text-align: center;
        min-width: 0;
      }
      .gauge .ring-wrap {
        max-width: 132px;
        margin: 0 auto;
      }
      .gauge .lbl {
        font-size: 10px;
        letter-spacing: 0.2em;
        margin-top: 2px;
      }
      .footer {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 4px 14px;
        margin-top: 12px;
        font-size: 11px;
      }
      @media (max-width: 760px) {
        .gauges {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
    `];let un=me;_({type:un.cardType,name:"Bober Gauges",description:"Row of ring gauges with thresholds and a footer of values"},un,v);function ot(e,t){const s=t?e==null?void 0:e.states[t]:void 0;return s?s.state:"unknown"}const Pt=e=>e??[];function pn(e){return e==null||e===""?NaN:Number(e)}const Ao=["none","unknown","unavailable",""];function Co(e,t){const s=[];for(const n of Pt(t.checks)){if(!(n!=null&&n.entity))continue;const i=ot(e,n.entity);(n.bad?rt(n.bad).includes(i):i!==(rt(n.ok)[0]??"on"))&&s.push({kind:"check",text:n.message||n.entity})}for(const n of Pt(t.limits)){if(!(n!=null&&n.entity))continue;const i=parseFloat(ot(e,n.entity)),r=(d,u)=>u?parseFloat(ot(e,u))+(pn(n.offset)||0):pn(d),o=r(n.min,n.min_entity),a=r(n.max,n.max_entity),c=!Number.isNaN(o)&&i<=o,p=!Number.isNaN(a)&&i>=a;!Number.isNaN(i)&&(c||p)&&s.push({kind:"limit",text:n.message||n.entity})}if(t.problems_entity){const n=ot(e,t.problems_entity);Ao.includes(n)||s.push({kind:"fault",state:n})}return s}function ko(e,t){return!t.health_entity||ot(e,t.health_entity)==="on"}function Eo(e,t,s){const n=Co(e,t);return{ok:ko(e,t)&&n.length===0,issues:n,uptime:t.uptime_entity?ot(e,t.uptime_entity):null,timeText:xs(e,s,!0)}}const hn=class extends w{constructor(){super(...arguments),this.meta=new gt(this,()=>{var t;return{hass:this.hass,template:(t=this.maybeConfig)==null?void 0:t.meta}})}static getConfigForm(){return{schema:[h("prompt"),h("command"),h("tagline"),h("meta"),x("health_entity"),x("problems_entity"),x("uptime_entity"),St("sweep")],computeLabel:$,computeHelper:t=>t.name==="prompt"?"Checks and limits are edited in YAML (use the code editor).":void 0}}static getStubConfig(t){const s=M(t,["binary_sensor"]);return{type:`custom:${this.cardType}`,health_entity:s??"binary_sensor.healthy"}}validateConfig(t){if(t.checks!==void 0&&!Array.isArray(t.checks))throw new Error("checks must be a list");if(t.limits!==void 0&&!Array.isArray(t.limits))throw new Error("limits must be a list")}watchedEntities(){const t=this.config,s=[t.entity,t.health_entity,t.problems_entity,t.uptime_entity];for(const n of Pt(t.checks))s.push(n==null?void 0:n.entity);for(const n of Pt(t.limits))s.push(n==null?void 0:n.entity,n==null?void 0:n.min_entity,n==null?void 0:n.max_entity);return s.filter(n=>!!n)}tickMs(){return 1e3}getCardSize(){return 3}getGridOptions(){return{columns:"full",rows:"auto"}}healthDown(){var t;const s=this.config.health_entity,n=s?(t=this.hass)==null?void 0:t.states[s]:void 0;return!!n&&n.state!=="on"}metaText(){return this.meta.value}model(){return Eo(this.hass,this.config,new Date)}};hn.cardType="";let So=hn;function No(e){return e.kind==="fault"?`FAULT: ${e.state.toUpperCase()}`:e.text}const Dt=[],fe=()=>Dt[0],ge=class extends So{constructor(){super(...arguments),this.wantsSweep=!1}setConfig(t){super.setConfig(t),this.wantsSweep=t.sweep!==!1,this.syncSweep()}connectedCallback(){super.connectedCallback(),this.syncSweep(),this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),this.syncSweep()}syncSweep(){const t=fe(),s=Dt.indexOf(this),n=this.wantsSweep&&this.isConnected;n&&s<0&&Dt.push(this),!n&&s>=0&&Dt.splice(s,1);const i=fe();t!==i&&(t==null||t.requestUpdate(),i==null||i.requestUpdate())}cardClass(){return this.healthDown()?"bad":""}render(){const t=fe()===this&&this.isConnected;return l`${super.render()}${t?l`<div class="sweep"></div>`:m}`}renderBody(){const t=this.config,s=this.model(),n=s.ok?l`<span class="g">[ OK ]</span> <span class="w">ALL SYSTEMS NOMINAL</span>`:l`<span class="r alarm">[ !! ] ANOMALY DETECTED</span>
          <span class="r">${s.issues.map(No).join(" \xB7 ")||"HEALTH CHECK FAILED"}</span>`,i=s.uptime!==null?l`UPTIME <span class="c">${s.uptime}</span> · `:m;return l`<div class="top d">
        <span>${t.tagline??"BOBER TERMINAL"}</span>
        <span>${this.metaText()}</span>
      </div>
      <div class="prompt g">
        <span class="d">${t.prompt??"bober@home:~$"}</span> ${t.command??"./status"}<span
          class="blink"
          >█</span
        >
      </div>
      <div class="status">
        <span class="verdict">${n}</span
        ><span class="stamp d">${i}${s.timeText.toUpperCase()}</span>
      </div>`}};ge.cardType="bober-terminal-header",ge.styles=[T,b`
      /* The viewport-fixed .sweep lives in this shadow root: containment on the
         host or ha-card would make them its containing block and trap it. */
      :host {
        content-visibility: visible;
      }
      ha-card {
        padding: 16px 18px;
        content-visibility: visible;
        border-color: rgba(0, 255, 156, 0.35);
      }
      ha-card.bad {
        border-color: rgba(255, 59, 92, 0.85);
      }
      .top {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 4px 12px;
        font-size: 10px;
        letter-spacing: 0.2em;
      }
      .stamp {
        white-space: nowrap;
      }
      .prompt {
        font-size: clamp(17px, 3.4vw, 30px);
        font-weight: 700;
        margin: 10px 0 8px;
        letter-spacing: 0.03em;
        overflow-wrap: anywhere;
      }
      .status {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 6px 14px;
        font-size: 12px;
      }
      /* One band fixed to the viewport, passing over every card of the view. */
      .sweep {
        position: fixed;
        left: 0;
        right: 0;
        top: 0;
        height: 120px;
        pointer-events: none;
        z-index: 5;
        background: linear-gradient(to bottom, transparent, rgba(0, 255, 156, 0.05), transparent);
        transform: translateY(-120px);
        will-change: transform;
        animation: bober-page-sweep 8s linear infinite;
      }
      @keyframes bober-page-sweep {
        to {
          transform: translateY(100vh);
        }
      }
    `];let mn=ge;_({type:mn.cardType,name:"Bober Header",description:"Shell-prompt banner with a global verdict and the view sweep"},mn,v);function Mo(e,t,s,n){const i=e.attribute?t==null?void 0:t.attributes[e.attribute]:t==null?void 0:t.state,r=!!e.attribute&&(i==null||i===""),o=Pi(i),a=r?"--":o??"unavailable",c=e.format==="ago"?"ago":e.format==="date"?"date":e.scale!==void 0||e.decimals!==void 0||e.format==="raw"?"value":"state";let p,d=null;if(r)p=null;else if(c==="ago")p=o??null,d=ys(o,s);else if(c==="date")p=Ii(n,a)??a;else if(e.scale!==void 0||e.decimals!==void 0){const f=parseFloat(a);p=Number.isNaN(f)?a:A(n,f*(e.scale??1),e.decimals??0)}else c==="state"?p=(e.attribute?typeof i=="number"&&Number.isFinite(i):t!==void 0&&As(t))?typeof i=="number"?A(n,i):Ts(n,a):a:p=a;const u=rt(e.good).includes(a)?"good":rt(e.bad).includes(a)?"bad":["unavailable","unknown","--"].includes(a)?"dead":"normal",g=r?"":e.unit??(e.attribute||e.format==="ago"||e.format==="date"?"":(t==null?void 0:t.attributes.unit_of_measurement)??"");return{text:p,kind:c,ago:d,unit:g,status:u}}const fn=class extends w{static getConfigForm(){return{schema:[h("title"),h("source")],computeLabel:$,computeHelper:t=>t.name==="title"?"Rows are edited in YAML (use the code editor).":void 0}}static getStubConfig(t){const s=Xt(t,["sensor"]);return{type:`custom:${this.cardType}`,title:"STATUS",rows:s?[{entity:s,label:"Value"}]:[]}}validateConfig(t){if(!Array.isArray(t.rows))throw new Error("rows must be a list");if(t.rows.some(s=>!(s!=null&&s.entity)||!s.label))throw new Error("each row needs entity and label")}watchedEntities(){return this.config.rows.map(t=>t.entity)}tickMs(){return this.config.rows.some(t=>t.format==="ago")?Wt:null}getCardSize(){return 1+Math.ceil(this.config.rows.length/2)}getGridOptions(){return{columns:12,rows:"auto"}}rowModel(t,s){var n;return Mo(t,(n=this.hass)==null?void 0:n.states[t.entity],s,this.hass)}openRow(t,s){ls(t.currentTarget,{entity:s.entity,tap_action:{action:"more-info"}},"tap")}onRowKey(t,s){t.key!=="Enter"&&t.key!==" "||(t.preventDefault(),this.openRow(t,s))}};fn.cardType="";let Oo=fn;const zo={good:"g",bad:"r",dead:"d",normal:"w"};function Lo(e,t){switch(e.kind){case"state":return t.replace(/_/g," ").toUpperCase();case"ago":return e.ago?eo(e.ago):t.toUpperCase();case"date":return t.toUpperCase();case"value":return t}}function Uo(e){return{text:e.text===null?"--":Lo(e,e.text),unit:e.unit,cls:zo[e.status]}}const be=class extends Oo{renderRow(t,s){const{text:n,unit:i,cls:r}=Uo(this.rowModel(t,s));return l`<div
      class="row kv-row ${r==="r"?"bad":""}"
      data-bober-own-action
      tabindex="0"
      role="button"
      @click=${o=>this.openRow(o,t)}
      @keydown=${o=>this.onRowKey(o,t)}
    >
      <span class="lbl d ell">${t.label}</span>
      <span class="val ${r} ell"
        >${n}${i?l` <span class="d">${i}</span>`:m}</span
      >
    </div>`}renderBody(){const t=this.config,s=Date.now();return l`${O(t.title??"STATUS",t.source)}
    ${t.rows.map(n=>this.renderRow(n,s))}`}};be.cardType="bober-terminal-kv",be.styles=[T,b`
      .kv-row {
        grid-template-columns: minmax(0, 1fr) auto;
        cursor: pointer;
      }
      .kv-row:hover {
        background: rgba(0, 255, 156, 0.05);
      }
      .kv-row.bad:hover {
        background: rgba(255, 59, 92, 0.08);
      }
      .lbl {
        letter-spacing: 0.12em;
      }
      .val {
        text-align: right;
      }
    `];let gn=be;_({type:gn.cardType,name:"Bober Key/Value",description:"Key/value list; tap a row to open its entity"},gn,v);function Bo(e){return Array.isArray(e)?e.flatMap(t=>S(t)&&Array.isArray(t.peers)?t.peers.filter(S):[]):[]}function bn(e,t){let s=Number(t);Number.isFinite(s)||(s=0);let n=0;for(;Number(s.toFixed(n?1:0))>=1024&&n<4;)s/=1024,n++;return{power:n,text:A(e,s,n?1:0,{grouping:!1})}}function yn(e){return typeof e!="number"||!Number.isFinite(e)?null:e<60?{value:Math.round(Math.max(e,0)),unit:"second"}:e<3600?{value:Math.round(e/60),unit:"minute"}:e<86400?{value:Math.round(e/3600),unit:"hour"}:{value:Math.round(e/86400),unit:"day"}}function vn(e){return typeof e=="string"&&e!==""||typeof e=="number"?String(e):null}function Ro(e,t){return{connected:!!t.connected,name:typeof t.name=="string"&&t.name!==""?t.name.replace(/^peer_/,""):null,ips:vn(t.allowed_ips),endpoint:t.endpoint!=="(none)"?vn(t.endpoint):null,handshake:yn(t.latest_handshake_age_seconds),rx:bn(e,t.transfer_rx),tx:bn(e,t.transfer_tx)}}function Po(e,t){const s=Bo(e).map(n=>Ro(t,n));return{peers:s,live:s.filter(n=>n.connected).length}}const wn=class extends w{static getConfigForm(){return{schema:[h("title"),x("entity")],computeLabel:$,computeHelper:t=>t.name==="entity"?"Sensor with an `interfaces` attribute: a list of interfaces, each with `peers`.":void 0}}static getStubConfig(t){return{type:`custom:${this.cardType}`,entity:mt(t,"sensor","interfaces")??"sensor.wireguard_peers"}}validateConfig(t){if(!t.entity)throw new Error("entity is required")}getCardSize(){return 3}getGridOptions(){return{columns:12,rows:"auto"}}peersModel(){return Po(W(this.hass,this.config.entity,"interfaces"),this.hass)}};wn.cardType="";let Do=wn;function yt(e){return typeof e=="string"&&e!==""?e:null}function Fo(e){return{name:yt(e.name),ip:yt(e.ip),mac:yt(e.mac),kind:yt(e.kind),vendor:yt(e.vendor),online:e.online===!0,seen:yn(e.last_seen_age)}}function Ho(e){const t=(Array.isArray(e)?e:[]).filter(S).map(s=>Fo(s));return{devices:t,online:t.filter(s=>s.online).length}}const xn=class extends w{static getConfigForm(){return{schema:[h("title"),x("entity")],computeLabel:$,computeHelper:t=>t.name==="entity"?"Sensor with a `devices` attribute: a list of devices.":void 0}}static getStubConfig(t){return{type:`custom:${this.cardType}`,entity:mt(t,"sensor","devices")??"sensor.lan_devices"}}validateConfig(t){if(!t.entity)throw new Error("entity is required")}getCardSize(){return 6}getGridOptions(){return{columns:12,rows:"auto"}}devicesModel(){var t,s;const n=this.config.entity,i=(s=(t=this.hass)==null?void 0:t.states[n])==null?void 0:s.state;return{...Ho(W(this.hass,n,"devices")),stale:i===void 0||i==="unknown"||i==="unavailable"}}};xn.cardType="";let Io=xn;const jo={0:"B",1:"K",2:"M",3:"G",4:"T"},Go={second:"s",minute:"m",hour:"h",day:"d"};function $n(e){return`${e.text}${jo[e.power]}`}function _n(e){return e?`${e.value}${Go[e.unit]}`:"never"}const Yo=["PEER","LINK","VPN IP","ENDPOINT","HANDSHAKE","RX / TX"],ye=class extends Do{renderRow(t){const s=t.connected,n=t.name??"?",i=t.endpoint??"\u2014",r=t.ips??"\u2014",o=_n(t.handshake),a=l`<span class="c">↓${$n(t.rx)}</span>
      <span class="a">↑${$n(t.tx)}</span>`;return l`<div class="row">
      <span class="${s?"w":"d"} ell">${n}</span>
      <span class="${s?"g":"d"}">${s?"\u25CF LIVE":"\u25CB idle"}</span>
      <span class="c xs">${r}</span>
      <span class="d xs ell">${i}</span>
      <span class="xs ${s?"w":"d"}">${o}</span>
      <span class="xs">${a}</span>
      <span class="sm-only d ell">${r} · hs ${o} · ${a}</span>
    </div>`}renderBody(){const t=this.config,{peers:s,live:n}=this.peersModel();return l`<div class="title">
        <span><b>&gt; ${t.title||"WG0.PEERS"}</b> · wireguard</span>
        <span><span class="g">${n} live</span> / ${s.length} known</span>
      </div>
      <div class="peers">
        <div class="row head">${Yo.map(i=>l`<span>${i}</span>`)}</div>
        ${s.length?s.map(i=>this.renderRow(i)):l`<div class="d">wireguard peers unavailable</div>`}
      </div>`}};ye.cardType="bober-terminal-wg-peers",ye.styles=[T,b`
      .peers .row {
        grid-template-columns: minmax(0, 1.3fr) 70px 110px minmax(0, 1.4fr) 92px minmax(0, 1fr);
      }
      .sm-only {
        display: none;
      }
      @media (max-width: 760px) {
        .peers .row {
          grid-template-columns: minmax(0, 1fr) auto;
        }
        .peers .row > .xs {
          display: none;
        }
        .peers .row .sm-only {
          display: block;
          grid-column: 1 / -1;
          font-size: 10px;
        }
        .row.head {
          display: none;
        }
      }
    `];let Tn=ye;_({type:Tn.cardType,name:"Bober WireGuard Peers",description:"WireGuard peer table: link, endpoint, handshake and traffic"},Tn,v);const Ko=["IP","DEVICE","KIND","VENDOR","LINK","SEEN"],ve=class extends Io{renderRow(t){const s=t.online,n=_n(t.seen),i=[t.name,t.mac].filter(Boolean).join(" \xB7 "),r=[t.kind,`seen ${n}`,t.vendor].filter(Boolean).join(" \xB7 ");return l`<div class="row">
      <span class=${s?"c":"d"}>${t.ip??"\u2014"}</span>
      <span class="dname ${t.name?s?"w":"d":"a"} ell" title=${i}
        >${t.name??"[unnamed]"}</span
      >
      <span class="xs d ell">${t.kind??"\u2014"}</span>
      <span class="xs d ell" title=${t.vendor??""}>${t.vendor??"\u2014"}</span>
      <span class=${s?"g":"d"}>${s?"\u25CF ON":"\u25CB off"}</span>
      <span class="xs ${s?"w":"d"}">${n}</span>
      <span class="sm-only d ell">${r}</span>
    </div>`}renderBody(){const{devices:t,online:s,stale:n}=this.devicesModel();return l`<div class="title">
        <span><b>&gt; ${this.config.title||"LAN.DEVICES"}</b> · arp</span>
        <span
          >${n?l`<span class="r">scan stopped</span>`:l`<span class="g">${s} online</span> / ${t.length} known`}</span
        >
      </div>
      <div class="devices">
        <div class="row head">${Ko.map(i=>l`<span>${i}</span>`)}</div>
        ${t.length?t.map(i=>this.renderRow(i)):l`<div class="d">no devices found</div>`}
      </div>`}};ve.cardType="bober-terminal-lan-devices",ve.styles=[T,b`
      .devices .row {
        grid-template-columns: 112px minmax(0, 1.4fr) 76px minmax(0, 1.2fr) 52px 44px;
      }
      .sm-only {
        display: none;
      }
      @media (max-width: 760px) {
        .devices .row {
          grid-template-columns: 104px minmax(0, 1fr) auto;
        }
        .devices .row > .xs {
          display: none;
        }
        .devices .row .sm-only {
          display: block;
          grid-column: 2 / -1;
          font-size: 10px;
        }
        .row.head {
          display: none;
        }
      }
    `];let An=ve;_({type:An.cardType,name:"Bober LAN Devices",description:"Table of the devices on the network: address, name, maker and last answer"},An,v);function qo(e,t,s){var n;const i=t?(n=s==null?void 0:s.states[t])==null?void 0:n.state:void 0,r=parseFloat(i??"");return Number.isNaN(r)?null:A(s,r*(e.scale??1),e.decimals??0)}const Cn=class extends w{static getConfigForm(){return{schema:[h("title"),h("source")],computeLabel:$,computeHelper:t=>t.name==="title"?"Columns and rows are edited in YAML (use the code editor).":void 0}}static getStubConfig(){return{type:`custom:${this.cardType}`,title:"STATS",columns:["TODAY","WEEK"],rows:[]}}validateConfig(t){if(!Array.isArray(t.columns))throw new Error("columns must be a list");if(!Array.isArray(t.rows))throw new Error("rows must be a list");if(t.rows.some(s=>!s||!Array.isArray(s.entities)))throw new Error("each row needs an entities list")}watchedEntities(){return this.config.rows.flatMap(t=>t.entities.filter(s=>!!s))}getCardSize(){return 1+Math.ceil((this.config.rows.length+1)/2)}getGridOptions(){return{columns:12,rows:"auto"}}cell(t,s){return qo(t,s,this.hass)}columnCount(){return Math.max(this.config.columns.length,1)}};Cn.cardType="";let Vo=Cn;const Wo=e=>e??"--",we=class extends Vo{renderRow(t){return l`<div class="row mrow">
      <span class="lbl d ell">${t.label}</span>
      ${t.entities.map(s=>l`<span class="num ${t.cls||"w"}"
            >${Wo(this.cell(t,s))}<span class="d">${t.unit?` ${t.unit}`:""}</span></span
          >`)}
    </div>`}renderBody(){const t=this.config,s={"--cols":String(this.columnCount())};return l`${O(t.title??"STATS",t.source)}
      <div class="matrix" style=${I(s)}>
        <div class="row head mrow">
          <span></span>${t.columns.map(n=>l`<span class="col">${n}</span>`)}
        </div>
        ${t.rows.map(n=>this.renderRow(n))}
      </div>`}};we.cardType="bober-terminal-matrix",we.styles=[T,b`
      .mrow {
        grid-template-columns: minmax(0, 1.4fr) repeat(var(--cols, 1), minmax(0, 1fr));
      }
      .mrow .lbl {
        letter-spacing: 0.14em;
      }
      .mrow .num,
      .mrow .col {
        text-align: right;
      }
      .mrow .num {
        font-size: 14px;
        font-weight: 600;
      }
      .mrow .num .d {
        font-size: 10px;
        font-weight: 400;
      }
      @media (max-width: 760px) {
        .row.head {
          display: none;
        }
      }
    `];let kn=we;_({type:kn.cardType,name:"Bober Matrix",description:"Number table: one row per metric, one column per period"},kn,v);function Jo(e,t,s,n,i){return Math.min(n,Math.max(s,+(e+t).toFixed(i)))}function En(e,t){if(e==null||e==="")return t;const s=Number(e);return Number.isFinite(s)?s:t}function Sn(e){const t=e==null||e===""?NaN:Number(e);return Number.isFinite(t)&&t>0?t:void 0}function Xo(e,t,s){if(!e.entity||!t)return null;const n=t.attributes,i=parseFloat(t.state),r=Number.isNaN(i),o=Sn(e.step)??Sn(n.step)??1,a=En(n.min,-1/0),c=En(n.max,1/0),p=(String(o).split(".")[1]??"").length;return{entityId:e.entity,name:e.name||n.friendly_name||e.entity,value:r?null:i,valueText:r?null:A(s,i,p),unit:typeof n.unit_of_measurement=="string"&&n.unit_of_measurement!==""?n.unit_of_measurement:null,step:o,range:Number.isFinite(a)&&Number.isFinite(c)?{min:a,max:c}:null,canDecrease:!r&&!(i<=a),canIncrease:!r&&!(i>=c),next:d=>r?null:Jo(i,d,a,c,p)}}const Nn=class extends w{static getConfigForm(){return{schema:[x(),h("name"),L("step")],computeLabel:$}}static getStubConfig(t){const s=M(t,["number","input_number"]);return{type:`custom:${this.cardType}`,entity:s??"number.example"}}getCardSize(){return 2}getGridOptions(){return{columns:12,rows:"auto"}}model(){return Xo(this.config,this.stateObj(),this.hass)}stepBy(t,s){const n=t.next(s);n!==null&&G(this.hass,t.entityId.split(".")[0],"set_value",{entity_id:t.entityId,value:n})}};Nn.cardType="";let Zo=Nn;const xe=class extends Zo{renderBody(){const t=this.model();if(!t)return l`<span class="r">NO ENTITY</span>`;const s=t.entityId;return l`<div class="head ell">
        <span class="w">${t.name}</span>
        ${t.range?l`<span class="d"> · ${t.range.min}–${t.range.max}</span>`:m}
      </div>
      <div class="step">
        <button
          class="btn"
          ?disabled=${!t.canDecrease}
          ${k({tap:()=>this.stepBy(t,-t.step)})}
        >
          −
        </button>
        <div
          class="step-val ${t.valueText===null?"d":"c"}"
          ${k({tap:()=>j(this,s)})}
        >
          ${t.valueText??"--"}${t.unit?l`<span class="d unit">&nbsp;${t.unit}</span>`:m}
        </div>
        <button
          class="btn"
          ?disabled=${!t.canIncrease}
          ${k({tap:()=>this.stepBy(t,t.step)})}
        >
          +
        </button>
      </div>`}};xe.cardType="bober-terminal-number",xe.styles=[T,nt,P,b`
      ha-card.bober-card {
        padding: 9px 10px;
      }
      .head {
        font-size: 11px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        margin-bottom: 6px;
      }
      .step {
        display: grid;
        grid-template-columns: 44px minmax(0, 1fr) 44px;
        gap: 6px;
        align-items: stretch;
      }
      .step .btn {
        font-size: 16px;
        padding: 4px 0;
      }
      .step-val {
        display: grid;
        place-items: center;
        border: 1px dashed rgba(0, 255, 156, 0.2);
        border-radius: 4px;
        cursor: pointer;
        font-size: 15px;
        font-weight: 700;
        min-width: 0;
      }
      .unit {
        font-size: 10px;
        font-weight: 400;
      }
    `];let Mn=xe;_({type:Mn.cardType,name:"Bober Number",description:"Stepper for number and input_number entities"},Mn,v);const $e=["s","m","l"],On=["spin","float","pulse"],Qo=["title","source","body","icon","icon_color","icon_anim"],ta=["title","source","body"],vt=e=>typeof e=="string"?e:typeof e=="number"||typeof e=="boolean"?String(e):"",zn=class extends w{constructor(){super(...arguments),this.templates=Object.fromEntries(Qo.map(t=>[t,new gt(this,()=>{var s;return{hass:this.hass,template:vt((s=this.maybeConfig)==null?void 0:s[t])}})]))}static getConfigForm(){return{schema:[h("title"),h("source",{multiline:!0}),h("body",{multiline:!0}),tt(),h("icon_color"),ht("icon_anim",[...On]),x(),ht("size",[...$e]),U("tap_action"),U("hold_action")],computeLabel:$,computeHelper:t=>t.name==="source"||t.name==="body"?Ss:void 0}}static getStubConfig(){return{type:`custom:${this.cardType}`,title:"PANEL",body:"hello"}}validateConfig(t){const s=this.constructor.cardType;if(ta.every(i=>vt(t[i])===""))throw new Error(`${s}: set at least one of title, source, body`);const n=t.size;if(n!=null&&!$e.includes(n))throw new Error(`${s}: size must be one of ${$e.join(", ")} (got ${JSON.stringify(n)})`)}size(){return this.config.size??"m"}hasHead(){return vt(this.config.title)!==""||vt(this.config.source)!==""}hasBody(){return vt(this.config.body)!==""}fieldText(t){return this.templates[t].value}iconModel(){const t=this.fieldText("icon").trim();if(t==="")return null;const s=this.fieldText("icon_anim").trim();return{icon:t,color:this.fieldText("icon_color").trim(),anim:On.includes(s)?s:""}}getCardSize(){return this.hasBody()?3:1}getGridOptions(){return{columns:12,rows:"auto"}}};zn.cardType="";let ea=zn;const _e=class extends ea{willUpdate(t){super.willUpdate(t),this.setAttribute("data-size",this.size())}titleRow(t,s){const n=this.fieldText("title");return n?O(n,t,s):l`<div class="title ${s}"><span></span><span>${t}</span></div>`}sideIcon(){const t=this.iconModel();if(!t)return m;const s=t.color||"currentColor";return et(t.icon,30,{cls:t.anim,style:{color:s,filter:`drop-shadow(0 0 6px ${s})`}})}renderBody(){const t=this.hasBody(),s=this.hasHead()?this.titleRow(se(this.fieldText("source")),t?"":"flush"):m,n=t?l`<div class="body">${se(this.fieldText("body"))}</div>`:m,i=this.sideIcon();return i===m?l`${s}${n}`:t?l`${s}
        <div class="with-icon">
          <div class="text">${n}</div>
          <div class="side">${i}</div>
        </div>`:l`<div class="with-icon">
      <div class="text">${s}</div>
      <div class="side">${i}</div>
    </div>`}};_e.cardType="bober-terminal-panel",_e.styles=[T,st,b`
      :host([data-size='s']) ha-card {
        font-size: 10px;
      }
      :host([data-size='m']) ha-card {
        font-size: 12px;
      }
      :host([data-size='l']) ha-card {
        font-size: 16px;
      }
      ha-card.hold {
        cursor: pointer;
      }
      /* 11px at the 12px base, scaled with size. */
      .title {
        font-size: calc(11em / 12);
      }
      /* A title-only panel (source: hk-title with style="margin:0"). */
      .title.flush {
        margin: 0;
      }
      /* With an icon: the body (or, with no body, the title row) beside the icon on the right. */
      .with-icon {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .text {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .side {
        flex: none;
        align-self: center;
      }
    `];let Ln=_e;_({type:Ln.cardType,name:"Bober Panel",description:"Free-form panel: title row, source and a templated markup body"},Ln,v);const wt=e=>typeof e=="string"&&e!==""?e:void 0;function Un(e,t){if(e==null||e===""||typeof e=="object"||typeof e=="boolean")return null;const s=Number(e);return Number.isFinite(s)?t(s):null}function sa(e,t,s,n){const i=Bt(s).find(d=>d.name===e)??{},r=Bt(t).find(d=>d.name===e)??{},o=(wt(r.state)??wt(i.state)??"unknown").toLowerCase(),a=(wt(r.health)??"").toLowerCase(),c=o==="restarting"||a==="unhealthy",p=(wt(r.status)??"").replace(/^Up /,"");return{state:o,health:a&&a!=="none"?a:null,status:c?"alarm":o==="running"?"running":"other",cpuText:Un(i.cpu_percent,d=>A(n,d,1)),memText:Un(i.memory_usage_mib,d=>A(n,Math.round(d),0,{grouping:!1})),uptime:p||null}}const na='No default: the card never calls a service itself. Choose "Perform action" and add a confirmation in YAML, e.g. `tap_action: {action: perform-action, perform_action: rest_command.docker_restart, data: {name: web}, confirmation: {text: "Restart web?"}}`. Home Assistant asks first and runs it.',Bn=class extends w{static getConfigForm(){return{schema:[h("name"),tt(),h("container_name"),x("containers_entity"),x("stats_entity"),h("icon_color"),h("border_color"),U("tap_action"),U("hold_action")],computeLabel:$,computeHelper:t=>{switch(t.name){case"container_name":return"Container to show; defaults to `tap_action.data.name`.";case"containers_entity":return"Sensor with a `containers` attribute: [{name, state, health, status}].";case"stats_entity":return"Sensor with a `containers` attribute: [{name, cpu_percent, memory_usage_mib}].";case"tap_action":return na;case"hold_action":return"Default: more-info of the containers sensor.";default:return}}}}static getStubConfig(t){return{type:`custom:${this.cardType}`,name:"Restart",container_name:"my-container",containers_entity:mt(t,"sensor","containers")??"sensor.docker_containers",stats_entity:"sensor.docker_container_stats"}}validateConfig(t){if(!t.containers_entity)throw new Error("containers_entity is required");if(!t.stats_entity)throw new Error("stats_entity is required")}watchedEntities(){return[this.config.containers_entity,this.config.stats_entity]}defaultActions(){return{hold_action:{action:"more-info",entity:this.config.containers_entity}}}getCardSize(){return 1}getGridOptions(){return{columns:6,rows:1}}containerName(){var t;const s=this.config,n=(t=s.tap_action)==null?void 0:t.data;return s.container_name||(S(n)?wt(n.name)??"":"")}model(){const t=this.config;return sa(this.containerName(),W(this.hass,t.containers_entity,"containers"),W(this.hass,t.stats_entity,"containers"),this.hass)}};Bn.cardType="";let ia=Bn;const ra={alarm:"r alarm",running:"g",other:"d"};function oa(e){const t=e.health?` / ${e.health.toUpperCase()}`:"",s=e.cpuText===null?"--":`${e.cpuText}%`,n=e.memText===null?"--":`${e.memText}M`;return{cls:ra[e.status],text:`\u25CF ${e.state.toUpperCase()}${t}`,sub:` \xB7 cpu ${s} \xB7 ${n}${e.uptime?` \xB7 ${e.uptime}`:""}`}}const Te=class extends ia{cardStyle(){const t=this.config;return t.border_color?{"border-color":t.border_color}:{}}renderBody(){const t=this.config,s=oa(this.model()),n=t.icon_color?{color:t.icon_color}:{};return l`${et(t.icon||"mdi:restart",18,{placeholder:!0,style:n})}
      <span class="name">${t.name??""}</span>
      <span class="details"
        ><span class=${s.cls}>${s.text}</span><span class="d">${s.sub}</span></span
      >`}};Te.cardType="bober-terminal-restart-button",Te.styles=[T,st,nt,b`
      ha-card.bober-card {
        padding: 8px 10px;
        min-height: 50px;
        box-sizing: border-box;
        cursor: pointer;
        border-color: rgba(0, 255, 156, 0.22);
        display: grid;
        grid-template-areas: 'i n' 'i details';
        grid-template-columns: 22px minmax(0, 1fr);
        grid-template-rows: min-content min-content;
        column-gap: 8px;
        row-gap: 1px;
        align-content: center;
      }
      ha-icon {
        grid-area: i;
        align-self: center;
        justify-self: center;
        color: var(--bober-green, #00ff9c);
      }
      .name {
        grid-area: n;
        align-self: end;
        font-size: 11.5px;
        font-weight: 600;
        letter-spacing: 0.08em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .details {
        grid-area: details;
        justify-self: start;
        align-self: start;
        max-width: 100%;
        font-size: 9.5px;
        line-height: 1.25;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    `];let Rn=Te;_({type:Rn.cardType,name:"Bober Restart Button",description:"Container restart button with live state, cpu, memory and uptime"},Rn,v);function aa(e,t){if(!e.entity||!t)return null;const s=t.attributes.options,n=e.options??(Array.isArray(s)?s:[]);return{entityId:e.entity,name:e.name||t.attributes.friendly_name||e.entity,state:t.state,stateText:t.state.replace(/_/g," "),dead:it(t.state),options:n.map(i=>{const r=String(i);return{value:r,text:r.replace(/_/g," "),current:r===t.state}})}}const Pn=class extends w{static getConfigForm(){return{schema:[x(),h("name"),h("min")],computeLabel:$,computeHelper:t=>t.name==="entity"?"Options are edited in YAML (use the code editor).":void 0}}static getStubConfig(t){const s=M(t,["select","input_select"]);return{type:`custom:${this.cardType}`,entity:s??"select.example"}}validateConfig(t){if(t.options!=null&&!Array.isArray(t.options))throw new Error("options must be a list")}getCardSize(){return 2}getGridOptions(){return{columns:12,rows:"auto"}}model(){return aa(this.config,this.stateObj())}choose(t,s){G(this.hass,t.split(".")[0],"select_option",{entity_id:t,option:s})}};Pn.cardType="";let la=Pn;const Ae=class extends la{renderBody(){const t=this.model();if(!t)return l`<span class="r">NO ENTITY</span>`;const s=t.entityId;return l`<div class="head">
        <span class="name w ell" ${k({tap:()=>j(this,s)})}>${t.name}</span>
        <span class=${t.dead?"r":"c"}>[ ${t.stateText.toUpperCase()} ]</span>
      </div>
      <div class="seg" style="--bober-seg-min: ${this.config.min??"52px"}">
        ${t.options.map(n=>l`<button
              class="btn ${n.current?"on":""}"
              ?disabled=${t.dead}
              ${k({tap:()=>this.choose(s,n.value)})}
            >
              ${n.text}
            </button>`)}
      </div>`}};Ae.cardType="bober-terminal-select",Ae.styles=[T,nt,P,b`
      ha-card.bober-card {
        padding: 10px 12px;
      }
      .head {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        font-size: 11px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        margin-bottom: 8px;
      }
      .name {
        cursor: pointer;
      }
      .name:hover {
        color: var(--bober-cyan, #00e5ff);
      }
    `];let Dn=Ae;_({type:Dn.cardType,name:"Bober Select",description:"Segmented selector for select and input_select entities"},Dn,v);function xt(e,t){if(e==null||e==="")return t;const s=Number(e);return Number.isFinite(s)?s:t}function Fn(e){return e==null?5:Math.max(0,xt(e,0))}function Ft(e,t){const s=t?e==null?void 0:e.attributes[t]:e==null?void 0:e.state;if(s==null||s==="")return null;const n=typeof s=="number"?s:typeof s=="string"?parseFloat(s):NaN;return Number.isFinite(n)?n:null}function ca(e,t,s){const n=Fn(s.tolerance);if(e===null)return{level:"off",off:0,verdict:"no-data"};if(t===null)return{level:"ok",off:0,verdict:"no-target"};const i=e-t,r=s.direction==="below"?Math.max(0,i):s.direction==="above"?Math.max(0,-i):Math.abs(i),o=r<=n?"ok":r<2*n?"warn":"bad",a=r<=n?"on-target":e>t?"above":"below";return{level:o,off:r,verdict:a}}function da(e,t,s,n){const i=Ft(t,e.attribute||void 0),r=e.target===null||e.target===void 0?null:xt(e.target,NaN);let o=r!==null&&!Number.isNaN(r)?r:Ft(s,e.target_attribute||void 0),a=null;if(o===null&&e.target_attribute==="temperature"){const C=Ft(s,"target_temp_low"),Y=Ft(s,"target_temp_high");C!==null&&Y!==null&&(a=[C,Y],o=(C+Y)/2)}const c=xt(e.min,0),p=xt(e.max,100),d=a&&e.tolerance==null?Math.abs(a[1]-a[0])/2:Fn(e.tolerance),u=e.direction==="below"||e.direction==="above"?e.direction:"both",g=e.unit||((t==null?void 0:t.attributes.unit_of_measurement)??""),f=p-c,y=C=>f>0?+Math.max(0,Math.min(100,(C-c)/f*100)).toFixed(3):0,{level:z,verdict:D}=ca(i,o,{direction:u,tolerance:d}),B=C=>A(n,C,xt(e.decimals,0));let N=null;if(o!==null){const C=y(u==="below"?c:o-d),Y=y(u==="above"?p:o+d);N={left:C,width:+(Y-C).toFixed(3)}}return{value:i,valueText:i===null?null:B(i),target:o,targetText:o===null?null:B(o),range:a?{lowText:B(a[0]),highText:B(a[1])}:null,unit:g,level:z,verdict:D,minText:A(n,c),maxText:A(n,p),valuePos:i===null?null:y(i),targetPos:o===null?null:y(o),band:N}}const Hn=class extends w{static getConfigForm(){return{schema:[x(),x("target_entity"),h("title"),h("source"),h("attribute"),h("target_attribute"),L("target"),L("min"),L("max"),h("unit"),L("tolerance",{min:0}),L("decimals",{min:0,max:20}),ht("direction",["below","above","both"])],computeLabel:$}}static getStubConfig(t){return{type:`custom:${this.cardType}`,entity:M(t,["sensor"])??"sensor.example",target:50}}watchedEntities(){const t=this.config;return[t.entity,t.target_entity].filter(s=>!!s)}getCardSize(){return 3}getGridOptions(){return{columns:12,rows:"auto"}}model(){const t=this.config;return da(t,this.stateObj(),this.stateObj(t.target_entity),this.hass)}};Hn.cardType="";let ua=Hn;const pa={"no-data":"NO DATA","no-target":"NO TARGET","on-target":"ON TARGET",above:"ABOVE TARGET",below:"BELOW TARGET"},Ce=class extends ua{renderBody(){const t=this.config,s=this.model(),{level:n,unit:i}=s,r=E[n],o=bs(n);return l`${O(t.title??"SETPOINT",t.source)}
      <div class="sp-top">
        <div>
          <div class="sp-label d">CURRENT</div>
          <div class="sp-cur ${o}">${s.valueText??"--"}<span class="d"> ${i}</span></div>
        </div>
        <div class="sp-side">
          <div class="sp-label d">TARGET</div>
          <div class="sp-tgt c">${s.targetText??"--"}<span class="d"> ${i}</span></div>
          ${s.range?l`<div class="sp-range d">${s.range.lowText}–${s.range.highText}</div>`:m}
        </div>
      </div>
      <div class="scale">
        ${s.band===null?m:l`<div class="band" style="left: ${s.band.left}%; width: ${s.band.width}%"></div>
                <div class="tgt c" style="left: ${s.targetPos}%">▼ ${s.targetText}</div>`}
        ${s.valuePos===null?m:l`<div class="fill" style="width: ${s.valuePos}%; background: ${r}"></div>
                <div
                  class="mark"
                  style="left: ${s.valuePos}%; background: ${r}; box-shadow: 0 0 8px ${r}"
                ></div>`}
      </div>
      <div class="sp-foot d">
        <span class="sp-lo">${s.minText}</span>
        <span class="sp-verdict ${o} ${n==="bad"?"alarm":""}"
          >● ${pa[s.verdict]}</span
        >
        <span class="sp-hi">${s.maxText}</span>
      </div>`}};Ce.cardType="bober-terminal-setpoint",Ce.styles=[T,P,b`
      .sp-top {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .sp-label {
        font-size: 10px;
        letter-spacing: 0.2em;
      }
      .sp-cur {
        font-size: clamp(30px, 6vw, 46px);
        font-weight: 700;
        line-height: 1;
      }
      .sp-cur .d {
        font-size: 14px;
      }
      .sp-side {
        text-align: right;
      }
      .sp-tgt {
        font-size: 22px;
        font-weight: 700;
      }
      .sp-tgt .d {
        font-size: 11px;
      }
      .sp-range {
        font-size: 10px;
      }
      .sp-foot {
        display: flex;
        justify-content: space-between;
        font-size: 10px;
      }
      .sp-verdict {
        letter-spacing: 0.18em;
      }
    `];let In=Ce;_({type:In.cardType,name:"Bober Setpoint",description:"A value against its target on a scale with a tolerance band"},In,v);const ha=["switch","light","input_boolean","fan","siren"],ma=["binary_sensor","sensor"],jn=e=>e.split(".")[0];function Gn(e){const t=jn(e);return ma.includes(t)?null:ha.includes(t)?[t,"toggle"]:["homeassistant","toggle"]}function fa(e,t){const s={brightnessText:null,rgb:null};if(!e||jn(e.entity_id)!=="light"||e.state!=="on")return s;const n=e.attributes.brightness,i=e.attributes.rgb_color;return{brightnessText:typeof n=="number"&&n?A(t,Math.round(n/2.55),0):null,rgb:Array.isArray(i)&&i.every(r=>typeof r=="number")?i:null}}function ga(e,t){var s;const n=e.entity?(s=t==null?void 0:t.states[e.entity])==null?void 0:s.state:void 0;return{label:e.label,tag:e.entity?{offline:it(n),state:n??"unavailable"}:null,buttons:e.buttons.map(i=>{const r=t==null?void 0:t.states[i.entity];return{label:i.label,entity:i.entity,infoEntity:i.hold_entity||i.entity,on:(r==null?void 0:r.state)==="on",dead:it(r==null?void 0:r.state),readOnly:Gn(i.entity)===null,...fa(r,t)}})}}const Yn=class extends w{static getConfigForm(){return{schema:[h("title"),h("source"),h("min")],computeLabel:$,computeHelper:t=>t.name==="title"?"Rows are edited in YAML (use the code editor).":void 0}}static getStubConfig(t){const s=M(t,["light","switch"])??"light.example";return{type:`custom:${this.cardType}`,rows:[{label:"LIGHTS",buttons:[{label:"MAIN",entity:s}]}]}}validateConfig(t){if(!Array.isArray(t.rows))throw new Error("rows must be a list");const s=t.rows;for(const n of s){if(!n||!Array.isArray(n.buttons))throw new Error("each row needs a buttons list");if(n.buttons.some(i=>!(i!=null&&i.entity)))throw new Error("each button needs an entity")}}watchedEntities(){const t=[];for(const s of this.config.rows){s.entity&&t.push(s.entity);for(const n of s.buttons)t.push(n.entity),n.hold_entity&&t.push(n.hold_entity)}return t}getCardSize(){return 1+this.config.rows.length}getGridOptions(){return{columns:12,rows:"auto"}}rowModels(){return this.config.rows.map(t=>ga(t,this.hass))}tapButton(t){const s=Gn(t.entity);s?G(this.hass,s[0],s[1],{entity_id:t.entity}):this.holdButton(t)}holdButton(t){j(this,t.infoEntity)}};Yn.cardType="";let ba=Yn;function ya(e){return{brightness:e.brightnessText===null?"":` ${e.brightnessText}%`,rgb:e.rgb?`rgb(${e.rgb.join(",")})`:""}}function va(e){return e.offline?{cls:"r",text:"\u25CF OFFLINE"}:{cls:"g",text:`\u25CF ${e.state.toUpperCase()}`}}const ke=class extends ba{renderButton(t){const{brightness:s,rgb:n}=ya(t);return l`<button
      class="btn ${t.on?"on":""} ${t.dead?"dead":""} ${t.readOnly?"ro":""}"
      ?disabled=${t.dead}
      title=${t.entity}
      ${k({tap:()=>this.tapButton(t),hold:()=>this.holdButton(t)})}
    >
      ${n?l`<span
              class="sw-dot"
              style=${I({background:n,"box-shadow":`0 0 4px ${n}`})}
            ></span>`:m}${t.label}${s}
    </button>`}renderRow(t,s){const n=t.tag?va(t.tag):null,i=n?l`<span class="sw-tag"><span class=${n.cls}>${n.text}</span></span>`:m;return l`<div class="sw-row">
      <div class="sw-head">
        <span class="w ell">${t.label}</span>
        ${i}
      </div>
      <div class="seg sw-seg" style=${I({"--sw-min":s})}>
        ${t.buttons.map(r=>this.renderButton(r))}
      </div>
    </div>`}renderBody(){const t=this.config;return l`${O(t.title??"SWITCHBOARD",t.source)}
    ${this.rowModels().map(s=>this.renderRow(s,t.min??"64px"))}`}};ke.cardType="bober-terminal-switchboard",ke.styles=[T,P,b`
      .sw-row {
        padding: 8px 0;
        border-bottom: 1px dashed rgba(0, 255, 156, 0.09);
      }
      .sw-head {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        font-size: 11px;
        letter-spacing: 0.14em;
        margin-bottom: 6px;
      }
      .sw-tag {
        font-size: 10px;
      }
      .sw-seg {
        grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--sw-min, 64px)), 1fr));
      }
      .btn.ro {
        border-style: dashed;
      }
      .btn.dead {
        text-decoration: line-through;
      }
      .sw-dot {
        display: inline-block;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        margin-right: 5px;
        vertical-align: middle;
      }
    `];let Kn=ke;_({type:Kn.cardType,name:"Bober Switchboard",description:"Rows of toggle buttons; tap toggles, hold opens the entity"},Kn,v);const Ee=["ok","warn","bad","off"],qn=["label","value","sub","level","icon","icon_color","icon_anim"];function wa(e,t){if(e.level)return e.level;if(!e.entity)return"ok";if(!t||it(t.state))return"off";if(rt(e.bad_states).includes(t.state))return"bad";if(rt(e.good_states).includes(t.state))return"ok";const s=parseFloat(t.state);if(!Number.isNaN(s))if(e.invert){if(e.bad!=null&&s<=e.bad)return"bad";if(e.warn!=null&&s<=e.warn)return"warn"}else{if(e.bad!=null&&s>=e.bad)return"bad";if(e.warn!=null&&s>=e.warn)return"warn"}return"ok"}function xa(e,t,s){let n;if(e.value!==void 0)n=e.value;else if(!t||it(t.state))n=null;else{const i=e.unit??t.attributes.unit_of_measurement??"";n=ji(_s(s,t,e.decimals),i)}return{level:wa(e,t),label:e.label??(t==null?void 0:t.attributes.friendly_name)??e.entity??"",value:n,sub:e.sub??""}}const Vn=class extends w{constructor(){super(...arguments),this.templates=Object.fromEntries(qn.map(t=>[t,new gt(this,()=>({hass:this.hass,template:this.templateOf(t)}))]))}static getConfigForm(){return{schema:[x(),h("label"),h("sub"),h("unit"),L("decimals",{min:0,max:6,step:1}),L("warn"),L("bad"),St("invert"),tt(),h("icon_color"),ht("icon_anim",["spin","float","pulse"]),U("tap_action")],computeLabel:$}}static getStubConfig(t){const s=Xt(t,["sensor"]);return{type:`custom:${this.cardType}`,...s?{entity:s}:{},label:"Tile"}}templateOf(t){var s;const n=(s=this.maybeConfig)==null?void 0:s[t];return ne(n)?n:void 0}resolved(){const t={...this.config},s=t;for(const n of qn)this.templateOf(n)!==void 0&&(s[n]=this.templates[n].value.trim());return this.templateOf("level")!==void 0&&!Ee.includes(t.level??"off")&&(t.level="off"),t}validateConfig(t){const s=t.level;if(s!==void 0&&!ne(s)&&!Ee.includes(s))throw new Error(`level must be one of ${Ee.join(", ")} (got ${JSON.stringify(s)})`)}defaultActions(){return{tap_action:{action:"more-info"}}}getGridOptions(){return{columns:6,rows:2}}model(t=this.resolved()){return xa(t,this.stateObj(),this.hass)}};Vn.cardType="";let $a=Vn;const Se=class extends $a{cardClass(){return`level-${this.model().level}`}icon(t){const s=t.icon_color||"currentColor";return et(t.icon,30,{cls:t.icon_anim??"",style:{color:s,filter:`drop-shadow(0 0 6px ${s})`}})}renderBody(){const t=this.resolved(),s=this.model(t),n=s.level,i=bs(n),r=s.value===null;return l`<div class="head d">
        <span class="label ell">${s.label}</span>
        <span class="tag ${i} ${n==="bad"?"alarm":""}">● ${to(n)}</span>
      </div>
      <div class="main">
        <div class="value ${r?"d":i} ell">${s.value??"--"}</div>
        ${this.icon(t)}
      </div>
      <div class="sub d ell">${s.sub}</div>`}};Se.cardType="bober-terminal-tile",Se.styles=[T,st,b`
      /* A column centred vertically, so a tile taller than its content
         (a sections cell) keeps the content in the middle. */
      ha-card.bober-card {
        padding: 10px 12px;
        min-height: 78px;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        justify-content: center;
      }
      ha-card.level-ok {
        border-color: rgba(0, 255, 156, 0.35);
      }
      ha-card.level-warn {
        border-color: rgba(255, 176, 0, 0.6);
      }
      ha-card.level-bad {
        border-color: rgba(255, 59, 92, 0.85);
      }
      ha-card.level-off {
        border-color: rgba(79, 122, 102, 0.35);
      }
      .head {
        display: flex;
        justify-content: space-between;
        gap: 6px;
        font-size: 10px;
        letter-spacing: 0.16em;
      }
      /* In a narrow cell the label shrinks (ellipsis), never the tag. */
      .tag {
        flex: none;
        white-space: nowrap;
      }
      .main {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 6px;
      }
      .value {
        font-size: 19px;
        font-weight: 700;
      }
      .sub {
        font-size: 10px;
        margin-top: 2px;
      }
      ha-icon {
        margin: -6px 0 -8px;
      }
    `];let Wn=Se;_({type:Wn.cardType,name:"Bober Tile",description:"Status tile with level, value and optional animated icon"},Wn,v);const Ne=e=>e??[],Me=(e,t)=>t&&Ot(e,e==null?void 0:e.states[t])||void 0,Jn=(e,t,s)=>{var n;const i=t?(n=e==null?void 0:e.states[t])==null?void 0:n.attributes[s]:void 0;return typeof i=="number"?i?A(e,i):void 0:i&&typeof i=="string"?i:void 0};function _a(e,t){const s=t??{};return s.text||(s.attribute?Jn(e,s.entity,s.attribute):Me(e,s.entity))||null}function Ta(e,t){const s=t??{};return[s.sub,Me(e,s.sub_entity),...Ne(s.sub_attributes).map(n=>n?Jn(e,s.entity,n):void 0)].filter(n=>!!n)}function Xn(e,t){const s=t??null;return{title:(s==null?void 0:s.title)??"",value:_a(e,s),subParts:Ta(e,s)}}function Aa(e,t){const s=Ne(e.routes).filter(n=>n!==null).map(n=>({route:n,up:Me(t,n.ok_entity)==="on",from:Xn(t,n.from),to:Xn(t,n.to)}));return{routes:s,down:s.filter(n=>!n.up).length}}const Zn=class extends w{static getConfigForm(){return{schema:[h("title"),h("note")],computeLabel:$,computeHelper:t=>t.name==="title"?"Routes are edited in YAML (use the code editor).":void 0}}static getStubConfig(t){const s=M(t,["binary_sensor"]);return{type:`custom:${this.cardType}`,title:"UPLINK.TRACE",routes:[{ok_entity:s??"binary_sensor.internet_ok",label:"CLEARNET",from:{title:"NODE",text:"home"},to:{title:"WAN",text:"internet"}}]}}validateConfig(t){if(t.routes!=null&&!Array.isArray(t.routes))throw new Error("routes must be a list")}watchedEntities(){const t=[];for(const s of Ne(this.config.routes))if(s){t.push(s.ok_entity);for(const n of[s.from,s.to])t.push(n==null?void 0:n.entity,n==null?void 0:n.sub_entity)}return t.filter(s=>!!s)}getCardSize(){return 3}getGridOptions(){return{columns:12,rows:"auto"}}linkModel(){return Aa(this.config,this.hass)}};Zn.cardType="";let Ca=Zn;function ka(e){return e.value??"--"}function Ea(e){return e.subParts.join(" \xB7 ")}const Oe=class extends Ca{renderNode(t,s){return l`<div class="node ${s}">
      <div class="nt">${t.title}</div>
      <div class="nx w ell">${ka(t)}</div>
      <div class="ns d ell">${Ea(t)}</div>
    </div>`}renderRoute(t){const{route:s,up:n}=t,i=s.cls||"g",r=s.color||"var(--bober-green, #00ff9c)";return l`<div class="route">
      ${this.renderNode(t.from,i)}
      <div class="link">
        <div class="wire ${n?"flow":"broken"}" style="--c: ${r}"></div>
        <div class="tag ${n?"d":"r alarm"}">${n?s.label??"":"LINK BROKEN"}</div>
      </div>
      ${this.renderNode(t.to,n?i:"r")}
    </div>`}renderBody(){const t=this.config,{routes:s,down:n}=this.linkModel(),i=n?l`<span class="r alarm">${n} link down</span>`:l`<span class="g">all links up</span>`;return l`${O(t.title??"UPLINK.TRACE",i)}
    ${s.map(r=>this.renderRoute(r))}
    ${t.note?l`<div class="note d ell">${t.note}</div>`:m}`}};Oe.cardType="bober-terminal-uplink",Oe.styles=[T,b`
      .route {
        display: flex;
        align-items: center;
        gap: 0;
        margin: 6px 0 12px;
      }
      .node {
        border: 1px solid currentcolor;
        border-radius: 3px;
        padding: 6px 8px;
        min-width: 0;
        flex: 0 1 40%;
      }
      .node .nt {
        font-size: 9.5px;
        letter-spacing: 0.18em;
      }
      .node .nx {
        font-size: 12px;
      }
      .node .ns {
        font-size: 10px;
      }
      .link {
        flex: 1 1 auto;
        min-width: 46px;
        position: relative;
        height: 22px;
        margin: 0 6px;
      }
      .link .wire {
        position: absolute;
        left: 0;
        right: 0;
        top: 13px;
        height: 2px;
      }
      .link .tag {
        position: absolute;
        left: 0;
        right: 0;
        top: -1px;
        text-align: center;
        font-size: 9px;
        letter-spacing: 0.14em;
        white-space: nowrap;
      }
      /* Wire colour comes from --c; the dash direction follows the layout. */
      .link .wire.flow {
        background: repeating-linear-gradient(90deg, var(--c) 0 8px, transparent 8px 14px);
        background-size: 28px 28px;
        box-shadow: 0 0 6px var(--c);
        animation: bober-flow 0.9s linear infinite;
      }
      .link .wire.broken {
        background: repeating-linear-gradient(
          90deg,
          var(--bober-red, #ff3b5c) 0 3px,
          transparent 3px 9px
        );
      }
      .note {
        font-size: 10px;
        letter-spacing: 0.06em;
      }
      @keyframes bober-flow {
        to {
          background-position: 28px 0;
        }
      }
      @keyframes bober-flow-v {
        to {
          background-position: 0 28px;
        }
      }
      @keyframes bober-packet-v {
        from {
          top: -8px;
          opacity: 0;
        }
        15% {
          opacity: 1;
        }
        85% {
          opacity: 1;
        }
        to {
          top: 100%;
          opacity: 0;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .wire.flow,
        .wire.flow::after {
          animation: none !important;
        }
      }
      @media (max-width: 520px) {
        .route {
          flex-direction: column;
          align-items: stretch;
        }
        .node {
          flex: 1 1 auto;
        }
        .link {
          height: 52px;
          min-width: 0;
          margin: 2px 0;
        }
        .link .wire {
          left: calc(50% - 1.5px);
          right: auto;
          top: 0;
          bottom: 0;
          width: 3px;
          height: auto;
        }
        .link .wire.flow {
          background: repeating-linear-gradient(180deg, var(--c) 0 8px, transparent 8px 14px);
          background-size: 28px 28px;
          box-shadow: 0 0 8px var(--c);
          animation-name: bober-flow-v;
        }
        .link .wire.flow::after {
          content: '';
          position: absolute;
          left: -3.5px;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #fff;
          box-shadow:
            0 0 6px 2px var(--c),
            0 0 14px 4px var(--c);
          animation: bober-packet-v 1.6s linear infinite;
        }
        .link .wire.broken {
          background: repeating-linear-gradient(
            180deg,
            var(--bober-red, #ff3b5c) 0 3px,
            transparent 3px 9px
          );
        }
        .link .tag {
          top: 50%;
          transform: translateY(-50%);
          left: calc(50% + 14px);
          right: auto;
          text-align: left;
        }
      }
    `];let Qn=Oe;_({type:Qn.cardType,name:"Bober Uplink",description:"Route trace between two nodes with an animated wire that breaks when down"},Qn,v);const Sa={start:"start",pause:"pause",dock:"return_to_base",stop:"stop",locate:"locate"};function Na(e,t){const s=e==="unavailable"||e==="unknown",n=e==="cleaning"||e==="mopping",i=e.includes("return"),r=e==="docked"||e==="charging",o=e==="error"||e==="problem",a=s?"offline":o?"error":n?"cleaning":i?"returning":r?"docked":"other",c=t===null||Number.isNaN(t)?"off":t<=15?"bad":t<=35?"warn":"ok";return{cleaning:n,returning:i,docked:r,err:o,dead:s,status:a,batteryLevel:c,disabled:{start:s||n,pause:s||!n&&!i,dock:s||r,stop:s||r,locate:s}}}function Ma(e,t,s,n,i){if(!e.entity||!t)return null;const r=e.battery_entity?s==null?void 0:s.state:t.attributes.battery_level,o=typeof r=="string"||typeof r=="number"?parseFloat(String(r)):NaN,a=Number.isNaN(o)?null:o;return{...Na(t.state,a),entityId:e.entity,state:t.state,battery:a,batteryText:a===null?null:A(i,Math.round(a),0),charging:(n==null?void 0:n.state)||null,locate:!!e.locate}}const ti=class extends w{static getConfigForm(){return{schema:[{name:"entity",selector:{entity:{domain:"vacuum"}}},h("title"),h("source"),x("battery_entity"),x("charging_entity"),St("locate")],computeLabel:$}}static getStubConfig(t){const s=M(t,["vacuum"]);return{type:`custom:${this.cardType}`,entity:s??"vacuum.example"}}getCardSize(){return 4}getGridOptions(){return{columns:12,rows:"auto"}}watchedEntities(){const t=this.config;return[t.entity,t.battery_entity,t.charging_entity].filter(s=>!!s)}model(){const t=this.config;return Ma(t,this.stateObj(),this.stateObj(t.battery_entity),this.stateObj(t.charging_entity),this.hass)}command(t,s){t.disabled[s]||G(this.hass,"vacuum",Sa[s],{entity_id:t.entityId})}};ti.cardType="";let Oa=ti;const za={offline:E.bad,error:E.bad,cleaning:E.ok,returning:"var(--bober-cyan, #00e5ff)",docked:E.ok,other:E.warn};function ei(e){return{color:za[e.status],batteryColor:E[e.batteryLevel]}}const La=[[30,34],[68,28],[72,64],[36,70],[56,44]];let Ua=0;const ze=class extends Oa{constructor(){super(...arguments),this.gradientId=`bober-sweep-${++Ua}`}renderRadar(t){const s=ei(t).color,n=t.cleaning||t.returning,i=(o,a)=>H`<circle cx="50" cy="50" r=${o} style="fill: none; stroke: ${s}; ${a}"></circle>`,r=(o,a,c,p)=>H`<line x1=${o} y1=${a} x2=${c} y2=${p}
        style="stroke: ${s}; stroke-opacity: 0.18; stroke-width: 0.5"></line>`;return l`<svg
      class="radar"
      viewBox="0 0 100 100"
      style="filter: drop-shadow(0 0 6px color-mix(in srgb, ${s} 40%, transparent))"
    >
      ${H`<defs>
        <linearGradient id=${this.gradientId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style="stop-color: ${s}; stop-opacity: 0"></stop>
          <stop offset="1" style="stop-color: ${s}; stop-opacity: 0.45"></stop>
        </linearGradient>
      </defs>`}
      ${i(46,"stroke-opacity: 0.5; stroke-width: 1")}
      ${i(31,"stroke-opacity: 0.25; stroke-width: 0.6; stroke-dasharray: 2 2")}
      ${i(16,"stroke-opacity: 0.25; stroke-width: 0.6; stroke-dasharray: 2 2")}
      ${r(4,50,96,50)} ${r(50,4,50,96)}
      ${n?H`<g class="sweep" style="--spin: ${t.cleaning?3:1.6}s">
            <path
              d="M50 50 L50 4 A46 46 0 0 1 89.8 27 Z"
              style="fill: url(#${this.gradientId})"
            ></path>
            <line x1="50" y1="50" x2="89.8" y2="27" style="stroke: ${s}; stroke-width: 1"></line>
          </g>`:m}
      ${n?La.map(([o,a],c)=>H`<circle
                class="blink"
                cx=${o}
                cy=${a}
                r="1.6"
                style="fill: ${s}; animation-delay: ${c*.37}s"
              ></circle>`):m}
      ${t.docked?H`<g class="dock">
            <rect
              x="38"
              y="74"
              width="24"
              height="12"
              rx="2"
              style="fill: none; stroke: ${s}; stroke-width: 1"
            ></rect>
            <text
              x="50"
              y="83"
              text-anchor="middle"
              font-size="6"
              style="fill: ${s}; font-family: inherit"
            >
              DOCK
            </text>
            <circle cx="50" cy="66" r="7" style="fill: #04080a; stroke: ${s}; stroke-width: 1.4"></circle>
            <circle cx="50" cy="66" r="2" style="fill: ${s}"></circle>
          </g>`:H`<circle cx="50" cy="50" r="7" style="fill: #04080a; stroke: ${s}; stroke-width: 1.4"></circle>
          <circle cx="50" cy="50" r="2" style="fill: ${s}"></circle>`}
    </svg>`}renderBody(){const t=this.config,s=this.model();if(!s)return l`<span class="r">NO ENTITY</span>`;const n=s.entityId,{color:i,batteryColor:r}=ei(s),o=s.battery,a=s.dead?"OFFLINE":s.state.replace(/_/g," ").toUpperCase(),c=o===null?0:Math.round(o/10),p=u=>({tap:()=>this.command(s,u)}),d=(u,g,f=!1)=>l`<button class="btn ${f?"on":""}" ?disabled=${s.disabled[g]} ${k(p(g))}>
        ${u}
      </button>`;return l`${O(t.title??"RADAR",l`<span class="link" ${k({tap:()=>j(this,n)})}
          >${t.source||n} ⋯</span
        >`)}
      <div class="panel">
        <div>${this.renderRadar(s)}</div>
        <div style="min-width: 0">
          <div class="d label">STATUS</div>
          <div
            class="ell status ${s.err||s.dead?"alarm":""}"
            style="color: ${i}; text-shadow: 0 0 8px color-mix(in srgb, ${i} 50%, transparent)"
          >
            ${a}
          </div>
          <div class="d label" style="margin-top: 10px">
            BATTERY
            <span style="color: ${r}"
              >${s.batteryText===null?"--":`${s.batteryText}%`}</span
            >
          </div>
          <div class="bars">
            ${Array.from({length:10},(u,g)=>l`<i
                  class=${g<c?"on":""}
                  style=${g<c?`background: ${r}; border-color: ${r}; box-shadow: 0 0 6px color-mix(in srgb, ${r} 60%, transparent)`:""}
                ></i>`)}
          </div>
          ${s.charging?l`<div class="d ell chg">${s.charging.toUpperCase()}</div>`:m}
        </div>
      </div>
      <div class="seg">
        ${d("\u25B6 START","start",s.cleaning)}
        ${d("\u275A\u275A PAUSE","pause",s.state==="paused")}
        ${d("\u2302 DOCK","dock",s.returning||s.docked)}
        ${d("\u25A0 STOP","stop")}
        ${s.locate?d("\u25CE LOCATE","locate"):m}
      </div>`}};ze.cardType="bober-terminal-vacuum",ze.styles=[T,P,b`
      .link {
        cursor: pointer;
      }
      .link:hover {
        color: var(--bober-cyan, #00e5ff);
      }
      /* Stays inline like the original (its baseline gap is part of the height). */
      svg.radar {
        width: 100%;
      }
      .sweep {
        transform-box: view-box;
        transform-origin: 50px 50px;
        animation: bober-spin var(--spin, 3s) linear infinite;
      }
      .label {
        font-size: 10px;
        letter-spacing: 0.2em;
      }
      .status {
        font-size: clamp(18px, 3vw, 26px);
        font-weight: 700;
        letter-spacing: 0.06em;
      }
      .chg {
        font-size: 10px;
        letter-spacing: 0.14em;
        margin-top: 6px;
      }
      .seg {
        margin-top: 12px;
        --bober-seg-min: 76px;
      }
    `];let si=ze;_({type:si.cardType,name:"Bober Vacuum",description:"Robot vacuum panel with a radar, battery bars and control buttons"},si,v);const ni=["control","fan","cover","vacuum","climate","select","number","camera","image","measure","binary","text"],Ba=new Map(Object.entries({light:"control",switch:"control",input_boolean:"control",fan:"fan",cover:"cover",vacuum:"vacuum",climate:"climate",select:"select",input_select:"select",number:"number",input_number:"number",camera:"camera",image:"image",binary_sensor:"binary"}));function Ra(e,t){const s=e.split(".")[0]??"";if(s==="sensor"){const n=t==null?void 0:t.attributes;return S(n)&&(n.unit_of_measurement!=null||n.state_class!=null)?"measure":"text"}return Ba.get(s)}const J=e=>typeof e=="string"&&e!==""?e:void 0;function Ht(e){return S(e)?e:{}}function Pa(e,t){return(S(t.attributes)?J(t.attributes.friendly_name):void 0)??e.slice(e.indexOf(".")+1)}function Da(e,t){const s=Ht(e.entities),n=Ht(e.devices),i=Ht(e.areas),r=Ht(e.states),o=new Map,a=[];for(const[d,u]of Object.entries(r)){if(!S(u))continue;const g=Ra(d,u);if(!g)continue;const f=s[d];let y;if(S(f)){if(f.hidden===!0||f.entity_category==="config"||f.entity_category==="diagnostic")continue;if(y=J(f.area_id),!y){const N=J(f.device_id),C=N?n[N]:void 0;y=S(C)?J(C.area_id):void 0}}const z={entity_id:d,name:Pa(d,u),kind:g},D=S(u.attributes)?J(u.attributes.device_class):void 0;if(D&&(z.device_class=D),g==="climate"&&S(u.attributes)){const{min_temp:N,max_temp:C}=u.attributes;typeof N=="number"&&typeof C=="number"&&Object.assign(z,{min:N,max:C})}const B=y?i[y]:void 0;if(y&&S(B)){const N=o.get(y);N?N.push(z):o.set(y,[z])}else a.push(z)}const c=d=>d.sort((u,g)=>ni.indexOf(u.kind)-ni.indexOf(g.kind)||u.name.localeCompare(g.name)),p=[];for(const[d,u]of o){const g=i[d],f={id:d,name:J(g.name)??d,entities:c(u)},y=J(g.icon);y&&(f.icon=y),p.push(f)}return p.sort((d,u)=>d.name.localeCompare(u.name)),{areas:p,other:{id:"other",name:t,other:!0,entities:c(a)}}}const Fa=new Set(["battery","carbon_monoxide","gas","moisture","problem","safety","smoke","tamper"]),Ha=/^[a-z0-9_]+$/,Le=4;function Ue(e){return/\{\{|\{%|\{#/.test(e)?`{{ ${JSON.stringify(e)} }}`:e}const Ia=(e,t)=>({type:`custom:${t}-panel`,title:e});function ii(e,t,s){const n={type:`custom:${s}-header`,prompt:e.prompt,command:t},i={...n,...e.headerExtras,...n};return{type:"grid",column_span:Le,cards:[i]}}const ja=(e,t,s)=>({type:"grid",cards:[Ia(e,s),...t]});function Ga(e,t){const s={type:`custom:${t}-tile`,entity:e.entity_id,label:Ue(e.name)};return e.device_class&&Fa.has(e.device_class)&&(s.good_states=["off"],s.bad_states=["on"]),s}function Ya(e){const t={entity:e.entity_id,label:e.name};return e.device_class==="timestamp"&&(t.format="ago"),t}const It=e=>t=>({type:e,entity:t.entity_id});function Ka(e,t,s,n){const i=(...d)=>e.filter(u=>d.includes(u.kind)),r=[],o=(d,u)=>{u.length>0&&r.push(ja(d,u,s))};o(n.sections.controls,i("control","select","number").map(d=>It(`custom:${s}-${d.kind}`)(d))),o(n.sections.climate,i("climate").map(d=>({type:`custom:${s}-setpoint`,entity:d.entity_id,target_entity:d.entity_id,attribute:"current_temperature",target_attribute:"temperature",title:n.climateTitle(d.name),...t.unit?{unit:t.unit}:{},...d.min!==void 0&&d.max!==void 0?{min:d.min,max:d.max}:{}}))),o(n.sections.fansVacuums,[...i("fan").map(It(`custom:${s}-fan`)),...i("vacuum").map(It(`custom:${s}-vacuum`))]);const a=i("cover");o(n.sections.covers,a.length>0?[{type:`custom:${s}-covers`,rows:a.map(d=>({label:d.name,entity:d.entity_id}))}]:[]);const c=i("text");o(n.sections.sensors,[...i("measure").map(d=>({type:`custom:${s}-tile`,entity:d.entity_id,label:Ue(d.name)})),...i("binary").map(d=>Ga(d,s)),...c.length>0?[{type:`custom:${s}-kv`,rows:c.map(Ya)}]:[]]);const p=i("image");return o(n.sections.cameras,[...i("camera").map(It(`custom:${s}-camera`)),...p.length>0?[{type:`custom:${s}-gallery`,images:p.map(d=>({entity:d.entity_id,label:d.name}))}]:[]]),r}const ri=e=>e.other?"other":`area-${e.id}`;function oi(e,t,s,n){const i={title:e.name,path:ri(e),type:"sections",max_columns:Le,sections:[ii(t,n.groupCommand(e.id),s),...Ka(e.entities,t,s,n)]};return e.icon&&(i.icon=e.icon),i}function qa(e,t,s){const n=e.entities.length,i=s.entityCount(n),r=ri(e),o=!e.other&&Ha.test(e.id)?s.areaSummary(`{{ area_entities('${e.id}') | select('match', '(light|switch|fan)\\\\.') | select('is_state', 'on') | list | count }}`,i):i;return{type:`custom:${t}-panel`,title:Ue(e.name),body:o,tap_action:{action:"navigate",navigation_path:r}}}function Va(e,t,s,n,i){const r=t.entities.length>0?[...e,t]:e,o=r.length>0?r.map(a=>qa(a,n,i)):[{type:`custom:${n}-panel`,title:i.noDevices.title,body:i.noDevices.body}];return{title:i.homeTitle,path:"home",type:"sections",max_columns:Le,sections:[ii(s,i.homeCommand,n),{type:"grid",cards:o}]}}function Wa(e){const{type:t,cardPrefix:s,docsUrl:n,name:i,description:r,copy:o,headerExtras:a}=e,c=`ll-strategy-dashboard-${t}`;customElements.get(c)||customElements.define(c,class extends HTMLElement{static async generate(d,u){var g,f;const y=typeof d.prompt=="string"&&d.prompt!==""?d.prompt:o.prompt,z=(f=(g=u.config)==null?void 0:g.unit_system)==null?void 0:f.temperature,D={prompt:y,...typeof z=="string"&&z!==""?{unit:z}:{},...a?{headerExtras:a}:{}},{areas:B,other:N}=Da(u,o.otherName),C=[Va(B,N,D,s,o),...B.map(Y=>oi(Y,D,s,o))];return N.entities.length>0&&C.push(oi(N,D,s,o)),Promise.resolve({title:i,views:C})}});const p=window.customStrategies??(window.customStrategies=[]);p.some(d=>d.type===t)||p.push({type:t,strategyType:"dashboard",name:i,description:r,documentationURL:`${n}#strategy`})}const Ja={prompt:"bober@home:~$",homeTitle:"Home",otherName:"Other",homeCommand:"status",groupCommand:e=>`ls ${e}`,sections:{controls:"CONTROLS",climate:"CLIMATE",fansVacuums:"FANS / VACUUMS",covers:"COVERS",sensors:"SENSORS",cameras:"CAMERAS"},climateTitle:e=>e.toUpperCase(),entityCount:e=>`${e} ${e===1?"entity":"entities"}`,areaSummary:(e,t)=>`${e} on \xB7 ${t}`,noDevices:{title:"NO.DEVICES",body:"add devices or areas in Home Assistant, then reload this dashboard"}};Wa({type:"bober-terminal",cardPrefix:"bober-terminal",docsUrl:v,name:"Bober Terminal",description:"Terminal-style dashboard generated from your areas and devices",copy:Ja,headerExtras:{sweep:!0}}),console.info("BOBER-TERMINAL-CARDS 1.1.0");
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
