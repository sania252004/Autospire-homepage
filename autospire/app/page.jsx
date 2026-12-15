"use client";
import { useState } from "react";
import Header from "@/components/Header/Header";
import Hero from "@/components/Hero/Hero";
import Services from "@/components/Services/Services";
import HowItWorks from "@/components/HowItWorks/HowItWorks";
import Garages from "@/components/Garages/Garages";
import WhyChooseAndReviews from "@/components/WhyChooseAndReviews/WhyChooseAndReviews";
import Enquiry from "@/components/Enquiry/Enquiry";
import Footer from "@/components/Footer/Footer";
import ServiceModal from "@/components/ServiceModal/ServiceModal";
import { services, savedVehicles, vehicleLabel } from "@/lib/data";
import { useRouter } from "next/navigation";
import { saveQuoteDraft } from "@/lib/quoteDraft";

function scrollToSection(id) {
  setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 30);
}

export default function Page() {
  const router = useRouter();
  const [emirate, setEmirate] = useState("Dubai");
  const [service, setService] = useState("");

  const [vehicle, setVehicle] = useState(() => {
    const primary = savedVehicles.find((v) => v.primary) || savedVehicles[0];
    return primary ? vehicleLabel(primary) : "";
  });

  const [problem, setProblem] = useState("");
  const [tab, setTab] = useState("book");

  const [openServiceId, setOpenServiceId] = useState(null);
  const openService = services.find((s) => s.id === openServiceId);

  const [garageNote] = useState("");
  const [issue, setIssue] = useState({ audio: null, video: null });
  const [photos, setPhotos] = useState([]);

  function goToTab(tabId, serviceTitle) {
    setTab(tabId);
    if (serviceTitle) setService(serviceTitle);
    setOpenServiceId(null);
    scrollToSection("hero-box");
  }

  function openGarageDetails(garageId) {
    router.push(`/garage-details/${garageId}`);
  }

  function handleSearch() {
    const params = new URLSearchParams({ emirate });
    if (vehicle) params.set("vehicle", vehicle);
    if (service) params.set("service", service);

    if (tab === "quote") {
      if (problem) params.set("problem", problem);
      if (issue.audio) params.set("noise", "1");
      if (issue.video) params.set("video", "1");
      saveQuoteDraft({ photos });
      router.push(`/my-quotes?${params.toString()}`);
      return;
    }

    if (tab === "book") {
      router.push(`/book?${params.toString()}`);
      return;
    }

    router.push(`/garages?${params.toString()}`);
  }

  return (
    <>
      <Header emirate={emirate} setEmirate={setEmirate} openService={setOpenServiceId} goTab={goToTab} />

      <main>
        <Hero
          tab={tab} setTab={setTab}
          vehicle={vehicle} setVehicle={setVehicle}
          service={service} setService={setService}
          emirate={emirate} setEmirate={setEmirate}
          problem={problem} setProblem={setProblem}
          onSearch={handleSearch}
          onIssueChange={setIssue}
          onPhotosChange={setPhotos}
        />
        <Services open={setOpenServiceId} vehicle={vehicle} emirate={emirate} />
        <HowItWorks />
        <Garages open={openGarageDetails} note={garageNote} goTab={goToTab} />
        <WhyChooseAndReviews />
        <Enquiry
          vehicle={vehicle} setVehicle={setVehicle}
          service={service} setService={setService}
          emirate={emirate} setEmirate={setEmirate}
        />
      </main>

      <Footer />

      {openService && (
        <ServiceModal
          service={openService}
          onClose={() => setOpenServiceId(null)}
          goTab={goToTab}
          vehicle={vehicle}
          emirate={emirate}
        />
      )}
    </>
  );
}