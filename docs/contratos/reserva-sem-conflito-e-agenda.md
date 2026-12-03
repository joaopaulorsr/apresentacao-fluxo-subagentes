# Contrato dev-a x dev-b

- `src/erros.js`: só dev-a (cria `ErroConflito`, 409).
- `src/services/reservas.service.js`: compartilhado. dev-a: seção "Criação e validações" (`validarSemConflito`). dev-b: seção "Consultas" e `module.exports`. EDITANDO/ok/LIBERADO.
- `src/routes/api.routes.js` e `public/`: só dev-b. dev-a não precisa mexer (front já exibe `erro` da API).
- Testes: dev-a `tests/conflito.test.js`; dev-b `tests/agenda.test.js`.
- Função compartilhada: nenhuma por ora. dev-a usa um filtro interno em "Criação e validações"; dev-b escreve a sua em "Consultas".
