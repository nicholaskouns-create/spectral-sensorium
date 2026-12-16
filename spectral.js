// Spin-2 tensor product Casimir, computational basis m=-2,...,2.
export const bands=[0,2,6,12,20,30,42], dimensions=[1,9,25,28,27,22,13];
export function casimir(x){
 if(x.length!==125)throw Error("125 coordinates required");
 const raised=new Float64Array(125), out=new Float64Array(125);
 for(let i=0;i<125;i++){
  const digits=[Math.floor(i/25),Math.floor(i/5)%5,i%5], m=digits[0]+digits[1]+digits[2]-6;
  out[i]=m*(m+1)*x[i];
  for(let k=0;k<3;k++){const d=digits[k];if(d<4)raised[i+[25,5,1][k]]+=Math.sqrt(6-(d-2)*(d-1))*x[i];}
 }
 for(let i=0;i<125;i++){const digits=[Math.floor(i/25),Math.floor(i/5)%5,i%5];
  for(let k=0;k<3;k++){const d=digits[k];if(d>0)out[i-[25,5,1][k]]+=Math.sqrt(6-(d-2)*(d-3))*raised[i];}
 }
 return out;
}
export function project(x,b){if(!bands.includes(b))throw Error("Invalid band");let y=Float64Array.from(x);for(const a of bands){if(a===b)continue;const c=casimir(y);y=Float64Array.from(y,(v,i)=>(c[i]-a*v)/(b-a));}return y;}
export function norm2(x){return x.reduce((s,v)=>s+v*v,0);}
export function analyze(x,n=0){if(!Number.isInteger(n)||n<0||n>10000||x.length!==125||!Array.from(x).every(Number.isFinite))throw Error("Invalid spectral input");const parts=bands.map(b=>project(x,b));const energies=parts.map(norm2), total=energies.reduce((a,b)=>a+b,0);
 const protectedVector=Float64Array.from(parts[2],(v,i)=>v+parts[5][i]);const evolved=Float64Array.from(x,(_,i)=>parts.reduce((s,p,j)=>s+p[i]*Math.pow(1-((bands[j]-6)*(bands[j]-30))**2/99144,n),0));
 return {bands:bands.map((c,i)=>({c,dimension:dimensions[i],energy:energies[i],fraction:total?energies[i]/total:0})),total,protectedEnergy:energies[2]+energies[5],residualEnergy:total-energies[2]-energies[5],protectedVector:Array.from(protectedVector),evolved:Array.from(evolved),n};
}
export function encode(features){const x=new Float64Array(125);for(const [offset,values,scale] of features){if(!Number.isInteger(offset)||offset<0||offset+values.length>125||!(scale>0))throw Error("Invalid feature slots");values.forEach((v,i)=>{if(Number.isFinite(v))x[offset+i]=Math.tanh(v/scale);});}return x;}
