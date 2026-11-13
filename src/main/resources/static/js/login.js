/* ==================== LOGIN DE CLIENTES — Lovers Sabor ==================== */
/* Somente clientes. Gerentes entram pela página Administrativa (admin.html). */

const CHAVE_USUARIOS = 'usuarios';           // contas criadas no cadastro
const CHAVE_USUARIO = 'usuarioLogado';
const CHAVE_TIPO = 'tipoUsuario';
const CHAVE_EMAIL_LEMBRADO = 'emailLembrado';

const form = document.getElementById('loginForm');
const campoEmail = document.getElementById('email');
const campoSenha = document.getElementById('senha');
const campoLembrar = document.getElementById('lembrar');
const btnEntrar = document.getElementById('btnEntrar');
const btnOlho = document.getElementById('btnOlho');
const mensagem = document.getElementById('mensagemLogin');
const card = document.querySelector('.login-card');

function mostrarMensagem(texto, tipo) {
    mensagem.className = `alert alert-${tipo}`;
    mensagem.textContent = texto;
}

function esconderMensagem() {
    mensagem.className = 'alert d-none';
    mensagem.textContent = '';
    [campoEmail, campoSenha].forEach(c => c.classList.remove('is-invalid'));
}

function erro(texto, campo) {
    mostrarMensagem(texto, 'danger');
    if (campo) { campo.classList.add('is-invalid'); campo.focus(); }
    card.classList.remove('tremer');
    void card.offsetWidth;                 // reinicia a animação
    card.classList.add('tremer');
}

function emailValido(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function lerUsuarios() {
    try { return JSON.parse(localStorage.getItem(CHAVE_USUARIOS) || '[]'); }
    catch (e) { return []; }
}

// Raiz do site (ex.: "/" ou "/app/"), calculada a partir da URL atual "/login"
const BASE = window.location.pathname.replace(/login\/?$/, '');

// Aceita apenas rotas internas simples (ex.: "pedidos") como destino
function destinoAposLogin() {
    const redirect = new URLSearchParams(window.location.search).get('redirect');
    if (redirect && /^[\w-]+$/.test(redirect) && redirect !== 'admin') return BASE + redirect;
    return BASE;
}

// Mostrar / ocultar senha
btnOlho.addEventListener('click', () => {
    const mostrando = campoSenha.type === 'text';
    campoSenha.type = mostrando ? 'password' : 'text';
    btnOlho.setAttribute('aria-label', mostrando ? 'Mostrar senha' : 'Ocultar senha');
    btnOlho.innerHTML = `<i class="bi ${mostrando ? 'bi-eye-fill' : 'bi-eye-slash-fill'}"></i>`;
});

[campoEmail, campoSenha].forEach(c => c.addEventListener('input', esconderMensagem));

form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    esconderMensagem();

    const email = campoEmail.value.trim().toLowerCase();
    const senha = campoSenha.value;

    if (!email) return erro('Informe seu e-mail.', campoEmail);
    if (!emailValido(email)) return erro('Informe um e-mail válido.', campoEmail);
    if (!senha) return erro('Informe sua senha.', campoSenha);

    const conta = lerUsuarios().find(u => u.email === email && u.senha === senha);

    if (!conta) return erro('E-mail ou senha incorretos.', campoSenha);

    // Conta de gerente não entra por aqui
    if (conta.tipo === 'gerente') {
        return erro('Esta conta é de funcionário. Use a página Administrativa para entrar.');
    }

    const usuario = { nome: conta.nome, email: conta.email, tipo: 'cliente' };
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
    localStorage.setItem(CHAVE_TIPO, 'cliente');
    localStorage.setItem('nomeUsuario', usuario.nome);

    if (campoLembrar.checked) localStorage.setItem(CHAVE_EMAIL_LEMBRADO, email);
    else localStorage.removeItem(CHAVE_EMAIL_LEMBRADO);

    mostrarMensagem(`Bem-vindo(a), ${usuario.nome}! Redirecionando...`, 'success');
    btnEntrar.disabled = true;

    setTimeout(() => { window.location.href = destinoAposLogin(); }, 1000);
});

document.getElementById('linkEsqueciSenha').addEventListener('click', (evento) => {
    evento.preventDefault();
    const email = campoEmail.value.trim();

    if (!emailValido(email)) return erro('Digite seu e-mail no campo acima para recuperar a senha.', campoEmail);

    mostrarMensagem(`Enviamos as instruções de recuperação para ${email}.`, 'info');
});

document.addEventListener('DOMContentLoaded', () => {
    const emailLembrado = localStorage.getItem(CHAVE_EMAIL_LEMBRADO);
    if (emailLembrado) {
        campoEmail.value = emailLembrado;
        campoLembrar.checked = true;
    }

    let logado = null;
    try { logado = JSON.parse(localStorage.getItem(CHAVE_USUARIO) || 'null'); } catch (e) { }
    if (logado && logado.tipo === 'cliente') {
        mostrarMensagem(`Você já está conectado como ${logado.nome}. Entre novamente para trocar de conta.`, 'info');
    }
});