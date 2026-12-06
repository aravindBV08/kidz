import { Component } from 'react';

// Catches a broken/corrupt GLB so the app falls back to the procedural placeholder instead of crashing.
export default class SafeBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(err) { console.warn('[3D] asset failed, using placeholder:', err?.message); }
  render() { return this.state.failed ? this.props.fallback ?? null : this.props.children; }
}
