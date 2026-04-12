const API = 'http://localhost:3000/produtos';

// LISTAR PRODUTOS
async function listar() {
    const res = await fetch(API);
    const produtos = await res.json();

    const tabela = document.getElementById('tabelaProdutos');
    tabela.innerHTML = '';

    produtos.forEach(p => {
        tabela.innerHTML += `
            <tr>
                <td>${p.id}</td>
                <td>${p.nome}</td>
                <td>R$ ${p.preco}</td>
                <td>${p.estoque}</td>
                <td>
                    <button class="editar" onclick="editar(${p.id})">Editar</button>
                    <button class="excluir" onclick="remover(${p.id})">Excluir</button>
                </td>
            </tr>
        `;
    });
}

// ADICIONAR
async function adicionar() {
    const nome = document.getElementById('nome').value;
    const preco = document.getElementById('preco').value;
    const estoque = document.getElementById('estoque').value;

    if (!nome || !preco || !estoque) {
        alert('Preencha todos os campos!');
        return;
    }

    await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, preco, estoque })
    });

    limparCampos();
    listar();
}

// EDITAR
async function editar(id) {
    const nome = prompt('Novo nome:');
    const preco = prompt('Novo preço:');
    const estoque = prompt('Novo estoque:');

    if (!nome || !preco || !estoque) return;

    await fetch(`${API}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, preco, estoque })
    });

    listar();
}

// REMOVER
async function remover(id) {
    if (!confirm('Deseja excluir?')) return;

    await fetch(`${API}/${id}`, {
        method: 'DELETE'
    });

    listar();
}

// LIMPAR CAMPOS
function limparCampos() {
    document.getElementById('nome').value = '';
    document.getElementById('preco').value = '';
    document.getElementById('estoque').value = '';
}

// INICIAR
listar();