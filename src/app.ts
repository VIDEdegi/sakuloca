import {LitElement,html,css,nothing} from 'lit';
import {customElement,state,property} from 'lit/decorators.js';
import {live} from 'lit/directives/live.js';
import {styleMap} from 'lit/directives/style-map.js';
import {getCurrentWindow} from '@tauri-apps/api/window';
import type {UnlistenFn} from '@tauri-apps/api/event';
import {choose,rpc,openFile,bytes,date,unixDate,basename,timecode,desktop,copyText,type Folder,type MediaFile,type SearchResponse,type Status,type SearchSort,type MediaKind} from './api';
import {styles} from './styles';
import {initWindowState} from './window-state';
import './release-controls';
import './update-controls';
import type {ReleaseControls} from './release-controls';


// Small line icons inherit the control's text colour. Every control keeps a text label.
const drawings={
  search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5',
  add:'M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7ZM9 13h6m-3-3v6',
  photo:'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM3 16l5-5 5 5 3-3 5 5M17 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z',
  sound:'M3 10v4m4.5-9v14M12 2.5v19M16.5 8v8M21 10v4',
  filter:'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h4m4 0h10M11 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM18 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM11 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  tiles:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
  scan:'M3 8V5q0-2 2-2h3m8 0h3q2 0 2 2v3m0 8v3q0 2-2 2h-3m-8 0H5q-2 0-2-2v-3M3 12h18M8 8h8M8 16h5',
  settings:'M10 3h4l.5 2 2 1 2-.5 2 3.5-1.5 1.5v3L20.5 15l-2 3.5-2-.5-2 1-.5 2h-4l-.5-2-2-1-2 .5-2-3.5L5 13.5v-3L3.5 9l2-3.5 2 .5 2-1zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.5 9a2.5 2.5 0 1 1 4 2q-1.5 1-1.5 2.5M12 16.5v.1',
  pause:'M8 5v14M16 5v14',
  play:'M6 4l13 8-13 8Z',
};
const icon=(name:keyof typeof drawings)=>html`<svg class="ui-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d=${drawings[name]}></path></svg>`;

@customElement('media-thumbnail')
class Thumbnail extends LitElement {
  @property({type:Number}) fileId=0;
  @state() private url='';
  @state() private failed=false;
  private observer?:IntersectionObserver;
  private loading=false;
  private attempts=0;
  private visible=false;
  static styles=css`:host{display:block;overflow:hidden}img{width:100%;height:100%;object-fit:cover;display:block}span{height:100%;display:grid;place-items:center;color:#7f8b9b;font:12px 'Segoe UI',sans-serif}span[role=button]{cursor:pointer;padding:8px;text-align:center}`;
  connectedCallback(){
    super.connectedCallback();
    this.observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){
        this.visible=true;this.observer?.disconnect();void this.load()
      }
    },{rootMargin:'250px'});
    this.observer.observe(this)
  }
  disconnectedCallback(){this.observer?.disconnect();this.visible=false;super.disconnectedCallback()}
  updated(changed:Map<string,unknown>){
    if(changed.has('fileId')&&changed.get('fileId')!==undefined){
      this.url='';this.failed=false;this.attempts=0;
      if(this.visible)void this.load()
    }
  }
  private async load(){
    if(this.loading||!this.fileId)return;
    this.loading=true;
    const id=this.fileId;
    try{
      const result=await rpc<{url:string}>('preview',{id,thumbnail:true});
      if(this.isConnected&&this.fileId===id){this.url=result.url;this.failed=false;this.attempts=0}
    }catch{
      if(!this.isConnected||this.fileId!==id)return;
      if(this.attempts<2){
        this.attempts++;
        const expected=this.attempts;
        setTimeout(()=>{if(this.isConnected&&this.fileId===id&&expected===this.attempts)void this.load()},1200*expected)
      }else this.failed=true
    }finally{
      this.loading=false;
      if(this.isConnected&&this.visible&&this.fileId!==id)void this.load()
    }
  }
  render(){
    if(this.url)return html`<img src=${this.url} alt="" loading="lazy" decoding="async">`;
    if(this.failed)return html`<span role="button" tabindex="0" title="クリックで再試行" @click=${(event:Event)=>{event.stopPropagation();this.failed=false;this.attempts=0;void this.load()}}>画像を読み込めません<br>再試行</span>`;
    return html`<span>読み込み中</span>`
  }
}

