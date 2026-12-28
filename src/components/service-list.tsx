import { listPublicServices } from "@/lib/kitsune";

export async function ServiceList() {
  const list = await listPublicServices();

  if (!list.ok) {
    return <p className="service-note">{"// service list unavailable right now"}</p>;
  }
  if (list.services.length === 0) {
    return <p className="service-note">{"// no public services yet"}</p>;
  }

  return (
    <ul className="service-list">
      {list.services.map((service) => (
        <li key={service.url}>
          <span className="bullet">→</span>
          <a href={service.url} target="_blank" rel="noopener">
            {new URL(service.url).host}
          </a>
          <span className="desc">
            {`// ${service.name}`}
            {service.status && (
              <span className={`status ${service.status}`}>
                {` [${service.status}]`}
              </span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
