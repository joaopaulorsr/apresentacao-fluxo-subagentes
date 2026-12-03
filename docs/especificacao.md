# Especificação — conflito de horário e agenda do dia

## 1. Objetivo
Impedir que uma sala seja reservada em horário já ocupado e permitir ver a agenda do dia de cada sala para escolher um horário livre.
Regra de borda (decidida pelo team-lead): reservas encostadas (fim de uma == início da outra) NÃO conflitam.

## 2. Partes independentes

### Parte A — Bloqueio de conflito (dev-a; backend/regra)
Entrega: `criarReserva` recusa reserva que se sobrepõe a outra da mesma sala.
Arquivos: `src/services/reservas.service.js` (seção "Criação e validações"), `src/erros.js` (novo erro 409), `tests/`. Front: só exibir a mensagem de erro já devolvida (em `public/`, se hoje não exibir).
Regra: há conflito se `inicioNovo < fimExistente` E `fimNovo > inicioExistente`, na mesma sala e mesmo dia (comparação de strings, ver backend.md).
Contrato: `POST /api/reservas` → `409` com a mensagem definida pelo ux em `docs/decisoes.md` ("Sala ocupada de HH:MM às HH:MM em DD/MM/AAAA. Escolha outro horário livre ou outra sala."); formato do corpo: seguir `src/erros.js`/`server.js`.

- **A1** Dado a Sala Guaíba reservada das 09:00 às 10:00 em 10/12, Quando crio reserva na Guaíba das 09:30 às 10:30 em 10/12, Então recebo 409 com "Sala ocupada de 09:00 às 10:00 em 10/12/2026. Escolha outro horário livre ou outra sala."
- **A2** Dado a Sala Guaíba reservada das 09:00 às 10:00 em 10/12, Quando crio reserva na Guaíba das 10:00 às 11:00 em 10/12, Então a reserva é criada (201).
- **A3** Dado a Sala Guaíba reservada das 09:00 às 10:00 em 10/12, Quando crio reserva em outra sala das 09:00 às 10:00 em 10/12, Então a reserva é criada (201).

### Parte B — Agenda do dia por sala (dev-b; endpoint + tela)
Entrega: consulta das reservas de uma sala em uma data, ordenadas por início, e tela para vê-la.
Arquivos: `src/services/reservas.service.js` (seção "Consultas"), `src/routes/api.routes.js`, `public/` (HTML/JS), `tests/`.
Contrato sugerido: `GET /api/salas/:id/agenda?data=AAAA-MM-DD` → `200` lista de reservas `[{ id, salaId, titulo, responsavel, inicio, fim }]` ordenada por `inicio`; `404` sala inexistente; `400` data ausente/formato inválido.

- **B1** Dado a Sala Guaíba com reservas às 14:00–15:00 e 09:00–10:00 em 10/12, Quando consulto a agenda da Guaíba em 10/12, Então recebo as duas, a das 09:00 primeiro.
- **B2** Dado a Sala Guaíba com reserva só em 11/12, Quando consulto a agenda da Guaíba em 10/12, Então recebo lista vazia (200) e a tela mostra "Sala livre o dia inteiro. Escolha um horário abaixo."
- **B3** Dado a Sala Guaíba, Quando consulto a agenda sem informar a data, Então recebo 400 com "Informe a data no formato AAAA-MM-DD, por exemplo 2026-12-10."

## 3. Pontos de contato
- `src/services/reservas.service.js`: A mexe em "Criação e validações", B em "Consultas" e `module.exports` (arquivo compartilhado: EDITANDO/ok/LIBERADO).
- `src/erros.js`: só A. `src/routes/api.routes.js`: só B. `public/`: B (tela); A só se precisar exibir o 409.
- Possível reuso: filtro "reservas da sala no dia" serve às duas partes; quem escrever primeiro expõe a função e avisa o outro (contrato de arquivo).

## 4. Dúvidas em aberto
Decididas (team-lead):
1. **Reserva no passado**: continua permitida; sem critério nem teste.
2. **Tela da agenda**: bloco na tela atual acima do formulário, com seletor de sala e data; clicar num horário livre preenche início e fim (layout do ux).
3. **Data padrão da agenda na tela**: hoje. O endpoint continua exigindo `data`.

Assumida fora de escopo:
4. **Edição/cancelamento de reservas**: não existe hoje.
