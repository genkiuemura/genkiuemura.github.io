// 「文章」フォルダの md を読む。文章はすべてそちらで直す。
import { readFileSync, readdirSync } from 'node:fs'
import { Marked } from 'marked'
const marked=new Marked({breaks:true})
export const html=(s:string)=>String(marked.parse(s))
export const inline=(s:string)=>String(marked.parseInline(s))
export type Doc={name:string,info:Record<string,string>,title:string,body:string,lead:string,sections:{title:string,body:string}[]}
const docs:Record<string,Doc>={}
for(const file of readdirSync('文章')){
  const name=file.normalize('NFC').replace(/^\d+_/,'').replace(/\.md$/,'')
  if(!file.endsWith('.md')||file.startsWith('.')||file==='README.md')continue
  if(docs[name])throw Error(`「文章」に「${name}」が二つあります`)
  let raw=readFileSync('文章/'+file,'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n')
  const info:Record<string,string>={}
  const head=raw.match(/^---\n([\s\S]*?)\n---(?:\n|$)/)
  if(head){
    raw=raw.slice(head[0].length)
    for(const line of head[1].split('\n')){const m=line.match(/^([^:：]+)[:：]\s*(.*)$/);if(m)info[m[1].trim()]=m[2].trim().replace(/^(["'])(.*)\1$/,'$2')}
  }
  // <!-- --> と %% %% はメモ。ページには出さない
  raw=raw.replace(/<!--[\s\S]*?-->/g,'').replace(/%%[\s\S]*?%%/g,'').trim()
  const h1=raw.match(/^# +(.+)(?:\n|$)/)
  const body=(h1?raw.slice(h1[0].length):raw).trim()
  const [lead,...rest]=body.split(/^## +/m)
  docs[name]={name,info,title:h1?h1[1].trim():'',body,lead:lead.trim(),
    sections:rest.map(s=>{const i=s.indexOf('\n');return {title:(i<0?s:s.slice(0,i)).trim(),body:i<0?'':s.slice(i).trim()}})}
}
export function doc(name:string){
  if(!docs[name])throw Error(`「文章」に「${name}」のファイルがありません`)
  return docs[name]
}
export function titled(name:string){
  const d=doc(name)
  if(!d.title)throw Error(`「${name}」の一行目に「# 題名」が必要です`)
  return d
}
export function section(name:string,title:string){
  const s=doc(name).sections.find(s=>s.title===title)
  if(!s?.body)throw Error(`「${name}」に「## ${title}」とその中身が必要です`)
  return s.body
}
export function info(name:string,key:string){
  const v=doc(name).info[key]
  if(!v)throw Error(`「${name}」の先頭に「${key}: 」の行が必要です`)
  return v
}
