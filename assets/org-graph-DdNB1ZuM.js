import{W as ce,S as le,P as ue,V as $,C as N,a as U,A as de,b as fe,L as ve,B as ne,c as v,d as J}from"./three-C4r9KI1X.js";import{N as C,n as Q,E as W,l as me,a as Z,b as ee,c as he}from"./main-C1bhpdkP.js";const te=760,D=14,oe=280,ae=`
  uniform vec3 uNodes[${C.length}];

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
`,re=s=>`smoothstep(${Z.toFixed(3)} + ${s} * ${ee.toFixed(3)},
  ${(Z+he).toFixed(3)} + ${s} * ${ee.toFixed(3)}, uProgress)`,pe=`
  uniform float uTime;
  uniform float uProgress;
  uniform float uLiteracy;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform vec3 uBone;
  uniform vec3 uSignal;
  uniform vec3 uSoft;
  ${ae}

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
      float on = ${re("aEdge")};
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
`,we=`
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float alpha = smoothstep(0.5, 0.12, r) * vAlpha;
    gl_FragColor = vec4(vColor, alpha);
  }
`,ge=`
  uniform float uProgress;
  ${ae}
  attribute float aA;
  attribute float aB;
  attribute float aT;
  attribute float aEdge;
  varying float vOn;
  void main() {
    vOn = ${re("aEdge")};
    vec3 a = node(aA);
    vec3 b = node(aB);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(curve(a, ctrl(a, b), b, aT), 1.0);
  }
`,be=`
  uniform vec3 uBone;
  uniform vec3 uSignal;
  varying float vOn;
  void main() {
    gl_FragColor = vec4(mix(uBone, uSignal, vOn * 0.6), 0.05 + 0.3 * vOn);
  }
`;function ye(){const s=C.filter(d=>d.kind==="team").length,o=s*te+(C.length-s)*12*D+W.length*oe,u=new Float32Array(o),E=new Float32Array(o),n=new Float32Array(o*3),a=new Float32Array(o),A=new Float32Array(o),P=new Float32Array(o),i=new Float32Array(o);let b=11;const m=()=>(b=b*16807%2147483647,(b-1)/2147483646),B=()=>{const d=m()*2-1,p=m()*Math.PI*2,r=Math.sqrt(1-d*d);return[r*Math.cos(p),d,r*Math.sin(p)]};let t=0;C.forEach((d,p)=>{if(d.kind==="team")for(let r=0;r<te;r++,t++){const[c,y,w]=B(),f=.27*(.25+.75*Math.pow(m(),.45));u[t]=p,n.set([c*f,y*f*.85,w*f],t*3),a[t]=0,P[t]=m(),i[t]=m()}else for(let c=0;c<3;c++)for(const y of[-.17,.17])for(const w of[-.17,.17])for(let f=0;f<D;f++,t++){const x=f/(D-1)*2*.17-.17,O=c===0?[x,y,w]:c===1?[y,x,w]:[y,w,x];u[t]=p,n.set(O,t*3),a[t]=2,P[t]=p*1.7,i[t]=m()}}),W.forEach(([d,p],r)=>{for(let c=0;c<oe;c++,t++){[u[t],E[t]]=c%2?[d,p]:[p,d];const[y,w,f]=B(),x=.1*Math.sqrt(m());n.set([y*x,w*x,f*x],t*3),a[t]=1,A[t]=r,P[t]=m(),i[t]=m()}});const h=new ne;return h.setAttribute("position",new v(new Float32Array(o*3),3)),h.setAttribute("aA",new v(u,1)),h.setAttribute("aB",new v(E,1)),h.setAttribute("aOffset",new v(n,3)),h.setAttribute("aKind",new v(a,1)),h.setAttribute("aEdge",new v(A,1)),h.setAttribute("aPhase",new v(P,1)),h.setAttribute("aSeed",new v(i,1)),h}function xe(){const o=[],u=[],E=[],n=[];W.forEach(([A,P],i)=>{for(let b=0;b<48;b++)o.push(A,A),u.push(P,P),E.push(b/48,(b+1)/48),n.push(i,i)});const a=new ne;return a.setAttribute("position",new v(new Float32Array(o.length*3),3)),a.setAttribute("aA",new v(new Float32Array(o),1)),a.setAttribute("aB",new v(new Float32Array(u),1)),a.setAttribute("aT",new v(new Float32Array(E),1)),a.setAttribute("aEdge",new v(new Float32Array(n),1)),a}function Ee(s,o){const u=new ce({canvas:s,antialias:!0,alpha:!0,powerPreference:"high-performance"});u.setClearColor(0,0);const E=new le,n=new ue(30,1,.1,50),a=new $,A=C.map((e,l)=>new $(...Q(l,0))),P={uBone:{value:new N(15460060)},uSignal:{value:new N(16735002)},uSoft:{value:new N(16749670)}},i={uTime:{value:0},uProgress:{value:0},uLiteracy:{value:0},uNodes:{value:A},uPixelRatio:{value:1},uSize:{value:15},...P},b=new U({vertexShader:pe,fragmentShader:we,uniforms:i,transparent:!0,depthWrite:!1,blending:de}),m=new U({vertexShader:ge,fragmentShader:be,uniforms:{uProgress:i.uProgress,uNodes:i.uNodes,...P},transparent:!0,depthWrite:!1}),B=ye(),t=xe(),h=new fe(B,b);h.frustumCulled=!1;const d=new ve(t,m);d.frustumCulled=!1,E.add(d,h);let p=0,r=0,c=0,y=5.4,w=!1,f=!0,x=0,O=performance.now();const L=new J,M=new J,z=new $,k=A.map(()=>({x:0,y:0,visible:!1}));function I(){const e=s.clientWidth,l=s.clientHeight;if(!e||!l)return;const S=Math.min(window.devicePixelRatio||1,1.75);u.setPixelRatio(S),u.setSize(e,l,!1),n.aspect=e/l,n.updateProjectionMatrix(),i.uPixelRatio.value=S,i.uSize.value=e<700?12:14;const g=n.aspect>1.3,F=Math.tan(n.fov/2*Math.PI/180);y=g?8.4:Math.max(8,2.9/(F*n.aspect)),a.set(g?-1.25:0,g?.02:-.45*y*F,0),w||G()}function se(){const e=r,S=(o.animate?Math.sin(c*.12)*.28:.12)+M.x*.14,g=.2-.08*e+M.y*.07,F=y*(1-.05*e);n.position.set(a.x+F*Math.cos(g)*Math.sin(S),a.y+F*Math.sin(g),a.z+F*Math.cos(g)*Math.cos(S));const R=Math.min(1,e/.22),X=.45*(1-R*R*(3-2*R));n.position.y+=X,n.lookAt(a.x,a.y+X,a.z),n.updateMatrixWorld()}function ie(){const e=s.clientWidth,l=s.clientHeight;A.forEach((S,g)=>{z.copy(S),z.y+=C[g].kind==="team"?.4:.34,z.project(n),k[g].x=(z.x+1)/2*e,k[g].y=(1-z.y)/2*l,k[g].visible=z.z<1})}function G(){i.uProgress.value=r,i.uLiteracy.value=me(r),A.forEach((e,l)=>e.set(...Q(l,r))),i.uTime.value=c,se(),u.render(E,n),ie(),o.onFrame?.({progress:r,labels:k})}function V(e){const l=Math.min((e-O)/1e3,.05);O=e,c+=l,r+=(p-r)*Math.min(1,l*5),M.x+=(L.x-M.x)*Math.min(1,l*2),M.y+=(L.y-M.y)*Math.min(1,l*2),G(),x=requestAnimationFrame(V)}function _(){w||!o.animate||!f||document.hidden||(w=!0,O=performance.now(),x=requestAnimationFrame(V))}function T(){w=!1,cancelAnimationFrame(x)}const j=e=>{e.pointerType!=="touch"&&L.set(e.clientX/window.innerWidth*2-1,-(e.clientY/window.innerHeight*2-1))},q=()=>document.hidden?T():_(),K=e=>{e.preventDefault(),T()},Y=new ResizeObserver(I);Y.observe(s);const H=new IntersectionObserver(([e])=>{f=e.isIntersecting,f?_():T()});return H.observe(s),o.animate&&window.addEventListener("pointermove",j,{passive:!0}),document.addEventListener("visibilitychange",q),s.addEventListener("webglcontextlost",K),o.animate||(c=3),I(),_(),{setProgress(e){p=e,o.animate||(r=e,G())},destroy(){T(),Y.disconnect(),H.disconnect(),window.removeEventListener("pointermove",j),document.removeEventListener("visibilitychange",q),s.removeEventListener("webglcontextlost",K),B.dispose(),t.dispose(),b.dispose(),m.dispose(),u.dispose()}}}export{Ee as createOrgGraph};
