// 研究日誌の記事。「文章/研究日誌」の md（1記事＝1ファイル）。はてなから移した記事には「元記事」の欄がある。本文の見た目は diary.ts。
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { html, inline } from './text'
import { render } from './diary'
export type Post={id:string,path:string,date:string,title:string,tags:string[],body:string}
const dir='文章/研究日誌'
// 「日誌の下書き」の記事は、反映と公開の道具がこのフォルダに写してから組み立てる。
function read(file:string):Post{
  const where=`「日誌の記事 ${file.normalize('NFC')}」`
  const raw=readFileSync(dir+'/'+file,'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n')
  const head=raw.match(/^---\n([\s\S]*?)\n---(?:\n|$)/)
  if(!head)throw Error(`${where}の先頭に、--- で挟んだ「日時」「分類」「状態」の欄が必要です`)
  const info:Record<string,string>={}
  for(const line of head[1].split('\n')){const m=line.match(/^([^:：]+)[:：]\s*(.*)$/);if(m)info[m[1].trim()]=m[2].trim().replace(/^(["'])(.*)\1$/,'$2')}
  const d=(info['日時']||'').match(/^(\d{4})-(\d\d)-(\d\d)[ T](\d{1,2}):(\d\d)(?::(\d\d))?$/)
  if(!d)throw Error(`${where}の「日時」は 2026-12-30 14:05 の形で書いてください`)
  const [,y,mo,day,h,mi,sec='00']=d, hh=h.padStart(2,'0'), path=info['元記事']||''
  if(path&&!/^\d{4}\/\d\d\/\d\d\/\d{6}$/.test(path))throw Error(`${where}の「元記事」は変えないでください（2022/09/21/072000 の形）`)
  const id='journal-'+(path?path.replaceAll('/',''):`${y}${mo}${day}${hh}${mi}00`) // はてなから移した記事の住所は、元記事の番号で決まる
  const text=raw.slice(head[0].length).replace(/<!--[\s\S]*?-->/g,'').replace(/%%[\s\S]*?%%/g,'').trim()
  const h1=text.match(/^# +(.+)(?:\n|$)/)
  if(!h1)throw Error(`${where}の本文の一行目に「# 題名」を書いてください`)
  const body=text.slice(h1[0].length).trim()
  const draft=info['状態']!=='公開'
  if(!body&&!draft)throw Error(`${where}に本文がありません`)
  return {id,path,date:`${y}-${mo}-${day}T${hh}:${mi}:${sec}+09:00`,
    title:h1[1].trim()+(draft?'（下書き）':''),   // 下書きは確認用ページにだけ出る
    tags:(info['分類']||'').split(/[,、，]/).map(t=>t.trim()).filter(Boolean),
    body:render(body,id,where,html,inline)}
}
const posts:Post[]=(existsSync(dir)?readdirSync(dir).filter(f=>f.endsWith('.md')&&!f.startsWith('.')).map(read):[]).sort((a,b)=>b.date.localeCompare(a.date))
const twice=posts.find((p,i)=>posts.findIndex(q=>q.id===p.id)!==i)
if(twice)throw Error(`「研究日誌」に、日時が同じ記事があります（${twice.title}）。どちらかの「日時」を1分ずらしてください`)
export default posts
