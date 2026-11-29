# Matriz da rúbrica — 9 pontos possíveis
| Critério | Peso | Artefato/código | Evidência a obter |
|---|---:|---|---|
| Documentação arquitetural | 0,5 | 01-arquitetura, ADRs | diagramas renderizados e revisão |
| Estilos e DDD | 1 | 02-ddd, Order.ts | teste unitário e context map |
| Integração/dados | 0,5 | openapi.json, ADR-002 | Swagger em /docs/ |
| Qualidade | 0,5 | 03-operacao, shared/telemetry, redis.ts | métricas, fallback e logs |
| Entrega contínua | 0,5 | ci.yml, 03-operacao | workflow verde, deploy |
| Cache | 1 | ProductService, shared/redis | MISS/HIT/TTL/invalidation |
| Pub/Sub | 0,5 | OrderService, worker.ts | mesmo eventId nos logs |
| Docker/Nginx | 1 | docker-compose.yml, nginx/default.conf | compose ps, site |
| Boas práticas | 0,5 | módulos, DTO, middleware, logs | testes e revisão |
| Jira | 1 | CSV e plano | quadro real com histórico |
| Cynefin | 1 | 04-gestao | justificativa |
| Ciclo de vida | 1 | backlog e plano de versões | issues e tags reais |

## Roteiro de demonstração (não executado neste ambiente)
1. `docker compose up -d --build --wait` e `docker compose ps`. Abrir http://localhost:3000 e /docs/.
2. Entrar com admin configurado. Criar produto. Listar duas vezes, consultar `/metrics`; editar e listar novamente. `docker compose logs api` deve registrar `cache.miss`, `cache.hit`, `cache.invalidated`.
3. `docker compose exec redis redis-cli --scan --pattern 'vr:catalog:*'` e `docker compose exec redis redis-cli TTL '<chave de dados>'` (não a chave generation). Aguardar TTL e consultar novamente.
4. Criar conta de cliente fictícia, comprar e cancelar. `docker compose logs api worker` para comparar `eventId` publicado/recebido. Confirmar estoque e rejeição de excesso.
5. `docker compose stop redis`, listar catálogo, verificar logs de bypass e readiness degradada; `docker compose start redis` e repetir. Não apresentar logs de exemplo como evidência.
6. `docker compose exec -T api node --test /app/tests/integration/smoke.test.cjs` e executar E2E antigo se desejado. Publicar repositório, configurar deploy HTTPS e conferir URL. Importar Jira, atualizar atividades e anexar evidências reais.

**Estado:** implementação candidata criada a partir do ZIP módulo 7. Build completo, Docker, MySQL/Redis, CI remoto, Jira e deploy ainda precisam ser executados. Nenhuma nota foi atribuída nem evidência de runtime inventada.
