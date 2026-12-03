// conflito.test.js
// Parte A: bloqueio de reserva em horário ocupado.

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

process.env.DB_PATH = path.join(os.tmpdir(), `reservas-conflito-${process.pid}.json`);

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

function reservar(dados) {
  return fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados)
  });
}

function reservaNaSala(salaId, inicio, fim) {
  return { salaId, titulo: 'Reunião', responsavel: 'Ana', inicio, fim };
}

const DIA = '2026-12-10';

test('[Parte A, critério 1] dado sala ocupada 09:00-10:00 quando reservo 09:30-10:30 então recebo 409 com a mensagem', async () => {
  await reservar(reservaNaSala(1, `${DIA}T09:00`, `${DIA}T10:00`));
  const resposta = await reservar(reservaNaSala(1, `${DIA}T09:30`, `${DIA}T10:30`));
  assert.equal(resposta.status, 409);
  assert.equal(
    (await resposta.json()).erro,
    'Sala ocupada de 09:00 às 10:00 em 10/12/2026. Escolha outro horário livre ou outra sala.'
  );
});

test('[Parte A, critério 1] dado reserva existente quando reservo dentro dela então recebo 409', async () => {
  await reservar(reservaNaSala(1, `${DIA}T09:00`, `${DIA}T11:00`));
  const resposta = await reservar(reservaNaSala(1, `${DIA}T09:30`, `${DIA}T10:00`));
  assert.equal(resposta.status, 409);
});

test('[Parte A, critério 2] dado reserva 09:00-10:00 quando reservo 10:00-11:00 então é criada (201)', async () => {
  await reservar(reservaNaSala(1, `${DIA}T09:00`, `${DIA}T10:00`));
  const resposta = await reservar(reservaNaSala(1, `${DIA}T10:00`, `${DIA}T11:00`));
  assert.equal(resposta.status, 201);
});

test('[Parte A, critério 2] dado reserva 09:00-10:00 quando reservo 08:00-09:00 então é criada (201)', async () => {
  await reservar(reservaNaSala(1, `${DIA}T09:00`, `${DIA}T10:00`));
  const resposta = await reservar(reservaNaSala(1, `${DIA}T08:00`, `${DIA}T09:00`));
  assert.equal(resposta.status, 201);
});

test('[Parte A, critério 3] dado sala 1 ocupada quando reservo a sala 2 no mesmo horário então é criada (201)', async () => {
  await reservar(reservaNaSala(1, `${DIA}T09:00`, `${DIA}T10:00`));
  const resposta = await reservar(reservaNaSala(2, `${DIA}T09:00`, `${DIA}T10:00`));
  assert.equal(resposta.status, 201);
});
