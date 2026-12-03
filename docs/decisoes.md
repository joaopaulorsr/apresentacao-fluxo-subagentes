# Registro de decisões

Uma linha por decisão. Formato: `- [quem] decisão — motivo`

- [ux] Mensagem de conflito: "Sala ocupada de HH:MM às HH:MM em DD/MM/AAAA. Escolha outro horário livre ou outra sala." — diz o horário ocupado e a ação seguinte, conforme o princípio de erro com ação.
- [analista] Reservas encostadas (fim == início) não conflitam; conflito = inicioNovo < fimExistente E fimNovo > inicioExistente — decisão do team-lead no pedido.
- [analista] Reserva em data/hora passada continua permitida — decisão do team-lead: fora do escopo do pedido.
- [ux] Agenda do dia por sala com horários livres clicáveis que preenchem o formulário — quem reserva precisa resolver em menos de 30 segundos, sem digitar horário no escuro.

- [dev-b] Agenda mostra horários livres só entre 08:00 e 18:00 (constantes em public/agenda.js) — suposição minha, a spec não define expediente; vira pendência no PR.
