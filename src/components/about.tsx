export function About() {
  return (
    <div className="about">
      <h2># pawnode</h2>
      <p>
        <span className="hl">PawNode</span> is a furry organization that builds
        and maintains furry-first services and infrastructure, with an emphasis
        on open-source, privacy, and security. To better achieve this goal,{" "}
        <span className="hl">PawNode</span> operates it&apos;s own hardware and
        network infrastructure, stores it&apos;s own data and analytics, and
        does not rely on third-party cloud providers.
      </p>
      <p>
        <span className="standout">Please note:</span>{" "}
        <span className="hl">PawNode</span> occasionally hosts services for
        close friends and community members but does not currently provide
        public hosting services.
      </p>
      <h2># privacy</h2>
      <p>
        <span className="hl">PawNode</span> uses self-hosted Umami for
        privacy-focused analytics, which may include anonymous page views and
        basic technical details such as browser, device, and approximate
        location. This data is never used for
        advertising or sold to third parties. We also participate in
        CrowdSec&apos;s data exchange, as described in their{" "}
        <a
          href="https://docs.crowdsec.net/docs/central_api/intro/#data-exchanged-with-the-central-api"
          target="_blank"
          rel="noopener"
        >
          Central API documentation
        </a>
        .
      </p>
      <p>
        Source:{" "}
        <a href="https://github.com/Paw-Node" target="_blank" rel="noopener">
          github.com/Paw-Node
        </a>
        <br />
        Questions? <a href="mailto:contact@pawnode.co">contact@pawnode.co</a>
      </p>
    </div>
  );
}
