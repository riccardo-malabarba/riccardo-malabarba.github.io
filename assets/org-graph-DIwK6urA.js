import{W as oe,S as ae,P as ne,V as G,C as _,a as q,A as re,b as se,L as ie,B as J,c as m}from"./three-Cj9wbpvG.js";import{N as z,n as K,E as R,l as ce,a as Y,b as H,c as le}from"./main-BggP1Bk5.js";const X=760,L=14,U=280,Q=`
  uniform vec3 uNodes[${z.length}];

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
`,Z=r=>`smoothstep(${Y.toFixed(3)} + ${r} * ${H.toFixed(3)},
  ${(Y+le).toFixed(3)} + ${r} * ${H.toFixed(3)}, uProgress)`,ue=`
  uniform float uTime;
  uniform float uProgress;
  uniform float uLiteracy;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform vec3 uBone;
  uniform vec3 uSignal;
  uniform vec3 uSoft;
  ${Q}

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
      float on = ${Z("aEdge")};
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
`,fe=`
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float alpha = smoothstep(0.5, 0.12, r) * vAlpha;
    gl_FragColor = vec4(vColor, alpha);
  }
`,de=`
  uniform float uProgress;
  ${Q}
  attribute float aA;
  attribute float aB;
  attribute float aT;
  attribute float aEdge;
  varying float vOn;
  void main() {
    vOn = ${Z("aEdge")};
    vec3 a = node(aA);
    vec3 b = node(aB);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(curve(a, ctrl(a, b), b, aT), 1.0);
  }
`,ve=`
  uniform vec3 uBone;
  uniform vec3 uSignal;
  varying float vOn;
  void main() {
    gl_FragColor = vec4(mix(uBone, uSignal, vOn * 0.6), 0.05 + 0.3 * vOn);
  }
`;function me(){const r=z.filter(u=>u.kind==="team").length,a=r*X+(z.length-r)*12*L+R.length*U,l=new Float32Array(a),P=new Float32Array(a),o=new Float32Array(a*3),n=new Float32Array(a),A=new Float32Array(a),x=new Float32Array(a),s=new Float32Array(a);let b=11;const h=()=>(b=b*16807%2147483647,(b-1)/2147483646),M=()=>{const u=h()*2-1,g=h()*Math.PI*2,i=Math.sqrt(1-u*u);return[i*Math.cos(g),u,i*Math.sin(g)]};let e=0;z.forEach((u,g)=>{if(u.kind==="team")for(let i=0;i<X;i++,e++){const[c,f,w]=M(),d=.27*(.25+.75*Math.pow(h(),.45));l[e]=g,o.set([c*d,f*d*.85,w*d],e*3),n[e]=0,x[e]=h(),s[e]=h()}else for(let c=0;c<3;c++)for(const f of[-.17,.17])for(const w of[-.17,.17])for(let d=0;d<L;d++,e++){const y=d/(L-1)*2*.17-.17,F=c===0?[y,f,w]:c===1?[f,y,w]:[f,w,y];l[e]=g,o.set(F,e*3),n[e]=2,x[e]=g*1.7,s[e]=h()}}),R.forEach(([u,g],i)=>{for(let c=0;c<U;c++,e++){[l[e],P[e]]=c%2?[u,g]:[g,u];const[f,w,d]=M(),y=.1*Math.sqrt(h());o.set([f*y,w*y,d*y],e*3),n[e]=1,A[e]=i,x[e]=h(),s[e]=h()}});const p=new J;return p.setAttribute("position",new m(new Float32Array(a*3),3)),p.setAttribute("aA",new m(l,1)),p.setAttribute("aB",new m(P,1)),p.setAttribute("aOffset",new m(o,3)),p.setAttribute("aKind",new m(n,1)),p.setAttribute("aEdge",new m(A,1)),p.setAttribute("aPhase",new m(x,1)),p.setAttribute("aSeed",new m(s,1)),p}function he(){const a=[],l=[],P=[],o=[];R.forEach(([A,x],s)=>{for(let b=0;b<48;b++)a.push(A,A),l.push(x,x),P.push(b/48,(b+1)/48),o.push(s,s)});const n=new J;return n.setAttribute("position",new m(new Float32Array(a.length*3),3)),n.setAttribute("aA",new m(new Float32Array(a),1)),n.setAttribute("aB",new m(new Float32Array(l),1)),n.setAttribute("aT",new m(new Float32Array(P),1)),n.setAttribute("aEdge",new m(new Float32Array(o),1)),n}function we(r,a){const l=new oe({canvas:r,antialias:!0,alpha:!0,powerPreference:"high-performance"});l.setClearColor(0,0);const P=new ae,o=new ne(30,1,.1,50),n=new G,A=z.map((t,v)=>new G(...K(v,0))),x={uBone:{value:new _(15460060)},uSignal:{value:new _(16735002)},uSoft:{value:new _(16749670)}},s={uTime:{value:0},uProgress:{value:0},uLiteracy:{value:0},uNodes:{value:A},uPixelRatio:{value:1},uSize:{value:15},...x},b=new q({vertexShader:ue,fragmentShader:fe,uniforms:s,transparent:!0,depthWrite:!1,blending:re}),h=new q({vertexShader:de,fragmentShader:ve,uniforms:{uProgress:s.uProgress,uNodes:s.uNodes,...x},transparent:!0,depthWrite:!1}),M=me(),e=he(),p=new se(M,b);p.frustumCulled=!1;const u=new ie(e,h);u.frustumCulled=!1,P.add(u,p);let g=0,i=0,c=0,f=5.4,w=!1,d=!0,y=0,F=performance.now();const E=new G,C=A.map(()=>({x:0,y:0,visible:!1}));function $(){const t=r.clientWidth,v=r.clientHeight;if(!t||!v)return;const O=Math.min(window.devicePixelRatio||1,1.75);l.setPixelRatio(O),l.setSize(t,v,!1),o.aspect=t/v,o.updateProjectionMatrix(),s.uPixelRatio.value=O,s.uSize.value=t<700?12:14;const S=o.aspect>1.3,j=Math.tan(o.fov/2*Math.PI/180);f=S?8.8:Math.max(8.4,2.9/(j*o.aspect)),n.set(S?-1.25:0,S?.3:-.4*f*j,0),w||k()}function ee(){o.position.set(n.x+f*Math.cos(.16)*Math.sin(.12),n.y+f*Math.sin(.16),n.z+f*Math.cos(.16)*Math.cos(.12)),o.lookAt(n),o.updateMatrixWorld()}function te(){const t=r.clientWidth,v=r.clientHeight;A.forEach((O,S)=>{E.copy(O),E.y+=z[S].kind==="team"?.4:.34,E.project(o),C[S].x=(E.x+1)/2*t,C[S].y=(1-E.y)/2*v,C[S].visible=E.z<1})}function k(){s.uProgress.value=i,s.uLiteracy.value=ce(i),A.forEach((t,v)=>t.set(...K(v,i))),s.uTime.value=c,ee(),l.render(P,o),te(),a.onFrame?.({progress:i,labels:C})}function N(t){const v=Math.min((t-F)/1e3,.05);F=t,c+=v,i+=(g-i)*Math.min(1,v*5),k(),y=requestAnimationFrame(N)}function T(){w||!a.animate||!d||document.hidden||(w=!0,F=performance.now(),y=requestAnimationFrame(N))}function B(){w=!1,cancelAnimationFrame(y)}const D=()=>document.hidden?B():T(),I=t=>{t.preventDefault(),B()},W=new ResizeObserver($);W.observe(r);const V=new IntersectionObserver(([t])=>{d=t.isIntersecting,d?T():B()});return V.observe(r),document.addEventListener("visibilitychange",D),r.addEventListener("webglcontextlost",I),a.animate||(c=3),$(),T(),{setProgress(t){g=t,a.animate||(i=t,k())},destroy(){B(),W.disconnect(),V.disconnect(),document.removeEventListener("visibilitychange",D),r.removeEventListener("webglcontextlost",I),M.dispose(),e.dispose(),b.dispose(),h.dispose(),l.dispose()}}}export{we as createOrgGraph};
