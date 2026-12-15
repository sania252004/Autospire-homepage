import Icon from "@/components/Icon/Icon";
import styles from "./GaragePartner.module.css";

const BENEFITS = [
  "Access new customer enquiries",
  "Receive booking opportunities",
  "Respond to quotation requests",
  "Manage services and pricing",
  "Build your online reputation",
  "Grow your customer base",
];

export default function GaragePartner() {
  return (
    <section id="partner" className={styles.section}>
      <div className="wrap">
        <div className={styles.banner}>
          <div className={styles.left}>
            <span className={styles.badge}>FOR WORKSHOPS &amp; SERVICE CENTRES</span>
            <h2>Grow Your Garage with Karevo.</h2>
            <p>
              Connect with more customers, receive new service enquiries and grow your business
              through the Karevo automotive marketplace.
            </p>

            <div className={styles.ctaGroup}>
              <a href="/partner-register" className={styles.primaryCta}>
                Become a Karevo Partner →
              </a>
              <span className={styles.note}>Trade-licensed UAE workshops &amp; mobile specialists</span>
            </div>
          </div>

          <div className={styles.right}>
            <h3>Partner Benefits</h3>
            <ul className={styles.benefitList}>
              {BENEFITS.map((item) => (
                <li key={item}>
                  <span className={styles.checkCircle}>
                    <Icon name="check" size={14} sw={2.8} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}