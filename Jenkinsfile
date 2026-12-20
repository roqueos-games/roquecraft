// Esteira Jenkins da familia (roqueos-ecosystem/esteira). Este arquivo so chama a biblioteca:
// a logica mora nos scripts do repo, e isso deixa voltar ao Actions religando o workflow.
// O gate e o mesmo `yarn verificar` que o workflow do GitHub e o pre-push rodam.
@Library('roqueos') _
roqueosPipeline(stack: 'node', principal: 'main', gate: 'yarn install --frozen-lockfile --ignore-scripts && yarn verificar')
