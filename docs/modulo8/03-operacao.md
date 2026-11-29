# Qualidade, resiliência e observabilidade
## SLOs e SLIs — objetivos propostos
| SLI | Cálculo | SLO proposto | Fonte |
|---|---|---|---|
| Disponibilidade | requisições válidas sem 5xx / válidas, ou probes bem sucedidas | >=99% em janela de 30 dias | logs e /ready |
| Latência | p95 duration_ms por rota | catálogo aquecido <300 ms local | logs JSON http.request |
| Cache hit rate | hits/(hits+misses) | >=70% após aquecimento | /metrics |
| Entrega de evento | received / published, correlacionando eventId | >=95% em teste com worker ativo | docker compose logs api worker |
Não são resultados medidos. Métricas são contadores por processo, reiniciam no restart; logs de worker complementam a API. Em operação real usar agregador de logs, monitor externo e janela definida.

## Resiliência implementada
- Timeout Redis 500 ms por comando, circuit breaker simples abre por 5s após três falhas consecutivas e permite fallback ao MySQL; não cancela comando já enviado.
- Reconexão Redis com atraso crescente limitado a 2s; não repete cobranças nem compras automaticamente. Nginx possui timeout de conexão 3s e leitura/envio 15s. Restart policy no Compose.
- Atualização condicional de estoque no banco e transações; nenhuma operação crítica depende de Pub/Sub. TTL como mitigação para invalidação perdida.
- Readiness consulta MySQL; Redis degradado é sinalizado sem derrubar API. Liveness `/health`.

## Observabilidade
`/metrics`: requests, errors (5xx), cache_hit, cache_miss, invalidations, cache_errors, published; logs JSON de requisição com requestId, método, rota, status, duração; logs de eventos com eventId e orderId. Não registrar senhas, CPF, JWT ou payload completo. Monitorar 5xx, p95, readiness, falhas Redis e proporção de cache hits; alerta proposto >5% 5xx em 5 min, três probes falhas, falhas de invalidação repetidas. Tracing distribuído completo não implementado; correlação pelo eventId.

## Runbook e entrega
1. API indisponível: `docker compose ps`, `docker compose logs --tail=100 api nginx mysql`; verificar `/ready`, espaço em disco e credenciais; reiniciar apenas serviço afetado; confirmar health e smoke test.
2. Redis indisponível: `docker compose logs redis api worker`, `docker compose exec redis redis-cli ping`; verificar fallback, restaurar Redis e conferir hits/invalidação. Eventos Pub/Sub perdidos não são reexecutados automaticamente. Pedido no banco permanece válido.
3. Estoque inconsistente: suspender escrita se necessário, verificar pedidos e logs sem alterar banco manualmente; restaurar de backup apenas após avaliação; testar concorrência.

## Deploy simples com rollback
Pipeline GitHub Actions em `.github/workflows/ci.yml`: valida Compose, build, unitários no Dockerfile, smoke real de cache/eventos e coleta logs. Job deploy é esqueleto de entrega manual, não publicação automática. No host autorizado: backup MySQL/uploads, configurar `.env` com segredos fortes, checkout tag validada, `docker compose up -d --build --wait`, testar `/ready`, login e compra. Em falha, checkout tag anterior, rebuild e validar; alterações de schema exigem plano próprio e backup. Não executar `down -v` em ambiente persistente. HTTPS via proxy TLS do host, firewall, DNS e URL final a definir. Não expor a instalação de laboratório publicamente com credenciais de exemplo. Configure `CORS_ORIGIN` com a origem pública HTTPS. O script `scripts/deploy.sh <tag>` é um auxiliar de deploy manual após backup; não inclui provisionamento de host nem TLS.
