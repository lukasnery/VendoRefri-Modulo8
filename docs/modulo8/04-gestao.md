# Tech Forge — gestão do trabalho
## Cynefin
Classificação proposta: **Complicado**. O objetivo e os critérios estão definidos, mas a melhor solução depende de análise técnica especializada (cache, concorrência, contratos, observabilidade). Há conhecimento suficiente para decompor e planejar; não é um cenário caótico nem puramente simples. A abordagem escolhida é híbrida: escopo/prazo fixos pela rúbrica, execução incremental com Kanban, feedback e revisão por versão.

## Gestão com GitHub Projects
Por praticidade e preferência pessoal, o projeto utiliza GitHub Projects, integrando quadro Kanban, repositório e evidências: https://github.com/users/lukasnery/projects/1. O quadro foi organizado após as execuções e reflete o estado atual. O backlog CSV preserva histórias e critérios de aceite; seus identificadores são referências do plano, não chaves Jira. Não houve uso do Jira.

## Versões propostas
- v4.0.0-alpha: estrutura modular e documentação inicial.
- v4.0.0-beta: cache, Pub/Sub, Nginx e web.
- v4.0.0-rc.1: testes e correções.
- v4.0.0: versão validada e disponibilizada. Criar tags apenas após commits e testes efetivos.

## Critérios de aceite
O backlog CSV contém histórias e critérios verificáveis. A prioridade é implementar e comprovar os 12 critérios antes de melhorias visuais adicionais. Definition of Done: código revisado, teste executado, evidência registrada, documentação coerente e issue atualizada. Gestão de mudanças: registrar decisão em ADR se alterar arquitetura, atualizar backlog e verificar impacto na rúbrica.
