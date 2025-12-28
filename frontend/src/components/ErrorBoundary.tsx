import React from 'react';

export default class ErrorBoundary extends React.Component<any, { hasError: boolean }>{
  constructor(props:any){ super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error:any, info:any){ console.error('UI error', error, info); }
  render(){
    if (this.state.hasError) return <div role="alert" className="p-4 bg-red-50 text-red-700 rounded">An unexpected UI error occurred. Please refresh the page.</div>;
    return this.props.children;
  }
}
