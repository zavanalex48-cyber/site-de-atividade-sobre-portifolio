
const botaoMenu = document.getElementById("botao-menu");
const menuLateral = document.getElementById("menu-lateral");
const conteudoPrincipal = document.getElementById("conteudo-principal");

botaoMenu.addEventListener("click", function () {

    if (window.innerWidth <= 768) {

        // Celular
        menuLateral.classList.toggle("aberto");

    } else {

        // Computador
        menuLateral.classList.toggle("fechado");
        conteudoPrincipal.classList.toggle("expandido");

    }

});









/*document.addEventListener("DOMContentLoaded", function() {

    const botaoMenu = document.getElementById("botao-menu");
    const menuLateral = document.getElementById("menu-lateral");

    // No celular, começa fechado
    if (window.innerWidth <= 768) {
        menuLateral.classList.add("fechado");
    }

    botaoMenu.addEventListener("click", function() {

        if (window.innerWidth <= 768) {

            menuLateral.classList.toggle("fechado");
            menuLateral.classList.toggle("aberto");

        } else {

            menuLateral.classList.toggle("fechado");

        }

    });

});*/
