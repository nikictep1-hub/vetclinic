import {
  auth,
  db,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  doc,
  setDoc,
  serverTimestamp,
  getRole
} from './firebase.js';

const authBlock = document.getElementById('auth');
const deniedBlock = document.getElementById('denied');
const errorBox = document.getElementById('error');
const form = document.getElementById('form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const submitBtn = document.getElementById('submit');
const tabLogin = document.getElementById('tabLogin');
const tabRegister = document.getElementById('tabRegister');

let mode = 'login';
let registering = false;

const errors = {
  'auth/email-already-in-use': 'Пользователь с таким email уже существует',
  'auth/invalid-email': 'Некорректный email',
  'auth/weak-password': 'Пароль слишком короткий',
  'auth/invalid-credential': 'Неверный email или пароль',
  'auth/user-not-found': 'Пользователь не найден',
  'auth/wrong-password': 'Неверный пароль',
  'auth/too-many-requests': 'Слишком много попыток, попробуйте позже'
};

function showError(text) {
  errorBox.textContent = text;
  errorBox.classList.remove('hidden');
}

function setMode(next) {
  mode = next;
  errorBox.classList.add('hidden');
  submitBtn.textContent = mode === 'login' ? 'Войти' : 'Зарегистрироваться';
  tabLogin.className = mode === 'login'
    ? 'flex-1 rounded-xl bg-primary text-surface font-bold py-2.5 cursor-pointer'
    : 'flex-1 rounded-xl border border-primary/30 font-bold py-2.5 cursor-pointer';
  tabRegister.className = mode === 'register'
    ? 'flex-1 rounded-xl bg-primary text-surface font-bold py-2.5 cursor-pointer'
    : 'flex-1 rounded-xl border border-primary/30 font-bold py-2.5 cursor-pointer';
}

tabLogin.addEventListener('click', () => setMode('login'));
tabRegister.addEventListener('click', () => setMode('register'));

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorBox.classList.add('hidden');
  submitBtn.disabled = true;
  try {
    if (mode === 'register') {
      registering = true;
      const cred = await createUserWithEmailAndPassword(auth, emailInput.value.trim(), passwordInput.value);
      await setDoc(doc(db, 'users', cred.user.uid), {
        email: cred.user.email,
        role: 'admin',
        createdAt: serverTimestamp()
      });
      window.location.href = '/admin.html';
      return;
    }
    await signInWithEmailAndPassword(auth, emailInput.value.trim(), passwordInput.value);
  } catch (err) {
    registering = false;
    showError(errors[err.code] || err.message);
    submitBtn.disabled = false;
  }
});

document.getElementById('deniedLogout').addEventListener('click', async () => {
  await signOut(auth);
  deniedBlock.classList.add('hidden');
  authBlock.classList.remove('hidden');
});

onAuthStateChanged(auth, async (user) => {
  if (registering) return;
  if (!user) {
    authBlock.classList.remove('hidden');
    deniedBlock.classList.add('hidden');
    submitBtn.disabled = false;
    return;
  }
  const role = await getRole(user.uid);
  if (role === 'admin') {
    window.location.href = '/admin.html';
  } else {
    authBlock.classList.add('hidden');
    deniedBlock.classList.remove('hidden');
  }
});
