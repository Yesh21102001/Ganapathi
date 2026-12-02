"use client";

import WhatsAppIcon from "@/components/WhatsAppIcon";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import OptionPicker from "@/components/OptionPicker";

const field =
  "mt-1.5 w-full rounded-sm border border-[#2A1A14]/25 bg-white px-3.5 py-2.5 text-sm text-[#2A1A14] outline-none focus:border-[#7B1E2B] focus:ring-1 focus:ring-[#7B1E2B]";

type Option = { name: string; values: string[]; soldOut: string[] };

/** Option pickers plus the WhatsApp enquiry button: it opens a popup for name, phone and location, then sends everything to WhatsApp. */
export default function ProductActions({
  title,
  handle,
  options,
  inStock,
  whatsapp,
}: {
  title: string;
  handle: string;
  options: Option[];
  inStock: boolean;
  whatsapp: string;
}) {
  // Every option starts with its first available value selected (e.g. the first size).
  const [chosen, setChosen] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      options.flatMap((o) => {
        const first = o.values.find((v) => !o.soldOut.includes(v));
        return first ? [[o.name, first]] : [];
      })
    )
  );

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [formKey, setFormKey] = useState(0); // remount the form to clear it on each open

  const openForm = () => {
    setFormKey((k) => k + 1);
    dialogRef.current?.showModal();
  };
  const closeForm = () => dialogRef.current?.close();

  // Lock page scroll while the popup is open.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const obs = new MutationObserver(() => {
      document.body.style.overflow = d.open ? "hidden" : "";
    });
    obs.observe(d, { attributes: true, attributeFilter: ["open"] });
    return () => {
      obs.disconnect();
      document.body.style.overflow = "";
    };
  }, []);

  // Builds the WhatsApp message from the product, chosen options and the customer's details.
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const lines = [
      "Hi, I'm interested in this product:",
      "",
      `*${title}*`,
      ...options.filter((o) => chosen[o.name]).map((o) => `${o.name}: ${chosen[o.name]}`),
      `Link: ${window.location.origin}/products/${handle}`,
      "",
      `Name: ${d.name?.trim()}`,
      `Phone: ${d.phone?.trim()}`,
      `Location: ${d.location?.trim()}`,
    ];
    const url = `https://wa.me/${whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank");
    closeForm();
  };

  return (
    <>
      {options.map((o) => (
        <OptionPicker
          key={o.name}
          name={o.name}
          values={o.values}
          soldOut={o.soldOut}
          selected={chosen[o.name]}
          onSelect={(v) => setChosen((c) => ({ ...c, [o.name]: v }))}
        />
      ))}

      <div className="mt-8">
        <button
          type="button"
          onClick={openForm}
          className="flex items-center justify-center gap-2.5 rounded-sm bg-[#7B1E2B] px-6 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#611722] hover:shadow-md active:translate-y-0"
        >
          <WhatsAppIcon className="h-5 w-5" />
          Enquire on WhatsApp
        </button>
      </div>
      {!inStock && <p className="mt-3 text-sm font-medium text-[#7B1E2B]">Currently out of stock</p>}

      <dialog
        ref={dialogRef}
        aria-labelledby="product-enquiry-title"
        onClick={(e) => e.target === dialogRef.current && closeForm()}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-sm bg-[#FBF7F1] p-0 text-[#2A1A14] shadow-2xl backdrop:bg-[#2A1A14]/60"
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="product-enquiry-title" className="font-serif text-3xl font-medium">
                Enquire on WhatsApp
              </h2>
              <p className="mt-1 text-sm text-[#6B4F43]">
                Share your details and we will continue on WhatsApp.
              </p>
            </div>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close"
              className="-mr-2 -mt-2 rounded-full p-2 hover:bg-[#2A1A14]/5"
            >
              <X size={20} />
            </button>
          </div>

          <p className="mt-5 rounded-sm bg-[#F3EADF] px-3.5 py-2.5 text-sm">
            <span className="text-[#6B4F43]">About: </span>
            {title}
            {options.filter((o) => chosen[o.name]).map((o) => (
              <span key={o.name} className="text-[#6B4F43]"> · {o.name}: {chosen[o.name]}</span>
            ))}
          </p>

          <form key={formKey} onSubmit={submit} className="mt-5 space-y-4">
            <label className="block text-sm font-medium">
              Name
              <input name="name" required maxLength={100} autoComplete="name" className={field} />
            </label>
            <label className="block text-sm font-medium">
              Phone number
              <input name="phone" type="tel" required maxLength={20} autoComplete="tel" className={field} />
            </label>
            <label className="block text-sm font-medium">
              Location
              <input name="location" required maxLength={150} autoComplete="address-level2" placeholder="City / area" className={field} />
            </label>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2.5 rounded-sm bg-[#7B1E2B] px-6 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#611722] hover:shadow-md active:translate-y-0"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Submit
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
