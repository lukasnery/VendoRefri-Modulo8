import { Response } from "express"
import { log } from "./telemetry"
export function respondError(res:Response,error:unknown,fallback=400){
 const e=error as {message?:string;name?:string;code?:string}
 const message=e?.message || "Erro na requisição"
 if(e?.code==="P2002") return res.status(409).json({message:"Registro duplicado"})
 if(e?.code==="P2003") return res.status(409).json({message:"Registro possui vínculos"})
 if(e?.name?.startsWith("Prisma")||e?.name==="TypeError"||e?.name==="SyntaxError"){
  log("application.error",{name:e.name,code:e.code,requestId:res.getHeader("X-Request-Id")});return res.status(500).json({message:"Erro interno do servidor"})
 }
 if(message==="Acesso não autorizado")return res.status(403).json({message})
 if(message==="Credenciais inválidas")return res.status(401).json({message})
 return res.status(fallback).json({message})
}
