import { config } from "dotenv"
config()
import { createClient } from "redis"
import { log } from "./shared/telemetry"
const client=createClient({url:process.env.REDIS_URL || "redis://redis:6379",socket:{reconnectStrategy:n=>Math.min(100*n+100,2000)}})
client.on("error",()=>log("worker.redis_error"))
async function main(){
 await client.connect()
 for(const channel of ["orders.created","orders.cancelled"]) await client.subscribe(channel, message=>{
   try { const e=JSON.parse(message); if(typeof e.eventId!=="string"||typeof e.orderId!=="string"||e.type!==channel) throw Error("Invalid event"); log("event.received",{channel,eventId:e.eventId,orderId:e.orderId}); log("notification.simulated",{orderId:e.orderId,type:channel}) }
   catch { log("event.invalid",{channel}) }
 })
 log("worker.ready")
}
main().catch(()=>{log("worker.start_failed");process.exit(1)})
for(const signal of ["SIGTERM","SIGINT"]) process.on(signal,()=>{void client.quit().finally(()=>process.exit(0))})
