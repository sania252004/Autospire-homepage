"use client";
import { useState } from "react";
import Header from "@/components/Header/Header";
import WhyChooseAndReviews from "@/components/WhyChooseAndReviews/WhyChooseAndReviews";
import Footer from "@/components/Footer/Footer";

export default function AboutPage() {
  const [emirate, setEmirate] = useState("Dubai");

  return (
    <>
      <Header emirate={emirate} setEmirate={setEmirate} />
      <main>
        <WhyChooseAndReviews />
      </main>
      <Footer />
    </>
  );
}