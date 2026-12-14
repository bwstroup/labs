/* Concept library loader (SOP-012). One source of truth for what is taught; each app is a view of it.
   Usage: Concepts.view('felix', ['MA.CHG.01','MA.CHG.02']).then(({learner, concepts, level}) => …)
   - learner: shared/learners/<id>.json (level per domain, interests, access)
   - concepts: {code: record} from shared/concepts/<domain>/<code>.json
   - level(code): the learner's level for that concept's domain (0 to 5)
   Files are fetched next to this script, so it works on GitHub Pages and on a local server. */
(function(){
  const here=(document.currentScript&&document.currentScript.src)||location.href;
  const base=new URL('./',here).href, learnersBase=new URL('../learners/',here).href;
  const cache={};
  const get=url=>cache[url]||(cache[url]=fetch(url,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status+' '+url);return r.json()}));
  const concept=code=>get(`${base}${code.split('.')[0].toLowerCase()}/${code}.json`);
  const learner=id=>get(`${learnersBase}${id}.json`);
  async function view(id,codes){
    const [l,...cs]=await Promise.all([learner(id),...codes.map(concept)]);
    const concepts=Object.fromEntries(cs.map(c=>[c.code,c]));
    const level=code=>{const d=code.split('.')[0];const v=l.levels&&l.levels[d];return typeof v==='number'?v:0};
    return {learner:l,concepts,level};
  }
  window.Concepts={concept,learner,view};
})();
