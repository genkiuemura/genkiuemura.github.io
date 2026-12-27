import { readFileSync } from 'node:fs'
import { parse } from 'csv-parse/sync'
import { section } from './text'

const notes=section('文献表','各分野の説明').split('\n')

export const lists = [
  ['epistemology','ゲティア以降の認識論'],
  ['free-will','自由意志'],
  ['perception','知覚の哲学'],
  ['social-cognition','社会的認知'],
  ['wellbeing','福利・幸福の哲学'],
  ['phenomenology-ndl','国会図書館の個人送信で読める現象学関連文献'],
  ['neokantian-ndl','国会図書館の個人送信で読める新カント派関連文献'],
  ['brentano-ndl','国会図書館の個人送信で読めるブレンターノ学派関連文献'],
].map(([key,title])=>{
  const note=notes.find(n=>n.startsWith('- '+title+'：'))
  if(!note)throw Error(`「文献表」の「各分野の説明」に「- ${title}：説明」の行が必要です`)
  const summary=note.slice(title.length+3).trim()
  const slug='bib-'+key
  const raw=readFileSync('public/'+slug+'.csv')
  const data: Record<string,string>[] = parse(raw,{record_delimiter:['\r\n','\n','\r'],columns:true,bom:true,skip_empty_lines:true})
  const entries=data.map(r=>{
    const url=r.URL, extra=r.補助URL
    for(const link of [url,extra]) if(link && !/^https?:\/\//i.test(link)) throw Error('Invalid link in '+slug)
    return {
      id:r.ID||r.番号, topic:r.分野||r.主題||'第'+r.主章+'章',
      related:r.関連章?.split(',').filter(Boolean).map(n=>'第'+n+'章')||[],
      author:r['著者・訳者']||r['著者・編者']||r['著者・編者等']||r.著者等,
      year:r.年||r['刊年・年度'], title:r.題名||r.表題||r.書誌,
      citation:r['掲載誌・出版社等']||r['収録誌・書籍・出版社・頁']||r['掲載誌・巻号・頁／訳者・出版社等']||r['掲載誌・収録書・訳者・出版者'],
      kind:r.区分||r.種別, access:r.アクセス||r.リンク種別||r.リンクの種類,
      url,extra,source:r.引用元の例,
      note:r.備考||r['論点・参照関係']||r['論点・注記']||r['論点・追跡経路']||r['論点・探索経路']
    }
  })
  const topics=Array.from(new Set(entries.map(e=>e.topic)))
  return {key,title,summary,slug,entries,topics}
})
