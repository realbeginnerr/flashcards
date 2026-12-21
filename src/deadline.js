// Deadlines (마감일) on the goal cards. Dates are ‘YYYY-MM-DD’ in the visitor’s own time.
const pad=value=>String(value).padStart(2,'0');
export const dateKey=date=>`${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`;
const parts=key=>key.split('-').map(Number);
export function addDays(date,days){return dateKey(new Date(date.getFullYear(),date.getMonth(),date.getDate()+days));}
export function daysLeft(key,today){
 const [y,m,d]=parts(key);
 return Math.round((Date.UTC(y,m-1,d)-Date.UTC(today.getFullYear(),today.getMonth(),today.getDate()))/86400000);
}
export const dayLabel=left=>left>0?`D-${left}`:left<0?`D+${-left}`:'D-DAY';
export const WEEK=['일','월','화','수','목','금','토'];
export function longDate(key){
 const [y,m,d]=parts(key);
 return `${m}월 ${d}일(${WEEK[new Date(y,m-1,d).getDay()]})`;
}

const icon='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M26 4h-4V2h-2v2h-8V2h-2v2H6a2 2 0 0 0-2 2v20a2 2 0 0 0 2 2h20a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM6 6h4v2h2V6h8v2h2V6h4v4H6zm0 20V12h20v14z"/></svg>';
const arrow=path=>`<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${path}"/></svg>`;

// The button right after the name on a card. key names the card, owner is who it belongs to.
export function dueButton(key,due,today,{owner,canSet}){
 const text=due?dayLabel(daysLeft(due,today)):'마감일';
 const label=`${owner} 마감일 ${due?`${longDate(due)}, ${text}`:'없음'}, ${canSet?'정하기':'보기'}`;
 return `<button type="button" class="card-due" data-goal-action="due" data-due-key="${key}" aria-haspopup="dialog" aria-label="${label}">${icon}<span>${text}</span></button>`;
}

// One month of the calendar. Only the class leader picks a day; everyone else just looks.
export function calendarMarkup({month,due,today,canSet,note}){
 const [y,m]=parts(month),first=new Date(y,m-1,1).getDay(),length=new Date(y,m,0).getDate(),now=dateKey(today);
 const days=Array.from({length},(_,i)=>{
  const key=`${y}-${pad(m)}-${pad(i+1)}`,chosen=key===due,past=key<now;
  const cls=`calendar-day${chosen?' is-chosen':''}${key===now?' is-today':''}`;
  const label=`${longDate(key)}${key===now?', 오늘':''}${chosen?', 마감일':''}`;
  return canSet
   ?`<button type="button" class="${cls}" data-goal-action="pick-day" data-day="${key}" aria-label="${label}" aria-pressed="${chosen}"${past?' disabled':''}>${i+1}</button>`
   :`<span class="${cls}" role="img" aria-label="${label}">${i+1}</span>`;
 });
 const state=due?`${longDate(due)} · ${dayLabel(daysLeft(due,today))}`:'아직 정해진 마감일이 없어요.';
 return `<p class="team-message">${state} ${note}</p>
<div class="calendar-head"><button type="button" data-goal-action="month" data-step="-1" aria-label="이전 달">${arrow('M10 16 20 6l1.4 1.4-8.6 8.6 8.6 8.6L20 26z')}</button><strong role="status">${y}년 ${m}월</strong><button type="button" data-goal-action="month" data-step="1" aria-label="다음 달">${arrow('M22 16 12 26l-1.4-1.4 8.6-8.6-8.6-8.6L12 6z')}</button></div>
<div class="calendar-grid">${WEEK.map(day=>`<span class="calendar-week" aria-hidden="true">${day}</span>`).join('')}${'<span></span>'.repeat(first)}${days.join('')}</div>
${canSet&&due?'<div class="grape-actions"><button type="button" class="btn secondary" data-goal-action="clear-due">마감일 지우기</button></div>':''}`;
}
export const shiftMonth=(month,step)=>{const [y,m]=parts(month);return dateKey(new Date(y,m-1+step,1)).slice(0,7);};