@customElement('media-search-app')
class App extends LitElement {
  static styles=styles;
  @state() private folders:Folder[]=[];
  @state() private status?:Status;
  @state() private results:SearchResponse={items:[],total:0,offset:0,semantic:false};
  @state() private query='';
  @state() private imageQuery='';
  @state() private mediaKind:MediaKind='image';
  @state() private audioPreview?:{url:string;file:MediaFile};
  @state() private audioPosition=0;
  @state() private cueMessage='';
  private readonly audioCues=new Map<string,Map<number,string>>();
  private cueKey(file:MediaFile){
    return JSON.stringify([file.id,file.path,file.mtime_ns,file.size])
  }
  private cueTime(file:MediaFile){
    const player=this.renderRoot.querySelector<HTMLAudioElement>('#audio-preview audio');
    const relative=player?.currentTime??0;
    return Math.max(0,Math.floor(((file.start_ms??0)+relative*1000)/1000))
  }
  private addCue(file:MediaFile){
    const key=this.cueKey(file);
    const cues=this.audioCues.get(key)??new Map<number,string>();
    const t=this.cueTime(file);
    if(t*1000>=(file.duration_ms??Infinity)){
      this.cueMessage='末尾より前の位置を選んでください。';return
    }
    if(!cues.has(t))cues.set(t,'');
    this.audioCues.set(key,cues);
    this.cueMessage=timecode(t*1000)+' の見出しを入力できます。';
    this.requestUpdate();
    void this.updateComplete.then(()=>this.renderRoot.querySelector<HTMLInputElement>('#cue-'+t)?.select())
  }
  private async copyCues(file:MediaFile){
    const cues=this.audioCues.get(this.cueKey(file));
    if(!cues?.size)return;
    const lines=[...cues].sort(([a],[b])=>a-b).map(([t,n])=>timecode(t*1000)+' '+(n.trim()||'見出しなし'));
    const copied=await copyText(lines.join('\n')).catch(()=>false);
    if(this.audioPreview?.file===file)this.cueMessage=copied?'時刻と見出しをコピーしました。':'コピーできませんでした。クリップボードの許可を確認してください。'
  }
  private renderCues(file:MediaFile){
    const cues=this.audioCues.get(this.cueKey(file));
    return html`<details class="cues">
      <summary>編集用の時刻メモ（${cues?.size??0}）</summary>
      <p class="note">元の音声の時刻を秒単位で記録します。同じ秒は１件にまとめます。メモはアプリ終了時に消えます。</p>
      <div class="cue-actions">
        <button @click=${()=>this.addCue(file)}>現在位置を記録</button>
        <button ?disabled=${!cues?.size} @click=${()=>this.copyCues(file)}>一覧をコピー</button>
      </div>
      <div role="status" class="note">${this.cueMessage}</div>
      ${[...(cues??[])].sort(([a],[b])=>a-b).map(([t,name])=>{
        const label=timecode(t*1000);
        return html`<div class="cue-line"><label for=${'cue-'+t}>${label}</label>
          <input id=${'cue-'+t} placeholder="見出し" maxlength="160" .value=${live(name)}
            @input=${(e:Event)=>cues!.set(t,(e.target as HTMLInputElement).value)}>
          <button aria-label=${label+' のメモを削除'} @click=${()=>{
            cues!.delete(t);if(!cues!.size)this.audioCues.delete(this.cueKey(file));
            this.cueMessage=label+' のメモを削除しました。';this.requestUpdate();
            this.renderRoot.querySelector<HTMLButtonElement>('.cue-actions button')?.focus()
          }}>削除</button></div>`
      })}
    </details>`
  }
  private audioRequest=0;
  @state() private referenceUrl='';
  @state() private filename='';
  @state() private format='';
  @state() private dateAfter='';
  @state() private dateBefore='';
  @state() private folderFilter='';
  @state() private sort:SearchSort='date_desc';
  @state() private pageSize=(()=>{const n=Number(localStorage.getItem('display-page-size'));return [30,60,120,200].includes(n)?n:60})();
  @state() private pageInput='';
  @state() private view:'grid'|'list'='grid';
  @state() private error='';
  @state() private dismissedError='';
  @state() private busy=false;
  @state() private preview?:{url:string;file:MediaFile};
  @state() private previewIndex=-1;
  @state() private zoom=1;
  @state() private previewBaseWidth=0;
  @state() private theme=localStorage.getItem('theme')||'system';
  @state() private recent=this.loadRecent();
  @state() private toast='';
  @state() private toastKind:'info'|'error'='info';
  @state() private notice?:{version:string;notes:string};
  @state() private dragging=false;
  private pollTimer?:ReturnType<typeof setTimeout>;
  private toastTimer?:ReturnType<typeof setTimeout>;
  private polling=false;
  private pendingSearch?:number;
  private windowCleanup?:()=>void;
  private dragCleanup?:UnlistenFn;
  private themeMedia=matchMedia('(prefers-color-scheme: dark)');
  private themeListener=()=>{if(this.theme==='system')this.applyTheme()};
  private keyboard=(event:KeyboardEvent)=>{
    const preview=this.renderRoot.querySelector<HTMLDialogElement>('#preview');
    if(preview?.open){
      if(event.key==='ArrowLeft'){event.preventDefault();void this.movePreview(-1);return}
      if(event.key==='ArrowRight'){event.preventDefault();void this.movePreview(1);return}
      if(event.key==='+'||event.key==='='){event.preventDefault();this.zoom=Math.min(4,this.zoom+.25);return}
      if(event.key==='-'){event.preventDefault();this.zoom=Math.max(.25,this.zoom-.25);return}
      if(event.key==='0'){event.preventDefault();this.zoom=1;return}
    }
    if((event.ctrlKey||event.metaKey)&&event.key==='k'){event.preventDefault();this.renderRoot.querySelector<HTMLInputElement>('#query')?.focus()}
    else if(event.ctrlKey&&event.key==='w'){event.preventDefault();void this.run(()=>desktop('close'))}
    else if(event.key==='F1'){event.preventDefault();void this.help()}
  };
  private loadRecent(){
    try{const value=JSON.parse(localStorage.getItem('recent-searches')||'[]');return Array.isArray(value)?value.filter(item=>typeof item==='string').slice(0,8):[]}catch{return[]}
  }
  connectedCallback(){
    super.connectedCallback();
    window.addEventListener('keydown',this.keyboard);
    this.themeMedia.addEventListener('change',this.themeListener);
    void this.initialize();
    this.schedulePoll();
    this.applyTheme();
    void initWindowState().then(cleanup=>{if(this.isConnected)this.windowCleanup=cleanup;else cleanup()}).catch(()=>{});
    void this.watchDrop();
  }
  disconnectedCallback(){
    super.disconnectedCallback();
    window.removeEventListener('keydown',this.keyboard);
    this.themeMedia.removeEventListener('change',this.themeListener);
    clearTimeout(this.pollTimer);clearTimeout(this.toastTimer);
    this.windowCleanup?.();this.dragCleanup?.();
    this.stopAudio();
  }
  private applyTheme(){const dark=this.theme==='dark'||this.theme==='system'&&this.themeMedia.matches;this.setAttribute('theme',dark?'dark':'light');localStorage.setItem('theme',this.theme)}
  private async watchDrop(){
    try{
      this.dragCleanup=await getCurrentWindow().onDragDropEvent(event=>{
        if(event.payload.type==='enter'||event.payload.type==='over'){this.dragging=true;return}
        this.dragging=false;
        if(event.payload.type==='drop'){
          const path=event.payload.paths[0];
          if(path)void this.dropPath(path)
        }
      });
      if(!this.isConnected){this.dragCleanup();this.dragCleanup=undefined}
    }catch{}
  }
  private async dropPath(path:string){
    const extension=path.split('.').pop()?.toLowerCase()||'';
    if(['jpg','jpeg','png','webp'].includes(extension)){await this.run(()=>this.setImageQuery(path));return}
    await this.run(async()=>{
      if(!confirm(`「${basename(path)}」を検索対象フォルダーとして追加しますか？`))return;
      this.folders=await rpc<Folder[]>('add_folder',{path});
      await this.refresh();this.notify('フォルダーを追加しました')
    })
  }
  private async initialize(){try{await this.refresh();await this.search()}catch(e){this.error=String(e)}}
  private async run(action:()=>Promise<unknown>){try{await action()}catch(e){this.error=String(e);this.dismissedError=''}}
  private async refresh(){const [status,folders]=await Promise.all([rpc<Status>('status'),rpc<Folder[]>('folders')]);this.status=status;this.folders=folders}
  private schedulePoll(delay?:number){
    clearTimeout(this.pollTimer);
    const running=!!this.status?.running||this.status?.progress.phase==='pausing';
    this.pollTimer=setTimeout(()=>void this.poll(),delay??(running?1500:5000))
  }
  private async poll(){
    if(this.polling||this.busy){this.schedulePoll();return}
    this.polling=true;
    try{
      const wasRunning=!!this.status?.running;
      await this.refresh();
      if(wasRunning&&!this.status?.running){
        const added=this.status?.progress.processed||0;
        const failures=this.status?.progress.errors||0;
        if(this.status?.progress.phase==='error'){
          this.notify(this.status.progress.last_error||'解析でエラーが発生しました。設定のエラー一覧を確認してください。','error')
        }else if(failures>0){
          this.notify(`解析が終了しました。${added}${this.status?.analysis_kind==='audio'?'区間':'枚'}を追加し、${failures}件のエラーがあります。`,'error')
        }else if(added>0){
          this.notify(`解析が完了しました。${added}${this.status?.analysis_kind==='audio'?'区間':'枚'}を追加しました。`)
        }else{
          this.notify('解析が終了しました。')
        }
        await this.search(this.results.offset)
      }
    }catch(e){this.error=String(e);this.dismissedError=''}
    finally{this.polling=false;this.schedulePoll()}
  }
  private notify(message:string,kind:'info'|'error'='info'){
    this.toast=message;this.toastKind=kind;
    clearTimeout(this.toastTimer);
    this.toastTimer=setTimeout(()=>this.toast='',8000)
  }
  private async addFolder(){await this.run(async()=>{const path=await choose('folder');if(!path)return;this.folders=await rpc<Folder[]>('add_folder',{path});await this.refresh()})}
  private async folderAction(folder:Folder,action:string){await this.run(async()=>{if(action==='remove'&&!confirm(`「${folder.path}」を検索対象から外します。元のファイルは変更しません。`))return;const disabling=action==='enable'&&!!folder.enabled;await rpc('folder_action',{id:folder.id,action,enabled:!folder.enabled});if((action==='remove'||disabling)&&this.folderFilter===String(folder.id))this.folderFilter='';await this.refresh();await this.search()})}
  private async index(){await this.run(async()=>{await rpc('start',{kind:this.mediaKind});await this.refresh()})}
  private async pause(){await this.run(async()=>{await rpc('pause');await this.refresh()})}
  private async search(offset=0){
    this.pendingSearch=offset;
    if(this.busy)return;
    this.busy=true;this.error='';
    try{
      while(this.pendingSearch!==undefined){
        const nextOffset=this.pendingSearch;
        this.pendingSearch=undefined;
        try{
          const result=await rpc<SearchResponse>('search',{
            kind:this.mediaKind,text:this.query,image:this.imageQuery,filename:this.filename,format:this.format,
            after:this.dateAfter,before:this.dateBefore,folder:this.folderFilter,sort:this.sort,
            offset:nextOffset,limit:this.pageSize
          });
          if(this.pendingSearch===undefined){
            this.results=result;
            this.renderRoot.querySelector('.results')?.scrollTo({top:0})
          }
        }catch(e){if(this.pendingSearch===undefined){this.error=String(e);this.dismissedError=''}}
      }
    }finally{this.busy=false}
  }
  private async setImageQuery(path:string){
    this.mediaKind='image';this.format='';this.stopAudio();this.closeDialog('#audio-preview');
    this.imageQuery=path;this.query='';this.referenceUrl='';
    try{this.referenceUrl=(await rpc<{url:string}>('reference_preview',{path})).url}catch{}
    await this.search()
  }
  private async imageSearch(){await this.run(async()=>{const path=await choose('image');if(path)await this.setImageQuery(path)})}
  private clearImageQuery(){this.imageQuery='';this.referenceUrl='';void this.search()}
  private rememberSearch(text:string){
    const value=text.trim();if(!value)return;
    this.recent=[value,...this.recent.filter(item=>item!==value)].slice(0,8);
    localStorage.setItem('recent-searches',JSON.stringify(this.recent))
  }
  private useRecent(value:string){this.query=value;this.imageQuery='';this.referenceUrl='';void this.search()}
  private clearRecent(){this.recent=[];localStorage.removeItem('recent-searches')}
  private async changeKind(kind:MediaKind){
    if(kind===this.mediaKind)return;
    if(kind==='audio'&&!this.status?.audio){this.error='音声対応版のアプリとWorkerを使用してください。';this.dismissedError='';return}
    this.stopAudio();this.closeDialog('#audio-preview');this.closeDialog('#preview');
    this.mediaKind=kind;this.imageQuery='';this.referenceUrl='';this.format='';
    this.results={items:[],total:0,offset:0,semantic:false};
    await this.search()
  }
  private stopAudio(){
    ++this.audioRequest;
    this.renderRoot.querySelector<HTMLAudioElement>('#audio-preview audio')?.pause();
    this.audioPreview=undefined;
  }
  private hasFilters(){return!!(this.query||this.imageQuery||this.filename||this.format||this.dateAfter||this.dateBefore||this.folderFilter)}
  private async clearFilters(){
    this.query='';this.imageQuery='';this.referenceUrl='';this.filename='';this.format='';this.dateAfter='';this.dateBefore='';this.folderFilter='';this.sort='date_desc';
    await this.search()
  }
  private chips(){
    const result:{label:string;clear:()=>void}[]=[];
    if(this.query)result.push({label:`検索語「${this.query}」`,clear:()=>{this.query='';void this.search()}});
    if(this.imageQuery)result.push({label:`参照画像 ${basename(this.imageQuery)}`,clear:()=>this.clearImageQuery()});
    if(this.filename)result.push({label:`名前「${this.filename}」`,clear:()=>{this.filename='';void this.search()}});
    if(this.format)result.push({label:`形式 ${this.format.toUpperCase()}`,clear:()=>{this.format='';void this.search()}});
    if(this.dateAfter)result.push({label:`更新日 ${this.dateAfter} 以降`,clear:()=>{this.dateAfter='';void this.search()}});
    if(this.dateBefore)result.push({label:`更新日 ${this.dateBefore} まで`,clear:()=>{this.dateBefore='';void this.search()}});
    if(this.folderFilter){const folder=this.folders.find(item=>String(item.id)===this.folderFilter);result.push({label:`フォルダー ${folder?basename(folder.path):this.folderFilter}`,clear:()=>{this.folderFilter='';void this.search()}})}
    return result
  }
  private goPage(page:number){
    const pages=Math.max(1,Math.ceil(this.results.total/this.pageSize));
    const target=Math.min(Math.max(1,Math.floor(page)),pages);
    void this.search((target-1)*this.pageSize)
  }
  private changePageSize(value:number){
    this.pageSize=value;localStorage.setItem('display-page-size',String(value));void this.search(0)
  }
  private async showPreview(file:MediaFile){
    if(file.kind==='audio'){
      this.renderRoot.querySelector<HTMLAudioElement>('#audio-preview audio')?.pause();
      await this.run(async()=>{
        const request=++this.audioRequest;
        const result=await rpc<{url:string;file:MediaFile}>('preview',{id:file.id,segment_id:file.segment_id});
        if(request!==this.audioRequest||!this.isConnected)return;
        this.cueMessage='';this.audioPreview=result;this.audioPosition=result.file.start_ms||0;
        await this.updateComplete;
        if(request!==this.audioRequest||!this.isConnected)return;
        const dialog=this.renderRoot.querySelector<HTMLDialogElement>('#audio-preview');
        if(!dialog?.open)dialog?.showModal()
      });return;
    }
    await this.run(async()=>{
      this.previewIndex=this.results.items.findIndex(item=>item.id===file.id);
      await this.loadPreview(file)
    })
  }
  private async moveAudio(direction:'previous'|'next'){
    const file=this.audioPreview?.file;
    const segment=file?.[direction==='previous'?'previous_segment_id':'next_segment_id'];
    if(file&&segment)await this.showPreview({...file,segment_id:segment})
  }
  private async loadPreview(file:MediaFile){
    this.preview=await rpc<{url:string;file:MediaFile}>('preview',{id:file.id});
    this.zoom=1;this.previewBaseWidth=0;
    await this.updateComplete;
    const dialog=this.renderRoot.querySelector<HTMLDialogElement>('#preview');
    if(!dialog?.open)dialog?.showModal();
    requestAnimationFrame(()=>{const image=this.renderRoot.querySelector<HTMLImageElement>('#preview img');if(image?.complete)this.fitPreview(image)})
  }
  private async movePreview(delta:number){
    const items=this.results.items;
    if(items.length<2)return;
    const index=(this.previewIndex+delta+items.length)%items.length;
    this.previewIndex=index;
    await this.run(()=>this.loadPreview(items[index]))
  }
  private fitPreview(image:HTMLImageElement){const container=this.renderRoot.querySelector<HTMLElement>('.preview-image');if(container&&image.naturalWidth&&container.clientHeight){this.previewBaseWidth=Math.min(image.naturalWidth,container.clientWidth,container.clientHeight*image.naturalWidth/image.naturalHeight)}}
  private async settings(){await this.updateComplete;this.renderRoot.querySelector<HTMLDialogElement>('#settings')?.showModal()}
  private async help(){await this.updateComplete;await this.renderRoot.querySelector<ReleaseControls>('release-controls[mode=assistant]')?.openHelp()}
  private openErrors(){void this.renderRoot.querySelector<ReleaseControls>('release-controls[mode=assistant]')?.showErrors(0,this.mediaKind)}
  private closeDialog(id:string){this.renderRoot.querySelector<HTMLDialogElement>(id)?.close()}
  private phase(){const audio=this.status?.analysis_kind==='audio';const phases:Record<string,string>={waiting_idle:'PCの操作が止まるのを待機中',idle:'解析待機中',loading:'モデルを読み込み中',scanning:'追加・変更を確認中',indexing:audio?'音声の区間を解析中':'写真を解析中',pausing:audio?'現在の区間を保存して停止中':'現在の写真を保存して停止中',paused:'解析を一時停止',error:'解析でエラーが発生'};return phases[this.status?.progress.phase||'idle']||'状態を確認中'}
  @state() private filtersOpen=false;

