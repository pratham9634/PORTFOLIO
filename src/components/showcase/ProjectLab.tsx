import { useState } from 'react';
import { ArrowRight, Check, Pause, Play, RefreshCw } from 'lucide-react';
import './lab.css';

function Gateway(){
  const [batch,change]=useState(100);
  const [paused,pause]=useState(false);
  const [queue,update]=useState({accepted:0,pending:0});
  function send(){
    update(q=>({accepted:q.accepted+batch,pending:q.pending+batch}));
  }
  function process(){
    update(q=>({...q,pending:Math.max(0,q.pending-100)}));
  }
  return <>
    <h3>Follow a batch of requests</h3>
    <p>Each accepted request adds one usage event. The analytics worker can write up to 100 events per step in this model.</p>
    <div className="lab-panels">
      <div>Gateway<strong>{queue.accepted}</strong>accepted</div>
      <div>RabbitMQ<strong>{queue.pending}</strong>waiting</div>
      <div>Analytics<strong>{queue.accepted-queue.pending}</strong>recorded</div>
    </div>
    <label>Batch size · {batch} requests
      <input type="range" aria-label="Batch size" min={50} max={500} step={50} value={batch} onChange={e=>change(Number(e.target.value))}/>
    </label>
    <div className="lab-actions">
      <button onClick={send}>Send {batch} <ArrowRight/></button>
      <button disabled={paused||!queue.pending} onClick={process}>Process next batch</button>
      <button onClick={()=>pause(!paused)}>{paused?<Play/>:<Pause/>}{paused?'Resume worker':'Pause worker'}</button>
      <button aria-label="Reset simulation" onClick={()=>{update({accepted:0,pending:0});pause(false);change(100)}}><RefreshCw/></button>
    </div>
    <p role="status">{paused?'The gateway still accepts requests while the worker is paused.':queue.pending?'Run the worker to update the dashboard. The queue keeps request handling independent of analytics writes.':'Send requests to see how a queue separates API traffic from analytics.'}</p>
  </>
}

const samples=[
  ['Can I return an opened item?','Yes, any item can be returned within 14 days.','Unopened items may be returned within 14 days.','Unsupported','The answer drops the requirement that the item be unopened.'],
  ['When is the desk open?','The desk opens at 9 am on weekdays.','Service desk hours are Monday to Friday, 9 am to 5 pm.','Supported','Both the opening time and the weekday condition match the source.']
];
function Evaluation(){
  const [index,choose]=useState(0);
  const [answer,judge]=useState('');
  const [,a,source,result,why]=samples[index];
  return <>
    <h3>Does the citation hold up?</h3>
    <p>Compare a sample answer with its source. These examples use preset judgments.</p>
    <div className="lab-actions">{samples.map(([question],i)=>
      <button key={question} aria-pressed={i===index} onClick={()=>{choose(i);judge('')}}>{question}</button>)}</div>
    <div className="lab-panels"><div><b>Chatbot answer</b>{a}</div><div><b>Source excerpt</b>{source}</div></div>
    <div className="lab-actions">{['Supported','Unsupported'].map(option=>
      <button key={option} aria-pressed={answer===option} onClick={()=>judge(option)}>{answer===option&&<Check/>}{option}</button>)}</div>
    <p role="status">{answer?((answer===result?'Correct. ':'Check again. ')+why):'Choose a verdict to compare your reasoning.'}</p>
  </>
}

function Bidding(){
  const [price,bid]=useState(500);
  const [online,connect]=useState(true);
  const [snapshot,save]=useState(500);
  return <>
    <h3>One listing, two students</h3>
    <p>Bid on a used textbook. Disconnect the second viewer, place another bid, then reconnect to see why a fresh price check matters.</p>
    <div className="lab-panels">
      <div>Buyer A · bidding<strong>₹{price}</strong>
        <button onClick={()=>bid(value=>value+50)}>Bid ₹{price+50}</button>
      </div>
      <div>Buyer B · {online?'watching':'offline'}<strong>₹{online?price:snapshot}</strong>
        <button onClick={()=>{save(price);connect(!online)}}>{online?'Disconnect':'Reconnect'}</button>
      </div>
    </div>
    <p role="status">{online?'Both views share the latest accepted price. A real client receives updates through WebSockets.':'The offline view holds its last price until it reconnects.'}</p>
  </>
}

const labs:Record<string,typeof Gateway>={'api-guard':Gateway,'eval-chatbot-ui':Evaluation,'campus-cart':Bidding};
export const hasLab=(id:string)=>Object.prototype.hasOwnProperty.call(labs,id);
export function ProjectLab({id}:{id:string}){
  const Example=labs[id];
  return <div className="project-lab">
    <small>Interactive simulation · Sample data</small>
    <Example/>
  </div>
}
