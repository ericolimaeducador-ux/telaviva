/* Fontes self-hosted (sem requisição ao Google Fonts) */
import '@fontsource/montserrat/latin-400.css';
import '@fontsource/montserrat/latin-500.css';
import '@fontsource/montserrat/latin-600.css';
import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/oswald/latin-600.css';
import '@fontsource/jetbrains-mono/latin-400.css';

/* ============================================================
   TELA VIVA — comportamento da landing
   Vanilla ES modules. Cada init() é um componente isolado,
   portável 1:1 para React/Next quando o checkout próprio entrar.
   ============================================================ */

/* ─────────── Canais de contato ───────────
   whatsapp: só dígitos com DDI+DDD. Enquanto vazio, o formulário NÃO simula
   envio e o botão de WhatsApp fica inativo. */
const CONTACT = { whatsapp: '5511914977007', email: 'settedistribuidora0777@gmail.com' };

const waLink = (text = '') =>
  `https://wa.me/${CONTACT.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

/* ─────────── Máscaras + validação do formulário B2B ─────────── */
function maskCNPJ(value) {
  const d = value.replace(/\D/g, '').slice(0, 14);
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

function maskPhone(value) {
  const d = value.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 10) return d.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2');
  return d.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2');
}

/** Validação real dos dígitos verificadores do CNPJ (módulo 11). */
function isValidCNPJ(raw) {
  const d = raw.replace(/\D/g, '');
  if (d.length !== 14 || /^(\d)\1{13}$/.test(d)) return false;

  const check = (len) => {
    let sum = 0;
    let pos = len - 7;
    for (let i = 0; i < len; i++) {
      sum += Number(d[i]) * pos--;
      if (pos < 2) pos = 9;
    }
    const r = sum % 11;
    return r < 2 ? 0 : 11 - r;
  };

  return check(12) === Number(d[12]) && check(13) === Number(d[13]);
}

function setFieldError(input, message) {
  const field = input.closest('.field');
  const error = field?.querySelector('[data-error-for]');
  const invalid = Boolean(message);

  field?.setAttribute('data-invalid', String(invalid));
  input.setAttribute('aria-invalid', String(invalid));
  if (error) {
    error.hidden = !invalid;
    if (message) error.textContent = message;
  }
}

function initPartnerForm() {
  const form = document.getElementById('partner-form');
  if (!form) return;

  const cnpj = form.querySelector('#cnpj');
  const phone = form.querySelector('#whatsapp');
  const status = document.getElementById('form-status');
  const submit = form.querySelector('button[type="submit"]');

  cnpj?.addEventListener('input', (e) => {
    e.target.value = maskCNPJ(e.target.value);
    setFieldError(e.target, '');
  });
  phone?.addEventListener('input', (e) => {
    e.target.value = maskPhone(e.target.value);
    setFieldError(e.target, '');
  });

  form.querySelectorAll('input, select').forEach((el) => {
    el.addEventListener('input', () => { if (el !== cnpj && el !== phone) setFieldError(el, ''); });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    let ok = true;

    form.querySelectorAll('[required]').forEach((el) => {
      if (!el.value.trim()) { setFieldError(el, el.dataset.required || 'Campo obrigatório.'); ok = false; }
    });

    if (cnpj?.value && !isValidCNPJ(cnpj.value)) {
      setFieldError(cnpj, 'CNPJ inválido. Confira os 14 dígitos.');
      ok = false;
    }
    if (phone?.value && phone.value.replace(/\D/g, '').length < 10) {
      setFieldError(phone, 'Informe um WhatsApp com DDD.');
      ok = false;
    }

    if (!ok) {
      status.dataset.kind = 'err';
      status.textContent = 'Revise os campos destacados.';
      form.querySelector('[data-invalid="true"] input, [data-invalid="true"] select')?.focus();
      return;
    }

    /* ── Envio ────────────────────────────────────────────────────
       Sem backend: o formulário abre o WhatsApp oficial com os dados
       preenchidos; o lead só existe quando a pessoa toca em enviar.
       Sem canal configurado, não simulamos sucesso. */
    if (!CONTACT.whatsapp) {
      status.dataset.kind = 'err';
      status.textContent = 'Canal de contato em implantação. Seus dados não foram enviados.';
      return;
    }

    submit.dataset.busy = 'true';
    const label = submit.dataset.label || submit.textContent;
    submit.textContent = 'Abrindo o WhatsApp…';

    try {
      const v = (id) => form.querySelector(`#${id}`)?.value.trim() ?? '';
      const text = [
        'Olá! Quero informações sobre a revenda do Kit Tattoo.',
        `Estúdio: ${v('studio')}`,
        `CNPJ: ${v('cnpj')}`,
        `Nome: ${v('name')}`,
        `WhatsApp: ${v('whatsapp')}`,
        `Sessões por mês: ${form.querySelector('#volume')?.selectedOptions[0]?.textContent ?? ''}`,
      ].join('\n');

      // Sem a feature 'noopener': com ela, window.open devolve null mesmo quando abre.
      const win = window.open(waLink(text), '_blank');
      if (!win) throw new Error('popup bloqueado');
      win.opener = null;

      status.dataset.kind = 'ok';
      status.textContent = 'Abrimos o WhatsApp com os seus dados. É só enviar a mensagem.';
      form.reset();
    } catch {
      status.dataset.kind = 'err';
      status.textContent = 'Não conseguimos abrir o WhatsApp. Tente novamente ou use o botão "Falar no WhatsApp" abaixo.';
    } finally {
      submit.dataset.busy = 'false';
      submit.textContent = label;
    }
  });
}

