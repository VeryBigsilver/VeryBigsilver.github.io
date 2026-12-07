import MarkdownIt from 'markdown-it';
import katex from 'katex';
const md = new MarkdownIt({html:false});
export const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function artifact(code,info,attrs){
 let height=650,title='HTML artifact';
 const settings=text=>{
  const pattern=/\s*(height\s*=\s*(?:"\d+"|'\d+'|\d+)|title\s*=\s*(?:"[^"]*"|'[^']*'))\s*/gy;
  let pos=0,match,values={};
  while((match=pattern.exec(text))){const [key,...rest]=match[1].split('=');values[key.trim()]=rest.join('=').trim().replace(/^(["'])(.*)\1$/,'$2');pos=pattern.lastIndex;}
  if(!text.trim()||pos!==text.length)return false;
  if(values.height)height=Math.max(100,Math.min(10000,Number(values.height)));
  if(values.title!==undefined)title=values.title;
  return true;
 };
 settings(info);
 if(code.length&&settings(code[0]))code=code.slice(1);
 const html=code.join('\n');
 // A separate, opaque origin keeps scripts and styles local to each artifact.
 const defaults='<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>:root{color-scheme:light;--text-normal:#202124;--background-primary:#fff;--background-secondary:#f1f3f5;--background-modifier-border:#cbd0d6;--interactive-accent:#5865f2}body{margin:0;background:#fff;color:#202124;font-family:Arial,sans-serif}</style>';
 const document=/<!doctype\s|<html[\s>]/i.test(html)?(/<head(?:\s[^>]*)?>/i.test(html)?html.replace(/<head(?:\s[^>]*)?>/i,m=>m+defaults):defaults+html):`<!doctype html><html><head>${defaults}</head><body>${html}</body></html>`;
 return `<div class="artifact" ${attrs}><iframe title="${escape(title)}" width="100%" height="${height}" style="display:block;width:100%;max-width:100%;border:0" sandbox="allow-scripts" srcdoc="${escape(document)}"></iframe></div>`;
}
md.inline.ruler.before('escape','math',(s,silent)=>{
  if(s.src[s.pos]!=='$') return false;
  const d=s.src.startsWith('$$',s.pos)?'$$':'$'; let end=s.pos+d.length;
  for(;end<s.src.length;end++){if(s.src[end]==='\\'){end++;continue;}if(s.src.startsWith(d,end))break;}
  if(end===s.src.length)return false;
  if(!silent){const t=s.push('math','',0);t.content=s.src.slice(s.pos+d.length,end);t.block=d.length===2;}
  s.pos=end+d.length;return true;
});
md.renderer.rules.math=(ts,i,o,e)=>{const t=ts[i];e.mathCount++;try{return katex.renderToString(t.content,{displayMode:t.block,throwOnError:true,strict:false,trust:false});}catch(err){e.warnings.push({line:e.line,kind:'math',message:err.message});return `<span class="error">${escape(t.content)}</span>`;}};
md.inline.ruler.before('link','wiki',(s,silent)=>{const m=/^(!?)\[\[([^\]\n]+)\]\]/.exec(s.src.slice(s.pos));if(!m)return false;if(!silent){const t=s.push(m[1]?'wiki_image':'wiki_link','',0);t.content=m[2];}s.pos+=m[0].length;return true;});
function img(target,label,width,e){const src=e.resolveImage(target,e.line);if(!src)return `<span class="error">이미지 누락: ${escape(target)}</span>`;const w=/^\d+$/.test(width||'')?Number(width):null;e.images.push({target,src,width:w,line:e.line});return `<img src="${escape(src)}" alt="${escape(label)}"${w?` width="${w}"`:''} style="max-width:100%;height:auto">`;}
md.renderer.rules.wiki_image=(ts,i,o,e)=>{const [p,w]=ts[i].content.split('|');return img(p,p,w,e);};
md.renderer.rules.image=(ts,i,o,e)=>img(ts[i].attrGet('src'),ts[i].content,null,e);
md.renderer.rules.wiki_link=(ts,i,o,e)=>{const [target,label]=ts[i].content.split('|');const resolved=e.resolveReference?.(target)||{};e.links.push({target,targetId:resolved.targetId,url:resolved.url,line:e.line});if(resolved.warning)e.warnings.push({...resolved.warning,line:e.line});const attr=resolved.targetId?` data-obsidian-ref="${escape(resolved.targetId)}"`:'';return resolved.url?`<a class="note-link"${attr} href="${escape(resolved.url)}"${resolved.scheduled?' title="공개 예정 글"':''}>${escape(label||target)}</a>`:`<span class="note-link"${attr} title="연결되지 않은 노트: ${escape(target)}">${escape(label||target)}</span>`;};
export function render(source,resolveImage=()=>null,options={}){
 const e={warnings:[],images:[],links:[],headings:[],mathCount:0,line:1,resolveImage,resolveReference:options.resolveReference};const lines=source.replace(/\r\n?/g,'\n').split('\n');if(lines.at(-1)==='')lines.pop();const out=options.diagnosticsOnly?{push(){},join(){return '';}}:[];let seenH2=false;
 for(let i=0;i<lines.length;i++){
  e.line=i+1;const prefix=/^\s*/.exec(lines[i])[0];const col=[...prefix].reduce((n,c)=>c==='\t'?n+4-n%4:n+1,0);let content=lines[i].slice(prefix.length);const attrs=`data-line="${i+1}" style="margin-left:${col*.5}em"`;
  const attached=/^(.+?)(`{3,}|~{3,})artifact(?:\s.*)?$/.exec(content);
  if(attached){out.push(`<div class="line" ${attrs}>${md.renderInline(attached[1],e)}</div>`);content=content.slice(attached[1].length);}
  const fence=/^(`{3,}|~{3,})(.*)$/.exec(content);
  if(fence){const code=[],start=i;while(++i<lines.length&&!new RegExp(`^\\s*${fence[1][0]}{${fence[1].length},}\\s*$`).test(lines[i]))code.push(lines[i]);if(i===lines.length)e.warnings.push({line:start+1,kind:'code',message:'닫히지 않은 코드 블록'});const info=fence[2].trim();out.push(/^artifact(?:\s|$)/.test(info)?artifact(code,info.slice(8).trim(),attrs):`<pre ${attrs}><code class="language-${escape(info)}">${escape(code.join('\n'))}</code></pre>`);continue;}
  if(!content){out.push(`<div class="blank" data-line="${i+1}" aria-hidden="true"></div>`);continue;}
  if(/^(?:---+|\*\*\*+|___+)\s*$/.test(content)){out.push('<hr>');continue;}
  if(content.startsWith('$$')&&content.indexOf('$$',2)<0){const start=i;while(++i<lines.length){content+='\n'+lines[i];if(lines[i].includes('$$'))break;}if(i===lines.length)e.warnings.push({line:start+1,kind:'math',message:'닫히지 않은 블록 수식'});}
  const h=/^(#{1,6})\s+(.+)$/.exec(content);if(h){if(h[1].length===2){if(seenH2)out.push('<div class="blank section-gap" aria-hidden="true"><br></div>');seenH2=true;}const slug=`obsidian-heading-${e.headings.length+1}`;e.headings.push({depth:h[1].length,slug,text:h[2]});out.push(`<h${h[1].length} id="${slug}" ${attrs}>${md.renderInline(h[2],e)}</h${h[1].length}>`);continue;}
  const b=/^([-+*]|\d+[.)])\s+(.*)$/.exec(content);
  if(b)out.push(`<div class="line list-line" ${attrs}><span class="marker">${escape(/\d/.test(b[1])?b[1]:'•')}</span><span>${md.renderInline(b[2],e)}</span></div>`);
  else out.push(`<div class="line" ${attrs}>${md.renderInline(content,e)}</div>`);
 }
 return {html:options.diagnosticsOnly?undefined:`<article class="obsidian-post">${out.join('\n')}</article>`,...e,resolveImage:undefined,resolveReference:undefined};
}
