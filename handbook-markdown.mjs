
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const slug=s=>s.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu,'').trim().replace(/\s+/g,'-');
function inline(s,ids){return esc(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_,label,url)=>{const [file,anchor]=url.split('#');if(ids[file])url='#'+ids[file]+(anchor?'-'+anchor:'');else if(file==='STARTER_KIT.json')url='STARTER_KIT_CARDS.html';else if(file.endsWith('.md'))return `${label} <small class="source">(${file})</small>`;return `<a href="${url}">${label}</a>`;}).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*([^*]+)\*/g,'<em>$1</em>');}
export function markdown(text,id,ids={}){
const render=s=>inline(s,ids);const lines=text.split(/\r?\n/);let html='',i=0;while(i<lines.length){const line=lines[i];if(!line.trim()){i++;continue;}const heading=line.match(/^(#{1,6}) (.+)$/);if(heading){html+=`<h${heading[1].length} id="${id}-${slug(heading[2])}">${render(heading[2])}</h${heading[1].length}>`;i++;continue;}
 if(line.startsWith('|')&&lines[i+1]?.match(/^\|[\s:|-]+\|$/)){const split=s=>s.trim().slice(1,-1).split('|').map(s=>render(s.trim()));html+='<div class="table-wrap"><table><thead><tr>'+split(line).map(s=>'<th>'+s+'</th>').join('')+'</tr></thead><tbody>';i+=2;while(lines[i]?.startsWith('|')){html+='<tr>'+split(lines[i++]).map(s=>'<td>'+s+'</td>').join('')+'</tr>';}html+='</tbody></table></div>';continue;}
 if(/^(- |\d+\. )/.test(line)){const ordered=/^\d/.test(line),tag=ordered?'ol':'ul';html+='<'+tag+'>';while(lines[i]&&new RegExp(ordered?'^\\d+\\. ':'^- ').test(lines[i]))html+='<li>'+render(lines[i++].replace(/^(- |\d+\. )/,''))+'</li>';html+='</'+tag+'>';continue;}
 if(line.startsWith('>')){let quote=[];while(lines[i]?.startsWith('>'))quote.push(lines[i++].replace(/^> ?/,''));html+='<blockquote>'+quote.map(s=>s?render(s):'<br><br>').join(' ')+'</blockquote>';continue;}
 let paragraph=[line];i++;while(lines[i]?.trim()&&!/^(#|\||>|- |\d+\. )/.test(lines[i]))paragraph.push(lines[i++]);html+='<p>'+render(paragraph.join(' '))+'</p>';
 }return html;}
