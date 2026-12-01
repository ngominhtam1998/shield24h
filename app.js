(() => {
  'use strict';
  const MD = [
    '# Shield24 Sample Pre-Audit Report (Synthetic Example)',
    '> Zero confidential client code.',
    '',
    '## [H-01] Stale Pending Withdrawal Accounting & Rounding Drift',
    '- Target: `src/SyntheticAsyncVault.sol` (L118-L164) | Class: ERC-4626 State Machine',
    '- Verified: Foundry PoC FAIL -> patched -> 256 invariant runs (32,768 calls) PASS',
    '- Fix: burn queued shares in `requestRedeem()`, deduct `totalPendingAssets` in `totalAssets()`, round `previewWithdraw()` up (`Math.Rounding.Ceil`).'
  ].join('\n');

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  let tt;
  const toast = (m) => {
    const el = $('#toast');
    if (!el) return;
    el.textContent = m;
    el.classList.add('on');
    clearTimeout(tt);
    tt = setTimeout(() => el.classList.remove('on'), 2100);
  };

  async function copy(val, label) {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(val);
      else {
        const ta = Object.assign(document.createElement('textarea'), { value: val, readOnly: true });
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove();
      }
      toast(`Copied: ${label}`);
    } catch { toast('Clipboard blocked — copy manually'); }
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-copy]');
    if (!b) return;
    const v = b.dataset.copy, prev = b.textContent;
    copy(v, v.length > 26 ? `${v.slice(0, 10)}...${v.slice(-6)}` : v);
    b.textContent = 'Copied';
    setTimeout(() => { b.textContent = prev; }, 1500);
  });

  // Tier 03 switch
  const t3 = $$('[data-t3]'), t3Cta = $('#t3-cta');
  const setT3 = (tr, focus) => {
    const mvp = tr === 'mvp';
    t3.forEach((b) => {
      const on = b.dataset.t3 === tr;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    $('#p3-a').hidden = mvp;
    $('#p3-m').hidden = !mvp;
    t3Cta.textContent = mvp ? 'Configure 24h Web3 MVP' : 'Configure Full Audit';
    t3Cta.dataset.tier = mvp ? 'mvp' : 'full';
  };
  t3.forEach((b, i) => {
    b.tabIndex = i ? -1 : 0;
    b.addEventListener('click', () => setT3(b.dataset.t3, false));
    b.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); setT3(t3[(i + 1) % t3.length].dataset.t3, true); }
    });
  });

  // Scope Estimator
  const form = $('#est-form'), slocIn = $('#est-sloc'), tri = $('#est-tri'), rev = $('#est-rev'),
    stackSel = $('#est-stack'), mvpSel = $('#est-mvp'), retSel = $('#est-ret'), repoIn = $('#est-repo');

  function updateEstimate() {
    const mode = form.elements.mode.value, isMvp = mode === 'mvp', isRet = mode === 'retainer',
      stack = stackSel.value, sloc = +slocIn.value,
      repo = repoIn.value.trim() || '<attach repo URL or spec>';
    $('#sloc-out').textContent = `${sloc.toLocaleString('en-US')} SLOC`;
    $('#sloc-grp').hidden = isMvp || isRet;
    $('#mvp-grp').hidden = !isMvp;
    $('#ret-grp').hidden = !isRet;
    $('#row-tri').hidden = isMvp || isRet;
    $('#row-rev').hidden = isMvp || isRet || tri.checked;
    $('#rev-note').textContent = sloc > 1500 ? 'already included in Full Audit ($0 extra)' : '+$50 USDC on Sprint; included in Full';

    let tier, price, sla, badge, items;
    if (isRet) {
      const r = retSel.value;
      if (r === 'upgrade') {
        tier = '48h Upgrade Pre-Audit Sprint'; price = '$499 USDC'; sla = 'Delivery: 48h'; badge = 'RELEASE GATE';
        items = [`Targeted mainnet/UUPS upgrade review (${stack})`, 'Executable Foundry/Rust/Node exploit & invariant PoCs', 'Minimal unified .patch diffs + post-fix re-verify'];
      } else if (r === 'multi') {
        tier = 'Continuous PR Retainer (Multi-Repo)'; price = '$2,000/mo USDC'; sla = '24h PR SLA'; badge = 'SERIES A / MULTI-REPO';
        items = [`Multi-repo security coverage (${stack})`, 'Priority 24h PR-diff reviews + regression invariants', 'Direct Telegram/Slack channel, cancel anytime'];
      } else {
        tier = 'Continuous PR Security Retainer'; price = '$1,200/mo USDC'; sla = '24h PR SLA'; badge = 'SEED / SERIES A';
        items = [`Up to 4 PR-diff security reviews / month (${stack})`, 'Executable Foundry/Rust/Node regression invariants', 'Direct Telegram/Slack channel, cancel anytime'];
      }
    } else if (isMvp) {
      const c = mvpSel.value === 'combo';
      tier = c ? 'Web3 MVP + Pre-Audit Bundle' : '24h Web3 / AI MVP';
      price = c ? '$498 USDC' : '$299 USDC';
      sla = c ? 'Delivery: 48h' : 'Delivery: 24–48h';
      badge = c ? 'BUILD + VERIFY' : 'FIXED-PRICE BUILD';
      items = [`Contracts (${stack}) + React/Vite or static UI`, 'Live testnet deploy + passing test suite', c ? 'Full 24h pre-audit + unified .patch hardening' : 'Reproducible README + Git handoff'];
    } else if (tri.checked) {
      tier = 'Free Mini-Triage'; price = '$0 USDC'; sla = 'Turnaround: 15 min'; badge = 'ZERO-RISK ENTRY';
      items = ['1 core contract in public repo (<= 500 SLOC)', '1 verified invariant or state-machine risk note', 'Exact SLOC count + fixed quote before payment'];
    } else if (sloc <= 1500) {
      const r = rev.checked;
      tier = r ? '24h Pre-Audit Sprint + Re-Verify' : '24h Pre-Audit Sprint';
      price = r ? '$249 USDC' : '$199 USDC'; sla = 'Delivery: 24h'; badge = 'FAST PRE-LAUNCH';
      items = [`Review up to ${sloc.toLocaleString('en-US')} SLOC (${stack})`, 'Executable Foundry/Node regression PoC tests', 'Minimal unified .patch diffs + Markdown report', ...(r ? ['1 post-fix re-verification pass included'] : [])];
    } else {
      tier = 'Full Audit + Fuzz Suite'; price = '$399 USDC'; sla = 'Delivery: 24–48h'; badge = 'DEEP INVARIANT SUITE';
      items = [`Multi-contract scope up to ${sloc.toLocaleString('en-US')} SLOC (${stack})`, 'Stateful Foundry handler & invariant fuzzing suite', 'Minimal unified .patch diffs + Markdown report', '1 full fix re-verification pass included'];
    }

    $('#s-badge').textContent = badge;
    $('#s-tier').textContent = tier;
    $('#s-price').textContent = price;
    $('#s-sla').textContent = sla;
    const ul = $('#s-items');
    ul.innerHTML = '';
    items.forEach((t) => { const li = document.createElement('li'); li.textContent = t; ul.append(li); });

    const scope = isRet ? `Scope: ${retSel.options[retSel.selectedIndex].text}` : isMvp ? `Scope: ${mvpSel.options[mvpSel.selectedIndex].text}` : `Scope: ~${sloc.toLocaleString('en-US')} SLOC${tri.checked ? ' (Free Mini-Triage first)' : ''}`;
    const brief = [`Shield24 Request — ${tier}`, `Quote: ${price} (${sla})`, `Stack: ${stack}`, scope, `Target: ${repo}`, 'Settlement: Base/EVM or Solana USDC after written scope confirmation.'].join('\n');
    $('#s-brief').textContent = brief;
    $('#est-mail').href = `mailto:ngominhtam1998@gmail.com?subject=${encodeURIComponent(`Shield24 Request: ${tier}`)}&body=${encodeURIComponent(brief)}`;
  }

  form.addEventListener('input', updateEstimate);
  form.addEventListener('change', updateEstimate);
  $('#copy-brief').addEventListener('click', () => copy($('#s-brief').textContent, 'Scope Brief'));

  $$('[data-tier]').forEach((b) => b.addEventListener('click', () => {
    const t = b.dataset.tier;
    if (t === 'retainer' || t === 'upgrade') {
      form.elements.mode.value = 'retainer';
      retSel.value = t === 'upgrade' ? 'upgrade' : 'std';
    } else if (t === 'mvp') {
      form.elements.mode.value = 'mvp';
      mvpSel.value = 'std';
    } else {
      form.elements.mode.value = 'audit';
      tri.checked = t === 'triage'; rev.checked = false; slocIn.value = t === 'triage' ? '450' : t === 'sprint' ? '1200' : '2800';
    }
    updateEstimate();
    $('#estimator').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));

  // Sample Report tabs & Modal
  function bindTabs(root) {
    const tabs = $$('[role="tab"]', root), panels = $$('[role="tabpanel"]', root);
    const go = (name, focus) => {
      tabs.forEach((t) => {
        const on = t.dataset.tab === name;
        t.classList.toggle('on', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      panels.forEach((p) => { p.hidden = p.dataset.panel !== name; });
    };
    tabs.forEach((t, i) => {
      t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1;
      t.addEventListener('click', () => go(t.dataset.tab, false));
      t.addEventListener('keydown', (e) => {
        const m = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 };
        if (e.key in m) { e.preventDefault(); go(tabs[m[e.key]].dataset.tab, true); }
      });
    });
  }

  const rep = $('.rep');
  bindTabs(rep);

  const modal = $('#rep-modal'), slot = $('#m-slot');
  let trig = null;
  function openModal(el) {
    trig = el || document.activeElement;
    slot.innerHTML = '';
    const c = rep.cloneNode(true);
    c.classList.remove('card');
    $$('[id]', c).forEach((n) => { n.id = `m-${n.id}`; });
    $$('[aria-controls]', c).forEach((n) => n.setAttribute('aria-controls', `m-${n.getAttribute('aria-controls')}`));
    $$('[aria-labelledby]', c).forEach((n) => n.setAttribute('aria-labelledby', `m-${n.getAttribute('aria-labelledby')}`));
    slot.append(c);
    bindTabs(c);
    if (modal.showModal) { modal.showModal(); $('#m-close').focus(); }
    else $('#sample-report').scrollIntoView({ behavior: 'smooth' });
  }

  modal.addEventListener('close', () => trig?.focus?.());
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
  $('#open-sample-modal').addEventListener('click', (e) => openModal(e.currentTarget));
  $('#expand-rep').addEventListener('click', (e) => openModal(e.currentTarget));
  $('#m-close').addEventListener('click', () => modal.close());
  $('#copy-rep').addEventListener('click', () => copy(MD, 'Sample Report Markdown'));
  $('#m-copy').addEventListener('click', () => copy(MD, 'Sample Report Markdown'));

  // PoW filter
  const flts = $$('[data-flt]'), cards = $$('.pow');
  flts.forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.flt;
    flts.forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
    cards.forEach((c) => { c.hidden = f !== 'all' && c.dataset.ch !== f; });
  }));

  updateEstimate();
})();
