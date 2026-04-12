import { render, type RenderOptions } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import type { ReactElement } from 'react';

function Wrapper({ children }: { children: React.ReactNode }): React.ReactElement {
  return <BrowserRouter>{children}</BrowserRouter>;
}

export function renderWithRouter(ui: ReactElement, options?: RenderOptions) {
  return render(ui, { wrapper: Wrapper, ...options });
}
