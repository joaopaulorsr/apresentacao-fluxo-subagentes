// agenda.test.js
// Testes da Parte B: agenda do dia por sala (GET /api/salas/:id/agenda?data=AAAA-MM-DD).

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

process.env.DB_PATH = path.join(os.tmpdir(), `agenda-teste-${process.pid}.json`);

const app = require('../src/server');
const store = require('../src/store');

let servidor;
let base;

before(async () => {
  servidor = app.listen(0);
  await new Promise((resolve) => servidor.once('listening', resolve));
  base = `http://127.0.0.1:${servidor.address().port}/api`;
});

after(() => servidor.close());

beforeEach(() => store.resetar());

// Grava reservas direto no banco para não depender da validação de conflito (Parte A).
function gravarReserva(id, salaId, inicio, fim) {
  const db = store.ler();
  db.reservas.push({ id, salaId, titulo: `Reunião ${id}`, responsavel: 'Ana', inicio, fim });
  store.salvar(db);
}

test('[Parte B, critério 1] dado reservas fora de ordem quando consulto a agenda então vêm ordenadas por início', async () => {
  gravarReserva(1, 1, '2026-12-10T14:00', '2026-12-10T15:00');
  gravarReserva(2, 1, '2026-12-10T09:00', '2026-12-10T10:00');

  const resposta = await fetch(`${base}/salas/1/agenda?data=2026-12-10`);
  const agenda = await resposta.json();

  assert.equal(resposta.status, 200);
  assert.deepEqual(agenda.map((r) => r.inicio), ['2026-12-10T09:00', '2026-12-10T14:00']);
});

test('[Parte B, critério 1] dado reservas de outra sala e de outro dia quando consulto então só vem a da sala e do dia', async () => {
  gravarReserva(1, 1, '2026-12-10T09:00', '2026-12-10T10:00');
  gravarReserva(2, 2, '2026-12-10T09:00', '2026-12-10T10:00');
  gravarReserva(3, 1, '2026-12-11T09:00', '2026-12-11T10:00');

  const agenda = await (await fetch(`${base}/salas/1/agenda?data=2026-12-10`)).json();

  assert.deepEqual(agenda.map((r) => r.id), [1]);
});

test('[Parte B, critério 2] dado reserva só em outro dia quando consulto o dia então recebo lista vazia com 200', async () => {
  gravarReserva(1, 1, '2026-12-11T09:00', '2026-12-11T10:00');

  const resposta = await fetch(`${base}/salas/1/agenda?data=2026-12-10`);

  assert.equal(resposta.status, 200);
  assert.deepEqual(await resposta.json(), []);
});

test('[Parte B, critério 3] dado consulta sem data quando chamo a agenda então recebo 400 pedindo a data', async () => {
  const resposta = await fetch(`${base}/salas/1/agenda`);
  const corpo = await resposta.json();

  assert.equal(resposta.status, 400);
  assert.match(corpo.erro, /AAAA-MM-DD/);
});

test('[Parte B, critério 3] dado data em formato inválido quando chamo a agenda então recebo 400', async () => {
  const resposta = await fetch(`${base}/salas/1/agenda?data=10/12/2026`);

  assert.equal(resposta.status, 400);
});

test('[Parte B] dado sala inexistente quando chamo a agenda então recebo 404', async () => {
  const resposta = await fetch(`${base}/salas/999/agenda?data=2026-12-10`);

  assert.equal(resposta.status, 404);
});
