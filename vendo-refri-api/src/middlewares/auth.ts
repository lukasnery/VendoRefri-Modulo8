import { Request, Response, NextFunction } from "express"
import jwt, { JwtPayload } from "jsonwebtoken"
import { AppRole, getJwtSecret } from "../utils/jwt"

import { prisma } from "../database/prisma"

interface TokenPayload extends JwtPayload {
  id: string
  role: AppRole
}

export async function auth(req: Request, res: Response, next: NextFunction) {
  const authorization = req.headers.authorization

  if (!authorization) {
    return res.status(401).json({ message: "Token não informado" })
  }

  const token = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : authorization

  let decoded: TokenPayload
  try { decoded = jwt.verify(token, getJwtSecret(), {algorithms:["HS256"]}) as TokenPayload } catch { return res.status(401).json({message:"Token inválido ou expirado"}) }
  if(typeof decoded.id!=="string") return res.status(401).json({message:"Token inválido"})
  try {

    const user=await prisma.user.findUnique({where:{id:decoded.id},select:{id:true,role:true}})
    if(!user) return res.status(401).json({message:"Usuário não encontrado"})
    req.user = {id:user.id,role:user.role === "ADMIN" ? "ADMIN" : "USER"}

    return next()
  } catch {
    return next(new Error("Falha na consulta de autenticação"))
  }
}

export function authorizeRoles(...roles: AppRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Usuário não autenticado" })
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Acesso não autorizado para este perfil" })
    }

    return next()
  }
}
