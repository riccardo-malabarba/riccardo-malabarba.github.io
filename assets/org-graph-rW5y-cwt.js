import{W as ge,S as be,P as we,V as C,C as q,a as ne,A as ye,b as xe,L as Ae,B as ce,c as p}from"./three-Cj9wbpvG.js";import{N as B,n as $,E as X,l as Pe,a as ae,b as se,c as Se}from"./main-WSnEDHwn.js";const N={left:14,right:118,top:22,bottom:10},re=760,K=14,ie=280,le=`
  uniform vec3 uNodes[${B.length}];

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
`,ue=r=>`smoothstep(${ae.toFixed(3)} + ${r} * ${se.toFixed(3)},
  ${(ae+Se).toFixed(3)} + ${r} * ${se.toFixed(3)}, uProgress)`,Ee=`
  uniform float uTime;
  uniform float uProgress;
  uniform float uLiteracy;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform vec3 uBone;
  uniform vec3 uSignal;
  uniform vec3 uSoft;
  ${le}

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
      float on = ${ue("aEdge")};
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
`,Me=`
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float alpha = smoothstep(0.5, 0.12, r) * vAlpha;
    gl_FragColor = vec4(vColor, alpha);
  }
`,ze=`
  uniform float uProgress;
  ${le}
  attribute float aA;
  attribute float aB;
  attribute float aT;
  attribute float aEdge;
  varying float vOn;
  void main() {
    vOn = ${ue("aEdge")};
    vec3 a = node(aA);
    vec3 b = node(aB);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(curve(a, ctrl(a, b), b, aT), 1.0);
  }
`,Fe=`
  uniform vec3 uBone;
  uniform vec3 uSignal;
  varying float vOn;
  void main() {
    gl_FragColor = vec4(mix(uBone, uSignal, vOn * 0.6), 0.05 + 0.3 * vOn);
  }
`;function ke(){const r=B.filter(v=>v.kind==="team").length,s=r*re+(B.length-r)*12*K+X.length*ie,d=new Float32Array(s),z=new Float32Array(s),n=new Float32Array(s*3),a=new Float32Array(s),P=new Float32Array(s),S=new Float32Array(s),i=new Float32Array(s);let x=11;const g=()=>(x=x*16807%2147483647,(x-1)/2147483646),O=()=>{const v=g()*2-1,w=g()*Math.PI*2,c=Math.sqrt(1-v*v);return[c*Math.cos(w),v,c*Math.sin(w)]};let t=0;B.forEach((v,w)=>{if(v.kind==="team")for(let c=0;c<re;c++,t++){const[u,l,y]=O(),m=.27*(.25+.75*Math.pow(g(),.45));d[t]=w,n.set([u*m,l*m*.85,y*m],t*3),a[t]=0,S[t]=g(),i[t]=g()}else for(let u=0;u<3;u++)for(const l of[-.17,.17])for(const y of[-.17,.17])for(let m=0;m<K;m++,t++){const A=m/(K-1)*2*.17-.17,T=u===0?[A,l,y]:u===1?[l,A,y]:[l,y,A];d[t]=w,n.set(T,t*3),a[t]=2,S[t]=w*1.7,i[t]=g()}}),X.forEach(([v,w],c)=>{for(let u=0;u<ie;u++,t++){[d[t],z[t]]=u%2?[v,w]:[w,v];const[l,y,m]=O(),A=.1*Math.sqrt(g());n.set([l*A,y*A,m*A],t*3),a[t]=1,P[t]=c,S[t]=g(),i[t]=g()}});const b=new ce;return b.setAttribute("position",new p(new Float32Array(s*3),3)),b.setAttribute("aA",new p(d,1)),b.setAttribute("aB",new p(z,1)),b.setAttribute("aOffset",new p(n,3)),b.setAttribute("aKind",new p(a,1)),b.setAttribute("aEdge",new p(P,1)),b.setAttribute("aPhase",new p(S,1)),b.setAttribute("aSeed",new p(i,1)),b}function Be(){const s=[],d=[],z=[],n=[];X.forEach(([P,S],i)=>{for(let x=0;x<48;x++)s.push(P,P),d.push(S,S),z.push(x/48,(x+1)/48),n.push(i,i)});const a=new ce;return a.setAttribute("position",new p(new Float32Array(s.length*3),3)),a.setAttribute("aA",new p(new Float32Array(s),1)),a.setAttribute("aB",new p(new Float32Array(d),1)),a.setAttribute("aT",new p(new Float32Array(z),1)),a.setAttribute("aEdge",new p(new Float32Array(n),1)),a}function Te(r,s){const d=new ge({canvas:r,antialias:!0,alpha:!0,powerPreference:"high-performance"});d.setClearColor(0,0);const z=new be,n=new we(30,1,.1,50),a=new C,P=B.map((e,o)=>new C(...$(o,0))),S={uBone:{value:new q(15460060)},uSignal:{value:new q(16735002)},uSoft:{value:new q(16749670)}},i={uTime:{value:0},uProgress:{value:0},uLiteracy:{value:0},uNodes:{value:P},uPixelRatio:{value:1},uSize:{value:15},...S},x=new ne({vertexShader:Ee,fragmentShader:Me,uniforms:i,transparent:!0,depthWrite:!1,blending:ye}),g=new ne({vertexShader:ze,fragmentShader:Fe,uniforms:{uProgress:i.uProgress,uNodes:i.uNodes,...S},transparent:!0,depthWrite:!1}),O=ke(),t=Be(),b=new xe(O,x);b.frustumCulled=!1;const v=new Ae(t,g);v.frustumCulled=!1,z.add(v,b);let w=0,c=0,u=0,l=5.4,y=!1,m=!0,A=0,T=performance.now();const M=new C,L=P.map(()=>({x:0,y:0,visible:!1}));function D(){const e=r.clientWidth,o=r.clientHeight;if(!e||!o)return;const f=Math.min(window.devicePixelRatio||1,1.75);d.setPixelRatio(f),d.setSize(e,o,!1),n.aspect=e/o,n.updateProjectionMatrix(),i.uPixelRatio.value=f,i.uSize.value=e<700?12:14;const h=n.aspect>1.3,E=Math.tan(n.fov/2*Math.PI/180);l=h?8.8:Math.max(8.4,2.9/(E*n.aspect)),a.set(h?-1.25:0,h?.3:-.4*l*E,0),h&&de(s.area?.()??null,e,o,E),y||W()}const fe=B.flatMap((e,o)=>{const f=e.kind==="team"?.32:.26,h=e.kind==="team"?.4:.34;return[$(o,0),$(o,1)].flatMap(([E,F,k])=>[{p:new C(E-f,F-f,k),pad:!1},{p:new C(E+f,F+f,k),pad:!1},{p:new C(E,F+h,k),pad:!0}])});function de(e,o,f,h){if(!(!e||e.right-e.left<320||e.bottom-e.top<260))for(let E=0;E<3;E++){Y();let F=1/0,k=-1/0,G=1/0,I=-1/0;for(const{p:pe,pad:R}of fe){M.copy(pe).project(n);const te=(M.x+1)/2*o,oe=(1-M.y)/2*f;F=Math.min(F,te-(R?N.left:0)),k=Math.max(k,te+(R?N.right:0)),G=Math.min(G,oe-(R?N.top:0)),I=Math.max(I,oe+(R?N.bottom:0))}const V=Math.min((e.right-e.left)/(k-F),(e.bottom-e.top)/(I-G),l/7);l/=V;const me=o/2+((F+k)/2-o/2)*V,he=f/2+((G+I)/2-f/2)*V,ee=f/(2*l*h);a.x+=(me-(e.left+e.right)/2)/ee,a.y-=(he-(e.top+e.bottom)/2)/ee}}function Y(){n.position.set(a.x+l*Math.cos(.16)*Math.sin(.12),a.y+l*Math.sin(.16),a.z+l*Math.cos(.16)*Math.cos(.12)),n.lookAt(a),n.updateMatrixWorld()}function ve(){const e=r.clientWidth,o=r.clientHeight;P.forEach((f,h)=>{M.copy(f),M.y+=B[h].kind==="team"?.4:.34,M.project(n),L[h].x=(M.x+1)/2*e,L[h].y=(1-M.y)/2*o,L[h].visible=M.z<1})}function W(){i.uProgress.value=c,i.uLiteracy.value=Pe(c),P.forEach((e,o)=>e.set(...$(o,c))),i.uTime.value=u,Y(),d.render(z,n),ve(),s.onFrame?.({progress:c,labels:L})}function H(e){const o=Math.min((e-T)/1e3,.05);T=e,u+=o,c+=(w-c)*Math.min(1,o*5),W(),A=requestAnimationFrame(H)}function j(){y||!s.animate||!m||document.hidden||(y=!0,T=performance.now(),A=requestAnimationFrame(H))}function _(){y=!1,cancelAnimationFrame(A)}const U=()=>document.hidden?_():j(),J=e=>{e.preventDefault(),_()},Q=new ResizeObserver(D);Q.observe(r);const Z=new IntersectionObserver(([e])=>{m=e.isIntersecting,m?j():_()});return Z.observe(r),document.addEventListener("visibilitychange",U),r.addEventListener("webglcontextlost",J),s.animate||(u=3),D(),j(),document.fonts?.ready.then(D),{setProgress(e){w=e,s.animate||(c=e,W())},destroy(){_(),Q.disconnect(),Z.disconnect(),document.removeEventListener("visibilitychange",U),r.removeEventListener("webglcontextlost",J),O.dispose(),t.dispose(),x.dispose(),g.dispose(),d.dispose()}}}export{Te as createOrgGraph};
