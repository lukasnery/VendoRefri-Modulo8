# Demonstração e validação

**[Abrir demonstração no GitHub Pages](https://lukasnery.github.io/VendoRefri-Modulo8/)** — versão estática com dados fictícios, sem API ou banco conectados. As operações desaparecem ao recarregar a página.

A aplicação completa utiliza API, MySQL, Redis, worker e Nginx em Docker Compose. Na [execução integrada de 28/11/2026](https://github.com/lukasnery/VendoRefri-Modulo8/actions/runs/46212950060), os serviços foram iniciados e passaram nos testes de API, pedidos, estoque, cache, eventos, worker e acesso pelo Nginx. A demonstração do Pages é uma simulação separada.

O gerenciamento utiliza o [GitHub Projects](https://github.com/users/lukasnery/projects/1), escolhido por praticidade e preferência pessoal, por reunir quadro, código e evidências na mesma plataforma. O quadro foi organizado após as execuções; seus registros refletem o estado atual do projeto.

# VendoRefri 4.0 — TADS-8
Evolução do projeto VendoRefri Mobile (módulo 7), preservando API Express/TypeScript, Prisma/MySQL, aplicativo Expo, JWT/Bcrypt, roles, Multer, CRUD e pedidos de um produto. Novo: módulos por domínio, agregado Order/Quantity, Redis Cache-Aside/TTL/invalidação, Pub/Sub e worker, Nginx, site web, OpenAPI, observabilidade e documentação da rúbrica.

## Executar localmente
Requisitos: Docker Desktop/Engine com Compose. No PowerShell:
```powershell
Copy-Item .env.example .env
# Edite .env: senhas e JWT_SECRET aleatório; use dados fictícios.
docker compose up -d --build --wait
docker compose ps
```
Loja: http://localhost:3000 • Swagger: http://localhost:3000/docs/ • Health: /health • Ready: /ready • Métricas: /metrics. Login admin conforme `.env`. O seed cria admin e produtos iniciais se inexistentes, não redefine senha a cada restart. Não publique com credenciais padrão. Para emulador Android Expo, manter `http://10.0.2.2:3000`; celular real usa IP do computador na rede. Instruções mobile antigas em README-Modulo7.md. A interface web é adicional, não substitui o aplicativo.

## Testes e demonstração
```bash
docker compose exec -T api node --test /app/tests/integration/smoke.test.cjs
docker compose logs --tail=100 api worker
```
Build roda testes unitários do agregado. E2E original em `vendo-refri-api/tests/e2e`; com Node/dependências instaladas, API_BASE_URL=http://localhost:3000 e credenciais admin correspondentes, executar `npm run test:e2e`. Testes de integração devem usar banco de laboratório.

## Documentação
- [Arquitetura C4 e quality scenarios](docs/modulo8/01-arquitetura.md)
- [DDD, Context Map e invariantes](docs/modulo8/02-ddd.md)
- [SLOs, SLIs, resiliência, observabilidade e runbook](docs/modulo8/03-operacao.md)
- [Tech Forge: Cynefin, Kanban, versões](docs/modulo8/04-gestao.md)
- [Matriz da rúbrica e roteiro de evidências](docs/modulo8/05-rubrica-e-evidencias.md)
- [ADRs](docs/modulo8/adrs/) e [Backlog Jira CSV](docs/modulo8/jira-backlog.csv)
- [Contrato OpenAPI](vendo-refri-api/openapi.json)

Documentação do módulo 7 em `docs/` é histórica. Sem pagamento real, carrinho multi-item ou envio logístico; não foram requisitos da rúbrica. Worker simula notificação via log, não envia e-mail. A publicação externa e Jira exigem conta/host autorizados. Os testes realizados e seus limites estão documentados em docs/modulo8/06-validacao-local.md. Não usar dados pessoais reais no laboratório.
