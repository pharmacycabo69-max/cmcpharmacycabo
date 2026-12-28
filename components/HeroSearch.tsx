import { IconSearch } from "@/components/Icons";
import { publicServices } from "@/lib/services";

/** Common traveler searches, offered as suggestions while typing (native datalist: no JavaScript needed). */
const SUGGESTIONS = ["Sunscreen", "Electrolytes", "Ibuprofen", "Paracetamol", "Loperamide", "Allergy", "Motion sickness", "Insect repellent", "Aloe vera", "Antacid", "Band-aids", "Thermometer"];
const AREAS = ["Cabo San Lucas", "Tourist Corridor", "San José del Cabo"];

/**
 * Combined product + service search with an optional delivery area (V4 §5.1). Results are not indexed.
 * `compact`: on phones, one line without the area, so the page's main buttons show without scrolling.
 * `area={false}`: search only (the home page offers the area/hotel search as its own fold-out).
 */
export function HeroSearch({ lang = "en", area = true, compact = !area, className = "mt-7" }: { lang?: "en" | "es"; area?: boolean; compact?: boolean; className?: string }) {
  const es = lang === "es";
  return (
    <form action="/search" role="search" className={`${className} rounded-[14px] bg-white p-2 shadow-lg shadow-navy/10 ring-1 ring-line`}>
      <div className={`flex flex-col gap-2 sm:flex-row${compact ? " relative pr-14 sm:pr-0" : ""}`}>
        <label htmlFor="hero-q" className="sr-only">{es ? "Busca un medicamento, producto o servicio" : "Search a medicine, product or service"}</label>
        <div className="flex flex-1 items-center gap-2 rounded-xl px-3">
          <IconSearch className="h-5 w-5 shrink-0 text-navy/40" />
          <input id="hero-q" name="q" list="hero-suggestions" required autoComplete="off"
            placeholder={es ? "Medicamento, producto o servicio" : "Medicine, product or service"}
            className="h-12 w-full bg-transparent text-base text-navy outline-none placeholder:text-navy/40" />
          <datalist id="hero-suggestions">
            {[...SUGGESTIONS, ...publicServices().map((s) => s.name)].map((s) => <option key={s} value={s} />)}
          </datalist>
        </div>
        {area && <>
          <label htmlFor="hero-area" className="sr-only">{es ? "Zona de entrega" : "Delivery area"}</label>
          <select id="hero-area" name="area" defaultValue="" className={`h-12 rounded-xl border-0 bg-surface px-3 text-sm text-navy sm:w-48${compact ? " max-sm:hidden" : ""}`}>
            <option value="">{es ? "Zona (opcional)" : "Area (optional)"}</option>
            {AREAS.map((a) => <option key={a}>{a}</option>)}
          </select>
        </>}
        <button className={!compact ? "btn btn-primary h-12 sm:px-6" : "btn btn-primary absolute right-0 top-0 h-12 w-12 !p-0 sm:static sm:w-auto sm:!px-6"} aria-label={es ? "Buscar" : "Search"}>{!compact ? (es ? "Buscar" : "Search") : <><IconSearch className="h-5 w-5 sm:hidden" /><span className="hidden sm:inline">{es ? "Buscar" : "Search"}</span></>}</button>
      </div>
    </form>
  );
}
