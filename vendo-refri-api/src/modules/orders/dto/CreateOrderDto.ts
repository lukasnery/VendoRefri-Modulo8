export type CreateOrderDto = { productId: string; quantidade: number }
export function parseCreateOrder(body:unknown):CreateOrderDto {
 const b=body as Record<string,unknown> | null
 if(!b||typeof b.productId!=="string"||!b.productId||!(typeof b.quantidade==="number"||typeof b.quantidade==="string")) throw new Error("Produto e quantidade válida são obrigatórios")
 return {productId:b.productId,quantidade:Number(b.quantidade)}
}
