// Nén mô hình GLB cho web. Dùng: node nen-xe.mjs vao.glb ra.glb "tenVatLieuSon" soTamGiac gocXoayY(độ)
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {dedup,flatten,join,weld,prune,textureCompress,meshopt,getBounds} from '@gltf-transform/functions';
import {MeshoptEncoder,MeshoptDecoder,MeshoptSimplifier} from 'meshoptimizer';
import sharp from 'sharp';
const [,,vao,ra,son,dich,goc,saiSo=".002"]=process.argv;
await MeshoptEncoder.ready;await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const d=await io.read(vao),r=d.getRoot();
for(const m of r.listMaterials()) if(son.split(',').includes(m.getName())) m.setName('PAINT_'+m.getName());
// xe đứng giữa gốc toạ độ, bánh chạm y=0, đầu xe hướng +Z
const sc=r.listScenes()[0];
const a=+goc*Math.PI/180;
const xoay=d.createNode('xoay').setRotation([0,Math.sin(a/2),0,Math.cos(a/2)]);
for(const n of sc.listChildren()) xoay.addChild(n);
sc.addChild(xoay);
const b=getBounds(sc);
const goc0=d.createNode('xe').setTranslation([-(b.min[0]+b.max[0])/2,-b.min[1],-(b.min[2]+b.max[2])/2]);
goc0.addChild(xoay);sc.addChild(goc0);
const dem=()=>r.listMeshes().flatMap(m=>m.listPrimitives()).reduce((s,p)=>s+(p.getIndices()||p.getAttribute('POSITION')).getCount()/3,0);
await d.transform(dedup(),flatten(),join({keepNamed:false}),weld());
const t0=dem();
// Giữ nguyên lưới phần sơn và kính (để vệt sáng không gợn), chỉ giảm các phần còn lại
const giam=[],giu=[];
for(const p of r.listMeshes().flatMap(m=>m.listPrimitives())){const m=p.getMaterial();(m?.getName().startsWith('PAINT_')||m?.getAlphaMode()==='BLEND'?giu:giam).push(p)}
const dg=p=>p.getIndices().getCount()/3,tong=a=>a.reduce((s,p)=>s+dg(p),0);
const ti=Math.min(1,Math.max(.12,(+dich-tong(giu))/tong(giam)));
if(ti<1)for(const p of giam){
  if(dg(p)<400)continue;
  const doc=a=>{const n=a.getCount(),k=a.getElementSize(),o=new Float32Array(n*k),e=[];for(let i=0;i<n;i++){a.getElement(i,e);for(let j=0;j<k;j++)o[i*k+j]=e[j]}return o};
  const P=doc(p.getAttribute('POSITION')),N=doc(p.getAttribute('NORMAL')),I=new Uint32Array(p.getIndices().getArray());
  const [kq]=MeshoptSimplifier.simplifyWithAttributes(I,P,3,N,3,[.4,.4,.4],null,Math.floor(I.length*ti/3)*3,+saiSo,['Permissive','LockBorder'].slice(0,1));
  p.setIndices(d.createAccessor().setType('SCALAR').setArray(kq).setBuffer(r.listBuffers()[0]));
}
await d.transform(weld(),prune({keepAttributes:false}),
 textureCompress({encoder:sharp,targetFormat:'webp',resize:[1024,1024],quality:82}),
 meshopt({encoder:MeshoptEncoder,level:'high'}));
await io.write(ra,d);
console.log(ra,Math.round(t0),'->',Math.round(dem()),'tam giác, prim',r.listMeshes().flatMap(m=>m.listPrimitives()).length);
