"use strict";
const max = 10;
const expensesListEl = document.getElementById("expenses-list");
const expensesSection = document.querySelector(".expenses-section");
const totalIncomeEl = document.getElementById("total-income");
const totalExpensesEl = document.getElementById("total-expenses");
const currentBalanceEl = document.getElementById("balance");
const descriptionEl = document.getElementById("description");
const amountEl = document.getElementById("amount");
const categoryEl = document.getElementById("category");
const addBtnEl = document.querySelector(".add-btn");
const deleteBtnEl = document.querySelector(".btn-delete");
const formEl = document.getElementById("expense-form");
const typeSelector = 'input[name="type"]:checked';
const categoryFilterEl = document.querySelector(".filter-category");
const typeFilterEl = document.querySelector(".filter-type");
const searchFieldEl = document.getElementById("search-input");
function updateForm() {
  descriptionEl.value = "";
  amountEl.value = "";
  categoryEl.value = "";
}
function updateBalances() {
  currentBalanceEl.textContent = `$${currentAccount.calcTotalBalance()}`;
  totalIncomeEl.textContent = `$${currentAccount.calcTotalIncome()}`;
  totalExpensesEl.textContent = `$${currentAccount.calcTotalExpenses()}`;
}
function updateTransactionsTable(e) {
  const target = e.target;

  if (!target.classList.contains("filter")) return;
  if (e.target.classList.contains("filter-type")) {
    loadMovementsByType(target.value);
  } else if (e.target.classList.contains("filter-category")) {
    loadMovementsByCategory(target.value);
  }
}
function storeMovementsToLocalStorage() {
  const movementsPlain = currentAccount.movements.map((mov) => ({
    description: mov.description,
    amount: mov.amount,
    category: mov.category,
    type: mov.type,
    movementId: mov.movementId,
  }));
  localStorage.setItem("movements", JSON.stringify(movementsPlain));
}
function loadMovementsFromLocalStorage() {
  const movementsData = JSON.parse(localStorage.getItem("movements")) || [];
  const movements = movementsData.map((movData) => {
    const mov = new movement(
      movData.description,
      +movData.amount,
      movData.category,
      movData.type
    );
    mov.movementId = movData.movementId;
    return mov;
  });
  currentAccount.movements = movements;
}
function addNewMovement(e) {
  e.preventDefault();
  const description = descriptionEl.value;
  const amount = +amountEl.value;
  const category = categoryEl.value;
  const type = document.querySelector(typeSelector).value;
  if (+amount > currentAccount.calcTotalBalance() && type == "expense") {
    alert("you don't have enough money");
  } else {
    const mov = new movement(description, amount, category, type);
    currentAccount.addMovement(mov);
    storeMovementsToLocalStorage();
    updateBalances();
    loadAllMovements();
    emptyFilterFields();
  }
  updateForm();
}
function filterMovementsBySearch(text, movements = currentAccount.movements) {
  const filteredMovements = movements.filter((mov) =>
    mov.description.toLowerCase().includes(text.toLowerCase())
  );
  return filteredMovements;
}
function emptyFilterFields(notToClear = "") {
  if (notToClear == "") {
    categoryFilterEl.value = "all categories";
    typeFilterEl.value = "all types";
    searchFieldEl.value = "";
  } else if (notToClear == "search") {
    categoryFilterEl.value = "all categories";
    typeFilterEl.value = "all types";
  } else if (notToClear == "type") {
    categoryFilterEl.value = "all categories";
    searchFieldEl.value = "";
  } else {
    typeFilterEl.value = "all types";
    searchFieldEl.value = "";
  }
}
function deleteMovement(e) {
  e.preventDefault();
  const target = e.target;
  if (!target.classList.contains("btn-delete")) return;
  const movementId = target.closest(".expense-item").dataset.movementId;
  currentAccount.removeMovement(movementId);
  storeMovementsToLocalStorage();
  updateBalances();
  emptyFilterFields();

  loadAllMovements();
}
function createEmtpyMessage(empty) {
  if (empty) {
    return `
      <div class="empty-state">
        <div>📊</div>
        <p>No transactions yet. Add your first transaction above!</p>
      </div>
    `;
  } else {
    return `
      <div class="empty-state">
        <p>There's No transactions with this details . </p>
      </div>
    `;
  }
}
function loadAllMovements() {
  if (currentAccount.movements.length === 0) {
    expensesListEl.innerHTML = createEmtpyMessage();
  } else {
    expensesListEl.innerHTML = ``;
    displayMovements(currentAccount.movements);
  }
}
function filterMovementsByCategory(
  category,
  movements = currentAccount.movements
) {
  if (category === "all categories") {
    return movements;
  } else {
    const filteredMovements = movements.filter((movement) => {
      if (movement.category == category) {
        return movement;
      }
    });
    return filteredMovements;
  }
}
function createExpenseHTML(movement) {
  return `
      <div class="expense-type ${movement.type}"></div>
      <div class="expense-details">
        <span class="expense-description">${movement.description}</span>
        <span class="expense-category">${movement.category}</span>
      </div>
      <span class="expense-amount ${movement.type}">
        $${movement.amount.toFixed(2)}
      </span>
       <button class="btn-delete">❌</button>
    `;
}
function filterMovements(e) {
  e.preventDefault();
  const target = e.target;
  const category = categoryFilterEl.value;
  const type = typeFilterEl.value;
  const search = searchFieldEl.value;
  let filteredMovements = filterMovementsByCategory(category);
  filteredMovements = filterMovementsByType(type, filteredMovements);
  filteredMovements = filterMovementsBySearch(search, filteredMovements);
  displayMovements(filteredMovements);
}
function filterMovementsByType(type, movements = currentAccount.movements) {
  if (type == "all types") {
    return movements;
  } else {
    const filteredMovements = movements.filter((movement) => {
      if (movement.type == type) {
        return movement;
      }
    });
    return filteredMovements;
  }
}
function displayMovements(movements) {
  if (currentAccount.movements.length == 0) {
    expensesListEl.innerHTML = createEmtpyMessage(true);
    return;
  } else if (movements.length == 0) {
    expensesListEl.innerHTML = createEmtpyMessage(false);
  } else {
    expensesListEl.innerHTML = ``;
    movements.forEach((movement) => {
      const div = document.createElement("div");
      div.classList.add("expense-item");
      div.dataset.movementId = movement.movementId;
      div.innerHTML = createExpenseHTML(movement);
      expensesListEl.appendChild(div);
    });
  }
}
class movement {
  #description;
  #amount;
  #category;
  #type;
  #movementId;
  constructor(description, amount, category, type) {
    this.#description = description;
    this.#amount = amount;
    this.#category = category;
    this.#type = type;
  }
  get amount() {
    return this.#amount;
  }
  set movementId(movId) {
    this.#movementId = movId;
  }
  get movementId() {
    return this.#movementId;
  }
  get description() {
    return this.#description;
  }
  get category() {
    return this.#category;
  }
  get type() {
    return this.#type;
  }
}
class account {
  #name;
  #id;
  #city;
  #phoneNumber;

