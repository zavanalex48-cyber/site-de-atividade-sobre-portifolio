
// IDENTIFICAÇÃO DO ALUNO

const nome = localStorage.getItem("nomeAluno");
const ra = localStorage.getItem("raAluno");

document.getElementById("nome-aluno").textContent = nome || "Aluno";
document.getElementById("ra-aluno").textContent =
    "RA: " + (ra || "Não informado");


// ENVIO DAS RESPOSTAS

document.getElementById("form-atividade").addEventListener("submit", async function(event) {

    event.preventDefault();

    const respostas = {

        ra: localStorage.getItem("raAluno"),

        questao1: document.querySelector('[name="questao1"]').value.trim(),
        questao2: document.querySelector('[name="questao2"]').value.trim(),
        questao3: document.querySelector('[name="questao3"]').value.trim(),
        questao4: document.querySelector('[name="questao4"]').value.trim(),
        questao5: document.querySelector('[name="questao5"]').value.trim()
    };

    try {

        const resposta = await fetch("http://127.0.0.1:5000/enviar-atividade", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify(respostas)

        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            alert(dados.erro || "Não foi possível enviar as respostas.");
            return;
        }

        mostrarSucesso();

    } catch (erro) {

        alert("Não foi possível conectar ao servidor.");

        console.error(erro);

    }


function mostrarSucesso() {

    const mensagem = document.createElement("div");

    mensagem.className = "sucesso-overlay";

    mensagem.innerHTML = `
        <div class="sucesso-card">

            <div class="sucesso-icone">
                <i class="bi bi-check-lg"></i>
            </div>

            <h2>Respostas enviadas!</h2>

            <p>
                Sua participação foi registrada com sucesso.
                Muito obrigado por contribuir!
            </p>

            <div class="sucesso-carregamento">
                <span></span>
            </div>

            <small>Redirecionando para a página inicial...</small>

        </div>
    `;

    document.body.appendChild(mensagem);

    setTimeout(() => {
        mensagem.classList.add("mostrar");
    }, 50);

    setTimeout(() => {
        mensagem.classList.add("saindo");

        setTimeout(() => {
            window.location.href = "index.html";
        }, 500);

    }, 3000);

}


});



/* FUNCIONAMENTO DOS CARROSSEIS */

document.querySelectorAll(".carrossel").forEach(carrossel => {

    const trilha = carrossel.querySelector(".carrossel-trilha");

    const botoes = carrossel.querySelectorAll(".seta-carrossel");

    const id = trilha.id;

    const indicadores = document.querySelector(
        `[data-indicators="${id}"]`
    );

    const pontos = indicadores.querySelectorAll("span");

    function atualizarIndicadores() {

        const largura = trilha.clientWidth;

        const indice = Math.round(
            trilha.scrollLeft / largura
        );

        pontos.forEach((ponto, i) => {

            ponto.classList.toggle(
                "ativo",
                i === Math.min(indice, pontos.length - 1)
            );

        });

    }

    botoes.forEach(botao => {

        botao.addEventListener("click", () => {

            const direcao = botao.classList.contains("proximo")
                ? 1
                : -1;

            const card = trilha.querySelector(".card-portfolio");

            const distancia = card.offsetWidth + 20;

            trilha.scrollBy({
                left: distancia * direcao,
                behavior: "smooth"
            });

        });

    });

    trilha.addEventListener(
        "scroll",
        atualizarIndicadores
    );

    window.addEventListener(
        "resize",
        atualizarIndicadores
    );

});



/* =====================================
   VISUALIZADOR DOS PORTFÓLIOS
===================================== */

// ELEMENTOS

const visualizador = document.getElementById("visualizador");

const imagemAmpliada = document.getElementById("imagem-ampliada");

const fecharVisualizador = document.getElementById("fechar-visualizador");

const imagemAnterior = document.getElementById("imagem-anterior");

const imagemProxima = document.getElementById("imagem-proxima");

const contadorImagens = document.getElementById("contador-imagens");


// VARIÁVEIS

let imagensPortfolio = [];

let indiceAtual = 0;

let toqueInicial = 0;


// ABRIR IMAGEM

document.querySelectorAll(".card-portfolio img").forEach(imagem => {

    imagem.style.cursor = "zoom-in";

    imagem.addEventListener("click", () => {

        // IDENTIFICA O PORTFÓLIO DA IMAGEM

        const secao = imagem.closest(".secao-portfolio");

        if (!secao) {
            return;
        }

        // CARREGA SOMENTE AS IMAGENS DESTA SEÇÃO

        imagensPortfolio = Array.from(
            secao.querySelectorAll(".card-portfolio img")
        );

        // IDENTIFICA A IMAGEM CLICADA

        indiceAtual = imagensPortfolio.indexOf(imagem);

        mostrarImagem();

        visualizador.classList.add("mostrar");

        document.body.style.overflow = "hidden";

    });

});


// MOSTRAR IMAGEM

function mostrarImagem() {

    const imagem = imagensPortfolio[indiceAtual];

    if (!imagem) {
        return;
    }

    imagemAmpliada.src = imagem.src;

    imagemAmpliada.alt = imagem.alt;

    contadorImagens.textContent =
        `${indiceAtual + 1} / ${imagensPortfolio.length}`;

}


// AVANÇAR IMAGEM

function proximaImagem() {

    if (!imagensPortfolio.length) return;

    indiceAtual++;

    if (indiceAtual >= imagensPortfolio.length) {
        indiceAtual = 0;
    }

    mostrarImagem();

}


// VOLTAR IMAGEM

function voltarImagem() {

    if (!imagensPortfolio.length) return;

    indiceAtual--;

    if (indiceAtual < 0) {
        indiceAtual = imagensPortfolio.length - 1;
    }

    mostrarImagem();

}


// BOTÕES LATERAIS

imagemProxima.addEventListener("click", proximaImagem);

imagemAnterior.addEventListener("click", voltarImagem);


// FECHAR VISUALIZADOR

function fecharImagem() {

    visualizador.classList.remove("mostrar");

    document.body.style.overflow = "";

}


// BOTÃO X

fecharVisualizador.addEventListener("click", fecharImagem);


// CLICAR FORA DA IMAGEM

visualizador.addEventListener("click", function(event) {

    if (event.target === visualizador) {
        fecharImagem();
    }

});


// TECLADO

document.addEventListener("keydown", function(event) {

    if (!visualizador.classList.contains("mostrar")) {
        return;
    }

    if (event.key === "Escape") {
        fecharImagem();
    }

    if (event.key === "ArrowRight") {
        proximaImagem();
    }

    if (event.key === "ArrowLeft") {
        voltarImagem();
    }

});


// DESLIZAR IMAGEM NO CELULAR

imagemAmpliada.addEventListener("touchstart", function(event) {

    toqueInicial = event.changedTouches[0].screenX;

}, { passive: true });


imagemAmpliada.addEventListener("touchend", function(event) {

    const toqueFinal = event.changedTouches[0].screenX;

    const diferenca = toqueFinal - toqueInicial;

    if (Math.abs(diferenca) < 50) {
        return;
    }

    if (diferenca < 0) {
        proximaImagem();
    } else {
        voltarImagem();
    }

}, { passive: true });
