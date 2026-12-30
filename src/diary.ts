// 研究日誌の本文（md）を HTML にする。注、カード型のリンク、目次の囲みは、ここで見た目を付ける。
type Md=(s:string)=>string
const plain=(s:string)=>s.replace(/<[^>]+>/g,'').replace(/"/g,'&quot;').trim()
// [^1] の形の注
function footnotes(md:string,id:string,where:string,html:Md,inline:Md){
  const defs=new Map<string,string>()
  md=md.replace(/^\[\^([^\]\s]+)\][:：][ \t]*(.*(?:\n(?: {2,}|\t).+)*)$/gm,(_,k,t)=>{
    if(defs.has(k))throw Error(`${where}の注 [^${k}] が二つあります`)
    defs.set(k,t.replace(/\n[ \t]+/g,'\n').trim());return ''
  })
  const used:string[]=[]
  const link=(to:string,n:number,from='',title='')=>`<a href="./${id}.html#${to}-${n}"${from?` id="${from}-${n}"`:''}${title?` title="${title}"`:''}>*${n}</a>`
  md=md.replace(/\[\^([^\]\s]+)\]/g,(_,k)=>{
    if(!defs.has(k))throw Error(`${where}の [^${k}] に、対応する注「[^${k}]: …」がありません`)
    const again=used.includes(k);if(!again)used.push(k)
    const n=used.indexOf(k)+1
    return link('fn',n,again?'':'fnref',plain(inline(defs.get(k)!)).replace(/[*_\[\]`\\]/g,c=>`&#${c.charCodeAt(0)};`).replace(/\s+/g,' '))
  })
  const lost=[...defs.keys()].find(k=>!used.includes(k))
  if(lost)throw Error(`${where}の注 [^${lost}] が、本文のどこからも呼ばれていません`)
  return html(md)+used.map((k,i)=>`<p class="footnote" id="fn-${i+1}">${link('fnref',i+1)}<span>:</span><span>${inline(defs.get(k)!)}</span></p>`).join('\n')
}
export function render(md:string,id:string,where:string,html:Md,inline:Md){
  // リンク一つだけの行は、カードの形にする（後ろに <cite>…</cite> を付けてもよい）。箇条書きや引用の中はふつうのリンク
  const card=/^(\[(?:\\.|[^\]\[\\])*\]\((?!#)[^)\s]+\))(<cite>.*<\/cite>)?[ \t]*$/
  md=md.split(/\n{2,}/).map(b=>{
    const lines=b.split('\n')
    if(!lines.some(l=>card.test(l))||/^(?:<|>|\[\^|[-*+] |\d+[.)] |#)/.test(b))return b
    let out='',run:string[]=[]
    const flush=()=>{if(run.length)out+=inline(run.join('\n'));run=[]}
    for(const l of lines){const m=l.match(card)
      if(m){flush();out+=inline(m[1]).replace('<a ','<a class="journal-card" ')+(m[2]?inline(m[2]):'')}else run.push(l)}
    flush();return `<p>${out}</p>`
  }).join('\n\n')
  // 同じページの中へのリンクだけが並ぶ箇条書きは、目次の囲みにする
  md=md.replace(/(^|\n\n)((?:[ \t]*[-*] \[[^\]\n]*\]\(#[^)\s]*\)[ \t]*(?:\n(?!\n)|(?=\n\n|$)))+)/g,
    (_,a,l)=>a+html(l).trim().replace('<ul>','<ul class="table-of-contents">'))
  return footnotes(md,id,where,html,inline)
}
