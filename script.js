
function toggleDark() {
    document.body.classList.toggle('dark-mode');
    const btn = document.getElementById('darkModeBtn');
    if (document.body.classList.contains('dark-mode')) {
        btn.textContent = '☀️';
        localStorage.setItem('theme', 'dark');
    } else {
        btn.textContent = '🌙';
        localStorage.setItem('theme', 'light');
    }
}

window.onload = function () {

    const savedTheme = localStorage.getItem('theme');
    const btn = document.getElementById('darkModeBtn');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        btn.textContent = '☀️';
    } else {
        btn.textContent = '🌙';
    }


    const links = document.querySelectorAll('nav ul li a');
    links.forEach(link => {
        if (link.href === window.location.href) {
            link.classList.add('active');
        }
    });

    updateCartCount();
    updateFavCount();


    document.querySelectorAll('.fav_btn').forEach(btn => {
        const bookId = btn.getAttribute('data-id');
        const favs = JSON.parse(localStorage.getItem('favorites') || '[]');
        if (favs.includes(bookId)) {
            btn.classList.add('active');
        }
        btn.addEventListener('click', () => toggleFav(btn, bookId));
    });
}


let lastScroll = 0;
const nav = document.querySelector('nav');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    if (currentScroll > lastScroll && currentScroll > 100) {
        nav.style.top = '-100px';
    } else {
        nav.style.top = '0';
    }
    lastScroll = currentScroll;

    const backBtn = document.getElementById('backToTop');
    if (backBtn) {
        backBtn.style.display = currentScroll > 300 ? 'flex' : 'none';
    }
});

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}


function toggleSearch() {
    const searchBox = document.getElementById('searchBox');
    searchBox.classList.toggle('active');
    if (searchBox.classList.contains('active')) {
        searchBox.querySelector('input').focus();
    }
}

function doSearch(event) {
    if (event.key === 'Enter') {
        const query = event.target.value.toLowerCase();
        const cards = document.querySelectorAll('.featured_book_card, .arrivals_card');
        cards.forEach(card => {
            const text = card.innerText.toLowerCase();
            card.style.display = text.includes(query) ? 'block' : 'none';
        });
    }
}


function addToCart(bookName) {
    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    cart.push(bookName);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();

    const cartIcon = document.getElementById('cartIcon');
    cartIcon.classList.add('bounce');
    setTimeout(() => cartIcon.classList.remove('bounce'), 400);
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const badge = document.getElementById('cartCount');
    if (badge) {
        badge.textContent = cart.length;
        badge.style.display = cart.length > 0 ? 'flex' : 'none';
    }
}

function toggleFav(btn, bookId) {
    let favs = JSON.parse(localStorage.getItem('favorites') || '[]');
    if (favs.includes(bookId)) {
        favs = favs.filter(id => id !== bookId);
        btn.classList.remove('active');
    } else {
        favs.push(bookId);
        btn.classList.add('active');
    }
    localStorage.setItem('favorites', JSON.stringify(favs));
    updateFavCount();
}

function updateFavCount() {
    const favs = JSON.parse(localStorage.getItem('favorites') || '[]');
    const badge = document.getElementById('favCount');
    if (badge) {
        badge.textContent = favs.length;
        badge.style.display = favs.length > 0 ? 'flex' : 'none';
    }
}
document.querySelectorAll('.qty_btn').forEach(btn => {
    btn.addEventListener('click', function () {
        const qty = this.parentElement.querySelector('.qty');
        let count = parseInt(qty.textContent);

        if (this.textContent === '+') {
            count++;
        } else {
            if (count > 1) count--;
        }

        qty.textContent = count;
    });
});

document.querySelectorAll('.fav_icon').forEach(icon => {
    icon.addEventListener('click', function () {
        this.classList.toggle('active');
    });
});

let payMethod = 'card';

function selectPay(el, method) {
    payMethod = method;
    document.querySelectorAll('.pay-option').forEach(o => o.classList.remove('selected'));
    el.classList.add('selected');

    document.getElementById('cardFields').classList.remove('show');
    document.getElementById('walletFields').classList.remove('show');
    document.getElementById('cashNote').style.display = 'none';

    if (method === 'card') document.getElementById('cardFields').classList.add('show');
    else if (method === 'wallet') document.getElementById('walletFields').classList.add('show');
    else document.getElementById('cashNote').style.display = 'block';
}

function validateCheckout() {
    let valid = true;
    const required = [
        { id: 'fname', grp: 'grp-fname' },
        { id: 'lname', grp: 'grp-lname' },
        { id: 'email', grp: 'grp-email' },
        { id: 'phone', grp: 'grp-phone' },
        { id: 'address', grp: 'grp-address' },
        { id: 'city', grp: 'grp-city' },
        { id: 'gov', grp: 'grp-gov' },
    ];
    required.forEach(f => {
        const el = document.getElementById(f.id);
        const grp = document.getElementById(f.grp);
        if (!el || !grp) return;
        if (!el.value.trim()) {
            grp.classList.add('error');
            valid = false;
        } else {
            grp.classList.remove('error');
        }
    });
    const email = document.getElementById('email');
    if (email && email.value && !/\S+@\S+\.\S+/.test(email.value)) {
        document.getElementById('grp-email').classList.add('error');
        valid = false;
    }
    if (payMethod === 'card') {
        ['cardname', 'cardnum', 'expiry', 'cvv'].forEach(id => {
            const el = document.getElementById(id);
            const grp = document.getElementById('grp-' + id);
            if (!el || !grp) return;
            if (!el.value.trim()) { grp.classList.add('error'); valid = false; }
            else grp.classList.remove('error');
        });
    }
    if (payMethod === 'wallet') {
        const w = document.getElementById('walletNum');
        const grp = document.getElementById('grp-wallet');
        if (w && grp && !w.value.trim()) { grp.classList.add('error'); valid = false; }
        else if (grp) grp.classList.remove('error');
    }
    return valid;
}

function placeOrder() {
    if (!validateCheckout()) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
    }
    document.getElementById('successOverlay').classList.add('show');
}

document.addEventListener('DOMContentLoaded', function () {
    const cardnum = document.getElementById('cardnum');
    if (cardnum) {
        cardnum.addEventListener('input', function () {
            let v = this.value.replace(/\D/g, '').substring(0, 16);
            this.value = v.replace(/(.{4})/g, '$1 ').trim();
        });
    }
    const expiry = document.getElementById('expiry');
    if (expiry) {
        expiry.addEventListener('input', function () {
            let v = this.value.replace(/\D/g, '').substring(0, 4);
            if (v.length >= 3) v = v.substring(0, 2) + ' / ' + v.substring(2);
            this.value = v;
        });
    }
});
