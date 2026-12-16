import { Clock3, MapPin, Phone, ArrowUpRight } from "lucide-react";

const contact = {
  street: "ul. Example 123",
  city: "42-200 Częstochowa",
  phone: "+48 123 456 789",
};

export function StoreSection() {
  return (
    <section className="store-section" id="sklep" aria-labelledby="store-title">
      <div>
        <p className="eyebrow">Sklep demonstracyjny</p>
        <h2 id="store-title">Odwiedź nasz sklep</h2>
        <p className="store-intro">
          Adres, telefon i godziny otwarcia są przykładowe. Mapa pokazuje centrum Częstochowy.
        </p>
        <address>
          <div>
            <MapPin aria-hidden="true" />
            <p>
              {contact.street}
              <br />
              {contact.city}, Polska
            </p>
          </div>
          <div>
            <Phone aria-hidden="true" />
            <p>{contact.phone}</p>
          </div>
        </address>
        <div className="store-hours">
          <Clock3 aria-hidden="true" />
          <dl>
            <div>
              <dt>Pon. – pt.</dt>
              <dd>09:00 – 18:00</dd>
            </div>
            <div>
              <dt>Sobota</dt>
              <dd>10:00 – 16:00</dd>
            </div>
            <div>
              <dt>Niedziela</dt>
              <dd>Nieczynne</dd>
            </div>
          </dl>
        </div>
      </div>
      <div className="store-map">
        <iframe
          title="Mapa centrum Częstochowy"
          src="https://www.openstreetmap.org/export/embed.html?bbox=19.1110%2C50.8083%2C19.1314%2C50.8175&layer=mapnik"
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
        <div>
          <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>
          <a
            className="text-link"
            href="https://www.openstreetmap.org/#map=16/50.8129/19.1212"
            target="_blank"
            rel="noopener noreferrer"
          >
            Otwórz mapę <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

export function StoreContact() {
  return (
    <address className="footer-contact">
      <strong>Olfunara · Kontakt przykładowy</strong>
      <span>
        {contact.street}, {contact.city}
      </span>
      <span>{contact.phone}</span>
    </address>
  );
}
