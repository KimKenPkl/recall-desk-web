(function(root){
  'use strict';
  let opening;
  function open(){
    return opening??=new Promise((resolve,reject)=>{
      const request=indexedDB.open('recall-desk-media',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('assets');
      request.onsuccess=()=>{
        const db=request.result;
        db.onversionchange=()=>{db.close();opening=null;};
        resolve(db);
      };
      request.onerror=()=>reject(request.error);
    }).catch(error=>{opening=null;throw error;});
  }
  async function operation(mode,run){
    const db=await open();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('assets',mode);
      const request=run(tx.objectStore('assets'));
      tx.oncomplete=()=>resolve(request?.result);
      tx.onabort=()=>reject(tx.error);
    });
  }
  root.RecallAnkiMedia={
    get:key=>operation('readonly',s=>s.get(key)),
    put:(key,blob)=>operation('readwrite',s=>s.put(blob,key)),
    remove:keys=>operation('readwrite',s=>{for(const key of keys)s.delete(key);})
  };
})(globalThis);
