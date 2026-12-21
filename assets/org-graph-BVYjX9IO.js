import{W as Ee,S as Me,P as Fe,V as G,C as Q,a as fe,A as ze,b as ke,L as Ce,B as pe,c as A}from"./three-Cj9wbpvG.js";import{N as R,n as H,E as ee,l as Be,a as de,b as ve,c as Oe}from"./main-CsYSIXf0.js";const he=760,Z=14,me=280,ge=`
  uniform vec3 uNodes[${R.length}];

  vec3 node(float i) {
    return uNodes[int(i + 0.5)];
  }

  // Control point of the curve between two nodes: a gentle sideways bow, towards the viewer.
  vec3 ctrl(vec3 a, vec3 b) {
    vec2 d = b.xy - a.xy;
    vec2 side = normalize(vec2(-d.y, d.x) + 1e-5) * 0.14;
    return (a + b) * 0.5 + vec3(side, 0.22);
  }

  vec3 curve(vec3 a, vec3 m, vec3 b, float t) {
    return mix(mix(a, m, t), mix(m, b, t), t);
  }
`,be=l=>`smoothstep(${de.toFixed(3)} + ${l} * ${ve.toFixed(3)},
  ${(de+Oe).toFixed(3)} + ${l} * ${ve.toFixed(3)}, uProgress)`,Te=`
  uniform float uTime;
  uniform float uProgress;
  uniform float uLiteracy;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform vec3 uBone;
  uniform vec3 uSignal;
  uniform vec3 uSoft;
  ${ge}

  attribute float aA;      // node index (the start node, for packets)
  attribute float aB;      // packets: node index at the other end
  attribute vec3 aOffset;
  attribute float aKind;   // 0 = a person in a team, 1 = work packet on a link, 2 = part of a system
  attribute float aEdge;
  attribute float aPhase;
  attribute float aSeed;

  varying float vAlpha;
  varying vec3 vColor;

  vec3 rotY(vec3 v, float a) {
    float c = cos(a);
    float s = sin(a);
    return vec3(c * v.x + s * v.z, v.y, -s * v.x + c * v.z);
  }

  vec3 rotX(vec3 v, float a) {
    float c = cos(a);
    float s = sin(a);
    return vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z);
  }

  void main() {
    vec3 pos;
    float size;

    if (aKind < 0.5) {
      vec3 o = rotY(aOffset, uTime * (0.12 + aSeed * 0.18));
      o *= 1.0 + 0.05 * sin(uTime * 1.2 + aSeed * 30.0);
      pos = node(aA) + o;
      // Each person has a threshold; as literacy grows they switch on, one by one.
      float lit = smoothstep(aPhase, aPhase + 0.05, uLiteracy * 1.05);
      vAlpha = 0.3 + 0.2 * uProgress - 0.06 * lit;
      vColor = mix(uBone, uSoft, lit);
      size = 0.85 + aSeed * 0.5 + lit * 0.15;
    } else if (aKind < 1.5) {
      float on = ${be("aEdge")};
      float cycle = fract(uTime * (0.09 + aSeed * 0.07) + aPhase);
      float bounce = 0.34 * (1.0 - abs(2.0 * cycle - 1.0)); // out, and back again
      float t = mix(bounce, cycle, on);
      vec3 a = node(aA);
      vec3 b = node(aB);
      vec3 mid = ctrl(a, b) + aOffset * 0.5;
      pos = curve(a, mid, b, t) + aOffset * 0.22 * sin(3.14159 * t);
      float ends = smoothstep(0.0, 0.07, t) * smoothstep(1.0, 0.9, t);
      // Broken handoffs: faint, bone-coloured packets that turn back. Connected: signal orange.
      vAlpha = mix(0.16 * smoothstep(0.0, 0.05, t), 0.95 * ends, on);
      vColor = mix(uBone, uSignal, on);
      size = 1.1 + on * 0.25;
    } else {
      // Systems: rigid wireframe cubes turning slowly, structured where teams are organic.
      pos = node(aA) + rotY(rotX(aOffset, 0.5), uTime * 0.16 + aPhase);
      vAlpha = 0.7 + 0.3 * uProgress;
      vColor = uBone;
      size = 1.2;
    }

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * size * uPixelRatio / -mv.z;
  }
`,_e=`
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float alpha = smoothstep(0.5, 0.12, r) * vAlpha;
    gl_FragColor = vec4(vColor, alpha);
  }
`,Ge=`
  uniform float uProgress;
  ${ge}
  attribute float aA;
  attribute float aB;
  attribute float aT;
  attribute float aEdge;
  varying float vOn;
  void main() {
    vOn = ${be("aEdge")};
    vec3 a = node(aA);
    vec3 b = node(aB);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(curve(a, ctrl(a, b), b, aT), 1.0);
  }
`,Le=`
  uniform vec3 uBone;
  uniform vec3 uSignal;
  varying float vOn;
  void main() {
    gl_FragColor = vec4(mix(uBone, uSignal, vOn * 0.6), 0.05 + 0.3 * vOn);
  }
`;function Ie(){const l=R.filter(b=>b.kind==="team").length,s=l*he+(R.length-l)*12*Z+ee.length*me,g=new Float32Array(s),L=new Float32Array(s),a=new Float32Array(s*3),r=new Float32Array(s),C=new Float32Array(s),B=new Float32Array(s),c=new Float32Array(s);let F=11;const P=()=>(F=F*16807%2147483647,(F-1)/2147483646),$=()=>{const b=P()*2-1,E=P()*Math.PI*2,u=Math.sqrt(1-b*b);return[u*Math.cos(E),b,u*Math.sin(E)]};let t=0;R.forEach((b,E)=>{if(b.kind==="team")for(let u=0;u<he;u++,t++){const[m,f,M]=$(),w=.27*(.25+.75*Math.pow(P(),.45));g[t]=E,a.set([m*w,f*w*.85,M*w],t*3),r[t]=0,B[t]=P(),c[t]=P()}else for(let m=0;m<3;m++)for(const f of[-.17,.17])for(const M of[-.17,.17])for(let w=0;w<Z;w++,t++){const z=w/(Z-1)*2*.17-.17,N=m===0?[z,f,M]:m===1?[f,z,M]:[f,M,z];g[t]=E,a.set(N,t*3),r[t]=2,B[t]=E*1.7,c[t]=P()}}),ee.forEach(([b,E],u)=>{for(let m=0;m<me;m++,t++){[g[t],L[t]]=m%2?[b,E]:[E,b];const[f,M,w]=$(),z=.1*Math.sqrt(P());a.set([f*z,M*z,w*z],t*3),r[t]=1,C[t]=u,B[t]=P(),c[t]=P()}});const S=new pe;return S.setAttribute("position",new A(new Float32Array(s*3),3)),S.setAttribute("aA",new A(g,1)),S.setAttribute("aB",new A(L,1)),S.setAttribute("aOffset",new A(a,3)),S.setAttribute("aKind",new A(r,1)),S.setAttribute("aEdge",new A(C,1)),S.setAttribute("aPhase",new A(B,1)),S.setAttribute("aSeed",new A(c,1)),S}function Re(){const s=[],g=[],L=[],a=[];ee.forEach(([C,B],c)=>{for(let F=0;F<48;F++)s.push(C,C),g.push(B,B),L.push(F/48,(F+1)/48),a.push(c,c)});const r=new pe;return r.setAttribute("position",new A(new Float32Array(s.length*3),3)),r.setAttribute("aA",new A(new Float32Array(s),1)),r.setAttribute("aB",new A(new Float32Array(g),1)),r.setAttribute("aT",new A(new Float32Array(L),1)),r.setAttribute("aEdge",new A(new Float32Array(a),1)),r}function De(l,s){const g=new Ee({canvas:l,antialias:!0,alpha:!0,powerPreference:"high-performance"});g.setClearColor(0,0);const L=new Me,a=new Fe(30,1,.1,50),r=new G,C=R.map((e,o)=>new G(...H(o,0))),B={uBone:{value:new Q(15460060)},uSignal:{value:new Q(16735002)},uSoft:{value:new Q(16749670)}},c={uTime:{value:0},uProgress:{value:0},uLiteracy:{value:0},uNodes:{value:C},uPixelRatio:{value:1},uSize:{value:15},...B},F=new fe({vertexShader:Te,fragmentShader:_e,uniforms:c,transparent:!0,depthWrite:!1,blending:ze}),P=new fe({vertexShader:Ge,fragmentShader:Le,uniforms:{uProgress:c.uProgress,uNodes:c.uNodes,...B},transparent:!0,depthWrite:!1}),$=Ie(),t=Re(),S=new ke($,F);S.frustumCulled=!1;const b=new Ce(t,P);b.frustumCulled=!1,L.add(b,S);let E=0,u=0,m=0,f=5.4,M=!1,w=!0,z=0,N=performance.now();const O=new G,j=C.map(()=>({x:0,y:0,visible:!1}));function X(){const e=l.clientWidth,o=l.clientHeight;if(!e||!o)return;const n=Math.min(window.devicePixelRatio||1,1.75);g.setPixelRatio(n),g.setSize(e,o,!1),a.aspect=e/o,a.updateProjectionMatrix(),c.uPixelRatio.value=n,c.uSize.value=e<700?12:14;const y=a.aspect>1.3,d=Math.tan(a.fov/2*Math.PI/180);f=y?8.8:Math.max(8.4,2.9/(d*a.aspect)),r.set(y?-1.25:0,y?.3:-.4*f*d,0),y&&ye(s.layout?.()??null,e,o,d),M||U()}const we=[...R.flatMap((e,o)=>{const n=e.kind==="team"?.32:.26,y=e.kind==="team"?.4:.34;return[H(o,0),H(o,1)].flatMap(([d,k,I])=>[{p:new G(d-n,k-n,I),label:-1},{p:new G(d+n,k+n,I),label:-1},{p:new G(d-n,k+n,I),label:-1},{p:new G(d+n,k-n,I),label:-1},{p:new G(d,k+y,I),label:o}])}),...Array.from({length:24},(e,o)=>{const n=o/24*Math.PI*2;return{p:new G(Math.cos(n)*2.05,Math.sin(n)*1.42,0),label:-1}})];function ye(e,o,n,y){if(!e)return;te();const d=o/2,k=n/2,I=we.map(({p:v,label:h})=>{O.copy(v).project(a);const i=h>=0?e.labels[h]:null;return{x:(O.x+1)/2*o-d,y:(1-O.y)/2*n-k,hw:i?i.width/2:0,top:i?i.height*.6+2:0,bottom:i?i.height*.4+2:0}}),{bounds:q,avoid:Ae}=e,Pe=v=>{let h=1/0,i=-1/0,x=1/0,T=-1/0;for(const p of I)h=Math.min(h,p.x*v-p.hw),i=Math.max(i,p.x*v+p.hw),x=Math.min(x,p.y*v-p.top),T=Math.max(T,p.y*v+p.bottom);return{tx0:q.left-d-h,tx1:q.right-d-i,ty0:q.top-k-x,ty1:q.bottom-k-T}},Se=(v,h,i)=>{for(const x of I){const T=d+x.x*v+h,p=k+x.y*v+i;for(const _ of Ae)if(T+x.hw>_.left&&T-x.hw<_.right&&p+x.bottom>_.top&&p-x.top<_.bottom)return!1}return!0},ie=v=>{const{tx0:h,tx1:i,ty0:x,ty1:T}=Pe(v);if(i<h||T<x)return null;const p=10;let _=null;for(let D=h;D<=i;D+=p)for(let W=x;W<=T;W+=p){const ue=(d+D-e.prefer.x)**2+(k+W-e.prefer.y)**2;(!_||ue<_.d)&&Se(v,D,W)&&(_={tx:D,ty:W,d:ue})}return _};let K=.25,le=f/6.5,Y=ie(K);if(!Y)return;for(let v=0;v<9;v++){const h=(K+le)/2,i=ie(h);i?(K=h,Y=i):le=h}f/=K;const ce=n/(2*f*y);r.x-=Y.tx/ce,r.y+=Y.ty/ce}function te(){a.position.set(r.x+f*Math.cos(.16)*Math.sin(.12),r.y+f*Math.sin(.16),r.z+f*Math.cos(.16)*Math.cos(.12)),a.lookAt(r),a.updateMatrixWorld()}function xe(){const e=l.clientWidth,o=l.clientHeight;C.forEach((n,y)=>{O.copy(n),O.y+=R[y].kind==="team"?.4:.34,O.project(a),j[y].x=(O.x+1)/2*e,j[y].y=(1-O.y)/2*o,j[y].visible=O.z<1})}function U(){c.uProgress.value=u,c.uLiteracy.value=Be(u),C.forEach((e,o)=>e.set(...H(o,u))),c.uTime.value=m,te(),g.render(L,a),xe(),s.onFrame?.({progress:u,labels:j})}function oe(e){const o=Math.min((e-N)/1e3,.05);N=e,m+=o,u+=(E-u)*Math.min(1,o*5),U(),z=requestAnimationFrame(oe)}function J(){M||!s.animate||!w||document.hidden||(M=!0,N=performance.now(),z=requestAnimationFrame(oe))}function V(){M=!1,cancelAnimationFrame(z)}const ne=()=>document.hidden?V():J(),ae=e=>{e.preventDefault(),V()},re=new ResizeObserver(X);re.observe(l);const se=new IntersectionObserver(([e])=>{w=e.isIntersecting,w?J():V()});return se.observe(l),document.addEventListener("visibilitychange",ne),l.addEventListener("webglcontextlost",ae),s.animate||(m=3),X(),J(),document.fonts?.ready.then(X),{setProgress(e){E=e,s.animate||(u=e,U())},destroy(){V(),re.disconnect(),se.disconnect(),document.removeEventListener("visibilitychange",ne),l.removeEventListener("webglcontextlost",ae),$.dispose(),t.dispose(),F.dispose(),P.dispose(),g.dispose()}}}export{De as createOrgGraph};
