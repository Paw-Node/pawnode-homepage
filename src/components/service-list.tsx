import { listPublicServices, type PublicService } from "@/lib/kitsune";
import { MANUAL_SERVICES } from "@/lib/manual-services";

const hostOf = (url: string) => new URL(url).host;

function Entry({
  url,
  text,
  status = null,
}: {
  url: string;
  text: string;
  status?: PublicService["status"];
}) {
  return (
    <li>
      <span className="bullet">→</span>
      <a href={url} title={hostOf(url)} target="_blank" rel="noopener">
        {hostOf(url)}
      </a>
      <span className="desc">
        {`// ${text}`}
        {status && (
          <span className={`status ${status}`}>{` [${status}]`}</span>
        )}
      </span>
    </li>
  );
}

/** The manual entries first, then what Kitsune lists and they do not have. */
export async function ServiceList() {
  const list = await listPublicServices();
  const manualHosts = new Set(MANUAL_SERVICES.map(({ url }) => hostOf(url)));
  const listed = list.ok
    ? list.services.filter(({ url }) => !manualHosts.has(hostOf(url)))
    : [];

  return (
    <>
      {MANUAL_SERVICES.length + listed.length > 0 && (
        <ul className="service-list">
          {MANUAL_SERVICES.map(({ url, description }) => (
            <Entry key={url} url={url} text={description} />
          ))}
          {listed.map(({ url, name, description, status }) => (
            <Entry
              key={url}
              url={url}
              text={description ?? name}
              status={status}
            />
          ))}
        </ul>
      )}
      {!list.ok && (
        <p className="service-note">
          {"// the other services are unavailable right now"}
        </p>
      )}
      {list.ok && MANUAL_SERVICES.length + listed.length === 0 && (
        <p className="service-note">{"// no public services yet"}</p>
      )}
    </>
  );
}
