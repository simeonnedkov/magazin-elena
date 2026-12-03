const header = document.querySelector('.header');
const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.navigation');
const menuIcon = menu.querySelector('use');
header.classList.add('has-menu');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Затвори менюто' : 'Отвори менюто');
  menuIcon.setAttribute('href', open ? '#close' : '#menu');
  navigation.classList.toggle('is-open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
header.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const lightbox = document.querySelector('.lightbox');
if (typeof lightbox?.showModal === 'function') {
  const lightboxImage = lightbox.querySelector('img');
  const caption = lightbox.querySelector('figcaption');
  document.querySelectorAll('.gallery-photo').forEach((photo) => {
    photo.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const description = photo.querySelector('img').alt;
      lightboxImage.src = photo.href;
      lightboxImage.alt = description;
      caption.textContent = description;
      lightbox.showModal();
    });
  });
  lightbox.querySelector('button').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
  });
}

const inquiryMessages = {
  'ham-order': (quantity) => {
    const product = quantity === 1 ? '1 цял еленски бут' : quantity + ' цели еленски бута';
    return 'Здравейте! Искам да поръчам ' + product + '. Моля, потвърдете наличност и цена. Благодаря!';
  },
  'catering-inquiry': (quantity) => {
    const guests = quantity === 1 ? '1 гост' : quantity + ' гости';
    return 'Здравейте! Интересувам се от кетъринг за ' + guests + '. Моля, изпратете ми информация за възможните предложения и цени. Благодаря!';
  }
};

document.querySelectorAll('.order-dialog').forEach((orderDialog) => {
  if (typeof orderDialog.showModal !== 'function') return;
  const orderQuantity = orderDialog.querySelector('input[type="number"]');
  const orderMessage = orderDialog.querySelector('textarea');
  const orderCopy = orderDialog.querySelector('.button-copy');
  const orderStatus = orderDialog.querySelector('.order-status');

  function updateOrder() {
    const valid = orderQuantity.validity.valid && Number.isSafeInteger(orderQuantity.valueAsNumber);
    orderCopy.disabled = !valid;
    orderStatus.textContent = '';

    if (!valid) {
      orderMessage.value = '';
      orderStatus.textContent = 'Въведете цяло число, по-голямо от нула.';
      return;
    }

    orderMessage.value = inquiryMessages[orderDialog.id](orderQuantity.valueAsNumber);
  }

  document.querySelectorAll('.order-trigger[aria-controls="' + orderDialog.id + '"]').forEach((button) => {
    button.addEventListener('click', () => {
      updateOrder();
      orderDialog.showModal();
    });
  });
  orderQuantity.addEventListener('input', updateOrder);
  orderCopy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(orderMessage.value);
      orderStatus.textContent = 'Съобщението е копирано.';
    } catch {
      orderMessage.focus();
      orderMessage.select();

      if (document.execCommand('copy')) {
        orderCopy.focus();
        orderStatus.textContent = 'Съобщението е копирано.';
      } else {
        orderStatus.textContent = 'Текстът е маркиран. Използвайте командата за копиране на устройството.';
      }
    }
  });
});

const shopTabList = document.querySelector('.shop-tablist');
if (shopTabList) {
  const tabs = [...shopTabList.querySelectorAll('button')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
  const tabIndexForHash = (hash) => panels.findIndex((panel) => '#' + panel.id === hash);

  function selectShopTab(index) {
    tabs.forEach((tab, position) => {
      const selected = position === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[position].hidden = !selected;
    });
  }

  function openShopTab(index) {
    selectShopTab(index);
    const hash = '#' + panels[index].id;
    if (location.hash !== hash) history.pushState(null, '', hash);
  }

  shopTabList.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener('click', () => openShopTab(index));
    tab.addEventListener('keydown', (event) => {
      const destinations = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      };
      const next = destinations[event.key];
      if (!Number.isInteger(next)) return;
      event.preventDefault();
      openShopTab(next);
      tabs[next].focus();
    });
  });

  function selectTabFromLocation() {
    const index = tabIndexForHash(location.hash);
    if (index >= 0) {
      selectShopTab(index);
      panels[index].scrollIntoView();
    } else if (!location.hash) {
      selectShopTab(0);
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    const index = tabIndexForHash(link.hash);
    if (index < 0) return;
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      selectShopTab(index);
    });
  });

  selectShopTab(0);
  shopTabList.hidden = false;
  selectTabFromLocation();
  window.addEventListener('hashchange', selectTabFromLocation);
}
