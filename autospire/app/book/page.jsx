import { Suspense } from "react";
import { redirect } from "next/navigation";
import BookShell from "@/components/BookShell/BookShell";
import BookService from "@/components/BookService/BookService";

export const metadata = { title: "Book a Service — Karevo" };

export default async function BookPage({ searchParams }) {
  const params = await searchParams;

  if (!params?.vehicle && !params?.service && !params?.garage) redirect("/#hero-box");

  return (
    <BookShell emirate={params.emirate}>
      <Suspense fallback={null}>
        <BookService />
      </Suspense>
    </BookShell>
  );
}