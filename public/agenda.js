// agenda.js
// Agenda do dia por sala: mostra horários ocupados e livres e deixa clicar num livre
// para preencher o formulário de reserva. Usa escapar() e api() do app.js (carregado antes).

const elAgenda = document.getElementById('agenda-dia');
const elAgendaSala = document.getElementById('agenda-sala');
const elAgendaData = document.getElementById('agenda-data');
const elAgendaTitulo = document.getElementById('agenda-titulo');
const elAgendaConteudo = document.getElementById('agenda-conteudo');

// Janela do dia em que a agenda mostra horários livres.
const INICIO_EXPEDIENTE = '08:00';
const FIM_EXPEDIENTE = '18:00';

// Data de hoje em AAAA-MM-DD, no horário local.
function dataDeHoje() {
  const hoje = new Date();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  return `${hoje.getFullYear()}-${mes}-${dia}`;
}

function formatarData(data) {
  return data.split('-').reverse().join('/');
}

// Monta a linha do tempo: reservas (ocupado) e os intervalos entre elas dentro do expediente (livre).
function montarLinhaDoTempo(reservas) {
  const linha = [];
  let cursor = INICIO_EXPEDIENTE;
  reservas.forEach((r) => {
    const inicio = r.inicio.slice(11);
    const fim = r.fim.slice(11);
    if (inicio > cursor) linha.push({ tipo: 'livre', inicio: cursor, fim: inicio });
    linha.push({ tipo: 'ocupado', inicio, fim, reserva: r });
    if (fim > cursor) cursor = fim;
  });
  if (cursor < FIM_EXPEDIENTE) linha.push({ tipo: 'livre', inicio: cursor, fim: FIM_EXPEDIENTE });
  return linha;
}

function renderizarItemAgenda(item) {
  if (item.tipo === 'livre') {
    return `<li><button type="button" class="horario-livre" data-inicio="${item.inicio}" data-fim="${item.fim}">${item.inicio} às ${item.fim} · Livre</button></li>`;
  }
  const { titulo, responsavel } = item.reserva;
  return `<li class="horario-ocupado">${item.inicio} às ${item.fim} · ${escapar(titulo)} (${escapar(responsavel)})</li>`;
}

function renderizarAgenda(reservas) {
  const aviso = reservas.length === 0 ? '<p>Sala livre o dia inteiro. Escolha um horário abaixo.</p>' : '';
  elAgendaConteudo.innerHTML = `${aviso}<ol class="lista-agenda">${montarLinhaDoTempo(reservas)
    .map(renderizarItemAgenda)
    .join('')}</ol>`;
}

function renderizarErroAgenda() {
  elAgendaConteudo.innerHTML =
    '<p class="erro">Não foi possível carregar a agenda. Tente de novo.</p>' +
    '<button type="button" id="agenda-tentar-de-novo" class="botao-secundario">Tentar de novo</button>';
  document.getElementById('agenda-tentar-de-novo').addEventListener('click', carregarAgenda);
}

async function carregarAgenda() {
  const data = elAgendaData.value;
  if (!elAgendaSala.value || !data) return;
  elAgendaTitulo.textContent = `Agenda de ${formatarData(data)}`;
  elAgendaConteudo.innerHTML = '<p role="status">Carregando agenda…</p>';
  try {
    renderizarAgenda(await api(`/api/salas/${elAgendaSala.value}/agenda?data=${data}`));
  } catch (erro) {
    renderizarErroAgenda();
  }
}

// Clicar num horário livre preenche sala, data, início e fim do formulário e foca o título.
elAgendaConteudo.addEventListener('click', (evento) => {
  const botao = evento.target.closest('.horario-livre');
  if (!botao) return;
  const formulario = document.getElementById('form-reserva');
  formulario.elements.salaId.value = elAgendaSala.value;
  formulario.elements.data.value = elAgendaData.value;
  formulario.elements.horaInicio.value = botao.dataset.inicio;
  formulario.elements.horaFim.value = botao.dataset.fim;
  formulario.elements.titulo.focus();
});

elAgendaSala.addEventListener('change', carregarAgenda);
elAgendaData.addEventListener('change', carregarAgenda);

// As salas chegam pelo app.js; esperamos o select ser preenchido para escolher a primeira.
async function iniciarAgenda() {
  const salasDaApi = await api('/api/salas');
  elAgendaSala.innerHTML = salasDaApi
    .map((s) => `<option value="${s.id}">${escapar(s.nome)}</option>`)
    .join('');
  elAgendaData.value = dataDeHoje();
  carregarAgenda();
}

// Recarrega a agenda depois de uma reserva criada (evento disparado pelo app.js).
document.addEventListener('reserva-criada', carregarAgenda);

iniciarAgenda().catch(renderizarErroAgenda);
