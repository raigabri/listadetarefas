// 1. IMPORTAÇÕES (Adicionado serverTimestamp)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
    getFirestore, collection, addDoc, onSnapshot, doc, 
    deleteDoc, updateDoc, query, where, orderBy, serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { 
    getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// 2. CONFIGURAÇÃO (Mantida a sua)
const firebaseConfig = {
    apiKey: "AIzaSyDUBqHxYAwcwsboJyfY8tQbi6woVna-qhQ",
    authDomain: "listadetarefas-e9050.firebaseapp.com",
    projectId: "listadetarefas-e9050",
    storageBucket: "listadetarefas-e9050.firebasestorage.app",
    messagingSenderId: "25338200563",
    appId: "1:25338200563:web:e687a2519d2fc67965d286"
};

// 3. INICIALIZAÇÃO
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const tarefasCol = collection(db, "tarefas");

// 4. ELEMENTOS DO HTML
const authSection = document.getElementById('auth-section');
const appSection = document.getElementById('app-section');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const list = document.getElementById('taskList');
const userEmailDisplay = document.getElementById('userDisplayName');

// --- MONITOR DE LOGIN ---
onAuthStateChanged(auth, (user) => {
    if (user) {
        authSection.style.display = 'none';
        appSection.style.display = 'block';
        document.body.classList.remove('auth-page'); 
        if (userEmailDisplay) userEmailDisplay.innerText = user.email;
        carregarTarefas(user.uid);
    } else {
        authSection.style.display = 'block';
        appSection.style.display = 'none';
        document.body.classList.add('auth-page'); 
        list.innerHTML = "";
    }
});

// --- FUNÇÃO DE LOGIN ---
loginBtn.onclick = () => {
    const email = document.getElementById('emailInput').value;
    const password = document.getElementById('passwordInput').value;

    if (!email || !password) {
        alert("Por favor, preencha todos os campos.");
        return;
    }

    signInWithEmailAndPassword(auth, email, password)
        .then(() => { console.log("Logado com sucesso!"); })
        .catch((error) => { alert("Erro ao entrar: " + error.message); });
};

// --- FUNÇÃO DE SAIR ---
logoutBtn.onclick = () => {
    signOut(auth).catch(err => console.error("Erro ao sair", err));
};

// --- FUNÇÃO ADICIONAR TAREFA ---
async function addTask() {
    const texto = taskInput.value.trim();
    if (texto === '' || !auth.currentUser) return;

    try {
        await addDoc(tarefasCol, {
            nome: texto,
            concluida: false,
            timestamp: serverTimestamp(), // Uso do relógio do servidor
            userId: auth.currentUser.uid 
        });
        taskInput.value = '';
        taskInput.focus();
    } catch (e) {
        console.error("Erro ao salvar: ", e);
    }
}

// --- FUNÇÃO CARREGAR TAREFAS ---
function carregarTarefas(uid) {
    // ESSA QUERY EXIGE O ÍNDICE NO FIREBASE (Clique no link do erro no console!)
    const q = query(tarefasCol, where("userId", "==", uid), orderBy("timestamp", "asc"));
    
    onSnapshot(q, (snapshot) => {
        list.innerHTML = "";
        snapshot.forEach((docSnap) => {
            const tarefa = docSnap.data();
            const id = docSnap.id;
            const li = document.createElement('li');
            
            if (tarefa.concluida) li.classList.add('completed');
            
            li.innerHTML = `
                <span class="txt">${tarefa.nome}</span>
                <button class="del-btn"><i class="fa-solid fa-trash"></i></button>
            `;

            // Clique para marcar/desmarcar concluída
            li.querySelector('.txt').onclick = () => {
                updateDoc(doc(db, "tarefas", id), { concluida: !tarefa.concluida });
            };

            // Clique para excluir
            li.querySelector('.del-btn').onclick = (e) => {
                e.stopPropagation(); // Evita marcar como concluída ao excluir
                deleteDoc(doc(db, "tarefas", id));
            };
            
            list.appendChild(li);
        });
    });
}

// EVENTOS
addBtn.onclick = addTask;
taskInput.onkeypress = (e) => { if (e.key === 'Enter') addTask(); };