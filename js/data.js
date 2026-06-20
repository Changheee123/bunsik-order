// ===== 분식집 주문 앱: 데이터 & 상태 관리 =====
// 서버 없이 localStorage로 로그인/장바구니/주문내역을 흉내냅니다.

const MENU = [
  // 떡볶이류
  { id: 'tb01', category: '떡볶이', name: '클래식 떡볶이', price: 4000, desc: '쫄면사리 없이, 정석 그대로의 매콤달콤', emoji: '🌶️', spicy: 2, badge: '베스트' },
  { id: 'tb02', category: '떡볶이', name: '로제 떡볶이', price: 5500, desc: '크림과 토마토소스가 만나 부드럽게', emoji: '🍅', spicy: 1, badge: '신메뉴' },
  { id: 'tb03', category: '떡볶이', name: '국물 떡볶이', price: 4500, desc: '어묵 국물 베이스로 깊고 칼칼하게', emoji: '🥘', spicy: 2 },
  { id: 'tb04', category: '떡볶이', name: '치즈 떡볶이', price: 5000, desc: '모짜렐라를 듬뿍 올린 단짠 조합', emoji: '🧀', spicy: 1 },
  // 튀김류
  { id: 'fr01', category: '튀김', name: '모듬 튀김 (5종)', price: 5000, desc: '오징어·고추·김말이·고구마·야채', emoji: '🍤', badge: '인기' },
  { id: 'fr02', category: '튀김', name: '김말이 튀김 (3개)', price: 3000, desc: '바삭한 당면 김말이', emoji: '🥢' },
  { id: 'fr03', category: '튀김', name: '오징어 튀김 (3개)', price: 4000, desc: '통오징어를 바삭하게', emoji: '🦑' },
  { id: 'fr04', category: '튀김', name: '고구마 튀김 (3개)', price: 3000, desc: '달큰한 고구마 튀김', emoji: '🍠' },
  // 분식류
  { id: 'sn01', category: '분식', name: '순대 (1인분)', price: 4500, desc: '간·허파 포함, 소금/막장 선택 가능', emoji: '🌭' },
  { id: 'sn02', category: '분식', name: '김밥 (기본)', price: 3500, desc: '단무지·우엉·계란·시금치 꽉 채운', emoji: '🍙', badge: '베스트' },
  { id: 'sn03', category: '분식', name: '참치김밥', price: 4500, desc: '고소한 참치마요 김밥', emoji: '🍙' },
  { id: 'sn04', category: '분식', name: '라면', price: 4000, desc: '신라면 베이스, 계란 추가 가능', emoji: '🍜' },
  { id: 'sn05', category: '분식', name: '쫄면', price: 5000, desc: '새콤달콤 매콤한 쫄면', emoji: '🥗' },
  // 음료/사이드
  { id: 'dr01', category: '음료', name: '사이다 (캔)', price: 1500, desc: '시원한 탄산', emoji: '🥤' },
  { id: 'dr02', category: '음료', name: '식혜', price: 2000, desc: '달콤한 전통 음료', emoji: '🍯' },
];

const CATEGORIES = ['전체', '떡볶이', '튀김', '분식', '음료'];

const STORAGE_KEYS = {
  USER: 'bunsik_user',
  CART: 'bunsik_cart',
  ORDERS: 'bunsik_orders',
};

// ---- 사용자(로그인) ----
const Auth = {
  getUser() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.USER));
    } catch (e) {
      return null;
    }
  },
  login(username) {
    const user = { username, loginAt: Date.now() };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    return user;
  },
  register(name, phone, username) {
    const user = { username, name, phone, loginAt: Date.now() };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    return user;
  },
  logout() {
    localStorage.removeItem(STORAGE_KEYS.USER);
  },
  requireLogin() {
    if (!this.getUser()) {
      window.location.href = 'index.html';
      return false;
    }
    return true;
  },
};

// ---- 장바구니 ----
const Cart = {
  get() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.CART)) || [];
    } catch (e) {
      return [];
    }
  },
  save(items) {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(items));
  },
  add(menuId) {
    const items = this.get();
    const existing = items.find((i) => i.id === menuId);
    if (existing) {
      existing.qty += 1;
    } else {
      items.push({ id: menuId, qty: 1 });
    }
    this.save(items);
    return items;
  },
  setQty(menuId, qty) {
    let items = this.get();
    if (qty <= 0) {
      items = items.filter((i) => i.id !== menuId);
    } else {
      const existing = items.find((i) => i.id === menuId);
      if (existing) existing.qty = qty;
    }
    this.save(items);
    return items;
  },
  remove(menuId) {
    const items = this.get().filter((i) => i.id !== menuId);
    this.save(items);
    return items;
  },
  clear() {
    localStorage.removeItem(STORAGE_KEYS.CART);
  },
  totalCount() {
    return this.get().reduce((sum, i) => sum + i.qty, 0);
  },
  totalPrice() {
    return this.get().reduce((sum, i) => {
      const menu = MENU.find((m) => m.id === i.id);
      return sum + (menu ? menu.price * i.qty : 0);
    }, 0);
  },
  detailed() {
    return this.get()
      .map((i) => {
        const menu = MENU.find((m) => m.id === i.id);
        if (!menu) return null;
        return { ...menu, qty: i.qty, subtotal: menu.price * i.qty };
      })
      .filter(Boolean);
  },
};

// ---- 주문 내역 ----
const Orders = {
  getAll() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS)) || [];
    } catch (e) {
      return [];
    }
  },
  create(items, totalPrice) {
    const orders = this.getAll();
    const order = {
      id: 'ORD' + Date.now(),
      items,
      totalPrice,
      status: '접수',
      createdAt: Date.now(),
    };
    orders.unshift(order);
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    return order;
  },
  getById(orderId) {
    return this.getAll().find((o) => o.id === orderId);
  },
  advanceStatus(orderId) {
    const orders = this.getAll();
    const order = orders.find((o) => o.id === orderId);
    if (!order) return null;
    const flow = ['접수', '조리중', '완료'];
    const idx = flow.indexOf(order.status);
    if (idx < flow.length - 1) {
      order.status = flow[idx + 1];
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    }
    return order;
  },
};

function formatPrice(n) {
  return n.toLocaleString('ko-KR') + '원';
}
