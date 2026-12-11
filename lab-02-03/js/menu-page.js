// The menu page: draw the dishes from data, and keep the cart panel in step.
import { fetchMenu } from './api.js';
import { addItem, setQuantity, subtotal, itemCount, formatNaira } from './cart.js';
import { loadCart, saveCart } from './storage.js';

let cart = loadCart();
let menu = []; // filled in by loadMenu()

// Build one <li> card for a dish. We create elements instead of writing an
// HTML string, so a dish name can never inject HTML into the page.
function dishCard(dish) {
  const li = document.createElement('li');
  const article = document.createElement('article');
  article.className = 'dish';

  if (dish.image) {
    const img = document.createElement('img');
    img.src = dish.image;
    img.alt = dish.name;
    img.width = 400;
    img.height = 300;
    article.append(img);
  }

  const title = document.createElement('h4');
  title.textContent = dish.name;

  const price = document.createElement('p');
  price.className = 'price';
  price.textContent = formatNaira(dish.price);

  const about = document.createElement('p');
  about.textContent = dish.description;

  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.id = dish.id;               // <button data-id="jollof">
  if (dish.available) {
    button.textContent = 'Add';
    button.setAttribute('aria-label', `Add ${dish.name} to your order`);
  } else {
    button.textContent = 'Sold out today';
    button.disabled = true;
  }

  article.append(title);
  if (dish.description) article.append(about);
  article.append(price, button);
  li.append(article);
  return li;
}

function renderMenu() {
  for (const category of ['mains', 'sides', 'drinks']) {
    const list = document.querySelector(`#menu-${category}`);
    const dishes = menu.filter((d) => d.category === category);
    list.replaceChildren(...dishes.map(dishCard));
  }
}

function renderCart() {
  const lines = document.querySelector('#cart-lines');
  lines.replaceChildren(
    ...cart.map((line) => {
      const li = document.createElement('li');
      li.innerHTML = `
        <span class="line-name"></span>
        <span class="qty">
          <button type="button" data-action="minus" aria-label="One less">−</button>
          <span class="qty-value"></span>
          <button type="button" data-action="plus" aria-label="One more">+</button>
        </span>
        <span class="line-price"></span>`;
      li.dataset.id = line.id;
      // Text from data goes in with textContent, never innerHTML.
      li.querySelector('.line-name').textContent = line.name;
      li.querySelector('.qty-value').textContent = line.quantity;
      li.querySelector('.line-price').textContent = formatNaira(line.price * line.quantity);
      return li;
    }),
  );
  document.querySelector('#cart-subtotal').textContent = formatNaira(subtotal(cart));
  document.querySelector('#cart-empty').hidden = cart.length > 0;
  document.querySelector('#checkout-link').hidden = cart.length === 0;
}

function update(newCart, message) {
  cart = newCart;
  saveCart(cart);
  renderCart();
  document.querySelector('#cart-status').textContent =
    `${message}. ${itemCount(cart)} items, ${formatNaira(subtotal(cart))}.`;
}

// One listener on the whole menu handles every "Add" button (event delegation).
document.querySelector('main').addEventListener('click', (event) => {
  const add = event.target.closest('button[data-id]');
  if (add) {
    const dish = menu.find((d) => d.id === add.dataset.id);
    update(addItem(cart, dish), `Added ${dish.name}`);
    return;
  }
  const change = event.target.closest('button[data-action]');
  if (change) {
    const id = change.closest('li').dataset.id;
    const line = cart.find((l) => l.id === id);
    const quantity = line.quantity + (change.dataset.action === 'plus' ? 1 : -1);
    update(setQuantity(cart, id, quantity), `${line.name}: ${Math.max(quantity, 0)}`);
  }
});

// Show "Loading…", then the menu, or a clear error with a Try again button.
async function loadMenu() {
  const status = document.querySelector('#menu-status');
  status.hidden = false;
  status.textContent = 'Loading the menu…';
  try {
    menu = await fetchMenu();
    status.hidden = true;
    renderMenu();
  } catch (error) {
    console.error(error);
    status.textContent = 'We couldn\'t load the menu. Check your connection. ';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = 'Try again';
    retry.addEventListener('click', loadMenu);
    status.append(retry);
  }
}

renderCart();   // the cart is saved locally, so show it straight away
loadMenu();
