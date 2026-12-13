const products = [
  {
    id: 1,
    fa: "توت ساختارمند",
    name: "The Sculpted Tote",
    cat: "کیف دستی",
    color: "قهوه‌ای شکلاتی",
    img: "hero.jpg",
    price: 2890000,
    stock: 7,
  },
  {
    id: 2,
    fa: "کیف دوشی نرم",
    name: "Soft Form Shoulder",
    cat: "کیف دوشی",
    color: "کرم",
    img: "shoulder.jpg",
    price: 2190000,
    stock: 5,
  },
  {
    id: 3,
    fa: "کیف شب شماره ۴",
    name: "Evening No. 04",
    cat: "مجلسی",
    color: "مشکی",
    img: "evening.jpg",
    price: 3490000,
    stock: 3,
  },
  {
    id: 4,
    fa: "کیف روزمره آرشیو",
    name: "Everyday Archive",
    cat: "روزمره",
    color: "عسلی",
    img: "daily.jpg",
    price: 1790000,
    stock: 9,
  },
];
const $ = (s) => document.querySelector(s),
  panel = $("#panel"),
  modal = $("dialog");
const num = (n) => n.toLocaleString("fa-IR"),
  price = (n) => num(n) + " تومان";
function load(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(data)) return data;
  } catch {}
  return [];
}
const saved = load("hastiSaved"),
  basket = load("hastiLuxBasket");
for (const p of products) {
  const q = basket.find((item) => item?.id === p.id)?.q;
  p.q = Number.isInteger(q) ? Math.max(0, Math.min(q, p.stock)) : 0;
  p.saved = saved.includes(p.id);
}
const cart = () => products.filter((p) => p.q),
  total = () => price(products.reduce((n, p) => n + p.q * p.price, 0));
