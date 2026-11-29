import "dotenv/config"
import path from "path"
import express, { NextFunction, Request, Response } from "express"
import cors from "cors"
import multer from "multer"


import orderRoutes from "./modules/orders/routes/orderRoutes"
import authRoutes from "./modules/identity/routes/authRoutes"
import userRoutes from "./modules/identity/routes/userRoutes"
import productRoutes from "./modules/catalog/routes/productRoutes"

import { observe, metrics, log } from "./shared/telemetry"
import { redis, connectRedis } from "./shared/redis"
import { prisma } from "./database/prisma"
import fs from "fs"


export const app = express()

const configuredOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173,http://localhost:3000,http://127.0.0.1:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean)

app.disable("x-powered-by")
app.use(observe)
app.use((_req,res,next)=>{res.setHeader("X-Content-Type-Options","nosniff");next()})
app.use(cors({
  origin(origin, callback) {
    if (!origin || configuredOrigins.includes("*") || configuredOrigins.includes(origin)) {
      return callback(null, true)
    }
    return callback(new Error("Origem não permitida pelo CORS"))
  },
  credentials: true
}))
app.use(express.json({ limit: "1mb" }))
app.use(express.urlencoded({ extended: true, limit: "1mb" }))
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads"), {
  dotfiles: "deny",
  maxAge: "1h"
}))

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", app: "VendoRefri API" })
})

app.get("/ready", async (_req,res)=>{try { await prisma.$queryRaw`SELECT 1`; res.json({status:"ready",redis:redis.isReady?"ready":"degraded"}) } catch {res.status(503).json({status:"unavailable"})}})
app.get("/metrics", (_req,res)=>{res.type("text/plain").send(metrics())})
const spec=JSON.parse(fs.readFileSync(path.resolve(process.cwd(),"openapi.json"),"utf8"))
app.get("/openapi.json",(_req,res)=>res.json(spec))
const swagger=require("swagger-ui-express")
app.use("/docs",swagger.serve,swagger.setup(spec))
app.use("/auth", authRoutes)
app.use("/users", userRoutes)
app.use("/products", productRoutes)
app.use("/orders", orderRoutes)

app.get("/", (_req, res) => {
  res.json({
    name: "VendoRefri Mobile API",
    version: "4.0.0",
    health: "/health"
  })
})

app.use((_req,res)=>res.status(404).json({message:"Rota não encontrada"}))

app.use((error: any, _req: Request, res: Response, _next: NextFunction) => {
  if (error?.type === "entity.parse.failed") return res.status(400).json({message:"JSON inválido"})
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ message: "A imagem excede o limite de 5 MB" })
    }
    return res.status(400).json({ message: `Falha no upload: ${error.message}` })
  }

  if (error?.message?.includes("Imagem inválida")) {
    return res.status(400).json({ message: error.message })
  }

  if (error?.message?.includes("CORS")) {
    return res.status(403).json({ message: error.message })
  }

  log("http.error", {name:error?.name || "Error", requestId:res.getHeader("X-Request-Id")})
  return res.status(500).json({ message: "Erro interno do servidor" })
})

const port = Number(process.env.PORT || 3000)

if (process.env.NODE_ENV !== "test") {
  connectRedis()
  app.listen(port, "0.0.0.0", () => {
    console.log(`VendoRefri Mobile API rodando em http://0.0.0.0:${port}`)
  })
}
