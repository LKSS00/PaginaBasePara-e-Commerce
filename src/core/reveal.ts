/**
 * Revelado suave al entrar en pantalla. Respeta prefers-reduced-motion y evita animar
 * todo: solo contenedores principales marcados por la composición.
 */
export function initReveal(root: ParentNode): void {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
    (element) => !element.classList.contains('is-visible'),
  );
  if (targets.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
  );

  for (const target of targets) {
    const rect = target.getBoundingClientRect();
    const inView = rect.top < window.innerHeight && rect.bottom > 0;
    if (inView) {
      target.classList.add('is-visible');
      continue;
    }
    target.classList.add('reveal-ready');
    observer.observe(target);
  }
}
