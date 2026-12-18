(() => {
  const API='https://api.mangadex.org';
  const SITE='https://mangadex.org';
  const REPO='https://github.com/cach4x-lab/synthetiq-books-sources';
  const headers={Accept:'application/json','User-Agent':'Cach4xBooksMangaDex/0.1.0 ('+REPO+')'};
  const isId=s=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
  const locale=o=>o&&typeof o==='object'?(o.en||o['ja-ro']||Object.values(o).find(v=>typeof v==='string'&&v.trim())||''):'';
  async function get(path) {
    const r=await fetchv2(API+path,headers,'GET',null,{followRedirects:false,maxBytesHint:1048576});
    if(!r||r.status!==200||r.ok===false) throw Error('MangaDex API HTTP '+(r&&r.status||'unavailable')+'. No access workaround attempted.');
    let v; try {v=typeof r.json==='function'?await r.json():JSON.parse(r.body);} catch(e){throw Error('MangaDex did not return valid JSON.');}
    if(!v||v.result!=='ok'||!v.data) throw Error('Invalid MangaDex API response.');
    return v;
  }
  function item(m) {
    if(!m||m.type!=='manga'||!isId(m.id)||!m.attributes||m.attributes.contentRating!=='safe')return null;
    const a=m.attributes,t=locale(a.title); if(!t)return null;
    const c=(m.relationships||[]).find(x=>x.type==='cover_art'&&x.attributes&&typeof x.attributes.fileName==='string');
    const filename=c&&c.attributes.fileName;
    const image=filename&&/^[a-zA-Z0-9_.-]+$/.test(filename)&&!filename.includes('..')?'https://uploads.mangadex.org/covers/'+m.id+'/'+filename+'.256.jpg':undefined;
    return {id:m.id,title:t,href:SITE+'/title/'+m.id,...(image?{image}:{}),description:locale(a.description)+'\n\nSource: MangaDex. Catalogue test only; chapters not enabled.'};
  }
  async function searchResults(query,page=1) {
    const q=String(query||'').trim();const p=Number(page);
    if(!Number.isInteger(p)||p<1||p>500)throw Error('Invalid page');
    const offset=(p-1)*20;
    let path='/manga?limit=20&offset='+offset+'&contentRating%5B%5D=safe&availableTranslatedLanguage%5B%5D=en&includes%5B%5D=cover_art';
    if(q==='__feed:latest') path+='&order%5BlatestUploadedChapter%5D=desc';
    else if(!q||q==='__feed:popular')path+='&order%5BfollowedCount%5D=desc';
    else path+='&title='+encodeURIComponent(q)+'&order%5Brelevance%5D=desc';
    const v=await get(path);if(!Array.isArray(v.data)||!Number.isFinite(v.total))throw Error('Invalid MangaDex catalogue response');
    const seen=new Set();const items=v.data.map(item).filter(x=>x&&!seen.has(x.id)&&seen.add(x.id));
    return {items,hasMore:offset+v.data.length<v.total&&v.data.length>0&&p<500};
  }
  async function extractDetails(id) {
    if(!isId(id))throw Error('Invalid MangaDex title ID');
    const v=await get('/manga/'+id+'?includes%5B%5D=cover_art');const m=item(v.data);
    if(!m||m.id!==id)throw Error('Title unavailable or outside Safe catalogue');return m;
  }
  async function extractChapters(id){throw Error('Catalogue test only: chapter reading is not enabled.');}
  async function extractImages(id){throw Error('Catalogue test only: chapter reading is not enabled.');}
  const handlers={searchResults,extractDetails,extractChapters,extractImages};
  globalThis.SynthetiqModule=handlers;Object.assign(globalThis,handlers);
})();
