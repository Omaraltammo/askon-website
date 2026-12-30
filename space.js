"use strict";
/* The space around the Earth on the projects page, built from the brand itself and lit like real objects:
   the A of the logo with its fuchsia ball, the triangle, and the dot as planets and stars. Plain WebGL, no library.
   ASKON.space(canvas, map) returns null when the machine cannot draw it well; projects.js then keeps the flat globe. */
ASKON.space = function (cv, M) {
  var force = /[?&]gl\b/.test(location.search), gl = null;
  try { gl = cv.getContext("webgl", { alpha: false, antialias: true, depth: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: !force }); } catch (e) {}
  if (!gl) return null;
  var V = "attribute vec2 p;void main(){gl_Position=vec4(p,.999,1.);}";
  var NOISE = "float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p,float w){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h(vec2(mod(i.x,w),mod(i.y,w))),b=h(vec2(mod(i.x+1.,w),mod(i.y,w))),c=h(vec2(mod(i.x,w),mod(i.y+1.,w))),d=h(vec2(mod(i.x+1.,w),mod(i.y+1.,w)));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}float fb(vec2 p,float w){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*vn(p,w);p*=2.;w*=2.;a*=.5;}return s;}";
  var FN = "precision highp float;uniform vec2 res;" + NOISE + "void main(){vec2 u=gl_FragCoord.xy/res;gl_FragColor=vec4(fb(u*4.,4.),fb(u*8.+3.,8.),fb(u*3.+vec2(fb(u*4.,4.)*2.,1.),3.),fb(u*16.+7.,16.));}";
  /* everything that is far away, the planets, and the Earth */
  var FS = "precision highp float;uniform vec2 res,look,sky,fr;uniform float t,pr,small;uniform vec3 earth,sun;uniform mat3 rot;uniform sampler2D land,nz;uniform vec4 comet;" +
    "float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}" +
    "float tri(vec2 p,float r){float k=1.7320508;p.x=abs(p.x)-r;p.y=p.y+r/k;if(p.x+k*p.y>0.)p=vec2(p.x-k*p.y,-k*p.x-p.y)/2.;p.x-=clamp(p.x,-2.*r,0.);return -length(p)*sign(p.y);}" +
    "vec3 stars(vec2 q,float cell,float dens,float s0){vec2 g=floor(q/cell),f=fract(q/cell)-.5;float a=h(g+s0),b=h(g+s0+17.3),c=h(g+s0+41.7);if(a>dens)return vec3(0.);vec2 o=(vec2(b,c)-.5)*.62;vec2 d=(f-o)*cell;float sz=.55+1.5*pow(h(g+s0+5.1),5.);float tw=.62+.38*sin(t*(.6+b*1.8)+c*40.);vec3 col=mix(vec3(.86,.89,1.),vec3(1.,.93,.84),b);" +
    "if(c>.9){float an=b*6.28+t*.12*(a-.2)*8.;d=mat2(cos(an),-sin(an),sin(an),cos(an))*d;float e=tri(d,sz*1.9+1.4);col=b>.5?vec3(.97,.82,.5):vec3(.95,.33,.68);return col*(smoothstep(.9,-.5,e)*.9+.10*exp(-max(e,0.)*.35))*tw;}" +
    "float l=length(d);return col*(smoothstep(sz+.6,sz-.4,l)+.22*exp(-l*l/(sz*sz*9.)))*tw;}" +
    "vec4 planet(vec2 p,vec3 c,vec3 ca,vec3 cb,float bands,float gloss,float sp){vec2 q=(p-c.xy)/c.z;float d=dot(q,q);if(d>2.2)return vec4(0.);float l=sqrt(d);float px=1.5/c.z;if(d<1.){vec3 n=vec3(q,sqrt(1.-d));float tl=.35;vec3 m=vec3(n.x,cos(tl)*n.y-sin(tl)*n.z,sin(tl)*n.y+cos(tl)*n.z);vec2 uv=vec2(atan(m.x,m.z)/6.2832+t*sp,asin(clamp(m.y,-1.,1.))/3.1416+.5);vec4 w=texture2D(nz,uv*vec2(1.,.5));float b=mix(w.r,texture2D(nz,vec2(uv.x*.5+w.g*.05,uv.y*bands)).b,step(1.5,bands));vec3 a=mix(ca,cb,smoothstep(.25,.75,b));" +
    "vec3 nn=normalize(n+vec3(w.a-.5,w.g-.5,0.)*.22*(1.-gloss));float df=max(dot(nn,sun),0.);float wrap=smoothstep(-.12,.9,dot(n,sun));vec3 hv=normalize(sun+vec3(0.,0.,1.));float spc=pow(max(dot(n,hv),0.),mix(18.,90.,gloss))*mix(.10,.85,gloss);float rim=pow(1.-n.z,3.);vec3 o=a*(.018+1.12*wrap*mix(.72,1.,df))+spc+ca*rim*.55*smoothstep(-.35,.7,dot(n,sun));return vec4(o,smoothstep(1.,1.-px,l));}" +
    "float gw=exp(-(l-1.)*9.)*.34*smoothstep(-.7,.9,dot(normalize(vec3(q,.2)),sun));return vec4(ca*gw,-1.);}" +
    "void put(inout vec3 c,vec4 o){if(o.a<0.)c+=o.rgb;else c=mix(c,o.rgb,o.a);}" +
    "void main(){vec2 p=gl_FragCoord.xy/pr;vec2 R=res/pr;vec2 u=p/R.y;vec3 col=vec3(.010,.010,.020);" +
    "vec2 nq=u*.42+sky*.00016+look*.012;vec4 n1=texture2D(nz,nq+vec2(t*.0009,0.)),n2=texture2D(nz,nq*1.9+vec2(.37,-t*.0013));float a=smoothstep(.40,.74,n1.b*.62+n2.r*.45),b=smoothstep(.42,.80,n1.r*.6+n2.b*.5);" +
    "col+=vec3(.21,.034,.150)*a*a*1.5+vec3(.045,.046,.185)*b*1.7;col*=.72+.5*n2.a;" +
    "col+=stars(p+sky*.18+look*5.,23.,.30,1.)*.42;col+=stars(p+sky*.34+look*12.,47.,.34,9.)*.72;col+=stars(p+sky*.62+look*24.,118.,.42,23.);" +
    "if(comet.w>0.){vec2 d=normalize(vec2(-.86,-.5));vec2 q=p-comet.xy;float al=dot(q,-d),ac=abs(dot(q,vec2(-d.y,d.x)));float ap=max(al,0.);float tail=step(0.,al)*exp(-ap/90.)*exp(-ac*ac/(1.2+ap*.02));col+=vec3(1.,.52,.8)*tail*comet.w*.8;col=mix(col,vec3(.93,.25,.62)*1.1,smoothstep(4.2,2.8,length(q))*comet.w);}" +
    "vec2 o1=look*34.+sky*.5,o2=look*20.+sky*.3;float k=small>.5?.55:1.;" +
    "put(col,planet(p,vec3(fr.x+fr.y*.925+o2.x,R.y*.875+o2.y,26.*k),vec3(.36,.33,.78),vec3(.62,.60,.96),3.,.15,.010));" +
    "put(col,planet(p,vec3(fr.x+fr.y*.085+o1.x,R.y*.80+o1.y,62.*k),vec3(.72,.10,.45),vec3(.93,.24,.62),1.,.92,.006));" +
    "put(col,planet(p,vec3(fr.x+fr.y*.205+o1.x*1.2,R.y*.70+o1.y*1.2,9.*k),vec3(.86,.68,.36),vec3(1.,.86,.55),1.,.2,.02));" +
    /* the Earth */
    "vec2 q=(p-earth.xy)/earth.z;float d=dot(q,q),l=sqrt(d);float px=1.4/earth.z;float lit=dot(normalize(vec3(q,.35)),sun);" +
    "float gl=exp(-max(l-1.,0.)*13.)*smoothstep(-.5,.9,lit);col+=vec3(.30,.36,1.)*gl*.62+vec3(.75,.28,.85)*exp(-max(l-1.,0.)*34.)*smoothstep(-.35,.9,lit)*.42;" +
    "if(d<1.){vec3 n=vec3(q,sqrt(1.-d));vec3 m=rot*n;float la=asin(clamp(m.y,-1.,1.));vec2 uv=vec2(atan(m.x,m.z)/6.2832+.5,la/3.1416+.5);vec3 L=texture2D(land,uv).rgb;float ld=smoothstep(.35,.65,L.r);" +
    "vec2 tu=uv*vec2(2.,1.);vec4 w=texture2D(nz,tu*2.),w2=texture2D(nz,tu*6.);float e=1./512.;float hx=texture2D(nz,tu*3.+vec2(e,0.)).a-texture2D(nz,tu*3.-vec2(e,0.)).a,hy=texture2D(nz,tu*3.+vec2(0.,e)).a-texture2D(nz,tu*3.-vec2(0.,e)).a;vec3 nn=normalize(n-vec3(hx,hy,0.)*3.2*ld);" +
    "float dry=smoothstep(.34,.62,w.r+.30*(1.-smoothstep(.12,.62,abs(abs(la)-.42))));vec3 lc=mix(vec3(.13,.14,.23),vec3(.44,.36,.38),dry);lc*=.70+.62*w2.g;float pol=abs(la)+(w.g-.5)*.16*smoothstep(1.5,1.2,abs(la));float ice=smoothstep(1.16,1.30,pol);lc=mix(lc,vec3(.70,.73,.86),ice);" +
    "float shore=smoothstep(.02,.45,L.r)*(1.-ld);vec3 oc=mix(vec3(.018,.030,.105),vec3(.045,.085,.24),w.b)+vec3(.03,.09,.20)*shore;oc=mix(oc,vec3(.52,.57,.74),smoothstep(1.33,1.42,pol)*.8);vec3 al=mix(oc,lc,ld);" +
    "float nl=dot(nn,sun),day=smoothstep(-.10,.32,dot(n,sun));vec3 hv=normalize(sun+vec3(0.,0.,1.));float sp=pow(max(dot(n,hv),0.),46.)*(1.-ld)*.55+pow(max(dot(n,hv),0.),9.)*(1.-ld)*.07;" +
    "vec3 g=al*(max(nl,0.)*1.5+.09)*day+vec3(.75,.80,1.)*sp*day;" +
    "float cl=smoothstep(.50,.80,texture2D(nz,uv*vec2(2.,1.)+vec2(t*.0011,0.)).b*.62+texture2D(nz,uv*vec2(5.,2.5)-vec2(t*.0016,0.)).r*.46)*.30;g=mix(g,vec3(.86,.87,.97)*(max(dot(n,sun),0.)*1.15+.02),cl*day);" +
    "g+=vec3(1.,.74,.36)*L.g*(1.-day)*1.5*ld+al*.035;" +
    "float fr=pow(1.-n.z,2.6);g+=vec3(.28,.36,1.)*fr*.85*smoothstep(-.35,.8,dot(n,sun))+vec3(.62,.22,.72)*fr*fr*.5*smoothstep(-.2,.8,dot(n,sun));" +
    "col=mix(col,g,smoothstep(1.,1.-px,l));}" +
    "col+=(h(p+fract(t))-.5)*.012;col=col/(1.+col*.18);gl_FragColor=vec4(pow(max(col,0.),vec3(.86)),1.);}";
  /* the solid shapes */
  var VM = "attribute vec3 p,n;uniform vec2 R;uniform vec3 at;uniform float s;uniform mat3 r;varying vec3 N,P;void main(){vec3 q=r*(p*s);float k=1./(1.-q.z*.0011);N=r*n;P=q;vec2 c=(at.xy+q.xy*k)/R*2.-1.;gl_Position=vec4(c,at.z-q.z*.0007,1.);}";
  var FM = "precision highp float;varying vec3 N,P;uniform vec3 col,sun;uniform float gloss;void main(){vec3 n=normalize(N);vec3 v=vec3(0.,0.,1.);if(n.z<0.)n.z=abs(n.z)*.2;float d=max(dot(n,sun),0.);vec3 h=normalize(sun+v);float sp=pow(max(dot(n,h),0.),mix(22.,80.,gloss));vec3 rf=reflect(-v,n);float env=smoothstep(.1,1.,rf.y*.6+.4)*.5+smoothstep(.6,1.,dot(rf,normalize(vec3(.8,.1,.5))))*.6;float fr=pow(1.-max(n.z,0.),3.);vec3 c=col*(.055+d*1.08)+vec3(1.)*sp*mix(.18,.75,gloss)+mix(col,vec3(.5,.45,1.),.5)*env*mix(.06,.26,gloss)+vec3(.75,.25,.65)*fr*.30;c=c/(1.+c*.18);gl_FragColor=vec4(pow(c,vec3(.86)),1.);}";
  function prog(v, f) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (a) { var s = gl.createShader(a[0]); gl.shaderSource(s, a[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { if (window.console && force) console.error(gl.getShaderInfoLog(s)); p.bad = true; } gl.attachShader(p, s); }); gl.linkProgram(p); if (p.bad || !gl.getProgramParameter(p, gl.LINK_STATUS)) return null; p.u = {}; for (var i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { var nm = gl.getActiveUniform(p, i).name; p.u[nm] = gl.getUniformLocation(p, nm); } return p; }
  var pn = prog(V, FN), ps = prog(V, FS), pm = prog(VM, FM); if (!pn || !ps || !pm) return null;
  function buf(a) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); return b; }
  var quad = buf([-1, -1, 3, -1, -1, 3]);
  function full(p) { gl.bindBuffer(gl.ARRAY_BUFFER, quad); var l = gl.getAttribLocation(p, "p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function tex(unit, rep) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); return t; }

  /* one sheet of clouds and dust, made once and used by everything */
  var tn = tex(0, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 512, 512, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  (function () { var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tn, 0); gl.viewport(0, 0, 512, 512); gl.useProgram(pn); gl.uniform2f(pn.u.res, 512, 512); full(pn); gl.bindFramebuffer(gl.FRAMEBUFFER, null); })();
  /* land in red, the lights of the cities in green */
  (function () {
    var c = document.createElement("canvas"), g = c.getContext("2d"), w = c.width = 2048, h = c.height = 1024; g.fillStyle = "#000"; g.fillRect(0, 0, w, h); g.fillStyle = "#f00"; g.strokeStyle = "rgba(255,0,0,.35)"; g.lineWidth = 5; g.lineJoin = "round";
    M.w.concat(M.s).forEach(function (r) { var x = 0, y = 0, P = [], cut = 0; for (var i = 0; i < r.length; i += 2) { var dx = r[i]; if (i && Math.abs(dx) > 1800) { cut += dx > 0 ? -3600 : 3600; } x += dx; y += r[i + 1]; P.push([x + cut, y]); }      // land that crosses the date line is drawn once on each edge
      (P.some(function (p) { return p[0] > 1800 || p[0] < -1800; }) ? [-3600, 0, 3600] : [0]).forEach(function (o) { g.beginPath(); P.forEach(function (p) { g.lineTo(((p[0] + o) / 3600 + 0.5) * w, (0.5 - p[1] / 1800) * h); }); g.closePath(); g.fill(); g.stroke(); g.fill(); }); });
    g.globalCompositeOperation = "lighter"; for (var i = 0; i < M.ct.length; i += 2) { var x = (M.ct[i] / 3600 + 0.5) * w, y = (0.5 - M.ct[i + 1] / 1800) * h, r = i < 500 ? 3.4 : i < 1800 ? 2.4 : 1.7; g.fillStyle = "rgba(0,255,0,.25)"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "rgba(0,255,0,.8)"; g.beginPath(); g.arc(x, y, r * 0.42, 0, 7); g.fill(); }
    tex(1, true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  })();

  /* solids: a flat shape given thickness and a chamfered edge */
  function solid(pt, H, B) {
    var o = [], n = pt.length, A = 0, i; for (i = 0; i < n; i++) { var q = pt[(i + 1) % n]; A += pt[i][0] * q[1] - q[0] * pt[i][1]; } if (A < 0) pt = pt.slice().reverse();
    var E = pt.map(function (a, i) { var b = pt[(i + 1) % n], x = b[0] - a[0], y = b[1] - a[1], l = Math.sqrt(x * x + y * y); return [y / l, -x / l]; }), inn = pt.map(function (a, i) { var e = E[(i + n - 1) % n], f = E[i], d = 1 + e[0] * f[0] + e[1] * f[1]; return [a[0] - (e[0] + f[0]) / d * B, a[1] - (e[1] + f[1]) / d * B]; });
    function v(p, z, m) { o.push(p[0], p[1], z, m[0], m[1], m[2]); } function face(a, b, c, d, m) { [a, b, c, a, c, d].forEach(function (k) { v(k, k[2], m); }); }
    var ix = pt.map(function (_, i) { return i; }), T = [], guard = 0; function cr(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
    while (ix.length > 2 && guard++ < 60) for (i = 0; i < ix.length; i++) { var a = inn[ix[(i + ix.length - 1) % ix.length]], b = inn[ix[i]], c = inn[ix[(i + 1) % ix.length]]; if (cr(a, b, c) <= 0) continue; if (ix.some(function (k) { var p = inn[k]; return p !== a && p !== b && p !== c && cr(a, b, p) >= 0 && cr(b, c, p) >= 0 && cr(c, a, p) >= 0; })) continue; T.push([a, b, c]); ix.splice(i, 1); break; }
    T.forEach(function (t) { t.forEach(function (p) { v(p, H, [0, 0, 1]); }); [t[0], t[2], t[1]].forEach(function (p) { v(p, -H, [0, 0, -1]); }); });
    pt.forEach(function (a, i) { var j = (i + 1) % n, b = pt[j], e = E[i], s = Math.SQRT1_2, z = H - B; face([a[0], a[1], z], [b[0], b[1], z], [inn[j][0], inn[j][1], H], [inn[i][0], inn[i][1], H], [e[0] * s, e[1] * s, s]); face([a[0], a[1], -z], [b[0], b[1], -z], [b[0], b[1], z], [a[0], a[1], z], [e[0], e[1], 0]); face([inn[i][0], inn[i][1], -H], [inn[j][0], inn[j][1], -H], [b[0], b[1], -z], [a[0], a[1], -z], [e[0] * s, e[1] * s, -s]); });
    return { b: buf(o), n: o.length / 6 };
  }
  function ballOf(x, y, r) { var o = [], N = 26, i, j; function v(a, b) { var n = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; o.push(x + n[0] * r, y + n[1] * r, n[2] * r, n[0], n[1], n[2]); } for (i = 0; i < N; i++) for (j = 0; j < N * 2; j++) { var a = i / N * Math.PI, c = (i + 1) / N * Math.PI, b = j / N * Math.PI, d = (j + 1) / N * Math.PI; v(a, b); v(c, b); v(c, d); v(a, b); v(c, d); v(a, d); } return { b: buf(o), n: o.length / 6 }; }
  var K = 1 / 633, mk = [[1091, 170], [1238, 427], [900, 1012], [1577, 1012], [1724, 1267], [458, 1267]].map(function (p) { return [(p[0] - 1091) * K, (790 - p[1]) * K]; });
  var MARK = solid(mk, 0.15, 0.035), BALL = ballOf((1280 - 1091) * K, (790 - 818) * K, 148 * K), TRI = solid([[0, 1], [0.92, -0.62], [-0.92, -0.62]], 0.17, 0.06);
  var PAPER = [0.93, 0.91, 0.93], INK2 = [0.20, 0.12, 0.27], FU = [0.72, 0.09, 0.44], GOLD = [0.88, 0.68, 0.34], IND = [0.33, 0.29, 0.70];
  /* x, y in parts of the stage, size, depth (0 far .. 1 near), kind, colour */
  var O = [[0.115, 0.70, 66, 0.75, 1, PAPER], [0.27, 0.93, 17, 0.45, 0, FU], [0.05, 0.44, 22, 0.7, 0, IND], [0.72, 0.93, 13, 0.3, 0, GOLD], [0.80, 0.80, 9, 0.2, 0, PAPER], [0.93, 0.60, 21, 0.6, 0, INK2], [0.88, 0.17, 38, 0.85, 0, FU], [0.76, 0.07, 12, 0.35, 0, IND], [0.30, 0.10, 10, 0.25, 0, GOLD], [0.955, 0.36, 9, 0.4, 0, PAPER], [0.20, 0.58, 8, 0.2, 0, PAPER], [0.50, 0.045, 7, 0.15, 0, FU], [0.42, 0.965, 8, 0.2, 0, PAPER]].map(function (a, i) { return { u: a[0], v: a[1], s: a[2], z: a[3], k: a[4], c: a[5], x: 0, y: 0, ox: 0, oy: 0, vx: 0, vy: 0, a: [i * 1.7, i * 2.3, i * 0.9], w: a[4] ? [0.10, 0.22, 0.03] : [0.12 + (i % 3) * 0.1, 0.16 + (i % 4) * 0.07, 0.08], hit: 0 }; });
  function mat(a) { var x = a[0], y = a[1], z = a[2], cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z); return [cy * cz, cx * sz + sx * sy * cz, sx * sz - cx * sy * cz, -cy * sz, cx * cz - sx * sy * sz, sx * cz + cx * sy * sz, sy, -sx * cy, cx * cy]; }
  var W = 1, H = 1, pr = 1, sun = [-0.52, 0.46, 0.72], time = 40, com = -4; (function () { var l = Math.sqrt(sun[0] * sun[0] + sun[1] * sun[1] + sun[2] * sun[2]); sun = sun.map(function (v) { return v / l; }); })();

  return {
    forced: force,
    size: function (w, h, d) { W = w; H = h; pr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); },
    /* e: {x, y, r, lo, la}, m: mouse {x, y, vx, vy, on}, sky: how far the globe was turned, in px */
    draw: function (dt, e, m, look, sky, w, small, x0) {
      time += dt / 1000; com += dt / 1000; if (com > 9) com = -Math.random() * 5; var i, o, P = w || W; x0 = x0 || 0;      // P: the part of the stage the bar leaves free
      gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.DEPTH_TEST); gl.useProgram(ps); var u = ps.u, cl = Math.cos(e.lo), sl = Math.sin(e.lo), ca = Math.cos(e.la), sa = Math.sin(e.la);
      gl.uniform2f(u.res, cv.width, cv.height); gl.uniform1f(u.pr, pr); gl.uniform1f(u.t, time); gl.uniform1f(u.small, small ? 1 : 0); gl.uniform2f(u.look, look[0], look[1]); gl.uniform2f(u.fr, x0, P); gl.uniform2f(u.sky, sky[0], sky[1]); gl.uniform3f(u.earth, e.x, H - e.y, e.r); gl.uniform3fv(u.sun, sun);
      gl.uniformMatrix3fv(u.rot, false, [cl, 0, -sl, -sl * sa, ca, -cl * sa, sl * ca, sa, cl * ca]); gl.uniform1i(u.nz, 0); gl.uniform1i(u.land, 1);
      var q = com / 1.5; gl.uniform4f(u.comet, x0 + P * (0.98 - 0.75 * q), H * (1.02 - 0.44 * q * P / H * 0.95), 0, com > 0 && q < 1.4 ? Math.min(1, q * 5) * Math.min(1, (1.4 - q) * 3) : 0); full(ps);
      gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(pm); u = pm.u; gl.uniform2f(u.R, W, H); gl.uniform3fv(u.sun, sun);
      for (i = 0; i < O.length; i++) { o = O[i]; if (small && (i === 5 || i === 10 || i === 4)) continue;
        var s = o.s * (small ? 0.5 : Math.min(1.25, H / 820)), bx = x0 + o.u * P + Math.sin(time * 0.07 + i * 2.1) * 9 + look[0] * (8 + o.z * 46) + sky[0] * o.z * 0.6, by = o.v * H + Math.cos(time * 0.06 + i) * 8 - look[1] * (8 + o.z * 46) - sky[1] * o.z * 0.6, f = dt / 1000;
        if (m.on) { var dx = bx + o.ox - m.x, dy = by + o.oy - m.y, d = Math.sqrt(dx * dx + dy * dy) || 1, near = Math.max(0, 1 - d / (150 + s)); o.vx += (dx / d) * near * near * 900 * f + m.vx * near * 1.6 * f * 60 * 0.12; o.vy += (dy / d) * near * near * 900 * f + m.vy * near * 1.6 * f * 60 * 0.12; o.hit = Math.min(3, o.hit + near * (Math.abs(m.vx) + Math.abs(m.vy)) * 0.012); }
        o.vx = (o.vx - o.ox * 7 * f) * Math.exp(-1.7 * f); o.vy = (o.vy - o.oy * 7 * f) * Math.exp(-1.7 * f); o.ox += o.vx * f; o.oy += o.vy * f; o.hit *= Math.exp(-0.7 * f);
        o.x = bx + o.ox; o.y = by + o.oy; var ex = o.x - e.x, ey = o.y - e.y, ed = Math.sqrt(ex * ex + ey * ey) || 1, min = e.r * 1.07 + s * 1.05; if (ed < min) { o.x = e.x + ex / ed * min; o.y = e.y + ey / ed * min; }      // nothing stands in front of the names
        for (var j = 0; j < 3; j++) o.a[j] += o.w[j] * f * (1 + o.hit * 7); var a = o.k ? [0.18 + Math.sin(o.a[0]) * 0.32 + o.hit * Math.sin(o.a[0] * 3) * 0.4, Math.sin(o.a[1]) * 0.75 + o.hit * Math.sin(o.a[1] * 2) * 0.8, Math.sin(o.a[2]) * 0.12] : o.a;
        gl.uniformMatrix3fv(u.r, false, mat(a)); gl.uniform3f(u.at, o.x, H - o.y, 0.5 - o.z * 0.4); gl.uniform1f(u.s, s); gl.uniform1f(u.gloss, o.k ? 0.35 : 0.5); gl.uniform3fv(u.col, o.c); mesh(o.k ? MARK : TRI); if (o.k) { gl.uniform1f(u.gloss, 1); gl.uniform3fv(u.col, FU); mesh(BALL); } }
    },
    poke: function (x, y) { var hit = false; O.forEach(function (o) { var dx = o.x - x, dy = o.y - y, d = Math.sqrt(dx * dx + dy * dy); if (d < o.s * 1.3 + 10) { hit = true; o.hit = 3; o.vx += dx / (d || 1) * 260 + 60; o.vy += dy / (d || 1) * 260 - 60; } }); return hit; }
  };
  function mesh(b) { gl.bindBuffer(gl.ARRAY_BUFFER, b.b); var p = gl.getAttribLocation(pm, "p"), n = gl.getAttribLocation(pm, "n"); gl.enableVertexAttribArray(p); gl.enableVertexAttribArray(n); gl.vertexAttribPointer(p, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(n, 3, gl.FLOAT, false, 24, 12); gl.drawArrays(gl.TRIANGLES, 0, b.n); }
};
