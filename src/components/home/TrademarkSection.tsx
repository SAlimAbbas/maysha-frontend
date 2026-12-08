"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";

const REGISTRATION_ITEMS = [
  {
    number: "01",
    title: "Registered Trademark",
    lines: ["Officially registered with the Trade Marks Registry, Government of India."],
  },
  {
    number: "02",
    title: "Protected Brand Identity",
    lines: ["Registered under the Trade Marks Act, 1999."],
  },
  {
    number: "03",
    title: "Official Registration Details",
    lines: [
      "Trade Mark No. 6774130",
      "Class 3",
      "Registration Date: 25 December 2024",
    ],
  },
];

export default function TrademarkSection() {
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);

  useEffect(() => {
    if (!isCertificateOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsCertificateOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isCertificateOpen]);

  return (
    <>
      <section
        aria-labelledby="trademark-heading"
        className="py-16 md:py-24 bg-[#F6F3EC] border-t border-[#E8E3DA]"
      >
        <div className="max-w-[1360px] mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Column: Editorial Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3">
                <p className="text-[12px] uppercase tracking-[0.18em] text-[#4E5942] font-semibold">
                  OUR IDENTITY, OFFICIALLY REGISTERED
                </p>

                <h2
                  id="trademark-heading"
                  className="text-3xl sm:text-4xl lg:text-[44px] font-semibold text-[#1A1A1A] tracking-tight leading-[1.12]"
                >
                  A Name Built on Trust.
                </h2>

                <h3 className="text-lg sm:text-xl font-medium text-[#2C2925] leading-snug pt-1">
                  Maysha is more than a name. It&apos;s an identity we proudly own.
                </h3>
              </div>

              <div className="space-y-4 text-[15px] sm:text-[16px] text-[#4A4640] leading-relaxed max-w-2xl">
                <p>
                  Maysha is a registered trademark under the Trade Marks Act, 1999,
                  Government of India. This registration marks an important
                  milestone in our journey of building a distinctive identity in
                  the skincare and haircare space.
                </p>
                <p>
                  For us, it represents the thought, care and purpose behind the
                  name you see on every product. A commitment to building a brand
                  with its own identity, integrity and vision.
                </p>
              </div>

              <hr className="border-t border-[#E0DBD0]" />

              {/* Registration at a Glance */}
              <div className="space-y-4">
                <p className="text-[12px] uppercase tracking-[0.18em] text-[#4E5942] font-semibold">
                  OUR REGISTRATION AT A GLANCE
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-1">
                  {REGISTRATION_ITEMS.map((item) => (
                    <div key={item.number} className="space-y-1.5">
                      <p className="text-[14px] font-semibold text-[#1A1A1A]">
                        {item.number} — {item.title}
                      </p>
                      <div className="text-[14px] text-[#5A5650] leading-relaxed space-y-0.5">
                        {item.lines.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <hr className="border-t border-[#E0DBD0]" />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                <p className="text-[15px] text-[#2C2925] font-medium">
                  A name that&apos;s ours. A promise we continue to stand by.
                </p>

                <button
                  type="button"
                  onClick={() => setIsCertificateOpen(true)}
                  className="inline-flex items-center justify-center px-5 py-2.5 bg-[#4E5942] hover:bg-[#3F4835] text-white text-[14px] font-semibold rounded-xs transition-colors cursor-pointer shrink-0"
                >
                  View Registration Certificate
                </button>
              </div>
            </div>

            {/* Right Column: Official Certificate Image */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <button
                type="button"
                onClick={() => setIsCertificateOpen(true)}
                className="group relative block w-full max-w-[400px] bg-white p-3 border border-[#E0DBD0] rounded-xs shadow-[0_14px_34px_rgba(26,26,26,0.08)] hover:shadow-[0_18px_42px_rgba(26,26,26,0.12)] transition-shadow cursor-pointer text-left"
                aria-label="Inspect Maysha Government of India Trademark Registration Certificate"
              >
                <div className="relative w-full aspect-[1045/1461] overflow-hidden bg-[#FBF9F5]">
                  <Image
                    src="/images/maysha-trademark-certificate.jpeg"
                    alt="Certificate of Registration of Trade Mark No. 6774130 for MAYSHA under the Trade Marks Act, 1999, Government of India"
                    width={1045}
                    height={1461}
                    sizes="(max-width: 1024px) 90vw, 400px"
                    className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.015]"
                  />
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal for Full Certificate Inspection */}
      {isCertificateOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Maysha Trademark Registration Certificate"
          className="fixed inset-0 z-50 bg-[#1A1A1A]/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
          onClick={() => setIsCertificateOpen(false)}
        >
          <div
            className="relative bg-[#FBF9F5] border border-[#E8E3DA] rounded-xs max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E8E3DA] bg-white">
              <div>
                <p className="text-[14px] font-semibold text-[#1A1A1A]">
                  Certificate of Registration of Trade Mark — No. 6774130
                </p>
                <p className="text-[12px] text-[#736E67]">
                  Class 3 · Registered 25 December 2024 · Government of India
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCertificateOpen(false)}
                className="px-3 py-1.5 text-[13px] font-semibold text-[#1A1A1A] bg-[#F6F3EC] hover:bg-[#EFECE4] border border-[#E8E3DA] rounded-xs cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="p-4 sm:p-6 overflow-y-auto flex justify-center bg-[#F6F3EC]">
              <Image
                src="/images/maysha-trademark-certificate.jpeg"
                alt="Certificate of Registration of Trade Mark No. 6774130 for MAYSHA"
                width={1045}
                height={1461}
                className="w-full max-w-[560px] h-auto object-contain bg-white border border-[#E0DBD0] shadow-md"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
