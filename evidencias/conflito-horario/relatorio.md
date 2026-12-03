# Evidências — Parte A (conflito de horário)
ANTES: main @ f51c2d8 (3002) · DEPOIS: feat/reserva-sem-conflito-e-agenda @ 53fa243 (código atual, servidor QA na 3003; a 3001 estava com código antigo)
Vídeos: [antes](../antes/video.webm) · [depois](depois/video.webm)

| Passo | Antes | Depois | Resultado |
|---|---|---|---|
| Reservar Guaíba 09:30–10:30 (04/12) | ![](../antes/a1-reserva-conflitante.png) | ![](depois/a1-reserva-conflitante.png) | formulário preenchido |
| Resultado | ![](../antes/a2-resultado.png) | ![](depois/a2-resultado.png) | antes aceitava; agora bloqueia: "Sala ocupada de 09:00 às 10:00 em 04/12/2026. Escolha outro horário livre ou outra sala." |

Critérios: A1 OK (409 + mensagem) · A2 OK (10:00–11:00 após 09:00–10:00 = 201; 11:00–12:00 = 201) · A3 OK (outra sala = 201)
Bordas via API: reserva que engloba, contida e idêntica = 409; encostada antes (08:00–09:00) = 201.
npm test 17/17; sem console.log de depuração nem PENDENTE.
