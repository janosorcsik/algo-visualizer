import { Component, type ErrorInfo, type ReactNode } from "react";

// Catches render errors below it so one broken visualizer doesn't blank the
// whole app. Reset it by changing its `key`.
interface Props {
  fallback: (error: unknown) => ReactNode;
  children?: ReactNode;
}

export default class ErrorBoundary extends Component<
  Props,
  { error: unknown }
> {
  override state = { error: null as unknown };

  static getDerivedStateFromError(error: unknown) {
    return { error };
  }

  override componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  override render() {
    if (this.state.error) return this.props.fallback(this.state.error);
    return this.props.children;
  }
}
