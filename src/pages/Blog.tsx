import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Seo from '../components/Seo';
import blogData from '../data/blog.json';

const easeOutExpo = [0.16, 1, 0.3, 1] as [number, number, number, number];

const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: easeOutExpo } },
};

export default function Blog() {
  const [posts, setPosts] = useState<any[]>(blogData);

  useEffect(() => {
    fetch('/api/blogs')
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('Failed to fetch dynamic blogs');
      })
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setPosts(data);
        }
      })
      .catch((err) => {
        console.warn('Using static blog.json fallback:', err);
      });
  }, []);

  return (
    <div style={{ backgroundColor: '#FDF6E3', minHeight: '100vh' }}>
      <Seo
        title="The Mango Seed Blog — Launch Updates & Wisdom"
        description="Stay updated with the latest news, event announcements, and behind-the-scenes insights from Dhruv Jain on The Mango Seed."
        path="/blog"
      />

      {/* Hero Header */}
      <section className="relative overflow-hidden py-24 lg:py-32" style={{ backgroundColor: '#2C2417' }}>
        <div className="absolute inset-0 pointer-events-none opacity-5" style={{ backgroundImage: 'url(/mango-leaf.svg)', backgroundSize: '100px' }} />
        <div className="mx-auto px-6 lg:px-12 text-center" style={{ maxWidth: '800px' }}>
          <span className="font-ui text-xs font-semibold uppercase tracking-[0.15em] mb-4 block" style={{ color: '#D4A853' }}>
            ━━━ Updates & Insights
          </span>
          <h1 className="font-playfair text-display-md lg:text-display-lg font-bold mb-6 text-[#FDF6E3]">
            The Publisher's Ledger
          </h1>
          <p className="font-body text-body-lg text-[#E8D5B7] max-w-xl mx-auto">
            Updates on the July 13th launch, author notes, and reflections on the 20 Core Laws of Life.
          </p>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="section-lg">
        <div className="mx-auto px-6 lg:px-12" style={{ maxWidth: '1000px' }}>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
          >
            {posts.map((post) => (
              <motion.div
                key={post.slug}
                variants={fadeUp}
                className="group flex flex-col h-full rounded-2xl p-6 lg:p-8 border-2 border-transparent transition-all duration-300 hover:-translate-y-1 hover:border-[#D4A853]"
                style={{ backgroundColor: '#F5ECD7' }}
              >
                <div className="flex items-center gap-3 font-ui text-[11px] font-semibold uppercase tracking-wider mb-4" style={{ color: '#8B6F5E' }}>
                  <span>{post.date}</span>
                  <span>&bull;</span>
                  <span>{post.readTime}</span>
                </div>
                
                <h2 className="font-playfair text-2xl font-bold mb-3 transition-colors duration-300 group-hover:text-[#D4A853]" style={{ color: '#3A5233' }}>
                  <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>

                <p className="font-body text-sm leading-relaxed mb-6 flex-1" style={{ color: '#6B4C3B' }}>
                  {post.excerpt}
                </p>

                <div className="mt-auto">
                  <Link
                    to={`/blog/${post.slug}`}
                    className="font-ui text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 transition-transform duration-300 hover:translate-x-1"
                    style={{ color: '#D4A853' }}
                  >
                    Read Article <span>&rarr;</span>
                  </Link>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
}