/* ─────────── Reveal progressivo ─────────── */
function initReveal() {
  const targets = document.querySelectorAll(
    '.stage, .product, .leg, .statement, .trial, .histo figure, .partner-form'
  );
  if (!targets.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  targets.forEach((el, i) => {
    el.setAttribute('data-reveal', '');
    el.style.transitionDelay = `${Math.min(i % 4, 3) * 60}ms`;
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.setAttribute('data-reveal', 'in');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  targets.forEach((el) => io.observe(el));
}

/* ─────────── CTAs ainda sem destino ─────────── */
function initPendingLinks() {
  document.querySelectorAll('[data-pending="true"]').forEach((el) => {
    if (CONTACT.whatsapp) {
      el.href = waLink('Olá! Tenho uma dúvida sobre o Kit Tattoo Pele Rara®.');
      el.target = '_blank';
      el.rel = 'noopener';
      el.removeAttribute('data-pending');
      return;
    }
    el.setAttribute('aria-disabled', 'true');
    el.addEventListener('click', (e) => e.preventDefault());
  });
}

function initHeroVideo() {
  const box = document.querySelector('.hero-video');
  if (!box) return;
  const id = box.dataset.videoId;
  const frame = box.querySelector('[data-video-frame]');
  const toggle = box.querySelector('[data-video-toggle]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const base = 'https://www.youtube-nocookie.com/embed/' + id;
  const common = 'mute=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1';

  const mount = (autoplayLoop) => {
    frame.replaceChildren();
    const f = document.createElement('iframe');
    f.title = 'Vídeo de apresentação (sem áudio, em repetição)';
    f.allow = 'autoplay; encrypted-media; picture-in-picture';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.src = autoplayLoop
      ? base + '?autoplay=1&loop=1&playlist=' + id + '&controls=0&disablekb=1&' + common
      : base + '?autoplay=1&controls=1&' + common;
    frame.append(f);
    if (autoplayLoop && toggle) {
      toggle.hidden = false;
      let playing = true;
      toggle.addEventListener('click', () => {
        playing = !playing;
        f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: playing ? 'playVideo' : 'pauseVideo', args: [] }), '*');
        toggle.textContent = playing ? 'Pausar vídeo' : 'Reproduzir vídeo';
        toggle.setAttribute('aria-pressed', String(!playing));
      });
    }
  };

  if (reduced) {
    // Sem movimento automático: só a imagem, e o vídeo abre quando a pessoa pedir.
    frame.replaceChildren();
    const img = document.createElement('img');
    img.className = 'hero-video-thumb';
    img.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';
    img.alt = '';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hero-video-play';
    btn.innerHTML = '<span>Reproduzir vídeo</span>';
    btn.addEventListener('click', () => mount(false), { once: true });
    frame.append(img, btn);
  } else if (document.readyState === 'complete') {
    mount(true);
  } else {
    window.addEventListener('load', () => mount(true), { once: true });
  }
}

function initYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = String(new Date().getFullYear());
}

/* ─────────── Bootstrap ─────────── */
function boot() {
  initPartnerForm();
  initReveal();
  initPendingLinks();
  initHeroVideo();
  initYear();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
