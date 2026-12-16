import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const publicRoot = path.resolve('public');
const htmlFiles = fs.readdirSync(publicRoot, { recursive: true }).filter((file) => file.endsWith('.html'));

function localTarget(sourceFile, reference) {
  const clean = reference.split(/[?#]/)[0];
  if (!clean || /^(?:https?:|mailto:|tel:|data:|javascript:)/.test(clean)) return null;
  if (clean === '/') return path.join(publicRoot, 'index.html');
  if (clean.startsWith('/')) return path.join(publicRoot, clean.slice(1));
  return path.resolve(publicRoot, path.dirname(sourceFile), clean);
}

test('every internal link and asset resolves', () => {
  const failures = [];
  for (const file of htmlFiles) {
    const html = fs.readFileSync(path.join(publicRoot, file), 'utf8');
    const references = [...html.matchAll(/(?:href|src)=["']([^"']+)["']/g)].map((match) => match[1]);
    const ids = new Set([...html.matchAll(/\sid=["']([^"']+)["']/g)].map((match) => match[1]));
    for (const reference of references) {
      if (reference.startsWith('#')) {
        if (reference.length > 1 && !ids.has(reference.slice(1))) failures.push(`${file}: ${reference}`);
        continue;
      }
      const target = localTarget(file, reference);
      if (target && !fs.existsSync(target)) {
        failures.push(`${file}: ${reference}`);
        continue;
      }
      const hash = reference.includes('#') ? reference.split('#')[1] : '';
      if (target && hash && target.endsWith('.html')) {
        const targetHtml = fs.readFileSync(target, 'utf8');
        const targetIds = new Set([...targetHtml.matchAll(/\sid=["']([^"']+)["']/g)].map((match) => match[1]));
        if (!targetIds.has(hash)) failures.push(`${file}: ${reference}`);
      }
    }
  }
  assert.deepEqual(failures, []);
});

test('XML sitemap only publishes existing pages', () => {
  const sitemap = fs.readFileSync(path.join(publicRoot, 'sitemap.xml'), 'utf8');
  const urls = [...sitemap.matchAll(/<loc>https:\/\/portfolio-joao-paulo\.joaopg-coelho\.chatgpt\.site([^<]*)<\/loc>/g)].map((match) => match[1] || '/');
  assert.ok(urls.length >= 18);
  for (const url of urls) {
    const target = url === '/' ? path.join(publicRoot, 'index.html') : path.join(publicRoot, url.replace(/^\//, ''));
    assert.ok(fs.existsSync(target), `Missing sitemap target: ${url}`);
  }
});

test('every route shares the same global experience shell', () => {
  for (const file of htmlFiles) {
    const html = fs.readFileSync(path.join(publicRoot, file), 'utf8');
    assert.match(html, /<header class="header">/, `${file}: missing global header`);
    assert.match(html, /class="mobile-nav"/, `${file}: missing mobile navigation`);
    assert.match(html, /<main\b/, `${file}: missing main landmark`);
    assert.match(html, /<footer class="site-footer container">/, `${file}: missing global footer`);
    assert.match(html, /<link rel="stylesheet" href="\/styles\.css"/, `${file}: missing shared stylesheet`);
    assert.match(html, /<script src="\/script\.js\?v=[a-f0-9]{10}"><\/script>/, `${file}: missing shared interactions`);
  }
});

test('all case studies participate in one continuous portfolio journey', () => {
  const caseFiles = [
    'lift-case.html',
    'lumi.html',
    'case.html',
    'lab-virtual.html',
    'lxd-creator.html',
    'cubicare.html',
  ];
  const script = fs.readFileSync(path.join(publicRoot, 'script.js'), 'utf8');

  for (const file of caseFiles) {
    for (const localizedFile of [file, path.join('en', file)]) {
      const html = fs.readFileSync(path.join(publicRoot, localizedFile), 'utf8');
      assert.match(html, /class="[^"]*case-page/, `${localizedFile}: missing case page shell`);
      assert.match(html, /class="[^"]*case-body container/, `${localizedFile}: missing shared reading body`);
      assert.match(html, /class="back-link/, `${localizedFile}: missing return navigation`);
    }

    const slug = file.replace(/\.html$/, '');
    assert.ok(script.includes(`slug: '${slug}'`), `${file}: missing from project sequence`);
  }

  assert.match(script, /case-pagination/);
  assert.match(script, /aria-current', 'location'/);
});

test('localized navigation, headings and case anchors are consistent', () => {
  for (const file of htmlFiles) {
    const html = fs.readFileSync(path.join(publicRoot, file), 'utf8');
    const other = file.startsWith('en/') ? file.slice(3) : 'en/' + file;
    assert.ok(html.includes('href="/' + other + '" class="lang-toggle"'), file);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, file);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length, file);
    assert.equal((html.match(/class="case-section /g) || []).length, ids.filter(id => id.startsWith('case-section-')).length, file);
    if (file.endsWith('index.html')) assert.equal((html.match(/class="project-summary"/g) || []).length, 6);
  }
});

test('gallery images match the six case covers in both languages', () => {
  for (const locale of ['', 'en/']) {
    const readPage = file => fs.readFileSync(path.join(publicRoot, file), 'utf8');
    const home = readPage(locale + 'index.html');
    const entries = [...home.matchAll(/<a class="pick[^"]*"[^>]*href="\/([^"]+)">\s*<img src="([^"]+)"/g)];
    assert.equal(entries.length, 6);
    assert.equal(new Set(entries.map(match => match[2])).size, 6);
    let noteCount = 0;
    for (const [, file, cover] of entries) {
      assert.equal(path.dirname(file), locale ? 'en' : '.');
      const page = readPage(file);
      assert.equal(page.match(/class="case-hero-image cover-media">\s*<img [^>]*src="([^"]+)"/)?.[1], cover, file);
      noteCount += (page.match(/class="process-note"/g) || []).length;
    }
    assert.equal(noteCount, 6);
    assert.doesNotMatch(home, /id="(?:notes|about)"/);
  }
});

test('project cards and both main reading sequences stay aligned', () => {
  const script = fs.readFileSync(path.join(publicRoot, 'script.js'), 'utf8');
  const order = [...script.matchAll(/\{ slug: '([^']+)'/g)].map(m=>m[1]);
  for(const locale of ['', 'en/']){
    const html = fs.readFileSync(path.join(publicRoot, locale, 'index.html'),'utf8');
    const targets = [...html.matchAll(/class="pick"[^>]*href="([^"]+)"/g)].map(m=>path.basename(m[1],'.html'));
    assert.deepEqual(targets,order);
    assert.equal((html.match(/class="work-copy"/g)||[]).length,6);
    for(const slug of order){
      const page=fs.readFileSync(path.join(publicRoot, locale,slug+'.html'),'utf8');
      assert.match(page,/id="decision"/);
      if(slug==='lift-case'){
        assert.match(page,/id="case-section-governance"/);
        assert.doesNotMatch(page,/(?:↓ |-)70%/);
      }
      if(slug==='lab-virtual') assert.doesNotMatch(page,/economizados por ano|saved per year/);
    }
  }
});

test('all portfolio pages expose a shareable preview and an existing image', () => {
  for(const file of htmlFiles){
    const s=fs.readFileSync(path.join(publicRoot,file),'utf8');
    for(const tag of ['title','description','url','image','image:alt']){
      const tags=[...s.matchAll(new RegExp('<meta property="og:'+tag+'" content="([^"]+)"','g'))];
      assert.equal(tags.length,1,file+' '+tag);
      if(tag==='image')assert.ok(fs.existsSync(path.join(publicRoot,new URL(tags[0][1]).pathname)),file);
    }
    assert.match(s,/rel="icon"/);
  }
});
test('recruiter pages offer localized PDFs and the exploration links to comparison',()=>{
 for(const en of [false,true]){
   const folder=path.join(publicRoot,en?'en':'');
   const page=fs.readFileSync(path.join(folder,'perfil.html'),'utf8');
   for(const role of ['design-systems','design-ops','product-design']){
     const filename='cv-'+role+'-'+(en?'en':'pt')+'.pdf';
     assert.ok(page.includes(filename));
     assert.equal(fs.readFileSync(path.join(publicRoot,filename)).subarray(0,4).toString(),'%PDF');
   }
   assert.match(fs.readFileSync(path.join(folder,'theme-studio.html'),'utf8'),/index.html\?compare=ibmec#impact/);
 }
});
