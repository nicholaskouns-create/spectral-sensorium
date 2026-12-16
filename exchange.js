// Independent exchange format; no implicit transmission.
export const profiles={
 kiliani:{label:"Kiliani",url:"https://nicholaskouns-create.github.io/Kiliani/",fields:["camera","ocr","location","bibliography"],sources:["archive","congress","geography","dictionary","publications"]},
 grid:{label:"GRID × RADAR",url:"https://github.com/nicholaskouns-create/Radar",fields:["location","motion","weather","time"],sources:["weather","nws","earthquakes"]},
 aetheris:{label:"AETHERIS / KernelOS",url:"https://nicholaskouns-create.github.io/aetheris/",fields:["motion","rotation","audio","spectral"],sources:["publications","zenodo"]},
 celestial:{label:"Celestial observation",url:"https://github.com/nicholaskouns-create/E47-Kartekeya",fields:["location","rotation","celestial","time"],sources:["nasa"]},
 inertia:{label:"Inertial Cryptography",url:"https://github.com/nicholaskouns-create/Identity",fields:["motion","rotation","time","spectral","identity"],sources:[]}
};
export function canonical(x){
 if(x===null||typeof x==="string"||typeof x==="boolean")return JSON.stringify(x);
 if(typeof x==="number"&&Number.isFinite(x))return JSON.stringify(x);
 if(Array.isArray(x))return "["+x.map(canonical).join(",")+"]";
 if(typeof x==="object"&&x!==null&&Object.getPrototypeOf(x)===Object.prototype)return "{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canonical(x[k])).join(",")+"}";
 throw Error("Noncanonical value");
}
export async function envelope(profile,observation){
 if(!profiles[profile])throw Error("Unknown profile");
 const data={schema:"sensorium-observation-v1",profile,createdAt:new Date().toISOString(),observation};
 const bytes=new TextEncoder().encode(canonical(data));
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");
 return {data,sha256:digest};
}
export async function verify(packet){
 if(packet.data.schema!=="sensorium-observation-v1"||!profiles[packet.data.profile])return false;
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(canonical(packet.data)))),x=>x.toString(16).padStart(2,"0")).join("");
 return hash===packet.sha256;
}
export function solarPosition(lat,lon,date=new Date()){
 const jd=date.getTime()/86400000+2440587.5,n=jd-2451545,rad=Math.PI/180;
 const L=(280.46+.9856474*n)%360,g=(357.528+.9856003*n)*rad;
 const lambda=(L+1.915*Math.sin(g)+.020*Math.sin(2*g))*rad,eps=(23.439-.0000004*n)*rad;
 const ra=Math.atan2(Math.cos(eps)*Math.sin(lambda),Math.cos(lambda)),dec=Math.asin(Math.sin(eps)*Math.sin(lambda));
 const H=(280.46061837+360.98564736629*n+lon)*rad-ra,p=lat*rad;
 return {altitude:Math.asin(Math.sin(p)*Math.sin(dec)+Math.cos(p)*Math.cos(dec)*Math.cos(H))/rad,azimuth:(Math.atan2(-Math.sin(H),Math.tan(dec)*Math.cos(p)-Math.sin(p)*Math.cos(H))/rad+360)%360,model:"approximate solar ephemeris; geometric altitude"};
}
