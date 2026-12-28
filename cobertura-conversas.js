// In-memory comparison tool. Only an explicit export moves data out of this page.
(function () {
  'use strict';
  if (typeof window === 'undefined' || !window.customElements || !window.HTMLDialogElement)
    return;

  const slug = 'cobertura-conversas';
  const title = 'Planejar testes do assistente';
  const accent = '#1d4fbb';
  const enUS = false;
  const hint =
    'Dimensione testes manuais usando apenas contagens. Nenhuma pergunta é enviada, inclusive quando o servidor está sem credenciais.';
  const fields = [
    ['Intenções', 1, 1000],
    ['Variações por intenção', 1, 200],
    ['Casos fora de contexto', 0, 5000],
    ['Respostas avaliadas', 0, 1000000],
    ['Falhas observadas', 0, 1000000],
    ['Meta de acerto (%)', 0, 100, 0.1],
    ['Segundos por avaliação', 1, 3600],
  ];
  const examples = [
    ['Teste rápido', [4, 3, 2, 10, 1, 90, 30]],
    ['Regressão', [20, 8, 20, 100, 12, 95, 45]],
  ];
  function analyze([intents, variants, edge, done, fail, goal, seconds]) {
    const total = intents * variants + edge,
      pending = Math.max(0, total - done),
      valid = fail <= done;
    return {
      'Casos planejados': num(total),
      'Tempo de avaliação do plano': duration((total * seconds) / 60),
      'Acertos mínimos para a meta': Math.ceil((total * goal) / 100 - 1e-8),
      'Fora de contexto': num((100 * edge) / total) + '%',
      'Cobertura até agora': num(Math.min(100, (100 * done) / total)) + '%',
      'Casos restantes': pending,
      'Acertos observados': !valid
        ? 'Revise as falhas'
        : done
          ? num(((done - fail) * 100) / done) + '%'
          : 'Sem amostra',
      'Falhas toleradas no plano': Math.floor((total * (100 - goal)) / 100 + 1e-8),
      'Meta na amostra': !valid
        ? 'Falhas acima do total'
        : !done
          ? 'Sem amostra'
          : 100 * (done - fail) >= done * goal
            ? 'Atingida'
            : 'Abaixo da meta',
      'Trabalho restante': duration((pending * seconds) / 60),
    };
  }
  function contextAction(parent, apply, say) {
    button(parent, 'Contar respostas desta conversa', () =>
      apply({ 3: document.querySelectorAll('main [role=log] > div').length }),
    );
  }

  const t = (pt, en) => (enUS ? en : pt);
  const lang = t('pt-BR', 'en-US');
  function num(value, digits = 2) {
    return Number(value).toLocaleString(lang, { maximumFractionDigits: digits });
  }
  function real(amount) {
    return amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }
  function duration(minutes) {
    const total = Math.round(minutes),
      h = Math.floor(total / 60),
      m = total % 60;
    return (h ? h + ' h ' : '') + (m || !h ? m + ' min' : '');
  }
  function time(minutes) {
    const total = Math.round(minutes),
      day = Math.floor(total / 1440),
      within = total - day * 1440;
    const pad = (n) => String(n).padStart(2, '0');
    return (
      pad(Math.floor(within / 60)) +
      ':' +
      pad(within % 60) +
      (day ? ' (' + (day > 0 ? '+' : '') + day + ' d)' : '')
    );
  }
  function clockValue(s) {
    const [h, m] = s.split(':').map(Number);
    return h * 60 + m;
  }

  const tag = 'plan-' + slug;
  if (customElements.get(tag)) return;
  const style = `
:host {display:block; font: 500 15px/1.45 system-ui,sans-serif; color:#172338; text-align:left; text-transform:none; letter-spacing:normal; min-width:0; isolation:isolate; color-scheme:light}
* {box-sizing:border-box; min-width:0; overflow-wrap:anywhere}
[hidden] {display:none!important}
dialog {color:#172338;background:#f5f6f9;border:0;border-radius:20px;padding:0;width:min(940px,96vw);max-width:96vw;max-height:92vh;max-height:92dvh;margin:auto;box-shadow:0 25px 110px #07132d50;overscroll-behavior:contain}
dialog::backdrop {background:#07162abf}
h2,h3,p {margin:0}
h2 {font-size:clamp(20px,3vw,26px);line-height:1.2;letter-spacing:-.03em}
h3,summary {font-size:17px;font-weight:750}
p {color:#4d5b71}
.wrap {padding:clamp(12px,3vw,24px);display:grid;gap:16px}
.head,.row {display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.head {position:sticky;top:0;z-index:2;justify-content:space-between;flex-wrap:nowrap;background:#fff;padding:12px clamp(12px,3vw,24px); border-bottom:1px solid #dce1e9}
button,select,input,textarea {font:inherit;border:1px solid #a3afc4;min-height:42px;padding:8px 11px;background:#fff;color:#172338;border-radius:9px;max-width:100%}
button {cursor:pointer;font-size:14px;font-weight:650;line-height:1.35}
button:hover,summary:hover {box-shadow:0 0 0 2px var(--accent)}
button:disabled{opacity:.55;cursor:default;box-shadow:none}
button[aria-pressed=true],button.solid,.launch {background:var(--accent);color:#fff;border-color:var(--accent)}
.launch {display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:10px 16px;margin:10px 1px;box-shadow:0 2px 7px #0f172a17}
.launch::before{content:'';display:inline-block;width:14px;height:15px;flex:none;background:linear-gradient(currentColor 0 0) bottom left/3px 50% no-repeat,linear-gradient(currentColor 0 0) bottom center/3px 100% no-repeat,linear-gradient(currentColor 0 0) bottom right/3px 70% no-repeat}
:focus-visible{outline:3px solid #1975ef;outline-offset:2px}
input,select,textarea {display:block;font-size:16px;width:100%;margin-top:4px}
textarea {resize:vertical}
label {font-weight:600;font-size:14px}
input:invalid {border-color:#b31f44;box-shadow:inset 0 0 0 1px #b31f44}
small {display:block;font-weight:500;color:#536076}
.cols {display:grid;align-items:start;gap:14px;grid-template-columns:1fr 1fr}
.card {border-radius:16px;padding:16px;background:#fff;border:1px solid #dce1e9;display:grid;gap:13px}
.fields {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px;align-items:end}
table {width:100%;table-layout:fixed;border-collapse:collapse;font-variant-numeric:tabular-nums}
th,td {padding:10px 6px;text-align:right;border-bottom:1px solid #dee4eb;font-size:14px}
th:first-child {width:40%;font-weight:550;text-align:left}
tr.different td {background:#f3f6fa}
td.active {font-weight:750;color:var(--accent)}
summary {cursor:pointer;padding-block:5px}
details .row {margin-top:10px}
.archive {display:grid;gap:8px;margin-top:12px}
.archive article {border-top:1px solid #dce1e9;padding-top:12px}
.archive p {white-space:pre-wrap}
[role=status] {font-weight:650;color:var(--accent)}
[role=alert]{color:#9b1938}
@media(max-width:760px){.cols{grid-template-columns:1fr}.card{padding:12px}th,td{font-size:13px;padding:9px 4px}}
@media(max-width:425px){.fields{grid-template-columns:1fr}.row button{flex-grow:1}}
`;

  function node(parent, type, txt, cls) {
    const el = document.createElement(type);
    if (txt !== undefined) el.textContent = txt;
    if (cls) el.className = cls;
    parent.append(el);
    return el;
  }
  function button(parent, label, act, cls) {
    const el = node(parent, 'button', label, cls);
    el.type = 'button';
    el.addEventListener('click', act);
    return el;
  }
  function clean(value) {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }
  function download(data, extension, mime) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([data], { type: mime + ';charset=utf-8' }));
    a.href = url;
    a.download = slug + '.' + extension;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  function csv(value) {
    let s = String(value);
    if (/^[\s\u0000-\u001f]*[=+@-]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  const draft = (index) => ({
    name: examples[index][0],
    values: examples[index][1].slice(),
    notes: '',
  });
  const plans = [draft(0), draft(1)],
    saved = [];
  let active = 0,
    deleted = null;
  function display(i, v) {
    const kind = fields[i][1];
    if (Array.isArray(kind)) return kind[v];
    if (kind === 'time') return time(v);
    return num(v, 3);
  }
  function report() {
    return [
      [title, ...plans.map((p) => p.name)],
      ...fields.map(([name], i) => [name, ...plans.map((p) => display(i, p.values[i]))]),
      ...rows(),
      [t('Notas', 'Notes'), ...plans.map((p) => p.notes)],
    ];
  }
  function rows() {
    const [a, b] = plans.map((p) => analyze(p.values));
    return Object.keys(a).map((key) => [key, String(a[key]), String(b[key])]);
  }
  function attach(root) {
    root.host.style.setProperty('--accent', accent);
    root.host.lang = lang;
    node(root, 'style', style);
    const launch = button(
      root,
      title,
      () => {
        dialog.showModal();
        dialog.scrollTop = 0;
        close.focus();
      },
      'launch',
    );
    launch.setAttribute('aria-haspopup', 'dialog');
    const dialog = node(root, 'dialog');
    dialog.setAttribute('aria-labelledby', 'title');
    const head = node(dialog, 'div', undefined, 'head');
    node(head, 'h2', title).id = 'title';
    const close = button(head, t('Fechar', 'Close'), () => dialog.close());
    dialog.addEventListener('close', () => launch.focus());
    const wrap = node(dialog, 'section', undefined, 'wrap');
    node(wrap, 'p', hint);
    const switches = node(wrap, 'div', undefined, 'row');
    const tabs = ['A', 'B'].map((letter, i) =>
      button(switches, t('Editar ', 'Edit ') + letter, () => {
        active = i;
        fill();
      }),
    );
    const duplicate = button(switches, '', () => {
      plans[1 - active] = clone();
      draw();
      say(t('Cópia concluída.', 'Copied.'));
    });
    const reset = button(switches, t('Repor exemplo', 'Reset example'), () => {
      plans[active] = draft(active);
      fill();
    });
    const cols = node(wrap, 'div', undefined, 'cols');
    const form = node(cols, 'section', undefined, 'card');
    const name = node(node(form, 'label', t('Nome da opção', 'Option name')), 'input');
    name.maxLength = 48;
    name.oninput = () => {
      plans[active].name = name.value.trim() || 'AB'[active];
      draw();
    };
    const grid = node(form, 'div', undefined, 'fields');
    const controls = fields.map(([label, kind, max, step = 1]) => {
      const box = node(grid, 'label', label);
      const select = Array.isArray(kind);
      const el = node(box, select ? 'select' : 'input');
      if (select) kind.forEach((s, i) => (node(el, 'option', s).value = String(i)));
      else if (kind === 'time') el.type = 'time';
      else {
        el.type = 'number';
        el.min = kind;
        el.max = max;
        el.step = step;
        node(box, 'small', num(kind, 3) + ' – ' + num(max, 3));
      }
      el.required = true;
      el.oninput = update;
      return el;
    });
    const error = node(form, 'p');
    error.setAttribute('role', 'alert');
    const notes = node(
      node(form, 'label', t('Notas opcionais', 'Optional notes')),
      'textarea',
    );
    notes.rows = 2;
    notes.maxLength = 500;
    notes.oninput = () => {
      plans[active].notes = notes.value;
    };
    const formActions = node(form, 'div', undefined, 'row');
    const save = button(
      formActions,
      t('Guardar nesta página', 'Save on this page'),
      () => {
        saved.unshift(clone());
        archive.open = true;
        query.value = '';
        onlyStars = false;
        search();
        say(t('Opção guardada até recarregar a página.', 'Saved until reload.'));
      },
      'solid',
    );
    if (typeof contextAction === 'function') contextAction(formActions, apply, say);
    const results = node(cols, 'section', undefined, 'card');
    const summary = node(results, 'h3');
    const table = node(results, 'table');
    table.setAttribute('aria-label', t('Comparação de resultados', 'Results comparison'));
    const outputs = node(results, 'div', undefined, 'row');
    const copy = button(outputs, t('Copiar resumo', 'Copy summary'), async () => {
      const plain = report()
        .map((r) => r.join('  |  '))
        .join('\n');
      try {
        await navigator.clipboard.writeText(plain);
        say(t('Resumo copiado.', 'Summary copied.'));
      } catch {
        download(plain, 'txt', 'text/plain');
        say(
          t(
            'Cópia indisponível. Resumo baixado em TXT.',
            'Clipboard unavailable. Downloaded a TXT file.',
          ),
        );
      }
    });
    const exportCSV = button(outputs, t('Baixar CSV', 'Export CSV'), () =>
      download(
        '\uFEFF' +
          report()
            .map((r) => r.map(csv).join(';'))
            .join('\r\n'),
        'csv',
        'text/csv',
      ),
    );
    const live = node(results, 'p');
    live.setAttribute('role', 'status');
    const archive = node(wrap, 'details', undefined, 'card');
    const count = node(archive, 'summary');
    node(
      archive,
      'p',
      t(
        'Suas opções ficam nesta página até recarregar. Baixe o CSV para levar os dados.',
        'Options last until reload. Download CSV to keep your data.',
      ),
    );
    const query = node(
      node(archive, 'label', t('Buscar por nome ou notas', 'Search names or notes')),
      'input',
    );
    query.type = 'search';
    query.oninput = search;
    const filters = node(archive, 'div', undefined, 'row');
    let onlyStars = false;
    const favorites = button(filters, t('Só favoritas', 'Favorites only'), () => {
      onlyStars = !onlyStars;
      search();
    });
    const undo = button(filters, t('Desfazer exclusão', 'Undo deletion'), () => {
      saved.splice(deleted.i, 0, deleted.plan);
      deleted = null;
      search();
      query.focus();
    });
    const list = node(archive, 'div', undefined, 'archive');
    function clone() {
      return { ...plans[active], values: plans[active].values.slice(), star: false };
    }
    function say(message) {
      live.textContent = message;
    }
    function search() {
      count.textContent = t('Opções guardadas', 'Saved options') + ' (' + saved.length + ')';
      favorites.setAttribute('aria-pressed', String(onlyStars));
      undo.hidden = !deleted;
      list.replaceChildren();
      saved.forEach((plan, i) => {
        if (
          (onlyStars && !plan.star) ||
          !clean(plan.name + ' ' + plan.notes).includes(clean(query.value))
        )
          return;
        const entry = node(list, 'article');
        node(entry, 'strong', plan.name);
        if (plan.notes) node(entry, 'p', plan.notes);
        const row = node(entry, 'div', undefined, 'row');
        ['A', 'B'].forEach((x, index) =>
          button(row, t('Abrir em ', 'Load into ') + x, () => {
            plans[index] = { ...plan, values: plan.values.slice() };
            active = index;
            fill();
            name.focus();
          }),
        );
        const star = button(row, t('Favorita', 'Favorite'), () => {
          plan.star = !plan.star;
          search();
          favorites.focus();
        });
        star.setAttribute('aria-pressed', String(plan.star));
        button(row, t('Excluir', 'Delete'), () => {
          saved.splice(i, 1);
          deleted = { i, plan };
          search();
          undo.focus();
        });
      });
      if (!list.childElementCount)
        node(list, 'p', t('Nenhuma opção encontrada.', 'No matches.'));
    }
    function apply(pairs) {
      const values = plans[active].values.slice();
      for (const [i, v] of Object.entries(pairs)) {
        const [, min, max, step = 1] = fields[i];
        if (
          !Number.isFinite(v) ||
          v < min ||
          v > max ||
          Math.abs((v - min) / step - Math.round((v - min) / step)) > 1e-6
        ) {
          say(
            t(
              'Valor fora dos limites. Preencha manualmente.',
              'Outside limits. Enter manually.',
            ),
          );
          return;
        }
        values[i] = v;
      }
      plans[active].values = values;
      fill();
      say(t('Valores atualizados.', 'Values updated.'));
    }
    function fill() {
      const p = plans[active];
      name.value = p.name;
      notes.value = p.notes;
      tabs.forEach((el, i) => el.setAttribute('aria-pressed', String(active === i)));
      duplicate.textContent = t('Copiar ', 'Copy ') + (active ? 'B → A' : 'A → B');
      controls.forEach((el, i) => {
        el.value = el.type === 'time' ? time(p.values[i]) : p.values[i];
      });
      update();
    }
    function update() {
      const invalid = controls.find((el) => !el.validity.valid);
      error.hidden = !invalid;
      error.textContent = invalid
        ? invalid.parentElement.firstChild.textContent + ' · ' + invalid.validationMessage
        : '';
      for (const control of [duplicate, save, copy, exportCSV])
        control.disabled = Boolean(invalid);
      results.hidden = Boolean(invalid);
      if (invalid) return;
      plans[active].values = controls.map((el) =>
        el.type === 'time' ? clockValue(el.value) : Number(el.value),
      );
      say('');
      draw();
    }
    function draw() {
      const data = rows();
      summary.textContent =
        t('Resultados', 'Results') +
        ' · ' +
        data.filter(([, a, b]) => a !== b).length +
        t(' diferenças', ' differences');
      table.replaceChildren();
      const h = node(node(table, 'thead'), 'tr');
      node(h, 'th', t('Indicador', 'Measure')).scope = 'col';
      plans.forEach((p, i) => {
        node(h, 'th', 'AB'[i] + ' · ' + p.name).scope = 'col';
      });
      const body = node(table, 'tbody');
      data.forEach(([label, a, b]) => {
        const tr = node(body, 'tr', undefined, a === b ? '' : 'different');
        node(tr, 'th', label).scope = 'row';
        [a, b].forEach((value, i) => node(tr, 'td', value, i === active ? 'active' : ''));
      });
    }
    fill();
    search();
  }
  class ComparisonPanel extends HTMLElement {
    connectedCallback() {
      if (!this.shadowRoot) attach(this.attachShadow({ mode: 'open' }));
    }
  }
  customElements.define(tag, ComparisonPanel);

  // Keep the action beside its feature even when the router replaces the view.
  const target = 'main[lang=pt-BR] section > header';
  function mount() {
    if (document.querySelector(tag)) return;
    const anchor = document.querySelector(target);
    if (!anchor) return;
    const host = document.createElement(tag);
    anchor.after(host);
  }
  let scheduled = false;
  const observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      mount();
    });
  });
  const start = () => {
    observer.observe(document.body, { childList: true, subtree: true });
    mount();
  };
  if (document.readyState === 'complete') setTimeout(start, 0);
  else window.addEventListener('load', start, { once: true });
})();
