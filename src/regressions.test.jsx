import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

describe('regressions', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
    document.querySelector('meta[name="theme-color"]')?.remove();
  });

  // Reduced motion skips Lenis, so the scroll target reaches window.scrollTo directly.
  const reduceMotion = () => {
    const original = window.matchMedia;
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      ...original(query),
      matches: query.includes('prefers-reduced-motion'),
    }));
  };

  it('scrolls to the section named in the URL on load', () => {
    reduceMotion();
    window.history.replaceState(null, '', '/#projects');
    render(<App />);
    expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'auto' }));
  });

  it('stays at the top without a hash or with an unknown one', () => {
    reduceMotion();
    render(<App />);
    window.history.replaceState(null, '', '/#nope');
    render(<App />);
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it('matches the browser UI colour to the chosen theme', () => {
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.append(meta);
    document.documentElement.dataset.theme = 'light';
    render(<App />);

    const toggle = screen.getByRole('button', { name: 'Dark mode' });
    fireEvent.click(toggle);
    expect(meta.content).toBe('#1a1a1a');
    fireEvent.click(toggle);
    expect(meta.content).toBe('#f5f5f5');
  });

  it('keeps the scroll reveal off the resume button so its hover lift works', () => {
    render(<App />);
    expect(screen.getByRole('link', { name: /resume/i })).not.toHaveAttribute('data-aos');
  });

  it('only points tabs at panels that exist', () => {
    render(<App />);
    for (const tab of screen.getAllByRole('tab')) {
      const panel = tab.getAttribute('aria-controls');
      if (panel) expect(document.getElementById(panel)).not.toBeNull();
    }
    expect(screen.getByRole('tab', { selected: true })).toHaveAttribute('aria-controls', 'panel-work');
  });
});
