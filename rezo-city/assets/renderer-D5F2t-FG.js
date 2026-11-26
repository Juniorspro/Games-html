import{c as w}from"./vehicles-CPSsjQo0.js";import{$ as k,T as n}from"./util-B9FtGRYB.js";const b=k("c"),x=(()=>{try{const t=localStorage.getItem("rc_quality"),e=localStorage.getItem("rc_tier_eff");if(t&&t!=="auto")return t==="low";if(e)return e==="low"}catch{}return/Android|iPhone|iPad|Mobi/i.test(navigator.userAgent)})(),l={tex:new n.DataTexture(new Uint8Array([255,255,255,255]),1,1),rect:new n.Vector4(0,0,0,0),p:new n.Vector4(1,0,0,0)};l.tex.needsUpdate=!0;{const t=n.ShaderLib,e=n.ShaderChunk;for(const a of["standard","physical","lambert","phong","toon"])t[a]&&Object.assign(t[a].uniforms,{uBakeT:{value:[l.tex]},uBakeR:{value:[l.rect,l.p]}});e.lights_pars_begin+=`
uniform sampler2D uBakeT[1]; uniform vec4 uBakeR[2];
// characters (skinned rigs: vBakeDyn = 1 from skinning_vertex; R8's VAT crowd: #define BAKE_DYNAMIC) are never more than
// 35 % darker from the bake — the Rezonasaur's orange must stay readable in a shadow at night (owner: on-model)
float bakeDynCap(float v) {
  float dyn = vBakeDyn;
#ifdef BAKE_DYNAMIC
  dyn = 1.0;
#endif
  return mix(v, max(v, 0.65), clamp(dyn, 0.0, 1.0));
}
vec4 bakeSample(vec3 vp, vec3 vn, out vec3 wp, out vec3 wn) {
  mat3 iv = transpose(mat3(viewMatrix)); wn = iv * vn; wp = iv * (vp - viewMatrix[3].xyz);
  vec2 uv = (wp.xz + wn.xz * 0.45 - uBakeR[0].xy) * uBakeR[0].zw;
  if (uBakeR[1].w < 0.5 || any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) return vec4(-1.0);
  return texture2D(uBakeT[0], uv);
}
float bakeSun(vec3 vp, vec3 vn) {
  vec3 wp, wn; vec4 t = bakeSample(vp, vn, wp, wn); if (t.a < 0.0 || uBakeR[1].y <= 0.0) return 1.0;
  float k = uBakeR[1].x, s = mix(mix(t.r, t.g, clamp(k, 0.0, 1.0)), t.b, clamp(k - 1.0, 0.0, 1.0)) * 64.0 - 12.0;
  float y = wp.y + 0.2 + max(wn.y, 0.0) * 0.3;
  return bakeDynCap(mix(1.0, smoothstep(s - 0.7, s + 0.5, y), uBakeR[1].y));
}
float bakeAO(vec3 vp, vec3 vn) {
  vec3 wp, wn; vec4 t = bakeSample(vp, vn, wp, wn); if (t.a < 0.0) return 1.0;
  return bakeDynCap(mix(1.0, mix(t.a, 1.0, 0.45 * (1.0 - clamp(wn.y, 0.0, 1.0))), uBakeR[1].z));
}
`,e.common=`varying float vBakeDyn;
`+e.common,e.begin_vertex+=`
vBakeDyn = 0.0;`,e.skinning_vertex+=`
#ifdef USE_SKINNING
	vBakeDyn = 1.0;
#endif`;const r="getDirectionalLightInfo( directionalLight, geometry, directLight );";e.lights_fragment_begin.includes(r)?e.lights_fragment_begin=e.lights_fragment_begin.replace(r,r+`
		directLight.color *= bakeSun( geometry.position, geometry.normal );`):console.warn("[bake] three light chunk changed: baked sun shadows not installed"),e.lights_fragment_end+=`
reflectedLight.indirectDiffuse *= bakeAO( geometry.position, geometry.normal );
`}const f=new n.WebGLRenderer({canvas:b,antialias:!x});f.outputEncoding=n.sRGBEncoding;f.shadowMap.enabled=!0;f.shadowMap.type=n.PCFSoftShadowMap;const s=new n.Scene,u=w(+new URLSearchParams(location.search).get("far")||640,60,640),v=new n.PerspectiveCamera(60,1,.3,u);s.add(v);function y(t,e,r){const a=document.createElement("canvas");a.width=t,a.height=e,r(a.getContext("2d"),t,e);const i=new n.CanvasTexture(a);return i.encoding=n.sRGBEncoding,i}s.background=y(8,512,(t,e,r)=>{const a=t.createLinearGradient(0,0,0,r);[[0,"#24186a"],[.3,"#7b359c"],[.47,"#ff5e94"],[.58,"#ffb26b"],[1,"#ffd9a0"]].forEach(([i,d])=>a.addColorStop(i,d)),t.fillStyle=a,t.fillRect(0,0,e,r)});s.fog=new n.Fog(16752524,Math.min(140,u*.4),Math.min(560,u*.9));const B=new n.HemisphereLight(16762076,8215188,.85);s.add(B);const c=new n.DirectionalLight(16761996,1.05);c.castShadow=!0;c.shadow.mapSize.set(2048,2048);Object.assign(c.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:1,far:260});c.shadow.bias=-6e-4;s.add(c,c.target);function h(){f.setPixelRatio(Math.min(devicePixelRatio,2)),f.setSize(innerWidth,innerHeight,!1),v.aspect=innerWidth/innerHeight,v.updateProjectionMatrix()}addEventListener("resize",h);h();const D=(t,e)=>new n.MeshLambertMaterial(Object.assign({color:t},e)),L=(t,e)=>new n.MeshBasicMaterial(Object.assign({color:t},e)),S=new n.BoxGeometry(1,1,1);function R(t,e,r,a,i,d,m){const o=new n.Mesh(t,e);return o.position.set(r,a,i),(d||s).add(o),m&&(o.castShadow=!0),o}function A(t,e,r,a,i,d,m,o,p){const g=R(S,a,i,d,m,o,p);return g.scale.set(t,e,r),g}export{L as B,l as BAKE,D as M,u as VIEW_FAR,A as box,S as boxG,v as camera,b as canvas,y as canvasTex,B as hemi,R as mesh,f as renderer,h as resize,s as scene,c as sun};