function sync() {
  $("#count").textContent = num(products.reduce((n, p) => n + p.q, 0));
  $("button[data-action=saved]").style.color = products.some((p) => p.saved)
    ? "#a85b32"
    : "";
  try {
    localStorage.setItem(
      "hastiSaved",
      JSON.stringify(products.filter((p) => p.saved).map((p) => p.id)),
    );
    localStorage.setItem(
      "hastiLuxBasket",
      JSON.stringify(cart().map(({ id, q }) => ({ id, q }))),
    );
  } catch {}
}
const categories = ["همه", ...new Set(products.map((p) => p.cat))];
function render(i = 0) {
  $("#filters").innerHTML = categories
    .map(
      (cat, j) =>
        `<button data-action="filter" data-id="${j}" aria-pressed="${i === j}">${cat}</button>`,
    )
    .join("");
  $("#grid").innerHTML = products
    .filter((p) => !i || p.cat === categories[i])
    .map(
      (p) =>
        `<article><button class="open" data-action="detail" data-id="${p.id}"><img src="${p.img}" alt="${p.color}"><b>${p.fa}</b><small>${price(p.price)}</small></button><button class="fav" aria-label="ذخیره ${p.fa}" data-action="favorite" data-id="${p.id}" aria-pressed="${p.saved}"><svg><use href="#heart"/></svg></button></article>`,
    )
    .join("");
}
function show(title, html) {
  $("#title").textContent = title;
  panel.innerHTML = html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
const favorite = (p) =>
  `<button class="secondary" data-action="favorite" data-id="${p.id}">${p.saved ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}</button>`;
function detail(p) {
  show(
    p.fa,
    `<img class="detail" src="${p.img}" alt="${p.color}"><p>${p.name}<br>${p.cat} · ${p.color}<br><b>${price(p.price)}</b></p><button class="primary" data-id="${p.id}" data-action="${p.q >= p.stock ? "cart" : "plus"}">${!p.stock ? "ناموجود" : p.q >= p.stock ? "مشاهده سبد خرید" : "افزودن به سبد خرید"}</button>${favorite(p)}`,
  );
}
function rows(items, mode) {
  return items
    .map(
      (p) =>
        `<div class="row"><img src="${p.img}" alt="${p.color}"><div><button data-action="detail" data-id="${p.id}">${p.fa}</button><br><small>${price(p.price)}</small>${mode === "cart" ? `<div class="qty"><button data-id="${p.id}" data-action="plus" aria-label="افزایش" ${p.q >= p.stock ? "disabled" : ""}>+</button>${num(p.q)}<button data-id="${p.id}" data-action="minus" aria-label="کاهش یا حذف">−</button></div>` : mode === "saved" ? favorite(p) : ""}</div></div>`,
    )
    .join("");
}
function openCart() {
  show(
    "سبد خرید",
    cart().length
      ? rows(cart(), "cart") +
          `<p>جمع کالاها: <b>${total()}</b></p><button class="primary" data-action="order">ادامه سفارش در اینستاگرام</button><button class="secondary" data-action="close">ادامه خرید</button>`
      : '<p>سبد خرید شما خالی است.</p><a href="#collection" class="primary">مشاهده کالکشن</a>',
  );
}
function order() {
  show(
    "درخواست سفارش",
    `<p>متن زیر را کپی کنید و در دایرکت اینستاگرام هستی بفرستید. قیمت، موجودی و هزینه ارسال در پیام تأیید می‌شوند. این مرحله به‌تنهایی سفارش را ثبت نمی‌کند.</p><textarea readonly rows="6" aria-label="متن سفارش"></textarea><button class="primary" data-action="copy">کپی متن سفارش</button>${$(".instagram").outerHTML}`,
  );
  $("textarea").value = [
    "سلام، برای سفارش این محصولات پیام می‌دهم:",
    ...cart().map((p) => `${p.fa} (${p.color}) × ${num(p.q)}`),
    "جمع کالاها: " + total(),
  ].join("\n");
}
const normalize = (s) =>
  s
    .toLowerCase()
    .replaceAll("ي", "ی")
    .replaceAll("ك", "ک")
    .replace(/[\s‌]/g, "");
function search() {
  show(
    "جستجوی محصولات",
    '<input type="search" placeholder="نام، دسته یا رنگ کیف" aria-label="جستجو"><div id="results"></div>',
  );
  const input = $("input");
  input.focus();
  input.oninput = () => {
    $("#results").innerHTML =
      rows(
        products.filter((p) =>
          normalize([p.fa, p.name, p.cat, p.color].join(" ")).includes(
            normalize(input.value),
          ),
        ),
      ) || "<p>محصولی پیدا نشد.</p>";
  };
  input.oninput();
}
function favorites() {
  show(
    "علاقه‌مندی‌ها",
    rows(
      products.filter((p) => p.saved),
      "saved",
    ) || "<p>هنوز کیفی ذخیره نکرده‌اید.</p>",
  );
}
let slide = 0;
function move(step) {
  slide = (slide + step + products.length) % products.length;
  const p = products[slide];
  $("#cover").src = p.img;
  $("#cover").alt = p.fa + " " + p.color;
  $("#edition").textContent = slide ? p.name.toUpperCase() : "HASTI COLLECTION";
  $("#caption").textContent = slide
    ? p.fa + " · " + p.color
    : "کیف‌هایی برای زنانی که سبک خود را می‌سازند.";
  $("#number").textContent = "0" + (slide + 1);
  $(".track div").style.transform = `translateX(${slide * 100}%)`;
}
modal.onclick = (e) => {
  if (
    e.target.closest("a") ||
    (e.target === modal && e.clientX < modal.getBoundingClientRect().left)
  )
    modal.close();
};
document.addEventListener("click", async (e) => {
  const button = e.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset,
    p = products.find((x) => x.id === Number(id));
  switch (action) {
    case "menu":
      show("منو", $("header nav").outerHTML);
      break;
    case "close":
      modal.close();
      break;
    case "next":
      move(1);
      break;
    case "prev":
      move(-1);
      break;
    case "filter":
      render(Number(id));
      break;
    case "search":
      search();
      break;
    case "detail":
      detail(p);
      break;
    case "saved":
      favorites();
      break;
    case "favorite":
      p.saved = !p.saved;
      sync();
      $(`.fav[data-id="${id}"]`)?.setAttribute("aria-pressed", p.saved);
      if (modal.open) {
        if ($(".detail")) detail(p);
        else favorites();
      }
      break;
    case "plus":
    case "minus":
      p.q = Math.max(0, Math.min(p.stock, p.q + (action === "plus" ? 1 : -1)));
      sync();
      openCart();
      break;
    case "cart":
      openCart();
      break;
    case "order":
      order();
      break;
    case "copy":
      const text = $("textarea");
      text.select();
      try {
        await navigator.clipboard.writeText(text.value);
        button.textContent = "متن سفارش کپی شد";
      } catch {
        button.textContent = "متن انتخاب شده را دستی کپی کنید";
      }
      break;
  }
});
render();
sync();
