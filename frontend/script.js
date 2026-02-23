const form = document.getElementById('formLoja');
const lista = document.getElementById('listaLojas');

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nome = document.getElementById('nome').value;
    const cnpj = document.getElementById('cnpj').value;
    const endereco = document.getElementById('endereco').value;

    await fetch('http://localhost:3000/loja', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, cnpj, endereco })
    });

    carregarLojas();
});

async function carregarLojas() {
    const response = await fetch('http://localhost:3000/loja');
    const lojas = await response.json();

    lista.innerHTML = '';

    lojas.forEach(loja => {
        const li = document.createElement('li');
        li.innerText = `${loja.nome} - ${loja.cnpj}`;
        lista.appendChild(li);
    });
}

carregarLojas();