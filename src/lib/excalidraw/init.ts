import { get } from 'svelte/store';
import type { Readable } from 'svelte/store';
import type { ExcalidrawHandle, ExcalidrawTheme } from './mount';

// Mounts every `[data-excalidraw-src]` placeholder found under `root`, wires
// them to the theme store, and returns a cleanup that unmounts everything.
// The heavy editor bundle is still loaded lazily and only when a diagram
// exists, so pages can import this eagerly.
export function initExcalidraw(
  root: ParentNode,
  themeStore: Readable<ExcalidrawTheme>
): () => void {
  const nodes = root.querySelectorAll<HTMLElement>('[data-excalidraw-src]');
  if (nodes.length === 0) return () => {};

  const handles: ExcalidrawHandle[] = [];
  let disposed = false;

  (async () => {
    const { mountExcalidraw } = await import('./mount');
    const results = await Promise.all(
      Array.from(nodes).map(async (node) => {
        const src = node.getAttribute('data-excalidraw-src');
        if (!src) return null;
        return mountExcalidraw(node, src, get(themeStore));
      })
    );
    if (disposed) {
      results.forEach((handle) => handle?.unmount());
      return;
    }
    results.forEach((handle) => {
      if (handle) handles.push(handle);
    });
  })();

  const unsubscribe = themeStore.subscribe((value) => {
    handles.forEach((handle) => handle.setTheme(value));
  });

  return () => {
    disposed = true;
    unsubscribe();
    handles.forEach((handle) => handle.unmount());
  };
}
