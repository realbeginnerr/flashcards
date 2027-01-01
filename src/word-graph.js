// 옵시디언처럼 움직이는 단어 그래프: 점끼리 밀고 선이 당기는 계산과, 캔버스에 그리고 끌고 확대하는 동작.

// 원(무리)들을 큰 것부터 놓되, 이미 놓은 원에 붙으면서 가운데에 가장 가까운 자리를 고른다.
function pack(radii,gap=0){
 const placed=[],homes=[];
 for(const index of radii.map((_,at)=>at).sort((a,b)=>radii[b]-radii[a])){
  const r=radii[index];
  let best=placed.length?null:{x:0,y:0};
  for(const other of placed)for(let step=0;step<72;step++){
   const turn=step/72*Math.PI*2,far=other.r+r+gap,x=other.x+Math.cos(turn)*far,y=other.y+Math.sin(turn)*far;
   if(placed.every(p=>Math.hypot(p.x-x,p.y-y)>=p.r+r+gap-1)&&(!best||Math.hypot(x,y)<Math.hypot(best.x,best.y)))best={x,y};
  }
  placed.push({...best,r});homes[index]=best;
 }
 return homes;
}

// groups: [{title, family, category, words:[{id,term}]}], pairs: [[id,id]], colours: {category: family}
// 카테고리마다 중심점을 두고, 그 둘레에 묶음과 단어를 놓는다. 모두를 묶는 점은 두지 않는다.
export function createGraph(groups,pairs,colours={}){
 const nodes=[],links=[],categories=[...new Set(groups.map(group=>group.category))];
 // 무리가 차지하는 크기: 묶음이 하나면 작고, 많을수록 크다.
 const ringOf=count=>count===1?110:Math.max(220,count*30);
 const homes=pack(categories.map(category=>ringOf(groups.filter(group=>group.category===category).length)+40));
 categories.forEach((category,index)=>{
  const home=homes[index];
  const centre={id:`category-${index}`,label:category,kind:'category',family:colours[category]??'work',home,...home};
  nodes.push(centre);
  const own=groups.filter(group=>group.category===category),ring=ringOf(own.length);
  own.forEach((group,at)=>{
   const angle=at/own.length*Math.PI*2;
   // 카테고리와 이름이 같은 묶음은 따로 점을 두지 않고 단어를 중심점에 바로 잇는다.
   let hub=centre;
   if(group.title!==category){
    hub={id:`group-${index}-${at}`,label:group.title,kind:'group',family:group.family,home,x:home.x+Math.cos(angle)*ring,y:home.y+Math.sin(angle)*ring};
    nodes.push(hub);links.push({a:centre,b:hub,length:ring-20,strength:.02,kind:'tree'});
   }
   group.words.forEach((word,n)=>{
    const spin=n*2.4,radius=30+n*5;
    nodes.push({id:word.id,label:word.term,kind:'word',family:group.family,home,x:hub.x+Math.cos(spin)*radius,y:hub.y+Math.sin(spin)*radius});
    links.push({a:hub,b:nodes.at(-1),length:80,strength:.08,kind:'tree'});
   });
  });
 });
 const byId=new Map(nodes.map((node,index)=>[node.id,Object.assign(node,{vx:0,vy:0,phase:index*1.7,near:new Set()})]));
 const seen=new Set();
 for(const [from,to] of pairs){
  const a=byId.get(from),b=byId.get(to),key=[from,to].sort().join(' ');
  if(!a||!b||a===b||seen.has(key))continue;
  // 카테고리를 넘는 선은 보이기만 하고 당기지 않는다. 당기면 무리가 가운데로 끌려와 섞인다.
  seen.add(key);links.push({a,b,length:180,strength:a.home===b.home?.002:0,kind:'related'});
 }
 for(const {a,b} of links){a.near.add(b);b.near.add(a);}
 return {nodes,links,byId,alpha:1,held:null};
}

