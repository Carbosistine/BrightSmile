import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong>BrightSmile Dental Clinic</strong>
          <p className="muted">Gentle, modern dental care for the whole family.</p>
        </div>
        <div>
          <strong>Clinic hours</strong>
          <p className="muted">Mon – Sat, 9:00 AM – 5:00 PM</p>
          <p className="muted">Closed Sundays &amp; lunch 12:00 – 1:00 PM</p>
        </div>
        <div>
          <strong>Quick links</strong>
          <p>
            <Link to="/services">Services</Link> · <Link to="/book">Book online</Link>
          </p>
        </div>
      </div>
      <p className="container footer-copy muted">© {new Date().getFullYear()} BrightSmile Dental Clinic. Student project.</p>
    </footer>
  );
}
