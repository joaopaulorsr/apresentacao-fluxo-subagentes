# Evidências — Parte B (agenda do dia)
ANTES: main @ f51c2d8 (porta 3002; a 3000 está ocupada pelo Docker) · DEPOIS: feat/reserva-sem-conflito-e-agenda @ 53fa243 (3001)
Vídeos: [antes](../antes/video.webm) · [depois](depois/video.webm)

| Passo | Antes | Depois | Resultado |
|---|---|---|---|
| Ver agenda da Guaíba (04/12) | ![](../antes/b1-agenda.png) | ![](depois/b1-agenda.png) | antes não existia; agora ocupados em vermelho e livres 08-18 clicáveis |
| Dia sem reservas (10/12) | - | ![](depois/b2-agenda-vazia.png) | aviso de sala livre + horário livre |
| Título com HTML | - | ![](depois/b3-xss-escapado.png) | escapado, sem script; agenda recarrega após reservar |

Critérios: B1 OK · B2 OK (texto: "Sala livre o dia inteiro" em vez de "dia todo") · B3 OK (400 "Informe a data no formato AAAA-MM-DD.")
API: 404 sala inexistente/id "abc" OK; npm test: só falha tests/conflito.test.js (Parte A em andamento).
Observações (não bloqueiam): data inexistente 2026-13-45 devolve 200 []; janela 08-18 é suposição do dev-b.