export function tick(graph){
 if(graph.alpha<.004)return;
 const {nodes,links,alpha}=graph;
 for(let i=0;i<nodes.length;i++){
  const a=nodes[i];
  for(let j=i+1;j<nodes.length;j++){
   const b=nodes[j];
   let dx=b.x-a.x,dy=b.y-a.y,square=dx*dx+dy*dy;
   if(square>160000)continue;
   if(square<1){dx=.5;dy=.5;square=.5;}
   const push=(a.kind==='word'&&b.kind==='word'?900:5000)/Math.max(square,100)*alpha,far=Math.sqrt(square);
   a.vx-=dx/far*push;a.vy-=dy/far*push;b.vx+=dx/far*push;b.vy+=dy/far*push;
  }
 }
 for(const {a,b,length,strength} of links){
  const dx=b.x-a.x,dy=b.y-a.y,far=Math.hypot(dx,dy)||1,pull=(far-length)/far*strength*alpha;
  a.vx+=dx*pull;a.vy+=dy*pull;b.vx-=dx*pull;b.vy-=dy*pull;
 }
 for(const node of nodes){
  if(node===graph.held){node.vx=node.vy=0;continue;}
  // 중심점은 제자리를 지키고, 나머지는 제 카테고리 쪽으로 살짝 당겨져 서로 섞이지 않는다.
  const hold=(node.kind==='category'?.02:.0006)*alpha;
  node.vx=(node.vx-(node.x-node.home.x)*hold)*.82;node.vy=(node.vy-(node.y-node.home.y)*hold)*.82;
  node.x+=node.vx;node.y+=node.vy;
 }
 graph.alpha*=.99;
}

const SIZE={category:18,group:12,word:5};