  private audioMark(file:MediaFile){
    const start=file.start_ms??0,end=file.end_ms??0,total=file.duration_ms??0;
    const position=total>0&&start>=0&&start<end&&end<=total
      ?html`<span class="segment-track" aria-hidden="true"><span style=${styleMap({left:(100*start/total)+'%',width:(100*(end-start)/total)+'%'})}></span></span>`
      :nothing;
    return html`<div class="audio-mark">
      <strong>${timecode(start)} – ${timecode(end)}</strong>
      ${position}
      <span class="listen">${icon('play')}区間を開く</span>
    </div>`;
  }

  private emptyResults(done:number,pending:number,folders:Folder[],filtered:boolean){
    const s=this.status;
    const audio=this.mediaKind==='audio';
    const kind=audio?'音声':'写真';
    if(!s||this.busy)return html`<p class="guide-status" role="status">${!s?'起動しています…':'検索しています…'}</p>`;
    const chooseFolder=()=>this.renderRoot.querySelector<HTMLInputElement>('.folder-line input')?.focus();
    const steps=['フォルダーを選ぶ',kind+'を解析','言葉で検索'];
    const step=!folders.length||folders.every(f=>f.status==='offline')?0:done&&(!pending||filtered)?2:1;
    let title,detail,action;
    if(!s.model_bytes){
      title='検索用のAIモデルを準備';
      detail='写真や音声をこのPC内で比べるために使います。設定画面でモデルを選ぶか、公式配布から取得してください。';
      action=html`<button class="primary" @click=${this.settings}>${icon('settings')}モデルと設定</button>`;
    }else if(filtered&&done&&folders.some(f=>f.status!=='offline')){
      title='条件に合う'+kind+'が見つかりません';
      detail='絞り込みを解除して一覧を確認するか、検索語を短くしてみてください。';
      action=html`<button class="primary" @click=${this.clearFilters}>条件をクリア</button>`;
    }else if(s.running){
      title=this.phase()||'解析中';
      const same=(s.analysis_kind||'image')===this.mediaKind;
      detail=same?'解析が終わると一覧を更新します。途中で止めるときは、画面下の「一時停止」を使えます。':'現在は'+(audio?'写真':'音声')+'を解析中です。完了してから'+kind+'の解析を開始できます。';
    }else if(!this.folders.length){
      title=kind+'のあるフォルダーを選びましょう';
      detail='PCや外付けドライブから、まずは少量のファイルが入ったフォルダーを選んでください。中のサブフォルダーも対象です。';
      action=html`<button class="primary" @click=${this.addFolder}>${icon('add')}フォルダーを追加</button>`;
    }else if(!folders.length){
      title='検索するフォルダーを選んでください';
      detail='左の一覧で、検索したいフォルダーにチェックを入れます。';
      action=html`<button class="primary" @click=${chooseFolder}>フォルダー一覧へ</button>`;
    }else if(folders.every(f=>f.status==='offline')){
      title='フォルダーに接続できません';
      detail='ドライブの接続と保存場所を確認し、差分更新を実行してください。';
      action=html`<button class="primary" @click=${this.index}>${icon('scan')}差分更新 / 解析</button>`;
    }else if(done&&!pending){
      title=kind+'を確認しましょう';
      detail='一覧を再読み込みするか、フォルダーを確認して差分更新を試してください。';
      action=html`<button @click=${()=>this.search()}>一覧を再読み込み</button>`;
    }else{
      title=pending?'残りの'+kind+'を解析しましょう':kind+'を検索できるようにする';
      const target=folders.length===1?'「'+basename(folders[0].path)+'」':folders.length+'個のフォルダー';
      detail=target+'の'+kind+'をこのPC内で解析します。'+(audio?'写真を解析済みでも、音声は別に解析します。':'写真を追加したときも、差分更新で新しい写真を検索できます。');
      action=html`<button class="primary" @click=${this.index}>${icon('scan')}${pending?'解析を再開':'差分更新 / 解析'}</button>`;
    }
    return html`<div class="guide">
      ${s.model_bytes?html`<ol aria-label="検索までの手順">${steps.map((text,i)=>html`<li aria-current=${i===step?'step':nothing}><span aria-hidden="true">${i<step?'✓':i+1}</span>${text}</li>`)}</ol>`:nothing}
      <h2 role="status">${title}</h2><p>${detail}</p>${action}
      ${!this.folders.length?html`<p class="guide-note">クラウドで見ているだけのファイルは、先にPCへ保存してください。</p>`:nothing}
      ${audio?html`<details><summary>対応する音声と検索のしくみ</summary><p>WAV（非圧縮PCM 16bit）・MP3・FLAC。モノラルまたはステレオ、8〜96kHz、1ファイル24時間以内。30秒ずつ、5秒重ねて解析します。完全な無音は言葉の検索から除外します。</p></details>`:nothing}
    </div>`;
  }

