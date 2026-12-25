/** Animaciones con GSAP: solo opacidad y posición. Con "reducir movimiento" todo aparece directo. */
import gsap from 'gsap';
import { calma } from './util.js';

const limpia = { clearProps: 'opacity,transform', overwrite: true };

export const entrar = els => { if (!calma()) gsap.fromTo(els, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: .5, ease: 'power3.out', stagger: .07, ...limpia }); };
export const rebote = (el, de) => { if (!calma()) gsap.fromTo(el, { scale: de }, { scale: 1, duration: .45, ease: 'back.out(2.2)', clearProps: 'transform', overwrite: true }); };

export function subir(el) {
  el.hidden = false;
  if (!calma()) gsap.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .35, ease: 'power3.out', ...limpia });
}
export function bajar(el) {
  if (calma()) { el.hidden = true; return; }
  gsap.to(el, { opacity: 0, y: 24, duration: .2, overwrite: true, onComplete: () => { el.hidden = true; gsap.set(el, { clearProps: 'opacity,transform' }); } });
}
export const detener = raiz => gsap.killTweensOf(raiz.querySelectorAll('*'));
