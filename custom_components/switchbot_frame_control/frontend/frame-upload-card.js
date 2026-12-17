// Release 20261120-stale-error: generic failures scoped to frame/session action; historical diagnostics collapsed.
class FrameUploadCard extends HTMLElement {
  setConfig(config) { this.config=config; this.render(); }
  set hass(hass) { this._hass=hass; if(!this.shadowRoot)this.render(); this.updateStatus(); if(!this.frames&&!this.loadingFrames&&!this.framesFailed)this.loadFrames(); if(!this.galleryLoaded&&!this.galleryLoading)this.loadGallery(); }
  getCardSize() { return 6; }
  render() {
    if(!this.shadowRoot)this.attachShadow({mode:'open'});
    // Home Assistant calls setConfig again after a restart or app reconnect, and this
    // rebuilds the card with a new, empty picture element: forget what was loaded so
    // 'Now showing' fetches its picture again.
    this.resetShowing();
    this.shadowRoot.innerHTML=`<ha-card header="Art frames"><style>
      .body{padding:0 20px 20px}input{display:block;margin:16px 0;width:100%}
      textarea{box-sizing:border-box;width:100%;min-height:110px;padding:12px;font:inherit;border-radius:8px;margin:8px 0;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color)}button{padding:12px 18px;border:0;border-radius:8px;background:var(--primary-color);color:var(--text-primary-color);font:inherit;cursor:pointer}
      button[aria-pressed="true"]{outline:3px solid var(--primary-text-color)}button:disabled{opacity:.5;cursor:wait}img{max-width:100%;max-height:240px;object-fit:contain;display:none;margin:12px auto}
      select{padding:10px;font:inherit;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:8px}.layout{display:flex;gap:12px;align-items:center;flex-wrap:wrap}p{line-height:1.5}.status{color:var(--secondary-text-color)}
      .send-progress-wrap{display:flex;align-items:center;gap:10px;margin:18px 0}.send-progress-wrap[hidden]{display:none}.send-progress{height:14px;flex:1;overflow:hidden;border-radius:9px;background:var(--divider-color,#ddd)}.send-progress-fill{height:100%;width:40%;border-radius:inherit;background:var(--primary-color,#03a9f4);animation:frame-progress 1.5s ease-in-out infinite}.send-progress[data-determinate="true"] .send-progress-fill{animation:none;transform:none;transition:width .5s ease}.showing{margin:12px 0;display:flex;flex-direction:column;align-items:center;gap:6px}.showing[hidden]{display:none}.showing-img{display:block;margin:0 auto;max-width:min(100%,360px);max-height:360px;width:auto;height:auto;object-fit:contain;border:1px solid var(--divider-color);image-rendering:auto}.showing-img[hidden]{display:none}.showing-caption{color:var(--secondary-text-color);font-size:.9em;text-align:center}.browse{margin:12px 0}.browse[hidden]{display:none}.browse-label{margin-right:4px}.browse-state{margin:4px 0 0;color:var(--secondary-text-color);font-size:.9em}.browse-state:empty{display:none}.browse-state[data-error="true"]{color:var(--error-color,#b3261e)}.colour-row{margin:12px 0}.colour-row[hidden]{display:none}.colour-label{display:inline-flex;gap:8px;align-items:center;cursor:pointer}.colour-help{margin:4px 0 0;color:var(--secondary-text-color);font-size:.9em}.colour-help[data-error="true"]{color:var(--error-color,#b3261e)}.send-progress-wrap{flex-wrap:wrap}.send-pct{flex-basis:100%;order:3;font-size:.9em;font-variant-numeric:tabular-nums;color:var(--secondary-text-color)}.send-pct:empty{display:none}.send-progress[data-complete="true"] .send-progress-fill{width:100%;animation:none;background:var(--success-color,#238636)}.send-check{color:var(--success-color,#238636);font-size:22px}.progress-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}.send-error,.cleanup-error,.result,.status{color:var(--error-color,#b3261e)}.send-error:empty,.cleanup-error:empty,.result:empty,.status:empty{display:none}@keyframes frame-progress{from{transform:translateX(-110%)}to{transform:translateX(350%)}}@media(prefers-reduced-motion:reduce){.send-progress:not([data-complete="true"]) .send-progress-fill{animation:none;transform:translateX(75%)}}
      </style><div class="body"><label for="frame" class="frame-label">Destination frame</label><select id="frame" aria-label="Destination frame" disabled><option>Loading frames…</option></select><p class="frame-result" role="status" aria-live="polite"></p><p class="connection-state" role="status"></p><figure class="showing" hidden><img class="showing-img" alt="" hidden><figcaption class="showing-caption"></figcaption></figure><div class="layout modes"><button class="mode-local">Bluetooth only</button><button class="mode-hybrid">Prefer Bluetooth</button><button class="mode-wifi">Wi-Fi only</button></div><p class="connection-note"></p><p class="notification-state"></p><div class="notification-controls" hidden><button class="show-baby">Show baby asleep picture</button> <button class="restore-normal">Restore normal slideshow</button></div><div class="browse" hidden><span class="browse-label">Stored pictures:</span> <button class="prev-art" aria-label="Show previous stored picture">◀ Previous</button> <button class="next-art" aria-label="Show next stored picture">Next ▶</button><p class="browse-state" role="status" aria-live="polite"></p></div><p class="intro">Choose a picture. Large images are automatically resized and converted to JPEG for the chosen frame orientation. Picture delivery uses the connection mode shown above. Wi-Fi mode uses SwitchBot’s cloud.</p>
      <label for="description" class="describe">Describe a new picture</label><textarea id="description" maxlength="2048" placeholder="A cosy woodland cottage beneath a starry sky" aria-label="Picture description"></textarea><button class="generate">Generate picture</button><p class="generation" role="status" aria-live="polite"></p><p class="or-upload">Or upload a picture:</p><input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose artwork">
      <div class="layout orient"><label for="orientation">Frame orientation</label><select id="orientation" aria-label="Frame orientation"><option value="landscape">Landscape — horizontal</option><option value="portrait">Portrait — vertical</option></select></div><div class="colour-row" hidden><label class="colour-label"><input type="checkbox" class="rich-colour" role="switch" aria-describedby="colour-help"> Rich colours</label><p id="colour-help" class="colour-help">Brighter, more saturated colours using the SwitchBot app’s colour processing. Preparing takes a few seconds longer. Applies to the next picture you send.</p></div><details class="mount"><summary>Advanced: frame mounting calibration</summary><p>Saved for this frame, not a photo edit. Changes affect transport only; the preview stays in photo orientation.</p><button class="flip" aria-pressed="false">Mounting correction: 180°</button></details><p class="orientation-note">Choose how the frame is standing. The preview shows the photo centre crop before hardware mounting correction.</p><img class="preview" alt="Selected artwork preview"><button class="send" disabled>Send to frame</button>
      <div class="override-confirm" hidden role="alert"><p>The baby sleep picture is active. Replace it with this picture? The automation resumes when the waterfall switch changes again or you press Show baby asleep picture.</p><button class="override-cancel">Cancel</button> <button class="override-send">Send anyway</button></div>
      <div class="replace-confirm" hidden role="alert"><p class="replace-details"></p><button class="replace-cancel">Keep existing pictures</button> <button class="replace-send">Replace oldest and send</button></div><p role="status" aria-live="polite" class="result"></p><p class="status"></p><button class="repair">Reconnect after reset</button> <button class="archive" hidden>Download last replaced picture</button><p class="repair-result" role="status" aria-live="polite"></p><p class="backup-download" hidden><a class="save-backup">Save backup JPEG</a></p><section class="bin-controls" hidden><h3>Bin-day reminders</h3><button class="bin-toggle" aria-pressed="false">Enable bin reminders</button><p class="bin-status" role="status" aria-live="polite"></p></section><details class="gallery-section"><summary>Home Assistant artwork gallery — expand</summary><p>Saved privately in Home Assistant. Choose artwork below, then press Send to frame. Automations can use each artwork ID.</p><label for="gallery-name">Artwork name</label><input id="gallery-name" type="text" maxlength="100" placeholder="Give this picture a name"><button class="gallery-save">Save current picture to gallery</button> <button class="gallery-refresh">Refresh gallery</button><button class="gallery-import">Add bin artwork</button><p class="gallery-status" role="status" aria-live="polite"></p><div class="gallery-items" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:12px"></div><p class="gallery-undo" hidden><button class="gallery-restore">Undo last deletion</button></p></details></div></ha-card>`;
    this.shadowRoot.querySelector('.result').insertAdjacentHTML('beforebegin','<div class="send-progress-wrap" hidden><div class="send-progress" role="progressbar" aria-label="Image delivery" aria-valuemin="0" aria-valuemax="100"><div class="send-progress-fill"></div></div><span class="send-pct" aria-hidden="true"></span><span class="send-check" aria-hidden="true" hidden>✓</span><span class="progress-sr" role="status" aria-live="polite"></span></div><p class="send-error" role="alert"></p>');
    this.shadowRoot.querySelector('.status').insertAdjacentHTML('afterend','<p class="cleanup-error" role="alert"></p>');
    this.shadowRoot.querySelector('.status').setAttribute('role','alert');
    this.shadowRoot.querySelector('.status').insertAdjacentHTML('afterend','<details class="previous-operation" hidden><summary>Previous operation — diagnostics</summary><p class="previous-operation-details"></p></details>');
    this.shadowRoot.querySelector('.result').setAttribute('role','alert');
    this.shadowRoot.querySelector('.bin-toggle').onclick=()=>this.toggleBinReminder();
    this.shadowRoot.querySelector('.gallery-import').onclick=()=>this.importBinArtwork();
    this.shadowRoot.querySelector('.gallery-restore').onclick=()=>this.restoreGallery();
    this.shadowRoot.querySelector('input[type=file]').onchange=()=>this.loadFile();
    this.shadowRoot.querySelector('#orientation').onchange=()=>{this.rememberLayout();this.refreshPreview();};
    this.shadowRoot.querySelector('.rich-colour').onchange=()=>this.saveColour();
    this.shadowRoot.querySelector('.prev-art').onclick=()=>this.stepArt('previous');
    this.shadowRoot.querySelector('.next-art').onclick=()=>this.stepArt('next');
    this.shadowRoot.querySelector('.flip').onclick=()=>{
      this.flipped=!this.flipped;this.shadowRoot.querySelector('.flip').setAttribute('aria-pressed',String(this.flipped));
      this.rememberLayout();this.refreshPreview();
    };
    this.shadowRoot.querySelector('#frame').onchange=()=>{this.selectedFrame=this.shadowRoot.querySelector('#frame').value;this.restoreLayout();this.restoreColour();if(this.preparedSource&&this.preparedBound<(this.frames?.find(f=>f.id===this.selectedFrame)?.width||1600))this.loadFile();else this.refreshPreview();this.shadowRoot.querySelector('.override-confirm').hidden=true;for(const selector of ['.result','.frame-result','.repair-result'])this.shadowRoot.querySelector(selector).textContent='';this.shadowRoot.querySelector('.previous-operation').open=false;this.updateStatus();};
    this.shadowRoot.querySelector('.show-baby').onclick=()=>this.notification('show_baby');
    this.shadowRoot.querySelector('.restore-normal').onclick=()=>this.notification('restore_normal');
    this.shadowRoot.querySelector('.send').onclick=()=>this.send();
    this.shadowRoot.querySelector('.replace-cancel').onclick=()=>{this.replacement=null;this.shadowRoot.querySelector('.replace-confirm').hidden=true;this.clearSendFeedback();};
    this.shadowRoot.querySelector('.replace-send').onclick=()=>{
      const proposal=this.replacement;
      if(!proposal||proposal.frame!==this.selectedFrame||proposal.source!==this.sourceURL||proposal.orientation!==this.shadowRoot.querySelector('#orientation').value||proposal.flipped!==!!this.flipped){this.shadowRoot.querySelector('.replace-confirm').hidden=true;this.shadowRoot.querySelector('.result').textContent='Picture or destination changed. Press Send to frame to review again.';return;}
      this.shadowRoot.querySelector('.replace-confirm').hidden=true;this.send(false,proposal.index);
    };
    this.shadowRoot.querySelector('.override-cancel').onclick=()=>{this.shadowRoot.querySelector('.override-confirm').hidden=true;this.clearSendFeedback();};
    this.shadowRoot.querySelector('.override-send').onclick=()=>{this.shadowRoot.querySelector('.override-confirm').hidden=true;this.send(true,this.pendingReplaceIndex??null);};
    this.shadowRoot.querySelector('.generate').onclick=()=>this.generate();
    for(const mode of ['local','hybrid','wifi'])this.shadowRoot.querySelector('.mode-'+mode).onclick=()=>this.setMode(mode);
    this.shadowRoot.querySelector('.archive').onclick=()=>this.downloadArchive();
    this.shadowRoot.querySelector('.repair').onclick=()=>this.repair();this.shadowRoot.querySelector('.gallery-save').onclick=()=>this.saveGallery();this.shadowRoot.querySelector('.gallery-refresh').onclick=()=>{this.galleryLoaded=false;this.loadGallery();};
    // Views last, so their own button actions replace the defaults.
    this.applyView();this.updateStatus();
  }
  async importBinArtwork(){
    const status=this.shadowRoot.querySelector('.gallery-status');
    try{await this._hass.callApi('POST','frame_art_gallery',{action:'import_bin_artwork'});await this.loadGallery();}
    catch(error){status.textContent=error.body?.error||error.message||'Could not add bin artwork.';}
  }
  async toggleBinReminder(){
    const sensor=this._hass.states?.['sensor.frame_bin_reminder_'+this.targetFrame()];
    if(!sensor)throw new Error('Configure the optional bin reminder first.');
    const button=this.shadowRoot.querySelector('.bin-toggle');button.disabled=true;
    try{await this._hass.callService('frame_bin_reminder','set_enabled',{enabled:!sensor.attributes.enabled});}
    catch(error){this.shadowRoot.querySelector('.bin-status').textContent=error.message||'Could not change bin reminders.';}
    finally{button.disabled=false;}
  }
  async loadGallery(){
    if(!this._hass||this.galleryLoading)return;
    this.galleryLoading=true;
    const status=this.shadowRoot.querySelector('.gallery-status');
    try{
      const result=await this._hass.callApi('GET','frame_art_gallery');
      const target=this.shadowRoot.querySelector('.gallery-items');target.replaceChildren();
      for(const artwork of result.images){
        const box=document.createElement('div'),button=document.createElement('button'),image=document.createElement('img'),label=document.createElement('span'),code=document.createElement('small');
        image.src='data:image/jpeg;base64,'+artwork.thumbnail;image.alt=artwork.name;image.style.cssText='display:block;width:100%;height:110px;object-fit:contain;margin:0 0 8px';
        label.textContent=artwork.name;button.append(image,label);button.style.width='100%';button.onclick=()=>this.chooseGallery(artwork);
        code.textContent=artwork.id;code.style.cssText='display:block;overflow-wrap:anywhere;user-select:all;margin-top:6px';
        const download=document.createElement('button'),remove=document.createElement('button'),confirm=document.createElement('div'),yes=document.createElement('button'),cancel=document.createElement('button');
        download.textContent='Download';download.onclick=()=>this.downloadGallery(artwork,download);
        remove.textContent='Delete';confirm.hidden=true;confirm.setAttribute('role','alert');
        const warning=document.createElement('p');warning.textContent='Move '+artwork.name+' to gallery trash? Frame and cloud pictures are unchanged.';
        yes.textContent='Move to trash';cancel.textContent='Cancel';
        remove.onclick=()=>{confirm.hidden=false;};cancel.onclick=()=>{confirm.hidden=true;};
        yes.onclick=()=>this.trashGallery(artwork,yes);
        confirm.append(warning,yes,cancel);box.append(button,code,download,remove,confirm);target.append(box);
      }
      status.textContent=result.images.length?`${result.images.length} saved pictures. Automation action: frame_art_gallery.send_image.`:'Your gallery is empty. Upload or generate a picture, then save it here.';
      this.galleryLoaded=true;
    }catch(error){status.textContent=error.body?.error||error.message||'Could not load the gallery.';this.galleryLoaded=true;}
    finally{this.galleryLoading=false;}
  }
  async downloadGallery(artwork,button){
    const status=this.shadowRoot.querySelector('.gallery-status');button.disabled=true;
    try{
      const response=await this._hass.fetchWithAuth('/api/frame_art_gallery/artwork/'+encodeURIComponent(artwork.id));
      if(!response.ok)throw new Error('Could not download artwork.');
      const blob=await response.blob(),url=URL.createObjectURL(blob),link=document.createElement('a');
      link.href=url;link.download=response.headers.get('Content-Disposition')?.match(/filename="([^"]+)"/)?.[1]||'Artwork.jpg';
      document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
      status.textContent='Downloaded full-resolution original: '+link.download;
    }catch(error){status.textContent=error.message||'Download failed.';}finally{button.disabled=false;}
  }
  async trashGallery(artwork,button){
    const status=this.shadowRoot.querySelector('.gallery-status');button.disabled=true;
    try{
      await this._hass.callApi('POST','frame_art_gallery/artwork/'+encodeURIComponent(artwork.id),{action:'trash',confirm:true});
      this.lastTrashed=artwork;await this.loadGallery();this.shadowRoot.querySelector('.gallery-undo').hidden=false;
      status.textContent=artwork.name+' moved to recoverable gallery trash. Frame/cloud unchanged.';
    }catch(error){status.textContent=error.body?.error||error.message||'Delete failed.';}finally{button.disabled=false;}
  }
  async restoreGallery(){
    if(!this.lastTrashed)return;
    const status=this.shadowRoot.querySelector('.gallery-status'),button=this.shadowRoot.querySelector('.gallery-restore');button.disabled=true;
    try{
      await this._hass.callApi('POST','frame_art_gallery/artwork/'+encodeURIComponent(this.lastTrashed.id),{action:'restore',confirm:true});
      await this.loadGallery();this.shadowRoot.querySelector('.gallery-undo').hidden=true;this.lastTrashed=null;status.textContent='Artwork restored.';
    }catch(error){status.textContent=error.body?.error||error.message||'Restore failed.';}finally{button.disabled=false;}
  }
  async saveGallery(){
    const status=this.shadowRoot.querySelector('.gallery-status'),button=this.shadowRoot.querySelector('.gallery-save');
    if(!this.sourceURL){status.textContent='Upload, generate or select a picture first.';return;}
    button.disabled=true;status.textContent='Saving picture in Home Assistant…';
    try{
      const image=await this.decodeSource(),canvas=document.createElement('canvas');
      canvas.width=image.naturalWidth||image.width;canvas.height=image.naturalHeight||image.height;
      const scale=Math.min(1,2560/Math.max(canvas.width,canvas.height));canvas.width=Math.round(canvas.width*scale);canvas.height=Math.round(canvas.height*scale);
      canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
      const encoded=canvas.toDataURL('image/jpeg',0.92).split(',')[1];canvas.width=canvas.height=0;
      const saved=await this._hass.callApi('POST','frame_art_gallery',{image:encoded,name:this.shadowRoot.querySelector('#gallery-name').value||'Saved artwork'});
      await this.loadGallery();status.textContent='Saved locally. Artwork ID: '+saved.id;
    }catch(error){status.textContent=error.body?.error||error.message||'Could not save the artwork.';}
    finally{button.disabled=false;}
  }
  async chooseGallery(artwork){
    const status=this.shadowRoot.querySelector('.gallery-status');status.textContent='Loading '+artwork.name+'…';
    try{
      const result=await this._hass.callApi('GET','frame_art_gallery/image/'+encodeURIComponent(artwork.id));
      this.clearSendFeedback();
      this.releaseDecodedSource();this.shadowRoot.querySelector('input[type=file]').value='';
      this.generatedData=result.image;this.preparedSource=true;this.preparedBound=2560;this.sourceURL='data:image/jpeg;base64,'+result.image;
      this.shadowRoot.querySelector('#gallery-name').value=artwork.name;await this.refreshPreview();
      status.textContent=artwork.name+' selected. Press Send to frame. Automation artwork ID: '+artwork.id;
    }catch(error){status.textContent=error.body?.error||error.message||'Could not load the artwork.';}
  }
  async loadFile(){
    const file=this.shadowRoot.querySelector('input[type=file]').files[0],result=this.shadowRoot.querySelector('.result'),send=this.shadowRoot.querySelector('.send');
    this.clearSendFeedback();this.releaseDecodedSource();if(this.previewURL)URL.revokeObjectURL(this.previewURL);
    this.generatedData=null;this.sourceURL=null;this.previewURL=null;this.preparedSource=false;
    send.disabled=true;this.shadowRoot.querySelector('img.preview').style.display='none';
    this.shadowRoot.querySelector('.override-confirm').hidden=true;this.shadowRoot.querySelector('.replace-confirm').hidden=true;
    if(!file){result.textContent='';return;}
    if(file.size>64*1024*1024){result.textContent='Choose an original picture smaller than 64 MB. Home Assistant will resize it before previewing.';return;}
    this.setFrameControlsBusy(true);this.shadowRoot.querySelector('.generate').disabled=true;
    result.textContent='';const preparation={frame:this.selectedFrame};this.sourcePreparation=preparation;this.updateStatus();
    try{
      const response=await this._hass.fetchWithAuth('/api/switchbot_frame_control/prepare?frame_id='+encodeURIComponent(this.targetFrame()),{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:file});
      const prepared=await response.json();if(!response.ok)throw new Error(prepared.error||'Could not prepare the picture.');
      if(this.shadowRoot.querySelector('input[type=file]').files[0]!==file)return;
      this.preparedSource=true;this.preparedBound=prepared.bound;this.sourceURL='data:image/jpeg;base64,'+prepared.image;
      await this.refreshPreview();
    }catch(error){result.textContent=error.message||'Could not prepare the picture in Home Assistant.';}
    finally{if(this.sourcePreparation===preparation)this.sourcePreparation=null;this.setFrameControlsBusy(false);this.shadowRoot.querySelector('.generate').disabled=false;this.updateStatus();}
  }
  rememberLayout(){
    if(!this.selectedFrame)return;
    const frame_id=this.selectedFrame;
    const layout={orientation:this.shadowRoot.querySelector('#orientation').value,flipped:!!this.flipped};
    this.layouts=this.layouts||{};
    if(JSON.stringify(this.layouts[frame_id])===JSON.stringify(layout))return;
    this.layoutWrites=this.layoutWrites||{};this.layoutWrites[frame_id]=layout;
    this.layouts[frame_id]=layout;this.savingLayout=true;const saveVersion=(this.layoutSaveVersion||0)+1;this.layoutSaveVersion=saveVersion;
    this.pendingLayoutSave=(this.pendingLayoutSave||Promise.resolve()).then(async()=>{
      const action=this.beginFrameAction(frame_id,'Save layout');
      try{
        const response=await this._hass.callApi('POST','switchbot_frame_control/frames',{frame_id,layout,expected_revision:this.layoutRevisions?.[frame_id]||0});
        this.layoutRevisions=this.layoutRevisions||{};
        this.layoutRevisions[frame_id]=Math.max(this.layoutRevisions[frame_id]||0,response.layout_revision||0);
        if(this.layoutWrites[frame_id]===layout){delete this.layoutWrites[frame_id];this.acceptLayout(frame_id,response.layout,response.layout_revision||0);}
        this.layoutSaveError=null;
      }catch(error){
        this.layoutSaveError=error.body?.error||error.message||'Could not save frame orientation';
        if(this.layoutWrites[frame_id]===layout)delete this.layoutWrites[frame_id];
        this.failFrameAction(action,this.layoutSaveError);
      }finally{if(saveVersion===this.layoutSaveVersion){this.savingLayout=false;this.updateStatus();}}
    });
  }
  restoreColour(){
    const frame=this.frames?.find(f=>f.id===this.selectedFrame),row=this.shadowRoot.querySelector('.colour-row'),box=this.shadowRoot.querySelector('.rich-colour');
    row.hidden=!frame||frame.model!=='frame2';
    // Previous/next selects pictures already on a Frame 2 over Bluetooth; nothing is uploaded.
    const browse=this.shadowRoot.querySelector('.browse');browse.hidden=!frame||frame.model!=='frame2'||frame.local_ready===false;
    if(this.browseFrame!==this.selectedFrame){const st=this.shadowRoot.querySelector('.browse-state');st.textContent='';st.dataset.error='false';}
    box.checked=(this.colourModes?.[this.selectedFrame]||'standard')==='rich';
  }
  nowMs(){return Date.now();}
  resetShowing(){
    if(this.showingUrl)URL.revokeObjectURL(this.showingUrl);
    this.showingUrl=null;this.showingImg=null;this.showingKey=null;this.showingOk=false;this.showingLoading=false;this.showingFailures=0;this.showingTried=0;
  }
  renderShowing(frame,state){
    // The exact rendering of the slot the frame reports (or Home Assistant last selected).
    const box=this.shadowRoot.querySelector('.showing'),img=this.shadowRoot.querySelector('.showing-img'),caption=this.shadowRoot.querySelector('.showing-caption');
    // show_now_showing: false hides this block (e.g. when the dashboard shows the image entities).
    if(this.config?.show_now_showing===false){box.hidden=true;return;}
    const slot=state?.attributes?.showing_slot,source=state?.attributes?.showing_source;
    // While Home Assistant restarts the status sensor briefly disappears: keep the last
    // picture on screen instead of forgetting it, so it does not vanish after a restart.
    if(!frame||frame.model!=='frame2'){box.hidden=true;this.showingKey=null;this.showingOk=false;return;}
    if(!Number.isInteger(slot)){if(!this.showingOk)box.hidden=true;return;}
    box.hidden=false;
    const key=frame.id+'/'+slot,how=source==='frame'?'reported by the frame':'last selected by Home Assistant';
    // The integration lists which slots have a stored rendering: no guessing, no retries.
    const stored=state?.attributes?.preview_slots;
    if(Array.isArray(stored)&&!stored.includes(slot)){
      if(this.showingKey!==key||this.showingOk){this.showingKey=key;this.showingOk=false;this.showingTried=0;this.showingFailures=0;}
      img.hidden=true;
      caption.textContent=`Now showing slot ${slot} (${how}). No preview: this picture was sent before previews were kept, or not from Home Assistant. Send it again from here to see it.`;
      return;
    }
    if(this.showingKey===key){
      // Compare the element itself, not img.src: browsers may report the source differently,
      // and a mismatch would reload (and revoke) the picture on every state update.
      if(this.showingOk&&this.showingImg===img&&!img.hidden)return;
      // Marked as loaded but the picture element was replaced (card rebuilt): load it again.
      if(this.showingOk){this.showingOk=false;this.showingTried=0;}
      // A failed load is retried: Home Assistant may still have been starting.
      if(this.showingLoading||this.nowMs()-(this.showingTried||0)<(this.showingRetry||10000))return;
    }else{this.showingKey=key;this.showingOk=false;this.showingFailures=0;img.hidden=true;caption.textContent=`Now showing slot ${slot} (${how})…`;}
    this.showingTried=this.nowMs();this.showingLoading=true;
    this._hass.fetchWithAuth(`/api/switchbot_frame_control/showing/${encodeURIComponent(frame.id)}/${slot}`).then(async response=>{
      if(this.showingKey!==key)return;
      if(!response.ok){
        this.showingFailures=(this.showingFailures||0)+1;
        // Retry quickly a few times (integration still loading after a restart), then once a minute.
        this.showingRetry=this.showingFailures<6?10000:60000;
        caption.textContent=response.status===404&&this.showingFailures>=3
          ?`Now showing slot ${slot} (${how}). No preview: this picture was sent before previews were kept, or not from Home Assistant. Send it again from here to see it.`
          :`Now showing slot ${slot} (${how}). Loading the preview…`;
        return;
      }
      const url=URL.createObjectURL(await response.blob());
      if(this.showingKey!==key){URL.revokeObjectURL(url);return;}
      const previous=this.showingUrl;
      this.showingUrl=url;this.showingImg=img;this.showingOk=true;this.showingFailures=0;
      // Report success only once the browser has actually drawn the picture.
      img.onload=()=>{if(this.showingUrl!==url)return;if(previous&&previous!==url)URL.revokeObjectURL(previous);caption.textContent=`Now showing (${how}) · exact e-ink rendering`;};
      img.onerror=()=>{if(this.showingUrl!==url)return;this.showingOk=false;this.showingRetry=60000;img.hidden=true;caption.textContent=`Now showing slot ${slot} (${how}). The preview could not be displayed on this device.`;};
      caption.textContent=`Now showing slot ${slot} (${how}). Drawing the preview…`;
      img.alt=`Picture now showing on ${frame.name}`;img.src=url;img.hidden=false;
    }).catch(()=>{
      if(this.showingKey!==key)return;
      this.showingFailures=(this.showingFailures||0)+1;this.showingRetry=10000;
      caption.textContent=`Now showing slot ${slot}. Waiting for Home Assistant to load the preview…`;
    }).finally(()=>{if(this.showingKey===key)this.showingLoading=false;});
  }
  async stepArt(direction){
    const frame_id=this.selectedFrame,state=this.shadowRoot.querySelector('.browse-state');
    if(!frame_id||this.stepping)return;
    this.stepping=true;this.browseFrame=frame_id;
    const buttons=[this.shadowRoot.querySelector('.prev-art'),this.shadowRoot.querySelector('.next-art')];
    for(const b of buttons)b.disabled=true;
    state.dataset.error='false';state.textContent=direction==='next'?'Showing next stored picture…':'Showing previous stored picture…';
    try{
      const result=await this._hass.callService('switchbot_frame_control','step_image',{frame_id,direction},undefined,false,true);
      const r=result?.response||{};
      state.textContent=Number.isInteger(r.position)&&Number.isInteger(r.count)?`Showing stored picture ${r.position} of ${r.count}. The screen takes about 20–30 seconds to redraw.`:'Picture selected.';
    }catch(error){
      state.dataset.error='true';state.textContent=error?.message||error?.body?.message||'Could not change the picture';
    }finally{this.stepping=false;for(const b of buttons)b.disabled=false;}
  }
  async saveColour(){
    const frame_id=this.selectedFrame,box=this.shadowRoot.querySelector('.rich-colour'),help=this.shadowRoot.querySelector('.colour-help');
    if(!frame_id)return;
    const colour_mode=box.checked?'rich':'standard',previous=this.colourModes?.[frame_id]||'standard';
    box.disabled=true;
    try{
      const response=await this._hass.callApi('POST','switchbot_frame_control/frames',{frame_id,colour_mode});
      this.colourModes=this.colourModes||{};this.colourModes[frame_id]=response.colour_mode==='rich'?'rich':'standard';
      help.dataset.error='false';help.textContent='Brighter, more saturated colours using the SwitchBot app\u2019s colour processing. Preparing takes a few seconds longer. Applies to the next picture you send.';
    }catch(error){
      this.colourModes=this.colourModes||{};this.colourModes[frame_id]=previous;
      help.dataset.error='true';help.textContent=error.body?.error||error.message||'Could not save the colour setting';
    }finally{box.disabled=false;if(this.selectedFrame===frame_id)this.restoreColour();}
  }
  restoreLayout(){
    const layout=this.layouts?.[this.selectedFrame]||{orientation:'landscape',flipped:false};
    this.shadowRoot.querySelector('#orientation').value=layout.orientation;this.flipped=layout.flipped;
    this.shadowRoot.querySelector('.flip').setAttribute('aria-pressed',String(this.flipped));
  }
  acceptLayout(frame_id,layout,revision){
    this.layoutRevisions=this.layoutRevisions||{};
    if(revision<(this.layoutRevisions[frame_id]||0))return;
    this.layoutRevisions[frame_id]=revision;this.layouts=this.layouts||{};this.layouts[frame_id]={...layout};
    if(frame_id===this.selectedFrame)this.restoreLayout();
  }
  async syncLayout(frame_id){
    // A card can remain open while a service or another browser saves layout.
    // Do not rely on a delayed hass setter or the frame list cached at startup.
    const response=await this._hass.callApi('GET','switchbot_frame_control/frames');
    const frame=response.frames?.find(f=>f.id===frame_id);
    if(!frame)throw new Error('Destination frame is no longer configured. Reload this dashboard.');
    this.acceptLayout(frame_id,frame.layout,frame.layout_revision||0);
    return {...this.layouts[frame_id]};
  }
  targetFrame(){
    if(!this.frames?.some(f=>f.id===this.selectedFrame))throw new Error('Choose a configured destination frame first.');
    return this.selectedFrame;
  }
  setFrameControlsBusy(busy){
    for(const element of this.shadowRoot.querySelectorAll('.gallery-items button,.gallery-save,.gallery-refresh'))element.disabled=busy;
    for(const selector of ['#frame','#orientation','.flip','input[type=file]','.rich-colour','.prev-art','.next-art','.generate','.repair','.show-baby','.restore-normal','.mode-local','.mode-hybrid','.mode-wifi'])this.shadowRoot.querySelector(selector).disabled=busy;
  }
  async loadFrames(){
    this.loadingFrames=true;const status=this.shadowRoot.querySelector('.frame-result');
    try{
      const response=await this._hass.callApi('GET','switchbot_frame_control/frames');
      if(!Array.isArray(response.frames)||!response.frames.length)throw new Error('No frames are configured.');
      this.frames=response.frames;
      this.layouts={};this.layoutRevisions={};this.colourModes={};
      for(const frame of this.frames)this.colourModes[frame.id]=frame.colour_mode==='rich'?'rich':'standard';
      for(const frame of this.frames)this.acceptLayout(frame.id,frame.layout||{orientation:'landscape',flipped:false},frame.layout_revision||0);
      const select=this.shadowRoot.querySelector('#frame');select.replaceChildren();
      for(const frame of this.frames){const option=document.createElement('option');option.value=frame.id;option.textContent=frame.name;select.append(option);}
      const wanted=this.config.frame_id||this.selectedFrame||this.frames[0].id;
      if(!this.frames.some(f=>f.id===wanted)){this.frames=null;throw new Error('The frame configured for this card was not found.');}
      this.selectedFrame=wanted;select.value=wanted;this.restoreLayout();this.restoreColour();select.disabled=false;status.textContent='';this.updateStatus();
    }catch(error){this.framesFailed=true;status.textContent=error.body?.error||error.message||'Could not load frames. Refresh this dashboard to retry.';}
    finally{this.loadingFrames=false;}
  }
  // Optional dashboard views of this card (config view: send | settings). The full card
  // stays the default; a view only hides and restyles its parts, so every control keeps
  // working exactly as before.
  applyView(){
    const view=this.config?.view;if(view!=='send'&&view!=='settings')return;
    this.setAttribute('data-view',view);
    const root=this.shadowRoot,card=root.querySelector('ha-card');card.removeAttribute('header');
    const icon=d=>`<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    root.querySelector('style').insertAdjacentHTML('afterend',`<style>
:host([data-view]) .body{padding:16px;display:flex;flex-direction:column;gap:12px}
:host([data-view]) .body>*{margin:0}
:host([data-view]) .frame-label,:host([data-view]) #frame,:host([data-view]) .modes,:host([data-view]) .connection-note,:host([data-view]) .browse,:host([data-view]) .showing,:host([data-view]) .intro,:host([data-view]) .describe,:host([data-view]) #description,:host([data-view]) .generate,:host([data-view]) .generation,:host([data-view]) .or-upload,:host([data-view]) input[type=file],:host([data-view]) .notification-state,:host([data-view]) .frame-result:empty{display:none!important}
:host([data-view="send"]) .repair,:host([data-view="send"]) .archive,:host([data-view="send"]) .repair-result,:host([data-view="send"]) .bin-controls,:host([data-view="send"]) .mount,:host([data-view="send"]) .notification-controls,:host([data-view="send"]) .connection-state,:host([data-view="send"]) .gallery-save,:host([data-view="send"]) .gallery-import,:host([data-view="send"]) #gallery-name,:host([data-view="send"]) label[for="gallery-name"],:host([data-view="send"]) .gallery-section{display:none!important}
:host([data-view="settings"]) .orient,:host([data-view="settings"]) .orientation-note,:host([data-view="settings"]) .preview,:host([data-view="settings"]) .send,:host([data-view="settings"]) .send-progress-wrap,:host([data-view="settings"]) .override-confirm,:host([data-view="settings"]) .replace-confirm,:host([data-view="settings"]) .result,:host([data-view="settings"]) .colour-help{display:none!important}
:host([data-view]) button{border-radius:24px;min-height:44px;padding:0 18px;touch-action:manipulation}
:host([data-view]) .send{width:100%;height:52px;font-weight:600;font-size:1.05em}
:host([data-view]) .repair,:host([data-view]) .archive,:host([data-view]) .show-baby,:host([data-view]) .restore-normal,:host([data-view]) .bin-toggle,:host([data-view]) .gallery-section button,:host([data-view]) .flip,:host([data-view]) .override-cancel,:host([data-view]) .replace-cancel{background:transparent;color:var(--primary-color);border:1px solid var(--divider-color)}
:host([data-view]) .preview{border-radius:10px;max-height:300px}
.v-confirm{border:1px solid var(--warning-color,#ffa600);border-radius:12px;padding:12px}.v-confirm[hidden]{display:none}
:host([data-view]) .v-no{background:transparent;color:var(--primary-color);border:1px solid var(--divider-color)}
:host([data-view]) .colour-label{display:flex;justify-content:space-between;width:100%;min-height:44px;flex-direction:row-reverse}
:host([data-view]) .colour-label input{display:inline-block;width:22px;height:22px;margin:0;accent-color:var(--primary-color)}
:host([data-view]) .colour-help,:host([data-view]) .orientation-note,:host([data-view="settings"]) .connection-state{display:none!important}
:host([data-view]) .orient{justify-content:space-between}
:host([data-view]) select{min-height:44px;border-radius:12px}
:host([data-view]) details{border:1px solid var(--divider-color);border-radius:12px;padding:10px 14px}
:host([data-view]) summary{cursor:pointer;min-height:24px}
.v-step{font-weight:600;font-size:1.05em;margin-top:4px}
.v-src{display:flex;align-items:center;gap:14px;width:100%;min-height:72px;padding:10px 14px!important;border-radius:16px!important;text-align:left;background:var(--secondary-background-color,rgba(127,127,127,.12))!important;color:var(--primary-text-color)!important}
.v-src b{display:block;font-weight:600}.v-src small{display:block;color:var(--secondary-text-color);margin-top:2px}.v-src>span:nth-child(2){flex:1}
.v-ic{width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:rgba(3,169,244,.15);color:var(--primary-color);flex:0 0 auto}
.v-go{color:var(--secondary-text-color);font-size:1.4em}.v-later{font-size:.75em;font-weight:600;color:var(--secondary-text-color);border:1px solid var(--divider-color);border-radius:8px;padding:2px 7px}
.v-src:disabled{opacity:.6;cursor:default}
.v-target{display:flex;background:var(--secondary-background-color,rgba(127,127,127,.12));border-radius:14px;padding:4px;gap:4px}
.v-target button{flex:1;min-height:44px;border-radius:11px!important;background:transparent!important;color:var(--secondary-text-color)!important;font-weight:500}
.v-target button[aria-pressed="true"]{background:var(--card-background-color,#1c1d22)!important;color:var(--primary-text-color)!important;font-weight:600;box-shadow:0 1px 4px rgba(0,0,0,.25);outline:none!important}
:host([data-wall]) .v-frames,:host([data-wall]) .v-step3,:host([data-wall]) .orient,:host([data-wall]) .colour-row,:host([data-wall]) .preview,:host([data-wall]) .send,:host([data-wall]) .mount{display:none!important}
.v-scene{display:flex;flex-direction:column;gap:10px}.v-scene[hidden]{display:none}
.v-scene-hint{margin:0;color:var(--secondary-text-color);font-size:.9em}
.v-scene-canvas{width:100%;border-radius:12px;background:#0b0c0f;touch-action:none;cursor:grab;display:block}
.v-zoom-label{display:flex;align-items:center;gap:10px;font-size:.9em;color:var(--secondary-text-color)}.v-zoom{flex:1;display:block!important;margin:0!important;accent-color:var(--primary-color)}
.v-send-wall{height:52px;font-weight:600;font-size:1.05em}
.v-wall-status{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px;font-size:.9em}.v-wall-status:empty{display:none}.v-wall-status [data-state="error"]{color:var(--error-color,#b3261e)}.v-wall-status [data-state="done"]{color:var(--success-color,#2e7d32)}
.v-claude-panel{display:flex;flex-direction:column;gap:8px}.v-claude-panel[hidden]{display:none}
.v-prompt{margin:0!important;min-height:84px!important}.v-prompt-label{font-size:.9em;color:var(--secondary-text-color)}
.v-draw{height:48px;font-weight:600}
.v-six{display:flex;gap:10px;align-items:flex-start;cursor:pointer}.v-six[hidden]{display:none}.v-six input{display:inline-block!important;width:22px!important;height:22px;margin:2px 0 0!important;flex:0 0 auto;accent-color:var(--primary-color)}.v-six small{display:block;color:var(--secondary-text-color);font-size:.85em}
.v-progress{display:flex;flex-direction:column;gap:6px}.v-progress[hidden]{display:none}
.v-bar{height:10px;border-radius:5px;overflow:hidden;background:var(--divider-color,#3a3d46)}
.v-bar-fill{height:100%;width:35%;border-radius:inherit;background:var(--primary-color);animation:v-run 1.4s ease-in-out infinite}
@keyframes v-run{from{transform:translateX(-110%)}to{transform:translateX(300%)}}
@media(prefers-reduced-motion:reduce){.v-bar-fill{animation:none;width:100%;opacity:.5}}
.v-steps{display:flex;justify-content:space-between;font-size:.8em;color:var(--secondary-text-color)}
.v-s::before{content:'○ '}.v-s[data-on="done"]{color:var(--primary-text-color)}.v-s[data-on="done"]::before{content:'● '}.v-s[data-on="now"]{color:var(--primary-color);font-weight:600}.v-s[data-on="now"]::before{content:'◐ '}.v-draw-status{margin:0;color:var(--secondary-text-color);font-size:.9em}.v-draw-status:empty{display:none}.v-draw-status[data-error="true"]{color:var(--error-color,#b3261e)}
.v-frames{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px}
.v-frame{display:flex!important;flex-direction:column;align-items:center;gap:6px;padding:10px!important;border-radius:14px!important;background:transparent!important;color:var(--primary-text-color)!important;border:2px solid var(--divider-color)!important;outline:none!important}
.v-frame[aria-pressed="true"]{border-color:var(--primary-color)!important;background:rgba(3,169,244,.08)!important}
.v-thumb{width:72px;height:96px;border-radius:6px;display:block;background:var(--secondary-background-color,rgba(127,127,127,.12)) center/contain no-repeat}
.v-frame small{color:var(--secondary-text-color)}
.v-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:52px;border-bottom:1px solid var(--divider-color)}
.v-row small{display:block;color:var(--secondary-text-color)}
</style>`);
    const body=root.querySelector('.body');
    const frames='<div class="v-frames" role="group" aria-label="Frame"></div>';
    if(view==='send'){
      body.insertAdjacentHTML('afterbegin',`<div class="v-target" role="group" aria-label="Send to"><button class="v-t-one" aria-pressed="true">One frame</button><button class="v-t-wall" aria-pressed="false">Wall scene</button></div>
<div class="v-step">1 · Choose a picture</div>
<button class="v-src v-photo"><span class="v-ic">${icon('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>')}</span><span><b>Photo or file</b><small>From your photos, camera or a folder</small></span><span class="v-go">›</span></button>
<button class="v-src v-claude" aria-expanded="false"><span class="v-ic">${icon('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>')}</span><span><b>Describe it to Claude</b><small>Type an idea, Claude draws a simple picture</small></span><span class="v-go">›</span></button>
<button class="v-src v-openai" aria-expanded="false" hidden><span class="v-ic">${icon('<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/>')}</span><span><b>Describe it to ChatGPT</b><small>Type an idea, ChatGPT paints a picture</small></span><span class="v-go">›</span></button>
<div class="v-claude-panel" hidden><label class="v-prompt-label" for="v-prompt">What should Claude draw?</label><textarea id="v-prompt" class="v-prompt" rows="3" maxlength="600" placeholder="A fox sleeping under the moon, calm night colours"></textarea><label class="v-six" hidden><input type="checkbox" class="v-six-box" checked> <span>Only the frame’s 6 colours<small>Flat poster style in black, white, yellow, red, blue and green. Untick for a richer, photo-like picture.</small></span></label><button class="v-draw">Draw it</button><div class="v-progress" hidden><div class="v-bar" role="progressbar" aria-label="Claude is drawing"><div class="v-bar-fill"></div></div><div class="v-steps"><span class="v-s" data-s="1">Idea sent</span><span class="v-s v-s2" data-s="2">Claude draws</span><span class="v-s" data-s="3">Picture ready</span></div></div><p class="v-draw-status" role="status" aria-live="polite"></p></div>
<div class="v-step v-step2">2 · Choose the frame</div>${frames}<div class="v-scene" hidden><p class="v-scene-hint">Choose a picture above. It is spread over your frames as one scene; drag to move it, use the slider to zoom.</p><canvas class="v-scene-canvas" aria-label="Your frames on the wall with the picture"></canvas><label class="v-zoom-label">Zoom <input type="range" class="v-zoom" min="1" max="3" step="0.01" value="1" aria-label="Zoom"></label><button class="v-send-wall" disabled>Send to all frames</button><ol class="v-wall-status"></ol></div><div class="v-step v-step3">3 · Check and send</div>`);
      root.querySelector('.v-photo').onclick=()=>this.wallMode?this.pickWallPhoto():root.querySelector('input[type=file]').click();
      root.querySelector('.v-t-one').onclick=()=>this.setWallMode(false);root.querySelector('.v-t-wall').onclick=()=>this.setWallMode(true);
      this.bindWallCanvas();
      // One idea panel for both painters; the tile you tap decides who makes the picture.
      const claude=root.querySelector('.v-claude'),openai=root.querySelector('.v-openai'),panel=root.querySelector('.v-claude-panel');
      const open=mode=>{const same=!panel.hidden&&this.aiMode===mode;this.aiMode=mode;panel.hidden=same;
        claude.setAttribute('aria-expanded',String(!same&&mode==='claude'));openai.setAttribute('aria-expanded',String(!same&&mode==='openai'));
        (mode==='openai'?openai:claude).after(panel);
        root.querySelector('.v-prompt-label').textContent=mode==='openai'?'What should ChatGPT paint?':'What should Claude draw?';
        root.querySelector('.v-s2').textContent=mode==='openai'?'ChatGPT paints':'Claude draws';
        root.querySelector('.v-six').hidden=mode!=='openai';
        const draw=root.querySelector('.v-draw');if(!draw.disabled)draw.textContent=mode==='openai'?'Paint it':'Draw it';
        root.querySelector('.v-draw-status').textContent='';if(!same)root.querySelector('.v-prompt').focus()};
      claude.onclick=()=>open('claude');openai.onclick=()=>open('openai');
      // Remember the 6-colour choice on this device.
      const six=root.querySelector('.v-six-box');try{six.checked=localStorage.getItem('frame-openai-six')!=='false'}catch(e){}
      six.onchange=()=>{try{localStorage.setItem('frame-openai-six',String(six.checked))}catch(e){}};
      root.querySelector('.v-draw').onclick=()=>this.aiMode==='openai'?this.paintWithOpenAI():this.drawWithClaude();
    }else{
      body.insertAdjacentHTML('afterbegin',`${frames}
<div class="v-row"><span>Connection<small>How pictures reach this frame</small></span><select class="v-mode" aria-label="Connection"><option value="local">Bluetooth</option><option value="hybrid">Prefer Bluetooth</option><option value="wifi">Wi-Fi only</option></select></div>`);
      root.querySelector('.v-mode').onchange=e=>this.setMode(e.target.value);
      const mount=root.querySelector('.mount summary');if(mount)mount.textContent='Mounted upside down';
      root.querySelector('.repair').insertAdjacentHTML('beforebegin','<div class="v-step">Maintenance</div><p style="margin:0;color:var(--secondary-text-color);font-size:.9em">Reconnect only after the frame was reset or paired again in the SwitchBot app.</p>');
      // Reconnect is rarely needed: ask before doing it, so a stray tap does nothing.
      const repair=root.querySelector('.repair');
      repair.insertAdjacentHTML('afterend','<div class="v-confirm" hidden role="alert"><p style="margin:0 0 10px">Reconnect this frame now? Only needed after a reset or new pairing in the SwitchBot app.</p><div style="display:flex;gap:10px"><button class="v-yes" style="flex:1">Yes, reconnect</button><button class="v-no" style="flex:1">No</button></div></div>');
      const ask=root.querySelector('.v-confirm');
      repair.onclick=()=>{ask.hidden=false;repair.hidden=true};
      root.querySelector('.v-no').onclick=()=>{ask.hidden=true;repair.hidden=false};
      root.querySelector('.v-yes').onclick=()=>{ask.hidden=true;repair.hidden=false;this.repair()};
      root.querySelector('.gallery-section summary').textContent='Gallery';
    }
  }
  updateView(frame,state){
    const view=this.config?.view;if(view!=='send'&&view!=='settings')return;
    const root=this.shadowRoot,box=root.querySelector('.v-frames');
    if(box&&this.frames){
      if(box.dataset.ids!==this.frames.map(f=>f.id).join(',')){
        box.dataset.ids=this.frames.map(f=>f.id).join(',');box.replaceChildren();
        for(const f of this.frames){
          const b=document.createElement('button');b.className='v-frame';b.dataset.id=f.id;
          // Not an <img>: the card's own code uses the first <img> as the send preview.
          b.innerHTML='<span class="v-thumb" aria-hidden="true"></span><span></span><small></small>';b.querySelector('span:not(.v-thumb)').textContent=f.name;
          b.onclick=()=>{const select=root.querySelector('#frame');select.value=f.id;select.onchange?.()};box.append(b);
        }
      }
      for(const b of box.children){
        const f=this.frames.find(x=>x.id===b.dataset.id),st=this._hass?.states?.[f?.status_entity]?.attributes||{};
        b.setAttribute('aria-pressed',String(b.dataset.id===this.selectedFrame));
        b.querySelector('small').textContent=Number.isInteger(st.battery)?`${st.battery_charging?'⚡ ':''}${st.battery}%`:'';
        this.frameThumb(b.querySelector('.v-thumb'),f?.id,st.showing_slot,(st.preview_slots||[]).includes(st.showing_slot));
      }
    }
    if(this.wallMode&&!this.wall)this.drawWall();
    this.updateWallStatus();
    const openaiTile=root.querySelector('.v-openai');if(openaiTile)openaiTile.hidden=!this.openaiEntity();
    const mode=root.querySelector('.v-mode');if(mode&&document.activeElement!==this)mode.value=state?.attributes?.connection_mode||'local';
  }
  // "Describe it to Claude": Claude (through Home Assistant's AI Task) draws a simple
  // SVG; the browser cleans it, renders it to a JPEG and hands it to the normal send flow.
  claudeEntity(){
    const ids=Object.keys(this._hass?.states||{}).filter(id=>id.startsWith('ai_task.'));
    return this.config?.claude_entity||ids.find(id=>/claude|anthropic/i.test(id+' '+(this._hass.states[id].attributes?.friendly_name||'')))||null;
  }
  claudeSize(){
    // A wall scene is drawn in the shape of the whole wall, sharp enough for the most detailed frame.
    if(this.wallMode){const g=this.wallGeometry();if(g.windows.length){const long=800,landscape=g.bw>=g.bh;
      const w=landscape?long:Math.round(long*g.bw/g.bh),h=landscape?Math.round(long*g.bh/g.bw):long;
      return {w,h,scale:Math.min(4,Math.max(2,Math.ceil(g.pxPerCm*Math.max(g.bw,g.bh)/long)))}}}
    const portrait=this.shadowRoot.querySelector('#orientation')?.value==='portrait';
    return portrait?{w:600,h:800,scale:2}:{w:800,h:600,scale:2};
  }
  static claudeInstructions(idea,w,h){
    return `Draw this idea as one SVG illustration for a colour e-ink photo frame: ${idea}

Rules:
- Reply with only the SVG code, starting with <svg and ending with </svg>. No explanation, no code fences.
- Root element: <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">.
- Fill the whole canvas, starting with a full-size background shape.
- The frame shows only black, white, red, yellow, blue and green, so use flat fills in mostly these colours: #111111, #FFFFFF, #D7261E, #F4CF1A, #1F4E9C, #2F8A3E, plus a few lighter tints of them where useful.
- Bold, simple shapes and clear outlines, like a poster or a children's book illustration. Large areas of colour, little fine detail.
- Take care with proportions and composition: one clear subject that is recognisable at a glance, with a simple setting around it.
- No gradients, filters, masks, patterns, images, text, fonts, scripts, animation or external links.
- Keep it under 400 shapes.`;
  }
  static extractSvg(text){
    const t=String(text||''),a=t.search(/<svg[\s>]/i),b=t.toLowerCase().lastIndexOf('</svg>');
    if(a<0||b<a)throw new Error('Claude did not return a drawing. Try again or describe it differently.');
    return t.slice(a,b+6);
  }
  // Keep only drawing: no scripts, links, embedded pages or images, event handlers or external references.
  cleanSvg(text,w,h){
    const doc=new DOMParser().parseFromString(text,'image/svg+xml'),svg=doc.documentElement;
    if(!svg||svg.nodeName.toLowerCase()!=='svg'||doc.querySelector('parsererror'))throw new Error('Claude returned a drawing that could not be read. Try again.');
    for(const el of [...svg.querySelectorAll('script,foreignObject,image,iframe,object,embed,a,audio,video,animate,animateMotion,animateTransform,set,feImage')])el.remove();
    for(const el of [svg,...svg.querySelectorAll('*')]){
      for(const attr of [...el.attributes]){
        const name=attr.name.toLowerCase(),value=attr.value.trim().toLowerCase();
        if(name.startsWith('on')||((name==='href'||name==='xlink:href')&&!value.startsWith('#'))||/url\(\s*['"]?(?!#)/.test(value)||value.includes('javascript:'))el.removeAttribute(attr.name);
      }
    }
    for(const style of svg.querySelectorAll('style'))style.textContent=style.textContent.replace(/@import[^;]*;?/gi,'').replace(/url\(\s*['"]?(?!#)[^)]*\)/gi,'none');
    svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.setAttribute('width',String(w));svg.setAttribute('height',String(h));
    if(!svg.getAttribute('viewBox'))svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
    return new XMLSerializer().serializeToString(svg);
  }
  async svgToJpeg(svg,w,h,scale){
    const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
    try{
      const img=new Image();img.decoding='async';
      await new Promise((ok,fail)=>{img.onload=ok;img.onerror=()=>fail(new Error('The drawing could not be rendered on this device.'));img.src=url});
      const canvas=document.createElement('canvas');canvas.width=w*scale;canvas.height=h*scale;
      const ctx=canvas.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
      const data=canvas.toDataURL('image/jpeg',0.92);canvas.width=canvas.height=0;return data.slice(data.indexOf(',')+1);
    }finally{URL.revokeObjectURL(url)}
  }
  // Shared flow for both painters: progress, preview, Another version, errors.
  async runAiPicture(painter,make){
    const root=this.shadowRoot,idea=root.querySelector('.v-prompt').value.trim(),button=root.querySelector('.v-draw'),status=root.querySelector('.v-draw-status'),send=root.querySelector('.send');
    status.dataset.error='false';
    if(!idea){status.textContent=`Describe what ${painter} should make first.`;return}
    const size=this.claudeSize(),started=Date.now(),progress=root.querySelector('.v-progress');
    const step=n=>{for(const el of root.querySelectorAll('.v-s'))el.dataset.on=Number(el.dataset.s)<n?'done':Number(el.dataset.s)===n?'now':''};
    button.disabled=true;send.disabled=true;this.clearSendFeedback?.();progress.hidden=false;step(1);
    let phase=`Sending your idea to ${painter}…`;
    const show=()=>{const t=Math.floor((Date.now()-started)/1000);status.textContent=`${phase} ${t} s${t<60?' · usually 20–60 s':''}`};
    show();const tick=setInterval(show,1000);setTimeout(()=>{if(phase.startsWith('Sending')){phase=`${painter} is ${painter==='Claude'?'drawing':'painting'}…`;step(2)}},1500);
    try{
      const jpeg=await make(idea,size,()=>{phase='Turning it into a picture for the frame…';step(3);show()});
      if(this.wallMode){await this.setWallSource('data:image/jpeg;base64,'+jpeg);status.textContent='Here it is. Move it into place, then Send to all frames — or press Another version.';button.textContent='Another version';return}
      this.generatedData=jpeg;this.preparedSource=false;
      const file=root.querySelector('input[type=file]');if(file)file.value='';
      this.sourceURL='data:image/jpeg;base64,'+jpeg;await this.refreshPreview();send.disabled=false;
      status.textContent='Here it is. Send it to the frame, or press Another version.';button.textContent='Another version';
      root.querySelector('.v-step:nth-of-type(2)')?.scrollIntoView({behavior:'smooth',block:'start'});
    }catch(error){status.dataset.error='true';status.textContent=error?.message||`${painter} could not make this. Try again.`}
    finally{clearInterval(tick);button.disabled=false;progress.hidden=true}
  }
  async drawWithClaude(){
    return this.runAiPicture('Claude',async(idea,{w,h,scale},converting)=>{
      const entity=this.claudeEntity();
      if(!entity)throw new Error('No Claude AI Task found. Add the Anthropic integration in Home Assistant first.');
      const result=await this._hass.callService('ai_task','generate_data',{task_name:'Art frame drawing',entity_id:entity,instructions:FrameUploadCard.claudeInstructions(idea,w,h)+this.wallNote()},undefined,false,true);
      converting();
      const reply=result?.response?.data;
      const svg=this.cleanSvg(FrameUploadCard.extractSvg(typeof reply==='string'?reply:JSON.stringify(reply)),w,h);
      return this.svgToJpeg(svg,w,h,scale);
    });
  }
  // "Ask ChatGPT for a picture": Home Assistant's OpenAI AI Task (ai_task.generate_image)
  // paints the picture; the browser fetches it and converts it to a JPEG for the send flow.
  openaiEntity(){
    const states=this._hass?.states||{};
    if(this.config?.openai_entity)return this.config.openai_entity;
    return Object.keys(states).find(id=>id.startsWith('ai_task.')&&((states[id].attributes?.supported_features||0)&4)&&/openai|chatgpt|gpt/i.test(id+' '+(states[id].attributes?.friendly_name||'')))||null;
  }
  static openaiInstructions(idea,portrait,six=true){
    const shape=portrait?'Portrait picture, taller than wide (3:4).':'Landscape picture, wider than tall (4:3).';
    if(!six)return `${idea}

${shape} It will be shown on a colour e-ink photo frame that can only show black, white, red, yellow, blue and green: use bold, saturated colours, strong contrast and clear shapes; avoid fine noise, tiny details, soft pastel gradients and text.`;
    return `${idea}

${shape} Style: a flat poster illustration for a colour e-ink frame whose screen has exactly six inks. Paint with only these six flat colours and nothing in between: black #000000, white #FFFFFF, yellow #FFFF00, red #C00000, blue #0000FF, green #008F00. Solid areas of colour with crisp edges and bold outlines; no gradients, shading, soft light, texture, noise, tiny details or text.`;
  }
  async rasterToJpeg(blob,w,h){
    const url=URL.createObjectURL(blob);
    try{
      const img=new Image();img.decoding='async';
      await new Promise((ok,fail)=>{img.onload=ok;img.onerror=()=>fail(new Error('The picture could not be opened on this device.'));img.src=url});
      const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
      const ctx=canvas.getContext('2d'),r=Math.max(w/img.naturalWidth,h/img.naturalHeight),dw=img.naturalWidth*r,dh=img.naturalHeight*r;
      ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);ctx.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh);
      const data=canvas.toDataURL('image/jpeg',0.92);canvas.width=canvas.height=0;return data.slice(data.indexOf(',')+1);
    }finally{URL.revokeObjectURL(url)}
  }
  async paintWithOpenAI(){
    return this.runAiPicture('ChatGPT',async(idea,{w,h,scale},converting)=>{
      const entity=this.openaiEntity();
      if(!entity)throw new Error('No OpenAI AI Task that can make images was found. Add the OpenAI integration in Home Assistant first.');
      const result=await this._hass.callService('ai_task','generate_image',{task_name:'Art frame picture',entity_id:entity,instructions:FrameUploadCard.openaiInstructions(idea,h>w,this.shadowRoot.querySelector('.v-six-box')?.checked!==false)+this.wallNote()},undefined,false,true);
      const url=result?.response?.url;if(!url)throw new Error('ChatGPT did not return a picture. Try again or describe it differently.');
      const response=await this._hass.fetchWithAuth(url);if(!response.ok)throw new Error('The picture could not be fetched from Home Assistant ('+response.status+').');
      converting();
      return this.rasterToJpeg(await response.blob(),w*scale,h*scale);
    });
  }
  // ---- Wall scene: one picture spread over several frames, as seen through windows in the wall.
  static PANELS={'7.1':[1600,1200],'7.3':[800,480],'13.3':[1600,1200],'31.5':[2560,1440]};
  // Visible screen size in cm and pixels for a frame in an orientation.
  static screenCm(frame,orientation){
    const [W,H]=FrameUploadCard.PANELS[frame.panel_size]||[frame.width||1600,Math.round((frame.width||1600)*3/4)];
    const k=(parseFloat(frame.panel_size)||7.1)*2.54/Math.hypot(W,H);
    return orientation==='portrait'?{w:H*k,h:W*k,pw:H,ph:W}:{w:W*k,h:H*k,pw:W,ph:H};
  }
  // config wall: [{frame_id, x, y}] = top-left corner of each visible screen in cm. Without it the
  // frames stand side by side, tops aligned, wall_gap_cm apart (default 2 cm).
  static wallWindows(frames,layouts,wall,gap=2){
    const out=[];let x=0;
    for(const f of frames||[]){
      const at=(wall||[]).find(e=>e.frame_id===f.id);if(wall?.length&&!at)continue;
      const s=FrameUploadCard.screenCm(f,layouts?.[f.id]?.orientation||'landscape');
      out.push({id:f.id,name:f.name,x:at?Number(at.x):x,y:at?Number(at.y):0,...s});x+=s.w+gap;
    }
    return out;
  }
  // For the AI: where the gaps between the frames fall, as percentages of the picture.
  wallNote(){
    if(!this.wallMode)return '';
    const g=this.wallGeometry(),ws=g.windows;if(ws.length<2)return '';
    const cuts=new Set(),pct=v=>Math.round(v*100);
    for(const a of ws)for(const b of ws){
      if(b.x>=a.x+a.w-0.01)cuts.add(`a vertical strip from ${pct((a.x+a.w-g.bx)/g.bw)}% to ${pct((b.x-g.bx)/g.bw)}% across`);
      if(b.y>=a.y+a.h-0.01)cuts.add(`a horizontal strip from ${pct((a.y+a.h-g.by)/g.bh)}% to ${pct((b.y-g.by)/g.bh)}% down`);
    }
    return `\n\nThis picture is shown as one scene across ${ws.length} separate frames on a wall; the wall hides ${[...cuts].join(', ')}. Keep faces, the main subject and important details out of those strips, and let the scene flow naturally across the frames.`;
  }
  wallGeometry(){
    const windows=FrameUploadCard.wallWindows(this.frames,this.layouts,this.config?.wall,this.config?.wall_gap_cm??2);
    if(!windows.length)return {windows,bx:0,by:0,bw:1,bh:1,pxPerCm:100};
    const bx=Math.min(...windows.map(w=>w.x)),by=Math.min(...windows.map(w=>w.y));
    const bw=Math.max(...windows.map(w=>w.x+w.w))-bx,bh=Math.max(...windows.map(w=>w.y+w.h))-by;
    return {windows,bx,by,bw,bh,pxPerCm:Math.max(...windows.map(w=>w.pw/w.w))};
  }
  // Where the picture lies on the wall (cm): it always covers every window.
  static wallPlacement(geo,iw,ih,zoom,panX,panY){
    const s=Math.max(geo.bw/iw,geo.bh/ih)*zoom,pw=iw*s,ph=ih*s;
    const mx=(pw-geo.bw)/2,my=(ph-geo.bh)/2;
    const px=Math.max(-mx,Math.min(mx,panX)),py=Math.max(-my,Math.min(my,panY));
    return {left:geo.bx+(geo.bw-pw)/2+px,top:geo.by+(geo.bh-ph)/2+py,s,panX:px,panY:py};
  }
  // The part of the picture behind one window, in picture pixels.
  static wallCrop(win,place){return {sx:(win.x-place.left)/place.s,sy:(win.y-place.top)/place.s,sw:win.w/place.s,sh:win.h/place.s}}
  setWallMode(on){
    this.wallMode=!!on;const root=this.shadowRoot;
    if(on)this.setAttribute('data-wall','');else this.removeAttribute('data-wall');
    root.querySelector('.v-t-one').setAttribute('aria-pressed',String(!on));root.querySelector('.v-t-wall').setAttribute('aria-pressed',String(!!on));
    root.querySelector('.v-scene').hidden=!on;
    root.querySelector('.v-step2').textContent=on?'2 · Place it on your wall':'2 · Choose the frame';
    if(on)this.drawWall();
  }
  pickWallPhoto(){
    // A separate, temporary picker: the card's own file input belongs to the one-frame flow.
    const input=document.createElement('input');input.type='file';input.accept='image/*';input.style.display='none';
    input.onchange=async()=>{const file=input.files?.[0];input.remove();if(!file)return;
      const url=URL.createObjectURL(file);try{await this.setWallSource(url)}finally{URL.revokeObjectURL(url)}};
    document.body.append(input);input.click();
  }
  async setWallSource(url){
    const img=new Image();img.decoding='async';
    await new Promise((ok,fail)=>{img.onload=ok;img.onerror=()=>fail(new Error('This picture could not be opened.'));img.src=url});
    // Keep at most 4000 px on the long side: plenty for every frame, gentle on phone memory.
    const k=Math.min(1,4000/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');
    c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    this.wall={img:c,zoom:1,panX:0,panY:0};this.shadowRoot.querySelector('.v-zoom').value='1';
    this.shadowRoot.querySelector('.v-wall-status').replaceChildren();
    this.shadowRoot.querySelector('.v-send-wall').disabled=false;this.drawWall();
    this.shadowRoot.querySelector('.v-scene')?.scrollIntoView({behavior:'smooth',block:'start'});
  }
  bindWallCanvas(){
    const root=this.shadowRoot,canvas=root.querySelector('.v-scene-canvas');let drag=null;
    canvas.onpointerdown=e=>{if(!this.wall)return;drag={x:e.clientX,y:e.clientY,px:this.wall.panX,py:this.wall.panY};canvas.setPointerCapture(e.pointerId)};
    canvas.onpointermove=e=>{if(!drag)return;const cmPerCss=this.wallView?.cmPerCss||0.05;
      this.wall.panX=drag.px+(e.clientX-drag.x)*cmPerCss;this.wall.panY=drag.py+(e.clientY-drag.y)*cmPerCss;this.drawWall()};
    canvas.onpointerup=canvas.onpointercancel=()=>{drag=null};
    root.querySelector('.v-zoom').oninput=e=>{if(this.wall){this.wall.zoom=Number(e.target.value);this.drawWall()}};
    root.querySelector('.v-send-wall').onclick=()=>this.sendWall();
    if(window.ResizeObserver)new ResizeObserver(()=>this.drawWall()).observe(canvas);
  }
  drawWall(){
    const canvas=this.shadowRoot?.querySelector('.v-scene-canvas');if(!canvas||!this.wallMode)return;
    const geo=this.wallGeometry(),margin=Math.max(geo.bw,geo.bh)*0.06,cssW=canvas.clientWidth||340;
    const cmW=geo.bw+2*margin,cmH=geo.bh+2*margin,cssH=Math.round(cssW*cmH/cmW),dpr=window.devicePixelRatio||1;
    canvas.style.height=cssH+'px';canvas.width=Math.round(cssW*dpr);canvas.height=Math.round(cssH*dpr);
    const k=canvas.width/cmW,X=cm=>(cm-geo.bx+margin)*k,Y=cm=>(cm-geo.by+margin)*k,ctx=canvas.getContext('2d');
    this.wallView={cmPerCss:cmW/cssW};
    ctx.fillStyle='#2a2c33';ctx.fillRect(0,0,canvas.width,canvas.height);
    let place=null;
    if(this.wall){
      place=FrameUploadCard.wallPlacement(geo,this.wall.img.width,this.wall.img.height,this.wall.zoom,this.wall.panX,this.wall.panY);
      this.wall.panX=place.panX;this.wall.panY=place.panY;
      const draw=()=>ctx.drawImage(this.wall.img,X(place.left),Y(place.top),this.wall.img.width*place.s*k,this.wall.img.height*place.s*k);
      ctx.globalAlpha=0.28;draw();ctx.globalAlpha=1;   // the wall between the frames: a faint hint of the scene
      for(const w of geo.windows){ctx.save();ctx.beginPath();ctx.rect(X(w.x),Y(w.y),w.w*k,w.h*k);ctx.clip();draw();ctx.restore()}
    }
    ctx.font=`${Math.round(12*dpr)}px sans-serif`;ctx.textBaseline='top';
    for(const w of geo.windows){
      ctx.lineWidth=2*dpr;ctx.strokeStyle='#ffffff';ctx.strokeRect(X(w.x),Y(w.y),w.w*k,w.h*k);
      if(!this.wall){ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(X(w.x),Y(w.y),w.w*k,w.h*k)}
      const label=w.name,tw=ctx.measureText(label).width+10*dpr;
      ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(X(w.x)+4*dpr,Y(w.y)+4*dpr,tw,18*dpr);ctx.fillStyle='#fff';ctx.fillText(label,X(w.x)+9*dpr,Y(w.y)+7*dpr);
    }
  }
  wallPart(win,place){
    const c=FrameUploadCard.wallCrop(win,place),out=document.createElement('canvas');out.width=win.pw;out.height=win.ph;
    const ctx=out.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,out.width,out.height);
    ctx.drawImage(this.wall.img,c.sx,c.sy,c.sw,c.sh,0,0,out.width,out.height);
    const data=out.toDataURL('image/jpeg',0.92);out.width=out.height=0;return data.slice(data.indexOf(',')+1);
  }
  // Prepare every frame's part here (same preparation as a normal send), then hand them to
  // Home Assistant together: it sends them one after another in the background, so this screen,
  // the app or the phone may be closed as soon as the parts are handed over.
  async sendWall(){
    if(!this.wall||this.wallSending)return;
    const root=this.shadowRoot,button=root.querySelector('.v-send-wall'),list=root.querySelector('.v-wall-status');
    const geo=this.wallGeometry(),place=FrameUploadCard.wallPlacement(geo,this.wall.img.width,this.wall.img.height,this.wall.zoom,this.wall.panX,this.wall.panY);
    list.replaceChildren(...geo.windows.map(w=>{const li=document.createElement('li');li.dataset.id=w.id;li.textContent=`${w.name}: preparing…`;return li}));
    this.wallSending=true;button.disabled=true;this.wallJob=null;
    const file=root.querySelector('input[type=file]');if(file)file.value='';
    const original=this.selectedFrame;
    try{
      const parts=[];
      for(const w of geo.windows){
        const data=this.wallPart(w,place);
        root.querySelector('#frame').value=w.id;this.selectedFrame=w.id;this.restoreLayout();this.restoreColour?.();
        this.generatedData=data;this.preparedSource=false;this.sourceURL='data:image/jpeg;base64,'+data;
        const layout=await this.syncLayout(w.id),prepared=await this.preparePicture();
        const image=prepared.transport.toDataURL('image/jpeg',0.92).split(',')[1];
        prepared.transport.width=prepared.transport.height=0;if(prepared.preview)prepared.preview.width=prepared.preview.height=0;
        parts.push({frame_id:w.id,image,layout});
      }
      for(const li of list.children)li.textContent=`${li.textContent.split(':')[0]}: handing over…`;
      await this._hass.callApi('POST','switchbot_frame_control/wall',{parts});
      this.wallJob={frames:parts.map(p=>p.frame_id),started:Date.now()};
      for(const li of list.children)li.textContent=`${li.textContent.split(':')[0]}: handed to Home Assistant`;
      root.querySelector('.v-scene-hint').textContent='Home Assistant is sending the parts one after another. You can close this screen now.';
      this.updateWallStatus();
    }catch(error){
      list.replaceChildren(Object.assign(document.createElement('li'),{textContent:error.body?.error||error.message||'Could not send the wall scene.'}));list.firstChild.dataset.state='error';
    }finally{
      this.wallSending=false;button.disabled=false;
      root.querySelector('#frame').value=original;this.selectedFrame=original;this.restoreLayout();this.restoreColour?.();
      this.generatedData=null;this.sourceURL=null;
    }
  }
  // Progress comes from each frame's own status (wall_part and the live transfer).
  updateWallStatus(){
    const list=this.shadowRoot?.querySelector('.v-wall-status');if(!list||!this.wallJob)return;
    for(const li of list.children){
      const f=this.frames?.find(x=>x.id===li.dataset.id),a=this._hass?.states?.[f?.status_entity]?.attributes||{},part=a.wall_part,name=f?.name||li.dataset.id;
      if(!part){continue}
      const pct=a.transfer?.progress;
      li.dataset.state=part.state;
      li.textContent=part.state==='waiting'?`${name}: waiting (${part.position} of ${part.count})`
        :part.state==='sending'?`${name}: sending${Number.isInteger(pct)?` ${pct}%`:'…'}`
        :part.state==='done'?`${name}: sent ✓`:`${name}: ${part.error||'failed'}`;
    }
  }
  // Each frame button shows the picture that is on that frame now.
  async frameThumb(img,id,slot,has){
    const key=has?`${id}/${slot}`:'';if(img.dataset.key===key)return;img.dataset.key=key;
    if(!has){img.style.backgroundImage='';return}
    const path=`/api/switchbot_frame_control/showing/${id}/${slot}`;
    try{const r=this._hass.callWS?await this._hass.callWS({type:'auth/sign_path',path,expires:86400}):null;
      if(img.dataset.key===key)img.style.backgroundImage=`url("${(r?.path||path).replace(/"/g,'%22')}")`}catch(e){img.style.backgroundImage=''}
  }
  async setMode(mode){
    const action=this.beginFrameAction(this.selectedFrame,'Change connection mode');
    const status=this.shadowRoot.querySelector('.frame-result');this.setFrameControlsBusy(true);
    try{const frame_id=this.targetFrame();await this._hass.callService('switchbot_frame_control','set_connection_mode',{frame_id,mode});status.textContent='Connection mode saved for this frame.';}
    catch(error){this.failFrameAction(action,error.body?.error||error.message||'Could not change connection mode.');status.textContent='';}
    finally{this.setFrameControlsBusy(false);this.updateStatus();}
  }
  async toggleNotification(){
    const frame=this.frames?.find(f=>f.id===this.selectedFrame);if(!frame?.waterfall_entity)return;
    const action=this.beginFrameAction(frame.id,'Toggle notification');
    const status=this.shadowRoot.querySelector('.frame-result');this.setFrameControlsBusy(true);
    try{await this._hass.callService('homeassistant','toggle',{entity_id:frame.waterfall_entity});status.textContent='Selected frame’s notification switch updated.';}
    catch(error){this.failFrameAction(action,error.message||'Could not update the notification switch.');status.textContent='';}
    finally{this.setFrameControlsBusy(false);}
  }
  async notification(service){
    const action=this.beginFrameAction(this.selectedFrame,service==='show_baby'?'Show baby picture':'Restore normal slideshow');
    const status=this.shadowRoot.querySelector('.frame-result');this.setFrameControlsBusy(true);
    try{const frame_id=this.targetFrame();this.shadowRoot.querySelector('.send').disabled=true;status.textContent='Updating the selected frame…';await this._hass.callService('switchbot_frame_control',service,{frame_id});status.textContent='Selected frame updated.';}
    catch(error){this.failFrameAction(action,error.message||'Could not update the selected frame.');status.textContent='';}
    finally{this.setFrameControlsBusy(false);this.refreshPreview();}
  }
  updateStatus(){
    if(!this.shadowRoot||!this._hass)return;
    this.observeFrameActions();
    const frame=this.frames?.find(f=>f.id===this.selectedFrame);
    this.shadowRoot.querySelector('.notification-controls').hidden=!frame;
    this.shadowRoot.querySelector('.show-baby').hidden=!frame?.notification_configured;
    const bin=this._hass.states?.['sensor.frame_bin_reminder_'+this.selectedFrame];
    this.shadowRoot.querySelector('.bin-controls').hidden=!bin;
    const binToggle=this.shadowRoot.querySelector('.bin-toggle');
    binToggle.textContent=bin?.attributes.enabled?'Disable bin reminders':'Enable bin reminders';
    binToggle.setAttribute('aria-pressed',String(!!bin?.attributes.enabled));
    this.shadowRoot.querySelector('.bin-status').textContent=bin?(bin.attributes.error||`Reminders ${bin.attributes.enabled?'on':'off'}. ${bin.attributes.restore_pending?'The active reminder will still be restored and cleared.':''}`):'';
    const state=frame?this._hass.states[frame.status_entity]:null;
    this.shadowRoot.querySelector('.archive').hidden=!state?.attributes?.archive_available;
    const savedLayout=state?.attributes?.layout;
    const savedRevision=state?.attributes?.layout_revision||0;
    if(savedLayout&&!this.layoutWrites?.[this.selectedFrame]&&!this.savingLayout&&!this.uploadTransport&&savedRevision>(this.layoutRevisions?.[this.selectedFrame]||0)){
      this.acceptLayout(this.selectedFrame,savedLayout,savedRevision);this.refreshPreview();
    }
    const mode=state?.attributes?.connection_mode||'local';
    const labels={local:'Bluetooth only',hybrid:'Prefer Bluetooth; Wi-Fi/cloud when needed',wifi:'Wi-Fi only — uses SwitchBot cloud'};
    const battery=state?.attributes?.battery,charging=state?.attributes?.battery_charging;
    const batteryText=Number.isInteger(battery)?` · Battery ${battery}%${charging?' (charging)':''}`:'';
    this.renderShowing(frame,state);
    this.shadowRoot.querySelector('.connection-state').textContent=frame?`${frame.model==='frame1'?'Original AI Art Frame':'AI Art Frame 2'}${frame.panel_size?' · '+frame.panel_size+' inch':''} · ${labels[mode]||mode}${batteryText}`:'';
    for(const value of ['local','hybrid','wifi'])this.shadowRoot.querySelector('.mode-'+value).setAttribute('aria-pressed',String(mode===value));
    this.shadowRoot.querySelector('.connection-note').textContent=frame?.model==='frame1'?'Original frame: stored pictures can be selected over Bluetooth. New pictures require Wi-Fi and SwitchBot cloud.':'Bluetooth-only mode delivers pictures locally. Wi-Fi mode sends the picture to SwitchBot cloud and needs internet access.';
    const trigger=frame?.waterfall_entity?this._hass.states[frame.waterfall_entity]:null;
    this.shadowRoot.querySelector('.notification-state').textContent=trigger?`${trigger.attributes.friendly_name||'Notification switch'}: ${trigger.state}`:'';
    this.renderSendFeedback(frame,state);
    this.shadowRoot.querySelector('.cleanup-error').textContent=state?.attributes?.library_cleanup_error?'Previous-image cleanup: '+state.attributes.library_cleanup_error:'';
    const action=this.frameActions?.get(this.selectedFrame);
    this.shadowRoot.querySelector('.status').textContent=action?.error?`${action.label}: ${action.directError?'':'Backend failure observed after this action (causality unconfirmed). '}${action.error}`:'';
    const historical=state?.attributes?.error&&!action?.backendError;
    this.shadowRoot.querySelector('.previous-operation').hidden=!historical;
    this.shadowRoot.querySelector('.previous-operation-details').textContent=historical?`Previous operation. State last updated: ${state.last_updated||'timestamp unavailable'} (not a confirmed failure time). ${state.attributes.last_action||'Action not recorded'}. ${state.attributes.error}`:'';
    this.updateView(frame,state);
  }
  failureIdentity(state){
    return JSON.stringify([state?.state,state?.attributes?.error]);
  }
  beginFrameAction(frame_id,label){
    this.frameActions??=new Map();
    const frame=this.frames?.find(f=>f.id===frame_id),baseline=this._hass?.states?.[frame?.status_entity];
    const action={frame_id,label,baseline,stamp:baseline?.last_updated,identity:this.failureIdentity(baseline),sawClear:!baseline?.attributes?.error};
    this.frameActions.set(frame_id,action);return action;
  }
  failFrameAction(action,message){
    // Keep failures scoped even if the selected frame changes before a reply.
    if(this.frameActions?.get(action.frame_id)===action){action.error=message;action.directError=true;}
    this.updateStatus();
  }
  observeFrameActions(){
    for(const [id,action] of this.frameActions||[]){
      const frame=this.frames?.find(f=>f.id===id),state=this._hass.states?.[frame?.status_entity];
      const fresh=state&&state!==action.baseline&&state.last_updated&&(!action.stamp||Date.parse(state.last_updated)>Date.parse(action.stamp));
      if(!fresh)continue;
      const error=state.attributes?.error;
      if(!error){action.sawClear=true;continue;}
      // Attribute-only republishes of the old failure (layout/mode changes,
      // unrelated context updates) are not evidence of a new failed action.
      if(state.state==='error'&&(action.sawClear||this.failureIdentity(state)!==action.identity)){
        action.backendError=error;action.error=action.error||error;
      }
    }
  }
  clearSendFeedback(){
    this.sendFeedback??=new Map();this.sendFeedback.delete(this.selectedFrame);
    this.ignoredCompleted??=new Map();
    const frame=this.frames?.find(f=>f.id===this.selectedFrame);
    this.ignoredCompleted.set(this.selectedFrame,this._hass?.states?.[frame?.status_entity]?.attributes?.library_transaction?.operation_id);
    this.shadowRoot.querySelector('.result').textContent='';this.updateStatus();
  }
  beginSendFeedback(frame,transport){
    this.beginFrameAction(frame.id,'Send picture');
    this.sendFeedback??=new Map();
    const state=this._hass.states?.[frame.status_entity];
    const operation={transport,submitting:true,phase:'preparing_source',baseline:state,baselineStamp:state?.last_updated};
    this.sendFeedback.set(frame.id,operation);return operation;
  }
  sendProgressModel(frame,state){
    if(!frame)return {kind:'idle'};
    let op=this.sendFeedback?.get(frame.id);const tx=state?.attributes?.library_transaction;
    const fresh=op&&state!==op.baseline&&(state?.last_updated!==op.baselineStamp||!op.baselineStamp);
    if(op&&!op.submitting&&(op.verified||op.observedComplete)&&fresh){
      if(state?.state==='uploading')return {kind:'pending',label:'A new image operation is starting; waiting for its identity'};
      if(tx?.operation_id!==op.id&&['prepared','registering','registered','awaiting_delivery'].includes(tx?.stage)){
        this.sendFeedback.delete(frame.id);op=null;
      }
    }
    if(this.sourcePreparation?.frame===frame.id)return {kind:'pending',label:'Preparing selected picture; delivery not started'};
    if(op?.submitting)return {kind:'pending',label:op.phase==='submitting'?'Submitting picture; waiting for delivery acknowledgement':'Preparing picture for delivery'};
    if(op?.error)return {kind:'error',error:op.error};
    if(op?.verified)return {kind:'complete',label:'Current picture verified stored and selected; physical display not inspected'};
    if(op){
      // Bluetooth/non-library replies lack a server fingerprint. Only the exact
      // request's verified reply can complete them, never generic old HA state.
      if(op.serverBound===false||!op.id||tx?.operation_id!==op.id||!fresh)return {kind:'pending',label:'Waiting for this operation to be verified; progress percentage unknown'};
    }
    if(!tx?.operation_id)return {kind:'idle'};
    if(['uploading','delivery_pending'].includes(state?.state)&&tx.stage==='complete')return {kind:'pending',label:'Waiting for the new operation identity; delivery not verified'};
    if(['delivery_error','delivery_exhausted'].includes(tx.stage))return {kind:'error',error:(tx.error||'Delivery stopped')+'. Do not upload a duplicate; inspect the existing operation.'};
    if(['complete','confirmed','device_release','device_absent','cloud_delete','cloud_sync','awaiting_absence'].includes(tx.stage)&&Number.isInteger(tx.new_index)){
      if(!op&&this.ignoredCompleted?.get(frame.id)===tx.operation_id)return {kind:'idle'};
      if(op)op.observedComplete=true;
      return {kind:'complete',label:'Current operation verified stored and selected; physical display not inspected'};
    }
    const labels={source_saved:'Exact source saved',preparing_source:'Preparing saved picture',ready:'Delivery queued',registering:'Registering picture in cloud',wake_settling:'Waking frame and allowing it to settle',waiting_storage:'Waiting for device storage',waiting_selection:'Waiting for device selection'};
    const d=tx.delivery||{};
    return {kind:'pending',label:(labels[d.phase]||'Delivery pending')+`; download attempts ${d.download_attempts||0}, selection attempts ${d.selection_attempts||0}; percentage unknown`};
  }
  liveTransfer(state){
    const t=state?.attributes?.transfer,step=state?.attributes?.delivery_step;
    const active=['uploading','transferring','retrying_local_transfer','waiting_for_frame'].includes(state?.state);
    const prefix=step&&Number.isInteger(step.number)&&Number.isInteger(step.of)?`Step ${step.number} of ${step.of}`:'';
    if(active&&step&&step.key!=='send'){
      // Steps without a byte count: name the step; the bar keeps its sliding animation.
      let detail=step.label||'Working';
      if(step.key==='check'&&Number.isInteger(step.checks))detail+=step.busy?` (frame busy, check ${step.checks})`:` (check ${Math.min(step.checks,step.checks_min||step.checks)} of ${step.checks_min||step.checks})`;
      if(state.state==='retrying_local_transfer')detail+=' · retrying';
      const label=[prefix,detail].filter(Boolean).join(' · ');
      return {pct:null,label,short:label};
    }
    if(!t||!active||!Number.isFinite(t.total)||t.total<=0)return null;
    const pct=Math.max(0,Math.min(100,Math.floor((t.sent||0)*100/t.total)));
    let eta='';
    if(t.rate>0&&t.sent<t.total){
      const s=Math.round((t.total-t.sent)/t.rate);
      eta=s>=60?`~${Math.floor(s/60)} min ${s%60} s left`:`~${s} s left`;
    }
    const kb=t.rate>0?`${(t.rate/1024).toFixed(1)} KB/s`:'';
    const attempt=t.attempts_max>1&&t.attempt>1?`attempt ${t.attempt}/${t.attempts_max}`:'';
    const label=[prefix,'Sending over Bluetooth: '+pct+'%',attempt,kb,eta].filter(Boolean).join(' · ');
    return {pct,label,short:[prefix,pct+'%',eta].filter(Boolean).join(' · ')};
  }
  renderSendFeedback(frame,state){
    const live=this.liveTransfer(state),pctEl=this.shadowRoot.querySelector('.send-pct')||{};
    if(live){
      const bar=this.shadowRoot.querySelector('.send-progress');
      this.shadowRoot.querySelector('.send-progress-wrap').hidden=false;
      const determinate=live.pct!==null;
      bar.dataset.complete='false';bar.dataset.determinate=String(determinate);
      const fill=this.shadowRoot.querySelector('.send-progress-fill');if(fill?.style)fill.style.width=determinate?live.pct+'%':'';
      if(determinate)bar.setAttribute('aria-valuenow',String(live.pct));else bar.removeAttribute('aria-valuenow');
      bar.setAttribute('aria-valuetext',live.label);
      this.shadowRoot.querySelector('.send-check').hidden=true;
      pctEl.textContent=live.short;pctEl.title=live.label;
      this.shadowRoot.querySelector('.progress-sr').textContent=live.label;
      this.shadowRoot.querySelector('.send-error').textContent='';
      return;
    }
    pctEl.textContent='';pctEl.title='';
    const model=this.sendProgressModel(frame,state),bar=this.shadowRoot.querySelector('.send-progress');
    bar.dataset.determinate='false';const fill=this.shadowRoot.querySelector('.send-progress-fill');if(fill?.style)fill.style.width='';
    this.shadowRoot.querySelector('.send-progress-wrap').hidden=!['pending','complete'].includes(model.kind);
    const complete=model.kind==='complete';
    bar.dataset.complete=String(complete);bar.setAttribute('aria-label','Image delivery'+(frame?.name?' — '+frame.name:''));
    bar.setAttribute('aria-valuetext',model.label||'Delivery not active');
    if(complete)bar.setAttribute('aria-valuenow','100');else bar.removeAttribute('aria-valuenow');
    this.shadowRoot.querySelector('.send-check').hidden=!complete;
    this.shadowRoot.querySelector('.progress-sr').textContent=model.label||'';
    this.shadowRoot.querySelector('.send-error').textContent=model.kind==='error'?model.error:'';
  }
  async sourceFingerprint(encoded){
    const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
    if(globalThis.crypto?.subtle){
      const digest=await globalThis.crypto.subtle.digest('SHA-256',bytes);
      return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
    }
    // SHA-256 fallback for non-secure LAN contexts without Web Crypto. The
    // fingerprint remains local except for comparison with the controller ID.
    const k=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    const h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const padded=new Uint8Array(Math.ceil((bytes.length+9)/64)*64);padded.set(bytes);padded[bytes.length]=128;
    const view=new DataView(padded.buffer);view.setUint32(padded.length-8,Math.floor(bytes.length/0x20000000));view.setUint32(padded.length-4,(bytes.length*8)>>>0);
    const rotate=(x,n)=>(x>>>n)|(x<<(32-n)),w=new Uint32Array(64);
    for(let offset=0;offset<padded.length;offset+=64){
      for(let i=0;i<16;i++)w[i]=view.getUint32(offset+4*i);
      for(let i=16;i<64;i++){const x=w[i-15],y=w[i-2];w[i]=(rotate(x,7)^rotate(x,18)^(x>>>3))+w[i-16]+(rotate(y,17)^rotate(y,19)^(y>>>10))+w[i-7];}
      let [a,b,c,d,e,f,g,z]=h;
      for(let i=0;i<64;i++){const t1=(z+(rotate(e,6)^rotate(e,11)^rotate(e,25))+((e&f)^(~e&g))+k[i]+w[i])>>>0,t2=((rotate(a,2)^rotate(a,13)^rotate(a,22))+((a&b)^(a&c)^(b&c)))>>>0;z=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;}
      [a,b,c,d,e,f,g,z].forEach((v,i)=>h[i]=(h[i]+v)>>>0);
    }
    return h.map(v=>v.toString(16).padStart(8,'0')).join('');
  }
  async downloadArchive(){
    const action=this.beginFrameAction(this.selectedFrame,'Download backup');
    const status=this.shadowRoot.querySelector('.repair-result');
    try{
      const backup=await this._hass.callApi('POST','switchbot_frame_control/archive',{frame_id:this.targetFrame()});
      if(this.backupURL)URL.revokeObjectURL(this.backupURL);
      const raw=atob(backup.image),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
      this.backupURL=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));
      const link=this.shadowRoot.querySelector('.save-backup');link.href=this.backupURL;link.download=backup.filename;
      this.shadowRoot.querySelector('.backup-download').hidden=false;
      status.textContent='Private backup is ready. Press Save backup JPEG below.';
    }catch(error){this.failFrameAction(action,error.body?.error||error.message||'Could not download the backup.');status.textContent='';}
  }
  async repair(){
    const action=this.beginFrameAction(this.selectedFrame,'Reconnect');
    const button=this.shadowRoot.querySelector('.repair'),status=this.shadowRoot.querySelector('.repair-result');
    this.setFrameControlsBusy(true);status.textContent='Refreshing the connection and checking the frame…';
    try{const frame_id=this.targetFrame();await this._hass.callService('switchbot_frame_control','repair_connection',{frame_id});status.textContent='Connection checked. See the controller status above.';}
    catch(error){this.failFrameAction(action,error.message||'Could not reconnect. Check the frame is paired in SwitchBot and within Bluetooth range.');status.textContent='';}
    finally{this.setFrameControlsBusy(false);}
  }
  async generate(){
    const prompt=this.shadowRoot.querySelector('textarea').value.trim();
    const button=this.shadowRoot.querySelector('.generate'),send=this.shadowRoot.querySelector('.send');
    const status=this.shadowRoot.querySelector('.generation');
    if(!prompt){status.textContent='Describe the picture you want first.';return;}
    this.clearSendFeedback();button.disabled=true;button.textContent='Creating picture…';button.setAttribute('aria-busy','true');send.disabled=true;this.generatedData=null;
    const started=Date.now();status.textContent='Creating your picture… This can take up to two minutes.';
    const progress=setInterval(()=>{status.textContent=`Creating your picture… ${Math.floor((Date.now()-started)/1000)} seconds elapsed. Waiting for the image generator.`;},1000);
    try{
      const response=await this._hass.callApi('POST','switchbot_frame_control/generate',{prompt});
      this.generatedData=response.image;this.preparedSource=false;
      this.shadowRoot.querySelector('input[type=file]').value='';
      this.sourceURL='data:image/jpeg;base64,'+response.image;await this.refreshPreview();send.disabled=false;
      status.textContent='Your picture is ready. Send it to the frame, or change the description and generate another.';
    }catch(error){status.textContent=error.body?.error||error.body?.message||error.message||'Could not generate the picture.';}
    finally{clearInterval(progress);button.disabled=false;button.textContent='Generate picture';button.removeAttribute('aria-busy');}
  }
  async send(confirmed=false,replaceIndex=null){
    if(this.uploadTransport)return;
    const file=this.shadowRoot.querySelector('input[type=file]').files[0];
    if(!file&&!this.generatedData){this.clearSendFeedback();this.shadowRoot.querySelector('.result').textContent='Choose a picture or generate one before sending.';return;}
    const result=this.shadowRoot.querySelector('.result'),button=this.shadowRoot.querySelector('.send');
    this.shadowRoot.querySelector('.replace-confirm').hidden=true;
    const destination=this.frames?.find(f=>f.id===this.selectedFrame);
    if(!destination){result.textContent='Choose a configured destination frame first.';return;}
    const frameState=this._hass.states?.[destination.status_entity];
    const mode=frameState?.attributes?.connection_mode||'local';
    const wifi=mode==='wifi'||destination.model==='frame1';
    const override=frameState?.attributes?.baby_notification_active===true;
    if(override&&confirmed!==true){this.pendingReplaceIndex=replaceIndex;this.shadowRoot.querySelector('.override-confirm').hidden=false;return;}
    const operation=this.beginSendFeedback(destination,wifi?'wifi':'bluetooth');this.uploadTransport=operation.transport;this.updateStatus();
    button.disabled=true;this.setFrameControlsBusy(true);this.shadowRoot.querySelector('#orientation').disabled=true;this.shadowRoot.querySelector('.flip').disabled=true;this.shadowRoot.querySelector('input[type=file]').disabled=true;this.shadowRoot.querySelector('.generate').disabled=true;result.textContent='';
    try{
      await this.pendingLayoutSave;
      if(this.layoutSaveError)throw new Error(this.layoutSaveError);
      const layout=await this.syncLayout(destination.id),source=this.sourceURL;
      if(this.selectedFrame!==destination.id)throw new Error('Destination changed while preparing the picture; send again.');
      const prepared=await this.preparePicture();
      if(this.sourceURL!==source||this.selectedFrame!==destination.id)throw new Error('Picture or destination changed while preparing; send again.');
      const data=prepared.transport.toDataURL('image/jpeg',0.92).split(',')[1];
      operation.fingerprint=await this.sourceFingerprint(data);operation.id=operation.fingerprint;
      prepared.transport.width=prepared.transport.height=0;prepared.preview.width=prepared.preview.height=0;
      operation.phase='submitting';this.updateStatus();
      const response=await this._hass.callApi('POST','switchbot_frame_control/upload',{image:data,layout,override_baby:override,frame_id:destination.id,...(replaceIndex!==null?{replace_index:replaceIndex}:{})});
      operation.serverBound=!!response.delivery?.operation_id;operation.verified=response.local_storage_verified===true;
      if(operation.serverBound&&response.delivery.operation_id!==operation.fingerprint){operation.verified=false;throw new Error('Controller operation identity did not match this picture. Inspect delivery before retrying.');}
      if(response.delivery&&['delivery_error','delivery_exhausted'].includes(response.delivery.stage))operation.error=response.delivery.error||'Delivery stopped; inspect the existing operation.';
      else if(!operation.verified&&!response.pending&&!response.accepted)operation.error='Delivery was not confirmed. Inspect the controller before sending again.';
    }catch(error){
      operation.error=error.body?.error||error.message||'Could not send the picture. Check the controller status before retrying.';
      const candidate=error.body?.replacement;
      if(candidate&&Number.isInteger(candidate.index)){
        this.replacement={...candidate,frame:destination.id,source:this.sourceURL,orientation:this.shadowRoot.querySelector('#orientation').value,flipped:!!this.flipped};
        const date=new Date(candidate.created_at).toLocaleDateString();
        this.shadowRoot.querySelector('.replace-details').textContent=`${destination.name} is full. Replace its oldest stored artwork (picture ${candidate.index}, added ${date}) with this picture? The old picture will leave the frame. If its cloud slot must also be freed, a private backup will be saved in Home Assistant; use Download last replaced picture to recover it. The baby notification picture is protected.`;
        this.shadowRoot.querySelector('.replace-confirm').hidden=false;
      }
    }
    finally{operation.submitting=false;this.uploadTransport=null;this.updateStatus();button.disabled=false;this.setFrameControlsBusy(false);this.shadowRoot.querySelector('#orientation').disabled=false;this.shadowRoot.querySelector('.flip').disabled=false;this.shadowRoot.querySelector('input[type=file]').disabled=false;this.shadowRoot.querySelector('.generate').disabled=false;}
  }
  releaseDecodedSource(){
    if(this.decodedSource?.close)this.decodedSource.close();
    else if(this.decodedSource)this.decodedSource.src='';
    this.decodedSource=null;this.decodedSourceKey=null;
  }
  async decodeSource(){
    const frame=this.frames?.find(f=>f.id===this.selectedFrame);
    const width=frame?.width||1600;
    const key=this.sourceURL+'|'+width;
    if(this.decodedSourceKey===key&&this.decodedSource)return this.decodedSource;
    if(this.decodeKey===key&&this.decodePromise)return this.decodePromise;
    const source=this.sourceURL,file=this.preparedSource?null:this.shadowRoot.querySelector('input[type=file]').files[0];
    this.decodeKey=key;
    this.decodePromise=(async()=>{
      let image;
      if(file&&typeof createImageBitmap==='function'){
        // Decode camera photos straight to a bounded working bitmap, once.
        // Do not retain a full-resolution HTML image for every preview/send.
        image=await createImageBitmap(file,{resizeWidth:width,resizeQuality:'high'});
      }else{
        image=new Image();image.src=source;await image.decode();
      }
      if(source!==this.sourceURL){if(image.close)image.close();throw new Error('Picture changed while loading');}
      this.releaseDecodedSource();this.decodedSource=image;this.decodedSourceKey=key;
      return image;
    })();
    try{return await this.decodePromise;}finally{if(this.decodeKey===key){this.decodePromise=null;this.decodeKey=null;}}
  }
  async preparePicture(previewOnly=false){
    const image=await this.decodeSource();
    const portrait=this.shadowRoot.querySelector('#orientation').value==='portrait';
    const frame=this.frames?.find(f=>f.id===this.selectedFrame);const wide=frame?.width||1600,tall=frame?.height||1200;
    const scale=previewOnly?Math.min(1,600/Math.max(wide,tall)):1;
    const canvas=document.createElement('canvas');canvas.width=Math.round((portrait?tall:wide)*scale);canvas.height=Math.round((portrait?wide:tall)*scale);
    const ctx=canvas.getContext('2d'),ratio=canvas.width/canvas.height;
    const sourceWidth=image.naturalWidth||image.width,sourceHeight=image.naturalHeight||image.height;
    let width=sourceWidth,height=sourceHeight;
    if(width/height>ratio)width=height*ratio;else height=width/ratio;
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
    // Mounting calibration belongs only to transport, never to the photo preview.
    if(this.flipped&&!previewOnly){ctx.translate(canvas.width,canvas.height);ctx.rotate(Math.PI);}
    ctx.drawImage(image,(sourceWidth-width)/2,(sourceHeight-height)/2,width,height,0,0,canvas.width,canvas.height);
    // The server encoder accepts landscape and rotates it into native panel order.
    // Counter-rotate portrait here, leaving its final native pixels upright.
    let transport=canvas;
    if(portrait&&!previewOnly){
      transport=document.createElement('canvas');transport.width=wide;transport.height=tall;
      const out=transport.getContext('2d');out.translate(0,tall);out.rotate(-Math.PI/2);out.drawImage(canvas,0,0);
    }
    return {preview:canvas,transport};
  }
  async refreshPreview(){
    const version=this.previewVersion=(this.previewVersion||0)+1;
    const send=this.shadowRoot.querySelector('.send'),img=this.shadowRoot.querySelector('img.preview');send.disabled=true;
    this.shadowRoot.querySelector('.override-confirm').hidden=true;this.shadowRoot.querySelector('.replace-confirm').hidden=true;this.replacement=null;img.style.display='none';
    if(!this.sourceURL){img.style.display='none';return;}
    try{
      const prepared=await this.preparePicture(true);if(version!==this.previewVersion){prepared.preview.width=prepared.preview.height=0;return;}
      img.src=prepared.preview.toDataURL('image/jpeg',0.88);prepared.preview.width=prepared.preview.height=0;img.style.display='block';send.disabled=false;
    }catch(error){if(version===this.previewVersion)this.shadowRoot.querySelector('.result').textContent='Could not read this picture. Please choose another image.';}
  }
  disconnectedCallback(){if(this.backupURL)URL.revokeObjectURL(this.backupURL);this.releaseDecodedSource();if(this.previewURL)URL.revokeObjectURL(this.previewURL);}
}
customElements.define('frame-upload-card',FrameUploadCard);
window.customCards=window.customCards||[];
window.customCards.push({type:'frame-upload-card',name:'Frame picture upload',description:'Art Frame 1 and 2: Bluetooth controls and optional Wi-Fi/cloud delivery.'});

// Swipe through the pictures stored on one AI Art Frame 2 and choose one.
// Swiping only happens on this device (no Bluetooth); "Show on frame" selects the slot.
class FrameBrowserCard extends HTMLElement{
  setConfig(config){
    if(!config||!config.frame_id)throw new Error('frame_id is required');
    this.config=config;this.slotsKey=null;this.index=0;this.loaded=new Map();this.busy=false;this.message='';
    if(this.shadowRoot)this.build();
  }
  getCardSize(){return 6}
  getGridOptions(){return {columns:12,rows:'auto',min_columns:4}}
  set hass(hass){this._hass=hass;if(!this.shadowRoot){this.attachShadow({mode:'open'});this.build()}this.update()}
  sensor(){return this._hass?.states?.['sensor.'+this.config.frame_id+'_control']}
  q(s){return this.shadowRoot.querySelector(s)}
  build(){
    this.shadowRoot.innerHTML=`<style>
:host{display:block}ha-card{overflow:hidden}
.head{display:flex;align-items:center;gap:8px;padding:12px 14px 2px}
.head .name{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;font-size:1.05em}
.battery{color:var(--secondary-text-color);font-size:.9em;font-variant-numeric:tabular-nums;white-space:nowrap}
.track{position:relative;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none;overscroll-behavior-x:contain}
.track::before,.track::after{content:"";flex:0 0 23%}
.track::-webkit-scrollbar{display:none}
/* The centre slide is the picture; its neighbours peek in at either side as small thumbnails. */
.slide{flex:0 0 54%;scroll-snap-align:center;scroll-snap-stop:always;position:relative;display:flex;align-items:center;justify-content:center;height:var(--frame-browser-height,260px);box-sizing:border-box;padding:8px 4px;cursor:pointer}
.slide img{display:block;max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;border-radius:6px;box-shadow:0 2px 8px rgba(0,0,0,.35);-webkit-user-drag:none;user-select:none;transition:transform .15s ease-out,opacity .15s ease-out}
.slide:not(.active) img,.slide:not(.active) .empty{transform:scale(.38);opacity:.55}
.slide.before img,.slide.before .empty{transform-origin:right center}
.slide.after img,.slide.after .empty{transform-origin:left center}
/* Not display:none: iOS Safari may postpone loading (and onload) of undisplayed images until the page scrolls. */
.slide img[hidden]{display:block;opacity:0;position:absolute;width:1px;height:1px;pointer-events:none}
.empty{color:var(--secondary-text-color);text-align:center;font-size:.85em;padding:12px;border:1.5px dashed var(--divider-color,#555);border-radius:6px;transition:transform .15s ease-out,opacity .15s ease-out}.empty[hidden]{display:none}
.tag{position:absolute;top:14px;left:50%;transform:translateX(-50%);background:var(--primary-color);color:var(--text-primary-color,#fff);font-size:.72em;font-weight:600;padding:3px 9px;border-radius:10px;white-space:nowrap;z-index:1}
.tag[hidden],.slide:not(.active) .tag{display:none}
.stage{position:relative}
/* Arrows for a mouse; touch screens swipe. */
.nav{display:none;position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:22px;border:none;cursor:pointer;font:inherit;font-size:1.6em;line-height:1;background:var(--card-background-color,#fff);color:var(--primary-text-color);box-shadow:0 1px 6px rgba(0,0,0,.35);z-index:2}
.nav.prev{left:8px}.nav.next{right:8px}.nav:disabled{opacity:0;pointer-events:none}
@media (hover:hover) and (pointer:fine){.nav{display:block}}
.dots{display:flex;gap:6px;justify-content:center;align-items:center;min-height:14px;padding:2px 12px}
.dot{width:6px;height:6px;border-radius:3px;background:var(--divider-color,#555);transition:width .2s}.dot.on{width:16px;background:var(--primary-color)}
.count{color:var(--secondary-text-color);font-size:.8em;font-variant-numeric:tabular-nums}.count[hidden]{display:none}
.bar{padding:8px 14px 14px}
.choose{font:inherit;width:100%;height:48px;border:none;border-radius:24px;cursor:pointer;touch-action:manipulation;background:var(--primary-color);color:var(--text-primary-color,#fff);font-weight:600;font-size:1.05em}
.choose:disabled{opacity:.45;cursor:default}
.msg{padding:0 14px 12px;font-size:.85em;color:var(--secondary-text-color);text-align:center}.msg[data-error="true"]{color:var(--error-color)}.msg:empty{display:none}
</style><ha-card><div class="head"><span class="name"></span><span class="battery"></span></div>
<div class="stage"><div class="track" role="listbox" aria-label="Stored pictures"></div><button class="nav prev" aria-label="Previous picture">‹</button><button class="nav next" aria-label="Next picture">›</button></div>
<div class="dots" aria-hidden="true"></div><div class="dots"><span class="count"></span></div>
<div class="bar"><button class="choose">Show on frame</button></div>
<div class="msg" aria-live="polite"></div></ha-card>`;
    if(this.config?.height)this.style.setProperty('--frame-browser-height',this.config.height);
    const track=this.q('.track');
    // Pick the picture in the middle while the finger is still moving (iOS sends its last
    // scroll event only after the momentum has fully stopped, which felt like a delay).
    track.addEventListener('scroll',()=>{
      if(!this.scrollFrame)this.scrollFrame=requestAnimationFrame(()=>{this.scrollFrame=0;this.settle(true)});
      clearTimeout(this.scrollTimer);this.scrollTimer=setTimeout(()=>this.settle(),60)},{passive:true});
    track.addEventListener('scrollend',()=>this.settle(),{passive:true});
    for(const ev of ['touchstart','wheel','pointerdown'])track.addEventListener(ev,()=>{this.touched=true;this.programmatic=0},{passive:true});
    if(window.ResizeObserver){this.resizer?.disconnect();this.resizer=new ResizeObserver(()=>{if(this.pendingCenter||!this.touched)this.center(false)});this.resizer.observe(track)}
    // Tap a side thumbnail to bring it to the middle.
    track.addEventListener('click',e=>{const s=e.target.closest?.('.slide');const i=s?[...track.children].indexOf(s):-1;if(i>=0&&i!==this.index)this.go(i)});
    this.q('.choose').addEventListener('click',()=>this.choose());
    this.q('.nav.prev').addEventListener('click',()=>this.go(this.index-1));
    this.q('.nav.next').addEventListener('click',()=>this.go(this.index+1));
    // Arrow keys while the card has focus.
    this.q('ha-card').tabIndex=0;
    this.q('ha-card').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();this.go(this.index-1)}else if(e.key==='ArrowRight'){e.preventDefault();this.go(this.index+1)}});
    this.slotsKey=null;
  }
  update(){
    const a=this.sensor()?.attributes||{};
    this.showing=a.showing_slot;this.previews=new Set(a.preview_slots||[]);
    // The picture on the frame is always in the list, also one not sent from Home Assistant.
    this.slots=[...new Set([...(a.stored_slots||[]),...(Number.isInteger(this.showing)?[this.showing]:[])])].sort((x,y)=>x-y);
    this.q('.name').textContent=this.config.name||a.friendly_name||this.config.frame_id;
    const key=this.slots.join(',')+'|'+[...this.previews].sort().join(',');
    if(key!==this.slotsKey){
      const keep=this.slots[this.index],first=this.slotsKey===null;this.slotsKey=key;this.renderSlides();
      const start=first||!this.slots.includes(keep)?Math.max(0,this.slots.indexOf(this.showing)):this.slots.indexOf(keep);
      this.go(start,false);this.followed=this.showing;
    }else if(this.showing!==this.followed){
      // The frame shows another picture (sent, chosen here or elsewhere): make it the active one.
      this.followed=this.showing;const i=this.slots.indexOf(this.showing);if(i>=0)this.go(i);
    }
    this.refresh();
  }
  renderSlides(){
    const track=this.q('.track');track.innerHTML='';
    if(!this.slots.length){const s=document.createElement('div');s.className='slide';s.innerHTML='<div class="empty">No pictures sent from Home Assistant are stored on this frame yet.</div>';track.appendChild(s);return}
    for(const slot of this.slots){
      const s=document.createElement('div');s.className='slide';s.setAttribute('role','option');s.dataset.slot=slot;
      s.innerHTML=`<span class="tag" hidden>On the frame now</span><img alt="Stored picture, slot ${slot}" draggable="false" hidden><div class="empty">${this.previews.has(slot)?'Loading…':`No preview for slot ${slot}<br>(sent before previews existed — you can still show it)`}</div>`;
      track.appendChild(s);
    }
  }
  go(i,smooth=true){
    if(!this.slots.length){this.refresh();return}
    i=Math.max(0,Math.min(this.slots.length-1,i));this.index=i;
    this.center(smooth);this.loadAround();this.refresh();
  }
  // Scroll the active slide to the middle. Before the card has a size (just opened,
  // a hidden view, a restart) this waits for the ResizeObserver instead, and swipe
  // detection stays off, so a layout scroll can never select another picture.
  center(smooth=false){
    const track=this.q('.track'),slide=track.children[this.index];
    if(!slide||!track.clientWidth||!slide.clientWidth){this.pendingCenter=true;return}
    this.pendingCenter=false;this.programmatic=Date.now();
    track.scrollTo({left:slide.offsetLeft-(track.clientWidth-slide.clientWidth)/2,behavior:smooth?'smooth':'auto'});
  }
  connectedCallback(){if(this.shadowRoot&&this.slots?.length)requestAnimationFrame(()=>this.center(false))}
  settle(live=false){
    if(this.pendingCenter)return;
    // Ignore the scroll that our own centring causes (smooth scrolling takes a moment).
    if(Date.now()-(this.programmatic||0)<700&&!this.touched)return;
    const track=this.q('.track'),w=track.children[0]?.clientWidth;if(!w)return;
    const i=Math.round(track.scrollLeft/w);
    if(i!==this.index&&i>=0&&i<this.slots.length){this.index=i;this.message='';if(!live)this.loadAround();this.refresh()}
    if(live&&i===this.index)this.loadAround();
  }
  loadAround(){for(const d of [0,1,-1,2,-2]){const i=this.index+d;if(i>=0&&i<this.slots.length)this.load(i)}}
  slideFor(slot){return [...this.q('.track').children].find(s=>Number(s.dataset.slot)===slot)}
  paint(slot){
    const slide=this.slideFor(slot),url=this.loaded.get(slot);if(!slide||!url)return;
    const img=slide.querySelector('img'),empty=slide.querySelector('.empty');
    if(img.getAttribute('src')===url)return;
    const done=()=>{img.hidden=false;empty.hidden=true};
    img.onload=done;
    img.onerror=()=>{img.hidden=true;empty.hidden=false;empty.textContent='Could not display this preview';this.loaded.delete(slot)};
    img.loading='eager';img.decoding='async';
    img.setAttribute('src',url);
    // Cached pictures can be complete before onload is attached (WebKit); check explicitly.
    if(img.complete&&img.naturalWidth)done();
    else if(img.decode)img.decode().then(done,()=>{});
  }
  async imageUrl(slot){
    // A signed address lets the <img> load the picture directly, the way Home Assistant
    // serves its own media; fetchWithAuth + blob is the fallback.
    const path=`/api/switchbot_frame_control/showing/${this.config.frame_id}/${slot}`;
    if(this._hass.callWS){
      try{const r=await this._hass.callWS({type:'auth/sign_path',path,expires:86400});if(r?.path)return r.path}catch(e){}
    }
    const r=await this._hass.fetchWithAuth(path);
    if(!r.ok)throw new Error('HTTP '+r.status);
    return URL.createObjectURL(await r.blob());
  }
  async load(i){
    const slot=this.slots[i];if(slot===undefined||!this.previews.has(slot))return;
    if(this.loaded.has(slot)){this.paint(slot);return}
    this.loaded.set(slot,null);  // in flight
    try{this.loaded.set(slot,await this.imageUrl(slot));this.paint(slot)}
    catch(e){
      this.loaded.delete(slot);
      const empty=this.slideFor(slot)?.querySelector('.empty');if(empty)empty.textContent='Preview not available right now ('+(e?.message||e)+')';
    }
  }
  refresh(){
    const n=this.slots.length,slot=this.slots[this.index],on=slot!==undefined&&slot===this.showing,a=this.sensor()?.attributes||{};
    this.q('.battery').textContent=a.battery==null?'':`${a.battery_charging?'⚡ ':''}${a.battery}%`;
    [...this.q('.track').children].forEach((s,k)=>{
      s.classList?.toggle('active',k===this.index);s.classList?.toggle('before',k<this.index);s.classList?.toggle('after',k>this.index);
      s.setAttribute?.('aria-selected',String(k===this.index));
      const t=s.querySelector('.tag');if(t)t.hidden=Number(s.dataset.slot)!==this.showing});
    // Dots for a short list, a counter for a long one.
    const dots=this.q('.dots'),count=this.q('.count'),many=n>15;
    if(dots.dataset.n!==String(n)||dots.dataset.i!==String(this.index)){
      dots.dataset.n=String(n);dots.dataset.i=String(this.index);
      dots.innerHTML=many||n<2?'':Array.from({length:n},(_,k)=>`<span class="dot${k===this.index?' on':''}"></span>`).join('');
    }
    count.textContent=n?`${this.index+1} / ${n}`:'';count.hidden=!many;
    this.q('.nav.prev').disabled=this.index<=0;this.q('.nav.next').disabled=this.index>=n-1;
    const c=this.q('.choose');c.disabled=!n||on||!!this.busy;c.textContent=this.busy?'Showing…':on?'On the frame now':'Show on frame';
    const m=this.q('.msg');m.textContent=this.message;m.dataset.error=String(!!this.error);
  }
  async choose(){
    const slot=this.slots[this.index];if(slot===undefined||this.busy)return;
    this.busy=true;this.error=false;this.message='Connecting over Bluetooth…';this.refresh();
    try{await this._hass.callService('switchbot_frame_control','select_image',{frame_id:this.config.frame_id,index:slot});this.message='The frame is refreshing; e-ink takes about half a minute.'}
    catch(e){this.error=true;this.message=e?.message||'The frame did not respond'}
    finally{this.busy=false;this.refresh()}
  }
}
if(!customElements.get('frame-browser-card'))customElements.define('frame-browser-card',FrameBrowserCard);
window.customCards.push({type:'frame-browser-card',name:'Frame picture browser',description:'AI Art Frame 2: swipe through stored pictures and choose one to show.'});
