'use strict';

(async () => {
  const host = document.querySelector('#car-scene');
  const stage = document.querySelector('#three-stage');
  const status = document.querySelector('#three-status');
  status.hidden = false;
  try {
    const THREE = await import('./vendor/three.module.js');
    build(THREE);
  } catch (error) {
    host.dataset.renderer = 'fallback';
    status.textContent = 'The 3D view could not start. The original illustration and all explanations remain available. Open the local HTTP preview and enable WebGL2.';
    console.error('Three.js scene initialization failed:', error);
  }

  function build(T) {
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.domElement.setAttribute('aria-label', 'Three-dimensional car cutaway. Drag to rotate. Select components using the numbered labels or the controls below.');
    stage.prepend(renderer.domElement);
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-7, 7, 5, -5, .1, 100);
    const assembly = new T.Group(); scene.add(assembly);
    scene.add(new T.HemisphereLight(0xeaf4ff, 0xb8b4a8, 2.5));
    const key = new T.DirectionalLight(0xffffff, 3.8);
    key.position.set(4, 10, 7); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, far: 35 });
    key.shadow.normalBias = .035; scene.add(key);
    const fill = new T.DirectionalLight(0xc1dfff, 1.6); fill.position.set(-6, 5, -5); scene.add(fill);
    const buttons = [...document.querySelectorAll('[data-select-part]')];
    const ids = buttons.map(n => n.dataset.selectPart);
    const parts = Object.fromEntries(ids.map(id => {
      const g = new T.Group(); g.name = id; g.userData.part = id; assembly.add(g); return [id,g];
    }));
    const offsets = {
      engine:[2.4,1.8,.4], vehicle:[-.5,2.8,-1.4], driver:[-1,1.2,2.4],
      keys:[-.7,.3,1], steering:[1.7,2.2,2.8], brakes:[0,-.1,2.3],
      restraints:[-1.2,2.2,.4], dashboard:[1.5,2.7,-.5], fuel:[-1.5,.7,-2],
      road:[0,-.5,0], inspection:[1,.2,.7], fleet:[-.4,.6,-.6]
    };
    const anchors = {
      engine:[2.75,2.2,0], vehicle:[-.6,2.9,-1.3], driver:[.1,2.15,.8],
      keys:[-4.6,.9,2.7], steering:[.9,1.95,1], brakes:[2.9,.8,1.9],
      restraints:[.1,1.65,1.1], dashboard:[1.4,2.1,-.4], fuel:[-1.9,.65,-.4],
      road:[-2.5,-.12,3.1], inspection:[4.4,.6,2.65], fleet:[-4.4,1.2,-2.3]
    };
    const mat = (color, metalness=.15, roughness=.48) => new T.MeshStandardMaterial({ color, metalness, roughness });
    const paint=mat(0xcedde5,.4,.34), trim=mat(0x314a5a,.45,.4), alloy=mat(0xaab6bf,.75,.3);
    const dark=mat(0x263441,.25,.65), rubber=mat(0x20262c,.03,.92), seat=mat(0x385768,.05,.8);
    const blue=mat(0x21658c,.4,.35), red=mat(0xb74e3d,.35,.4), amber=mat(0xd49a42,.2,.6);
    const glass=new T.MeshStandardMaterial({ color:0xa2c6d5, transparent:true, opacity:.2, depthWrite:false, side:T.DoubleSide, roughness:.15, metalness:.1 });
    const shellMeshes=[];
    function mesh(g, geometry, material, x=0,y=0,z=0) {
      const m=new T.Mesh(geometry,material.clone()); m.position.set(x,y,z);
      m.castShadow=!m.material.transparent; m.receiveShadow=true;
      m.userData.baseColor=m.material.color.clone(); m.userData.baseOpacity=m.material.opacity;
      g.add(m);return m;
    }
    const box=(g,w,h,d,x,y,z,m=alloy)=>mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z);
    function rounded(g,w,h,d,r,x,y,z,m) {
      const s=new T.Shape(); s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);
      s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);
      s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);
      s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);
      s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
      const geo=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.025,bevelThickness:.025});
      geo.translate(0,0,-d/2);return mesh(g,geo,m,x,y,z);
    }
    function rod(g,a,b,r,m=alloy) {
      const p=new T.Vector3(...a),q=new T.Vector3(...b),delta=q.clone().sub(p);
      const n=mesh(g,new T.CylinderGeometry(r,r,delta.length(),12),m);
      n.position.copy(p.add(q).multiplyScalar(.5));n.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return n;
    }
    function pipe(g,points,r,m=alloy) {
      return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),20,r,8,false),m);
    }
    const ring=(g,r,t,x,y,z,m=alloy)=>mesh(g,new T.TorusGeometry(r,t,12,48),m,x,y,z);
    // The chassis and drivetrain establish the car's proportions and mechanical connections.
    for(const z of [-1.15,1.15])box(parts.vehicle,8.1,.16,.16,0,.78,z,trim);
    for(const x of [-3,-1,1,3])box(parts.vehicle,.14,.14,2.6,x,.78,0,alloy);
    box(parts.vehicle,3.4,.12,2.7,-.65,.88,0,paint);
    rod(parts.vehicle,[-2.9,.72,0],[1.75,.72,0],.095,trim);
    rounded(parts.vehicle,.9,.55,.75,.1,1.35,.95,0,alloy);
    mesh(parts.vehicle,new T.SphereGeometry(.24,16,12),trim,-2.9,.7,0);
    for(const x of [-2.9,2.9])rod(parts.vehicle,[x,.7,-1.65],[x,.7,1.65],.095);
    // Real circular tires, inset brake rotors, five spokes, hubs and separate calipers.
    for(const x of [-2.9,2.9]) for(const z of [-1.65,1.65]) {
      const tire=ring(parts.brakes,.55,.18,x,.72,z,rubber);
      const tread=ring(parts.brakes,.665,.018,x,.72,z,rubber); tread.material.color.setHex(0x45515a);
      const side=Math.sign(z); const face=z+side*.16;
      const rotor=mesh(parts.brakes,new T.CylinderGeometry(.40,.40,.055,48),alloy,x,.72,face);
      rotor.rotation.x=Math.PI/2;
      for(let i=0;i<5;i++) {
        const a=i*Math.PI*2/5; const spoke=box(parts.brakes,.085,.66,.07,x,.72,face+side*.055,alloy);
        spoke.rotation.z=a;
      }
      const hub=mesh(parts.brakes,new T.CylinderGeometry(.13,.13,.1,24),trim,x,.72,face+side*.09);hub.rotation.x=Math.PI/2;
      for(let i=0;i<10;i++) { const a=i*Math.PI/5;mesh(parts.brakes,new T.SphereGeometry(.022,6,6),dark,x+Math.cos(a)*.31,.72+Math.sin(a)*.31,face+side*.035); }
      rounded(parts.brakes,.18,.45,.20,.055,x+.30,.83,face-side*.035,red);
    }
    // V-bank engine, valve covers, intake runners, exhaust headers, sump and pulley.
    rounded(parts.engine,1.65,.64,1.15,.10,2.65,1.25,0,alloy);
    rounded(parts.engine,1.15,.25,.88,.07,2.65,.84,0,dark);
    for(const side of [-1,1]) {
      const bank=rounded(parts.engine,1.6,.38,.45,.06,2.65,1.7,side*.43,alloy);bank.rotation.x=side*.38;
      const cover=rounded(parts.engine,1.58,.14,.45,.055,2.65,1.95,side*.49,red);cover.rotation.x=side*.38;
      for(let i=0;i<4;i++) {
        const x=2.10+i*.36;
        rod(parts.engine,[x,1.72,side*.18],[x,1.98,side*.4],.075,alloy);
        pipe(parts.engine,[[x,1.53,side*.56],[x,1.4,side*.86],[x+.12,1.05,side*.9],[3.45,.95,side*.8]],.055,alloy);
        mesh(parts.engine,new T.SphereGeometry(.035,8,6),trim,x,2.055,side*.5);
      }
    }
    rounded(parts.engine,1.22,.17,.48,.05,2.65,2.05,0,blue);
    for(let i=0;i<6;i++)box(parts.engine,.06,.025,.39,2.17+i*.19,2.16,0,alloy);
    const pulley=mesh(parts.engine,new T.CylinderGeometry(.24,.24,.10,32),trim,3.53,1.13,0);pulley.rotation.z=Math.PI/2;
    ring(parts.engine,.18,.025,3.55,1.13,.08,alloy).rotation.y=Math.PI/2;
    pipe(parts.engine,[[3.05,1.5,.55],[3.7,1.5,.55],[3.85,1.1,.4]],.095,dark);
    // Four seats with distinct backrests, cushions, headrests and seat rails. No doll-like driver.
    for(const x of [-1.65,.0])for(const z of [-.72,.72]) {
      rounded(parts.driver,.76,.20,.69,.09,x+.18,1.12,z,seat);
      const back=rounded(parts.driver,.24,.94,.72,.10,x-.19,1.66,z,seat);back.rotation.z=.12;
      rounded(parts.driver,.22,.25,.47,.075,x-.23,2.29,z,seat);
      for(const dz of [-.17,.17])rod(parts.driver,[x-.23,2.07,z+dz],[x-.23,2.22,z+dz],.025);
      for(const dz of [-.25,.25])box(parts.driver,.8,.05,.05,x+.12,.94,z+dz,alloy);
      // A broad, flat diagonal belt and a red buckle, distinct from structural rods.
      const a=[x-.17,2.04,z+Math.sign(z)*.30],b=[x+.46,1.25,z-Math.sign(z)*.24];
      const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);
      const belt=box(parts.restraints,.095,v.length(),.035,0,0,0,amber);
      belt.position.copy(p.add(q).multiplyScalar(.5));belt.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
      rounded(parts.restraints,.12,.16,.12,.02,...b,red);
      box(parts.restraints,.095,.045,.65,x+.4,1.25,z,amber);
    }
    // Dashboard, readable dial silhouettes, screen and a separate three-spoke steering wheel.
    rounded(parts.dashboard,.42,.34,2.75,.08,1.08,1.83,0,trim);
    for(const z of [.6,.92]) {
      const dial=mesh(parts.dashboard,new T.CylinderGeometry(.11,.11,.03,24),alloy,.85,1.91,z);dial.rotation.z=Math.PI/2;
      rod(parts.dashboard,[.83,1.91,z],[.82,1.98,z+.03],.012,red);
    }
    rounded(parts.dashboard,.035,.24,.35,.025,.85,1.9,-.05,blue);
    const wheel=new T.Group();wheel.position.set(.60,1.94,.75);wheel.rotation.y=.95;wheel.rotation.x=-.20;parts.steering.add(wheel);
    ring(wheel,.34,.045,0,0,0,dark);
    for(const a of [0,2.1,4.2])rod(wheel,[0,0,0],[Math.cos(a)*.31,Math.sin(a)*.31,0],.022,alloy);
    mesh(wheel,new T.CylinderGeometry(.075,.075,.07,20),trim).rotation.x=Math.PI/2;
    rod(parts.steering,[.6,1.94,.75],[1.38,1.12,.75],.045,trim);
    box(parts.steering,.24,.05,.14,1.02,1.01,.70,dark);
    rounded(parts.fuel,1.25,.35,1.52,.10,-2.0,.57,0,alloy);
    pipe(parts.fuel,[[-2.4,.6,-.6],[-2.8,.95,-1.3],[-3.3,1.35,-1.5]],.045,trim);
    // Sculpted side panels with open wheel arches, a roof frame, glazing and lamps.
    function sideProfile() {
      const s=new T.Shape();s.moveTo(-4.35,.82);s.lineTo(-4.35,1.48);s.quadraticCurveTo(-4.3,1.68,-3.65,1.76);
      s.lineTo(3.45,1.76);s.quadraticCurveTo(4.35,1.62,4.35,1.15);s.lineTo(4.35,.82);s.lineTo(3.73,.82);
      s.absarc(2.9,.72,.84,0,Math.PI,false);s.lineTo(-2.06,.82);s.absarc(-2.9,.72,.84,0,Math.PI,false);s.closePath();return s;
    }
    for(const z of [-1.51,1.43]) {
      const m=mesh(parts.vehicle,new T.ExtrudeGeometry(sideProfile(),{depth:.08,bevelEnabled:true,bevelSize:.055,bevelThickness:.045,bevelSegments:3,steps:1}),paint,0,0,z);
      m.userData.cutawayOpacity=z<0?.95:.14;
      shellMeshes.push(m);
      const frame=new T.Shape();frame.moveTo(-2.8,1.76);frame.lineTo(-1.8,2.8);frame.quadraticCurveTo(-1.7,2.9,-1.5,2.9);frame.lineTo(.45,2.9);frame.quadraticCurveTo(.6,2.9,.72,2.75);frame.lineTo(1.75,1.76);frame.closePath();
      for(const points of [[[-2.45,1.92],[-1.65,2.72],[-.55,2.72],[-.55,1.92]],[[-.35,1.92],[-.35,2.72],[.43,2.72],[1.3,1.92]]]) {
        const h=new T.Path();points.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));h.closePath();frame.holes.push(h);
      }
      const frameMesh=mesh(parts.vehicle,new T.ExtrudeGeometry(frame,{depth:.075,bevelEnabled:false}),paint,0,0,z);
      frameMesh.userData.cutawayOpacity=z<0?1:.75;shellMeshes.push(frameMesh);
      for(const x of [-1.85,.15])box(parts.vehicle,.26,.04,.08,x,1.64,z+Math.sign(z)*.06,trim);
      const seam=pipe(parts.vehicle,[[.1,1.78,z],[.1,1.02,z]],.012,trim);shellMeshes.push(seam);
    }
    shellMeshes.push(rounded(parts.vehicle,2.8,.12,3.05,.12,-.6,2.88,0,paint));
    shellMeshes.push(rounded(parts.vehicle,2.45,.12,3.0,.15,2.95,1.82,0,paint));
    shellMeshes.push(rounded(parts.vehicle,1.30,.12,3.0,.10,-3.6,1.78,0,paint));
    for(const [x,y] of [[4.27,1.19],[-4.32,1.12]])rounded(parts.vehicle,.16,.22,2.9,.055,x,y,0,trim);
    for(const z of [-1.02,1.02]) {
      rounded(parts.vehicle,.09,.18,.60,.045,4.26,1.53,z,mat(0xf8ead0,.1,.3));
      rounded(parts.vehicle,.08,.20,.45,.025,-4.36,1.48,z,red);
      rod(parts.vehicle,[.9,2.05,z*1.42],[1.05,2.02,z*1.68],.035,trim);
      rounded(parts.vehicle,.28,.17,.20,.055,1.08,2.07,z*1.72,paint);
    }
    for(const m of shellMeshes) {
      const edges=new T.LineSegments(new T.EdgesGeometry(m.geometry,35),new T.LineBasicMaterial({color:0x59788a,transparent:true,opacity:.45}));
      edges.position.copy(m.position);edges.rotation.copy(m.rotation);edges.raycast=()=>{};parts.vehicle.add(edges);
    }
    function pane(points) {
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();return mesh(parts.vehicle,geo,glass);
    }
    pane([[.65,2.78,-1.43],[.65,2.78,1.43],[1.65,1.86,1.43],[1.65,1.86,-1.43]]);
    pane([[-1.75,2.78,-1.43],[-2.7,1.88,-1.43],[-2.7,1.88,1.43],[-1.75,2.78,1.43]]);
    const road=box(parts.road,11,.09,6.8,0,-.12,0,mat(0xe8edf0,.05,.95));road.receiveShadow=true;road.castShadow=false;
    for(const x of [-4,-2,0,2,4])box(parts.road,.9,.012,.035,x,-.067,2.65,mat(0xb9c8d1,.1,.8));
    // Access key, service wrench and fleet building remain separate, recognizable contextual objects.
    const keyGroup=new T.Group();keyGroup.position.set(-4.6,.75,2.55);keyGroup.rotation.x=-Math.PI/2;parts.keys.add(keyGroup);
    ring(keyGroup,.19,.055,0,0,0,blue);box(keyGroup,.60,.09,.10,.43,0,0,alloy);
    box(keyGroup,.08,.22,.10,.60,-.07,0,alloy);box(keyGroup,.08,.18,.10,.75,-.05,0,alloy);
    const wrench=new T.Group();wrench.position.set(4.25,.6,2.6);wrench.rotation.z=-.6;parts.inspection.add(wrench);
    rounded(wrench,.13,.8,.09,.03,0,0,0,alloy);ring(wrench,.20,.075,0,.46,0,alloy);
    box(wrench,.18,.18,.13,0,.63,0,mat(0xe8edf0));ring(wrench,.13,.045,0,-.50,0,alloy);
    rounded(parts.fleet,.95,.85,.70,.04,-4.45,.52,-2.4,paint);
    box(parts.fleet,1.08,.10,.82,-4.45,.99,-2.4,trim);
    for(const x of [-4.7,-4.2])box(parts.fleet,.23,.25,.025,x,.72,-2.03,blue);
    box(parts.fleet,.3,.4,.03,-4.45,.28,-2.03,trim);

    const labels=new Map();
    buttons.forEach((source,i)=> {
      const id=source.dataset.selectPart,n=document.createElement('button');n.type='button';n.className='three-label';
      n.dataset.part=id;n.innerHTML=`<span>${String(i+1).padStart(2,'0')}</span>`;
      n.setAttribute('aria-label',source.textContent.trim().replace(/^\d+\s*/,''));n.setAttribute('aria-controls',source.getAttribute('aria-controls'));
      document.querySelector('#three-labels').append(n);labels.set(id,n);
    });
    const canvas=renderer.domElement,ray=new T.Raycaster(),pointer=new T.Vector2();
    // Start assembled with the vehicle shell visible, before auto-explode handlers exist.
    buttons.find(n=>n.dataset.selectPart==='vehicle').click();
    let pinned=host.dataset.selected||'vehicle',internalPreview=false,hovered=null;
    let azimuth=1.13,elevation=.60,zoom=1,framePending=false,lastTime=0,drag=null,suppressHover=false;
    const internal=new Set(['engine','driver','steering','restraints','dashboard','fuel']);
    const target=new T.Vector3(),bounds=new T.Box3(),corners=[],projected=new T.Vector3();
    function requestRender(){if(!framePending){framePending=true;requestAnimationFrame(render);}}
    function ensureExploded(){if(!host.classList.contains('exploded'))document.querySelector('#explode-toggle').click();}
    function show(id,preview=false) {
      if(!parts[id])return;
      internalPreview=true;buttons.find(n=>n.dataset.selectPart===id).click();internalPreview=false;
      if(!preview){pinned=id;hovered=null;suppressHover=true;ensureExploded();}
      requestRender();
    }
    function restore(){if(hovered){hovered=null;show(pinned,true);}}
    for(const b of buttons) {
      b.addEventListener('click',()=>{if(!internalPreview){pinned=b.dataset.selectPart;hovered=null;ensureExploded();requestRender();}});
      b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hovered=b.dataset.selectPart;show(hovered,true);}});
      b.addEventListener('pointerleave',restore);
      b.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))queueMicrotask(()=>{pinned=host.dataset.selected;requestRender();});});
    }
    for(const [id,n]of labels){n.addEventListener('click',()=>show(id));n.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hovered=id;show(id,true);}});n.addEventListener('pointerleave',restore);n.addEventListener('focus',()=>{hovered=id;show(id,true);});n.addEventListener('blur',restore);}
    document.querySelector('#reset-view').addEventListener('click',()=>{internalPreview=true;buttons.find(n=>n.dataset.selectPart==='vehicle').click();internalPreview=false;pinned='vehicle';hovered=null;azimuth=1.13;elevation=.60;zoom=1;requestRender();});
    function partOf(obj){while(obj){if(obj.userData.part)return obj.userData.part;obj=obj.parent;}return null;}
    function pick(x,y){const r=canvas.getBoundingClientRect();pointer.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);const hits=ray.intersectObjects(Object.values(parts),true);const hit=hits.find(n=>n.object.isMesh && n.object.material.opacity>=.3);return hit?partOf(hit.object):null;}
    canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId);});
    canvas.addEventListener('pointermove',e=>{
      if(drag){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)drag.moved=true;if(drag.moved){azimuth-=(e.clientX-drag.lastX)*.007;elevation=T.MathUtils.clamp(elevation+(e.clientY-drag.lastY)*.005,.17,1.15);requestRender();}drag.lastX=e.clientX;drag.lastY=e.clientY;return;}
      if(e.pointerType==='touch')return;
      if(suppressHover){suppressHover=false;return;}
      const id=pick(e.clientX,e.clientY);canvas.style.cursor=id?'pointer':'grab';
      if(id&&id!==hovered){hovered=id;show(id,true);}else if(!id)restore();
    });
    canvas.addEventListener('pointerup',e=>{const click=drag&&!drag.moved;drag=null;if(click){const id=pick(e.clientX,e.clientY);if(id)show(id);}});
    canvas.addEventListener('pointercancel',()=>{drag=null;restore();});canvas.addEventListener('pointerleave',()=>{if(!drag)restore();});
    canvas.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();zoom=T.MathUtils.clamp(zoom-e.deltaY*.001,.7,1.5);requestRender();},{passive:false});
    let activeColor='';
    function render(time){
      framePending=false;const dt=Math.min((time-lastTime)/1000||.016,.08);lastTime=time;
      const exploded=host.classList.contains('exploded'),active=host.dataset.selected;
      const movingAllowed=document.documentElement.dataset.motion!=='off',amount=movingAllowed?1-Math.exp(-dt*12):1;
      let moving=false;
      for(const id of ids){target.set(...(exploded?offsets[id]:[0,0,0]));const g=parts[id];g.position.lerp(target,amount);if(g.position.distanceTo(target)<.001)g.position.copy(target);else moving=true;}
      const theme=document.documentElement.dataset.theme,signature=`${active}/${theme}/${exploded}`;
      if(signature!==activeColor){
        activeColor=signature;const darkMode=theme==='dark';scene.background=new T.Color(darkMode?0x152838:0xf3f6f8);
        road.material.color.setHex(darkMode?0x263c4b:0xe8edf0);
        for(const id of ids)parts[id].traverse(n=>{if(n.isMesh){n.material.emissive.setHex(id===active?0x144662:0);n.material.emissiveIntensity=id===active?.38:0;}});
        for(const m of shellMeshes){const cutaway=internal.has(active)&&!exploded;m.material.transparent=cutaway;m.material.opacity=cutaway?(m.userData.cutawayOpacity??.16):1;m.material.depthWrite=!cutaway;}
        for(const [id,n]of labels){n.setAttribute('aria-pressed',String(id===active));n.hidden=!(exploded||id===active||['keys','inspection','fleet'].includes(id));}
      }
      const w=stage.clientWidth,h=stage.clientHeight;if(w<1||h<1)return;
      renderer.setSize(w,h,false);assembly.updateMatrixWorld(true);
      bounds.makeEmpty();for(const id of ids)if(id!=='road')bounds.expandByObject(parts[id]);
      const center=bounds.getCenter(new T.Vector3());camera.position.set(center.x+Math.cos(azimuth)*17*Math.cos(elevation),center.y+Math.sin(elevation)*17,center.z+Math.sin(azimuth)*17*Math.cos(elevation));camera.lookAt(center);camera.updateMatrixWorld();
      corners.length=0;let maxX=0,maxY=0;
      for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){const v=new T.Vector3(x,y,z).applyMatrix4(camera.matrixWorldInverse);maxX=Math.max(maxX,Math.abs(v.x));maxY=Math.max(maxY,Math.abs(v.y));}
      const half=Math.max(maxY,maxX/(w/h))*1.15/zoom;camera.left=-half*w/h;camera.right=half*w/h;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();
      for(const [id,n]of labels){projected.set(...anchors[id]);parts[id].localToWorld(projected);projected.project(camera);n.style.left=`${(projected.x*.5+.5)*w}px`;n.style.top=`${(-projected.y*.5+.5)*h}px`;}
      renderer.render(scene,camera);if(moving)requestRender();
    }
    new MutationObserver(requestRender).observe(host,{attributes:true,attributeFilter:['class','data-selected']});
    new MutationObserver(requestRender).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-motion']});
    new ResizeObserver(requestRender).observe(stage);
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();host.classList.remove('webgl-ready');status.hidden=false;status.textContent='The 3D graphics context was lost. The original illustration and controls remain available.';host.dataset.renderer='fallback';document.querySelector('#car-drawing').removeAttribute('aria-hidden');});
    host.dataset.renderer='three-webgl2';host.classList.add('webgl-ready');status.hidden=true;
    document.querySelector('#car-drawing').setAttribute('aria-hidden','true');
    window.car3d=Object.freeze({
      snapshot:()=>({revision:T.REVISION,renderer:host.dataset.renderer,selected:host.dataset.selected,pinned,exploded:host.classList.contains('exploded'),parts:ids.map(id=>{let count=0;parts[id].traverse(n=>{if(n.isMesh)count++;});return{id,meshes:count,position:parts[id].position.toArray()};}),triangles:renderer.info.render.triangles}),
      projectedParts:()=>ids.map(id=>{const v=parts[id].localToWorld(new T.Vector3(...anchors[id])).project(camera),r=canvas.getBoundingClientRect();return{id,x:r.left+(v.x*.5+.5)*r.width,y:r.top+(-v.y*.5+.5)*r.height};}),
      pick:(x,y)=>pick(x,y)
    });
    requestRender();
  }
})();
