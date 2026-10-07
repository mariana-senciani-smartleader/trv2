/**
 * Sonda de acessibilidade · cole no console do browser com o app aberto.
 *
 * Não é guardrail: não roda no build, não falha nada. É a régua que produziu
 * `.nutshell/references/a11y-audit-2026-09-08.md`, guardada aqui pra medição
 * seguinte usar o MESMO método · comparar dois números medidos de jeitos
 * diferentes é pior que não medir.
 *
 * Uso:
 *   1. abre a tela que quer medir
 *   2. cola este arquivo inteiro no console
 *   3. `a11y()` mede a tela atual · `a11y({ dev: true })` inclui a UI de
 *      desenvolvimento (barra e modal do Whiteboard), que por padrão fica fora
 *      porque não vai pra produção
 *
 * O que ela NÃO consegue medir, e por que está escrito aqui em vez de virar
 * número falso: **texto sobre imagem**. A sonda lê a cor de fundo computada,
 * e imagem não tem cor · o resultado sai como "branco sobre branco, razão
 * 1.00". Esses casos aparecem separados, em `sobreImagem`, pra alguém olhar.
 */
(() => {
  const canal = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const lum = (c) => 0.2126 * canal(c[0]) + 0.7152 * canal(c[1]) + 0.0722 * canal(c[2]);
  const cor = (s) => {
    const m = String(s).match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(',').map(Number);
    return (p.length > 3 && p[3] === 0) ? null : p.slice(0, 3);
  };
  const fundoDe = (el) => {
    let n = el;
    while (n && n !== document.documentElement) {
      const c = cor(getComputedStyle(n).backgroundColor);
      if (c) return c;
      n = n.parentElement;
    }
    return [255, 255, 255];
  };
  /* Só conta como "sobre imagem" se a imagem estiver ENTRE o texto e a primeira
     cor sólida. Uma tag de fundo roxo dentro de um card com foto continua
     medível · o que está atrás dela é o roxo, não a foto. Caminhar até o body
     sem parar classificava a tag como não-medível e escondia um problema real. */
  const sobreImagem = (el) => {
    let n = el;
    while (n && n !== document.documentElement) {
      const s = getComputedStyle(n);
      if (s.backgroundImage && s.backgroundImage !== 'none') return true;
      /* `<img>` posicionado atrás do texto · é como o next/image preenche um
         card. Não é background-image, mas para o olho é a mesma coisa. */
      const imgAtras = [...n.children].some((c) => c.tagName === 'IMG'
        && ['absolute', 'fixed'].includes(getComputedStyle(c).position));
      if (imgAtras) return true;
      /* Só uma cor OPACA encerra a busca. `rgba(255,255,255,0.25)` é um chip
         translúcido: o que está atrás dele continua valendo, e tratá-lo como
         sólido produzia "branco sobre branco, razão 1.00" · 22 falsos nesta
         tela, todos chips sobre foto. */
      const bgc = String(s.backgroundColor).match(/rgba?\(([^)]+)\)/);
      if (bgc) {
        const p = bgc[1].split(',').map(Number);
        const alfa = p.length > 3 ? p[3] : 1;
        if (alfa === 1) return false;
      }
      n = n.parentElement;
    }
    return false;
  };
  const visivel = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.opacity !== '0';
  };
  const nome = (el) => (
    el.getAttribute('aria-label')
    || el.getAttribute('title')
    || (el.getAttribute('aria-labelledby') ? (document.getElementById(el.getAttribute('aria-labelledby'))?.textContent || '') : '')
    || el.textContent
    || ''
  ).trim();
  const id = (el) => el.tagName.toLowerCase()
    + (typeof el.className === 'string' && el.className ? '.' + el.className.split(' ')[0].slice(0, 28) : '');

  /* UI de desenvolvimento · não vai pra produção, então não entra na conta.
     Na medição de 08/09/2026, 8 dos 10 problemas que apareciam em TODA tela
     eram da modal do Whiteboard · contá-los inflaria o relatório inteiro. */
  const DEV = /devmode|DevFloating|_19vif_/i;

  window.a11y = ({ dev = false } = {}) => {
    const out = { rota: location.pathname, semNome: [], campoSemRotulo: [], semAlt: [], contraste: [], sobreImagem: [], alvoPequeno: [], headings: [] };
    const pular = (el) => !visivel(el)
      || el.closest('[aria-hidden="true"]')
      || (!dev && (DEV.test(typeof el.className === 'string' ? el.className : '') || el.closest('[class*="_19vif_"]')));

    document.querySelectorAll('button,a[href],[role="button"],[role="menuitem"],[role="tab"],input,select,textarea').forEach((el) => {
      if (pular(el)) return;
      if (el.matches('input,select,textarea')) {
        const rotulo = (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)) || el.closest('label');
        if (!rotulo && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && !el.placeholder && el.type !== 'hidden') {
          out.campoSemRotulo.push(id(el));
        }
        return;
      }
      if (!nome(el)) out.semNome.push(id(el));
    });

    document.querySelectorAll('img').forEach((el) => {
      if (!pular(el) && !el.hasAttribute('alt')) out.semAlt.push((el.getAttribute('src') || '').slice(-40));
    });

    document.querySelectorAll('*').forEach((el) => {
      if (pular(el)) return;
      const texto = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.trim()).join(' ');
      if (!texto) return;
      const s = getComputedStyle(el);
      const frente = cor(s.color);
      if (!frente) return;
      const fundo = fundoDe(el);
      const a = lum(frente); const b = lum(fundo);
      const razao = +(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2));
      const px = parseFloat(s.fontSize);
      const limite = (px >= 24 || (px >= 18.66 && parseInt(s.fontWeight) >= 700)) ? 3 : 4.5;
      if (razao >= limite) return;
      const caso = { el: id(el), texto: texto.slice(0, 30), razao, limite, cor: s.color, fundo: `rgb(${fundo})`, px };
      (sobreImagem(el) ? out.sobreImagem : out.contraste).push(caso);
    });

    document.querySelectorAll('button,a[href],[role="button"]').forEach((el) => {
      if (pular(el)) return;
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.height < 24) out.alvoPequeno.push(`${id(el)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    });

    out.headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(visivel).map((h) => +h.tagName[1]);

    console.table({
      'sem nome acessível': out.semNome.length,
      'campo sem rótulo': out.campoSemRotulo.length,
      'img sem alt': out.semAlt.length,
      'contraste (cor sólida)': out.contraste.length,
      'texto sobre imagem (olhar)': out.sobreImagem.length,
      'alvo < 24px': out.alvoPequeno.length,
    });
    return out;
  };

  console.log('sonda pronta · rode a11y()');
})();
