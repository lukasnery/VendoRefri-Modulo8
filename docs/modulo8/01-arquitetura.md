# VendoRefri 4.0 — Arquitetura e escopo
**Contexto:** evolução do VendoRefri Mobile módulo 7. Loja de bebidas, compra de um produto por pedido, sem pagamento financeiro real. Cliente cadastra-se, autentica-se, consulta catálogo, compra e cancela pedidos; administrador gerencia produtos e consulta pedidos. A API preserva as rotas anteriores e o aplicativo Expo original. A interface web acrescentada usa HTML/CSS/JS sem dependências adicionais, e o Nginx serve a loja e encaminha a API.

## C4 — nível 1 (Contexto)
![Diagrama de contexto](diagramas/c4-contexto.svg)
```mermaid
flowchart LR
 C[Cliente] -->|consulta, compra, cancela| S[VendoRefri]
 A[Administrador] -->|gerencia catálogo e pedidos| S
```
Não há pagamento real nem fornecedor externo obrigatório. O site e o app são interfaces do mesmo sistema. A notificação é simulada por logs do worker.

## C4 — nível 2 (Containers)
![Diagrama de containers](diagramas/c4-containers.svg)
```mermaid
flowchart LR
 U[Cliente / Administrador] -->|HTTP local ou HTTPS em produção| N
 subgraph V[VendoRefri]
 N[Nginx - proxy e site estático] -->|REST JSON e multipart| API[Express / TypeScript]
 W[Web HTML CSS JS] -->|REST via Nginx| N
 M[App Expo React Native] -->|REST via Nginx| N
 N -->|serve| W
 API -->|Prisma SQL| DB[(MySQL)]
 API -->|GET SET TTL / publish| R[(Redis)]
 R -->|Pub/Sub| WK[Worker Node.js]
 API --> L[Logs e métricas]
 WK --> L
 end
```
API, MySQL, Redis, worker e Nginx são orquestrados via Docker Compose; o app Expo é executado separadamente. MySQL e Redis não têm portas públicas. O Nginx é a entrada HTTP local; HTTPS deve ser terminado por proxy TLS no host de publicação.

## Quality Scenarios (metas propostas, não medidas)
| Atributo | Estímulo e ambiente | Resposta | Medida de aceite |
|---|---|---|---|
| Desempenho | Consulta repetida ao catálogo em operação normal | Cache hit Redis | p95 < 300 ms em 100 consultas locais aquecidas |
| Consistência | Duas compras concorrentes do último item | Atualização condicional na transação MySQL | estoque >= 0 e apenas uma compra aceita |
| Disponibilidade | Redis indisponível | consulta ao banco e registro de degradação | API continua respondendo ao catálogo; p95 < 2 s local |
| Segurança | USER tenta alterar produto | middleware impede ação | HTTP 403 e nenhum dado alterado |
| Evolução | alteração do canal de notificação | worker isolado | teste de domínio permanece independente de Express/Redis |
| Operação | falha da API | readiness e logs permitem diagnóstico | recuperação alvo em até 15 minutos |
