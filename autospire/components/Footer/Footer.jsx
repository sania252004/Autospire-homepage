"use client";

import { useState } from "react";
import Logo from "@/components/Logo/Logo";
import Icon from "@/components/Icon/Icon";
import Faqs from "@/components/Faqs/Faqs";
import { useAuth } from "@/lib/authStore";
import { BRAND, PHONE, TEL, EMAIL, ADDRESS } from "@/lib/data";
import styles from "./Footer.module.css";

export default function Footer({ home = "/" }) {
  const year = new Date().getFullYear();
  const { user } = useAuth();
  const [openFaqs, setOpenFaqs] = useState(false);

  return (
    <>
      <footer className={styles.footer}>
        <div className="wrap">
          <div className={styles.grid}>
            {/* Column 1: Brand & Contact Summary */}
            <div className={styles.brandCol}>
              <a href={home} aria-label={`${BRAND} Home`}>
                <Logo />
              </a>
              <p className={styles.tagline}>
                Everything your car needs, all in one place.
              </p>
              <ul className={styles.contactMini}>
                <li>
                  <Icon name="pin" size={16} />
                  <span>{ADDRESS}</span>
                </li>
                <li>
                  <Icon name="phone" size={16} />
                  <a href={TEL}>{PHONE}</a>
                </li>
                <li>
                  <Icon name="mail" size={16} />
                  <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                </li>
              </ul>
            </div>

            {/* Column 2: Services */}
            <div className={styles.linkCol}>
              <h4>Services</h4>
              <ul>
                <li><a href={`${home}#services`}>General Servicing</a></li>
                <li><a href={`${home}#services`}>Mechanical Repair</a></li>
                <li><a href={`${home}#services`}>Brake Service</a></li>
                <li><a href={`${home}#services`}>AC &amp; Climate Control</a></li>
                <li><a href={`${home}#services`}>RTA Pre-Inspection</a></li>
                <li><a href="/book?service=Car+Wash+and+Detailing">Car Wash and Detailing</a></li>
              </ul>
            </div>

            {/* Column 3: Company & Resources */}
            <div className={styles.linkCol}>
              <h4>Company</h4>
              <ul>
                <li><a href={`${home}#about`}>About Us</a></li>
                <li><a href={`${home}#how`}>How It Works</a></li>
                <li><a href="/garages">Featured Garages</a></li>
                <li><a href="/blog">Blogs</a></li>
                <li><a href={`${home}#enquiry`}>Contact &amp; Enquiry</a></li>
              </ul>
            </div>

            {/* Column 4: For Garages & Support */}
            <div className={styles.linkCol}>
              <h4>Partners &amp; Support</h4>
              <ul>
                {!user && (
                  <li><a href="/partner-register">Become a Karevo Partner</a></li>
                )}
                <li><a href={`${home}#reviews`}>Customer Reviews</a></li>
                <li>
                  <button type="button" onClick={() => setOpenFaqs(true)}>
                    Help &amp; FAQs
                  </button>
                </li>
                <li><a href="/blog">Car Care Guides &amp; Blogs</a></li>
                <li><a href="/privacy">Privacy Policy</a></li>
                <li><a href="/terms">Terms of Service</a></li>
              </ul>
            </div>
          </div>

          <div className={styles.bottom}>
            <p>© {year} {BRAND}. All rights reserved. British-Owned Automotive Marketplace in the UAE.</p>
            <div className={styles.bottomLinks}>
              <a href="/blog">Blogs</a>
              <span>•</span>
              <button type="button" onClick={() => setOpenFaqs(true)}>
                FAQs
              </button>
              <span>•</span>
              <a href={`${home}#enquiry`}>Support</a>
            </div>
          </div>
        </div>
      </footer>

      <Faqs open={openFaqs} onClose={() => setOpenFaqs(false)} />
    </>
  );
}