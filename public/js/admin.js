import {
  auth,
  db,
  signOut,
  onAuthStateChanged,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  getRole
} from './firebase.js';

const denied = document.getElementById('denied');
const admin = document.getElementById('admin');
const rows = document.getElementById('rows');
const empty = document.getElementById('empty');
const search = document.getElementById('search');
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modalTitle');
const form = document.getElementById('petForm');
const formError = document.getElementById('formError');
const nameInput = document.getElementById('name');
const speciesInput = document.getElementById('species');
const breedInput = document.getElementById('breed');
const ageInput = document.getElementById('age');

const petsRef = collection(db, 'pets');
let pets = [];
let editingId = null;

function render() {
  const query = search.value.trim().toLowerCase();
  const list = pets.filter((pet) =>
    [pet.name, pet.species, pet.breed, String(pet.age)]
      .some((value) => String(value || '').toLowerCase().includes(query))
  );

  rows.replaceChildren();
  empty.classList.toggle('hidden', list.length > 0);

  for (const pet of list) {
    const tr = document.createElement('tr');
    tr.className = 'border-b border-primary/15';

    for (const value of [pet.name, pet.species, pet.breed, pet.age]) {
      const td = document.createElement('td');
      td.className = 'px-6 py-3';
      td.textContent = value ?? '';
      tr.appendChild(td);
    }

    const actions = document.createElement('td');
    actions.className = 'px-6 py-3 text-right space-x-2';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.textContent = 'Изменить';
    editBtn.className = 'rounded-lg border border-primary/40 px-3 py-1.5 font-bold cursor-pointer';
    editBtn.addEventListener('click', () => openModal(pet));

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.textContent = 'Удалить';
    deleteBtn.className = 'rounded-lg border border-danger/50 text-danger px-3 py-1.5 font-bold cursor-pointer';
    deleteBtn.addEventListener('click', async () => {
      if (confirm('Удалить запись?')) {
        await deleteDoc(doc(db, 'pets', pet.id));
      }
    });

    actions.append(editBtn, deleteBtn);
    tr.appendChild(actions);
    rows.appendChild(tr);
  }
}

function openModal(pet = null) {
  editingId = pet ? pet.id : null;
  modalTitle.textContent = pet ? 'Изменить запись' : 'Добавить запись';
  nameInput.value = pet ? pet.name || '' : '';
  speciesInput.value = pet ? pet.species || '' : '';
  breedInput.value = pet ? pet.breed || '' : '';
  ageInput.value = pet ? pet.age ?? '' : '';
  formError.classList.add('hidden');
  modal.classList.remove('hidden');
}

function closeModal() {
  modal.classList.add('hidden');
  editingId = null;
}

search.addEventListener('input', render);
document.getElementById('add').addEventListener('click', () => openModal());
document.getElementById('cancel').addEventListener('click', closeModal);

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = {
    name: nameInput.value.trim(),
    species: speciesInput.value.trim(),
    breed: breedInput.value.trim(),
    age: Number(ageInput.value)
  };
  try {
    if (editingId) {
      await updateDoc(doc(db, 'pets', editingId), data);
    } else {
      await addDoc(petsRef, data);
    }
    closeModal();
  } catch (err) {
    formError.textContent = err.message;
    formError.classList.remove('hidden');
  }
});

document.getElementById('logout').addEventListener('click', async () => {
  await signOut(auth);
  window.location.href = '/';
});

let unsubscribe = null;

onAuthStateChanged(auth, async (user) => {
  const isAdmin = user ? (await getRole(user.uid)) === 'admin' : false;
  denied.classList.toggle('hidden', isAdmin);
  admin.classList.toggle('hidden', !isAdmin);
  if (isAdmin && !unsubscribe) {
    unsubscribe = onSnapshot(petsRef, (snapshot) => {
      pets = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      render();
    });
  }
  if (!isAdmin && unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }
});
