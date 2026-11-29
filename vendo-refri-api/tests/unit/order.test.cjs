const test=require('node:test');const assert=require('node:assert/strict');const {Order,Quantity}=require('../../dist/modules/orders/domain/Order');
test('aggregate preserves valid input',()=>assert.deepEqual(Order.create('id','u','p',2).toPersistence(),{id:'id',userId:'u',productId:'p',quantidade:2}));
test('invalid quantities rejected',()=>{for(const q of [0,-1,1.5,NaN,Infinity,2147483648])assert.throws(()=>new Quantity(q))});
test('missing product rejected',()=>assert.throws(()=>Order.create('id','u','',1)));
