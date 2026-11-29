import { randomUUID } from "crypto"
import { Request, Response, NextFunction } from "express"
export const counts = { requests: 0, errors: 0, cacheHit: 0, cacheMiss: 0, invalidations: 0, published: 0, received: 0, cacheErrors: 0 }
export function log(event: string, data: Record<string, unknown> = {}) {
  console.log(JSON.stringify({ timestamp: new Date().toISOString(), event, ...data }))
}
export function observe(req: Request, res: Response, next: NextFunction) {
  const requestId = randomUUID(), start = process.hrtime.bigint()
  res.setHeader("X-Request-Id", requestId)
  res.on("finish", () => {
    counts.requests++; if (res.statusCode >= 500) counts.errors++
    log("http.request", { requestId, method: req.method, route: req.route?.path || req.path, status: res.statusCode, duration_ms: Number(process.hrtime.bigint() - start)/1e6 })
  })
  next()
}
export function metrics() { return Object.entries(counts).map(([key,value]) => `vendorefri_${key.replace(/[A-Z]/g,m=>'_'+m.toLowerCase())}_total ${value}`).join("\n")+"\n" }