  private sortLabel(){const labels:Record<SearchSort,string>={date_desc:'更新日（新しい順）',date_asc:'更新日（古い順）',name_asc:'名前（A→Z）',name_desc:'名前（Z→A）',size_desc:'サイズ（大きい順）',size_asc:'サイズ（小さい順）'};return labels[this.sort]}
  render(){
    const s=this.status;
    const start=this.results.offset;
    const total=this.results.total;
    const audio=this.mediaKind==='audio';
    const itemUnit=audio?'区間':'枚';
    const viewJobs=(audio?s?.audio?.jobs:s?.jobs)||{};
    const jobs=(s?.running?(s.analysis_kind==='audio'?s.audio?.jobs:s.jobs):viewJobs)||{};
    const progressUnit=(s?.running?s.analysis_kind==='audio':audio)?'区間':'枚';
    const done=(viewJobs.done||0)+(viewJobs.skipped||0);
    const pending=(viewJobs.pending||0)+(viewJobs.processing||0);
    const progressDone=(jobs.done||0)+(jobs.skipped||0);
    const progressPending=(jobs.pending||0)+(jobs.processing||0);
    const pages=Math.max(1,Math.ceil(total/this.pageSize));
    const page=Math.floor(start/this.pageSize)+1;
    const bannerError=this.error||s?.progress.last_error||'';
    const chips=this.chips();
    const filtersActive=this.hasFilters();
    const enabledFolders=this.folders.filter(folder=>folder.enabled);
    return html`
<div class="layout">
<aside><div class="brand"><span class="wordmark">${icon('search')}SakuLoca</span><small>サクロカ · このPCで処理</small></div>
<div class="side-label">検索先 <button class="quiet" @click=${this.addFolder} ?disabled=${s?.running} aria-label="フォルダーを追加">${icon('add')}追加</button></div>
<div class="folders">${this.folders.map(f=>html`<div class="folder" data-selected=${!!f.enabled}><div class="folder-line"><input type="checkbox" aria-label=${`${f.path} を検索対象にする`} .checked=${!!f.enabled} ?disabled=${s?.running} @change=${()=>this.folderAction(f,'enable')}><span class="folder-name" title=${f.path}>${basename(f.path)}</span><button class="quiet" aria-label=${basename(f.path)+" を検索対象から外す"} title="検索対象から外す（元のファイルは残ります）" ?disabled=${s?.running} @click=${()=>this.folderAction(f,'remove')}>外す</button></div><div class="folder-path">${f.path}</div><div class="folder-state">${audio?f.audio_analyzed||0:f.analyzed||0}/${audio?f.audio_count||0:f.count}${audio?'件':'枚'} 解析済み${f.status==='offline'?' · 未接続':f.status==='partial'?' · 一部アクセス不可':''}${f.last_scan?` · 最終確認 ${unixDate(f.last_scan)}`:''}</div>${f.error?html`<div class="folder-state">${f.error}</div>`:nothing}</div>`)}${!this.folders.length?html`<p class="note">写真・音声のあるフォルダーを登録すると、ここに表示されます。</p>`:nothing}</div>
<div class="side-bottom"><button @click=${this.settings}>${icon('settings')}モデルと設定</button><button @click=${this.help}>${icon('help')}ヘルプ / アプリ情報</button><div class="note"><span class="status-dot"></span>このPC内で解析・検索<br>検索データ ${bytes((s?.database_bytes||0)+(s?.cache_bytes||0)+(s?.runtime_cache_bytes||0))}</div></div></aside>
<main class=${audio?'audio-mode':''}><header class="top"><div class="headline"><h1>${audio?"音声を探す":"写真を探す"}</h1><div class="media-switch" role="group" aria-label="検索対象"><button class=${!audio?'active':''} aria-pressed=${!audio} @click=${()=>this.changeKind('image')}>${icon('photo')}写真</button><button class=${audio?'active':''} aria-pressed=${audio} @click=${()=>this.changeKind('audio')}>${icon('sound')}音声</button></div></div>
<p class="subtitle">${audio?'音の種類で、録音の中から近い区間を探します。':'写っているものや場所を入力するか、似た写真を選んで探せます。'}</p>
${this.notice?html`<div class="notice" role="status"><div><strong>${this.notice.version} に更新できます。</strong><span>設定から変更内容を確認して更新できます。</span></div><button @click=${()=>{this.notice=undefined;void this.settings()}}>更新を確認</button><button class="quiet" @click=${()=>this.notice=undefined}>後で</button></div>`:nothing}
<form class="search" @submit=${(e:Event)=>{e.preventDefault();this.imageQuery='';this.referenceUrl='';this.rememberSearch(this.query);void this.search()}}><input id="query" class="search-input" aria-label=${audio?'音声を自然言語で検索':'写真を自然言語で検索'} placeholder=${audio?'例：雨の音、アラーム':'例：海辺の夕焼け、赤い傘'} .value=${this.query} @input=${(e:Event)=>this.query=(e.target as HTMLInputElement).value}>${!audio?html`<button type="button" @click=${this.imageSearch} ?disabled=${this.busy}>${icon('photo')}画像で探す</button>`:nothing}<button class="primary" ?disabled=${this.busy}>${icon('search')}${this.busy?'検索中…':'検索'}</button></form>
${this.imageQuery?html`<div class="image-query">${this.referenceUrl?html`<img class="reference" src=${this.referenceUrl} alt="参照画像のプレビュー">`:nothing}<span>参照画像：${basename(this.imageQuery)}</span><button class="quiet" @click=${this.clearImageQuery}>解除 ×</button></div>`:nothing}
<div class="search-tools">
${done && !this.query && !this.imageQuery ? html`<div class="examples"><span>検索例</span>${(audio?['雨','アラーム','拍手']:['海辺の夕焼け','赤い傘','猫']).map(word=>html`<button class="chip" ?disabled=${this.busy} @click=${()=>this.useRecent(word)}>${word}</button>`)}</div>`:nothing}
<button class="filter-toggle" aria-controls="filters" aria-expanded=${this.filtersOpen} @click=${()=>this.filtersOpen=!this.filtersOpen}>${icon('filter')}絞り込み・並び順 <span aria-hidden="true">${this.filtersOpen?'▴':'▾'}</span></button>
</div>
${this.recent.length?html`<div class="recent"><span>最近の検索：</span>${this.recent.map(value=>html`<button class="chip" @click=${()=>this.useRecent(value)}>${value}</button>`)}<button class="quiet" @click=${this.clearRecent}>履歴を消去</button></div>`:nothing}
<div id="filters" class="filters" ?hidden=${!this.filtersOpen}><label>ファイル名 <input class="filename" placeholder="名前の一部" .value=${this.filename} @change=${(e:Event)=>{this.filename=(e.target as HTMLInputElement).value;void this.search()}}></label><label>形式 <select .value=${this.format} @change=${(e:Event)=>{this.format=(e.target as HTMLSelectElement).value;void this.search()}}><option value="">すべて</option>${audio?html`<option value="wav">WAV</option><option value="mp3">MP3</option><option value="flac">FLAC</option>`:html`<option value="jpg">JPEG</option><option value="png">PNG</option><option value="webp">WebP</option>`}</select></label><label>フォルダー <select class="folder-filter" .value=${this.folderFilter} @change=${(e:Event)=>{this.folderFilter=(e.target as HTMLSelectElement).value;void this.search()}}><option value="">すべて</option>${enabledFolders.map(folder=>html`<option value=${folder.id}>${basename(folder.path)}</option>`)}</select></label>${this.results.semantic?html`<span class="order-note">言葉・画像の検索結果は似ている順</span>`:html`<label>並び順 <select .value=${this.sort} @change=${(e:Event)=>{this.sort=(e.target as HTMLSelectElement).value as SearchSort;void this.search()}}><option value="date_desc">更新日（新しい順）</option><option value="date_asc">更新日（古い順）</option><option value="name_asc">名前（A→Z）</option><option value="name_desc">名前（Z→A）</option><option value="size_desc">サイズ（大きい順）</option><option value="size_asc">サイズ（小さい順）</option></select></label>`}<label>更新日 <input aria-label="更新日の開始" type="date" .value=${this.dateAfter} @change=${(e:Event)=>{this.dateAfter=(e.target as HTMLInputElement).value;void this.search()}}> 〜 <input aria-label="更新日の終了" type="date" .value=${this.dateBefore} @change=${(e:Event)=>{this.dateBefore=(e.target as HTMLInputElement).value;void this.search()}}></label><button ?disabled=${!filtersActive||this.busy} @click=${this.clearFilters}>条件をクリア</button><span class="kbd">Ctrl + K で検索</span></div>
${chips.length?html`<div class="chips">${chips.map(chip=>html`<button class="chip" @click=${chip.clear}>${chip.label} ×</button>`)}</div>`:nothing}
</header>
${bannerError&&this.dismissedError!==bannerError?html`<div class="error" role="alert"><span>${bannerError}</span><button class="quiet" @click=${()=>{this.dismissedError=bannerError;this.error=''}} aria-label="エラーを閉じる">閉じる</button></div>`:nothing}
<div class="toolbar"><div role="status"><strong>${total.toLocaleString()}${itemUnit}</strong> <span>${this.results.semantic?'似ている順 · 類似度は正解率ではありません':!total&&!filtersActive?'':`${this.sortLabel()} · ${filtersActive?"絞り込み中":"一覧"}`}</span></div><div class="view-buttons" role="group" aria-label="表示形式"><button class=${this.view==='grid'?'active':''} aria-label="タイル表示" aria-pressed=${this.view==='grid'} @click=${()=>this.view='grid'}>${icon('tiles')}タイル</button><button class=${this.view==='list'?'active':''} aria-label="リスト表示" aria-pressed=${this.view==='list'} @click=${()=>this.view='list'}>${icon('list')}リスト</button></div></div>
${this.results.interpreted_query?html`<p class="note" role="status">音の種類「${this.results.interpreted_query}」として検索しました。</p>`:nothing}<section class=${`results ${this.busy?'loading':''}`} aria-label="検索結果" aria-busy=${this.busy}>${total?html`<div class=${this.view}>${this.results.items.map(file=>html`<button class="card" @click=${()=>this.showPreview(file)} aria-label=${audio?`${file.name} ${timecode(file.start_ms||0)}から${timecode(file.end_ms||0)}の再生画面を開く`:`${file.name} をプレビュー`}>${audio?html`${this.audioMark(file)}`:html`<media-thumbnail .fileId=${file.id}></media-thumbnail>`}<div class="card-info"><div class="card-name" title=${file.name}>${file.name}</div><div class="card-meta">${file.format.toUpperCase()} · ${bytes(file.size)}${file.silent?' · 無音（検索対象外）':''}${file.score!==undefined?` · 類似度 ${file.score.toFixed(3)}`:''}</div>${this.view==='list'?html`<div class="card-meta">${date(file.mtime_ns)} · ${file.path}</div>`:nothing}</div></button>`)}</div>`:this.emptyResults(done,pending,enabledFolders,filtersActive)}</section>
<footer><div><div class=${s?.running?'busy':''}>${!s?.running && s?.progress.phase==='idle' ? (!s.model_bytes||!enabledFolders.length?'検索の準備':pending?'未解析の項目があります':done?'検索できます':'検索の準備') : this.phase()} ${s?.running?html`<progress aria-label="解析の進み具合" max=${Math.max(progressDone+progressPending,1)} value=${progressDone}></progress>`:nothing}</div><div class="progress-text">解析済み ${progressDone}${progressUnit} · 待ち ${progressPending}${progressUnit} · ${(jobs.error||0)>0?html`<button class="linkish" @click=${()=>{const kind=s?.running?s.analysis_kind||'image':this.mediaKind;void this.renderRoot.querySelector<ReleaseControls>('release-controls[mode=assistant]')?.showErrors(0,kind)}}>エラー ${jobs.error}件</button>`:html`<span>エラー 0件</span>`}${s?.running?` · ${s.speed.toFixed(2)}${progressUnit}/秒`:''}${audio?` · 音声 ${s?.audio?.analyzed||0}/${s?.audio?.total||0}件`:''}</div></div><div class="pager">${pages>1?html`<button ?disabled=${start===0||this.busy} @click=${()=>this.goPage(1)} aria-label="最初のページ">最初</button><button ?disabled=${start===0||this.busy} @click=${()=>this.search(Math.max(0,start-this.pageSize))}>前へ</button><span>${start+1}–${Math.min(start+this.pageSize,total)} / ${total}</span><input class="page-input" type="number" min="1" max=${pages} aria-label="ページ番号" .value=${String(page)} @change=${(e:Event)=>this.goPage(Number((e.target as HTMLInputElement).value)||1)}><span>/ ${pages}</span><button ?disabled=${start+this.pageSize>=total||this.busy} @click=${()=>this.search(start+this.pageSize)}>次へ</button><button ?disabled=${start+this.pageSize>=total||this.busy} @click=${()=>this.goPage(pages)} aria-label="最後のページ">最後</button>`:nothing}<label class="page-size">表示 <select .value=${String(this.pageSize)} @change=${(e:Event)=>this.changePageSize(Number((e.target as HTMLSelectElement).value))}><option value="30">30</option><option value="60">60</option><option value="120">120</option><option value="200">200</option></select></label>${s?.running?html`<button @click=${this.pause}>${icon('pause')}一時停止</button>`:html`<button @click=${this.index} ?disabled=${!s?.model_bytes||!this.folders.some(f=>f.enabled)}>${icon('scan')}差分更新 / 解析</button>`}</div></footer></main></div>
<dialog id="settings"><div class="dialog-header"><h2>モデルと設定</h2><button class="quiet" @click=${()=>this.closeDialog('#settings')} aria-label="設定を閉じる">閉じる</button></div><release-controls .status=${s} .mediaKind=${this.mediaKind} @refresh-needed=${()=>this.refresh()}></release-controls><update-controls @update-found=${(e:Event)=>{this.notice=(e as CustomEvent<{version:string;notes:string}>).detail}} @notify=${(e:Event)=>this.notify((e as CustomEvent<{message:string}>).detail.message,'error')}></update-controls><div class="setting"><label>表示テーマ</label><select aria-label="表示テーマ" .value=${this.theme} @change=${(e:Event)=>{this.theme=(e.target as HTMLSelectElement).value;this.applyTheme()}}><option value="system">Windowsの設定に合わせる</option><option value="light">ライト</option><option value="dark">ダーク</option></select></div><div class="dialog-actions"><button @click=${()=>this.closeDialog('#settings')}>閉じる</button></div></dialog>
<release-controls mode="assistant" .status=${s} .mediaKind=${this.mediaKind} @refresh-needed=${()=>this.refresh()}></release-controls>
<dialog id="audio-preview" class="audio-dialog" @close=${this.stopAudio}><div class="dialog-header"><h2>${this.audioPreview?.file.name||'音声の再生'}</h2><button class="quiet" @click=${()=>{this.stopAudio();this.closeDialog('#audio-preview')}} aria-label="音声プレビューを閉じる">閉じる</button></div>${this.audioPreview?html`<p>検索で見つかった区間：${timecode(this.audioPreview.file.match_start_ms??this.audioPreview.file.start_ms??0)} – ${timecode(this.audioPreview.file.match_end_ms??this.audioPreview.file.end_ms??0)}</p><p>再生範囲（前後5秒を含む）：${timecode(this.audioPreview.file.start_ms||0)} – ${timecode(this.audioPreview.file.end_ms||0)}（全体 ${timecode(this.audioPreview.file.duration_ms||0)}）</p><audio controls preload="metadata" src=${this.audioPreview.url} @timeupdate=${(event:Event)=>{this.audioPosition=(this.audioPreview?.file.start_ms||0)+(event.target as HTMLAudioElement).currentTime*1000}} @error=${()=>this.notify('この区間を再生できません。元のファイルを開いて確認してください。','error')}></audio><p class="note">元ファイルの位置：${timecode(this.audioPosition)} · 境目の音を確認できるよう、前後も含めて再生します。${this.audioPreview.file.silent?'この区間は完全な無音です。':''}</p>
${this.renderCues(this.audioPreview.file)}
<div class="dialog-actions"><button ?disabled=${!this.audioPreview.file.previous_segment_id} @click=${()=>this.moveAudio('previous')}>前の区間</button><button ?disabled=${!this.audioPreview.file.next_segment_id} @click=${()=>this.moveAudio('next')}>次の区間</button><button @click=${()=>this.run(()=>openFile(this.audioPreview!.file.id))}>元のファイル全体を開く</button><button @click=${()=>this.run(()=>openFile(this.audioPreview!.file.id,true))}>保存場所を開く</button><button @click=${()=>this.run(()=>copyText(this.audioPreview!.file.path).then(()=>this.notify('パスをコピーしました')))}>パスをコピー</button></div><p class="path">${this.audioPreview.file.path}</p>`:nothing}</dialog>
<dialog id="preview" class="preview-dialog"><div class="dialog-header"><strong>${this.preview?.file.name}</strong><button class="quiet" @click=${()=>this.closeDialog('#preview')} aria-label="プレビューを閉じる">閉じる</button></div><div class="preview-tools"><button @click=${()=>this.movePreview(-1)} ?disabled=${this.results.items.length<2} aria-label="前の写真">前の写真</button><span>${this.previewIndex+1} / ${this.results.items.length}</span><button @click=${()=>this.movePreview(1)} ?disabled=${this.results.items.length<2} aria-label="次の写真">次の写真</button><button @click=${()=>this.zoom=Math.max(.25,this.zoom-.25)} aria-label="縮小">縮小</button><span>${Math.round(this.zoom*100)}%</span><button @click=${()=>this.zoom=Math.min(4,this.zoom+.25)} aria-label="拡大">拡大</button><button @click=${()=>this.zoom=1}>画面に合わせる</button><span class="space"></span><button @click=${()=>this.run(()=>copyText(this.preview!.file.path).then(()=>this.notify('パスをコピーしました')))}>パスをコピー</button><button @click=${()=>this.run(async()=>{const path=this.preview!.file.path;this.closeDialog('#preview');await this.setImageQuery(path)})}>この写真に似た画像</button><button @click=${()=>this.run(()=>openFile(this.preview!.file.id))}>元のファイルを開く</button><button @click=${()=>this.run(()=>openFile(this.preview!.file.id,true))}>保存場所を開く</button></div><div class="preview-image"><div class="preview-canvas">${this.preview?html`<img src=${this.preview.url} alt=${this.preview.file.name} @load=${(event:Event)=>this.fitPreview(event.target as HTMLImageElement)} style=${styleMap({width:this.previewBaseWidth?`${this.previewBaseWidth*this.zoom}px`:'auto',maxWidth:this.previewBaseWidth?'none':'100%',maxHeight:this.previewBaseWidth?'none':'100%'})}>`:nothing}</div></div>${this.preview?html`<div class="preview-info"><span>${date(this.preview.file.mtime_ns)}</span><span>${bytes(this.preview.file.size)}</span><span>${this.preview.file.format.toUpperCase()}</span><span class="kbd">←/→ で移動 · +/- で拡大縮小 · 0 で戻す</span></div><div class="path">${this.preview.file.path}</div>`:nothing}</dialog>
${this.toast?html`<div class=${`toast ${this.toastKind}`} role="status" @click=${()=>this.toast=''}><span>${this.toast}</span><button class="quiet" @click=${(e:Event)=>{e.stopPropagation();this.toast=''}} aria-label="通知を閉じる">閉じる</button></div>`:nothing}
${this.dragging?html`<div class="drop-overlay"><div>画像をドロップで類似検索<br><span>フォルダーをドロップで登録</span></div></div>`:nothing}`
  }
}
