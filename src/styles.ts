import {css} from 'lit';
export const styles=css`
:host{--bg:#f5f6f8;--surface:#fff;--ink:#212936;--muted:#707b8b;--line:#e1e5ec;--accent:#4265d5;--tint:#edf1ff;display:block;height:100vh;color:var(--ink);background:var(--bg);font:14px/1.6 'Segoe UI','Yu Gothic UI',sans-serif}
:host([theme=dark]){--bg:#111722;--surface:#192130;--ink:#e6ecf5;--muted:#97a5b9;--line:#2b374b;--accent:#94b0ff;--tint:#26334e}
:host-context([theme=dark]){--bg:#111722;--surface:#192130;--ink:#e6ecf5;--muted:#97a5b9;--line:#2b374b;--accent:#94b0ff;--tint:#26334e}release-controls{display:block;height:auto} .check{display:flex!important;align-items:center;gap:8px;font-weight:400!important}.check input{flex:none}.capacity{display:grid;grid-template-columns:1fr auto;gap:6px}.capacity dd{margin:0}.setting-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}.setting-tabs button{padding:7px 10px}.preview-tools{flex-wrap:wrap} *{box-sizing:border-box}button,input,select{font:inherit}button{cursor:pointer;color:inherit;background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:8px 13px}button:hover{background:var(--tint)}button:disabled{opacity:.45;cursor:default}button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid var(--accent);outline-offset:2px}.primary{background:var(--accent);color:var(--bg);border-color:var(--accent);font-weight:600}.primary:hover{filter:brightness(1.08);background:var(--accent)}.quiet{border:0;background:transparent}.layout{display:grid;grid-template-columns:250px minmax(0,1fr);height:100%}aside{background:var(--surface);border-right:1px solid var(--line);display:flex;flex-direction:column;padding:24px 18px;min-height:0}.brand{font-size:18px;font-weight:700;letter-spacing:.02em}.brand small{display:block;font-weight:400;font-size:11px;color:var(--muted);margin-top:3px}.side-label{margin:28px 0 10px;color:var(--muted);font-size:12px;display:flex;justify-content:space-between;align-items:center}.folders{overflow:auto;flex:1}.folder{padding:10px 0;border-bottom:1px solid var(--line)}.folder-line{display:flex;align-items:center;gap:8px}.folder-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}.folder-path{font-size:11px;color:var(--muted);overflow-wrap:anywhere;margin:3px 0 3px 24px}.folder-state{margin-left:24px;font-size:11px;color:var(--muted)}.folder .quiet{padding:2px 6px}.side-bottom{border-top:1px solid var(--line);padding-top:15px;display:grid;gap:10px}main{display:flex;flex-direction:column;min-height:0;min-width:0}.top{padding:28px 34px 18px;background:var(--surface);border-bottom:1px solid var(--line)}h1{font-size:24px;line-height:1.3;margin:0 0 8px;font-weight:650}.subtitle{color:var(--muted);margin:0 0 20px}.search{display:flex;gap:10px;align-items:center}.search-input{min-width:0;flex:1;padding:12px 15px;font-size:16px;border:1px solid var(--line);border-radius:10px;color:var(--ink);background:var(--bg)}.filters{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;align-items:center}.filters label{color:var(--muted);font-size:12px}.filters input,.filters select,dialog select{padding:5px 8px;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:6px}.filename{width:150px}.image-query{margin-top:12px;color:var(--accent);font-size:13px}.toolbar{display:flex;justify-content:space-between;align-items:center;padding:16px 34px 12px;gap:12px}.toolbar strong{font-size:14px}.toolbar span{color:var(--muted);font-size:12px}.view-buttons{display:flex;gap:5px}.active{background:var(--tint);border-color:var(--accent);color:var(--accent)}.results{overflow:auto;flex:1;padding:0 34px 24px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(185px,1fr));gap:18px}.card{padding:0;overflow:hidden;text-align:left;border-radius:11px;background:var(--surface);width:100%}.card media-thumbnail{display:block;aspect-ratio:4/3;background:var(--line)}.card-info{padding:10px 12px}.card-name{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-weight:550}.card-meta{color:var(--muted);font-size:11px}.list{display:flex;flex-direction:column;gap:6px}.list .card{display:flex;align-items:center}.list .card media-thumbnail{width:95px;flex-shrink:0;aspect-ratio:4/3}.list .card-info{flex:1;min-width:0}.list .card-meta{font-size:12px}footer{padding:12px 34px;border-top:1px solid var(--line);background:var(--surface);display:flex;justify-content:space-between;gap:18px;align-items:center}.progress-text{font-size:12px;color:var(--muted)}progress{width:160px;height:5px;accent-color:var(--accent)}.pager{display:flex;align-items:center;gap:12px}.error{margin:10px 34px;padding:10px 14px;border-radius:8px;background:#9c2c2c;color:#fff;display:flex;justify-content:space-between;gap:12px;overflow-wrap:anywhere}.error button{color:white;background:transparent}.busy{color:var(--accent)}dialog{background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:14px;padding:25px;width:min(650px,90vw);max-height:90vh}dialog::backdrop{background:#0008}dialog h2{margin-top:0;font-size:20px}.dialog-header{display:flex;align-items:center;justify-content:space-between;gap:20px}.setting{margin:20px 0}.setting label{display:block;font-weight:600;margin-bottom:6px}.path{overflow-wrap:anywhere;color:var(--muted);font-size:12px}.note{color:var(--muted);font-size:12px}.dialog-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:20px}.preview-dialog{width:min(1200px,95vw);height:90vh;display:none;flex-direction:column}.preview-dialog[open]{display:flex}.preview-tools{display:flex;gap:8px;align-items:center;margin-bottom:10px}.preview-image{flex:1;overflow:auto;background:var(--bg);display:block;min-height:0;border-radius:8px}.preview-canvas{width:max-content;min-width:100%;min-height:100%;display:grid;place-items:center}.preview-image img{display:block;max-width:none;max-height:none}.preview-info{display:flex;gap:18px;font-size:12px;flex-wrap:wrap;margin-top:10px}.loading{opacity:.55}.space{flex:1}.status-dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:#41a579;margin-right:6px}.kbd{font-size:11px;color:var(--muted)}
.notice{margin:0 0 14px;padding:10px 14px;border:1px solid var(--accent);background:var(--tint);border-radius:8px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.notice div{display:flex;flex-direction:column;flex:1;min-width:220px}
.notice span{color:var(--muted);font-size:12px}
.recent{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:10px;font-size:12px;color:var(--muted)}
.chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
.chip{font-size:12px;padding:3px 8px;border-radius:999px;background:var(--tint);border:1px solid var(--line);color:var(--ink)}
.reference{width:44px;height:44px;object-fit:cover;border-radius:6px;vertical-align:middle;margin-right:8px;border:1px solid var(--line)}
.image-query{display:flex;align-items:center;gap:8px}
.page-input{width:52px;text-align:center;padding:5px 4px;border:1px solid var(--line);border-radius:6px;background:var(--surface);color:var(--ink)}
.page-size{color:var(--muted);font-size:12px}
.pager button,.pager>span,.page-size{white-space:nowrap;flex-shrink:0}.pager .page-input{flex-shrink:0}@media(max-width:1100px){footer{flex-direction:column;align-items:stretch;gap:8px}.pager{flex-wrap:wrap;justify-content:flex-end;gap:6px}.top{max-height:44vh;overflow:auto;flex-shrink:0}.audio-mode .search{flex-wrap:nowrap}.audio-mode .search-input{flex-basis:auto}}
.cues{border-block:1px solid var(--line);padding:10px 0;margin:12px 0}
.cues summary{cursor:pointer;font-weight:600;padding:6px}
.cues summary:focus-visible{outline:2px solid var(--accent)}
.cue-actions,.cue-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0}
.cue-line label{font-variant-numeric:tabular-nums;min-width:64px}
.cue-line input{min-width:90px;flex:1;padding:9px 11px;border:1px solid var(--muted);border-radius:8px;background:var(--bg);color:var(--ink);font:inherit}.cue-line input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.media-switch{display:flex;gap:6px;margin:12px 0}.audio-mark{aspect-ratio:4/3;background:var(--tint);display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--accent);gap:6px;font-size:12px}.list .audio-mark{width:150px;flex-shrink:0;aspect-ratio:auto;padding:10px 0}.audio-dialog audio{width:100%;margin:12px 0}.audio-dialog .dialog-header h2{overflow-wrap:anywhere;margin:0}.audio-dialog .dialog-actions{flex-wrap:wrap}
@media(max-width:1100px){.pager button{padding:6px 10px}}@media(max-width:1100px) and (max-height:700px){.top{max-height:36vh;padding-top:12px;padding-bottom:10px}h1{font-size:20px;margin-bottom:4px}.media-switch{margin:6px 0}.media-switch button{padding:5px 10px}.subtitle{font-size:12px;margin-bottom:8px}.search-input{padding:8px 12px;font-size:14px}}
.linkish{border:0;background:transparent;color:var(--accent);padding:0;text-decoration:underline;font:inherit;font-size:12px}
.toast{position:fixed;right:22px;bottom:74px;z-index:50;max-width:min(440px,90vw);padding:12px 14px;border-radius:10px;background:var(--surface);border:1px solid var(--line);box-shadow:0 8px 28px #0003;display:flex;gap:12px;align-items:flex-start}
.toast.error{border-color:#b34545;color:#b34545}
.toast button{align-self:flex-start}
.drop-overlay{position:fixed;inset:12px;z-index:60;border:3px dashed var(--accent);border-radius:18px;background:var(--surface);opacity:.95;display:grid;place-items:center;pointer-events:none;font-size:20px;font-weight:600;text-align:center}
.drop-overlay span{font-size:13px;font-weight:400;color:var(--muted)}.row{display:flex;gap:10px;align-items:center}a{color:var(--accent)}@media(max-width:900px){.layout{grid-template-columns:210px minmax(0,1fr)}.top,.toolbar,footer{padding-left:20px;padding-right:20px}.results{padding-left:20px;padding-right:20px}.search{flex-wrap:wrap}.search-input{flex-basis:100%}}

:host{--muted:#596577}
:host([theme=dark]),:host-context([theme=dark]){--muted:#adb9cc}
.headline,.search-tools,.examples,.guide ol,.guide li{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.headline{justify-content:space-between;margin-bottom:6px}
.headline h1,.headline .media-switch{margin:0}
.subtitle{margin-bottom:12px}
.search-tools{margin-top:8px;font-size:13px;color:var(--muted)}
.filter-toggle{padding:5px 9px;margin-left:auto;color:var(--ink)}
.filter-toggle[aria-expanded=true]{background:var(--tint);border-color:var(--accent)}
.filters[hidden]{display:none}
.guide-status{text-align:center;margin-top:12vh}
.guide{max-width:680px;margin:clamp(8px,5vh,60px) auto 0;padding:clamp(16px,3vw,34px);background:var(--surface);border:1px solid var(--line);border-radius:16px;overflow-wrap:anywhere}
.guide ol{margin:0;padding:0 0 18px;list-style:none;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line);color:var(--muted);font-size:13px}
.guide li span{display:grid;place-items:center;border-radius:50%;width:26px;height:26px;background:var(--bg);font-weight:bold}
.guide li[aria-current]{font-weight:700;color:var(--ink)}
.guide li[aria-current] span{background:var(--accent);color:var(--surface)}
.guide h2{font-size:21px;line-height:1.4;margin:20px 0 8px}
.guide p{color:var(--muted);margin:0 0 16px;max-width:39em}
.guide summary{cursor:pointer;margin-top:16px;color:var(--accent)}
.guide summary:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.guide .guide-note{font-size:13px;margin:14px 0 0}
.guide .primary{padding:10px 22px}
@media(max-height:720px){.guide{padding:15px 20px;margin:0 auto}.guide ol{padding-bottom:10px}.guide h2{margin:10px 0 5px;font-size:18px}.guide p{margin-bottom:10px}.guide li{gap:5px}.guide .primary{padding:6px 15px}.guide .guide-note{margin-top:8px}.guide summary{margin-top:8px}}
@media(max-width:720px){.layout{grid-template-columns:165px minmax(0,1fr)}aside{padding:12px 8px}.top,.toolbar,.results,footer{padding-left:10px;padding-right:10px}.audio-mode .search{flex-wrap:wrap}.guide ol{font-size:12px;gap:6px}.guide li{gap:4px}}

.side-label .quiet,.folder-line .quiet,.view-buttons button{font-size:13px;padding:5px 9px;white-space:nowrap}
.side-label .quiet{color:var(--accent);font-weight:600}
.view-buttons button[aria-pressed=true]{font-weight:bold}
.dialog-header button,.error button{white-space:nowrap}
.order-note{color:var(--muted);font-size:12px}
.pager{flex-wrap:wrap;gap:7px}

.audio-mark strong{color:var(--ink);font-size:16px;font-variant-numeric:tabular-nums}
.audio-mark .listen{font-size:13px;font-weight:600;text-decoration:underline;text-underline-offset:3px;color:var(--ink)}
.segment-track{display:block;position:relative;width:76%;height:7px;margin:6px 0;background:var(--surface);border-radius:6px;overflow:hidden}
.segment-track span{position:absolute;inset-block:0;background:var(--accent);border-radius:6px;min-width:2px}
.list .audio-mark strong{font-size:13px}
.list .segment-track{margin:0}

.ui-icon{display:inline-block;vertical-align:-.28em;width:1.25em;height:1.25em;margin-right:.42em;flex-shrink:0;pointer-events:none}
.wordmark{font-size:21px;letter-spacing:-.025em;display:flex;align-items:center}
.wordmark .ui-icon{color:var(--accent);stroke-width:2.6}
.brand small{margin-left:35px;margin-top:0;color:var(--muted)}
.side-label{font-size:13px;font-weight:600;margin:23px 0 9px}
.side-bottom button{text-align:left}
.side-bottom .ui-icon{color:var(--accent);margin-right:9px}
.folder{padding:10px 8px;border-radius:9px;margin-bottom:6px;border-bottom:none}
.folder[data-selected=true]{background:var(--tint)}
.folder-line input{accent-color:var(--accent);margin:0;flex-shrink:0}
.folder-name{font-weight:600}
.folder-line .quiet{padding:3px;color:var(--muted)}
.folder-state,.folder-path{margin-left:21px}
.folder-line .quiet:hover{background:var(--surface);color:var(--ink)}
.top{padding-top:20px;padding-bottom:14px}
.search-input{border-color:var(--line);background:var(--surface)}
.search-input:focus{outline-color:var(--accent)}
.search button{min-height:46px;white-space:nowrap}
.search .primary{min-width:98px}
.media-switch,.view-buttons{display:flex;gap:3px;padding:3px;border-radius:10px;background:var(--bg)}
.media-switch button,.view-buttons button{background:transparent;border-color:transparent;padding:6px 12px;color:var(--muted)}
.media-switch button:hover,.view-buttons button:hover{background:var(--surface);color:var(--ink)}
.media-switch .active,.media-switch .active:hover{background:var(--accent);color:var(--surface);font-weight:600}
.view-buttons{background:var(--surface)}
.view-buttons .active,.view-buttons .active:hover{color:var(--ink);background:var(--tint);border-color:var(--accent)}
.toolbar{padding-top:10px;padding-bottom:10px}
.toolbar strong{font-size:16px;margin-right:5px}
.guide h2{letter-spacing:.01em}
.audio-mark .listen .ui-icon{width:14px;height:14px;vertical-align:-.15em;fill:currentColor}
@media(max-width:1100px),(max-height:720px){.top{padding-top:12px;padding-bottom:10px}.search button{min-height:38px;padding-inline:10px}.media-switch button,.view-buttons button{padding:5px 8px}.subtitle{font-size:13px;margin-bottom:9px}.view-buttons{flex-shrink:0}.toolbar{padding-block:7px}.side-bottom button{padding-inline:8px}}
@media(max-width:900px){.pager{gap:5px}.pager button{padding-inline:8px}.folder-line .quiet{padding-inline:2px}}
@media(max-width:720px){.side-bottom .ui-icon,.brand small{display:none}.side-bottom button{font-size:12px}}
`;
