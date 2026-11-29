# Matriz da rúbrica e evidências

A avaliação é de responsabilidade da instituição. Os pesos abaixo reproduzem a distribuição identificada na rúbrica e não representam nota atribuída ao projeto.

| Critério | Peso | Evidência ou situação |
|---|---:|---|
| Documentação arquitetural | 0,5 | Arquitetura, diagramas C4 e ADRs em docs/modulo8. |
| Estilos e DDD | 1 | Modelo de domínio, context map, agregado e testes em 02-ddd e no código. |
| Integração e dados | 0,5 | Contrato openapi.json validado e documentação Swagger acessível pelo Nginx na integração. |
| Qualidade | 0,5 | SLOs propostos, métricas, logs e procedimentos em 03-operacao. Objetivos não são medições de produção. |
| Entrega contínua | 0,5 | Workflow de build e testes executado no GitHub Actions. O deploy do backend é manual, documentado, e não foi realizado em produção. |
| Cache | 1 | Cache-aside, hit, miss, TTL e invalidação verificados em teste Redis isolado e fluxo integrado. |
| Pub/Sub | 0,5 | Teste integrado publicou eventos; registros reais mostram o worker recebendo criação e cancelamento. |
| Docker e Nginx | 1 | Compose iniciou serviços no GitHub Actions; health, Swagger e testes HTTP passaram pelo Nginx. |
| Boas práticas | 0,5 | Testes unitários, integração e E2E de autenticação, permissões, produtos, imagens, pedidos e estoque. |
| Gestão via Jira | 1 | [Quadro GitHub Projects](https://github.com/users/lukasnery/projects/1), escolhido por praticidade; Jira não utilizado. A equivalência depende da avaliação. |
| Cynefin | 1 | Classificação e justificativa em 04-gestao. |
| Ciclo de vida | 1 | Backlog priorizado e critérios documentados; versão v4.0.0 publicada. O quadro foi organizado após as execuções. |

## Evidências reais

- [Execução integrada CI/CD concluída com sucesso em 28/11/2026](https://github.com/lukasnery/VendoRefri-Modulo8/actions/runs/46212950060): Compose, Nginx, cache, eventos, worker e testes E2E da API. O artefato integration-logs reúne logs dos serviços dessa execução.
- [Registros de testes locais](../evidencias/): seis testes unitários/HTTP e Redis isolado, incluindo TTL e expiração. Os registros mostram o que foi executado, sem substituir a execução completa dos serviços.
- [Demonstração pública](https://lukasnery.github.io/VendoRefri-Modulo8/): interface estática com dados fictícios, sem conexão com API, banco ou Redis. A aplicação completa é executada pelo Compose.

## Limites e reprodução

O aplicativo mobile não foi executado no emulador nesta validação. Não foi realizado ensaio de falha do Redis com os serviços completos, medição de SLO em produção nem implantação pública do backend. O teste E2E cobre a API usada pelo módulo 7, não todas as interações da interface mobile.

Para executar localmente, siga o README e o runbook em 03-operacao. Para reproduzir o teste de integração, suba o Compose e execute o smoke conforme o workflow ci.yml. Para o cenário de indisponibilidade, interrompa o Redis em ambiente de teste, observe o catálogo, a prontidão e os logs, e restabeleça o serviço; registre o resultado real antes de apresentá-lo como evidência.

O GitHub Projects foi escolhido por praticidade e preferência pessoal. O CSV contém referências de planejamento; não há histórico de uso do Jira.
