import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { onRequest } from '../functions/api/notifications/[[action]].js';

test('eski bildirim uç noktası yeni kayıt kabul etmez', async () => {
  const response = onRequest();
  assert.equal(response.status, 410);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.deepEqual(await response.json(), {configured:false,retired:true});
});
test('eski Akademi worker’ı yalnızca bildirim aboneliğini kaldırır', async () => {
  const listeners = new Map<string,(event:{waitUntil:(p:Promise<void>)=>void})=>void>();
  let unsubscribed = 0;
  runInNewContext(readFileSync('public/service-worker.js','utf8'), {
    self: {
      addEventListener: (name:string, handler: (event:{waitUntil:(p:Promise<void>)=>void})=>void) => listeners.set(name,handler),
      registration: {
        pushManager: {getSubscription: async () => ({unsubscribe: async () => {unsubscribed++; return true;}})},
      },
    },
  });
  let task;
  listeners.get('activate')!({waitUntil:(p)=>{task=p;}});
  await task;
  assert.equal(unsubscribed,1);
  assert.equal(listeners.has('push'),false);
});
