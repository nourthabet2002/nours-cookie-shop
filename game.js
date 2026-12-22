(() => {
  'use strict';
  const STORAGE_KEY = 'nours-cookie-shop-tycoon-v1';
  const STARTING_CASH = 100;
  const DAYS = 30;
  const VARIETIES = { classic: { name: 'Classic chocolate chip', cost: 0.40, price: 2 }, oatmeal: { name: 'Oatmeal raisin', cost: 0.32, price: 1.8 }, double: { name: 'Double chocolate', cost: 0.55, price: 2.5 }, berry: { name: 'Berry sugar cookie', cost: 0.46, price: 2.2 }, matcha: { name: 'Matcha', cost: 0.50, price: 2.4 } };
  const $ = (id) => document.getElementById(id);
  const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  const whole = (value) => new Intl.NumberFormat('en-US').format(value);
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function newGame() { return { day: 1, cash: STARTING_CASH, baked: 0, sold: 0, profit: 0, history: [], lastResult: null }; }
  function loadGame() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Number.isInteger(saved.day) && saved.day >= 1 && saved.day <= DAYS + 1 && Array.isArray(saved.history)) return saved;
    } catch (_) { /* A damaged or unavailable save starts a fresh shop. */ }
    return newGame();
  }
  let game = loadGame();
  const form = $('dayForm');
  const bakeInput = $('bakeInput');
  const varietyInput = $('varietyInput');
  const bakeRange = $('bakeRange');
  const priceInput = $('priceInput');
  const adInput = $('adInput');
  const adRange = $('adRange');
  const resetDialog = $('resetDialog');
  const gameOverDialog = $('gameOverDialog');
  let customerTimers = [];

  function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(game)); } catch (_) { /* Play remains available if local storage is disabled. */ } }
  function updateForecast() {
    const bake = clamp(Math.round(Number(bakeInput.value) || 0), 0, 1000);
    const ads = clamp(Math.round(Number(adInput.value) || 0), 0, 1000);
    const variety = VARIETIES[varietyInput.value] || VARIETIES.classic;
    const cost = bake * variety.cost + ads;
    $('varietyHint').textContent = `${money(variety.cost)} cost · ${money(variety.price)} suggested price`;
    $('forecastText').textContent = `Baking will cost ${money(bake * variety.cost)} · Advertising ${money(ads)}`;
    $('forecastTotal').textContent = money(cost);
    $('bakeRangeCaption').textContent = `${whole(bake)} cookies`;
    $('adRangeCaption').textContent = ads === 0 ? 'No advertising' : ads <= 15 ? 'A little nudge' : ads <= 40 ? 'Getting the word out' : 'Big buzz today';
    bakeRange.value = String(clamp(bake, Number(bakeRange.min), Number(bakeRange.max)));
    adRange.value = String(clamp(ads, Number(adRange.min), Number(adRange.max)));
    $('runDayButton').disabled = game.day > DAYS || cost > game.cash + 0.0001;
    $('formFootnote').textContent = game.day > DAYS ? 'Your 30 day shop is complete.' : cost > game.cash + 0.0001 ? `You need ${money(cost - game.cash)} more to make this plan work.` : 'Your customers are starting to wake up.';
  }
  function updateResult() {
    const result = game.lastResult;
    $('resultEmpty').classList.toggle('hidden', Boolean(result));
    $('resultContent').classList.toggle('hidden', !result);
    if (!result) return;
    $('resultEyebrow').textContent = 'TODAY AT A GLANCE';
    $('resultHeading').textContent = result.profit >= 0 ? 'A sweet day’s work' : 'A little shop lesson';
    $('resultDay').textContent = `DAY ${result.day}`;
    $('rSold').textContent = whole(result.sold);
    $('rRevenue').textContent = money(result.revenue);
    $('rExpenses').textContent = money(result.expenses);
    $('rProfit').textContent = money(result.profit);
    $('rProfit').className = result.profit >= 0 ? 'profit-positive' : 'profit-negative';
    $('rCash').textContent = money(result.cash);
    const leftovers = result.baked === 0 ? 'No cookies were baked today.' : result.sold === result.baked ? 'Every last cookie found a home!' : `${whole(result.baked - result.sold)} left on the cooling rack.`;
    $('resultMessage').textContent = `${result.variety || 'Classic chocolate chip'} · ${leftovers}`;
  }
  function updateHistory() {
    $('historyCount').textContent = `${game.history.length} ${game.history.length === 1 ? 'DAY' : 'DAYS'}`;
    const body = $('historyBody');
    if (!game.history.length) { body.innerHTML = '<tr class="empty-row"><td colspan="5">A fresh page. Let\'s fill it with cookies.</td></tr>'; return; }
    body.innerHTML = game.history.slice().reverse().map((r) => `<tr><td>${String(r.day).padStart(2, '0')}</td><td>${whole(r.baked)}</td><td>${whole(r.sold)}</td><td>${money(r.revenue)}</td><td class="${r.profit < 0 ? 'profit-negative' : 'profit-positive'}">${r.profit >= 0 ? '+' : ''}${money(r.profit)}</td></tr>`).join('');
  }
  function animateCustomers(result) {
    customerTimers.forEach(window.clearTimeout);
    customerTimers = [];
    const stage = $('customerStage');
    const row = $('customerRow');
    row.replaceChildren();
    stage.classList.remove('has-visitors');
    if (!result.sold) {
      $('customerStatus').textContent = 'No visitors today — try a little advertising';
      customerTimers.push(window.setTimeout(() => stage.classList.add('has-visitors'), 30));
      customerTimers.push(window.setTimeout(() => stage.classList.remove('has-visitors'), 2800));
      return;
    }
    // A regular usually leaves with about three cookies, so more sales bring a bigger crowd.
    const visitors = Math.ceil(result.sold / 3);
    const visible = Math.min(visitors, 8);
    const extra = visitors > visible ? ` and ${whole(visitors - visible)} more` : '';
    $('customerStatus').textContent = `${whole(visitors)} ${visitors === 1 ? 'neighbor stopped' : 'neighbors stopped'} by${extra} · ${whole(result.sold)} cookies sold`;
    const shirts = ['#7191a5', '#a57c9b', '#d39465', '#718b69', '#d27a70', '#7382a8', '#ba9a55', '#608f8b'];
    const hair = ['#604b42', '#b27645', '#493f3b', '#9a6144', '#625847', '#473d3a', '#ad8054', '#594746'];
    for (let i = 0; i < visible; i += 1) {
      const person = document.createElement('span');
      person.className = 'customer arriving';
      person.style.setProperty('--arrival-delay', `${i * 180}ms`);
      person.style.setProperty('--cookie-delay', `${660 + i * 180}ms`);
      person.style.setProperty('--leave-delay', `${1600 + i * 130}ms`);
      person.style.setProperty('--shirt-color', shirts[i % shirts.length]);
      person.style.setProperty('--hair-color', hair[i % hair.length]);
      person.setAttribute('aria-hidden', 'true');
      person.innerHTML = '<span class="customer-head"></span><span class="customer-body"></span><span class="customer-cookie">✦</span>';
      row.append(person);
      customerTimers.push(window.setTimeout(() => person.classList.add('buying'), 10));
      customerTimers.push(window.setTimeout(() => person.classList.add('leaving'), 10));
    }
    customerTimers.push(window.setTimeout(() => stage.classList.add('has-visitors'), 80));
    customerTimers.push(window.setTimeout(() => stage.classList.remove('has-visitors'), 3400));
  }
  function render() {
    const finished = game.day > DAYS;
    $('dayLabel').textContent = finished ? 'Shop complete!' : `Day ${game.day} of ${DAYS}`;
    $('progressFill').style.width = `${Math.min(game.day - 1, DAYS) / DAYS * 100}%`;
    $('cashValue').textContent = money(game.cash);
    $('cashCaption').textContent = game.cash < 0 ? 'Your till needs a little care' : game.history.length ? 'Ready for another day' : 'Your starting nest egg';
    $('bakedValue').textContent = whole(game.baked);
    $('soldValue').textContent = whole(game.sold);
    $('profitValue').textContent = money(game.profit);
    $('profitValue').className = game.profit >= 0 ? 'profit-positive' : 'profit-negative';
    $('runButtonText').textContent = finished ? 'Your 30 days are complete' : `Open up for day ${game.day}`;
    updateResult(); updateHistory(); updateForecast();
  }
  function syncNumberToRange(input, range) {
    input.value = range.value;
    updateForecast();
  }
  bakeInput.addEventListener('input', updateForecast);
  adInput.addEventListener('input', updateForecast);
  varietyInput.addEventListener('change', () => {
    const variety = VARIETIES[varietyInput.value] || VARIETIES.classic;
    priceInput.value = variety.price.toFixed(2);
    document.querySelectorAll('.price-presets button').forEach((button) => button.classList.toggle('selected', Number(button.dataset.price) === variety.price));
    updateForecast();
  });
  bakeRange.addEventListener('input', () => syncNumberToRange(bakeInput, bakeRange));
  adRange.addEventListener('input', () => syncNumberToRange(adInput, adRange));
  priceInput.addEventListener('input', () => document.querySelectorAll('.price-presets button').forEach((button) => button.classList.toggle('selected', Number(button.dataset.price) === Number(priceInput.value))));
  document.querySelectorAll('.price-presets button').forEach((button) => button.addEventListener('click', () => {
    priceInput.value = button.dataset.price;
    document.querySelectorAll('.price-presets button').forEach((item) => item.classList.toggle('selected', item === button));
  }));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (game.day > DAYS) return;
    const baked = clamp(Math.round(Number(bakeInput.value) || 0), 0, 1000);
    const variety = VARIETIES[varietyInput.value] || VARIETIES.classic;
    const price = clamp(Math.round((Number(priceInput.value) || variety.price) * 100) / 100, 0.25, 20);
    const advertising = clamp(Math.round(Number(adInput.value) || 0), 0, 1000);
    const expenses = baked * variety.cost + advertising;
    if (expenses > game.cash + 0.0001) { $('formFootnote').textContent = `You need ${money(expenses - game.cash)} more to make this plan work.`; return; }
    // Demand starts at 40 cookies, rises with advertising, and falls as the price climbs.
    // Small day-to-day shifts keep the forecast lively while leaving the choices in control.
    const demand = Math.max(0, 38 + advertising * 1.65 - (price - 1) * 20 + Math.min(game.day, 15) * 1.4 + Math.floor(Math.random() * 17) - 8);
    const sold = Math.min(baked, Math.max(0, Math.floor(demand)));
    const revenue = Math.round(sold * price * 100) / 100;
    const profit = Math.round((revenue - expenses) * 100) / 100;
    game.cash = Math.round((game.cash + profit) * 100) / 100;
    game.baked += baked; game.sold += sold; game.profit = Math.round((game.profit + profit) * 100) / 100;
    game.lastResult = { day: game.day, baked, sold, price, variety: variety.name, advertising, revenue, expenses: Math.round(expenses * 100) / 100, profit, cash: game.cash };
    game.history.push(game.lastResult);
    game.day += 1;
    animateCustomers(game.lastResult);
    save(); render();
    $('resultPanel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    if (game.day > DAYS) {
      $('finalSummary').textContent = `You baked ${whole(game.baked)} cookies, sold ${whole(game.sold)}, and finished with ${money(game.cash)} in the till. ${game.profit >= 0 ? `Your shop earned ${money(game.profit)} in total profit. Not bad for a little cookie shop!` : `Your final shop balance was ${money(game.profit)}. Every great baker has to learn a few recipes first.`}`;
      window.setTimeout(() => gameOverDialog.showModal(), 450);
    }
  });
  $('resetButton').addEventListener('click', () => resetDialog.showModal());
  $('cancelResetButton').addEventListener('click', () => resetDialog.close());
  function resetGame() {
    game = newGame();
    bakeInput.value = '100'; priceInput.value = '2.00'; adInput.value = '10';
    document.querySelectorAll('.price-presets button').forEach((button) => button.classList.toggle('selected', button.dataset.price === '2.00'));
    save(); render(); resetDialog.close(); gameOverDialog.close(); window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  $('confirmResetButton').addEventListener('click', resetGame);
  $('playAgainButton').addEventListener('click', resetGame);
  render();
})();
