export class Quantity {
  readonly value: number
  constructor(value:number){ if(!Number.isSafeInteger(value)||value<=0||value>2147483647) throw new Error("Produto e quantidade válida são obrigatórios"); this.value=value }
}
// Aggregate root for the existing single-product purchase model.
export class Order {
  private constructor(readonly id:string,readonly userId:string,readonly productId:string,readonly quantity:Quantity){}
  static create(id:string,userId:string,productId:string,quantity:number){ if(typeof id!=="string"||!id||typeof userId!=="string"||!userId||typeof productId!=="string"||!productId) throw new Error("Produto e quantidade válida são obrigatórios"); return new Order(id,userId,productId,new Quantity(quantity)) }
  toPersistence(){return {id:this.id,userId:this.userId,productId:this.productId,quantidade:this.quantity.value}}
}
