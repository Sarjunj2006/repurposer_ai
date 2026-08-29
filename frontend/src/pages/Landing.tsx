import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import ChannelPill from "../components/ChannelPill";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.08, ease: "easeOut" },
  }),
};

const FEATURES = [
  {
    title: "Multi-tenant workspaces",
    desc: "Every client or brand gets fully isolated data, style settings, and content — one platform, unlimited teams.",
  },
  {
    title: "Brand voice, actually applied",
    desc: "Set your tone, vocabulary, and formatting once. Every generation reflects it — not a generic AI voice.",
  },
  {
    title: "Grounded in your real brand docs",
    desc: "Upload brand guidelines and past content. Retrieval-augmented generation pulls real facts into every asset.",
  },
  {
    title: "Review before it ships",
    desc: "Edit, regenerate, and approve every asset with full version history — nothing publishes by accident.",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-paper overflow-x-hidden">
      {/* Nav */}
      <nav className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between">
        <span className="font-display text-lg font-semibold text-ink">RepurposeAI</span>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-sm text-muted hover:text-ink transition">
            Log in
          </Link>
          <Link
            to="/register"
            className="bg-primary text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-primary/90 transition"
          >
            Try for free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-8 pt-16 pb-20 text-center">
        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="text-xs font-medium text-primary uppercase tracking-wide mb-4"
        >
          One input, every channel
        </motion.p>
        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={1}
          className="text-5xl font-semibold text-ink leading-tight mb-6"
        >
          Turn one blog post into
          <br />
          every channel, on brand.
        </motion.h1>
        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={2}
          className="text-muted text-lg max-w-xl mx-auto mb-10"
        >
          Paste a blog post or transcript. Get an X thread, LinkedIn post, and email newsletter —
          styled to your brand voice and grounded in your real brand documents.
        </motion.p>
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3}>
          <Link
            to="/register"
            className="inline-block bg-primary text-white text-sm font-medium px-6 py-3 rounded-md hover:bg-primary/90 transition"
          >
            Try for free
          </Link>
        </motion.div>
      </section>

      {/* Live demo card */}
      <section className="max-w-3xl mx-auto px-8 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="bg-white border border-border rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-accent" />
          </div>
          <div className="space-y-3">
            {[
              { channel: "tweet", text: "1/ Ever wonder why deep focus feels impossible at work? 🧠" },
              { channel: "linkedin", text: "Ever feel like your day is a ping-pong match between tasks?" },
              { channel: "email", text: "Subject: 5 Habits of Highly Productive Remote Teams" },
            ].map((row, i) => (
              <motion.div
                key={row.channel}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.15 + i * 0.15 }}
                className="flex items-center gap-3 px-3 py-2.5 border border-border rounded-lg"
              >
                <ChannelPill channel={row.channel} />
                <p className="text-sm text-ink truncate">{row.text}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-8 pb-28">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-2xl font-semibold text-ink text-center mb-2"
        >
          Built for agencies and marketing teams
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-muted text-center mb-12 max-w-lg mx-auto"
        >
          Everything you need to go from one piece of content to a full distribution-ready set.
        </motion.p>

        <div className="grid grid-cols-2 gap-6">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -4 }}
              className="bg-white border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <h3 className="text-base font-semibold text-ink mb-2">{f.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-ink py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mx-auto px-8 text-center"
        >
          <h2 className="text-3xl font-semibold text-white mb-4">
            Stop rewriting the same idea five times.
          </h2>
          <p className="text-white/60 mb-8">
            Set up your brand voice once. Every piece of content, every channel, on brand from the
            first draft.
          </p>
          <Link
            to="/register"
            className="inline-block bg-white text-ink text-sm font-medium px-6 py-3 rounded-md hover:bg-white/90 transition"
          >
            Create your workspace
          </Link>
        </motion.div>
      </section>

      <footer className="max-w-6xl mx-auto px-8 py-8 text-center">
        <p className="text-xs text-muted">RepurposeAI</p>
      </footer>
    </div>
  );
}