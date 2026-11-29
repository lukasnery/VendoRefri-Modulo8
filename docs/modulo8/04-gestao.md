# Tech Forge — gestão do trabalho
## Cynefin
Classificação proposta: **Complicado**. O objetivo e os critérios estão definidos, mas a melhor solução depende de análise técnica especializada (cache, concorrência, contratos, observabilidade). Há conhecimento suficiente para decompor e planejar; não é um cenário caótico nem puramente simples. A abordagem escolhida é híbrida: escopo/prazo fixos pela rúbrica, execução incremental com Kanban, feedback e revisão por versão.

## Jira
Importar `jira-backlog.csv` no Jira (mapeamento Summary, Issue Type, Description, Priority e Labels). Criar quadro Kanban Backlog/A fazer/Em andamento/Em revisão/Concluído, atribuir tarefas ao responsável real, limitar WIP a 2, anexar commits/testes e movimentar conforme execução. Não há histórico Jira fabricado; a importação e movimentação precisam acontecer na conta do aluno. Registrar bugs reais descobertos e associar ao critério. Os IDs do CSV são referências do plano, não chaves Jira existentes.

## Versões propostas
- v4.0.0-alpha: estrutura modular e documentação inicial.
- v4.0.0-beta: cache, Pub/Sub, Nginx e web.
- v4.0.0-rc.1: testes e correções.
- v4.0.0: versão validada e disponibilizada. Criar tags apenas após commits e testes efetivos.

## Critérios de aceite
O backlog CSV contém histórias e critérios verificáveis. A prioridade é implementar e comprovar os 12 critérios antes de melhorias visuais adicionais. Definition of Done: código revisado, teste executado, evidência registrada, documentação coerente e issue atualizada. Gestão de mudanças: registrar decisão em ADR se alterar arquitetura, atualizar backlog e verificar impacto na rúbrica.
