import { createClient } from "redis"
import { randomUUID } from "crypto"
import { counts, log } from "./telemetry"
export const redis = createClient({ url: process.env.REDIS_URL || "redis://redis:6379", disableOfflineQueue: true, socket: { connectTimeout: 1000, reconnectStrategy: n => Math.min(100*n+100, 2000) } })
redis.on("error", () => log("redis.connection_error"))
let failures = 0, openUntil = 0
export function connectRedis() { if (!redis.isOpen) void redis.connect().catch(() => log("redis.connect_failed")) }
export async function bounded<T>(fn: () => Promise<T>): Promise<T> {
  if (Date.now() < openUntil || !redis.isReady) throw new Error("Redis indisponível")
  let timer: ReturnType<typeof setTimeout>
  try {
    const result = await Promise.race([fn(), new Promise<never>((_,reject) => { timer=setTimeout(()=>reject(new Error("Redis timeout")),500) })]); failures=0; return result
  } catch (e) { if (++failures >= 3) { openUntil=Date.now()+5000; failures=0; log("redis.circuit_open") }; throw e }
  finally { clearTimeout(timer!) }
}
const ttl = Math.max(1, Math.min(300, Math.floor(Number(process.env.CACHE_TTL_SECONDS) || 60)))
// Generation isolates old cache writes from concurrent invalidation. Old keys expire by TTL.
const generationKey = "vr:catalog:generation"
async function generation() {
  let g=await bounded(()=>redis.get(generationKey))
  if (!g) { await bounded(()=>redis.set(generationKey,randomUUID(),{NX:true})); g=await bounded(()=>redis.get(generationKey)) }
  if (!g) throw new Error("Cache generation unavailable"); return g
}
export async function cached<T>(suffix:string, load:()=>Promise<T>):Promise<T> {
  let key: string | undefined
  try {
    key=`vr:catalog:${await generation()}:${suffix}`
    const raw=await bounded(()=>redis.get(key!))
    if(raw!==null){ const value=JSON.parse(raw) as T; counts.cacheHit++; log("cache.hit",{key}); return value }
    counts.cacheMiss++; log("cache.miss",{key})
  } catch { key=undefined; counts.cacheErrors++; log("cache.bypass") }
  const result=await load()
  if(key) try { await bounded(()=>redis.setEx(key!,ttl,JSON.stringify(result))); log("cache.set",{key,ttl}) } catch { counts.cacheErrors++; log("cache.set_failed") }
  return result
}
export async function invalidateCatalog(){
  try { await bounded(()=>redis.set(generationKey,randomUUID())); counts.invalidations++; log("cache.invalidated",{scope:"catalog"}) }
  catch { counts.cacheErrors++; log("cache.invalidation_failed",{fallback:"TTL"}) }
}
export async function publishOrder(type:string, orderId:string){
  const event={eventId:randomUUID(),type,orderId,occurredAt:new Date().toISOString()}
  try { const subscribers=await bounded(()=>redis.publish(type,JSON.stringify(event))); counts.published++; log("event.published",{...event,subscribers}) }
  catch { log("event.publish_failed",{...event,delivery:"best-effort"}) }
}
