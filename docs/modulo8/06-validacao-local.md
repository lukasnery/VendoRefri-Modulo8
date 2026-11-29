# Verificação local da versão candidata
- Atualização em 28/11/2026 (horário de Brasília): instalação de dependências, geração do Prisma Client e compilação TypeScript concluídas neste ambiente. A suíte unitária e HTTP passou com 6 testes. Registros em `docs/evidencias/testes-unitarios-2026-11-28.log`.
- O contrato `openapi.json` foi validado com `@apidevtools/swagger-cli`. Em instância Redis 7.4.2 isolada, o teste `tests/integration/redis.test.cjs` comprovou miss, hit, TTL, expiração, invalidação e publicação/recebimento em assinante de teste. Registro em `docs/evidencias/redis-2026-11-28.log`. Este teste não verifica o fluxo completo com MySQL nem o processo worker.
- Foi gerado `package-lock.json`, e o Dockerfile passou a usar `npm ci` para instalações reproduzíveis. A imagem e o Compose ainda precisam ser executados.

## Registro anterior da criação da candidata
- Arquivo original extraído e código existente reaproveitado.
- Testes unitários reais do agregado: 3 aprovados (Node.js 22 / TypeScript local). Casos: dados válidos, quantidades inválidas e produto ausente.
- Transpilação sintática de 25 arquivos TypeScript: zero erros sintáticos. Não equivale à checagem completa de tipos com dependências instaladas.
- Sintaxe JavaScript da interface web e smoke test: aprovada por `node --check`.
- YAML Compose e workflow, JSON OpenAPI: leitura estrutural aprovada. Não equivale a `docker compose config` nem validação semântica completa do OpenAPI.
- Docker não disponível neste ambiente; instalação npm bloqueada por falha DNS (EAI_AGAIN). Build, execução MySQL/Redis/Nginx, E2E, CI, logs e deploy ainda não confirmados.
- Jira CSV elaborado, sem criação de issues reais ou histórico fictício. Importação, atribuição e movimentação devem ocorrer na conta do aluno.
- Não há package-lock novo porque a instalação de dependências não foi possível; o Dockerfile mantém npm install com versões diretas fixadas. Gerar e versionar lock após instalação bem-sucedida.
