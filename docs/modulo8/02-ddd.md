# DDD estratégico e tático
## Domínios e fronteiras
| Contexto delimitado | Subdomínio | Responsabilidade | Código |
|---|---|---|---|
| Pedidos | Core | compra, cancelamento e proteção da quantidade | modules/orders |
| Catálogo e estoque | Suporte | dados, preço atual, imagens e disponibilidade | modules/catalog |
| Identidade | Genérico | cadastro, autenticação, permissões | modules/identity |
| Notificação operacional | Suporte | receber eventos e registrar notificação simulada | worker.ts |

## Context Map
![Context Map](diagramas/context-map.svg)
```mermaid
flowchart LR
 I[Identidade - genérico] -->|Supplier: identidade autenticada| O[Pedidos - core]
 C[Catálogo e estoque - suporte] -->|Supplier: produto e disponibilidade| O
 O -->|Published Language: orders.created / orders.cancelled| N[Notificação - suporte]
```
O contexto de pedidos depende da identidade autenticada e da disponibilidade do catálogo. A integração de estoque e pedido utiliza transação local compartilhada (trade-off explícito do monólito); não afirmamos independência física dos bancos. Notificações usam contrato de evento `{eventId,type,orderId,occurredAt}`.

## Building blocks efetivamente implementados
- Entity: Pedido persistido com UUID; Produto e Usuário são entidades de outros contextos.
- Value Object: `Quantity`, imutável, inteiro positivo dentro do intervalo de armazenamento.
- Aggregate Root: `Order`, representa a compra de um produto por usuário, valida presença de identificadores e quantidade. A identidade UUID é atribuída no serviço de aplicação antes da criação do agregado e preservada na persistência; a classe representa o estado de criação do agregado, não todo o ciclo de vida.
- DTO: `CreateOrderDto` e parser; controlador recebe a requisição e chama o serviço.
- Application Service: `OrderService` coordena transação, invalidação e publicação após commit. Usa Prisma diretamente; não há interface de repositório própria nesta versão.
- Invariante crítica: estoque nunca negativo. O decremento condicional e a criação do pedido acontecem na mesma transação; cancelamento remove o pedido e restitui estoque na mesma transação. A regra de estoque está protegida pela persistência transacional, não apenas pela entidade Order.
- Domínio não importa Express, Prisma ou Redis; a camada de aplicação ainda depende de infraestrutura diretamente. Portanto não é arquitetura hexagonal completa.

## Respostas vinculadas ao projeto (após validação)
1. O Core é Pedidos, pois transforma a disponibilidade do catálogo em vendas e controla a conclusão/cancelamento de compras.
2. A confiança depende de não vender acima do estoque. Quantidade positiva é protegida no agregado; a disponibilidade concorrente é protegida na transação do MySQL.
3. O domínio é independente de frameworks. A aplicação usa Prisma e Redis diretamente; uma evolução hexagonal poderia introduzir portas de repositório e publicação, sem necessidade de reescrever o domínio.
