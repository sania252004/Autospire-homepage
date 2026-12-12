"use client";
import { useState } from "react";
import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import Icon from "@/components/Icon/Icon";
import { blogPosts } from "@/lib/blogData";
import styles from "./Blog.module.css";

const CATEGORIES = ["All", "Seasonal Care", "RTA & Compliance", "Safety & Brakes", "Smart Ownership"];

export default function BlogPage() {
  const [emirate, setEmirate] = useState("Dubai");
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered =
    activeCategory === "All"
      ? blogPosts
      : blogPosts.filter((p) => p.category === activeCategory);

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className={styles.shell}>
      <Header emirate={emirate} setEmirate={setEmirate} />

      {/* HERO BANNER */}
      <section className={styles.banner}>
        <div className="wrap">
          <span className={styles.eyebrow}>KAREVO KNOWLEDGE HUB</span>
          <h1>Car Care Guides &amp; UAE Motorist Tips</h1>
          <p>
            Practical maintenance advice, RTA inspection checklists, and transparent pricing guides written for UAE drivers.
          </p>
        </div>
      </section>

      <main className={styles.main}>
        <div className="wrap">
          {/* CATEGORY FILTER PILLS */}
          <div className={styles.filterRow}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`${styles.filterPill} ${activeCategory === cat ? styles.filterActive : ""}`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* FEATURED ARTICLE */}
          {featured && (
            <a href={`/blog/${featured.slug}`} className={styles.featuredCard}>
              <div
                className={styles.featuredVisual}
                style={{ background: featured.coverGradient }}
              >
                <span className={styles.badge}>{featured.category}</span>
                <div className={styles.visualIcon}>
                  <Icon name="car" size={44} sw={1.6} />
                </div>
                <small>{featured.readTime}</small>
              </div>

              <div className={styles.featuredBody}>
                <div className={styles.meta}>
                  <span>{featured.date}</span>
                  <span>·</span>
                  <span>{featured.author}</span>
                </div>
                <h2>{featured.title}</h2>
                <p>{featured.excerpt}</p>
                <span className={styles.readMore}>Read full guide →</span>
              </div>
            </a>
          )}

          {/* ARTICLE GRID */}
          <div className={styles.grid}>
            {rest.map((post) => (
              <a key={post.slug} href={`/blog/${post.slug}`} className={styles.card}>
                <div
                  className={styles.cardTop}
                  style={{ background: post.coverGradient }}
                >
                  <span className={styles.badge}>{post.category}</span>
                  <small>{post.readTime}</small>
                </div>

                <div className={styles.cardBody}>
                  <div className={styles.meta}>
                    <span>{post.date}</span>
                    <span>·</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                  <span className={styles.readMore}>Read article →</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}