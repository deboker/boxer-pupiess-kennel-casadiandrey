import { Link } from "react-router-dom";
import Meta from "../components/Meta";

export default function PrivacyPolicy() {
  return (
    <>
      <Meta
        title="Privacy & Cookie Policy"
        description="Learn how Casa di Andrey handles personal information, cookies, Google Analytics and your privacy preferences."
        path="/privacy-policy"
      />
      <section className="page-hero">
        <p className="eyebrow">Casa di Andrey</p>
        <h1>Privacy & Cookie Policy</h1>
        <p>Last updated: December 16, 2026</p>
      </section>

      <section className="section section--soft privacy-policy">
        <h2>1. About us</h2>

        <p>
          Casa di Andrey is a Boxer kennel based in Bački Petrovac, Serbia. We
          respect your privacy and are committed to protecting your personal
          data.
        </p>

        <h2>2. Personal information</h2>

        <p>
          When you contact us through our website, we may collect information
          that you voluntarily provide, including your name, email address,
          telephone number and message.
        </p>

        <p>
          We use this information to respond to inquiries, communicate about our
          dogs and puppies, and manage requested services or arrangements.
        </p>

        <h2>3. Legal basis</h2>

        <p>
          We process personal information to respond to your requests, take
          steps towards an agreement, pursue legitimate interests where
          applicable, or comply with legal obligations. Optional analytics are
          based on your consent.
        </p>

        <h2>4. Google Analytics</h2>

        <p>
          Our website uses Google Analytics 4 to understand how visitors use the
          website and improve its performance and content.
        </p>

        <p>
          Analytics may collect information about visited pages, referral
          sources, browser type, device type, approximate location and website
          interactions.
        </p>

        <p>
          Google Analytics is activated only after you accept optional analytics
          cookies.
        </p>

        <p>
          Learn more about{" "}
          <a
            href="https://policies.google.com/technologies/partner-sites"
            target="_blank"
            rel="noopener noreferrer"
          >
            how Google uses information from websites
          </a>
          .
        </p>

        <h2>5. Cookies and local storage</h2>

        <p>
          We use browser storage to remember your cookie preferences and
          optional analytics cookies to measure website activity.
        </p>

        <ul>
          <li>
            <strong>cda-cookie-consent:</strong> Stores your cookie preference
            in local storage.
          </li>
          <li>
            <strong>_ga:</strong> Helps distinguish website visitors.
          </li>
          <li>
            <strong>_ga_*:</strong> Helps maintain analytics session
            information.
          </li>
        </ul>

        <p>
          You can accept, reject or withdraw your consent at any time using the
          Cookie settings button available on our website.
        </p>

        <h2>6. Third-party services</h2>

        <p>
          Our website is hosted by Netlify. Contact form submissions are
          processed through Netlify Forms. We also use Google Analytics and
          Google Fonts.
        </p>

        <p>
          These providers may process information necessary to deliver their
          respective services. Information may be processed outside your country
          of residence.
        </p>

        <ul>
          <li>
            <a
              href="https://www.netlify.com/privacy/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Netlify Privacy Policy
            </a>
          </li>

          <li>
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Privacy Policy
            </a>
          </li>
        </ul>

        <h2>7. Data retention</h2>

        <p>
          We retain personal information only for as long as necessary to
          respond to inquiries, fulfil relevant obligations and achieve the
          purposes for which it was collected.
        </p>

        <h2>8. Your rights</h2>

        <p>
          Depending on applicable data protection laws, you may have the right
          to access, correct or delete your personal information, restrict or
          object to its processing, request data portability, withdraw consent
          and lodge a complaint with a competent data protection authority.
        </p>

        <h2>9. External links</h2>

        <p>
          Our website may contain links to external websites and social media
          platforms. We are not responsible for their privacy practices or
          content.
        </p>

        <h2>10. Changes to this policy</h2>

        <p>
          We may update this policy when our website, services or data
          processing practices change. The latest version will always be
          available on this page.
        </p>

        <h2>11. Contact</h2>

        <p>
          If you have questions about this policy or wish to exercise your
          privacy rights, please contact us through our{" "}
          <Link to="/contact">contact page</Link>.
        </p>
      </section>
    </>
  );
}
