import {test} from 'node:test';
import assert from 'node:assert/strict';
import {WebSocket} from 'ws';
import {createApp} from '../server.js';
import {canWalk} from '../shared/world.js';
import {judge} from '../drums.js';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function client(url){const s=new WebSocket(url);const messages=[];s.on('message',d=>messages.push(JSON.parse(d)));await new Promise((resolve,reject)=>{s.once('open',resolve);s.once('error',reject);});return {s,messages,send:m=>s.send(JSON.stringify(m)),state:()=>messages.filter(m=>m.type==='state').at(-1)};}
test('world boundaries, obstacle collision, rhythm windows',()=>{assert(canWalk('lobby',0,5));assert(!canWalk('lobby',0,-2));assert(!canWalk('lobby',20,0));assert(!canWalk('missing',0,0));assert.equal(judge(90),'Perfect');assert.equal(judge(-150),'Good');assert.equal(judge(181),'Miss');});
test('room chat isolation, authoritative movement, seats and cleanup',async t=>{
 const app=await createApp();await new Promise(r=>app.server.listen(0,'127.0.0.1',r));t.after(()=>app.close());const url=`ws://127.0.0.1:${app.server.address().port}/ws`;const a=await client(url),b=await client(url);
 a.send({type:'join',room:'sanctuary',name:'A'});b.send({type:'join',room:'sanctuary',name:'B'});await sleep(130);assert.equal(a.state().players.length,2);
 a.send({type:'chat',text:'hello'});await sleep(40);assert(b.messages.some(m=>m.type==='chat'&&m.text==='hello'));
 a.send({type:'move',x:7,z:-5});await sleep(130);assert.equal(a.state().players.find(p=>p.name==='A').z,5);
 a.send({type:'seat',seat:'chair-0'});await sleep(40);assert(a.messages.some(m=>m.type==='error'&&m.text.includes('가까이')));
 for(let i=1;i<=5;i++){await sleep(120);for(const c of [a,b])c.send({type:'move',x:.4*i,z:5});}await sleep(130);
 a.send({type:'seat',seat:'chair-6'});await sleep(40);b.send({type:'seat',seat:'chair-6'});await sleep(130);assert.equal(a.state().players.filter(p=>p.seat==='chair-6').length,1);assert(b.messages.some(m=>m.type==='error'&&m.text.includes('사용 중')));
 a.s.close();await sleep(130);b.send({type:'seat',seat:'chair-6'});await sleep(130);assert.equal(b.state().players[0].seat,'chair-6');
 const c=await client(url);c.send({type:'join',room:'music',name:'C'});await sleep(130);b.send({type:'chat',text:'private'});await sleep(80);assert(!c.messages.some(m=>m.type==='chat'));assert.equal(c.state().players.length,1);
 b.send({type:'join',room:'nursery',name:'B'});await sleep(130);assert.equal(b.state().players[0].seat,null);
});
test('production origin policy rejects unknown origin',async t=>{const app=await createApp({allowedOrigins:['https://church.example']});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));t.after(()=>app.close());const s=new WebSocket(`ws://127.0.0.1:${app.server.address().port}/ws`,{origin:'https://wrong.example'});await new Promise(r=>s.once('error',e=>{assert.match(e.message,/403/);r();}));});
