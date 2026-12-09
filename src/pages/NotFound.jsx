import { Link } from 'react-router-dom';
export default function NotFound() { return <main className="page-width empty-state product-empty"><span className="eyebrow green">DARZi / 404</span><h2>This page doesn’t exist.</h2><p>The link may be outdated or the page may have moved.</p><Link to="/" className="button-primary">BACK TO HOME</Link></main>; }
