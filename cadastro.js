import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyDUBqHxYAwcwsboJyfY8tQbi6woVna-qhQ",
    authDomain: "listadetarefas-e9050.firebaseapp.com",
    projectId: "listadetarefas-e9050",
    storageBucket: "listadetarefas-e9050.firebasestorage.app",
    messagingSenderId: "25338200563",
    appId: "1:25338200563:web:e687a2519d2fc67965d286"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

document.getElementById('finalRegisterBtn').onclick = () => {
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;

    createUserWithEmailAndPassword(auth, email, password)
        .then(() => {
            alert("Conta criada com sucesso!");
            window.location.href = "index.html"; // Redireciona para a página principal
        })
        .catch(error => alert("Erro ao cadastrar: " + error.message));
};