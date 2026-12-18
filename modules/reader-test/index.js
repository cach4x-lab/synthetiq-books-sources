(() => {
  const repo = 'https://github.com/cach4x-lab/synthetiq-books-sources';
  const image = 'https://raw.githubusercontent.com/cach4x-lab/synthetiq-books-sources/main/modules/reader-test/icon.png';
  const item = {id:'reader-test-1',title:'Reader Test (Original Sample)',href:repo,image};
  function check(id,expected) { if(id!==expected) throw Error('Unknown test item'); }
  globalThis.SynthetiqModule = {
    async searchResults(query,page=1) { const q=String(query||'').toLowerCase().trim(); return {items:page===1&&(!q||q==='__feed:popular'||q==='__feed:latest'||item.title.toLowerCase().includes(q))?[item]:[],hasMore:false}; },
    async extractDetails(id) { check(id,item.id); return {...item,description:'Original test image only. No live manga connection.'}; },
    async extractChapters(id) { check(id,item.id); return [{id:'reader-test-ch-1',title:'PNG test',href:repo,number:1,language:'en'}]; },
    async extractImages(id) { check(id,'reader-test-ch-1'); return [image]; }
  };
})();
