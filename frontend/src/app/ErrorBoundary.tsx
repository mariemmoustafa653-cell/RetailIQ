import React, { Component, type ErrorInfo, type ReactNode } from "react"
import { AlertTriangle, RefreshCcw } from "lucide-react"
import { Button } from "@/shared/components/ui/Button"

interface Props {
  children?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo)
    // In a production app, report this to an error tracking service (e.g. Sentry)
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null })
    window.location.reload()
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <div className="max-w-md w-full border rounded-xl bg-card p-6 shadow-dialog text-center space-y-4">
            <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">Something went wrong</h2>
              <p className="text-sm text-muted-foreground mt-1">
                An unexpected error occurred in the application interface. Our team has been notified.
              </p>
            </div>
            
            {process.env.NODE_ENV === "development" && this.state.error && (
              <div className="bg-muted p-3 rounded text-left text-xs text-muted-foreground font-mono overflow-auto max-h-32">
                {this.state.error.toString()}
              </div>
            )}
            
            <Button onClick={this.handleReset} className="w-full">
              <RefreshCcw className="h-4 w-4 mr-2" /> Reload Application
            </Button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