  movements = [];
  constructor(name, id, city, phoneNumber) {
    this.#name = name;
    this.#id = id;
    this.#city = city;
    this.#phoneNumber = phoneNumber;
  }
  printDetails() {
    console.log(`
      **************************************
      account id: ${this.#id}
      account name: ${this.name}
      account city: ${this.city}
      account phone number: ${this.phoneNumber}
      **************************************`);
  }
  get id() {
    return this.#id;
  }
  get name() {
    return this.#name;
  }
  get city() {
    return this.#city;
  }
  get phoneNumber() {
    return this.#phoneNumber;
  }
  calcTotalBalance() {
    return this.movements.reduce((acc, mov) => {
      if (mov.type === "expense") return acc - mov.amount;
      else if (mov.type === "income") return acc + mov.amount;
    }, 0);
  }
  calcTotalExpenses() {
    return this.movements.reduce((acc, mov) => {
      if (mov.type === "expense") return acc + mov.amount;
      else return acc;
    }, 0);
  }
  calcTotalIncome() {
    return this.movements.reduce((acc, mov) => {
      if (mov.type === "income") return acc + mov.amount;
      else return acc;
    }, 0);
  }
  addMovement(mov) {
    let randomNum;
    do {
      randomNum = Math.random() * max;
    } while (this.movements.find((mov) => mov.movementId === randomNum));
    mov.movementId = randomNum;
    this.movements.push(mov);
  }
  removeMovement(movementId) {
    const index = this.movements.findIndex(
      (mov) => mov.movementId == movementId
    );
    if (index != -1) this.movements.splice(index, 1);
  }
  printMovements() {
    this.movements.forEach((mov, i) => {
      console.log(`${i + 1}. ${mov.description} - ${mov.amount} (${mov.type})`);
    });
  }
}
function start() {
  loadMovementsFromLocalStorage();
  loadAllMovements();
  updateBalances();
}
const currentAccount = new account("abood", 20, "nablus", "059982190");

formEl.addEventListener("submit", addNewMovement);
expensesSection.addEventListener("change", filterMovements);
searchFieldEl.addEventListener("input", filterMovements);
expensesSection.addEventListener("click", deleteMovement);

////////////////////

start();
