import type { Caps } from '../core/Renderer';
import { describeBackend } from '../core/Renderer';

const STYLE = `
.kl-badge { position: fixed; top: 0.85rem; left: 50%; transform: translateX(-50%);
  z-index: 40; display: flex; align-items: center; gap: 0.5rem;
  padding: 0.3rem 0.7rem; border-radius: 999px;
  background: rgba(13,10,20,0.6); border: 1px solid rgba(244,228,200,0.18);
  font-size: 0.66rem; letter-spacing: 0.18em; text-transform: uppercase;
  opacity: 0.72; backdrop-filter: blur(6px); pointer-events: none; }
.kl-badge .dot { width: 6px; height: 6px; border-radius: 50%; }
.kl-badge.gpu .dot { background: #6ee7b7; box-shadow: 0 0 8px #6ee7b7; }
.kl-badge.gl .dot { background: var(--marigold); box-shadow: 0 0 8px var(--marigold); }
`;

/**
 * Shows which graphics API is actually driving the frame.
 *
 * This is the acceptance test for the dual-backend requirement made visible:
 * load with `?renderer=webgl` and it must read WebGL2, load without and it must
 * read WebGPU wherever the browser supports it.
 */
export function mountBadge(caps: Caps): HTMLElement {
  const style = document.createElement('style');
  style.textContent = STYLE;
  document.head.appendChild(style);

  const el = document.createElement('div');
  el.className = `kl-badge ${caps.backend === 'webgpu' ? 'gpu' : 'gl'}`;

  const dot = document.createElement('span');
  dot.className = 'dot';
  const label = document.createElement('span');
  label.textContent = describeBackend(caps);

  el.append(dot, label);
  document.body.appendChild(el);
  return el;
}