// onPick(node|null)는 누른 점을 알려 준다. 돌려주는 값으로 밖에서 단어를 고르고 확대하고 멈춘다.
export function runGraph(canvas,graph,{onPick}){
 const view=canvas.ownerDocument.defaultView,context=canvas.getContext('2d');
 const still=view.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const style=view.getComputedStyle(canvas),color=name=>style.getPropertyValue(name).trim()||'gray';
 const camera={x:0,y:0,scale:1},pointers=new Map();
 let width=0,height=0,frame=0,hover=null,selected=null,down=null,pinch=0,move=null;
 for(let i=0;i<(still?400:120);i++)tick(graph);

 const resize=()=>{
  const ratio=view.devicePixelRatio||1;
  width=canvas.clientWidth||800;height=canvas.clientHeight||600;
  canvas.width=width*ratio;canvas.height=height*ratio;
  context.setTransform(ratio,0,0,ratio,0,0);
 };
 const whole=()=>{
  const xs=graph.nodes.map(node=>node.x),ys=graph.nodes.map(node=>node.y);
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
  return {scale:Math.min(1.4,Math.max(.15,Math.min(width/(right-left+120),height/(bottom-top+120)))),x:(left+right)/2,y:(top+bottom)/2};
 };
 // 다가가고 물러나는 모습이 보이게 화면을 천천히 옮긴다. 목표는 움직이는 점을 따라 매번 다시 읽는다.
 const glide=target=>{
  if(still){Object.assign(camera,target());return;}
  const to=target(),away=Math.hypot(to.x-camera.x,to.y-camera.y)*Math.max(camera.scale,to.scale),grow=Math.abs(Math.log2(to.scale/camera.scale));
  // 멀리 가거나 크게 확대할수록 오래 걸린다(0.8~1.4초).
  move={target,from:{...camera},start:null,time:Math.min(1400,800+away*.6+grow*150)};
 };
 const step=time=>{
  if(!move)return;
  move.start??=time;
  const part=Math.min(1,(time-move.start)/move.time),eased=(1-Math.cos(Math.PI*part))/2,to=move.target(),{from}=move;
  camera.scale=from.scale*(to.scale/from.scale)**eased;
  // 이동은 화면에서 본 거리로 계산해, 확대 중에도 목표가 일정하게 가운데로 온다.
  const left=(1-eased)*from.scale/camera.scale;
  camera.x=to.x-(to.x-from.x)*left;camera.y=to.y-(to.y-from.y)*left;
  if(part===1)move=null;
 };
 const screen=(node,time)=>{
  const drift=still||node===graph.held?0:3;
  return [(node.x+Math.sin(time/1400+node.phase)*drift-camera.x)*camera.scale+width/2,(node.y+Math.cos(time/1700+node.phase)*drift-camera.y)*camera.scale+height/2];
 };
 // 밝기·크기·이름은 바로 바뀌지 않고 목표값을 따라 서서히 간다(0.3초쯤). 그래야 포커스가 끊겨 보이지 않는다.
 let last=null;
 const draw=time=>{
  const part=still||last===null?1:1-Math.exp(-Math.min(64,time-last)/110);last=time;
  const ease=(item,key,goal)=>item[key]=item[key]===undefined?goal:item[key]+(goal-item[key])*part;
  context.clearRect(0,0,width,height);
  const focus=hover||selected,lit=node=>!focus||node===focus||focus.near.has(node);
  const stroke=(a,b,name,alpha,thick)=>{
   if(alpha<.01)return;
   context.globalAlpha=alpha;context.strokeStyle=color(name);context.lineWidth=thick;
   context.beginPath();context.moveTo(...screen(a,time));context.lineTo(...screen(b,time));context.stroke();
  };
  for(const link of graph.links){
   const {a,b,kind}=link,on=Boolean(focus)&&(a===focus||b===focus);
   // 보통 선은 흐려지고, 이어진 선은 그 위에 밝게 떠오른다.
   stroke(a,b,'--map-line',ease(link,'base',on?0:focus?.06:kind==='tree'?.28:.1),1);
   stroke(a,b,'--map-line-on',ease(link,'glow',on?.95:0),2);
  }
  const zoom=Math.min(1.6,Math.max(.7,camera.scale));
  context.textAlign='center';context.textBaseline='top';
  const labels=[];
  for(const node of graph.nodes){
   const [x,y]=screen(node,time),light=ease(node,'light',lit(node)?1:.15),radius=SIZE[node.kind]*zoom*ease(node,'swell',node===focus?1.5:1);
   context.globalAlpha=light;
   context.fillStyle=color(`--map-${node.family}`);
   context.beginPath();context.arc(x,y,radius,0,Math.PI*2);context.fill();
   // 처음에는 카테고리 이름만, 확대하면 묶음, 더 확대하면 낱말 이름이 보인다. 지금 보는 점과 이어지면 바로 보인다.
   const wanted=node.kind==='category'||camera.scale>=(node.kind==='group'?.55:1.1)||Boolean(focus&&lit(node));
   labels.push({node,x,y,radius,light,wanted});
  }
  // 중요한 이름부터 자리를 잡는다. 점 아래가 차 있으면 위로 올리고, 둘 다 차 있으면 숨긴다(점에 올리면 보인다).
  const rank=node=>node===focus?0:node.kind==='category'?1:focus&&!lit(node)?4:node.kind==='group'?2:3;
  labels.sort((a,b)=>rank(a.node)-rank(b.node));
  const taken=[];
  for(const {node,x,y,radius,light,wanted} of labels){
   context.font=`${node.kind==='word'?400:600} 16px Pretendard, sans-serif`;
   let shown=false;
   if(wanted){
    const half=context.measureText(node.label).width/2;
    // 숨었던 이름은 여유가 생겨야 다시 나온다. 점이 조금씩 움직여도 깜박이지 않게.
    const gap=node.shown?0:4;
    const free=up=>{const top=up?y-radius-22:y+radius+4;return taken.every(box=>x+half+gap<box[0]||x-half-gap>box[2]||top+18+gap<box[1]||top-gap>box[3])&&[x-half,top,x+half,top+18];};
    const first=Boolean(node.up),box=free(first)||free(!first);
    if(box){node.up=box[1]<y;taken.push(box);shown=true;}
   }
   node.shown=shown;
   const name=ease(node,'name',shown?1:0);
   if(name<.01)continue;
   context.globalAlpha=light*name;
   context.fillStyle=color('--map-text');
   context.fillText(node.label,x,node.up?y-radius-22:y+radius+4);
  }
  context.globalAlpha=1;
 };
 const loop=time=>{tick(graph);step(time);draw(time);frame=view.requestAnimationFrame(loop);};

 const point=event=>{const box=canvas.getBoundingClientRect();return [event.clientX-box.left,event.clientY-box.top];};
 const nodeAt=([x,y])=>{
  let best=null,nearest=18;
  for(const node of graph.nodes){const [nx,ny]=screen(node,view.performance.now()),far=Math.hypot(nx-x,ny-y)-SIZE[node.kind];if(far<nearest){best=node;nearest=far;}}
  return best;
 };
 const zoomAt=(factor,[x,y]=[width/2,height/2])=>{
  move=null;
  const next=Math.min(4,Math.max(.12,camera.scale*factor)),wx=(x-width/2)/camera.scale+camera.x,wy=(y-height/2)/camera.scale+camera.y;
  camera.scale=next;camera.x=wx-(x-width/2)/next;camera.y=wy-(y-height/2)/next;
 };
 const pick=node=>{selected=node;onPick(node);};
 // 점을 누르거나 단어를 찾으면 그 점으로 다가간다.
 const approach=node=>{const scale=Math.max(camera.scale,1.4);glide(()=>({x:node.x,y:node.y,scale}));pick(node);};
 const handlers={
  pointerdown:event=>{
   move=null;
   canvas.setPointerCapture?.(event.pointerId);
   const at=point(event);pointers.set(event.pointerId,at);
   if(pointers.size>1){const [a,b]=[...pointers.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);graph.held=null;down=null;return;}
   const node=nodeAt(at);down={at,last:at,node,moved:false};graph.held=node;
  },
  pointermove:event=>{
   const at=point(event);
   if(pointers.has(event.pointerId))pointers.set(event.pointerId,at);
   if(pointers.size>1){
    const [a,b]=[...pointers.values()],far=Math.hypot(a[0]-b[0],a[1]-b[1]);
    if(pinch&&far)zoomAt(far/pinch,[(a[0]+b[0])/2,(a[1]+b[1])/2]);
    pinch=far;return;
   }
   if(!down){hover=nodeAt(at);canvas.style.cursor=hover?'pointer':'grab';return;}
   if(Math.hypot(at[0]-down.at[0],at[1]-down.at[1])>4)down.moved=true;
   const dx=(at[0]-down.last[0])/camera.scale,dy=(at[1]-down.last[1])/camera.scale;down.last=at;
   // 점을 끌면 이어진 점들이 따라오고, 빈 곳을 끌면 화면이 움직인다.
   if(down.node){down.node.x+=dx;down.node.y+=dy;graph.alpha=Math.max(graph.alpha,.4);}else{camera.x-=dx;camera.y-=dy;}
  },
  pointerup:event=>{
   pointers.delete(event.pointerId);
   if(down&&!down.moved){if(down.node)approach(down.node);else pick(null);}
   down=null;graph.held=null;pinch=0;
  },
  pointercancel:event=>{pointers.delete(event.pointerId);down=null;graph.held=null;pinch=0;},
  pointerleave:()=>{if(!down)hover=null;},
  wheel:event=>{event.preventDefault();zoomAt(event.deltaY<0?1.15:1/1.15,point(event));},
 };
 for(const [name,handler] of Object.entries(handlers))canvas.addEventListener(name,handler,{passive:false});
 const onResize=()=>resize();
 view.addEventListener('resize',onResize);
 resize();Object.assign(camera,whole());frame=view.requestAnimationFrame(loop);

 return {
  zoom:factor=>zoomAt(factor),
  reset:()=>{pick(null);glide(whole);},
  focus:id=>{const node=graph.byId.get(id);if(node)approach(node);},
  // 색 설명에서 고른 카테고리: 그 중심점으로 다가가고, 이어진 점이 화면에 들어올 만큼만 확대한다.
  focusCategory:label=>{
   // 피그마처럼 중심점이 없는 카테고리는 같은 이름의 묶음 점으로 간다.
   const node=graph.nodes.find(item=>item.kind==='category'&&item.label===label)??graph.nodes.find(item=>item.kind==='group'&&item.label===label);if(!node)return;
   const reach=()=>Math.max(1,...[...node.near].filter(other=>other.home===node.home).map(other=>Math.hypot(other.x-node.x,other.y-node.y)));
   const scale=Math.min(1.4,Math.min(width,height)/(reach()*2+120));
   glide(()=>({x:node.x,y:node.y,scale}));pick(node);
  },
  stop:()=>{
   view.cancelAnimationFrame(frame);view.removeEventListener('resize',onResize);
   for(const [name,handler] of Object.entries(handlers))canvas.removeEventListener(name,handler);
  },
 };
}
