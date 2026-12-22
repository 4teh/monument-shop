import { Component, type ReactNode } from 'react';
import { Button } from './Button';
import { PageMessage } from './PageMessage';

/** Also catches a failed load of a lazy page: after an update of the site its old files are gone. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError = () => ({ hasError: true });

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <PageMessage title="Щось пішло не так" text="Оновіть сторінку. Якщо помилка повториться, спробуйте трохи пізніше.">
        <Button variant="gold" onClick={() => window.location.reload()}>Оновити</Button>
      </PageMessage>
    );
  }
}
