"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import Icon from "@/components/Icon/Icon";
import { blogPosts } from "@/lib/blogData";
import styles from "../Blog.module.css";

export default function BlogArticlePage() {
  const { slug } = useParams();
  const [emirate, setEmirate] = useState("Dubai");

  const post = blogPosts.find((p) => p.slug === slug) || blogPosts[0];

  return (
    <div className={styles.shell}>
      <Header emirate={emirate} setEmirate={setEmirate} />

      <section className={styles.banner}>
        <div className="wrap" style={{ maxWidth: "820px" }}>
          <a
            href="/blog"
            style={{
              display: "inline-block",
              color: "#00D8E8",
              fontWeight: 700,
              fontSize: "0.9rem",
              textDecoration: "none",
              marginBottom: "14px",
            }}
          >
            ← Back to all articles
          </a>
          <div>
            <span className={styles.eyebrow}>{post.category}</span>
          </div>
          <h1>{post.title}</h1>
          <p>
            {post.date} · {post.readTime} · {post.author}
          </p>
        </div>
      </section>

      <main className={styles.main}>
        <div className="wrap" style={{ maxWidth: "820px" }}>
          <article
            style={{
              background: "#FFFFFF",
              borderRadius: "22px",
              padding: "36px",
              border: "1px solid #061A3A14",
              boxShadow: "0 16px 40px #03102712",
              display: "grid",
              gap: "24px",
            }}
          >
            {/* Key Takeaways Box */}
            <div
              style={{
                background: "#F4F7FA",
                borderRadius: "16px",
                padding: "20px 22px",
                borderLeft: "4px solid #00D8E8",
              }}
            >
              <b style={{ display: "block", color: "#061A3A", marginBottom: "10px" }}>
                Key Takeaways
              </b>
              <ul style={{ margin: 0, paddingLeft: "18px", display: "grid", gap: "8px", color: "#061A3A" }}>
                {post.highlights.map((item) => (
                  <li key={item} style={{ fontSize: "0.94rem", lineHeight: 1.5 }}>{item}</li>
                ))}
              </ul>
            </div>

            {post.sections.map((sec) => (
              <section key={sec.heading} style={{ display: "grid", gap: "8px" }}>
                <h2 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 800, color: "#061A3A" }}>
                  {sec.heading}
                </h2>
                <p style={{ margin: 0, fontSize: "0.98rem", color: "#4A5B6E", lineHeight: 1.75 }}>
                  {sec.body}
                </p>
              </section>
            ))}

            {/* Direct Booking CTA */}
            <div
              style={{
                marginTop: "8px",
                padding: "24px",
                borderRadius: "18px",
                background: "linear-gradient(135deg, #031027 0%, #061A3A 100%)",
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "16px",
                flexWrap: "wrap",
              }}
            >
              <div>
                <b style={{ display: "block", fontSize: "1.1rem", color: "#00D8E8", marginBottom: "4px" }}>
                  Need {post.ctaService}?
                </b>
                <span style={{ fontSize: "0.9rem", color: "#E8EDF2" }}>
                  Compare verified UAE garages with transparent fixed prices and 5% VAT.
                </span>
              </div>
              <a
                href={`/book?service=${encodeURIComponent(post.ctaService)}&emirate=${encodeURIComponent(emirate)}`}
                style={{
                  background: "#00D8E8",
                  color: "#061A3A",
                  padding: "12px 22px",
                  borderRadius: "999px",
                  fontWeight: 800,
                  fontSize: "0.92rem",
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <Icon name="calendar" size={16} sw={2.2} /> Book Now
              </a>
            </div>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}