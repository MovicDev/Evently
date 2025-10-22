"use client";

import Link from "next/link";
import { useState } from "react";
import { mockEvents } from "@/data/mockEvents";
import styles from "./page.module.css";

export default function HomePage() {
  const [filter, setFilter] = useState("all");

  const filters = [
    { id: "all", label: "All Events" },
    { id: "nearest", label: "Nearest Events" },
    { id: "latest", label: "Latest Event" },
  ];

  const filtered = mockEvents.filter((e) => {
    if (filter === "all") return true;
    if (filter === "nearest") return (e as any).isNear;
    if (filter === "latest") return (e as any).isLatest;
    return true;
  });

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.heroGrid}>
            <div>
              <h1 className={styles.title}>Grow Your Network & Skills with Our Events</h1>
              <p className={styles.lead}>Browse upcoming events, workshops and meetups. Find events nearby, buy tickets, and connect with your community.</p>
            </div>
            <img
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1400&q=80"
              alt="People attending an event"
              className={styles.heroImage}
            />
          </div>
        </section>

        <section className={styles.controls}>
          <div className={styles.filterGroup}>
            {filters.map((f) => (
              <button
                key={f.id}
                className={`${styles.filterPill} ${filter === f.id ? styles.activePill : ""}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </section>

        <section className={styles.list}>
          {filtered.map((event) => (
            <article key={event.id} className={styles.card}>
              <img src={event.imageUrl} alt={event.title} className={styles.cardImage} />

              <div className={styles.cardBody}>
                <div className={styles.badge}>{(event as any).category || event.location || 'Event'}</div>
                <h3 className={styles.cardTitle}>{event.title}</h3>
                { (event as any).description ? (
                  <p className={styles.cardDesc}>{(event as any).description}</p>
                ) : null }

                <div className={styles.cardMeta}>
                  <div>
                    <div className={styles.organizer}>{(event as any).organizer || 'Organizer'}</div>
                    <div className={styles.datetime}>{new Date(event.date).toLocaleString()}</div>
                  </div>

                  <div className={styles.actions}>
                    <button className={styles.btnPrimary}>Buy a Ticket</button>
                    <Link href={`/events/${event.id}`} className={styles.btnOutline}>See Details</Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
