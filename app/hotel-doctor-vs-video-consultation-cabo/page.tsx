import type { Metadata } from "next";
import Link from "next/link";
import { GuidePage } from "@/components/GuidePage";
import { videoPaymentsEnabled } from "@/lib/booking";
import { VISIT_POLICY } from "@/lib/policy";
import { SITE } from "@/lib/site";
import { DOCTOR, MEDICAL_PRICES as P } from "@/lib/team";
import { WA, waHref } from "@/lib/whatsapp";

/** Guide: hotel visit against video. How each one works, never which condition fits which (that needs a reviewing physician). */
const PATH = "/hotel-doctor-vs-video-consultation-cabo";
const DESCRIPTION = `Hotel doctor ($${P.hotel}) or video consultation ($${P.video}) in Cabo: what each one includes, how you book and pay, and when the doctor may ask to see you in person.`;

export const metadata: Metadata = {
  title: { absolute: "Hotel Doctor or Video Consultation in Cabo? | CMC" },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { url: PATH, type: "article", images: ["/opengraph-image"] },
};

const FAQ = [
  { q: "Can I see a doctor online in Cabo?", a: `Yes. A video consultation is $${P.video} USD, taxes included, in English or Spanish, from your phone or laptop. There is no physical exam.` },
  { q: "What if the video doctor says I need an exam?", a: `You can then book a visit at your hotel ($${P.hotel}) or at the clinic ($${P.clinic}). They are separate services. Ask us on WhatsApp what applies to you before you book the second one.` },
  { q: "Can I get a prescription from a video consultation?", a: "Yes, if the doctor decides it is appropriate. For some medicines the doctor needs to examine you first." },
];

export default function HotelVsVideoGuide() {
  const videoPay = videoPaymentsEnabled();
  return (
    <GuidePage
      path={PATH}
      crumbs={[{ name: "Doctor consultation", href: "/doctor-consultation" }, { name: "Hotel doctor or video", href: PATH }]}
      eyebrow="Guide · Choosing a consultation"
      h1="Hotel doctor or video consultation in Cabo?"
      description={DESCRIPTION}
      updated="2026-12-22"
      intro={<p>The main difference is the physical exam. A doctor who comes to your hotel can examine you; a doctor on video can only talk with you and look at what the camera shows. The hotel visit is ${P.hotel} USD and the video consultation is ${P.video} USD, taxes included.</p>}
      actions={[
        { href: "/hotel-doctor-cabo#book-home-visit", label: "Book a hotel visit", primary: true },
        { href: "/doctor-consultation#book-video", label: videoPay ? "Book a video visit" : "Request a video visit" },
      ]}
      sections={[
        { id: "compare", h: "Side by side", body: (
          <div className="overflow-x-auto">
            <table>
              <thead><tr><th></th><th>Doctor at your hotel</th><th>Video consultation</th></tr></thead>
              <tbody>
                <tr><td>Price</td><td>${P.hotel} USD</td><td>${P.video} USD</td></tr>
                <tr><td>Physical exam</td><td>Yes</td><td>No</td></tr>
                <tr><td>Where</td><td>Hotels, villas, vacation rentals and homes in Cabo San Lucas, the Corridor and San José del Cabo</td><td>Wherever you have a good connection</td></tr>
                <tr><td>Hotel access</td><td>Your property has to let the doctor in</td><td>Not needed</td></tr>
                <tr><td>Payment</td><td>By card when you book</td><td>{videoPay ? "By card when you book" : "Nothing is charged when you ask"}</td></tr>
                <tr><td>Prescription</td><td>When the doctor finds it appropriate</td><td>When the doctor finds it appropriate without an exam</td></tr>
              </tbody>
            </table>
          </div>
        ) },
        { id: "video", h: "When people choose video", body: (
          <ul>
            <li>They have a question about a medicine they already take, or need to know if a prescription is required in Mexico.</li>
            <li>Their resort does not let outside visitors in.</li>
            <li>They want to ask a doctor whether they should be seen in person.</li>
          </ul>
        ) },
        { id: "hotel", h: "When people choose the hotel visit", body: (
          <>
            <ul>
              <li>They want to be examined and prefer not to travel to a clinic.</li>
              <li>They are in San José del Cabo or the Corridor, far from the clinic in Centro, Cabo San Lucas.</li>
            </ul>
            <p>{VISIT_POLICY}</p>
          </>
        ) },
        { id: "clinic", h: "The third option: the clinic", body: (
          <p>A visit at {DOCTOR.clinic} in Centro, Cabo San Lucas includes a physical exam and costs ${P.clinic} USD. It makes sense if you are staying nearby and feel well enough to go. <Link href="/doctor-consultation#book-clinic-visit">Book a clinic visit</Link>.</p>
        ) },
        { id: "after", h: "After either one", body: (
          <p>If the doctor prescribes medicine, our pharmacy can deliver it, {SITE.deliveryHours.label}. We confirm the price first. See <Link href="/pharmacy-delivery-cabo-san-lucas">how pharmacy delivery works</Link>.</p>
        ) },
      ]}
      faq={FAQ}
      note={<>General information, not medical advice. Not sure? <a href={waHref(WA.doctor)} target="_blank" rel="noopener" className="underline">Ask on WhatsApp</a>. For an emergency, call 911 or go to the nearest hospital.</>}
    />
  );
}
