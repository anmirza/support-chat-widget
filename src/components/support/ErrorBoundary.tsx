import { Component, type ErrorInfo, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
  /** Shown instead of the children after they crash. */
  fallback?: ReactNode
}

/** Keeps an error inside the widget from taking down the app it is rendered in. */
class ErrorBoundary extends Component<ErrorBoundaryProps, { hasError: boolean }> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[support-chat-widget]', error, info.componentStack)
  }

  render() {
    return this.state.hasError ? (this.props.fallback ?? null) : this.props.children
  }
}

export default ErrorBoundary
