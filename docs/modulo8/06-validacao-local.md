# Validação da versão 4.0

Data das verificações: 28/11/2026, horário de Brasília.

## Ambiente de desenvolvimento

- Dependências instaladas, Prisma Client gerado e compilação TypeScript concluída. Seis testes unitários e HTTP passaram. Registro: [testes unitários](../evidencias/testes-unitarios-2026-11-28.log).
- O contrato openapi.json foi validado com @apidevtools/swagger-cli.
- Em Redis 7.4.2 isolado, o teste tests/integration/redis.test.cjs verificou miss, hit, TTL, expiração, invalidação e Pub/Sub com assinante de teste. Registro: [teste Redis](../evidencias/redis-2026-11-28.log). Esse teste isolado não inclui MySQL ou worker.
- O lockfile foi criado e o Dockerfile usa npm ci. Docker não estava disponível no ambiente de desenvolvimento; por isso a integração completa foi executada no GitHub Actions.

## GitHub Actions

A [execução 46212950060](https://github.com/lukasnery/VendoRefri-Modulo8/actions/runs/46212950060), no commit a82b703, concluiu com sucesso. O workflow validou a configuração do Compose, construiu as imagens, iniciou os serviços, acessou health e Swagger pelo Nginx, executou o smoke de cache e eventos através do proxy e verificou registros do worker. Também construiu a imagem de testes e executou os testes E2E da API herdada. Os logs dos containers foram guardados no artefato integration-logs dessa execução.

Os registros do worker exibem recebimento de orders.created e orders.cancelled. A execução é evidência de ambiente de teste, não de implantação em produção nem de SLO atingido.

## Demonstração e limites

A [demonstração pública](https://lukasnery.github.io/VendoRefri-Modulo8/) usa dados fictícios em memória. Ela não usa o banco, a API ou o Redis; ao recarregar, os dados são reiniciados. A versão completa está no repositório e pode ser executada pelo Compose.

Não houve teste do aplicativo mobile em emulador, ensaio de indisponibilidade do Redis no conjunto completo, medição de SLO em produção ou publicação do backend em produção. O projeto é acompanhado no [GitHub Projects](https://github.com/users/lukasnery/projects/1), escolhido por praticidade e preferência pessoal. Jira não foi utilizado; a aceitação dessa alternativa cabe à avaliação acadêmica.
