export function png(w,h,data,file){
 function i(n){let b=Buffer.alloc(4);b.writeUInt32BE(n>>>0);return b}
 function chunk(k,b){let v=Buffer.concat([Buffer.from(k),b]),a=-1;for(let x of v){a^=x;for(let j=0;j<8;j++)a=(a>>>1)^((a&1)?0xedb88320:0)}return Buffer.concat([i(b.length),v,i(~a)])}
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([i(w),i(h),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))])
}
import {deflateSync} from 'node:zlib'
