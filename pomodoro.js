'use strict';

function mountPomodoro(){
  const host=$('pomodoro'), timeline=$('pomodoro-timeline'), key='recall-pomodoro';
  const state={study:25,rest:5,phase:'study',until:0,paused:null};
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved){
      for(const name of ['study','rest'])if(Number.isInteger(saved[name])&&saved[name]>=1&&saved[name]<=120)state[name]=saved[name];
      if(saved.phase==='rest')state.phase='rest';
      if(Number.isFinite(saved.until)&&saved.until>0)state.until=saved.until;
      if(Number.isFinite(saved.paused)&&saved.paused>0&&saved.paused<=7200000)state.paused=saved.paused;
    }
  }catch{}
  const summary=node('summary','Pomodoro');
  const form=node('form',undefined,'pomodoro-form flow');
  const clock=node('strong'),phase=node('span'),status=node('p');
  clock.setAttribute('role','timer');
  form.append(row(phase,clock));
  const fields=node('div',undefined,'pomodoro-fields');
  const study=field(fields,'Học (phút)',state.study,false,true);
  const rest=field(fields,'Nghỉ (phút)',state.rest,false,true);
  for(const input of [study,rest])Object.assign(input,{type:'number',min:1,max:120,step:1});
  const start=node('button',undefined,'primary');start.type='submit';
  const reset=button('Đặt lại',()=>{
    Object.assign(state,{phase:'study',until:0,paused:null});
    status.textContent='';save();update();
  });
  form.append(fields,row(start,reset),status);host.append(summary,form);
  host.addEventListener('toggle',()=>{
    if(host.open&&summary.getBoundingClientRect().top<0)summary.scrollIntoView({block:'start'});
  });
  function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{}}
  function remaining(){return state.until?Math.max(0,state.until-Date.now()):state.paused??state[state.phase]*60000;}
  function tick(){
    if(state.until&&remaining()===0){
      const message=state.phase==='study'?'Hết giờ học. Bắt đầu nghỉ khi sẵn sàng.':'Hết giờ nghỉ. Sẵn sàng học tiếp!';
      Object.assign(state,{phase:state.phase==='study'?'rest':'study',until:0,paused:null});
      status.textContent=ui(message);save();notify(message);update();return;
    }
    const left=remaining();
    const seconds=Math.ceil(left/1000);
    timeline.max=state[state.phase]*60000;
    timeline.value=left;
    const time=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
    if(clock.textContent!==time)clock.textContent=time;
    const text=state.until||state.paused!==null?`Pomodoro · ${time}`:'Pomodoro';
    if(summary.textContent!==text)summary.textContent=text;
  }
  function update(){
    phase.textContent=ui(state.phase==='study'?'Giờ học':'Giờ nghỉ');
    start.textContent=ui(state.until?'Tạm dừng':state.paused!==null?'Tiếp tục':'Bắt đầu');
    reset.textContent=ui('Đặt lại');
    fields.hidden=Boolean(state.until)||state.paused!==null;
    tick();
  }
  form.onsubmit=event=>{
    event.preventDefault();
    if(state.until&&!remaining()){tick();return;}
    status.textContent='';
    if(state.until){state.paused=remaining();state.until=0;}
    else{
      if(state.paused===null){state.study=study.valueAsNumber;state.rest=rest.valueAsNumber;}
      state.until=Date.now()+remaining();state.paused=null;
    }
    save();update();
  };
  update();
  setInterval(tick,250);
  document.addEventListener('visibilitychange',tick);
  return ()=>{
    timeline.setAttribute('aria-label',ui('Thời gian Pomodoro còn lại'));
    study.labels[0].firstChild.textContent=ui('Học (phút)');
    rest.labels[0].firstChild.textContent=ui('Nghỉ (phút)');
    status.textContent='';update();
  };
}
