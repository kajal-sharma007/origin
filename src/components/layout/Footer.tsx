import { ShareOrigin } from "@/components/ui/ShareOrigin";
import { navigation } from "@/config/story";

export function Footer() {
  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer-top">
          <p>Every sip has a story.</p>
          <nav aria-label="Footer navigation">
            {navigation.map(({ href, name }) => <a key={href} href={href}>{name}</a>)}
          </nav>
          <a className="back-top" href="#top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
        <div className="footer-wordmark" aria-hidden="true">ORIGIN<span>.</span></div>
        <div className="legal"><p>© {new Date().getUTCFullYear()} ORIGIN Coffee</p><ShareOrigin /></div>
      </div>
    </footer>
  );
}
