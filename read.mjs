import fs from 'node:fs'
export let buf=fs.readFileSync('dist/Kizhi-Island.glb'),end=20+buf.readUInt32LE(12),j=JSON.parse(buf.toString('utf8',20,end))
export function raw(i){let v=j.bufferViews[i];return buf.subarray(end+8+v.byteOffset,end+8+v.byteOffset+v.byteLength)}
export const meshes=j.meshes.map(m=>{let attributes={}
 for(let [k,id] of Object.entries(m.primitives[0].attributes)){let ac=j.accessors[id],b=raw(ac.bufferView);attributes[k.toLowerCase().replace('_0','')]={array:new Float32Array(b.buffer,b.byteOffset,b.byteLength/4)}}
 return {geometry:{attributes}}})
