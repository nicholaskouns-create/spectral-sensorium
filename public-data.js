// Public-data adapters. No external calls until explicitly requested.
export const sources = {
 weather:{name:"Open-Meteo",docs:"https://open-meteo.com/en/docs",geo:true,base:"https://api.open-meteo.com/v1/forecast",params:({lat,lon})=>({latitude:lat,longitude:lon,current:"temperature_2m,relative_humidity_2m,surface_pressure,wind_speed_10m"})},
 earthquakes:{name:"USGS",docs:"https://earthquake.usgs.gov/fdsnws/event/1/",geo:true,base:"https://earthquake.usgs.gov/fdsnws/event/1/query",params:({lat,lon})=>({format:"geojson",latitude:lat,longitude:lon,maxradiuskm:500,limit:25,orderby:"time"})},
 biodiversity:{name:"GBIF",docs:"https://techdocs.gbif.org/en/openapi/",base:"https://api.gbif.org/v1/species/search",params:({q,page})=>({q,limit:20,offset:page*20})},
 observations:{name:"iNaturalist",docs:"https://api.inaturalist.org/v1/docs/",geo:true,base:"https://api.inaturalist.org/v1/observations",params:({lat,lon,page})=>({lat,lng:lon,radius:20,per_page:20,page:page+1})},
 geography:{name:"Wikidata",docs:"https://www.wikidata.org/wiki/Wikidata:Data_access",base:"https://www.wikidata.org/w/api.php",params:({q,page})=>({action:"wbsearchentities",search:q,language:"en",format:"json",origin:"*",limit:20,continue:page*20})},
 publications:{name:"Crossref",docs:"https://www.crossref.org/documentation/retrieve-metadata/rest-api/",base:"https://api.crossref.org/works",params:({q,page})=>({query:q,rows:20,offset:page*20})},
 biomedical:{name:"Europe PMC / PubMed-indexed literature",docs:"https://europepmc.org/RestfulWebService",base:"https://www.ebi.ac.uk/europepmc/webservices/rest/search",params:({q})=>({query:q,format:"json",pageSize:20})},
 proteins:{name:"UniProt",docs:"https://www.uniprot.org/help/api",base:"https://rest.uniprot.org/uniprotkb/search",params:({q})=>({query:q,format:"json",size:20})},
 drugs:{name:"openFDA",docs:"https://open.fda.gov/apis/drug/label/",base:"https://api.fda.gov/drug/label.json",params:({q,page})=>({search:"openfda.generic_name:"+JSON.stringify(q),limit:10,skip:page*10})},
 trials:{name:"ClinicalTrials.gov",docs:"https://clinicaltrials.gov/data-api/api",base:"https://clinicaltrials.gov/api/v2/studies",params:({q})=>({"query.term":q,pageSize:20})},
 nasa:{name:"NASA Image and Video Library",docs:"https://images.nasa.gov/docs/images.nasa.gov_api_docs.pdf",base:"https://images-api.nasa.gov/search",params:({q,page})=>({q,page:page+1,page_size:20,media_type:"image"})},
 archive:{name:"Internet Archive",docs:"https://archive.org/developers/",base:"https://archive.org/advancedsearch.php",params:({q,page})=>({q,output:"json",rows:20,page:page+1})},
 congress:{name:"Library of Congress",docs:"https://www.loc.gov/apis/",base:"https://www.loc.gov/search/",params:({q,page})=>({q,fo:"json",c:20,sp:page+1})},
 zenodo:{name:"Zenodo",docs:"https://developers.zenodo.org/",base:"https://zenodo.org/api/records",params:({q,page})=>({q,size:20,page:page+1})},
 dictionary:{name:"Wiktionary",docs:"https://www.mediawiki.org/wiki/API:Search",base:"https://en.wiktionary.org/w/api.php",params:({q,page})=>({action:"query",list:"search",srsearch:q,format:"json",origin:"*",srlimit:20,sroffset:page*20})},
 nws:{name:"National Weather Service (US)",docs:"https://www.weather.gov/documentation/services-web-api",geo:true,base:"https://api.weather.gov/points/",path:({lat,lon})=>lat.toFixed(4)+","+lon.toFixed(4),params:()=>({})}
};
export const catalog = {
 "OpenStreetMap":"https://www.openstreetmap.org/", "Vatican IIIF":"https://digi.vatlib.it/", "Pleiades":"https://pleiades.stoa.org/", "Perseus":"https://www.perseus.tufts.edu/", "Europeana (key)":"https://pro.europeana.eu/page/apis", "Smithsonian (key)":"https://www.si.edu/openaccess", "EIA (key)":"https://www.eia.gov/opendata/", "OpenAQ (key)":"https://docs.openaq.org/", "OpenAlex (access policy)":"https://docs.openalex.org/", "JPL Horizons (proxy may be required)":"https://ssd-api.jpl.nasa.gov/doc/horizons.html", "CERN":"https://opendata.cern.ch/", "RCSB PDB":"https://www.rcsb.org/", "Getty":"https://www.getty.edu/research/tools/vocabularies/"
};
export function requestURL(id, input={}) {
 const s=sources[id]; if(!s)throw Error("Unknown source");
 const {q="",lat,lon,page=0}=input;
 if(!Number.isInteger(page)||page<0||page>100)throw Error("Invalid page");
 if(s.geo && (!Number.isFinite(lat)||Math.abs(lat)>90||!Number.isFinite(lon)||Math.abs(lon)>180))throw Error("Choose location first");
 if(!s.geo && !q.trim())throw Error("Enter a query");
 const u=new URL(s.base+(s.path?s.path({lat,lon}):""));
 for(const [k,v] of Object.entries(s.params({q,lat,lon,page})))u.searchParams.set(k,v);
 return u.href;
}
export async function retrieve(id,input,{fetcher=fetch,cache=null,maxAge=300000,now=Date.now}={}){
 const url=requestURL(id,input), key="public:"+url;
 const old=cache?await cache.get(key):null;
 if(old && now()-Date.parse(old.retrievedAt)<maxAge)return {...old,status:"cached"};
 try {
  const response=await fetcher(url,{signal:AbortSignal.timeout(15000),credentials:"omit",referrerPolicy:"no-referrer"});
  if(!response.ok)throw Error("HTTP "+response.status);
  const raw=await response.json();
  const result={source:id,url,retrievedAt:new Date(now()).toISOString(),status:"live",raw};
  if(cache)await cache.set(key,result);return result;
 }catch(e){if(old)return {...old,status:"stale",error:String(e)};throw e;}
}
